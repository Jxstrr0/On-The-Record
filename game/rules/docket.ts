// The docket: which cases a career can play, in order. Pure (no storage, no
// DOM). A case opens once the one before it is on the record, win or lose,
// because a career keeps going after a loss. Finished cases stay playable as
// practice; only the first finish counts.

import type { Career, RecordEntry } from './career.ts';

export interface DocketCase {
  id: string;
  title: string;
  /** A slot that offers two files (stage 3 on, game/rules/firm.ts). Until one is
   *  picked, the entry's id is "choice:<slot id>" and it can't be played. */
  slot?: SlotInfo;
}

export interface SlotInfo {
  id: string;
  /** `referredTo`: stage 4, who takes the file outside the firm if it's passed (a conflict of interest). */
  options: { id: string; title: string; difficulty: number; charge: string; summary: string; referredTo?: string }[];
  /** Once picked: the file the colleague took, and how they did. */
  passed?: { id: string; title: string; outcome: 'win' | 'partial' | 'loss'; by: string };
}

/** True for a slot still waiting for the player to pick a file. */
export function isChoice(c: DocketCase): boolean {
  return c.id.startsWith('choice:');
}

export interface DocketEntry extends DocketCase {
  /** 1-based position on this path. */
  number: number;
  status: 'done' | 'open' | 'locked';
  /** The record entry, once the case is done. */
  result?: RecordEntry;
  /** A second-chance file after a stage review (game/rules/promotion.ts), not a numbered case. */
  second?: boolean;
}

/** How a docket entry is named: "Case 3", or "Second-chance file 1". */
export function entryName(e: Pick<DocketEntry, 'number' | 'second'>): string {
  return e.second ? `Second-chance file ${e.number}` : `Case ${e.number}`;
}

export function docket(career: Career, cases: DocketCase[]): DocketEntry[] {
  const done = new Map(career.record.map((e) => [e.caseId, e]));
  return cases.map((c, i) => {
    const result = done.get(c.id);
    const prev = cases[i - 1];
    const status: DocketEntry['status'] = result ? 'done' : !prev || done.has(prev.id) ? 'open' : 'locked';
    return { id: c.id, title: c.title, number: i + 1, status, ...(c.slot ? { slot: c.slot } : {}), ...(result ? { result } : {}) };
  });
}

/** The first case not yet on the record, if it can be played. */
export function nextCase(entries: DocketEntry[]): DocketEntry | undefined {
  return entries.find((e) => e.status === 'open');
}
