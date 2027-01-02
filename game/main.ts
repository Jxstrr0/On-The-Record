// On the Record: the game's entry point.
// The home screen (game/ui/home.ts) is the front door: Continue opens the
// case in progress or the docket of each path's cases; the 3D office and
// the record and saves screen hang off both (see docs/STATUS.md).
import stages from '../cases/career/stages.json';
import endings from '../cases/career/endings.json';
import benchScenes from '../cases/career/bench-scenes.json';
import { endingFor, endingLines, type EndingScenes } from './rules/ending.ts';
import { progress, type Progress, type Review } from './rules/promotion.ts';
import type { CaseFile } from './rules/types.ts';
import { TUNING } from './rules/tuning.ts';
import { CATALOG, FIRM, loadCase, prefetchCase } from './cases.ts';
import type { CaseMeta } from './rules/meta.ts';
import { opening } from './ui/opening.ts';
import { canChooseMentor, chooseMentor, mentorOf, pick } from './rules/firm.ts';
import { AREAS, canChooseFocus, chooseFocus, FIRM_NAME_MAX, firmName, focusOf, hire, hired, hireable, nameFirm } from './rules/practice.ts';
import { extraPrepDays } from './rules/caserun.ts';
import { isChoice } from './rules/docket.ts';
import { briefOf, type EndingView, type FirmView } from './ui/docket.ts';
import { dailyToday, finishDaily, todayKey } from './ui/daily.ts';
import { outcomeWord } from './rules/daily.ts';
import { canChoosePath, choosePath, newCareer, onRecord, tally, type CareerPath } from './rules/career.ts';
import { renderCareer } from './ui/career.ts';
import { memoryFor } from './rules/memory.ts';
import { clearRun, clearSlot, keepQuick, loadCareer, loadQuick, loadSlot, onOtherTab, onSaveTrouble, saveCareer, slotSummaries, started, useSlot, type SaveTrouble } from './ui/save.ts';
import { loadSeconds, startAnalytics, track } from './ui/analytics.ts';
import { renderDocket } from './ui/docket.ts';
import { renderHome } from './ui/home.ts';
import { loadRecorded } from './voice/player.ts';
import { setChatterPeople } from './sound/chatter.ts';
import { officeRoom, renderOffice } from './ui/office-screen.ts';
import { setScene, wantsLive } from './ui/scene.ts';
import { benchMoments, benchOpen, benchPlans, benchProgress, benchTally, courtOf, COURTS, finishReview, sawMoments, type BenchCareer, type BenchMoment, finishSitting, newBench, resumeSitting, REVIEW_PREFIX, reviewDocket, startReview, startSitting } from './rules/benchcareer.ts';
import type { BenchBrief } from './ui/chambers.ts';
import { startKeys } from './ui/keys.ts';
import { startSoundWords } from './ui/sound-words.ts';
import { watchConnection } from './ui/offline.ts';
import { goodConnection, prefetchRoom } from './ui/prefetch.ts';
import { notice } from './ui/notice.ts';
import { playMoment, type MomentLine, type MomentStep } from './ui/moment.ts';
import type { Frame } from './render/office.ts';
import { stageMusic, type MusicId } from './sound/mix.ts';
import { changeScreen, screenNow } from './sound/screen.ts';
import { preloadMusic } from './sound/engine.ts';

// Saves that can't be kept or read are said out loud, wherever the player is.
const TROUBLE: Record<SaveTrouble, string> = {
  unkept: "Your progress isn't being saved: this browser's storage is full or blocked. You can play on, but copy a backup code from Saves before you close the game.",
  unread: "A career saved on this phone can't be read. If you have its backup code or cloud code, load it from Saves. The damaged save is put aside if you start again, and cloud backup waits until then.",
  newer: 'Cloud backup is paused: another device sent a different career to your cloud code. Choose which one to keep in Saves.',
};
onSaveTrouble((what) => notice(TROUBLE[what]));

// A keyboard plays the whole game (PCs, and tablets with one).
startKeys();
// Sound effects written out, for players who switch that on (Settings › Sound).
startSoundWords();
// A lost connection is said once, and that the game carries on.
watchConnection();

// Which lines have a recording (play buttons appear once this arrives).
void loadRecorded();
// Who can be overheard in the office besides the colleagues: the junior and the stage 4 staff.
setChatterPeople(() => {
  const career = loadCareer();
  return { junior: mentorOf(career, FIRM)?.id ?? null, staff: staffIds(career) };
});

/**
 * The installed app on a phone stays upright (playtest round 1, finding 10).
 * Only when it runs full screen from the home screen, and only on a phone
 * (shorter side under 600 px), so tablets and PCs turn freely. Browsers that
 * can't lock just say no, and the "Turn your phone upright" message covers them.
 */
function lockUpright(): void {
  const installed = window.matchMedia('(display-mode: standalone)').matches;
  const phone = Math.min(window.screen.width, window.screen.height) < 600;
  const orientation = window.screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
  if (installed && phone && typeof orientation?.lock === 'function') orientation.lock('portrait').catch(() => {});
}
lockUpright();

// The screens a case is played on are a download of their own, so the start
// screen comes up sooner; they are fetched quietly once it is up (startScreen).
const playScreens = () => import('./ui/play.ts');
const benchScreens = () => import('./ui/bench-screens.ts');

/** Every case a career on this path can open (its stages, both files of each slot, second-chance files, packs). */
const all = (path: CareerPath): CaseMeta[] => CATALOG.all(path);

