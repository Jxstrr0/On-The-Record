// "No connection": a small line when the phone loses its signal, so a missing
// voice or a plain backdrop has a reason. What has loaded keeps working, and
// it goes away by itself, at the latest when the connection is back.

import { el } from './dom.ts';

/** A signal that blinks isn't worth a word. */
const BLINK_MS = 2500;
/** Long enough to read, then out of the way. */
const SHOWS_MS = 12_000;

export function watchConnection(): void {
  let note: HTMLElement | null = null;
  let timer = 0;
  const gone = (): void => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (navigator.onLine || note) return;
      const ok = el('button', { class: 'offline__close', type: 'button', 'aria-label': 'Close' }, '×');
      note = el('div', { class: 'offline', role: 'status' }, el('span', {}, 'No connection. You can keep playing: voices and rooms come back with it.'), ok);
      ok.addEventListener('click', () => note?.remove());
      document.body.append(note);
      window.setTimeout(() => note?.remove(), SHOWS_MS);
    }, BLINK_MS);
  };
  const back = (): void => {
    window.clearTimeout(timer);
    note?.remove();
    note = null;
  };
  window.addEventListener('offline', gone);
  window.addEventListener('online', back);
}
