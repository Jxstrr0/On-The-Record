// On the Record: the game's entry point.
// The home screen (game/ui/home.ts) is the front door: Continue opens the
// case in progress or the docket of each path's cases; the 3D office and
// the record and saves screen hang off both (see docs/STATUS.md).
import case1 from '../cases/d1-01-porch-light/case.json';
import case2 from '../cases/d1-02-bottom-rack/case.json';
import case3 from '../cases/d1-03-last-call/case.json';
import case4 from '../cases/d1-04-cold-snap/case.json';
import case5 from '../cases/d1-05-warm-car/case.json';
import case6 from '../cases/d1-06-one-photo/case.json';
import crown1 from '../cases/c1-01-bike-rack/case.json';
import crown2 from '../cases/c1-02-bench-door/case.json';
import crown3 from '../cases/c1-03-deposit/case.json';
import crown4 from '../cases/c1-04-snowbank/case.json';
import crown5 from '../cases/c1-05-bus-shelter/case.json';
import crown6 from '../cases/c1-06-night-clerk/case.json';
import d2_01 from '../cases/d2-01-swallow/case.json';
import c2_01 from '../cases/c2-01-bike-shop/case.json';
import d2_02 from '../cases/d2-02-cold-room/case.json';
import c2_02 from '../cases/c2-02-mouthwash/case.json';
import d2_03 from '../cases/d2-03-group-chat/case.json';
import c2_03 from '../cases/c2-03-new-name/case.json';
import d2_04 from '../cases/d2-04-last-shift/case.json';
import c2_04 from '../cases/c2-04-tracker/case.json';
import d2_05 from '../cases/d2-05-night-nine/case.json';
import c2_05 from '../cases/c2-05-garage-fire/case.json';
import d2_06 from '../cases/d2-06-tip-jar/case.json';
import c2_06 from '../cases/c2-06-fuel-cards/case.json';
import d2_07 from '../cases/d2-07-the-closer/case.json';
import c2_07 from '../cases/c2-07-second-man/case.json';
import d2_08 from '../cases/d2-08-door-staff/case.json';
import c2_08 from '../cases/c2-08-cyclist/case.json';
import d2_09 from '../cases/d2-09-whiteout/case.json';
import c2_09 from '../cases/c2-09-grandson/case.json';
import d2_10 from '../cases/d2-10-the-cabinet/case.json';
import c2_10 from '../cases/c2-10-bodycam/case.json';
import sc1_01 from '../cases/sc1-01-parkade/case.json';
import sc1_02 from '../cases/sc1-02-coat-room/case.json';
import stages from '../cases/career/stages.json';
import { progress, type Review, type StagePlan } from './rules/promotion.ts';
import type { CaseFile, SharedCaseFile } from './rules/types.ts';
import { forChair } from './rules/shared.ts';
import { PlayScreen } from './ui/play.ts';
import { canChoosePath, choosePath, newCareer, tally, type CareerPath } from './rules/career.ts';
import { renderCareer } from './ui/career.ts';
import { memoryFor } from './rules/memory.ts';
import { loadCareer, loadRun, saveCareer } from './ui/save.ts';
import { renderDocket } from './ui/docket.ts';
import { renderHome } from './ui/home.ts';
import { loadRecorded } from './voice/player.ts';
import { renderOffice } from './ui/office-screen.ts';

// Which lines have a recording (play buttons appear once this arrives).
void loadRecorded();

/** Each path's cases by stage, in the order a career plays them. The last
 *  case of each stage is its make-or-break. `planned` is the stage's size once
 *  it's all written. */
