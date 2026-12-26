// One start screen layout in every Longlight game (1.4.0.0, Kelbo 8 December
// 2026), each keeping its own look: the title, one big Continue (or Start your
// career), this game's own doors, then the row every game shares, Saves (with
// a dot for how safe the careers are, the Settings Saves card's count),
// Settings and Help, in that order, and the studio foot.
//
// The home screen: the game's front door. The empty Provincial Court behind
// (a still picture at once, then the live 3D room drifting slowly), the
// title, and the menu: Continue (or Start your career), your desk, record
// and saves, and the smaller doors (new career, load a career, settings,
// credits, case packs). The smaller doors open as panels over the same
// backdrop, so the room keeps drifting while you change a setting.
//
// Case packs (DLC) list themselves from the catalogue (packs/, see
// docs/CASE-FORMAT.md "Packs"): a new pack shows up here with no edit.

import { decodeSave, encodeSave, type CareerPath } from '../rules/career.ts';
import { cloudRestoreBlock } from './cloud-restore.ts';
import type { PackManifest } from '../rules/catalog.ts';
import { entryName } from '../rules/docket.ts';
import { applyMenuTheme, applyTextScale, DETAILS, MENU_COLOURS, settings, TEXT_SIZES, voiceVolume } from '../settings.ts';
import { playVoice } from '../voice/player.ts';
import { applyVolumes, setLoops, setMusic, sfx, stopSting } from '../sound/engine.ts';
import { courtLoops } from '../sound/mix.ts';
import { openFeedback } from './feedback.ts';
import { el } from './dom.ts';
import { canOpenPassport, openCareerPassport } from './passport.ts';
import { cloud, kept, loadCareer, loadedWords, saveCareer, slotSummaries, type SlotSummary } from './save.ts';
import { openOnSaves } from './career.ts';
import { checkSupporter, isSupporter, onSupporter } from './supporter.ts';
import { supporterLine } from './supporter-line.ts';
import { whySupport } from './support-lines.ts';
import { analyticsPref, PRIVACY_URL, setAnalytics } from './analytics.ts';
import { ON_ITCH } from './on-itch.ts';

type Backdrop = import('../render/backdrop.ts').Backdrop;

export interface HomeCareer {
  /** False for a brand-new career: nothing played, nothing in progress. */
  started: boolean;
  path: CareerPath;
  /** "Articling student", "Crown prosecutor", ... */
  stageTitle: string;
  /** "2 won · 0 partial · 1 lost"; empty before the first verdict. */
  record: string;
  /** Finished cases on the record. */
  finished: number;
  saved: { caseId: string; title: string; appeal?: boolean } | null;
  next: { number: number; title: string; second?: boolean } | null;
  /** Bench mode, once the career is over: the court reached and the judgments so far ("Judge of the Provincial Court · 3 judgments"). */
  bench?: string | null;
}

export interface HomeOptions {
  version: string;
  career: HomeCareer;
  /** Resume the case in progress, or open the docket. */
  onContinue: () => void;
  onDesk: () => void;
  /** Bench mode's chambers (only offered once the career is over). */
  onBench?: () => void;
  /** The record and save code screen. */
  onCareer: () => void;
  /** Start a fresh career on a path (the caller saves it and opens the docket). */
  onNewCareer: (path: CareerPath) => void;
  /** Put the other chair's career in play (each path keeps its own career). */
  onSwitch: (path: CareerPath) => void;
  /** A career was loaded from a code: show home again with it. */
  onLoaded: () => void;
  /** Every case pack the game ships with. */
  packs: PackManifest[];
  /** One case to try with no career (the quick case); null when it isn't in this build. */
  quick?: { title: string; minutes: number; onPlay: () => void; /** Only while one is part-way: play it from the top. */ onRestart?: (() => void) | undefined } | null;
  /** The case of the day (game/ui/daily.ts); null when the day has none. `done` is today's result in a word, once it's in. */
  daily?: { title: string; chair: string; done: string | null; /** Left part-way. */ saved: boolean; streak: number; rank: string; onPlay: () => void } | null;
}

const PATHS: Record<CareerPath, { name: string; role: string; line: string }> = {
  defence: {
    name: 'Defence',
    role: 'Articling student · Ostrander Bell LLP',
    line: 'Criminal defence and civil suits. Celeste Amadi hands you the hard files and says “that’ll do” when you win.',
  },
  crown: {
    name: 'Crown',
    role: 'Junior Crown · Northmark Prosecution Service',
    line: 'You carry the burden of proof, and you disclose what you find. Fiona Crake checks your work.',
  },
};

/** "stage 2 · 7 finished cases · a case in progress" */
function slotLine(s: SlotSummary): string {
  const parts = [`stage ${s.stage}`, `${s.finished} finished case${s.finished === 1 ? '' : 's'}`];
  if (s.inProgress) parts.push('a case in progress');
  return parts.join(' · ');
}

/** A short sample for the volume setting: Judge Okafor, from the shared library. */
const SAMPLE_LINE = 'stock.okafor.overruled';

