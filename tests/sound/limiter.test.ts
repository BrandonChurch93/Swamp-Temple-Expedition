// The limiter of the live voice (src/sound/limiter.ts), in node, on the one function the page runs too (the lead's
// ruling SB-14 of Dec 14, 2026, points 10 and 12). It makes no scratch folder and no file and opens nothing. It
// takes about 2 seconds, and so stands here with the sound's other cases (point 4 of that ruling sends a file of the
// guard's work that takes more than a few seconds outside this folder).
//
// What is held:
//   its numbers are refused where they cannot be: nothing is filled in;
//   under the ceiling nothing is changed: what comes out is what went in, sample for sample, the look-ahead later;
//   waves of chance up to 30 dB over the ceiling, in blocks of every kind: no sample of either ear comes out over
//   it, and the highest sample comes out at it, not under;
//   both ears are turned by one amount;
//   it turns down in a straight line over the look-ahead (a clip has none), and lets go in a straight line: from a
//   gain g the sound is back as it went in after (1 - g) of the release time and twice the look-ahead;
//   the same comes out whatever the blocks; a sample that is no number goes in as silence;
//   THE PEAK BETWEEN THE SAMPLES, read on a wave four times finer. The limiter holds the samples, and the config's
//   ceiling leaves 1 dB to full scale for what lies between them. For several tones of one phase that is enough,
//   begun at their crest out of silence too. For a wave of chance over the whole band, and for a tone at a quarter
//   of the rate that the samples miss, it is not: those stand over full scale between the samples. The numbers are
//   printed, and held as they are, for the lead's ruling (audio/records/live-voice.md, 11).
//
// Chance is the tree's seeded stream: every wave here is the same at every run. No one has heard the limiter: these
// cases hold what it does to numbers and say nothing of how it sounds.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { Stream } from '../../src/core/random.ts';
import { limiterOf, type Limiter, type LimiterNumbers } from '../../src/sound/limiter.ts';
import { dbOf, gainOf } from '../../src/sound/mixing.ts';
import { soundNumbers } from '../../src/sound/numbers.ts';

