// The escape (area 9): the way back out as the water rises. Its own mechanisms are the water of each room, the
// blocks that fall in the hall, the flat boat that the water carries off, and the wave that follows it. Each is moved by the state
// of the table and by the tick: the water of a room goes on from where it stood when the walker himself comes
// into the room (it climbs to the room's floor, fast and smooth, where it stood below it), and stands as high as
// world/layout.json has it where the room is made at once (a preset, a set-back); it gains on a walker who stops, never catches one who keeps moving and never
// falls (src/walk/timing.ts); the boat goes along its line from the tick the walker boards it. The round door is the gate's
// (the lead's line of Dec 3, 2026, 3:18 AM MT): this folder neither draws it nor moves it nor reports the act at it.
import type { Floor, Ground, Place, Shape, System, Vec3, Water, World } from '../../walk/contract.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { actsFrom } from '../../walk/step.ts';
import { buildWalkTable } from '../../walk/table.ts';
import { inside, topOf } from '../../walk/geometry.ts';
import { standingRiseMps, waterNext } from '../../walk/timing.ts';
import type { ActRow, WalkTable } from '../../walk/types.ts';
import { areaOf, boundsOf, boxBetween, follow, kept, groundOf, rowsBetween, METHOD, partId, report, routeAreas, slotAt, statesOf, thingActs, thingsNamed, thingsOf, walkShape, walkedInto, type FarArea, type Mechanism, type OwnPart, type Reach, type Seen, type Thing } from '../logrun/blockout.ts';
import { GRIPPING } from '../logrun/takes.ts';
import { placesOf as heartPlaces } from '../heart/system.ts';
import { alongOf, lengthOf, lowestBetween, pointAlong, UNIT, wayOut } from './way.ts';
import { sinkingOf, sunkAtMake, sunkAtTick } from './sinking.ts';
import { BY_WALKER, KIND, START_UNIT_KEY } from '../logrun/words.ts';
import { doorState, shutRows, UNIT as GATE, type GateSlot } from '../gate/system.ts';

export { alongOf, lengthOf, pointAlong, UNIT, wayOut };

/** The escape's own numbers in the config: `units.escape.build`. */
interface EscapeBuild { boatSpeedMps: number; blockFallSeconds: number; sheetClimbMps: number }
const buildOf = (sources: WalkSources): EscapeBuild => (sources.config.units as unknown as Record<string, { build: EscapeBuild }>)[UNIT].build;

/**
 * The slot of the escape: the state of the table it last saw; the room whose water stands (its place in the
 * rooms, or -1 outside) and that water's surface; how far along the way out the walker was a tick ago; how far
 * the boat has gone along its line; the parts that have fallen, and for each the share of its fall it has made
 * (`units.escape.build.blockFallSeconds` for the whole of it); and the furthest share of the stretch between the
 * release and the boarding that the wave's front has reached (it never runs back). And how the room's water goes
 * on: its rise for a walker who stands, in metres a second, as it was set when the room's water took over; and
 * the climb of the sheet to the room's floor where the walker himself came into a room whose floor lay over it:
 * from where, to where, in how many ticks, and how many of them are done (all 0 where there is none). And
 * `kept`: true from the tick the walker is through the gap of the round door until that door is shut for good;
 * the sheet of the last room is drawn as it stood for so long, neither rising nor falling (the lead's ruling of
 * Dec 3, 2026, 11:58 AM MT: the sheet never goes at once where he can see it).
 */
export interface EscapeSlot extends Seen { water: number; surfaceYM: number; alongM: number; boatM: number; fell: string[]; fallen: number[]; waveShare: number; riseMps: number; climbFromYM: number; climbToYM: number; climbTicks: number; climbedTicks: number; kept: boolean }

/** How the gate's door stands when nothing can be seen through it any more (src/scenes/gate/system.ts, DoorState). */
const SHUT_FOR_GOOD: ReturnType<typeof doorState>['stands'] = 'shut for good';

/** No climb of the sheet. */
const NO_CLIMB = { climbFromYM: 0, climbToYM: 0, climbTicks: 0, climbedTicks: 0 };

/** The ease of the sheet's climb: the share of the way made at a share of the time, slow at both ends; and how many times the climb's mean speed its fastest tick is. */
export const eased = (share: number): number => { const x = Math.max(0, Math.min(1, share)); return x * x * (3 - 2 * x); };
export const EASE_PEAK = 1.5;

/**
 * A room of the escape: an obstacle of world/layout.json for the area, with the table's set-back row of the same
 * name. The water of the room stands in the row's states; it rises in the states where it can get the walker.
 */
