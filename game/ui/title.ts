// The title card: game name, studio lockup, the build number, and the way in.
import { el } from './dom.ts';

export interface TitleOptions {
  version: string;
  caseTitle: string;
  hasSave: boolean;
  onPlay: (fresh: boolean) => void;
}

export function renderTitle(root: HTMLElement, opts: TitleOptions): void {
  const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  // The official logo files from the press kit (never redrawn or recoloured).
  const logo = dark ? 'brand/longlight-logo-dark.svg' : 'brand/longlight-logo-light.svg';

  const play = el('button', { class: 'btn btn--primary', type: 'button' }, opts.hasSave ? 'Continue the case' : `Play case 1: ${opts.caseTitle}`);
  play.addEventListener('click', () => opts.onPlay(false));
  const restart = opts.hasSave ? el('button', { class: 'btn btn--quiet', type: 'button' }, 'Start the case over') : null;
  restart?.addEventListener('click', () => opts.onPlay(true));

  root.replaceChildren(
    el(
      'main',
      { class: 'title' },
      el('p', { class: 'title__kicker' }, 'Carrow · Northmark'),
      el('h1', { class: 'title__name' }, 'On the Record'),
      el('p', { class: 'title__line' }, 'Every verdict goes on your record. Your record is your career.'),
      el('p', { class: 'title__status' }, 'Text prototype: the trial rules with no graphics yet. Play it to see if the trial is fun.'),
      el('div', { class: 'stack' }, play, restart),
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
