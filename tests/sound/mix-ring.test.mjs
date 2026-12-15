// The room's ring in the film's mix (pipeline/sound/lib/mix-core.mjs, LaidSound with `ring`; the lead's ruling SB-39
// of Dec 14, 2026, point 5). A click and a steady level made here by sums; every number is the test's own, handed
// in, but for the one case that takes a ring from the page's own sum (src/sound/ring.ts). What is laid is held
// against a sum made here anew, sample by sample. No kept sound is read. How a ring sounds is not held here.
import { describe, expect, it } from 'vitest';
import { ringOf } from '../../src/sound/ring.ts';
import { LaidSound } from '../../pipeline/sound/lib/mix-core.mjs';

const RATE = 100;
const TICK = 0.1;
const PER_TICK = 10;
const SECONDS = 60;
/** A click: one sample of 1, then silence. A level: 1 all along. */
const CLICK = Float64Array.from({ length: SECONDS * RATE }, (_, i) => (i === 0 ? 1 : 0));
const LEVEL = Float64Array.from({ length: SECONDS * RATE }, () => 1);
const SLICES = new Map([['click', [{ file: 'click', startSeconds: 0, seconds: SECONDS }]], ['level', [{ file: 'level', startSeconds: 0, seconds: SECONDS }]]]);
const PACKS = new Map([['click', CLICK], ['level', LEVEL]]);
const ask = (cue, gainLeft, gainRight) => ({ id: cue, cue, take: 0, loop: false, offsetSeconds: 0, rate: 1, levelDb: 0, gainLeft, gainRight, place: null, muffleHz: null });
/** Two rooms: their rings are the test's own numbers, by the room's unit. */
const HALL = { unit: 'hall', floor: 'stone', ringSeconds: 2, firstEchoSeconds: 0.05 };
const CELL = { unit: 'cell', floor: 'stone', ringSeconds: 1, firstEchoSeconds: 0.03 };
const RINGS = { hall: { delaySeconds: 0.05, feedback: 0.5, firstEcho: 0.25 }, cell: { delaySeconds: 0.03, feedback: 0.25, firstEcho: 0.125 } };
const laidOf = (ring = (room) => RINGS[room.unit]) => new LaidSound({ slices: SLICES, packs: PACKS, packRate: RATE, sampleRate: RATE, tickSeconds: TICK, ring });
const dryOf = () => new LaidSound({ slices: SLICES, packs: PACKS, packRate: RATE, sampleRate: RATE, tickSeconds: TICK });

/** Plays a script of ticks: at each, what is asked of the output, then the tick is laid. */
function play(laid, ticks, script) {
  for (let tick = 0; tick < ticks; tick += 1) {
    script[tick]?.(laid);
    laid.lay(tick);
  }
  return laid;
}

/**
 * The rings summed here anew, not by the mix, over what a mix with no ring laid: a room's send is led in a straight
 * line over the tick it is asked in; what the sounds laid goes times the send into the room's delay; what comes out
 * of the delay goes back into it times the feedback, and is added times the first echo.
 */
function rungAnew(dry, asked) {
  const out = Float64Array.from(dry);
  const rooms = new Map();
  for (let tick = 0; tick * PER_TICK < dry.length; tick += 1) {
    if (tick in asked) {
      const room = asked[tick];
      for (const [unit, r] of rooms) if (room === null || unit !== room.unit) r.to = 0;
      if (room !== null) {
        if (!rooms.has(room.unit)) rooms.set(room.unit, { ...RINGS[room.unit], frames: Math.round(RINGS[room.unit].delaySeconds * RATE), into: [], send: 0, to: 0 });
        rooms.get(room.unit).to = 1;
      }
    }
    for (const r of rooms.values()) {
      for (let i = 0; i < PER_TICK; i += 1) {
        const n = tick * PER_TICK + i;
        const back = n - r.frames >= 0 ? (r.into[n - r.frames] ?? 0) : 0;
        r.into[n] = dry[n] * (r.send + ((r.to - r.send) * i) / PER_TICK) + r.feedback * back;
        out[n] += r.firstEcho * back;
      }
      r.send = r.to;
    }
  }
  return out;
}
const furthest = (a, b) => {
  expect(a.length).toBe(b.length);
  let most = 0;
  for (let i = 0; i < a.length; i += 1) most = Math.max(most, Math.abs(a[i] - b[i]));
  return most;
};

