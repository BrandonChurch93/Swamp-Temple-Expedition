// The timings and the metres the kit leaves open, settled in Phase 2 (kit/02-SUBJECT.md, How danger works; The
// pick-up messages): the spider's drop, the rise of the escape's water, and where the dropped words show.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { readWalkSources } from './sources-node.ts';
import { makeWorld } from './state.ts';
import { beatTicks, cueTimesInTicks, spiderDropTicks, standingRiseMps, waterNext } from './timing.ts';
import { timesOf } from './table.ts';
import { wordsPlace } from './words.ts';

const ROOT = resolve(__dirname, '..', '..');
const sources = readWalkSources(ROOT);
const cfg = sources.config;
const build = cfg.walk.build;
const hz = cfg.clock.tickHz;
const world = makeWorld(sources, []);
const numbers = world.table.numbers;

/** A room of the test's own: its water 1.2 m under a standing walker's eyes, 20 s at the layout's speeds. */
const ROOM = { fromYM: -1, eyesYM: 0.2, seconds: 20 };
const rise = standingRiseMps(world, ROOM);
/** The ticks until the water is over the eyes, for a walker whose gain a tick and whose eyes are given tick by tick. */
function caughtAt(ticks: number, gainedM: (tick: number) => number, eyesYM: (tick: number) => number = () => ROOM.eyesYM): number | null {
  let surface = ROOM.fromYM;
  for (let t = 1; t <= ticks; t += 1) {
    surface = waterNext(world, surface, eyesYM(t), gainedM(t), rise);
    if (surface >= eyesYM(t)) return t;
  }
  return null;
}

describe('the timings of walk.build', () => {
  it('the spider drops again a beat after the return: not under 1 s, the kit\'s floor', () => {
    expect(build.spiderDropAfterReturnSeconds).toBeGreaterThanOrEqual(1);
    expect(spiderDropTicks(world)).toBe(Math.round(build.spiderDropAfterReturnSeconds * hz));
    // The flash is over before it drops.
    expect(spiderDropTicks(world)).toBeGreaterThan(Math.round(cfg.danger.flashSeconds * hz));
  });

  it('the water is at a standing walker\'s eyes after about twice the room\'s time', () => {
    expect(build.escapeWaterStandingTimes).toBeCloseTo(2, 0);
    const at = caughtAt(10 * ROOM.seconds * hz, () => 0)!;
    expect(Math.abs(at - build.escapeWaterStandingTimes * ROOM.seconds * hz)).toBeLessThanOrEqual(1);
  });

  it('it gains on a walker who turns back as on one who stands', () => {
    expect(caughtAt(10 * ROOM.seconds * hz, () => -0.01)).toBe(caughtAt(10 * ROOM.seconds * hz, () => 0));
  });

  it('a walker who keeps moving toward the way out is never caught, however slowly he goes, and the water stays below his eyes', () => {
    const long = 50 * ROOM.seconds * hz;
    for (const gain of [cfg.walk.walkSpeedMps / hz, cfg.walk.wadeSpeedMps / hz, 1e-6]) expect(caughtAt(long, () => gain)).toBeNull();
    let surface = ROOM.fromYM;
    for (let t = 0; t < long; t += 1) surface = waterNext(world, surface, ROOM.eyesYM, 1e-6, rise);
    expect(surface).toBeCloseTo(ROOM.eyesYM - build.escapeWaterHeldBelowEyesM, 9);
    // Down a way that takes his eyes lower, it gives way before him.
    expect(caughtAt(long, () => 1e-6, (t) => ROOM.eyesYM - Math.min(1, t / long))).toBeNull();
  });

  it('a walker who stood and moves on again is not caught, and the water does not fall while his eyes stay above it; if he stops again it gains again', () => {
    const stood = Math.round(1.9 * ROOM.seconds * hz);
    let surface = ROOM.fromYM;
    for (let t = 0; t < stood; t += 1) surface = waterNext(world, surface, ROOM.eyesYM, 0, rise);
    expect(surface).toBeGreaterThan(ROOM.eyesYM - build.escapeWaterHeldBelowEyesM);
    expect(surface).toBeLessThan(ROOM.eyesYM);
    const on = waterNext(world, surface, ROOM.eyesYM, 0.01, rise);
    expect(on).toBe(surface);
    expect(waterNext(world, on, ROOM.eyesYM, 0, rise)).toBeGreaterThan(on);
    expect(caughtAt(stood + 10 * ROOM.seconds * hz, (t) => (t <= stood ? 0 : 0.01))).toBeNull();
    expect(caughtAt(stood + ROOM.seconds * hz, (t) => (t <= stood || t > stood + hz ? 0 : 0.01))).not.toBeNull();
  });
});

