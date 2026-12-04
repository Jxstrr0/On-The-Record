// Your own firm (stage 4): the focus, the client passed to the firm, hires,
// staff perks and firm health (game/rules/practice.ts, through the catalogue).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CaseRun } from '../game/rules/caserun.ts';
import { Catalog, type DocketManifest } from '../game/rules/catalog.ts';
import { addToRecord, newCareer } from '../game/rules/career.ts';
import { pick, type FirmData } from '../game/rules/firm.ts';
import { AREAS, areaOf, canChooseFocus, chooseFocus, delegatedResult, firmHealth, hire, hireable, type PracticeData } from '../game/rules/practice.ts';
import { TUNING } from '../game/rules/tuning.ts';
import type { CaseFile, Perk } from '../game/rules/types.ts';
import type { Outcome } from '../game/rules/verdict.ts';
import { MINI } from './fixtures/mini-case.ts';

const ROOT = new URL('../', import.meta.url).pathname;
const SHIPPED = JSON.parse(readFileSync(join(ROOT, 'cases/career/firm.json'), 'utf8')) as FirmData;
const PERKS: Perk[] = ['prep-day', 'second-chair', 'jury-reader'];

describe('the shipped firm', () => {
  const practice = SHIPPED.practice!;

  it('opens at stage 4 with a focus line for every area', () => {
    expect(practice.opensAt).toBe(4);
    for (const a of AREAS) expect(practice.focus[a].label.length && practice.focus[a].pitch.length, a).toBeTruthy();
  });

  it('has staff with real perks and interview lines, and an associate for every area', () => {
    const lines = new Set(SHIPPED.lines.map((l) => l.id));
    const ids = new Set<string>();
    for (const s of practice.staff) {
      expect(ids.has(s.id), s.id).toBe(false);
      ids.add(s.id);
      if (s.perk) expect(PERKS, s.id).toContain(s.perk);
      expect(s.lines.length, s.id).toBeGreaterThan(0);
      for (const l of s.lines) expect(lines.has(l), l).toBe(true);
      if (s.kind === 'associate') expect(s.skill, s.id).toBeGreaterThan(practice.contract.skill);
    }
    for (const a of AREAS) expect(practice.staff.some((s) => s.kind === 'associate' && s.areas?.includes(a)), a).toBe(true);
  });
});

// A made-up path: one stage 3 file, then three stage 4 slots of two clients.
const file = (id: string, stage: 3 | 4, difficulty: 1 | 2 | 3 | 4 | 5, extra: Partial<CaseFile> = {}): CaseFile => ({ ...MINI, id, title: id.toUpperCase(), stage, difficulty, ...extra });
const B = file('b', 3, 3);
const P1 = file('p1', 4, 3);
const P2 = file('p2', 4, 3, { kind: 'civil' });
const Q1 = file('q1', 4, 2, { area: 'corporate', kind: 'civil' });
const Q2 = file('q2', 4, 2);
const R1 = file('r1', 4, 4);
const R2 = file('r2', 4, 4, { kind: 'civil' });
const DOCKET: DocketManifest = {
  paths: {
    defence: [
      { stage: 3, planned: 1, cases: ['b'] },
      { stage: 4, planned: 3, cases: [['p1', 'p2'], ['q1', 'q2'], ['r1', 'r2']] },
    ],
    crown: [],
  },
  secondChance: {},
};
const PRACTICE: PracticeData = {
  opensAt: 4,
  contract: { id: 'contract', name: 'A contract lawyer', skill: 0.6 },
  staff: [
    { id: 'crim', name: 'Crim Associate', kind: 'associate', role: 'associate', areas: ['criminal'], skill: 0.85, perk: 'second-chair', pitch: '', lines: [] },
    { id: 'civ', name: 'Civil Associate', kind: 'associate', role: 'associate', areas: ['corporate', 'injury'], skill: 0.85, pitch: '', lines: [] },
    { id: 'eye', name: 'Investigator', kind: 'investigator', role: 'investigator', perk: 'prep-day', pitch: '', lines: [] },
  ],
  focus: { criminal: { label: 'Criminal', pitch: '' }, corporate: { label: 'Corporate', pitch: '' }, injury: { label: 'Injury', pitch: '' } },
};
const FIRM: FirmData = {
  opensAt: 3,
  colleagues: { defence: { id: 'ruiz', name: 'Benedikt Ruiz', skill: 0.9 }, crown: { id: 'duq', name: 'Rafael Duquette', skill: 0.9 } },
  juniors: { defence: [{ id: 'kwan', name: 'Odessa Kwan', role: 'junior', perk: 'prep-day', pitch: '', lines: [] }], crown: [] },
  lines: [],
  practice: PRACTICE,
};
const cat = new Catalog([B, P1, P2, Q1, Q2, R1, R2], DOCKET, [], FIRM);
const slots = cat.allSlots('defence');
const slot = (id: string) => slots.find((s) => s.id === id)!;
const finish = (career: ReturnType<typeof newCareer>, c: CaseFile, outcome: Outcome = 'win') =>
  addToRecord(career, { caseId: c.id, title: c.title, outcome, label: outcome, via: 'trial', points: c.difficulty * 10, memento: '' });

