// Bench mode (docs/BENCH.md): the player is the judge. AI counsel play both
// tables, the trial waits only for the judge's rulings, and the losing side
// appeals the judge's errors.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { AGREED, BURDEN, BenchSitting, asksReason, backed, benchable, benchPrep, changes, chargeErrors, fairnessCount, hearAppeal, pendingRuling, precharge, sitCase, soundSubmission, stepInErrors, type Finding } from '../game/rules/bench.ts';
import { accusedTestified, chargeJury, instructions, modelCharge, needed, WRONG, type InstructionId } from '../game/rules/charge.ts';
import { juryVerdict } from '../game/rules/jury.ts';
import { botAction, playTrial } from '../game/rules/bots.ts';
import { Rng } from '../game/rules/rng.ts';
import { expand } from '../game/rules/shared.ts';
import { validateCase } from '../game/rules/validate.ts';
import { BENCH_SPEAKER, rightRulingReason, rulingReasonText, type StepChoice, Trial } from '../game/rules/trial.ts';
import { MISREAD, REASON } from '../game/rules/stock.ts';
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

/** The right call on a moment to step in. */
function rightStep(t: Trial): StepChoice {
  const step = t.state.bench!.step!;
  if (step.kind === 'move-on') return step.should ? 'move-on' : 'let-go';
  if (step.kind === 'recess') return step.allowed ? 'grant' : 'refuse';
  if (step.kind === 'ask') return 'ask';
  const p = step.qualify[0];
  return p ? (p === 'claim' ? 'warn-claim' : 'warn-defence') : 'carry-on';
}

/** Make the right call on every moment to step in, until something else is waiting. */
function stepRight(s: BenchSitting): void {
  while (s.trial.prompt === 'step-in') {
    s.trial.act({ type: 'step-in', choice: rightStep(s.trial) });
    s.update();
  }
}

/** Rule right and step in right on everything, until the trial wants something else. */
function settle(s: BenchSitting): void {
  for (;;) {
    stepRight(s);
    if (s.trial.prompt !== 'ruling') return;
    s.trial.act({ type: 'rule', sustain: pendingRuling(s.trial)!.right });
    s.update();
  }
}

/** Sit a case until the first objection, ruling right on every motion. */
function toFirstRuling(c: CaseFile, maxSeeds = 60): BenchSitting | null {
  for (let i = 0; i < maxSeeds; i++) {
    const s = new BenchSitting(c, `first-${i}`);
    for (const m of s.unruled()) s.ruleMotion(m.id, backed(m));
    s.startTrial();
    stepRight(s);
    if (s.trial.prompt === 'ruling') return s;
  }
  return null;
}

