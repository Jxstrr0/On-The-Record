// On the Record: the game's entry point.
// The title card leads into the text prototype of the defence path's cases.
// The 3D office and courtroom plug in here as they are built (see
// docs/STATUS.md).
import case1 from '../cases/d1-01-porch-light/case.json';
import case2 from '../cases/d1-02-bottom-rack/case.json';
import case3 from '../cases/d1-03-last-call/case.json';
import case4 from '../cases/d1-04-cold-snap/case.json';
import case5 from '../cases/d1-05-warm-car/case.json';
import case6 from '../cases/d1-06-one-photo/case.json';
import { docket } from './rules/docket.ts';
import type { CaseFile } from './rules/types.ts';
import { PlayScreen } from './ui/play.ts';
import { tally } from './rules/career.ts';
import { renderCareer } from './ui/career.ts';
import { loadCareer, loadRun } from './ui/save.ts';
import { renderTitle } from './ui/title.ts';

/** The defence path, stage 1, in the order a career plays it. */
const CASES = [case1, case2, case3, case4, case5, case6] as unknown as CaseFile[];
const app = document.getElementById('app');

function title(): void {
  if (!app) return;
  const career = loadCareer();
  const t = tally(career);
  const savedCase = CASES.find((c) => loadRun(c.id) !== null);
  renderTitle(app, {
    recordLine: career.record.length ? `${t.wins} won · ${t.partials} partial · ${t.losses} lost · ${t.points} points` : '',
    onCareer: () => renderCareer(app, title),
    version: __GAME_VERSION__,
    cases: docket(career, CASES),
    saved: savedCase ? { caseId: savedCase.id, title: savedCase.title } : null,
    onPlay: (caseId, fresh) => {
      const c = CASES.find((x) => x.id === caseId);
      if (c) new PlayScreen(app, c, title, fresh);
    },
  });
  window.scrollTo(0, 0);
}

// ?proof=1 opens the 3D pipeline test instead (loaded only when asked for).
if (app && new URLSearchParams(location.search).has('proof')) {
  void import('./render/proof.ts').then((m) => m.startProof(app));
} else {
  title();
}
