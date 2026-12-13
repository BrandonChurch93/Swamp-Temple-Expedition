// The boat's marks on the water (./wash.ts; the deputy's notes n4654 and n4710 of Dec 12, 2026: ripples have a
// cause, the boat's wake at the glide in among them, and die away with distance). What is held here: the boat
// hands marks only in a walk that began with the glide; a wake only while it goes on, as fast as it goes; a ring
// for each whole second of the glide, where the bow was then, as strong as the share of its first speed it still
// had; no ring ahead of the bow's rest and none born of the nudge; each ring kept as long as the walker's are;
// every mark one the engine takes without a fault; and the folder's drawing hands them. Each check finds a broken copy.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { markFaultsOf } from '../../core/draw.ts';
import type { Vec3 } from '../../walk/contract.ts';
import { headingOf } from '../../walk/geometry.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeWorld } from '../../walk/state.ts';
import { gatherSystems } from '../../walk/systems.ts';
import { thingOf } from '../area.ts';
import { drawing } from './draw.ts';
import { UNIT, boatAway, bowPoint, glideTicks, type LandingSlot } from './system.ts';
import { boatMarks, boatSpeedMps, bowOnWater } from './wash.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, gatherSystems());
const GLIDE = glideTicks(sources);
const HZ = sources.config.clock.tickHz;
const KEEP = Math.round(sources.config.walk.ringKeepSeconds * HZ);
const line = thingOf(sources, UNIT, 'boat').line_in as Vec3[];
const [start, end] = [line[0], line[line.length - 1]];
const rides: LandingSlot = { at: `${UNIT}.boat`, glides: true };
const stands: LandingSlot = { at: `${UNIT}.boat`, glides: false };
const units = Object.keys(sources.config.units);
const ringsOf = (tick: number) => boatMarks(rides, tick, world).filter((m) => m.headingDeg === undefined);
const wakesOf = (tick: number) => boatMarks(rides, tick, world).filter((m) => m.headingDeg !== undefined);

