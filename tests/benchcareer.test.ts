// The bench career (docs/BENCH.md section 3, step 5): Provincial Court, then
// King's Bench, then the Court of Appeal, promoted on a record that holds up
// on appeal, saved in the career.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { judgeSitting } from '../game/rules/bench.ts';
import { benchMoments, benchOpen, benchPlans, benchProgress, sawMoments, benchTally, courtOf, finishReview, finishSitting, newBench, REVIEW_PREFIX, reviewDocket, REVIEWS_PER_APPEAL, resumeSitting, startReview, startSitting, type BenchCareer, type BenchEntry } from '../game/rules/benchcareer.ts';
import { botVote, PLAYER, Review, reviewable } from '../game/rules/review.ts';
import { Rng } from '../game/rules/rng.ts';
import { Catalog, type DocketManifest } from '../game/rules/catalog.ts';
import { decodeSave, encodeSave, newCareer, tidyCareer } from '../game/rules/career.ts';
import type { Progress } from '../game/rules/promotion.ts';
import { TUNING } from '../game/rules/tuning.ts';
import type { CaseFile, SharedCaseFile } from '../game/rules/types.ts';

const ROOT = new URL('../', import.meta.url).pathname;
const read = <T>(p: string): T => JSON.parse(readFileSync(join(ROOT, p), 'utf8')) as T;
const files = readdirSync(join(ROOT, 'cases'), { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(ROOT, 'cases', d.name, 'case.json')))
  .map((d) => read<CaseFile | SharedCaseFile>(`cases/${d.name}/case.json`));
const cat = new Catalog(files, read<DocketManifest>('cases/career/docket.json'));
const plans = benchPlans(cat);
const [provincial, kingsBench, appeal] = plans as [(typeof plans)[0], (typeof plans)[0], (typeof plans)[0]];
const get = (id: string): CaseFile => cat.file(id, 'defence')!;

/** A record entry made by hand, for the promotion rules. */
const entry = (caseId: string, standing: BenchEntry['standing'], points: number): BenchEntry => ({ caseId, title: caseId, standing, points, rulings: 4, right: 3, fairness: { claim: 0, defence: 0 } });
const full = (id: string): number => (plans.flatMap((p) => p.cases).find((c) => c.id === id)?.difficulty ?? get(id).difficulty) * TUNING.pointsPerDifficulty;

