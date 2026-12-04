// The sound player: room tones, effects and music (player experience
// suggestion 2). Screens say what should be heard (setLoops for the room,
// setMusic for the bed, sting for a moment that cuts in, sfx for one-shot
// effects) and this works out the fades. Voices stay in game/voice/player.ts;
// while a line plays the music dips under it (duckForVoice).
//
// Two ways to play, picked once the player first taps (browsers only allow
// sound after a tap):
//   web      Web Audio: room tones loop with no gap and every level, iPhones
//            included, follows the sliders. Needs the asset host to share
//            its files with the game's address (CORS).
//   element  Plain <audio> elements, when the asset host doesn't share:
//            everything still plays, but iPhones ignore volume levels, so
//            there the sliders only mute or unmute.
// Nothing here ever throws: a blocked or offline sound is just silence.

import { settings } from '../settings.ts';
import { LOOPS, MUSIC, REST_SECS, SHOTS, SOUND_HOST, type LoopId, type MusicId, type ShotId } from './mix.ts';

type Mode = 'web' | 'element';
type Bus = 'sfx' | 'music';

const FADE = 1.5;
const url = (id: string): string => `${SOUND_HOST}${id}.mp3`;
const clamp = (n: number): number => Math.min(1, Math.max(0, n));

let mode: Mode | null = null;
let ctx: AudioContext | null = null;
const bus: Partial<Record<Bus, GainNode>> = {};
/** The music's dip under a voice line or a sting (1 = none). */
let duck = 1;
let duckNode: GainNode | null = null;

// ---- what the screens asked for (kept, so it can start after the first tap) ----
let wantLoops: LoopId[] = [];
let wantMusic: { id: MusicId; rest: number } | null = null;

/** The level a bus plays at: its slider, 0 to 1. */
function busLevel(b: Bus): number {
  return clamp(b === 'sfx' ? settings.sfx : settings.music);
}

// ---------------------------------------------------------------------------
// Tracks: one playing sound that can fade in, fade out and stop.

interface Track {
  id: string;
  fadeTo(level: number, secs: number): void;
  stop(secs: number): void;
  /** Re-apply the slider (element mode multiplies it in by hand). */
  refresh(): void;
}

/** A track on an <audio> element (music in both modes; everything in element mode). */
class ElementTrack implements Track {
  readonly el: HTMLAudioElement;
  private level = 0;
  private gain: GainNode | null = null;
  private timer = 0;
  private stopped = false;
  readonly id: string;
  private readonly b: Bus;
  private readonly mix: number;
  private readonly onEnd: (() => void) | undefined;

  constructor(id: string, b: Bus, mix: number, loop: boolean, onEnd?: () => void) {
    this.id = id;
    this.b = b;
    this.mix = mix;
    this.onEnd = onEnd;
    this.el = new Audio();
    this.el.preload = 'auto';
    this.el.loop = loop;
    if (mode === 'web' && ctx) {
      // Routed through Web Audio so the level holds on iPhones too.
      this.el.crossOrigin = 'anonymous';
      const src = ctx.createMediaElementSource(this.el);
      this.gain = ctx.createGain();
      this.gain.gain.value = 0;
      src.connect(this.gain).connect(b === 'music' && duckNode ? duckNode : (bus[b] as GainNode));
    } else {
      this.el.volume = 0;
    }
    this.el.src = url(id);
    this.el.addEventListener('ended', () => !this.stopped && this.onEnd?.());
    this.el.play().catch(() => {
      // Blocked or offline: silence.
    });
  }

  /** The element's own volume in element mode: the mix, the slider and the dip, all by hand. */
  private apply(level: number): void {
    const dip = this.b === 'music' ? duck : 1;
    this.el.volume = clamp(level * this.mix * busLevel(this.b) * dip);
  }

  fadeTo(level: number, secs: number): void {
    const target = clamp(level);
    if (this.gain && ctx) {
      const g = this.gain.gain;
      g.cancelScheduledValues(ctx.currentTime);
      g.setValueAtTime(g.value, ctx.currentTime);
      g.linearRampToValueAtTime(target * this.mix, ctx.currentTime + Math.max(0.01, secs));
      this.level = target;
      return;
    }
    // Element mode: step the volume by hand.
    window.clearInterval(this.timer);
    const from = this.level;
    const start = performance.now();
    const ms = Math.max(1, secs * 1000);
    this.timer = window.setInterval(() => {
      const t = Math.min(1, (performance.now() - start) / ms);
      this.level = from + (target - from) * t;
      this.apply(this.level);
      if (t >= 1) window.clearInterval(this.timer);
    }, 50);
  }

  stop(secs: number): void {
    this.stopped = true;
    this.fadeTo(0, secs);
    window.setTimeout(() => {
      window.clearInterval(this.timer);
      this.el.pause();
      this.el.removeAttribute('src');
      this.el.load();
    }, secs * 1000 + 100);
  }

  refresh(): void {
    if (!this.gain) this.apply(this.level);
  }

