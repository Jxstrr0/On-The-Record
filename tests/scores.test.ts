import { describe, expect, it } from 'vitest';
import { playTrial } from '../game/rules/bots.ts';
import { Trial } from '../game/rules/trial.ts';
import { budgetWords, movedIn, patienceAt, proofAt, signed, whyWords } from '../game/ui/scores.ts';
import { verdictFromFindings } from '../game/rules/verdict.ts';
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

describe('why the case ended as it did', () => {
  const ids = MINI.issues.map((i) => i.id);
  const why = (side: 'claim' | 'defence', proved: boolean) => {
    const c = { ...MINI, playerParty: side };
    const v = verdictFromFindings(c, Object.fromEntries(ids.map((id) => [id, proved])));
    return whyWords(c, v, Object.fromEntries(ids.map((id) => [id, proved ? 80 : 39.6])));
  };
  it('says who won and which issue decided it, from either chair', () => {
    expect(why('claim', true)).toMatch(/^You won: every issue reached 75\.$/);
    expect(why('defence', true)).toMatch(/^You lost: every issue reached 75\./);
    expect(why('claim', false)).toMatch(/^You lost: “.*” ended at 39.*\. The Crown needs every issue at 75\.$/);
    expect(why('defence', false)).toMatch(/^You won: “.*” ended at 39.*, below 75\. One doubt is enough\.$/);
  });
  it('leaves a jury and the Court of Appeal to their own vote pages', () => {
    const v = verdictFromFindings(MINI, Object.fromEntries(ids.map((id) => [id, true])));
    expect(whyWords(MINI, { ...v, jury: { votes: {}, hung: false } }, {})).toBeNull();
  });
});
