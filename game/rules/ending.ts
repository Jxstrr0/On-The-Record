// Endings: how a career ends once the last stage (stage 4) is over.
// Pure (no storage, no DOM), worked out from the record every time, like
// promotion. Three endings, one for each title the founder's firm reaches
// (Founder, Named partner, Managing partner), and the slot 8 make-or-break
// changes the last scene (the option recommended to Kelbo, 4 December 2026).
//
// - The title comes from firm health at the end of stage 4
//   (game/rules/practice.ts).
// - Late promotions cap it (docs/HANDOFF.md section 5: "Late promotions limit
//   which ending is reachable"): one late promotion and the top title is out
//   of reach, two or more and the founder stays a founder.
// - The make-or-break counts as won only on a win; a partial result or a
//   hung jury is not a win.
// The scenes themselves are in cases/career/endings.json.

import type { Health } from './practice.ts';
import type { Review } from './promotion.ts';
import { TUNING } from './tuning.ts';

export type Tier = 'founder' | 'named' | 'managing';

/** Lowest to highest. */
export const TIERS: readonly Tier[] = ['founder', 'named', 'managing'];

export interface Ending {
  /** The ending the career gets. */
  tier: Tier;
  /** The title firm health alone earned, before any cap. */
  earned: Tier;
  /** Late promotions held the ending below what firm health earned. */
  capped: boolean;
  /** The stages promoted out of late. */
  late: number[];
  /** The make-or-break file the founder took, and whether it was won. */
  makeOrBreak: string;
  won: boolean;
}

export function tierOf(title: Health['title']): Tier {
  return title === 'Managing partner' ? 'managing' : title === 'Named partner' ? 'named' : 'founder';
}

/** The highest ending a career with these late promotions can still reach. */
export function capFor(late: number[]): Tier {
  const caps = TUNING.ending.capByLate;
  return caps[Math.min(late.length, caps.length - 1)] as Tier;
}

/** The career's ending, from the last stage's review, the firm's health and the late promotions. */
export function endingFor(review: Review, health: Health, late: number[]): Ending {
  const earned = tierOf(health.title);
  const cap = capFor(late);
  const tier = TIERS[Math.min(TIERS.indexOf(earned), TIERS.indexOf(cap))] as Tier;
  return { tier, earned, capped: tier !== earned, late, makeOrBreak: review.makeOrBreak.id, won: review.result.outcome === 'win' };
}

/** The ending scenes as cases/career/endings.json stores them. */
export interface EndingScenes {
  about: string;
  tiers: Record<Tier, { title: string; epilogue: string; scene: Record<string, string[]> }>;
  /** Played after the scene when late promotions held the ending down, by path. */
  capped: Record<string, string[]>;
  /** The slot 8 file's last word: case id -> won / lost. */
  codas: Record<string, { won: string[]; lost: string[] }>;
  lines: { id: string; speaker: string; text: string }[];
}

/** The line ids an ending plays, in order: the scene for the title, the capped line if any, the slot 8 coda. */
export function endingLines(scenes: EndingScenes, ending: Ending, path: string): string[] {
  const t = scenes.tiers[ending.tier];
  const coda = scenes.codas[ending.makeOrBreak];
  return [...(t.scene[path] ?? []), ...(ending.capped ? (scenes.capped[path] ?? []) : []), ...(coda ? (ending.won ? coda.won : coda.lost) : [])];
}
