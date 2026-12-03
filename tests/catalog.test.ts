// The catalogue: docket.json against the case files, stage 3 file pairs,
// the firm (colleagues and the mentored junior), and packs of extra files.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CaseRun } from '../game/rules/caserun.ts';
import { Catalog, type DocketManifest, type PackManifest } from '../game/rules/catalog.ts';
import { addToRecord, newCareer, type CareerPath } from '../game/rules/career.ts';
import { canChooseMentor, chooseMentor, colleagueResult, pick, type FirmData } from '../game/rules/firm.ts';
import { progress } from '../game/rules/promotion.ts';
import type { CaseFile, SharedCaseFile } from '../game/rules/types.ts';
import { MINI } from './fixtures/mini-case.ts';

const ROOT = new URL('../', import.meta.url).pathname;
const read = <T>(p: string): T => JSON.parse(readFileSync(join(ROOT, p), 'utf8')) as T;
const folders = (dir: string): string[] =>
  existsSync(join(ROOT, dir)) ? readdirSync(join(ROOT, dir), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : [];
const caseFiles = folders('cases')
  .filter((n) => existsSync(join(ROOT, 'cases', n, 'case.json')))
  .map((n) => read<CaseFile | SharedCaseFile>(`cases/${n}/case.json`));
const DOCKET = read<DocketManifest>('cases/career/docket.json');
const FIRM = read<FirmData>('cases/career/firm.json');

describe('the shipped catalogue', () => {
  const cat = new Catalog(caseFiles, DOCKET, [], FIRM);

  it('names only cases that exist, each once (a stage 4 file once on each path)', () => {
    const listed: string[] = [];
    const both = new Set<string>();
    for (const path of ['defence', 'crown'] as CareerPath[]) {
      for (const s of DOCKET.paths[path]) {
        for (const e of s.cases) {
          for (const id of typeof e === 'string' ? [e] : e) {
            if (s.stage >= 4) both.add(id);
            else listed.push(id);
          }
        }
      }
    }
    listed.push(...both);
    // Every stage 4 file is on both paths, in the same slot.
    const stage4 = (path: CareerPath) => JSON.stringify(DOCKET.paths[path].find((s) => s.stage === 4)?.cases ?? []);
    expect(stage4('defence')).toBe(stage4('crown'));
    for (const list of Object.values(DOCKET.secondChance)) listed.push(...list);
    expect(new Set(listed).size).toBe(listed.length);
    for (const id of listed) expect(cat.get(id, 'defence'), id).toBeDefined();
  });

  it('lists every case folder in cases/ somewhere', () => {
    const listed = new Set<string>();
    for (const path of ['defence', 'crown'] as CareerPath[]) for (const s of DOCKET.paths[path]) for (const e of s.cases) for (const id of typeof e === 'string' ? [e] : e) listed.add(id);
    for (const list of Object.values(DOCKET.secondChance)) for (const id of list) listed.add(id);
    for (const f of caseFiles) expect(listed.has(f.id), `${f.id} isn't in docket.json`).toBe(true);
  });

  it('keeps each stage on its own path and stage, with no more cases than planned', () => {
    for (const path of ['defence', 'crown'] as CareerPath[]) {
      for (const s of DOCKET.paths[path]) {
        expect(s.cases.length).toBeLessThanOrEqual(s.planned);
        for (const e of s.cases) {
          for (const id of typeof e === 'string' ? [e] : e) {
            const c = cat.get(id, path)!;
            // Stage 4 files are shared: one file, played on both paths from the defence or plaintiff's side.
            expect(c.path, id).toBe(s.stage >= 4 ? 'shared' : path);
            expect(c.stage, id).toBe(s.stage);
          }
        }
      }
    }
  });

  it('casts every junior and gives each path a colleague', () => {
    const ids = new Set(FIRM.lines.map((l) => l.id));
    for (const path of ['defence', 'crown'] as CareerPath[]) {
      expect(FIRM.juniors[path].length).toBeGreaterThanOrEqual(2);
      expect(new Set(FIRM.juniors[path].map((j) => j.perk)).size).toBe(FIRM.juniors[path].length);
      for (const j of FIRM.juniors[path]) for (const l of j.lines) expect(ids.has(l), l).toBe(true);
      expect(FIRM.colleagues[path].skill).toBeGreaterThan(0);
    }
  });
});

// A made-up path with one paired slot, to test the mechanics.
const file = (id: string, stage: 1 | 2 | 3, difficulty: 1 | 2 | 3 | 4 | 5): CaseFile => ({ ...MINI, id, title: id.toUpperCase(), stage, difficulty });
const A = file('a', 1, 2);
const B = file('b', 3, 3);
const C1 = file('c1', 3, 4);
const C2 = file('c2', 3, 2);
const D = file('d', 3, 5);
const TEST_DOCKET: DocketManifest = {
  paths: {
    defence: [
      { stage: 1, planned: 1, cases: ['a'] },
      { stage: 3, planned: 3, cases: ['b', ['c1', 'c2'], 'd'] },
    ],
    crown: [],
  },
  secondChance: {},
};
const PACK: PackManifest = { id: 'extra', title: 'Extra', description: 'More files.', opensAt: 3, cases: ['x'] };
const TEST_FIRM: FirmData = {
  opensAt: 3,
  colleagues: { defence: { id: 'ruiz', name: 'Benedikt Ruiz', skill: 0.9 }, crown: { id: 'duq', name: 'Rafael Duquette', skill: 0.9 } },
  juniors: {
    defence: [
      { id: 'kwan', name: 'Odessa Kwan', role: 'junior', perk: 'prep-day', pitch: '', lines: [] },
      { id: 'takeda', name: 'Jun Takeda', role: 'junior', perk: 'second-chair', pitch: '', lines: [] },
    ],
    crown: [],
  },
  lines: [],
};
const finish = (career: ReturnType<typeof newCareer>, c: CaseFile) =>
  addToRecord(career, { caseId: c.id, title: c.title, outcome: 'win', label: 'Won', via: 'trial', points: c.difficulty * 10, memento: '' });

describe('file pairs, the colleague and the junior', () => {
  const cat = new Catalog([A, B, C1, C2, D, file('x', 3, 2)], TEST_DOCKET, [PACK], TEST_FIRM);

  it('shows a slot as a choice until a file is picked', () => {
    const career = newCareer();
    finish(career, A);
    finish(career, B);
    const plan = cat.plans(career)[1]!;
    expect(plan.cases[1]!.id).toBe('choice:3-2');
    expect(plan.cases[1]!.slot?.options.map((o) => o.id)).toEqual(['c1', 'c2']);
    const p = progress(career, cat.plans(career));
    expect(p.next?.id).toBe('choice:3-2');
  });

  it('plays the picked file and gives the other to the colleague, for good', () => {
    const career = newCareer();
    const slot = cat.allSlots('defence')[0]!;
    expect(pick(career, slot, 'c2', 'seed-1')).toBe(true);
    expect(pick(career, slot, 'c1', 'seed-2')).toBe(false);
    const plan = cat.plans(career)[1]!;
    expect(plan.cases[1]!.id).toBe('c2');
    expect(plan.cases[1]!.slot?.passed?.id).toBe('c1');
    expect(plan.cases[1]!.slot?.passed?.by).toBe('Benedikt Ruiz');
    // The colleague's result is fixed by the career's seed.
    const once = colleagueResult(career, 'c1', 4, TEST_FIRM.colleagues.defence);
    expect(colleagueResult(career, 'c1', 4, TEST_FIRM.colleagues.defence)).toBe(once);
    expect(cat.firmMemory(career, B).ids).toContain(`firm:colleague:c1:${once}`);
    expect(() => pick(career, slot, 'zzz', 's')).toThrow();
  });

  it("a colleague wins easy files more often than hard ones", () => {
    let easy = 0;
    let hard = 0;
    for (let i = 0; i < 400; i++) {
      const career = { ...newCareer(), firm: { seed: `s${i}` } };
      if (colleagueResult(career, 'f', 1, TEST_FIRM.colleagues.defence) === 'win') easy++;
      if (colleagueResult(career, 'f', 5, TEST_FIRM.colleagues.defence) === 'win') hard++;
    }
    expect(easy).toBeGreaterThan(hard + 80);
  });

  it('opens the junior choice at stage 3, once, and the perk applies from then on', () => {
    const career = newCareer();
    expect(canChooseMentor(career, 2, TEST_FIRM)).toBe(false);
    expect(canChooseMentor(career, 3, TEST_FIRM)).toBe(true);
    expect(chooseMentor(career, 'kwan', TEST_FIRM)).toBe(true);
    expect(chooseMentor(career, 'takeda', TEST_FIRM)).toBe(false);
    expect(canChooseMentor(career, 3, TEST_FIRM)).toBe(false);
    expect(cat.firmMemory(career, B)).toEqual({ ids: ['firm:mentor:kwan'], perks: ['prep-day'] });
    expect(cat.firmMemory(career, A).perks).toEqual([]);
    // One more prep day on the case.
    const run = new CaseRun(B, 's', undefined, { ids: [], patience: 0, rivalWins: 0, perks: ['prep-day'] });
    expect(run.state.daysLeft).toBe(B.intake.prepDays + 1);
  });

  it('lists pack files apart from the stages, open from their stage', () => {
    const career = newCareer();
    expect(cat.packSections(career, 2)[0]).toMatchObject({ open: false, cases: [{ id: 'x' }] });
    expect(cat.packSections(career, 3)[0]?.open).toBe(true);
    expect(cat.all('defence').map((c) => c.id)).toContain('x');
  });
});
