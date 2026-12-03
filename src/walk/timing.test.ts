// The timings and the metres the kit leaves open, settled in Phase 2 (kit/02-SUBJECT.md, How danger works; The
// pick-up messages): the spider's drop, the rise of the escape's water, and where the dropped words show.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { readWalkSources } from './sources-node.ts';
import { makeWorld } from './state.ts';
import { beatTicks, cueTimesInTicks, speedInWaterMps, spiderDropTicks, standingRiseMps, waterNext } from './timing.ts';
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
/**
 * The ticks until the water is over the eyes, for a walker whose gain a tick and whose eyes are given tick by tick.
 * `eyesAheadYM` is what the room's owner hands in: his eyes on the lowest floor ahead; on a flat way, his eyes now.
 */
function caughtAt(ticks: number, gainedM: (tick: number) => number, eyesYM: (tick: number) => number = () => ROOM.eyesYM, eyesAheadYM: (tick: number) => number = eyesYM): number | null {
  let surface = ROOM.fromYM;
  for (let t = 1; t <= ticks; t += 1) {
    surface = waterNext(world, surface, eyesYM(t), gainedM(t), rise, eyesAheadYM(t));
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
    for (let t = 0; t < long; t += 1) surface = waterNext(world, surface, ROOM.eyesYM, 1e-6, rise, ROOM.eyesYM);
    expect(surface).toBeCloseTo(ROOM.eyesYM - build.escapeWaterHeldBelowEyesM, 9);
    // Down a way that takes his eyes lower, with the eyes he will have at its foot handed in, he is not caught either;
    // a broken copy, his eyes now handed in for them: the water holds where it rose to, and he walks down under it.
    const down = (t: number): number => ROOM.eyesYM - Math.min(1, t / long);
    expect(caughtAt(long, () => 1e-6, down, () => down(long))).toBeNull();
    expect(caughtAt(long, () => 1e-6, down)).not.toBeNull();
  });

  it('a walker who stood and moves on again is not caught, and the water does not fall while his eyes stay above it; if he stops again it gains again', () => {
    const stood = Math.round(1.9 * ROOM.seconds * hz);
    let surface = ROOM.fromYM;
    for (let t = 0; t < stood; t += 1) surface = waterNext(world, surface, ROOM.eyesYM, 0, rise, ROOM.eyesYM);
    expect(surface).toBeGreaterThan(ROOM.eyesYM - build.escapeWaterHeldBelowEyesM);
    expect(surface).toBeLessThan(ROOM.eyesYM);
    const on = waterNext(world, surface, ROOM.eyesYM, 0.01, rise, ROOM.eyesYM);
    expect(on).toBe(surface);
    expect(waterNext(world, on, ROOM.eyesYM, 0, rise, ROOM.eyesYM)).toBeGreaterThan(on);
    expect(caughtAt(stood + 10 * ROOM.seconds * hz, (t) => (t <= stood ? 0 : 0.01))).toBeNull();
    expect(caughtAt(stood + ROOM.seconds * hz, (t) => (t <= stood || t > stood + hz ? 0 : 0.01))).not.toBeNull();
  });
});

