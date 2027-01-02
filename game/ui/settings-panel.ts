// The Sound and Display settings, shared by the start screen's Settings panel
// (game/ui/home.ts) and the game menu (game/ui/game-menu.ts). Each is a fold
// whose closed row says what is set; every change applies at once.

import { el } from './dom.ts';
import { deviceLessMotion, DETAILS, MENU_COLOURS, PACES, settings, TEXT_SIZES, voiceVolume } from '../settings.ts';
import { applyVolumes, sfx } from '../sound/engine.ts';
import { playVoice } from '../voice/player.ts';
import { isSupporter } from './supporter.ts';

/** A short sample for the volume setting: Judge Okafor, from the shared library. */
const SAMPLE_LINE = 'stock.okafor.overruled';

/** An on/off switch with a label and a short explanation. */
export function toggle(label: string, help: string, get: () => boolean, set: (on: boolean) => void): HTMLElement {
  const sw = el('button', { class: 'switch', type: 'button', role: 'switch', 'aria-checked': String(get()) }, el('span', { class: 'switch__knob' }));
  const id = `sw-${label.replace(/\W+/g, '-').toLowerCase()}`;
  sw.setAttribute('aria-labelledby', id);
  sw.addEventListener('click', () => {
    set(!get());
    sw.setAttribute('aria-checked', String(get()));
  });
  return el('div', { class: 'setting setting--switch' }, el('div', {}, el('span', { class: 'setting__label', id }, label), el('span', { class: 'setting__help' }, help)), sw);
}

/** One fold: its name, what is set now, and the settings inside. */
export function fold(id: string, name: string, says: () => string, ...body: (HTMLElement | null)[]): HTMLElement {
  const sum = el('span', { class: 'mfold__sum' }, says());
  const d = el('details', { class: 'mfold', 'data-fold': id }, el('summary', {}, el('b', {}, name), sum), el('div', { class: 'mfold__body' }, ...body));
  // Any change inside the fold redraws its summary.
  d.addEventListener('click', () => setTimeout(() => (sum.textContent = says()), 0));
  d.addEventListener('input', () => (sum.textContent = says()));
  return d;
}

/** One fold open at a time inside `box` ("toggle" doesn't bubble, so listen on the way down). */
export function oneFoldOpen(box: HTMLElement): void {
  box.addEventListener(
    'toggle',
    (e) => {
      const d = e.target as HTMLDetailsElement;
      if (!d.classList?.contains('mfold') || !d.open) return;
      for (const x of box.querySelectorAll<HTMLDetailsElement>('details.mfold[open]')) if (x !== d) x.open = false;
    },
    true,
  );
}

/** A row of choices, one of them on. */
function choices<T>(id: string, options: readonly { value: T; label: string }[], get: () => T, set: (v: T) => void, size?: (v: T) => string): HTMLElement {
  const row = el(
    'div',
    { class: `segmented${options.length === 2 ? ' segmented--two' : ''}`, role: 'radiogroup', 'aria-labelledby': id },
    ...options.map((o) => {
      const b = el('button', { type: 'button', role: 'radio', 'aria-checked': String(get() === o.value), ...(size ? { style: size(o.value) } : {}) }, o.label);
      b.addEventListener('click', () => {
        set(o.value);
        for (const x of row.children) x.setAttribute('aria-checked', String(x === b));
      });
      return b;
    }),
  );
  return row;
}
const labelled = (id: string, label: string, control: HTMLElement): HTMLElement => el('div', { class: 'setting' }, el('span', { class: 'setting__label', id }, label), control);

export function soundFold(): HTMLElement {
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

  return fold(
    'sound',
    'Sound',
    () => `voices ${settings.sound ? 'on' : 'off'} · effects ${Math.round(settings.sfx * 100)}%`,
    voices,
    el('div', { class: 'setting' }, el('label', { for: 'set-volume', class: 'setting__label' }, 'Voice volume'), volume),
    sample,
    toggle('Sound effects in words', 'Writes out what you would hear: [ Gavel ], [ Gasps of shock ].', () => settings.soundWords, (on) => (settings.soundWords = on)),
    el('div', { class: 'setting' }, el('label', { for: 'set-sfx', class: 'setting__label' }, 'Sound effects'), sfxSlider),
    el('div', { class: 'setting' }, el('label', { for: 'set-music', class: 'setting__label' }, 'Music'), musicSlider),
    el('p', { class: 'panel__note' }, 'Sound effects covers the rooms too: the hum of the court, the weather on the office glass. Slide either to the left to turn it off.'),
  );
}

/** `on3d`: 3D scenes was just switched on or off. */
export function displayFold(on3d: (on: boolean) => void): HTMLElement {
  // 3D scenes
  const view3d = toggle('3D scenes', 'Off plays the whole game as text: quicker on older phones and slow connections.', () => settings.view3d, (on) => {
    settings.view3d = on;
    on3d(on);
  });

  // Full screen, where the browser offers it (not on an iPhone).
  const full = document.fullscreenEnabled
    ? toggle('Full screen', 'Hides the browser around the game.', () => !!document.fullscreenElement, (on) => {
        void (on ? document.documentElement.requestFullscreen() : document.exitFullscreen()).catch(() => {});
      })
    : null;
  // The browser can leave full screen by itself (Escape), or refuse it.
  const sw = full?.querySelector('.switch');
  if (sw) {
    const paint = (): void => {
      if (sw.isConnected) sw.setAttribute('aria-checked', String(!!document.fullscreenElement));
      else document.removeEventListener('fullscreenchange', paint);
    };
    document.addEventListener('fullscreenchange', paint);
  }
  // A thank-you for Longlight Supporters, so only they see it.
  const supporter = isSupporter();
  const word = <T>(list: readonly { value: T; label: string }[], v: T): string => (list.find((x) => x.value === v)?.label ?? '').toLowerCase();
  return fold(
    'display',
    'Display and pace',
    () => `${settings.view3d ? '3D' : 'Text only'} · text ${word(TEXT_SIZES, settings.textScale)}`,
    labelled('set-text', 'Text size', choices('set-text', TEXT_SIZES, () => settings.textScale, (v) => (settings.textScale = v), (v) => `font-size:${v}rem`)),
    labelled('set-pace', 'Lines in court', choices('set-pace', PACES, () => settings.pace, (v) => (settings.pace = v))),
    el('p', { class: 'panel__note' }, 'Wait for me holds each line until you press Next, for reading at your own speed.'),
    full,
    // When the device already asks for less, there's nothing to switch.
    deviceLessMotion() ? null : toggle('Less motion', 'Cameras hold still and screens change without sliding.', () => settings.lessMotion, (on) => (settings.lessMotion = on)),
    view3d,
    // Which files the rooms and people download (lighterFiles), from the next 3D scene on.
    labelled('set-detail', '3D detail', choices('set-detail', DETAILS, () => settings.detail, (v) => (settings.detail = v))),
    el('p', { class: 'panel__note' }, 'Light downloads less than half as much and looks the same on a phone screen. Auto picks Light on phones and when your browser is saving data.'),
    supporter ? labelled('set-menu', 'Menu colour', choices('set-menu', MENU_COLOURS, () => settings.menu, (v) => (settings.menu = v))) : null,
    supporter ? el('p', { class: 'panel__note' }, 'Lilac menus are a thank-you for supporting Longlight.') : null,
  );
}
