// The limiter of the live voice: the last thing before a headset (the lead's ruling SB-14 of Dec 14, 2026). It
// stands after the fixed trim (./voice.ts, `mix.live.trimDb`), at the one place at the end of the chain, and holds
// what the trim does not: the trim is worked out from the power sum of the kept take, and where the sounds of a walk
// add up by more than that, the sum is turned down here. No sample of either ear leaves it over the ceiling.
//
// It is sums alone: no device, no page, no file, no clock and no chance. The same function runs in node and, in the
// page, in a sound worklet (./limiter-worklet.ts, made by ./limiter-node.ts). Its numbers are the config's (./numbers.ts): the ceiling is
// `mix.truePeakMaxDb`, the look-ahead `mix.live.lookAheadSeconds`, the letting go `mix.live.releaseSeconds`. No one
// has heard them, and how the limiter sounds is known to no one until Brandon has listened.
//
// WHAT IT DOES, sample by sample, both ears at once.
//   1. What goes in is kept back by the look-ahead: what comes out is what went in that many samples before.
//   2. The gain a sample needs: 1 where neither ear stands over the ceiling; else the ceiling over the higher ear.
//   3. Letting go: the gain kept is the gain needed, or the gain kept a sample before and one step more, whichever
//      is lower. The step is the whole way from nothing to 1 in the release time, a straight line: from a gain g
//      it is back at 1 after (1 - g) of the release time.
//   4. Looking ahead: the lowest gain kept over the look-ahead and one sample, and then the mean of those lowest
//      over the same span. So the gain goes down in a straight line over the look-ahead and stands at what a sample
//      needs when that sample comes out. Every one of those lowest takes in the gain the sample needs, so their
//      mean never stands over it: that is why nothing comes out over the ceiling.
//   5. Both ears are turned by that one gain.
// From the last sample that stood over the ceiling, the gain is at 1 again after at most the release time and
// twice the look-ahead.
//
// Under the ceiling nothing is changed: what comes out is what went in, sample for sample, the look-ahead later.
//
// The ceiling it holds is the highest number a device's sample can carry (32 bits) that is not over the config's,
// and what comes out is held to it once more at the very end. That last hold moves a sample by rounding alone; it
// is no second way of limiting (tests/sound/limiter.test.ts holds the straight line, which a clip has not).
// A sample that is no number goes in as silence.
import { gainOf } from './mixing.ts';

/** The limiter's numbers (`mix.truePeakMaxDb`, `mix.live.lookAheadSeconds`, `mix.live.releaseSeconds`). */
export interface LimiterNumbers {
  /** The ceiling, in dB under full scale: 0 or less. */
  ceilingDb: number;
  /** How far it looks ahead, and so by how much it keeps the sound back, in seconds. */
  lookAheadSeconds: number;
  /** How long it takes from nothing to 1, in seconds. */
  releaseSeconds: number;
}

/** The name the limiter stands under in a page's sound worklet: the one who registers it and the one who makes its node say the same. */
export const LIMITER_NAME = 'limiter';

export interface Limiter {
  /** By how many samples what comes out stands behind what went in. */
  readonly delaySamples: number;
  /** The ceiling held, as a gain: the highest number of 32 bits not over the config's. */
  readonly ceiling: number;
  /** One block of both ears. The four hold as many samples each; what is handed in may be what is handed out. */
  run(left: Float32Array, right: Float32Array, outLeft: Float32Array, outRight: Float32Array): void;
}

/** The highest number a sample of 32 bits can carry that is not over `gain`. */
function sampleUnder(gain: number): number {
  const sample = new Float32Array([gain]);
  if (sample[0] > gain) new Uint32Array(sample.buffer)[0] -= 1;
  return sample[0];
}

/** A limiter with these numbers at this rate of samples. It begins with silence behind it. */
export function limiterOf(numbers: LimiterNumbers, sampleRate: number): Limiter {
  const { ceilingDb, lookAheadSeconds, releaseSeconds } = numbers;
  if (!(sampleRate > 0) || !Number.isFinite(sampleRate)) throw new Error('the limiter: the rate of samples is more than 0');
  if (!(ceilingDb <= 0) || !Number.isFinite(ceilingDb)) throw new Error('the limiter: ceilingDb is 0 or less');
  if (!(lookAheadSeconds > 0) || !Number.isFinite(lookAheadSeconds)) throw new Error('the limiter: lookAheadSeconds is more than 0');
  if (!(releaseSeconds > 0) || !Number.isFinite(releaseSeconds)) throw new Error('the limiter: releaseSeconds is more than 0');
  const delaySamples = Math.round(lookAheadSeconds * sampleRate);
  if (!(delaySamples >= 1)) throw new Error('the limiter: the look-ahead is one sample or more');
  const ceiling = sampleUnder(gainOf(ceilingDb));
  if (!(ceiling > 0)) throw new Error('the limiter: the ceiling is more than nothing');
  const step = 1 / (releaseSeconds * sampleRate);
  /** The span looked over: the look-ahead and one sample. */
  const span = delaySamples + 1;

  // What went in, kept back; the gains kept (3); the lowest of them over the span (4), and the sum of those.
  const keptLeft = new Float32Array(span);
  const keptRight = new Float32Array(span);
  const gains = new Float64Array(span).fill(1);
  const lowest = new Float64Array(span).fill(1);
  let sum = span;
  let at = 0;
  let before = 1;
  // The lowest over the span, found without going over the span at every sample: a row of gains that only rises,
  // each with the count of its sample; a gain is taken off the row's end by a lower one and off its head by age.
  const rowGain = new Float64Array(span);
  const rowCount = new Float64Array(span);
  let head = 0;
  let length = 0;
  let count = 0;

  const run = (left: Float32Array, right: Float32Array, outLeft: Float32Array, outRight: Float32Array): void => {
    const samples = left.length;
    if (right.length !== samples || outLeft.length !== samples || outRight.length !== samples) throw new Error('the limiter: both ears, in and out, hold as many samples');
    for (let i = 0; i < samples; i += 1) {
      const l = Number.isFinite(left[i]) ? left[i] : 0;
      const r = Number.isFinite(right[i]) ? right[i] : 0;
      // 2 and 3: the gain this sample needs, and the gain kept.
      const high = Math.max(Math.abs(l), Math.abs(r));
      const needed = high > ceiling ? ceiling / high : 1;
      const gain = Math.min(needed, before + step);
      before = gain;
      // 4: the lowest gain kept over the span.
      if (length > 0 && rowCount[head] <= count - span) {
        head = (head + 1) % span;
        length -= 1;
      }
      while (length > 0 && rowGain[(head + length - 1) % span] >= gain) length -= 1;
      rowGain[(head + length) % span] = gain;
      rowCount[(head + length) % span] = count;
      length += 1;
      count += 1;
      const low = rowGain[head];
      sum += low - lowest[at];
      lowest[at] = low;
      gains[at] = gain;
      keptLeft[at] = l;
      keptRight[at] = r;
      at = (at + 1) % span;
      // Once round, the sum is added up anew, so that what rounding leaves does not gather.
      if (at === 0) {
        sum = 0;
        for (let k = 0; k < span; k += 1) sum += lowest[k];
      }
      // What comes out: the sample of the look-ahead before, by the mean; never by more than that sample needs.
      const turn = Math.min(sum / span, gains[at]);
      outLeft[i] = Math.max(-ceiling, Math.min(ceiling, keptLeft[at] * turn));
      outRight[i] = Math.max(-ceiling, Math.min(ceiling, keptRight[at] * turn));
    }
  };
  return { delaySamples, ceiling, run };
}
