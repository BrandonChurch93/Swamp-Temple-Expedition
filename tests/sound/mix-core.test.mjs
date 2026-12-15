// The sums of the film's mix (pipeline/sound/lib/mix-core.mjs), on numbers made here: no take, no voice, no file of
// sound, no program started. By the lead's rulings SB-23 of Dec 14, 2026 (points 8 and 9) and SB-26 of the same day
// (points 3, 4 and 5). What is held:
//   the output that lays samples: a sound begins at the sample of its tick; a set is led in a straight line over one
//   tick; an end is led to 0 over one tick and the sound is over; a loop goes round its slice; a sound that is no
//   loop is over at its slice's end; a sound past its slice's end is not begun and is counted; a cue with no slice
//   makes no sound and is counted; the speed and the muffle; the same asks give the same samples;
//   kit/07-QUALITY-BAR.md: "In a clip, every sound event of the take starts within one frame of its cause.";
//   a cue with no place: the plain row that names its tick, sender and cue, and that the tick stops before the voice
//   is asked and before a sample is laid; the cues of the list handed in pass;
//   the loudness and the true peak, on tones whose numbers the standard itself gives;
//   the one gain: the peak holds, and where it wins the program loudness is not reached and is said so;
//   the file: two channels, whole numbers of 24 bits, rounded to the nearest, a sample past full scale never written;
//   the three ends, told apart;
//   by reading: the file loads no other file, opens none, and reads no clock and no chance.
// The same sums behind the voice of the live page, and the command as it is started: ./mix.test.mjs.
// How anything sounds is not held here: nobody has listened.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { wavBytes } from '../../pipeline/sound/lib/wav.mjs';
import {
  ANY_OTHER_FAULT, BROWSER_LOW_PASS_Q_DB, ENDS, FILE_KIND, LaidSound, NoPlace, bringToProgram, endOf, factorOf, layTick, loudnessOf, lowPassOf, noPlaceRow,
  oneGain, sampleOfTick, soundOfWav, truePeakOf, wavOf,
} from '../../pipeline/sound/lib/mix-core.mjs';

const ROOT = resolve(import.meta.dirname, '..', '..');
const config = JSON.parse(readFileSync(resolve(ROOT, 'config', 'showcase.json'), 'utf8'));

/** A made-up rate and tick whose numbers are whole in a machine's counting: 8 samples a tick. */
const RATE = 512;
const TICK = 1 / 64;
const PER_TICK = 8;
/** The pack of the tests: `ramp` counts up from 0 (so a sample says where in the pack it was read), `one` is 1 throughout. */
const RAMP = Float64Array.from({ length: 64 }, (_, i) => i);
const ONE = Float64Array.from({ length: 4096 }, () => 1);
const packs = new Map([['ramp', RAMP], ['one', ONE]]);
const slices = new Map([
  // Three samples of the ramp from its fourth: 3, 4, 5.
  ['R3', [{ file: 'ramp', startSeconds: 3 / RATE, seconds: 3 / RATE }]],
  // The whole ramp.
  ['R', [{ file: 'ramp', startSeconds: 0, seconds: 64 / RATE }]],
  // Two takes: the ramp from 10 and the ramp from 20, four samples each.
  ['TWO', [{ file: 'ramp', startSeconds: 10 / RATE, seconds: 4 / RATE }, { file: 'ramp', startSeconds: 20 / RATE, seconds: 4 / RATE }]],
  ['ONE', [{ file: 'one', startSeconds: 0, seconds: 4096 / RATE }]],
]);
const made = (over = {}) => new LaidSound({ slices, packs, packRate: RATE, sampleRate: RATE, tickSeconds: TICK, ...over });
const ask = (over = {}) => ({ cue: 'ONE', take: 0, loop: false, offsetSeconds: 0, rate: 1, levelDb: 0, gainLeft: 1, gainRight: 1, place: null, muffleHz: null, ...over });
const ofTick = (side, tick) => [...side.subarray(tick * PER_TICK, (tick + 1) * PER_TICK)];
const dbOf = (v) => 20 * Math.log10(v);

