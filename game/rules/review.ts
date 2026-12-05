// Appeals from other judges: Bench mode, step 6 (docs/BENCH.md section 3).
// Pure: no DOM, no clock; every roll comes from a seeded stream.
//
// The Court of Appeal has only five written appeals, so it also hears
// appeals from trials the recurring trial judges sat. The engine plays the
// trial below from the bench with an AI judge at their own error rate
// (`judge.errorRate`), so they make real mistakes: wrong rulings, motions,
// findings or a charge. The side that lost appeals on the errors against it
// (game/rules/bench.ts `hearAppeal`), and the bench's appeal engine already
// knows how much each error mattered, so every trial case has a right answer
// without new writing.
//
// The player presides, with two of the Court of Appeal's other justices. The
// player reads the record and the grounds and votes on each one: could this
// error have changed the result? Accepting any ground is a vote to allow.
// The other two justices each allow with the appeal's chance (the same
// chances as any appeal, TUNING.appeal.chance), and two of three decide.
//
// The vote is scored like the written appeals: the right result with every
// ground right stands; the right result with a slip is a harmless error; the
// wrong result is overturned. A decisive error should be accepted, a slight
// one (or none at all) rejected; a material one is a judgment call, and
// either vote is sound.

import { BenchSitting, changes, judgeSittingAt, type BenchAppeal, type Standing } from './bench.ts';
import type { Strength } from './appeal.ts';
import { stream } from './rng.ts';
import { TUNING } from './tuning.ts';
import type { CaseFile, Party } from './types.ts';
import { threshold } from './verdict.ts';

/** The Court of Appeal's justices who sit with the player (docs/bible/CAST.md). The Chief Justice presides when she sits, so she doesn't sit on these. */
export const JUSTICES = [
  { id: 'holmgren', name: 'Justice Anders Holmgren' },
  { id: 'kalsi', name: 'Justice Ravi Kalsi' },
  { id: 'ivanova', name: 'Justice Irina Ivanova' },
] as const;

/** The player's seat, in the panel's votes. */
export const PLAYER = 'player';

/** The kind of appeal a docket slot calls for: its overall strength. `slight` also takes an appeal with nothing in it. */
export type Target = 'decisive' | 'material' | 'slight';

/** One ground of appeal, as the court reads it. */
export interface ReviewGround {
  id: string;
  title: string;
  /** How much the error mattered (hidden from the player; the right answer). */
  strength: Strength;
  /** What undoing the error would do to each issue, in points (evidence errors only). */
  moves: Record<string, number>;
}

/** An issue as the record leaves it: how far it was proved, against the bar. */
export interface RecordIssue {
  id: string;
  name: string;
  proof: number;
  bar: number;
}

export interface ReviewVerdict {
  /** Each seat's vote: the player's under PLAYER, the others under their ids. */
  votes: Record<string, 'allow' | 'dismiss'>;
  allowed: boolean;
  /** The seat in the minority, if the court split (PLAYER for the player). */
  dissent: string | null;
  label: string;
  score: ReviewScore;
}

export interface ReviewScore {
  standing: Standing;
  points: number;
  grounds: number;
  groundsRight: number;
  /** Did the vote get the result right? */
  result: boolean;
}

/** How many trials below to try for one that gives the appeal a slot calls for. */
const TRIES = 60;

const matches = (s: Strength, target: Target | undefined): boolean => !target || (target === 'slight' ? s === 'slight' || s === 'none' : s === target);
const RANK: Record<Strength, number> = { none: 0, slight: 1, material: 2, decisive: 3 };

/** Would allowing be sound, for an appeal (or a ground) this strong? */
export const allowSound = (s: Strength): boolean => s === 'decisive' || s === 'material';
/** Would dismissing be sound? */
export const dismissSound = (s: Strength): boolean => s !== 'decisive';

/** The trial below, sat by the case's own trial judge at their error rate. */
function trialBelow(c: CaseFile, seed: string): BenchSitting {
  return judgeSittingAt(new BenchSitting(c, seed, undefined, { below: true }), 1 - c.judge.errorRate, 'trial-judge');
}

/** Can a case come up from a trial judge? A trial whose judge can make a mistake. */
export function reviewable(c: Pick<CaseFile, 'verdictBy' | 'judge'>): boolean {
  return c.verdictBy !== 'panel' && c.judge.errorRate > 0;
}

/**
 * An appeal from another judge's trial. The trial below is played again from
 * its seed whenever the hearing opens, so nothing of it needs saving: the
 * same seed always gives the same trial, errors and grounds.
 */
export class Review {
  readonly c: CaseFile;
  /** The docket id: `ca-<case id>`. */
  readonly id: string;
  /** The seed of the trial below. */
  readonly seed: string;
  readonly below: BenchSitting;
  readonly appeal: BenchAppeal;
  /** The two justices sitting with the player. */
  readonly panel: string[];
  verdict: ReviewVerdict | null = null;

  /**
   * Find the trial below: from `base`, the first seed whose trial gives an
   * appeal of the strength the slot calls for (or, failing that, any appeal).
   * Throws if none of the tries gives an appeal at all.
   */
  constructor(c: CaseFile, base: string, target?: Target) {
    if (!reviewable(c)) throw new Error(`"${c.id}" can't come up on appeal from a trial judge`);
    this.c = c;
    this.id = `ca-${c.id}`;
    type Hit = { seed: string; below: BenchSitting; appeal: BenchAppeal };
    let fallback: Hit | null = null;
    let found: Hit | null = null;
    for (let k = 0; k < TRIES && !found; k++) {
      const seed = `${base}:${k}`;
      const below = trialBelow(c, seed);
      const appeal = below.state.appeal;
      if (!appeal) continue;
      const hit = { seed, below, appeal };
      if (matches(appeal.strength ?? 'none', target)) found = hit;
      else fallback ??= hit;
    }
    const pick = found ?? fallback;
    if (!pick) throw new Error(`No appeal came up from "${c.id}" in ${TRIES} trials`);
    this.seed = pick.seed;
    this.below = pick.below;
    this.appeal = pick.appeal;
    // Two of the three justices sit with the player: the third stays off.
    const off = stream(this.seed, 'review-panel').pick(JUSTICES.map((j) => j.id));
    this.panel = JUSTICES.map((j) => j.id as string).filter((id) => id !== off);
  }

