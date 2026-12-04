// Mouth shapes from text. Each letter (or letter pair) maps to one of the
// 15 Oculus visemes the Rocketbox faces carry, and neighbouring shapes
// blend so the mouth never snaps.
//
// Timing comes one of two ways:
// - Guessed: each sound gets a short fixed slot (a calm witness pace).
// - Real: a recorded line's word timings (from the voice file, see
//   public/voice/timings.json). Each word's sounds share that word's
//   time, vowels a little longer than consonants, so the mouth lands on
//   every word when the voice does.

export type VisemeKey = 'sil' | 'PP' | 'FF' | 'TH' | 'DD' | 'kk' | 'CH' | 'SS' | 'nn' | 'RR' | 'aa' | 'E' | 'I' | 'O' | 'U';

/** When one word starts and ends in a recorded line, in seconds. */
export interface WordTiming {
  word: string;
  start: number;
  end: number;
}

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

/** The mouth shapes of one word, in order (doubled sounds merged). */
export function wordShapes(word: string): VisemeKey[] {
  const lower = word.toLowerCase().replace(/\d/g, (d) => ` ${DIGITS[Number(d)] ?? ''} `);
  const keys: VisemeKey[] = [];
  for (let i = 0; i < lower.length; i++) {
    const ch = lower[i] ?? '';
    if (!/[a-z]/.test(ch)) continue;
    let key: VisemeKey | undefined = PAIRS[lower.slice(i, i + 2)];
    if (key) i++;
    else key = SINGLE[ch];
    if (!key) continue;
    // Doubled letters ("ll", "ss") are one sound.
    if (key === keys[keys.length - 1]) continue;
    keys.push(key);
  }
  return keys;
}

const weightOf = (key: VisemeKey): number => (VOWELS.has(key) ? 0.85 : 0.65);

/** Guessed timing: walk the text, giving each sound a fixed slot. */
function guessedSlots(text: string): { slots: Slot[]; end: number } {
  const slots: Slot[] = [];
  let time = 0.05;
  // Split into words and the punctuation between them, keeping both.
  for (const part of text.split(/(\s+|[.!?,;:]+)/)) {
    if (!part) continue;
    if (/[.!?]/.test(part)) {
      time += STOP;
      continue;
    }
    if (/[,;:]/.test(part)) {
      time += COMMA;
      continue;
    }
    if (/^\s+$/.test(part)) {
      time += 0.02;
      continue;
    }
    for (const key of wordShapes(part)) {
      const len = VOWELS.has(key) ? VOWEL : CONSONANT;
      slots.push({ key, start: time, end: time + len, weight: weightOf(key) });
      time += len;
    }
  }
  return { slots, end: time };
}

/** When each word of a line is said: the recorded timings when there are
 *  some, otherwise guessed at the same pace as the mouth (guessedSlots).
 *  A guessed word keeps the punctuation after it ("ready," "Honour."), so
 *  the hand gestures (gestures.ts) can tell where a phrase ends. */
export function wordTimes(text: string, words?: WordTiming[]): WordTiming[] {
  if (words?.length) return words;
  const out: WordTiming[] = [];
  let time = 0.05;
  for (const part of text.split(/(\s+|[.!?,;:]+)/)) {
    if (!part) continue;
    const last = out[out.length - 1];
    if (/[.!?]/.test(part)) {
      time += STOP;
      if (last) last.word += part;
      continue;
    }
    if (/[,;:]/.test(part)) {
      time += COMMA;
      if (last) last.word += part;
      continue;
    }
    if (/^\s+$/.test(part)) {
      time += 0.02;
      continue;
    }
    const start = time;
    for (const key of wordShapes(part)) time += VOWELS.has(key) ? VOWEL : CONSONANT;
    out.push({ word: part, start, end: time });
  }
  return out;
}

/** Real timing: spread each word's sounds across the time the voice spent
 *  on it, vowels getting half again as long as consonants. */
function timedSlots(words: WordTiming[]): { slots: Slot[]; end: number } {
  const slots: Slot[] = [];
  let end = 0;
  for (const w of words) {
    const keys = wordShapes(w.word);
    const units = keys.reduce((n, k) => n + (VOWELS.has(k) ? 1.5 : 1), 0);
    const span = Math.max(0, w.end - w.start);
    let time = w.start;
    for (const key of keys) {
      const len = (span * (VOWELS.has(key) ? 1.5 : 1)) / units;
      slots.push({ key, start: time, end: time + len, weight: weightOf(key) });
      time += len;
    }
    end = Math.max(end, w.end);
  }
  return { slots, end };
}

/** A mouth track for a line: pass the recorded word timings when there are
 *  some, or leave them out to guess from the text. */
export function visemeTrack(
  text: string,
  words?: WordTiming[],
): { duration: number; at(t: number): Partial<Record<VisemeKey, number>> | null } {
  const { slots, end } = words?.length ? timedSlots(words) : guessedSlots(text);
  const duration = end + 0.15;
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
