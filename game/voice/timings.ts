// Which voice lines are recorded, and their word timings for the mouths.
//
// The full list (public/voice/timings.json) is about 5 MB, most of it word
// timings. So the build splits it (the voice-split plugin in vite.config.ts):
// voice/recorded.json lists just the recorded keys, for the play buttons (and
// the revision of any line recorded more than once, for its file name), and
// voice/words/<group>.json holds the word timings of one group of keys (the
// part of the key before the first dot: a case id, "stock" for the courtroom
// library, "bench", "career" ...). A court fetches the groups it needs as
// lines come up. Where the split files aren't there (`npm run dev`), the full
// list is read instead.

import type { WordTiming } from '../render/visemes.ts';
import { voiceFile } from './lines.ts';

const BASE = `${import.meta.env.BASE_URL}voice/`;
const recorded = new Set<string>();
/** Lines recorded more than once: key -> revision (2 for the second take). */
const revs = new Map<string, number>();
const words = new Map<string, WordTiming[]>();
const groups = new Map<string, Promise<void>>();
/** True once the full list has been read (no split files): every group is in. */
let whole = false;

type Full = { lines: Record<string, { words: WordTiming[]; rev?: number }> };
/** voice/recorded.json, as the build writes it (vite.config.ts). */
type Listing = { keys: string[]; revs: Record<string, number> };

let listing: Promise<void> | null = null;

/** Fetch the list of recorded keys once. Safe to call more than once; never rejects. */
export function loadRecorded(): Promise<void> {
  listing ??= fetch(`${BASE}recorded.json`)
    .then((r) => {
      if (!r.ok) throw new Error('No split list');
      return r.json() as Promise<Listing>;
    })
    .then((list) => {
      list.keys.forEach((k) => recorded.add(k));
      for (const [k, rev] of Object.entries(list.revs)) revs.set(k, rev);
    })
    .catch(() => readWhole());
  return listing;
}

/** The full list, when the split files aren't there. No list at all: nothing is recorded. */
function readWhole(): Promise<void> {
  return fetch(`${BASE}timings.json`)
    .then((r) => r.json() as Promise<Full>)
    .then((t) => {
      for (const [k, line] of Object.entries(t.lines)) {
        recorded.add(k);
        words.set(k, line.words);
        if (line.rev) revs.set(k, line.rev);
      }
      whole = true;
    })
    .catch(() => {
      // No list: no play buttons, guessed mouth timing. Fine.
    });
}

/** The group a key's word timings are in: the part before the first dot. */
export function groupOf(key: string): string {
  return key.split('.')[0] ?? key;
}

/** The file name (without .mp3) a recorded key is served under. */
export function fileOf(key: string): string {
  return voiceFile(key, revs.get(key));
}

/** True when this key has a recording (once loadRecorded has finished). */
export function isRecorded(key: string): boolean {
  return recorded.has(key);
}

/** The word timings of a recorded key, if its group has been fetched. */
export function wordsOf(key: string): WordTiming[] | undefined {
  return words.get(key);
}

/** True when a key's timings are here (or it has none to fetch). */
export function wordsReady(key: string): boolean {
  return whole || !recorded.has(key) || words.has(key);
}

/** Fetch the word timings of these keys' groups. Never rejects: a group that fails gives guessed timing. */
export function loadWords(keys: string[]): Promise<void> {
  return loadRecorded().then(() => Promise.all([...new Set(keys.filter((k) => recorded.has(k)).map(groupOf))].map(loadGroup)).then(() => undefined));
}

/** Fetch one group's word timings ("stock": the courtroom library). Never rejects. */
export function loadGroup(group: string): Promise<void> {
  return loadRecorded().then(() => {
    if (whole) return undefined;
    let p = groups.get(group);
    if (!p) {
      p = fetch(`${BASE}words/${encodeURIComponent(group)}.json`)
        .then((r) => {
          if (!r.ok) throw new Error(`No word timings for ${group}`);
          return r.json() as Promise<Record<string, WordTiming[]>>;
        })
        .then((t) => Object.entries(t).forEach(([k, w]) => words.set(k, w)))
        .catch(() => {
          // Try again next time it's asked for.
          groups.delete(group);
        });
      groups.set(group, p);
    }
    return p;
  });
}
