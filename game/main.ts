// On the Record: the game's entry point.
// The home screen (game/ui/home.ts) is the front door: Continue opens the
// case in progress or the docket of each path's cases; the 3D office and
// the record and saves screen hang off both (see docs/STATUS.md).
import stages from '../cases/career/stages.json';
import endings from '../cases/career/endings.json';
import { endingFor, endingLines, type EndingScenes } from './rules/ending.ts';
import { progress, type Progress, type Review } from './rules/promotion.ts';
import type { CaseFile } from './rules/types.ts';
import { TUNING } from './rules/tuning.ts';
import { CATALOG, FIRM } from './cases.ts';
import { canChooseMentor, chooseMentor, mentorOf, pick } from './rules/firm.ts';
import { AREAS, canChooseFocus, chooseFocus, FIRM_NAME_MAX, firmName, focusOf, hire, hired, hireable, nameFirm } from './rules/practice.ts';
import { briefOf, type EndingView, type FirmView } from './ui/docket.ts';
import { PlayScreen } from './ui/play.ts';
import { canChoosePath, choosePath, newCareer, tally, type CareerPath } from './rules/career.ts';
import { renderCareer } from './ui/career.ts';
import { memoryFor } from './rules/memory.ts';
import { loadCareer, loadRun, saveCareer } from './ui/save.ts';
import { renderDocket } from './ui/docket.ts';
import { renderHome } from './ui/home.ts';
import { loadRecorded } from './voice/player.ts';
import { renderOffice } from './ui/office-screen.ts';
import { setScene } from './ui/scene.ts';

// Which lines have a recording (play buttons appear once this arrives).
void loadRecorded();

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

/** Every case a career on this path can open (its stages, both files of each slot, second-chance files, packs). */
const all = (path: CareerPath): CaseFile[] => CATALOG.all(path);

/** What the judge, the rival and the firm remember going into a case. */
function memory(career: ReturnType<typeof loadCareer>, c: CaseFile, cases: CaseFile[]) {
  const m = memoryFor(career, c, cases);
  const firm = CATALOG.firmMemory(career, c);
  return { ...m, ids: [...m.ids, ...firm.ids], ...(firm.perks?.length ? { perks: firm.perks } : {}) };
}

type StageScenes = { titles: Record<string, Record<string, string>>; reviews: Record<string, Record<string, Record<string, string[]>>>; lines: { id: string; speaker: string; text: string }[] };
const SCENES = stages as StageScenes;
const stageTitle = (path: CareerPath) => (stage: number): string => SCENES.titles[path]?.[String(stage)] ?? `Stage ${stage}`;
const reviewScene = (path: CareerPath) => (r: Review, after?: 'late' | 'cleared') => {
  const ids = SCENES.reviews[path]?.[String(r.stage)]?.[after ?? (r.promoted ? 'promoted' : 'passed-over')] ?? [];
  return ids.flatMap((id) => SCENES.lines.filter((l) => l.id === id).map((l) => ({ speaker: l.speaker, text: l.text })));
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
  const lines = endingLines(ENDINGS, e, career.path).flatMap((id) => ENDINGS.lines.filter((l) => l.id === id).map((l) => ({ speaker: l.speaker, text: l.text })));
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
function savedCase(path: CareerPath): { caseId: string; title: string; appeal: boolean } | null {
  for (const c of all(path)) {
    const run = loadRun(c.id);
    if (run) return { caseId: c.id, title: c.title, appeal: run.state.stage === 'done' && run.counted === true };
  }
  return null;
}

/** The home screen: title, live courtroom, and the menu. */
function home(): void {
  if (!app) return;
  setScene(null);
  const career = loadCareer();
  const t = tally(career);
  const prog = progress(career, CATALOG.plans(career));
  const saved = savedCase(career.path);
  renderHome(app, {
    version: __GAME_VERSION__,
    career: {
      started: career.record.length > 0 || saved !== null,
      path: career.path,
      stageTitle: stageTitle(career.path)(prog.stage),
      record: career.record.length ? `${t.wins} won · ${t.partials} partial · ${t.losses} lost` : '',
      finished: career.record.length,
      saved,
      next: prog.next ? { number: prog.next.number, title: prog.next.title, ...(prog.next.second ? { second: true } : {}) } : null,
    },
    onContinue: () => (saved ? play(saved.caseId, false) : docket()),
    onDesk: desk,
    onCareer: () => renderCareer(app, home, all(career.path)),
    onNewCareer: (path) => {
      saveCareer(newCareer(path));
      docket();
    },
    onLoaded: home,
    packs: CATALOG.packs,
  });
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
  const career = loadCareer();
  const t = tally(career);
  const prog = progress(career, CATALOG.plans(career));
  if (career.stage !== prog.stage) {
    career.stage = prog.stage;
    saveCareer(career);
  }
  const ALL = all(career.path);
  renderDocket(app, {
    recordLine: career.record.length ? `${t.wins} won · ${t.partials} partial · ${t.losses} lost · ${t.points} points` : '',
    onCareer: () => renderCareer(app, docket, ALL),
    path: career.path,
    // The path can change until the first case is started.
    paths: canChoosePath(career) ? ['defence', 'crown'] : null,
    onChoosePath: (p) => {
      if (choosePath(career, p)) saveCareer(career);
      docket();
    },
    progress: prog,
    stageTitle: stageTitle(career.path),
    reviewScene: reviewScene(career.path),
    saved: savedCase(career.path),
    brief: (id) => {
      const c = ALL.find((x) => x.id === id);
      return c ? briefOf(c) : null;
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
  const ALL = all(career.path);
  const c = ALL.find((x) => x.id === caseId);
  // What the judge, the rival and the firm remember from this career's earlier cases.
  const plans = CATALOG.plans(career);
  // The stage's last case decides the promotion (or, in the last stage, the career's last scene).
  const makeOrBreak = plans.some((p) => p.cases.length === p.planned && p.cases[p.cases.length - 1]?.id === caseId);
  if (app && c) new PlayScreen(app, c, () => docket(reviewAfter(caseId)), fresh, memory(career, c, ALL), { path: career.path, stage: progress(career, plans).stage, firm: firmName(career) ?? null, staff: staffIds(career), makeOrBreak });
}

/** A seed for the colleagues' results: made once per career, when the first file is picked. */
function newSeed(): string {
  return `${Date.now().toString(36)}-${Math.floor(Math.random() * 1e9).toString(36)}`;
}

/** The 3D office: the career's home (docs/HANDOFF.md section 6). */
function desk(): void {
  if (!app) return;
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
    onCareer: () => renderCareer(app, desk, ALL),
    onBack: home,
  });
  window.scrollTo(0, 0);
}

// ?proof=1 opens the 3D pipeline test instead (loaded only when asked for).
if (app && new URLSearchParams(location.search).has('proof')) {
  void import('./render/proof.ts').then((m) => m.startProof(app));
} else {
  home();
}
