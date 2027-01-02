// The sound player: room tones, effects and music (player experience
// suggestion 2). Screens say what should be heard (setLoops for the room,
// setMusic for the bed, sting for a moment that cuts in, sfx for one-shot
// effects) and this works out the fades. Voices stay in game/voice/player.ts;
// while a line plays the music dips under it (watchVoice).
//
// Built to keep up with a player who taps through the menus quickly
// (docs/SOUND.md, "Keeping up with quick taps"): fades are short, a room tone
// or bed that's asked for again while it's still fading out comes back where
// it was instead of starting over, effects play when they were meant to or
// not at all, and leaving a screen (cancelShots) drops the effects it had
// still to play.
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
import { Fetched } from './fetched.ts';

type Mode = 'web' | 'element';
type Bus = 'sfx' | 'music';

/** Fades, in seconds: short, so a quick tap to the next screen is heard at once. */
export const FADES = {
  /** A room tone comes in, and goes. */
  loopIn: 1.2,
  loopOut: 1,
  /** A music bed comes in, and goes (two beds cross over this long). */
  musicIn: 1.2,
  musicOut: 1.2,
} as const;
/** The music under a voice line, and how long it waits after a line before coming back up
 *  (so it doesn't swell in the short gap between one line and the next). */
export const VOICE_DUCK = 0.45;
export const DUCK_HOLD = 0.6;
/** An effect that can't start within this many seconds of when it was meant to is dropped:
 *  a gavel or a gasp heard half a second late belongs to nothing. */
export const LATE = 0.5;
/** Effects most screens use, fetched as soon as sound starts. */
const COMMON: ShotId[] = ['shot.page', 'shot.file.open', 'shot.door.open', 'shot.stamp', 'shot.papers'];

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
  /** Fade out and stop; `gone` runs once it has actually stopped. */
  stop(secs: number, gone?: () => void): void;
  /** Asked for again while fading out: stop stopping (then fadeTo brings it back up). */
  revive(): void;
  /** Re-apply the slider (element mode multiplies it in by hand). */
  refresh(): void;
}

/** Room tones and beds still fading out, by id: one asked for again comes back from here. */
const fading = new Map<string, Track>();

/** Fade a track out, keeping it where a quick return can bring it back until it has stopped. */
function retire(t: Track, secs: number): void {
  fading.get(t.id)?.stop(0);
  fading.set(t.id, t);
  t.stop(secs, () => {
    if (fading.get(t.id) === t) fading.delete(t.id);
    // A room tone nobody is using gives its memory back (about 9 MB each, unpacked).
    if (!loops.has(t.id) && !fading.has(t.id)) buffers.delete(t.id);
  });
}

/** A track still fading out, taken back (null if there's none). */
function reclaim(id: string): Track | null {
  const t = fading.get(id);
  if (!t) return null;
  fading.delete(id);
  t.revive();
  return t;
}

/** A track on an <audio> element (music in both modes; everything in element mode). */
class ElementTrack implements Track {
  readonly el: HTMLAudioElement;
  private level = 0;
  private gain: GainNode | null = null;
  private timer = 0;
  private stopTimer = 0;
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
    // Music fetched ahead (preloadMusic) starts at once from memory.
    this.el.src = b === 'music' ? ahead.src(url(id)) : url(id);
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

  stop(secs: number, gone?: () => void): void {
    this.stopped = true;
    this.fadeTo(0, secs);
    window.clearTimeout(this.stopTimer);
    this.stopTimer = window.setTimeout(() => {
      window.clearInterval(this.timer);
      this.el.pause();
      this.el.removeAttribute('src');
      this.el.load();
      gone?.();
    }, secs * 1000 + 100);
  }

  revive(): void {
    window.clearTimeout(this.stopTimer);
    this.stopped = false;
  }

