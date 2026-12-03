// On the Record: the game's entry point.
// The title card leads into the text prototype of each path's cases.
// The 3D office and courtroom plug in here as they are built (see
// docs/STATUS.md).
import stages from '../cases/career/stages.json';
import { progress, type Review } from './rules/promotion.ts';
import type { CaseFile } from './rules/types.ts';
import { CATALOG, FIRM } from './cases.ts';
import { canChooseMentor, chooseMentor, mentorOf, pick } from './rules/firm.ts';
import { PlayScreen } from './ui/play.ts';
import { canChoosePath, choosePath, tally, type CareerPath } from './rules/career.ts';
import { renderCareer } from './ui/career.ts';
import { memoryFor } from './rules/memory.ts';
import { loadCareer, loadRun, saveCareer } from './ui/save.ts';
import { renderTitle } from './ui/title.ts';
import { loadRecorded } from './voice/player.ts';
import { renderOffice } from './ui/office-screen.ts';

// Which lines have a recording (play buttons appear once this arrives).
void loadRecorded();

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
const reviewScene = (path: CareerPath) => (r: Review, late: boolean) => {
  const ids = SCENES.reviews[path]?.[String(r.stage)]?.[late ? 'late' : r.promoted ? 'promoted' : 'passed-over'] ?? [];
  return ids.flatMap((id) => SCENES.lines.filter((l) => l.id === id).map((l) => ({ speaker: l.speaker, text: l.text })));
};
const app = document.getElementById('app');

function title(): void {
  if (!app) return;
  const career = loadCareer();
  const t = tally(career);
  const prog = progress(career, CATALOG.plans(career));
  if (career.stage !== prog.stage) {
    career.stage = prog.stage;
    saveCareer(career);
  }
  const ALL = all(career.path);
  const savedCase = ALL.find((c) => loadRun(c.id) !== null);
  renderTitle(app, {
    recordLine: career.record.length ? `${t.wins} won · ${t.partials} partial · ${t.losses} lost · ${t.points} points` : '',
    onCareer: () => renderCareer(app, title, ALL),
    version: __GAME_VERSION__,
    path: career.path,
    // The path can change until the first case is started.
    paths: canChoosePath(career) ? ['defence', 'crown'] : null,
    onChoosePath: (p) => {
      if (choosePath(career, p)) saveCareer(career);
      title();
    },
    progress: prog,
    stageTitle: stageTitle(career.path),
    reviewScene: reviewScene(career.path),
    saved: savedCase ? { caseId: savedCase.id, title: savedCase.title } : null,
    onPlay: play,
    onDesk: desk,
    // Stage 3 on: pick one of two files; the colleague takes the other.
    onPickFile: (slotId, caseId) => {
      const slot = CATALOG.allSlots(career.path).find((x) => x.id === slotId);
      if (slot && pick(career, slot, caseId, newSeed())) saveCareer(career);
      title();
    },
    // Stage 3 on: the junior you mentor.
    mentor: mentorOf(career, FIRM) ?? null,
    juniors: canChooseMentor(career, prog.stage, FIRM) ? FIRM.juniors[career.path] : null,
    juniorLine: (id) => FIRM.lines.find((l) => l.id === id)?.text ?? '',
    onChooseMentor: (id) => {
      if (chooseMentor(career, id, FIRM)) saveCareer(career);
      title();
    },
    packs: CATALOG.packSections(career, prog.stage).filter((p) => p.cases.length),
  });
  window.scrollTo(0, 0);
}

function play(caseId: string, fresh: boolean): void {
  // A slot still waiting for a pick is chosen on the docket.
  if (caseId.startsWith('choice:')) return title();
  const career = loadCareer();
  const ALL = all(career.path);
  const c = ALL.find((x) => x.id === caseId);
  // What the judge, the rival and the firm remember from this career's earlier cases.
  if (app && c) new PlayScreen(app, c, title, fresh, memory(career, c, ALL));
}

/** A seed for the colleagues' results: made once per career, when the first file is picked. */
function newSeed(): string {
  return `${Date.now().toString(36)}-${Math.floor(Math.random() * 1e9).toString(36)}`;
}

/** The 3D office: the career's home (docs/HANDOFF.md section 6). */
function desk(): void {
  if (!app) return;
  const career = loadCareer();
  const prog = progress(career, CATALOG.plans(career));
  const ALL = all(career.path);
  const savedCase = ALL.find((c) => loadRun(c.id) !== null);
  renderOffice(app, {
    path: career.path,
    stage: prog.stage,
    record: career.record,
    mementos: career.record.map((e) => ALL.find((c) => c.id === e.caseId)?.memento ?? { id: e.memento, name: e.memento, description: '' }),
    next: prog.next ?? null,
    saved: savedCase ? { caseId: savedCase.id, title: savedCase.title } : null,
    onPlay: play,
    onCareer: () => renderCareer(app, desk, ALL),
    onBack: title,
  });
  window.scrollTo(0, 0);
}

// ?proof=1 opens the 3D pipeline test instead (loaded only when asked for).
if (app && new URLSearchParams(location.search).has('proof')) {
  void import('./render/proof.ts').then((m) => m.startProof(app));
} else {
  title();
}