/** What the judge, the rival and the firm remember going into a case. */
function memory(career: ReturnType<typeof loadCareer>, c: CaseFile, cases: CaseMeta[]) {
  const m = memoryFor(career, c, cases);
  const firm = CATALOG.firmMemory(career, c);
  return { ...m, ids: [...m.ids, ...firm.ids], ...(firm.perks?.length ? { perks: firm.perks } : {}) };
}

type StageScenes = { titles: Record<string, Record<string, string>>; reviews: Record<string, Record<string, Record<string, string[]>>>; lines: { id: string; speaker: string; text: string }[] };
const SCENES = stages as StageScenes;
const stageTitle = (path: CareerPath) => (stage: number): string => SCENES.titles[path]?.[String(stage)] ?? `Stage ${stage}`;
const reviewScene = (path: CareerPath) => (r: Review, after?: 'late' | 'cleared') => {
  const ids = SCENES.reviews[path]?.[String(r.stage)]?.[after ?? (r.promoted ? 'promoted' : 'passed-over')] ?? [];
  return ids.flatMap((id) => SCENES.lines.filter((l) => l.id === id).map((l) => ({ speaker: l.speaker, text: l.text, voice: l.id })));
};
const ENDINGS = endings as EndingScenes;

/** The career's ending once the last stage is over (game/rules/ending.ts); null before. */
function endingView(career: ReturnType<typeof loadCareer>, prog: Progress): EndingView | null {
  const sec = prog.sections.find((x) => x.kind === 'ending');
  const health = CATALOG.health(career);
  if (!sec || sec.kind !== 'ending' || !health) return null;
  const e = endingFor(sec.review, health, prog.late);
  const tier = ENDINGS.tiers[e.tier];
  // The epilogue names the firm when it has a name ("{firm} takes the whole top floor").
  const name = firmName(career);
  const epilogue = tier.epilogue.replace(/(^|\. )\{firm\}/g, (_m, lead: string) => `${lead}${name ?? 'Your firm'}`).replaceAll('{firm}', name ?? 'your firm');
  const lines = endingLines(ENDINGS, e, career.path).flatMap((id) => ENDINGS.lines.filter((l) => l.id === id).map((l) => ({ speaker: l.speaker, text: l.text, voice: l.id })));
  return { title: tier.title, tier: e.tier, capped: e.capped, epilogue, lines };
}

const app = document.getElementById('app');

/** The firm's staff hired so far, by id (they sit at their desks in the stage 4 suite). */
function staffIds(career: ReturnType<typeof loadCareer>): string[] {
  const practice = FIRM.practice;
  return practice ? hired(career, practice, CATALOG.allSlots(career.path)).map((s) => s.id) : [];
}

/** The case in progress on this career, if any. `appeal`: the verdict is in
 *  (and on the record), and only the appeal is left to decide. */
function savedCase(path: CareerPath): { caseId: string; title: string; appeal: boolean; begun: boolean } | null {
  const career = loadSlot(path);
  const run = career.run;
  const c = run && all(path).find((x) => x.id === run.caseId);
  if (!run || !c) return null;
  const done = run.state.stage === 'done';
  // A finished practice run (older versions kept them): nothing is left to do in it.
  if (done && !run.counted && onRecord(career, c.id)) return null;
  return { caseId: c.id, title: c.title, appeal: done && run.counted === true, begun: run.state.stage !== 'intake' };
}

// ---- A screen left open while something else moved on ----
// Another tab saved a career, or the day changed overnight: draw it again, so
// it never shows (or saves) an old one. Not in the middle of a case.
let careerBack: () => void = () => home();
const REDRAW: Record<string, () => void> = {
  home: () => home(),
  docket: () => docket(),
  desk: () => desk(),
  chambers: () => bench(),
  career: () => showCareer(careerBack, all(loadCareer().path)),
};
/** The day the start screen last named its case of the day for. */
let dayShown = '';
let stale = false;
let settle = 0;
function redraw(): void {
  // Out of sight: once is enough, when the player comes back.
  stale = document.hidden;
  if (!stale) REDRAW[screenNow()]?.();
}
onOtherTab(() => {
  stale = true;
  window.clearTimeout(settle);
  settle = window.setTimeout(redraw, 300);
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && (stale || (screenNow() === 'home' && todayKey() !== dayShown))) redraw();
});

/** The career screens (the record wall); `back` is the screen they were opened from. */
function showCareer(back: () => void, cases: CaseMeta[]): void {
  if (!app) return;
  careerBack = back;
  changeScreen('career');
  renderCareer(app, back, cases, (career) => careerChapters(career, progress(career, CATALOG.plans(career))));
}

/** The home screen: title, live courtroom, and the menu. */
function home(): void {
  startScreen();
}

/** A quick case or the case of the day is over and the player wants more: their career, or the choice of chair for a first one. */
function intoCareer(): { label: string; first: boolean; go: () => void } {
  const has = slotSummaries().some((s) => s.started);
  return has ? { label: 'Go to your career', first: false, go: () => docket() } : { label: 'Start your career', first: true, go: () => startScreen('path') };
}