let backdrop: Backdrop | null = null;
let backdropLoading = false;
/** Said once on the next home screen ("Career loaded: ..."), then cleared. */
let flash = '';

/** The live 3D backdrop (about 5 MB, 3.7 MB with phones' light files) is skipped on Save-Data and slow
 *  (3G or worse) connections, and when 3D scenes are off; the still picture
 *  stays. Browsers that don't say how fast they are get the live room. */
function wantsLive(): boolean {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  const slow = conn?.effectiveType === 'slow-2g' || conn?.effectiveType === '2g' || conn?.effectiveType === '3g';
  return settings.view3d && !conn?.saveData && !slow;
}

function stopBackdrop(): void {
  backdrop?.dispose();
  backdrop = null;
}

/** Lets go of the start screen on show (its 3D room and its keys). */
let letGo: () => void = () => {};

export function renderHome(root: HTMLElement, opts: HomeOptions, first?: 'path'): void {
  letGo(); // drawn again in place (a new day, another tab)
  const base = import.meta.env.BASE_URL;
  const c = opts.career;
  // The empty Provincial Court behind the title, and the main theme.
  stopSting();
  setLoops(courtLoops('provincial', false));
  setMusic('music.theme');

  // Leaving home stops the 3D room (each screen loads its own).
  letGo = () => {
    stopBackdrop();
    document.removeEventListener('keydown', onKey);
  };
  const leave = (go: () => void) => () => {
    letGo();
    go();
  };

  // ---- backdrop: the still picture first, the live room over it ----
  const still = el(
    'picture',
    { class: 'home__still' },
    el('source', { media: '(max-aspect-ratio: 11/10), (max-width: 639px)', srcset: `${base}home/court-tall.webp` }),
    el('img', { src: `${base}home/court-wide.webp`, alt: '', width: '1920', height: '1080', decoding: 'async', fetchpriority: 'high' }),
  );
  const stage = el('div', { class: 'home__backdrop', 'aria-hidden': 'true' }, still, el('div', { class: 'home__scrim' }));

  // ---- the title ----
  const brand = el(
    'header',
    { class: 'home__brand' },
    el('p', { class: 'home__kicker' }, 'Carrow · Northmark'),
    el(
      'h1',
      { class: 'wordmark', 'aria-label': 'On the Record' },
      el('span', { class: 'wordmark__top', 'aria-hidden': 'true' }, el('span', { class: 'wordmark__dot' }), 'On the'),
      el('span', { class: 'wordmark__main', 'aria-hidden': 'true' }, 'Record'),
    ),
    el('p', { class: 'home__line' }, 'Court sits at ten. Your record walks in with you.'),
  );

  // ---- the menu ----
  const pathName = PATHS[c.path].name;
  const hero = c.started
    ? menuButton(
        'Continue',
        [
          `${pathName} · ${c.stageTitle}`,
          c.saved ? `${c.saved.appeal ? 'Appeal to decide' : 'In progress'}: ${c.saved.title}` : c.next ? `Next: ${entryName(c.next).toLowerCase()}, ${c.next.title}` : 'Your docket is clear for now.',
        ],
        'menu__hero',
      )
    : menuButton('Start your career', ['Defence or Crown: choose your chair.'], 'menu__hero');
  hero.addEventListener('click', c.started ? leave(opts.onContinue) : () => open('path'));

  const items: HTMLElement[] = [];
  // The quick case: one case, no career, nothing on a record (this game's own door, under the big button).
  // First thing under it on a first visit; after a career's own doors once one has begun.
  const quick = opts.quick ? menuButton('Quick case', opts.quick.onRestart ? [`In progress: ${opts.quick.title}.`, 'Pick up where you left off.'] : [`${opts.quick.title}: one case, about ${opts.quick.minutes} minutes.`, 'No career, nothing goes on your record.'], 'menu__quick') : null;
  if (quick && opts.quick) quick.addEventListener('click', leave(opts.quick.onPlay));
  // The case of the day: one case a day, the same for everyone, with a day streak and a rank (this game's own door too).
  const d = opts.daily;
  const daily = d
    ? menuButton(
        'Case of the day',
        [
          d.saved ? `In progress: ${d.title}, ${d.chair}. Pick up where you left off.` : d.done ? `Today: ${d.done}. Play it again for practice; a new case comes tomorrow.` : `${d.title}, ${d.chair}: the same case for everyone today.`,
          d.streak > 0 ? `Day streak ${d.streak} · ${d.rank}` : 'Finish it to start a day streak.',
        ],
        'menu__quick menu__daily',
      )
    : null;
  if (daily && d) daily.addEventListener('click', leave(d.onPlay));
  // Each chair keeps its own career: offer the other one when it has begun, even
  // while this one hasn't (a look at the other docket used to hide it).
  const other = otherSlot();
  const sw = other ? menuButton(`Switch to your ${PATHS[other.path].name} career`, [slotLine(other).replace(/^s/, 'S')], 'menu__switch') : null;
  if (sw && other) sw.addEventListener('click', leave(() => opts.onSwitch(other.path)));
  if (c.started) {
    const desk = menuButton('Your desk', ['The office, your record wall and mementos']);
    desk.addEventListener('click', leave(opts.onDesk));
    const career = menuButton('Your record', [c.record ? `${c.record} · saves and backups` : 'Your verdicts, who remembers you, saves and backups']);
    career.addEventListener('click', leave(opts.onCareer));
    items.push(desk, career);
    if (sw) items.push(sw);
    if (c.bench && opts.onBench) {
      const bench = menuButton('The bench', [c.bench]);
      bench.addEventListener('click', leave(opts.onBench));
      items.unshift(bench);
    }
  } else if (sw) items.push(sw);

  if (quick) items.push(quick);
  if (daily) items.push(daily);

  const small = (label: string, panel: Panel) => {
    const b = el('button', { class: 'menu__small', type: 'button' }, label);
    b.addEventListener('click', () => open(panel));
    return b;
  };
  // The Feedback form opens over the home screen (game/ui/feedback.ts).
  const feedbackButton = el('button', { class: 'menu__small', type: 'button' }, 'Feedback');
  feedbackButton.addEventListener('click', () => openFeedback('Home'));
  const restart = opts.quick?.onRestart ? el('button', { class: 'menu__small', type: 'button' }, 'Restart quick case') : null;
  if (restart && opts.quick?.onRestart) {
    const over = leave(opts.quick.onRestart);
    const title = opts.quick.title;
    restart.addEventListener('click', () => {
      if (window.confirm(`Your unfinished quick case, ${title}, will be lost. Start it over?`)) over();
    });
  }
  const more = el(
    'div',
    { class: 'menu__more' },
    restart,
    c.started ? small('New career', 'path') : null,
    small('Credits', 'credits'),
    small('Case packs', 'packs'),
    feedbackButton,
  );

  // The row every Longlight game shares: Saves, Settings, Help, always in that order.
  const places = savePlaces();
  const savesDot = c.started ? el('span', { class: `menu__dot${places > 1 ? ' menu__dot--ok' : ''}`, 'aria-hidden': 'true' }) : null;
  const savesBtn = sharedButton('Saves', SAVES_ICON, savesDot);
  savesBtn.setAttribute('aria-label', !c.started ? 'Saves' : places > 1 ? `Saves, safe in ${places} places` : 'Saves, only on this phone');
  savesBtn.addEventListener('click', openSaves);
  const settingsBtn = sharedButton('Settings', SETTINGS_ICON);
  settingsBtn.addEventListener('click', () => open('settings'));
  const helpBtn = sharedButton('Help', HELP_ICON);
  helpBtn.addEventListener('click', () => open('help'));
  const shared = el('div', { class: 'menu__shared' }, savesBtn, settingsBtn, helpBtn);

  // A career just loaded says so (playtest round 1: "Load this career" said nothing).
  const said = flash ? el('p', { class: 'home__flash menu__more', role: 'status' }, flash) : null;
  flash = '';
  const menu = el('nav', { class: 'home__menu', 'aria-label': 'Main menu' }, said, hero, ...items, more, shared);
  const panel = el('section', { class: 'home__panel', 'aria-live': 'polite' });
  panel.hidden = true;

  const foot = el(
    'footer',
    { class: 'home__foot' },
    // The official logo file from the press kit (never redrawn or recoloured).
    el('img', { class: 'home__logo', src: `${base}brand/longlight-logo-dark.svg`, alt: 'Longlight Interactive', width: '208', height: '67' }),
    // Made in Canada (Kelbo, 17 Dec 2026): the same maple leaf as longlight.games, in the line's own colour.
    el('span', {}, 'A Longlight Interactive game, made in Canada', mapleLeaf(), ` ·\u00a0v${opts.version}`),
    // Why support, in one quiet line (game/ui/support-lines.ts); hidden for Supporters.
    whySupport('title', 'why--foot'),
    // A Longlight Supporter's badge (game/ui/supporter-line.ts); hidden for everyone else.
    supporterLine('foot'),
  );

  const main = el('main', { class: 'home__main' }, brand, menu, panel, foot);
  root.replaceChildren(el('div', { class: 'home' }, stage, main));
  window.scrollTo(0, 0);

  // ---- panels ----
  type Panel = 'path' | 'load' | 'settings' | 'credits' | 'packs' | 'help';
  let lastOpener: HTMLElement | null = null;

  function open(name: Panel): void {
    lastOpener = document.activeElement as HTMLElement | null;
    const back = el('button', { class: 'panel__back', type: 'button' }, 'Back');
    back.addEventListener('click', close);
    const heading = el('h2', { class: 'panel__title', tabindex: '-1' }, PANEL_TITLES[name]);
    panel.replaceChildren(back, heading, ...panelBody(name));
    menu.hidden = true;
    brand.classList.add('home__brand--small');
    panel.hidden = false;
    main.scrollTop = 0;
    window.scrollTo(0, 0);
    heading.focus();
    // Settings: one fold open at a time ("toggle" doesn't bubble, so listen on the way down).
    panel.addEventListener('toggle', foldOne, true);
  }

  function foldOne(e: Event): void {
    const d = e.target as HTMLDetailsElement;
    if (!d.classList?.contains('mfold') || !d.open) return;
    for (const x of panel.querySelectorAll<HTMLDetailsElement>('details.mfold[open]')) if (x !== d) x.open = false;
  }

  function close(): void {
    panel.hidden = true;
    panel.replaceChildren();
    menu.hidden = false;
    brand.classList.remove('home__brand--small');
    lastOpener?.focus();
  }

  function onKey(e: KeyboardEvent): void {
    if (e.key === 'Escape' && !panel.hidden) close();
  }
  document.addEventListener('keydown', onKey);

  // Straight to a panel (the choice of chair, after a quick case).
  if (first) open(first);

  function panelBody(name: Panel): HTMLElement[] {
    switch (name) {
      case 'path':
        return pathPanel();
      case 'load':
        return loadPanel();
      case 'settings':
        return settingsPanel();
      case 'credits':
        return creditsPanel();
      case 'packs':
        return packsPanel();
      case 'help':
        return helpPanel();
    }
  }

  /** Saves: Your record's Saves tab for a career in play, or Load a career before there is one. */
  function openSaves(): void {
    if (c.started) {
      openOnSaves();
      leave(opts.onCareer)();
    } else open('load');
  }

  /** Help: how a case runs, in four steps, for a first visit or a long gap. */
  function helpPanel(): HTMLElement[] {
    const steps = el(
      'ol',
      { class: 'help-steps' },
      el('li', {}, el('b', {}, 'Pick a file. '), 'Your docket lists the cases for this stage of your career. Continue opens the one that needs you.'),
      el('li', {}, el('b', {}, 'Build the case. '), 'Intake and investigation: talk to people, follow leads and choose what to spend your time on.'),
      el('li', {}, el('b', {}, 'Go to court. '), 'Pretrial, then the trial: pick your moves and watch how the court is leaning.'),
      el('li', {}, el('b', {}, 'Live with the verdict. '), 'Every result goes on your record, and your record decides how far your career goes.'),
    );
    return [
      steps,
      el('p', { class: 'panel__note' }, 'Captions are always on. Voices, music, text size and 3D are in Settings; backups are in Saves.'),
      el('div', { class: 'row' }, ...(['settings', 'credits'] as const).map((p) => {
        const b = el('button', { class: 'btn btn--small', type: 'button' }, PANEL_TITLES[p]);
        b.addEventListener('click', () => open(p));
        return b;
      })),
    ];
  }

  function pathPanel(): HTMLElement[] {
    const slots = slotSummaries();
    const note = el(
      'p',
      { class: 'panel__note' },
      'Each chair keeps its own career on this phone, and starting one over leaves the other alone. You can switch chairs until your first case starts.',
    );
    const cards = slots.map((s) => {
      const info = PATHS[s.path];
      const b = el(
        'button',
        { class: `path-card path-card--${s.path}`, type: 'button' },
        el('span', { class: 'path-card__name' }, info.name),
        el('span', { class: 'path-card__role' }, info.role),
        el('span', { class: 'path-card__line' }, info.line),
        el('span', { class: 'path-card__saved' }, s.started ? `Your career: ${slotLine(s)}. Tap to carry on.` : 'Not started yet.'),
      );
      // A chair with a career carries on with it; an empty one starts fresh.
      b.addEventListener('click', leave(() => (s.started ? opts.onSwitch(s.path) : opts.onNewCareer(s.path))));
      return b;
    });
    // Starting over is its own quiet button, one per career that has begun.
    const overs = slots
      .filter((s) => s.started)
      .map((s) => {
        const name = PATHS[s.path].name;
        const b = el('button', { class: 'btn btn--small btn--quiet', type: 'button' }, `Start the ${name} career over`);
        b.addEventListener('click', () => {
          const keep = slots.some((o) => o.path !== s.path && o.started) ? ` Your ${PATHS[s.path === 'crown' ? 'defence' : 'crown'].name} career is kept.` : '';
          if (!window.confirm(`Start your ${name} career over? Its record on this device (${s.finished} finished case${s.finished === 1 ? '' : 's'}${s.inProgress ? ' and the case in progress' : ''}) is replaced.${keep} This can’t be undone.`)) return;
          leave(() => opts.onNewCareer(s.path))();
        });
        return b;
      });
    const warn = overs.length
      ? el('div', { class: 'panel__warn' }, el('p', {}, 'To keep a career you start over, copy its save code first (it copies the career in play).'), copyCodeButton(), el('div', { class: 'row' }, ...overs))
      : null;
    const out: HTMLElement[] = [note, el('div', { class: 'path-cards' }, ...cards)];
    if (warn) out.push(warn);
    return out;
  }

  /** The other chair's career, when it has begun. */
  function otherSlot(): SlotSummary | null {
    return slotSummaries().find((s) => s.path !== c.path && s.started) ?? null;
  }

  function copyCodeButton(): HTMLElement {
    const note = el('span', { class: 'panel__status', role: 'status' });
    const b = el('button', { class: 'btn btn--small', type: 'button' }, 'Copy my save code');
    b.addEventListener('click', async () => {
      const code = encodeSave(loadCareer());
      try {
        await navigator.clipboard.writeText(code);
        note.textContent = 'Copied.';
      } catch {
        note.textContent = 'Copy it from Your record instead.';
      }
    });
    return el('div', { class: 'row' }, b, note);
  }

  function loadPanel(): HTMLElement[] {
    const paste = el('textarea', { class: 'code', rows: '4', 'aria-label': 'Paste a save code', placeholder: 'OTR1:…', spellcheck: 'false' }) as HTMLTextAreaElement;
    const file = el('input', { type: 'file', accept: '.txt,text/plain', class: 'file', 'aria-label': 'Or pick a backup file' }) as HTMLInputElement;
    const status = el('p', { class: 'panel__status', role: 'status' });
    const load = el('button', { class: 'btn btn--primary', type: 'button' }, 'Load this career');
    file.addEventListener('change', async () => {
      const f = file.files?.[0];
      if (f) paste.value = (await f.text()).trim();
    });
    load.addEventListener('click', () => {
      const result = decodeSave(paste.value);
      if (!result.ok) {
        status.textContent = result.reason;
        return;
      }
      const n = result.career.record.length;
      // A code fills its own chair's slot; the other career is untouched.
      const name = PATHS[result.career.path].name;
      const there = slotSummaries().find((x) => x.path === result.career.path);
      if (there?.started && !window.confirm(`Replace your ${name} career on this device (${there.finished} finished case${there.finished === 1 ? '' : 's'}) with the one in the code (${n} finished case${n === 1 ? '' : 's'})? Your other career is kept. This can’t be undone.`)) return;
      saveCareer(result.career);
      flash = loadedWords(result.career);
      leave(opts.onLoaded)();
    });
    return [
      el('p', { class: 'panel__note' }, 'Playing on another device? Paste the backup code from there, or pick a backup file (on-the-record-backup-….txt).'),
      paste,
      file,
      load,
      status,
      el('p', { class: 'panel__note' }, 'Backed up to the cloud? Type the cloud code from your other device.'),
      ...cloudRestoreBlock((words) => {
        flash = words;
        leave(opts.onLoaded)();
      }),
    ];
  }

  function settingsPanel(): HTMLElement[] {
    // Voices
    const sample = el('button', { class: 'btn btn--small', type: 'button' }, '▶ Play a sample');
    sample.addEventListener('click', () => playVoice(SAMPLE_LINE));
    const volume = el('input', { type: 'range', min: '0', max: '100', step: '5', class: 'slider', id: 'set-volume', value: String(Math.round(settings.volume * 100)) }) as HTMLInputElement;
    volume.addEventListener('input', () => {
      settings.volume = Number(volume.value) / 100;
    });
    const paintVoice = () => {
      volume.disabled = !settings.sound;
      sample.toggleAttribute('disabled', voiceVolume() === 0);
    };
    const voices = toggle('Voices', 'The cast speaks their key lines. Captions are always on.', () => settings.sound, (on) => {
      settings.sound = on;
      paintVoice();
    });
    paintVoice();

    // Sound effects and music (player experience suggestion 2)
    const slider = (id: string, get: () => number, set: (v: number) => void): HTMLInputElement => {
      const r = el('input', { type: 'range', min: '0', max: '100', step: '5', class: 'slider', id, value: String(Math.round(get() * 100)) }) as HTMLInputElement;
      r.addEventListener('input', () => {
        set(Number(r.value) / 100);
        applyVolumes();
      });
      return r;
    };
    const sfxSlider = slider('set-sfx', () => settings.sfx, (v) => (settings.sfx = v));
    // Let go of the slider: a gavel at the new level.
    sfxSlider.addEventListener('change', () => sfx('shot.gavel'));
    const musicSlider = slider('set-music', () => settings.music, (v) => (settings.music = v));

    // Text size
    const sizes = el(
      'div',
      { class: 'segmented', role: 'radiogroup', 'aria-labelledby': 'set-text' },
      ...TEXT_SIZES.map((s) => {
        const b = el('button', { type: 'button', role: 'radio', 'aria-checked': String(settings.textScale === s.scale), style: `font-size:${s.scale}rem` }, s.label);
        b.addEventListener('click', () => {
          settings.textScale = s.scale;
          for (const o of sizes.children) o.setAttribute('aria-checked', String(o === b));
        });
        return b;
      }),
    );

    // 3D scenes
    const view3d = toggle('3D scenes', 'Off plays the whole game as text: quicker on older phones and slow connections.', () => settings.view3d, (on) => {
      settings.view3d = on;
      if (!on) stopBackdrop();
      else startBackdrop(stage);
    });

    // 3D detail: which files the rooms and people download (lighterFiles).
    // It takes effect from the next 3D scene; what's on screen stays.
    const details = el(
      'div',
      { class: 'segmented', role: 'radiogroup', 'aria-labelledby': 'set-detail' },
      ...DETAILS.map((d) => {
        const b = el('button', { type: 'button', role: 'radio', 'aria-checked': String(settings.detail === d.value) }, d.label);
        b.addEventListener('click', () => {
          settings.detail = d.value;
          for (const o of details.children) o.setAttribute('aria-checked', String(o === b));
        });
        return b;
      }),
    );

    // Menu colour: a thank-you for Longlight Supporters, so only they see it.
    const menuColour = isSupporter()
      ? el(
          'div',
          { class: 'setting' },
          el('span', { class: 'setting__label', id: 'set-menu' }, 'Menu colour'),
          el(
            'div',
            { class: 'segmented segmented--two', role: 'radiogroup', 'aria-labelledby': 'set-menu' },
            ...MENU_COLOURS.map((m) => {
              const b = el('button', { type: 'button', role: 'radio', 'aria-checked': String(settings.menu === m.value) }, m.label);
              b.addEventListener('click', () => {
                settings.menu = m.value;
                for (const o of b.parentElement!.children) o.setAttribute('aria-checked', String(o === b));
              });
              return b;
            }),
          ),
        )
      : null;

    // ---- the shared Longlight layout (1.3.0.0, Kelbo 8 December 2026): a Saves card on top,
    // then folds Sound, Display and Help and about, one open at a time; a closed fold says what is set.
    const sums = {
      sound: () => (settings.sound ? `voices on · effects ${Math.round(settings.sfx * 100)}%` : `voices off · effects ${Math.round(settings.sfx * 100)}%`),
      display: () => `${settings.view3d ? '3D' : 'Text only'} · ${(DETAILS.find((d) => d.value === settings.detail)?.label ?? '').toLowerCase()} · text ${(TEXT_SIZES.find((x) => x.scale === settings.textScale)?.label ?? '').toLowerCase()}`,
      help: () => 'credits, feedback',
    };
    const fold = (id: keyof typeof sums, name: string, ...body: (HTMLElement | null)[]): HTMLElement => {
      const sum = el('span', { class: 'mfold__sum' }, sums[id]());
      const d = el('details', { class: 'mfold', 'data-fold': id }, el('summary', {}, el('b', {}, name), sum), el('div', { class: 'mfold__body' }, ...body.filter((x): x is HTMLElement => !!x)));
      // Any change inside the fold redraws its summary.
      d.addEventListener('click', () => setTimeout(() => (sum.textContent = sums[id]()), 0));
      d.addEventListener('input', () => (sum.textContent = sums[id]()));
      return d;
    };
    const helpLinks = (['credits', 'packs'] as const).map((p) => {
      const b = el('button', { class: 'btn btn--small', type: 'button' }, PANEL_TITLES[p]);
      b.addEventListener('click', () => open(p));
      return b;
    });
    const fb = el('button', { class: 'btn btn--small', type: 'button' }, 'Feedback');
    fb.addEventListener('click', () => openFeedback('Settings'));
    // Anonymous play counts (game/ui/analytics.ts): On by default; hidden on itch, where nothing is sent.
    const playCounts = ON_ITCH ? null : toggle('Play counts', 'Anonymous, no cookies.', () => analyticsPref() !== 'off', setAnalytics);
    const playCountsNote = ON_ITCH
      ? null
      : el(
          'p',
          { class: 'panel__note panel__note--link' },
          'Counts which parts of the game get played, so the next update fixes the right thing. No cookies, nothing that says who you are, and never your save, your codes or anything you type. ',
          el('a', { href: PRIVACY_URL, target: '_blank', rel: 'noopener' }, 'Privacy'),
        );
    const savesCardEl = savesCard();
    return [
      savesCardEl,
      fold(
        'sound',
        'Sound',
        voices,
        el('div', { class: 'setting' }, el('label', { for: 'set-volume', class: 'setting__label' }, 'Voice volume'), volume),
        sample,
        el('div', { class: 'setting' }, el('label', { for: 'set-sfx', class: 'setting__label' }, 'Sound effects'), sfxSlider),
        el('div', { class: 'setting' }, el('label', { for: 'set-music', class: 'setting__label' }, 'Music'), musicSlider),
        el('p', { class: 'panel__note' }, 'Sound effects covers the rooms too: the hum of the court, the weather on the office glass. Slide either to the left to turn it off.'),
      ),
      fold(
        'display',
        'Display',
        el('div', { class: 'setting' }, el('span', { class: 'setting__label', id: 'set-text' }, 'Text size'), sizes),
        view3d,
        el('div', { class: 'setting' }, el('span', { class: 'setting__label', id: 'set-detail' }, '3D detail'), details),
        el('p', { class: 'panel__note' }, 'Light downloads less than half as much and looks the same on a phone screen. Auto picks Light on phones and when your browser is saving data.'),
        menuColour,
        menuColour ? el('p', { class: 'panel__note' }, 'Lilac menus are a thank-you for supporting Longlight.') : null,
      ),
      fold(
        'help',
        'Help and about',
        el('div', { class: 'row' }, ...helpLinks, fb),
        playCounts,
        playCountsNote,
        el('p', { class: 'panel__note' }, 'How you look in court is under Your record. Settings stay on this device.'),
        el('p', { class: 'panel__note' }, `On the Record ${opts.version} · © ${new Date().getFullYear()} Kelbo / Longlight Interactive`),
      ),
      // Why support (game/ui/support-lines.ts); a Supporter sees the plain Support Longlight link.
      whySupport('menu', 'msupport', 'Support Longlight'),
    ];
  }

  /** The Saves card: where the careers are kept. A row opens Your record's Saves tab (or, with no
   *  career yet, Load a career, where a cloud copy comes back). */
  function savesCard(): HTMLElement {
    const slots = slotSummaries().filter((x) => x.started);
    const st = cloud.state;
    const cloudOk = st.on && !cloud.error;
    const places = savePlaces();
    const go = openSaves;
    const row = (name: string, state: string, warn = false): HTMLElement => {
      const b = el('button', { class: 'mrow', type: 'button' }, el('span', {}, el('b', {}, name), el('small', { class: warn ? 'mrow__warn' : '' }, state)));
      b.addEventListener('click', go);
      return b;
    };
    return el(
      'section',
      { class: 'msaves', 'aria-label': 'Saves' },
      el('div', { class: 'msaves__head' }, el('h3', { class: 'setting-group__title' }, 'Saves'), el('span', { class: `mbadge${places > 1 && kept() ? ' mbadge--ok' : ''}` }, !kept() ? 'Not being saved' : places > 1 ? `Safe in ${places} places` : 'Only on this phone')),
      row('On this phone', !kept() ? 'Not being kept: storage is full or blocked' : slots.length ? `${slots.length === 2 ? 'Both chairs' : 'Your career'} · saved as you play` : 'No career yet', !kept()),
      row('Backup code', c.started ? 'Copy it, or save it as a file' : 'Paste one in to load a career'),
      row('Cloud backup', cloud.restoreOnly ? 'Restore only on itch.io' : st.on ? cloud.status() : 'Off · keeps a free copy online', !cloudOk && !cloud.restoreOnly),
    );
  }

  function creditsPanel(): HTMLElement[] {
    const list = el('div', { class: 'credits' }, el('p', { class: 'panel__note' }, 'Loading the credits…'));
    void Promise.all([import('../../CREDITS.md?raw'), import('./credits-data.ts')]).then(([md, data]) => {
      const sections = data.parseCredits(md.default);
      list.replaceChildren(
        ...sections.map((s) =>
          el(
            'section',
            { class: 'credits__section' },
            el('h3', { class: 'credits__title' }, s.title),
            el(
              'ul',
              { class: 'credits__list' },
              ...s.rows.map((r) => el('li', {}, el('span', { class: 'credits__name' }, r.name), r.by || r.licence ? el('span', { class: 'credits__by' }, [r.by, r.licence].filter(Boolean).join(' · ')) : null)),
            ),
          ),
        ),
      );
    });
    return [
      el(
        'div',
        { class: 'credits__lead' },
        el('p', { class: 'credits__game' }, 'On the Record'),
        el('p', {}, 'A Longlight Interactive game by Kelbo.'),
        el('p', { class: 'panel__note' }, 'Northmark, Carrow and everyone in these cases are made up. Any likeness to real people or cases is a coincidence.'),
        passportBlock(),
        supporterLine('credits'),
      ),
      list,
    ];
  }

  /** The Longlight Passport button (a studio piece, game/ui/passport.ts). */
  function passportBlock(): HTMLElement | null {
    if (!canOpenPassport()) return null;
    const note = el('p', { class: 'panel__note', 'aria-live': 'polite' }, 'Collect a stamp for your record on longlight.games.');
    const b = el('button', { class: 'btn btn--small', type: 'button' }, 'Add to Longlight Passport');
    b.addEventListener('click', () => {
      // Opened straight from the tap: browsers only allow a new tab that way.
      if (!openCareerPassport(loadCareer())) note.textContent = 'Finish your first case first: the stamp shows your record.';
    });
    return el('div', { class: 'credits__passport' }, b, note);
  }

  function packsPanel(): HTMLElement[] {
    const intro = el('p', {}, 'Case packs are runs of extra files that slot into your career, with new judges, rivals and mementos for the office. Their files appear on your docket once your career reaches the pack’s stage.');
    const list = opts.packs.length
      ? el(
          'ul',
          { class: 'credits__list' },
          ...opts.packs.map((p) =>
            el('li', {}, el('span', { class: 'credits__name' }, p.title), el('span', { class: 'credits__by' }, `${p.description} · ${p.cases.length} file${p.cases.length === 1 ? '' : 's'} · opens at stage ${p.opensAt}`)),
          ),
        )
      : el('p', { class: 'panel__note' }, 'No packs yet. New ones will show up here.');
    return [intro, list];
  }

  // ---- start the live room once the still picture is up ----
  if (wantsLive()) startBackdrop(stage);
}

