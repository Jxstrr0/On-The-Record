// The title card: game name, studio lockup, the build number, and the way in.
import type { CareerPath } from '../rules/career.ts';
import type { DocketEntry } from '../rules/docket.ts';
import type { Progress, Review } from '../rules/promotion.ts';
import { el } from './dom.ts';

export interface TitleOptions {
  version: string;
  /** This career's path. */
  path: CareerPath;
  /** The paths on offer while the career can still choose; null once it's chosen for good. */
  paths: CareerPath[] | null;
  onChoosePath: (path: CareerPath) => void;
  /** Every stage on this career's path: its cases, the reviews between, second-chance files. */
  progress: Progress;
  /** Stage titles ("Associate") and the review scenes, as speaker and text. */
  stageTitle: (stage: number) => string;
  reviewScene: (review: Review, late: boolean) => { speaker: string; text: string }[];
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

  const next = opts.progress.next;
  const caseButton = (c: DocketEntry, firstLocked: string): HTMLElement => {
    const isNext = !saved && c === next;
    const label =
      c.status === 'done' && c.result
        ? `Case ${c.number}: ${c.title} · ${OUTCOME_WORD[c.result.outcome]} (play again for practice)`
        : c.status === 'locked'
          ? c.number === 1
            ? `Case 1: ${firstLocked}`
            : `Case ${c.number}: opens when case ${c.number - 1} is finished`
          : `Play case ${c.number}: ${c.title}`;
    const b = el('button', { class: isNext ? 'btn btn--primary' : 'btn', type: 'button', disabled: c.status === 'locked' }, label);
    b.addEventListener('click', () => {
      // One case in progress at a time: starting another sets the current one aside.
      if (saved && saved.caseId !== c.id && !window.confirm(`Your unfinished case, ${saved.title}, will be lost. Start ${c.title}?`)) return;
      opts.onPlay(c.id, saved?.caseId === c.id ? false : true);
    });
    return b;
  };

  // The docket: each stage's cases, the review at the end of each stage, and
  // the second-chance files after being passed over.
  const docket = opts.progress.sections.map((sec) => {
    if (sec.kind === 'stage') {
      const unwritten = sec.planned - sec.entries.length;
      const prev = sec.stage - 1;
      return el(
        'section',
        { class: 'stack' },
        el('h2', { class: 'title__docket' }, `Stage ${sec.stage}: ${opts.stageTitle(sec.stage)}`),
        ...sec.entries.map((c) => caseButton(c, `opens after your stage ${prev} review`)),
        unwritten > 0 ? el('p', { class: 'muted' }, `${sec.entries.length ? `${unwritten} more ${unwritten === 1 ? 'case is' : 'cases are'}` : `All ${sec.planned} cases are`} being written.`) : null,
      );
    }
    if (sec.kind === 'second-chance') {
      return el(
        'section',
        { class: 'stack' },
        el('h3', { class: 'title__docket' }, 'Second-chance files'),
        ...sec.entries.map((c) => caseButton(c, '')),
      );
    }
    const r = sec.review;
    const late = !r.promoted && opts.progress.late.includes(r.stage);
    const why = r.promoted
      ? `Promoted: ${opts.stageTitle(r.stage + 1)}.`
      : late
        ? `Promoted late, after the second-chance files: ${opts.stageTitle(r.stage + 1)}.`
        : `Passed over${r.short && r.lostMakeOrBreak ? ': short of points, and the make-or-break case was lost' : r.short ? ': short of points' : ': the make-or-break case was lost'}.`;
    const scene = opts.reviewScene(r, false);
    const lateScene = late ? opts.reviewScene(r, true) : [];
    return el(
      'section',
      { class: `card result result--${r.promoted ? 'win' : late ? 'partial' : 'loss'}` },
      el('p', { class: 'kicker' }, `Stage ${r.stage} review`),
      el('h3', {}, why),
      el('p', { class: 'muted' }, `${r.points} of ${r.max} points (${r.threshold} needed). Make-or-break: ${r.makeOrBreak.title}, ${OUTCOME_WORD[r.result.outcome]}.`),
      el('div', { class: 'talk' }, ...[...scene, ...lateScene].map((l) => el('p', { class: 'talk__line' }, el('b', {}, `${l.speaker}: `), l.text))),
    );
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
      el('p', { class: 'title__docket-path' }, `Your docket: ${PATH_INFO[opts.path].name}`),
      ...docket,
      el('div', { class: 'stack' }, career),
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
