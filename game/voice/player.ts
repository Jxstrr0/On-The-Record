// Plays recorded voice lines in the text game. Which lines are recorded is
// listed in public/voice/timings.json (one entry per audio file; the game
// reads a short list made from it, game/voice/timings.ts); the audio itself
// comes from the studio's asset host. A line without a recording just
// shows no play button, so the game works the same with or without voice.

import { el } from '../ui/dom.ts';
import { VOICE_HOST, voiceKey, type PlayerPreset } from './lines.ts';
import { LIBRARY_TAKES, takeKeys } from './plan.ts';
import { voiceVolume } from '../settings.ts';
import { stopLine, voiceWaiting, watchVoice } from '../sound/engine.ts';
import { Fetched } from '../sound/fetched.ts';
import { fileOf, isRecorded } from './timings.ts';

export { loadRecorded } from './timings.ts';

let current: HTMLAudioElement | null = null;

/** Lines fetched ahead of when they're said (primeVoice): a few dozen short files. */
const ahead = new Fetched(30);
const remote = (key: string): string => `${VOICE_HOST}${fileOf(key)}.mp3`;

/** Where to play a voice file from: memory if it was fetched ahead, otherwise the asset host. */
export function voiceSrc(key: string): string {
  return ahead.src(remote(key));
}

/**
 * Fetch the lines about to be said (every recorded take of each key), so
 * each starts the moment it's its turn instead of after a download, and the
 * mouth and the voice start together. Nothing happens with voices off.
 */
export function primeVoice(keys: readonly (string | null | undefined)[]): void {
  for (const key of keys) if (key) for (const take of recordedTakes(key)) ahead.fetch(remote(take));
}

/** The player's voice: preset 1 until the character screen lets them choose. */
export function preset(): PlayerPreset {
  try {
    return localStorage.getItem('otr.voice') === 'p2' ? 'p2' : 'p1';
  } catch {
    return 'p1';
  }
}

/**
 * Play one voice file. `onEnd` runs once when it finishes, or at once if it
 * can't play (blocked, offline, or another line cut in), so a caller that
 * waits on the voice never waits forever.
 */
/** How long a recorded line may take to start, in ms. */
const STALL_MS = 8000;

export function playVoice(key: string, onEnd?: (played: boolean) => void, level = 1): HTMLAudioElement {
  stopLine(current);
  const audio = new Audio(voiceSrc(key));
  audio.volume = voiceVolume() * level;
  watchVoice(audio);
  current = audio;
  let ended = false;
  const end = (played: boolean): void => {
    if (ended) return;
    ended = true;
    onEnd?.(played);
  };
  audio.addEventListener('ended', () => end(true));
  audio.addEventListener('error', () => end(false));
  // Paused by the next line: count it as done (but not while the tab is hidden: it carries on).
  audio.addEventListener('pause', () => {
    if (!audio.ended && !voiceWaiting(audio)) end(false);
  });
  // A stalled download never ends or fails by itself: give it up, so the scene moves on.
  setTimeout(() => {
    if (ended || audio.currentTime > 0 || voiceWaiting(audio)) return;
    stopLine(audio);
    end(false);
  }, STALL_MS);
  audio.play().catch(() => {
    // Blocked or offline: the text is on screen anyway.
    end(false);
  });
  return audio;
}

/** A line is playing right now. */
export function voiceBusy(): boolean {
  return !!current && !current.paused && !current.ended;
}

/** Stop whatever line is playing (leaving a scene, skipping it). */
export function stopVoice(): void {
  stopLine(current);
  current = null;
}

/** The recorded takes of a voice file key (the key, then .t2 and .t3); empty with voices off. */
export function recordedTakes(key: string): string[] {
  if (voiceVolume() === 0) return [];
  return takeKeys(key, LIBRARY_TAKES).filter((k) => isRecorded(k));
}

/** Play one recorded take of a key, picked at random; false (and nothing plays) when none is recorded. */
export function playTake(key: string, onEnd?: (played: boolean) => void): boolean {
  const takes = recordedTakes(key);
  if (takes.length === 0) return false;
  playVoice(takes[Math.floor(Math.random() * takes.length)]!, onEnd);
  return true;
}

/** A small play button for a line, or null when it isn't recorded. `instead` may say the line itself (true: it did). */
export function voiceButton(lineId: string | undefined, speaker: string, playerId: string, instead?: () => boolean): HTMLElement | null {
  // Voices off in Settings: no play buttons.
  if (!lineId || voiceVolume() === 0) return null;
  const key = voiceKey(lineId, speaker, playerId, preset());
  // Library lines (objections, rulings) have up to three takes; play any one
  // that's recorded, so a line heard every trial doesn't sound canned.
  const takes = takeKeys(key, LIBRARY_TAKES).filter((k) => isRecorded(k));
  if (takes.length === 0) return null;
  const b = el('button', { class: 'voice-btn', type: 'button', 'aria-label': 'Play this line' }, '▶');
  b.addEventListener('click', () => {
    if (!instead?.()) playVoice(takes[Math.floor(Math.random() * takes.length)]!);
  });
  return b;
}

/** A play button for a voice file key (any recorded take), or null when none is recorded. */
export function takeButton(key: string): HTMLElement | null {
  if (recordedTakes(key).length === 0) return null;
  const b = el('button', { class: 'voice-btn', type: 'button', 'aria-label': 'Play this line' }, '▶');
  b.addEventListener('click', () => playTake(key));
  return b;
}

/** Play recorded keys one after another (unrecorded ones are skipped), with a short gap between. */
export function playInTurn(keys: string[], gapMs = 450): void {
  const left = keys.filter((k) => recordedTakes(k).length);
  primeVoice(left);
  const go = (): void => {
    const k = left.shift();
    if (k) playTake(k, (played) => played && left.length && window.setTimeout(go, gapMs));
  };
  go();
}