export interface Room {
  id: string;
  /** The room's own area in the layout. */
  area: FarArea;
  /** The states in which the water can get the walker, and the state and the point he is put back to. */
  rising: string[];
  back: string;
  point: number[];
  /** The height the water starts from in the room, and its rise for a walker who stands, in metres a second. */
  fromYM: number;
  riseMps: number;
  /** The height of the floor at the room's point, where the walker comes into the room. */
  floorYM: number;
  /** The seconds the room takes at the wading speed of the config, from its point to the next room's. */
  seconds: number;
  /** Where the room's stretch of the way out ends, in metres along the way: where the next room's water takes over, or the last point of the way in the room. */
  endM: number;
}

const roomsByWorld = new WeakMap<object, Room[]>();

export function roomsOf(world: World): Room[] {
  const known = roomsByWorld.get(world);
  if (known) return known;
  const sources = world.sources;
  const area = areaOf(sources, UNIT);
  const rows = world.table.areas.find((a) => a.area === area.id)?.setBacks ?? [];
  const way = wayOut(sources);
  const heights = area.water?.inside_levels ?? [];
  const found = area.obstacles.flatMap((o) => {
    const row = rows.find((r) => r.id === o.name);
    const room = routeAreas(sources).find((a) => a.unit === o[START_UNIT_KEY]);
    const from = heights.find((l) => l.area === room?.id);
    return row && room && from ? [{ row, area: room, fromYM: from.level_y }] : [];
  });
  const rooms = found.map((f, i): Room => {
    // The room's stretch of the way out: from its point to the next room's point, or to the last point of the way that lies in it.
    const b = boundsOf(f.area);
    const inRoom = way.filter((p) => p[0] >= b.min[0] && p[0] <= b.max[0] && p[2] >= b.min[2] && p[2] <= b.max[2]);
    const end = found[i + 1]?.row.point ?? inRoom[inRoom.length - 1] ?? f.row.point;
    const seconds = Math.abs(alongOf(way, end) - alongOf(way, f.row.point)) / sources.config.walk.wadeSpeedMps;
    const eyesYM = f.row.point[1] + sources.config.walk.eyeHeightM;
    return { id: f.row.id, area: f.area, rising: f.row.obstacle, back: f.row.to, point: f.row.point, fromYM: f.fromYM, floorYM: f.row.point[1], seconds, endM: alongOf(way, end), riseMps: standingRiseMps(world, { fromYM: f.fromYM, eyesYM, seconds }) };
  });
  roomsByWorld.set(world, rooms);
  return rooms;
}

/**
 * How the water goes on from the tick the walker himself comes into a room (the lead's rulings of Dec 3, 2026,
 * 10:04 and 11:18 AM MT; kit/02-SUBJECT.md, How danger works). The one sheet never moves at once anywhere he can
 * see, the room behind him included, and never falls: it goes on from where it stood. Where it stood below the
 * floor of the room's point (or below the room's own height of world/layout.json, where that lies lower), it
 * climbs there, fast and smooth: eased, at the mean speed `units.escape.build.sheetClimbMps`. From there it rises
 * at a rate set so that it reaches the eyes of a walker who stands still on the room's point from his coming in
 * at about walk.build.escapeWaterStandingTimes the room's time, the climb included. With no room before, the
 * water starts at the lower of the room's floor and its own height: nothing of it stood anywhere yet.
 */
export function comeInto(world: World, room: Pick<Room, 'fromYM' | 'floorYM' | 'seconds'>, stoodYM?: number): Pick<EscapeSlot, 'surfaceYM' | 'riseMps' | 'climbFromYM' | 'climbToYM' | 'climbTicks' | 'climbedTicks'> {
  const config = world.sources.config;
  const start = Math.min(room.floorYM, room.fromYM);
  const from = stoodYM === undefined ? start : stoodYM;
  const to = Math.max(from, start);
  const climbTicks = to > from ? Math.ceil((to - from) / (buildOf(world.sources).sheetClimbMps * world.tickSeconds)) : 0;
  // The room's time less the climb's share of it: the climb is part of the time a standing walker has.
  const seconds = room.seconds - (climbTicks * world.tickSeconds) / config.walk.build.escapeWaterStandingTimes;
  const riseMps = standingRiseMps(world, { fromYM: to, eyesYM: room.floorYM + config.walk.eyeHeightM, seconds });
  return { surfaceYM: from, riseMps, ...(climbTicks > 0 ? { climbFromYM: from, climbToYM: to, climbTicks, climbedTicks: 0 } : NO_CLIMB) };
}

/** True while the sheet climbs to the floor of the room the walker came into. */
export const climbing = (slot: Pick<EscapeSlot, 'climbTicks' | 'climbedTicks'>): boolean => slot.climbedTicks < slot.climbTicks;

