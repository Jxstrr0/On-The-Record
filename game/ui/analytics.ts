// Anonymous play counts (1.8.0.0, Kelbo 11 December 2026: PostHog play
// counts in every Longlight game, the same way Prairie Engine Works does it,
// PEW src/app/analytics.js). Short notes about how the game is played go to
// PostHog, the studio's analytics service (stored in the United States), in
// its cookieless mode: nothing is stored on the phone for it, no id is made
// here, and PostHog throws the IP address away and tells visits apart with a
// code that changes every day. There is no SDK: each batch of notes is one
// small POST this file builds itself, so what leaves the phone is exactly
// what is written here. No screen recordings, no autocapture, no person
// profiles.
//
// The notes: $pageview, game_ready {load_s}, game_started {how, first},
// case_finished {won, outcome, via, quick}, support_tapped {from} and
// $pageleave, each with the version, seconds played and the base facts
// (address without its query, browser, device, screen, language, time zone,
// referring page). `clean` lets through numbers, true or false and short
// plain words only: never a save, a save or cloud code, a firm name, anything
// typed, or an id.
//
// Off on itch.io (ON_ITCH), off on any address but
// ontherecord.longlight.games (a local copy, a preview), and off when the
// player switches Play counts off in Settings › Help and about. That choice
// lives under `otr.analytics` ("off" only; removed when switched back on):
// like `otr.cloud` it is not a save key, never in a save code, a backup file
// or the cloud copy (those are built from the careers alone).
//
// The studio's privacy page (https://longlight.games/privacy.html) says all
// of this in plain words: keep the two in step.

import { ON_ITCH } from './on-itch.ts';

/** PostHog's public project token, the studio's: it can only send notes, never read them. */
export const AN_TOKEN = 'phc_pu8YscfDveLzvjrL9YFFZUVsnMKpKj5unJZwBQKvpbAP';
export const AN_URL = 'https://us.i.posthog.com/i/v0/e/';
/** The only address the notes are sent from. */
export const AN_HOST = 'ontherecord.longlight.games';
/** "off" when the player has switched Play counts off; nothing stored while on. */
export const AN_KEY = 'otr.analytics';
export const PRIVACY_URL = 'https://longlight.games/privacy.html';
/** Notes go out together 1.5 s after the first; at most 400 a visit, so a loop can't flood the free plan. */
const AN_WAIT = 1500;
const AN_MAX = 400;

type Value = number | boolean | string;
type Props = Record<string, Value>;
interface Note {
  event: string;
  properties: Props;
  timestamp: string;
}

const queue: Note[] = [];
const t0 = Date.now();
let sent = 0;
let timer: ReturnType<typeof setTimeout> | 0 = 0;
let base: Props | null = null;
let started = false;

/** The player's choice: "off" only when switched off. */
export function analyticsPref(): 'on' | 'off' {
  try {
    return localStorage.getItem(AN_KEY) === 'off' ? 'off' : 'on';
  } catch {
    return 'on';
  }
}

/** On only on the game's own address, never on itch, and not when switched off. */
export function analyticsAllowed(hostname: string, onItch: boolean, pref: 'on' | 'off'): boolean {
  return hostname === AN_HOST && !onItch && pref !== 'off';
}

export function analyticsOn(): boolean {
  return typeof location !== 'undefined' && analyticsAllowed(location.hostname, ON_ITCH, analyticsPref());
}

/** Only plain facts leave: a finite number, true or false, or a short word made of letters, digits, spaces and . : + - _ */
export function clean(p: unknown): Props {
  const o: Props = {};
  if (!p || typeof p !== 'object') return o;
  for (const k of Object.keys(p)) {
    const v = (p as Record<string, unknown>)[k];
    if (!/^[a-z_]{1,24}$/.test(k)) continue;
    if (typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v))) o[k] = v;
    else if (typeof v === 'string' && /^[\w .:+-]{1,40}$/.test(v)) o[k] = v;
  }
  return o;
}

/** A note's name: lower-case letters and _, with PostHog's own $ names allowed. */
export const okName = (name: string): boolean => /^\$?[a-z_]{1,32}$/.test(name);

/** An address with everything after the path cut off, so nothing in a query or a # can ride along. */
export function bareUrl(u: string): string {
  try {
    const x = new URL(u);
    return x.origin + x.pathname;
  } catch {
    return '';
  }
}

