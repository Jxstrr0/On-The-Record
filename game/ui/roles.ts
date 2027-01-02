// Who people are: every cast member has a written role in the case file
// ("Provincial Court judge", "the accused, 26, car wash attendant"). The
// screens show it under the name the first time someone speaks in a scene
// or a trial, on "Call a witness" buttons, and in a "Who's who" list
// (player experience suggestion 4: say what the buttons do, and show
// everyone's role).

import { el } from './dom.ts';
import type { CaseFile } from '../rules/types.ts';

/** A cast member's role as the screen shows it, with a capital first letter.
 *  Empty for the player (the role is their own) and for anyone not in the cast. */
export function roleOf(c: CaseFile, id: string): string {
  if (!id || id === c.counsel.player || id === 'player') return '';
  const role = c.cast.find((m) => m.id === id)?.role?.trim() ?? '';
  return role ? `${role.charAt(0).toUpperCase()}${role.slice(1)}` : '';
}

/** Who is charged in a criminal file, by cast id: their written role starts
 *  "the accused". Falls back to whoever the file opens with. */
export function accusedOf(c: Pick<CaseFile, 'cast' | 'intake'>): string {
  return c.cast.find((m) => /^the accused(,|$)/.test(m.role?.trim() ?? ''))?.id ?? c.intake.client;
}

/**
 * "Who's who": the people given, in the case file's cast order, each with
 * their role. Only people the player has met or will meet in court are
 * passed in, so the list never names someone the investigation hasn't
 * turned up yet.
 */
export function whosWho(c: CaseFile, ids: Iterable<string>, name: (id: string) => string): HTMLElement | null {
  const want = new Set(ids);
  const people = c.cast.filter((m) => want.has(m.id) && roleOf(c, m.id));
  if (!people.length) return null;
  return el(
    'section',
    { class: 'whos', 'aria-label': "Who's who" },
    el('h3', { class: 'drawer__h' }, "Who's who"),
    el('dl', { class: 'whos__list' }, ...people.flatMap((m) => [el('dt', {}, name(m.id)), el('dd', {}, roleOf(c, m.id))])),
  );
}