/**
 * The height the walker's eyes will have on the lowest floor of the way out still ahead of him in the room: the
 * lowest height of the layout's way from where he is to the end of the room's stretch, and his eyes as high over
 * it as they are over his feet now. It is what `waterNext` of src/walk/timing.ts holds the water's ceiling under
 * (the lead's ruling of Dec 3, 2026, 10:04 AM MT), so that the water never falls where the way goes down.
 */
export function eyesAhead(world: World, room: Pick<Room, 'endM'>, alongM: number, eyesOverFeetM: number): number {
  return lowestBetween(wayOut(world.sources), alongM, room.endM) + eyesOverFeetM;
}

/** True where the water of a room rises at a state of the table: in the states of its obstacle, and in the state the walker is put back to. */
export const risesAt = (room: Room, state: string): boolean => room.rising.includes(state) || room.back === state;

/** The room whose water stands at a state of the table: its place in the rooms, or -1. */
export const roomAt = (world: World, state: string): number => roomsOf(world).findIndex((r) => r.back === state || r.rising.includes(state));

/** The boat: the thing of the area that world/layout.json gives a line to go along. */
export function boatOf(sources: WalkSources): Thing & { line: number[][] } {
  return kept(sources, 'the boat', () => boatAfresh(sources));
}

function boatAfresh(sources: WalkSources): Thing & { line: number[][] } {
  const boat = thingsOf(sources, UNIT).find((t) => t.solid.line !== undefined);
  if (!boat) throw new Error('The escape: world/layout.json gives no thing of the area a line to go along.');
  return { ...boat, line: boat.solid.line! };
}

/**
 * The act of the table at the boat (the walker boards it); the states in which the boat is carried off: every
 * state from that act on; and the state he boards it from, in which the one wave has rolled out behind him.
 */
export function boarding(sources: WalkSources, table: WalkTable): { verb: string; thing: string; carried: string[]; from: string } {
  return kept(table, 'the boarding', () => boardingAfresh(sources, table), sources);
}

function boardingAfresh(sources: WalkSources, table: WalkTable): { verb: string; thing: string; carried: string[]; from: string } {
  const boat = boatOf(sources);
  const act = thingActs(table, sources, UNIT).find((a) => !GRIPPING.includes(a.verb) && thingsNamed([boat], a.thing).length > 0);
  const area = areaOf(sources, UNIT);
  const row = table.areas.find((a) => a.area === area.id)?.acts.find((r) => r.by === BY_WALKER && r.verb === act?.verb && r.thing === act?.thing);
  if (!act || !row) throw new Error('The escape: the walk\'s table has no act at the boat.');
  const carried = [row.to];
  for (let i = 0; i < carried.length; i += 1) for (const next of actsFrom(table, carried[i])) if (!carried.includes(next.to)) carried.push(next.to);
  return { verb: act.verb, thing: act.thing, carried, from: row.from };
}

/** How far the boat stands from its place in the layout with this slot: along its line by as much as it has gone. */
export function boatBy(slot: EscapeSlot, sources: WalkSources): Vec3 {
  const line = boatOf(sources).line;
  const at = pointAlong(line, slot.boatM);
  return [at[0] - line[0][0], at[1] - line[0][1], at[2] - line[0][2]];
}

/**
 * Whether the one flat boat has left the landing and stands at this end of its way (the manager's ruling of
 * Dec 3, 2026, 2:20 PM MT, in the lead's note of 2:24 PM MT: "There is one flat boat"; on the way in it lies at
 * the landing and the layout's waiting boat "is not in the scene"; while the walker is inside the temple, "at a
 * moment when neither place can be seen", it leaves the landing and stands where the layout has it waiting).
 *
 * THE TRIGGER, this folder's choice: the row of the walk's table that leads out of the heart into the first
 * state of the escape's own area, the idol lifted off the altar, with which the flood starts (src/walk/WALK.md,
 * "Idol and the flood"; world/layout.json, the landing's boat: the flood lifts it off its mooring). The walker
 * stands at the altar then, in the innermost room. It is two things switched, not one moved: from that row on,
 * in every state of the escape's area, the waiting boat is in the scene (drawn, a floor, a thing the feet
 * reach), and in every state before it nothing of it is. The landing's folder reads this same function for its
 * own boat, so that the two switch in one tick. It goes by the table's state alone: a world made at a later
 * state, at a preset or behind a set-back, has the boat here. No state is added and no number of the layout moves.
 */
export function boatLeftLanding(slot: Pick<EscapeSlot, 'at'>, world: Pick<World, 'sources' | 'table'>): boolean {
  return begun(slot, world);
}

