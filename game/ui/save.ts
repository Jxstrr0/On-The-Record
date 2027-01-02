// Saving the careers on this device. Each path keeps its own career
// (player experience suggestion 5): the Defence career lives under
// `otr.career.defence`, the Crown career under `otr.career.crown`, and
// `otr.slot` names the one in play. A career carries its whole record, the
// case in progress, the firm and the judge's career (`bench`), so all of that
// travels with its slot. Uses only keys starting with "otr." (see CLAUDE.md)
// and never clears anything else. Every read and write is wrapped: private
// windows and full storage must never crash the game.

import { joinCloudCopy, newCareer, tally, tidyCareer, tidyRun, type Career, type CareerPath, type SavedRun } from '../rules/career.ts';
import { Cloud } from './cloud.ts';
import { ON_ITCH } from './on-itch.ts';
import { syncPassport } from './passport.ts';

export type { SavedRun } from '../rules/career.ts';

export const PATH_KEYS: Record<CareerPath, string> = { defence: 'otr.career.defence', crown: 'otr.career.crown' };
const SLOT_KEY = 'otr.slot';
/** One career for the whole device, before each path had its own (to 0.98). */
const OLD_KEY = 'otr.career.v1';
/** The text prototype's first save (a single case in progress). */
const OLD_RUN_KEY = 'otr.run.v1';

/** Where a save that can't be read is put aside before a new one replaces it: `otr.career.defence.unread`. */
const ASIDE = '.unread';

// ---- When the browser won't keep a save, or hands back a broken one ----

/** What this visit couldn't write (storage full or blocked), by key. The game reads it back from here, so it still plays on. */
const unkept = new Map<string, string>();
/** Careers in storage that couldn't be read, as they were found. */
const unread = new Map<CareerPath, string>();
/** `unkept`: progress isn't being saved. `unread`: a career here couldn't be read. `newer`: another device's cloud copy is in the way. */
export type SaveTrouble = 'unkept' | 'unread' | 'newer';
const troubles = new Set<SaveTrouble>();
let onTrouble: ((what: SaveTrouble) => void) | null = null;

function trouble(what: SaveTrouble): void {
  if (troubles.has(what)) return;
  troubles.add(what);
  onTrouble?.(what);
}

/** Be told, once a visit for each, when saves run into trouble (what has already happened too). */
export function onSaveTrouble(tell: (what: SaveTrouble) => void): void {
  onTrouble = tell;
  for (const what of troubles) tell(what);
}

/** Is everything saved on this device? */
export const kept = (): boolean => unkept.size === 0;

function read(key: string): string | null {
  const mine = unkept.get(key);
  if (mine !== undefined) return mine;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, text: string): void {
  try {
    localStorage.setItem(key, text);
    unkept.delete(key);
  } catch {
    // Storage full or blocked: keep it for this visit, and say so.
    unkept.set(key, text);
    trouble('unkept');
  }
}

/** Keep a copy of an unreadable career before something replaces it. */
function putAside(path: CareerPath): void {
  const raw = unread.get(path);
  if (raw === undefined) return;
  unread.delete(path);
  try {
    localStorage.setItem(PATH_KEYS[path] + ASIDE, raw);
  } catch {
    // No room for a copy.
  }
}

/** A career on the device has begun: a finished case, or one in progress. */
export const started = (c: Career): boolean => c.record.length > 0 || c.run !== null;

/** Read and tidy one path's career; null when there isn't one (or it's unreadable). */
function readSlot(path: CareerPath): Career | null {
  const raw = read(PATH_KEYS[path]);
  if (!raw) return null;
  try {
    // Rebuilt field by field (game/rules/career.ts tidyCareer): a hand-edited
    // save can't carry anything the game doesn't know into the screens.
    const career = tidyCareer(JSON.parse(raw));
    // A career filed under the other path's key is someone's hand edit: skip it.
    if (career && career.path === path) return career;
  } catch {
    // Cut short or scrambled.
  }
  unread.set(path, raw);
  trouble('unread');
  return null;
}

function writeSlot(career: Career, inPlay = true): void {
  putAside(career.path);
  write(PATH_KEYS[career.path], JSON.stringify(career));
  if (inPlay) write(SLOT_KEY, career.path);
}

/** Move the saves of older builds into the slots, once. */
function migrate(): void {
  try {
    const raw = localStorage.getItem(OLD_KEY);
    if (raw) {
      const career = tidyCareer(JSON.parse(raw));
      // Never overwrite a slot that already holds a career.
      if (career && !localStorage.getItem(PATH_KEYS[career.path])) writeSlot(career);
      localStorage.removeItem(OLD_KEY);
    }
    const old = localStorage.getItem(OLD_RUN_KEY);
    if (old) {
      // A case started before careers existed.
      if (!localStorage.getItem(PATH_KEYS.defence)) {
        const career = newCareer();
        career.run = JSON.parse(old) as SavedRun;
        writeSlot(career);
      }
      localStorage.removeItem(OLD_RUN_KEY);
    }
  } catch {
    // Unreadable old save: the slots start fresh.
  }
}

/** The path in play on this device (Defence until one is chosen). */
export function activePath(): CareerPath {
  migrate();
  return read(SLOT_KEY) === 'crown' ? 'crown' : 'defence';
}

/** The career in play. */
export function loadCareer(): Career {
  const path = activePath();
  return readSlot(path) ?? newCareer(path);
}

/** One path's career, whether or not it's in play (a fresh one when there's none). */
export function loadSlot(path: CareerPath): Career {
  migrate();
  return readSlot(path) ?? newCareer(path);
}

