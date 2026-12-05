// Opening a case file. Each case's full file is its own small download
// (game/cases.ts), fetched when the case is opened. Usually it is there in a
// blink; on a slow connection a quiet "Opening the file…" shows, and if the
// download fails the player can try again or go back. A second failure
// usually means a newer version of the game replaced the file, so the button
// then reloads the game (the career is saved on the device).

import { el } from './dom.ts';

/** How long a download may take before the "Opening" note shows, in ms. */
const QUIET_MS = 250;

export function opening<T>(load: () => Promise<T>, then: (value: T) => void, back: () => void): void {
  let note: HTMLElement | null = null;
  let tries = 0;
  const close = (): void => {
    note?.remove();
    note = null;
  };
  const show = (...children: (Node | string)[]): void => {
    note ??= document.body.appendChild(el('div', { class: 'opening', role: 'status', 'aria-live': 'polite' }));
    note.replaceChildren(...children);
  };
  const attempt = (): void => {
    tries++;
    const timer = window.setTimeout(() => show(el('p', { class: 'opening__text' }, 'Opening the file…')), QUIET_MS);
    load().then(
      (value) => {
        window.clearTimeout(timer);
        close();
        then(value);
      },
      () => {
        window.clearTimeout(timer);
        const again = tries < 2
          ? el('button', { class: 'btn btn--primary', type: 'button' }, 'Try again')
          : el('button', { class: 'btn btn--primary', type: 'button' }, 'Reload the game');
        again.addEventListener('click', () => (tries < 2 ? attempt() : location.reload()));
        const leave = el('button', { class: 'btn', type: 'button' }, 'Back');
        leave.addEventListener('click', () => {
          close();
          back();
        });
        show(
          el('p', { class: 'opening__text' }, tries < 2 ? 'The file didn’t load. Check your connection and try again.' : 'The file still didn’t load. The game may have been updated: reload it to carry on. Your career is saved.'),
          el('div', { class: 'opening__actions' }, again, leave),
        );
        again.focus();
      },
    );
  };
  attempt();
}