const ROOT = resolve(import.meta.dirname, '..', '..');
const NUMBERS: LimiterNumbers = soundNumbers(JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8'))).limiter;
/** The rate of samples of these cases, and the block a browser's worklet is handed. */
const RATE = 48000;
const BLOCK = 128;
/** How far over the ceiling a wave of chance goes, in dB, and the two sums the hearing asks (6 dB over; and 14.25 dB over, the plain sum of the kept take before the trim). */
const FAR_OVER_DB = 30;
const OVERS_DB = [6, 14.25];
/** The tones of one phase: all at their crest at the first sample. */
const TONES_HZ = [220, 330, 440, 1000, 2500, 6000];

interface Ears { left: Float32Array; right: Float32Array }
const ears = (samples: number): Ears => ({ left: new Float32Array(samples), right: new Float32Array(samples) });
const highOf = (wave: ArrayLike<number>, from = 0, to = wave.length): number => {
  let high = 0;
  for (let i = from; i < to; i += 1) high = Math.max(high, Math.abs(wave[i]));
  return high;
};

/** A wave through a new limiter, handed over in blocks: of one length, or of the lengths named, taken in turn. */
function through(wave: Ears, blocks: number | readonly number[] = BLOCK, numbers: LimiterNumbers = NUMBERS, rate = RATE): Ears & { limiter: Limiter } {
  const limiter = limiterOf(numbers, rate);
  const out = ears(wave.left.length);
  const lengths = typeof blocks === 'number' ? [blocks] : blocks;
  let turn = 0;
  for (let from = 0; from < wave.left.length; turn += 1) {
    const to = Math.min(wave.left.length, from + lengths[turn % lengths.length]);
    limiter.run(wave.left.subarray(from, to), wave.right.subarray(from, to), out.left.subarray(from, to), out.right.subarray(from, to));
    from = to;
  }
  return { ...out, limiter };
}

/** A wave of chance: every sample of each ear drawn anew, between `high` and its mirror. */
function chance(name: string, samples: number, high: number): Ears {
  const stream = new Stream(1, `tests/limiter/${name}`);
  const wave = ears(samples);
  for (let i = 0; i < samples; i += 1) {
    wave.left[i] = high * (2 * stream.next() - 1);
    wave.right[i] = high * (2 * stream.next() - 1);
  }
  return wave;
}

/** Several tones of one phase, both ears alike: their crests stand together at the first sample, where the wave reads `crest`. */
function tones(samples: number, crest: number): Ears {
  const wave = ears(samples);
  for (let i = 0; i < samples; i += 1) {
    let sum = 0;
    for (const hz of TONES_HZ) sum += Math.cos((2 * Math.PI * hz * i) / RATE);
    wave.left[i] = (crest * sum) / TONES_HZ.length;
    wave.right[i] = wave.left[i];
  }
  return wave;
}

/**
 * The wave four times finer: between every two samples three more, as a device that makes the wave whole would lay
 * them (the sum of the samples about each place, each by the sinc of its distance, under a window that ends the sum
 * `REACH` samples away). The samples themselves come back as they are.
 */
const FINER = 4;
const REACH = 48;
function finer(wave: Float32Array): Float64Array {
  const out = new Float64Array(wave.length * FINER);
  for (let part = 0; part < FINER; part += 1) {
    const weights: number[] = [];
    for (let k = -REACH + 1; k <= REACH; k += 1) {
      const x = k - part / FINER;
      const window = Math.abs(x) >= REACH ? 0 : 0.42 + 0.5 * Math.cos((Math.PI * x) / REACH) + 0.08 * Math.cos((2 * Math.PI * x) / REACH);
      weights.push((x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x)) * window);
    }
    for (let n = 0; n < wave.length; n += 1) {
      let sum = 0;
      const first = Math.max(-REACH + 1, -n);
      const last = Math.min(REACH, wave.length - 1 - n);
      for (let k = first; k <= last; k += 1) sum += wave[n + k] * weights[k + REACH - 1];
      out[n * FINER + part] = sum;
    }
  }
  return out;
}
/** The highest reading of the finer wave of both ears. Where the wave handed in is cut off at an end and went on in truth, that end is left out: `leftOut` samples of it. */
const END = 4 * REACH;
function fineHighOf(wave: Ears, leftOut: { first?: boolean; last?: boolean } = {}): number {
  const from = leftOut.first ? END * FINER : 0;
  const to = (wave.left.length - (leftOut.last ? END : 0)) * FINER;
  return Math.max(highOf(finer(wave.left), from, to), highOf(finer(wave.right), from, to));
}
const db = (gain: number): string => `${gain >= 1 ? '+' : ''}${dbOf(gain).toFixed(3)} dB`;

