// The "why support" lines (Kelbo, 8 December 2026): three short, quiet lines
// that say why someone might back Longlight, each a link to the studio's tip
// page. A studio piece, never pushy:
//
//   title  the start screen's foot
//   menu   the foot of Settings (the game's menu), in place of the bare
//          Support Longlight link
//   win    the verdict after a won case, at most once a visit
//
// A Longlight Supporter never sees them (game/ui/supporter.ts): the title line
// hides, and the menu and win lines go back to the plain Support Longlight
// link they replaced. Every copy on the page refreshes itself when the answer
// changes. Built with el(), never innerHTML. Nothing is stored.

import { el } from './dom.ts';
import { isSupporter, onSupporter } from './supporter.ts';

export const SUPPORT_URL = 'https://longlight.games/support.html';

export type WhyWhere = 'title' | 'menu' | 'win';

/** Each line in three parts: before, the underlined words, after. */
const LINES: Record<WhyWhere, [string, string, string]> = {
  title: ['Longlight is one person on the prairies. ', 'Supporters keep the lights on', ', and get 6 more games.'],
  menu: ['Enjoying this? ', 'Supporters fund the next update', ', plus a little extra in every game.'],
  win: ['Nice run! If this game gave you a good break, you can ', 'back it here', '.'],
};

function fill(a: HTMLElement): void {
  const where = a.dataset.why as WhyWhere;
  const plain = a.dataset.plain ?? '';
  if (!isSupporter()) {
    const [before, mid, after] = LINES[where];
    a.classList.add('why');
    // One span, so a flex link keeps the sentence in one piece.
    a.replaceChildren(el('span', {}, before, el('u', {}, mid), after));
    a.hidden = false;
  } else if (plain) {
    // A Supporter: the plain link this line stands in for.
    a.classList.remove('why');
    a.replaceChildren(plain);
    a.hidden = false;
  } else {
    a.replaceChildren();
    a.hidden = true;
  }
}

/**
 * A why-support line as a link to the tip page. `plain` is what a Supporter
 * sees in its place (empty: nothing at all); `cls` the link's own classes.
 */
export function whySupport(where: WhyWhere, cls: string, plain = ''): HTMLElement {
  const a = el('a', { class: cls, href: SUPPORT_URL, target: '_blank', rel: 'noopener', 'data-why': where, 'data-plain': plain });
  fill(a);
  return a;
}

let winShown = false;

/** True once a visit, after a win, when the player isn't a Supporter: the win line's turn. */
export function takeWinLine(): boolean {
  if (winShown || isSupporter()) return false;
  winShown = true;
  return true;
}

onSupporter(() => {
  for (const a of document.querySelectorAll<HTMLElement>('[data-why]')) fill(a);
});