// The lead's ruling of Dec 3, 2026, 10:04 AM MT: the water of the way out never falls, it rises or holds; in a room
// its ceiling is walk.build.escapeWaterHeldBelowEyesM under the eyes he will have on the lowest floor of the way out
// still ahead of him. The owner of the room hands those eyes in; these tests hold the rule on a way of the test's
// own: flat, then down a flight of DOWN_M, then flat again.
describe('the water of the way out, with the eyes on the lowest floor ahead handed in', () => {
  const below = build.escapeWaterHeldBelowEyesM;
  /** How far the test's flight takes his eyes down: more than the water is held under them, so the two rules part. */
  const DOWN_M = 2 * below;
  const eyesAhead = ROOM.eyesYM - DOWN_M;
  /** His eyes along the test's way: flat for the first third of the ticks, down the flight in the second, flat in the last. */
  const eyesAt = (t: number, ticks: number): number => ROOM.eyesYM - DOWN_M * Math.max(0, Math.min(1, (3 * t) / ticks - 1));
  /** The water tick by tick for a walker who stands `stood` ticks and then keeps moving; with the eyes ahead handed in, or with his eyes now in their place. */
  function wadeDown(stood: number, ticks: number, ahead: boolean): { surface: number[]; eyes: number[] } {
    const surface: number[] = [ROOM.fromYM];
    const eyes: number[] = [ROOM.eyesYM];
    for (let t = 1; t <= stood + ticks; t += 1) {
      const e = t <= stood ? ROOM.eyesYM : eyesAt(t - stood, ticks);
      surface.push(waterNext(world, surface[t - 1], e, t <= stood ? 0 : 0.01, rise, ahead ? eyesAhead : e));
      eyes.push(e);
    }
    return { surface, eyes };
  }
  const falls = (surface: number[]): number => surface.filter((y, i) => i > 0 && y < surface[i - 1]).length;
  const long = 6 * ROOM.seconds * hz;

  it('a walker who keeps moving wades down the flight into deeper water: the water stops under the eyes he will have at its foot, and he keeps that much over it all the way', () => {
    // The room's water starts under the ceiling of the flight's foot, so it has room to rise.
    expect(eyesAhead - below).toBeGreaterThan(ROOM.fromYM);
    const { surface, eyes } = wadeDown(0, long, true);
    expect(falls(surface)).toBe(0);
    expect(surface[long]).toBeCloseTo(eyesAhead - below, 9);
    for (let t = 0; t <= long; t += 1) expect(eyes[t] - surface[t]).toBeGreaterThanOrEqual(below - 1e-9);
    // It has risen meanwhile: it is not held at the height it started from.
    expect(surface[long]).toBeGreaterThan(ROOM.fromYM);
  });

  it('a broken copy, a caller that hands in his eyes now for the eyes ahead, on the same way: the water rises under his eyes at the top, does not fall, and he walks down under it', () => {
    const { surface, eyes } = wadeDown(0, long, false);
    expect(falls(surface)).toBe(0);
    expect(Math.min(...eyes.map((e, t) => e - surface[t]))).toBeLessThan(0);
  });

  it('a walker who waited and then keeps moving: the water he let rise holds where it is and does not fall; if it stands over the eyes he will have at the foot, he walks down under it', () => {
    // He waits until the water is at the ceiling of the flight's foot, one tick short: then he still keeps the whole of it.
    const safe = Math.floor((eyesAhead - below - ROOM.fromYM) / (rise / hz));
    const a = wadeDown(safe, long, true);
    expect(falls(a.surface)).toBe(0);
    for (let t = safe; t <= safe + long; t += 1) expect(a.eyes[t] - a.surface[t]).toBeGreaterThanOrEqual(below - 1e-9);
    // He waits until it is over the eyes he will have at the foot: it holds, and on the flight it comes over his eyes.
    const late = Math.ceil((eyesAhead - ROOM.fromYM) / (rise / hz)) + 1;
    const b = wadeDown(late, long, true);
    expect(falls(b.surface)).toBe(0);
    expect(b.surface[late + long]).toBe(b.surface[late]);
    expect(b.eyes.some((e, t) => b.surface[t] >= e)).toBe(true);
  });

  it('it gains on a walker who stands or turns back as before, whatever lies ahead', () => {
    for (const gained of [0, -0.01]) {
      let [down, flat] = [ROOM.fromYM, ROOM.fromYM];
      for (let t = 0; t < long; t += 1) {
        down = waterNext(world, down, ROOM.eyesYM, gained, rise, eyesAhead);
        flat = waterNext(world, flat, ROOM.eyesYM, gained, rise, ROOM.eyesYM);
      }
      expect(down).toBe(flat);
      expect(down).toBeGreaterThan(ROOM.eyesYM);
    }
  });

  it('where the floor ahead is no lower than where he stands, the ceiling is under his eyes now', () => {
    let surface = ROOM.fromYM;
    for (let t = 0; t < long; t += 1) surface = waterNext(world, surface, ROOM.eyesYM, 1e-6, rise, ROOM.eyesYM + DOWN_M);
    expect(surface).toBeCloseTo(ROOM.eyesYM - below, 9);
  });
});

// The lead's ruling of Dec 3, 2026, 10:04 AM MT: the wading speed comes in with the water's depth at his feet.
describe('the speed of the feet in water', () => {
  const full = build.wadeFullDepthM;
  const walk = cfg.walk;

  it('is the dry speed at dry feet and the full wading speed at walk.build.wadeFullDepthM and deeper, to the last bit', () => {
    expect(full).toBeGreaterThan(0);
    for (const dry of [walk.walkSpeedMps, walk.runSpeedMps]) {
      expect(speedInWaterMps(world, dry, 0)).toBe(dry);
      expect(speedInWaterMps(world, dry, full)).toBe(walk.wadeSpeedMps);
      expect(speedInWaterMps(world, dry, 10 * full)).toBe(walk.wadeSpeedMps);
    }
  });

  it('comes in with the depth in a straight line between, the same way in and out, and never in one jump', () => {
    const parts = 64;
    for (const dry of [walk.walkSpeedMps, walk.runSpeedMps]) {
      expect(speedInWaterMps(world, dry, full / 2)).toBeCloseTo((dry + walk.wadeSpeedMps) / 2, 12);
      const speeds = Array.from({ length: parts + 1 }, (_, i) => speedInWaterMps(world, dry, (full * i) / parts));
      for (let i = 1; i <= parts; i += 1) {
        // Each part of the depth takes the same part of the way from the dry speed to the wading speed.
        expect(speeds[i - 1] - speeds[i]).toBeCloseTo((dry - walk.wadeSpeedMps) / parts, 12);
      }
      // A broken copy, the rule of before: the full wading speed at any depth is one jump at the first water.
      const before = (depthM: number): number => (depthM > 0 ? walk.wadeSpeedMps : dry);
      expect(before(0) - before(full / parts)).toBeCloseTo(dry - walk.wadeSpeedMps, 12);
      expect(speeds[0] - speeds[1]).toBeLessThan((dry - walk.wadeSpeedMps) / 2);
    }
  });

  it('asks for a depth above zero', () => {
    const none = structuredClone(sources);
    none.config.walk.build.wadeFullDepthM = 0;
    expect(() => speedInWaterMps(makeWorld(none, []), walk.walkSpeedMps, 0.1)).toThrow();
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
