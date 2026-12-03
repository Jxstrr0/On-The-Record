import { describe, expect, it } from 'vitest';
import { Rng, stream } from '../game/rules/rng.ts';

describe('Rng', () => {
  it('repeats exactly from the same seed', () => {
    const a = new Rng('case-01');
    const b = new Rng('case-01');
    for (let i = 0; i < 100; i++) expect(a.next()).toBe(b.next());
  });

  it('gives different streams different numbers', () => {
    expect(stream('s', 'witness').next()).not.toBe(stream('s', 'jury').next());
  });

  it('resumes from a saved state', () => {
    const a = new Rng('save-me');
    a.next();
    const saved = a.save();
    const b = new Rng(saved);
    expect(b.next()).toBe(a.next());
  });

  it('keeps int() inside its range', () => {
    const r = new Rng('range');
    for (let i = 0; i < 1000; i++) {
      const n = r.int(1, 5);
      expect(n).toBeGreaterThanOrEqual(1);
      expect(n).toBeLessThanOrEqual(5);
    }
  });
});
