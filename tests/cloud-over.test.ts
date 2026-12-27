// Cloud backup when two copies are sent in the same moment (1.17.2.0): each send
// says which copy it means to replace, so the service can refuse one that would
// land on a copy nobody here has seen. And the other half: this device's own
// copies (a lost answer, a second tab, a quick close and reopen) never ask.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Cloud } from '../game/ui/cloud.ts';
import { savesService, type Service } from './fixtures/saves-service.ts';

const URL_ = 'https://saves.longlight.games/v1/ontherecord/';
const CODE = 'K7QF2MXP9WCDHT4R';

let service: Service;
let log: { method: string; over?: number; status: number }[];
let store: Map<string, string>;
/** Runs once, just before the next PUT reaches the service. */
let beforePut: (() => Promise<void>) | null;
/** The next PUT: 'answer' lands but its answer is lost, 'request' never gets there. */
let lose: 'answer' | 'request' | null;
/** An old copy or service: answers without `receivedAt`. */
let silent: boolean;
let offline: boolean;
let clock: number;

beforeEach(() => {
  service = savesService();
  log = [];
  store = new Map();
  beforePut = null;
  lose = null;
  silent = false;
  offline = false;
  clock = Date.parse('2026-12-27T12:00:00Z');
  vi.spyOn(Date, 'now').mockImplementation(() => (clock += 5));
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) });
  vi.stubGlobal('fetch', async (url: string, init?: { method?: string; body?: string }) => {
    if (offline) throw new TypeError('Failed to fetch');
    const method = init?.method ?? 'GET';
    const lost = method === 'PUT' ? lose : null;
    if (method === 'PUT') {
      const first = beforePut;
      beforePut = null;
      lose = null;
      await first?.();
      if (lost === 'request') throw new TypeError('Failed to fetch');
    }
    const r = await service(url, init);
    const body = init?.body ? (JSON.parse(init.body) as { over?: number }) : {};
    log.push({ method, ...('over' in body ? { over: body.over } : {}), status: r.status });
    if (lost === 'answer') throw new TypeError('Failed to fetch');
    if (!silent) return r;
    const { receivedAt: _, ...rest } = (await r.json()) as Record<string, unknown>;
    return new Response(JSON.stringify(rest), { status: r.status });
  });
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const game = (is: string): { is: string } => ({ is: `OTR1:${is}` });
/** A page open on a device: the same `key` again is a second tab, or the page opened again. */
const page = (key: string, g: { is: string }): Cloud => {
  if (!store.has(key)) store.set(key, JSON.stringify({ on: true, code: CODE }));
  return new Cloud({ url: URL_, key, backup: () => g.is, wait: 1e6 });
};
const save = async (c: Cloud, g: { is: string }, is: string, leaving = false): Promise<void> => {
  g.is = `OTR1:${is}`;
  c.soon();
  await c.send(leaving);
};
const there = async (): Promise<{ code: string; receivedAt: number }> => (await service(URL_ + CODE)).json() as Promise<{ code: string; receivedAt: number }>;
const upThere = async (): Promise<string> => (await there()).code.replace('OTR1:', '');
const settle = (): Promise<void> => new Promise((r) => setTimeout(r, 5));

/** Two phones that agree on the copy up there. */
async function twoPhones(): Promise<{ a: Cloud; ga: { is: string }; b: Cloud; gb: { is: string } }> {
  const ga = game('start');
  const a = page('a', ga);
  await save(a, ga, 'start');
  const gb = game('start');
  const b = page('b', gb);
  const found = await b.find(CODE);
  if (found.ok) b.adopt(CODE, found.savedAt, found.backup);
  return { a, ga, b, gb };
}