describe('the bench career', () => {
  it("each court's bar is the bench's own share of its points, above the lawyer's half", () => {
    expect(TUNING.bench.promotionShare).toBeGreaterThan(TUNING.promotion.share);
    const p = benchProgress(newBench(), plans);
    const first = p.sections.find((s) => s.kind === 'stage');
    const st = first?.kind === 'stage' ? first.standing : undefined;
    expect(st).toBeTruthy();
    expect(st!.threshold).toBe(Math.ceil(st!.max * TUNING.bench.promotionShare));
  });

  it('Provincial Court sits every stage 1 and 2 case from both paths, taking turns', () => {
    expect(provincial.stage).toBe(1);
    expect(provincial.cases.length).toBe(56);
    expect(provincial.cases.slice(0, 4).map((c) => c.id)).toEqual(['d1-01-porch-light', 'c1-01-bike-rack', 'd1-02-bottom-rack', 'c1-02-bench-door']);
    // The make-or-break: the last case, the Crown path's stage 2 make-or-break.
    expect(provincial.cases.at(-1)!.id).toBe('c2-10-bodycam');
    expect(provincial.cases.every((c) => [1, 2].includes(get(c.id).stage) && get(c.id).verdictBy === 'judge')).toBe(true);
    expect(provincial.secondChance.map((c) => c.id)).toEqual(['sc1-01-parkade', 'sc1-02-coat-room', 'sc2-01-the-auger', 'sc2-02-the-balcony']);
  });

  it("King's Bench sits every stage 3 and 4 trial; the Court of Appeal hears the written appeals and appeals from other judges", () => {
    expect(kingsBench.cases.length).toBeGreaterThan(45);
    expect(kingsBench.cases.every((c) => [3, 4].includes(get(c.id).stage) && get(c.id).verdictBy !== 'panel')).toBe(true);
    expect(kingsBench.cases.some((c) => get(c.id).verdictBy === 'jury')).toBe(true);
    expect(kingsBench.cases.some((c) => get(c.id).verdictBy === 'judge')).toBe(true);
    expect(new Set(plans.flatMap((p) => p.cases.map((c) => c.id))).size).toBe(provincial.cases.length + kingsBench.cases.length + appeal.cases.length);
    expect(appeal).toMatchObject({ stage: 3, final: true, planned: 15 });
    // Two appeals from other judges before each written appeal; the last written appeal is the make-or-break.
    const written = appeal.cases.filter((c) => !c.id.startsWith(REVIEW_PREFIX));
    expect(written.length).toBe(5);
    expect(written.every((c) => get(c.id).verdictBy === 'panel')).toBe(true);
    appeal.cases.forEach((c, i) => expect(c.id.startsWith(REVIEW_PREFIX), c.id).toBe(i % (REVIEWS_PER_APPEAL + 1) !== REVIEWS_PER_APPEAL));
    expect(appeal.cases.at(-1)!.id).toBe('s4-08a-the-corner');
    expect(courtOf(plans, 'c3-07b-one-punch')).toBe(2);
    expect(courtOf(plans, 'sc1-01-parkade')).toBe(1);
  });

  it('opens once the lawyer career is over, whatever its ending', () => {
    expect(benchOpen({ sections: [], stage: 4, late: [], cleared: [] } as Progress)).toBe(false);
    expect(benchOpen({ sections: [], stage: 4, late: [], cleared: [], finished: true } as Progress)).toBe(true);
  });

  it("promotes a record that holds up on appeal, with the court's last case upheld", () => {
    const bench = newBench();
    expect(benchProgress(bench, plans).stage).toBe(1);
    expect(benchProgress(bench, plans).next?.id).toBe('d1-01-porch-light');
    // Every case upheld at full points, but the last one only with a harmless error: still promoted.
    for (const c of provincial.cases) bench.record.push(entry(c.id, c === provincial.cases.at(-1) ? 'harmless' : 'standing', full(c.id)));
    const p = benchProgress(bench, plans);
    expect(p.stage).toBe(2);
    expect(p.late).toEqual([]);
    expect(p.next?.id).toBe(kingsBench.cases[0]!.id);
  });

  it('passes over a judge whose last case is overturned: the second-chance files, then up late', () => {
    const bench = newBench();
    for (const c of provincial.cases) bench.record.push(entry(c.id, c === provincial.cases.at(-1) ? 'overturned' : 'standing', full(c.id)));
    let p = benchProgress(bench, plans);
    expect(p.sections.find((s) => s.kind === 'review')).toMatchObject({ review: { promoted: false, lostMakeOrBreak: true } });
    expect(p.next?.id).toBe('sc1-01-parkade');
    for (const c of provincial.secondChance) bench.record.push(entry(c.id, c.id === 'sc1-01-parkade' ? 'overturned' : 'standing', full(c.id)));
    p = benchProgress(bench, plans);
    expect(p.stage).toBe(2);
    expect(p.late).toEqual([1]);
  });

  it('reaches the Court of Appeal, and ends the bench career after its last appeal', () => {
    const bench = newBench();
    for (const plan of [provincial, kingsBench]) for (const c of plan.cases) bench.record.push(entry(c.id, 'standing', full(c.id)));
    let p = benchProgress(bench, plans);
    expect(p.stage).toBe(3);
    expect(p.finished).toBeUndefined();
    expect(p.next?.id).toBe(appeal.cases[0]!.id);
    for (const c of appeal.cases) bench.record.push(entry(c.id, 'harmless', full(c.id)));
    p = benchProgress(bench, plans);
    expect(p.finished).toBe(true);
    expect(p.sections.at(-1)?.kind).toBe('ending');
  });

  it('plays each scene once: the appointment, every review as it happens, and the end', () => {
    const bench = newBench();
    const keys = (): string[] => benchMoments(bench, benchProgress(bench, plans)).map((m) => m.key);
    expect(keys()).toEqual(['appointed']);
    sawMoments(bench, benchMoments(bench, benchProgress(bench, plans)));
    expect(keys()).toEqual([]);
    // Passed over at Provincial Court: that scene now, and the late one once the second-chance files are sat.
    for (const c of provincial.cases) bench.record.push(entry(c.id, c === provincial.cases.at(-1) ? 'overturned' : 'standing', full(c.id)));
    expect(keys()).toEqual(['review-1:passed-over']);
    sawMoments(bench, benchMoments(bench, benchProgress(bench, plans)));
    for (const c of provincial.secondChance) bench.record.push(entry(c.id, c.id === 'sc1-01-parkade' ? 'overturned' : 'standing', full(c.id)));
    expect(keys()).toEqual(['review-1:late']);
    sawMoments(bench, benchMoments(bench, benchProgress(bench, plans)));
    for (const c of kingsBench.cases) bench.record.push(entry(c.id, 'standing', full(c.id)));
    expect(keys()).toEqual(['review-2:promoted']);
    sawMoments(bench, benchMoments(bench, benchProgress(bench, plans)));
    for (const c of appeal.cases) bench.record.push(entry(c.id, 'standing', full(c.id)));
    expect(keys()).toEqual(['complete']);
    sawMoments(bench, benchMoments(bench, benchProgress(bench, plans)));
    expect(keys()).toEqual([]);
    expect(bench.seen).toEqual(['appointed', 'review-1:passed-over', 'review-1:late', 'review-2:promoted', 'complete']);
  });

  it('every bench scene has its lines, and none says the player\'s name', () => {
    const scenes = read<{ appointment: Record<string, string[]>; reviews: Record<string, Record<string, string[]>>; complete: string[]; overturned: Record<string, string>; appeal: Record<string, string>; lines: { id: string; speaker: string; text: string }[] }>('cases/career/bench-scenes.json');
    const ids = new Set(scenes.lines.map((l) => l.id));
    expect(ids.size).toBe(scenes.lines.length);
    const used = [
      ...Object.values(scenes.appointment).flat(),
      ...Object.values(scenes.reviews).flatMap((r) => Object.values(r).flat()),
      ...scenes.complete,
      ...Object.values(scenes.overturned),
      ...Object.values(scenes.appeal),
    ];
    for (const id of used) expect(ids.has(id), id).toBe(true);
    for (const id of ids) expect(used, id).toContain(id);
    expect(Object.keys(scenes.appointment).sort()).toEqual(['crown', 'defence']);
    for (const court of ['1', '2']) expect(Object.keys(scenes.reviews[court]!).sort()).toEqual(['cleared', 'late', 'passed-over', 'promoted']);
    expect(Object.keys(scenes.overturned).sort()).toEqual(['1', '2', '3']);
    // a line from the appeal court for every kind of error a judge can make
    const kinds = ['good-objection-overruled', 'bad-objection-sustained', 'motion-granted-without-basis', 'motion-denied-with-basis', 'unreasonable-finding', 'reason-not-evidence', 'charge-missing', 'charge-wrong', 'cut-off', 'recess-refused', 'recess-granted', 'warned-without-cause', 'unfair-trial'];
    expect(Object.keys(scenes.appeal).sort()).toEqual([...kinds].sort());
    for (const l of scenes.lines) {
      expect(l.text, l.id).not.toMatch(/\{|\bplayer\b/i);
      expect(l.text, l.id).not.toMatch(/—/);
    }
  });

  it('records the first sitting of a case; later sittings are practice', () => {
    const bench = newBench();
    const c = get('d1-01-porch-light');
    const first = judgeSitting(startSitting(bench, c), 'average');
    expect(bench.sitting?.caseId).toBe(c.id);
    const e = finishSitting(bench, first);
    expect(e).toMatchObject({ caseId: c.id, standing: first.state.score!.standing, points: first.state.score!.points, rulings: first.state.score!.rulings });
    expect(bench.sitting).toBeNull();
    const again = judgeSitting(startSitting(bench, c), 'perfect');
    expect(again.state.seed).not.toBe(first.state.seed);
    expect(finishSitting(bench, again)).toBeNull();
    expect(bench.record).toEqual([e]);
    expect(bench.sat).toBe(2);
    expect(benchTally(bench)).toMatchObject({ sittings: 1, points: e!.points, rulings: e!.rulings, right: e!.right });
  });

  it('a sitting in progress survives a save code and picks up where it was', () => {
    const career = newCareer('crown');
    career.bench = newBench();
    const c = get('c3-07b-one-punch');
    const s = startSitting(career.bench, c);
    for (const m of s.unruled()) s.ruleMotion(m.id, true);
    s.startTrial();
    career.bench.sitting = { caseId: c.id, seed: s.state.seed, state: s.state };
    const back = decodeSave(encodeSave(career));
    expect(back.ok).toBe(true);
    if (!back.ok) return;
    const resumed = resumeSitting(back.career.bench!, c)!;
    expect(resumed.state).toEqual(s.state);
    expect(resumeSitting(back.career.bench!, get('d1-01-porch-light'))).toBeNull();
    expect(judgeSitting(resumed, 'perfect').state.stage).toBe('done');
  });
});

describe('bench career save safety', () => {
  const withBench = (bench: unknown): unknown => ({ ...newCareer('defence'), bench });
  const real = (): BenchCareer => ({ record: [entry('d1-01-porch-light', 'harmless', 12), entry('c1-01-bike-rack', 'overturned', 0)], sitting: null, sat: 3 });

  it('passes a real bench career through unchanged', () => {
    expect(tidyCareer(withBench(real()))!.bench).toEqual(real());
    expect(tidyCareer(newCareer())!.bench).toBeUndefined();
  });

  it('drops broken entries and keeps numbers in range', () => {
    const b = real() as unknown as { record: unknown[]; sat: unknown };
    b.record.push({ caseId: '<b>', standing: 'standing', points: 1 }, { caseId: 'x1', standing: 'won', points: 1 }, { caseId: 'x2', standing: 'standing', points: 'lots' }, { caseId: 'd1-01-porch-light', standing: 'standing', points: 1 }, 'junk');
    b.record.push({ caseId: 'x3', standing: 'standing', points: 1e12, rulings: 2, right: 50, fairness: { claim: -4, __proto__: { polluted: 1 } }, extra: 'x' });
    b.sat = 'many';
    const out = tidyCareer(withBench(b))!.bench!;
    expect(out.record.map((e) => e.caseId)).toEqual(['d1-01-porch-light', 'c1-01-bike-rack', 'x3']);
    expect(out.record[2]).toEqual({ caseId: 'x3', title: '', standing: 'standing', points: 1000, rulings: 2, right: 2, fairness: { claim: 0, defence: 0 } });
    expect(out.sat).toBe(3);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });

  it('keeps the scenes already played, by name, once each, and nothing else', () => {
    const b = { ...real(), seen: ['appointed', 'review-1:promoted', 'appointed', 'review-9:promoted', '<script>', 42, 'complete'] };
    expect(tidyCareer(withBench(b))!.bench!.seen).toBeUndefined();
    const ok = { ...real(), seen: ['appointed', 'review-1:promoted', 'appointed', 'review-9:promoted', '<script>', 'complete'] };
    expect(tidyCareer(withBench(ok))!.bench!.seen).toEqual(['appointed', 'review-1:promoted', 'complete']);
  });

  it('drops a sitting in progress that is broken or names another case, and keeps the record', () => {
    const c = get('d1-01-porch-light');
    const bench = newBench();
    const s = startSitting(bench, c);
    const ok = { caseId: c.id, seed: s.state.seed, state: JSON.parse(JSON.stringify(s.state)) };
    expect(tidyCareer(withBench({ ...real(), sitting: ok }))!.bench!.sitting).toEqual(ok);
    const broken = [
      { ...ok, caseId: 'c1-01-bike-rack' },
      { ...ok, seed: 'other' },
      { ...ok, state: { ...ok.state, stage: 'verdict' } },
      { ...ok, state: { ...ok.state, motions: 'x' } },
      { ...ok, state: { ...ok.state, stage: 'trial', trial: null } },
      { ...ok, state: { ...ok.state, trial: { caseId: c.id } } },
      { ...ok, state: { ...ok.state, conference: { draft: 'burden', submissions: [] } } },
      { ...ok, state: { ...ok.state, conference: { draft: ['burden'], submissions: [{ party: 'judge', ask: 'add', instruction: 'x', text: 'y' }] } } },
    ];
    for (const sitting of broken) {
      const out = tidyCareer(withBench({ ...real(), sitting }))!.bench!;
      expect(out.sitting).toBeNull();
      expect(out.record.length).toBe(2);
    }
  });
});

describe('appeals from other judges (bench mode step 6)', () => {
  const docket = reviewDocket(cat);
  const rng = (r: Review): Rng => new Rng(`${r.seed}::test`);

  it('ten trials, spread through both trial courts, each sat by a trial judge who can make mistakes', () => {
    expect(docket.length).toBe(10);
    expect(new Set(docket.map((d) => d.caseId)).size).toBe(10);
    const trials = [...provincial.cases, ...kingsBench.cases].map((c) => c.id);
    expect(docket.some((d) => courtOf(plans, d.caseId) === 1)).toBe(true);
    expect(docket.some((d) => courtOf(plans, d.caseId) === 2)).toBe(true);
    for (const d of docket) {
      expect(d.id).toBe(`${REVIEW_PREFIX}${d.caseId}`);
      expect(trials).toContain(d.caseId);
      expect(reviewable(get(d.caseId))).toBe(true);
      expect(courtOf(plans, d.id)).toBe(3);
    }
    // Every trial judge can slip; a judge who never does would leave nothing to appeal.
    const first = get(docket[0]!.caseId);
    const perfect = { ...first, judge: { ...first.judge, errorRate: 0 } };
    expect(reviewable(perfect)).toBe(false);
    expect(() => new Review(perfect, 'x')).toThrow("can't come up on appeal");
  });

  it('the trial below is played again from its seed: the same trial, errors and grounds every time', () => {
    for (const d of docket.slice(0, 4)) {
      const a = new Review(get(d.caseId), 'same', d.target);
      const b = new Review(get(d.caseId), 'same', d.target);
      expect(b.seed).toBe(a.seed);
      expect(b.grounds()).toEqual(a.grounds());
      expect(b.record()).toEqual(a.record());
      expect(b.panel).toEqual(a.panel);
      expect(a.panel.length).toBe(2);
      // The side that lost below appeals, on the trial judge's errors against it.
      const v = a.below.state.trial!.verdict!;
      if (v.result !== 'partial') expect(a.appellant).not.toBe(v.result);
      expect(a.grounds().length).toBeGreaterThan(0);
      expect(a.below.errors().filter((e) => e.against === a.appellant).length).toBeGreaterThanOrEqual(a.grounds().length);
    }
  });

  it('most hearings give the kind of appeal the slot calls for', () => {
    let planned = 0;
    for (const d of docket) {
      const r = new Review(get(d.caseId), 'kind', d.target);
      const kind = r.strength === 'none' ? 'slight' : r.strength;
      if (kind === d.target) planned++;
    }
    expect(planned).toBeGreaterThanOrEqual(8);
  });

  it('a sound vote stands; a vote for the wrong result is overturned; the vote is one of three', () => {
    let wrong = 0;
    for (const d of docket) {
      const right = new Review(get(d.caseId), 'vote', d.target);
      expect(() => right.vote({})).toThrow('Vote on every ground');
      const v = right.vote(botVote(right, rng(right), 1));
      expect(v.score).toMatchObject({ standing: 'standing', result: true, groundsRight: right.grounds().length });
      expect(v.score.points).toBe(full(d.caseId));
      expect(Object.keys(v.votes).sort()).toEqual([PLAYER, ...right.panel].sort());
      expect(v.allowed).toBe(Object.values(v.votes).filter((x) => x === 'allow').length >= 2);
      if (v.dissent) expect(v.votes[v.dissent]).toBe(v.allowed ? 'dismiss' : 'allow');
      expect(v.label).toMatch(v.allowed ? /^The appeal is allowed/ : /^The appeal is dismissed/);
      expect(() => right.vote({})).toThrow('already decided');

      // Allowing a slight appeal, or dismissing a decisive one, is the wrong result.
      const again = new Review(get(d.caseId), 'vote', d.target);
      if (again.strength === 'material') continue;
      const allow = again.strength !== 'decisive';
      const v2 = again.vote(Object.fromEntries(again.grounds().map((g) => [g.id, allow])));
      expect(v2.score).toMatchObject({ standing: 'overturned', points: 0, result: false });
      wrong++;
    }
    expect(wrong).toBeGreaterThan(5);
  });

  it('the first hearing waits for the vote; it goes on the record once, and later hearings are practice', () => {
    const bench = newBench();
    const id = docket[0]!.id;
    const a = startReview(bench, cat, id)!;
    const b = startReview(bench, cat, id)!;
    expect(b.seed).toBe(a.seed);
    expect(finishReview(bench, b)).toBeNull();
    b.vote(botVote(b, rng(b), 1));
    const e = finishReview(bench, b)!;
    expect(e).toMatchObject({ caseId: id, standing: 'standing', rulings: 0 });
    expect(e.title).toMatch(/\(appeal\)$/);
    const practice = startReview(bench, cat, id)!;
    expect(practice.seed).not.toBe(a.seed);
    practice.vote(botVote(practice, rng(practice), 1));
    expect(finishReview(bench, practice)).toBeNull();
    expect(bench.record).toEqual([e]);
    expect(startReview(bench, cat, 'ca-nothing')).toBeNull();
    // The entry survives a save code.
    const career = { ...newCareer('defence'), bench };
    const back = decodeSave(encodeSave(career));
    expect(back.ok && back.career.bench!.record).toEqual([e]);
  });
});
