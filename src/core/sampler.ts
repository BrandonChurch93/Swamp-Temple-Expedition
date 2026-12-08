// The sampler (kit/05-ARCHITECTURE.md, Determinism, Tiers). rough is one sample; preview and film
// average more samples a frame over pixel, lens and shutter. The samples are accumulated in linear
// light by the renderer, and the grade is applied once after.
// The offsets are fixed sequences: the same tier gives the same samples on every machine, every day.

export interface TierNumbers {
  samples: number;
}

export interface Sample {
  index: number;
  count: number;
  /** Offset inside the pixel, each in [-0.5, 0.5). */
  pixel: [number, number];
  /** A point on the lens disc, radius at most 1. */
  lens: [number, number];
  /** Where in the open shutter this sample is taken, in [0, 1). */
  shutter: number;
  /** A number in [0, 1) for the sample's own noise (the march through the fog starts here). */
  dither: number;
  /** Each sample's share of the frame. */
  weight: number;
}

/** The radical inverse of i in a base: the Halton sequence. */
export function halton(i: number, base: number): number {
  let f = 1;
  let r = 0;
  let n = i;
  while (n > 0) {
    f /= base;
    r += f * (n % base);
    n = Math.floor(n / base);
  }
  return r;
}

/** The samples of one frame at a tier with that many samples. One sample sits at the pixel's middle with the shutter's start. */
export function samplesOf(count: number): Sample[] {
  if (!Number.isInteger(count) || count < 1) throw new Error(`A tier needs a whole number of samples, 1 or more; got ${String(count)}.`);
  const out: Sample[] = [];
  for (let i = 0; i < count; i += 1) {
    if (count === 1) {
      out.push({ index: 0, count, pixel: [0, 0], lens: [0, 0], shutter: 0, dither: 0.5, weight: 1 });
      continue;
    }
    const px = halton(i + 1, 2) - 0.5;
    const py = halton(i + 1, 3) - 0.5;
    // The lens: a disc filled evenly, from two further bases.
    const r = Math.sqrt(halton(i + 1, 5));
    const a = 2 * Math.PI * halton(i + 1, 7);
    // The shutter: one sample in each equal slice of the open time, the slices taken in a mixed order.
    const slice = (i * 7 + 3) % count;
    const shutter = (slice + halton(i + 1, 11)) / count;
    out.push({
      index: i,
      count,
      pixel: [px, py],
      lens: [r * Math.cos(a), r * Math.sin(a)],
      shutter,
      // The sample's own noise: one value in each equal slice of [0, 1), the slices in a mixed order,
      // so that the samples of a frame together cover a march's step evenly.
      dither: (((i * 5 + 2) % count) + 0.5) / count,
      weight: 1 / count,
    });
  }
  return out;
}

/**
 * The one sample of a frame of a page that draws by itself, where the frames gather over time (the frame
 * renderer's `gather`): the sample a frame of `over` samples has at the place `turn` comes to, going round. Its
 * place in the pixel and its own noise are that sample's; the lens and the shutter are not opened (a frame of
 * one sample has neither), and it is the whole of its frame, so its weight is one. Over `over` frames at rest
 * the page so takes the same places in the pixel and the same noise as one frame of that many samples.
 * As the eyes move it names itself the one sample of its frame, and not the sample whose place it takes: what a
 * scene cuts by a sample's index and count (a card's alpha, cut at another step by each sample of a frame of
 * more) stands at another depth at each step, and the gathering takes a place whose depth has changed from the
 * new frame alone; so each frame would show its own step by itself, and the cards would swell and thin, going
 * round in `over` frames. As the one sample of its frame it is cut where a frame of one sample is cut, the same
 * in every frame.
 * At rest (`rest`), where the page keeps a whole round of frames and shows their plain mean, it names itself one
 * of `over` samples, so that the round is cut at every step once, as one frame of that many samples is: a card
 * then covers its share of a pixel, a thin leaf stays a thin leaf, and the page at rest shows what the frame of
 * more samples shows. The step it takes is the slice of its own noise and not its place in the round: the slices
 * come in a mixed order, so frames in a row are cut high and low by turns, and what is gathered before the round
 * is whole does not swell and thin with it.
 */
export function gatherSample(turn: number, over: number, rest = false): Sample {
  if (!Number.isInteger(turn) || turn < 0) throw new Error(`A turn of the gathering is a whole number, 0 or more; got ${String(turn)}.`);
  const of = samplesOf(over)[turn % over];
  const step = rest ? Math.min(of.count - 1, Math.floor(of.dither * of.count)) : 0;
  return { index: step, count: rest ? of.count : 1, pixel: [of.pixel[0], of.pixel[1]], lens: [0, 0], shutter: 0, dither: of.dither, weight: 1 };
}

/**
 * The share a new frame takes of the gathered picture, the rest being what was gathered before: the share at
 * which a running mean that never ends is as even as the plain mean of `over` frames (two over one more than
 * `over`). Of one frame the share is the whole.
 */
export function gatherShare(over: number): number {
  if (!Number.isInteger(over) || over < 1) throw new Error(`Frames gather over a whole number of frames, 1 or more; got ${String(over)}.`);
  return 2 / (over + 1);
}

/**
 * How many whole frames a page at rest keeps beside what it gathered, so that the picture it shows there is their
 * plain mean, one whole round of a frame's places in the pixel, and stands still: `over` where so many frames of
 * four half floats a pixel lie within `mostMb`; else the half of it, and the half of that, down to `least`. None
 * where even `least` frames lie over `mostMb`, or where a half on the way is no whole number.
 */
export function keptFrames(width: number, height: number, over: number, least: number, mostMb: number): number {
  for (const [name, n] of [['width', width], ['height', height], ['over', over], ['least', least]] as const) {
    if (!Number.isInteger(n) || n < 1) throw new Error(`Frames are kept by whole numbers, 1 or more; got ${name} ${String(n)}.`);
  }
  if (!(mostMb >= 0)) throw new Error(`Frames are kept within so many megabytes, 0 or more; got ${String(mostMb)}.`);
  // Four half floats a pixel: two bytes each.
  const bytesOfOne = width * height * 4 * 2;
  for (let n = over; Number.isInteger(n) && n >= least; n /= 2) {
    if (n * bytesOfOne <= mostMb * 1024 * 1024) return n;
  }
  return 0;
}

export type TierName = 'rough' | 'preview' | 'film';
export const TIER_NAMES: readonly TierName[] = ['rough', 'preview', 'film'];

export function isTierName(name: unknown): name is TierName {
  return typeof name === 'string' && (TIER_NAMES as readonly string[]).includes(name);
}

/** How long the shutter is open, in seconds, for a frame rate and a shutter angle. */
export function shutterSeconds(fps: number, shutterDegrees: number): number {
  return (shutterDegrees / 360) / fps;
}

/** Accumulates samples in linear light on plain numbers: what the renderer does on the graphics side. Used by tests. */
export function accumulateLinear(samples: readonly number[][], weights: readonly number[]): number[] {
  const out = new Array(samples[0].length).fill(0);
  for (let s = 0; s < samples.length; s += 1) {
    for (let i = 0; i < out.length; i += 1) out[i] += samples[s][i] * weights[s];
  }
  return out;
}