describe('the metres of the pick-up messages', () => {
  const eyes: [number, number, number] = [1, cfg.walk.eyeHeightM, 2];
  const thingAt = (awayM: number): [number, number, number] => [eyes[0] + awayM * 0.6, 0, eyes[2] - awayM * 0.8];

  it('the swarm\'s, the tap\'s and the stand-off\'s times reach a caller in ticks, from the rows that carry them, and no other cue or beat has one', () => {
    const times = timesOf(cfg);
    const lantern = world.table.handRows.filter((h) => (h.meets ?? []).some((m) => m.withinSeconds !== undefined || m.leastGapSeconds !== undefined));
    expect(lantern).toHaveLength(1);
    const swarm = lantern[0].meets!.find((m) => m.withinSeconds !== undefined)!;
    const tap = lantern[0].meets!.find((m) => m.leastGapSeconds !== undefined)!;
    expect(cueTimesInTicks(world, swarm.cue)).toEqual({ withinTicks: Math.round(cfg.hands.items[lantern[0].thing].swarmGatherSeconds! * hz) });
    expect(cueTimesInTicks(world, tap.cue)).toEqual({ leastGapTicks: Math.round(cfg.hands.items[lantern[0].thing].mothTapLeastGapSeconds! * hz) });
    expect(cueTimesInTicks(world, lantern[0].cues[0])).toEqual({});
    const beats = world.table.areas.flatMap((a) => a.beats);
    const standsOff = beats.filter((b) => b.lastsSeconds !== undefined);
    expect(standsOff).toHaveLength(1);
    expect(beatTicks(world, standsOff[0].creature, standsOff[0].does)).toBe(Math.round(times.lasts[0].seconds * hz));
    expect(times.lasts[0].creature).toBe(standsOff[0].creature);
    for (const b of beats) if (b !== standsOff[0]) expect(beatTicks(world, b.creature, b.does), `${b.creature} ${b.does}`).toBe(b.creature === standsOff[0].creature && b.does === standsOff[0].does ? beatTicks(world, standsOff[0].creature, standsOff[0].does) : null);
  });

  it('the table\'s numbers are the config\'s', () => {
    expect(numbers.dropFarM).toBe(cfg.messages.dropFarM);
    expect(numbers.readDistanceM).toBe(cfg.messages.readDistanceM);
    expect(numbers.readDistanceM).toBeLessThan(numbers.dropFarM);
  });

  it('the dropped words show above the thing while the walker is no more than messages.dropFarM away', () => {
    for (const away of [0, 0.5, numbers.dropFarM]) {
      const w = wordsPlace(numbers, thingAt(away), eyes);
      expect(w.where).toBe('above');
      expect(w.p).toEqual(thingAt(away));
      expect(w.awayM).toBeCloseTo(away, 9);
    }
  });

  it('beyond it they show at reading distance from his eyes, at their height, in the direction of the thing', () => {
    const w = wordsPlace(numbers, thingAt(numbers.dropFarM + 0.01), eyes);
    expect(w.where).toBe('toward');
    expect(w.p[0]).toBeCloseTo(eyes[0] + numbers.readDistanceM * 0.6, 9);
    expect(w.p[1]).toBe(eyes[1]);
    expect(w.p[2]).toBeCloseTo(eyes[2] - numbers.readDistanceM * 0.8, 9);
  });

  it('at the shut way forward they show at reading distance however near the thing lies, and never beyond the thing', () => {
    const near = wordsPlace(numbers, thingAt(numbers.dropFarM / 2), eyes, true);
    expect(near.where).toBe('toward');
    expect(Math.hypot(near.p[0] - eyes[0], near.p[2] - eyes[2])).toBeCloseTo(numbers.readDistanceM, 9);
    const close = wordsPlace(numbers, thingAt(numbers.readDistanceM / 2), eyes, true);
    expect(Math.hypot(close.p[0] - eyes[0], close.p[2] - eyes[2])).toBeCloseTo(numbers.readDistanceM / 2, 9);
  });
});