/** The facts every note shares, worked out once: where the game is, the kind of device, how it was reached. */
function baseFacts(): Props {
  if (base) return base;
  const ua = navigator.userAgent || '';
  const ref = bareUrl(document.referrer);
  let tz = '';
  try {
    tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch {
    // no time zone
  }
  let pwa = false;
  try {
    pwa = window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  } catch {
    // no media queries
  }
  base = {
    // Cookieless: PostHog makes the daily code itself; no person profile.
    distinct_id: '$posthog_cookieless',
    $cookieless_mode: true,
    $process_person_profile: false,
    $lib: 'longlight-lite',
    token: AN_TOKEN,
    $host: location.host,
    $pathname: location.pathname,
    $current_url: location.origin + location.pathname,
    // PostHog needs the browser's own description to make the daily code, then drops it.
    $raw_user_agent: ua,
    $timezone: tz,
    $browser_language: navigator.language || '',
    $device_type: /iPad|Tablet/i.test(ua) ? 'Tablet' : /Mobi|iPhone|iPod|Android/i.test(ua) ? 'Mobile' : 'Desktop',
    $os: /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /CrOS/.test(ua) ? 'Chrome OS' : /Mac OS X/.test(ua) ? 'Mac OS X' : /Linux/.test(ua) ? 'Linux' : '',
    $browser: /Edg\//.test(ua) ? 'Microsoft Edge' : /Firefox\/|FxiOS/.test(ua) ? 'Firefox' : /Chrome\/|CriOS/.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : '',
    $screen_width: screen.width,
    $screen_height: screen.height,
    $viewport_width: innerWidth,
    $viewport_height: innerHeight,
    $referrer: ref || '$direct',
    $referring_domain: ref ? new URL(ref).hostname : '$direct',
    site: AN_HOST,
    version: __GAME_VERSION__,
    pwa,
  };
  return base;
}

/** Send what is waiting. `beacon`: the page is going away, and a beacon outlives it. */
function send(beacon = false): void {
  if (timer) clearTimeout(timer);
  timer = 0;
  if (!queue.length) return;
  const body = JSON.stringify({ api_key: AN_TOKEN, batch: queue.splice(0), sent_at: new Date().toISOString() });
  try {
    if (beacon && typeof navigator.sendBeacon === 'function') {
      navigator.sendBeacon(AN_URL, new Blob([body], { type: 'text/plain' }));
      return;
    }
    // Offline or blocked: the notes are dropped, never kept.
    fetch(AN_URL, { method: 'POST', body, headers: { 'Content-Type': 'text/plain' }, keepalive: true, credentials: 'omit' }).catch(() => {});
  } catch {
    // dropped
  }
}

/** Queue a note (sent a moment later, several at once). Does nothing when play counts are off. */
export function track(name: string, props: Record<string, unknown> = {}): void {
  try {
    if (!analyticsOn() || sent >= AN_MAX || !okName(name)) return;
    sent++;
    const p: Props = { ...clean(props), ...baseFacts() };
    p.played_s = Math.round((Date.now() - t0) / 1000);
    queue.push({ event: name, properties: p, timestamp: new Date().toISOString() });
    if (!timer) timer = setTimeout(send, AN_WAIT);
  } catch {
    // never let counting stop the game
  }
}

/** The Settings switch: On is the default; Off is remembered on this phone, and what is waiting is dropped. */
export function setAnalytics(on: boolean): void {
  if (ON_ITCH) return;
  try {
    if (on) localStorage.removeItem(AN_KEY);
    else {
      queue.length = 0;
      localStorage.setItem(AN_KEY, 'off');
    }
  } catch {
    // blocked storage: the choice holds until the page closes
  }
}

/** Set up once, at launch (game/main.ts): the listeners, then the first note. */
export function startAnalytics(): void {
  if (started || typeof document === 'undefined') return;
  started = true;
  // The why-support lines and the verdict's Support Longlight link (game/ui/support-lines.ts).
  document.addEventListener(
    'click',
    (e) => {
      const a = (e.target as Element | null)?.closest?.('a[href^="https://longlight.games/support"]') as HTMLElement | null;
      if (a) track('support_tapped', { from: a.dataset.why || 'verdict' });
    },
    true,
  );
  // A phone often never says goodbye: send what is waiting whenever the game is put away.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') send(true);
  });
  window.addEventListener('pagehide', () => {
    track('$pageleave');
    send(true);
  });
  track('$pageview');
}

/** Seconds since the page started loading, to a tenth (game_ready's load_s). */
export const loadSeconds = (): number => Math.round(performance.now() / 100) / 10;
