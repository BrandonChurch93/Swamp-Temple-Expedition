// The landing for the walk (src/walk/HANDING-IN.md): its floors, solids, waters and places from
// world/layout.json, the boat at its rest as a floor, and the bow as the step onto the platform. The machete
// and the lantern that are found here (src/walk/WALK.md, area 1: "Machete in the mooring post", "Lantern
// hooks") are the hands' in every state: the hands draw them and take them by their own measure, and the scene
// keeps nothing of them and hands over no shape for them (the lead's rulings of Dec 3, 2026, 6:01 and 7:25 AM
// MT). The scene draws the boat, so it sets off the cue of the start of the walk, the bow against the dock, at
// the bow (the lead's ruling of Dec 3, 2026, 5:08 AM MT: a cue is set off by the one who draws its source, at
// the source's place). There is one flat boat (kit/addenda/009-the-layouts-seventh-pass.md, rule 12): it lies here
// on the way in, and from the moment the escape's folder has it at the foot of the flight the landing draws
// none. Both folders ask the same function of the escape's, so the two switch in one tick. The boat glides in
// (kit/addenda/009-the-layouts-seventh-pass.md, rule 6; the lead's notes of Dec 3, 2026, 4:21 PM and 4:52 PM MT):
// in a walk made at the table's first state its floor starts at the start of the layout's line for it and comes
// to its rest in the time the config gives, slowing all the way; the walk makes the walker on it there and it
// carries him in (src/walk/state.ts, rideIn). So the boat's floor is a floor that moves (src/walk/contract.ts,
// Moving) and no floor of the ground. In a walk made further along the way, or behind a set-back, the boat lies
// at its rest from the first tick. The scene keeps the table state, whether the walk began with the glide,
// the first walk onto the run, and briefly the feet of the frogs jumping off the lip. It imports no drawing.
import type { Floor, GroundKind, System, Vec3, World } from '../../walk/contract.ts';
import { dockHop, type DockHop } from '../../walk/dockhop.ts';
import { fireflies, type GlowStart } from '../../walk/fireflies.ts';
import { setBackPresets } from '../../walk/state.ts';
import { inside, topOf, turned } from '../../walk/geometry.ts';
import { ringKeepTicks } from '../../walk/marks.ts';
import { beginsWalk } from '../../walk/timing.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { areaOf, buildOf, groundOf, partOf, pointAt, shapeOf, thingOf, type UnitBuild } from '../area.ts';
import { boatLeftLanding } from '../escape/system.ts';
import { dry, named, stepIds } from '../named.ts';

export const UNIT = 'landing';

/**
 * What the landing's floors are made of (kit/12-SOUND.md, Footsteps by surface): the boat's floor and its bow, the one step
 * between the boat and the platform (`units.landing.build.stairs`), are the boat's deck ("Boat deck. A hollow knock and the
 * hull rocking. Landing and ending."); the platform of the dock and the first run are old planks ("Old planks. Steps on wet
 * boards. Dock and boardwalk.").
 */
export const STUFF: { boat: GroundKind; dock: GroundKind } = { boat: 'deck', dock: 'planks' };

export interface LandingBuild extends UnitBuild { boatFloorPoint: number; boatWayM: number; glideInS: number }

export interface LandingSlot {
  at: string;
  glides: boolean;
  frogs?: DockHop;
  fireflies?: GlowStart;
  frogHits?: { bornTick: number; at: Vec3 }[];
}

function keepFeet(slot: LandingSlot, tick: number, world: World, reset = false): LandingSlot {
  if (!slot.frogHits) return slot;
  const keep = ringKeepTicks(world);
  const live = slot.frogHits.filter(h => tick - h.bornTick <= keep && (!reset || h.bornTick !== tick));
  if (live.length === slot.frogHits.length) return slot;
  const { frogHits, ...rest } = slot;
  return live.length ? { ...rest, frogHits: live } : rest;
}

export function firefliesAt(slot: LandingSlot, tick: number, world: World) {
  if (!slot.fireflies || !boatHere(slot, world)) return [];
  return fireflies(UNIT, thingOf(world.sources, UNIT, 'run').centre, slot.fireflies, tick, world.tickSeconds);
}

export function frogsAt(sources: WalkSources, age: number): DockHop | undefined {
  const area = areaOf(sources, UNIT);
  const dock = shapeOf(thingOf(sources, UNIT, 'platform'));
  const water = area.solids.find(s => s.kind === 'water');
  if (dock.kind !== 'box' || !water) throw new Error('The landing needs a platform box and water.');
  const arrival = build(sources).stairs['step-off'].path[1];
  return dockHop(sources.config, dock, area.path[arrival].p, topOf(shapeOf(water)), age);
}