function startScreen(first?: 'path'): void {
  if (!app) return;
  changeScreen('home');
  setScene(null);
  const career = loadCareer();
  const t = tally(career);
  const prog = progress(career, CATALOG.plans(career));
  const saved = savedCase(career.path);
  // The case Continue is most likely to open: fetch its file now, so it opens at once.
  prefetchCase(saved?.caseId ?? prog.next?.id);
  // The screens a case is played on, as soon as this one is drawn.
  window.setTimeout(() => void (career.bench ? Promise.all([playScreens(), benchScreens()]) : playScreens()).catch(() => {}), 300);
  // And the office's music Continue lands on, once the theme has had a few
  // seconds' head start, so the docket's music starts on time too.
  // So does the office itself (not on a slow connection, where the start screen's own files come first).
  if (career.record.length || saved) {
    const waiting = (): boolean => screenNow() === 'home';
    window.setTimeout(() => {
      if (!waiting()) return;
      preloadMusic([stageMusic(prog.stage)]);
      if (goodConnection()) void prefetchRoom(officeRoom(career.path, prog.stage), [], () => waiting() && wantsLive());
    }, 4000);
  }
  // Today's case of the day, and where the day streak stands.
  const today = dailyToday();
  dayShown = todayKey();
  renderHome(app, {
    version: __GAME_VERSION__,
    career: {
      started: career.record.length > 0 || saved !== null,
      path: career.path,
      stageTitle: stageTitle(career.path)(prog.stage),
      record: career.record.length ? `${t.wins} won · ${t.partials} partial · ${t.losses} lost` : '',
      finished: career.record.length,
      saved,
      next: prog.next ? { number: prog.next.number, title: prog.next.title, ...(prog.next.second ? { second: true } : {}), ...(isChoice(prog.next) ? { choice: true } : {}) } : null,
      bench: benchOpen(prog) ? benchLine(career) : null,
    },
    onBench: () => {
      track('game_started', { how: 'bench', first: false });
      bench();
    },
    onContinue: () => {
      track('game_started', { how: 'continue', first: false });
      if (saved) play(saved.caseId, false);
      else docket();
    },
    onDesk: desk,
    onCareer: () => showCareer(home, all(career.path)),
    onNewCareer: (path) => {
      // Anonymous play counts (game/ui/analytics.ts): first is true when neither chair had a career.
      track('game_started', { how: `new_${path}`, first: !slotSummaries().some((s) => s.started) });
      saveCareer(newCareer(path));
      docket();
    },
    // Each chair keeps its own career (suggestion 5): switching just puts the other in play.
    onSwitch: (path) => {
      useSlot(path);
      home();
    },
    onLoaded: home,
    packs: CATALOG.packs,
    quick: CATALOG.get(QUICK.caseId, 'defence') ? { title: CATALOG.get(QUICK.caseId, 'defence')!.title, minutes: QUICK.minutes, onPlay: () => quickCase(), ...(loadQuick('quick', QUICK.caseId) ? { onRestart: () => quickCase(true) } : {}) } : null,
    daily: today
      ? {
          title: today.card.title,
          chair: today.card.kind === 'civil' ? (today.card.playerParty === 'defence' ? 'for the defendant' : 'for the plaintiff') : today.pick.path === 'crown' ? 'for the Crown' : 'for the defence',
          saved: loadQuick('daily', today.pick.id, today.seed) !== null,
          done: today.done ? outcomeWord(today.done.outcome) : null,
          streak: today.streak,
          rank: today.rank,
          onPlay: dailyCase,
        }
      : null,
  }, first);
}

/**
 * The quick case (Kelbo, 9 December 2026, for itch.io visitors): the first
 * Defence case, played from the start screen with no career. Left part-way it
 * picks up where it was (`otr.quick`, game/ui/save.ts), and it goes on no
 * record (PlayScreen's `quick`), so a career in either chair is never touched.
 */
const QUICK = { caseId: 'd1-01-porch-light', minutes: 15 } as const;

/** Open a case where it was left; if the kept place can't be opened, forget it and start over. */
function resume(slot: 'quick' | 'daily', show: (fresh: boolean) => void): void {
  try {
    show(false);
  } catch {
    keepQuick(slot, null);
    show(true);
  }
}

function quickCase(fresh = false): void {
  if (!app || !CATALOG.get(QUICK.caseId, 'defence')) return;
  track('game_started', { how: 'quick', first: !slotSummaries().some((s) => s.started) });
  changeScreen('case');
  const root = app;
  opening(
    () => Promise.all([loadCase(QUICK.caseId, 'defence'), playScreens()]),
    ([c, { PlayScreen }]) => {
      resume('quick', (over) => void new PlayScreen(root, c, home, fresh || over, undefined, { path: 'defence', stage: 1, firm: null, staff: [], quick: true, career: intoCareer() }));
    },
    () => {},
  );
}

/**
 * The case of the day (game/rules/daily.ts, game/ui/daily.ts): one stage 1 or
 * 2 case a day, the same for everyone and with the same rolls, played from
 * the start screen the way the quick case is. Its first finish each day goes
 * in the day's own log (a streak and a rank); no career is touched.
 */
function dailyCase(): void {
  // Left open overnight, the button still names yesterday's case: show today's first.
  if (todayKey() !== dayShown) return home();
  const today = dailyToday();
  if (!app || !today) return;
  track('game_started', { how: 'daily', first: !slotSummaries().some((s) => s.started) });
  changeScreen('case');
  const root = app;
  const { pick } = today;
  opening(
    () => Promise.all([loadCase(pick.id, pick.path), playScreens()]),
    ([c, { PlayScreen }]) => resume('daily', (over) => void new PlayScreen(root, c, home, over, undefined, { path: pick.path, stage: pick.stage, firm: null, staff: [], career: intoCareer(), daily: { seed: today.seed, finish: (outcome, points) => finishDaily(today, outcome, points) } })),
    () => {},
  );
}

/**
 * The stage whose review (or the career's ending) a finished case has just
 * brought on: the make-or-break, or the last second-chance file. The docket
 * opens straight on it (Kelbo's choice, playtest round 2, finding 26).
 */
