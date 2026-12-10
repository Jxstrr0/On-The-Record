// Save safety: a pasted code or a hand-edited phone can hold anything, so
// tidyCareer (game/rules/career.ts) rebuilds a career field by field.
import { describe, expect, it } from 'vitest';
import { CaseRun } from '../game/rules/caserun.ts';
import { MINI } from './fixtures/mini-case.ts';
import { decodeSave, encodeSave, MAX_CODE, newCareer, tidyCareer, type Career } from '../game/rules/career.ts';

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
    c.run = { caseId: 'd1-01', seed: 's', state: runState() };
    expect(tidyCareer(c)!.run?.caseId).toBe('d1-01');
  });

  it('drops a case in progress whose state is broken, and keeps the record', () => {
    const broken: Record<string, unknown>[] = [
      { found: 5 },
      { rng: { nope: 1 } },
      { stage: 'lunch' },
      { daysLeft: 'a' },
      { notes: [{ text: 3 }] },
      { offer: 'maybe' },
      { trial: 'junk' },
      { found: new Array(501).fill('x') },
    ];
    for (const bad of broken) {
      const c = real() as unknown as Record<string, unknown>;
      c.run = { caseId: 'd1-01', seed: 's', state: { ...runState(), ...bad } };
      const t = tidyCareer(c)!;
      expect(t.run).toBeNull();
      expect(t.record).toHaveLength(2);
    }
  });

  it('keeps a real case in progress at every stage', () => {
    const run = new CaseRun(MINI, 's');
    const keep = (): void => {
      const c = real() as unknown as Record<string, unknown>;
      c.run = { caseId: MINI.id, seed: 's', state: JSON.parse(JSON.stringify(run.state)) };
      expect(tidyCareer(c)!.run?.state.stage).toBe(run.state.stage);
    };
    keep();
    run.begin();
    keep();
    run.follow('pal');
    keep();
    run.follow('canvass');
    keep();
    run.chooseTheory('wrong-man');
    run.startTrial();
    keep();
  });

  it('drops a trial in progress that the trial screen could not draw (red-team round, 9 Dec 2026)', () => {
    const run = new CaseRun(MINI, 's');
    run.begin();
    run.follow('pal');
    run.follow('canvass');
    run.chooseTheory('wrong-man');
    run.startTrial();
    const good = JSON.parse(JSON.stringify(run.state)) as Record<string, unknown>;
    const trial = good.trial as Record<string, unknown>;
    const bends: Record<string, unknown>[] = [
      { trial: null },
      { trial: {} },
      { trial: { ...trial, patience: { claim: 'x', defence: 3 } } },
      { trial: { ...trial, ap: null } },
      { trial: { ...trial, caseId: 'other' } },
      { trial: { ...trial, phase: 'lunch' } },
      { trial: { ...trial, record: 'all' } },
      { trial: { ...trial, witnesses: { w: null } } },
      { trial: { ...trial, exam: 'sideways' } },
      { trial: { ...trial, pending: 'yes' } },
    ];
    for (const bad of bends) {
      const c = real() as unknown as Record<string, unknown>;
      c.run = { caseId: MINI.id, seed: 's', state: { ...good, ...bad } };
      const t = tidyCareer(c)!;
      expect(t.run).toBeNull();
      expect(t.record).toHaveLength(2);
    }
    // The control: the same trial unbent is kept.
    const c = real() as unknown as Record<string, unknown>;
    c.run = { caseId: MINI.id, seed: 's', state: good };
    expect(tidyCareer(c)!.run?.state.stage).toBe('trial');
  });

  it('refuses a code far too big to be a save', () => {
    const r = decodeSave(`OTR1:${'A'.repeat(MAX_CODE)}.00000000`);
    expect(r.ok).toBe(false);
  });
});

// A case in progress as the game saves it, just after intake.
function runState(): Record<string, unknown> {
  return {
    caseId: 'd1-01',
    seed: 's',
    rng: { a: 1, b: 2, c: 3, d: 4 },
    stage: 'investigation',
    daysLeft: 3,
    found: ['l1'],
    followed: [],
    notes: [{ text: 'A note' }],
    theory: null,
    motion: null,
    motionRuled: false,
    granted: [],
    offer: 'none',
    trial: null,
    errors: [],
    result: null,
  };
}
