// The bench career: Bench mode, step 5 (docs/BENCH.md section 3).
// Pure (no storage, no DOM). A judge's career from the bottom, once a
// lawyer's career is over (any ending):
//
// - Provincial Court: every stage 1 and 2 case from both paths, judge alone.
// - Court of King's Bench: every stage 3 and 4 trial (jury and judge alone).
// - Court of Appeal: the written appeals, with the player presiding, and
//   between them appeals from other judges' trials (game/rules/review.ts),
//   all step 6.
//
// Promotion uses the career's own rules (game/rules/promotion.ts), with the
// bench's own bar (TUNING.bench.promotionShare of the
// points on offer), and the court's last case upheld. A judge passed over
// sits that court's second-chance files, then moves up late. A case counts
// the first time it's sat; after that it's practice. The bench career lives
// in the lawyer's career save as `bench` (tidied in game/rules/career.ts).

import { BenchSitting, type SittingState, type Standing as Judgment } from './bench.ts';
import type { Catalog } from './catalog.ts';
import type { Career, RecordEntry } from './career.ts';
import { progress, type Progress, type StageCase, type StagePlan } from './promotion.ts';
import { Review, reviewable, type Target } from './review.ts';
import { TUNING } from './tuning.ts';
import type { CaseFile, Party } from './types.ts';

/** One case the judge sat, the first time: how the judgment fared, and the bench record's two numbers. */
export interface BenchEntry {
  caseId: string;
  title: string;
  standing: Judgment;
  points: number;
  /** Objections ruled on, and how many were the right call. */
  rulings: number;
  right: number;
  /** Step-ins made against each side. */
  fairness: Record<Party, number>;
}

export interface BenchCareer {
  /** One entry per case: the first sitting. Later sittings are practice. */
  record: BenchEntry[];
  /** The sitting in progress, if any. */
  sitting: { caseId: string; seed: string; state: SittingState } | null;
  /** Sittings started, for each new sitting's seed. */
  sat: number;
  /** The bench's scenes already played (`benchMoments`), so each plays once. */
  seen?: string[];
}

/** The three courts, by number (the "stage" in the promotion rules). */
export const COURTS = [
  { court: 1, id: 'provincial', name: 'Provincial Court', title: 'Judge of the Provincial Court' },
  { court: 2, id: 'kings-bench', name: "Court of King's Bench", title: "Justice of the Court of King's Bench" },
  { court: 3, id: 'appeal', name: 'Court of Appeal', title: 'Justice of Appeal' },
] as const;

export function newBench(): BenchCareer {
  return { record: [], sitting: null, sat: 0 };
}

/** The bench opens once the lawyer's career is over, whatever its ending. */
export function benchOpen(lawyer: Progress): boolean {
  return !!lawyer.finished;
}

/**
 * The courts' dockets, in play order. Each stage's cases from the two paths
 * take turns (defence, Crown); a slot's two files are both on the docket.
 * Shared files are sat as the defence path's copy (on the bench, the chair
 * doesn't matter: AI counsel take both tables). The Court of Appeal hearings
 * aren't trials: they're the last court's docket.
 */
export function benchPlans(catalog: Catalog): StagePlan[] {
  const seen = new Set<string>();
  const brief = (id: string): StageCase | null => {
    const c = catalog.get(id, 'defence');
    if (!c || seen.has(id) || !c.benchable) return null;
    seen.add(id);
    return { id: c.id, title: c.title, difficulty: c.difficulty };
  };
  const stageIds = (stage: number): string[] => {
    const lists = (['defence', 'crown'] as const).map((p) => (catalog.docket.paths[p] ?? []).find((s) => s.stage === stage)?.cases.flatMap((e) => (typeof e === 'string' ? [e] : e)) ?? []);
    const out: string[] = [];
    for (let i = 0; i < Math.max(...lists.map((l) => l.length)); i++) for (const l of lists) if (l[i]) out.push(l[i] as string);
    return out;
  };
  const trial = (id: string): boolean => catalog.get(id, 'defence')?.verdictBy !== 'panel';
  const court = (n: number, stages: number[]): StagePlan => {
    const cases = stages.flatMap(stageIds).filter(trial).map(brief).filter((x): x is StageCase => !!x);
    const second = stages.flatMap((s) => catalog.docket.secondChance[String(s)] ?? []).map(brief).filter((x): x is StageCase => !!x);
    return { stage: n, planned: cases.length, cases, secondChance: second };
  };
  // The Court of Appeal: the player presides over the written appeals, in
  // docket order. The last is the court's make-or-break; when it's done, the
  // bench career is over.
  const appeals = stageIds(4)
    .filter((id) => !trial(id))
    .map(brief)
    .filter((x): x is StageCase => !!x);
  const provincial = court(1, [1, 2]);
  const kingsBench = court(2, [3, 4]);
  // Between the written appeals, appeals from other judges: two before each.
  const reviews = docketOfReviews(catalog, [...provincial.cases, ...kingsBench.cases]).map((r) => ({ id: r.id, title: r.title, difficulty: r.difficulty }));
  const cases: StageCase[] = [];
  appeals.forEach((a, i) => cases.push(...reviews.slice(i * REVIEWS_PER_APPEAL, (i + 1) * REVIEWS_PER_APPEAL), a));
  cases.splice(cases.length - 1, 0, ...reviews.slice(appeals.length * REVIEWS_PER_APPEAL));
  return [provincial, kingsBench, { stage: 3, planned: cases.length, cases, secondChance: [], final: true }];
}

