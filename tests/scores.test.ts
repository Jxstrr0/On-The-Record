import { describe, expect, it } from 'vitest';
import { playTrial } from '../game/rules/bots.ts';
import { Trial } from '../game/rules/trial.ts';
import { budgetWords, movedIn, patienceAt, proofAt, signed } from '../game/ui/scores.ts';
import { FULL_PREP, MINI } from './fixtures/mini-case.ts';

const round = (r: Record<string, number>) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Math.round(v * 10) / 10]));

describe('the trial numbers on screen', () => {
  const t = playTrial(MINI, FULL_PREP, 'scores', 'average');
  const fresh = new Trial(MINI, FULL_PREP, 'scores');

  it('works the meters back to how they started, and forward to how they ended', () => {
    expect(round(proofAt(t, 0))).toEqual(round(fresh.state.proof));
    expect(proofAt(t, t.state.log.length)).toEqual(t.state.proof);
  });

  it('works patience back to how it started', () => {
    expect(Math.round(patienceAt(t, t.player, 0))).toBe(Math.round(fresh.state.patience[t.player]));
  });

  it('sums what moved over a stretch of the log', () => {
    const moved = movedIn(t, 0, t.state.log.length);
    for (const i of MINI.issues) {
      const d = (t.state.proof[i.id] ?? 0) - (fresh.state.proof[i.id] ?? 0);
      if (Math.abs(d) >= 0.5) expect(moved.proof[i.id]).toBeCloseTo(d, 0);
    }
  });

  it('writes changes and budgets in plain words', () => {
    expect(signed(6)).toBe('+6');
    expect(signed(-5)).toBe('−5');
    expect(budgetWords({ base: 3, witnesses: 2, perWitness: 2, patience: 1, junior: 0, total: 8 }, false, false)).toBe(
      "You get 8 fresh actions for this part: 3, plus 2 for each of 2 witnesses, plus 1 for the judge's patience. Actions left from before don't carry over.",
    );
    expect(budgetWords({ base: 3, witnesses: 0, perWitness: 0, patience: 0, junior: 0, total: 3 }, true, false)).toBe(
      "You get 3 fresh actions for closing. Actions left from before don't carry over.",
    );
  });
});
