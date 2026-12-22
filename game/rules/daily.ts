// The case of the day (1.9.0.0, Kelbo 11 December 2026: "for OTR, i like
// the guilty of not / daily").
//
// One case a day, the same case for everyone, with the same rolls: the day
// picks the case and seeds the trial, so two players who make the same moves
// get the same answers. It is played outside any career, like the quick case:
// nothing goes on a record and no save is touched. What it keeps is its own
// small log on this phone (game/ui/daily.ts): which days were finished and
// how, a day streak, and the daily points that earn a rank.
//
// Pure: no DOM, no storage, no clock, no Math.random. The interface hands in
// today's date as a "YYYY-MM-DD" key (the phone's own calendar day), and the
// day arithmetic here is done on that key alone.

import type { CareerPath } from './career.ts';
import { Rng } from './rng.ts';
import type { Outcome } from './verdict.ts';

/** One case the day can pick: the file and the chair it is played from. */
export interface DailyCase {
  id: string;
  path: CareerPath;
  stage: number;
}

/** The docket's stages, as much of cases/career/docket.json as the pool needs. */
export interface DailyDocket {
  paths: Record<CareerPath, { stage: number; cases: (string | [string, string])[] }[]>;
}

/** The stages the day draws from: the short cases (10 to 15 minutes), both chairs. */
export const DAILY_STAGES: readonly number[] = [1, 2];

/** How many finished days the log keeps (the totals keep counting past it). */
export const DAILY_KEEP = 120;

