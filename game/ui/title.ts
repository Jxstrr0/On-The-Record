// The title card: game name, studio lockup and the build number.
import { el } from './dom.ts';

export function renderTitle(root: HTMLElement, version: string): void {
  const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  // The official logo files from the press kit (never redrawn or recoloured).
  const logo = dark ? 'brand/longlight-logo-dark.svg' : 'brand/longlight-logo-light.svg';

  root.replaceChildren(
    el(
      'main',
      { class: 'title' },
      el('p', { class: 'title__kicker' }, 'Carrow · Northmark'),
      el('h1', { class: 'title__name' }, 'On the Record'),
      el('p', { class: 'title__line' }, 'Every verdict goes on your record. Your record is your career.'),
      el('p', { class: 'title__status' }, 'In development. Nothing to play yet.'),
      el(
        'footer',
        { class: 'title__foot' },
        el('img', { class: 'title__logo', src: logo, alt: 'Longlight Interactive', width: '208', height: '67' }),
        el('p', {}, `Build ${version}`),
        el('p', {}, `© ${new Date().getFullYear()} Kelbo / Longlight Interactive`),
      ),
    ),
  );
}
