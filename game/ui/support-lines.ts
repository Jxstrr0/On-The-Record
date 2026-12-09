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
import { ON_ITCH } from './on-itch.ts';
import { isSupporter, onSupporter } from './supporter.ts';

export const SUPPORT_URL = 'https://longlight.games/support.html';

export type WhyWhere = 'title' | 'menu' | 'win';

/** Each line in three parts: before, the underlined words, after. */
const LINES: Record<WhyWhere, [string, string, string]> = {
  title: ['One person on the prairies makes these games. ', 'Supporters keep the court in session', ' and get the games still on the workbench.'],
  menu: ['', 'Supporters pay for the next update', ' and get small extras in every game.'],
  win: ['Case closed. If that was a good break, ', 'you can back the game here', '.'],
};

function fill(a: HTMLElement): void {
  const where = a.dataset.why as WhyWhere;
  const plain = a.dataset.plain ?? '';
  if (ON_ITCH) {
    // The itch copy: itch's own Support button is beside the game.
    a.replaceChildren();
    a.hidden = true;
  } else if (!isSupporter()) {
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
