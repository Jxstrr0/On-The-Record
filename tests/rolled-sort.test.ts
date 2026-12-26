// The other side's themes are picked with a sort whose comparisons roll dice.
// Browsers compare in different orders, so the game does that sort itself
// (game/rules/opponent.ts, rolledSort): the same seed must roll the same dice
// in every browser, and the ones Chrome always rolled.
import { afterEach, describe, expect, it } from 'vitest';
import { rolledSort } from '../game/rules/opponent.ts';
import { Trial } from '../game/rules/trial.ts';
import { MINI, FULL_PREP } from './fixtures/mini-case.ts';
import { Rng } from '../game/rules/rng.ts';
import type { CaseFile } from '../game/rules/types.ts';

const native = Array.prototype.sort;
afterEach(() => {
  Array.prototype.sort = native;
});

const three: CaseFile = { ...MINI, opponent: { ...MINI.opponent, themes: [...MINI.opponent.themes, { id: 'ran', label: 'He ran', issues: ['intent'] }, { id: 'lied', label: 'He lied', issues: ['identity'] }] } };

describe('rolledSort', () => {
  it('makes the comparisons Chrome makes, in the same order', () => {
    for (let seed = 0; seed < 400; seed++) {
      const list = Array.from({ length: seed % 9 }, (_, i) => i);
      const run = (sort: (l: number[], c: (a: number, b: number) => number) => void) => {
        const rng = new Rng(`s${seed}`);
        const l = [...list];
        const seen: string[] = [];
        sort(l, (a, b) => {
          seen.push(`${a},${b}`);
          return a - b + (rng.next() - 0.5) * 10;
        });
        return { l, seen };
      };
      expect(run(rolledSort)).toEqual(run((l, c) => l.sort(c)));
    }
  });

  it('gives the other side the same themes and dice in a browser that sorts its own way', () => {
    const start = () => Array.from({ length: 30 }, (_, i) => new Trial(three, FULL_PREP, `s${i}`).state).map((s) => JSON.stringify([s.themes, s.rng]));
    const chrome = start();
    // Another engine: compares every pair from the back.
    Array.prototype.sort = function <T>(this: T[], cmp?: (a: T, b: T) => number): T[] {
      if (!cmp) return native.call(this) as T[];
      for (let i = this.length - 1; i > 0; i--) for (let j = 0; j < i; j++) if (cmp(this[j] as T, this[j + 1] as T) > 0) [this[j], this[j + 1]] = [this[j + 1] as T, this[j] as T];
      return this;
    };
    expect(start()).toEqual(chrome);
  });
});