describe('the output that lays samples (LaidSound)', () => {
  it('a sound begins at the sample of its tick, at the two ear gains asked, and not a sample sooner', () => {
    const laid = made();
    for (const tick of [0, 1, 2]) laid.lay(tick);
    laid.start('a', ask({ gainLeft: 0.5, gainRight: 0.25 }));
    laid.lay(3);
    const { left, right, frames } = laid.finish();
    expect(frames).toBe(5 * PER_TICK);
    expect([...left.subarray(0, 3 * PER_TICK)].every((v) => v === 0)).toBe(true);
    expect(ofTick(left, 3)).toEqual(Array(PER_TICK).fill(0.5));
    expect(ofTick(right, 3)).toEqual(Array(PER_TICK).fill(0.25));
    expect(laid.starts).toEqual([{ id: 'a', cue: 'ONE', tick: 3, sample: 3 * PER_TICK }]);
  });

  it('the sample of a tick is its time at the rate: 800 a tick at 60 ticks and 48000 samples a second; and every sound starts within one frame of its cause', () => {
    expect(sampleOfTick(1, 1 / 60, 48000)).toBe(800);
    expect(sampleOfTick(41394, 1 / 60, 48000)).toBe(41394 * 800);
    expect(sampleOfTick(7, 1 / 60, 44100)).toBe(7 * 735);
    // The shortest frame of any format the config holds; the cause is the tick, whose time is its number times a tick.
    const frame = 1 / Math.max(...Object.values(config.formats).map((f) => f.fps).filter((fps) => typeof fps === 'number'));
    const tick = 1 / config.clock.tickHz;
    const rate = JSON.parse(readFileSync(resolve(ROOT, 'audio', 'packs.json'), 'utf8')).sampleRate;
    for (const n of [0, 1, 2, 3, 59, 60, 61, 1000, 41393]) {
      const late = Math.abs(sampleOfTick(n, tick, rate) / rate - n * tick);
      // Half a sample at the most: far within a frame.
      expect(late).toBeLessThanOrEqual(0.5 / rate + 1e-12);
      expect(late).toBeLessThan(frame);
    }
    // And by doing, on the ramp: the first sample that sounds is the sample of the tick the sound was asked at.
    const laid = made();
    for (let n = 0; n < 5; n += 1) laid.lay(n);
    laid.start('a', ask({ cue: 'R3' }));
    laid.lay(5);
    const { left } = laid.finish();
    expect(left.findIndex((v) => v !== 0)).toBe(sampleOfTick(5, TICK, RATE));
    expect(laid.starts[0].sample).toBe(sampleOfTick(5, TICK, RATE));
  });

  it('a set is led in a straight line over one tick, each ear to its own gain, and stands there after', () => {
    const laid = made();
    laid.start('a', ask({ gainLeft: 1, gainRight: 0.5 }));
    laid.lay(0);
    laid.set('a', ask({ gainLeft: 0, gainRight: 1 }));
    laid.lay(1);
    laid.lay(2);
    const { left, right } = laid.finish();
    expect(ofTick(left, 0)).toEqual(Array(PER_TICK).fill(1));
    expect(ofTick(left, 1)).toEqual(Array.from({ length: PER_TICK }, (_, i) => 1 - i / PER_TICK));
    expect(ofTick(right, 1)).toEqual(Array.from({ length: PER_TICK }, (_, i) => 0.5 + (0.5 * i) / PER_TICK));
    expect(ofTick(left, 2)).toEqual(Array(PER_TICK).fill(0));
    expect(ofTick(right, 2)).toEqual(Array(PER_TICK).fill(1));
    expect(laid.counts()).toMatchObject({ begun: 1, set: 1, ended: 1 });
  });

  it('an end is led to 0 over one tick, and the sound is over: nothing of it is laid after', () => {
    const laid = made();
    laid.start('a', ask({ gainLeft: 1, gainRight: 0.5 }));
    laid.lay(0);
    laid.end('a');
    laid.lay(1);
    laid.lay(2);
    const { left, right, frames } = laid.finish();
    expect(ofTick(left, 1)).toEqual(Array.from({ length: PER_TICK }, (_, i) => 1 - i / PER_TICK));
    expect(ofTick(right, 1)).toEqual(Array.from({ length: PER_TICK }, (_, i) => 0.5 - (0.5 * i) / PER_TICK));
    expect(ofTick(left, 2)).toEqual(Array(PER_TICK).fill(0));
    expect(ofTick(left, 3)).toEqual(Array(PER_TICK).fill(0));
    expect(frames).toBe(4 * PER_TICK);
    // The name is free again: a sound of the same name may begin.
    expect(laid.counts()).toMatchObject({ begun: 1, ended: 1 });
  });

  it('what still sounds at the finish is ended and led out in one tick more; a second finish gives the same, and nothing is laid after it', () => {
    const laid = made();
    laid.start('a', ask());
    laid.lay(0);
    const first = laid.finish();
    expect(first.frames).toBe(2 * PER_TICK);
    expect(ofTick(first.left, 1)).toEqual(Array.from({ length: PER_TICK }, (_, i) => 1 - i / PER_TICK));
    const second = laid.finish();
    expect(second.frames).toBe(first.frames);
    expect([...second.left]).toEqual([...first.left]);
    expect(() => laid.lay(2)).toThrow(/finished/);
    expect(() => laid.start('b', ask())).toThrow(/finished/);
    expect(laid.counts().ended).toBe(1);
  });

  it('a loop goes round its slice; a sound that is no loop is over at its slice\'s end', () => {
    const round = made();
    round.start('a', ask({ cue: 'R3', loop: true }));
    round.lay(0);
    round.lay(1);
    expect([...round.left.subarray(0, 2 * PER_TICK)]).toEqual([3, 4, 5, 3, 4, 5, 3, 4, 5, 3, 4, 5, 3, 4, 5, 3]);
    const once = made();
    once.start('a', ask({ cue: 'R3' }));
    once.lay(0);
    once.lay(1);
    expect([...once.left.subarray(0, 2 * PER_TICK)]).toEqual([3, 4, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  });

  it('a sound begins where the ask says it stands in its slice; a loop past its end stands as far round; a sound that is no loop and stands past its end is not begun, and is counted', () => {
    const into = made();
    into.start('a', ask({ cue: 'R', offsetSeconds: 5 / RATE }));
    into.lay(0);
    expect(ofTick(into.left, 0)).toEqual([5, 6, 7, 8, 9, 10, 11, 12]);
    const round = made();
    round.start('a', ask({ cue: 'R3', loop: true, offsetSeconds: 4 / RATE }));
    round.lay(0);
    expect(ofTick(round.left, 0)).toEqual([4, 5, 3, 4, 5, 3, 4, 5]);
    const past = made();
    past.start('a', ask({ cue: 'R3', offsetSeconds: 3 / RATE }));
    past.start('b', ask({ cue: 'R3', offsetSeconds: 9 }));
    past.lay(0);
    expect(ofTick(past.left, 0)).toEqual(Array(PER_TICK).fill(0));
    expect(past.counts()).toMatchObject({ begun: 0, pastItsEnd: 2 });
    expect(past.starts).toEqual([]);
  });

  it('a cue the packs hold no slice of makes no sound and is counted by its cue; a set or an end of it asks nothing', () => {
    const laid = made();
    laid.start('a', ask({ cue: 'NONE' }));
    laid.start('b', ask({ cue: 'NONE' }));
    laid.start('c', ask({ cue: 'ALSO' }));
    laid.lay(0);
    laid.set('a', ask({ cue: 'NONE', gainLeft: 0.5 }));
    laid.end('a');
    laid.lay(1);
    const { left, right } = laid.finish();
    expect([...left, ...right].every((v) => v === 0)).toBe(true);
    expect(laid.counts()).toMatchObject({ begun: 0, set: 0, ended: 0, noSlice: { ALSO: 1, NONE: 2 } });
  });

  it('the takes of a cue are given in turn, and where the packs hold fewer the turn goes round those they hold', () => {
    const first = [0, 1, 2, 3].map((take) => {
      const laid = made();
      laid.start('a', ask({ cue: 'TWO', take }));
      laid.lay(0);
      return laid.left[0];
    });
    expect(first).toEqual([10, 20, 10, 20]);
  });

  it('the speed: at twice its own a sound is read every other sample, at half between two samples in a straight line; a set leads the speed over one tick', () => {
    const fast = made();
    fast.start('a', ask({ cue: 'R', rate: 2 }));
    fast.lay(0);
    expect(ofTick(fast.left, 0)).toEqual([0, 2, 4, 6, 8, 10, 12, 14]);
    const slow = made();
    slow.start('a', ask({ cue: 'R', rate: 0.5 }));
    slow.lay(0);
    expect(ofTick(slow.left, 0)).toEqual([0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5]);
    const led = made();
    led.start('a', ask({ cue: 'R', rate: 1 }));
    led.lay(0);
    led.set('a', ask({ cue: 'R', rate: 2 }));
    led.lay(1);
    led.lay(2);
    // From 8 on, each step is 1 and then an eighth more each sample; after the tick each step is 2.
    const steps = Array.from({ length: PER_TICK }, (_, i) => 1 + i / PER_TICK);
    const at = [8];
    for (const step of steps) at.push(at[at.length - 1] + step);
    expect(ofTick(led.left, 1).map((v, i) => Math.abs(v - at[i]) < 1e-9)).toEqual(Array(PER_TICK).fill(true));
    const after = ofTick(led.left, 2);
    expect(after[1] - after[0]).toBeCloseTo(2, 9);
  });

  it('a pack at another rate than the mix is read at its own speed: at half the rate every sample stands twice as long, the one between in a straight line', () => {
    const laid = made({ packRate: RATE / 2, slices: new Map([['R', [{ file: 'ramp', startSeconds: 0, seconds: 64 / (RATE / 2) }]]]) });
    laid.start('a', ask({ cue: 'R' }));
    laid.lay(0);
    expect(ofTick(laid.left, 0)).toEqual([0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5]);
  });

  it('the muffle: with none, and with one at or over all the rate holds, the samples go through as they are; under it a steady level comes through whole once settled, and a tone above it comes through smaller', () => {
    const through = made();
    through.start('a', ask({ cue: 'R', muffleHz: null }));
    through.start('b', ask({ cue: 'R', muffleHz: RATE / 2 }));
    through.start('c', ask({ cue: 'R', muffleHz: RATE * 4 }));
    through.lay(0);
    expect(ofTick(through.left, 0)).toEqual([0, 3, 6, 9, 12, 15, 18, 21]);
    // A steady level of 1 under a muffle at 32 Hz: it starts under 1 and stands at 1 once settled.
    const steady = made();
    steady.start('a', ask({ muffleHz: 32 }));
    for (let n = 0; n < 40; n += 1) steady.lay(n);
    expect(steady.left[0]).toBeGreaterThan(0);
    expect(steady.left[0]).toBeLessThan(0.1);
    expect(Math.abs(steady.left[40 * PER_TICK - 1] - 1)).toBeLessThan(1e-6);
    // A tone at a quarter of the rate (0, 1, 0, -1) under a muffle at 8 Hz: far smaller than with none.
    const tone = Float64Array.from({ length: 2048 }, (_, i) => [0, 1, 0, -1][i % 4]);
    const sizeOf = (muffleHz) => {
      const laid = new LaidSound({ slices: new Map([['T', [{ file: 'tone', startSeconds: 0, seconds: 2048 / RATE }]]]), packs: new Map([['tone', tone]]), packRate: RATE, sampleRate: RATE, tickSeconds: TICK });
      laid.start('a', ask({ cue: 'T', muffleHz }));
      for (let n = 0; n < 100; n += 1) laid.lay(n);
      return Math.max(...[...laid.left.subarray(50 * PER_TICK, 100 * PER_TICK)].map(Math.abs));
    };
    expect(sizeOf(null)).toBe(1);
    expect(sizeOf(8)).toBeLessThan(0.01);
    // A set leads the muffle too: from none to 8 Hz the tone grows smaller over the tick and after.
    const led = new LaidSound({ slices: new Map([['T', [{ file: 'tone', startSeconds: 0, seconds: 2048 / RATE }]]]), packs: new Map([['tone', tone]]), packRate: RATE, sampleRate: RATE, tickSeconds: TICK });
    led.start('a', ask({ cue: 'T', loop: true }));
    led.lay(0);
    led.set('a', ask({ cue: 'T', loop: true, muffleHz: 8 }));
    for (let n = 1; n < 60; n += 1) led.lay(n);
    expect(Math.max(...ofTick(led.left, 0).map(Math.abs))).toBe(1);
    expect(Math.max(...ofTick(led.left, 59).map(Math.abs))).toBeLessThan(0.01);
  });

  it('the low-pass is the browsers\' published sum: a steady level passes whole, and at its own Hz it stands at its resonance, 1 dB', () => {
    expect(BROWSER_LOW_PASS_Q_DB).toBe(1);
    for (const [hz, rate] of [[800, 48000], [4000, 48000], [32, RATE]]) {
      const f = lowPassOf(hz, rate);
      // At 0 Hz: (b0 + b1 + b2) / (1 + a1 + a2) is 1.
      expect((f.b0 + f.b1 + f.b2) / (1 + f.a1 + f.a2)).toBeCloseTo(1, 9);
      // At its own Hz, by the sum of the filter's answer at that turn.
      const w = (2 * Math.PI * hz) / rate;
      const part = (c) => [c[0] + c[1] * Math.cos(w) + c[2] * Math.cos(2 * w), -c[1] * Math.sin(w) - c[2] * Math.sin(2 * w)];
      const [nr, ni] = part([f.b0, f.b1, f.b2]);
      const [dr, di] = part([1, f.a1, f.a2]);
      expect(dbOf(Math.hypot(nr, ni) / Math.hypot(dr, di))).toBeCloseTo(BROWSER_LOW_PASS_Q_DB, 6);
    }
  });

  it('two sounds at once are summed; the most at once is counted', () => {
    const laid = made();
    laid.start('a', ask({ gainLeft: 0.25, gainRight: 0 }));
    laid.start('b', ask({ gainLeft: 0.5, gainRight: 0.125 }));
    laid.lay(0);
    laid.end('a');
    laid.lay(1);
    laid.start('c', ask({ gainLeft: 0.125, gainRight: 0 }));
    laid.lay(2);
    expect(ofTick(laid.left, 0)).toEqual(Array(PER_TICK).fill(0.75));
    expect(ofTick(laid.right, 0)).toEqual(Array(PER_TICK).fill(0.125));
    expect(ofTick(laid.left, 2)).toEqual(Array(PER_TICK).fill(0.625));
    expect(laid.counts().mostAtOnce).toBe(2);
  });

  it('refuses what no voice may ask: a sound started twice, a tick that does not follow the last, a tick that is no whole number, a pack it was not handed, a slice that does not lie in its pack, a rate or a tick of nothing', () => {
    const laid = made();
    laid.start('a', ask());
    expect(() => laid.start('a', ask())).toThrow(/twice/);
    laid.lay(0);
    expect(() => laid.lay(2)).toThrow(/does not follow/);
    expect(() => laid.lay(0)).toThrow(/does not follow/);
    expect(() => made().lay(0.5)).toThrow(/no whole number/);
    expect(() => made().lay(-1)).toThrow(/no whole number/);
    expect(() => made({ packs: new Map() }).start('a', ask())).toThrow(/not handed/);
    expect(() => made({ slices: new Map([['ONE', [{ file: 'one', startSeconds: 0, seconds: 9 }]]]) }).start('a', ask())).toThrow(/does not lie within/);
    for (const over of [{ sampleRate: 0 }, { packRate: Number.NaN }, { tickSeconds: -1 }]) expect(() => made(over)).toThrow(/over 0/);
    expect(() => made({ tickSeconds: 1 / (RATE * 4) }).lay(0)).toThrow(/holds no sample/);
  });

  it('the same asks give the same samples, and the same bytes', () => {
    const once = () => {
      const laid = made();
      laid.start('a', ask({ cue: 'R', loop: true, gainLeft: 0.001, gainRight: 0.002, rate: 1.03 }));
      laid.lay(0);
      laid.start('b', ask({ cue: 'TWO', take: 1, gainLeft: 0.003, gainRight: 0.001, muffleHz: 40 }));
      laid.lay(1);
      laid.set('a', ask({ cue: 'R', loop: true, gainLeft: 0.002, gainRight: 0.001, rate: 0.97, muffleHz: 100 }));
      for (let n = 2; n < 40; n += 1) laid.lay(n);
      const { left, right } = laid.finish();
      return wavOf({ left, right, sampleRate: RATE });
    };
    const [a, b] = [once(), once()];
    expect(a.length).toBeGreaterThan(44);
    expect(a.equals(b)).toBe(true);
  });
});

describe('a cue with no place', () => {
  const placed = { kind: 'cue', cue: 'S01', from: 'near.door', p: [1, 2, 3] };
  const allRound = { kind: 'cue', cue: 'E11', from: 'escape.shake' };
  const lost = { kind: 'cue', cue: 'X09', from: 'far.door' };
  const other = { kind: 'setBack', id: 'o', by: 'test' };

  it('the row names its tick, its sender and its cue; a cue of the list handed in passes, and so does every event that is no cue', () => {
    expect(noPlaceRow(7, [placed, other], [])).toBeNull();
    expect(noPlaceRow(7, [placed, allRound, other], ['E11'])).toBeNull();
    expect(noPlaceRow(7, [], [])).toBeNull();
    const row = noPlaceRow(7, [placed, lost, allRound], ['E11']);
    expect(row).toBe('tick 7, sender far.door, cue X09: the cue event has no place, and the cue is not on the list mix.heardAllRound');
    // The list forgives a missing place for its own cues alone: with an empty list the cue heard all round is named.
    expect(noPlaceRow(9, [allRound], [])).toContain('tick 9, sender escape.shake, cue E11');
    // The first of a tick is the one named.
    expect(noPlaceRow(3, [lost, { ...lost, cue: 'X10' }], [])).toContain('cue X09');
  });

  it('stops the tick before the voice is asked and before a sample is laid; a tick with none asks the voice, then lays, and hands on what the voice gave', () => {
    const laid = made();
    laid.lay(0);
    let asked = 0;
    const stopped = () => layTick({ laid, tick: 1, events: [placed, lost], heardAllRound: ['E11'], ask: () => { asked += 1; return 'voiced'; } });
    expect(stopped).toThrow(NoPlace);
    expect(stopped).toThrow('tick 1, sender far.door, cue X09');
    expect(asked).toBe(0);
    expect(laid.frames).toBe(PER_TICK);
    expect(laid.last).toBe(0);
    // A tick with a cue heard all round: the voice is asked first (it starts the sound), then the tick is laid.
    const order = [];
    const given = layTick({ laid, tick: 1, events: [placed, allRound], heardAllRound: ['E11'], ask: () => { order.push(`asked at ${laid.frames}`); laid.start('a', ask()); return 'voiced'; } });
    order.push(`laid to ${laid.frames}`);
    expect(given).toBe('voiced');
    expect(order).toEqual([`asked at ${PER_TICK}`, `laid to ${2 * PER_TICK}`]);
    expect(ofTick(laid.left, 1)).toEqual(Array(PER_TICK).fill(1));
  });

  it('the three ends are told apart: 0 where both hold, a number of its own for a cue with no place, another for a loudness short of the program number; any other fault has a fourth', () => {
    expect(ENDS.bothHold).toBe(0);
    const all = [ENDS.bothHold, ENDS.cueWithNoPlace, ENDS.loudnessShort, ANY_OTHER_FAULT];
    expect(new Set(all).size).toBe(4);
    expect(Object.keys(ENDS)).toEqual(['bothHold', 'cueWithNoPlace', 'loudnessShort']);
    for (const end of all) expect(Number.isInteger(end) && end >= 0 && end < 126).toBe(true);
    expect(endOf(new NoPlace('a row'))).toBe(ENDS.cueWithNoPlace);
    expect(endOf(new Error('anything else'))).toBe(ANY_OTHER_FAULT);
    expect(endOf('no error at all')).toBe(ANY_OTHER_FAULT);
    expect(Object.isFrozen(ENDS)).toBe(true);
  });
});

describe('the loudness and the true peak', () => {
  const RATE_48 = 48000;
  const sine = (hz, size, seconds, phase = 0, rate = RATE_48) => Float64Array.from({ length: Math.round(seconds * rate) }, (_, i) => size * Math.sin(phase + (2 * Math.PI * hz * i) / rate));
  const silence = (seconds, rate = RATE_48) => new Float64Array(Math.round(seconds * rate));

  it('a tone of 997 Hz at full scale in one ear reads -3.01 LUFS, and in both ears 0: the standard\'s own numbers; a gain moves it by its dB', () => {
    const full = sine(997, 1, 3);
    expect(loudnessOf([full, silence(3)], RATE_48)).toBeCloseTo(-3.01, 1);
    expect(loudnessOf([full, full], RATE_48)).toBeCloseTo(0, 1);
    const quiet = sine(997, 0.1, 3);
    expect(loudnessOf([quiet, quiet], RATE_48)).toBeCloseTo(-20, 1);
    expect(loudnessOf([full, full], RATE_48, 0.1) - loudnessOf([full, full], RATE_48)).toBeCloseTo(-20, 9);
    // At another rate the same tone reads the same.
    const at44 = sine(997, 1, 3, 0, 44100);
    expect(loudnessOf([at44, at44], 44100)).toBeCloseTo(0, 1);
  });

  it('silence has no loudness; silence beside a tone does not pull it down as a plain mean would; a tone far under the gate beside it is not counted', () => {
    expect(loudnessOf([silence(3), silence(3)], RATE_48)).toBe(Number.NEGATIVE_INFINITY);
    expect(loudnessOf([silence(0.2), silence(0.2)], RATE_48)).toBe(Number.NEGATIVE_INFINITY);
    const tone = sine(997, 0.1, 3);
    const alone = loudnessOf([tone, tone], RATE_48);
    const withSilence = Float64Array.from([...tone, ...silence(3)]);
    // A plain mean over twice the time would read 3.01 lower.
    expect(alone - loudnessOf([withSilence, withSilence], RATE_48)).toBeLessThan(0.5);
    const withWhisper = Float64Array.from([...tone, ...sine(997, 0.0001, 3)]);
    expect(alone - loudnessOf([withWhisper, withWhisper], RATE_48)).toBeLessThan(0.5);
  });

  it('the true peak is read between the samples: a tone whose top lies between two samples reads its own top, 3.01 dB over its highest sample', () => {
    // A quarter of the rate, an eighth of a turn on: every sample stands at 0.7071 of the top. The tone comes in and
    // goes out over a hundredth of a second: a tone cut off at once has a step at its edge, and a step is no tone.
    const eased = (tone) => tone.map((v, i) => v * Math.min(1, i / (0.01 * RATE_48), (tone.length - 1 - i) / (0.01 * RATE_48)));
    const tone = eased(sine(RATE_48 / 4, 0.5, 0.5, Math.PI / 4));
    const highest = Math.max(...tone.map(Math.abs));
    expect(dbOf(highest)).toBeCloseTo(dbOf(0.5) - 3.01, 2);
    expect(truePeakOf([tone])).toBeGreaterThan(dbOf(0.5) - 0.1);
    expect(truePeakOf([tone])).toBeLessThan(dbOf(0.5) + 0.1);
    // A tone whose top lies on a sample reads that sample; the higher ear is the one read; a gain moves it by its dB.
    const on = eased(sine(1000, 0.25, 0.5));
    expect(truePeakOf([on])).toBeCloseTo(dbOf(0.25), 2);
    expect(truePeakOf([on, tone])).toBeCloseTo(truePeakOf([tone]), 9);
    expect(truePeakOf([tone], 0.5) - truePeakOf([tone])).toBeCloseTo(dbOf(0.5), 9);
    expect(truePeakOf([silence(0.1)])).toBe(Number.NEGATIVE_INFINITY);
    // Never under the highest sample.
    const one = new Float64Array(64);
    one[30] = 0.75;
    expect(truePeakOf([one])).toBeGreaterThanOrEqual(dbOf(0.75));
  });
});

describe('the one gain, and the file', () => {
  const RATE_48 = 48000;
  const { programLufs, truePeakMaxDb } = config.mix;
  const tone = Float64Array.from({ length: 3 * RATE_48 }, (_, i) => 0.05 * Math.sin((2 * Math.PI * 440 * i) / RATE_48));
  /** A click every twentieth of a second: little loudness under a high peak. */
  const clicks = Float64Array.from({ length: 3 * RATE_48 }, (_, i) => (i % 2400 === 0 ? 0.5 : 0));

  it('the gain brings the loudness to the program number where the peak lets it; where it does not, the peak holds and wins', () => {
    expect(oneGain({ loudnessLufs: -30, truePeakDb: -20, programLufs: -18, truePeakMaxDb: -1 })).toEqual({ gainDb: 12, peakBoundWon: false });
    expect(oneGain({ loudnessLufs: -30, truePeakDb: -5, programLufs: -18, truePeakMaxDb: -1 })).toEqual({ gainDb: 4, peakBoundWon: true });
    // Just at the bound: the loudness is reached and the peak stands at its bound.
    expect(oneGain({ loudnessLufs: -30, truePeakDb: -13, programLufs: -18, truePeakMaxDb: -1 })).toEqual({ gainDb: 12, peakBoundWon: false });
    // Down as well as up.
    expect(oneGain({ loudnessLufs: -10, truePeakDb: -3, programLufs: -18, truePeakMaxDb: -1 })).toEqual({ gainDb: -8, peakBoundWon: false });
    expect(() => oneGain({ loudnessLufs: Number.NEGATIVE_INFINITY, truePeakDb: Number.NEGATIVE_INFINITY, programLufs: -18, truePeakMaxDb: -1 })).toThrow(/no sound that can be measured/);
    expect(factorOf(0)).toBe(1);
    expect(factorOf(20)).toBeCloseTo(10, 12);
  });

  it('a tone is brought to the config\'s program loudness with no true peak over the config\'s bound: both hold, by the numbers of the bytes themselves', () => {
    const brought = bringToProgram({ left: tone, right: tone, sampleRate: RATE_48, programLufs, truePeakMaxDb });
    expect(brought.reached).toBe(true);
    expect(brought.peakBoundWon).toBe(false);
    expect(Math.abs(brought.file.loudnessLufs - programLufs)).toBeLessThan(0.001);
    expect(brought.file.truePeakDb).toBeLessThanOrEqual(truePeakMaxDb);
    expect(brought.gainDb).toBeCloseTo(programLufs - brought.laid.loudnessLufs, 12);
    // The numbers told are those of the bytes: read back by this test and measured again.
    const back = soundOfWav(brought.bytes);
    expect(loudnessOf([back.left, back.right], back.sampleRate)).toBe(brought.file.loudnessLufs);
    expect(truePeakOf([back.left, back.right])).toBe(brought.file.truePeakDb);
    expect(brought.tries).toBe(1);
  });

  it('clicks cannot hold both: the peak holds at its bound, no limiter, the loudness stays short of the program number, the bytes are made all the same and it is said so', () => {
    const brought = bringToProgram({ left: clicks, right: clicks, sampleRate: RATE_48, programLufs, truePeakMaxDb });
    expect(brought.reached).toBe(false);
    expect(brought.peakBoundWon).toBe(true);
    expect(brought.file.truePeakDb).toBeLessThanOrEqual(truePeakMaxDb);
    expect(truePeakMaxDb - brought.file.truePeakDb).toBeLessThan(0.01);
    expect(brought.shortByDb).toBeGreaterThan(1);
    expect(brought.shortByDb).toBeCloseTo(programLufs - brought.file.loudnessLufs, 12);
    expect(brought.bytes.length).toBe(44 + clicks.length * 2 * 3);
    // One gain and nothing that moves: every click of the file stands at one size.
    const back = soundOfWav(brought.bytes);
    const sizes = new Set([...back.left].filter((v) => v !== 0));
    expect(sizes.size).toBe(1);
    // No sample of the file stands over the bound.
    expect(dbOf(Math.max(...sizes))).toBeLessThanOrEqual(truePeakMaxDb);
  });

  it('the file is a plain wave file of two channels and whole numbers of 24 bits, each sample rounded to the nearest; it is read back sample for sample', () => {
    expect(FILE_KIND).toEqual({ container: 'wave', ending: 'wav', channels: 2, bits: 24, rounding: 'to the nearest whole number, no dither' });
    const step = 2 ** -23;
    const left = Float64Array.from([0, 0.5, 1.4 * step, 1.6 * step, -1.6 * step, -1]);
    const right = Float64Array.from([0.25, -0.5, 0, 0, 0, 1 - step]);
    const bytes = wavOf({ left, right, sampleRate: 48000 });
    expect(bytes.length).toBe(44 + 6 * 2 * 3);
    expect(bytes.subarray(0, 4).toString('ascii')).toBe('RIFF');
    expect(bytes.readUInt32LE(4)).toBe(bytes.length - 8);
    expect(bytes.subarray(8, 16).toString('ascii')).toBe('WAVEfmt ');
    expect([bytes.readUInt16LE(20), bytes.readUInt16LE(22), bytes.readUInt32LE(24), bytes.readUInt32LE(28), bytes.readUInt16LE(32), bytes.readUInt16LE(34)]).toEqual([1, 2, 48000, 48000 * 6, 6, 24]);
    expect(bytes.subarray(36, 40).toString('ascii')).toBe('data');
    expect(bytes.readUInt32LE(40)).toBe(36);
    const whole = Array.from({ length: 12 }, (_, i) => bytes.readIntLE(44 + i * 3, 3));
    // Left then right, sample by sample.
    expect(whole).toEqual([0, 2 ** 21, 2 ** 22, -(2 ** 22), 1, 0, 2, 0, -2, 0, -(2 ** 23), 2 ** 23 - 1]);
    const back = soundOfWav(bytes);
    expect(back).toMatchObject({ sampleRate: 48000, frames: 6 });
    expect([...back.left]).toEqual([0, 0.5, step, 2 * step, -2 * step, -1]);
    expect([...back.right]).toEqual([0.25, -0.5, 0, 0, 0, 1 - step]);
    // One gain on every sample alike.
    expect(soundOfWav(wavOf({ left, right, sampleRate: 48000, gain: 0.5 })).left[1]).toBe(0.25);
  });

  it('a sample past full scale is never written: the first one is named and no bytes are given; a file of another kind is not read as one of the mix', () => {
    const fine = Float64Array.from([0, 0.5]);
    expect(() => wavOf({ left: Float64Array.from([0, 1]), right: fine, sampleRate: 48000 })).toThrow(/sample 1 of the left ear stands past full scale/);
    expect(() => wavOf({ left: fine, right: Float64Array.from([-1.01, 0]), sampleRate: 48000 })).toThrow(/sample 0 of the right ear stands past full scale/);
    expect(() => wavOf({ left: fine, right: fine, sampleRate: 48000, gain: 2.5 })).toThrow(/past full scale/);
    expect(() => wavOf({ left: fine, right: Float64Array.from([Number.NaN, 0]), sampleRate: 48000 })).toThrow(/past full scale/);
    expect(() => wavOf({ left: fine, right: Float64Array.from([0]), sampleRate: 48000 })).toThrow(/not of one length/);
    // A file of 16 bits and one channel, as the takes are kept.
    expect(() => soundOfWav(wavBytes(Buffer.alloc(8), { channels: 1, sampleRate: 48000 }))).toThrow(/not a wave file of the mix's kind/);
    expect(() => soundOfWav(Buffer.from('not a file'))).toThrow(/not a wave file of the mix's kind/);
  });
});

describe('by reading: pipeline/sound/lib/mix-core.mjs', () => {
  const source = readFileSync(resolve(ROOT, 'pipeline', 'sound', 'lib', 'mix-core.mjs'), 'utf8');
  const code = source.split('\n').filter((row) => !/^\s*(\/\/|\*|\/\*)/.test(row)).join('\n');

  it('loads no other file and opens none; reads no clock and no chance; starts no program and asks no address', () => {
    expect(code).not.toMatch(/\bimport\b|\brequire\s*\(/);
    for (const word of ['readFile', 'writeFile', 'Date', 'performance', 'Math.random', 'process', 'fetch', 'spawn', 'exec', 'http', 'setTimeout', 'globalThis', 'crypto']) expect(code.includes(word), word).toBe(false);
    // The words do find what they look for: the command itself, which reads files and is not held to this.
    const command = readFileSync(resolve(ROOT, 'pipeline', 'sound', 'mix.mjs'), 'utf8');
    expect(command).toMatch(/\bimport\b/);
    expect(command.includes('readFile')).toBe(true);
  });

  it('reads no key of the config: the program loudness, the bound of the peak and the list of the cues heard all round are handed in, and the file\'s kind stands in it once, with its why', () => {
    expect(code).not.toMatch(/config\b|showcase|\.mix\b|\.json/);
    expect(code.match(/export const FILE_KIND\b/g)).toHaveLength(1);
    expect(source).toContain('two channels are the two ears of the head');
    // No level of the voice stands in it: every dB it names is the standard's (the loudness, the low-pass) or handed in.
    for (const key of ['trimDb', 'bedsBelowEventsDb', 'rolloff', 'nearM', 'farM', 'voicesAtOnce', 'ceilingDb', 'lookAheadSeconds', 'releaseSeconds']) expect(source.includes(key), key).toBe(false);
  });
});
