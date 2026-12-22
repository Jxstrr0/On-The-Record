// The case of the day (game/rules/daily.ts): the day picks the case and the
// seed, the log keeps a streak and daily points, and whatever storage hands
// back is rebuilt field by field.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CaseRun } from '../game/rules/caserun.ts';
import {
  DAILY_KEEP,
  DAILY_RANKS,
  dailyPick,
  dailyPool,
  dailyRank,
  dailySeed,
  dailyStreak,
  dayKey,
  dayNumber,
  dayWords,
  emptyDaily,
  recordDaily,
  shareText,
  tidyDaily,
  weekMarks,
  type DailyDocket,
  type DailyLog,
} from '../game/rules/daily.ts';
import type { CaseFile } from '../game/rules/types.ts';

const ROOT = new URL('../', import.meta.url).pathname;
const DOCKET = JSON.parse(readFileSync(join(ROOT, 'cases/career/docket.json'), 'utf8')) as DailyDocket;
const POOL = dailyPool(DOCKET);

/** A log with these days finished, oldest first. */
function logOf(days: [string, 'win' | 'partial' | 'loss', number][]): DailyLog {
  let log = emptyDaily();
  for (const [day, outcome, points] of days) log = recordDaily(log, day, { id: 'd1-01-porch-light', outcome, points }).log;
  return log;
}

describe('the calendar', () => {
  it('counts days from a date key and back again', () => {
    expect(dayNumber('2020-01-01')).toBe(18262);
    expect(dayNumber('2026-12-12')).toBe(20799);
    expect(dayNumber('2028-02-29')).toBe((dayNumber('2028-02-28') as number) + 1);
    expect(dayNumber('2028-03-01')).toBe((dayNumber('2028-02-28') as number) + 2);
    for (const key of ['2026-12-31', '2027-01-01', '2028-02-29', '2030-06-15']) expect(dayKey(dayNumber(key) as number)).toBe(key);
    expect(dayKey((dayNumber('2026-12-31') as number) + 1)).toBe('2027-01-01');
  });

  it('refuses anything that is not a real date', () => {
    for (const bad of ['', 'today', '2026-13-01', '2026-02-30', '2027-02-29', '2026-1-1', '__proto__', '1999-01-01', '2026-12-12T00:00']) expect(dayNumber(bad)).toBeNull();
    expect(dayNumber(5 as unknown as string)).toBeNull();
  });

  it('says a day in words', () => {
    expect(dayWords('2026-12-12')).toBe('12 December 2026');
    expect(dayWords('nope')).toBe('');
  });
});

describe('the pool', () => {
  it('is the stage 1 and 2 files of both chairs, each once, in a fixed order', () => {
    expect(POOL.length).toBe(56);
    expect(new Set(POOL.map((c) => c.id)).size).toBe(POOL.length);
    expect(POOL.every((c) => c.stage === 1 || c.stage === 2)).toBe(true);
    expect(POOL.filter((c) => c.path === 'crown').length).toBe(28);
    expect(POOL.map((c) => c.id)).toEqual([...POOL.map((c) => c.id)].sort());
  });

  it('names only case files that exist, played from the chair they were written for', () => {
    for (const c of POOL) {
      const file = join(ROOT, 'cases', c.id, 'case.json');
      expect(existsSync(file), c.id).toBe(true);
      const f = JSON.parse(readFileSync(file, 'utf8')) as CaseFile;
      expect(f.path, c.id).toBe(c.path);
      expect(f.stage, c.id).toBe(c.stage);
    }
  });
});

