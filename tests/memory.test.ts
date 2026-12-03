// Judge and rival memory: standing from the record, and what it changes.
import { describe, expect, it } from 'vitest';
import { CaseRun } from '../game/rules/caserun.ts';
import { addToRecord, newCareer, type RecordEntry } from '../game/rules/career.ts';
import { describeStanding, judgeScore, memoryFor, standings } from '../game/rules/memory.ts';
import { Trial } from '../game/rules/trial.ts';
import { TUNING } from '../game/rules/tuning.ts';
import { validateCase } from '../game/rules/validate.ts';
import type { CaseFile } from '../game/rules/types.ts';
import { MINI } from './fixtures/mini-case.ts';

const CASES = [
  { id: 'a', judge: { id: 'okafor' }, opponent: { id: 'crake' } },
  { id: 'b', judge: { id: 'okafor' }, opponent: { id: 'achterberg' } },
  { id: 'c', judge: { id: 'lisle' }, opponent: { id: 'crake' } },
  { id: 'next', judge: { id: 'okafor' }, opponent: { id: 'crake' } },
];

const entry = (caseId: string, outcome: RecordEntry['outcome'], court?: RecordEntry['court'], via: RecordEntry['via'] = 'trial'): RecordEntry => ({
  caseId,
  title: caseId,
  outcome,
  label: '',
  via,
  points: 0,
  memento: '',
  ...(court ? { court } : {}),
});

const clean = { patience: 0, bullied: 0, overruled: 0 };

describe('judge standing', () => {
  it('rewards a clean trial and punishes bullying', () => {
    expect(judgeScore(clean)).toBe(TUNING.memory.cleanTrial);
    expect(judgeScore({ patience: -30, bullied: 1, overruled: 2 })).toBe(-TUNING.memory.maxPerCase - TUNING.memory.bullyPenalty);
  });

  it('adds up across cases before the same judge', () => {
    const career = newCareer();
    addToRecord(career, entry('a', 'win', clean));
    addToRecord(career, entry('b', 'loss', { patience: 12, bullied: 0, overruled: 0 }));
    const okafor = standings(career, CASES).find((s) => s.kind === 'judge' && s.id === 'okafor');
    expect(okafor?.cases).toBe(2);
    expect(okafor?.score).toBe(2 + 3 + 2);
    expect(describeStanding(okafor!)).toMatch(/Respects you/);
  });

  it('moves the judge\'s starting patience with the player only', () => {
    const career = newCareer();
    addToRecord(career, entry('a', 'win', { patience: -40, bullied: 1, overruled: 3 }));
    const memory = memoryFor(career, { ...CASES[3]!, id: MINI.id }, [...CASES, { id: MINI.id, judge: { id: 'okafor' }, opponent: { id: 'crake' } }]);
    expect(memory.patience).toBe(-9);
    expect(memory.ids).toContain('memory:okafor:wary');
    expect(memory.ids).toContain('memory:okafor:bully');
    const c = { ...MINI, judge: { ...MINI.judge, id: 'judge' } } as CaseFile;
    const t = new Trial(c, { found: [], theory: 'wrong-man', granted: [], memory }, 's');
    expect(t.state.conduct?.start).toBe(MINI.judge.patience - 9);
    expect(t.state.patience[t.opponent]).toBe(MINI.judge.patience);
  });
});

describe('rival standing', () => {
  it('counts wins, losses and deals, and an appeal win counts', () => {
    const career = newCareer();
    addToRecord(career, entry('a', 'win'));
    addToRecord(career, entry('c', 'win', undefined, 'appeal'));
    addToRecord(career, entry('b', 'partial', undefined, 'deal'));
    const all = standings(career, CASES);
    const crake = all.find((s) => s.kind === 'rival' && s.id === 'crake');
    expect(crake).toMatchObject({ cases: 2, wins: 2, losses: 0 });
    expect(all.find((s) => s.id === 'achterberg')?.deals).toBe(1);
    const memory = memoryFor(career, CASES[3]!, CASES);
    expect(memory.rivalWins).toBe(2);
    expect(memory.ids).toEqual(expect.arrayContaining(['memory:crake:beaten', 'memory:crake:beaten-twice', 'memory:achterberg:deal', 'past:a:win']));
  });

  it('forgets nothing but a replay of the same case', () => {
    const career = newCareer();
    addToRecord(career, entry('next', 'loss', clean));
    const memory = memoryFor(career, CASES[3]!, CASES);
    expect(memory.ids).not.toContain('past:next');
    expect(memory.patience).toBe(0);
  });

  it('a rival beaten twice offers a deal one find sooner', () => {
    const memory = { ids: [], patience: 0, rivalWins: 2 };
    const run = new CaseRun(MINI, 's', undefined, memory);
    run.begin();
    run.follow('statement');
    run.endInvestigation();
    expect(run.state.offer).toBe('open');
    const plain = new CaseRun(MINI, 's');
    plain.begin();
    plain.follow('statement');
    plain.endInvestigation();
    expect(plain.state.offer).toBe('none');
  });
});

describe('remembered scenes', () => {
  const withRecall = {
    ...MINI,
    recall: [
      { at: 'intake', requires: ['memory:judge:wary'], lines: ['r-wary'] },
      { at: 'trial', requires: ['memory:crown:beaten'], lines: ['r-beaten'] },
      { at: 'result', requires: ['memory:judge:met'], unless: ['memory:judge:wary'], lines: ['r-again'] },
    ],
    lines: [
      ...MINI.lines,
      { id: 'r-wary', speaker: 'judge', text: 'You again. Keep it short.' },
      { id: 'r-beaten', speaker: 'crown', text: 'Not this time.' },
      { id: 'r-again', speaker: 'judge', text: 'Good to see you again, Counsel.' },
    ],
  } as CaseFile;

  it('passes the validator, and bad memory ids do not', () => {
    expect(validateCase(withRecall, { strict: false }).errors).toEqual([]);
    const bad = { ...withRecall, recall: [{ at: 'intake', requires: ['memory:judge:fond'], lines: ['r-wary'] }] } as CaseFile;
    expect(validateCase(bad, { strict: false }).errors.join()).toMatch(/memory id/);
  });

  it('plays only the scenes the career remembers', () => {
    const run = new CaseRun(withRecall, 's', undefined, { ids: ['memory:judge:met', 'memory:crown:beaten'], patience: 0, rivalWins: 1 });
    expect(run.recallLines('intake')).toEqual([]);
    expect(run.recallLines('result')).toEqual(['r-again']);
    const t = new Trial(withRecall, { ...run.prep(), theory: 'wrong-man' }, 's');
    expect(t.state.log.some((e) => e.lineId === 'r-beaten')).toBe(true);
  });

  it('plays nothing for a new career', () => {
    const run = new CaseRun(withRecall, 's');
    expect(run.recallLines('intake')).toEqual([]);
    expect(run.recallLines('result')).toEqual([]);
  });
});