function clearFrogs(slot: LandingSlot): LandingSlot {
  if (!slot.frogs) return slot;
  const { frogs, ...rest } = slot;
  return rest;
}

/** Whether the boat lies at the landing: until the escape's folder has it at the foot of the flight, and never after. */
export function boatHere(slot: LandingSlot, world: Pick<World, 'sources' | 'table'>): boolean {
  return !boatLeftLanding(slot, world);
}

const build = (sources: WalkSources) => buildOf<LandingBuild>(sources, UNIT);

/** How many ticks the boat takes to glide in: the config's time for it on the world's clock. */
export function glideTicks(sources: WalkSources): number {
  return Math.round(build(sources).glideInS * sources.config.clock.tickHz);
}

/**
 * How far from its rest the boat lies at a tick, along the straight way from the start of its line of the layout
 * to the line's end: the whole way at tick 0 of a walk that began with the glide, nothing from the tick the glide
 * ends, and nothing at all in any other walk. Its speed falls evenly to nothing at the dock ("slowing to nudge
 * the dock", the layout's note on the boat).
 */
export function boatAway(slot: Pick<LandingSlot, 'glides'>, tick: number, sources: WalkSources): Vec3 {
  const line = thingOf(sources, UNIT, 'boat').line_in;
  const ticks = glideTicks(sources);
  if (!slot.glides || !line || line.length < 2 || !(ticks > 0) || tick >= ticks) return [0, 0, 0];
  const left = 1 - tick / ticks;
  const [start, end] = [line[0], line[line.length - 1]];
  return [(start[0] - end[0]) * left * left, 0, (start[2] - end[2]) * left * left];
}

/**
 * The floor of the boat, at its rest or as far from it as `away` says: the boat's length, about the middle of its
 * outline, from its underside up to the height the walker stands at in it; and across the boat as wide as the way
 * through it (`units.landing.build.boatWayM`), not the hull's whole width. A walker stopped at the bow slides along
 * it to the corner of this floor. From a corner of the hull W alone brought him nowhere: left of the bow's step no
 * floor lies ahead, and from the right corner the step leads against the mooring post (MEASURED by node, Dec 10,
 * 2026; the deputy's notes n3834 and n3839). From the corners of the way the step lies ahead and leads to the dock.
 */
export function boatFloor(sources: WalkSources, away: Vec3 = [0, 0, 0]): Floor {
  const boat = thingOf(sources, UNIT, 'boat');
  const hull = shapeOf(boat);
  if (hull.kind !== 'box') throw new Error('src/scenes/landing: the boat of the layout is no box.');
  const top = pointAt(sources, UNIT, build(sources).boatFloorPoint)[1];
  const bottom = hull.centre[1] - hull.size[1] / 2;
  const across = hull.size[0] > hull.size[2] ? 2 : 0;
  const way = build(sources).boatWayM;
  if (!(way > 0) || !(way <= hull.size[across])) throw new Error('src/scenes/landing: `units.landing.build.boatWayM` is no width inside the boat of the layout.');
  const size: Vec3 = [hull.size[0], top - bottom, hull.size[2]];
  size[across] = way;
  return { id: partOf(UNIT, boat.name), shape: { ...hull, centre: [hull.centre[0] + away[0], (top + bottom) / 2, hull.centre[2] + away[2]], size }, ground: STUFF.boat };
}

/**
 * The boat's floor while it rides in: the same, and across the boat only a seam's width (`joinM`) to either side of
 * the middle, where the walker rides. In the glide the floor's edge is shut on every side (src/walk/state.ts,
 * comingIn), so a person who holds W from the first second comes to the bow and slides along it as far as the floor
 * is wide. Kept to the middle he stands before the bow's step when the boat comes to rest, and walks on at any
 * heading that goes forward. The middle stays the hull's, since the walk holds a floor that rides in by its middle
 * on the line and carries the walker by it.
 */
export function ridingFloor(sources: WalkSources, away: Vec3): Floor {
  const floor = boatFloor(sources, away);
  const hull = shapeOf(thingOf(sources, UNIT, 'boat'));
  const across = hull.kind === 'box' && hull.size[0] > hull.size[2] ? 2 : 0;
  const wide = 2 * build(sources).joinM;
  if (floor.shape.kind !== 'box' || !(wide > 0) || !(wide <= floor.shape.size[across])) throw new Error('src/scenes/landing: `units.landing.build.joinM` leaves no floor for the glide.');
  const size: Vec3 = [...floor.shape.size];
  size[across] = wide;
  return { ...floor, shape: { ...floor.shape, size } };
}

/**
 * The bow of the boat at its rest: the middle of the end of its hull that lies nearest the platform of the dock,
 * at the height of its rim (world/layout.json: "Rest: bow against the near corner of the platform").
 */
