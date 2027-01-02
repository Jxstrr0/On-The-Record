// How often a 3D room draws (game/render/room.ts FramePace): every frame while
// someone speaks, about 30 a second while nobody does, on any screen.

import type { WebGLRenderer } from 'three';
import { beforeEach, expect, test, vi } from 'vitest';
import { FramePace } from '../game/render/room.ts';

beforeEach(() => {
  vi.stubGlobal('window', { devicePixelRatio: 2 });
  vi.stubGlobal('document', { documentElement: { dataset: {} } });
});

/** Frames drawn in `secs` on a screen that refreshes `hz` times a second. */
function drawn(hz: number, quiet: boolean, secs = 4): number {
  const pace = new FramePace({ getPixelRatio: () => 2, setPixelRatio: () => {} } as unknown as WebGLRenderer);
  let n = 0;
  for (let i = 1; i <= hz * secs; i++) if (pace.due(1000 + (i * 1000) / hz, false, quiet)) n++;
  return n / secs;
}

test.each([60, 90, 120])('a quiet room draws about 30 times a second at %i Hz', (hz) => {
  expect(drawn(hz, true)).toBeGreaterThan(28);
  expect(drawn(hz, true)).toBeLessThan(32);
});

test('a room where someone speaks draws every frame at 60 Hz', () => {
  expect(drawn(60, false)).toBeGreaterThan(58);
});

test('frames held back on purpose never count as a slow phone, truly slow ones do', () => {
  const page = document.documentElement.dataset;
  drawn(60, true);
  expect(page['glass']).toBeUndefined();
  drawn(15, true);
  expect(page['glass']).toBe('plain');
});
