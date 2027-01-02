// "Your desk": the 3D office as a screen. The room fills it, with a row of
// buttons for the tappable objects over it (the same choices as tapping in the
// room, for anyone who'd rather not hunt), and a sheet that shows what the
// picked object holds: the docket on the case file, the record on the wall
// and shelf, the career on the laptop.
//
// Opened from the home screen and the docket.

import type { CareerPath, RecordEntry } from '../rules/career.ts';
import { entryName, isChoice, type DocketEntry } from '../rules/docket.ts';
import { NoGraphics, whenBack } from '../net.ts';
import { arrive, el, keepFocus } from './dom.ts';
import { showLoading } from './loading.ts';
import { gameMenuButton } from './game-menu.ts';
import { settings } from '../settings.ts';
import { setLoops, setMusic } from '../sound/engine.ts';
import { officeChatter } from '../sound/chatter.ts';
import { officeLoops, stageMusic, weatherOn } from '../sound/mix.ts';

type View = import('../render/office.ts').OfficeView;
type OfficeObject = import('../render/office.ts').OfficeObject;

export interface OfficeOptions {
  path: CareerPath;
  stage: number;
  /** The firm's name (stage 4, once the player has chosen one). */
  firm?: string | null;
  /** The staff hired so far (stage 4), by id: they sit at their desks. */
  staff?: string[];
  record: RecordEntry[];
  /** What clients left behind, one per finished case, in order. */
  mementos: { id: string; name: string; description: string }[];
  /** The next case to open, if any. */
  next: DocketEntry | null;
  saved: { caseId: string; title: string; appeal?: boolean } | null;
  onPlay: (caseId: string, fresh: boolean) => void;
  onCareer: () => void;
  onBack: () => void;
}

const OUTCOME_WORD = { win: 'won', partial: 'partial result', loss: 'lost' } as const;

/** Someone who calls the desk phone on each path. */
const CALLER: Record<CareerPath, { name: string; line: string }> = {
  defence: { name: 'Celeste Amadi', line: "New file on your desk. Read it twice before you call the client." },
  crown: { name: 'Fiona Crake', line: 'Disclosure first, then the witnesses. Your next file is on the desk.' },
};

/** Lets go of the desk drawn last. Another tab's save draws the desk again
 *  (REDRAW in main.ts) without a button being tapped, and each 3D room holds
 *  about 20 MB of pictures until it's let go. */
let closeLast = (): void => {};