function reviewAfter(caseId: string): number | undefined {
  const career = loadCareer();
  const prog = progress(career, CATALOG.plans(career));
  for (const s of prog.sections) {
    if ((s.kind === 'review' || s.kind === 'ending') && s.review.makeOrBreak.id === caseId) return s.review.stage;
    if (s.kind === 'second-chance' && s.entries.some((e) => e.id === caseId) && s.entries.every((e) => e.status === 'done')) return s.stage;
  }
  return undefined;
}

/** The docket: every case on this career's path, stage by stage. `showReview`: open on that stage's review. */
function docket(showReview?: number): void {
  if (!app) return;
  changeScreen('docket');
  const career = loadCareer();
  const t = tally(career);
  const prog = progress(career, CATALOG.plans(career));
  if (career.stage !== prog.stage) {
    career.stage = prog.stage;
    saveCareer(career);
  }
  const ALL = all(career.path);
  prefetchCase(savedCase(career.path)?.caseId ?? prog.next?.id);
  renderDocket(app, {
    recordLine: career.record.length ? `${t.wins} won · ${t.partials} partial · ${t.losses} lost · ${t.points} points` : '',
    onCareer: () => showCareer(docket, ALL),
    path: career.path,
    // The path can change until the first case is started.
    paths: canChoosePath(career) ? ['defence', 'crown'] : null,
    onChoosePath: (p) => {
      if (started(loadSlot(p))) {
        // That chair already has a career of its own: carry on with it.
        useSlot(p);
      } else {
        const from = career.path;
        // A career that hasn't started moves chairs, leaving its old slot empty.
        if (choosePath(career, p)) {
          saveCareer(career);
          clearSlot(from);
        }
      }
      docket();
    },
    progress: prog,
    stageTitle: stageTitle(career.path),
    reviewScene: reviewScene(career.path),
    onReplay: (stage) => {
      const moment = momentFor(stage);
      if (app && moment) playMoment(app, { ...moment, onDone: () => docket(stage) });
    },
    saved: savedCase(career.path),
    brief: (id) => {
      const c = ALL.find((x) => x.id === id);
      if (!c) return null;
      const b = briefOf(c);
      return { ...b, prepDays: b.prepDays + extraPrepDays(CATALOG.firmMemory(career, c).perks) };
    },
    onPlay: play,
    onDesk: desk,
    // Stage 3 on: pick one of two files; the colleague takes the other.
    onPickFile: (slotId, caseId) => {
      const slot = CATALOG.allSlots(career.path).find((x) => x.id === slotId);
      if (slot && pick(career, slot, caseId, newSeed())) saveCareer(career);
      docket();
    },
    // Stage 3 on: the junior you mentor.
    mentor: mentorOf(career, FIRM) ?? null,
    juniors: canChooseMentor(career, prog.stage, FIRM) ? FIRM.juniors[career.path] : null,
    juniorLine: (id) => FIRM.lines.find((l) => l.id === id)?.text ?? '',
    onChooseMentor: (id) => {
      if (chooseMentor(career, id, FIRM)) saveCareer(career);
      docket();
    },
    firm: firmView(career, prog.stage, prog.finished === true),
    ending: endingView(career, prog),
    ...(benchOpen(prog) ? { onBench: bench, benchBegun: !!career.bench?.seen?.length } : {}),
    packs: CATALOG.packSections(career, prog.stage).filter((p) => p.cases.length),
    onHome: home,
    ...(showReview !== undefined ? { showReview } : {}),
  });
  window.scrollTo(0, 0);
}

/** Stage 4: the founder's own firm on the docket (game/rules/practice.ts); null before it opens. */
function firmView(career: ReturnType<typeof loadCareer>, stage: number, finished: boolean): FirmView | null {
  const practice = FIRM.practice;
  const health = CATALOG.health(career);
  if (!practice || !health || stage < practice.opensAt) return null;
  const P = TUNING.practice;
  const focus = focusOf(career);
  const phase = CATALOG.firmPhase(career);
  return {
    name: firmName(career) ?? null,
    nameMax: FIRM_NAME_MAX,
    onName: (name) => {
      if (nameFirm(career, name)) saveCareer(career);
      docket();
    },
    health,
    nextTitle: health.value < P.named ? { title: 'Named partner', at: P.named } : health.value < P.managing ? { title: 'Managing partner', at: P.managing } : null,
    focus: focus ? { area: focus, label: practice.focus[focus].label } : null,
    focusChoices: canChooseFocus(career, stage, practice) ? AREAS.map((area) => ({ area, ...practice.focus[area] })) : null,
    onChooseFocus: (area) => {
      if (chooseFocus(career, area)) saveCareer(career);
      docket();
    },
    team: hired(career, practice, CATALOG.allSlots(career.path)),
    // No hire once the career is over: there are no more files to help on.
    hiring: phase && !finished ? { slotId: phase.id, staff: hireable(career, practice) } : null,
    staffLine: (id) => FIRM.lines.find((l) => l.id === id)?.text ?? '',
    onHire: (slotId, staffId) => {
      if (hire(career, slotId, staffId, practice)) saveCareer(career);
      docket();
    },
  };
}

