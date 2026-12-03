import { describe, expect, it } from 'vitest';
import { addToRecord, backupFileName, canChoosePath, choosePath, decodeSave, encodeSave, newCareer, tally, type RecordEntry } from '../game/rules/career.ts';

const entry = (caseId: string, outcome: RecordEntry['outcome'], points: number): RecordEntry => ({
  caseId,
  title: 'R. v. Dupuis',
  outcome,
  label: 'Not guilty',
  via: 'trial',
  points,
  memento: 'Swiftbite pin',
});

describe('career record', () => {
  it('keeps the first finish of a case; replays are practice', () => {
    const c = newCareer();
    expect(addToRecord(c, entry('d1-01', 'loss', 0))).toBe(true);
    expect(addToRecord(c, entry('d1-01', 'win', 10))).toBe(false);
    expect(c.record).toHaveLength(1);
    expect(c.record[0]?.outcome).toBe('loss');
  });

  it('tallies wins, partials, losses and points', () => {
    const c = newCareer();
    addToRecord(c, entry('a', 'win', 10));
    addToRecord(c, entry('b', 'partial', 4));
    addToRecord(c, entry('c', 'loss', 0));
    expect(tally(c)).toEqual({ wins: 1, partials: 1, losses: 1, points: 14 });
  });
});

describe('save codes', () => {
  it('round-trips a career, accents and all', () => {
    const c = newCareer('crown');
    addToRecord(c, { ...entry('a', 'win', 10), title: 'R. v. Côté — "the porch"' });
    const code = encodeSave(c);
    expect(code.startsWith('OTR1:')).toBe(true);
    const back = decodeSave(code);
    expect(back.ok && back.career).toEqual(c);
  });

  it('ignores spaces and line breaks from copying', () => {
    const code = encodeSave(newCareer());
    const messy = `  ${code.slice(0, 10)}\n${code.slice(10, 20)} ${code.slice(20)}\n`;
    expect(decodeSave(messy).ok).toBe(true);
  });

  it('refuses a code with a changed or missing part', () => {
    const c = newCareer();
    addToRecord(c, entry('a', 'win', 10));
    const code = encodeSave(c);
    const i = code.indexOf('.') - 5;
    const changed = code.slice(0, i) + (code[i] === 'A' ? 'B' : 'A') + code.slice(i + 1);
    expect(decodeSave(changed).ok).toBe(false);
    expect(decodeSave(code.slice(0, -3)).ok).toBe(false);
    expect(decodeSave('hello').ok).toBe(false);
  });

  it('names backup files by date', () => {
    expect(backupFileName('2026-12-03T07:40:00.000Z')).toBe('on-the-record-backup-2026-12-03.txt');
  });
});

describe('career path', () => {
  it('can switch path until a case is started or finished', () => {
    const c = newCareer();
    expect(c.path).toBe('defence');
    expect(choosePath(c, 'crown')).toBe(true);
    expect(c.path).toBe('crown');
    addToRecord(c, entry('c1-01', 'win', 10));
    expect(canChoosePath(c)).toBe(false);
    expect(choosePath(c, 'defence')).toBe(false);
    expect(c.path).toBe('crown');
  });

  it('is fixed while a case is in progress', () => {
    const c = newCareer();
    c.run = { caseId: 'c1-01', seed: 's', state: {} as never };
    expect(canChoosePath(c)).toBe(false);
  });
});