describe('two copies in the same moment', () => {
  it('the later phone is refused, looks again and asks; nothing is lost', async () => {
    const { a, ga, b, gb } = await twoPhones();
    log = [];
    beforePut = () => save(b, gb, 'b2');
    await save(a, ga, 'a2');
    expect(await upThere()).toBe('b2');
    expect(b.error).toBe('');
    expect(a.error).toBe('newer');
    expect(a.there?.backup).toBe('OTR1:b2');
    // Look, look, b's copy, a refused, one more look, and no retry.
    expect(log.map((l) => `${l.method} ${l.status}`)).toEqual(['GET 200', 'GET 200', 'PUT 200', 'PUT 409', 'GET 200']);
  });

  it('with no copy up there yet, the second first copy is refused too', async () => {
    const ga = game('');
    const gb = game('');
    const a = page('a', ga);
    const b = page('b', gb);
    beforePut = () => save(b, gb, 'b1');
    await save(a, ga, 'a1');
    expect(log.filter((l) => l.method === 'PUT')).toEqual([{ method: 'PUT', over: 0, status: 200 }, { method: 'PUT', over: 0, status: 409 }]);
    expect(await upThere()).toBe('b1');
    expect(a.error).toBe('newer');
  });

  it('Keep this one replaces only the copy that was shown', async () => {
    const { a, ga, b, gb } = await twoPhones();
    await save(b, gb, 'b2');
    await save(a, ga, 'a2');
    expect(a.there?.backup).toBe('OTR1:b2');
    beforePut = () => save(b, gb, 'b3');
    a.keepMine();
    await vi.waitFor(() => expect(a.there?.backup).toBe('OTR1:b3'));
    expect(await upThere()).toBe('b3');
    expect(a.error).toBe('newer');
    a.keepMine();
    await vi.waitFor(async () => expect(await upThere()).toBe('a2'));
    expect(a.error).toBe('');
  });

  it('a copy sent as the page closes never lands on one this phone hasn’t seen', async () => {
    const { a, ga, b, gb } = await twoPhones();
    await save(b, gb, 'b2');
    await save(a, ga, 'a2', true); // looked moments ago, so it goes without looking
    expect(await upThere()).toBe('b2');
    const again = page('a', ga);
    await save(again, ga, 'a3');
    expect(again.there?.backup).toBe('OTR1:b2');
  });

  it('nor right after a restore from another cloud code', async () => {
    const OTHER = '23456789ABCDEFGH';
    const g = game('mine');
    const a = page('a', g);
    await save(a, g, 'mine');
    await service(URL_ + OTHER, { method: 'PUT', body: JSON.stringify({ savedAt: 1, code: 'OTR1:theirs' }) });
    a.adopt(OTHER, 1, 'OTR1:theirs');
    log = [];
    await save(a, g, 'mine2', true);
    expect(log).toEqual([]);
    await save(a, g, 'mine2');
    expect(log.map((l) => `${l.method} ${l.status}`)).toEqual(['GET 200', 'PUT 200']);
  });
});

describe('this device’s own copies never ask', () => {
  it('a first copy whose answer got lost, with play since', async () => {
    const g = game('');
    const a = page('a', g);
    lose = 'answer';
    await save(a, g, 'a1');
    expect(a.error).toBe('failed');
    await save(a, g, 'a2');
    expect(a.error).toBe('');
    expect(await upThere()).toBe('a2');
  });

  it('an answer lost, one more save, and the page closed before the retry', async () => {
    const { a, ga } = await twoPhones();
    lose = 'answer';
    await save(a, ga, 'a2');
    log = [];
    await save(a, ga, 'a3', true);
    expect(log).toEqual([]); // it would be refused, and a2 forgotten
    const again = page('a', ga);
    await save(again, ga, 'a4');
    expect(again.error).toBe('');
    expect(await upThere()).toBe('a4');
  });

  it('an answer lost, then a send that never got there', async () => {
    const { a, ga } = await twoPhones();
    lose = 'answer';
    await save(a, ga, 'a2');
    lose = 'request';
    await save(a, ga, 'a3');
    const again = page('a', ga);
    await save(again, ga, 'a4');
    expect(again.error).toBe('');
    expect(await upThere()).toBe('a4');
  });

  it('a closing send lands and the page opens again without its answer', async () => {
    const { a, ga } = await twoPhones();
    lose = 'answer';
    await save(a, ga, 'a2', true);
    expect(await upThere()).toBe('a2');
    const again = page('a', ga);
    await save(again, ga, 'a3');
    expect(again.error).toBe('');
    expect(await upThere()).toBe('a3');
  });

  it('a closing send that lands while the page, open again, is sending', async () => {
    const { a, ga } = await twoPhones();
    const { receivedAt } = await there();
    lose = 'request';
    await save(a, ga, 'a2', true);
    const again = page('a', ga);
    beforePut = async () => void (await service(URL_ + CODE, { method: 'PUT', body: JSON.stringify({ savedAt: 1, code: 'OTR1:a2', over: receivedAt }) }));
    await save(again, ga, 'a3');
    expect(log.slice(-3).map((l) => `${l.method} ${l.status}`)).toEqual(['PUT 409', 'GET 200', 'PUT 200']);
    expect(again.error).toBe('');
    expect(await upThere()).toBe('a3');
  });

  it('a second tab sending in the same moment', async () => {
    const { a, ga } = await twoPhones();
    const tab = page('a', ga);
    beforePut = () => save(tab, ga, 'a2');
    await save(a, ga, 'a3');
    expect(a.error).toBe('');
    expect(tab.error).toBe('');
    expect(await upThere()).toBe('a3');
  });

  it('a second tab closing after the first has sent', async () => {
    const { a, ga } = await twoPhones();
    const tab = page('a', ga);
    await save(tab, ga, 'a2');
    await save(a, ga, 'a3');
    log = [];
    await save(tab, ga, 'a4', true);
    expect(log).toEqual([]); // it would only be refused
    const again = page('a', ga);
    await save(again, ga, 'a5');
    expect(again.error).toBe('');
    expect(await upThere()).toBe('a5');
  });

  it('a double tap on Back up now, and leaving while a copy is on its way', async () => {
    const { a, ga } = await twoPhones();
    log = [];
    a.now();
    a.now();
    await settle();
    expect(log.map((l) => l.method)).toEqual(['GET', 'PUT']);
    beforePut = () => save(a, ga, 'a3', true); // waits its turn
    await save(a, ga, 'a2');
    expect(await upThere()).toBe('a2');
    await a.send(false);
    expect(a.error).toBe('');
    expect(await upThere()).toBe('a3');
  });
});