function play(caseId: string, fresh: boolean): void {
  // A slot still waiting for a pick is chosen on the docket.
  if (caseId.startsWith('choice:')) return docket();
  const career = loadCareer();
  if (!app || !CATALOG.get(caseId, career.path)) return;
  changeScreen('case');
  const root = app;
  // The case's full file is its own download (game/cases.ts).
  opening(
    () => Promise.all([loadCase(caseId, career.path), playScreens()]),
    ([c, { PlayScreen }]) => {
      const ALL = all(career.path);
      // What the judge, the rival and the firm remember from this career's earlier cases.
      const plans = CATALOG.plans(career);
      // The stage's last case decides the promotion (or, in the last stage, the career's last scene).
      const makeOrBreak = plans.some((p) => p.cases.length === p.planned && p.cases[p.cases.length - 1]?.id === caseId);
      // Was this case's result put on the record, or changed on appeal, while it was open?
      const onFile = () => JSON.stringify(onRecord(loadSlot(career.path), caseId) ?? null);
      const before = onFile();
      const done = () => {
        useSlot(career.path); // back to this case's own docket, whatever another tab switched to
        if (onFile() === before) docket();
        else afterCase(caseId);
      };
      try {
        new PlayScreen(root, c, done, fresh, memory(career, c, ALL), { path: career.path, stage: progress(career, plans).stage, firm: firmName(career) ?? null, staff: staffIds(career), makeOrBreak });
      } catch (e) {
        // A saved case that can't be drawn (a bent save code or cloud copy) is dropped, so the
        // docket opens instead of Continue stopping on an error (red-team round, 9 Dec 2026).
        console.error('[play] case could not open', e);
        if (!fresh) clearRun(career.path);
        docket();
      }
    },
    () => {},
  );
}

/**
 * After a case: a stage review or the career's ending plays as a scene
 * (player experience suggestion 3), then the docket opens on it, written out
 * as before. Any other case goes straight back to the docket, and so does a
 * practice run, which brings nothing on (`play`).
 */
function afterCase(caseId: string): void {
  const stage = reviewAfter(caseId);
  if (stage === undefined) return docket();
  const moment = momentFor(stage);
  if (!app || !moment) return docket(stage);
  playMoment(app, { ...moment, onDone: () => docket(stage) });
}

/** The record wall's frames, one per case on the record. */
function frames(career: ReturnType<typeof loadCareer>): Frame[] {
  return career.record.map((e) => ({ title: e.title, outcome: e.outcome, label: e.label.replace(/[.!]$/, ''), memento: e.memento }));
}

const OUTCOME_WORDS = { win: 'won', partial: 'a partial result', loss: 'lost' } as const;
const PLATE_SUB: Record<CareerPath, string> = { defence: 'Ostrander Bell LLP', crown: 'Northmark Prosecution Service' };

/** The steps of a stage review, or of the ending, for the stage just decided. */
function momentFor(stage: number): { label: string; steps: MomentStep[] } | null {
  const career = loadCareer();
  const prog = progress(career, CATALOG.plans(career));
  const path = career.path;
  const title = stageTitle(path);
  const base = { room: 'office' as const, path, firm: firmName(career) ?? null, staff: staffIds(career), record: frames(career), tallFocus: 0.3, wideFocus: 0.32 };
  const office = (st: number, shot: string) => ({ ...base, stage: st, shot });

  // The ending: the mentor's scene, a walk through the suite, the record wall, the credits.
  const end = prog.sections.find((x) => x.kind === 'ending' && x.review.stage === stage);
  if (end) {
    const e = endingView(career, prog);
    if (!e) return null;
    const t = tally(career);
    const music = `music.ending.${e.tier}` as MusicId;
    return {
      label: 'The end of your career',
      steps: [
        { kind: 'talk', kicker: 'The end of your career', lines: e.lines, scene: office(stage, 'desk'), music },
        { kind: 'look', kicker: e.title, secs: 4.5, scene: office(stage, 'reception') },
        { kind: 'look', kicker: e.title, secs: 4, scene: office(stage, 'staff') },
        { kind: 'card', kicker: 'What became of the firm', title: e.title, text: e.epilogue, secs: 16, scene: office(stage, 'boardroom') },
        {
          kind: 'card',
          kicker: 'Your record',
          title: `${t.wins} won · ${t.partials} partial · ${t.losses} lost`,
          text: `${career.record.length} cases on the record, ${Math.round(t.points)} record points. Every one of them is on this wall.`,
          secs: 9,
          scene: office(stage, 'record'),
          sfx: [{ id: 'shot.frame', delay: 1.2 }],
        },
        { kind: 'credits', lead: ['On the Record', 'A Longlight Interactive game by Kelbo.', 'Thank you for playing.'], roll: careerRoll(career, prog), scene: office(stage, 'window'), music: 'music.credits' },
      ],
    };
  }

  // A stage review: the make-or-break just decided it, or the second-chance files did.
  const sec = prog.sections.find((x) => x.kind === 'review' && x.review.stage === stage);
  if (!sec || sec.kind !== 'review') return null;
  const r: Review = sec.review;
  const late = !r.promoted && prog.late.includes(stage);
  const cleared = !r.promoted && prog.cleared.includes(stage);
  const scene = reviewScene(path);
  const kicker = `Stage ${stage} review`;
  const score = `${r.points} of ${r.max} points (${r.threshold} needed). Make-or-break: ${r.makeOrBreak.title}, ${OUTCOME_WORDS[r.result.outcome]}.`;
  const talk = (lines: MomentLine[]): MomentStep => ({ kind: 'talk', kicker, lines, scene: office(stage, 'wide'), music: stageMusic(stage) });

  if (!r.promoted && !late && !cleared) {
    // Passed over: the scene, and what comes next.
    return {
      label: kicker,
      steps: [
        talk(scene(r)),
        {
          kind: 'card',
          kicker,
          title: 'Passed over',
          text: `${score} Two second-chance files come next. Win both and the promotion is on time; otherwise it comes late.`,
          secs: 10,
          scene: office(stage, 'desk'),
        },
      ],
    };
  }
  const next = stage + 1;
  const lines = r.promoted ? scene(r) : scene(r, late ? 'late' : 'cleared');
  const head = late ? `Promoted late: ${title(next)}` : `Promoted: ${title(next)}`;
  const why = cleared ? 'Both second-chance files won: the promotion is not marked late.' : late ? 'Winning both second-chance files would have cleared the late mark.' : score;
  return {
    label: kicker,
    steps: [
      talk(lines),
      {
        kind: 'card',
        kicker,
        title: head,
        text: why,
        secs: 8,
        scene: office(stage, 'record'),
        sting: `music.promotion.${Math.min(4, next)}` as MusicId,
        sfx: [
          { id: 'shot.stamp', delay: 0.6 },
          { id: 'shot.applause', delay: 1.4 },
        ],
      },
      // The new office: in through the door, a look round, and the name on the door.
      { kind: 'look', kicker: 'Your new office', secs: 4, scene: office(next, 'wide'), sfx: [{ id: 'shot.door.open' }] },
      { kind: 'look', kicker: 'Your new office', secs: 3.5, scene: office(next, 'window') },
      {
        kind: 'card',
        kicker: 'Your new office',
        title: `Stage ${next} begins`,
        text: next >= 4 ? 'Your own firm. Name it on the docket, and the name goes up in reception.' : 'Your next files are on the docket.',
        plate: { title: title(next), sub: next >= 4 ? 'Barristers & Solicitors' : PLATE_SUB[path] },
        secs: 8,
        scene: office(next, 'door'),
        music: stageMusic(next),
      },
    ],
  };
}

