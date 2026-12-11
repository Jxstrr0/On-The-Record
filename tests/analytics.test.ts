// Anonymous play counts (game/ui/analytics.ts): only plain facts leave, only
// from the game's own address, never on itch or when switched off, and the
// switch's key never rides along in a save code or the cloud copy.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { encodeSave, newCareer } from '../game/rules/career.ts';
import { AN_HOST, AN_KEY, AN_TOKEN, AN_URL, analyticsAllowed, analyticsPref, bareUrl, clean, okName, setAnalytics, track } from '../game/ui/analytics.ts';
import { cloudCopy, loadCareer, saveCareer } from '../game/ui/save.ts';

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
  vi.stubGlobal('localStorage', store);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('clean', () => {
  it('lets through numbers, true or false and short plain words only', () => {
    expect(clean({ load_s: 1.2, first: true, how: 'new_defence', outcome: 'win' })).toEqual({ load_s: 1.2, first: true, how: 'new_defence', outcome: 'win' });
    expect(
      clean({
        nan: Number.NaN,
        inf: Infinity,
        long: 'x'.repeat(41),
        code: 'OTR1:abc/def=',
        typed: 'Smith & Jones <b>',
        empty: '',
        obj: { a: 1 },
        list: [1],
        Upper: 1,
        'bad-key': 1,
        way_too_long_a_key_for_this: 1,
      }),
    ).toEqual({});
    expect(clean(null)).toEqual({});
    expect(clean('text')).toEqual({});
  });

  it('accepts PostHog $ names and plain names only', () => {
    expect(okName('$pageview')).toBe(true);
    expect(okName('case_finished')).toBe(true);
    expect(okName('Case finished')).toBe(false);
    expect(okName('$$x')).toBe(false);
    expect(okName('')).toBe(false);
  });

  it('cuts the query and # off an address', () => {
    expect(bareUrl('https://example.com/a/b?code=OTR1:x#y')).toBe('https://example.com/a/b');
    expect(bareUrl('')).toBe('');
  });
});

describe('on or off', () => {
  it('is on only on the live address, off on itch and when switched off', () => {
    expect(analyticsAllowed(AN_HOST, false, 'on')).toBe(true);
    expect(analyticsAllowed(AN_HOST, true, 'on')).toBe(false);
    expect(analyticsAllowed(AN_HOST, false, 'off')).toBe(false);
    expect(analyticsAllowed('localhost', false, 'on')).toBe(false);
    expect(analyticsAllowed('jxstrr0.github.io', false, 'on')).toBe(false);
    expect(analyticsAllowed(`preview.${AN_HOST}`, false, 'on')).toBe(false);
    expect(analyticsAllowed('html-classic.itch.zone', true, 'on')).toBe(false);
  });

  it('stores "off" only while switched off', () => {
    expect(analyticsPref()).toBe('on');
    setAnalytics(false);
    expect(store.getItem(AN_KEY)).toBe('off');
    expect(analyticsPref()).toBe('off');
    setAnalytics(true);
    expect(store.getItem(AN_KEY)).toBeNull();
    expect(analyticsPref()).toBe('on');
  });

  it('keeps the switch out of save codes and the cloud copy', () => {
    setAnalytics(false);
    const career = newCareer('defence');
    career.record.push({ caseId: 'd1-01', title: 'Case 1', outcome: 'win', label: 'Won', via: 'trial', points: 10, memento: '' });
    saveCareer(career);
    expect(AN_KEY.startsWith('otr.career')).toBe(false);
    const code = encodeSave(loadCareer());
    expect(atobSafe(code)).not.toMatch(/analytics/);
    const copy = cloudCopy() ?? '';
    expect(copy).not.toBe('');
    expect(copy.split('$').map(atobSafe).join('')).not.toMatch(/analytics/);
  });
});

describe('track', () => {
  it('sends nothing off the live address', () => {
    const fetch = vi.fn(() => Promise.resolve(new Response()));
    vi.stubGlobal('fetch', fetch);
    vi.stubGlobal('location', { hostname: 'localhost', host: 'localhost', pathname: '/', origin: 'http://localhost' });
    vi.useFakeTimers();
    track('$pageview');
    vi.advanceTimersByTime(2000);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('batches cookieless notes into one POST from the live address', () => {
    const fetch = vi.fn((_url: string, _init: RequestInit) => Promise.resolve(new Response()));
    vi.stubGlobal('fetch', fetch);
    vi.stubGlobal('location', { hostname: AN_HOST, host: AN_HOST, pathname: '/', origin: `https://${AN_HOST}` });
    vi.stubGlobal('document', { referrer: 'https://longlight.games/games.html?from=x' });
    vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1', language: 'en-CA' });
    vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) });
    vi.stubGlobal('screen', { width: 390, height: 844 });
    vi.stubGlobal('innerWidth', 390);
    vi.stubGlobal('innerHeight', 844);
    vi.useFakeTimers();
    track('game_ready', { load_s: 2.3, firm: 'Smith & Jones LLP <x>' });
    track('case_finished', { won: true, outcome: 'win', via: 'trial', quick: false });
    expect(fetch).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1600);
    expect(fetch).toHaveBeenCalledTimes(1);
    const [url, init] = fetch.mock.calls[0]!;
    expect(url).toBe(AN_URL);
    expect(init).toMatchObject({ method: 'POST', credentials: 'omit', keepalive: true, headers: { 'Content-Type': 'text/plain' } });
    const body = JSON.parse(String(init.body)) as { api_key: string; batch: { event: string; properties: Record<string, unknown> }[]; sent_at: string };
    expect(body.api_key).toBe(AN_TOKEN);
    expect(body.batch.map((n) => n.event)).toEqual(['game_ready', 'case_finished']);
    const p = body.batch[0]!.properties;
    expect(p).toMatchObject({ distinct_id: '$posthog_cookieless', $cookieless_mode: true, $process_person_profile: false, $lib: 'longlight-lite', token: AN_TOKEN, site: AN_HOST, load_s: 2.3, $os: 'iOS', $device_type: 'Mobile', $referrer: 'https://longlight.games/games.html', $referring_domain: 'longlight.games', pwa: false });
    expect(p.firm).toBeUndefined();
    expect(typeof p.played_s).toBe('number');
    expect(typeof p.version).toBe('string');

    // Switched off: what is waiting is dropped and nothing more goes.
    track('$pageleave');
    setAnalytics(false);
    track('$pageleave');
    vi.advanceTimersByTime(2000);
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});

/** A save code's packed text, read back loosely, so a key name inside it would show. */
function atobSafe(code: string): string {
  try {
    return Buffer.from(code.replace(/^OTR1:/, '').replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('latin1') + code;
  } catch {
    return code;
  }
}
