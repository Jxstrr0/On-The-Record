// Sound keeping up with quick taps (docs/SOUND.md, "Keeping up with quick
// taps"): effects play when they were meant to or not at all, leaving a
// screen drops what it had still to play, a room tone or bed asked for again
// while fading out comes back instead of starting over, the music stays
// dipped between one voice line and the next, and files fetched ahead play
// from memory.
//
// The engine runs on the browser's Web Audio and <audio> elements, so these
// tests give it small stand-ins for both and a clock they move by hand.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type Engine = typeof import('../game/sound/engine.ts');

/** A promise the test resolves when it likes (a file arriving). */
function later<T>(): { promise: Promise<T>; resolve: (v: T) => void } {
  let resolve!: (v: T) => void;
  const promise = new Promise<T>((r) => (resolve = r));
  return { promise, resolve };
}

class FakeParam {
  value = 1;
  cancelScheduledValues(): void {}
  setValueAtTime(v: number): void {
    this.value = v;
  }
  linearRampToValueAtTime(v: number): void {
    this.value = v;
  }
  setTargetAtTime(v: number): void {
    this.value = v;
  }
}

class FakeNode {
  gain = new FakeParam();
  connect<T>(n: T): T {
    return n;
  }
  disconnect(): void {}
}

class FakeSource extends FakeNode {
  buffer: unknown = null;
  loop = false;
  startedAt: number | null = null;
  stoppedAt: number | null = null;
  onended: (() => void) | null = null;
  start(at = 0): void {
    this.startedAt = at;
  }
  stop(at = 0): void {
    this.stoppedAt = at;
  }
}

class FakeContext {
  currentTime = 0;
  destination = new FakeNode();
  sources: FakeSource[] = [];
  createGain(): FakeNode {
    return new FakeNode();
  }
  createBufferSource(): FakeSource {
    const s = new FakeSource();
    this.sources.push(s);
    return s;
  }
  createMediaElementSource(): FakeNode {
    return new FakeNode();
  }
  decodeAudioData(): Promise<{ duration: number }> {
    return Promise.resolve({ duration: 2 });
  }
  resume(): Promise<void> {
    return Promise.resolve();
  }
  suspend(): Promise<void> {
    return Promise.resolve();
  }
  close(): Promise<void> {
    return Promise.resolve();
  }
}

class FakeAudio {
  static made: FakeAudio[] = [];
  src = '';
  volume = 1;
  loop = false;
  preload = '';
  crossOrigin: string | null = null;
  ended = false;
  paused = true;
  currentTime = 0;
  private listeners = new Map<string, (() => void)[]>();
  constructor(src?: string) {
    if (src) this.src = src;
    FakeAudio.made.push(this);
  }
  addEventListener(ev: string, fn: () => void): void {
    this.listeners.set(ev, [...(this.listeners.get(ev) ?? []), fn]);
  }
  fire(ev: string): void {
    for (const fn of this.listeners.get(ev) ?? []) fn();
  }
  play(): Promise<void> {
    this.paused = false;
    return Promise.resolve();
  }
  pause(): void {
    this.paused = true;
    this.fire('pause');
  }
  load(): void {}
  removeAttribute(): void {}
}

let ctx: FakeContext;
/** Files the test holds back: url -> its arrival. */
let held: Map<string, ReturnType<typeof later<void>>>;

async function startEngine(): Promise<Engine> {
  vi.resetModules();
  ctx = new FakeContext();
  held = new Map();
  FakeAudio.made = [];
  const listeners: Record<string, (() => void)[]> = {};
  vi.stubGlobal('window', {
    AudioContext: function () {
      return ctx;
    },
    setTimeout: (fn: () => void, ms: number) => setTimeout(fn, ms),
    clearTimeout: (t: ReturnType<typeof setTimeout>) => clearTimeout(t),
    setInterval: (fn: () => void, ms: number) => setInterval(fn, ms),
    clearInterval: (t: ReturnType<typeof setInterval>) => clearInterval(t),
    addEventListener: (ev: string, fn: () => void) => (listeners[ev] = [...(listeners[ev] ?? []), fn]),
    removeEventListener: () => {},
  });
  vi.stubGlobal('document', { hidden: false, addEventListener: () => {} });
  vi.stubGlobal('Audio', FakeAudio);
  vi.stubGlobal('fetch', async (url: string) => {
    await held.get(url)?.promise;
    return { ok: true, arrayBuffer: async () => new ArrayBuffer(8), blob: async () => new Blob(['x']) };
  });
  const engine = await import('../game/sound/engine.ts');
  // The first tap starts sound.
  for (const fn of listeners.pointerdown ?? []) fn();
  await vi.advanceTimersByTimeAsync(0);
  return engine;
}

const SOUND = 'https://assets.longlight.games/ontherecord/sound/';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('effects on time', () => {
  it('plays a little late at once, and drops one too late to belong to its moment', async () => {
    const { startAt, LATE } = await startEngine();
    expect(startAt(2, 1)).toBe(2);
    expect(startAt(2, 2.2)).toBe(2.2);
    expect(startAt(2, 2 + LATE + 0.01)).toBeNull();
  });

  it('counts a delay from when it was asked for, not from when the file arrived', async () => {
    const e = await startEngine();
    const gate = later<void>();
    held.set(`${SOUND}shot.gavel.mp3`, gate);
    e.sfx('shot.gavel', { delay: 1 });
    ctx.currentTime = 0.3; // the file takes 0.3 s to arrive
    gate.resolve();
    await vi.advanceTimersByTimeAsync(0);
    const s = ctx.sources.at(-1)!;
    expect(s.startedAt).toBe(1);
  });

  it('never plays an effect whose file arrives far too late', async () => {
    const e = await startEngine();
    const gate = later<void>();
    held.set(`${SOUND}shot.exhibit.mp3`, gate);
    const before = ctx.sources.length;
    e.sfx('shot.exhibit');
    ctx.currentTime = 2;
    gate.resolve();
    await vi.advanceTimersByTimeAsync(0);
    expect(ctx.sources.length).toBe(before);
  });
});

