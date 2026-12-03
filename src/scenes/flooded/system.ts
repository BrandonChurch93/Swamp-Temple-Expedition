// The flooded room (area 7): its ground under the water, the four rings and the far door. A ring is pulled by a
// hand that closes on it; the folder reports the pull and the walk's table says what it did: in its turn a catch
// holds, out of its turn every catch lets go. When the last catch holds, the far door and the head it carries sink
// by the travel world/layout.json gives them, in the seconds `units.flooded.build.doorSinkSeconds` gives the whole
// of it, and stay down. A slot made at a state after that pull has them down.
import type { Ground, Place, Shape, System, World } from '../../walk/contract.ts';
import { bottomOf } from '../../walk/geometry.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { actsFrom } from '../../walk/step.ts';
import { buildWalkTable } from '../../walk/table.ts';
import type { ActRow, WalkTable } from '../../walk/types.ts';
import { sunkAtMake, sunkAtTick } from '../escape/sinking.ts';
import { areaOf, boundsOf, boxBetween, follow, groundOf, grown, kept, report, slotAt, statesOf, thingActs, thingsOf, walkShape, walkedInto, wayTo, type Mechanism, type Reach, type Seen, type Thing } from '../logrun/blockout.ts';
import { inSceneForm, reachMarginM } from '../logrun/takes.ts';

import type { ReachOf } from '../reach.ts';
export const UNIT = 'flooded';

/** The flooded room's own numbers in the config: `units.flooded.build`. */
interface FloodedBuild { doorSinkSeconds: number }
const buildOf = (sources: WalkSources): FloodedBuild => (sources.config.units as unknown as Record<string, { build: FloodedBuild }>)[UNIT].build;

/** The slot of the flooded room: the state of the table it last saw, whether the last catch has held (the far door sinks), and the share of its way down the door has made. */
export interface FloodedSlot extends Seen { sunk: boolean; share: number }

/** The stop of the layout's path that lies nearest to a thing: its place in the order of the stops (the walk's own rule for the rings). */
function stopOf(sources: WalkSources, thing: Thing): number {
  const far = areaOf(sources, UNIT).path.map((s) => Math.hypot(s.p[0] - thing.solid.centre[0], s.p[2] - thing.solid.centre[2]));
  return far.indexOf(Math.min(...far));
}

/** A ring of the table with the thing of the layout it is. */
export interface Ring { verb: string; thing: string; part: Thing }

/**
 * The rings: the table names them by a word and a number ("ring 1"), and the walk counts them in the order of the
 * stops of the layout's path, the first the path comes to first. The things are those the layout has as moving
 * and names with that word first.
 */
export function ringsOf(sources: WalkSources, table: WalkTable): Ring[] {
  const things = thingsOf(sources, UNIT);
  return thingActs(table, sources, UNIT).flatMap((act): Ring[] => {
    const words = act.thing.split(' ');
    const count = Number(words[words.length - 1]);
    if (!Number.isInteger(count) || count < 1) return [];
    const word = words.slice(0, -1).join(' ').toLowerCase();
    const named = things.filter((t) => t.solid.moves && t.name.toLowerCase().startsWith(word)).sort((a, b) => stopOf(sources, a) - stopOf(sources, b));
    return named[count - 1] === undefined ? [] : [{ verb: act.verb, thing: act.thing, part: named[count - 1] }];
  });
}

/**
 * The rings whose catch holds at a state of the table: those whose pull in its turn lies on the table's way to
 * the state. A pull out of its turn leads back to a state before every pull, where none holds.
 */
export function heldAt(world: World, at: string): string[] {
  return kept(world.table, `${UNIT}/held/${at}`, () => {
    const way = wayTo(world.table, world.sources.config.seed, at);
    return ringsOf(world.sources, world.table).filter((r) => way.some((row) => row.by === 'walker' && row.turn === 'right' && row.verb === r.verb && row.thing === r.thing)).map((r) => r.part.part);
  }, world.sources);
}

/** How far a ring stands from its place in the layout at a state of the table: pulled by the layout's travel where its catch holds. */
export const pulledBy = (world: World, at: string, thing: Thing): number[] => (heldAt(world, at).includes(thing.part) ? thing.solid.travel! : [0, 0, 0]);

