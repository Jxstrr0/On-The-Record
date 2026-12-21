// What's pinned to the case board (game/render/case-board.ts): which notes
// and photos are up, and which strings tie them. Pure, and it changes
// nothing about the case: the board only shows what the player already found.
import type { BoardPin, CaseBoard, CaseFile } from './types.ts';

/** The pins that are up, in the order they went up: the file's own, then one per lead followed. */
export function pinsUp(board: CaseBoard, followed: string[]): BoardPin[] {
  return [...board.pins.filter((p) => p.start), ...followed.flatMap((id) => board.pins.filter((p) => p.id === id && !p.start))];
}

/** The strings between pins that are both up. With `on`, only the ones tied to that pin. */
export function stringsUp(board: CaseBoard, up: BoardPin[], on?: string): CaseBoard['strings'] {
  const ids = new Set(up.map((p) => p.id));
  return board.strings.filter((s) => ids.has(s.from) && ids.has(s.to) && (!on || s.from === on || s.to === on));
}

/** The most pins that can go up in `days` prep days, so the board is laid out once and nothing moves. */
export function boardPlaces(c: CaseFile, days: number): number {
  let leads = 0;
  for (const d of c.investigation.leads.map((l) => l.days).sort((a, b) => a - b)) {
    if (d > days) break;
    days -= d;
    leads++;
  }
  return (c.investigation.board?.pins.filter((p) => p.start).length ?? 0) + leads;
}

/** What's wrong with a case's board, if it has one. */
export function validateBoard(c: CaseFile): string[] {
  const board = c.investigation.board;
  if (!board) return [];
  const errors: string[] = [];
  const ids = new Set<string>();
  const leads = new Set(c.investigation.leads.map((l) => l.id));
  for (const p of board.pins) {
    const at = `Board pin "${p.id}"`;
    if (ids.has(p.id)) errors.push(`${at} is there twice`);
    ids.add(p.id);
    if (p.start && leads.has(p.id)) errors.push(`${at} is there from the start, so it can't share a lead's id`);
    if (!p.start && !leads.has(p.id)) errors.push(`${at} has no lead of that id`);
    if (p.start && !p.note) errors.push(`${at} is there from the start, so it needs a "note"`);
    if ((p.kind === 'photo') !== !!p.photo) errors.push(`${at}: a photo, and only a photo, names its picture in "photo"`);
    if (!p.lines.length) errors.push(`${at} has nothing written on it`);
  }
  for (const id of leads) if (!ids.has(id)) errors.push(`Lead "${id}" has no pin on the board`);
  const tied = new Set<string>();
  for (const s of board.strings) {
    const at = `Board string "${s.from}" to "${s.to}"`;
    const key = [s.from, s.to].sort().join(' ');
    if (s.from === s.to || !ids.has(s.from) || !ids.has(s.to)) errors.push(`${at} must join two different pins`);
    if (tied.has(key)) errors.push(`${at} is tied twice`);
    tied.add(key);
    if (!s.why.trim()) errors.push(`${at} needs a "why"`);
  }
  return errors;
}
