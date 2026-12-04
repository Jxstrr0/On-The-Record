// Saving the career on this device: the record of finished cases and the
// case in progress, in one localStorage entry. Uses only keys starting with
// "otr." (see CLAUDE.md) and never clears anything else. Every read and
// write is wrapped: private windows and full storage must never crash the
// game.

import { newCareer, tidyCareer, type Career, type SavedRun } from '../rules/career.ts';
import { syncPassport } from './passport.ts';

export type { SavedRun } from '../rules/career.ts';

const KEY = 'otr.career.v1';
/** The text prototype's first save (a single case in progress). */
const OLD_RUN_KEY = 'otr.run.v1';

export function loadCareer(): Career {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      // Rebuilt field by field (game/rules/career.ts tidyCareer): a hand-edited
      // save can't carry anything the game doesn't know into the screens.
      const career = tidyCareer(JSON.parse(raw));
      if (career) return career;
    }
    // Carry over a case started before careers existed.
    const career = newCareer();
    const old = localStorage.getItem(OLD_RUN_KEY);
    if (old) {
      career.run = JSON.parse(old) as SavedRun;
      saveCareer(career);
      localStorage.removeItem(OLD_RUN_KEY);
    }
    return career;
  } catch {
    return newCareer();
  }
}

export function saveCareer(career: Career): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(career));
  } catch {
    // Storage full or blocked: the game keeps going without a save.
  }
  // The Longlight Passport stamp, rebuilt from the career (never a save itself).
  syncPassport(career);
}

export function loadRun(caseId: string): SavedRun | null {
  const run = loadCareer().run;
  return run && run.caseId === caseId ? run : null;
}

export function saveRun(run: SavedRun): void {
  const career = loadCareer();
  career.run = run;
  saveCareer(career);
}

export function clearRun(): void {
  const career = loadCareer();
  career.run = null;
  saveCareer(career);
}

/** What the game says after a career loads: "Career loaded: Defence, 3 finished cases." */
export function loadedWords(career: Career): string {
  const n = career.record.length;
  return `Career loaded: ${career.path === 'crown' ? 'Crown' : 'Defence'}, ${n === 0 ? 'no finished cases yet' : `${n} finished case${n === 1 ? '' : 's'}`}.`;
}