/** What sinks when the last catch holds: the things the layout gives a travel that are no ring. */
export function sinkersOf(sources: WalkSources, table: WalkTable): Thing[] {
  const rings = ringsOf(sources, table).map((r) => r.part.part);
  return thingsOf(sources, UNIT).filter((t) => t.solid.moves && t.solid.travel !== undefined && !rings.includes(t.part));
}

/** True for a sinker that stands on the wading ledge, no more than a step above it: it is in the way of the body. The head the door carries is not. */
export function standsOnTheFloor(sources: WalkSources, thing: Thing): boolean {
  const floor = areaOf(sources, UNIT).floor_y;
  return floor !== undefined && bottomOf(walkShape(thing.solid)) <= floor + sources.config.walk.build.stepRiseM;
}

/** How far a sinker stands from its place in the layout with this slot. */
export const sunkBy = (slot: FloodedSlot, thing: Thing): number[] => thing.solid.travel!.map((v) => v * (slot.sunk ? slot.share : 0));
/** A share of a way made by the tick: the whole of it where the ticks' sum comes to it but for the rounding of the sum. */
export const wholeAt = (share: number): number => (share >= 1 - 1e-9 ? 1 : share);
/** True once the far door is wholly down. */
export const down = (slot: FloodedSlot): boolean => slot.sunk && slot.share >= 1;

export const mechanism: Mechanism<FloodedSlot> = {
  rest: (world) => ({ at: world.table.first, sunk: false, share: 0 }),
  on(slot, row: ActRow, world) {
    if (slot.sunk || row.by !== 'walker' || row.thing === undefined || row.area !== areaOf(world.sources, UNIT).id) return slot;
    // The last catch: the pull that leads to a state from which no ring is pulled any more.
    const ring = ringsOf(world.sources, world.table).some((r) => r.verb === row.verb && r.thing === row.thing);
    const more = actsFrom(world.table, row.to).some((r) => r.by === 'walker' && r.thing !== undefined && r.verb === row.verb);
    // A slot that stood in the row's own state sees the door start down; a slot made at a later state has it down.
    return ring && !more && row.to !== row.from ? { ...slot, sunk: true, share: slot.at === row.from ? 0 : 1 } : slot;
  },
};

/** What a hand reaches of the rings: each ring, a little grown. A hand that closes there pulls it. */
export function reachOf(_slot: FloodedSlot, world: World): Reach[] {
  const margin = reachMarginM(world.sources);
  return ringsOf(world.sources, world.table).map((r): Reach => ({ id: r.part.part, verb: r.verb, thing: r.thing, shape: grown(walkShape(r.part.solid), margin), by: 'grip' }));
}

/** A box seen from above without a smaller box inside it: the four strips around the hole. */
function around(outer: { min: number[]; max: number[] }, hole: { min: number[]; max: number[] }): Shape[] {
  const [y0, y1] = [outer.min[1], outer.max[1]];
  return [
    boxBetween([outer.min[0], y0, outer.min[2]], [outer.max[0], y1, hole.min[2]]),
    boxBetween([outer.min[0], y0, hole.max[2]], [outer.max[0], y1, outer.max[2]]),
    boxBetween([outer.min[0], y0, hole.min[2]], [hole.min[0], y1, hole.max[2]]),
    boxBetween([hole.max[0], y0, hole.min[2]], [outer.max[0], y1, hole.max[2]]),
  ];
}

/**
 * Where the room starts for the table, along the way in (z): the near face of its floors that lie waist-deep under
 * its water (world/layout.json: `waist_deep_m` under the area's `water_level_y`), the foot of the stair. The stair
 * down to it is the room's ground and no place of a state: the table's first state of the room is "at the foot of
 * the stair, waist-deep" (src/walk/WALK.md), and the going that leads to it sets off the cue of the wading.
 */
