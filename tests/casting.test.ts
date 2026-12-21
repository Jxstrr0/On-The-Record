// The casting rules from tools/casting.ts, checked against the data it wrote:
// every witness, accused and civil client has a body, and the bodies obey
// the rules (same sex, children only as children, uniforms only for that
// job, never one body twice in a case).
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { forChair, isShared } from '../game/rules/shared.ts';
import type { CaseFile, SharedCaseFile } from '../game/rules/types.ts';
import { bodyFor, courtParties, type Casting, type GallerySeat, type JurySeat } from '../game/casting.ts';

const read = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const cast = read('art/people/cast.json') as {
  people: { id: string; sex: 'f' | 'm'; background?: boolean; juror?: string; pool?: { age: string; tags?: string[] } }[];
};
const casting = (read('art/people/casting.json') as { characters: Casting }).characters;
const gameCopy = read('public/proof/people/casting.json') as Casting;
const docket = read('cases/career/docket.json') as {
  paths: Record<string, { cases: (string | string[])[] }[]>;
  secondChance: Record<string, string[]>;
};

const pool = new Map(cast.people.filter((p) => p.pool).map((p) => [p.id, p]));
const own = new Set(cast.people.filter((p) => !p.pool && !p.background && !p.juror).map((p) => p.id));
const people = new Set(cast.people.map((p) => p.id));
const caseIds = [
  ...new Set([
    ...Object.values(docket.paths).flatMap((stages) => stages.flatMap((s) => s.cases.flat())),
    ...Object.values(docket.secondChance).flat(),
  ]),
];
const cases = caseIds.map((id) => {
  const raw = read(`cases/${id}/case.json`) as CaseFile | SharedCaseFile;
  return { id, files: isShared(raw) ? [forChair(raw, 'defence'), forChair(raw, 'crown')] : [raw] };
});
const UNIFORMS = ['police', 'security', 'doctor', 'paramedic', 'cook'];