/** Appeals from other judges heard before each written appeal. */
export const REVIEWS_PER_APPEAL = 2;
/** The docket id of an appeal from another judge's trial. */
export const REVIEW_PREFIX = 'ca-';
/**
 * The kind of appeal each docket slot calls for, in turn, so the docket has
 * clear errors to allow on, slight ones to dismiss, and judgment calls.
 */
const TARGETS: Target[] = ['decisive', 'slight', 'decisive', 'material', 'slight', 'decisive', 'slight', 'material', 'decisive', 'slight'];

export interface ReviewSlot {
  id: string;
  caseId: string;
  title: string;
  difficulty: number;
  target: Target;
}

/** The appeals from other judges: trials spread evenly through both trial courts' dockets, each with the kind of appeal its slot calls for. */
function docketOfReviews(catalog: Catalog, trials: StageCase[]): ReviewSlot[] {
  const pool = trials.filter((t) => {
    const c = catalog.get(t.id, 'defence');
    return !!c && reviewable(c);
  });
  const n = Math.min(TARGETS.length, pool.length);
  const out: ReviewSlot[] = [];
  for (let i = 0; i < n; i++) {
    const t = pool[Math.floor(((i + 0.5) * pool.length) / n)] as StageCase;
    out.push({ id: `${REVIEW_PREFIX}${t.id}`, caseId: t.id, title: `${t.title} (appeal)`, difficulty: t.difficulty, target: TARGETS[i] as Target });
  }
  return out;
}

/** The appeals from other judges on the Court of Appeal's docket. */
export function reviewDocket(catalog: Catalog): ReviewSlot[] {
  const plans = benchPlans(catalog);
  return docketOfReviews(catalog, [...(plans[0]?.cases ?? []), ...(plans[1]?.cases ?? [])]);
}

/**
 * Hear an appeal from another judge's trial. The first hearing's trial below
 * always comes from the same seed, so leaving before the vote and coming
 * back finds the same appeal (nothing needs saving). Later hearings are
 * practice, each with a trial of its own. Null if the id isn't on the docket.
 */
export function startReview(bench: BenchCareer, catalog: Catalog, id: string, file: (caseId: string) => CaseFile | undefined = (caseId) => catalog.file(caseId, 'defence')): Review | null {
  const slot = reviewDocket(catalog).find((r) => r.id === id);
  const c = slot && file(slot.caseId);
  if (!slot || !c) return null;
  const first = !bench.record.some((e) => e.caseId === id);
  const base = first ? `review:${slot.caseId}` : `bench:${id}:${bench.sat}`;
  bench.sat++;
  return new Review(c, base, slot.target);
}

/** The court has voted: the first hearing goes on the bench record. Returns the entry, or null if it was practice or the vote isn't in. */
export function finishReview(bench: BenchCareer, review: Review): BenchEntry | null {
  const sc = review.verdict?.score;
  if (!sc || bench.record.some((e) => e.caseId === review.id)) return null;
  const entry: BenchEntry = { caseId: review.id, title: `${review.c.title} (appeal)`, standing: sc.standing, points: sc.points, rulings: 0, right: 0, fairness: { claim: 0, defence: 0 } };
  bench.record.push(entry);
  return entry;
}

/** The bench record in the shape the promotion rules read: an upheld judgment is a win, an overturned one a loss. */
function asCareer(bench: BenchCareer): Career {
  const record: RecordEntry[] = bench.record.map((e) => ({
    caseId: e.caseId,
    title: e.title,
    outcome: e.standing === 'overturned' ? 'loss' : 'win',
    label: e.standing,
    via: 'trial',
    points: e.points,
    memento: '',
  }));
  return { v: 1, path: 'defence', stage: 1, record, run: null };
}

/** The bench career's courts, with what's open, done and locked, and the reviews between. `stage` is the court reached. */
export function benchProgress(bench: BenchCareer, plans: StagePlan[]): Progress {
  return progress(asCareer(bench), plans, TUNING.bench.promotionShare);
}

