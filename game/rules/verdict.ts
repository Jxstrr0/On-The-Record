// Verdicts and record points.
// Judge alone (stages 1 and 2): each issue is decided by comparing its proof
// with the threshold. Juries arrive at King's Bench (stage 3) and will plug in
// here.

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
}

export function threshold(c: CaseFile): number {
  return c.kind === 'criminal' ? TUNING.threshold.criminal : TUNING.threshold.civil;
}

export function decideVerdict(c: CaseFile, proof: Record<string, number>): Verdict {
  const bar = threshold(c);
  const proved: Record<string, boolean> = {};
  for (const issue of c.issues) proved[issue.id] = (proof[issue.id] ?? 0) >= bar;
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
export function recordPoints(difficulty: number, outcome: Outcome | 'appealWin'): number {
  return Math.round(difficulty * TUNING.pointsPerDifficulty * TUNING.outcomeWeight[outcome]);
}