describe('the limiter of the live voice', () => {
  const made = limiterOf(NUMBERS, RATE);
  const { delaySamples: delay, ceiling } = made;

  it('refuses numbers that cannot be, each by its name: nothing is filled in', () => {
    const not = [Number.NaN, Number.POSITIVE_INFINITY];
    for (const ceilingDb of [0.1, 3, ...not]) expect(() => limiterOf({ ...NUMBERS, ceilingDb }, RATE), String(ceilingDb)).toThrow('the limiter: ceilingDb is 0 or less');
    for (const lookAheadSeconds of [0, -0.005, ...not]) expect(() => limiterOf({ ...NUMBERS, lookAheadSeconds }, RATE), String(lookAheadSeconds)).toThrow('the limiter: lookAheadSeconds is more than 0');
    for (const releaseSeconds of [0, -1, ...not]) expect(() => limiterOf({ ...NUMBERS, releaseSeconds }, RATE), String(releaseSeconds)).toThrow('the limiter: releaseSeconds is more than 0');
    for (const rate of [0, -RATE, ...not]) expect(() => limiterOf(NUMBERS, rate), String(rate)).toThrow('the limiter: the rate of samples is more than 0');
    // A look-ahead of less than half a sample is none.
    expect(() => limiterOf({ ...NUMBERS, lookAheadSeconds: 0.4 / RATE }, RATE)).toThrow('the limiter: the look-ahead is one sample or more');
    expect(() => limiterOf({ ...NUMBERS, ceilingDb: Number.NEGATIVE_INFINITY }, RATE)).toThrow('the limiter: ceilingDb is 0 or less');
    expect(() => limiterOf({ ...NUMBERS, ceilingDb: 0 }, RATE)).not.toThrow();
    // Both ears, in and out, hold as many samples.
    expect(() => made.run(new Float32Array(BLOCK), new Float32Array(BLOCK), new Float32Array(BLOCK), new Float32Array(BLOCK - 1))).toThrow('the limiter: both ears, in and out, hold as many samples');
  });

  it('keeps the sound back by the look-ahead in whole samples, and holds the highest sample of 32 bits that is not over the config\'s ceiling', () => {
    for (const rate of [44100, RATE, 96000]) {
      const samples = limiterOf(NUMBERS, rate).delaySamples;
      expect(samples, String(rate)).toBe(Math.round(NUMBERS.lookAheadSeconds * rate));
      expect(samples, String(rate)).toBeGreaterThanOrEqual(1);
    }
    const asked = gainOf(NUMBERS.ceilingDb);
    expect(ceiling).toBeLessThanOrEqual(asked);
    expect(Math.fround(ceiling)).toBe(ceiling);
    // The next sample of 32 bits above it stands over the config's ceiling.
    const next = new Float32Array([ceiling]);
    new Uint32Array(next.buffer)[0] += 1;
    expect(next[0]).toBeGreaterThan(asked);
    expect(dbOf(asked / ceiling)).toBeLessThan(0.000001);
  });

  it('under the ceiling nothing is changed: what comes out is what went in, sample for sample, the look-ahead later', () => {
    const wave = chance('under', RATE, ceiling);
    // Samples that stand at the ceiling itself, of either sign, are under it too.
    for (const [i, value] of [[10, ceiling], [11, -ceiling], [5000, ceiling]] as const) {
      wave.left[i] = value;
      wave.right[i + 1] = -value;
    }
    const out = through(wave);
    let other = 0;
    for (let i = 0; i < RATE; i += 1) {
      const [left, right] = i < delay ? [0, 0] : [wave.left[i - delay], wave.right[i - delay]];
      if (out.left[i] !== left || out.right[i] !== right) other += 1;
    }
    expect(other).toBe(0);
    expect(highOf(out.left)).toBe(ceiling);
  });

  it('waves of chance up to 30 dB over the ceiling, in blocks of every kind: no sample of either ear comes out over the ceiling, and the highest comes out at it', () => {
    const far = ceiling * gainOf(FAR_OVER_DB);
    const waves: [string, Ears][] = [['whole band', chance('over', 2 * RATE, far)]];
    // Loud and still by turns: stretches of chance, and silence between them.
    const bursts = chance('bursts', 2 * RATE, far);
    const cut = new Stream(1, 'tests/limiter/bursts/cut');
    for (let i = 0, loud = true; i < bursts.left.length; loud = !loud) {
      const to = Math.min(bursts.left.length, i + 1 + Math.floor(cut.next() * RATE * 0.1));
      if (!loud) { bursts.left.fill(0, i, to); bursts.right.fill(0, i, to); }
      i = to;
    }
    waves.push(['loud and still by turns', bursts]);
    // Single samples far over, in one ear, on a quiet wave.
    const spikes = chance('spikes', 2 * RATE, ceiling * 0.1);
    const where = new Stream(1, 'tests/limiter/spikes/where');
    for (let k = 0; k < 200; k += 1) (where.next() < 0.5 ? spikes.left : spikes.right)[Math.floor(where.next() * spikes.left.length)] = where.next() < 0.5 ? far : -far;
    waves.push(['single samples far over', spikes]);
    // A long one: what rounding leaves does not gather.
    waves.push(['a long wave', chance('long', 30 * RATE, far)]);
    for (const [name, wave] of waves) {
      expect(dbOf(Math.max(highOf(wave.left), highOf(wave.right)) / ceiling), name).toBeGreaterThan(FAR_OVER_DB - 0.01);
      for (const blocks of name === 'a long wave' ? [BLOCK] : [BLOCK, 1, 4096, [1, 333, 7, BLOCK, 2000]]) {
        const out = through(wave, blocks);
        const high = Math.max(highOf(out.left), highOf(out.right));
        expect(high, `${name}, blocks of ${String(blocks)}`).toBeLessThanOrEqual(ceiling);
        expect(high, `${name}, blocks of ${String(blocks)}`).toBe(ceiling);
      }
    }
  });

  it('both ears are turned by one amount', () => {
    const wave = chance('ears', RATE, ceiling * gainOf(OVERS_DB[1]));
    // One ear far quieter than the other: the quiet ear is turned down with the loud one.
    for (let i = 0; i < RATE; i += 1) wave.right[i] *= 0.01;
    const out = through(wave);
    let worst = 0;
    let turned = 0;
    for (let i = delay; i < RATE; i += 1) {
      const [left, right] = [wave.left[i - delay], wave.right[i - delay]];
      if (left === 0 || right === 0) continue;
      const [byLeft, byRight] = [out.left[i] / left, out.right[i] / right];
      worst = Math.max(worst, Math.abs(byLeft - byRight) / byLeft);
      if (byLeft < 0.999) turned += 1;
    }
    // What is left between the two is the rounding of samples of 32 bits, a quiet ear's the most.
    expect(worst).toBeLessThan(0.00001);
    expect(turned).toBeGreaterThan(RATE / 2);
    // And the quiet ear, far under the ceiling by itself, did not come out as it went in.
    expect(highOf(out.right)).toBeLessThan(highOf(wave.right) * 0.9);
  });

  // The gain the limiter gives is read off a quiet ear that stays as it is, while the other ear goes over.
  const QUIET = 0.1;
  const DEEP = 4;
  const startAt = 2 * delay;
  const loudFor = 3 * delay;
  const release = NUMBERS.releaseSeconds * RATE;
  const samples = startAt + loudFor + Math.ceil(release) + 6 * delay;
  const step = ears(samples);
  step.left.fill(QUIET * ceiling);
  step.right.fill(QUIET * ceiling);
  step.left.fill(DEEP * ceiling, startAt, startAt + loudFor);
  const stepped = through(step);
  /** The gain at a sample that comes out. */
  const gainAt = (i: number): number => stepped.right[i] / step.right[i - delay];
  const down = 1 / DEEP;

  it('it turns down in a straight line over the look-ahead and stands at what the sample needs when that sample comes out: a clip has no such line', () => {
    expect(highOf(stepped.left)).toBe(ceiling);
    // Before the loud sample is seen, nothing is turned.
    for (let i = delay; i < startAt; i += 1) expect(stepped.right[i]).toBe(step.right[i - delay]);
    // From the sample at which it is seen, the look-ahead and one sample long, as many equal steps down.
    const each = (1 - down) / (delay + 1);
    let worst = 0;
    for (let k = 0; k <= delay; k += 1) worst = Math.max(worst, Math.abs(gainAt(startAt + k) - (1 - (k + 1) * each)));
    expect(worst).toBeLessThan(0.000001);
    // The loud samples come out at the ceiling, each of them, and the quiet ear stands turned by the same.
    for (let i = startAt + delay; i < startAt + delay + loudFor; i += 1) {
      expect(stepped.left[i]).toBe(ceiling);
      expect(Math.abs(gainAt(i) - down)).toBeLessThan(0.000001);
    }
  });

  it('it lets go in a straight line: from a gain g the sound is as it went in again after (1 - g) of the release time and twice the look-ahead, and not before that time is up', () => {
    const quietAt = startAt + loudFor;
    // In the middle of the letting go every sample is one step up: the whole way in the release time.
    const middle = quietAt + 2 * delay + Math.floor(((1 - down) * release) / 2);
    let worst = 0;
    for (let i = middle; i < middle + delay; i += 1) worst = Math.max(worst, Math.abs(gainAt(i + 1) - gainAt(i) - 1 / release));
    expect(worst).toBeLessThan(0.000001);
    // It never goes down while it lets go.
    for (let i = quietAt + delay; i < samples - 1; i += 1) expect(gainAt(i + 1)).toBeGreaterThanOrEqual(gainAt(i) - 0.000001);
    // Not yet let go when the release's share is up, counted from the last loud sample that came out.
    const share = Math.ceil((1 - down) * release);
    expect(gainAt(quietAt + delay + share - delay)).toBeLessThan(1);
    expect(gainAt(quietAt + delay + Math.floor(share / 2))).toBeLessThan(0.75);
    // And as it went in, sample for sample, from that share and twice the look-ahead on.
    let other = 0;
    for (let i = quietAt + share + 2 * delay; i < samples; i += 1) if (stepped.right[i] !== step.right[i - delay] || stepped.left[i] !== step.left[i - delay]) other += 1;
    expect(other).toBe(0);
    expect(samples - (quietAt + share + 2 * delay)).toBeGreaterThan(delay);
  });

  it('the same comes out whatever the blocks it is handed', () => {
    const wave = chance('blocks', RATE, ceiling * gainOf(OVERS_DB[0]));
    const first = through(wave, BLOCK);
    for (const blocks of [1, 4096, RATE, [1, 333, 7, BLOCK, 2000]]) {
      const out = through(wave, blocks);
      let other = 0;
      for (let i = 0; i < RATE; i += 1) if (out.left[i] !== first.left[i] || out.right[i] !== first.right[i]) other += 1;
      expect(other, String(blocks)).toBe(0);
    }
    // What is handed in may be what is handed out.
    const same = { left: wave.left.slice(), right: wave.right.slice() };
    const limiter = limiterOf(NUMBERS, RATE);
    for (let from = 0; from < RATE; from += BLOCK) {
      const to = Math.min(RATE, from + BLOCK);
      limiter.run(same.left.subarray(from, to), same.right.subarray(from, to), same.left.subarray(from, to), same.right.subarray(from, to));
    }
    expect([...same.left.subarray(0, 4 * BLOCK)]).toEqual([...first.left.subarray(0, 4 * BLOCK)]);
    expect(highOf(same.left)).toBe(highOf(first.left));
  });

  it('a sample that is no number goes in as silence, and what comes out is numbers alone', () => {
    const wave = chance('no number', RATE / 2, ceiling * gainOf(OVERS_DB[0]));
    const still = { left: wave.left.slice(), right: wave.right.slice() };
    const none = [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY];
    for (let k = 0; k < 60; k += 1) {
      const i = 100 + k * 397;
      (k % 2 === 0 ? wave.left : wave.right)[i] = none[k % none.length];
      (k % 2 === 0 ? still.left : still.right)[i] = 0;
    }
    const [out, wanted] = [through(wave), through(still)];
    let other = 0;
    for (let i = 0; i < out.left.length; i += 1) {
      if (!Number.isFinite(out.left[i]) || !Number.isFinite(out.right[i])) other += 1;
      else if (out.left[i] !== wanted.left[i] || out.right[i] !== wanted.right[i]) other += 1;
    }
    expect(other).toBe(0);
    expect(Math.max(highOf(out.left), highOf(out.right))).toBe(ceiling);
  });
});