export function bowPoint(sources: WalkSources): Vec3 {
  const hull = shapeOf(thingOf(sources, UNIT, 'boat'));
  if (hull.kind !== 'box') throw new Error('src/scenes/landing: the boat of the layout is no box.');
  const dock = thingOf(sources, UNIT, 'platform').centre;
  const [x, z] = hull.size[0] > hull.size[2] ? turned(hull.size[0] / 2, 0, hull.turnYDeg) : turned(0, hull.size[2] / 2, hull.turnYDeg);
  const ends = [1, -1].map((side): Vec3 => [hull.centre[0] + side * x, topOf(hull), hull.centre[2] + side * z]);
  const far = (p: Vec3) => Math.hypot(p[0] - dock[0], p[2] - dock[2]);
  return far(ends[0]) <= far(ends[1]) ? ends[0] : ends[1];
}

export const system: System<LandingSlot> = {
  name: UNIT,
  // The bed under the water stays a floor of the walk for now (the lead's ruling of Dec 3, 2026, 9:48 PM MT: the page reads a preset's floor off the
  // ground's floors alone, and the boat's floor is one that moves). `groundOf` in ../area.ts leaves a floor out where the unit's `build` names it under `noFloor`.
  // The bow is the boat's; every other floor that lies dry is the dock's. A floor under the water would name no kind: there the depth picks the row.
  ground: (sources) => {
    const ground = groundOf(sources, UNIT);
    const bow = stepIds(sources, UNIT);
    return named(ground, (floor) => (bow.has(floor.id) ? STUFF.boat : dry(ground, floor) ? STUFF.dock : undefined));
  },
  // The boat glides in where the walk begins at the table's first state and is no set-back's (the walk rides it
  // on the same word: src/walk/state.ts, makeState).
  make: (at) => ({ at: at.table.at, glides: at.table.at === at.world.table.first && !setBackPresets(at.world).some((back) => back.name === at.preset) }),
  step: (before, tick) => {
    const at = tick.table().at;
    let slot = keepFeet(before, tick.tick, tick.world);
    if (slot.at !== at) slot = { ...slot, at };
    // A going is already in the moved walker before systems step. Do not infer one
    // from a preset or a table fold alone, nor restart on the walk back to the dock.
    if (!before.fireflies && before.at === 'landing.dock' && tick.before.walker.table.at === before.at
      && at === 'landing.run' && tick.walker.table.at === at) {
      slot = { ...slot, fireflies: { born: tick.tick, seed: tick.seed } };
    }
    // The cues of the table's start (the bow against the dock) are set off in the tick that brings the bow to the
    // dock: the last tick of the glide, and with no glide the one tick that begins the walk (src/walk/timing.ts).
    const sources = tick.world.sources;
    const meets = before.glides ? tick.before.tick === Math.max(0, glideTicks(sources) - 1) : beginsWalk(tick.world, tick.before);
    if (meets) for (const cue of tick.world.table.start.cues) tick.cue(cue, bowPoint(sources));
    // Only the step off, not the dock beat (also on walking back) or a preset already on the dock.
    if (at !== 'landing.dock') return clearFrogs(slot);
    const off = before.at === 'landing.boat' && tick.before.walker.table.at === before.at
      && (!before.glides || tick.before.tick >= glideTicks(sources));
    if (!off && !before.frogs) return slot;
    const frogs = frogsAt(sources, off ? 0 : before.frogs!.age + 1);
    // As for L03, each foot meets the surface for one tick and then is absent.
    if (frogs && frogs.age > 0 && frogs.age < tick.tick) {
      const sheet = shapeOf(areaOf(sources, UNIT).solids.find(s => s.kind === 'water')!);
      for (const foot of frogs.feet) {
        if (!foot || foot[1] !== topOf(sheet) || !inside(sheet, foot[0], foot[2])) continue;
        slot = { ...slot, frogHits: [...(slot.frogHits ?? []), { bornTick: tick.tick, at: [...foot] }] };
      }
    }
    return frogs ? { ...slot, frogs } : clearFrogs(slot);
  },
  putBack: (slot, back) => clearFrogs(keepFeet(slot, back.tick, back.world, true)),
  // The one flat boat's floor, where it is at this tick; none from the moment the escape's folder has the boat.
  // While it rides in it is kept to the middle of the boat (ridingFloor); at its rest it is the hull's.
  moving: (slot, tick, world) => {
    if (!boatHere(slot, world)) return { shapes: [], waters: [], floors: [] };
    const away = boatAway(slot, tick, world.sources);
    return { shapes: [], waters: [], floors: [away[0] === 0 && away[2] === 0 ? boatFloor(world.sources) : ridingFloor(world.sources, away)] };
  },
};
