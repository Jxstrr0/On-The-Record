// Seeded random numbers for the rules engine.
// The rules never use Math.random: every roll comes from a named stream, so
// a trial replays exactly from its seed and the balance bots are repeatable.
// sfc32 generator, seeded by the cyrb128 string hash (both public domain).

export interface RngState {
  a: number;
  b: number;
  c: number;
  d: number;
}

/** Hash a string into four 32-bit seeds. */
export function cyrb128(text: string): RngState {
  let h1 = 1779033703;
  let h2 = 3144134277;
  let h3 = 1013904242;
  let h4 = 2773480762;
  for (let i = 0; i < text.length; i++) {
    const k = text.charCodeAt(i);
    h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
    h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
    h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
    h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
  }
  h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
  h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
  h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
  h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
  h1 ^= h2 ^ h3 ^ h4;
  h2 ^= h1;
  h3 ^= h1;
  h4 ^= h1;
  return { a: h1 >>> 0, b: h2 >>> 0, c: h3 >>> 0, d: h4 >>> 0 };
}

export class Rng {
  private s: RngState;

  constructor(seed: string | RngState) {
    this.s = typeof seed === 'string' ? cyrb128(seed) : { ...seed };
  }

  /** A float in [0, 1). */
  next(): number {
    let { a, b, c, d } = this.s;
    a >>>= 0;
    b >>>= 0;
    c >>>= 0;
    d >>>= 0;
    let t = (a + b) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    d = (d + 1) | 0;
    t = (t + d) | 0;
    c = (c + t) | 0;
    this.s = { a, b, c, d };
    return (t >>> 0) / 4294967296;
  }

  /** An integer from min to max, both included. */
  int(min: number, max: number): number {
    return min + Math.floor(this.next() * (max - min + 1));
  }

  /** True with the given chance (0 to 1). */
  chance(p: number): boolean {
    return this.next() < p;
  }

  /** One item from a non-empty list. */
  pick<T>(items: readonly T[]): T {
    if (items.length === 0) throw new Error('Rng.pick needs at least one item');
    return items[Math.floor(this.next() * items.length)] as T;
  }

  /** The state, for saving. */
  save(): RngState {
    return { ...this.s };
  }
}

/** One independent stream per system, all derived from one trial seed. */
export function stream(seed: string, name: string): Rng {
  return new Rng(`${seed}::${name}`);
}