  /** Who appeals: the side that lost below. */
  get appellant(): Party {
    return this.appeal.appellant;
  }

  /** The appeal's overall strength (the right answer). */
  get strength(): Strength {
    return this.appeal.strength ?? 'none';
  }

  /**
   * The errors only reach their strength taken together: each ground alone
   * is weaker than the appeal (game/rules/bench.ts `hearAppeal`).
   */
  get cumulative(): boolean {
    return RANK[this.strength] > Math.max(0, ...this.appeal.grounds.map((g) => RANK[g.strength]));
  }

  /** What a ground weighs in this appeal: its own strength, or the errors' together when they only add up as a whole. */
  weight(g: { strength: Strength }): Strength {
    return this.cumulative ? this.strength : g.strength;
  }

  /** The record the court reads: each issue, how far it was proved, and the bar. */
  record(): RecordIssue[] {
    const t = this.below.state.trial;
    const bar = threshold(this.c);
    return this.c.issues.map((i) => ({ id: i.id, name: i.name, proof: Math.round(t?.proof[i.id] ?? 0), bar }));
  }

  /** The grounds of appeal, strongest first, with what undoing each error would change. */
  grounds(): ReviewGround[] {
    const t = this.below.state.trial;
    const errors = this.below.errors();
    return this.appeal.grounds.map((g, i) => {
      const moves: Record<string, number> = {};
      const e = errors[g.error];
      if (t && e) {
        for (const m of changes(this.c, t, e, this.below.state.prep)) {
          for (const [issue, d] of Object.entries(m.effects)) moves[issue] = (moves[issue] ?? 0) + d * m.sign;
        }
      }
      return { id: `ground-${i}`, title: g.title, strength: g.strength, moves };
    });
  }

  /**
   * The player votes on each ground: true if the error could have changed
   * the result. Accepting any ground is a vote to allow. The two justices
   * vote, the majority decides, and the vote is scored.
   */
  vote(accepts: Record<string, boolean>): ReviewVerdict {
    if (this.verdict) throw new Error('The court has already decided');
    const grounds = this.grounds();
    if (grounds.some((g) => typeof accepts[g.id] !== 'boolean')) throw new Error('Vote on every ground');
    const votes: Record<string, 'allow' | 'dismiss'> = {};
    votes[PLAYER] = grounds.some((g) => accepts[g.id]) ? 'allow' : 'dismiss';
    const chance = TUNING.appeal.chance[this.strength];
    for (const j of this.panel) votes[j] = stream(this.seed, `review-${j}`).chance(chance) ? 'allow' : 'dismiss';
    const seats = Object.keys(votes);
    const allowing = seats.filter((s) => votes[s] === 'allow').length;
    const allowed = allowing * 2 > seats.length;
    const minority = seats.filter((s) => votes[s] !== (allowed ? 'allow' : 'dismiss'));
    const dissent = minority.length === 1 ? (minority[0] ?? null) : null;

    const groundsRight = grounds.filter((g) => (accepts[g.id] ? allowSound(this.weight(g)) : dismissSound(this.weight(g)))).length;
    const result = votes[PLAYER] === 'allow' ? allowSound(this.strength) : dismissSound(this.strength);
    const standing: Standing = !result ? 'overturned' : groundsRight === grounds.length ? 'standing' : 'harmless';
    const score: ReviewScore = {
      standing,
      points: Math.round(this.c.difficulty * TUNING.pointsPerDifficulty * TUNING.bench.score[standing]),
      grounds: grounds.length,
      groundsRight,
      result,
    };
    this.verdict = { votes, allowed, dissent, label: this.label(allowed, dissent), score };
    return this.verdict;
  }

  /** "The appeal is allowed, two to one, Justice Kalsi dissenting. The conviction is set aside and a new trial is ordered." */
  private label(allowed: boolean, dissent: string | null): string {
    const head = allowed ? 'The appeal is allowed' : 'The appeal is dismissed';
    const who = dissent === PLAYER ? 'you' : (JUSTICES.find((j) => j.id === dissent)?.name ?? '');
    const split = dissent ? `, two to one, ${who} dissenting.` : '. The court is unanimous.';
    if (!allowed) return `${head}${split}`;
    const c = this.c;
    const set =
      c.kind !== 'criminal'
        ? 'The judgment is set aside'
        : this.appellant === 'claim'
          ? 'The acquittal is set aside'
          : 'The conviction is set aside';
    return `${head}${split} ${set} and a new trial is ordered.`;
  }
}

/**
 * A judge bot's vote: each ground voted the sound way with chance `p`. A
 * material ground is a judgment call, taken at even odds, unless the errors
 * only add up to a decisive appeal together: then it's accepted.
 */
export function botVote(review: Review, rng: { chance(p: number): boolean }, p: number): Record<string, boolean> {
  const out: Record<string, boolean> = {};
  const together = review.strength === 'decisive';
  for (const g of review.grounds()) {
    const w = review.weight(g);
    const right = w === 'decisive' ? true : w === 'material' ? together || rng.chance(0.5) : false;
    out[g.id] = rng.chance(p) ? right : !right;
  }
  return out;
}