describe('the pick', () => {
  const start = dayNumber('2026-12-12') as number;

  it('is the same every time for a day', () => {
    expect(dailyPick(POOL, start)).toEqual(dailyPick(POOL, start));
    expect(dailyPick(POOL, start)).not.toBeNull();
  });

  it('plays every case once before any comes round again', () => {
    const n = POOL.length;
    const first = Math.ceil(start / n) * n; // the first day of a cycle
    const seen = new Set<string>();
    for (let d = first; d < first + n; d++) seen.add((dailyPick(POOL, d) as { id: string }).id);
    expect(seen.size).toBe(n);
  });

  it('never gives the same case two days running, across three years', () => {
    let last = '';
    for (let d = start; d < start + 1100; d++) {
      const id = (dailyPick(POOL, d) as { id: string }).id;
      expect(id, `day ${d}`).not.toBe(last);
      last = id;
    }
  });

  it('has no case on an empty pool or a day that is not a whole number', () => {
    expect(dailyPick([], start)).toBeNull();
    expect(dailyPick(POOL, 1.5)).toBeNull();
    expect(dailyPick(POOL, Number.NaN)).toBeNull();
  });

  it('seeds the trial from the day and the case, so everyone gets the same rolls', () => {
    const pick = dailyPick(POOL, start) as { id: string };
    const c = JSON.parse(readFileSync(join(ROOT, 'cases', pick.id, 'case.json'), 'utf8')) as CaseFile;
    const seed = dailySeed('2026-12-12', pick.id);
    expect(seed).toBe(`daily-2026-12-12-${pick.id}`);
    expect(new CaseRun(c, seed).state.rng).toEqual(new CaseRun(c, seed).state.rng);
    expect(new CaseRun(c, seed).state.rng).not.toEqual(new CaseRun(c, dailySeed('2026-12-13', pick.id)).state.rng);
  });
});

describe('the log', () => {
  it('counts the first finish of a day and treats a second as practice', () => {
    const one = recordDaily(emptyDaily(), '2026-12-12', { id: 'd1-01-porch-light', outcome: 'loss', points: 0 });
    expect(one.counted).toBe(true);
    const two = recordDaily(one.log, '2026-12-12', { id: 'd1-01-porch-light', outcome: 'win', points: 10 });
    expect(two.counted).toBe(false);
    expect(two.log).toEqual(one.log);
    expect(two.log.days['2026-12-12']?.outcome).toBe('loss');
    expect(two.log.points).toBe(0);
  });

  it('adds up days played, wins and daily points', () => {
    const log = logOf([
      ['2026-12-10', 'win', 20],
      ['2026-12-11', 'partial', 8],
      ['2026-12-12', 'loss', 0],
    ]);
    expect(log.played).toBe(3);
    expect(log.won).toBe(1);
    expect(log.points).toBe(28);
  });

  it('keeps a day streak: days finished in a row, alive until a day is missed', () => {
    const log = logOf([
      ['2026-12-08', 'win', 10],
      ['2026-12-10', 'win', 10],
      ['2026-12-11', 'loss', 0],
      ['2026-12-12', 'partial', 4],
    ]);
    expect(dailyStreak(log, '2026-12-12')).toBe(3);
    // Tomorrow, before the day's case is played, the streak still stands.
    expect(dailyStreak(log, '2026-12-13')).toBe(3);
    // A missed day ends it.
    expect(dailyStreak(log, '2026-12-14')).toBe(0);
    expect(log.best).toBe(3);
    expect(dailyStreak(emptyDaily(), '2026-12-12')).toBe(0);
    expect(dailyStreak(log, 'nope')).toBe(0);
  });

  it('carries a streak over a month end and a new year', () => {
    const log = logOf([
      ['2026-12-30', 'win', 10],
      ['2026-12-31', 'win', 10],
      ['2027-01-01', 'win', 10],
    ]);
    expect(dailyStreak(log, '2027-01-01')).toBe(3);
  });

  it('keeps the newest days only, and the totals past them', () => {
    let log = emptyDaily();
    const start = dayNumber('2026-01-01') as number;
    for (let d = 0; d < DAILY_KEEP + 30; d++) log = recordDaily(log, dayKey(start + d), { id: 'c1-01-bike-rack', outcome: 'win', points: 10 }).log;
    expect(Object.keys(log.days).length).toBe(DAILY_KEEP);
    expect(log.played).toBe(DAILY_KEEP + 30);
    expect(log.points).toBe((DAILY_KEEP + 30) * 10);
    expect(log.best).toBe(DAILY_KEEP + 30);
    expect(log.days['2026-01-01']).toBeUndefined();
    // The streak runs past the days kept, and survives being read back from storage.
    const last = dayKey(start + DAILY_KEEP + 29);
    expect(dailyStreak(log, last)).toBe(DAILY_KEEP + 30);
    expect(dailyStreak(tidyDaily(JSON.parse(JSON.stringify(log))), last)).toBe(DAILY_KEEP + 30);
  });

  it('only moves forward: a day before the newest one kept is not written', () => {
    const log = logOf([['2026-12-12', 'win', 10]]);
    const back = recordDaily(log, '2026-12-10', { id: 'c1-01-bike-rack', outcome: 'win', points: 10 });
    expect(back.counted).toBe(false);
    expect(back.log).toEqual(log);
  });

  it('refuses a day that is not a real date', () => {
    const r = recordDaily(emptyDaily(), '__proto__', { id: 'x', outcome: 'win', points: 10 });
    expect(r.counted).toBe(false);
    expect(r.log).toEqual(emptyDaily());
  });
});

