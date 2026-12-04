// Appeals. After a loss, the player can appeal on the trial judge's errors:
// a good objection wrongly overruled, or a motion wrongly denied (the judge's
// errorRate makes these happen). The appeal court asks the real question:
// without the error, would the result have been different?
//
// Each ground is weighed by taking the tainted evidence back out of the final
// proof and deciding the case again:
//   decisive  the verdict flips without it
//   material  it moved an issue by at least TUNING.appeal.material points
//   slight    it barely mattered
//   none      not an error at all (bad grounds cost credibility with the panel)
// An allowed appeal counts as an appeal win (TUNING.outcomeWeight.appealWin).

import type { RunError } from './caserun.ts';
import { stream } from './rng.ts';
import { GROUND_LABEL } from './stock.ts';
import { TUNING } from './tuning.ts';
import type { TrialError, TrialState } from './trial.ts';
import type { CaseFile, Effects } from './types.ts';
import { decideVerdict, threshold } from './verdict.ts';
import { hearing } from './jury.ts';

export type Strength = 'decisive' | 'material' | 'slight' | 'none';

export interface AppealGround {
  id: string;
  title: string;
  /** Plain-language summary of the argument. */
  detail: string;
  strength: Strength;
}

export interface AppealResult {
  grounds: string[];
  chance: number;
  allowed: boolean;
  /** The panel's reasons, one paragraph. */
  reasons: string;
}

type CaseError = TrialError | RunError;

/** Effects of a testimony, cross line or exhibit, by id. */
export function itemEffects(c: CaseFile, id: string): { effects: Effects; label: string } | null {
  for (const w of c.witnesses) {
    for (const t of w.direct) if (t.id === id) return { effects: t.effects, label: t.topic.toLowerCase() };
    for (const x of w.cross) if (x.id === id) return { effects: x.effects, label: x.topic.toLowerCase() };
  }
  const ev = c.evidence.find((e) => e.id === id);
  return ev ? { effects: ev.effects, label: ev.name } : null;
}

/** Items a motion would have kept out, that actually came in at trial. */
export function excludedItems(c: CaseFile, motion: string, trial: TrialState): string[] {
  const out: string[] = [];
  const heard = new Set(trial.record);
  for (const w of c.witnesses) {
    for (const t of w.direct) if (t.excludedBy === motion && heard.has(`said:${t.id}`)) out.push(t.id);
    for (const x of w.cross) if (x.excludedBy === motion && heard.has(`said:${x.id}`)) out.push(x.id);
  }
  for (const e of c.evidence) if (e.excludedBy === motion && trial.entered.includes(e.id)) out.push(e.id);
  return out;
}

/** Decide the case again with some items' effects taken back out. */
function weigh(c: CaseFile, trial: TrialState, items: string[]): Strength {
  const proof = { ...trial.proof };
  // A jury's blocs each took in their share of the tainted evidence; take that back out too.
  const jury = trial.jury ? (JSON.parse(JSON.stringify(trial.jury)) as typeof trial.jury) : undefined;
  let biggest = 0;
  for (const id of items) {
    const item = itemEffects(c, id);
    if (!item) continue;
    for (const [issue, d] of Object.entries(item.effects)) {
      if (!(issue in proof)) continue;
      proof[issue] = Math.max(0, Math.min(100, (proof[issue] as number) - d));
      biggest = Math.max(biggest, Math.abs(d));
      for (const b of c.jury?.blocs ?? []) {
        const s = jury?.[b.id];
        if (s && issue in s.proof) s.proof[issue] = Math.max(0, Math.min(100, (s.proof[issue] as number) - d * hearing(b, s, issue)));
      }
    }
  }
  const again = decideVerdict(c, proof, jury);
  if (again.outcome !== 'loss') return 'decisive';
  if (biggest >= TUNING.appeal.material) return 'material';
  return items.length ? 'slight' : 'none';
}

/** The grounds the player may argue: every error that hurt them, plus two
 *  that sound tempting but aren't errors of the trial judge. */