describe('casting', () => {
  it('gives everyone who appears in court a body', () => {
    const missing: string[] = [];
    for (const { id, files } of cases)
      for (const c of files)
        for (const pid of courtParties(c)) if (!bodyFor(pid, people, casting)) missing.push(`${id}: ${pid}`);
    expect(missing).toEqual([]);
  });

  it('plays each character with a pool body of the same sex', () => {
    for (const [id, e] of Object.entries(casting)) {
      if (!e.body) continue;
      expect(own.has(id), `${id} has their own person`).toBe(false);
      const body = pool.get(e.body);
      expect(body, `${id}: ${e.body} is a pool body`).toBeDefined();
      expect(body!.sex, `${id} on ${e.body}`).toBe(e.sex);
    }
  });

  it('never puts anyone under 50 on an old body, or anyone 70 or older on a younger one', () => {
    for (const [id, e] of Object.entries(casting)) {
      if (!e.body || e.age === undefined) continue;
      const old = pool.get(e.body)!.pool!.age === 'old';
      if (e.age < 50) expect(old, `${id} (${e.age}) on ${e.body}`).toBe(false);
      if (e.age >= 70) expect(old, `${id} (${e.age}) on ${e.body}`).toBe(true);
    }
  });

  it('uses a child body for a child and only for a child', () => {
    for (const [id, e] of Object.entries(casting)) {
      if (!e.body) continue;
      const child = pool.get(e.body)!.pool!.age === 'child';
      expect(child, `${id} (${e.age ?? '?'}) on ${e.body}`).toBe(e.age !== undefined && e.age <= 16);
    }
  });

  it('never puts one body on two characters in the same case', () => {
    for (const { id, files } of cases) {
      const seen = new Map<string, string>();
      for (const c of files)
        for (const pid of courtParties(c)) {
          const body = casting[pid]?.body;
          if (!body || own.has(pid)) continue;
          const other = seen.get(body);
          expect(other === undefined || other === pid, `${id}: ${pid} and ${other} on ${body}`).toBe(true);
          seen.set(body, pid);
        }
    }
  });

  it('keeps uniforms for people who wear them to court', () => {
    const roles = new Map<string, string[]>();
    for (const { files } of cases)
      for (const c of files) for (const m of c.cast) roles.set(m.id, [...(roles.get(m.id) ?? []), m.role]);
    for (const [id, e] of Object.entries(casting)) {
      if (!e.body) continue;
      const uniform = (pool.get(e.body)!.pool!.tags ?? []).filter((t) => UNIFORMS.includes(t));
      if (!uniform.length) continue;
      const text = (roles.get(id) ?? []).join(' ').toLowerCase();
      expect(/retired/.test(text), `${id} is retired but on ${e.body}`).toBe(false);
      expect(text.length, `${id} on ${e.body} has a role`).toBeGreaterThan(0);
    }
  });

  it('never dresses two people in one case in the same top and bottom', () => {
    for (const { id, files } of cases) {
      const worn = new Map<string, string>();
      for (const c of files)
        for (const pid of courtParties(c)) {
          const e = casting[pid];
          if (!e?.top || e.top === e.bottom || own.has(pid)) continue;
          const key = `${e.top}/${e.bottom}`;
          const other = worn.get(key);
          expect(other === undefined || other === pid, `${id}: ${pid} and ${other} both in ${key}`).toBe(true);
          worn.set(key, pid);
        }
    }
  });

  it('puts most characters on a body that gives them a face of their own', () => {
    const faces = new Set(cast.people.filter((p) => p.pool && (p as { makehuman?: unknown }).makehuman).map((p) => p.id));
    const cast_ = Object.values(casting).filter((e) => e.body);
    expect(cast_.filter((e) => faces.has(e.body)).length / cast_.length).toBeGreaterThan(0.7);
  });

  it('ships the game the same casting the tool wrote', () => {
    const cast = Object.fromEntries(Object.entries(casting).filter(([, e]) => e.body));
    expect(gameCopy).toEqual(cast);
  });

  it('dresses each character in real colours', () => {
    for (const [id, e] of Object.entries(casting))
      for (const k of ['top', 'bottom', 'hair'] as const)
        if (e[k] !== undefined) expect(e[k], `${id} ${k}`).toMatch(/^#[0-9a-f]{6}$/);
  });
});

describe('juries', () => {
  const juries = (read('art/people/juries.json') as { cases: Record<string, JurySeat[]> }).cases;
  const jurors = new Map(cast.people.filter((p) => p.juror).map((p) => [p.id, p]));
  const juryCases = cases.filter(({ files }) => files.some((c) => c.verdictBy === 'jury'));

  it('copies everyday adult pool bodies for the jurors', () => {
    for (const [id, j] of jurors) {
      const body = pool.get(j.juror!);
      expect(body, `${id} copies a pool body`).toBeDefined();
      expect(body!.sex, id).toBe(j.sex);
      expect(body!.pool!.age, id).not.toBe('child');
      expect(body!.pool!.tags ?? [], `${id} wears no uniform`).toEqual([]);
    }
  });

  it('seats twelve different jurors, five to seven of them women, in every jury case', () => {
    expect(juryCases.length).toBeGreaterThan(0);
    for (const { id } of juryCases) {
      const seats = juries[id] ?? [];
      expect(seats, id).toHaveLength(12);
      expect(new Set(seats.map((s) => s.body)).size, id).toBe(12);
      for (const s of seats) expect(jurors.has(s.body), `${id}: ${s.body} is a juror`).toBe(true);
      const women = seats.filter((s) => jurors.get(s.body)?.sex === 'f').length;
      expect(women, id).toBeGreaterThanOrEqual(5);
      expect(women, id).toBeLessThanOrEqual(7);
    }
  });

  it('never seats a juror on a body a witness or the accused plays in the same case', () => {
    for (const { id, files } of juryCases) {
      const bodies = new Set(files.flatMap((c) => courtParties(c)).map((pid) => casting[pid]?.body));
      for (const s of juries[id] ?? []) expect(bodies.has(jurors.get(s.body)?.juror), `${id}: ${s.body}`).toBe(false);
    }
  });

  it('dresses each juror in real colours and ships the game the same juries', () => {
    for (const [id, seats] of Object.entries(juries))
      for (const s of seats)
        for (const k of ['top', 'bottom', 'hair'] as const) if (s[k] !== undefined) expect(s[k], `${id} ${s.body} ${k}`).toMatch(/^#[0-9a-f]{6}$/);
    expect(read('public/proof/people/juries.json')).toEqual(juries);
  });
});

describe('the public gallery', () => {
  const gallery = (read('art/people/gallery.json') as { cases: Record<string, GallerySeat[]> }).cases;
  const juries = (read('art/people/juries.json') as { cases: Record<string, JurySeat[]> }).cases;
  const jurors = new Map(cast.people.filter((p) => p.juror).map((p) => [p.id, p]));
  const crowd: Record<string, [number, number]> = { provincial: [3, 5], 'kings-bench': [6, 9], appeal: [2, 4] };

  it('fills every gallery with a few different juror bodies, more in the bigger court', () => {
    for (const { id, files } of cases) {
      const seats = gallery[id] ?? [];
      const [lo, hi] = crowd[files[0]!.court ?? 'provincial'] ?? crowd.provincial!;
      expect(seats.length, id).toBeGreaterThanOrEqual(lo);
      expect(seats.length, id).toBeLessThanOrEqual(hi);
      expect(new Set(seats.map((s) => s.body)).size, `${id}: one body twice`).toBe(seats.length);
      expect(new Set(seats.map((s) => s.seat)).size, `${id}: two on one place`).toBe(seats.length);
      for (const s of seats) expect(jurors.has(s.body), `${id}: ${s.body} is a juror body`).toBe(true);
    }
  });

  it("never puts the case's own jurors or a witness's body in the gallery", () => {
    for (const { id, files } of cases) {
      const box = new Set((juries[id] ?? []).map((s) => s.body));
      const bodies = new Set(files.flatMap((c) => courtParties(c)).map((pid) => casting[pid]?.body));
      for (const s of gallery[id] ?? []) {
        expect(box.has(s.body), `${id}: ${s.body} is on the jury`).toBe(false);
        expect(bodies.has(jurors.get(s.body)?.juror), `${id}: ${s.body}`).toBe(false);
      }
    }
  });

  it('dresses each spectator in real colours and ships the game the same gallery', () => {
    for (const [id, seats] of Object.entries(gallery))
      for (const s of seats)
        for (const k of ['top', 'bottom', 'hair'] as const) if (s[k] !== undefined) expect(s[k], `${id} ${s.body} ${k}`).toMatch(/^#[0-9a-f]{6}$/);
    expect(read('public/proof/people/gallery.json')).toEqual(gallery);
  });
});
