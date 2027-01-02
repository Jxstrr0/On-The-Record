// What a screen reader says by itself. Screens redraw their boxes as things
// happen, and a box that has only just been added to the page isn't read out
// reliably. So there is one quiet line that is always there, and whatever
// should be heard is written into it.

import { el } from './dom.ts';

let line: HTMLElement | null = null;
let last = '';

/** Have a screen reader say this, once it has finished what it's saying. */
export function announce(words: string): void {
  line ??= el('p', { class: 'sr-only', role: 'status', 'aria-live': 'polite' });
  if (!line.isConnected) document.body.append(line);
  // The same words twice running are still news ("Overruled."): a mark that isn't read makes them new.
  const text = words === last ? `${words}\u00a0` : words;
  last = text;
  const into = line;
  // A beat after the redraw, so the line is heard after the focus has moved.
  window.setTimeout(() => (into.textContent = text), 60);
}