/** Save a career into its path's slot and put that path in play (unless it's a case saving to its own chair). */
export function saveCareer(career: Career, inPlay = true): void {
  writeSlot(career, inPlay);
  // The Longlight Passport stamp (never a save itself) shows the further
  // career of the two, so switching chairs doesn't swap the stamp back and forth.
  const other = readSlot(career.path === 'crown' ? 'defence' : 'crown');
  syncPassport(other && ahead(other, career) ? other : career);
  // Cloud backup, when switched on: a copy goes up once the game goes quiet.
  cloud.soon();
}

/** Both chairs' careers that have begun, as one cloud copy (null when neither has). */
export function cloudCopy(): string | null {
  migrate();
  const careers = (['defence', 'crown'] as const).map(readSlot).filter((c): c is Career => c !== null && started(c));
  return careers.length ? joinCloudCopy(careers) : null;
}

/** Cloud backup (game/ui/cloud.ts): off until the player switches it on. Its
 *  settings and cloud code live under `otr.cloud` on this phone only, never in
 *  a save or a save code. */
export const cloud = new Cloud({
  url: 'https://saves.longlight.games/v1/ontherecord/',
  key: 'otr.cloud',
  // A career here that can't be read holds backups back: a copy made without it would replace the good one up there.
  backup: () => {
    const copy = cloudCopy();
    return unread.size ? null : copy;
  },
  changed: () => {
    if (cloud.error === 'newer') trouble('newer');
  },
  // The itch.io copy keeps no cloud code: every itch game shares one storage area (game/ui/cloud.ts).
  restoreOnly: ON_ITCH,
});

/** Further along: the higher stage, then more points on the record. */
function ahead(a: Career, b: Career): boolean {
  if (a.stage !== b.stage) return a.stage > b.stage;
  return tally(a).points > tally(b).points;
}

/** Put a path in play without changing either career. */
export function useSlot(path: CareerPath): void {
  migrate();
  write(SLOT_KEY, path);
}

/** Forget one path's career (only that slot's own key). */
export function clearSlot(path: CareerPath): void {
  putAside(path);
  unkept.delete(PATH_KEYS[path]);
  try {
    localStorage.removeItem(PATH_KEYS[path]);
  } catch {
    // Blocked storage: nothing to clear.
  }
}

/** What each chair holds on this device, for the home screen's path picker. */
export interface SlotSummary {
  path: CareerPath;
  started: boolean;
  finished: number;
  stage: number;
  inProgress: boolean;
}

export function slotSummaries(): SlotSummary[] {
  return (['defence', 'crown'] as const).map((path) => {
    const c = loadSlot(path);
    return { path, started: started(c), finished: c.record.length, stage: c.stage, inProgress: c.run !== null };
  });
}

// A case under way belongs to its own chair, never to whichever is in play:
// another tab can switch chairs while the case is open here.

export function loadRun(path: CareerPath, caseId: string): SavedRun | null {
  const run = loadSlot(path).run;
  return run && run.caseId === caseId ? run : null;
}

export function saveRun(path: CareerPath, run: SavedRun): void {
  saveCareer({ ...loadSlot(path), run }, false);
}

export function clearRun(path: CareerPath): void {
  saveCareer({ ...loadSlot(path), run: null }, false);
}

/** Tell a screen when another tab changes a career, or which one is in play, so it isn't left showing (and saving) an old one. */
export function onOtherTab(changed: () => void): void {
  window.addEventListener('storage', (e) => {
    if (e.key === null || e.key === SLOT_KEY || e.key === PATH_KEYS.defence || e.key === PATH_KEYS.crown) changed();
  });
}

// ---- A quick case or the case of the day, part-way (Kelbo, 25 December 2026) ----
// Both play outside any career, so their place is kept under a key of its own.
// Not a save key: never in a save code, a backup file or the cloud copy.

const QUICK_KEY = 'otr.quick';
export type QuickSlot = 'quick' | 'daily';

function readQuick(): Record<QuickSlot, SavedRun | null> {
  try {
    const x = JSON.parse(read(QUICK_KEY) ?? 'null') as Partial<Record<QuickSlot, unknown>> | null;
    return { quick: tidyRun(x?.quick), daily: tidyRun(x?.daily) };
  } catch {
    return { quick: null, daily: null };
  }
}

/** The case left part-way in a slot; null when there is none, or it's another case (or, with `seed`, another day's). */
export function loadQuick(slot: QuickSlot, caseId: string, seed?: string): SavedRun | null {
  const run = readQuick()[slot];
  return run && run.caseId === caseId && (seed === undefined || run.seed === seed) ? run : null;
}

/** Keep a slot's place, or forget it (null). */
export function keepQuick(slot: QuickSlot, run: SavedRun | null): void {
  const both = { ...readQuick(), [slot]: run };
  if (both.quick || both.daily) return write(QUICK_KEY, JSON.stringify(both));
  unkept.delete(QUICK_KEY);
  try {
    localStorage.removeItem(QUICK_KEY);
  } catch {
    // Blocked storage: nothing to clear.
  }
}

/** What the game says after a career loads: "Career loaded: Defence, 3 finished cases." */
export function loadedWords(career: Career): string {
  const n = career.record.length;
  return `Career loaded: ${career.path === 'crown' ? 'Crown' : 'Defence'}, ${n === 0 ? 'no finished cases yet' : `${n} finished case${n === 1 ? '' : 's'}`}.`;
}
