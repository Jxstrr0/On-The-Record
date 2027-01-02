// Getting through a bad connection (game/net.ts).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { NoGraphics, Progress, retry, whenBack } from '../game/net.ts';
import stills from '../game/ui/room-stills.json';

describe('retry', () => {
  it('tries again until it works, then stops', async () => {
    const load = vi.fn().mockRejectedValueOnce(new Error('lost')).mockResolvedValue('room');
    await expect(retry(load, [0, 0])).resolves.toBe('room');
    expect(load).toHaveBeenCalledTimes(2);
  });
  it('gives up after the last wait with the last failure', async () => {
    const load = vi.fn().mockRejectedValue(new Error('lost'));
    await expect(retry(load, [0, 0])).rejects.toThrow('lost');
    expect(load).toHaveBeenCalledTimes(3);
  });
  it('never asks twice of a browser that cannot draw 3D', async () => {
    const load = vi.fn().mockRejectedValue(new NoGraphics());
    await expect(retry(load, [0, 0])).rejects.toBeInstanceOf(NoGraphics);
    expect(load).toHaveBeenCalledTimes(1);
  });
});

describe('whenBack', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('window', new EventTarget());
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
  it('asks once when the connection is back', () => {
    const go = vi.fn();
    whenBack(go);
    window.dispatchEvent(new Event('online'));
    window.dispatchEvent(new Event('online'));
    vi.advanceTimersByTime(120_000);
    expect(go).toHaveBeenCalledTimes(1);
  });
  it('asks by itself after a while, later each time, and can be called off', () => {
    const first = vi.fn();
    const third = vi.fn();
    const off = vi.fn();
    whenBack(first);
    whenBack(third, 2);
    whenBack(off)();
    vi.advanceTimersByTime(12_000);
    expect(first).toHaveBeenCalledTimes(1);
    expect(third).not.toHaveBeenCalled();
    vi.advanceTimersByTime(48_000);
    expect(third).toHaveBeenCalledTimes(1);
    expect(off).not.toHaveBeenCalled();
  });
});

describe('Progress', () => {
  it('only ever goes forward and ends at 1', async () => {
    const seen: number[] = [];
    const p = new Progress((s) => seen.push(s));
    await Promise.all([1, 2].map((n) => p.track(async (on) => {
      on({ loaded: n, total: 4 } as ProgressEvent);
      await Promise.resolve();
      on({ loaded: 4, total: 4 } as ProgressEvent);
    })));
    expect(seen).toEqual([...seen].sort((a, b) => a - b));
    expect(seen.at(-1)).toBe(1);
  });
});

it('every 3D room has its soft picture for while it loads', () => {
  const rooms = readdirSync('public/proof/court').filter((f) => f.endsWith('.json') && f !== 'corner.json').map((f) => f.replace('.json', ''));
  expect(Object.keys(stills).sort()).toEqual(rooms.sort());
});

it('anything that moves asks lessMotion(), so the setting works everywhere', () => {
  const files = readdirSync('game', { recursive: true }).map(String).filter((f) => f.endsWith('.ts') && f !== 'settings.ts');
  expect(files.filter((f) => readFileSync(`game/${f}`, 'utf8').includes("'(prefers-reduced-motion"))).toEqual([]);
});