describe('your own firm', () => {
  it('reads the practice area off the file, or from its kind', () => {
    expect(areaOf(P1)).toBe('criminal');
    expect(areaOf(P2)).toBe('injury');
    expect(areaOf(Q1)).toBe('corporate');
  });

  it('chooses the focus once, from stage 4', () => {
    const career = newCareer();
    expect(canChooseFocus(career, 3, PRACTICE)).toBe(false);
    expect(canChooseFocus(career, 4, PRACTICE)).toBe(true);
    expect(chooseFocus(career, 'injury')).toBe(true);
    expect(chooseFocus(career, 'criminal')).toBe(false);
    expect(career.firm?.focus).toBe('injury');
    expect(canChooseFocus(career, 4, PRACTICE)).toBe(false);
    expect(() => chooseFocus(newCareer(), 'tax' as never)).toThrow();
  });

  it('gives the passed client to a contract lawyer, then to the associate hired for that area', () => {
    const career = newCareer();
    finish(career, B);
    pick(career, slot('4-1'), 'p2', 'seed');
    // No one on staff yet: the criminal client goes to a contract lawyer.
    expect(cat.passedFiles(career).find((f) => f.id === 'p1')?.by).toBe('A contract lawyer');
    finish(career, P2);
    // The file is done, so the hire after it is waiting, and the next pair stays shut.
    expect(cat.firmPhase(career)?.id).toBe('4-1');
    expect(hire(career, '4-1', 'crim', PRACTICE)).toBe(true);
    expect(hire(career, '4-1', 'civ', PRACTICE)).toBe(false);
    expect(cat.firmPhase(career)).toBeUndefined();
    expect(() => hire(career, '4-2', 'crim', PRACTICE)).toThrow();
    pick(career, slot('4-2'), 'q1', 'seed');
    const passed = cat.passedFiles(career);
    // The associate hired after slot 1 takes slot 2's criminal client; slot 1's stays with the contract lawyer.
    expect(passed.find((f) => f.id === 'q2')?.by).toBe('Crim Associate');
    expect(passed.find((f) => f.id === 'p1')?.by).toBe('A contract lawyer');
    // And the result is fixed: worked out again, it's the same.
    expect(cat.passedFiles(career).map((f) => f.outcome)).toEqual(passed.map((f) => f.outcome));
    // The docket shows who took it.
    expect(cat.plans(career)[1]!.cases[1]!.slot?.passed).toMatchObject({ id: 'q2', by: 'Crim Associate' });
  });

  it('records nobody as a choice, and stops asking once the staff are all hired', () => {
    const career = newCareer();
    pick(career, slot('4-1'), 'p1', 'seed');
    finish(career, P1);
    expect(hire(career, '4-1', null, PRACTICE)).toBe(true);
    expect(career.firm?.hires).toEqual({ '4-1': '' });
    expect(hireable(career, PRACTICE).length).toBe(3);
    // A whole staff hired: no more hiring phases.
    const full = { ...newCareer(), firm: { seed: 's', hires: { x: 'crim', y: 'civ', z: 'eye' } } };
    pick(full, slot('4-1'), 'p1', 'seed');
    finish(full, P1);
    expect(cat.firmPhase(full)).toBeUndefined();
  });

  it('brings staff perks and ids to the files after their hire, and a day more on files in the focus', () => {
    const career = newCareer();
    chooseFocus(career, 'corporate');
    pick(career, slot('4-1'), 'p1', 'seed');
    finish(career, P1);
    hire(career, '4-1', 'eye', PRACTICE);
    // The file before the hire gets nothing from the investigator.
    expect(cat.firmMemory(career, P1).perks).toEqual([]);
    expect(cat.firmMemory(career, P1).ids.filter((id) => !id.startsWith('firm:colleague:'))).toEqual(['firm:focus:corporate']);
    // The next pair: the investigator's day, and a day more for the corporate client.
    pick(career, slot('4-2'), 'q1', 'seed');
    const m = cat.firmMemory(career, Q1);
    expect(m.perks).toEqual(['prep-day', 'prep-day']);
    expect(m.ids).toEqual(expect.arrayContaining(['firm:focus:corporate', 'firm:staff:eye', 'firm:colleague:q2']));
    expect(cat.firmMemory(career, Q2).perks).toEqual(['prep-day']);
  });

  it('caps the prep days perks add', () => {
    const perks: Perk[] = ['prep-day', 'prep-day', 'prep-day'];
    const run = new CaseRun(Q1, 's', undefined, { ids: [], patience: 0, rivalWins: 0, perks });
    expect(run.state.daysLeft).toBe(Q1.intake.prepDays + TUNING.practice.maxPrepDays);
  });

  it('helps the associates in the focus area', () => {
    let off = 0;
    let on = 0;
    const who = { id: 'a', name: 'A', skill: 0.6 };
    for (let i = 0; i < 400; i++) {
      const plain = { ...newCareer(), firm: { seed: `s${i}` } };
      const focused = { ...newCareer(), firm: { seed: `s${i}`, focus: 'criminal' as const } };
      if (delegatedResult(plain, { id: 'f', difficulty: 3, area: 'criminal' }, who) === 'win') off++;
      if (delegatedResult(focused, { id: 'f', difficulty: 3, area: 'criminal' }, who) === 'win') on++;
    }
    expect(on).toBeGreaterThan(off + 20);
  });

  it("works out firm health from the founder's results, the firm's, the staff and the focus", () => {
    const P = TUNING.practice;
    const career = newCareer();
    expect(firmHealth(career, PRACTICE, [], [])).toEqual({ value: P.start, title: 'Founder' });
    chooseFocus(career, 'criminal');
    finish(career, P1, 'win');
    finish(career, Q1, 'loss');
    career.firm = { ...career.firm, hires: { '4-1': 'crim', '4-2': '' } };
    const h = firmHealth(career, PRACTICE, [{ id: 'p1', area: 'criminal' }, { id: 'q1', area: 'corporate' }], [{ area: 'injury', outcome: 'win' }]);
    expect(h.value).toBe(P.start + P.mine.win + P.focusWin + P.mine.loss + P.delegated.win + P.hire);
    // Enough wins make the founder a named partner, then managing partner.
    const many = Array.from({ length: 8 }, (_, i) => ({ id: `w${i}`, area: 'injury' as const }));
    const star = newCareer();
    for (const m of many) finish(star, { ...P1, id: m.id });
    expect(firmHealth(star, PRACTICE, many.slice(0, 4), []).title).toBe('Named partner');
    expect(firmHealth(star, PRACTICE, many, []).title).toBe('Managing partner');
    expect(firmHealth(star, PRACTICE, many, many.map(() => ({ area: 'injury' as const, outcome: 'win' as const }))).value).toBe(100);
  });

  it('sends a passed file outside the firm when acting on both would be a conflict, and leaves it out of firm health', () => {
    const S1 = file('s1', 4, 5, { referredTo: 'Outside Counsel' });
    const S2 = file('s2', 4, 5, { referredTo: 'Union Counsel' });
    const docket: DocketManifest = { paths: { defence: [{ stage: 4, planned: 1, cases: [['s1', 's2']] }], crown: [] }, secondChance: {} };
    const conflictCat = new Catalog([S1, S2], docket, [], FIRM);
    const s = conflictCat.allSlots('defence')[0]!;
    // Before the pick, the choice card can tell the player.
    expect(conflictCat.plans(newCareer())[0]!.cases[0]!.slot?.options.map((o) => o.referredTo)).toEqual(['Outside Counsel', 'Union Counsel']);
    const career = newCareer();
    pick(career, s, 's1', 'seed');
    finish(career, S1, 'win');
    const theirs = conflictCat.passedFiles(career)[0]!;
    expect(theirs).toMatchObject({ id: 's2', by: 'Union Counsel', referred: true });
    // Only the founder's own result counts.
    expect(conflictCat.health(career)?.value).toBe(TUNING.practice.start + TUNING.practice.mine.win);
  });

  it('works out the same health through the catalogue', () => {
    const career = newCareer();
    pick(career, slot('4-1'), 'p1', 'seed');
    finish(career, P1);
    const theirs = cat.passedFiles(career).find((f) => f.id === 'p2')!;
    expect(cat.health(career)?.value).toBe(TUNING.practice.start + TUNING.practice.mine.win + TUNING.practice.delegated[theirs.outcome]);
  });
});
