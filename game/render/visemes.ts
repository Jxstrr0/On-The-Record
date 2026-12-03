// Mouth shapes from text: a stand-in until recorded voice lines arrive.
// Each letter (or letter pair) maps to one of the 15 Oculus visemes the
// Rocketbox faces carry; each gets a short slot of time, and neighbouring
// shapes blend so the mouth never snaps. Recorded lines will replace the
// guessed timing with real per-character timings from the voice files.

export type VisemeKey = 'sil' | 'PP' | 'FF' | 'TH' | 'DD' | 'kk' | 'CH' | 'SS' | 'nn' | 'RR' | 'aa' | 'E' | 'I' | 'O' | 'U';

interface Slot {
  key: VisemeKey;
  start: number;
  end: number;
  weight: number;
}

const PAIRS: Record<string, VisemeKey> = { th: 'TH', ch: 'CH', sh: 'CH', ng: 'nn', oo: 'U', ee: 'I', ou: 'U', ph: 'FF', qu: 'kk', wh: 'U' };
const SINGLE: Record<string, VisemeKey> = {
  p: 'PP', b: 'PP', m: 'PP',
  f: 'FF', v: 'FF',
  t: 'DD', d: 'DD',
  k: 'kk', g: 'kk', c: 'kk', q: 'kk', x: 'kk',
  j: 'CH',
  s: 'SS', z: 'SS',
  n: 'nn', l: 'nn',
  r: 'RR',
  a: 'aa', e: 'E', i: 'I', y: 'I', o: 'O', u: 'U', w: 'U', h: 'sil',
};
const VOWELS = new Set<VisemeKey>(['aa', 'E', 'I', 'O', 'U']);
const DIGITS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

/** About 13 sounds a second, a calm witness pace. */
const CONSONANT = 0.065;
const VOWEL = 0.095;
const COMMA = 0.22;
const STOP = 0.38;
const BLEND = 0.06;

export function visemeTrack(text: string): { duration: number; at(t: number): Partial<Record<VisemeKey, number>> | null } {
  const slots: Slot[] = [];
  let time = 0.05;
  const lower = text.toLowerCase().replace(/\d/g, (d) => ` ${DIGITS[Number(d)] ?? ''} `);
  let last: VisemeKey | null = null;
  for (let i = 0; i < lower.length; i++) {
    const ch = lower[i] ?? '';
    if (/[.!?]/.test(ch)) {
      time += STOP;
      last = null;
      continue;
    }
    if (/[,;:]/.test(ch)) {
      time += COMMA;
      last = null;
      continue;
    }
    if (!/[a-z]/.test(ch)) {
      if (ch === ' ') time += 0.02;
      continue;
    }
    let key: VisemeKey | undefined = PAIRS[lower.slice(i, i + 2)];
    if (key) i++;
    else key = SINGLE[ch];
    if (!key) continue;
    // Doubled letters ("ll", "ss") are one sound.
    if (key === last) continue;
    const len = VOWELS.has(key) ? VOWEL : CONSONANT;
    slots.push({ key, start: time, end: time + len, weight: VOWELS.has(key) ? 0.85 : 0.65 });
    time += len;
    last = key;
  }
  const duration = time + 0.15;
  return {
    duration,
    at(t: number) {
      if (t > duration) return null;
      const out: Partial<Record<VisemeKey, number>> = {};
      for (const s of slots) {
        if (t < s.start - BLEND || t > s.end + BLEND) continue;
        // Ramp in and out over BLEND seconds either side of the slot.
        const up = Math.min(1, (t - (s.start - BLEND)) / BLEND);
        const down = Math.min(1, (s.end + BLEND - t) / BLEND);
        const w = s.weight * Math.max(0, Math.min(up, down));
        out[s.key] = Math.max(out[s.key] ?? 0, w);
      }
      return out;
    },
  };
}
