// Shared files: one case played from either chair.
//
// A second-chance file is written once. The parts both sides see (the cast
// of witnesses, the judge, the issues, the witnesses, the evidence, the
// closing points) live at the top; each chair adds what only that side has
// (its intake, investigation, theories, motions, the other side's counsel).
// Counsel's lines are written with the party as the speaker, `claim` or
// `defence`, and handed to the player or the other side's counsel here.
// Pure: no DOM, no clock, no randomness.
import type { CaseFile, Chair, CrossLine, SharedCaseFile } from './types.ts';

/** True for a shared (either-chair) file. */
export function isShared(file: CaseFile | SharedCaseFile): file is SharedCaseFile {
  return file.path === 'shared' && 'chairs' in file;
}

/** The ordinary case file a player in this chair plays. */
export function forChair(file: SharedCaseFile, chair: Chair): CaseFile {
  const part = file.chairs[chair];
  const { chairs: _chairs, cast, ...shared } = file;
  const { cast: chairCast, issueStart, ...own } = part;
  const mine = part.playerParty;
  const theirs = mine === 'claim' ? 'defence' : 'claim';
  // Counsel's lines go to whoever sits in that party's chair.
  const speaker = (s: string): string => (s === mine ? part.counsel.player : s === theirs ? part.counsel.opponent : s);
  const base = { ...shared, ...own, path: chair, cast: [...cast, ...chairCast] } as CaseFile;
  base.issues = file.issues.map((i) => (issueStart?.[i.id] !== undefined ? { ...i, start: issueStart[i.id]! } : i));
  // A motion belongs to one chair. What it would keep out stays in for the
  // other chair, which has no such motion to argue.
  const motions = new Set((part.motions ?? []).map((m) => m.id));
  const keep = <T extends { excludedBy?: string }>(x: T): T => {
    if (!x.excludedBy || motions.has(x.excludedBy)) return x;
    const { excludedBy: _gone, ...rest } = x;
    return rest as T;
  };
  // "Put it to them" is only the player's, and nobody confronts their own witness with it.
  const noPut = ({ put: _gone, ...x }: CrossLine): CrossLine => x;
  base.witnesses = file.witnesses.map((w) => ({ ...w, direct: w.direct.map(keep), cross: w.cross.map(keep).map(w.calledBy === mine ? noPut : (x) => x) }));
  base.evidence = file.evidence.map(keep);
  // Keep only the lines this chair's file uses.
  const used = new Set<string>();
  const pool = new Set(file.lines.map((l) => l.id));
  const walk = (v: unknown): void => {
    if (typeof v === 'string') {
      if (pool.has(v)) used.add(v);
    } else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk({ ...base, lines: [] });
  base.lines = file.lines.filter((l) => used.has(l.id)).map((l) => ({ ...l, speaker: speaker(l.speaker) }));
  return base;
}

/** Every playable file in a case.json: a shared file gives one per chair. */
export function expand(file: CaseFile | SharedCaseFile): CaseFile[] {
  return isShared(file) ? [forChair(file, 'defence'), forChair(file, 'crown')] : [file];
}
