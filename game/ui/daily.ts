// The case of the day on this phone (rules: game/rules/daily.ts).
//
// The day's log lives under `otr.daily`: which days were finished and how,
// and the totals behind the streak and the rank. Like `otr.analytics` it is
// not a save key: it is never in a save code, a backup file or the cloud
// copy (those are built from the careers alone), so a streak stays on the
// phone that earned it. It holds no name and nothing typed. On itch.io every
// game shares one storage area, so whatever is read back is rebuilt field by
// field (`tidyDaily`) before it is used.
//
// "Today" is the phone's own calendar day: the case changes at midnight
// where the player is.

import docket from '../../cases/career/docket.json';
import { CATALOG } from '../cases.ts';
import {
  dailyPick,
  dailyPool,
  dailyRank,
  dailySeed,
  dailyStreak,
  dayNumber,
  outcomeWord,
  recordDaily,
  shareText,
  tidyDaily,
  type DailyCase,
  type DailyDocket,
  type DailyEntry,
  type DailyLog,
} from '../rules/daily.ts';
import type { CaseMeta } from '../rules/meta.ts';
import type { Outcome } from '../rules/verdict.ts';

export const DAILY_KEY = 'otr.daily';
/** Where a shared result sends people: the game's own address. */
export const DAILY_LINK = 'https://ontherecord.longlight.games';

const POOL = dailyPool(docket as unknown as DailyDocket);

/** The phone's calendar day as a key: "2026-12-12". */
export function todayKey(now: Date = new Date()): string {
  return `${String(now.getFullYear()).padStart(4, '0')}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function loadDaily(): DailyLog {
  try {
    return tidyDaily(JSON.parse(localStorage.getItem(DAILY_KEY) ?? 'null'));
  } catch {
    return tidyDaily(null);
  }
}

function saveDaily(log: DailyLog): void {
  try {
    localStorage.setItem(DAILY_KEY, JSON.stringify(log));
  } catch {
    // Storage is full or switched off: the day still plays, it just isn't kept.
  }
}

/** Today's case and where the player stands, for the start screen. Null when the day has no case (an empty build). */
export interface DailyToday {
  day: string;
  pick: DailyCase;
  card: CaseMeta;
  seed: string;
  /** Today's first finish, once there is one. */
  done: DailyEntry | null;
  streak: number;
  rank: string;
}

export function dailyToday(day: string = todayKey()): DailyToday | null {
  const n = dayNumber(day);
  const pick = n === null ? null : dailyPick(POOL, n);
  const card = pick ? CATALOG.get(pick.id, pick.path) : undefined;
  if (!pick || !card) return null;
  const log = loadDaily();
  return { day, pick, card, seed: dailySeed(day, pick.id), done: log.days[day] ?? null, streak: dailyStreak(log, day), rank: dailyRank(log.points).title };
}

/** What the verdict page says about the day, and the words its Share button hands over. */
export interface DailyNote {
  lines: string[];
  share: string;
}

/**
 * Writes a finished day's result (the first finish only; a second play is
 * practice) and words it for the verdict page.
 */
export function finishDaily(today: DailyToday, outcome: Outcome, points: number): DailyNote {
  const { log, counted } = recordDaily(loadDaily(), today.day, { id: today.pick.id, outcome, points });
  if (counted) saveDaily(log);
  const kept = log.days[today.day];
  const streak = dailyStreak(log, today.day);
  const rank = dailyRank(log.points);
  const days = `${streak} ${streak === 1 ? 'day' : 'days'}`;
  const lines = counted
    ? [`Case of the day: ${outcomeWord(outcome)}. Your day streak is ${days}${log.best > streak ? ` (your best is ${log.best})` : ''}.`]
    : [`Practice run: today’s result is already in${kept ? ` (${outcomeWord(kept.outcome)})` : ''}. A new case comes tomorrow.`];
  lines.push(
    rank.next
      ? `Daily rank: ${rank.title}, with ${log.points} daily points. ${rank.next.toGo} more for ${rank.next.title}.`
      : `Daily rank: ${rank.title}, with ${log.points} daily points. That’s the top rank.`,
  );
  return { lines, share: shareText(log, today.day, today.card.title, DAILY_LINK) };
}