  pause(on: boolean): void {
    if (this.stopped) return;
    if (on) this.el.pause();
    else
      this.el.play().catch(() => {
        // Still blocked: silence.
      });
  }
}

/** A room tone decoded into memory and looped with no gap (web mode). */
class BufferLoop implements Track {
  private src: AudioBufferSourceNode | null = null;
  private gain: GainNode;
  private stopped = false;
  readonly id: string;
  private readonly mix: number;

  constructor(id: string, mix: number) {
    this.id = id;
    this.mix = mix;
    const c = ctx as AudioContext;
    this.gain = c.createGain();
    this.gain.gain.value = 0;
    this.gain.connect(bus.sfx as GainNode);
    void buffer(id).then((b) => {
      if (!b || this.stopped) return;
      const s = c.createBufferSource();
      s.buffer = b;
      s.loop = true;
      // Each file starts somewhere different, so two rooms never pulse together.
      s.connect(this.gain);
      s.start(0, Math.random() * b.duration);
      this.src = s;
    });
  }

  fadeTo(level: number, secs: number): void {
    const c = ctx as AudioContext;
    const g = this.gain.gain;
    g.cancelScheduledValues(c.currentTime);
    g.setValueAtTime(g.value, c.currentTime);
    g.linearRampToValueAtTime(clamp(level) * this.mix, c.currentTime + Math.max(0.01, secs));
  }

  stop(secs: number): void {
    this.stopped = true;
    this.fadeTo(0, secs);
    const s = this.src;
    window.setTimeout(() => {
      try {
        s?.stop();
      } catch {
        // Already stopped.
      }
      this.gain.disconnect();
    }, secs * 1000 + 100);
  }

  refresh(): void {
    // The bus carries the slider.
  }
}

const buffers = new Map<string, Promise<AudioBuffer | null>>();
function buffer(id: string): Promise<AudioBuffer | null> {
  let p = buffers.get(id);
  if (!p) {
    p = fetch(url(id), { mode: 'cors' })
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((a) => (ctx as AudioContext).decodeAudioData(a))
      .catch(() => {
        buffers.delete(id);
        return null;
      });
    buffers.set(id, p);
  }
  return p;
}

// ---------------------------------------------------------------------------
// Starting up: the first tap anywhere unlocks sound.

let unlocking: Promise<void> | null = null;

function unlock(): Promise<void> {
  unlocking ??= (async () => {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AC) {
      try {
        ctx = new AC();
        void ctx.resume();
      } catch {
        ctx = null;
      }
    }
    // Web Audio needs the asset host to share its files (CORS): a small file tells.
    let shares = false;
    if (ctx) {
      try {
        const r = await fetch(url('shot.tap'), { mode: 'cors' });
        shares = r.ok;
        if (shares) buffers.set('shot.tap', r.arrayBuffer().then((a) => (ctx as AudioContext).decodeAudioData(a)).catch(() => null));
      } catch {
        shares = false;
      }
    }
    if (shares && ctx) {
      mode = 'web';
      for (const b of ['sfx', 'music'] as const) {
        const g = ctx.createGain();
        g.gain.value = busLevel(b);
        g.connect(ctx.destination);
        bus[b] = g;
      }
      duckNode = ctx.createGain();
      duckNode.connect(bus.music as GainNode);
    } else {
      mode = 'element';
      void ctx?.close();
      ctx = null;
    }
    applyLoops();
    applyMusic();
  })();
  return unlocking;
}

if (typeof window !== 'undefined') {
  const first = (): void => {
    void unlock();
    window.removeEventListener('pointerdown', first, true);
    window.removeEventListener('keydown', first, true);
  };
  window.addEventListener('pointerdown', first, true);
  window.addEventListener('keydown', first, true);
  // A hidden tab goes quiet, and comes back where it was.
  document.addEventListener('visibilitychange', () => {
    const hidden = document.hidden;
    if (ctx) void (hidden ? ctx.suspend() : ctx.resume());
    for (const t of [...loops.values(), ...(music ? [music] : []), ...(stingTrack ? [stingTrack] : [])]) if (t instanceof ElementTrack) t.pause(hidden);
  });
}

// ---------------------------------------------------------------------------
// Room tones.

const loops = new Map<string, Track>();

/** The room tones and weather that should be heard now ([] for none). */
export function setLoops(ids: LoopId[]): void {
  wantLoops = ids;
  applyLoops();
}

/** The room tones asked for now (the office chatter only talks over an office's). */
export function loopsNow(): readonly LoopId[] {
  return wantLoops;
}

function applyLoops(): void {
  if (!mode) return;
  const want = new Set(busLevel('sfx') > 0 ? wantLoops : []);
  for (const [id, t] of loops) {
    if (!want.has(id as LoopId)) {
      t.stop(FADE * 1.5);
      loops.delete(id);
    }
  }
  for (const id of want) {
    if (loops.has(id)) continue;
    const mix = LOOPS[id];
    const t: Track = mode === 'web' ? new BufferLoop(id, mix) : new ElementTrack(id, 'sfx', mix, true);
    t.fadeTo(1, FADE * 2);
    loops.set(id, t);
  }
}