const PANEL_TITLES = {
  path: 'Choose your chair',
  load: 'Load a career',
  settings: 'Settings',
  credits: 'Credits',
  packs: 'Case packs',
  help: 'How a case runs',
} as const;

/** How many places the careers are kept: this phone, plus a working cloud copy (the game keeps
 *  no backup date). The Settings Saves badge and the dot on the start screen's Saves both read it. */
function savePlaces(): number {
  const st = cloud.state;
  return 1 + (st.on && !cloud.error && st.code && st.last ? 1 : 0);
}

// The shared row's icons, the same three in every Longlight game (static markup, no player text).
const SAVES_ICON = '<path d="M4 8h16v11H4z"/><path d="M5 8l2-3h10l2 3"/><path d="M10 12h4"/>';
const SETTINGS_ICON = '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>';
const HELP_ICON = '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2-2.4 3.6"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>';

/** The studio's single-colour maple leaf, the same path as longlight.games, built as SVG nodes (no innerHTML). */
const MAPLE_LEAF =
  'm11.46 24 0.27-5.14a0.57 0.57 0 0 0-0.66-0.58l-5.12 0.9 0.69-1.91a0.39 0.39 0 0 0-0.12-0.43l-5.6-4.54 1.26-0.59a0.39 0.39 0 0 0 0.2-0.47l-1.11-3.41 3.23 0.68a0.39 0.39 0 0 0 0.43-0.23l0.63-1.47 2.52 2.7a0.39 0.39 0 0 0 0.66-0.34l-1.21-6.27 1.95 1.13a0.39 0.39 0 0 0 0.54-0.16l1.98-3.88 1.98 3.88a0.39 0.39 0 0 0 0.54 0.16l1.95-1.13-1.21 6.27a0.39 0.39 0 0 0 0.66 0.34l2.52-2.7 0.63 1.47a0.39 0.39 0 0 0 0.43 0.23l3.23-0.68-1.11 3.41a0.39 0.39 0 0 0 0.2 0.47l1.26 0.59-5.6 4.54a0.39 0.39 0 0 0-0.12 0.43l0.69 1.91-5.12-0.9a0.57 0.57 0 0 0-0.66 0.58l0.27 5.14z';
