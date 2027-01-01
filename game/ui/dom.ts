// Tiny helper for building DOM nodes without a framework.
// el('p', { class: 'x' }, 'text', child) -> <p class="x">text…</p>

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

const still = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** New words ease in rather than snap. */
export function fadeIn(node: HTMLElement): void {
  if (!still()) node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
}

/** The screen last arrived at. */
let here = '';

/** A new screen's panels fade in over the room; drawing the same one again doesn't (style.css, .arrive). */
export function arrive(screen: Element | null, name: string): void {
  if (name !== here) screen?.classList.add('arrive');
  here = name;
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
