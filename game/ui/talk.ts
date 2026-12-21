// Subtitles: a scene's lines one at a time in a box over the 3D room, like
// a visual novel, instead of a long log. A nameplate with who's speaking,
// the line, its recorded voice (when there is one), and Next. "All lines"
// opens the whole scene as a list in the same box, for anyone who'd rather
// read it at once (and for screen readers, which also hear each new line).
//
// Used by the case screens on the set (game/ui/play.ts).

import { el } from './dom.ts';
import { voiceButton } from '../voice/player.ts';
import { settings } from '../settings.ts';

export interface TalkLine {
  /** Display name ("You" for the player). */
  speaker: string;
  /** Cast id, for the voice. */
  who: string;
  text: string;
  /** Line id, for the voice. */
  lineId?: string;
  /** Who they are ("Provincial Court judge"), shown under the name on their
   *  first line of the scene (game/ui/roles.ts). */
  role?: string;
}

export interface TalkOptions {
  /** The player's cast id (their own lines are silent). */
  playerId: string;
  /** Shown in place of Next on the last line (and after "All lines"). */
  done: HTMLElement;
  /** Start on this line (to come back to the same place after a redraw). */
  start?: number;
  /** Called with the line now showing, so a redraw can come back to it. */
  onLine?: (index: number) => void;
  /** Called when the whole scene opens as a list. */
  onList?: () => void;
  /** Try to say a line again some other way than its recording alone (the
   *  person in the room says it); false plays the recording as usual. */
  replay?: () => boolean;
}

export function subtitles(lines: TalkLine[], opts: TalkOptions): HTMLElement {
  let at = Math.min(Math.max(0, opts.start ?? 0), Math.max(0, lines.length - 1));
  // "All lines" is remembered from scene to scene (playtest round 1).
  let all = settings.allLines;

  const plate = el('span', { class: 'say__name' });
  const role = el('p', { class: 'say__role' });
  const text = el('p', { class: 'say__text', 'aria-live': 'polite' });
  const voice = el('span', { class: 'say__voice' });
  const count = el('span', { class: 'say__count' });
  const list = el('ol', { class: 'say__all' });
  const next = el('button', { class: 'say__next', type: 'button' }, 'Next ›');
  const toggle = el('button', { class: 'say__tool', type: 'button', 'aria-pressed': 'false' }, 'All lines');
  const actions = el('div', { class: 'say__actions' });
  const box = el(
    'section',
    { class: 'say glass', 'aria-label': 'Conversation' },
    plate,
    role,
    text,
    list,
    el('div', { class: 'say__bar' }, voice, toggle, count, actions),
  );

  const draw = () => {
    const last = at >= lines.length - 1;
    box.classList.toggle('say--all', all);
    toggle.setAttribute('aria-pressed', all ? 'true' : 'false');
    toggle.textContent = all ? 'One at a time' : 'All lines';
    if (all) {
      plate.textContent = '';
      role.textContent = '';
      text.textContent = '';
      voice.replaceChildren();
      count.textContent = '';
      list.replaceChildren(
        ...lines.map((l) =>
          el('li', {}, el('b', {}, `${l.speaker}: `), l.role ? el('span', { class: 'say__all-role' }, `(${l.role}) `) : '', l.text, voiceButton(l.lineId, l.who, opts.playerId)),
        ),
      );
      actions.replaceChildren(opts.done);
      opts.onList?.();
      return;
    }
    list.replaceChildren();
    const l = lines[at];
    plate.textContent = l?.speaker ?? '';
    plate.classList.toggle('say__name--me', l?.who === opts.playerId);
    role.textContent = l?.role ?? '';
    text.textContent = l?.text ?? '';
    const v = l ? voiceButton(l.lineId, l.who, opts.playerId, opts.replay) : null;
    voice.replaceChildren(...(v ? [v] : []));
    count.textContent = lines.length > 1 ? `${at + 1} / ${lines.length}` : '';
    actions.replaceChildren(last ? opts.done : next);
    opts.onLine?.(at);
  };

  const advance = () => {
    if (at < lines.length - 1) {
      at++;
      draw();
      // Keep the keyboard on Next (it was replaced when the last line came up).
      if (document.activeElement === document.body || !box.contains(document.activeElement)) return;
      (at < lines.length - 1 ? next : opts.done).focus();
    }
  };
  next.addEventListener('click', advance);
  // Tapping the line itself moves on too, like turning a page.
  text.addEventListener('click', advance);
  toggle.addEventListener('click', () => {
    all = !all;
    settings.allLines = all;
    draw();
  });
  if (lines.length === 0) box.hidden = true;
  draw();
  return box;
}
