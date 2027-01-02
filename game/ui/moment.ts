// The career's big moments, played as scenes rather than paragraphs on the
// docket (player experience suggestion 3): a stage review plays line by
// line in the subtitle box over the office, then the camera crosses the new
// office and stops on the name on the door; the ending plays the mentor's
// scene, walks the suite, stops on the record wall and rolls the credits.
//
// A moment is a list of steps. Each step puts the office set where it wants
// it (scene.ts) and shows one glass box at the bottom: a line of talk, a
// title card, or the credits. Lines move on by themselves after a reading
// pause (unless Settings says to wait for the player), and Next moves on at once; Skip leaves for the docket, where the
// review or ending stays written out as before. With 3D off the same steps
// play over the plain backdrop. A line with a recording (its `voice` key,
// see game/voice/extras.ts) is spoken, and moves on a beat after the voice
// ends instead of after the reading pause.

import { el, fadeIn, whenSeen } from './dom.ts';
import { setScene, type SceneRequest } from './scene.ts';
import { settings } from '../settings.ts';
import { cancelShots, preload, preloadMusic, setMusic, sfx, sting, stopSting } from '../sound/engine.ts';
import type { MusicId, ShotId } from '../sound/mix.ts';
import { playTake, primeVoice, stopVoice } from '../voice/player.ts';
import { holdChatter } from '../sound/chatter.ts';
import { changeScreen } from '../sound/screen.ts';

export interface MomentLine {
  speaker: string;
  text: string;
  /** The line's voice file key, when it has one (a career scene line's id). */
  voice?: string;
}

interface StepBase {
  scene: SceneRequest;
  /** A music bed that starts with this step (and holds until another step names one). */
  music?: MusicId;
  /** A music sting that cuts in as the step starts. */
  sting?: MusicId;
  /** Effects as the step starts. */
  sfx?: { id: ShotId; delay?: number }[];
}

export type MomentStep =
  | (StepBase & { kind: 'talk'; kicker: string; lines: MomentLine[] })
  | (StepBase & {
      kind: 'card';
      kicker: string;
      title: string;
      text?: string;
      /** A brass name plate over the door shot. */
      plate?: { title: string; sub: string };
      /** How long the card holds before moving on by itself. */
      secs: number;
    })
  | (StepBase & { kind: 'credits'; lead: string[]; /** The player's own cases, rolled before the game's credits. */ roll?: { title: string; rows: { name: string; by: string }[] }[] })
  /** Just the room: the camera moves and the box steps aside for `secs`. */
  | (StepBase & { kind: 'look'; kicker: string; secs: number });

export interface MomentOptions {
  /** For screen readers: "Stage 1 review", "The end of your career". */
  label: string;
  steps: MomentStep[];
  onDone: () => void;
}

const reduced = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Time to read a line before it moves on by itself: slower than the trial's, these are the moments to sit in. */
function readingMs(text: string): number {
  return Math.min(9000, 1800 + text.length * 45);
}

