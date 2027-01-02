// The later career and Bench mode read as finished as the opening: every file
// names the right accused, appeals say what they rest on, and a mixed ruling
// is announced once.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { panelLabel, type PanelDecision } from '../game/rules/panel.ts';
import { expand } from '../game/rules/shared.ts';
import type { CaseFile } from '../game/rules/types.ts';
import { accusedOf } from '../game/ui/roles.ts';

const CASES = new URL('../cases/', import.meta.url).pathname;
const files = (dir: string): CaseFile[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const at = join(dir, e.name);
    if (e.isDirectory()) return files(at);
    if (e.name !== 'case.json' || !existsSync(at)) return [];
    const raw = JSON.parse(readFileSync(at, 'utf8'));
    return expand(raw);
  });
const all = files(CASES);

describe('the case file card', () => {
  it('names the person charged, not whoever came in, on every Crown file', () => {
    const wrong = all.filter((c) => c.kind === 'criminal' && c.playerParty === 'claim' && !/accused|appellant|respondent/.test(c.cast.find((m) => m.id === accusedOf(c))?.role ?? ''));
    expect(all.length).toBeGreaterThan(100);
    expect(wrong.map((c) => `${c.id}: ${accusedOf(c)}`)).toEqual([]);
  });
});

describe('appeals', () => {
  it('names a lead for every fact the player\'s argument rests on', () => {
    const lost: string[] = [];
    for (const c of all) {
      for (const p of c.closing.filter((x) => x.party === c.playerParty)) {
        for (const n of (p.needs ?? []).filter((x) => x.startsWith('fact:'))) if (!c.investigation.leads.some((l) => l.reveals.includes(n))) lost.push(`${c.id}: ${n}`);
      }
    }
    expect(lost).toEqual([]);
  });

  it('announces a mixed ruling once', () => {
    let seen = 0;
    for (const c of all) {
      for (const i of c.issues) {
        if (!i.remedy?.label?.startsWith('The appeal is allowed in part.')) continue;
        seen++;
        const d = { allowed: true, remedy: i.remedy.kind, grounds: [i.id], dissent: null, votes: {} } as unknown as PanelDecision;
        expect(panelLabel(c, d)).toMatch(/^The appeal is allowed in part\. The court is unanimous\. /);
        expect(panelLabel(c, d).match(/The appeal is/g)).toHaveLength(1);
      }
    }
    expect(seen).toBeGreaterThan(0);
  });
});
