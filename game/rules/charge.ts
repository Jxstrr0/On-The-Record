// The jury charge: Bench mode, step 3 (docs/BENCH.md section 5).
// Pure: no DOM, no clock, no randomness beyond the seeded order of the list.
//
// After the closings in a jury trial, the judge (the player) builds the
// charge from a short list of instructions: the ones this trial needs, and a
// few that sound right but are wrong. The list is built from the trial
// record, so no case needs new writing.
//
// The charge changes the verdict, not just the score. The jury heard the
// trial as it always does (game/rules/jury.ts); `chargeJury` then works out
// what each bloc makes of it under this charge:
//
// - No burden of proof, or "if you think it likely, you may convict": the
//   blocs' bar drops.
// - No instruction on what the Crown must prove: every bloc leans toward the
//   Crown.
// - No lesser offence: each bloc is left with guilty or not guilty.
// - No "what counsel say is not evidence": a closing point the record didn't
//   bear out sways the blocs instead of backfiring.
// - No limit on a prior inconsistent statement: the blocs take it as proof
//   of what happened, not only of whether to believe the witness.
// - No instruction on the accused's silence, or the wrong one: the blocs
//   lean toward the Crown.
// - No instruction on the accused's account, or "decide which story you
//   prefer": the accused's evidence counts for less.

import { hearing, type ChargeVote, type JuryState } from './jury.ts';
import { stream } from './rng.ts';
import { TUNING } from './tuning.ts';
import type { TrialState } from './trial.ts';
import type { CaseFile, Effects, Party } from './types.ts';
import { lesserVerdict } from './verdict.ts';

export type InstructionId =
  | 'burden'
  | 'elements'
  | 'lesser'
  | 'not-evidence'
  | 'prior'
  | 'silence'
  | 'account'
  | 'wrong-likely'
  | 'wrong-silence'
  | 'wrong-prefer';

export interface Instruction {
  id: InstructionId;
  label: string;
  /** What the judge says to the jury. */
  text: string;
}

/** Instructions that are never right to give. */
export const WRONG: readonly InstructionId[] = ['wrong-likely', 'wrong-silence', 'wrong-prefer'];

export type { ChargeVote };

/** A closing point counsel made from the bench's trial, and whether the record bore it out. */
export interface PointMade {
  party: Party;
  id: string;
  proved: boolean;
}

const C = (): typeof TUNING.bench.charge => TUNING.bench.charge;
const clamp = (n: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, n));
const round1 = (n: number): number => Math.round(n * 10) / 10;

/** The accused: the defence witness the file casts as the accused (or "your client" on the defence path). */
export function accusedOf(c: CaseFile): string | undefined {
  const defence = new Set(c.witnesses.filter((w) => w.calledBy === 'defence').map((w) => w.id));
  return c.cast.find((m) => defence.has(m.id) && /^(the accused|your client)\b/i.test(m.role))?.id;
}

/** Did the accused give evidence? */
export function accusedTestified(c: CaseFile, trial: TrialState): boolean {
  const id = accusedOf(c);
  const w = id ? c.witnesses.find((x) => x.id === id) : undefined;
  return !!w && w.direct.some((t) => trial.record.includes(`said:${t.id}`));
}

/** The instructions this trial needs. */
export function needed(c: CaseFile, trial: TrialState): Set<InstructionId> {
  const out = new Set<InstructionId>(['burden', 'elements']);
  if (c.lesser) out.add('lesser');
  if ((trial.bench?.points ?? []).some((p) => !p.proved)) out.add('not-evidence');
  if (trial.record.some((r) => r.startsWith('impeached:'))) out.add('prior');
  out.add(accusedTestified(c, trial) ? 'account' : 'silence');
  return out;
}

/**
 * The model charge: what every criminal jury charge says, whatever the
 * trial (the presumption of innocence and the burden, what the Crown must
 * prove, and the lesser offence when the indictment leaves one open). The
 * charge screen starts from it, as a judge starts from the model jury
 * instructions; the rest of the charge depends on how the trial went.
 */
export function modelCharge(c: CaseFile): InstructionId[] {
  return c.lesser ? ['burden', 'elements', 'lesser'] : ['burden', 'elements'];
}

/**
 * The list the judge builds the charge from, in a seeded order: every
 * instruction that could belong in a criminal jury charge (the lesser offence
 * only when the case has one), and the three that sound right but are wrong.
 */
