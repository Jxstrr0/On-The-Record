// The docket: which cases a career can play, in order. Pure (no storage, no
// DOM). A case opens once the one before it is on the record, win or lose,
// because a career keeps going after a loss. Finished cases stay playable as
// practice; only the first finish counts.

import type { Career, RecordEntry } from './career.ts';

export interface DocketCase {
  id: string;
  title: string;
}

export interface DocketEntry extends DocketCase {
  /** 1-based position on this path. */
  number: number;
  status: 'done' | 'open' | 'locked';
  /** The record entry, once the case is done. */
  result?: RecordEntry;
}

export function docket(career: Career, cases: DocketCase[]): DocketEntry[] {
  const done = new Map(career.record.map((e) => [e.caseId, e]));
  return cases.map((c, i) => {
    const result = done.get(c.id);
    const prev = cases[i - 1];
    const status: DocketEntry['status'] = result ? 'done' : !prev || done.has(prev.id) ? 'open' : 'locked';
    return { id: c.id, title: c.title, number: i + 1, status, ...(result ? { result } : {}) };
  });
}

/** The first case not yet on the record, if it can be played. */
export function nextCase(entries: DocketEntry[]): DocketEntry | undefined {
  return entries.find((e) => e.status === 'open');
}