function mapleLeaf(): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.setAttribute('class', 'home__leaf');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', MAPLE_LEAF);
  svg.append(path);
  return svg;
}

/** One button of the shared row: an icon over its label. */
function sharedButton(label: string, icon: string, extra: HTMLElement | null = null): HTMLButtonElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'menu__icon');
  // DOMParser keeps the page free of innerHTML; the paths are our own constants.
  const doc = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${icon}</svg>`, 'image/svg+xml');
  svg.append(...Array.from(doc.documentElement.childNodes).map((n) => document.importNode(n, true)));
  return el('button', { class: 'menu__sharedbtn', type: 'button' }, svg, el('span', {}, label), extra);
}

function startBackdrop(stage: HTMLElement): void {
  if (backdrop || backdropLoading) return;
  backdropLoading = true;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  void import('../render/backdrop.ts')
    .then(({ Backdrop }) => Backdrop.open(import.meta.env.BASE_URL, reduced))
    .then((b) => {
      backdropLoading = false;
      // Left home (or turned 3D off) while it loaded.
      if (!stage.isConnected || !settings.view3d) {
        b.dispose();
        return;
      }
      backdrop = b;
      b.el.classList.add('backdrop--hidden');
      stage.insertBefore(b.el, stage.lastElementChild);
      b.whenDrawn(() => requestAnimationFrame(() => b.el.classList.remove('backdrop--hidden')));
    })
    .catch(() => {
      // No WebGL or no room: the still picture is the backdrop.
      backdropLoading = false;
    });
}

/** A main-menu button: a label and a line or two under it. */
function menuButton(label: string, lines: string[], extra = ''): HTMLButtonElement {
  return el(
    'button',
    { class: `menu__item ${extra}`.trim(), type: 'button' },
    el('span', { class: 'menu__label' }, label),
    ...lines.map((l) => el('span', { class: 'menu__sub' }, l)),
  );
}

/** An on/off switch with a label and a short explanation. */
function toggle(label: string, help: string, get: () => boolean, set: (on: boolean) => void): HTMLElement {
  const sw = el('button', { class: 'switch', type: 'button', role: 'switch', 'aria-checked': String(get()) }, el('span', { class: 'switch__knob' }));
  const id = `sw-${label.replace(/\W+/g, '-').toLowerCase()}`;
  sw.setAttribute('aria-labelledby', id);
  sw.addEventListener('click', () => {
    set(!get());
    sw.setAttribute('aria-checked', String(get()));
  });
  return el('div', { class: 'setting setting--switch' }, el('div', {}, el('span', { class: 'setting__label', id }, label), el('span', { class: 'setting__help' }, help)), sw);
}

// Settings apply from the first screen on.
applyTextScale();
applyMenuTheme();
// Ask whether this player is a Longlight Supporter (game/ui/supporter.ts);
// the menu colour follows the answer.
onSupporter(applyMenuTheme);
void checkSupporter();
