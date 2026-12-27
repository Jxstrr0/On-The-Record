// Cloud backup (game/ui/cloud.ts): the cloud copy carries both chairs' save
// codes and comes back only through decodeSave; the cloud code stays on this
// phone, out of every save code and every copy sent.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { decodeSave, encodeSave, joinCloudCopy, newCareer, readCloudCopy, type Career } from '../game/rules/career.ts';
import { Cloud, cleanCloudCode, fingerprint, newCloudCode, readCloudState, showCloudCode } from '../game/ui/cloud.ts';

const crown = (): Career => ({ ...newCareer('crown'), stage: 2, record: [{ caseId: 'c1-01', title: 'R. v. Dupuis', outcome: 'win', label: 'Guilty', via: 'trial', points: 12, memento: 'pin' }] });
const defence = (): Career => ({ ...newCareer('defence'), record: [{ caseId: 'c1-02', title: 'R. v. Two', outcome: 'loss', label: 'Not guilty', via: 'trial', points: 0, memento: '' }] });

describe('the cloud copy', () => {
  it('round trips both chairs', () => {
    const back = readCloudCopy(joinCloudCopy([defence(), crown()]));
    expect(back.ok && back.careers).toEqual([defence(), crown()]);
  });

  it('carries one chair alone', () => {
    const back = readCloudCopy(joinCloudCopy([crown()]));
    expect(back.ok && back.careers).toEqual([crown()]);
  });

  it('is plain save codes, so the Worker sees an OTR1: code in its alphabet', () => {
    const copy = joinCloudCopy([defence(), crown()]);
    expect(copy.startsWith('OTR1:')).toBe(true);
    expect(copy).toMatch(/^[A-Za-z0-9+/=_.:$-]+$/);
    expect(copy.split('$').map((p) => decodeSave(p).ok)).toEqual([true, true]);
  });

  it('refuses a changed part, a third career and the same chair twice', () => {
    const [a = '', b = ''] = joinCloudCopy([defence(), crown()]).split('$');
    expect(readCloudCopy(`${a}$${b.slice(0, -1)}x`).ok).toBe(false);
    expect(readCloudCopy(`${a}$${b}$${a}`).ok).toBe(false);
    expect(readCloudCopy(`${a}$${a}`).ok).toBe(false);
    expect(readCloudCopy('').ok).toBe(false);
    expect(readCloudCopy('PEW1:abc').ok).toBe(false);
  });

  it('runs every part through the save checks', () => {
    const odd = encodeSave({ ...crown(), cloud: { code: 'K7QF2MXP9WCDHT4R' } } as unknown as Career);
    const back = readCloudCopy(odd);
    expect(back.ok).toBe(true);
    expect(JSON.stringify(back.ok && back.careers)).not.toContain('K7QF2MXP9WCDHT4R');
  });
});

describe('the cloud code', () => {
  it('is 16 easy-to-read letters and numbers', () => {
    for (let i = 0; i < 50; i++) expect(newCloudCode()).toMatch(/^[2-9A-HJKMNP-Z]{16}$/);
    expect(showCloudCode('K7QF2MXP9WCDHT4R')).toBe('K7QF-2MXP-9WCD-HT4R');
  });

  it('is read back however it is typed, and refused when wrong', () => {
    expect(cleanCloudCode('k7qf-2mxp 9wcd-ht4r')).toBe('K7QF2MXP9WCDHT4R');
    expect(cleanCloudCode('K7QF2MXP9WCDHT4')).toBeNull();
    expect(cleanCloudCode('K7QF2MXP9WCDHT4O')).toBeNull(); // O is not in the alphabet
    expect(cleanCloudCode(undefined)).toBeNull();
    // An object whose toString isn't a function used to throw and stop the game at launch (red-team round, 9 Dec 2026).
    expect(cleanCloudCode({ toString: 1 })).toBeNull();
    expect(readCloudState(JSON.stringify({ on: true, code: { toString: 1 } }))).toEqual({ code: null, on: true, last: 0, fp: '' });
  });

  it('settings from storage are tidied: anything odd reads as off', () => {
    const off = { code: null, on: false, last: 0, fp: '' };
    expect(readCloudState(null)).toEqual(off);
    expect(readCloudState('{not json')).toEqual(off);
    expect(readCloudState('{"code":"<b>","on":"yes","last":-4,"fp":"zz<"}')).toEqual(off);
    expect(readCloudState('{"code":"K7QF2MXP9WCDHT4R","on":true,"last":5,"fp":"ab12"}')).toEqual({ code: 'K7QF2MXP9WCDHT4R', on: true, last: 5, fp: 'ab12' });
  });

  it('a fingerprint spots a change', () => {
    const a = joinCloudCopy([crown()]);
    expect(fingerprint(a)).toBe(fingerprint(a));
    expect(fingerprint(a)).not.toBe(fingerprint(joinCloudCopy([defence()])));
    expect(fingerprint(a)).toMatch(/^[0-9a-f]{32}$/);
  });
});

