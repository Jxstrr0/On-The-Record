import { describe, expect, it } from 'vitest';
import { appealChance, appealGrounds, decideAppeal, midSentence, quoted } from '../game/rules/appeal.ts';
import type { TrialError, TrialState } from '../game/rules/trial.ts';
import type { CaseFile } from '../game/rules/types.ts';
import { MINI } from './fixtures/mini-case.ts';

// Just the parts of a finished trial the appeal reads.
const trial = (proof: Record<string, number>, record: string[] = [], entered: string[] = []) =>
  ({ proof, record, entered }) as unknown as TrialState;

const overruled: TrialError = { kind: 'good-objection-overruled', against: 'defence', ground: 'hearsay', item: 'eye-heard', witness: 'eye' };

describe('appeal grounds', () => {
  it('is decisive when the verdict flips without the tainted answer', () => {
    // identity 76 is proved (bar 75); without the hearsay (+8) it is 68.
    const g = appealGrounds(MINI, trial({ identity: 76, intent: 80 }), [overruled]);
    expect(g[0]?.strength).toBe('decisive');
    expect(g[0]?.title).toContain('“What her son told her”');
  });

  it('is material when the error mattered but the verdict holds', () => {
    const g = appealGrounds(MINI, trial({ identity: 90, intent: 80 }), [overruled]);
    expect(g[0]?.strength).toBe('material');
  });

  it('weighs a wrongly denied motion by what it would have kept out', () => {
    const denied = { kind: 'motion-wrongly-denied' as const, motion: 'exclude-photo' };
    expect(appealGrounds(MINI, trial({ identity: 77, intent: 80 }, [], ['photo']), [denied])[0]?.strength).toBe('decisive');
    expect(appealGrounds(MINI, trial({ identity: 90, intent: 80 }, [], ['photo']), [denied])[0]?.strength).toBe('slight');
    expect(appealGrounds(MINI, trial({ identity: 90, intent: 80 }), [denied])[0]?.strength).toBe('none');
  });

  // Some motions let evidence in rather than keep it out (bug swarm, 1.4).
  const letIn: CaseFile = {
    ...MINI,
    motions: [{ id: 'admit-tape', label: 'Let the bar tape in', argument: 'It is what it says it is.', party: 'defence', requires: ['ev:statement'] }],
    evidence: [...MINI.evidence, { id: 'tape', name: 'the bar tape', description: 'He is on it.', side: 'defence', through: ['pal'], effects: { identity: -9 }, requires: ['granted:admit-tape', 'ev:tape'] }],
  };
  const refused = { kind: 'motion-wrongly-denied' as const, motion: 'admit-tape' };

  it('weighs a wrongly denied motion by the evidence it would have let in', () => {
    const g = appealGrounds(letIn, trial({ identity: 77, intent: 80 }), [refused], ['ev:tape'])[0];
    expect(g?.strength).toBe('decisive');
    expect(g?.detail).toContain('that evidence you could have used stayed out');
    expect(appealGrounds(letIn, trial({ identity: 95, intent: 80 }), [refused], ['ev:tape'])[0]?.strength).toBe('material');
    // Never found the tape: the ruling kept nothing out.
    expect(appealGrounds(letIn, trial({ identity: 77, intent: 80 }), [refused])[0]?.strength).toBe('none');
  });

  it('counts where a wrongly denied motion would have started the meters', () => {
    const shifted: CaseFile = { ...MINI, motions: MINI.motions.map((m) => ({ ...m, shift: { identity: -5 } })) };
    const g = appealGrounds(shifted, trial({ identity: 77, intent: 80 }), [{ kind: 'motion-wrongly-denied', motion: 'exclude-photo' }])[0];
    expect(g?.strength).toBe('decisive');
    expect(g?.detail).toContain('still counted against you');
  });

  it('ignores errors that hurt the other side', () => {
    const g = appealGrounds(MINI, trial({ identity: 76, intent: 80 }), [{ ...overruled, against: 'claim' }]);
    expect(g.map((x) => x.id)).toEqual(['unreasonable', 'judge-unfair']);
  });

  it('only lets "unreasonable verdict" count on a close call', () => {
    const close = appealGrounds(MINI, trial({ identity: 76, intent: 90 }), []);
    const clear = appealGrounds(MINI, trial({ identity: 95, intent: 90 }), []);
    expect(close.find((g) => g.id === 'unreasonable')?.strength).toBe('slight');
    expect(clear.find((g) => g.id === 'unreasonable')?.strength).toBe('none');
  });
});

describe('deciding an appeal', () => {
  const grounds = appealGrounds(MINI, trial({ identity: 76, intent: 80 }), [overruled]);

  it('punishes padding the appeal with bad grounds', () => {
    expect(appealChance(grounds, ['error-0'])).toBeGreaterThan(appealChance(grounds, ['error-0', 'judge-unfair']));
    expect(appealChance(grounds, ['judge-unfair'])).toBe(0);
  });

  it('is repeatable from the seed and explains itself', () => {
    const a = decideAppeal(MINI, 'seed-1', grounds, ['error-0']);
    const b = decideAppeal(MINI, 'seed-1', grounds, ['error-0']);
    expect(a).toEqual(b);
    expect(a.reasons.length).toBeGreaterThan(40);
  });

  it('wins most decisive appeals and never a hopeless one', () => {
    let won = 0;
    for (let i = 0; i < 200; i++) if (decideAppeal(MINI, `s${i}`, grounds, ['error-0']).allowed) won++;
    expect(won).toBeGreaterThan(140);
    for (let i = 0; i < 50; i++) expect(decideAppeal(MINI, `s${i}`, grounds, ['judge-unfair']).allowed).toBe(false);
  });
});

describe('names inside a sentence', () => {
  it('puts a topic in quotation marks, with any quotes inside it turned single', () => {
    expect(quoted('He had no idea')).toBe('“He had no idea”');
    expect(quoted('The “deal”')).toBe('“The ‘deal’”');
  });

  it('lowers only a leading article', () => {
    expect(midSentence('The door log')).toBe('the door log');
    expect(midSentence('Dhillon’s report')).toBe('Dhillon’s report');
    expect(midSentence('Theo’s phone')).toBe('Theo’s phone');
  });
});
