// Playing with a keyboard (PCs, and tablets with one). The keys press the
// buttons already on screen, so a screen needs nothing but the marks below:
//
//   Space, Enter, →   the next line (or the button that ends the scene)
//   ←                 the line before
//   1 to 9            the choices, in order (numbered() marks them)
//   Enter             confirm what's picked
//   R, B, L, O        a button marked data-hotkey (the trial's drawers, Object)
//   Escape            close a drawer, or open the game menu
//
// A key pressed on a focused button or in a text box stays the browser's.

/** For the game menu's "How to play". */
export const KEY_HELP: [string, string][] = [
  ['Space or →', 'Next line'],
  ['←', 'Back a line (office scenes)'],
  ['1 to 9', 'Pick a choice'],
  ['Enter', 'Confirm'],
  ['R · B · L', 'On the record, Board, Log'],
  ['O', 'Object'],
  ['Esc', 'Close, or this menu'],
];

/** Mark these buttons 1 to 9, in order; the number shows where there's a mouse (style.css). */
export function numbered(buttons: Iterable<Element>): void {
  let n = 0;
  for (const b of buttons) if (++n <= 9) (b as HTMLElement).dataset.key = String(n);
}

/** What Space and → press: the talk's Next, or what ends it. */
const NEXT = '.say__next, .say__actions button:not(.say__back), .say > .btn--primary';
/** What Enter presses after those: the button that confirms. An "are you sure" sheet needs its own button. */
const CONFIRM = '.moves__foot .btn--primary, .moves__list > .btn--primary, .chambers__now .btn--primary, .sheet:not([role="alertdialog"]) .btn--primary';

function press(selector: string): boolean {
  const b = [...document.querySelectorAll<HTMLButtonElement>(selector)].find((x) => !x.disabled && x.getClientRects().length > 0);
  b?.click();
  return !!b;
}

/** A line can bring its moves under the same key: a beat before Enter confirms one. */
const SETTLE_MS = 350;
let nextAt = 0;

/** What a key does, pressing its button; false when there's nothing for it. */
function act(key: string): boolean {
  if (key === ' ' || key === 'ArrowRight' || key === 'Enter') {
    if (press(NEXT)) {
      nextAt = performance.now();
      return true;
    }
    return key === 'Enter' && performance.now() - nextAt > SETTLE_MS && press(CONFIRM);
  }
  if (key === 'ArrowLeft') return press('.say__back');
  if (key === 'Escape') return press('.drawer .drawer__close') || press('.hud__menu');
  if (/^[1-9]$/.test(key)) return press(`[data-key="${key}"]`);
  if (/^[a-z]$/i.test(key)) return press(`[data-hotkey="${key.toLowerCase()}"]`);
  return false;
}

/** Arrows (and Home, End) along a row of tabs or a set of choices, picking as they go, the way a screen reader says they will. */
function along(on: Element | null, key: string): boolean {
  const row = on?.closest('[role="tablist"], [role="radiogroup"]');
  if (!row) return false;
  const all = [...row.querySelectorAll<HTMLElement>('[role="tab"], [role="radio"]')].filter((b) => !(b as HTMLButtonElement).disabled);
  const at = all.indexOf(on as HTMLElement);
  const to = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: all.length - 1 }[key];
  if (at < 0 || to === undefined) return false;
  const b = all[(to + all.length) % all.length];
  // Picking one redraws the screen, which gives the focus to its new copy (keepFocus).
  b?.focus();
  b?.click();
  return true;
}

export function startKeys(): void {
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const on = e.target instanceof Element ? e.target : null;
    if (on?.closest('input, textarea, select')) return;
    // Inside a row of tabs or choices the arrows move along it.
    if (along(on, e.key)) return e.preventDefault();
    if (document.querySelector('dialog[open]')) return;
    // A focused button (or fold) answers Space and Enter itself.
    if ((e.key === ' ' || e.key === 'Enter') && on?.closest('button, a, summary')) return;
    if (act(e.key)) e.preventDefault();
  });
}