const KEY = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function leap(y: number): boolean {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

function monthDays(y: number, m: number): number {
  return m === 2 ? (leap(y) ? 29 : 28) : m === 4 || m === 6 || m === 9 || m === 11 ? 30 : 31;
}

function parts(key: string): { y: number; m: number; d: number } | null {
  const hit = typeof key === 'string' ? KEY.exec(key) : null;
  if (!hit) return null;
  const y = Number(hit[1]);
  const m = Number(hit[2]);
  const d = Number(hit[3]);
  if (y < 2020 || y > 2200 || m < 1 || m > 12 || d < 1 || d > monthDays(y, m)) return null;
  return { y, m, d };
}

/** A day key's place on the calendar: whole days since 1 January 1970. Null for anything that isn't a real date. */
export function dayNumber(key: string): number | null {
  const p = parts(key);
  if (!p) return null;
  // Days from a civil date (Howard Hinnant's public-domain algorithm).
  const y = p.m <= 2 ? p.y - 1 : p.y;
  const era = Math.floor(y / 400);
  const yoe = y - era * 400;
  const doy = Math.floor((153 * (p.m + (p.m > 2 ? -3 : 9)) + 2) / 5) + p.d - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}

/** The day key for a day number (the other way round). */
export function dayKey(day: number): string {
  const z = Math.floor(day) + 719468;
  const era = Math.floor(z / 146097);
  const doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const m = mp < 10 ? mp + 3 : mp - 9;
  const y = yoe + era * 400 + (m <= 2 ? 1 : 0);
  return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

/** A day key in words: "12 December 2026". */
export function dayWords(key: string): string {
  const p = parts(key);
  return p ? `${p.d} ${MONTHS[p.m - 1]} ${p.y}` : '';
}

/** Every case the day can pick, in a fixed order: the stage 1 and 2 files of both chairs. */
export function dailyPool(docket: DailyDocket): DailyCase[] {
  const out: DailyCase[] = [];
  const seen = new Set<string>();
  for (const path of ['defence', 'crown'] as CareerPath[]) {
    for (const s of docket.paths[path] ?? []) {
      if (!DAILY_STAGES.includes(s.stage)) continue;
      for (const entry of s.cases) {
        for (const id of typeof entry === 'string' ? [entry] : entry) {
          if (seen.has(id)) continue;
          seen.add(id);
          out.push({ id, path, stage: s.stage });
        }
      }
    }
  }
  return out.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

/** The pool in one cycle's order: a seeded shuffle, so every case comes up once before any repeats. */
function cycleOrder(pool: readonly DailyCase[], cycle: number): DailyCase[] {
  const rng = new Rng(`otr-daily-cycle-${cycle}`);
  const a = [...pool];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    const t = a[i] as DailyCase;
    a[i] = a[j] as DailyCase;
    a[j] = t;
  }
  return a;
}

/** The case of a day. Every case in the pool is played once before one comes round again, and never two days running. */
export function dailyPick(pool: readonly DailyCase[], day: number): DailyCase | null {
  const n = pool.length;
  if (n === 0 || !Number.isInteger(day)) return null;
  const cycle = Math.floor(day / n);
  const at = day - cycle * n;
  const order = cycleOrder(pool, cycle);
  if (n > 2) {
    // A new cycle never opens on the case the last one closed with.
    const before = cycleOrder(pool, cycle - 1);
    if ((before[n - 1] as DailyCase).id === (order[0] as DailyCase).id) {
      const t = order[0] as DailyCase;
      order[0] = order[1] as DailyCase;
      order[1] = t;
    }
  }
  return order[at] ?? null;
}

/** The trial's seed for a day: the same for every player, so the same moves get the same rolls. */
export function dailySeed(key: string, caseId: string): string {
  return `daily-${key}-${caseId}`;
}

// ---- the log ----

export interface DailyEntry {
  id: string;
  outcome: Outcome;
  points: number;
}

export interface DailyLog {
  v: 1;
  /** Day key -> that day's first finish. The newest DAILY_KEEP days. */
  days: Record<string, DailyEntry>;
  /** Totals over every finished day, kept past the days the log drops. */
  played: number;
  won: number;
  points: number;
  /** The day streak as it stood on the newest finished day (it can run longer than the days kept). */
  run: number;
  /** The longest day streak so far. */
  best: number;
}

export function emptyDaily(): DailyLog {
  return { v: 1, days: {}, played: 0, won: 0, points: 0, run: 0, best: 0 };
}

const OUTCOMES: readonly Outcome[] = ['win', 'partial', 'loss'];

function count(v: unknown, max: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(0, Math.floor(v))) : 0;
}

/**
 * Rebuilds a log field by field from whatever storage held (a hand-edited
 * phone, another itch game's leftovers): only real dates, known outcomes and
 * plain numbers come through. Never throws.
 */
export function tidyDaily(raw: unknown): DailyLog {
  const out = emptyDaily();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  const r = raw as Record<string, unknown>;
  if (r.v !== 1) return out;
  const days = r.days && typeof r.days === 'object' && !Array.isArray(r.days) ? (r.days as Record<string, unknown>) : {};
  const keys = Object.keys(days)
    .filter((k) => dayNumber(k) !== null)
    .sort()
    .slice(-DAILY_KEEP);
  for (const k of keys) {
    const e = days[k] as Record<string, unknown> | null;
    if (!e || typeof e !== 'object') continue;
    if (typeof e.id !== 'string' || !/^[a-z0-9-]{1,64}$/.test(e.id)) continue;
    if (!OUTCOMES.includes(e.outcome as Outcome)) continue;
    out.days[k] = { id: e.id, outcome: e.outcome as Outcome, points: count(e.points, 1000) };
  }
  const kept = Object.values(out.days);
  // The totals can't be less than what the kept days add up to.
  out.played = Math.max(count(r.played, 100000), kept.length);
  out.won = Math.min(out.played, Math.max(count(r.won, 100000), kept.filter((e) => e.outcome === 'win').length));
  out.points = Math.max(count(r.points, 10000000), kept.reduce((sum, e) => sum + e.points, 0));
  const runs = runsOf(out.days);
  // A streak can be longer than the days kept, but never longer than the days played.
  out.run = Math.min(out.played, Math.max(count(r.run, 100000), runs.last));
  out.best = Math.min(out.played, Math.max(count(r.best, 100000), runs.best, out.run));
  return out;
}

/** The newest finished day in a log, if any. */
function newest(days: Record<string, DailyEntry>): string | null {
  return Object.keys(days).sort().pop() ?? null;
}

/** The kept days' longest run of days in a row, and the run that ends on the newest of them. */
function runsOf(days: Record<string, DailyEntry>): { best: number; last: number } {
  let best = 0;
  let run = 0;
  let before: number | null = null;
  for (const k of Object.keys(days).sort()) {
    const n = dayNumber(k);
    if (n === null) continue;
    run = before !== null && n === before + 1 ? run + 1 : 1;
    before = n;
    if (run > best) best = run;
  }
  return { best, last: run };
}

/**
 * A log without days that haven't come yet (a phone whose clock was set ahead,
 * then put right): kept, they would stop every real day counting until that
 * date. Up to a week ahead is let be: a clock set back a few days still can't
 * play a day twice.
 */
const AHEAD_DAYS = 7;
function untilToday(log: DailyLog, today: string): DailyLog {
  const n = dayNumber(today);
  if (n === null) return log;
  const days = Object.fromEntries(Object.entries(log.days).filter(([k]) => (dayNumber(k) ?? Infinity) <= n + AHEAD_DAYS));
  if (Object.keys(days).length === Object.keys(log.days).length) return log;
  return { ...log, days, run: runsOf(days).last };
}

/** The day streak: finished days in a row up to today (or up to yesterday, while today's case is still to play). */
export function dailyStreak(kept: DailyLog, today: string): number {
  const log = untilToday(kept, today);
  const n = dayNumber(today);
  const last = newest(log.days);
  const at = last === null ? null : dayNumber(last);
  if (n === null || at === null) return 0;
  // The streak stands on the day it was last added to and the day after; a missed day ends it.
  return at === n || at === n - 1 ? Math.max(1, log.run) : 0;
}

/**
 * Writes a day's result. Only the first finish of a day counts: a second
 * play is practice and leaves the log as it was (`counted` false).
 */
export function recordDaily(kept: DailyLog, today: string, entry: DailyEntry): { log: DailyLog; counted: boolean } {
  const log = untilToday(kept, today);
  const n = dayNumber(today);
  const last = newest(log.days);
  // A day before the newest one kept can't be written (a phone's clock set back): the log only moves forward.
  if (n === null || log.days[today] || (last !== null && today < last)) return { log, counted: false };
  const days: Record<string, DailyEntry> = {};
  const keys = [...Object.keys(log.days), today].sort().slice(-DAILY_KEEP);
  for (const k of keys) days[k] = k === today ? { id: entry.id, outcome: entry.outcome, points: count(entry.points, 1000) } : (log.days[k] as DailyEntry);
  const next: DailyLog = {
    v: 1,
    days,
    played: log.played + 1,
    won: log.won + (entry.outcome === 'win' ? 1 : 0),
    points: log.points + count(entry.points, 1000),
    run: last !== null && dayNumber(last) === n - 1 ? Math.max(1, log.run) + 1 : 1,
    best: log.best,
  };
  next.best = Math.max(next.best, next.run);
  return { log: next, counted: true };
}

// ---- ranks ----

/**
 * Daily ranks, earned with daily points (the record points of each day's
 * first finish). The names are courthouse regulars, kept clear of the career's
 * own titles (articling student, associate, partner, founder, the Crown's).
 */
export const DAILY_RANKS: readonly { title: string; at: number }[] = [
  { title: 'Gallery regular', at: 0 },
  { title: 'Duty counsel', at: 30 },
  { title: 'Docket regular', at: 100 },
  { title: 'Courthouse fixture', at: 250 },
  { title: 'Bencher', at: 500 },
  { title: 'King’s Counsel', at: 1000 },
];

export interface DailyRank {
  title: string;
  /** The next rank and the points still to go; null at the top. */
  next: { title: string; toGo: number } | null;
}

export function dailyRank(points: number): DailyRank {
  const p = count(points, 10000000);
  let i = 0;
  while (i + 1 < DAILY_RANKS.length && p >= (DAILY_RANKS[i + 1] as { at: number }).at) i++;
  const here = DAILY_RANKS[i] as { title: string; at: number };
  const up = DAILY_RANKS[i + 1];
  return { title: here.title, next: up ? { title: up.title, toGo: up.at - p } : null };
}

// ---- words ----

const OUTCOME_WORD: Record<Outcome, string> = { win: 'won', partial: 'partial result', loss: 'lost' };
const OUTCOME_MARK: Record<Outcome, string> = { win: '🟩', partial: '🟨', loss: '🟥' };

export function outcomeWord(outcome: Outcome): string {
  return OUTCOME_WORD[outcome];
}

/** The last seven days as marks, oldest first: won, partial, lost, or a blank for a day not played. */
export function weekMarks(log: DailyLog, today: string): string {
  const n = dayNumber(today);
  if (n === null) return '';
  let out = '';
  for (let d = n - 6; d <= n; d++) {
    const e = log.days[dayKey(d)];
    out += e ? OUTCOME_MARK[e.outcome] : '⬜';
  }
  return out;
}

/**
 * What the Share button hands over: the day, the result, the week and the
 * streak. It names the case by its title only (a title gives nothing away)
 * and carries nothing about the player.
 */
export function shareText(log: DailyLog, today: string, title: string, link: string): string {
  const e = log.days[today];
  const streak = dailyStreak(log, today);
  const lines = [
    `On the Record · Case of the day, ${dayWords(today)}`,
    e ? `${title}: ${OUTCOME_WORD[e.outcome]}` : title,
    `${weekMarks(log, today)} day streak ${streak}`,
    `Daily rank: ${dailyRank(log.points).title}`,
  ];
  if (link) lines.push(link);
  return lines.join('\n');
}
