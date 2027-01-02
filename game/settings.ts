// The player's settings (the Settings panel on the home screen), kept on
// this device under "otr." keys like the save. Every read and write is
// wrapped: a private window or full storage must never crash the game, it
// just won't remember.
//
//   otr.view3d    "off" plays as text only: no 3D court, office or backdrop
//   otr.sound     "off" mutes the cast's recorded voices
//   otr.volume    voice volume, 0 to 100 (default 80)
//   otr.sfx       sound effects and room tones, 0 to 100 (default 70)
//   otr.music     music, 0 to 100 (default 50)
//   otr.textsize  "1", "1.125" or "1.25": the interface's text scale
//   otr.alllines  "on" shows a scene's lines as one list ("All lines") until switched back
//   otr.pace      "wait": in court each line waits for Next; unset plays on
//   otr.motion    "less" keeps cameras still and screens from sliding; unset follows the device
//   otr.soundwords "on" writes what the sound effects are (game/ui/sound-words.ts)
//   otr.detail    "sharp" or "light": the 3D files to download (lighterFiles); unset is Auto
//   otr.menu      "lilac" turns the menus lilac, for a Longlight Supporter (applyMenuTheme)

import { isSupporter } from './ui/supporter.ts';

const VIEW_KEY = 'otr.view3d';
const SOUND_KEY = 'otr.sound';
const VOLUME_KEY = 'otr.volume';
const SFX_KEY = 'otr.sfx';
const MUSIC_KEY = 'otr.music';
const TEXT_KEY = 'otr.textsize';
const ALL_LINES_KEY = 'otr.alllines';
const PACE_KEY = 'otr.pace';
const MOTION_KEY = 'otr.motion';
const SOUND_WORDS_KEY = 'otr.soundwords';
const DETAIL_KEY = 'otr.detail';
const MENU_KEY = 'otr.menu';

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Private mode: the choice holds until the page closes.
  }
}

/** A 0-100 setting read as 0 to 1, with its default when unset or unreadable. */
function level(key: string, fallback: number): number {
  const raw = read(key);
  const n = raw === null ? fallback : Number(raw);
  return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) / 100 : fallback / 100;
}

/** The text sizes on offer, as a scale of the normal size. */
export const TEXT_SIZES = [
  { value: 1, label: 'Standard' },
  { value: 1.125, label: 'Large' },
  { value: 1.25, label: 'Larger' },
] as const;

/** How lines move on in court with the 3D room showing: by themselves, or only when the player says. */
export const PACES = [
  { value: 'play', label: 'Play on' },
  { value: 'wait', label: 'Wait for me' },
] as const;
export type Pace = (typeof PACES)[number]['value'];

/** Which 3D files to download. "auto" takes the light ones on a phone-sized
 *  screen or when the browser asks to save data (lighterFiles). */
export const DETAILS = [
  { value: 'auto', label: 'Auto' },
  { value: 'sharp', label: 'Sharp' },
  { value: 'light', label: 'Light' },
] as const;
export type Detail = (typeof DETAILS)[number]['value'];

/** The menus' accent colour. Lilac is a thank-you for Longlight Supporters;
 *  everyone else keeps brass (stored as 'clay', its first colour), and nothing else about the game changes. */
export const MENU_COLOURS = [
  { value: 'clay', label: 'Brass' },
  { value: 'lilac', label: 'Lilac' },
] as const;
export type MenuColour = (typeof MENU_COLOURS)[number]['value'];

