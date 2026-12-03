// The rules engine must stay pure: no graphics, no page, no clock, no
// Math.random. That keeps trials repeatable and lets bots play them fast.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const RULES_DIR = new URL('../game/rules/', import.meta.url).pathname;

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : path.endsWith('.ts') ? [path] : [];
  });
}

const BANNED: [RegExp, string][] = [
  [/Math\.random\s*\(/, 'Math.random (use a seeded stream from rng.ts)'],
  [/Date\.now\s*\(|new Date\s*\(|performance\.now\s*\(/, 'the clock'],
  [/\bdocument\.|\bwindow\.|localStorage|indexedDB/, 'the page or storage'],
  [/from\s+['"]three/, 'three.js'],
  [/from\s+['"]\.\.\/(ui|render)\//, 'the interface or renderer'],
];

describe('rules engine purity', () => {
  for (const file of files(RULES_DIR)) {
    it(`${file.slice(RULES_DIR.length)} stays pure`, () => {
      const text = readFileSync(file, 'utf8');
      for (const [pattern, what] of BANNED) {
        expect(pattern.test(text), `${file} uses ${what}`).toBe(false);
      }
    });
  }
});
