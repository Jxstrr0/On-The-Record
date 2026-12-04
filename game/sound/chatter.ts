// Office chatter (docs/SOUND.md, "Office chatter"): now and then, someone in
// the player's office says something quietly in the background, one of the
// overheard lines in cases/career/office-chatter.json. Who can be heard
// follows the office: the colleagues of that path and stage, the junior the
// player mentors (stage 3 on) and the staff hired for the stage 4 suite.
//
// It only talks while an office's room tone is the one playing (so never in
// court or on the home screen), never over another voice, never while a
// scene is playing its own lines (holdChatter), and never with voices off.
// The same line doesn't come round again until the others have.

import type { CareerPath } from '../rules/career.ts';
import { chatterFor, type ChatterLine } from '../voice/extras.ts';
import { playVoice, recordedTakes, voiceBusy } from '../voice/player.ts';
import { loopsNow } from './engine.ts';

/** How quiet it sits under the game's own lines (times the Voices slider). */
const LEVEL = 0.4;
/** The first line comes this long after arriving, then one every so often (seconds). */
const FIRST = [14, 28] as const;
const EVERY = [38, 80] as const;
const OFFICE_TONES = new Set(['room.office', 'room.tower', 'room.suite']);

let lines: ChatterLine[] = [];
let place = '';
let timer = 0;
let held = 0;
let heard = new Set<string>();
/** Who else works here (the junior, the staff), from the career; set once by main.ts. */
let people: () => { junior?: string | null; staff?: string[] } = () => ({});

export function setChatterPeople(get: typeof people): void {
  people = get;
}

const between = ([lo, hi]: readonly [number, number]): number => (lo + Math.random() * (hi - lo)) * 1000;

/** The office of this path and stage is on (called with its room tone). Safe to call on every screen. */
export function officeChatter(path: CareerPath, stage: number): void {
  const who = people();
  const key = `${path}:${stage}:${who.junior ?? ''}:${(who.staff ?? []).join(',')}`;
  if (key === place && timer) return;
  place = key;
  lines = [
    ...(stage <= 3 ? chatterFor(`office-${path}-${stage}`) : []),
    ...(stage >= 3 && who.junior ? chatterFor('junior', [who.junior]) : []),
    ...(stage >= 4 && who.staff?.length ? chatterFor('staff', who.staff) : []),
  ];
  heard = new Set();
  window.clearTimeout(timer);
  timer = lines.length ? window.setTimeout(tick, between(FIRST)) : 0;
}

/** A scene with its own lines is playing (a stage review, the ending): keep quiet until it lets go. */
export function holdChatter(on: boolean): void {
  held = Math.max(0, held + (on ? 1 : -1));
}

function tick(): void {
  timer = 0;
  // Left the office: stop until it comes back.
  if (!loopsNow().some((id) => OFFICE_TONES.has(id))) {
    place = '';
    return;
  }
  timer = window.setTimeout(tick, between(EVERY));
  if (held || voiceBusy() || document.hidden) return;
  const fresh = lines.filter((l) => !heard.has(l.key) && recordedTakes(l.key).length);
  if (!fresh.length) {
    if (heard.size) heard = new Set();
    return;
  }
  const line = fresh[Math.floor(Math.random() * fresh.length)]!;
  heard.add(line.key);
  playVoice(line.key, undefined, LEVEL);
}
