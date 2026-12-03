// On the Record: the game's entry point.
// The title card leads into the text prototype of each path's cases.
// The 3D office and courtroom plug in here as they are built (see
// docs/STATUS.md).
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
import { docket } from './rules/docket.ts';
import type { CaseFile } from './rules/types.ts';
import { PlayScreen } from './ui/play.ts';
import { canChoosePath, choosePath, tally, type CareerPath } from './rules/career.ts';
import { renderCareer } from './ui/career.ts';
import { loadCareer, loadRun, saveCareer } from './ui/save.ts';
import { renderTitle } from './ui/title.ts';
import { renderOffice } from './ui/office-screen.ts';

/** Each path's cases, stage 1, in the order a career plays them. */
const PATHS: Record<CareerPath, CaseFile[]> = {
  defence: [case1, case2, case3, case4, case5, case6] as unknown as CaseFile[],
  crown: [crown1, crown2, crown3, crown4, crown5, crown6] as unknown as CaseFile[],
};
const ALL = [...PATHS.defence, ...PATHS.crown];
const app = document.getElementById('app');

function title(): void {
  if (!app) return;
  const career = loadCareer();
  const t = tally(career);
  const cases = PATHS[career.path];
  const savedCase = ALL.find((c) => loadRun(c.id) !== null);
  renderTitle(app, {
    recordLine: career.record.length ? `${t.wins} won · ${t.partials} partial · ${t.losses} lost · ${t.points} points` : '',
    onCareer: () => renderCareer(app, title),
    version: __GAME_VERSION__,
    path: career.path,
    // The path can change until the first case is started.
    paths: canChoosePath(career) && PATHS.crown.length > 0 ? ['defence', 'crown'] : null,
    onChoosePath: (p) => {
      if (choosePath(career, p)) saveCareer(career);
      title();
    },
    cases: docket(career, cases),
    saved: savedCase ? { caseId: savedCase.id, title: savedCase.title } : null,
    onPlay: (caseId, fresh) => play(caseId, fresh),
    onDesk: desk,
  });
  window.scrollTo(0, 0);
}

function play(caseId: string, fresh: boolean): void {
  const c = ALL.find((x) => x.id === caseId);
  if (app && c) new PlayScreen(app, c, title, fresh);
}

/** The 3D office: the career's home (docs/HANDOFF.md section 6). */
function desk(): void {
  if (!app) return;
  const career = loadCareer();
  const savedCase = ALL.find((c) => loadRun(c.id) !== null);
  renderOffice(app, {
    path: career.path,
    record: career.record,
    cases: docket(career, PATHS[career.path]),
    saved: savedCase ? { caseId: savedCase.id, title: savedCase.title } : null,
    onPlay: play,
    onCareer: () => renderCareer(app, desk),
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
