// On the Record: the game's entry point.
// For now it shows the title card. The text-only trial prototype and the
// 3D scenes plug in here as they are built (see docs/STATUS.md).
import { renderTitle } from './ui/title.ts';

const app = document.getElementById('app');
if (app) renderTitle(app, __GAME_VERSION__);
