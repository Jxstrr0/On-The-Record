// Bench mode (docs/BENCH.md): the player is the judge. AI counsel play both
// tables, the trial waits only for the judge's rulings, and the losing side
// appeals the judge's errors.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BenchSitting, backed, benchable, benchPrep, pendingRuling, sitCase } from '../game/rules/bench.ts';
import { playTrial } from '../game/rules/bots.ts';
import { expand } from '../game/rules/shared.ts';
import { validateCase } from '../game/rules/validate.ts';
import { BENCH_SPEAKER } from '../game/rules/trial.ts';
import type { CaseFile, SharedCaseFile } from '../game/rules/types.ts';

const DIR = new URL('../cases/', import.meta.url).pathname;
const all: CaseFile[] = readdirSync(DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(DIR, d.name, 'case.json')))
  .map((d) => expand(JSON.parse(readFileSync(join(DIR, d.name, 'case.json'), 'utf8')) as CaseFile | SharedCaseFile)[0] as CaseFile);
const cases = all.filter(benchable);
const load = (id: string): CaseFile => {
  const c = cases.find((x) => x.id === id);
  if (!c) throw new Error(`no case ${id}`);
  return c;
};

/** Sit a case until the first objection, ruling right on every motion. */
function toFirstRuling(c: CaseFile, maxSeeds = 60): BenchSitting | null {
  for (let i = 0; i < maxSeeds; i++) {
    const s = new BenchSitting(c, `first-${i}`);
    for (const m of s.unruled()) s.ruleMotion(m.id, backed(m));
    const t = s.startTrial();
    if (t.prompt === 'ruling') return s;
  }
  return null;
}