describe('only switching apps: what a closing send left waiting still goes, with no new save', () => {
  beforeEach(() => void vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] }));
  afterEach(() => void vi.useRealTimers());
  const back = async (is: string): Promise<void> => {
    await vi.advanceTimersByTimeAsync(2e6);
    await vi.waitFor(async () => expect(await upThere()).toBe(is));
    await vi.waitFor(() => expect(vi.getTimerCount()).toBe(0)); // and then it's quiet
  };

  it('on a page that hasn’t looked yet', async () => {
    const { ga } = await twoPhones();
    await save(page('a', ga), ga, 'a2', true);
    expect(await upThere()).toBe('start');
    await back('a2');
  });

  it('after a send that failed', async () => {
    const { a, ga } = await twoPhones();
    lose = 'request';
    await save(a, ga, 'a2');
    await a.send(true);
    expect(await upThere()).toBe('start');
    await back('a2');
  });

  it('after a closing send that failed', async () => {
    const { a, ga } = await twoPhones();
    lose = 'request';
    await save(a, ga, 'a2', true);
    await back('a2');
  });

  it('when another tab has sent since', async () => {
    const { a, ga } = await twoPhones();
    const tab = page('a', ga);
    await save(tab, ga, 'a2');
    await save(a, ga, 'a3');
    await save(tab, ga, 'a4', true);
    expect(await upThere()).toBe('a3');
    await back('a4');
  });
});

describe('otherwise as before', () => {
  it('one look and one copy each time, over the very copy it looked at', async () => {
    const { a, ga } = await twoPhones();
    const { receivedAt } = await there();
    log = [];
    await save(a, ga, 'a2');
    expect(log).toEqual([{ method: 'GET', status: 200 }, { method: 'PUT', over: receivedAt, status: 200 }]);
    const second = (await there()).receivedAt;
    log = [];
    await save(a, ga, 'a3', true);
    expect(log).toEqual([{ method: 'PUT', over: second, status: 200 }]);
    expect(store.get('a')).not.toContain('eceived');
  });

  it('an answer without receivedAt: the copy goes without `over`', async () => {
    const { a, ga } = await twoPhones();
    silent = true;
    log = [];
    await save(a, ga, 'a2');
    await save(a, ga, 'a3', true);
    expect(log).toEqual([{ method: 'GET', status: 200 }, { method: 'PUT', status: 200 }, { method: 'PUT', status: 200 }]);
    expect(await upThere()).toBe('a3');
  });

  it('a look cut off half way is a failed look, not permission', async () => {
    const { a, ga } = await twoPhones();
    const real = globalThis.fetch;
    vi.stubGlobal('fetch', (url: string, init?: RequestInit) => (init?.method === 'PUT' ? real(url, init) : Promise.resolve(new Response('{"savedAt":1,"rec'))));
    await save(a, ga, 'a2');
    expect(a.error).toBe('failed');
    expect(await upThere()).toBe('start');
  });

  it('switched off, nothing goes; offline, it waits', async () => {
    const { a, ga } = await twoPhones();
    a.setOn(false);
    log = [];
    await save(a, ga, 'a2');
    await save(a, ga, 'a3', true);
    expect(log).toEqual([]);
    offline = true;
    a.setOn(true);
    await vi.waitFor(() => expect(a.error).not.toBe(''));
    expect(await upThere()).toBe('start');
    offline = false;
    await a.send(false);
    expect(a.error).toBe('');
    expect(await upThere()).toBe('a3');
  });
});
