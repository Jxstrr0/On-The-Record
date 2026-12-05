// Case cards (game/rules/meta.ts): the menus see only each case's card, and a
// case's full file loads when it's opened (game/cases.ts). These check the
// cards say the same as the files, and every file can be fetched.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CATALOG, loadCase } from '../game/cases.ts';
import { Catalog, type DocketManifest } from '../game/rules/catalog.ts';
import { newCareer, type CareerPath } from '../game/rules/career.ts';
import { benchable } from '../game/rules/bench.ts';
import { benchPlans } from '../game/rules/benchcareer.ts';
import type { FirmData } from '../game/rules/firm.ts';
import { isMeta, metaOf } from '../game/rules/meta.ts';
import { expand } from '../game/rules/shared.ts';
import type { CaseFile, SharedCaseFile } from '../game/rules/types.ts';

const ROOT = new URL('../', import.meta.url).pathname;
const read = <T>(p: string): T => JSON.parse(readFileSync(join(ROOT, p), 'utf8')) as T;
const files = readdirSync(join(ROOT, 'cases'), { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(ROOT, 'cases', d.name, 'case.json')))
  .map((d) => read<CaseFile | SharedCaseFile>(`cases/${d.name}/case.json`));
const DOCKET = read<DocketManifest>('cases/career/docket.json');
const FIRM = read<FirmData>('cases/career/firm.json');
const PATHS: CareerPath[] = ['defence', 'crown'];

describe('case cards', () => {
  it('carry the same facts as the full files, chair by chair', () => {
    for (const f of files) {
      const m = metaOf(f);
      expect(isMeta(m)).toBe(true);
      for (const c of expand(f)) {
        const card = 'chairs' in m ? m.chairs[c.path as CareerPath] : m;
        expect(card.title, c.id).toBe(c.title);
        expect(card.stage, c.id).toBe(c.stage);
        expect(card.difficulty, c.id).toBe(c.difficulty);
        expect(card.path, c.id).toBe(c.path);
        expect(card.intake.summary, c.id).toBe(c.intake.summary);
        expect(card.judge, c.id).toEqual(c.judge);
        expect(card.memento, c.id).toEqual(c.memento);
        expect(card.benchable, c.id).toBe(benchable(c));
        // The people the screens name are all on the card.
        for (const id of [c.judge.id, c.counsel.opponent, c.opponent.id]) {
          const full = c.cast.find((x) => x.id === id);
          if (full) expect(card.cast.find((x) => x.id === id)?.name, `${c.id} ${id}`).toBe(full.name);
        }
      }
    }
  });

  it('give the catalogue the same careers as the full files', () => {
    const full = new Catalog(files, DOCKET, [], FIRM);
    const cards = new Catalog(files.map(metaOf), DOCKET, [], FIRM);
    for (const path of PATHS) {
      const career = newCareer(path);
      expect(JSON.stringify(cards.plans(career))).toBe(JSON.stringify(full.plans(career)));
      expect(cards.all(path).map((c) => c.id)).toEqual(full.all(path).map((c) => c.id));
    }
    expect(JSON.stringify(benchPlans(cards))).toBe(JSON.stringify(benchPlans(full)));
  });

  it('are what the game ships, and every case file loads on demand', async () => {
    for (const path of PATHS) {
      for (const card of CATALOG.all(path)) {
        const c = await loadCase(card.id, path);
        expect(c.id).toBe(card.id);
        expect(c.title).toBe(card.title);
        expect(c.lines.length, card.id).toBeGreaterThan(0);
      }
    }
  });
});
