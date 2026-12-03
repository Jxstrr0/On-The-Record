// Every case in cases/ must pass the validator in strict mode, and play to a
// verdict under every bot policy.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { playTrial } from '../game/rules/bots.ts';
import { validateCase } from '../game/rules/validate.ts';
import { expand } from '../game/rules/shared.ts';
import type { CaseFile, SharedCaseFile } from '../game/rules/types.ts';

const DIR = new URL('../cases/', import.meta.url).pathname;
const cases = readdirSync(DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(DIR, d.name, 'case.json')))
    // A shared (second-chance) file is checked once from each chair.
  .flatMap((d) => expand(JSON.parse(readFileSync(join(DIR, d.name, 'case.json'), 'utf8')) as CaseFile | SharedCaseFile));

describe('cases', () => {
  it('finds the case folder', () => expect(Array.isArray(cases)).toBe(true));

  for (const c of cases) {
    describe(`${c.id} (${c.path})`, () => {
      it('passes the validator', () => {
        const r = validateCase(c);
        expect(r.errors).toEqual([]);
      });

      if (c.path === 'crown') {
        it('has a scene for a withdrawn charge', () => expect(c.outcomes?.withdrawn?.length).toBeGreaterThan(0));
      }

      it('plays to a verdict for every policy, with and without prep', () => {
        const allFound = [...new Set([...c.investigation.start, ...c.investigation.leads.flatMap((l) => [`lead:${l.id}`, ...l.reveals])])];
        for (const found of [c.investigation.start, allFound]) {
          const theory = c.theories.find((t) => (t.requires ?? []).every((r) => found.includes(r)))!;
          for (const policy of ['expert', 'average', 'random', 'passive'] as const) {
            for (let i = 0; i < 10; i++) {
              const t = playTrial(c, { found, theory: theory.id, granted: [] }, `case-${i}`, policy);
              expect(t.state.verdict).not.toBeNull();
            }
          }
        }
      });
    });
  }
});
