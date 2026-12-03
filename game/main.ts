// On the Record: the game's entry point.
// The title card leads into the text prototype of case 1. The 3D office and
// courtroom plug in here as they are built (see docs/STATUS.md).
import caseData from '../cases/d1-01-porch-light/case.json';
import type { CaseFile } from './rules/types.ts';
import { PlayScreen } from './ui/play.ts';
import { loadRun } from './ui/save.ts';
import { renderTitle } from './ui/title.ts';

const CASE = caseData as unknown as CaseFile;
const app = document.getElementById('app');

function title(): void {
  if (!app) return;
  renderTitle(app, {
    version: __GAME_VERSION__,
    caseTitle: CASE.title,
    hasSave: loadRun(CASE.id) !== null,
    onPlay: (fresh) => new PlayScreen(app, CASE, title, fresh),
  });
  window.scrollTo(0, 0);
}

// ?proof=1 opens the 3D pipeline test instead (loaded only when asked for).
if (app && new URLSearchParams(location.search).has('proof')) {
  void import('./render/proof.ts').then((m) => m.startProof(app));
} else {
  title();
}
