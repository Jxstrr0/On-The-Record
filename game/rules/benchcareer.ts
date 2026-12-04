// The bench career: Bench mode, step 5 (docs/BENCH.md section 3).
// Pure (no storage, no DOM). A judge's career from the bottom, once a
// lawyer's career is over (any ending):
//
// - Provincial Court: every stage 1 and 2 case from both paths, judge alone.
// - Court of King's Bench: every stage 3 and 4 trial (jury and judge alone).
// - Court of Appeal: the written appeals and appeals from other judges
//   (step 6; until then the court can be reached but has no cases).
//
// Promotion uses the career's own rules (game/rules/promotion.ts): half the
// points on offer, and the court's last case upheld. A judge passed over
// sits that court's second-chance files, then moves up late. A case counts
// the first time it's sat; after that it's practice. The bench career lives
// in the lawyer's career save as `bench` (tidied in game/rules/career.ts).

import { BenchSitting, benchable, type SittingState, type Standing as Judgment } from './bench.ts';
import type { Catalog } from './catalog.ts';
import type { Career, RecordEntry } from './career.ts';
import { progress, type Progress, type StageCase, type StagePlan } from './promotion.ts';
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
 * doesn't matter: AI counsel take both tables). Cases that can't be sat from
 * the bench (the Court of Appeal hearings) wait for step 6.
 */
export function benchPlans(catalog: Catalog): StagePlan[] {
  const seen = new Set<string>();
  const brief = (id: string): StageCase | null => {
    const c = catalog.get(id, 'defence');
    if (!c || seen.has(id) || !benchable(c)) return null;
    seen.add(id);
    return { id: c.id, title: c.title, difficulty: c.difficulty };
  };
  const stageIds = (stage: number): string[] => {
    const lists = (['defence', 'crown'] as const).map((p) => (catalog.docket.paths[p] ?? []).find((s) => s.stage === stage)?.cases.flatMap((e) => (typeof e === 'string' ? [e] : e)) ?? []);
    const out: string[] = [];
    for (let i = 0; i < Math.max(...lists.map((l) => l.length)); i++) for (const l of lists) if (l[i]) out.push(l[i] as string);
    return out;
  };
  const court = (n: number, stages: number[]): StagePlan => {
    const cases = stages.flatMap(stageIds).map(brief).filter((x): x is StageCase => !!x);
    const second = stages.flatMap((s) => catalog.docket.secondChance[String(s)] ?? []).map(brief).filter((x): x is StageCase => !!x);
    return { stage: n, planned: cases.length, cases, secondChance: second };
  };
  // The Court of Appeal: one seat on a panel of three (step 6). Planned at
  // the written appeals' count, so until its cases exist the court can be
  // reached but not finished.
  const appeals = [...new Set(Object.values(catalog.docket.paths).flatMap((ss) => ss.flatMap((s) => s.cases.flatMap((e) => (typeof e === 'string' ? [e] : e)))))].filter((id) => catalog.get(id, 'defence')?.verdictBy === 'panel');
  return [court(1, [1, 2]), court(2, [3, 4]), { stage: 3, planned: appeals.length, cases: [], secondChance: [], final: true }];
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
  return progress(asCareer(bench), plans);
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
