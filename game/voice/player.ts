// Plays recorded voice lines in the text game. Which lines are recorded is
// listed in public/voice/timings.json (one entry per audio file); the audio
// itself comes from the studio's asset host. A line without a recording just
// shows no play button, so the game works the same with or without voice.

import { el } from '../ui/dom.ts';
import { VOICE_HOST, voiceKey, type PlayerPreset } from './lines.ts';
import { LIBRARY_TAKES, takeKeys } from './plan.ts';
import { voiceVolume } from '../settings.ts';
import { watchVoice } from '../sound/engine.ts';

const recorded = new Set<string>();
let current: HTMLAudioElement | null = null;

/** Fetch the list of recorded lines once. Safe to call more than once. */
let loading: Promise<void> | null = null;
export function loadRecorded(): Promise<void> {
  loading ??= fetch(`${import.meta.env.BASE_URL}voice/timings.json`)
    .then((r) => r.json() as Promise<{ lines: Record<string, unknown> }>)
    .then((t) => Object.keys(t.lines).forEach((k) => recorded.add(k)))
    .catch(() => {
      // No list: no play buttons. Fine.
    });
  return loading;
}

/** The player's voice: preset 1 until the character screen lets them choose. */
export function preset(): PlayerPreset {
  try {
    return localStorage.getItem('otr.voice') === 'p2' ? 'p2' : 'p1';
  } catch {
    return 'p1';
  }
}

export function playVoice(key: string): void {
  current?.pause();
  const audio = new Audio(`${VOICE_HOST}${key}.mp3`);
  audio.volume = voiceVolume();
  watchVoice(audio);
  current = audio;
  audio.play().catch(() => {
    // Blocked or offline: the text is on screen anyway.
  });
}

/** A small play button for a line, or null when it isn't recorded. */
export function voiceButton(lineId: string | undefined, speaker: string, playerId: string): HTMLElement | null {
  // Voices off in Settings: no play buttons.
  if (!lineId || voiceVolume() === 0) return null;
  const key = voiceKey(lineId, speaker, playerId, preset());
  // Library lines (objections, rulings) have up to three takes; play any one
  // that's recorded, so a line heard every trial doesn't sound canned.
  const takes = takeKeys(key, LIBRARY_TAKES).filter((k) => recorded.has(k));
  if (takes.length === 0) return null;
  const b = el('button', { class: 'voice-btn', type: 'button', 'aria-label': 'Play this line' }, '▶');
  b.addEventListener('click', () => playVoice(takes[Math.floor(Math.random() * takes.length)]!));
  return b;
}
