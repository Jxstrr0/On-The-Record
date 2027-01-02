// Sound effects in words, for players who can't hear them (or play on mute):
// "Gavel", "Gasps from the gallery". Off until switched on in Settings ›
// Sound. Every spoken line is always on screen; this is for the rest, which
// sometimes says something the words don't (how the gallery took a verdict).

import { onSfx } from '../sound/engine.ts';
import type { ShotId } from '../sound/mix.ts';
import { settings } from '../settings.ts';
import { el } from './dom.ts';

/** The effects worth a word. Paper, footsteps and taps are left out: they'd only be noise. */
export const SOUND_WORDS: Partial<Record<ShotId, string>> = {
  'shot.gavel': 'Gavel',
  'shot.gavel2': 'Gavel',
  'shot.allrise': 'The room rises',
  'shot.gasp': 'A gasp',
  'shot.murmur': 'The room murmurs',
  'shot.jury': 'The jury files in',
  'shot.phone': 'The phone rings',
  'shot.knock': 'A knock at the door',
  'shot.applause': 'Applause',
  'shot.gallery.hush': 'The gallery falls quiet',
  'shot.gallery.stir': 'The gallery stirs',
  'shot.gallery.whisper': 'Whispers in the gallery',
  'shot.gallery.gasp.small': 'A sharp breath from the gallery',
  'shot.gallery.sob': 'Someone sobs',
  'shot.gallery.outburst': 'Someone cries out',
  'shot.gallery.leave': 'The gallery files out',
  'shot.verdict.relief': 'Sighs of relief',
  'shot.verdict.shock': 'Gasps of shock',
  'shot.verdict.split': 'A divided murmur',
};

const SHOWS_MS = 2600;

export function startSoundWords(): void {
  let pill: HTMLElement | null = null;
  let timer = 0;
  onSfx((id) => {
    const words = SOUND_WORDS[id];
    if (!words || !settings.soundWords) return;
    pill?.remove();
    pill = el('p', { class: 'sound-word', 'aria-hidden': 'true' }, `[ ${words} ]`);
    // In the gap the room shows through, just above the panels below it.
    const gap = document.querySelector('.set__window')?.getBoundingClientRect();
    if (gap && gap.height > 40) pill.style.top = `${gap.bottom - 38}px`;
    document.body.append(pill);
    window.clearTimeout(timer);
    timer = window.setTimeout(() => pill?.remove(), SHOWS_MS);
  });
}