export function renderOffice(root: HTMLElement, opts: OfficeOptions): void {
  closeLast();
  officeSound(opts.path, opts.stage);
  let view: View | null = null;
  // Keep what's tapped clear of the panels: above them on a phone, left of them on a PC.
  const lift = () => (window.innerHeight > window.innerWidth * 1.1 ? view?.setLift(0.17) : view?.setLift(0, 0.32));
  let left = false;
  let cancelRetry = (): void => {};
  const close = () => {
    left = true;
    cancelRetry();
    window.removeEventListener('resize', lift);
    view?.dispose();
    view = null;
  };
  closeLast = close;
  const back = el('button', { class: 'hud__back', type: 'button', 'aria-label': 'Back to the home screen' }, '‹');
  const leave = () => {
    close();
    opts.onBack();
  };
  back.addEventListener('click', leave);
  const menu = gameMenuButton({
    where: () => 'Your desk',
    help: ['Tap things in the room, or use the buttons: the case file opens your next case, the laptop holds your record and saves.', 'Keepsakes and verdicts collect here as your career goes on.'],
    leave: { label: 'Back to the start screen', note: 'Your career is saved as you play.', go: leave },
    on3d: () => {
      renderOffice(root, opts);
      return true;
    },
  });
  const stage = el('section', { class: 'office__stage', 'aria-label': 'Your desk' });
  const buttons = el('nav', { class: 'office__objects', 'aria-label': 'On your desk' });
  const sheet = el('section', { class: 'office__sheet glass', 'aria-live': 'polite' });

  root.replaceChildren(
    el(
      'div',
      { class: 'screen screen--set screen--office' },
      stage,
      el('header', { class: 'hud glass' }, back, el('div', { class: 'hud__title' }, el('h1', { class: 'hud__name' }, 'Your desk'), el('span', { class: 'hud__sub' }, `${opts.stage >= 4 ? opts.firm || 'Your firm' : opts.path === 'crown' ? 'Crown office' : 'Ostrander Bell LLP'}, stage ${opts.stage}`)), menu),
      el('div', { class: 'set__window', 'aria-hidden': 'true' }),
      buttons,
      sheet,
    ),
  );
  arrive(root.firstElementChild, 'desk');

  const show = (name: string) => {
    sheet.replaceChildren(...contentFor(name, opts, close));
    for (const b of buttons.querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.name === name ? 'true' : 'false');
  };

  const addButtons = (objects: Pick<OfficeObject, 'name' | 'label'>[]) => {
    buttons.replaceChildren(
      ...objects.map((o) => {
        const b = el('button', { class: 'chip glass', type: 'button', 'data-name': o.name, 'aria-pressed': 'false' }, o.label);
        b.addEventListener('click', () => {
          if (view) view.pick(o.name);
          else show(o.name);
        });
        return b;
      }),
    );
  };
  // The same choices work without the 3D view.
  addButtons(FALLBACK);
  show('casefile');

  // Where the panels leave the room showing: above the buttons on a phone, left of them on a PC.
  const open3d = () => {
    const b = buttons.getBoundingClientRect();
    const tall = b.left < 100;
    return { top: 70, bottom: tall ? b.top : window.innerHeight, left: 0, right: tall ? window.innerWidth : b.left };
  };
  const openRoom = async (tries: number): Promise<void> => {
    const room = officeRoom(opts.path, opts.stage);
    const loading = showLoading(stage, room, 'Opening the office…', open3d);
    try {
      const { OfficeView } = await import('../render/office.ts');
      const v = await OfficeView.open(import.meta.env.BASE_URL, room, { onProgress: loading.tell });
      if (left || !stage.isConnected) {
        v.dispose();
        return;
      }
      view = v;
      stage.append(v.el);
      lift();
      window.addEventListener('resize', lift);
      v.setRecord(
        opts.record.map((e) => ({ title: e.title, outcome: e.outcome, label: e.label.replace(/[.!]$/, ''), memento: e.memento })),
      );
      void v.setMementos(opts.mementos.map((m) => m.id));
      v.setSign(opts.firm ?? '');
      void v.setStaff(opts.staff ?? []);
      v.onPick = (o) => show(o.name);
      // The phone took the graphics back and never returned them: open the room again.
      v.onGone = () => {
        v.el.remove();
        v.dispose();
        view = null;
        void openRoom(0);
      };
      // A room that arrives late leaves the player's place as it was.
      const at = buttons.querySelector<HTMLElement>('[aria-pressed="true"]')?.dataset.name ?? 'casefile';
      keepFocus(buttons, () => addButtons(v.objects));
      keepFocus(sheet, () => show(at));
    } catch (e) {
      // The buttons and the sheet do everything the room does. Ask again once the connection is back.
      if (!left && !(e instanceof NoGraphics)) cancelRetry = whenBack(() => void openRoom(tries + 1), tries);
    } finally {
      loading.done();
    }
  };
  // "3D scenes" off in Settings: the buttons and sheet work on their own.
  if (settings.view3d) void openRoom(0);
}

/** Which baked office a career sits in: one room per stage, the Crown's
 *  dressing of the same room on the Crown path, until stage 4, when both
 *  paths run their own firm from the same top-floor suite. */
/** The office's hum, the weather on the glass and the stage's theme. */
export function officeSound(path: CareerPath, stage: number): void {
  setLoops(officeLoops(officeRoom(path, stage), weatherOn(new Date())));
  setMusic(stageMusic(stage));
  officeChatter(path, stage);
}