describe('bench mode', () => {
  it('sits every trial case, but not the Court of Appeal hearings (yet)', () => {
    expect(cases.length).toBeGreaterThan(80);
    expect(all.filter((c) => !benchable(c)).every((c) => c.court === 'appeal')).toBe(true);
  });

  it('plays every case to a judgment, an appeal and a score, for every judge', () => {
    for (const c of cases) {
      for (const policy of ['perfect', 'careful', 'average', 'random'] as const) {
        const s = sitCase(c, 'every', policy);
        expect(s.state.stage, c.id).toBe('done');
        expect(s.state.trial?.verdict, c.id).toBeTruthy();
        expect(s.state.score, c.id).toBeTruthy();
      }
    }
  });

  it('a judge who is always right makes no errors, and every judgment stands', () => {
    for (const c of cases) {
      for (const seed of ['a', 'b']) {
        const s = sitCase(c, seed, 'perfect');
        expect(s.errors(), c.id).toEqual([]);
        expect(s.rulings().every((r) => r.right), c.id).toBe(true);
        expect(s.state.score?.standing, c.id).toBe('standing');
      }
    }
  });

  it('a careless judge is overturned more often than a careful one', () => {
    const count = (policy: 'careful' | 'random'): number => {
      let n = 0;
      for (const c of cases) for (const seed of ['x', 'y', 'z']) if (sitCase(c, seed, policy).state.score?.standing === 'overturned') n++;
      return n;
    };
    expect(count('random')).toBeGreaterThan(count('careful'));
  });

  it('replays a sitting exactly from its seed', () => {
    const c = load('c3-04a-stairwell');
    const a = sitCase(c, 'replay', 'average');
    const b = sitCase(c, 'replay', 'average');
    expect(b.state).toEqual(a.state);
  });

  it('the judge speaks as the player: silent, so text with no voice file', () => {
    const s = sitCase(load('d1-01-porch-light'), 'voice', 'perfect');
    const log = s.state.trial?.log ?? [];
    const judge = s.c.judge.id;
    expect(log.some((e) => e.kind === 'line' && e.speaker === judge && e.lineId?.startsWith('stock.'))).toBe(false);
    for (const e of log.filter((x) => x.speaker === BENCH_SPEAKER)) expect(e.lineId).toBeUndefined();
  });

  it('only rules: counsel play themselves', () => {
    const s = toFirstRuling(load('c1-01-bike-rack'));
    expect(s).toBeTruthy();
    const t = s!.trial;
    expect(t.choices().map((x) => x.label)).toEqual(['Sustained', 'Overruled']);
    expect(() => t.act({ type: 'rest' })).toThrow();
  });

  it('a wrong ruling is an error against the side it hurt', () => {
    let found = 0;
    for (const c of cases) {
      const s = toFirstRuling(c, 10);
      if (!s) continue;
      const t = s.trial;
      const p = pendingRuling(t)!;
      t.act({ type: 'rule', sustain: !p.right });
      const e = t.state.errors[0];
      expect(e, c.id).toBeTruthy();
      // Overruling a good objection hurts the objector; sustaining a bad one hurts the asker.
      expect(e?.kind, c.id).toBe(p.right ? 'good-objection-overruled' : 'bad-objection-sustained');
      expect(e?.against, c.id).toBe(p.right ? (p.asker === 'claim' ? 'defence' : 'claim') : p.asker);
      expect(t.state.bench?.rulings[0]?.right).toBe(false);
      if (++found >= 8) break;
    }
    expect(found).toBeGreaterThan(0);
  });

  it('a motion granted without its basis, or denied with it, is an error', () => {
    let granted = 0;
    let denied = 0;
    for (const c of cases) {
      for (let i = 0; i < 6; i++) {
        const s = new BenchSitting(c, `motion-${i}`);
        for (const m of s.unruled()) {
          s.ruleMotion(m.id, !backed(m));
          const e = s.state.errors.at(-1);
          if (backed(m)) {
            denied++;
            expect(e).toEqual({ kind: 'motion-denied-with-basis', motion: m.id, against: m.party });
          } else {
            granted++;
            expect(e?.kind).toBe('motion-granted-without-basis');
            expect(e?.against).not.toBe(m.party);
          }
        }
      }
    }
    expect(granted).toBeGreaterThan(0);
    expect(denied).toBeGreaterThan(0);
  });

  it('picks up a sitting from its saved state', () => {
    const c = load('c3-07b-one-punch');
    const whole = sitCase(c, 'saved', 'average');
    // The same sitting, stopped after its first ruling and rebuilt from a copy of its state.
    const s = new BenchSitting(c, 'saved');
    for (const m of s.unruled()) s.ruleMotion(m.id, whole.state.motions.find((x) => x.id === m.id)?.granted ?? false);
    const t = s.startTrial();
    const calls = (whole.state.trial?.bench?.rulings ?? []).map((r) => r.sustained);
    let i = 0;
    let copy: BenchSitting | null = null;
    while (t.prompt === 'ruling' && !copy) {
      t.act({ type: 'rule', sustain: calls[i++] as boolean });
      s.update();
      copy = new BenchSitting(c, 'saved', JSON.parse(JSON.stringify(s.state)));
    }
    const go = copy ?? s;
    while (go.trial.prompt === 'ruling') {
      go.trial.act({ type: 'rule', sustain: calls[i++] as boolean });
      go.update();
    }
    go.update();
    expect(go.state.trial?.verdict).toEqual(whole.state.trial?.verdict);
    expect(go.state.score).toEqual(whole.state.score);
  });

  it('leaves career trials alone: no bench state, and the judge keeps their voice', () => {
    const c = load('d1-01-porch-light');
    const t = playTrial(c, benchPrep(c, 'career'), 'career', 'average');
    expect(t.state.bench).toBeUndefined();
    expect(t.state.log.some((e) => e.speaker === BENCH_SPEAKER)).toBe(false);
  });

  describe('bench-only questions', () => {
    const benchIds = (c: CaseFile): Set<string> =>
      new Set(c.witnesses.flatMap((w) => [...w.direct, ...w.cross]).filter((q) => q.bench).map((q) => q.id));
    const withBench = cases.filter((c) => benchIds(c).size > 0);

    it('are written for the stage 1 and 2 cases', () => {
      expect(withBench.length).toBeGreaterThanOrEqual(34);
    });

    it('are never asked in a career trial', () => {
      for (const c of withBench) {
        const ids = benchIds(c);
        for (const policy of ['expert', 'average', 'random'] as const) {
          for (const seed of ['p', 'q', 'r']) {
            const t = playTrial(c, benchPrep(c, seed), seed, policy);
            for (const r of t.state.record) expect(ids.has(r.replace(/^said:/, '')), `${c.id} ${r}`).toBe(false);
            expect(t.state.log.some((e) => e.lineId?.includes('.bench.')), c.id).toBe(false);
          }
        }
      }
    });

    it('are asked from the bench, and nearly always objected to', () => {
      let asked = 0;
      let objected = 0;
      for (const c of withBench) {
        const ids = benchIds(c);
        for (const seed of ['a', 'b', 'c']) {
          const s = sitCase(c, seed, 'perfect');
          if ((s.state.trial?.log ?? []).some((e) => e.lineId?.includes('.bench.'))) asked++;
          objected += s.rulings().filter((r) => ids.has(r.item)).length;
        }
      }
      expect(asked).toBeGreaterThan(withBench.length);
      expect(objected).toBeGreaterThan(withBench.length);
    });

    it('the validator wants a ground, a plain cross question, and nothing depending on one', () => {
      const c = JSON.parse(JSON.stringify(load('c1-01-bike-rack'))) as CaseFile;
      expect(validateCase(c, { strict: false }).errors).toEqual([]);
      const d = c.witnesses.flatMap((w) => w.direct).find((q) => q.bench)!;
      const x = c.witnesses.flatMap((w) => w.cross).find((q) => q.bench)!;
      delete d.objection;
      x.objection = 'leading';
      c.closing[0]!.needs.push(`said:${x.id}`);
      const errors = validateCase(c, { strict: false }).errors.join('\n');
      expect(errors).toContain('must be improper on a ground');
      expect(errors).toContain('counsel may lead on cross');
      expect(errors).toContain(`needs "said:${x.id}"`);
    });
  });
});