describe('the peak between the samples, read on a wave four times finer', () => {
  const { delaySamples: delay, ceiling } = limiterOf(NUMBERS, RATE);

  it('the finer wave reads what it should: the samples come back as they are, and a tone whose crest the samples miss by 3 dB reads its crest', () => {
    // A tone at a quarter of the rate, an eighth of a round off: every sample stands at 0.7071 of the crest.
    const crest = 0.5;
    const wave = new Float32Array(RATE / 4);
    for (let i = 0; i < wave.length; i += 1) wave[i] = crest * Math.sin((Math.PI / 2) * i + Math.PI / 4);
    const fine = finer(wave);
    for (let i = 0; i < wave.length; i += 97) expect(Math.abs(fine[i * FINER] - wave[i])).toBeLessThan(0.0000001);
    expect(dbOf(highOf(wave) / crest)).toBeCloseTo(-3.0103, 3);
    // Away from the wave's two ends, where it is cut off and so is another wave.
    expect(Math.abs(dbOf(highOf(fine, END * FINER, fine.length - END * FINER) / crest))).toBeLessThan(0.001);
    expect(Math.abs(dbOf(fineHighOf({ left: wave, right: wave }, { first: true, last: true }) / crest))).toBeLessThan(0.001);
  });

  it('several tones of one phase, asked 6 dB and 14.25 dB over the ceiling: the samples are held at the ceiling, and the finer wave stays under full scale, begun at its crest out of silence too', () => {
    for (const over of OVERS_DB) {
      const wave = tones(2 * RATE, ceiling * gainOf(over));
      expect(dbOf(highOf(wave.left) / ceiling)).toBeCloseTo(over, 6);
      const out = through(wave);
      expect(Math.max(highOf(out.left), highOf(out.right))).toBe(ceiling);
      // The wave's beginning is its own; its end is where the case stops, and is left out.
      const whole = fineHighOf(out, { last: true });
      const going = fineHighOf({ left: out.left.subarray(RATE), right: out.right.subarray(RATE) }, { first: true, last: true });
      console.log(`THE PEAK BETWEEN THE SAMPLES, ${TONES_HZ.length} tones of one phase asked ${over} dB over the ceiling of ${NUMBERS.ceilingDb} dB, the samples held at the ceiling: the finer wave reads ${db(whole)} of full scale at its highest, where the wave begins at its crest out of silence; ${db(going)} while it goes on.`);
      // Under full scale: the whole wave, with its beginning; and while it goes on it stands within 0.1 dB of the ceiling.
      expect(whole).toBeLessThan(1);
      expect(going).toBeLessThan(ceiling * gainOf(0.1));
      // The first sample that comes out is the crest, held at the ceiling, with silence before it.
      expect(out.left[delay]).toBe(ceiling);
      expect(highOf(out.left, 0, delay)).toBe(0);
    }
  });

  // WHAT THE LIMITER DOES NOT HOLD. These two are no bound that was met: they are what was found, held as it reads
  // today so that it is seen, and sent to the lead. A limiter that read the finer wave itself would hold them, and
  // is not built: the ruling has the samples held. If one is ruled, this case becomes its bound.
  it('what it does not hold: a wave of chance over the whole band, and a tone at a quarter of the rate, stand over full scale between samples that are held at the ceiling', () => {
    const noise = through(chance('between', 2 * RATE, ceiling * gainOf(FAR_OVER_DB)));
    const quarter = ears(2 * RATE);
    for (let i = 0; i < quarter.left.length; i += 1) quarter.left[i] = quarter.right[i] = 2 * Math.sin((Math.PI / 2) * i + Math.PI / 4);
    const tone = through(quarter);
    for (const out of [noise, tone]) expect(Math.max(highOf(out.left), highOf(out.right))).toBe(ceiling);
    const [noiseHigh, toneHigh] = [fineHighOf(noise, { last: true }), fineHighOf({ left: tone.left.subarray(RATE), right: tone.right.subarray(RATE) }, { first: true, last: true })];
    console.log(`THE PEAK BETWEEN THE SAMPLES, what the limiter does not hold, the samples held at the ceiling of ${NUMBERS.ceilingDb} dB: a wave of chance over the whole band, asked ${FAR_OVER_DB} dB over, reads ${db(noiseHigh)} of full scale on the finer wave; a tone at a quarter of the rate whose crest the samples miss reads ${db(toneHigh)}.`);
    expect(noiseHigh).toBeGreaterThan(1);
    expect(toneHigh).toBeGreaterThan(1);
    // The tone's is the 3.01 dB the samples miss, laid on the ceiling: no more than that.
    expect(dbOf(toneHigh / ceiling)).toBeCloseTo(3.0103, 2);
  });
});