describe('the boat\'s marks on the water', () => {
  it('hands none in a walk that did not begin with the glide', () => {
    for (const tick of [0, 1, HZ, GLIDE - 1, GLIDE, GLIDE + HZ]) expect(boatMarks(stands, tick, world), `tick ${tick}`).toEqual([]);
    expect(boatMarks(rides, HZ, world).length).toBeGreaterThan(0);
  });

  it('puts the bow on the water where the boat lies: the whole way out at the first tick, at its rest from the glide\'s end, at the height of the boat\'s line', () => {
    const rest = bowPoint(sources);
    expect(bowOnWater(rides, GLIDE, world)).toEqual([rest[0], end[1], rest[2]]);
    expect(bowOnWater(rides, GLIDE + 500, world)).toEqual([rest[0], end[1], rest[2]]);
    const first = bowOnWater(rides, 0, world);
    expect(first[0] - rest[0]).toBeCloseTo(start[0] - end[0], 12);
    expect(first[2] - rest[2]).toBeCloseTo(start[2] - end[2], 12);
    expect(first[1]).toBe(end[1]);
    expect(bowOnWater(stands, 0, world)).toEqual([rest[0], end[1], rest[2]]);
  });

  it('reads the boat\'s speed as its way to the next tick: falling all through the glide, nothing from its end', () => {
    const way = Math.hypot(start[0] - end[0], start[2] - end[2]);
    // A speed that falls evenly to nothing over the glide begins at twice the mean, less half a tick's fall.
    expect(boatSpeedMps(rides, 0, world)).toBeCloseTo((2 * way / (GLIDE / HZ)) * (1 - 0.5 / GLIDE), 9);
    let last = Infinity;
    for (let tick = 0; tick < GLIDE; tick += 1) {
      const speed = boatSpeedMps(rides, tick, world);
      expect(speed, `tick ${tick}`).toBeGreaterThan(0);
      expect(speed, `tick ${tick}`).toBeLessThan(last);
      last = speed;
    }
    expect(boatSpeedMps(rides, GLIDE, world)).toBe(0);
    expect(boatSpeedMps(rides, GLIDE + 7, world)).toBe(0);
    expect(boatSpeedMps(stands, 0, world)).toBe(0);
  });

  it('hands one wake while the boat goes on, at the bow, heading as the boat goes and as fast, and none once it lies still', () => {
    for (const tick of [0, 1, HZ + 3, GLIDE - 1]) {
      const wakes = wakesOf(tick);
      expect(wakes.length, `tick ${tick}`).toBe(1);
      expect(wakes[0].at).toEqual(bowOnWater(rides, tick, world));
      expect(wakes[0].bornTick).toBe(tick);
      expect(wakes[0].strength).toBe(1);
      expect(wakes[0].speedMps).toBe(boatSpeedMps(rides, tick, world));
      expect(wakes[0].headingDeg).toBe(headingOf(end[0] - start[0], end[2] - start[2]));
      // The heading is the way the bow goes from this tick to the next.
      const [a, b] = [bowOnWater(rides, tick, world), bowOnWater(rides, tick + 1, world)];
      expect(headingOf(b[0] - a[0], b[2] - a[2])).toBeCloseTo(wakes[0].headingDeg as number, 6);
    }
    for (const tick of [GLIDE, GLIDE + 1, GLIDE + KEEP]) expect(wakesOf(tick), `tick ${tick}`).toEqual([]);
  });

  it('hands a ring for each whole second of the glide that has come, where the bow was then, as strong as the share of its first speed the boat still had', () => {
    const first = boatSpeedMps(rides, 0, world);
    for (const tick of [0, 1, HZ - 1, HZ, 3 * HZ + 5, GLIDE - 1, GLIDE, GLIDE + 100]) {
      const rings = ringsOf(tick);
      const born = Array.from({ length: Math.ceil(GLIDE / HZ) }, (_, i) => i * HZ).filter((b) => b <= tick);
      expect(rings.map((r) => r.bornTick), `tick ${tick}`).toEqual(born);
      rings.forEach((ring) => {
        expect(ring.at).toEqual(bowOnWater(rides, ring.bornTick, world));
        expect(ring.strength).toBeCloseTo(boatSpeedMps(rides, ring.bornTick, world) / first, 12);
        expect(ring.speedMps).toBeUndefined();
        expect(ring.part).toBe(rings[0].part);
        expect(ring.unit).toBe(UNIT);
      });
    }
    // The strengths fall from the whole to a small share: the first ring is the strongest, the last the weakest.
    const all = ringsOf(GLIDE);
    expect(all[0].strength).toBe(1);
    all.slice(1).forEach((ring, i) => expect(ring.strength).toBeLessThan(all[i].strength));
    expect(all[all.length - 1].strength).toBeGreaterThan(0);
    expect(all[all.length - 1].strength).toBeLessThan(0.25);
  });

  it('bears no ring ahead of the bow\'s rest, none at the nudge and none after it', () => {
    const rest = bowPoint(sources);
    const along = (p: readonly number[]) => ((p[0] - rest[0]) * (end[0] - start[0]) + (p[2] - rest[2]) * (end[2] - start[2]));
    for (const ring of ringsOf(GLIDE + KEEP)) expect(along(ring.at), `born ${ring.bornTick}`).toBeLessThan(0);
    for (const ring of ringsOf(GLIDE)) expect(along(ring.at), `born ${ring.bornTick}`).toBeLessThan(0);
    expect(ringsOf(GLIDE + 5 * HZ).every((ring) => ring.bornTick < GLIDE)).toBe(true);
    expect(boatAway(rides, GLIDE, sources)).toEqual([0, 0, 0]);
  });

  it('keeps a ring as long as the walk keeps a ring of the walker, and then hands nothing more', () => {
    expect(ringsOf(KEEP).some((r) => r.bornTick === 0)).toBe(true);
    expect(ringsOf(KEEP + 1).some((r) => r.bornTick === 0)).toBe(false);
    expect(ringsOf(KEEP + 1).some((r) => r.bornTick === HZ)).toBe(true);
    const lastBorn = Math.max(...ringsOf(GLIDE).map((r) => r.bornTick));
    expect(boatMarks(rides, lastBorn + KEEP, world).length).toBe(1);
    expect(boatMarks(rides, lastBorn + KEEP + 1, world)).toEqual([]);
  });

  it('hands only marks the engine takes without a fault, at every tick, and the folder\'s drawing hands the same', () => {
    for (let tick = 0; tick <= GLIDE + KEEP + HZ; tick += 7) {
      const marks = boatMarks(rides, tick, world);
      expect(markFaultsOf(marks, tick, units), `tick ${tick}`).toEqual([]);
      expect(drawing.marks?.(rides, tick, world), `tick ${tick}`).toEqual(marks);
    }
    expect(drawing.marks?.(stands, GLIDE, world)).toEqual([]);
  });
});