  /** Played to the end (a bed that has finished, waiting out its rest). */
  get ended(): boolean {
    return this.el.ended;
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
  private stopTimer = 0;
  readonly id: string;
  private readonly mix: number;

  constructor(id: string, mix: number) {
    this.id = id;
    this.mix = mix;
    const c = ctx as AudioContext;
    this.gain = c.createGain();
    this.gain.gain.value = 0;
    this.gain.connect(bus.sfx as GainNode);
    this.begin();
  }

  /** Start the loop once its file is here (unless it was let go first). */
  private begin(): void {
    const c = ctx as AudioContext;
    void buffer(this.id).then((b) => {
      if (!b || this.stopped || this.src) return;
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

  stop(secs: number, gone?: () => void): void {
    this.stopped = true;
    this.fadeTo(0, secs);
    window.clearTimeout(this.stopTimer);
    this.stopTimer = window.setTimeout(() => {
      try {
        this.src?.stop();
      } catch {
        // Already stopped.
      }
      this.src = null;
      this.gain.disconnect();
      gone?.();
    }, secs * 1000 + 100);
  }

  revive(): void {
    window.clearTimeout(this.stopTimer);
    this.stopped = false;
    // Let go before its file arrived: start it now.
    if (!this.src) this.begin();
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
      preload(COMMON);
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
    if (hidden) for (const v of [...voices]) setAside(v);
    else {
      for (const v of aside) {
        // Not allowed to carry on: the line gives up, as if it had never loaded.
        v.play().catch(() => v.dispatchEvent(new Event('error')));
      }
      aside.clear();
    }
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
      retire(t, FADES.loopOut);
      loops.delete(id);
    }
  }
  for (const id of want) {
    if (loops.has(id)) continue;
    // Back to a room just left: its tone is still fading out, so it comes back up from there.
    const mix = LOOPS[id];
    const t: Track = reclaim(id) ?? (mode === 'web' ? new BufferLoop(id, mix) : new ElementTrack(id, 'sfx', mix, true));
    t.fadeTo(1, FADES.loopIn);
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
  if (music) retire(music, FADES.musicOut);
  music = null;
  if (!want) return;
  const id = want.id;
  // Back to a screen just left: its bed is still fading out, so it picks up where it was.
  const back = reclaim(id);
  if (back instanceof ElementTrack && !back.ended) {
    music = back;
    back.fadeTo(1, FADES.musicIn);
    return;
  }
  back?.stop(0);
  const t: ElementTrack = new ElementTrack(id, 'music', MUSIC[id], false, () => {
    // Played through: rest, then play it again if it's still the one wanted.
    if (music !== t) return;
    music = null;
    restTimer = window.setTimeout(() => {
      if (wantMusic?.id === id) applyMusic();
    }, (wantMusic?.id === id ? wantMusic.rest : REST_SECS.scene) * 1000);
  });
  t.fadeTo(1, FADES.musicIn);
  music = t;
}

/** Music in memory, for preloadMusic: a few beds and stings (a bed is about 2 MB). */
const ahead = new Fetched(6);

/**
 * Fetch music that's about to be wanted (the trial's next beds, the verdict's
 * stings, a promotion's pieces), so it starts on time instead of after a
 * download. Web mode only (it needs the asset host's CORS); harmless otherwise.
 */
export function preloadMusic(ids: MusicId[]): void {
  if (!mode) void unlocking?.then(() => preloadMusic(ids));
  else if (mode === 'web' && busLevel('music') > 0) for (const id of ids) ahead.fetch(url(id));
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
        setDuck(voiceLevel(), 3);
      }
    });
    t.fadeTo(1, 0.05);
    stingTrack = t;
  });
}