/**
 * Whether the escape has begun: the table stands in a state of the escape's own area, which the idol lifted off
 * the altar leads into. What is the escape's alone is in the scene only from then: the boat at the foot of the
 * flight (`boatLeftLanding`), and the blocks of a room, which stand in the hole of its roof until their fall is
 * set off and are not drawn on the way in (the lead's ruling of Dec 3, 2026, 3:06 PM MT: "it stands in the
 * roof's hole or is not drawn"). The walker is in the heart when it begins, so nothing is made before his eyes.
 */
export function begun(slot: Pick<EscapeSlot, 'at'>, world: Pick<World, 'sources' | 'table'>): boolean {
  return kept(world.table, 'the states the boat is here in', () => new Set(statesOf(world.table, world.sources, UNIT).map((s) => s.id)), world.sources).has(slot.at);
}

/** The things that move by a travel of the layout: those that stand in a room fall at the act by which the table sets their fall off (`fallActs`); the others go with the boat. */
export function travellers(world: World): { thing: Thing; inRoom: number }[] {
  const rooms = roomsOf(world);
  return thingsOf(world.sources, UNIT).filter((t) => t.solid.moves && t.solid.travel !== undefined && t.solid.line === undefined).map((thing) => {
    const c = thing.solid.centre;
    const room = rooms.findIndex((r) => { const b = boundsOf(r.area); return c[0] >= b.min[0] && c[0] <= b.max[0] && c[2] >= b.min[2] && c[2] <= b.max[2]; });
    return { thing, inRoom: room };
  });
}

/**
 * Whether the escape has released what runs with the boat (the wave): from the act of the table that leads to
 * the state the boat is boarded from (src/walk/WALK.md: "one wave rolls out", set off by the run into the
 * forecourt) on. Before that nothing of it is in the scene, in no state and at no height (./draw.ts; the lead's
 * rulings of Dec 3, 2026, 4:20 and 4:36 AM MT).
 */
export function released(slot: Pick<EscapeSlot, 'at'>, world: World): boolean {
  const board = boarding(world.sources, world.table);
  return slot.at === board.from || board.carried.includes(slot.at);
}

/** A point's place along the way a thing travels, seen from above: its metres along the travel's direction. */
const alongTravel = (travel: readonly number[], p: readonly number[]): number => { const far = Math.hypot(travel[0], travel[2]); return far === 0 ? 0 : (p[0] * travel[0] + p[2] * travel[2]) / far; };
/** Half of a box's depth along the way a thing travels (a box that is not turned). */
const halfAlong = (travel: readonly number[], size: readonly number[]): number => { const far = Math.hypot(travel[0], travel[2]); return far === 0 ? 0 : (Math.abs(travel[0]) * size[0] + Math.abs(travel[2]) * size[2]) / (2 * far); };

/**
 * The wave between its release and the boarding: where its front stands, in metres along its travel, by where
 * the walker is on the way out and by no clock (as the round door follows the walker). At the release the front
 * stands where the walker came out of the temple (the last point of the way out before the place of the state he
 * is released in); when he is at the point he boards the boat from (the last point of the way out before the
 * boat's part of it) the front has come to the boat's near face. Between, it goes by his share of that stretch.
 * So it is behind him in every tick until the boarding, and at the boat at the boarding.
 * The front keeps the furthest place it has reached: a walker who walks back does not draw it back (`waveShare`;
 * the lead's ruling of Dec 3, 2026, 5:08 AM MT).
 */
export function waveFront(slot: Pick<EscapeSlot, 'alongM'> & Partial<Pick<EscapeSlot, 'waveShare'>>, world: World, wave: Thing): { frontM: number; restM: number; fromM: number; toM: number; share: number } {
  const sources = world.sources;
  const way = wayOut(sources);
  const travel = wave.solid.travel!;
  const boat = boatOf(sources);
  const from = boarding(sources, world.table).from;
  const places = world.ground.places.filter((p) => p.state === from);
  const first = way.findIndex((p) => places.some((pl) => inside(pl.shape, p[0], p[2])));
  const boatFrom = areaOf(sources, UNIT).boat_from_index!;
  if (first < 1 || boatFrom < 1) throw new Error('The escape: the way out has no point before the place the wave is released in, or none before the boat.');
  const [a, b] = [alongOf(way, way[first]), alongOf(way, way[boatFrom - 1])];
  const share = Math.max(slot.waveShare ?? 0, b > a ? Math.max(0, Math.min(1, (slot.alongM - a) / (b - a))) : 1);
  const fromM = alongTravel(travel, way[first - 1]);
  const toM = alongTravel(travel, boat.solid.centre) - halfAlong(travel, boat.solid.size!);
  const restM = alongTravel(travel, wave.solid.centre) + halfAlong(travel, wave.solid.size!);
  return { frontM: fromM + (toM - fromM) * share, restM, fromM, toM, share };
}

