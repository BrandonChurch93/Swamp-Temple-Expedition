// The way off the boat (the deputy's notes n3834 and n3839 of Dec 10, 2026). A person at the desktop holds W
// from the first second, while the boat still rides in. In the glide the edge of the boat's floor is shut, so he
// came to the bow and slid along it to a corner of the hull; from the right corner the bow's step led him against
// the mooring post, from the left corner no floor lay ahead, and W alone never brought him to the dock (MEASURED
// by node, Dec 10, 2026: feet [3.825, -0.9, 64.68] and [2.502, -1.1, 64.956], still from ticks 783 and 601). So
// the floor of the boat is the way through it, `units.landing.build.boatWayM` wide about the hull's middle, and
// while the boat rides in it is kept to the middle, a seam's width to either side. He stands before the bow's
// step when the boat comes to rest and W carries him on to the dock. Each check here finds a broken copy.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DesktopDevice } from '../../capture/desktop.ts';
import { inside, topOf } from '../../walk/geometry.ts';
import { desktopNumbersOf } from '../../walk/person.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import type { Shape } from '../../walk/contract.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { makeState, makeWorld, stepState } from '../../walk/state.ts';
import { gatherSystems } from '../../walk/systems.ts';
import { buildOf, shapeOf, thingOf } from '../area.ts';
import { UNIT, boatAway, boatFloor, glideTicks, ridingFloor, system, type LandingBuild, type LandingSlot } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const base = readWalkSources(ROOT);
const worldOf = (sources: WalkSources) => makeWorld(sources, gatherSystems());
const world = worldOf(base);
const GLIDE = glideTicks(base);
const BOAT = `${UNIT}.boat`;
const DOCK = `${UNIT}.dock`;
/** Long enough for the glide and the walk off the boat at any heading here. */
const TICKS = GLIDE + 600;
const DEG_A_PX = desktopNumbersOf(world).mouseDegreesPerPixel;

interface Went { at: string; feet: readonly number[]; yaw: number; offAt: number | null }
/** A person at the desktop's own device: the mouse turned once to a heading, W held from a tick on, nothing else. */
function person(of: typeof world, yawDeg: number | null, wFrom: number, preset = 'start'): Went {
  const dev = new DesktopDevice(desktopNumbersOf(of));
  let state = makeState(of, of.sources.config.seed, preset);
  if (yawDeg !== null) dev.mouseMove(-(yawDeg - state.walker.rig.yawDeg) / DEG_A_PX, 0);
  let offAt: number | null = null;
  for (let n = 0; n < TICKS; n++) {
    if (n === wFrom) dev.key('KeyW', true);
    state = stepState(of, state, dev.take()).state;
    if (offAt === null && state.walker.table.at !== BOAT) offAt = state.tick;
  }
  return { at: state.walker.table.at, feet: state.walker.feet, yaw: state.walker.rig.yawDeg, offAt };
}
/** The headings a person may hold while the boat rides in: the start's own (the view untouched), and to 30 degrees to either side. */
const RIDING: (number | null)[] = [null, 0, -5, 5, -10, 10, -15, 15, -20, 20, -30, 30];
/** The headings from the boat's rest: the start's own, to 10 degrees to the right (the mooring post stands 12 degrees to the right of the walker's place) and to 30 to the left. */
const RESTING: (number | null)[] = [null, 0, -5, 5, -10, 10, 15, 20, 30];
/** A shape that is a box, as the boat's and its floor's are. */
const box = (shape: Shape): Extract<Shape, { kind: 'box' }> => {
  if (shape.kind !== 'box') throw new Error('the shape is no box');
  return shape;
};
const hull = box(shapeOf(thingOf(base, UNIT, 'boat')));
const build = buildOf<LandingBuild>(base, UNIT);

