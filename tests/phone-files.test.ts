// The light 3D files phones download (tools/pack-lib.mjs, game/settings.ts
// lighterFiles): every person (but the player looks), every baked room's
// light and every room's props has its small copy, the
// copy really is smaller, and Auto picks it only on a phone-sized screen or
// when the browser asks to save data.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { lighterFiles, settings } from '../game/settings.ts';
import { PLAYER_LOOKS } from '../game/looks.ts';

const PEOPLE = 'public/proof/people/';
const COURT = 'public/proof/court/';
const json = (file: string) => JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>;

describe('the small copies', () => {
  const people = readdirSync(PEOPLE)
    .filter((f) => f.endsWith('.json'))
    .map((f) => [f.slice(0, -5), json(PEOPLE + f)] as const)
    .filter(([, m]) => typeof m.glb === 'string');
  const looks = new Set(PLAYER_LOOKS.map((l) => l.id));

  it('keeps every player look sharp: no small copy', () => {
    const mine = people.filter(([id]) => looks.has(id));
    expect(mine.length).toBe(PLAYER_LOOKS.length);
    for (const [id, m] of mine) {
      expect(id.startsWith('player_'), `${id}: tools/pack-lib.mjs hasSmall goes by the player_ prefix`).toBe(true);
      expect(m.small, id).toBeUndefined();
      expect(existsSync(`${PEOPLE}${id}_small.glb`), `${id}_small.glb`).toBe(false);
    }
  });

  it('has one for every other person, smaller than the full one', () => {
    const others = people.filter(([id]) => !looks.has(id));
    expect(others.length).toBeGreaterThan(100);
    for (const [id, m] of others) {
      expect(m.small, `${id} small`).toBe(`${id}_small.glb`);
      expect(existsSync(PEOPLE + (m.small as string)), `${id}_small.glb`).toBe(true);
      expect(statSync(PEOPLE + (m.small as string)).size, id).toBeLessThan(statSync(PEOPLE + (m.glb as string)).size);
    }
  });

  it('has props with half-size textures for every room that has props', () => {
    const rooms = readdirSync(COURT)
      .filter((f) => f.endsWith('.json'))
      .map((f) => [f.slice(0, -5), json(COURT + f).files as { props?: string; propsSmall?: string }] as const)
      .filter(([, files]) => files.props);
    expect(rooms.length).toBeGreaterThan(5);
    for (const [name, files] of rooms) {
      expect(files.propsSmall, name).toBe(files.props!.replace(/\.glb$/, '_small.glb'));
      expect(statSync(COURT + files.propsSmall).size, name).toBeLessThan(statSync(COURT + files.props).size);
    }
  });

  it('has a half-size light for every baked room', () => {
    const rooms = readdirSync(COURT)
      .filter((f) => f.endsWith('.json'))
      .map((f) => [f.slice(0, -5), json(COURT + f)] as const)
      .filter(([, m]) => m.baked);
    expect(rooms.length).toBeGreaterThan(10);
    for (const [name, m] of rooms) {
      const files = m.files as { lightmap: string; lightmapSmall?: string };
      expect(files.lightmapSmall, name).toBe(`${name}_lightmap_small.ktx2`);
      const small = statSync(COURT + files.lightmapSmall).size;
      expect(small, name).toBeLessThan(statSync(COURT + files.lightmap).size / 2);
    }
  });
});

class MemoryStorage {
  m = new Map<string, string>();
  getItem(k: string): string | null {
    return this.m.get(k) ?? null;
  }
  setItem(k: string, v: string): void {
    this.m.set(k, String(v));
  }
  removeItem(k: string): void {
    this.m.delete(k);
  }
}

describe('lighterFiles', () => {
  const g = globalThis as Record<string, unknown>;
  const saved = { window: g.window, navigator: g.navigator, localStorage: g.localStorage };
  const device = (width: number, height: number, saveData = false) => {
    g.window = { screen: { width, height } };
    Object.defineProperty(globalThis, 'navigator', { value: { connection: { saveData } }, configurable: true });
  };
  beforeEach(() => {
    g.localStorage = new MemoryStorage();
  });
  afterEach(() => {
    g.window = saved.window;
    Object.defineProperty(globalThis, 'navigator', { value: saved.navigator, configurable: true });
    g.localStorage = saved.localStorage;
  });

  it('on Auto, takes the light files on a phone and the sharp ones on a tablet or computer', () => {
    device(390, 844);
    expect(lighterFiles()).toBe(true);
    device(844, 390); // a phone turned sideways is still a phone
    expect(lighterFiles()).toBe(true);
    device(820, 1180);
    expect(lighterFiles()).toBe(false);
    device(1920, 1080);
    expect(lighterFiles()).toBe(false);
  });

  it('on Auto, takes the light files anywhere the browser asks to save data', () => {
    device(1920, 1080, true);
    expect(lighterFiles()).toBe(true);
  });

  it('follows Sharp and Light in Settings over the screen', () => {
    device(390, 844);
    settings.detail = 'sharp';
    expect(lighterFiles()).toBe(false);
    device(1920, 1080);
    settings.detail = 'light';
    expect(lighterFiles()).toBe(true);
  });

  it('reads anything else in storage as Auto', () => {
    (g.localStorage as MemoryStorage).setItem('otr.detail', 'ultra');
    expect(settings.detail).toBe('auto');
  });
});