/**
 * How high over its place in the layout a block of a room stands before its fall: with its middle at the height of the
 * underside of the hole in the room's roof that it lies under, seen from above (the lead's ruling of Dec 3, 2026,
 * 3:06 PM MT: the layout's entry is the block halfway down, as picture 13 has it in the air; its fall runs from
 * the roof's hole to the floor; before its fall nothing of it hangs in the air). Nought where the room's roof has
 * no hole over it. world/layout.json's own travel from there ends on the room's floor (./escape.test.ts holds both ends).
 */
export function fallFromM(world: World, of: { thing: Thing; inRoom: number }, rooms: Room[] = roomsOf(world)): number {
  if (of.inRoom < 0) return 0;
  const c = of.thing.solid.centre;
  const under = rooms[of.inRoom].area.solids
    .filter((s) => s.kind === KIND.void && s.size !== undefined && Math.abs(c[0] - s.centre[0]) <= s.size[0] / 2 && Math.abs(c[2] - s.centre[2]) <= s.size[2] / 2)
    .map((s) => s.centre[1] - s.size![1] / 2)
    .filter((y) => y >= c[1]);
  return under.length === 0 ? 0 : Math.min(...under) - c[1];
}

/**
 * How far a traveller stands from its place in the layout with this slot. A block of a room stands in the roof's
 * hole over it (`fallFromM`) and from there by the share of its fall it has made. Between its release and the boarding the wave stands behind the walker, as
 * `waveFront` has it. From the boarding it goes on from where that rule left it, with no jump: by the boat's
 * share of its line it makes up the way to its place in the layout while that place goes by the layout's travel,
 * so that at the end of the boat's line it stands where the layout's travel ends (the lead's ruling of Dec 3,
 * 2026, 5:08 AM MT).
 */
export function travelBy(slot: EscapeSlot, world: World, of: { thing: Thing; inRoom: number }): Vec3 {
  const travel = of.thing.solid.travel!;
  if (of.inRoom >= 0) {
    const share = slot.fallen[slot.fell.indexOf(of.thing.part)] ?? 0;
    return [travel[0] * share, fallFromM(world, of) + travel[1] * share, travel[2] * share];
  }
  const board = boarding(world.sources, world.table);
  const far = Math.hypot(travel[0], travel[2]);
  const aboard = slot.at !== board.from;
  const front = waveFront(aboard ? { alongM: slot.alongM, waveShare: slot.waveShare } : slot, world, of.thing);
  // Where the rule left it, in shares of its travel from its place in the layout (behind that place: below nought).
  const left = far === 0 ? 0 : (front.fromM + (front.toM - front.fromM) * (aboard ? slot.waveShare : front.share) - front.restM) / far;
  if (!aboard) return [travel[0] * left, 0, travel[2] * left];
  const share = slot.boatM / lengthOf(boatOf(world.sources).line);
  const by = left * (1 - share) + share;
  return [travel[0] * by, travel[1] * share, travel[2] * by];
}

export const mechanism: Mechanism<EscapeSlot> = {
  rest: (world) => ({ at: world.table.first, water: -1, surfaceYM: 0, alongM: 0, boatM: 0, fell: [], fallen: [], waveShare: 0, riseMps: 0, ...NO_CLIMB, kept: false }),
  on(slot, row: ActRow, world) {
    const rooms = roomsOf(world);
    const water = roomAt(world, row.to);
    let next = slot;
    // A slot that stood in the row's own state takes the row as it happens; a slot made at a later state has it behind it.
    const live = slot.at === row.from;
    // A room's water starts from its own height where the room is made at once (a preset, a set-back). Where the
    // walker himself comes into the room, `comeInto` says where it stands: no sheet appears at once.
    // The walker himself goes out through the gap of the round door: the sheet stays as it stood, and rises no more,
    // until the door is shut for good (the step of the system ends it), over a further row he takes outside too.
    if (live && slot.water >= 0 && water < 0 && (slot.kept || row.id === shutRows(world).through.id)) next = { ...next, kept: true, riseMps: 0, ...NO_CLIMB };
    else if (slot.kept || water !== slot.water || row.by !== BY_WALKER) {
      const comes = live && row.by === BY_WALKER && water >= 0;
      next = { ...next, kept: false, water, ...(water < 0 ? { surfaceYM: 0, riseMps: 0, ...NO_CLIMB } : comes ? comeInto(world, rooms[water], slot.water < 0 ? undefined : slot.surfaceYM) : { surfaceYM: rooms[water].fromYM, riseMps: rooms[water].riseMps, ...NO_CLIMB }) };
    }
    const board = boarding(world.sources, world.table);
    // The wave is released with nothing of its way made; a slot made aboard has the whole of it behind it.
    if (row.to === board.from) next = { ...next, waveShare: 0 };
    else if (board.carried.includes(row.to) && !live) next = { ...next, waveShare: 1 };
    // The blocks of a room start to fall at the act by which the table sets their fall off, when it leads into their room.
    const falls = fallActs(world).includes(row.id) ? travellers(world).filter((t) => t.inRoom >= 0 && t.inRoom === water && !next.fell.includes(t.thing.part)).map((t) => t.thing.part) : [];
    return falls.length === 0 ? next : { ...next, fell: [...next.fell, ...falls], fallen: [...next.fallen, ...falls.map(() => (live ? 0 : 1))] };
  },
};