/** Sit a judge-alone case to its findings, ruling right on everything. */
function toFindings(c: CaseFile, seed: string): BenchSitting {
  const s = new BenchSitting(c, seed);
  for (const m of s.unruled()) s.ruleMotion(m.id, backed(m));
  s.startTrial();
  settle(s);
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
        // (Right step-ins can still pile up against one side: see 'the fairness count'.)
        expect(s.errors().filter((e) => e.kind !== 'unfair-trial'), c.id).toEqual([]);
        if (s.errors().length) continue;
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
    s.startTrial();
    // Replay the whole sitting's calls in order: its rulings and its step-ins.
    const calls = whole.state.trial?.bench?.rulings ?? [];
    const steps = (whole.state.trial?.bench?.stepIns ?? []).map((x) => x.choice);
    let i = 0;
    let j = 0;
    const next = (x: BenchSitting): boolean => {
      const p = x.trial.prompt;
      if (p === 'ruling') {
        const r = calls[i++]!;
        x.trial.act({ type: 'rule', sustain: r.sustained, ...(r.reason ? { reason: r.reason } : {}) });
      }
      else if (p === 'step-in') x.trial.act({ type: 'step-in', choice: steps[j++] as StepChoice });
      else return false;
      x.update();
      return true;
    };
    let copy: BenchSitting | null = null;
    while (!copy && next(s)) copy = new BenchSitting(c, 'saved', JSON.parse(JSON.stringify(s.state)));
    const go = copy ?? s;
    while (next(go));
    if (go.trial.prompt === 'charge') {
      // the same draft before counsel, then the same charge
      if (whole.state.conference) go.conference(whole.state.conference.draft);
      go.charge(whole.state.charge ?? []);
    }
    go.update();
    expect(go.state.trial?.verdict).toEqual(whole.state.trial?.verdict);
    expect(go.state.score).toEqual(whole.state.score);
  });

  it('counsel leave out grounds that changed nothing, and seldom appeal on a slight ground alone', () => {
    let skipped = 0;
    let filed = 0;
    for (const c of cases) {
      for (let i = 0; i < 4; i++) {
        const s = sitCase(c, `file-${i}`, 'average');
        const t = s.state.trial;
        if (!t?.verdict || c.verdictBy === 'panel') continue;
        const own = s.state.appeal;
        const always = hearAppeal(c, t, s.errors(), s.state.prep, s.state.findings ?? undefined, true);
        for (const g of always?.grounds ?? []) expect(g.strength, c.id).not.toBe('none');
        if (own) {
          // Filed: the same appeal as one that had to be heard.
          expect(own, c.id).toEqual(always);
          filed++;
        } else if (always) {
          // Not filed: only ever a slight appeal.
          expect(always.strength, c.id).toBe('slight');
          skipped++;
        }
      }
    }
    expect(filed).toBeGreaterThan(50);
    // About TUNING.bench.appealSlight of the slight ones go ahead.
    expect(skipped).toBeGreaterThan(20);
  });

  describe('the reason for each ruling', () => {
    it('offers three reasons for either call: the right one, one that misreads the law, one from elsewhere', () => {
      let found = 0;
      for (const c of cases) {
        const s = toFirstRuling(c, 10);
        if (!s) continue;
        const t = s.trial;
        const p = t.state.pending!;
        for (const sustain of [true, false]) {
          const offered = t.rulingReasons(sustain);
          expect(offered, c.id).toHaveLength(3);
          expect(new Set(offered.map((r) => r.id)).size).toBe(3);
          // The same list every time it's asked for while the objection waits.
          expect(t.rulingReasons(sustain)).toEqual(offered);
          const ids = offered.map((r) => r.id);
          expect(ids, c.id).toContain(rightRulingReason(p.kind, p.ground!, sustain));
          if (sustain || p.ground !== 'leading' || p.kind !== 'cross') expect(ids.some((id) => id.startsWith('misread:'))).toBe(true);
          for (const r of offered) expect(r.text).toBe(rulingReasonText(r.id));
        }
        expect(() => t.act({ type: 'rule', sustain: true, reason: 'cross' === rightRulingReason(p.kind, p.ground!, false) ? 'nonsense' : 'cross' })).toThrow('not on offer');
        if (++found >= 10) break;
      }
      expect(found).toBeGreaterThan(5);
    });

    it('the judge says the reason picked, and the ruling keeps it', () => {
      const s = [...cases].map((c) => toFirstRuling(c, 10)).find((x) => !!x)!;
      const t = s.trial;
      const p = pendingRuling(t)!;
      const pick = t.rulingReasons(p.right).find((r) => r.id.startsWith('misread:'))!;
      t.act({ type: 'rule', sustain: p.right, reason: pick.id });
      const said = t.state.log.filter((e) => e.kind === 'line' && e.speaker === BENCH_SPEAKER).map((e) => e.text);
      expect(said).toContain(pick.text);
      expect(t.state.bench?.rulings[0]).toMatchObject({ right: true, reason: pick.id, reasonRight: false });
    });

    it('words every reason id, and refuses ones that are not', () => {
      expect(rulingReasonText('cross')).toBe(REASON.leadingOnCross);
      expect(rulingReasonText('sustained:hearsay')).toBe(REASON.sustained.hearsay);
      expect(rulingReasonText('wrong:relevance')).toBe(REASON.wrongGround.relevance);
      expect(rulingReasonText('misread:overrule:leading')).toBe(MISREAD.overrule.leading);
      for (const bad of ['', 'sustained', 'sustained:gossip', 'misread:hearsay', 'cross:leading', 'wrong:hearsay:x']) expect(rulingReasonText(bad)).toBeNull();
      // Leading is allowed on cross: that's the reason to overrule, not that the question isn't leading.
      expect(rightRulingReason('cross', 'leading', false)).toBe('cross');
      expect(rightRulingReason('testimony', 'leading', false)).toBe('wrong:leading');
      expect(rightRulingReason('cross', 'hearsay', true)).toBe('sustained:hearsay');
    });

    it('a right ruling for the wrong reason still stands, but costs a little on the score', () => {
      const c = cases.filter(asksReason).find((x) => x.verdictBy === 'judge' && !!toFirstRuling(x, 10))!;
      const sit = (reasons: 'right' | 'wrong' | 'none'): BenchSitting => {
        const s = toFirstRuling(c, 10)!;
        for (;;) {
          stepRight(s);
          if (s.trial.prompt !== 'ruling') break;
          const p = pendingRuling(s.trial)!;
          const pend = s.trial.state.pending!;
          const right = rightRulingReason(pend.kind, pend.ground!, p.right);
          const reason = reasons === 'none' ? undefined : reasons === 'right' ? right : s.trial.rulingReasons(p.right).find((r) => r.id !== right)!.id;
          s.trial.act({ type: 'rule', sustain: p.right, ...(reason ? { reason } : {}) });
          s.update();
        }
        s.find(soundFindings(s));
        return s;
      };
      const good = sit('right').state.score!;
      const bad = sit('wrong').state.score!;
      const none = sit('none').state.score!;
      expect(good.standing).toBe(bad.standing);
      expect(good.right).toBe(good.rulings);
      expect(good).toMatchObject({ rulingReasons: good.rulings, rulingReasonsRight: good.rulings });
      expect(bad).toMatchObject({ rulingReasons: good.rulings, rulingReasonsRight: 0 });
      expect(bad.points).toBe(Math.round(good.points * Math.max(0, 1 - TUNING.bench.wrongReason * good.rulings)));
      // Filled in from the ground: no reasons counted, nothing off.
      expect(none).toMatchObject({ rulingReasons: 0, rulingReasonsRight: 0, points: good.points });
    });

    it("the player's own wrong call is never \"noted for the record\": that would give it away", () => {
      let found = 0;
      for (const c of cases) {
        const s = toFirstRuling(c, 10);
        if (!s) continue;
        const p = pendingRuling(s.trial)!;
        if (!p.right) continue;
        s.trial.act({ type: 'rule', sustain: false });
        expect(s.trial.state.log.some((e) => e.text === REASON.judgeErrs), c.id).toBe(false);
        if (++found >= 5) break;
      }
      expect(found).toBeGreaterThan(0);
    });

    it('judge bots pick reasons only where the case asks for them, the right one with their policy\'s chance', () => {
      const asks = cases.filter(asksReason);
      expect(asks.length).toBeGreaterThan(0);
      expect(cases.some((c) => !asksReason(c))).toBe(true);
      let given = 0;
      let right = 0;
      for (const c of cases) {
        for (const r of sitCase(c, 'why', 'careful').state.trial?.bench?.rulings ?? []) {
          if (!asksReason(c)) expect(r.reason).toBeUndefined();
          else if (r.right) {
            given++;
            if (r.reasonRight) right++;
          }
        }
      }
      expect(right / given).toBeGreaterThan(0.85);
    });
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

    it('a judge-alone trial waits for the findings; a jury waits for its charge', () => {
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
      settle(j);
      expect(t.prompt).toBe('charge');
      expect(() => j.find([])).toThrow();
      j.charge([...needed(jury, t.state)]);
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

  describe('improper questions', () => {
    const benchIds = (c: CaseFile): Set<string> =>
      new Set(c.witnesses.flatMap((w) => [...w.direct, ...w.cross]).filter((q) => q.bench).map((q) => q.id));
    const withBench = cases.filter((c) => benchIds(c).size > 0);

    it('are written for every stage', () => {
      expect(withBench.length).toBeGreaterThanOrEqual(85);
    });

    it("are only opposing counsel's to try in a career trial, for the player to object to", () => {
      let tried = 0;
      let trials = 0;
      for (const c of withBench) {
        const ids = benchIds(c);
        for (const seed of ['p', 'q', 'r']) {
          const t = new Trial(c, benchPrep(c, seed), seed);
          const rng = new Rng(seed);
          trials++;
          for (let i = 0; i < 2000 && t.prompt !== 'done'; i++) {
            for (const ch of t.choices()) if ('id' in ch.action) expect(ids.has(ch.action.id), `${c.id} offers ${ch.action.id}`).toBe(false);
            if (t.state.pending && ids.has(t.state.pending.id)) {
              tried++;
              expect(t.state.pending.asker, c.id).toBe(t.opponent);
            }
            t.act(botAction(t, 'average', rng));
          }
        }
      }
      // About one a trial, so objecting is worth listening for.
      expect(tried / trials).toBeGreaterThan(0.7);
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

describe('the jury charge (bench mode step 3)', () => {
  const juries = cases.filter((c) => c.verdictBy === 'jury' && c.kind === 'criminal');

  /** Sit a jury case to its charge, ruling right on everything. */
  function toCharge(c: CaseFile, seed: string): BenchSitting {
    const s = new BenchSitting(c, seed);
    for (const m of s.unruled()) s.ruleMotion(m.id, backed(m));
    const t = s.startTrial();
    settle(s);
    expect(t.prompt, c.id).toBe('charge');
    return s;
  }

  it('the charge starts from the model charge: what every jury needs, whatever the trial', () => {
    for (const c of juries) {
      const s = toCharge(c, 'model');
      const model = s.modelCharge();
      expect(model).toEqual(modelCharge(c));
      expect(model.slice(0, 2), c.id).toEqual(['burden', 'elements']);
      expect(model.includes('lesser'), c.id).toBe(!!c.lesser);
      const need = needed(c, s.trial.state);
      for (const id of model) expect(need.has(id), `${c.id} ${id}`).toBe(true);
      // The rest of what the trial needs is the judge's to add.
      expect(need.size, c.id).toBeGreaterThan(model.length);
    }
  });

  it('offers every instruction and the three wrong ones, in a seeded order; the lesser offence only when there is one', () => {
    expect(juries.length).toBeGreaterThan(15);
    for (const c of juries) {
      const ids = instructions(c, 'x').map((i) => i.id);
      for (const id of ['burden', 'elements', 'not-evidence', 'prior', 'silence', 'account', ...WRONG]) expect(ids, c.id).toContain(id);
      expect(ids.includes('lesser'), c.id).toBe(!!c.lesser);
      expect(instructions(c, 'x').map((i) => i.id)).toEqual(ids);
      expect(instructions(c, 'x').find((i) => i.id === 'elements')!.text).toContain(c.issues[0]!.question);
    }
    const c = juries[0]!;
    const orders = new Set(['a', 'b', 'c', 'd', 'e'].map((seed) => instructions(c, seed).map((i) => i.id).join()));
    expect(orders.size).toBeGreaterThan(1);
  });

  it('a trial needs the burden, the elements, and what its record calls for', () => {
    let testified = 0;
    let silent = 0;
    for (const c of juries.slice(0, 12)) {
      const s = toCharge(c, 'need');
      const t = s.trial.state;
      const need = needed(c, t);
      expect(need.has('burden') && need.has('elements'), c.id).toBe(true);
      expect(need.has('lesser'), c.id).toBe(!!c.lesser);
      expect(need.has('prior'), c.id).toBe(t.record.some((r) => r.startsWith('impeached:')));
      expect(need.has('not-evidence'), c.id).toBe((t.bench?.points ?? []).some((p) => !p.proved));
      const spoke = accusedTestified(c, t);
      expect(need.has('account'), c.id).toBe(spoke);
      expect(need.has('silence'), c.id).toBe(!spoke);
      if (spoke) testified++;
      else silent++;
    }
    expect(testified).toBeGreaterThan(0);
    expect(silent + testified).toBe(12);
  });

  it('a proper charge changes nothing: the jury decides as it would with counsel in every chair', () => {
    for (const c of juries) {
      const s = toCharge(c, 'proper');
      const t = s.trial.state;
      const before = juryVerdict(c, t.jury!, threshold(c));
      s.charge([...needed(c, t)]);
      expect(s.state.errors.filter((e) => e.kind.startsWith('charge')), c.id).toEqual([]);
      expect(t.verdict!.jury!.votes, c.id).toEqual(before.votes);
      expect(s.state.score!.chargeGiven, c.id).toBe(s.state.score!.charge);
      expect(s.state.score!.chargeWrong, c.id).toBe(0);
    }
  });

  it('each gap and each wrong instruction is an error; surplus is not', () => {
    const c = juries.find((x) => x.lesser)!;
    const s = toCharge(c, 'gaps');
    const t = s.trial.state;
    const need = [...needed(c, t)];
    const surplus = (['silence', 'account', 'prior', 'not-evidence'] as InstructionId[]).filter((id) => !need.includes(id));
    const errs = chargeErrors(c, t, [...need.filter((id) => id !== 'burden' && id !== 'lesser'), 'wrong-prefer', ...surplus]);
    expect(errs.map((e) => `${e.kind}:${e.instruction}`).sort()).toEqual(['charge-missing:burden', 'charge-missing:lesser', 'charge-wrong:wrong-prefer'].sort());
    expect(errs.find((e) => e.instruction === 'burden')!.against).toBe('defence');
    expect(errs.find((e) => e.instruction === 'wrong-prefer')!.against).toBe('defence');
  });

  it('a gap moves the jury the way the law says it would', () => {
    const c = juries.find((x) => x.lesser)!;
    const s = toCharge(c, 'moves');
    const t = s.trial.state;
    const need = [...needed(c, t)];
    const proper = chargeJury(c, t, t.jury!, need);
    expect(proper.vote).toEqual({ barDrop: 0, noLesser: false });
    expect(proper.jury).toEqual(t.jury);
    const k = TUNING.bench.charge;
    expect(chargeJury(c, t, t.jury!, need.filter((x) => x !== 'burden')).vote.barDrop).toBe(k.noBurden);
    expect(chargeJury(c, t, t.jury!, [...need, 'wrong-likely']).vote.barDrop).toBe(k.likely);
    expect(chargeJury(c, t, t.jury!, need.filter((x) => x !== 'lesser')).vote.noLesser).toBe(true);
    const leans = (j: typeof t.jury): number[] => Object.values(j!).map((b) => b.lean);
    const noElements = chargeJury(c, t, t.jury!, need.filter((x) => x !== 'elements')).jury;
    leans(noElements).forEach((l, i) => expect(l).toBeGreaterThanOrEqual(leans(t.jury)[i]!));
    const wrongSilence = chargeJury(c, t, t.jury!, [...need, 'wrong-silence']).jury;
    leans(wrongSilence).forEach((l, i) => expect(l).toBeGreaterThanOrEqual(leans(t.jury)[i]!));
    // The charge works on a copy: the jury as it heard the trial is untouched.
    expect(t.jury).toEqual(proper.jury);
  });

  it('with no lesser offence left to it, no bloc votes for one', () => {
    let lesser = 0;
    for (const c of juries.filter((x) => x.lesser)) {
      for (const seed of ['l1', 'l2', 'l3']) {
        const s = toCharge(c, seed);
        const t = s.trial.state;
        if (Object.values(juryVerdict(c, t.jury!, threshold(c)).votes).includes('lesser')) lesser++;
        s.charge([...needed(c, t)].filter((x) => x !== 'lesser'));
        expect(Object.values(t.verdict!.jury!.votes), c.id).not.toContain('lesser');
      }
    }
    expect(lesser).toBeGreaterThan(0);
  });

  it('counsel sometimes overreach in front of the bench, and the charge must answer it', () => {
    let over = 0;
    let sittings = 0;
    for (const c of juries) {
      for (const seed of ['o1', 'o2', 'o3']) {
        const s = toCharge(c, seed);
        sittings++;
        if ((s.trial.state.bench?.points ?? []).some((p) => !p.proved)) over++;
      }
    }
    // About a third of sittings have a side overreach (TUNING.bench.charge.overreach, per side).
    expect(over / sittings).toBeGreaterThan(0.2);
    expect(over / sittings).toBeLessThan(0.8);
  });

  it('turns the charge into grounds of appeal, a misdirection on reasonable doubt never only slight', () => {
    let grounds = 0;
    for (const c of juries) {
      for (const seed of ['g1', 'g2']) {
        const s = toCharge(c, seed);
        s.charge([...needed(c, s.trial.state)].filter((x) => x !== 'burden').concat('wrong-likely'));
        const a = s.state.appeal;
        if (!a || a.appellant !== 'defence') continue;
        const errs = s.errors();
        for (const g of a.grounds) {
          const e = errs[g.error]!;
          if (e.kind === 'charge-missing' || e.kind === 'charge-wrong') {
            grounds++;
            expect(['material', 'decisive'], c.id).toContain(g.strength);
            expect(g.title).toMatch(/charge to the jury left out|jury was wrongly told/);
          }
        }
      }
    }
    expect(grounds).toBeGreaterThan(5);
  });

  it('checks the charge it is given', () => {
    const c = juries[0]!;
    const s = toCharge(c, 'check');
    expect(() => s.charge(['burden', 'burden'])).toThrow('once');
    expect(() => s.charge(['made-up' as InstructionId])).toThrow('on offer');
    if (!c.lesser) expect(() => s.charge(['lesser'])).toThrow('on offer');
    s.charge(['burden', 'elements']);
    expect(() => s.charge(['burden'])).toThrow('No jury to charge');
  });

  it('judge bots, after hearing counsel: a careful judge charges nearly every jury right, a random one rarely', () => {
    const tally = (policy: 'careful' | 'random'): number => {
      let right = 0;
      let n = 0;
      for (const c of juries) {
        // a sitting's own seed, as in the game (a shared one would share every roll)
        const s = sitCase(c, `bots:${c.id}`, policy);
        const sc = s.state.score!;
        n++;
        if (sc.chargeGiven === sc.charge && sc.chargeWrong === 0) right++;
      }
      return right / n;
    };
    expect(tally('careful')).toBeGreaterThan(0.7);
    expect(tally('random')).toBeLessThan(0.2);
  });
});

describe('the pre-charge conference (bench mode, finishing)', () => {
  const juries = cases.filter((c) => c.verdictBy === 'jury' && c.kind === 'criminal');
  function toCharge(c: CaseFile, seed: string): BenchSitting {
    const s = new BenchSitting(c, seed);
    for (const m of s.unruled()) s.ruleMotion(m.id, backed(m));
    s.startTrial();
    settle(s);
    return s;
  }

  it('counsel ask for what a draft leaves out and object to what misstates the law, most of the time', () => {
    let asked = 0;
    let missing = 0;
    let objected = 0;
    let wrong = 0;
    for (const c of juries) {
      for (const seed of ['p1', 'p2', 'p3']) {
        const s = toCharge(c, `${c.id}:${seed}`);
        const need = needed(c, s.trial.state);
        // A draft with only the burden, and every wrong instruction.
        const draft: InstructionId[] = ['burden', ...WRONG];
        const subs = precharge(c, s.trial.state, draft, s.state.seed);
        for (const id of need) if (!draft.includes(id)) {
          missing++;
          if (subs.some((x) => x.ask === 'add' && x.instruction === id)) asked++;
        }
        for (const id of WRONG) {
          wrong++;
          const o = subs.find((x) => x.ask === 'remove' && x.instruction === id);
          if (o) {
            objected++;
            expect(o.party).toBe('defence');
          }
        }
        // every submission has words, and the Crown speaks first
        for (const x of subs) expect(x.text.length, c.id).toBeGreaterThan(20);
        expect(subs.map((x) => x.party).join(' ')).toMatch(/^(claim ?)*(defence ?)*$/);
      }
    }
    expect(asked / missing).toBeGreaterThan(TUNING.bench.precharge.askMissing - 0.1);
    expect(objected / wrong).toBeGreaterThan(TUNING.bench.precharge.objectWrong - 0.1);
  });

  it('counsel are sometimes wrong: now and then a side asks for what suits it, not what the law needs', () => {
    let unsound = 0;
    let n = 0;
    for (const c of juries) {
      for (const seed of ['m1', 'm2', 'm3', 'm4']) {
        const s = toCharge(c, `${c.id}:${seed}`);
        const draft = [...needed(c, s.trial.state)];
        const subs = precharge(c, s.trial.state, draft, s.state.seed);
        n++;
        // a proper draft draws no sound request, only a misguided one
        for (const x of subs) expect(soundSubmission(c, s.trial.state, x), `${c.id} ${x.instruction}`).toBe(false);
        if (subs.length) unsound++;
      }
    }
    expect(unsound / n).toBeGreaterThan(0.15);
    expect(unsound / n).toBeLessThan(0.55);
  });

  it('is held once, on a draft from the list, before the charge; the same draft hears the same submissions', () => {
    const c = juries[0]!;
    const s = toCharge(c, 'once');
    expect(() => s.conference(['made-up' as InstructionId])).toThrow('on offer');
    const first = s.conference(['burden']);
    expect(s.state.conference?.draft).toEqual(['burden']);
    expect(s.conference(['burden', 'elements'])).toEqual(first);
    expect(precharge(c, s.trial.state, ['burden'], s.state.seed)).toEqual(first);
  });

  it('an error counsel raised and the judge let stand is never only slight', () => {
    let raised = 0;
    for (const c of juries) {
      for (const seed of ['r1', 'r2']) {
        const s = toCharge(c, `${c.id}:${seed}`);
        const draft = [...needed(c, s.trial.state)].concat('wrong-silence', 'wrong-prefer');
        const subs = s.conference(draft);
        s.charge(draft);
        const errs = s.errors();
        for (const e of errs) {
          if (e.kind !== 'charge-wrong') continue;
          const said = subs.some((x) => x.ask === 'remove' && x.instruction === e.instruction && x.party === e.against);
          expect(!!e.raised, c.id).toBe(said);
        }
        const a = s.state.appeal;
        for (const g of a?.grounds ?? []) {
          const e = errs[g.error]!;
          if (e.kind === 'charge-wrong' && e.raised) {
            raised++;
            expect(['material', 'decisive'], c.id).toContain(g.strength);
          }
        }
      }
    }
    expect(raised).toBeGreaterThan(3);
  });
});

describe('running the courtroom (bench mode step 4)', () => {
  type Kind = 'move-on' | 'recess' | 'warn';
  /**
   * Sit cases, ruling and stepping in right, until a moment of this kind
   * comes up that `want` accepts. Returns the sitting paused on it.
   */
  function toMoment(kind: Kind, want: (s: BenchSitting) => boolean = () => true): BenchSitting {
    for (const c of cases) {
      for (const seed of ['m1', 'm2', 'm3', 'm4']) {
        const s = new BenchSitting(c, seed);
        for (const m of s.unruled()) s.ruleMotion(m.id, backed(m));
        const t = s.startTrial();
        for (let guard = 0; guard < 500; guard++) {
          if (t.prompt === 'step-in') {
            if (t.state.bench!.step!.kind === kind && want(s)) return s;
            t.act({ type: 'step-in', choice: rightStep(t) });
          } else if (t.prompt === 'ruling') {
            t.act({ type: 'rule', sustain: pendingRuling(t)!.right });
          } else break;
          s.update();
        }
      }
    }
    throw new Error(`no ${kind} moment found`);
  }
  const step = (s: BenchSitting) => s.trial.state.bench!.step!;

  it('pauses for every kind of step-in, with the choices each one offers', () => {
    const labels = (s: BenchSitting): string[] => s.trial.choices().map((x) => (x.action as { choice: string }).choice);
    expect(labels(toMoment('move-on'))).toEqual(['move-on', 'let-go']);
    expect(labels(toMoment('recess'))).toEqual(['grant', 'refuse']);
    expect(labels(toMoment('warn'))).toEqual(['carry-on', 'warn-claim', 'warn-defence']);
    const s = toMoment('move-on');
    expect(() => s.trial.act({ type: 'step-in', choice: 'grant' })).toThrow('Move on, or let it go');
    const done = sitCase(cases[0]!, 'done', 'perfect');
    expect(() => done.trial.act({ type: 'step-in', choice: 'carry-on' })).toThrow('No moment to step in');
  });

  it('"Move on" cuts the question off; letting it go lets counsel ask it', () => {
    const a = toMoment('move-on');
    const { id } = step(a) as { id: string };
    const stand = a.trial.state.stand!;
    a.trial.act({ type: 'step-in', choice: 'move-on' });
    a.update();
    expect(a.trial.state.record.some((r) => r.endsWith(`:${id}`))).toBe(false);
    expect(a.trial.state.witnesses[stand]!.used).toContain(id);
    expect(a.trial.state.log.some((e) => e.speaker === BENCH_SPEAKER && e.text === 'Move on, Counsel.')).toBe(true);
    const b = toMoment('move-on');
    const other = (step(b) as { id: string }).id;
    b.trial.act({ type: 'step-in', choice: 'let-go' });
    expect(b.trial.state.log.some((e) => e.lineId && b.c.witnesses.some((w) => [...w.direct, ...w.cross].some((q) => q.id === other && q.lines[0] === e.lineId)))).toBe(true);
  });

  it('cutting off a line that was going somewhere is an error against the side asking', () => {
    const s = toMoment('move-on', (x) => !(step(x) as { should: boolean }).should);
    const { asker, id } = step(s) as { asker: 'claim' | 'defence'; id: string };
    s.trial.act({ type: 'step-in', choice: 'move-on' });
    s.update();
    const e = s.errors().find((x) => x.kind === 'cut-off');
    expect(e).toMatchObject({ kind: 'cut-off', against: asker, item: id });
    settle(s);
    if (s.trial.prompt === 'findings') s.find(soundFindings(s));
    if (s.trial.prompt === 'charge') s.charge([...needed(s.c, s.trial.state)]);
    expect(s.state.score!.stepInsRight).toBeLessThan(s.state.score!.stepIns);
  });

  it('a recess the rules allow is granted; refusing it, or granting a second, is an error', () => {
    const a = toMoment('recess', (x) => (step(x) as { allowed: boolean }).allowed);
    const owner = (step(a) as { party: 'claim' | 'defence' }).party;
    a.trial.act({ type: 'step-in', choice: 'refuse' });
    a.update();
    expect(a.errors().find((e) => e.kind === 'recess-refused')).toMatchObject({ against: owner });
    expect(a.trial.state.recessUsed[owner]).toBe(false);
    const b = toMoment('recess', (x) => (step(x) as { allowed: boolean }).allowed);
    const p = (step(b) as { party: 'claim' | 'defence' }).party;
    b.trial.act({ type: 'step-in', choice: 'grant' });
    b.update();
    expect(b.trial.state.recessUsed[p]).toBe(true);
    expect(b.errors().filter((e) => e.kind.startsWith('recess'))).toEqual([]);
    const c = toMoment('recess', (x) => !(step(x) as { allowed: boolean }).allowed);
    const q = (step(c) as { party: 'claim' | 'defence' }).party;
    c.trial.act({ type: 'step-in', choice: 'grant' });
    c.update();
    expect(c.errors().find((e) => e.kind === 'recess-granted')).toMatchObject({ against: q === 'claim' ? 'defence' : 'claim' });
  });

  it('a warned side asks no more improper questions; a warning without cause is an error', () => {
    const s = toMoment('warn', (x) => (step(x) as { qualify: string[] }).qualify.length === 0);
    s.trial.act({ type: 'step-in', choice: 'warn-defence' });
    s.update();
    expect(s.errors().find((e) => e.kind === 'warned-without-cause')).toMatchObject({ against: 'defence' });
    expect(s.trial.state.bench!.warned).toEqual(['defence']);
    const before = s.trial.state.log.length;
    settle(s);
    const asked = s.trial.state.log.slice(before).filter((e) => e.kind === 'line' && e.lineId);
    const improper = new Set(s.c.witnesses.flatMap((w) => (w.calledBy === 'defence' ? w.direct : w.cross)).filter((q) => q.objection).map((q) => q.lines[0]));
    expect(asked.filter((e) => improper.has(e.lineId!))).toEqual([]);
  });

  it('the fairness count: too many step-ins against one side is a ground of its own', () => {
    const s = sitCase(load('c3-07b-one-punch'), 'fair', 'perfect');
    const t = JSON.parse(JSON.stringify(s.state.trial)) as NonNullable<typeof s.state.trial>;
    const cut = (against: 'claim' | 'defence') => ({ kind: 'move-on' as const, choice: 'move-on' as const, right: true, against, item: 'x', witness: 'y' });
    t.bench!.stepIns = [...Array(5)].map(() => cut('claim')).concat([cut('defence')]);
    expect(fairnessCount(t)).toEqual({ claim: 5, defence: 1 });
    expect(stepInErrors(t)).toEqual([{ kind: 'unfair-trial', against: 'claim' }]);
    t.bench!.stepIns = [...Array(5)].map(() => cut('claim')).concat([cut('defence'), cut('defence'), cut('defence')]);
    expect(stepInErrors(t)).toEqual([]);
    // Staying out, or granting a recess the rules allow, goes on nobody's count.
    t.bench!.stepIns = [{ kind: 'recess', choice: 'grant', right: true, against: null }, { kind: 'warn', choice: 'carry-on', right: true, against: null }];
    expect(fairnessCount(t)).toEqual({ claim: 0, defence: 0 });
  });

  it('a perfect judge makes every call right; a career trial never pauses to step in', () => {
    let moments = 0;
    for (const c of cases.slice(0, 20)) {
      const s = sitCase(c, 'calls', 'perfect');
      moments += s.state.score!.stepIns;
      expect(s.state.score!.stepInsRight, c.id).toBe(s.state.score!.stepIns);
    }
    expect(moments).toBeGreaterThan(40);
    const c = load('d1-01-porch-light');
    const t = playTrial(c, benchPrep(c, 'career'), 'career', 'average');
    expect(t.state.log.some((e) => e.text === 'Move on, Counsel.')).toBe(false);
  });
});

describe('the seat on the Court of Appeal (bench mode step 6)', () => {
  const appeals = cases.filter((c) => c.verdictBy === 'panel');

  /** Sit a written appeal to the vote, putting every question. */
  function toVote(c: CaseFile, seed: string): BenchSitting {
    const s = new BenchSitting(c, seed);
    for (const m of s.unruled()) s.ruleMotion(m.id, backed(m));
    s.startTrial();
    settle(s);
    expect(s.trial.prompt, c.id).toBe('vote');
    return s;
  }
  const accept = (s: BenchSitting, yes: (issue: string) => boolean): Finding[] =>
    s.c.issues.map((i) => {
      const proved = yes(i.id);
      return { issue: i.id, proved, reasons: [s.reasons(i.id).find((o) => o.id !== (proved ? BURDEN : AGREED))!.id] };
    });

  it('the player presides over every written appeal, and votes with the panel', () => {
    expect(appeals.length).toBe(5);
    for (const c of appeals) {
      expect(benchable(c), c.id).toBe(true);
      const s = toVote(c, 'seat');
      expect(s.trial.state.verdict).toBeNull();
      expect(() => s.trial.vote({})).toThrow('Vote on every ground');
      s.find(accept(s, () => false));
      const v = s.trial.state.verdict!;
      expect(v.panel!.votes[c.judge.id], c.id).toBe('dismiss');
      expect(Object.keys(v.panel!.votes).length).toBe(3);
      // Nobody reviews the Court of Appeal: no appeal, and the vote itself is the score.
      expect(s.state.appeal).toBeNull();
      expect(s.state.score!.findings).toBe(c.issues.length);
    }
  });

  it("the player's vote counts as one of three: it decides a split court, and a dissent when outvoted", () => {
    let decided = 0;
    let dissents = 0;
    for (const c of appeals) {
      for (const seed of ['v1', 'v2', 'v3']) {
        const yes = toVote(c, seed);
        yes.find(accept(yes, () => true));
        const no = toVote(c, seed);
        no.find(accept(no, () => false));
        const others = Object.entries(yes.trial.state.verdict!.panel!.votes).filter(([j]) => j !== c.judge.id).map(([, v]) => v);
        if (others[0] !== others[1]) {
          decided++;
          expect(yes.trial.state.verdict!.result, c.id).not.toBe('defence');
          expect(no.trial.state.verdict!.result, c.id).toBe('defence');
        } else {
          const outvoted = others[0] === 'allow' ? no : yes;
          expect(outvoted.trial.state.verdict!.panel!.dissent, c.id).toBe(c.judge.id);
          expect(outvoted.trial.state.verdict!.label, c.id).toContain('the presiding justice dissenting');
          dissents++;
        }
      }
    }
    expect(decided + dissents).toBe(15);
  });

  it("the player's own questions wait for them: put, the answer is heard; passed, it never is", () => {
    const c = appeals.find((x) => x.panel!.questions.some((q) => q.justice === x.judge.id))!;
    const run = (choice: 'ask' | 'pass'): BenchSitting => {
      const s = new BenchSitting(c, 'ask');
      for (const m of s.unruled()) s.ruleMotion(m.id, backed(m));
      s.startTrial();
      for (let guard = 0; guard < 300; guard++) {
        const t = s.trial;
        if (t.prompt === 'step-in') t.act({ type: 'step-in', choice: t.state.bench!.step!.kind === 'ask' ? choice : rightStep(t) });
        else if (t.prompt === 'ruling') t.act({ type: 'rule', sustain: pendingRuling(t)!.right });
        else break;
        s.update();
      }
      return s;
    };
    const asked = run('ask');
    const passed = run('pass');
    const mine = (s: BenchSitting) => (s.trial.state.bench!.stepIns ?? []).filter((x) => x.kind === 'ask');
    expect(mine(asked).length).toBeGreaterThan(0);
    expect(mine(asked).every((x) => x.right && x.against === null)).toBe(true);
    const q = c.panel!.questions.find((x) => x.id === mine(asked)[0]!.item)!;
    const said = (s: BenchSitting) => s.trial.state.log.some((e) => e.lineId === q.lines[0]);
    expect(said(asked)).toBe(true);
    expect(said(passed)).toBe(false);
    // Questions aren't calls with a right answer: they stay off the step-in score.
    expect(asked.trial.prompt).toBe('vote');
  });

  it('voting against the hearing is the wrong result; a slip on the way is a harmless one', () => {
    let wrong = 0;
    for (const c of appeals) for (const seed of ['wrong', 'w2', 'w3']) {
      const s = toVote(c, seed);
      const proof = s.trial.state.proof;
      const top = Math.max(...c.issues.map((i) => proof[i.id] ?? 0));
      if (Math.abs(top - TUNING.panel.bar) < TUNING.bench.findings.close) continue;
      const allows = top >= TUNING.panel.bar;
      s.find(accept(s, () => !allows));
      expect(s.state.score!.standing, c.id).toBe('overturned');
      expect(s.state.score!.points, c.id).toBe(0);
      wrong++;
    }
    expect(wrong).toBeGreaterThan(5);
  });
});

describe('a motion that lets evidence in, ruled on wrongly', () => {
  const c = load('c2-03-new-name');
  const prep = { found: ['ev:scripts'], theory: c.theories[0]!.id, granted: [] };

  it('counts what a wrong refusal kept out, and what a wrong grant let in', () => {
    const answer = c.witnesses.flatMap((w) => w.direct).find((t) => t.id === 'var-bathroom')!.effects;
    const heard = { entered: [], record: ['said:var-bathroom'] } as unknown as Trial['state'];
    const quiet = { entered: [], record: [] } as unknown as Trial['state'];
    const refused = changes(c, quiet, { kind: 'motion-denied-with-basis', motion: 'similar-fact', against: 'claim' }, prep);
    expect(refused).toContainEqual({ effects: answer, sign: 1 });
    const granted = changes(c, heard, { kind: 'motion-granted-without-basis', motion: 'similar-fact', against: 'defence' }, prep);
    expect(granted).toContainEqual({ effects: answer, sign: -1 });
  });
});
