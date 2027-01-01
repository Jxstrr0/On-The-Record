// The game menu: one button in the top bar of every screen past the start
// screen, so sound, text size, pace and the rest can change without leaving a
// case. In court the trial waits while it's open (CourtStage.pause).

import { showDialog } from './dialog.ts';
import { el } from './dom.ts';
import { openFeedback } from './feedback.ts';
import { KEY_HELP } from './keys.ts';
import { refreshScene } from './scene.ts';
import { displayFold, fold, oneFoldOpen, soundFold } from './settings-panel.ts';

export interface GameMenu {
  /** Where the player is, for the title and the Feedback form ("R. v. Dupuis · Trial"). */
  where: () => string;
  /** How this screen is played, in a few short lines. */
  help: string[];
  /** The way out, and what it means for their place. */
  leave: { label: string; note: string; go: () => void };
  /** 3D scenes was switched: the court turns its own room on or off; anywhere else the set is drawn again. */
  on3d?: (on: boolean) => boolean;
  /** Opened (true) and closed (false). */
  onOpen?: (open: boolean) => void;
}

function openMenu(m: GameMenu): void {
  const item = (label: string, cls: string, go?: () => void): HTMLButtonElement => {
    const b = el('button', { class: cls, type: 'button' }, label);
    b.addEventListener('click', () => {
      after = go;
      dialog.close();
    });
    return b;
  };
  /** What to do once the menu is closed. */
  let after: (() => void) | undefined;
  const resume = item('Resume', 'btn btn--primary');
  resume.autofocus = true;
  const where = m.where();
  const dialog = el(
    'dialog',
    { class: 'gdialog gmenu', 'aria-labelledby': 'menu-title' },
    el(
      'div',
      { class: 'gdialog__in' },
      el('h2', { class: 'gdialog__title', id: 'menu-title' }, 'Menu'),
      el('p', { class: 'gdialog__text' }, where),
      resume,
      fold(
        'how',
        'How to play',
        () => '',
        el('ul', { class: 'gmenu__help' }, ...m.help.map((h) => el('li', {}, h))),
        el('dl', { class: 'gmenu__keys' }, ...KEY_HELP.map(([k, what]) => el('div', {}, el('dt', {}, k), el('dd', {}, what)))),
      ),
      soundFold(),
      displayFold((on) => {
        if (!m.on3d?.(on)) refreshScene();
      }),
      el('div', { class: 'gdialog__row' }, item(m.leave.label, 'btn', m.leave.go), item('Feedback', 'btn', () => openFeedback(where))),
      el('p', { class: 'gdialog__text gmenu__note' }, m.leave.note),
    ),
  );
  oneFoldOpen(dialog);
  m.onOpen?.(true);
  showDialog(dialog, () => {
    m.onOpen?.(false);
    after?.();
  });
}

/** The top bar's menu button. */
export function gameMenuButton(m: GameMenu): HTMLButtonElement {
  const b = el('button', { class: 'hud__menu', type: 'button', 'aria-label': 'Menu', 'aria-haspopup': 'dialog', title: 'Menu' }, el('i', {}), el('i', {}), el('i', {}));
  b.addEventListener('click', () => openMenu(m));
  return b;
}