describe('the room\'s ring in the mix', () => {
  it('a click in a room is laid as itself and then as its echoes: one each delay, the first at the first echo, each later one the feedback of the one before, each ear by its own gain, and nothing between', () => {
    const laid = play(laidOf(), 6, { 0: (o) => o.room(HALL), 1: (o) => o.start('a', ask('click', 0.5, 0.25)) });
    const { left, right } = laid.finish();
    const at = PER_TICK;
    const expected = new Map([[at, 1], [at + 5, 0.25], [at + 10, 0.125], [at + 15, 0.0625], [at + 20, 0.03125], [at + 25, 0.015625], [at + 30, 0.0078125], [at + 35, 0.00390625], [at + 40, 0.001953125], [at + 45, 0.0009765625], [at + 50, 0.00048828125], [at + 55, 0.000244140625]]);
    for (let n = 0; n < left.length; n += 1) {
      expect(left[n], `left ${n}`).toBe((expected.get(n) ?? 0) * 0.5);
      expect(right[n], `right ${n}`).toBe((expected.get(n) ?? 0) * 0.25);
    }
    expect(left.length).toBe(7 * PER_TICK);
  });

  it('with no ring handed in the same asks lay the click alone, the room is counted as before, and no room is rung', () => {
    const script = { 0: (o) => o.room(HALL), 1: (o) => o.start('a', ask('click', 0.5, 0.25)) };
    const dry = play(dryOf(), 6, script);
    const { left } = dry.finish();
    expect([...left].filter((v) => v !== 0)).toEqual([0.5]);
    expect(dry.counts().roomAsks).toBe(1);
    expect(dry.rung()).toEqual([]);
    // And the mix with a ring counts the room alike: the ring changes no count of what was asked.
    const rung = play(laidOf(), 6, script);
    rung.finish();
    expect(rung.counts()).toEqual(dry.counts());
  });

  it('the send of the room asked is led to 1 in a straight line over the tick it is asked in: a steady level rings as the sum made anew gives it, sample for sample', () => {
    const script = { 0: (o) => { o.room(HALL); o.start('a', ask('level', 0.5, 0.25)); } };
    const { left, right } = play(laidOf(), 12, script).finish();
    const dry = play(dryOf(), 12, script).finish();
    expect(furthest(left, rungAnew(dry.left, { 0: HALL }))).toBe(0);
    expect(furthest(right, rungAnew(dry.right, { 0: HALL }))).toBe(0);
    // The first echo of the first tick is the level times the send as it stood one delay before: 0, a tenth, two tenths.
    expect([left[5], left[6], left[7]]).toEqual([0.5, 0.5 + 0.25 * 0.5 * 0.1, 0.5 + 0.25 * 0.5 * 0.2]);
    // Broken: a send that stood at 1 from the first sample on would ring otherwise.
    expect(left[6]).not.toBe(0.5 + 0.25 * 0.5);
  });

  it('a room that is left rings out and takes in nothing new; the room entered takes in the sound from then; no room is sent another room\'s ring', () => {
    const asked = { 0: HALL, 4: CELL, 9: null };
    const script = { 0: (o) => { o.room(HALL); o.start('a', ask('level', 0.5, 0.25)); }, 4: (o) => o.room(CELL), 9: (o) => o.room(null) };
    const laid = play(laidOf(), 16, script);
    const { left, right } = laid.finish();
    const dry = play(dryOf(), 16, script).finish();
    expect(furthest(left, rungAnew(dry.left, asked))).toBe(0);
    expect(furthest(right, rungAnew(dry.right, asked))).toBe(0);
    // A click begun after the hall is left: its echoes come at the cell's delay alone.
    const clicked = play(laidOf(), 12, { 0: (o) => o.room(HALL), 2: (o) => o.room(CELL), 4: (o) => o.start('c', ask('click', 1, 1)) }).finish();
    const heard = [...clicked.left].map((v, n) => [n, v]).filter(([, v]) => v !== 0).map(([n]) => n - 4 * PER_TICK);
    expect(heard.slice(0, 4)).toEqual([0, 3, 6, 9]);
    expect(heard.every((n) => n % 3 === 0)).toBe(true);
    expect(laid.rung().map((r) => [r.unit, r.floor, r.delayFrames, r.feedback, r.firstEcho, r.ticksSentInto])).toEqual([['hall', 'stone', 5, 0.5, 0.25, 5], ['cell', 'stone', 3, 0.25, 0.125, 6]]);
  });

  it('a room asked again rings by the delay it has, made once; a room of another floor or another time is another ring', () => {
    const calls = [];
    const laid = laidOf((room) => { calls.push(room.unit); return RINGS[room.unit]; });
    play(laid, 8, { 0: (o) => o.room(HALL), 2: (o) => o.room(CELL), 4: (o) => o.room(HALL), 6: (o) => o.room({ ...HALL, floor: 'water', ringSeconds: 2.5 }) });
    expect(calls).toEqual(['hall', 'cell', 'hall']);
    expect(laid.rung().map((r) => [r.unit, r.floor, r.ringSeconds])).toEqual([['hall', 'stone', 2], ['cell', 'stone', 1], ['hall', 'water', 2.5]]);
  });

  it('a delay is laid at the nearest whole number of samples, and at one sample where it is shorter than half of one', () => {
    const laid = laidOf((room) => ({ delaySeconds: room.firstEchoSeconds, feedback: 0.5, firstEcho: 0.25 }));
    play(laid, 3, { 0: (o) => o.room({ ...HALL, firstEchoSeconds: 0.054 }), 1: (o) => o.room({ ...CELL, firstEchoSeconds: 0.056 }), 2: (o) => o.room({ ...CELL, unit: 'slit', firstEchoSeconds: 0.001 }) });
    expect(laid.rung().map((r) => r.delayFrames)).toEqual([5, 6, 1]);
  });

  it('a ring that is sent nothing and has fallen silent is laid no further: the samples after it are 0 and no other number', () => {
    const laid = play(laidOf(), 60, { 0: (o) => o.room(HALL), 1: (o) => o.start('a', ask('click', 1, 1)), 2: (o) => o.room(null) });
    const { left } = laid.finish();
    // The echoes halve each delay of 5 samples: after 60 of them they stand under 2 to the power of -60.
    const last = left.reduce((at, v, n) => (v !== 0 ? n : at), 0);
    expect(left[PER_TICK + 5 * 50]).toBe(0.25 * 0.5 ** 49);
    expect(last).toBeGreaterThan(PER_TICK + 5 * 50);
    expect(last).toBeLessThan(PER_TICK + 5 * 70);
  });

  it('with the ring of the page\'s own sum a click\'s echoes hold, by the sum of their squares, the level under the click', () => {
    const room = { unit: 'hall', floor: 'stone', ringSeconds: 0.4, firstEchoSeconds: 0.05 };
    const laid = play(laidOf((asked) => ringOf(asked, { ringDb: -12 })), 40, { 0: (o) => o.room(room), 1: (o) => o.start('a', ask('click', 0.5, 0.5)) });
    const { left } = laid.finish();
    const click = left[PER_TICK];
    expect(click).toBe(0.5);
    const echoes = [...left].slice(PER_TICK + 1).reduce((sum, v) => sum + v * v, 0);
    expect(10 * Math.log10(echoes / (click * click))).toBeCloseTo(-12, 6);
  });

  it('refuses a ring that is no sum, a ring with a number missing, a delay of 0, and a feedback of 1 or more, which would never die away', () => {
    expect(() => laidOf({ delaySeconds: 0.05 })).toThrow('`ring`');
    for (const [ring, words] of [[{ delaySeconds: 0.05, feedback: 0.5 }, '`firstEcho`'], [{ delaySeconds: 0, feedback: 0.5, firstEcho: 0.25 }, 'its delay is over 0'], [{ delaySeconds: 0.05, feedback: 1, firstEcho: 0.25 }, 'never dies away'], [{ delaySeconds: 0.05, feedback: Number.NaN, firstEcho: 0.25 }, '`feedback`'], [undefined, '`delaySeconds`']]) {
      expect(() => laidOf(() => ring).room(HALL), words).toThrow(words);
    }
  });
});