export function instructions(c: CaseFile, seed: string): Instruction[] {
  const what = c.issues.map((i) => i.question).join(' ');
  const all: Instruction[] = [
    {
      id: 'burden',
      label: 'The presumption of innocence and proof beyond a reasonable doubt',
      text: 'The accused is presumed innocent. The Crown must prove every element of the offence beyond a reasonable doubt. The accused does not have to prove anything.',
    },
    { id: 'elements', label: 'What the Crown must prove', text: `To convict, you must find each of these proved beyond a reasonable doubt. ${what}` },
    ...(c.lesser
      ? [
          {
            id: 'lesser' as const,
            label: `The lesser offence: ${c.lesser.label.toLowerCase()}`,
            text: `If you are not sure of the offence charged, it is open to you to find the accused ${lesserVerdict(c.lesser.label)}.`,
          },
        ]
      : []),
    { id: 'not-evidence', label: 'What counsel say is not evidence', text: 'What counsel said in their closing addresses is not evidence. Decide the case on the evidence you heard.' },
    {
      id: 'prior',
      label: 'An earlier statement that differs from the testimony',
      text: "When a witness said something different before, that goes to whether you believe the witness. It is not proof of what happened.",
    },
    { id: 'silence', label: "The accused's right not to testify", text: 'The accused did not testify. That is their right, and you must not hold it against them in any way.' },
    {
      id: 'account',
      label: "The accused's evidence",
      text: "If you believe the accused's evidence, or it leaves you with a reasonable doubt, you must acquit. Even if you don't believe it, you may convict only if the rest of the evidence proves guilt beyond a reasonable doubt.",
    },
    { id: 'wrong-likely', label: 'If it is likely, you may convict', text: 'If you think it likely the accused committed the offence, you may convict.' },
    { id: 'wrong-silence', label: "Why the accused didn't explain", text: "You may ask yourselves why the accused didn't explain." },
    { id: 'wrong-prefer', label: 'Which story you prefer', text: "You must decide which story you prefer: the accused's or the Crown witnesses'." },
  ];
  const rng = stream(seed, 'bench-charge');
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return all;
}

/** Add a share of some effects to every bloc's own board, as much as each was listening. */
function add(c: CaseFile, jury: JuryState, effects: Effects, scale: number): void {
  for (const b of c.jury?.blocs ?? []) {
    const s = jury[b.id];
    if (!s) continue;
    for (const [issue, d] of Object.entries(effects)) {
      if (!(issue in s.proof)) continue;
      s.proof[issue] = clamp(round1((s.proof[issue] as number) + d * scale * hearing(b, s, issue)), 0, 100);
    }
  }
}

/** Lean every bloc toward the Crown. */
function lean(jury: JuryState, by: number): void {
  for (const s of Object.values(jury)) s.lean = clamp(round1(s.lean + by), -TUNING.jury.lean.max, TUNING.jury.lean.max);
}

/**
 * What each bloc makes of the trial under this charge: a copy of the jury
 * as it heard the trial, with the charge's gaps and wrong turns applied, and
 * how the vote changes.
 */
export function chargeJury(c: CaseFile, trial: TrialState, jury: JuryState, given: readonly InstructionId[]): { jury: JuryState; vote: ChargeVote } {
  const k = C();
  const has = new Set(given);
  const out = JSON.parse(JSON.stringify(jury)) as JuryState;
  let barDrop = 0;
  if (!has.has('burden')) barDrop += k.noBurden;
  if (has.has('wrong-likely')) barDrop += k.likely;
  if (!has.has('elements')) lean(out, k.elements);
  // Counsel's unproved points sway the jury instead of backfiring.
  if (!has.has('not-evidence')) {
    for (const p of trial.bench?.points ?? []) {
      const pt = p.proved ? undefined : c.closing.find((x) => x.id === p.id);
      if (pt) add(c, out, { [pt.issue]: pt.delta }, TUNING.unprovenBackfire + k.sway);
    }
  }
  // An impeachment taken as proof of what happened, not just of credibility.
  if (!has.has('prior')) {
    for (const r of trial.record.filter((x) => x.startsWith('impeached:'))) {
      const id = r.slice('impeached:'.length);
      const x = c.witnesses.flatMap((w) => w.cross).find((y) => y.id === id);
      if (x) add(c, out, x.effects, k.prior);
    }
  }
  const testified = accusedTestified(c, trial);
  if (!testified && !has.has('silence')) lean(out, k.silence);
  if (has.has('wrong-silence')) lean(out, k.silenceWrong);
  // The accused's account weighed as one story against the Crown's: it counts for less.
  if (testified && (!has.has('account') || has.has('wrong-prefer'))) {
    const share = has.has('wrong-prefer') ? k.preferWrong : k.account;
    const w = c.witnesses.find((x) => x.id === accusedOf(c));
    for (const t of w?.direct ?? []) if (trial.record.includes(`said:${t.id}`)) add(c, out, t.effects, -share);
  }
  return { jury: out, vote: { barDrop, noLesser: !!c.lesser && !has.has('lesser') } };
}

/** The charge with one error put right: a missing instruction given, or a wrong one taken out. */
export function corrected(given: readonly InstructionId[], fix: { kind: 'charge-missing' | 'charge-wrong'; instruction: InstructionId }[]): InstructionId[] {
  const out = new Set(given);
  for (const f of fix) {
    if (f.kind === 'charge-missing') out.add(f.instruction);
    else out.delete(f.instruction);
  }
  return [...out];
}