export function wadedFrom(sources: WalkSources): number {
  const area = areaOf(sources, UNIT);
  const waist = (sources.layout as { waist_deep_m?: number }).waist_deep_m;
  if (waist === undefined || area.water_level_y === undefined) throw new Error('The flooded room: world/layout.json does not say where its water stands, or how deep waist-deep is.');
  const top = area.water_level_y - waist;
  const deep = groundOf(sources, UNIT, []).floors.flatMap((f) => (f.shape.kind === 'box' && f.shape.centre[1] + f.shape.size[1] / 2 <= top + 1e-6 ? [f.shape.centre[2] + f.shape.size[2] / 2] : []));
  if (deep.length === 0) throw new Error('The flooded room: no floor of world/layout.json lies waist-deep under its water.');
  return Math.max(...deep);
}

/**
 * The places of the table's states. The walker's head is under the water where he stands at the stop of the path
 * before the first ring, a walker's width across; every other state of the room, one for each count of catches,
 * is the rest of the room from the foot of the stair on. A state that shares the place of another has that state's shape.
 */
export function placesOf(sources: WalkSources, table: WalkTable): Place[] {
  const area = areaOf(sources, UNIT);
  const b = boundsOf(area);
  const first = ringsOf(sources, table).sort((x, y) => stopOf(sources, x.part) - stopOf(sources, y.part))[0];
  if (!first) throw new Error('The flooded room: the walk\'s table names no ring that world/layout.json has.');
  const stop = area.path[stopOf(sources, first.part)].p;
  const half = sources.config.walk.bodyWidthM / 2;
  const hole = { min: [stop[0] - half, b.min[1], stop[2] - half], max: [stop[0] + half, b.max[1], stop[2] + half] };
  const under = boxBetween(hole.min, hole.max);
  const room = around({ min: b.min, max: [b.max[0], b.max[1], wadedFrom(sources)] }, hole);
  // The states under the water are those a going leads into from which the first ring is pulled, or that share their place.
  const states = statesOf(table, sources, UNIT);
  const pullsFirst = (id: string) => actsFrom(table, id).some((r) => r.by === 'walker' && r.verb === first.verb && r.thing === first.thing && r.turn === 'right');
  const underStates = states.filter((s) => pullsFirst(s.id)).map((s) => s.id);
  const places: Place[] = [];
  for (const state of walkedInto(table, sources, UNIT)) {
    if (underStates.includes(state.id)) places.push({ state: state.id, shape: under });
    else for (const shape of room) places.push({ state: state.id, shape });
  }
  return places;
}

export const system: System<FloodedSlot> = {
  name: UNIT,
  ground: (sources): Ground => groundOf(sources, UNIT, placesOf(sources, buildWalkTable(sources))),
  make: (at) => sunkAtMake(slotAt(mechanism, at.world, at.seed, at.table.at), at),
  step(before, tick) {
    let slot = follow(mechanism, before, tick.world, tick.table().at);
    report(tick, reachOf(slot, tick.world), (_reach, row) => { const next = mechanism.on(slot, row, tick.world); slot = { ...next, at: row.to }; });
    slot = follow(mechanism, slot, tick.world, tick.table().at);
    // The door goes down by the tick, in the seconds the config gives the whole of its way.
    return sunkAtTick(slot.sunk && slot.share < 1 ? { ...slot, share: wholeAt(slot.share + tick.world.tickSeconds / buildOf(tick.world.sources).doorSinkSeconds) } : slot, before, tick);
  },
  // The far door stops the body until it is wholly down, where it stands on its way; down, its top lies at the floor and it stops nobody.
  moving: (slot, _tick, world) => ({
    shapes: down(slot) ? [] : sinkersOf(world.sources, world.table).filter((t) => standsOnTheFloor(world.sources, t)).map((t) => ({ id: t.name, shape: walkShape(t.solid, sunkBy(slot, t)), solid: true, touch: false })),
    waters: [],
    floors: [],
  }),
  // A walker who is put back finds a door that had started down wholly down.
  putBack: (slot, back) => { const next = follow(mechanism, slot, back.world, back.row.to); return next.sunk ? { ...next, share: 1 } : next; },
};

/** What a hand or a tool can reach here as the slot stands, in the form of src/scenes/reach.ts. */
export const reach: ReachOf<FloodedSlot> = (slot, world) => inSceneForm(UNIT, reachOf(slot, world));
