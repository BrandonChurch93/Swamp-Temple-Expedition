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
import { BY_WALKER, TURN_RIGHT } from '../logrun/words.ts';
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
    return ringsOf(world.sources, world.table).filter((r) => way.some((row) => row.by === BY_WALKER && row.turn === TURN_RIGHT && row.verb === r.verb && row.thing === r.thing)).map((r) => r.part.part);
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
    if (slot.sunk || row.by !== BY_WALKER || row.thing === undefined || row.area !== areaOf(world.sources, UNIT).id) return slot;
    // The last catch: the pull that leads to a state from which no ring is pulled any more.
    const ring = ringsOf(world.sources, world.table).some((r) => r.verb === row.verb && r.thing === row.thing);
    const more = actsFrom(world.table, row.to).some((r) => r.by === BY_WALKER && r.thing !== undefined && r.verb === row.verb);
    // A slot that stood in the row's own state sees the door start down; a slot made at a later state has it down.
    return ring && !more && row.to !== row.from ? { ...slot, sunk: true, share: slot.at === row.from ? 0 : 1 } : slot;
  },
};

/**
 * What a hand reaches of the rings: each ring where it is drawn (pulled by the layout's travel where its catch
 * holds, `pulledBy`), a little grown. A hand that closes there pulls it.
 */
export function reachOf(slot: Pick<FloodedSlot, 'at'>, world: World): Reach[] {
  const margin = reachMarginM(world.sources);
  return ringsOf(world.sources, world.table).map((r): Reach => ({ id: r.part.part, verb: r.verb, thing: r.thing, shape: grown(walkShape(r.part.solid, pulledBy(world, slot.at, r.part)), margin), by: 'grip' }));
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
 * The places of the table's states: the room from the foot of the stair on, the same for every state that a going
 * leads into. The state with the head under the water has the place the table gives it, that of the state at the
 * foot of the stair (src/walk/WALK.md: "the same place as `flooded.foot`"; the lead's ruling of Dec 3, 2026, 7:25 AM
 * MT): the walk tells the two apart by the walker's eyes against the water's surface, wherever in the room he stands.
 */
export function placesOf(sources: WalkSources, table: WalkTable): Place[] {
  const b = boundsOf(areaOf(sources, UNIT));
  const room = boxBetween(b.min, [b.max[0], b.max[1], wadedFrom(sources)]);
  return walkedInto(table, sources, UNIT).map((state) => ({ state: state.id, shape: room }));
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