/** Stop a sting early (leaving the screen it belonged to). */
export function stopSting(): void {
  if (!stingTrack) return;
  stingTrack.stop(FADES.musicOut);
  stingTrack = null;
  setDuck(voiceLevel(), FADES.musicIn);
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

/** Voice lines playing now (the music stays dipped while any is). */
const voices = new Set<HTMLAudioElement>();
let holdTimer = 0;

/** Lines cut off by leaving the tab or locking the phone: they carry on from the same word on return. */
const aside = new Set<HTMLAudioElement>();

function setAside(audio: HTMLAudioElement): void {
  aside.add(audio);
  audio.pause();
}

/** Stop a line, even one waiting for the player's return (which then never comes back). */
export function stopLine(audio: HTMLAudioElement | null): void {
  if (audio && aside.delete(audio)) audio.dispatchEvent(new Event('pause'));
  else audio?.pause();
}

/** This line is only waiting for the player to come back: it hasn't ended. */
export function voiceWaiting(audio: HTMLAudioElement): boolean {
  return aside.has(audio);
}

/** Where the bed sits with the voices as they are now (a sting aside). */
function voiceLevel(): number {
  return voices.size ? VOICE_DUCK : 1;
}

/** A voice line started or stopped: dip at once; come back up only once no line has played for a moment. */
function voicesChanged(): void {
  window.clearTimeout(holdTimer);
  if (stingTrack) return;
  if (voices.size) {
    if (duck !== VOICE_DUCK) setDuck(VOICE_DUCK, 0.25);
    return;
  }
  holdTimer = window.setTimeout(() => {
    if (!voices.size && !stingTrack) setDuck(1, 1);
  }, DUCK_HOLD * 1000);
}

/** Where the music bed's dip sits now (1 = none); for the tests. */
export function duckLevelNow(): number {
  return duck;
}

/** Dip the music for as long as this voice line plays (two lines at once count as one dip). */
export function watchVoice(audio: HTMLAudioElement): void {
  audio.addEventListener('playing', () => {
    // It finished loading after the player left.
    if (document.hidden) return setAside(audio);
    voices.add(audio);
    voicesChanged();
  });
  for (const ev of ['pause', 'ended', 'error', 'emptied'] as const)
    audio.addEventListener(ev, () => {
      if (voices.delete(audio)) voicesChanged();
    });
}

// ---------------------------------------------------------------------------
// One-shot effects.

/** Bumped by cancelShots: an effect asked for before it is dropped if it hasn't started. */
let shotGen = 0;
/** Effects started or waiting to start (web mode), with when they start on the audio clock. */
const shotsLive = new Set<{ src: AudioBufferSourceNode; gain: GainNode; at: number }>();
/** Effects waiting on a timer, and playing on elements (element mode). */
const shotTimers = new Set<number>();
const shotEls = new Set<HTMLAudioElement>();

/** When an effect meant for `at` should start, given the clock says `now`: at once if it's a
 *  little late, never if it's later than LATE (seconds, either clock). */
export function startAt(at: number, now: number): number | null {
  if (now > at + LATE) return null;
  return Math.max(at, now);
}

/**
 * Play an effect once. `delay` in seconds; `level` scales its mix. It plays
 * `delay` seconds after this call, even when its file has to arrive first;
 * if it can't make it within LATE of that, it isn't played at all.
 */
export function sfx(id: ShotId, opts: { delay?: number; level?: number } = {}): void {
  tellSfx(id, opts.delay ?? 0);
  play(id, opts);
}

/** Who writes effects out in words (game/ui/sound-words.ts). Told as each is due, even when the sliders are at 0. */
let heard: ((id: ShotId) => void) | null = null;
export function onSfx(tell: (id: ShotId) => void): void {
  heard = tell;
}
function tellSfx(id: ShotId, delay: number): void {
  if (!heard) return;
  const gen = shotGen;
  setTimeout(() => gen === shotGen && heard?.(id), delay * 1000);
}

function play(id: ShotId, opts: { delay?: number; level?: number }): void {
  if (busLevel('sfx') === 0) return;
  const delay = Math.max(0, opts.delay ?? 0);
  const gen = shotGen;
  if (!mode) {
    // The tap that starts sound is this one: play once it has started, on the same schedule.
    if (!unlocking) return;
    const asked = performance.now();
    void unlocking.then(() => {
      if (gen !== shotGen) return;
      const left = delay - (performance.now() - asked) / 1000;
      if (left >= -LATE) play(id, { ...opts, delay: Math.max(0, left) });
    });
    return;
  }
  const mix = SHOTS[id] * (opts.level ?? 1);
  if (mode === 'web' && ctx) {
    const c = ctx;
    const meant = c.currentTime + delay;
    void buffer(id).then((b) => {
      if (!b || gen !== shotGen) return;
      const at = startAt(meant, c.currentTime);
      if (at === null) return;
      const src = c.createBufferSource();
      const gain = c.createGain();
      gain.gain.value = mix;
      src.buffer = b;
      src.connect(gain).connect(bus.sfx as GainNode);
      const rec = { src, gain, at };
      shotsLive.add(rec);
      src.onended = () => {
        shotsLive.delete(rec);
        gain.disconnect();
      };
      src.start(at);
    });
    return;
  }
  const start = (): void => {
    if (gen !== shotGen) return;
    const a = new Audio(url(id));
    a.volume = clamp(mix * busLevel('sfx'));
    shotEls.add(a);
    const done = (): void => void shotEls.delete(a);
    a.addEventListener('ended', done);
    a.addEventListener('error', done);
    a.play().catch(done);
  };
  if (!delay) return start();
  const timer = window.setTimeout(() => {
    shotTimers.delete(timer);
    start();
  }, delay * 1000);
  shotTimers.add(timer);
}

/**
 * Leaving a screen: the effects it asked for that haven't started yet are
 * dropped (a sob after the verdict, the stamp on the result) and long ones
 * already playing fade out quickly, so nothing from the last screen plays
 * over the next one. An effect that has only just started plays out.
 * `playing: false` drops only the ones still to come (a scene moving to its
 * next step, where the applause may ring on).
 */
export function cancelShots(opts: { playing?: boolean } = {}): void {
  const fade = opts.playing !== false;
  shotGen++;
  for (const t of shotTimers) window.clearTimeout(t);
  shotTimers.clear();
  if (ctx) {
    const now = ctx.currentTime;
    for (const rec of shotsLive) {
      try {
        if (rec.at > now + 0.02) rec.src.stop();
        else if (fade && now - rec.at > 0.3) {
          rec.gain.gain.setTargetAtTime(0, now, 0.08);
          rec.src.stop(now + 0.35);
        }
      } catch {
        // Already stopped.
      }
    }
  }
  if (!fade) return;
  for (const a of shotEls) if (a.currentTime > 0.3) a.pause();
  shotEls.clear();
}

/** Fetch effects ahead so the first gavel isn't late (web mode; harmless otherwise). */
export function preload(ids: ShotId[]): void {
  if (!mode) void unlocking?.then(() => preload(ids));
  else if (mode === 'web' && busLevel('sfx') > 0) for (const id of ids) void buffer(id);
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