/**
 * The acts of the table at which blocks start to fall: those that set off a mechanism of the area to which the
 * table gives a length (src/walk/types.ts, `MechanismRow.lastsSeconds`: the seconds of the blocks' fall,
 * `units.escape.build.blockFallSeconds`).
 */
export function fallActs(world: Pick<World, 'sources' | 'table'>): string[] {
  return kept(world.table, 'the acts the blocks fall at', () => {
    const area = areaOf(world.sources, UNIT);
    return (world.table.areas.find((a) => a.area === area.id)?.mechanisms ?? []).filter((m) => m.lastsSeconds !== undefined).flatMap((m) => m.setOffBy);
  }, world.sources);
}

/** The height the walker stands at on the boat: that of the first point of the way out that lies on the boat as it waits. */
export function deckYM(sources: WalkSources): number {
  const boat = boatOf(sources);
  const rest = walkShape(boat.solid);
  const on = wayOut(sources).find((p) => inside(rest, p[0], p[2]));
  return on ? on[1] : topOf(rest);
}

/** The boat as a floor at this slot: the boat's own plan, its top where the layout's path has the walker stand on it. */
export function boatFloor(slot: EscapeSlot, sources: WalkSources): Floor {
  const boat = boatOf(sources);
  const by = boatBy(slot, sources);
  const box = walkShape(boat.solid, by);
  const top = deckYM(sources) + by[1];
  return { id: boat.name, shape: box.kind === 'box' ? { ...box, centre: [box.centre[0], top - box.size[1] / 2, box.centre[2]] } : box };
}

const stepsByWorld = new WeakMap<object, Floor | null>();

/**
 * A STAND-IN of this folder, named as one: the step onto the waiting boat. world/layout.json leaves a strip
 * between the last floor of the way out that lies within a step's rise of the boat's floor and the boat itself;
 * this is the boat's floor slid back over that strip, there only while the boat waits. Null where the world has no
 * floor on the way to the boat (a world of this folder alone) or where the strip is none.
 */
export function stepOn(world: World): Floor | null {
  const known = stepsByWorld.get(world);
  if (known !== undefined) return known;
  const sources = world.sources;
  const way = wayOut(sources);
  const deck = boatFloor(mechanism.rest(world), sources);
  const top = topOf(deck.shape);
  const rise = sources.config.walk.build.stepRiseM;
  const stride = sources.config.walk.walkSpeedMps * world.tickSeconds;
  let shore: Vec3 | null = null;
  let found: Floor | null = null;
  for (let m = 0; m <= lengthOf(way) && found === null; m += stride) {
    const p = pointAlong(way, m);
    if (inside(deck.shape, p[0], p[2])) {
      if (shore !== null && deck.shape.kind === 'box') {
        const c = deck.shape.centre;
        found = { id: `${deck.id}/step-on`, shape: { ...deck.shape, centre: [c[0] + shore[0] - p[0], c[1], c[2] + shore[2] - p[2]] } };
      }
      break;
    }
    const under = world.ground.floors.filter((f) => inside(f.shape, p[0], p[2])).map((f) => topOf(f.shape));
    if (under.some((y) => Math.abs(y - top) <= rise)) shore = p;
  }
  stepsByWorld.set(world, found);
  return found;
}

/**
 * The rising water as a part of the escape's own: the layout names it (the obstacles of the area and the heights
 * the water starts from inside) and gives it no solid, so it is drawn from what the walk is handed (`waterOf`).
 */
const RISING_NAME = 'The rising water';
export const rising: OwnPart = { part: partId(UNIT, RISING_NAME), name: RISING_NAME, method: METHOD.breaks };

/**
 * The areas the rising water stands over: the rooms of the way out, and with them every other area of the temple
 * that goes down whole (the side passage and the cell: world/layout.json, the escape's `changes` for the flooded
 * room, "The side passage and the cell are under water"). The water has one surface, that of the room the walker is in.
 */
export function underWater(world: World): FarArea[] {
  const rooms = roomsOf(world).map((r) => r.area);
  const whole = sinkingOf(world).whole;
  return [...rooms, ...routeAreas(world.sources).filter((a) => whole.includes(a.unit) && !rooms.some((r) => r.id === a.id))];
}

