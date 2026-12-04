// Promotion: how a career moves from one stage to the next.
// Pure (no storage, no DOM), worked out from the record every time, like the
// docket. docs/HANDOFF.md section 5:
//
// - Each stage has a points threshold and ends in a make-or-break case.
// - Threshold met and that case won: promoted.
// - Otherwise passed over: two second-chance files, then promoted late.
//   Late promotions are remembered (they limit the endings later on).
//   Winning both second-chance files clears the late mark (Kelbo's choice,
//   playtest round 2, finding 27): promoted on time after all.
// - Never fired.
// - The last stage (stage 4) has no promotion: once it's over, the career
//   ends, and its review becomes the ending (game/rules/ending.ts).

import type { Career, RecordEntry } from './career.ts';
import { docket, type DocketCase, type DocketEntry } from './docket.ts';
import { TUNING } from './tuning.ts';

export interface StageCase extends DocketCase {
  difficulty: number;
}

export interface StagePlan {
  stage: number;
  /** The stage's cases in play order. The last one is the make-or-break. */
  cases: StageCase[];
  /** How many cases the stage has once it's all written. Until then the stage can't end. */
  planned: number;
  /** Second-chance files after being passed over at the end of this stage. */
  secondChance: StageCase[];
  /** The career's last stage: when it's over, the career ends (no promotion, no second-chance files). */
  final?: boolean;
}

export interface Review {
  stage: number;
  points: number;
  /** Points if every case in the stage were won. */
  max: number;
  threshold: number;
  makeOrBreak: StageCase;
  /** The make-or-break case's result. */
  result: RecordEntry;
  promoted: boolean;
  /** Why a player was passed over. */
  short: boolean;
  lostMakeOrBreak: boolean;
}

/** Where a stage's points stand: so far, the most possible, and the bar for promotion. */
export interface Standing {
  points: number;
  max: number;
  threshold: number;
}

export type Section =
  /** `standing`: the stage's points so far, once every case in it is written. */
  | { kind: 'stage'; stage: number; entries: DocketEntry[]; planned: number; open: boolean; standing?: Standing; final?: boolean }
  | { kind: 'review'; review: Review }
  /** The last stage is over: the career's ending (game/rules/ending.ts), with that stage's review. */
  | { kind: 'ending'; review: Review }
  | { kind: 'second-chance'; stage: number; entries: DocketEntry[] };

export interface Progress {
  sections: Section[];
  /** The stage the career has reached. */
  stage: number;
  /** Stages the player was promoted out of late. */
  late: number[];
  /** Stages passed over at review, then promoted on time by winning every second-chance file. */
  cleared: number[];
  /** The next case to play, if any. */
  next?: DocketEntry;
  /** The last stage is over and the career has ended. */
  finished?: boolean;
}

/** A stage's points so far against its bar (playtest round 2, finding 26:
 *  the docket shows "80 of 150 points, 75 needed"). Null until the stage is all written. */
export function standing(career: Career, plan: StagePlan, share: number = TUNING.promotion.share): Standing | null {
  if (plan.cases.length < plan.planned || plan.cases.length === 0) return null;
  const done = new Map(career.record.map((e) => [e.caseId, e]));
  const points = plan.cases.reduce((sum, c) => sum + (done.get(c.id)?.points ?? 0), 0);
  const max = plan.cases.reduce((sum, c) => sum + c.difficulty * TUNING.pointsPerDifficulty, 0);
  return { points, max, threshold: Math.ceil(max * share) };
}

/** The end-of-stage review, once every case in the stage is on the record. */
export function reviewStage(career: Career, plan: StagePlan, share: number = TUNING.promotion.share): Review | null {
  if (plan.cases.length < plan.planned || plan.cases.length === 0) return null;
  const done = new Map(career.record.map((e) => [e.caseId, e]));
  if (!plan.cases.every((c) => done.has(c.id))) return null;
  const { points, max, threshold } = standing(career, plan, share) as Standing;
  const makeOrBreak = plan.cases[plan.cases.length - 1] as StageCase;
  const result = done.get(makeOrBreak.id) as RecordEntry;
  const short = points < threshold;
  const lostMakeOrBreak = result.outcome !== 'win';
  return { stage: plan.stage, points, max, threshold, makeOrBreak, result, promoted: !short && !lostMakeOrBreak, short, lostMakeOrBreak };
}

/** Every stage of a path, with what's open, done and locked, and the reviews between. `share`: of the points on offer, needed to move up (the bench sets its own). */
export function progress(career: Career, plans: StagePlan[], share: number = TUNING.promotion.share): Progress {
  const sections: Section[] = [];
  const late: number[] = [];
  const cleared: number[] = [];
  let open = true; // whether the next stage has been reached
  let stage = plans[0]?.stage ?? 1;
  for (const plan of plans) {
    const lock = (entries: DocketEntry[]): DocketEntry[] => (open ? entries : entries.map((e) => (e.status === 'open' ? { ...e, status: 'locked' } : e)));
    const stand = standing(career, plan, share);
    sections.push({ kind: 'stage', stage: plan.stage, entries: lock(docket(career, plan.cases)), planned: plan.planned, open, ...(stand ? { standing: stand } : {}), ...(plan.final ? { final: true } : {}) });
    if (!open) continue;
    stage = plan.stage;
    const review = reviewStage(career, plan, share);
    if (!review) {
      open = false; // the stage isn't over (or isn't written yet)
      continue;
    }
    if (plan.final) {
      // The career's last stage: no promotion, no second-chance files, the ending.
      sections.push({ kind: 'ending', review });
      const next = sections.flatMap((s) => (s.kind === 'stage' || s.kind === 'second-chance' ? s.entries : [])).find((e) => e.status === 'open');
      return { sections, stage: plan.stage, late, cleared, finished: true, ...(next ? { next } : {}) };
    }
    sections.push({ kind: 'review', review });
    if (review.promoted) continue;
    // Passed over: the second-chance files, then promoted late.
    const files = docket(career, plan.secondChance).map((e) => ({ ...e, second: true }));
    if (files.length) sections.push({ kind: 'second-chance', stage: plan.stage, entries: files });
    if (files.every((e) => e.status === 'done')) {
      // Every second-chance file won (at least two of them): the late mark is cleared.
      if (files.length >= 2 && files.every((e) => e.result?.outcome === 'win')) cleared.push(plan.stage);
      else late.push(plan.stage);
    } else open = false;
  }
  // Through every planned stage: the career is ready for the one after (not written yet).
  if (open && plans.length) stage = (plans[plans.length - 1] as StagePlan).stage + 1;
  const next = sections.flatMap((s) => (s.kind === 'stage' || s.kind === 'second-chance' ? s.entries : [])).find((e) => e.status === 'open');
  return { sections, stage, late, cleared, ...(next ? { next } : {}) };
}
