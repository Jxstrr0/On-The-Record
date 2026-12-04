// The player's own look in the 3D courtroom (the "me" look): which body
// they wear at counsel table and on the bench, and, for the newer looks,
// their hair colour, skin tone and whether they have a beard.
//
// Kept on this device, never in a save or backup:
//   otr.look        the body, a PLAYER_LOOKS id (player_a when unset)
//   otr.look.tweak  {"hair": "#rrggbb", "skin": "#rrggbb", "beard": true}
//                   each optional; only palette colours are accepted
//
// The bodies are built by art/people/makehuman.py (cast.json "player": true)
// or, for the first two, from Rocketbox (build.py). Read by court-stage.ts
// and the look picker (ui/look-picker.ts).

import type { Look } from './render/person.ts';

export interface PlayerLook {
  id: string;
  /** what the picker says under its picture */
  label: string;
  /** hair colour and skin tone can change (a MakeHuman player look) */
  tweaks: boolean;
  /** has a beard the player can turn on or off; true if it starts on */
  beard?: { on: boolean };
}

/** Every look, in the picker's order. The first two are the originals. */
export const PLAYER_LOOKS: readonly PlayerLook[] = [
  { id: 'player_a', label: 'Long hair, blue shirt', tweaks: false },
  { id: 'player_b', label: 'Short hair, dark suit', tweaks: false },
  { id: 'player_c', label: 'Tall and broad, beard', tweaks: true, beard: { on: true } },
  { id: 'player_d', label: 'Long braids', tweaks: true },
  { id: 'player_e', label: 'Fade, beard', tweaks: true, beard: { on: true } },
  { id: 'player_f', label: 'Blunt bob, petite', tweaks: true },
  { id: 'player_g', label: 'Glasses, side part', tweaks: true, beard: { on: false } },
  { id: 'player_h', label: 'Silver bob', tweaks: true },
  { id: 'player_i', label: 'Grey hair and beard', tweaks: true, beard: { on: true } },
  { id: 'player_j', label: 'Braid, fuller figure', tweaks: true },
  { id: 'player_k', label: 'Short crop, slight', tweaks: true },
  { id: 'player_m', label: 'Goatee, lean', tweaks: true, beard: { on: true } },
];

export interface Swatch {
  hex: string;
  name: string;
}

/** Hair (and beard and brow) colours. */
export const HAIR_COLOURS: readonly Swatch[] = [
  { hex: '#16120f', name: 'Black' },
  { hex: '#3a2a1f', name: 'Dark brown' },
  { hex: '#5a3f2b', name: 'Brown' },
  { hex: '#6e5236', name: 'Light brown' },
  { hex: '#9c7a52', name: 'Dark blond' },
  { hex: '#c4a46e', name: 'Blond' },
  { hex: '#8a4a2a', name: 'Auburn' },
  { hex: '#a85a32', name: 'Copper' },
  { hex: '#77726d', name: 'Grey' },
  { hex: '#c9c4bd', name: 'Silver' },
];

/** Skin tones, from very fair to very deep. Each is the skin texture's new
 *  average, so they read lighter on screen than as a swatch. */
export const SKIN_TONES: readonly Swatch[] = [
  { hex: '#d9a98a', name: 'Very fair' },
  { hex: '#c79572', name: 'Fair' },
  { hex: '#b2815e', name: 'Light' },
  { hex: '#9c6e4d', name: 'Light medium' },
  { hex: '#865c3f', name: 'Medium' },
  { hex: '#704b33', name: 'Medium deep' },
  { hex: '#5b3b28', name: 'Deep' },
  { hex: '#462b1d', name: 'Very deep' },
];

export interface MyLook {
  id: string;
  hair?: string;
  skin?: string;
  beard?: boolean;
}

const LOOK_KEY = 'otr.look';
const TWEAK_KEY = 'otr.look.tweak';

export function findLook(id: string): PlayerLook | undefined {
  return PLAYER_LOOKS.find((l) => l.id === id);
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Private mode: it just won't be remembered.
  }
}

/** The player's look as stored, checked: an unknown body is player_a, and a
 *  colour that isn't on its palette (or a tweak the body can't take) is
 *  dropped, whatever was hand-edited into storage. */
export function myLook(): MyLook {
  const look = findLook(read(LOOK_KEY) ?? '') ?? (PLAYER_LOOKS[0] as PlayerLook);
  const out: MyLook = { id: look.id };
  if (!look.tweaks) return out;
  let raw: unknown = null;
  try {
    raw = JSON.parse(read(TWEAK_KEY) ?? 'null');
  } catch {
    raw = null;
  }
  if (!raw || typeof raw !== 'object') return out;
  const t = raw as Record<string, unknown>;
  if (typeof t.hair === 'string' && HAIR_COLOURS.some((c) => c.hex === t.hair)) out.hair = t.hair;
  if (typeof t.skin === 'string' && SKIN_TONES.some((c) => c.hex === t.skin)) out.skin = t.skin;
  if (look.beard && typeof t.beard === 'boolean') out.beard = t.beard;
  return out;
}

/** Keep a look. Tweaks are kept with the body they were made on: picking
 *  another body starts it as it comes. */
export function saveMyLook(l: MyLook): void {
  write(LOOK_KEY, l.id);
  const tweak: Record<string, unknown> = {};
  if (l.hair) tweak.hair = l.hair;
  if (l.skin) tweak.skin = l.skin;
  if (l.beard !== undefined) tweak.beard = l.beard;
  write(TWEAK_KEY, Object.keys(tweak).length ? JSON.stringify(tweak) : null);
}

/** What person.ts dresses the body in. */
export function lookFor(l: MyLook): Look {
  const out: Look = {};
  if (l.hair) out.hair = l.hair;
  if (l.skin) out.skin = l.skin;
  if (l.beard !== undefined) out.beard = l.beard;
  return out;
}

/** When the player sits on the bench, their chair's counsel at the table
 *  wears one of the original looks, never the player's own. */
export function counselLook(mine: string): string {
  return mine === 'player_b' ? 'player_a' : 'player_b';
}
