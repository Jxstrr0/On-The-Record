import { describe, expect, it } from 'vitest';
import { addToRecord, newCareer, type RecordEntry } from '../game/rules/career.ts';
import { docket, nextCase } from '../game/rules/docket.ts';

const CASES = [
  { id: 'a', title: 'R. v. A' },
  { id: 'b', title: 'R. v. B' },
  { id: 'c', title: 'R. v. C' },
];
const finish = (caseId: string, outcome: RecordEntry['outcome']): RecordEntry => ({
  caseId,
  title: caseId,
  outcome,
  label: '',
  via: 'trial',
  points: 0,
  memento: '',
});

describe('docket', () => {
  it('opens only the first case for a new career', () => {
    const d = docket(newCareer(), CASES);
    expect(d.map((e) => e.status)).toEqual(['open', 'locked', 'locked']);
    expect(nextCase(d)?.id).toBe('a');
  });

  it('opens the next case after a finish, even a loss', () => {
    const career = newCareer();
    addToRecord(career, finish('a', 'loss'));
    const d = docket(career, CASES);
    expect(d.map((e) => e.status)).toEqual(['done', 'open', 'locked']);
    expect(d[0]?.result?.outcome).toBe('loss');
    expect(nextCase(d)?.number).toBe(2);
  });

  it('has nothing next once every case is done', () => {
    const career = newCareer();
    for (const c of CASES) addToRecord(career, finish(c.id, 'win'));
    expect(nextCase(docket(career, CASES))).toBeUndefined();
  });
});
