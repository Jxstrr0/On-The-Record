// The game's own dialogs, over any screen: a yes-or-no question (in place of
// the browser's grey pop-up) and the shell the game menu uses. Built on the
// browser's <dialog>, which keeps the keyboard inside it, closes on Escape
// and gives the focus back where it was.

import { el } from './dom.ts';

export interface Question {
  title: string;
  /** What happens if they say yes, in a sentence or two. */
  text?: string;
  /** The button that does it, as a verb ("Take the deal"). */
  yes: string;
  /** The button that doesn't. */
  no?: string;
}

/** Show a dialog until it's closed; `done` gets what it was closed with. */
export function showDialog(dialog: HTMLDialogElement, done: (answer: string) => void): void {
  document.body.append(dialog);
  // A tap on the darkness around it closes it, like Escape.
  let downOutside = false;
  dialog.addEventListener('pointerdown', (e) => (downOutside = e.target === dialog));
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog && downOutside) dialog.close();
  });
  dialog.addEventListener('close', () => {
    dialog.remove();
    done(dialog.returnValue);
  });
  dialog.showModal();
}

/** Ask before something that can't be undone. True only for the button that says so. */
export function ask(q: Question): Promise<boolean> {
  return new Promise((resolve) => {
    const yes = el('button', { class: 'btn btn--primary', type: 'button' }, q.yes);
    const no = el('button', { class: 'btn', type: 'button', autofocus: true }, q.no ?? 'Cancel');
    const dialog = el(
      'dialog',
      { class: 'gdialog', 'aria-labelledby': 'ask-title', ...(q.text ? { 'aria-describedby': 'ask-text' } : {}) },
      el(
        'div',
        { class: 'gdialog__in' },
        el('h2', { class: 'gdialog__title', id: 'ask-title' }, q.title),
        q.text ? el('p', { class: 'gdialog__text', id: 'ask-text' }, q.text) : null,
        el('div', { class: 'gdialog__row' }, yes, no),
      ),
    );
    yes.addEventListener('click', () => dialog.close('yes'));
    no.addEventListener('click', () => dialog.close());
    showDialog(dialog, (answer) => resolve(answer === 'yes'));
  });
}
