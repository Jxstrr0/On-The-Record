// "Your desk": the 3D office as a screen. The view on top, a row of buttons
// for the tappable objects underneath (the same choices as tapping in the
// room, for anyone who'd rather not hunt), and a sheet that shows what the
// picked object holds: the docket on the case file, the record on the wall
// and shelf, the career on the laptop.
//
// The title card stays the way in; this screen is opened from it.

import type { CareerPath, RecordEntry } from '../rules/career.ts';
import type { DocketEntry } from '../rules/docket.ts';
import { el } from './dom.ts';

type View = import('../render/office.ts').OfficeView;
type OfficeObject = import('../render/office.ts').OfficeObject;

export interface OfficeOptions {
  path: CareerPath;
  record: RecordEntry[];
  cases: DocketEntry[];
  saved: { caseId: string; title: string } | null;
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

export function renderOffice(root: HTMLElement, opts: OfficeOptions): void {
  let view: View | null = null;
  const close = () => {
    view?.dispose();
    view = null;
  };
  const back = el('button', { class: 'bar__back', type: 'button', 'aria-label': 'Back to the title' }, '‹');
  back.addEventListener('click', () => {
    close();
    opts.onBack();
  });
  const stage = el('section', { class: 'office__stage office__stage--loading', 'aria-label': 'Your desk' });
  const buttons = el('nav', { class: 'office__objects', 'aria-label': 'On your desk' });
  const sheet = el('section', { class: 'office__sheet', 'aria-live': 'polite' });

  root.replaceChildren(
    el(
      'div',
      { class: 'screen screen--office' },
      el('header', { class: 'bar' }, back, el('div', { class: 'bar__title' }, el('span', { class: 'bar__case' }, 'Your desk'), el('span', { class: 'bar__step' }, opts.path === 'crown' ? 'Crown office, stage 1' : 'Ostrander Bell LLP, stage 1'))),
      stage,
      buttons,
      sheet,
    ),
  );

  const show = (name: string) => {
    sheet.replaceChildren(...contentFor(name, opts, close));
    for (const b of buttons.querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.name === name ? 'true' : 'false');
  };

  const addButtons = (objects: Pick<OfficeObject, 'name' | 'label'>[]) => {
    buttons.replaceChildren(
      ...objects.map((o) => {
        const b = el('button', { class: 'chip', type: 'button', 'data-name': o.name, 'aria-pressed': 'false' }, o.label);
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

  void (async () => {
    try {
      const { OfficeView } = await import('../render/office.ts');
      const v = await OfficeView.open(import.meta.env.BASE_URL);
      if (!stage.isConnected) {
        v.dispose();
        return;
      }
      view = v;
      stage.append(v.el);
      v.setRecord(
        opts.record.map((e) => ({ title: e.title, outcome: e.outcome, label: e.label.replace(/[.!]$/, ''), memento: e.memento })),
      );
      v.onPick = (o) => show(o.name);
      addButtons(v.objects);
      show('casefile');
    } catch {
      stage.classList.add('office__stage--failed');
    } finally {
      stage.classList.remove('office__stage--loading');
    }
  })();
}

const FALLBACK = [
  { name: 'casefile', label: 'Case file' },
  { name: 'laptop', label: 'Laptop' },
  { name: 'phone', label: 'Phone' },
  { name: 'board', label: 'Case board' },
  { name: 'record', label: 'Record wall' },
  { name: 'shelf', label: 'Bookshelf' },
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
  const next = opts.cases.find((c) => c.status === 'open');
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
          el('p', {}, `Case ${next.number}: ${next.title}`),
          button(`Open case ${next.number}: ${next.title}`, () => play(next.id, true), 'btn btn--primary'),
        ];
      }
      return [el('h2', { class: 'office__h' }, 'The file on your desk'), el('p', { class: 'muted' }, 'Your desk is clear: every stage 1 case is done. Stage 2 is being written.')];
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
    case 'record':
    case 'shelf': {
      const done = opts.cases.filter((c) => c.status === 'done' && c.result);
      return [
        el('h2', { class: 'office__h' }, name === 'record' ? 'Your record' : 'Past cases'),
        done.length
          ? el(
              'ul',
              { class: 'record' },
              ...done.map((c) => el('li', {}, el('strong', {}, `Case ${c.number}: ${c.title}`), ` · ${OUTCOME_WORD[c.result!.outcome]}`)),
            )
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
