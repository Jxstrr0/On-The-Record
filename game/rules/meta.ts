// A case's card in the catalogue: the few facts the docket, the career
// screens, the firm and the bench need about every case, without its script.
//
// Why: the full case files come to about 5 MB, most of it dialogue. The game
// used to put all of them in its first download, so a phone on a slow
// connection waited for every case before it could show the menu. Now the
// first download carries only these cards (built from the case files when
// the game is built: vite.config.ts), and a case's full file loads when it is
// opened (game/cases.ts). Tools and tests can still hand the catalogue full
// files; it makes the cards itself.
//
// Pure: no DOM, no bundler, no clock, no randomness.

import { benchable } from './bench.ts';
import { forChair, isShared } from './shared.ts';
import type { CaseFile, Chair, SharedCaseFile } from './types.ts';

/** What the catalogue keeps about one playable case (a shared file has one per chair). */
export interface CaseMeta {
  /** Marks a card, so the catalogue can tell it from a full case file. */
  meta: true;
  id: string;
  title: string;
  kind: CaseFile['kind'];
  court: CaseFile['court'];
  playerParty: CaseFile['playerParty'];
  path: CaseFile['path'];
  stage: CaseFile['stage'];
  difficulty: CaseFile['difficulty'];
  area?: CaseFile['area'];
  referredTo?: string;
  verdictBy: CaseFile['verdictBy'];
  intake: Pick<CaseFile['intake'], 'charge' | 'summary' | 'prepDays' | 'client'>;
  counsel: CaseFile['counsel'];
  /** Whole: the bench reads the judge's error rate (game/rules/review.ts). */
  judge: CaseFile['judge'];
  opponent: { id: string };
  /** Only the people the screens name: the judge, both counsel, the client. */
  cast: { id: string; name: string; role: string }[];
  memento: CaseFile['memento'];
  /** True when bench mode can sit this case (game/rules/bench.ts). */
  benchable: boolean;
}

/** A shared (either-chair) file's card: one card per chair. */
export interface SharedMeta {
  meta: true;
  id: string;
  path: 'shared';
  chairs: Record<Chair, CaseMeta>;
}

export type AnyMeta = CaseMeta | SharedMeta;

/** True for a card (from metaOf), false for a full case file. */
export function isMeta(f: CaseFile | SharedCaseFile | AnyMeta): f is AnyMeta {
  return (f as { meta?: unknown }).meta === true;
}

function cardOf(c: CaseFile): CaseMeta {
  const named = new Set([c.judge.id, c.opponent.id, c.counsel.player, c.counsel.opponent, c.intake.client]);
  return {
    meta: true,
    id: c.id,
    title: c.title,
    kind: c.kind,
    court: c.court,
    playerParty: c.playerParty,
    path: c.path,
    stage: c.stage,
    difficulty: c.difficulty,
    ...(c.area ? { area: c.area } : {}),
    ...(c.referredTo ? { referredTo: c.referredTo } : {}),
    verdictBy: c.verdictBy,
    intake: { charge: c.intake.charge, summary: c.intake.summary, prepDays: c.intake.prepDays, client: c.intake.client },
    counsel: c.counsel,
    judge: c.judge,
    opponent: { id: c.opponent.id },
    cast: c.cast.filter((m) => named.has(m.id)).map((m) => ({ id: m.id, name: m.name, role: m.role })),
    memento: c.memento,
    benchable: benchable(c),
  };
}

/** The card for a case file. A shared file's card holds each chair's. */
export function metaOf(file: CaseFile | SharedCaseFile): AnyMeta {
  if (!isShared(file)) return cardOf(file);
  return { meta: true, id: file.id, path: 'shared', chairs: { defence: cardOf(forChair(file, 'defence')), crown: cardOf(forChair(file, 'crown')) } };
}

/** The card a career on this path sees. */
export function metaFor(m: AnyMeta, path: Chair): CaseMeta {
  return 'chairs' in m ? m.chairs[path] : m;
}