export function playMoment(root: HTMLElement, opts: MomentOptions): void {
  changeScreen('moment');
  // Everything the scene will play, fetched now so each piece lands on its step
  // (the first step's music starts at once, streamed).
  preload([...new Set(opts.steps.flatMap((s) => (s.sfx ?? []).map((x) => x.id)))]);
  preloadMusic([...new Set(opts.steps.slice(1).flatMap((s) => [s.music, s.sting].filter((m): m is MusicId => !!m)))]);
  let step = -1;
  let line = 0;
  let timer = 0;
  /** Bumped by every new wait, so one still held for the player's return can't fire late. */
  let wait = 0;
  let done = false;

  const kicker = el('span', { class: 'moment__kicker' });
  const skip = el('button', { class: 'moment__skip', type: 'button' }, 'Skip ›');
  const box = el('section', { class: 'moment__box glass', 'aria-live': 'polite' });
  const plate = el('div', { class: 'moment__plate', 'aria-hidden': 'true' });
  plate.hidden = true;
  const screen = el(
    'div',
    { class: 'screen screen--set moment', role: 'region', 'aria-label': opts.label },
    el('header', { class: 'moment__top' }, kicker, skip),
    el('div', { class: 'set__window', 'aria-hidden': 'true' }),
    plate,
    box,
  );
  root.replaceChildren(screen);
  window.scrollTo(0, 0);

  const finish = (): void => {
    if (done) return;
    done = true;
    window.clearTimeout(timer);
    document.removeEventListener('keydown', onKey);
    stopVoice();
    stopSting();
    cancelShots();
    holdChatter(false);
    opts.onDone();
  };
  skip.addEventListener('click', finish);

  // Escape skips, like closing a sheet.
  const onKey = (e: KeyboardEvent): void => {
    if (e.key === 'Escape') finish();
  };
  document.addEventListener('keydown', onKey);

  const later = (ms: number, go: () => void): void => {
    window.clearTimeout(timer);
    const mine = ++wait;
    timer = window.setTimeout(() => whenSeen(() => !done && mine === wait && go()), ms);
  };

  const nextButton = (label: string, go: () => void): HTMLButtonElement => {
    const b = el('button', { class: 'say__next', type: 'button' }, label);
    b.addEventListener('click', go);
    requestAnimationFrame(() => b.focus({ preventScroll: true }));
    return b;
  };

  const advance = (): void => {
    if (done) return;
    stopVoice();
    const s = opts.steps[step];
    if (s?.kind === 'talk' && line < s.lines.length - 1) {
      line++;
      drawTalk(s);
      return;
    }
    begin(step + 1);
  };

  const drawTalk = (s: Extract<MomentStep, { kind: 'talk' }>): void => {
    const l = s.lines[line];
    if (!l) return advance();
    box.className = 'moment__box glass moment__box--talk';
    const text = el('p', { class: 'say__text' }, l.text);
    text.addEventListener('click', advance);
    fadeIn(text);
    box.replaceChildren(
      el('span', { class: 'say__name' }, l.speaker),
      text,
      el('div', { class: 'say__bar' }, el('span', { class: 'moment__count' }, `${line + 1} of ${s.lines.length}`), el('span', { class: 'say__actions' }, nextButton('Next ›', advance))),
    );
    // Spoken: move on a beat after the voice ends (the reading pause is the
    // fallback if it never starts). The guard drops a late end from a line
    // the player already skipped past.
    const at = { step, line };
    // The line after this one (or the next step's first), fetched while this one plays.
    const after = s.lines[line + 1] ?? nextTalk(step + 1);
    primeVoice([l.voice, after?.voice]);
    /** Move on by itself after this long, unless lines wait for the player. */
    const ease = (ms: number): void => {
      if (settings.pace === 'play') later(ms, advance);
    };
    const spoken =
      !!l.voice &&
      playTake(l.voice, (played) => {
        if (done || at.step !== step || at.line !== line) return;
        ease(played ? 900 : readingMs(l.text));
      });
    ease(readingMs(l.text) + (spoken ? 20000 : 0));
  };

  const drawCard = (s: Extract<MomentStep, { kind: 'card' }>): void => {
    box.className = `moment__box glass moment__box--card${s.plate ? ' moment__box--low' : ''}`;
    box.replaceChildren(
      el('p', { class: 'kicker' }, s.kicker),
      el('h2', { class: 'moment__title' }, s.title),
      s.text ? el('p', { class: 'moment__text' }, s.text) : '',
      el('div', { class: 'say__bar' }, el('span', {}), el('span', { class: 'say__actions' }, nextButton(step === opts.steps.length - 1 ? 'Continue ›' : 'Next ›', advance))),
    );
    if (s.plate) {
      plate.replaceChildren(el('span', { class: 'moment__plate-title' }, s.plate.title), el('span', { class: 'moment__plate-sub' }, s.plate.sub));
      plate.hidden = false;
      // Let the camera arrive before the plate catches the light.
      plate.classList.remove('moment__plate--in');
      window.setTimeout(() => plate.classList.add('moment__plate--in'), reduced() ? 0 : 1400);
    }
    // The last card waits for the player, and every card does when the pace is "Wait for me".
    if (step < opts.steps.length - 1 && settings.pace === 'play') later(s.secs * 1000, advance);
  };

  const drawCredits = (s: Extract<MomentStep, { kind: 'credits' }>): void => {
    box.className = 'moment__box glass moment__box--credits';
    const roll = el('div', { class: 'moment__roll' }, ...s.lead.map((t, i) => el(i === 0 ? 'p' : 'p', { class: i === 0 ? 'credits__game' : 'moment__text' }, t)));
    for (const sec of s.roll ?? []) {
      roll.append(el('section', { class: 'credits__section' }, el('h3', { class: 'credits__title' }, sec.title), el('ul', { class: 'credits__list credits__list--cases' }, ...sec.rows.map((r) => el('li', {}, el('span', { class: 'credits__name' }, r.name), el('span', { class: 'credits__by' }, r.by))))));
    }
    const scroller = el('div', { class: 'moment__scroll', tabindex: '0', 'aria-label': 'Credits' }, roll);
    box.replaceChildren(scroller, el('div', { class: 'say__bar' }, el('span', {}), el('span', { class: 'say__actions' }, nextButton('Done ›', finish))));
    void Promise.all([import('../../CREDITS.md?raw'), import('./credits-data.ts')]).then(([md, data]) => {
      if (done) return;
      for (const sec of data.parseCredits(md.default)) {
        roll.append(
          el('section', { class: 'credits__section' }, el('h3', { class: 'credits__title' }, sec.title), el('ul', { class: 'credits__list' }, ...sec.rows.map((r) => el('li', {}, el('span', { class: 'credits__name' }, r.name), r.by || r.licence ? el('span', { class: 'credits__by' }, [r.by, r.licence].filter(Boolean).join(' · ')) : null)))),
        );
      }
      roll.append(el('p', { class: 'moment__text moment__end' }, `© ${new Date().getFullYear()} Kelbo / Longlight Interactive`));
      // The roll drifts up on its own (the player can scroll it too); still for reduced motion.
      if (reduced()) return;
      let last = performance.now();
      const drift = (now: number): void => {
        if (done || !scroller.isConnected) return;
        const dt = Math.min(100, now - last);
        last = now;
        if (!scroller.matches(':hover') && document.activeElement !== scroller) scroller.scrollTop += dt * 0.03;
        requestAnimationFrame(drift);
      };
      requestAnimationFrame(drift);
    });
  };

  /** The first line of the next talk step from `from` on, if any. */
  function nextTalk(from: number): MomentLine | undefined {
    const s = opts.steps.slice(from).find((x) => x.kind === 'talk');
    return s?.kind === 'talk' ? s.lines[0] : undefined;
  }

  function begin(i: number): void {
    if (done) return;
    if (i >= opts.steps.length) return finish();
    // Skipped ahead: the last step's effects that haven't played yet are dropped.
    if (step >= 0) cancelShots({ playing: false });
    step = i;
    line = 0;
    const s = opts.steps[i] as MomentStep;
    kicker.textContent = s.kind === 'credits' ? 'Credits' : s.kicker;
    if (s.kind !== 'card' || !s.plate) plate.hidden = true;
    setScene({ ...s.scene, sound: false });
    if (s.music) setMusic(s.music, 600);
    if (s.sting) sting(s.sting);
    for (const x of s.sfx ?? []) sfx(x.id, x.delay !== undefined ? { delay: x.delay } : {});
    box.hidden = s.kind === 'look';
    if (s.kind === 'talk') drawTalk(s);
    else if (s.kind === 'card') drawCard(s);
    else if (s.kind === 'look') later((reduced() ? Math.min(s.secs, 2) : s.secs) * 1000, advance);
    else drawCredits(s);
  }

  holdChatter(true);
  begin(0);
}
