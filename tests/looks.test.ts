// The player's own look (game/looks.ts): every look in the picker has a
// built 3D person and a picture, its tweaks match what the body can do, and
// whatever is in storage is checked before the game uses it.
import { beforeEach, describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { counselLook, HAIR_COLOURS, lookFor, myLook, PLAYER_LOOKS, saveMyLook, SKIN_TONES } from '../game/looks.ts';
import type { PersonManifest } from '../game/render/person.ts';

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

let store: MemoryStorage;
beforeEach(() => {
  store = new MemoryStorage();
  (globalThis as { localStorage?: unknown }).localStorage = store;
});

const manifest = (id: string) => JSON.parse(readFileSync(`public/proof/people/${id}.json`, 'utf8')) as PersonManifest;

describe('player looks', () => {
  it('has a built person, a gown and a picture for every look', () => {
    expect(new Set(PLAYER_LOOKS.map((l) => l.id)).size).toBe(PLAYER_LOOKS.length);
    for (const l of PLAYER_LOOKS) {
      const m = manifest(l.id);
      expect(existsSync(`public/proof/people/${m.glb}`), l.id).toBe(true);
      expect(m.robe, `${l.id} gown`).toBeTruthy();
      expect(existsSync(`public/looks/${l.id}.webp`), `${l.id} picture`).toBe(true);
    }
  });

  it('offers only the tweaks each body can take', () => {
    for (const l of PLAYER_LOOKS) {
      const p = manifest(l.id).looks?.player;
      expect(!!p, `${l.id} tweaks`).toBe(l.tweaks);
      if (!p) continue;
      expect(existsSync(`public/proof/people/${p.scalp}`), `${l.id} scalp`).toBe(true);
      expect(p.skin.every((c) => c > 0 && c <= 1), `${l.id} skin`).toBe(true);
      expect(!!manifest(l.id).looks?.parts?.beard, `${l.id} beard`).toBe(!!l.beard);
      if (l.beard) expect(!p.beardOff, `${l.id} beard starts`).toBe(l.beard.on);
    }
  });

  it('starts on the first original look', () => {
    expect(myLook()).toEqual({ id: 'player_a' });
  });

  it('keeps a look and its tweaks, and reads them back', () => {
    const l = { id: 'player_c', hair: HAIR_COLOURS[2]!.hex, skin: SKIN_TONES[6]!.hex, beard: false };
    saveMyLook(l);
    expect(store.getItem('otr.look')).toBe('player_c');
    expect(myLook()).toEqual(l);
    expect(lookFor(l)).toEqual({ hair: l.hair, skin: l.skin, beard: false });
    saveMyLook({ id: 'player_d' });
    expect(store.getItem('otr.look.tweak')).toBeNull();
    expect(myLook()).toEqual({ id: 'player_d' });
  });

  it('keeps the old two-look setting', () => {
    store.setItem('otr.look', 'player_b');
    expect(myLook()).toEqual({ id: 'player_b' });
  });

  it('drops anything in storage it did not write', () => {
    store.setItem('otr.look', 'someone_else');
    expect(myLook().id).toBe('player_a');
    store.setItem('otr.look', 'player_c');
    store.setItem('otr.look.tweak', JSON.stringify({ hair: 'red; background:url(x)', skin: '#123456', beard: 'yes', __proto__: { x: 1 } }));
    expect(myLook()).toEqual({ id: 'player_c' });
    store.setItem('otr.look.tweak', '{not json');
    expect(myLook()).toEqual({ id: 'player_c' });
    // an original look takes no tweaks, and a body without a beard keeps none
    store.setItem('otr.look', 'player_a');
    store.setItem('otr.look.tweak', JSON.stringify({ hair: HAIR_COLOURS[0]!.hex }));
    expect(myLook()).toEqual({ id: 'player_a' });
    store.setItem('otr.look', 'player_d');
    store.setItem('otr.look.tweak', JSON.stringify({ beard: true }));
    expect(myLook()).toEqual({ id: 'player_d' });
  });

  it("dresses the counsel in the player's chair in an original look when the player is the judge", () => {
    expect(counselLook('player_b')).toBe('player_a');
    for (const l of PLAYER_LOOKS) if (l.id !== 'player_b') expect(counselLook(l.id)).toBe('player_b');
  });
});
