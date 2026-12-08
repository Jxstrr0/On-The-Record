// Moving to another screen (docs/SOUND.md, "Keeping up with quick taps").
// Whatever the last screen still had to say or play stops here: its voice
// line, the effects it had queued (the gallery's sob after a verdict, the
// stamp on the result) and its music sting. Room tones and music beds aren't
// touched: the new screen asks for its own and the engine crossfades.
//
// main.ts calls changeScreen as each screen opens. Opening the same screen
// again (the docket redrawing after a pick) changes nothing, so a line the
// player started there keeps playing.

import { cancelShots, stopSting } from './engine.ts';
import { stopVoice } from '../voice/player.ts';

let current = '';

/** The screen showing now (the last name given to changeScreen). */
export function screenNow(): string {
  return current;
}

/** A screen is opening: `name` says which ('home', 'docket', 'case', ...). */
export function changeScreen(name: string): void {
  if (name === current) return;
  current = name;
  stopVoice();
  cancelShots();
  stopSting();
}
