// "Opening the courtroom": what shows while a 3D room downloads. The room's
// own colours, soft, in place of a dark screen, and a slim bar that says how
// far along it is. It waits a moment before it shows (style.css, .loading), so
// a room that opens at once never flashes it. The game never waits for it: the
// trial and the menus work as text meanwhile, so it isn't read out either.

import { el } from './dom.ts';
import stills from './room-stills.json';

/** The part of the screen the panels leave open, in pixels. */
export interface Open {
  top: number;
  bottom: number;
  left?: number;
  right?: number;
}

/** Less than this much room between the panels, in pixels: just the line at the top, no words. */
const TIGHT = 72;

/**
 * Put the loading bar and the room's colours in `host`. `open` says where the
 * panels leave space; the bar follows it as they change. Returns what to call
 * with each bit that arrives, and how to take the bar away.
 */
export function showLoading(host: HTMLElement, room: string, words: string, open: () => Open | null): { tell: (share: number) => void; done: () => void } {
  showStill(host, room);
  const fill = el('i', {});
  const bar = el('p', { class: 'loading', 'aria-hidden': 'true' }, el('span', { class: 'loading__words' }, words), el('span', { class: 'loading__track' }, fill));
  host.append(bar);
  const place = (): void => centre(bar, open(), 'loading--tight');
  const timer = window.setInterval(place, 300);
  requestAnimationFrame(place);
  return {
    tell: (share) => (fill.style.transform = `scaleX(${Math.max(0.03, Math.min(1, share))})`),
    done: () => {
      window.clearInterval(timer);
      bar.remove();
    },
  };
}

/** Centre a note in the part the panels leave open; `tight` marks it when there's hardly any. */
export function centre(note: HTMLElement, at: Open | null, tight: string): void {
  const squeezed = !at || at.bottom - at.top < TIGHT;
  note.classList.toggle(tight, squeezed);
  note.style.top = squeezed ? '' : `${(at.top + at.bottom) / 2}px`;
  note.style.left = squeezed || at.left === undefined || at.right === undefined ? '' : `${(at.left + at.right) / 2}px`;
}

/** The room's colours behind everything else in `host` (tools/room-stills.mjs): the room covers them once it's in. */
function showStill(host: HTMLElement, room: string): void {
  const src = (stills as Record<string, string>)[room];
  host.querySelector(':scope > .room-still')?.remove();
  if (!src) return;
  const still = el('i', { class: 'room-still' });
  still.style.backgroundImage = `url(${src})`;
  host.prepend(still);
}
