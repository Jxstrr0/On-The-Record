// The game asks its own questions (game/ui/dialog.ts): the browser's grey
// pop-ups stop the sound and the room, and look like an error.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { settings } from '../game/settings.ts';

describe('questions', () => {
  it('never uses the browser pop-ups', () => {
    const files = readdirSync('game', { recursive: true }).map(String).filter((f) => f.endsWith('.ts'));
    const bad = files.filter((f) => /\bwindow\.(confirm|alert|prompt)\(/.test(readFileSync(`game/${f}`, 'utf8')));
    expect(bad).toEqual([]);
  });
});

describe('lines in court', () => {
  const kept = new Map<string, string>();
  beforeEach(() => {
    kept.clear();
    vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => kept.set(k, v), removeItem: (k: string) => kept.delete(k) });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('play on until the player asks them to wait, and remember it', () => {
    expect(settings.pace).toBe('play');
    settings.pace = 'wait';
    expect(settings.pace).toBe('wait');
    kept.set('otr.pace', 'nonsense');
    expect(settings.pace).toBe('play');
  });
});