describe('the way off the boat', () => {
  it('brings a person who only holds W to the dock: from the first tick, from tick 22 and from the middle of the glide, with the view untouched and turned up to 30 degrees to either side, and never off the boat before its rest', () => {
    const stuck: string[] = [];
    for (const from of [0, 22, GLIDE / 2]) {
      for (const yaw of RIDING) {
        const went = person(world, yaw, from);
        if (yaw !== null) expect(went.yaw).toBeCloseTo(yaw, 6);
        if (went.at === BOAT || went.offAt === null) stuck.push(`W from tick ${from}, yaw ${yaw ?? 'untouched'}: still ${went.at} at [${went.feet.map((v) => v.toFixed(3)).join(', ')}]`);
        else if (went.offAt < GLIDE) stuck.push(`W from tick ${from}, yaw ${yaw ?? 'untouched'}: off the boat at tick ${went.offAt}, before its rest`);
      }
    }
    expect(stuck).toEqual([]);
  });

  it('brings a person who holds W only from the boat\'s rest to the dock: with the view untouched, to 10 degrees to the right and to 30 to the left', () => {
    const stuck: string[] = [];
    for (const from of [GLIDE, GLIDE + 20]) {
      for (const yaw of RESTING) {
        const went = person(world, yaw, from);
        if (went.at === BOAT) stuck.push(`W from tick ${from}, yaw ${yaw ?? 'untouched'}: still ${went.at} at [${went.feet.map((v) => v.toFixed(3)).join(', ')}]`);
      }
    }
    expect(stuck).toEqual([]);
    // The walk made at the unit's own preset rides in as the start does: the same.
    for (const yaw of RIDING) expect(person(world, yaw, 0, UNIT).at, `preset ${UNIT}, yaw ${yaw}`).not.toBe(BOAT);
  });

  it('has the boat\'s floor as wide as the way through it about the hull\'s middle, and while it rides in a seam\'s width to either side of the middle, with the walker\'s place on it', () => {
    expect(hull.kind).toBe('box');
    const rest = box(boatFloor(base).shape);
    expect(build.boatWayM).toBeGreaterThan(0);
    expect(build.boatWayM).toBeLessThan(hull.size[0]);
    expect(rest.size).toEqual([build.boatWayM, rest.size[1], hull.size[2]]);
    expect([rest.centre[0], rest.centre[2]]).toEqual([hull.centre[0], hull.centre[2]]);
    const slot: LandingSlot = { at: BOAT, glides: true };
    for (const tick of [0, 1, GLIDE / 2, GLIDE - 1]) {
      const away = boatAway(slot, tick, base);
      const riding = system.moving!(slot, tick, world).floors;
      expect(riding, `tick ${tick}`).toEqual([ridingFloor(base, away)]);
      expect(riding[0].id).toBe(boatFloor(base).id);
      expect(riding[0].shape.centre, `tick ${tick}`).toEqual(boatFloor(base, away).shape.centre);
      expect(box(riding[0].shape).size, `tick ${tick}`).toEqual([2 * build.joinM, rest.size[1], hull.size[2]]);
      expect(topOf(riding[0].shape)).toBe(topOf(rest));
    }
    const start = makeState(world, base.config.seed, 'start').walker.feet;
    expect(inside(system.moving!(slot, 0, world).floors[0].shape, start[0], start[2])).toBe(true);
    // At its rest, and in a walk that begins with the boat at the dock, the floor is the way's whole width.
    expect(system.moving!(slot, GLIDE, world).floors).toEqual([boatFloor(base)]);
    expect(system.moving!({ at: DOCK, glides: false }, 0, world).floors).toEqual([boatFloor(base)]);
  });

  it('finds a broken copy: with the floor of the glide as wide as the way, or the way as wide as the hull, a person who holds W does not come to the dock', () => {
    const wideGlide = makeWorld(base, gatherSystems().map((s) => (s.name !== UNIT ? s : { ...s, moving: (slot: LandingSlot, tick: number, w: typeof world) => ({ shapes: [], waters: [], floors: [boatFloor(w.sources, boatAway(slot, tick, w.sources))] }) }) as typeof s));
    expect(person(wideGlide, -30, 0).at).toBe(BOAT);
    const config = structuredClone(base.config) as typeof base.config;
    (config.units[UNIT].build as unknown as LandingBuild).boatWayM = hull.size[0];
    const wideWay = worldOf({ ...base, config });
    expect(person(wideWay, 10, GLIDE).at).toBe(BOAT);
    expect(person(wideWay, 30, GLIDE).at).toBe(BOAT);
    // And the unmended boat, both at once: the walker of the note, the view untouched, W from the first tick.
    const unmended = makeWorld({ ...base, config }, gatherSystems().map((s) => (s.name !== UNIT ? s : { ...s, moving: (slot: LandingSlot, tick: number, w: typeof world) => ({ shapes: [], waters: [], floors: [boatFloor(w.sources, boatAway(slot, tick, w.sources))] }) }) as typeof s));
    const stood = person(unmended, null, 0);
    expect(stood.at).toBe(BOAT);
    expect(stood.feet[0]).toBeCloseTo(3.825, 2);
    expect(person(unmended, 5, 22).at).toBe(BOAT);
  });
});
