// Bench mode (docs/BENCH.md): the player is the judge. AI counsel play both
// tables, the trial waits only for the judge's rulings, and the losing side
// appeals the judge's errors.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { AGREED, BURDEN, BenchSitting, backed, benchable, benchPrep, pendingRuling, sitCase, type Finding } from '../game/rules/bench.ts';
import { playTrial } from '../game/rules/bots.ts';
import { expand } from '../game/rules/shared.ts';
import { validateCase } from '../game/rules/validate.ts';
import { BENCH_SPEAKER } from '../game/rules/trial.ts';
import { TUNING } from '../game/rules/tuning.ts';
import { threshold } from '../game/rules/verdict.ts';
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

/** Sit a judge-alone case to its findings, ruling right on everything. */
function toFindings(c: CaseFile, seed: string): BenchSitting {
  const s = new BenchSitting(c, seed);
  for (const m of s.unruled()) s.ruleMotion(m.id, backed(m));
  const t = s.startTrial();
  while (t.prompt === 'ruling') {
    t.act({ type: 'rule', sustain: pendingRuling(t)!.right });
    s.update();
  }
  return s;
}

/** A sound finding on every issue: the way the board leans, resting on evidence for that side (or the burden, or the facts never in dispute). */
function soundFindings(s: BenchSitting): Finding[] {
  const bar = threshold(s.c);
  const book = s.book();
  return s.c.issues.map((i) => {
    const proved = (s.trial.state.proof[i.id] ?? 0) >= bar;
    const side = proved ? 'claim' : 'defence';
    const ev = book.find((p) => p.issue === i.id)!.entries.find((e) => e.helps === side)?.id;
    return { issue: i.id, proved, reasons: [ev ?? (proved ? AGREED : BURDEN)] };
  });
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

  describe('judge-alone findings and the bench book', () => {
    const alone = cases.filter((c) => c.verdictBy === 'judge');
    const bar = (c: CaseFile): number => threshold(c);
    const { close } = TUNING.bench.findings;

    it('a judge-alone trial waits for the findings; a jury decides on its own', () => {
      expect(alone.length).toBeGreaterThan(40);
      for (const c of alone.slice(0, 12)) {
        const s = toFindings(c, 'wait');
        expect(s.trial.prompt, c.id).toBe('findings');
        expect(s.trial.state.verdict, c.id).toBeNull();
        expect(s.state.stage, c.id).toBe('trial');
      }
      const jury = cases.find((c) => c.verdictBy === 'jury')!;
      const j = new BenchSitting(jury, 'wait');
      for (const m of j.unruled()) j.ruleMotion(m.id, backed(m));
      const t = j.startTrial();
      while (t.prompt === 'ruling') t.act({ type: 'rule', sustain: pendingRuling(t)!.right });
      expect(t.prompt).toBe('done');
      expect(t.state.verdict).toBeTruthy();
    });

    it('the bench book holds only what is in evidence, by issue and side, with no numbers', () => {
      for (const c of alone.slice(0, 15)) {
        const s = toFindings(c, 'book');
        const record = new Set(s.trial.state.record);
        const book = s.book();
        expect(book.map((p) => p.issue)).toEqual(c.issues.map((i) => i.id));
        for (const page of book) {
          for (const e of page.entries) {
            expect(record.has(e.id), `${c.id} ${e.id}`).toBe(true);
            expect(Object.keys(e).sort()).toEqual(['helps', 'id', 'label', 'who']);
          }
        }
        expect(book.some((p) => p.entries.length > 0), c.id).toBe(true);
      }
    });

    it('offers the evidence mixed with things that are not evidence, in a seeded order', () => {
      let decoys = 0;
      for (const c of alone.slice(0, 20)) {
        const s = toFindings(c, 'reasons');
        const record = new Set(s.trial.state.record);
        for (const page of s.book()) {
          const opts = s.reasons(page.issue);
          expect(opts.map((o) => o.id)).toEqual(s.reasons(page.issue).map((o) => o.id));
          for (const e of page.entries) expect(opts.some((o) => o.id === e.id)).toBe(true);
          expect(opts.slice(-2).map((o) => o.id)).toEqual([AGREED, BURDEN]);
          decoys += opts.filter((o) => o.id !== AGREED && o.id !== BURDEN && !record.has(o.id)).length;
        }
      }
      expect(decoys).toBeGreaterThan(10);
    });

    it('wants one finding per issue with one or two reasons on offer, and the burden only for not proved', () => {
      const c = alone[0]!;
      const s = toFindings(c, 'rules');
      const good = soundFindings(s);
      expect(() => s.find(good.slice(1))).toThrow();
      expect(() => s.find(good.map((f, i) => (i ? f : { ...f, reasons: [] })))).toThrow();
      expect(() => s.find(good.map((f, i) => (i ? f : { ...f, reasons: ['said:nothing'] })))).toThrow();
      expect(() => s.find(good.map((f, i) => (i ? f : { ...f, proved: true, reasons: [BURDEN] })))).toThrow();
      expect(() => s.find(good.map((f, i) => (i ? f : { ...f, proved: false, reasons: [AGREED] })))).toThrow();
      s.find(good);
      expect(s.state.stage).toBe('done');
      expect(s.trial.state.verdict).toBeTruthy();
    });

    it('sound findings with sound reasons are no error, and the judgment stands', () => {
      for (const c of alone) {
        const s = toFindings(c, 'sound');
        s.find(soundFindings(s));
        expect(s.errors(), c.id).toEqual([]);
        expect(s.state.score?.standing, c.id).toBe('standing');
        expect(s.state.score?.findingsRight, c.id).toBe(c.issues.length);
      }
    });

    it('a conviction the evidence cannot support is an error the accused appeals', () => {
      let found = 0;
      for (const c of alone.filter((x) => x.kind === 'criminal')) {
        const s = toFindings(c, 'convict');
        const weak = c.issues.find((i) => (s.trial.state.proof[i.id] ?? 0) < bar(c) - close);
        if (!weak) continue;
        const f = soundFindings(s).map((x) => ({ ...x, proved: true, reasons: [s.reasons(x.issue)[0]!.id === BURDEN ? AGREED : s.reasons(x.issue).find((o) => o.id !== BURDEN)!.id] }));
        s.find(f);
        expect(s.errors().some((e) => e.kind === 'unreasonable-finding' && e.issue === weak.id && e.against === 'defence'), c.id).toBe(true);
        expect(s.state.appeal?.appellant, c.id).toBe('defence');
        expect(s.state.appeal?.grounds[0]?.strength, c.id).not.toBe('slight');
        if (++found >= 6) break;
      }
      expect(found).toBeGreaterThan(0);
    });

    it('the Crown cannot appeal an acquittal on the weighing alone, but can on a reason that is not evidence', () => {
      let clean = 0;
      let tainted = 0;
      for (const c of alone.filter((x) => x.kind === 'criminal')) {
        for (const seed of ['acquit', 'acquit-2']) {
          const s = toFindings(c, seed);
          const strong = c.issues.filter((i) => (s.trial.state.proof[i.id] ?? 0) >= bar(c) + close);
          if (strong.length !== c.issues.length) continue;
          const record = new Set(s.trial.state.record);
          const decoy = s.reasons(c.issues[0]!.id).find((o) => o.id !== AGREED && o.id !== BURDEN && !record.has(o.id));
          const sat = new BenchSitting(c, seed, JSON.parse(JSON.stringify(s.state)));
          // An acquittal on every issue, resting on the burden: a finding of fact, so nothing to appeal.
          s.find(c.issues.map((i) => ({ issue: i.id, proved: false, reasons: [BURDEN] })));
          expect(s.errors(), c.id).toEqual([]);
          expect(s.state.score?.standing, c.id).toBe('standing');
          clean++;
          if (!decoy) continue;
          // The same acquittal, resting on something that isn't evidence: an error of law, and the finding can't stand without it.
          sat.find(c.issues.map((i, n) => ({ issue: i.id, proved: false, reasons: [n === 0 ? decoy.id : BURDEN] })));
          expect(sat.errors().some((e) => e.kind === 'reason-not-evidence' && e.against === 'claim'), c.id).toBe(true);
          expect(sat.state.appeal?.appellant, c.id).toBe('claim');
          // How strong depends on how far the board sits past the bar: material, or decisive when far.
          expect(['material', 'decisive'], c.id).toContain(sat.state.appeal?.grounds[0]?.strength);
          tainted++;
        }
      }
      expect(clean).toBeGreaterThan(0);
      expect(tainted).toBeGreaterThan(0);
    });

    it('a reason that is not evidence, behind a finding the evidence bears out anyway, is a slight error', () => {
      let found = 0;
      for (const c of alone) {
        const s = toFindings(c, 'slight');
        const record = new Set(s.trial.state.record);
        const good = soundFindings(s);
        const at = good.findIndex((f) => s.reasons(f.issue).some((o) => o.id !== AGREED && o.id !== BURDEN && !record.has(o.id)));
        if (at < 0) continue;
        const f = good[at]!;
        const decoy = s.reasons(f.issue).find((o) => o.id !== AGREED && o.id !== BURDEN && !record.has(o.id))!;
        s.find(good.map((x, i) => (i === at ? { ...x, reasons: [x.reasons[0]!, decoy.id] } : x)));
        const errs = s.errors();
        expect(errs, c.id).toEqual([{ kind: 'reason-not-evidence', issue: f.issue, reason: decoy.id, against: f.proved ? 'defence' : 'claim' }]);
        if (s.state.appeal) expect(s.state.appeal.grounds[0]?.strength, c.id).toBe('slight');
        expect(s.state.score?.reasonsSound, c.id).toBe((s.state.score?.reasons ?? 0) - 1);
        if (++found >= 8) break;
      }
      expect(found).toBeGreaterThan(3);
    });

    it('a close call stands either way', () => {
      let found = 0;
      for (const c of alone) {
        for (const seed of ['close-1', 'close-2', 'close-3']) {
          const s = toFindings(c, seed);
          const near = c.issues.find((i) => Math.abs((s.trial.state.proof[i.id] ?? 0) - bar(c)) < close);
          if (!near) continue;
          const f = soundFindings(s).map((x) => (x.issue === near.id ? { ...x, proved: !x.proved, reasons: [x.proved ? BURDEN : (s.book().find((p) => p.issue === x.issue)!.entries.find((e) => e.helps === 'claim')?.id ?? AGREED)] } : x));
          s.find(f);
          expect(s.errors().filter((e) => e.kind === 'unreasonable-finding'), c.id).toEqual([]);
          found++;
        }
      }
      expect(found).toBeGreaterThan(0);
    });

    it('picks up at the findings from a saved sitting', () => {
      const c = alone[3]!;
      const a = toFindings(c, 'resume');
      const b = new BenchSitting(c, 'resume', JSON.parse(JSON.stringify(a.state)));
      expect(b.trial.prompt).toBe('findings');
      expect(b.reasons(c.issues[0]!.id)).toEqual(a.reasons(c.issues[0]!.id));
      a.find(soundFindings(a));
      b.find(soundFindings(b));
      expect(b.state.score).toEqual(a.state.score);
      expect(b.state.trial?.verdict).toEqual(a.state.trial?.verdict);
    });
  });

  describe('bench-only questions', () => {
    const benchIds = (c: CaseFile): Set<string> =>
      new Set(c.witnesses.flatMap((w) => [...w.direct, ...w.cross]).filter((q) => q.bench).map((q) => q.id));
    const withBench = cases.filter((c) => benchIds(c).size > 0);

    it('are written for every stage', () => {
      expect(withBench.length).toBeGreaterThanOrEqual(85);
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
