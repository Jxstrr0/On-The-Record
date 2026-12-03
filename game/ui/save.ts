// Saving the case in progress on this device.
// Uses only keys starting with "otr." (see CLAUDE.md) and never clears
// anything else. Every read and write is wrapped: private windows and full
// storage must never crash the game.

import type { RunState } from '../rules/caserun.ts';

const KEY = 'otr.run.v1';

export interface SavedRun {
  caseId: string;
  seed: string;
  state: RunState;
}

export function loadRun(caseId: string): SavedRun | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as SavedRun;
    return saved.caseId === caseId ? saved : null;
  } catch {
    return null;
  }
}

export function saveRun(run: SavedRun): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(run));
  } catch {
    // Storage full or blocked: the game keeps going without a save.
  }
}

export function clearRun(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}
