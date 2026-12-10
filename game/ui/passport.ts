// The Longlight Passport (https://longlight.games/passport), a studio piece.
//
// The Passport collects a small "stamp" from every Longlight game: its name,
// version and a few headline numbers. This builds On the Record's stamp from
// the career and keeps it in localStorage under `otr.passport` whenever the
// career saves (save.ts), so the bridge page (public/passport-stamp.html) can
// hand it to the Passport. The "Add to Longlight Passport" button on Credits
// sends the same stamp by link.
//
// Numbers only: never the firm name the player typed, a case's details or a
// seed. The stamp is not a save and not part of a backup: it is rebuilt from
// the career every time it saves. passportStamp.ts beside this file is the
// studio kit, copied in unchanged.

import { tally, type Career } from '../rules/career.ts';
import { ON_ITCH } from './on-itch.ts';
import { makeStamp, openPassport, passportSupported, saveStamp, type PassportStamp } from './passportStamp.ts';

const KEY = 'otr.passport';
let last = '';

/** The stamp for a career, or null before its first verdict. */
export function careerStamp(career: Career): PassportStamp | null {
  if (career.record.length === 0) return null;
  const t = tally(career);
  const chair = career.path === 'crown' ? 'Crown' : 'Defence';
  return makeStamp({
    game: 'ontherecord',
    ver: __GAME_VERSION__,
    headline: `${chair} career, stage ${career.stage}`,
    stats: [
      { id: 'cases', label: 'Cases on the record', value: career.record.length },
      { id: 'wins', label: 'Wins', value: t.wins },
      { id: 'partials', label: 'Partial wins', value: t.partials },
      { id: 'losses', label: 'Losses', value: t.losses },
      { id: 'points', label: 'Record points', value: Math.round(t.points) },
      { id: 'stage', label: 'Career stage', value: career.stage },
    ],
  });
}

/** After each save: keep the stamp for the bridge page, writing only when it changed. */
export function syncPassport(career: Career): void {
  try {
    const s = careerStamp(career);
    if (!s) return;
    const j = JSON.stringify(s);
    if (j !== last && saveStamp(KEY, s)) last = j;
  } catch {
    // The game plays on without a stamp.
  }
}

/** Can this browser open the Passport? */
// Not on itch: the zip has no bridge page, so no stamp could arrive (red-team round, 9 Dec 2026).
export const canOpenPassport = (): boolean => !ON_ITCH && passportSupported();

/** The Credits button: save the stamp, then open the Passport straight from
 *  the tap. False when there's nothing to send yet (no verdict). */
export function openCareerPassport(career: Career): boolean {
  const s = careerStamp(career);
  if (!s) return false;
  syncPassport(career);
  openPassport(s).catch(() => undefined);
  return true;
}