/** The player's finished cases by stage, oldest first, each stage under its job title. Second-chance files sit with their stage. */
function careerChapters(career: ReturnType<typeof loadCareer>, prog: Progress): { title: string; entries: typeof career.record }[] {
  const title = stageTitle(career.path);
  return prog.sections.flatMap((s) => {
    if (s.kind !== 'stage') return [];
    const ids = new Set([...s.entries, ...prog.sections.flatMap((x) => (x.kind === 'second-chance' && x.stage === s.stage ? x.entries : []))].map((e) => e.id));
    const entries = career.record.filter((e) => ids.has(e.caseId));
    return entries.length ? [{ title: title(s.stage), entries }] : [];
  });
}

/** The same chapters as the ending's credits roll them. */
function careerRoll(career: ReturnType<typeof loadCareer>, prog: Progress): { title: string; rows: { name: string; by: string }[] }[] {
  const word = { win: 'Won', partial: 'Partial result', loss: 'Lost' } as const;
  return careerChapters(career, prog).map((c) => ({ title: `Your cases · ${c.title}`, rows: c.entries.map((e) => ({ name: e.title, by: word[e.outcome] })) }));
}

/** A seed for the colleagues' results: made once per career, when the first file is picked. */
function newSeed(): string {
  return `${Date.now().toString(36)}-${Math.floor(Math.random() * 1e9).toString(36)}`;
}

/** The 3D office: the career's home (docs/HANDOFF.md section 6). */
function desk(): void {
  if (!app) return;
  changeScreen('desk');
  setScene(null);
  const career = loadCareer();
  const prog = progress(career, CATALOG.plans(career));
  const ALL = all(career.path);
  renderOffice(app, {
    path: career.path,
    stage: prog.stage,
    firm: firmName(career) ?? null,
    staff: staffIds(career),
    record: career.record,
    mementos: career.record.map((e) => ALL.find((c) => c.id === e.caseId)?.memento ?? { id: e.memento, name: e.memento, description: '' }),
    next: prog.next ?? null,
    saved: savedCase(career.path),
    onPlay: play,
    onCareer: () => showCareer(desk, ALL),
    onBack: home,
  });
  window.scrollTo(0, 0);
}

// ---- Bench mode (docs/BENCH.md): the judge's career, once the lawyer's is over ----

/** The bench's courts and their dockets (worked out from the catalogue once). */
const BENCH_PLANS = benchPlans(CATALOG);

/** The home menu's line for the bench: the court reached and the judgments so far. */
function benchLine(career: ReturnType<typeof loadCareer>): string {
  const b = career.bench ?? newBench();
  const prog = benchProgress(b, BENCH_PLANS);
  const court = COURTS[Math.min(COURTS.length, prog.stage) - 1] ?? COURTS[0];
  const n = benchTally(b).sittings;
  return `${court.title} · ${n ? `${n} ${n === 1 ? 'judgment' : 'judgments'}` : 'your first case is waiting'}`;
}

/** A case's file for chambers: a trial, a written appeal, or an appeal from another judge's trial. */
function benchBrief(id: string): BenchBrief | null {
  const slot = id.startsWith(REVIEW_PREFIX) ? reviewDocket(CATALOG).find((r) => r.id === id) : undefined;
  const c = CATALOG.get(slot ? slot.caseId : id, 'defence');
  if (!c) return null;
  const n = courtOf(BENCH_PLANS, id) ?? 1;
  const judge = c.cast.find((m) => m.id === c.judge.id)?.name ?? 'the trial judge';
  const how = c.verdictBy === 'jury' ? 'jury' : c.verdictBy === 'panel' ? 'appeal, you presiding' : 'judge alone';
  return {
    title: slot ? slot.title : c.title,
    charge: c.intake.charge,
    summary: c.intake.summary,
    court: slot ? `Court of Appeal · from ${judge}’s trial` : `${COURTS[n - 1]?.name ?? ''} · ${how}`,
    difficulty: c.difficulty,
  };
}

