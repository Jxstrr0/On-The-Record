// The Court of Appeal (stage 4): three justices, and a majority decides.
// docs/HANDOFF.md section 5 and docs/TRIAL-RULES.md "The Court of Appeal".
// Pure: no DOM, no clock, no randomness.
//
// An appeal hearing runs on the trial engine. Its issues are the grounds of
// appeal, and proof on a ground is how far the court accepts it. `claim` is
// the appellant, who needs just one ground made out; `defence` is the
// respondent, who must hold every ground below the bar. There are no
// witnesses unless the court hears fresh evidence, so the hearing is mostly
// the openings (the factum's lead grounds) and the submissions, where the
// justices interrupt with questions (game/rules/trial.ts).
//
// Each justice hears the hearing like a jury bloc of one that never stops
// listening (game/rules/jury.ts): their own copy of the board and a lean.
// At the end, each justice allows the appeal if any ground, on their own
// board plus their lean, reaches the bar. Two of three decide; the third
// may dissent, and the dissent is read out.

import { perceived, type JuryState } from './jury.ts';
import { TUNING } from './tuning.ts';
import type { CaseFile, JuryBloc, Remedy } from './types.ts';

export type PanelVote = 'allow' | 'dismiss';

export interface PanelDecision {
  votes: Record<string, PanelVote>;
  allowed: boolean;
  /** Grounds a majority of the court accepted. */
  grounds: string[];
  /** What the court ordered, if it allowed the appeal. */
  remedy: Remedy['kind'] | null;
  /** The justice in the minority, if the court split. */
  dissent: string | null;
  /** As a trial verdict puts it: claim (allowed), partial (allowed, a lesser verdict substituted) or defence (dismissed). */
  result: 'claim' | 'defence' | 'partial';
  /** For each ground, whether a majority accepted it. */
  proved: Record<string, boolean>;
}

const clamp = (n: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, n));

export function hasPanel(c: CaseFile): boolean {
  return c.verdictBy === 'panel' && !!c.panel?.justices.length;
}

/**
 * The panel as a jury the trial engine already runs: one bloc per justice,
 * fully attentive, labelled with their name. The case file itself never
 * holds a jury, so this copy is made when the hearing opens.
 */
export function seatPanel(c: CaseFile): CaseFile {
  if (!hasPanel(c) || c.jury) return c;
  const name = (id: string): string => c.cast.find((m) => m.id === id)?.name ?? id;
  const blocs: JuryBloc[] = (c.panel?.justices ?? []).map((j) => ({
    id: j.id,
    label: name(j.id),
    size: 1,
    lean: clamp(j.lean, -TUNING.jury.lean.max, TUNING.jury.lean.max),
    attention: TUNING.jury.attention.max,
    listens: j.listens,
  }));
  return { ...c, jury: { blocs } };
}

const RANK: Record<Remedy['kind'], number> = { acquittal: 3, 'new-trial': 2, substitute: 1 };

/** A seat taken by the player (Bench mode): that justice votes the grounds the player accepts. */
export interface Seat {
  justice: string;
  accepts: Record<string, boolean>;
}

/** The court's decision: each justice votes, and the majority carries it. */
export function panelDecision(c: CaseFile, jury: JuryState, bar: number = TUNING.panel.bar, seat?: Seat): PanelDecision {
  const justices = c.panel?.justices ?? [];
  // Does this justice accept this ground?
  const accepts = (id: string, issue: string): boolean => {
    if (seat && seat.justice === id) return !!seat.accepts[issue];
    const s = jury[id];
    return !!s && perceived(s, issue) >= bar;
  };
  const votes: Record<string, PanelVote> = {};
  for (const j of justices) votes[j.id] = c.issues.some((i) => accepts(j.id, i.id)) ? 'allow' : 'dismiss';
  const allowing = justices.filter((j) => votes[j.id] === 'allow').length;
  const allowed = allowing * 2 > justices.length;
  const proved: Record<string, boolean> = {};
  for (const i of c.issues) {
    const yes = justices.filter((j) => accepts(j.id, i.id)).length;
    proved[i.id] = yes * 2 > justices.length;
  }
  const grounds = c.issues.filter((i) => proved[i.id]).map((i) => i.id);
  let remedy: Remedy['kind'] | null = null;
  if (allowed) {
    // The strongest order any ground a majority accepted supports. A court
    // that allows the appeal on different grounds, none with a majority,
    // sends the case back for a new trial.
    remedy = grounds.length ? grounds.map((id) => remedyOf(c, id).kind).sort((a, b) => RANK[b] - RANK[a])[0] ?? 'new-trial' : 'new-trial';
  }
  const minority = justices.filter((j) => votes[j.id] !== (allowed ? 'allow' : 'dismiss'));
  const dissent = minority.length === 1 ? (minority[0]?.id ?? null) : null;
  const result = !allowed ? 'defence' : remedy === 'substitute' ? 'partial' : 'claim';
  return { votes, allowed, grounds, remedy, dissent, result, proved };
}

export function remedyOf(c: CaseFile, issueId: string): Remedy {
  return c.issues.find((i) => i.id === issueId)?.remedy ?? { kind: 'new-trial' };
}

const DEFAULT_REMEDY: Record<Remedy['kind'], string> = {
  acquittal: 'The conviction is set aside and an acquittal is entered.',
  'new-trial': 'The conviction is set aside and a new trial is ordered.',
  substitute: 'A lesser verdict is substituted.',
};

/** "The appeal is allowed, two to one, Justice Marr dissenting. A new trial is ordered." */
export function panelLabel(c: CaseFile, d: PanelDecision): string {
  const name = (id: string): string => c.cast.find((m) => m.id === id)?.name ?? id;
  const ground = d.allowed && d.remedy ? d.grounds.map((id) => remedyOf(c, id)).find((r) => r.kind === d.remedy && r.label)?.label : undefined;
  // A remedy written as "The appeal is allowed in part. ..." says so at the head, not as a second ruling after it.
  const part = 'The appeal is allowed in part';
  const inPart = !!ground?.startsWith(`${part}. `);
  const head = inPart ? part : d.allowed ? 'The appeal is allowed' : 'The appeal is dismissed';
  const split = d.dissent ? `, two to one, ${name(d.dissent)} dissenting.` : '. The court is unanimous.';
  if (!d.allowed || !d.remedy) return `${head}${split}`;
  return `${head}${split} ${inPart ? ground!.slice(part.length + 2) : (ground ?? DEFAULT_REMEDY[d.remedy])}`;
}
