// Judge and rival memory: the recurring cast remembers the player.
// Pure (no storage, no DOM). Nothing is stored apart from the career record:
// each record entry may carry a `court` note (how the player behaved in front
// of the judge), and the case files say who judged and who was across the
// aisle. Standing is worked out from those every time it's needed, so an
// appeal that changes a result changes the standing with it.
//
// What memory does in a case (docs/TRIAL-RULES.md, "Memory"):
// - The judge's starting patience with the player moves with their standing.
// - A rival the player has beaten studies them: objects more, and more often
//   on the right ground. A rival beaten twice offers a deal sooner.
// - Knowledge ids such as "memory:okafor:wary" or "past:d1-01-porch-light:win"
//   are known to both sides, so a case file can gate lines on them
//   (`recall` scenes, testimony, cross lines, leads, offers).

import type { Career, RecordEntry } from './career.ts';
import { TUNING } from './tuning.ts';
import type { Memory, Party } from './types.ts';

/** How the player behaved in front of the judge in one trial. */
export interface CourtNote {
  /** The player's patience with the judge at the end, minus at the start. */
  patience: number;
  /** Times the player pressed a sympathetic witness hard. */
  bullied: number;
  /** Objections the judge overruled because they were wrong. */
  overruled: number;
}

/** The little the memory needs to know about each case. */
export interface CaseFacts {
  id: string;
  judge: { id: string };
  opponent: { id: string };
  /** Who the player is in this case: their wins are the rival's losses. */
  playerParty?: Party;
}

export interface Standing {
  /** Cast id: "okafor", "crake". */
  id: string;
  kind: 'judge' | 'rival';
  /** Cases the player has finished in front of this judge or against this rival. */
  cases: number;
  /** Judges: a running score, positive is goodwill. Rivals: wins minus losses. */
  score: number;
  /** Rivals: the player's wins and losses against them (an appeal win counts). */
  wins: number;
  losses: number;
  deals: number;
  /** Judges: trials where the player bullied a sympathetic witness. */
  bullied: number;
}

const M = TUNING.memory;

/** One trial's change in a judge's standing. */
export function judgeScore(note: CourtNote): number {
  let s = Math.trunc(note.patience / M.patiencePerPoint);
  s = Math.max(-M.maxPerCase, Math.min(M.maxPerCase, s));
  // A clean trial (no bullying, no wrong objections, no time wasted on balance) earns a little.
  if (note.bullied === 0 && note.overruled === 0 && note.patience >= -2) s += M.cleanTrial;
  if (note.bullied > 0) s -= M.bullyPenalty;
  return s;
}

/** Every judge and rival the player has met on this career, most cases first. */
export function standings(career: Career, cases: CaseFacts[], except?: string): Standing[] {
  const byId = new Map(cases.map((c) => [c.id, c]));
  const out = new Map<string, Standing>();
  const get = (id: string, kind: Standing['kind']): Standing => {
    const key = `${kind}:${id}`;
    let s = out.get(key);
    if (!s) {
      s = { id, kind, cases: 0, score: 0, wins: 0, losses: 0, deals: 0, bullied: 0 };
      out.set(key, s);
    }
    return s;
  };
  for (const e of career.record) {
    if (e.caseId === except) continue;
    const c = byId.get(e.caseId);
    if (!c) continue;
    const judge = get(c.judge.id, 'judge');
    judge.cases++;
    if (e.court) {
      judge.score += judgeScore(e.court);
      if (e.court.bullied > 0) judge.bullied++;
    }
    const rival = get(c.opponent.id, 'rival');
    rival.cases++;
    if (e.outcome === 'win') rival.wins++;
    else if (e.outcome === 'loss') rival.losses++;
    else if (e.via === 'deal') rival.deals++;
    rival.score = rival.wins - rival.losses;
  }
  return [...out.values()].sort((a, b) => b.cases - a.cases || a.id.localeCompare(b.id));
}

/** What the people in this case remember, for a new run of it. The case's own
 *  record entry (a replay) doesn't count: nobody remembers a practice run. */
export function memoryFor(career: Career, c: CaseFacts, cases: CaseFacts[]): Memory {
  const all = standings(career, cases, c.id);
  const judge = all.find((s) => s.kind === 'judge' && s.id === c.judge.id);
  const rival = all.find((s) => s.kind === 'rival' && s.id === c.opponent.id);
  return {
    ids: [...standingIds(all), ...pastIds(career.record, c.id)],
    patience: judge ? Math.max(-M.maxPatience, Math.min(M.maxPatience, judge.score)) : 0,
    rivalWins: rival ? Math.min(M.maxRivalWins, rival.wins) : 0,
  };
}

/** Knowledge ids for every standing: "memory:<id>:<tag>". */
export function standingIds(all: Standing[]): string[] {
  const ids: string[] = [];
  for (const s of all) {
    const tag = (t: string): void => void ids.push(`memory:${s.id}:${t}`);
    tag('met');
    if (s.kind === 'judge') {
      if (s.score >= M.respect) tag('respect');
      if (s.score <= -M.respect) tag('wary');
      if (s.bullied > 0) tag('bully');
    } else {
      if (s.wins > 0) tag('beaten');
      if (s.wins >= 2) tag('beaten-twice');
      if (s.losses > 0) tag('lost');
      if (s.deals > 0) tag('deal');
    }
  }
  return ids;
}

/** "past:<case id>" and "past:<case id>:<outcome>" for every case on the record. */
export function pastIds(record: RecordEntry[], except?: string): string[] {
  return record.filter((e) => e.caseId !== except).flatMap((e) => [`past:${e.caseId}`, `past:${e.caseId}:${e.outcome}`]);
}

/** A plain-words line for the career screen. */
export function describeStanding(s: Standing): string {
  const times = (n: number): string => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`);
  if (s.kind === 'judge') {
    const mood = s.score >= M.respect ? 'Respects you.' : s.score <= -M.respect ? 'Wary of you: you have cost this court time.' : 'Knows your face.';
    const bully = s.bullied ? ' Remembers you pressing a witness who deserved better.' : '';
    return `${s.cases === 1 ? 'One case' : `${s.cases} cases`} in this courtroom. ${mood}${bully}`;
  }
  const parts = [`${s.cases === 1 ? 'One case' : `${s.cases} cases`} against you.`];
  if (s.wins) parts.push(`You beat them ${times(s.wins)}${s.wins >= 1 ? ', and they have studied how you work' : ''}.`);
  if (s.losses) parts.push(`They beat you ${times(s.losses)}.`);
  if (s.deals) parts.push(`You took their deal ${times(s.deals)}.`);
  return parts.join(' ');
}
