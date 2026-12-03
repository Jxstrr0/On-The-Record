// The title card: game name, studio lockup, the build number, and the way in.
import type { DocketEntry } from '../rules/docket.ts';
import { el } from './dom.ts';

export interface TitleOptions {
  version: string;
  /** Every case on this career's path, in order, with what's open and done. */
  cases: DocketEntry[];
  /** The case in progress, if any. */
  saved: { caseId: string; title: string } | null;
  /** Finished cases so far, e.g. "1 won · 0 partial · 0 lost · 100 points"; empty for a new career. */
  recordLine: string;
  onPlay: (caseId: string, fresh: boolean) => void;
  onCareer: () => void;
}

const OUTCOME_WORD = { win: 'won', partial: 'partial result', loss: 'lost' } as const;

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

  const career = el('button', { class: 'btn btn--quiet', type: 'button' }, 'Your career: record and save code');
  career.addEventListener('click', opts.onCareer);

  root.replaceChildren(
    el(
      'main',
      { class: 'title' },
      el('p', { class: 'title__kicker' }, 'Carrow · Northmark'),
      el('h1', { class: 'title__name' }, 'On the Record'),
      el('p', { class: 'title__line' }, 'Every verdict goes on your record. Your record is your career.'),
      el('p', { class: 'title__status' }, 'Text prototype: the trial rules with no graphics yet. Play it to see if the trial is fun.'),
      opts.recordLine ? el('p', { class: 'title__record' }, `Your record: ${opts.recordLine}`) : null,
      el('div', { class: 'stack' }, resume, restart),
      el('h2', { class: 'title__docket' }, 'Your docket'),
      el('div', { class: 'stack' }, ...caseButtons, next || saved ? null : el('p', { class: 'muted' }, 'That is every stage 1 case on the defence path. The Crown path is being written next.'), career),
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
