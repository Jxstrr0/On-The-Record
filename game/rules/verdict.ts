// Verdicts and record points.
// Judge alone (stages 1 and 2, and some King's Bench trials): each issue is
// decided by comparing its proof with the threshold. A jury (King's Bench,
// from stage 3) decides from each bloc's own view of the board
// (game/rules/jury.ts), and must be unanimous. The Court of Appeal (stage 4)
// is three justices, and a majority decides (game/rules/panel.ts).

import { hasJury, juryVerdict, type ChargeVote, type JuryState, type Vote } from './jury.ts';
import { hasPanel, panelDecision, panelLabel, type PanelDecision, type PanelVote } from './panel.ts';
import { TUNING } from './tuning.ts';
import type { CaseFile, Party } from './types.ts';

export type Outcome = 'win' | 'partial' | 'loss';

export interface Verdict {
  /** Issue id -> decided for the side carrying the burden. */
  proved: Record<string, boolean>;
  /** Which side the court found for overall ('partial' for a lesser offence or a split award). */
  result: 'claim' | 'defence' | 'partial';
  /** The player's outcome. */
  outcome: Outcome;
  label: string;
  points: number;
  /** A jury's verdict: how each bloc voted, and whether it hung. */
  jury?: { votes: Record<string, Vote>; hung: boolean };
  /** The Court of Appeal's decision: each justice's vote, the order made and who dissented. */
  panel?: { votes: Record<string, PanelVote>; grounds: string[]; remedy: string | null; dissent: string | null };
}

export function threshold(c: CaseFile): number {
  if (c.verdictBy === 'panel') return TUNING.panel.bar;
  return c.kind === 'criminal' ? TUNING.threshold.criminal : TUNING.threshold.civil;
}

/** `charge`: how the judge's charge changes a jury's vote (Bench mode only). */
export function decideVerdict(c: CaseFile, proof: Record<string, number>, jury?: JuryState, charge?: ChargeVote): Verdict {
  const bar = threshold(c);
  if (jury && hasPanel(c)) return verdictFromPanel(c, panelDecision(c, jury, bar));
  if (jury && hasJury(c) && c.kind === 'criminal') {
    const j = juryVerdict(c, jury, bar, charge);
    const label = j.hung
      ? 'The jury cannot agree. A mistrial.'
      : j.result === 'claim'
        ? 'The jury finds the accused guilty as charged.'
        : j.result === 'partial'
          ? `The jury finds the accused ${lesserVerdict(c.lesser?.label)}.`
          : 'The jury finds the accused not guilty.';
    const outcome = outcomeFor(c.playerParty, j.result);
    return { proved: j.proved, result: j.result, outcome, label, points: recordPoints(c.difficulty, outcome), jury: { votes: j.votes, hung: j.hung } };
  }
  const proved: Record<string, boolean> = {};
  for (const issue of c.issues) proved[issue.id] = (proof[issue.id] ?? 0) >= bar;
  return verdictFromFindings(c, proved);
}

/** The Court of Appeal's decision as a verdict. */
export function verdictFromPanel(c: CaseFile, d: PanelDecision): Verdict {
  const outcome = outcomeFor(c.playerParty, d.result);
  return {
    proved: d.proved,
    result: d.result,
    outcome,
    label: panelLabel(c, d),
    points: recordPoints(c.difficulty, outcome),
    panel: { votes: d.votes, grounds: d.grounds, remedy: d.remedy, dissent: d.dissent },
  };
}

/**
 * A judge's verdict from a finding on each issue (proved or not): what a
 * judge-alone trial decides from the board, and what the player decides from
 * the bench (game/rules/bench.ts).
 */
export function verdictFromFindings(c: CaseFile, proved: Record<string, boolean>): Verdict {
  const all = c.issues.every((i) => proved[i.id]);
  const none = c.issues.every((i) => !proved[i.id]);

  let result: Verdict['result'];
  let label: string;
  if (c.kind === 'criminal') {
    if (all) {
      result = 'claim';
      label = 'Guilty as charged.';
    } else if (c.lesser && c.lesser.issues.every((id) => proved[id])) {
      result = 'partial';
      label = `${c.lesser.label}.`;
    } else {
      result = 'defence';
      label = 'Not guilty.';
    }
  } else if (all) {
    result = 'claim';
    label = 'Judgment for the plaintiff, in full.';
  } else if (none) {
    result = 'defence';
    label = 'The claim is dismissed.';
  } else {
    result = 'partial';
    const won = c.issues.filter((i) => proved[i.id]).length;
    label = `Judgment for the plaintiff on ${won} of ${c.issues.length} issues.`;
  }

  const outcome = outcomeFor(c.playerParty, result);
  return { proved, result, outcome, label, points: recordPoints(c.difficulty, outcome) };
}

export function outcomeFor(player: Party, result: Verdict['result']): Outcome {
  if (result === 'partial') return 'partial';
  return result === player ? 'win' : 'loss';
}

/** Record points: difficulty x points per difficulty x the outcome's weight. */
export function recordPoints(difficulty: number, outcome: Outcome | 'appealWin' | 'withdrawnProvable'): number {
  return Math.round(difficulty * TUNING.pointsPerDifficulty * TUNING.outcomeWeight[outcome]);
}

function lowerFirst(s: string): string {
  return s.charAt(0).toLowerCase() + s.slice(1);
}

/**
 * The jury's words for a lesser verdict. Most lesser labels are an offence
 * name ("Manslaughter"), which reads as "not guilty as charged, but guilty of
 * manslaughter"; a label that already starts with "guilty" is used as it is.
 */
export function lesserVerdict(label?: string): string {
  if (!label) return 'guilty of a lesser offence';
  const l = lowerFirst(label);
  return l.startsWith('guilty') ? l : `not guilty as charged, but guilty of ${l}`;
}

/**
 * Which outcome scene plays after a result: the withdrawn scene for a
 * withdrawn charge, the hung scene when a jury couldn't agree (if the case
 * has one), otherwise the scene for the player's outcome.
 *
 * The withdrawn scene's last line is the mentor weighing the call, written
 * for a file that was looked into. After a withdrawal that wasn't fair (a
 * provable charge, or one never looked into) it's left out, so nobody
 * quotes evidence the player never found (playtest round 2, finding 31);
 * the result page says why the points were cut instead.
 */
export function outcomeScene(c: CaseFile, outcome: Outcome, via: string, hung: boolean, withdrawal?: 'fair' | 'provable' | 'unexamined'): string[] {
  const o = c.outcomes ?? {};
  if (via === 'withdrawn') {
    const lines = o.withdrawn ?? [];
    return withdrawal && withdrawal !== 'fair' && lines.length > 1 ? lines.slice(0, -1) : lines;
  }
  if (hung && o.hung) return o.hung;
  return o[outcome] ?? [];
}