/** The bench's scenes as cases/career/bench-scenes.json stores them. */
type BenchScenes = {
  appointment: Record<CareerPath, string[]>;
  reviews: Record<string, Record<string, string[]>>;
  complete: string[];
  overturned: Record<string, string>;
  appeal: Record<string, string>;
  lines: { id: string; speaker: string; text: string }[];
};
const BENCH_SCENES = benchScenes as BenchScenes;
const benchLines = (ids: string[]): MomentLine[] => ids.flatMap((id) => BENCH_SCENES.lines.filter((l) => l.id === id).map((l) => ({ speaker: l.speaker, text: l.text })));

/** The intro to each court, for the card that opens it. */
const COURT_OPENS = [
  'Every case judge alone: rule on the motions and objections, run the courtroom, and decide each issue with reasons.',
  'Juries now, for most trials: charge them on the law, and they decide. The rest you still decide alone.',
  'The written appeals, presiding, and appeals from other judges’ trials. Your vote is one of three.',
];

/**
 * The bench's scenes that are due, played as one moment before chambers: the
 * appointment (the old mentor, then the Chief Judge swears the judge in),
 * each court's review, and the end of the bench career.
 */
function benchMomentSteps(moments: BenchMoment[], path: CareerPath, b: BenchCareer, prog: Progress, scene: (court: number, shot: string) => MomentStep['scene']): MomentStep[] {
  const steps: MomentStep[] = [];
  for (const m of moments) {
    const court = COURTS[m.court - 1] ?? COURTS[0];
    if (m.kind === 'appointed') {
      const kicker = 'Your appointment';
      steps.push(
        { kind: 'talk', kicker, lines: benchLines(BENCH_SCENES.appointment[path] ?? []), scene: scene(1, 'room'), music: 'music.bench' },
        {
          kind: 'card',
          kicker,
          title: COURTS[0].title,
          text: `Your firm carries on without you, and your name comes off the door. ${BENCH_PLANS[0]?.planned ?? 0} cases wait on your docket, every one judge alone: rule on the motions and objections, run the courtroom, and decide each issue with reasons. A judgment is only as good as how it holds up on appeal.`,
          secs: 12,
          scene: scene(1, 'desk'),
          sfx: [{ id: 'shot.gavel', delay: 0.6 }],
        },
      );
      continue;
    }
    if (m.kind === 'complete') {
      const t = benchTally(b);
      const kicker = 'The end of the term';
      steps.push(
        { kind: 'talk', kicker, lines: benchLines(BENCH_SCENES.complete), scene: scene(3, 'room'), music: 'music.bench' },
        {
          kind: 'card',
          kicker,
          title: 'The bench career is complete',
          text: `${t.sittings} judgments: ${t.standing} stand, ${t.harmless} with a harmless error, ${t.overturned} overturned. Every one is bound on your shelves, and every case can still be sat for practice.`,
          secs: 12,
          scene: scene(3, 'record'),
          sfx: [{ id: 'shot.frame', delay: 1 }],
        },
      );
      continue;
    }
    // A court's review.
    const sec = prog.sections.find((x) => x.kind === 'review' && x.review.stage === m.court);
    const r = sec && sec.kind === 'review' ? sec.review : null;
    const kicker = `${court.name}: your review`;
    steps.push({ kind: 'talk', kicker, lines: benchLines(BENCH_SCENES.reviews[String(m.court)]?.[m.outcome ?? 'promoted'] ?? []), scene: scene(m.court, 'room'), music: 'music.bench' });
    const score = r ? `${r.points} of ${r.max} points (${r.threshold} needed), and the last judgment ${r.lostMakeOrBreak ? 'was overturned' : 'held up'}.` : '';
    if (m.outcome === 'passed-over') {
      steps.push({ kind: 'card', kicker, title: 'Passed over', text: `${score} Two second-chance files come next. If both hold up, the appointment isn't marked late.`, secs: 10, scene: scene(m.court, 'desk') });
      continue;
    }
    const next = COURTS[m.court] ?? court;
    steps.push(
      {
        kind: 'card',
        kicker,
        title: `${m.outcome === 'late' ? 'Appointed late' : 'Appointed'}: ${next.title}`,
        text: m.outcome === 'cleared' ? 'Both second-chance files held up: the appointment is not marked late.' : m.outcome === 'late' ? 'Both second-chance files holding up would have cleared the late mark.' : score,
        secs: 8,
        scene: scene(m.court, 'record'),
        sting: `music.promotion.${Math.min(4, m.court + 2)}` as MusicId,
        sfx: [
          { id: 'shot.stamp', delay: 0.6 },
          { id: 'shot.applause', delay: 1.4 },
        ],
      },
      { kind: 'look', kicker: 'Your new chambers', secs: 4, scene: scene(next.court, 'room'), sfx: [{ id: 'shot.door.open' }] },
      { kind: 'card', kicker: 'Your new chambers', title: next.name, text: COURT_OPENS[next.court - 1] ?? '', secs: 8, scene: scene(next.court, 'desk'), music: 'music.bench' },
    );
  }
  return steps;
}

type BenchScene = (court: number, shot: string) => MomentStep['scene'];

