// Getting through a bad connection. The 3D rooms and people are big downloads,
// and a phone on a train drops one now and then. Anything that loads them goes
// through retry(), and anything that still didn't arrive is asked for again
// once the connection is back (whenBack), so a lost signal never leaves an
// empty chair or a dark room for the rest of the visit.

/** The browser can't draw 3D at all: no download will help, so nothing tries again. */
export class NoGraphics extends Error {}

/** Waits between tries, in ms: a blip is over in a second, a tunnel takes longer. */
const WAITS = [600, 2200];

const pause = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));

/** Run a download, and run it again after each wait if it fails. Rejects with the last failure. */
export async function retry<T>(load: () => Promise<T>, waits: readonly number[] = WAITS): Promise<T> {
  for (const ms of waits) {
    try {
      return await load();
    } catch (e) {
      if (e instanceof NoGraphics) throw e;
      await pause(ms);
    }
  }
  return load();
}

/** How long to leave it before asking again when the browser never says the connection is back, in ms. */
const AGAIN_MS = [12_000, 30_000, 60_000];

/**
 * Something didn't load: call `go` once, when the browser says the connection
 * is back or after a while (longer each `tries`), whichever comes first.
 * Returns a way to call it off.
 */
export function whenBack(go: () => void, tries = 0): () => void {
  const stop = (): void => {
    clearTimeout(timer);
    window.removeEventListener('online', run);
  };
  const run = (): void => {
    stop();
    go();
  };
  const timer = setTimeout(run, AGAIN_MS[Math.min(tries, AGAIN_MS.length - 1)]);
  window.addEventListener('online', run);
  return stop;
}

/** How much of several downloads is in, as one share from 0 to 1 that never goes back. */
export class Progress {
  private parts: number[] = [];
  private best = 0;
  private readonly tell: ((share: number) => void) | undefined;

  constructor(tell?: (share: number) => void) {
    this.tell = tell;
  }

  /** Count a download: `start` gets a function for its own progress events. */
  async track<T>(start: (onProgress: (e: ProgressEvent) => void) => Promise<T>): Promise<T> {
    const at = this.parts.push(0) - 1;
    const set = (share: number): void => {
      this.parts[at] = Math.max(this.parts[at] ?? 0, share);
      this.best = Math.max(this.best, this.parts.reduce((a, b) => a + b, 0) / this.parts.length);
      this.tell?.(this.best);
    };
    // The last of it is unpacking, so a file is only done when its promise is.
    const value = await start((e) => set(e.total > 0 ? Math.min(0.9, e.loaded / e.total) : 0));
    set(1);
    return value;
  }
}