// ---------------------------------------------------------------------------
// Music: one bed at a time, crossfaded; stings cut in over it.

let music: ElementTrack | null = null;
let restTimer = 0;

/**
 * The music bed for this screen, or null for none. A bed plays through, rests
 * `rest` seconds (the scene default when left out) and plays again; asking for
 * the bed that's already playing changes nothing.
 */
export function setMusic(id: MusicId | null, rest: number = REST_SECS.scene): void {
  if (wantMusic?.id === id) return;
  wantMusic = id ? { id, rest } : null;
  applyMusic();
}

function applyMusic(): void {
  if (!mode) return;
  window.clearTimeout(restTimer);
  const want = busLevel('music') > 0 ? wantMusic : null;
  if (music && music.id === want?.id) return;
  music?.stop(FADE * 2);
  music = null;
  if (!want) return;
  const id = want.id;
  const t = new ElementTrack(id, 'music', MUSIC[id], false, () => {
    // Played through: rest, then play it again if it's still the one wanted.
    if (music !== t) return;
    music = null;
    restTimer = window.setTimeout(() => {
      if (wantMusic?.id === id) applyMusic();
    }, want.rest * 1000);
  });
  t.fadeTo(1, FADE * 2);
  music = t;
}

let stingTrack: ElementTrack | null = null;

/**
 * A short piece that cuts in over the bed (a verdict, a promotion, an ending):
 * the bed dips while it plays and comes back after.
 */
export function sting(id: MusicId): void {
  void unlock().then(() => {
    if (busLevel('music') === 0) return;
    stingTrack?.stop(0.5);
    setDuck(0.15, 0.8);
    const t = new ElementTrack(id, 'music', MUSIC[id], false, () => {
      if (stingTrack === t) {
        stingTrack = null;
        setDuck(1, 3);
      }
    });
    t.fadeTo(1, 0.05);
    stingTrack = t;
  });
}

/** Stop a sting early (leaving the screen it belonged to). */
export function stopSting(): void {
  if (!stingTrack) return;
  stingTrack.stop(FADE);
  stingTrack = null;
  setDuck(1, 2);
}

/** Dip the music bed (not stings) to `level` over `secs`. */
function setDuck(level: number, secs: number): void {
  duck = level;
  if (duckNode && ctx) {
    const g = duckNode.gain;
    g.cancelScheduledValues(ctx.currentTime);
    g.setValueAtTime(g.value, ctx.currentTime);
    g.linearRampToValueAtTime(level, ctx.currentTime + secs);
  } else {
    // Element mode: the bed's own volume carries the dip.
    music?.refresh();
  }
}

/** A recorded voice line started (true) or finished (false): the music dips under it. */
export function duckForVoice(on: boolean): void {
  if (stingTrack) return;
  setDuck(on ? 0.45 : 1, on ? 0.3 : 1.2);
}

/** Dip the music for as long as this voice line plays. */
export function watchVoice(audio: HTMLAudioElement): void {
  audio.addEventListener('playing', () => duckForVoice(true));
  for (const ev of ['pause', 'ended', 'error'] as const) audio.addEventListener(ev, () => duckForVoice(false));
}

// ---------------------------------------------------------------------------
// One-shot effects.

/** Play an effect once. `delay` in seconds; `level` scales its mix. */
export function sfx(id: ShotId, opts: { delay?: number; level?: number } = {}): void {
  if (!mode || busLevel('sfx') === 0) return;
  const mix = SHOTS[id] * (opts.level ?? 1);
  if (mode === 'web' && ctx) {
    const c = ctx;
    void buffer(id).then((b) => {
      if (!b) return;
      const s = c.createBufferSource();
      const g = c.createGain();
      g.gain.value = mix;
      s.buffer = b;
      s.connect(g).connect(bus.sfx as GainNode);
      s.start(c.currentTime + (opts.delay ?? 0));
    });
    return;
  }
  const play = (): void => {
    const a = new Audio(url(id));
    a.volume = clamp(mix * busLevel('sfx'));
    a.play().catch(() => {
      // Blocked or offline: silence.
    });
  };
  if (opts.delay) window.setTimeout(play, opts.delay * 1000);
  else play();
}

/** Fetch effects ahead so the first gavel isn't late (web mode; harmless otherwise). */
export function preload(ids: ShotId[]): void {
  if (mode === 'web') for (const id of ids) void buffer(id);
}

// ---------------------------------------------------------------------------
// The sliders.

/** The Settings sliders moved: apply them now (and start or stop what a slider at 0 silenced). */
export function applyVolumes(): void {
  void unlock().then(() => {
    if (ctx) {
      for (const b of ['sfx', 'music'] as const) {
        const g = bus[b];
        if (g) g.gain.setTargetAtTime(busLevel(b), ctx.currentTime, 0.05);
      }
    }
    for (const t of loops.values()) t.refresh();
    music?.refresh();
    stingTrack?.refresh();
    applyLoops();
    applyMusic();
  });
}
