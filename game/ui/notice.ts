// A plain bar across the top of any screen, for the rare thing the player has
// to know wherever they are (their progress isn't being kept). It stays until
// they close it.

import { el } from './dom.ts';

export function notice(words: string): void {
  const ok = el('button', { class: 'btn btn--small', type: 'button' }, 'OK');
  const bar = el('div', { class: 'notice', role: 'alert' }, el('p', {}, words), ok);
  ok.addEventListener('click', () => bar.remove());
  document.body.append(bar);
}
