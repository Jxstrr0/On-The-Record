// The Longlight Supporter line: a studio piece, shown in Credits and at the
// foot of the home screen. A Supporter sees a small "Longlight Supporter"
// badge and a thank-you; everyone else sees a quiet sign-in link in Credits
// (the home foot dropped it in 1.6.0.0). Everyone
// sees "Thanks to everyone who supports Longlight." in Credits.
//
// One self-contained element, so it can move to another screen without
// changes: every copy on the page refreshes itself when the answer changes
// (game/ui/supporter.ts). Built with el(), never innerHTML.

import { el } from './dom.ts';
import { ON_ITCH } from './on-itch.ts';
import { isSupporter, onSupporter, SIGN_IN_URL } from './supporter.ts';

/** What the line says, by where it sits: the home foot shows the badge or the sign-in link, no thanks line. */
type Where = 'credits' | 'foot';

function fill(box: HTMLElement): void {
  const where = box.dataset.supporterLine as Where;
  const parts: HTMLElement[] = [];
  if (isSupporter()) {
    parts.push(el('span', { class: 'supporter__badge' }, el('span', { class: 'supporter__sun', 'aria-hidden': 'true' }), 'Longlight Supporter'));
    if (where === 'credits') parts.push(el('span', { class: 'supporter__note' }, 'Thank you for supporting Longlight.'));
  } else if (where === 'credits' && !ON_ITCH) {
    // The quiet sign-in link, in Credits (1.6.0.0: no longer at the home foot, to keep the start screen slim).
    parts.push(el('a', { class: 'supporter__signin', href: SIGN_IN_URL, target: '_blank', rel: 'noopener' }, 'Longlight Supporter? Sign in'));
  }
  if (where === 'credits') parts.push(el('span', { class: 'supporter__thanks' }, 'Thanks to everyone who supports Longlight.'));
  box.replaceChildren(...parts);
  box.hidden = parts.length === 0;
}

/** A Supporter line for Credits or the home screen's foot. */
export function supporterLine(where: Where): HTMLElement {
  const box = el('p', { class: `supporter supporter--${where}`, 'data-supporter-line': where });
  fill(box);
  return box;
}

onSupporter(() => {
  for (const box of document.querySelectorAll<HTMLElement>('[data-supporter-line]')) fill(box);
});
