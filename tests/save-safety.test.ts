// Save safety: a pasted code or a hand-edited phone can hold anything, so
// tidyCareer (game/rules/career.ts) rebuilds a career field by field.
import { describe, expect, it } from 'vitest';
import { decodeSave, encodeSave, newCareer, tidyCareer, type Career } from '../game/rules/career.ts';

const real = (): Career => ({
  v: 1,
  path: 'crown',
  stage: 2,
  record: [
    { caseId: 'c1-01', title: 'R. v. Dupuis', outcome: 'win', label: 'Guilty', via: 'trial', points: 12, memento: 'pin', court: { patience: -3, bullied: 1, overruled: 0 } },
    { caseId: 'c1-02', title: 'R. v. Two', outcome: 'loss', label: 'Not guilty', via: 'trial', points: 0, memento: '' },
  ],
  run: null,
  firm: { seed: 'abc', mentor: 'jr-1', picks: { '3-1': 'd3-01a' }, focus: 'criminal', hires: { '4-1': '' }, name: 'Amadi & Co.' },
});

// Writes a code the way the game does, from any object (the checksum is real).
const codeFor = (data: unknown): string => encodeSave(data as Career);

describe('save safety', () => {
  it('passes a real career through unchanged', () => {
    expect(tidyCareer(real())).toEqual(real());
    const back = decodeSave(encodeSave(real()));
    expect(back.ok && back.career).toEqual(real());
  });

  it('refuses something that is not a career', () => {
    for (const bad of [null, 'x', [], { v: 2, path: 'crown', record: [] }, { v: 1, path: 'judge', record: [] }, { v: 1, path: 'crown' }]) {
      expect(tidyCareer(bad)).toBeNull();
    }
  });

  it('drops fields and entries the game does not know', () => {
    const c = real() as unknown as Record<string, unknown>;
    c.extra = '<img src=x onerror=alert(1)>';
    (c.record as unknown[]).push(
      { caseId: '<b>', outcome: 'win', via: 'trial', points: 1 },
      { caseId: 'c1-03', outcome: 'won', via: 'trial', points: 1 },
      { caseId: 'c1-04', outcome: 'win', via: 'trial', points: 'lots' },
      { caseId: 'c1-01', outcome: 'loss', via: 'trial', points: 0 },
      'junk',
    );
    const out = tidyCareer(c)!;
    expect(Object.keys(out).sort()).toEqual(['firm', 'path', 'record', 'run', 'stage', 'v']);
    expect(out.record.map((e) => e.caseId)).toEqual(['c1-01', 'c1-02']);
  });

  it('keeps numbers real and in range', () => {
    const c = real();
    c.stage = 1e9;
    c.record[0]!.points = 1e12;
    expect(tidyCareer(c)!.stage).toBe(4);
    expect(tidyCareer(c)!.record[0]!.points).toBe(1000);
    (c as unknown as Record<string, unknown>).stage = 'two';
    expect(tidyCareer(c)!.stage).toBe(1);
  });

  it('never carries a __proto__ key across', () => {
    const code = codeFor(JSON.parse('{"v":1,"path":"defence","stage":1,"record":[],"run":null,"firm":{"picks":{"__proto__":{"polluted":"yes"},"3-1":"d3-01a"}}}'));
    const r = decodeSave(code);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(Object.keys(r.career.firm!.picks!)).toEqual(['3-1']);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });

  it('drops a case in progress that names no case or has no state', () => {
    const c = newCareer() as unknown as Record<string, unknown>;
    c.run = { caseId: 'd1-01', seed: 's' };
    expect(tidyCareer(c)!.run).toBeNull();
    c.run = { caseId: 'd1-01', seed: 's', state: { caseId: 'd1-02' } };
    expect(tidyCareer(c)!.run).toBeNull();
    c.run = { caseId: 'd1-01', seed: 's', state: { caseId: 'd1-01', stage: 'intake' } };
    expect(tidyCareer(c)!.run?.caseId).toBe('d1-01');
  });
});