/** The water that stands in the rooms at this slot: one sheet over every area it stands over, its top at the surface. None outside. */
export function waterOf(slot: EscapeSlot, world: World, over: FarArea[] = underWater(world)): Water[] {
  const rooms = roomsOf(world);
  if (slot.water < 0 || rooms.length === 0) return [];
  const all = over.map((a) => boundsOf(a));
  const min = [0, 1, 2].map((k) => Math.min(...all.map((b) => b.min[k])));
  const max = [0, 1, 2].map((k) => Math.max(...all.map((b) => b.max[k])));
  if (slot.surfaceYM <= min[1]) return [];
  return [{ id: rooms[slot.water].id, shape: boxBetween(min, [max[0], slot.surfaceYM, max[2]]) }];
}

/**
 * What the feet reach: the boat. A walker whose whole body stands on it has boarded it: the shape is the boat's
 * floor less half the body's width on every side, so that the boat never leaves from under a foot on its edge.
 */
export function reachOf(slot: EscapeSlot, world: World): Reach[] {
  // The boat is reached only where it is: nothing of it is in the scene before it has left the landing.
  if (!boatLeftLanding(slot, world)) return [];
  const { verb, thing } = boarding(world.sources, world.table);
  const boat = boatOf(world.sources);
  const deck = boatFloor(slot, world.sources).shape;
  const body = world.sources.config.walk.bodyWidthM;
  const shape: Shape = deck.kind === 'box' ? { ...deck, size: [Math.max(0, deck.size[0] - body), deck.size[1], Math.max(0, deck.size[2] - body)] } : deck;
  return [{ id: boat.part, verb, thing, shape, by: 'feet' }];
}

/**
 * The slot brought to the table's state inside the system's own step. Every row between the two is one the walk
 * took since the tick before, so each is taken as it happens, also where the table took two in one tick: no sheet
 * and no block is made at once before his eyes. (A slot made at once, at a preset or behind a set-back, goes by
 * `follow` and has its rows behind it.)
 */
function walked(slot: EscapeSlot, world: World, at: string): EscapeSlot {
  if (slot.at === at) return slot;
  let next = slot;
  for (const row of rowsBetween(world.table, slot.at, at)) next = { ...mechanism.on({ ...next, at: row.from }, row, world), at: row.to };
  return { ...next, at };
}

/**
 * The places of the table's states that a going leads into. A state of a room is the room, seen from above (the
 * heart without the altar's place, where the walker is put back to). Of the states outside, the first is the area
 * the way out crosses before the boat, and the last is where the way goes on by boat after the first point of it.
 */
export function placesOf(sources: WalkSources, table: WalkTable): Place[] {
  const area = areaOf(sources, UNIT);
  const way = wayOut(sources);
  const rows = table.areas.find((a) => a.area === area.id)?.setBacks ?? [];
  const from = area.boat_from_index ?? way.length - 1;
  const heart = heartPlaces(sources, table);
  const outside: Shape[][] = [];
  const before = way[Math.max(0, from - 2)];
  const land = routeAreas(sources).find((a) => a.id !== area.id && a.bounds !== undefined && before[0] >= a.bounds.min[0] && before[0] <= a.bounds.max[0] && before[2] > a.bounds.min[2] && before[2] < a.bounds.max[2]);
  if (land) outside.push([boxBetween(boundsOf(land).min, boundsOf(land).max)]);
  const afloat = way.slice(from + 1);
  const wide = boatOf(sources).solid.size![0];
  if (afloat.length > 0) outside.push([boxBetween([Math.min(...afloat.map((p) => p[0])) - wide, boundsOf(area).min[1], Math.min(...afloat.map((p) => p[2])) - wide], [Math.max(...afloat.map((p) => p[0])) + wide, boundsOf(area).max[1], Math.max(...afloat.map((p) => p[2])) + wide])]);
  const places: Place[] = [];
  let out = 0;
  for (const state of walkedInto(table, sources, UNIT)) {
    const row = rows.find((r) => r.obstacle.includes(state.id));
    const room = row === undefined ? undefined : routeAreas(sources).find((a) => a.unit === area.obstacles.find((o) => o.name === row.id)?.[START_UNIT_KEY]);
    let shapes: Shape[];
    if (room) {
      const b = boundsOf(room);
      const whole = boxBetween(b.min, b.max);
      // The room where the walker is put back to a place of its own: its states before that one stand for the rest of it.
      const own = heart.filter((p) => p.shape.kind === 'box' && b.min[2] <= p.shape.centre[2] && p.shape.centre[2] <= b.max[2]);
      shapes = own.length > 1 ? own.slice(0, -1).map((p) => p.shape) : [whole];
    } else {
      shapes = outside[out] ?? [];
      out += 1;
    }
    for (const shape of shapes) places.push({ state: state.id, shape });
  }
  return places;
}