describe('ranks', () => {
  it('start at the bottom and climb with daily points', () => {
    expect(dailyRank(0)).toEqual({ title: 'Gallery regular', next: { title: 'Duty counsel', toGo: 30 } });
    expect(dailyRank(29).title).toBe('Gallery regular');
    expect(dailyRank(30).title).toBe('Duty counsel');
    expect(dailyRank(120)).toEqual({ title: 'Docket regular', next: { title: 'Courthouse fixture', toGo: 130 } });
    expect(dailyRank(5000)).toEqual({ title: 'King’s Counsel', next: null });
  });

  it('are in rising order, and a bad number is no points', () => {
    for (let i = 1; i < DAILY_RANKS.length; i++) expect((DAILY_RANKS[i] as { at: number }).at).toBeGreaterThan((DAILY_RANKS[i - 1] as { at: number }).at);
    expect(dailyRank(Number.NaN).title).toBe('Gallery regular');
    expect(dailyRank(-50).title).toBe('Gallery regular');
  });
});

describe('the share words', () => {
  const log = logOf([
    ['2026-12-09', 'loss', 0],
    ['2026-12-11', 'partial', 8],
    ['2026-12-12', 'win', 30],
  ]);

  it('show the last seven days, oldest first', () => {
    expect(weekMarks(log, '2026-12-12')).toBe('⬜⬜⬜🟥⬜🟨🟩');
    expect(weekMarks(log, 'nope')).toBe('');
  });

  it('give the day, the result, the week, the streak and the rank, and nothing about the player', () => {
    expect(shareText(log, '2026-12-12', 'R. v. Dupuis', 'https://example.test')).toBe(
      ['On the Record · Case of the day, 12 December 2026', 'R. v. Dupuis: won', '⬜⬜⬜🟥⬜🟨🟩 day streak 2', 'Daily rank: Duty counsel', 'https://example.test'].join('\n'),
    );
    expect(shareText(log, '2026-12-12', 'R. v. Dupuis', '').split('\n').length).toBe(4);
  });
});