/** A scene in the bench career: the appointment, a court's review, the end. */
export interface BenchMoment {
  /** "appointed", "review-1:promoted", "complete" (kept in `seen` once played). */
  key: string;
  kind: 'appointed' | 'review' | 'complete';
  /** The court it happens in (a review: the court reviewed). */
  court: number;
  /** A review: how it went (as cases/career/bench-scenes.json names the scenes). */
  outcome?: 'promoted' | 'passed-over' | 'late' | 'cleared';
}

/** Every key a bench scene can have (for tidying a save). */
export const MOMENT_KEY = /^(appointed|complete|review-[12]:(promoted|passed-over|late|cleared))$/;

/**
 * The bench's scenes that are due and not yet played, in order: the
 * appointment when the bench opens, each court's review as it happens (and
 * again once the second-chance files settle a judge who was passed over),
 * and the end of the bench career.
 */
export function benchMoments(bench: BenchCareer, prog: Progress): BenchMoment[] {
  const seen = new Set(bench.seen ?? []);
  const out: BenchMoment[] = [{ key: 'appointed', kind: 'appointed', court: 1 }];
  for (const s of prog.sections) {
    if (s.kind === 'review' && s.review.stage < COURTS.length) {
      const st = s.review.stage;
      const outcome = s.review.promoted ? 'promoted' : prog.cleared.includes(st) ? 'cleared' : prog.late.includes(st) ? 'late' : 'passed-over';
      out.push({ key: `review-${st}:${outcome}`, kind: 'review', court: st, outcome });
    } else if (s.kind === 'ending') {
      out.push({ key: 'complete', kind: 'complete', court: COURTS.length });
    }
  }
  return out.filter((m) => !seen.has(m.key));
}

/** Mark scenes played. */
export function sawMoments(bench: BenchCareer, moments: BenchMoment[]): void {
  bench.seen = [...new Set([...(bench.seen ?? []), ...moments.map((m) => m.key)])];
}

/** The court a case is sat in, by number. */
export function courtOf(plans: StagePlan[], caseId: string): number | undefined {
  return plans.find((p) => p.cases.some((c) => c.id === caseId) || p.secondChance.some((c) => c.id === caseId))?.stage;
}

/** Sit a case: a new sitting with its own seed, saved as the sitting in progress. */
export function startSitting(bench: BenchCareer, c: CaseFile): BenchSitting {
  const seed = `bench:${c.id}:${bench.sat}`;
  bench.sat++;
  const sitting = new BenchSitting(c, seed);
  bench.sitting = { caseId: c.id, seed, state: sitting.state };
  return sitting;
}

/** Pick up the sitting in progress (null if there's none, or it's for another case). */
export function resumeSitting(bench: BenchCareer, c: CaseFile): BenchSitting | null {
  const s = bench.sitting;
  if (!s || s.caseId !== c.id) return null;
  return new BenchSitting(c, s.seed, s.state);
}

/**
 * A sitting is over: the first sitting of a case goes on the bench record
 * (later ones are practice, and change nothing), and the sitting in
 * progress is cleared. Returns the entry, or null if the case was already on
 * the record or the sitting isn't over.
 */
export function finishSitting(bench: BenchCareer, sitting: BenchSitting): BenchEntry | null {
  const sc = sitting.state.score;
  if (sitting.state.stage !== 'done' || !sc) return null;
  if (bench.sitting?.caseId === sitting.c.id) bench.sitting = null;
  if (bench.record.some((e) => e.caseId === sitting.c.id)) return null;
  const entry: BenchEntry = { caseId: sitting.c.id, title: sitting.c.title, standing: sc.standing, points: sc.points, rulings: sc.rulings, right: sc.right, fairness: { ...sc.fairness } };
  bench.record.push(entry);
  return entry;
}

export interface BenchTally {
  sittings: number;
  standing: number;
  harmless: number;
  overturned: number;
  points: number;
  rulings: number;
  right: number;
  fairness: Record<Party, number>;
}

/** The bench record in numbers: judgments by how they fared, points, rulings right, and the fairness count. */
export function benchTally(bench: BenchCareer): BenchTally {
  const t: BenchTally = { sittings: 0, standing: 0, harmless: 0, overturned: 0, points: 0, rulings: 0, right: 0, fairness: { claim: 0, defence: 0 } };
  for (const e of bench.record) {
    t.sittings++;
    t[e.standing]++;
    t.points += e.points;
    t.rulings += e.rulings;
    t.right += e.right;
    t.fairness.claim += e.fairness.claim;
    t.fairness.defence += e.fairness.defence;
  }
  return t;
}