describe('leaving a screen', () => {
  it('drops the effects still to come and lets one that just started play out', async () => {
    const e = await startEngine();
    e.sfx('shot.gallery.sob', { delay: 2.2 });
    e.sfx('shot.gavel');
    await vi.advanceTimersByTimeAsync(0);
    const [sob, gavel] = ctx.sources.slice(-2) as [FakeSource, FakeSource];
    ctx.currentTime = 0.1;
    e.cancelShots();
    expect(sob.stoppedAt).not.toBeNull();
    expect(gavel.stoppedAt).toBeNull();
  });

  it('drops an effect whose file was still on its way', async () => {
    const e = await startEngine();
    const gate = later<void>();
    held.set(`${SOUND}shot.stamp.mp3`, gate);
    const before = ctx.sources.length;
    e.sfx('shot.stamp', { delay: 1.6 });
    e.cancelShots();
    gate.resolve();
    await vi.advanceTimersByTimeAsync(0);
    expect(ctx.sources.length).toBe(before);
  });
});

describe('quick returns', () => {
  it('brings a room tone back from its fade instead of starting a second copy', async () => {
    const e = await startEngine();
    e.setLoops(['room.office']);
    await vi.advanceTimersByTimeAsync(0);
    const office = () => ctx.sources.filter((s) => s.loop).length;
    expect(office()).toBe(1);
    e.setLoops(['room.provincial']);
    await vi.advanceTimersByTimeAsync(300);
    e.setLoops(['room.office']);
    await vi.advanceTimersByTimeAsync(5000);
    // office once, the court once: no second office tone
    expect(office()).toBe(2);
  });

  it('picks a music bed up where it was when the player comes straight back', async () => {
    const e = await startEngine();
    const beds = () => FakeAudio.made.filter((a) => a.src.includes('music.'));
    e.setMusic('music.theme');
    e.setMusic('music.stage1');
    await vi.advanceTimersByTimeAsync(400);
    e.setMusic('music.theme');
    await vi.advanceTimersByTimeAsync(5000);
    expect(beds().map((a) => a.src.split('/').at(-1))).toEqual(['music.theme.mp3', 'music.stage1.mp3']);
    expect(beds()[0]!.paused).toBe(false);
  });
});

describe('music under the voices', () => {
  it('stays dipped between lines and through two at once, then comes back up', async () => {
    const e = await startEngine();
    const a = new FakeAudio() as unknown as HTMLAudioElement;
    const b = new FakeAudio() as unknown as HTMLAudioElement;
    e.watchVoice(a);
    e.watchVoice(b);
    e.setMusic('music.stage1');
    const fa = a as unknown as FakeAudio;
    const fb = b as unknown as FakeAudio;
    fa.fire('playing');
    fb.fire('playing');
    fa.fire('ended');
    await vi.advanceTimersByTimeAsync(e.DUCK_HOLD * 1000 + 100);
    expect(e.duckLevelNow()).toBe(e.VOICE_DUCK);
    fb.fire('ended');
    // The short gap before the next line: still dipped.
    await vi.advanceTimersByTimeAsync(e.DUCK_HOLD * 500);
    expect(e.duckLevelNow()).toBe(e.VOICE_DUCK);
    fa.fire('playing');
    await vi.advanceTimersByTimeAsync(e.DUCK_HOLD * 1000 + 100);
    expect(e.duckLevelNow()).toBe(e.VOICE_DUCK);
    fa.fire('ended');
    await vi.advanceTimersByTimeAsync(e.DUCK_HOLD * 1000 + 100);
    expect(e.duckLevelNow()).toBe(1);
  });
});

describe('files fetched ahead', () => {
  it('plays from memory once fetched, keeps only a few, and stops trying where it is refused', async () => {
    vi.resetModules();
    let n = 0;
    vi.stubGlobal('window', { setTimeout: () => 0 });
    vi.spyOn(URL, 'createObjectURL').mockImplementation(() => `blob:${++n}`);
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    let refuse = false;
    let calls = 0;
    vi.stubGlobal('fetch', async () => {
      calls++;
      if (refuse) throw new TypeError('refused');
      return { ok: true, blob: async () => new Blob(['x']) };
    });
    const { Fetched } = await import('../game/sound/fetched.ts');
    const f = new Fetched(2);
    f.fetch('a');
    f.fetch('b');
    expect(f.src('a')).toBe('a'); // not here yet: stream it
    await vi.advanceTimersByTimeAsync(0);
    expect(f.src('a')).toMatch(/^blob:/);
    f.fetch('c'); // too many: b, the least recently played, goes
    await vi.advanceTimersByTimeAsync(0);
    expect(f.src('b')).toBe('b');
    expect(f.src('a')).toMatch(/^blob:/);
    refuse = true;
    f.fetch('d');
    f.fetch('e');
    await vi.advanceTimersByTimeAsync(0);
    const before = calls;
    f.fetch('g');
    expect(calls).toBe(before);
  });
});
