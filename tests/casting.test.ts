// The casting rules from tools/casting.ts, checked against the data it wrote:
// every witness, accused and civil client has a body, and the bodies obey
// the rules (same sex, children only as children, uniforms only for that
// job, never one body twice in a case).
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { forChair, isShared } from '../game/rules/shared.ts';
import type { CaseFile, SharedCaseFile } from '../game/rules/types.ts';
import { bodyFor, courtParties, type Casting } from '../game/casting.ts';

const read = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const cast = read('art/people/cast.json') as {
  people: { id: string; sex: 'f' | 'm'; background?: boolean; pool?: { age: string; tags?: string[] } }[];
};
const casting = (read('art/people/casting.json') as { characters: Casting }).characters;
const gameCopy = read('public/proof/people/casting.json') as Casting;
const docket = read('cases/career/docket.json') as {
  paths: Record<string, { cases: (string | string[])[] }[]>;
  secondChance: Record<string, string[]>;
};

const pool = new Map(cast.people.filter((p) => p.pool).map((p) => [p.id, p]));
const own = new Set(cast.people.filter((p) => !p.pool && !p.background).map((p) => p.id));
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