// The itch.io copy (1.7.0.1): every itch game shares one storage area, so another itch game
// could read a cloud code kept there, or plant its own so the careers went to a copy it could read.
describe('cloud backup in the itch.io copy (restore only)', () => {
  const PLANTED = '{"code":"K7QF2MXP9WCDHT4R","on":true,"last":5,"fp":"ab"}';
  function world(): { store: Map<string, string>; sent: string[] } {
    const store = new Map<string, string>([['otr.cloud', PLANTED]]);
    const sent: string[] = [];
    vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) });
    vi.stubGlobal('fetch', (url: string, init?: { method?: string }) => {
      sent.push(`${init?.method ?? 'GET'} ${url}`);
      return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ savedAt: 9, code: 'OTR1:abc' }) });
    });
    return { store, sent };
  }
  const make = (restoreOnly: boolean): Cloud => new Cloud({ url: 'https://saves.longlight.games/v1/ontherecord/', key: 'otr.cloud', backup: () => 'OTR1:abc', wait: 1, restoreOnly });
  afterEach(() => vi.unstubAllGlobals());

  it('never reads, writes or sends with a planted cloud key', async () => {
    const { store, sent } = world();
    const cloud = make(true);
    expect(cloud.state).toEqual({ code: null, on: false, last: 0, fp: '' });
    cloud.setOn(true);
    cloud.soon();
    cloud.now();
    await cloud.send(false);
    await cloud.send(true);
    expect(cloud.fresh(14)).toBe(false);
    expect(sent).toEqual([]);
    expect(store.get('otr.cloud')).toBe(PLANTED);
    expect(cloud.status()).toBe('Restore only');
    expect(cloud.info()).toContain('keeps no cloud code');
  });

  it('still fetches a copy for the restore, and keeps no code afterwards', async () => {
    const { store, sent } = world();
    const cloud = make(true);
    const found = await cloud.find('k7qf-2mxp-9wcd-ht4r');
    expect(found).toEqual({ ok: true, backup: 'OTR1:abc', savedAt: 9 });
    cloud.adopt('K7QF2MXP9WCDHT4R', 9);
    expect(cloud.state.code).toBeNull();
    expect(cloud.state.on).toBe(false);
    expect(sent).toEqual(['GET https://saves.longlight.games/v1/ontherecord/K7QF2MXP9WCDHT4R']);
    expect(store.get('otr.cloud')).toBe(PLANTED);
  });

  it('leaves the game on its own address as it was: the same key reads, sends and is kept', async () => {
    const { store, sent } = world();
    const cloud = make(false);
    expect(cloud.state.code).toBe('K7QF2MXP9WCDHT4R');
    cloud.now();
    await new Promise((r) => setTimeout(r, 0));
    expect(sent).toEqual(['GET https://saves.longlight.games/v1/ontherecord/K7QF2MXP9WCDHT4R', 'PUT https://saves.longlight.games/v1/ontherecord/K7QF2MXP9WCDHT4R']);
    expect(JSON.parse(store.get('otr.cloud') ?? '{}').last).toBeGreaterThan(5);
  });
});

// Two devices on one cloud code (bug swarm, 1.5): the one behind used to replace the newer copy unasked.
describe('two devices on one cloud code', () => {
  let up: { savedAt: number; code: string } | null;
  let puts: string[];
  let n = 0;
  const store = new Map<string, string>();
  const device = (game: { is: string }, state: object): Cloud => {
    // One storage for both, a key each: the same as two devices.
    const key = `otr.cloud.${++n}`;
    store.set(key, JSON.stringify(state));
    const mine = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };
    vi.stubGlobal('localStorage', mine);
    return new Cloud({ url: 'https://saves.longlight.games/v1/ontherecord/', key, backup: () => game.is, wait: 100000 });
  };
  const server = (): void => {
    up = null;
    puts = [];
    vi.stubGlobal('fetch', (_url: string, init?: { method?: string; body?: string }) => {
      if (init?.method === 'PUT') {
        up = JSON.parse(init.body ?? '');
        puts.push(up!.code);
        return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ ok: true }) });
      }
      return Promise.resolve(up ? { ok: true, status: 200, json: () => Promise.resolve(up) } : { ok: false, status: 404, json: () => Promise.resolve(null) });
    });
  };
  afterEach(() => vi.unstubAllGlobals());
  const CODE = 'K7QF2MXP9WCDHT4R';
  const send = async (c: Cloud, leaving = false): Promise<void> => {
    c.soon();
    await c.send(leaving);
  };

  it('pauses instead of replacing a copy it never saw, then does what the player says', async () => {
    server();
    const phone = { is: 'phone 2' };
    const a = device(phone, { on: true, code: CODE });
    await send(a);
    const pc = { is: 'phone 2' };
    const b = device(pc, {});
    b.adopt(CODE, up!.savedAt, up!.code);
    pc.is = 'pc 5';
    await send(b);
    expect(up!.code).toBe('pc 5');
    phone.is = 'phone 3';
    await send(a);
    expect(up!.code).toBe('pc 5');
    expect(a.error).toBe('newer');
    expect(a.status()).toBe('Paused');
    expect(a.there?.backup).toBe('pc 5');
    await send(a, true);
    expect(up!.code).toBe('pc 5');
    a.keepMine();
    await new Promise((r) => setTimeout(r, 0));
    expect(up!.code).toBe('phone 3');
    expect(a.error).toBe('');
    // Its own copy is still its own: no question the next time.
    phone.is = 'phone 4';
    await send(a);
    expect(up!.code).toBe('phone 4');
  });

  it('never sends as the page closes without having looked', async () => {
    server();
    up = { savedAt: Date.now(), code: 'pc 5' };
    const a = device({ is: 'phone 3' }, { on: true, code: CODE, last: 5, fp: 'ab' });
    await send(a, true);
    expect(puts).toEqual([]);
  });

  it('settings from before the change still know their own copy by its time', async () => {
    server();
    up = { savedAt: 1000, code: 'mine, as it was' };
    const a = device({ is: 'phone 3' }, { on: true, code: CODE, last: 1200, fp: 'ab' });
    await send(a);
    expect(up!.code).toBe('phone 3');
  });
});