const STAGE_CASES: Record<CareerPath, { stage: number; planned: number; cases: CaseFile[] }[]> = {
  defence: [
    { stage: 1, planned: 6, cases: [case1, case2, case3, case4, case5, case6] as unknown as CaseFile[] },
    { stage: 2, planned: 10, cases: [d2_01, d2_02, d2_03, d2_04, d2_05, d2_06, d2_07, d2_08, d2_09, d2_10] as unknown as CaseFile[] },
  ],
  crown: [
    { stage: 1, planned: 6, cases: [crown1, crown2, crown3, crown4, crown5, crown6] as unknown as CaseFile[] },
    { stage: 2, planned: 10, cases: [c2_01, c2_02, c2_03, c2_04, c2_05, c2_06, c2_07, c2_08, c2_09, c2_10] as unknown as CaseFile[] },
  ],
};
/** Second-chance files after being passed over at the end of a stage: shared files, played from the career's own chair. */
const SECOND_CHANCE: Record<number, SharedCaseFile[]> = {
  1: [sc1_01, sc1_02] as unknown as SharedCaseFile[],
};
const secondChance = (path: CareerPath, stage: number): CaseFile[] => (SECOND_CHANCE[stage] ?? []).map((f) => forChair(f, path));
const PATHS: Record<CareerPath, CaseFile[]> = {
  defence: STAGE_CASES.defence.flatMap((s) => s.cases),
  crown: STAGE_CASES.crown.flatMap((s) => s.cases),
};
/** Every case a career on this path can open, its own chair's second-chance files included. */
const all = (path: CareerPath): CaseFile[] => [...PATHS.defence, ...PATHS.crown, ...Object.keys(SECOND_CHANCE).flatMap((s) => secondChance(path, Number(s)))];

function plans(path: CareerPath): StagePlan[] {
  const brief = (c: CaseFile) => ({ id: c.id, title: c.title, difficulty: c.difficulty });
  return STAGE_CASES[path].map((s) => ({ stage: s.stage, planned: s.planned, cases: s.cases.map(brief), secondChance: secondChance(path, s.stage).map(brief) }));
}

type StageScenes = { titles: Record<string, Record<string, string>>; reviews: Record<string, Record<string, Record<string, string[]>>>; lines: { id: string; speaker: string; text: string }[] };
const SCENES = stages as StageScenes;
const stageTitle = (path: CareerPath) => (stage: number): string => SCENES.titles[path]?.[String(stage)] ?? `Stage ${stage}`;
const reviewScene = (path: CareerPath) => (r: Review, late: boolean) => {
  const ids = SCENES.reviews[path]?.[String(r.stage)]?.[late ? 'late' : r.promoted ? 'promoted' : 'passed-over'] ?? [];
  return ids.flatMap((id) => SCENES.lines.filter((l) => l.id === id).map((l) => ({ speaker: l.speaker, text: l.text })));
};
const app = document.getElementById('app');

/** The case in progress on this career, if any. */
function savedCase(path: CareerPath): { caseId: string; title: string } | null {
  const c = all(path).find((x) => loadRun(x.id) !== null);
  return c ? { caseId: c.id, title: c.title } : null;
}

/** The home screen: title, live courtroom, and the menu. */
function home(): void {
  if (!app) return;
  const career = loadCareer();
  const t = tally(career);
  const prog = progress(career, plans(career.path));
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
      next: prog.next ? { number: prog.next.number, title: prog.next.title } : null,
    },
    onContinue: () => (saved ? play(saved.caseId, false) : docket()),
    onDesk: desk,
    onCareer: () => renderCareer(app, home, all(career.path)),
    onNewCareer: (path) => {
      saveCareer(newCareer(path));
      docket();
    },
    onLoaded: home,
  });
}

/** The docket: every case on this career's path, stage by stage. */
function docket(): void {
  if (!app) return;
  const career = loadCareer();
  const t = tally(career);
  const prog = progress(career, plans(career.path));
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
    paths: canChoosePath(career) && PATHS.crown.length > 0 ? ['defence', 'crown'] : null,
    onChoosePath: (p) => {
      if (choosePath(career, p)) saveCareer(career);
      docket();
    },
    progress: prog,
    stageTitle: stageTitle(career.path),
    reviewScene: reviewScene(career.path),
    saved: savedCase(career.path),
    onPlay: play,
    onDesk: desk,
    onHome: home,
  });
  window.scrollTo(0, 0);
}

function play(caseId: string, fresh: boolean): void {
  const career = loadCareer();
  const ALL = all(career.path);
  const c = ALL.find((x) => x.id === caseId);
  // What the judge and rival remember from this career's earlier cases.
  if (app && c) new PlayScreen(app, c, docket, fresh, memoryFor(career, c, ALL));
}

/** The 3D office: the career's home (docs/HANDOFF.md section 6). */
function desk(): void {
  if (!app) return;
  const career = loadCareer();
  const prog = progress(career, plans(career.path));
  const ALL = all(career.path);
  renderOffice(app, {
    path: career.path,
    stage: prog.stage,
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