export function appealGrounds(c: CaseFile, trial: TrialState, errors: CaseError[]): AppealGround[] {
  const grounds: AppealGround[] = [];
  errors.forEach((e, i) => {
    // A bad objection sustained only happens on the bench (game/rules/bench.ts weighs those).
    if (e.kind === 'good-objection-overruled') {
      if (e.against !== c.playerParty) return;
      const item = itemEffects(c, e.item);
      grounds.push({
        id: `error-${i}`,
        title: `The objection to ${item?.label ?? 'a question'} should have been sustained`,
        detail: `You objected (${GROUND_LABEL[e.ground].toLowerCase()}) and the judge overruled it, so the answer went on the record.`,
        strength: weigh(c, trial, [e.item]),
      });
    } else if (e.kind === 'motion-wrongly-denied') {
      const motion = c.motions?.find((m) => m.id === e.motion);
      const items = excludedItems(c, e.motion, trial);
      grounds.push({
        id: `error-${i}`,
        title: `The motion to ${lowerFirst(motion?.label ?? 'exclude evidence')} should have been granted`,
        detail: items.length
          ? `You had a basis for the motion and it was denied, so ${items.length === 1 ? 'that evidence' : `${items.length} pieces of evidence`} came in.`
          : 'You had a basis for the motion and it was denied, though nothing it covered came in at trial.',
        strength: weigh(c, trial, items),
      });
    }
  });
  // Unreasonable verdict: only arguable when the closest issue barely cleared the bar.
  const bar = threshold(c);
  const margins = c.issues.map((i) => (trial.proof[i.id] ?? 0) - bar).filter((m) => m >= 0);
  const closest = margins.length ? Math.min(...margins) : Infinity;
  grounds.push({
    id: 'unreasonable',
    title: 'The verdict was unreasonable on the evidence',
    detail: 'Argue that no judge, acting properly, could have reached this verdict on what was heard.',
    strength: closest <= TUNING.appeal.closeCall ? 'slight' : 'none',
  });
  grounds.push({
    id: 'judge-unfair',
    title: `The judge was against ${isCrown(c) ? 'the Crown' : 'your client'} from the start`,
    detail: 'Argue the judge was unfair: impatient with you and quick to side with the other side.',
    strength: 'none',
  });
  return grounds;
}

export function appealChance(grounds: AppealGround[], picked: string[]): number {
  const chosen = grounds.filter((g) => picked.includes(g.id));
  const best = Math.max(0, ...chosen.map((g) => TUNING.appeal.chance[g.strength]));
  const bad = chosen.filter((g) => g.strength === 'none').length;
  return Math.max(0, Math.min(TUNING.appeal.maxChance, best - bad * TUNING.appeal.badGround));
}

export function decideAppeal(c: CaseFile, seed: string, grounds: AppealGround[], picked: string[]): AppealResult {
  const ids = picked.slice(0, TUNING.appeal.maxGrounds);
  const chance = appealChance(grounds, ids);
  const allowed = stream(seed, 'appeal').chance(chance);
  const chosen = grounds.filter((g) => ids.includes(g.id));
  const lead = [...chosen].sort((a, b) => TUNING.appeal.chance[b.strength] - TUNING.appeal.chance[a.strength])[0];
  return { grounds: ids, chance, allowed, reasons: reasons(c, allowed, lead, chosen) };
}

function reasons(c: CaseFile, allowed: boolean, lead: AppealGround | undefined, chosen: AppealGround[]): string {
  const weak = chosen.filter((g) => g.strength === 'none').length;
  const tail = weak && weak < chosen.length ? ' The panel was not impressed by the weaker grounds, which took time from the stronger ones.' : '';
  if (!lead) return 'No grounds were argued, and the appeal was dismissed.';
  if (allowed) {
    const why = lead.strength === 'decisive' ? decisiveWhy(c) : 'The panel could not be sure the verdict would have been the same without it.';
    return `The panel agrees: ${lowerFirst(lead.title)}. ${why} The appeal is allowed.${tail}`;
  }
  if (lead.strength === 'none') return `The panel finds no error: the record doesn’t support the argument that ${lowerFirst(lead.title)}. The appeal is dismissed.${tail}`;
  return `The panel accepts that ${lowerFirst(lead.title)}, but finds the rest of the evidence ${stillStands(c)}. The error made no difference to the result. The appeal is dismissed.${tail}`;
}

/** The Crown's side of a criminal case (playtest round 2, finding 21:
 *  a Crown appeal is against an acquittal, never "for your client"). */
export function isCrown(c: CaseFile): boolean {
  return c.kind === 'criminal' && c.playerParty === 'claim';
}

/** Why a decisive error wins the appeal, from the appellant's side. */
function decisiveWhy(c: CaseFile): string {
  if (isCrown(c)) return 'Without it, the Crown’s case is proved.';
  if (c.playerParty === 'claim') return 'Without it, your client’s claim is made out.';
  return 'Without it, the case against your client falls short.';
}

/** What the rest of the evidence still does when an error made no difference. */
function stillStands(c: CaseFile): string {
  if (isCrown(c)) return 'still leaves a reasonable doubt';
  if (c.kind === 'criminal') return 'still proves the charge';
  return 'still supports the judgment';
}

/** The record's label for an allowed appeal. */
export function allowedLabel(c: CaseFile): string {
  if (isCrown(c)) return 'Appeal allowed. The acquittal is set aside.';
  return c.kind === 'criminal' ? 'Appeal allowed. The conviction is set aside.' : 'Appeal allowed. The judgment is set aside.';
}

function lowerFirst(s: string): string {
  return s.charAt(0).toLowerCase() + s.slice(1);
}
