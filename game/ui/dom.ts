// Tiny helper for building DOM nodes without a framework.
// el('p', { class: 'x' }, 'text', child) -> <p class="x">text…</p>

import { lessMotion } from '../settings.ts';

type Child = Node | string | null | undefined | false;

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | boolean | undefined> = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) {
    if (value === undefined || value === false) continue;
    node.setAttribute(name, value === true ? '' : value);
  }
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child);
  }
  return node;
}

/** New words ease in rather than snap. */
export function fadeIn(node: HTMLElement): void {
  if (!lessMotion()) node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
}

/** Nothing has the keyboard: what did is gone from the page, or hidden. */
export function adrift(): boolean {
  const on = document.activeElement;
  return !on || on === document.body || !on.getClientRects().length;
}

/** The screen last arrived at. */
let here = '';

/**
 * A screen has been drawn. A new one's panels fade in over the room (style.css,
 * .arrive), the page is titled after it, and the focus goes to its heading, so a
 * screen reader says where you are and the keyboard starts from the top.
 * Drawing the same one again changes none of that (keepFocus).
 * `fade` false: the screen comes in its own way.
 */
export function arrive(screen: Element | null, name: string, fade = true): void {
  const fresh = name !== here;
  here = name;
  if (!fresh || !screen) return;
  if (fade) screen.classList.add('arrive');
  const h = screen.querySelector<HTMLElement>('h1');
  const title = (h ?? screen).getAttribute('aria-label') ?? h?.textContent ?? '';
  document.title = title && title !== 'On the Record' ? `${title} · On the Record` : 'On the Record · Longlight Interactive';
  // Something on the new screen already took the focus on purpose.
  if (!h || !adrift()) return;
  h.tabIndex = -1;
  h.focus({ preventScroll: true });
}

/** What a control is called and what kind it is: enough to know it again after a redraw. */
const mark = (n: Element): string => `${n.tagName}|${n.getAttribute('role') ?? ''}|${n.getAttribute('aria-label') ?? n.textContent ?? ''}`;

/**
 * Redraw part of the page without losing the player's place: the button that
 * had the focus gets it back, by its name; if its words changed with the press
 * ("Close (2 arguments)"), the one now in its place. A screen that puts the
 * focus somewhere itself keeps its choice.
 */
export function keepFocus(root: HTMLElement, draw: () => void): void {
  const was = document.activeElement;
  const all = (): HTMLElement[] => [...root.querySelectorAll<HTMLElement>('button, a[href], input, select, textarea, summary')];
  const at = was && root.contains(was) ? all().indexOf(was as HTMLElement) : -1;
  const name = was ? mark(was) : '';
  const kind = was?.classList[0];
  draw();
  if (at < 0 || !adrift()) return;
  const now = all();
  // Taken out of the page and put back, it is still the same button; otherwise its new copy.
  const same = now.find((n) => n === was) ?? now.find((n) => mark(n) === name) ?? (now[at]?.classList[0] === kind ? now[at] : undefined);
  same?.focus({ preventScroll: true });
}

/** Run `go` now, or once the player is back if the tab is hidden or the phone locked, so no scene plays on without them. */
export function whenSeen(go: () => void): void {
  if (!document.hidden) return go();
  const back = (): void => {
    if (document.hidden) return;
    document.removeEventListener('visibilitychange', back);
    go();
  };
  document.addEventListener('visibilitychange', back);
}