/** Play the bench's scenes, then back to chambers. */
function playBench(moments: BenchMoment[], path: CareerPath, b: BenchCareer, prog: Progress, scene: BenchScene): void {
  if (!app) return;
  const first = moments[0]?.kind;
  const label = first === 'appointed' ? 'Your appointment to the bench' : first === 'complete' ? 'The end of the bench career' : 'Your review';
  playMoment(app, { label, steps: benchMomentSteps(moments, path, b, prog, scene), onDone: bench });
}

/** "Watch it again" in chambers: the appointment (court 0), a court's review as it stands now, or the end of the term (the last court). */
function replayBench(court: number, path: CareerPath, b: BenchCareer, prog: Progress, scene: BenchScene): void {
  const all = benchMoments({ ...b, seen: [] }, prog);
  const which = all.filter((m) => (court === 0 ? m.kind === 'appointed' : m.kind !== 'appointed' && m.court === court));
  if (which.length) playBench(which, path, b, prog, scene);
}

/** Chambers: the bench career's home. Only open once the lawyer's career is over. */
function bench(): void {
  if (!app) return;
  changeScreen('chambers');
  const career = loadCareer();
  if (!benchOpen(progress(career, CATALOG.plans(career)))) return home();
  const b = (career.bench ??= newBench());
  const ALL = all(career.path);
  const mementos = career.record.map((e) => ALL.find((c) => c.id === e.caseId)?.memento?.id ?? e.memento);
  const judgments = b.record.map((e) => ({ court: e.caseId.startsWith(REVIEW_PREFIX) ? 3 : (courtOf(BENCH_PLANS, e.caseId) ?? 1) }));
  // Scenes first: the appointment, a court's review, the end of the bench career. Each plays once.
  const prog = benchProgress(b, BENCH_PLANS);
  const due = benchMoments(b, prog);
  const scene = (court: number, shot: string): MomentStep['scene'] => ({ room: 'chambers', shot, path: career.path, stage: court, sound: false, tallFocus: 0.2, wideFocus: 0.3, mementos, judgments });
  if (due.length) {
    sawMoments(b, due);
    saveCareer(career);
    playBench(due, career.path, b, prog, scene);
    return;
  }
  const root = app;
  opening(
    benchScreens,
    ({ renderChambers }) => {
      // Gone somewhere else while it loaded: leave that screen alone.
      if (screenNow() !== 'chambers') return;
      renderChambers(root, {
        bench: b,
        progress: prog,
        brief: benchBrief,
        onSit: sit,
        onReplay: (court) => replayBench(court, career.path, b, prog, scene),
        onBack: home,
        path: career.path,
        // the lawyer's mementos come along to chambers, on their own shelf
        mementos,
        // a bound volume for each judgment, in its court's binding
        judgments: judgments.map((j) => j.court),
      });
    },
    home,
  );
}

/** Sit a case from chambers (or pick up the sitting in progress), or hear an appeal from another judge. */
function sit(id: string, fresh: boolean): void {
  if (!app) return;
  changeScreen('sitting');
  const career = loadCareer();
  const b = (career.bench ??= newBench());
  const root = app;
  if (id.startsWith(REVIEW_PREFIX)) {
    const slot = reviewDocket(CATALOG).find((r) => r.id === id);
    if (!slot) return bench();
    opening(
      () => Promise.all([loadCase(slot.caseId, 'defence'), benchScreens()]),
      ([file, { renderReview }]) => {
        const review = startReview(b, CATALOG, id, (caseId) => (caseId === file.id ? file : undefined));
        if (!review) return bench();
        saveCareer(career);
        renderReview(root, {
          review,
          onFinish: (r) => {
            finishReview(b, r);
            saveCareer(career);
          },
          onQuit: bench,
        });
      },
      () => {},
    );
    return;
  }
  if (!CATALOG.get(id, 'defence')) return bench();
  opening(() => Promise.all([loadCase(id, 'defence'), benchScreens()]), ([c, screens]) => sitCase(screens, root, career, b, c, fresh), () => {});
}

/** The sitting itself, once the case's file is here. */
function sitCase({ BenchScreen }: Awaited<ReturnType<typeof benchScreens>>, root: HTMLElement, career: ReturnType<typeof loadCareer>, b: NonNullable<ReturnType<typeof loadCareer>['bench']>, c: CaseFile, fresh: boolean): void {
  const id = c.id;
  let resumed: ReturnType<typeof resumeSitting> = null;
  try {
    resumed = fresh ? null : resumeSitting(b, c);
  } catch (e) {
    console.error('[bench] sitting could not resume', e);
    b.sitting = null;
  }
  const sitting = resumed || startSitting(b, c);
  saveCareer(career);
  new BenchScreen(root, {
    sitting,
    court: COURTS[(courtOf(BENCH_PLANS, id) ?? 1) - 1]?.name ?? '',
    onSave: (s) => {
      b.sitting = { caseId: c.id, seed: s.state.seed, state: s.state };
      saveCareer(career);
    },
    onFinish: (s) => {
      finishSitting(b, s);
      saveCareer(career);
    },
    onQuit: bench,
  });
}

// ?proof=1 opens the 3D pipeline test instead (loaded only when asked for).
if (app && new URLSearchParams(location.search).has('proof')) {
  void import('./render/proof.ts').then((m) => m.startProof(app));
} else if (app && new URLSearchParams(location.search).has('lookshot')) {
  // the look picker's 3D view alone, for its pictures (tools/look-shots.cjs)
  void import('./render/look-preview.ts').then((m) => m.startLookShot(app));
} else {
  // Anonymous play counts (game/ui/analytics.ts): the visit, then the start screen is up.
  startAnalytics();
  home();
  track('game_ready', { load_s: loadSeconds() });
}