export function officeRoom(path: CareerPath, stage: number): string {
  if (stage >= 4) return 'office4';
  const room = stage === 3 ? 'office3' : stage === 2 ? 'office2' : 'office1';
  return path === 'crown' ? `${room}c` : room;
}

const FALLBACK = [
  { name: 'casefile', label: 'Case file' },
  { name: 'laptop', label: 'Laptop' },
  { name: 'phone', label: 'Phone' },
  { name: 'board', label: 'Case board' },
  { name: 'record', label: 'Record wall' },
  { name: 'shelf', label: 'Shelf' },
  { name: 'door', label: 'Door' },
];

function contentFor(name: string, opts: OfficeOptions, close: () => void): (Node | string)[] {
  const play = (caseId: string, fresh: boolean) => {
    close();
    opts.onPlay(caseId, fresh);
  };
  const button = (label: string, onClick: () => void, cls = 'btn') => {
    const b = el('button', { class: cls, type: 'button' }, label);
    b.addEventListener('click', onClick);
    return b;
  };
  const saved = opts.saved;
  const next = opts.next;
  switch (name) {
    case 'casefile':
    case 'board': {
      if (saved) {
        return [
          el('h2', { class: 'office__h' }, name === 'board' ? 'On the case board' : 'The file on your desk'),
          el('p', {}, saved.title),
          button(`Continue ${saved.title}`, () => play(saved.caseId, false), 'btn btn--primary'),
        ];
      }
      if (next) {
        return [
          el('h2', { class: 'office__h' }, 'The file on your desk'),
          el('p', {}, isChoice(next) ? `${entryName(next)}: two files to choose from` : `${entryName(next)}: ${next.title}`),
          button(isChoice(next) ? 'Choose your next file' : `Open ${entryName(next).toLowerCase()}: ${next.title}`, () => play(next.id, true), 'btn btn--primary'),
        ];
      }
      return [el('h2', { class: 'office__h' }, 'The file on your desk'), el('p', { class: 'muted' }, 'Your desk is clear. Every case of this career is on the record wall, and any of them can be played again from your docket.')];
    }
    case 'laptop':
      return [
        el('h2', { class: 'office__h' }, 'Your laptop'),
        el('p', { class: 'muted' }, 'Your record, save code and backup file.'),
        button('Open your career', () => {
          close();
          opts.onCareer();
        }),
      ];
    case 'phone': {
      const c = CALLER[opts.path];
      return [el('h2', { class: 'office__h' }, 'One voicemail'), el('p', {}, el('b', {}, `${c.name}: `), next || saved ? c.line : 'Nothing new. Enjoy the quiet while it lasts.')];
    }
    case 'shelf':
      return [
        // The Crown has no clients: its keepsakes come from colleagues, police and victims.
        el('h2', { class: 'office__h' }, opts.path === 'crown' ? 'What the cases left behind' : 'What clients left behind'),
        opts.mementos.length
          ? el('ul', { class: 'record' }, ...opts.mementos.map((m) => el('li', {}, el('strong', {}, m.name), ` · ${m.description}`)))
          : el('p', { class: 'muted' }, 'Empty for now. People leave things behind after a case, win or lose, and they end up here.'),
      ];
    case 'record': {
      const done = opts.record;
      return [
        el('h2', { class: 'office__h' }, 'Your record'),
        done.length
          ? el('ul', { class: 'record' }, ...done.map((e) => el('li', {}, el('strong', {}, e.title), ` · ${OUTCOME_WORD[e.outcome]}`)))
          : el('p', { class: 'muted' }, 'Nothing on the wall yet. Every verdict goes up here, win or lose.'),
      ];
    }
    case 'door':
      return saved
        ? [el('h2', { class: 'office__h' }, 'To court'), button(`Back to ${saved.title}`, () => play(saved.caseId, false), 'btn btn--primary')]
        : [el('h2', { class: 'office__h' }, 'To court'), el('p', { class: 'muted' }, 'No hearing today. Open a file first.')];
    default:
      return [];
  }
}
