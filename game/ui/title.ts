// The title card: game name, studio lockup, the build number, and the way in.
import type { CareerPath } from '../rules/career.ts';
import type { DocketEntry } from '../rules/docket.ts';
import { el } from './dom.ts';

export interface TitleOptions {
  version: string;
  /** This career's path. */
  path: CareerPath;
  /** The paths on offer while the career can still choose; null once it's chosen for good. */
  paths: CareerPath[] | null;
  onChoosePath: (path: CareerPath) => void;
  /** Every case on this career's path, in order, with what's open and done. */
  cases: DocketEntry[];
  /** The case in progress, if any. */
  saved: { caseId: string; title: string } | null;
  /** Finished cases so far, e.g. "1 won · 0 partial · 0 lost · 100 points"; empty for a new career. */
  recordLine: string;
  onPlay: (caseId: string, fresh: boolean) => void;
  onCareer: () => void;
  /** Open the 3D office. */
  onDesk: () => void;
}

const OUTCOME_WORD = { win: 'won', partial: 'partial result', loss: 'lost' } as const;

const PATH_INFO: Record<CareerPath, { name: string; path: string; role: string }> = {
  defence: { name: 'Defence', path: 'defence path', role: 'Articling student at Ostrander Bell LLP. Criminal defence and civil suits.' },
  crown: { name: 'Crown', path: 'Crown path', role: 'Junior Crown prosecutor, Northmark Prosecution Service. You carry the burden of proof.' },
};

export function renderTitle(root: HTMLElement, opts: TitleOptions): void {
  const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  // The official logo files from the press kit (never redrawn or recoloured).
  const logo = dark ? 'brand/longlight-logo-dark.svg' : 'brand/longlight-logo-light.svg';

  // The case in progress comes first; then every case on the docket.
  const saved = opts.saved;
  const resume = saved ? el('button', { class: 'btn btn--primary', type: 'button' }, `Continue ${saved.title}`) : null;
  resume?.addEventListener('click', () => opts.onPlay(saved!.caseId, false));
  const restart = saved ? el('button', { class: 'btn btn--quiet', type: 'button' }, `Start ${saved.title} over`) : null;
  restart?.addEventListener('click', () => opts.onPlay(saved!.caseId, true));

  const next = opts.cases.find((c) => c.status === 'open');
  const caseButtons = opts.cases.map((c) => {
    const isNext = !saved && c === next;
    const label =
      c.status === 'done' && c.result
        ? `Case ${c.number}: ${c.title} · ${OUTCOME_WORD[c.result.outcome]} (play again for practice)`
        : c.status === 'locked'
          ? `Case ${c.number}: opens when case ${c.number - 1} is finished`
          : `Play case ${c.number}: ${c.title}`;
    const b = el('button', { class: isNext ? 'btn btn--primary' : 'btn', type: 'button', disabled: c.status === 'locked' }, label);
    b.addEventListener('click', () => {
      // One case in progress at a time: starting another sets the current one aside.
      if (saved && saved.caseId !== c.id && !window.confirm(`Your unfinished case, ${saved.title}, will be lost. Start ${c.title}?`)) return;
      opts.onPlay(c.id, saved?.caseId === c.id ? false : true);
    });
    return b;
  });

  // A new career picks its path; it can switch until the first case starts.
  const pathPicker = opts.paths
    ? el(
        'section',
        { class: 'stack', 'aria-labelledby': 'path-h' },
        el('h2', { class: 'title__docket', id: 'path-h' }, 'Choose your path'),
        ...opts.paths.map((p) => {
          const on = p === opts.path;
          const b = el(
            'button',
            { class: `card choice${on ? ' choice--on' : ''}`, type: 'button', 'aria-pressed': on ? 'true' : 'false' },
            el('span', {}, el('b', {}, `${PATH_INFO[p].name}${on ? ' (chosen)' : ''}`), el('br', {}), PATH_INFO[p].role),
          );
          b.addEventListener('click', () => opts.onChoosePath(p));
          return b;
        }),
        el('p', { class: 'muted' }, 'You can switch until you start your first case. Both paths end with your own firm.'),
      )
    : null;

  const career = el('button', { class: 'btn btn--quiet', type: 'button' }, 'Your career: record and save code');
  career.addEventListener('click', opts.onCareer);
  const desk = el('button', { class: 'btn', type: 'button' }, 'Go to your desk (3D office)');
  desk.addEventListener('click', opts.onDesk);

  root.replaceChildren(
    el(
      'main',
      { class: 'title' },
      el('p', { class: 'title__kicker' }, 'Carrow · Northmark'),
      el('h1', { class: 'title__name' }, 'On the Record'),
      el('p', { class: 'title__line' }, 'Every verdict goes on your record. Your record is your career.'),
      el('p', { class: 'title__status' }, 'Text prototype: the trial rules with no graphics yet. Play it to see if the trial is fun.'),
      opts.recordLine ? el('p', { class: 'title__record' }, `Your record: ${opts.recordLine}`) : null,
      el('div', { class: 'stack' }, resume, restart, desk),
      pathPicker,
      el('h2', { class: 'title__docket' }, `Your docket: ${PATH_INFO[opts.path].name}, stage 1`),
      el('div', { class: 'stack' }, ...caseButtons, next || saved ? null : el('p', { class: 'muted' }, `That is every stage 1 case on the ${PATH_INFO[opts.path].path}. Stage 2 is being written.`), career),
      el('p', { class: 'title__extra' }, el('a', { href: '?proof=1' }, 'See the 3D courtroom test')),
      el(
        'footer',
        { class: 'title__foot' },
        el('img', { class: 'title__logo', src: logo, alt: 'Longlight Interactive', width: '208', height: '67' }),
        el('p', {}, `Build ${opts.version}`),
        el('p', {}, `© ${new Date().getFullYear()} Kelbo / Longlight Interactive`),
      ),
    ),
  );
}
