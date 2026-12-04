// "What you missed": the mentor's debrief after a case (playtest round 1,
// finding 9; Kelbo chose it on 4 December 2026). It shows after a loss and is
// a button after a win. Pure: it reads the case file and the finished run,
// nothing else.
//
// Three lists, each in file order and kept short so a phone shows them whole:
//   - leads you never followed that would have turned something up;
//   - your closing arguments that never got on the record, with what was missing;
//   - impeachments you never used: found but not put to the witness, or never found.

import type { RunState } from './caserun.ts';
import type { CaseFile, ClosingPoint, CrossLine, Lead } from './types.ts';

/** The most items each list shows. */
export const DEBRIEF_MAX = 4;

export interface MissedImpeachment {
  witness: string;
  line: CrossLine;
  /** True if the player found what it needs and simply never used it. */
  found: boolean;
}

export interface MissedArgument {
  point: ClosingPoint;
  /** The record ids it needed that never got on the record. */
  missing: string[];
}

export interface Debrief {
  leads: Lead[];
  arguments: MissedArgument[];
  impeachments: MissedImpeachment[];
  /** How many more items each list had past DEBRIEF_MAX. */
  more: { leads: number; arguments: number; impeachments: number };
}

const cap = <T>(xs: T[]): [T[], number] => [xs.slice(0, DEBRIEF_MAX), Math.max(0, xs.length - DEBRIEF_MAX)];

export function debrief(c: CaseFile, s: RunState): Debrief {
  const player = c.playerParty;
  const found = new Set(s.found);
  const t = s.trial;
  const record = new Set(t?.record ?? []);

  // Leads not followed that would have found something new (dead ends aren't a miss).
  const leads = c.investigation.leads.filter((l) => !l.deadEnd && !s.followed.includes(l.id) && l.reveals.some((r) => !found.has(r)));

  // Closing arguments that couldn't land: something they need never got on the record.
  const args = t
    ? c.closing
        .filter((pt) => pt.party === player)
        .map((point) => ({ point, missing: (point.needs ?? []).filter((n) => !record.has(n)) }))
        .filter((a) => a.missing.length > 0)
    : [];

  // Impeachments of the other side's witnesses the player never put to them.
  const imps: MissedImpeachment[] = [];
  if (t) {
    for (const w of c.witnesses.filter((x) => x.calledBy !== player)) {
      const used = t.witnesses[w.id]?.used ?? [];
      for (const line of w.cross.filter((x) => x.kind === 'impeach' && !used.includes(x.id))) {
        imps.push({ witness: w.id, line, found: (line.requires ?? []).every((r) => found.has(r)) });
      }
    }
  }
  // Found-but-unused first: those are the ones the player could have done.
  imps.sort((a, b) => Number(b.found) - Number(a.found));

  const [l, ml] = cap(leads);
  const [a, ma] = cap(args);
  const [i, mi] = cap(imps);
  return { leads: l, arguments: a, impeachments: i, more: { leads: ml, arguments: ma, impeachments: mi } };
}

/** True when there's nothing to show (a clean run). */
export function isEmpty(d: Debrief): boolean {
  return !d.leads.length && !d.arguments.length && !d.impeachments.length;
}