export const settings = {
  /** 3D scenes (court, office, the home screen's live backdrop). */
  get view3d(): boolean {
    return read(VIEW_KEY) !== 'off';
  },
  set view3d(on: boolean) {
    write(VIEW_KEY, on ? 'on' : 'off');
  },
  /** The cast's recorded voices. */
  get sound(): boolean {
    return read(SOUND_KEY) !== 'off';
  },
  set sound(on: boolean) {
    write(SOUND_KEY, on ? 'on' : 'off');
  },
  /** Voice volume, 0 to 1. */
  get volume(): number {
    const n = Number(read(VOLUME_KEY) ?? 80);
    return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) / 100 : 0.8;
  },
  set volume(v: number) {
    write(VOLUME_KEY, String(Math.round(Math.min(1, Math.max(0, v)) * 100)));
  },
  /** Sound effects and room tones, 0 to 1. */
  get sfx(): number {
    return level(SFX_KEY, 70);
  },
  set sfx(v: number) {
    write(SFX_KEY, String(Math.round(Math.min(1, Math.max(0, v)) * 100)));
  },
  /** Music, 0 to 1. */
  get music(): number {
    return level(MUSIC_KEY, 50);
  },
  set music(v: number) {
    write(MUSIC_KEY, String(Math.round(Math.min(1, Math.max(0, v)) * 100)));
  },
  /** Scenes read as one list ("All lines") rather than a line at a time. */
  get allLines(): boolean {
    return read(ALL_LINES_KEY) === 'on';
  },
  set allLines(on: boolean) {
    write(ALL_LINES_KEY, on ? 'on' : 'off');
  },
  /** The court's pace, one of PACES. */
  get pace(): Pace {
    return read(PACE_KEY) === 'wait' ? 'wait' : 'play';
  },
  set pace(v: Pace) {
    write(PACE_KEY, v);
  },
  /** Less movement, whatever the device says (lessMotion). */
  get lessMotion(): boolean {
    return read(MOTION_KEY) === 'less';
  },
  set lessMotion(on: boolean) {
    write(MOTION_KEY, on ? 'less' : 'auto');
    applyMotion();
  },
  /** Sound effects written out on screen. */
  get soundWords(): boolean {
    return read(SOUND_WORDS_KEY) === 'on';
  },
  set soundWords(on: boolean) {
    write(SOUND_WORDS_KEY, on ? 'on' : 'off');
  },
  /** 3D detail, one of DETAILS. */
  get detail(): Detail {
    const v = read(DETAIL_KEY);
    return v === 'sharp' || v === 'light' ? v : 'auto';
  },
  set detail(v: Detail) {
    write(DETAIL_KEY, v);
  },
  /** The menus' colour, one of MENU_COLOURS (lilac shows only for a Supporter). */
  get menu(): MenuColour {
    return read(MENU_KEY) === 'lilac' ? 'lilac' : 'clay';
  },
  set menu(v: MenuColour) {
    write(MENU_KEY, v);
    applyMenuTheme();
  },
  /** The text scale, one of TEXT_SIZES. */
  get textScale(): number {
    const n = Number(read(TEXT_KEY) ?? 1);
    return TEXT_SIZES.some((s) => s.value === n) ? n : 1;
  },
  set textScale(n: number) {
    write(TEXT_KEY, String(n));
    applyTextScale();
  },
};

/** Put the chosen text size on the page (style.css reads --text-scale). */
export function applyTextScale(): void {
  document.documentElement.style.setProperty('--text-scale', String(settings.textScale));
  // For the few layouts that change with the size, not just scale (style.css).
  document.documentElement.dataset.textsize = settings.textScale > 1 ? 'large' : 'standard';
}

/** The device asks for less movement (its own accessibility setting). */
export const deviceLessMotion = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Keep still: the player chose Less motion, or their device asks for it. */
export const lessMotion = (): boolean => settings.lessMotion || deviceLessMotion();

/** Tell the page (style.css reads data-motion, next to prefers-reduced-motion). */
export function applyMotion(): void {
  if (settings.lessMotion) document.documentElement.dataset.motion = 'less';
  else delete document.documentElement.dataset.motion;
}

/** Put the menu colour on the page (style.css reads data-menu). A player who
 *  stops being a Supporter goes back to clay, with the choice kept. */
export function applyMenuTheme(): void {
  if (settings.menu === 'lilac' && isSupporter()) document.documentElement.dataset.menu = 'lilac';
  else delete document.documentElement.dataset.menu;
}

/** The volume a recorded line should play at right now: 0 when voices are off. */
export function voiceVolume(): number {
  return settings.sound ? settings.volume : 0;
}

/** A phone-sized screen: its shorter side under 600 CSS pixels (a tablet's is 744 or more). */
const PHONE_SIDE = 600;

/**
 * Whether to load the light 3D files: each room's baked light at half size,
 * and its props and the people with half-size textures (tools/pack-lib.mjs).
 * A trial downloads about half as much (6 December 2026: 13.9 MB to 5.8 MB
 * in Provincial Court, 20.7 MB to 10.2 MB with a jury), with a quarter of
 * the graphics memory for those textures, and a phone's screen shows no
 * difference. Auto takes them on a phone-sized screen or when
 * the browser asks to save data; Sharp and Light in Settings override it.
 */
export function lighterFiles(): boolean {
  const pick = settings.detail;
  if (pick !== 'auto') return pick === 'light';
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (conn?.saveData) return true;
  const side = Math.min(window.screen?.width ?? Infinity, window.screen?.height ?? Infinity);
  return side < PHONE_SIDE;
}
