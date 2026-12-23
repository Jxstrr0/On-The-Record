import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { boardPlaces, pinsUp, stringsUp, validateBoard } from '../game/rules/board.ts';
import type { CaseFile } from '../game/rules/types.ts';

const load = (id: string) => JSON.parse(readFileSync(`cases/${id}/case.json`, 'utf8')) as CaseFile;
const dupuis = load('d1-01-porch-light');
const board = dupuis.investigation.board!;
const ids = (followed: string[]) => pinsUp(board, followed).map((p) => p.id);

describe('the case board', () => {
  it('starts with the file, then pins each lead in the order it was followed', () => {
    expect(ids([])).toEqual(['client', 'report']);
    expect(ids(['talk-becker', 'request-911'])).toEqual(['client', 'report', 'talk-becker', 'request-911']);
  });

  it('ties a string only once both ends are up', () => {
    const tied = (followed: string[]) => stringsUp(board, pinsUp(board, followed)).map((s) => `${s.from} ${s.to}`);
    expect(tied([])).toEqual([]);
    expect(tied(['talk-becker'])).toEqual([]);
    expect(tied(['talk-becker', 'request-911'])).toContain('request-911 talk-becker');
    // nothing not found yet is named by a string
    for (const s of stringsUp(board, pinsUp(board, ['request-gps']))) expect(['client', 'report', 'request-gps']).toEqual(expect.arrayContaining([s.from, s.to]));
  });

  it('has a place for every pin a player can put up', () => {
    // four days, all spent on one-day leads, and the two pins from the file
    expect(boardPlaces(dupuis, 4)).toBe(6);
  });

  it('has a picture for every photo, in every case with a board', () => {
    for (const id of readdirSync('cases').filter((d) => existsSync(`cases/${d}/case.json`))) {
      for (const p of load(id).investigation?.board?.pins ?? []) if (p.photo) expect(existsSync(`public/board/${p.photo}.webp`), `${id} ${p.photo}`).toBe(true);
    }
  });

  it('is there for every stage 1 and 2 trial, and something ties to the case\'s own papers', () => {
    for (const id of readdirSync('cases').filter((d) => /^[cd][12]-/.test(d))) {
      const b = load(id).investigation.board;
      expect(b, id).toBeDefined();
      const start = b!.pins.filter((p) => p.start).map((p) => p.id);
      expect(b!.strings.some((s) => start.includes(s.from) || start.includes(s.to)), id).toBe(true);
    }
  });

  it('catches a broken board', () => {
    expect(validateBoard(dupuis)).toEqual([]);
    const bad = structuredClone(dupuis);
    bad.investigation.board!.pins.pop();
    bad.investigation.board!.strings.push({ from: 'client', to: 'nobody', why: 'x' });
    expect(validateBoard(bad)).toHaveLength(2);
  });
});
