// Seeded random with named streams (kit/05-ARCHITECTURE.md, Determinism).
// One seed, one stream per system: drawing from one stream never moves another,
// so a call added in one system does not shift any other system's values.
// Nothing here reads a clock or Math.random.

/** A 32-bit hash of a text (FNV-1a, then an avalanche), for stream names. */
export function hashText(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return mix32(h);
}

/** A strong 32-bit mix (the finisher of MurmurHash3). */
export function mix32(value: number): number {
  let h = value | 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/** One stream of numbers. Its state is four 32-bit words (sfc32). */
export class Stream {
  private a: number;
  private b: number;
  private c: number;
  private d: number;
  readonly name: string;
  readonly seed: number;

  constructor(seed: number, name: string) {
    this.name = name;
    this.seed = seed >>> 0;
    const n = hashText(name);
    this.a = mix32(this.seed ^ 0x9e3779b9);
    this.b = mix32(n ^ 0x85ebca6b);
    this.c = mix32((this.seed + Math.imul(n, 0x27d4eb2f)) | 0);
    this.d = 1;
    for (let i = 0; i < 16; i += 1) this.uint32();
  }

  /** The next whole number, 0 to 2^32 - 1. */
  uint32(): number {
    const t = (((this.a + this.b) | 0) + this.d) | 0;
    this.d = (this.d + 1) | 0;
    this.a = this.b ^ (this.b >>> 9);
    this.b = (this.c + (this.c << 3)) | 0;
    this.c = (this.c << 21) | (this.c >>> 11);
    this.c = (this.c + t) | 0;
    return t >>> 0;
  }

  /** The next number in [0, 1). */
  next(): number {
    return this.uint32() / 4294967296;
  }

  /** A number in [min, max). */
  range(min: number, max: number): number {
    return min + (max - min) * this.next();
  }

  /** A whole number in [min, max], both ends included. */
  int(min: number, max: number): number {
    return min + Math.floor(this.next() * (max - min + 1));
  }

  /** True with the given chance. */
  chance(p: number): boolean {
    return this.next() < p;
  }

  /** One item of a list. */
  pick<T>(list: readonly T[]): T {
    return list[Math.floor(this.next() * list.length)];
  }

  /** A number around 0 with a bell shape, roughly -1 to 1 (the mean of three draws). */
  bell(): number {
    return (this.next() + this.next() + this.next()) / 1.5 - 1;
  }

  /** A stream of its own under this one: "<this name>/<name>". */
  fork(name: string): Stream {
    return new Stream(this.seed, `${this.name}/${name}`);
  }
}

/** The world's random: hands out one stream per name. The same name gives the same stream object. */
export class Random {
  readonly seed: number;
  private streams = new Map<string, Stream>();

  constructor(seed: number) {
    if (!Number.isInteger(seed)) throw new Error(`The seed must be a whole number, got ${String(seed)}.`);
    this.seed = seed >>> 0;
  }

  stream(name: string): Stream {
    let s = this.streams.get(name);
    if (!s) {
      s = new Stream(this.seed, name);
      this.streams.set(name, s);
    }
    return s;
  }

  /** A new stream from its start, whatever was drawn from the kept one. */
  fresh(name: string): Stream {
    return new Stream(this.seed, name);
  }
}

/** A value in [0, 1) from whole numbers alone: for a thing that needs a number at any tick without stepping. */
export function hash01(seed: number, a: number, b = 0, c = 0): number {
  let h = mix32(seed ^ 0x9e3779b9);
  h = mix32(h ^ Math.imul(a | 0, 0x85ebca6b));
  h = mix32(h ^ Math.imul(b | 0, 0xc2b2ae35));
  h = mix32(h ^ Math.imul(c | 0, 0x27d4eb2f));
  return h / 4294967296;
}
