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

const VIEW_KEY = 'otr.view3d';
const SOUND_KEY = 'otr.sound';
const VOLUME_KEY = 'otr.volume';
const SFX_KEY = 'otr.sfx';
const MUSIC_KEY = 'otr.music';
const TEXT_KEY = 'otr.textsize';
const ALL_LINES_KEY = 'otr.alllines';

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
  { scale: 1, label: 'Standard' },
  { scale: 1.125, label: 'Large' },
  { scale: 1.25, label: 'Larger' },
] as const;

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
  /** The text scale, one of TEXT_SIZES. */
  get textScale(): number {
    const n = Number(read(TEXT_KEY) ?? 1);
    return TEXT_SIZES.some((s) => s.scale === n) ? n : 1;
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

/** The volume a recorded line should play at right now: 0 when voices are off. */
export function voiceVolume(): number {
  return settings.sound ? settings.volume : 0;
}