describe('save safety', () => {
  it('passes a real log through unchanged', () => {
    const log = logOf([
      ['2026-12-11', 'partial', 8],
      ['2026-12-12', 'win', 30],
    ]);
    expect(tidyDaily(JSON.parse(JSON.stringify(log)))).toEqual(log);
  });

  it('starts empty from anything that is not a log', () => {
    for (const bad of [null, undefined, 'x', 7, [], { v: 2, days: {} }, { days: { '2026-12-12': { id: 'a', outcome: 'win', points: 1 } } }]) expect(tidyDaily(bad)).toEqual(emptyDaily());
  });

  it('drops days, fields and values the game does not know', () => {
    const raw = JSON.parse(
      JSON.stringify({
        v: 1,
        extra: '<img src=x onerror=alert(1)>',
        days: {
          '2026-12-10': { id: 'd1-01-porch-light', outcome: 'win', points: 10, note: '<b>hi</b>' },
          '2026-12-11': { id: '<script>', outcome: 'win', points: 10 },
          '2026-12-12': { id: 'c1-01-bike-rack', outcome: 'draw', points: 10 },
          '2026-02-31': { id: 'c1-01-bike-rack', outcome: 'win', points: 10 },
          yesterday: { id: 'c1-01-bike-rack', outcome: 'win', points: 10 },
          '2026-12-13': 'won',
          '2026-12-14': { id: 'c1-01-bike-rack', outcome: 'loss', points: 'lots' },
        },
        played: 'many',
        won: -4,
        points: 1e99,
        best: 2.7,
      }),
    );
    const log = tidyDaily(raw);
    expect(Object.keys(log)).toEqual(['v', 'days', 'played', 'won', 'points', 'run', 'best']);
    expect(log.days).toEqual({
      '2026-12-10': { id: 'd1-01-porch-light', outcome: 'win', points: 10 },
      '2026-12-14': { id: 'c1-01-bike-rack', outcome: 'loss', points: 0 },
    });
    expect(log.played).toBe(2);
    expect(log.won).toBe(1);
    expect(log.points).toBe(10000000);
    expect(log.run).toBe(1);
    expect(log.best).toBe(2);
  });

  it('cannot be used to reach an object’s prototype', () => {
    const raw = JSON.parse('{"v":1,"days":{"__proto__":{"id":"a","outcome":"win","points":5},"constructor":{"id":"a","outcome":"win","points":5}},"__proto__":{"polluted":true}}');
    const log = tidyDaily(raw);
    expect(log.days).toEqual({});
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    expect(Object.getPrototypeOf(log.days)).toBe(Object.prototype);
  });

  it('never says more wins than days played', () => {
    expect(tidyDaily({ v: 1, days: {}, played: 2, won: 9, points: 0, best: 0 }).won).toBe(2);
  });

  it('never says a longer streak than days played, and works a missing streak out from the days', () => {
    const days = { '2026-12-11': { id: 'a', outcome: 'win', points: 1 }, '2026-12-12': { id: 'a', outcome: 'loss', points: 0 } };
    expect(tidyDaily({ v: 1, days, played: 2, won: 1, points: 1, run: 900, best: 900 })).toMatchObject({ run: 2, best: 2 });
    expect(tidyDaily({ v: 1, days, played: 2, won: 1, points: 1 })).toMatchObject({ run: 2, best: 2 });
  });
});

describe('a day that has not come yet', () => {
  const entry = { id: 'a', outcome: 'win' as const, points: 5 };
  const days = { '2026-12-21': entry, '2027-06-01': entry };
  const log = tidyDaily({ v: 1, days, played: 2, won: 2, points: 10, run: 1, best: 1 });

  it('does not stop today counting, or hide the streak', () => {
    expect(dailyStreak(log, '2026-12-22')).toBe(1);
    const r = recordDaily(log, '2026-12-22', entry);
    expect(r.counted).toBe(true);
    expect(r.log.run).toBe(2);
    expect(Object.keys(r.log.days)).toEqual(['2026-12-21', '2026-12-22']);
  });

  it('is left alone when it is only days away (a clock set back)', () => {
    const ahead = tidyDaily({ v: 1, days: { '2026-12-23': entry }, played: 1, won: 1, points: 5 });
    expect(recordDaily(ahead, '2026-12-22', entry).counted).toBe(false);
  });
});