export const system: System<EscapeSlot> = {
  name: UNIT,
  ground: (sources): Ground => groundOf(sources, UNIT, placesOf(sources, buildWalkTable(sources))),
  make: (at) => sunkAtMake({ ...slotAt(mechanism, at.world, at.seed, at.table.at), alongM: alongOf(wayOut(at.world.sources), at.walker.feet) }, at),
  step(before, tick) {
    const world = tick.world;
    let slot = walked(before, world, tick.table().at);
    report(tick, reachOf(slot, world), (_reach, row) => { const next = mechanism.on(slot, row, world); slot = { ...next, at: row.to }; });
    slot = walked(slot, world, tick.table().at);
    // The sheet kept since he went through the gap is drawn no more once the round door is shut for good; the door
    // is the gate's, read as it stood a tick ago (and a world with no gate has no door to see it through).
    if (slot.kept) {
      const door = tick.before.slots[GATE] as GateSlot | undefined;
      if (door === undefined || doorState(door, world).stands === SHUT_FOR_GOOD) slot = { ...slot, kept: false, water: -1, surfaceYM: 0 };
    }
    const at = tick.table().at;
    const alongM = alongOf(wayOut(world.sources), tick.walker.feet);
    const room = roomsOf(world)[slot.water];
    // The water rises wherever it can get him: in the states of the row's obstacle, and in the state he is put back to, where he may wait (the lead's ruling of Dec 3, 2026, 9:00 AM MT).
    // While the sheet climbs to the room's floor it goes by the ease of its climb and by no walker; from there it
    // rises as walk's rule has it, at the rate set when he came in.
    const rises = !slot.kept && room !== undefined && risesAt(room, at);
    const climbedTicks = rises && climbing(slot) ? slot.climbedTicks + 1 : slot.climbedTicks;
    const surfaceYM = !rises ? slot.surfaceYM
      : climbing(slot) ? Math.max(slot.surfaceYM, slot.climbFromYM + (slot.climbToYM - slot.climbFromYM) * eased(climbedTicks / slot.climbTicks))
      : waterNext(world, slot.surfaceYM, tick.walker.head.p[1], alongM - slot.alongM, slot.riseMps, eyesAhead(world, room, alongM, tick.walker.head.p[1] - tick.walker.feet[1]));
    const length = lengthOf(boatOf(world.sources).line);
    const boatM = boarding(world.sources, world.table).carried.includes(at) ? Math.min(length, slot.boatM + buildOf(world.sources).boatSpeedMps * world.tickSeconds) : slot.boatM;
    // A block falls by the tick, in the seconds the config gives the fall; the wave's front keeps the furthest share it has reached.
    const perTick = world.tickSeconds / buildOf(world.sources).blockFallSeconds;
    const fallen = slot.fallen.some((f) => f < 1) ? slot.fallen.map((f) => (f + perTick >= 1 - 1e-9 ? 1 : f + perTick)) : slot.fallen;
    const wave = travellers(world).find((t) => t.inRoom < 0);
    const waveShare = wave && at === boarding(world.sources, world.table).from ? waveFront({ alongM, waveShare: slot.waveShare }, world, wave.thing).share : slot.waveShare;
    return sunkAtTick({ ...slot, surfaceYM, climbedTicks, alongM, boatM, fallen, waveShare }, before, tick);
  },
  moving(slot, _tick, world) {
    // No floor of the boat, and no step onto it, stands at the foot of the flight before the boat has come there.
    if (!boatLeftLanding(slot, world)) return { shapes: [], waters: waterOf(slot, world), floors: [] };
    const step = slot.boatM === 0 ? stepOn(world) : null;
    return { shapes: [], waters: waterOf(slot, world), floors: step ? [boatFloor(slot, world.sources), step] : [boatFloor(slot, world.sources)] };
  },
  // After a set-back the room's water starts again from its own height, at once: the set-back stands behind the flash.
  putBack(slot, back) {
    const went = follow(mechanism, slot, back.world, back.row.to);
    // A sheet kept at the round door is behind the flash: the state he is put back to says which water stands.
    const next = went.kept ? { ...went, kept: false, water: roomAt(back.world, back.row.to), surfaceYM: 0 } : went;
    const room = roomsOf(back.world)[next.water];
    return { ...next, surfaceYM: room ? room.fromYM : next.surfaceYM, riseMps: room ? room.riseMps : next.riseMps, ...NO_CLIMB, alongM: alongOf(wayOut(back.world.sources), back.walker.feet), fallen: next.fallen.map(() => 1), waveShare: released(next, back.world) ? next.waveShare : 0 };
  },
};
