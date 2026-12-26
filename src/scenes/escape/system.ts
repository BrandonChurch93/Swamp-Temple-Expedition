// The escape (area 9): the way back out as the water rises. Its own mechanisms are the water of each room, the
// blocks that fall in the hall, the flat boat that the water carries off, and the wave that follows it. Each is moved by the state
// of the table and by the tick: the water of a room goes on from where it stood when the walker himself comes
// into the room (it climbs to the room's floor, fast and smooth, where it stood below it), and stands as high as
// world/layout.json has it where the room is made at once (a preset, a set-back); it gains on a walker who stops, never catches one who keeps moving and never
// falls (src/walk/timing.ts); the boat goes along its line from the tick the walker boards it. The round door is the gate's
// (the lead's line of Dec 3, 2026, 3:18 AM MT): this folder neither draws it nor moves it nor reports the act at it.
import type { Floor, Ground, Place, Shape, System, Vec3, Water, World } from '../../walk/contract.ts';
import { fireflies, type GlowStart } from '../../walk/fireflies.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { actsFrom } from '../../walk/step.ts';
import { allMechanisms, buildWalkTable } from '../../walk/table.ts';
import { gapTo, inside, topOf, turned } from '../../walk/geometry.ts';
import { standingRiseMps, waterNext } from '../../walk/timing.ts';
import type { ActRow, WalkTable } from '../../walk/types.ts';
import { areaOf, boundsOf, boxBetween, follow, kept, groundOf, rowsBetween, METHOD, partId, report, routeAreas, slotAt, statesOf, thingActs, thingsNamed, thingsOf, walkShape, walkedInto, type FarArea, type Mechanism, type OwnPart, type Reach, type Seen, type Thing } from '../logrun/blockout.ts';
import { GRIPPING } from '../logrun/takes.ts';
import { placesOf as heartPlaces } from '../heart/system.ts';
import { aboutCorner, alongOf, lengthOf, lowestBetween, pointAlong, UNIT, wayOut } from './way.ts';
import { sinkingOf, sunkAtMake, sunkAtTick } from './sinking.ts';
import { BY_WALKER, KIND, START_UNIT_KEY } from '../logrun/words.ts';
import { doorState, gapPoint, shutRows, UNIT as GATE, type GateSlot } from '../gate/system.ts';
import { thingOf, solidOf, areaOf as layoutArea } from '../area.ts';
import type { MovingShape } from '../../walk/contract.ts';
import type { Stream } from '../../core/random.ts';
import { overheadRoots, type OverheadRoot } from './overhead.ts';
import { gritMarksNext, gritOf, gritsOf, withGritMarks, type Grit } from './grit.ts';
import { eventCuesOf, fromWay, mayRattle, rattleTicks, withWhipped, type Shook, type Whipped } from './shudder.ts';

export { alongOf, lengthOf, pointAlong, UNIT, wayOut };

/** The escape's own numbers in the config: `units.escape.build`. */
interface EscapeBuild { boatSpeedMps: number; blockFallSeconds: number; sheetClimbMps: number; setBackRiseShare: number; setBackRiseLeastShare: number; gapSteerInM: number }
const buildOf = (sources: WalkSources): EscapeBuild => (sources.config.units as unknown as Record<string, { build: EscapeBuild }>)[UNIT].build;

/**
 * The slot of the escape: the state of the table it last saw; the room whose water stands (its place in the
 * rooms, or -1 outside) and that water's surface; how far along the way out the walker was a tick ago; how far
 * the boat has gone along its line; the parts that have fallen, and for each the share of its fall it has made
 * (`units.escape.build.blockFallSeconds` for the whole of it). The wave has no number of its own in it: it goes by
 * the boat's metres alone (addendum 009, rule 2). And how the room's water goes
 * on: its rise for a walker who stands, in metres a second, as it was set when the room's water took over; and
 * the climb of the sheet to the room's floor where the walker himself came into a room whose floor lay over it:
 * from where, to where, in how many ticks, and how many of them are done (all 0 where there is none). And
 * `kept`: true from the tick the walker is through the gap of the round door until that door is shut for good;
 * the sheet of the last room is drawn as it stood for so long, neither rising nor falling (the lead's ruling of
 * Dec 3, 2026, 11:58 AM MT: the sheet never goes at once where he can see it).
 * And two keys that are there only while they say something (`eventCuesNext`): `owed`, the cues at events that
 * the runs of the room he is in have still to give, and `shook`, the last shudder given, for as long as its
 * rattle lasts (./shudder.ts). A slot at rest, made at once or put back bears neither.
 * And a third of the same kind: `grit`, the marks of the bursts of grit that fall with the small debris, two at
 * most, each for as long as its burst is handed (./grit.ts). A slot at rest, made at once or put back bears none.
 * And a fourth: `whipped`, the last whip of a root (E10) and the one root it was given at, for as long as that
 * root rattles from it (./shudder.ts; the lead's ruling EC-6, point 6). A slot at rest, made at once or put back bears none.
 * And a fifth: `owedM`, what the walker owes the room's water, in metres along the way out (the farthest, in the
 * step below; the lead's rulings EC-42 and EC-43 of Dec 15, 2026). It is there only where it is above none: a slot
 * at rest, made at once or put back, and the slot of one who owes nothing bear none.
 */
export interface EscapeSlot extends Seen { water: number; surfaceYM: number; alongM: number; owedM?: number; boatM: number; fell: string[]; fallen: number[]; riseMps: number; climbFromYM: number; climbToYM: number; climbTicks: number; climbedTicks: number; kept: boolean; owed?: OwedCue[]; shook?: Shook; grit?: Grit[]; whipped?: Whipped; fireflies?: GlowStart }

/** The points stay over the crossing, not relative to the travelling deck. */
export function firefliesAt(slot: EscapeSlot, tick: number, world: World) {
  if (!slot.fireflies || !released(slot, world)) return [];
  const water = solidOf(layoutArea(world.sources, 'crossing'), 'Swamp water, crossing');
  return fireflies(UNIT, water.centre, slot.fireflies, tick, world.tickSeconds);
}

/**
 * The most the walker can owe a room's water, in metres along the way out (`EscapeSlot.owedM`; the lead's ruling
 * EC-42 of Dec 15, 2026, point 4: 0.5 m, and no other bound is measured). The escape's own number, set by the build
 * and read in this one row; a key of config/showcase.json may follow on the lead's word (EC-43, point 5), and this
 * row is then the one place that reads it.
 */
const OWED_BOUND_M = 0.5;

/** The three cues that the escape gives at events of its own in each run inside the temple, by what they are. */
export type EventCue = 'shudder' | 'debris' | 'roots';

/**
 * A cue at an event that a run still owes: which of the three, the run's act in the table, the room of that run
 * (its place in the rooms), the tick it is due at, and the run's two draws of the stream: the side of the way the
 * debris lies on (1 or -1) and the whole number the rattle's phases come from.
 */
export interface OwedCue { cue: EventCue; run: string; room: number; tick: number; side: number; phase: number }

/** The id of the side that steers a walker into the last gap of the round door. */
export const GAP_STEER = 'escape.gapSteer';
const steers = new WeakMap<World, MovingShape | null>();

/**
 * The side that steers a walker into the last gap of the round door (the deputy's note n3848 of Dec 10, 2026,
 * 7:34 PM MT: "the simplest mend that lets a person who holds W get through the gap from anywhere he can come to
 * it (a wider take of his middle, or the gap's sides steering him in)"). The last gap is the gate's, as wide as
 * `units.gate.build.shut.gapM`: it takes the middle of a body only within half of what the gap is wider than the
 * body, and a walker who walks straight at the door's flat face beside it stands there, since the walk slides a
 * body along a face only by the part of his move that lies along it. So, while the door follows the walker, an
 * unseen upright side stands before the door's inner face, slanted: its near end lies beside the gap, a quarter
 * of a body's width before the face, and it runs the door's length across, to `units.escape.build.gapSteerInM` before
 * the face at its far end. A walker who walks at the door meets the slant, or its near end, before he meets the
 * door: he slides along it toward the gap and round its near end, and stands where the gap takes him as he comes
 * to the face. The gap is as wide as it was, and the line through its middle is clear of the side by more than
 * half a body. It is low, a kerb: it stands from a step's rise under the floor at the door to half a body over
 * the step's rise (`walk.build.stepRiseM`) above it, which stops a body and stands under the eyes and the hands.
 * A stand-in: nothing is drawn of it. With the number at 0 there is no side, and all is as it was before it.
 * The side stands in no state but the one in which the door rolls shut behind the walker
 * (`shutRows(world).follows`), and every place at which a body meets it lies nearer the door than
 * `units.gate.build.shut.atGapInsideM`, where the door stands at its last gap. It keeps clear, by more than half
 * a body, of the end of the corridor's walls, where the walk's scripted walkers stand (src/walk/escapelists.ts).
 */
export function gapSteer(world: World): MovingShape | null {
  if (steers.has(world)) return steers.get(world) ?? null;
  const sources = world.sources;
  const door = thingOf(sources, GATE, 'door');
  const size = door.size ?? [0, 0, 0];
  const half = sources.config.walk.bodyWidthM / 2;
  const { gapM } = (sources.config.units as unknown as Record<string, { build: { shut: { gapM: number } } }>)[GATE].build.shut;
  const farM = buildOf(sources).gapSteerInM;
  if (farM === 0) { steers.set(world, null); return null; }
  const nearM = half / 2;
  if (!(farM > nearM) || !Number.isFinite(farM)) throw new Error(`The escape: units.escape.build.gapSteerInM is ${farM}; it is 0, for no side, or the far end of the steering side lies more than ${nearM} m before the door's face.`);
  const g = gapPoint(sources, 0);
  const g1 = gapPoint(sources, 1);
  // In the plan (x, z): into the temple from the door, and across toward the door's own side of the gap.
  const inward: [number, number] = [g1[0] - g[0], g1[2] - g[2]];
  const side = Math.sign(-inward[1] * (door.centre[0] - g[0]) + inward[0] * (door.centre[2] - g[2])) || 1;
  const across: [number, number] = [-inward[1] * side, inward[0] * side];
  const thickM = Math.min(size[0], size[2]);
  const lengthM = Math.max(size[0], size[2]);
  // The near end keeps half a body, and half of the gap's slack to a side, from the line through the gap.
  const besideM = half + (gapM - 2 * half) / 4;
  const at = (acrossM: number, inM: number): [number, number] => [g[0] + across[0] * acrossM + inward[0] * inM, g[2] + across[1] * acrossM + inward[1] * inM];
  const near = at(besideM, thickM / 2 + nearM);
  const far = at(besideM + lengthM, thickM / 2 + farM);
  const faceM = Math.hypot(far[0] - near[0], far[1] - near[1]);
  const dir: [number, number] = [(far[0] - near[0]) / faceM, (far[1] - near[1]) / faceM];
  // The side's body lies behind its face, toward the door: as deep as its near end stands before the face.
  let out: [number, number] = [-dir[1], dir[0]];
  if (out[0] * inward[0] + out[1] * inward[1] > 0) out = [-out[0], -out[1]];
  const riseM = sources.config.walk.build.stepRiseM;
  const centre: Vec3 = [(near[0] + far[0]) / 2 + (out[0] * nearM) / 2, g[1] + half / 2, (near[1] + far[1]) / 2 + (out[1] * nearM) / 2];
  const steer: MovingShape = { id: GAP_STEER, shape: { kind: 'box', centre, size: [faceM, 2 * riseM + half, nearM], turnYDeg: (Math.atan2(-dir[1], dir[0]) * 180) / Math.PI }, solid: true, touch: false, leadsTo: [g[0], g[2]] };
  steers.set(world, steer);
  return steer;
}

/** The near end of the steering side as two parts, and how far along the way out a walker comes to it. */
export interface GapSteerEnd { parts: MovingShape[]; fromM: number }
const steerEnds = new WeakMap<World, GapSteerEnd | null>();

/**
 * The near end of the steering side for a walker whose heading is off straight (the deputy's notes n4000 and
 * n4006 of Dec 11, 2026, on a measure of the hands' folder: "a head 5.5 degrees off straight stands"; the lead's
 * word of 1:04 AM MT: "far mends first, with added cases at several angles on both sides of straight"). The walk
 * slides a stopped body only along the first shape that stopped it (src/walk/state.ts, `moved`): along a box's
 * two sides, along a round's rim. At the side's near corner the box's straight slide opens a hair of room, the
 * part of his move across the floor fits into it and puts him back, and from about 4 degrees off straight, toward
 * the door's side, he stood there. So the near end stands a second time as a round within the side's own depth:
 * its middle lies half the depth in from the end on the side's middle line, and behind it stands the side ended
 * at that middle. The two fill the side's own footprint but for the two tips of its end's corners, at the side's
 * own height, under the side's own id. `fromM` is how far along the way out (`alongOf`) a body that slides along
 * the side's face comes to the round. A walker short of it is handed the side alone, as before; one at it or past
 * it is handed the round first, whose rim carries him round the end into the gap, and the ended side behind it.
 * Short of it the round is not handed: its rim there leads back into the side, and one who walks straight at the
 * door would stand. Nothing is drawn of it, no number of the config is its own, and where there is no side there
 * is no end. A stand-in, as the side is.
 */
export function gapSteerEnd(world: World): GapSteerEnd | null {
  if (steerEnds.has(world)) return steerEnds.get(world) ?? null;
  const steer = gapSteer(world);
  if (!steer || steer.shape.kind !== 'box') { steerEnds.set(world, null); return null; }
  const sources = world.sources;
  const box = steer.shape;
  const half = sources.config.walk.bodyWidthM / 2;
  const g = gapPoint(sources, 0);
  const g1 = gapPoint(sources, 1);
  const inward: [number, number] = [g1[0] - g[0], g1[2] - g[2]];
  // In the plan (x, z): along the side from its near end to its far end, and from its face toward the door.
  const turn = (box.turnYDeg * Math.PI) / 180;
  const dir: [number, number] = [Math.cos(turn), -Math.sin(turn)];
  let out: [number, number] = [-dir[1], dir[0]];
  if (out[0] * inward[0] + out[1] * inward[1] > 0) out = [-out[0], -out[1]];
  const roundM = box.size[2] / 2;
  const toEndM = box.size[0] / 2 - roundM;
  const middle: Vec3 = [box.centre[0] - dir[0] * toEndM, box.centre[1], box.centre[2] - dir[1] * toEndM];
  const round: MovingShape = { id: GAP_STEER, shape: { kind: 'round', centre: middle, radiusM: roundM, heightM: box.size[1] }, solid: true, touch: false, leadsTo: steer.leadsTo };
  const ended: MovingShape = { id: GAP_STEER, shape: { kind: 'box', centre: [box.centre[0] + (dir[0] * roundM) / 2, box.centre[1], box.centre[2] + (dir[1] * roundM) / 2], size: [box.size[0] - roundM, box.size[1], box.size[2]], turnYDeg: box.turnYDeg }, solid: true, touch: false, leadsTo: steer.leadsTo };
  // Where the middle of a body stands as it comes off the face onto the round: before the round's middle by its reach and half a body.
  const comes: Vec3 = [middle[0] - out[0] * (roundM + half), g[1], middle[2] - out[1] * (roundM + half)];
  const end: GapSteerEnd = { parts: [round, ended], fromM: alongOf(wayOut(sources), comes) };
  steerEnds.set(world, end);
  return end;
}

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
/**
 * The rise of a room's water for the try after a set-back, in metres a second (the deputy's note n3814 of Dec 10,
 * 2026, 6:19 PM MT): `units.escape.build.setBackRiseShare` of the rise it had at the set-back where that was in
 * this room and no faster than the room's own, of the room's own rise otherwise; and no slower than
 * `units.escape.build.setBackRiseLeastShare` of the room's own rise. So a person whose keys stop and go, whom the
 * water of his first try gets, has more time at each try after it. The first try is no try after a set-back: a
 * room he comes into, and a room made at once at a preset, have the rise they had.
 */
export function riseAfterSetBack(world: World, room: Pick<Room, 'riseMps'>, wasMps?: number): number {
  const { setBackRiseShare: share, setBackRiseLeastShare: least } = buildOf(world.sources);
  if (!(share > 0 && share <= 1) || !(least > 0 && least <= 1)) throw new Error('The water of the escape after a set-back: units.escape.build.setBackRiseShare and setBackRiseLeastShare are to be above zero and at most one.');
  const was = wasMps !== undefined && wasMps > 0 ? Math.min(room.riseMps, wasMps) : room.riseMps;
  return Math.max(room.riseMps * least, was * share);
}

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
 * state from that act on; the state he boards it from; and the id of the row of that act in the table.
 */
export function boarding(sources: WalkSources, table: WalkTable): { verb: string; thing: string; carried: string[]; from: string; act: string } {
  return kept(table, 'the boarding', () => boardingAfresh(sources, table), sources);
}

function boardingAfresh(sources: WalkSources, table: WalkTable): { verb: string; thing: string; carried: string[]; from: string; act: string } {
  const boat = boatOf(sources);
  const act = thingActs(table, sources, UNIT).find((a) => !GRIPPING.includes(a.verb) && thingsNamed([boat], a.thing).length > 0);
  const area = areaOf(sources, UNIT);
  const row = table.areas.find((a) => a.area === area.id)?.acts.find((r) => r.by === BY_WALKER && r.verb === act?.verb && r.thing === act?.thing);
  if (!act || !row) throw new Error('The escape: the walk\'s table has no act at the boat.');
  const carried = [row.to];
  for (let i = 0; i < carried.length; i += 1) for (const next of actsFrom(table, carried[i])) if (!carried.includes(next.to)) carried.push(next.to);
  return { verb: act.verb, thing: act.thing, carried, from: row.from, act: row.id };
}

/** How far the boat stands from its place in the layout with this slot: along its line by as much as it has gone. */
export function boatBy(slot: Pick<EscapeSlot, 'boatM'>, sources: WalkSources): Vec3 {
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
 * Whether the wave is in the scene: in every state of the table in which the water carries the boat, from the
 * boarding on, and in none before (addendum 009, rule 2: "no wave is in the scene before the boat leaves the
 * flight"). The boat leaves the flight in the tick the walker boards it, so the wave is born in that tick, at its
 * place in world/layout.json. Before that nothing of it is in the scene, in no state and at no height (./draw.ts).
 */
export function released(slot: Pick<EscapeSlot, 'at'>, world: Pick<World, 'sources' | 'table'>): boolean {
  return boarding(world.sources, world.table).carried.includes(slot.at);
}

/** A point's place along the way a thing travels, seen from above: its metres along the travel's direction. */
const alongTravel = (travel: readonly number[], p: readonly number[]): number => { const far = Math.hypot(travel[0], travel[2]); return far === 0 ? 0 : (p[0] * travel[0] + p[2] * travel[2]) / far; };
/** Half of a box's depth along the way a thing travels (a box that is not turned). */
const halfAlong = (travel: readonly number[], size: readonly number[]): number => { const far = Math.hypot(travel[0], travel[2]); return far === 0 ? 0 : (Math.abs(travel[0]) * size[0] + Math.abs(travel[2]) * size[2]) / (2 * far); };

/** The one thing of the layout that runs with the boat and stands in no room: the wave. */
function waveOf(world: World): Thing {
  const wave = travellers(world).find((t) => t.inRoom < 0);
  if (!wave) throw new Error('The escape: world/layout.json has no wave that runs with the boat.');
  return wave.thing;
}

/**
 * The wave and the boat when the boat has gone so many metres along its line, each in metres along the wave's
 * travel, seen from above (addendum 009, rule 2: "The boat metres govern"): the wave's front, which stands at the
 * front face of its box at `centre` plus `travel` times the boat's share of its line; and the two ends of the boat,
 * the temple-side one and the far one, with the boat carried along its line without turning, as its entry in
 * world/layout.json has it. `middle` is the middle of the wave's box where it stands then.
 */
export function waveAt(boatM: number, world: World): { frontM: number; nearM: number; farM: number; share: number; middle: Vec3 } {
  const wave = waveOf(world);
  const boat = boatOf(world.sources);
  const travel = wave.solid.travel!;
  const share = boatM / lengthOf(boat.line);
  const c = wave.solid.centre;
  const middle: Vec3 = [c[0] + travel[0] * share, c[1] + travel[1] * share, c[2] + travel[2] * share];
  const by = boatBy({ boatM }, world.sources);
  const boatAt = alongTravel(travel, [boat.solid.centre[0] + by[0], boat.solid.centre[1] + by[1], boat.solid.centre[2] + by[2]]);
  const half = halfAlong(travel, boat.solid.size!);
  return { frontM: alongTravel(travel, middle) + halfAlong(travel, wave.solid.size!), nearM: boatAt - half, farM: boatAt + half, share, middle };
}

/**
 * The wave's three moments that lie behind a boat that has gone so many metres, in their order (addendum 009,
 * rule 8): it is born (the boat has left the flight); its front has reached the boat's temple-side end; it has
 * passed the boat (its front is beyond the boat's far end). Each is a fact of the metres and of no clock.
 */
export function waveMoments(boatM: number, world: World): boolean[] {
  const left = boatM > 0;
  const at = waveAt(boatM, world);
  return [left, left && at.frontM >= at.nearM, left && at.frontM > at.farM];
}

/**
 * The cues of the wave's moments, in their order: the one cue of each row of the walk's table that the boarding
 * sets off and whose cues the walk leaves to this system (`cuesLater`, src/walk/types.ts: "the unit's system
 * gives its cues then, each once"). The ids are the table's; none is written here.
 */
export function waveCues(world: Pick<World, 'sources' | 'table'>): string[] {
  return kept(world.table, 'the cues of the wave', () => {
    const act = boarding(world.sources, world.table).act;
    return allMechanisms(world.table).filter((m) => m.cuesLater && m.setOffBy.includes(act)).flatMap((m) => m.cues ?? []);
  }, world.sources);
}

/**
 * The cues that fall in a tick in which the boat goes from one place on its line to another: the cue of every
 * moment of the wave that lay ahead at the first and lies behind at the second, each with the place it is heard
 * from: the wave's middle where it is born and where it has passed, the boat's temple-side end where the front
 * meets it. A boat that stands gives none, and a moment that lies behind is not given again.
 */
export function waveCuesBetween(wasM: number, boatM: number, world: World): { cue: string; p: Vec3 }[] {
  if (boatM === wasM) return [];
  const [was, now] = [waveMoments(wasM, world), waveMoments(boatM, world)];
  const at = waveAt(boatM, world);
  const boat = boatOf(world.sources);
  const by = boatBy({ boatM }, world.sources);
  const travel = waveOf(world).solid.travel!;
  const far = Math.hypot(travel[0], travel[2]);
  const half = halfAlong(travel, boat.solid.size!);
  const end: Vec3 = [boat.solid.centre[0] + by[0] - (far === 0 ? 0 : (travel[0] / far) * half), boat.solid.centre[1] + by[1], boat.solid.centre[2] + by[2] - (far === 0 ? 0 : (travel[2] / far) * half)];
  const places: Vec3[] = [at.middle, end, at.middle];
  return waveCues(world).flatMap((cue, i) => (i < now.length && !was[i] && now[i] ? [{ cue, p: places[i] }] : []));
}

/** The names, in the sound list, of the two cues of a block that lands: on a floor, and in water. The walk's table finds a cue by its name (addendum 006, rule 10), and so does this. */
const BLOCK_ON_FLOOR = 'Block falls and breaks on the floor';
const BLOCK_INTO_WATER = 'Block falls into water';

/**
 * The cues of a block that lands, by their ids in the sound list: the two of the names above, each a cue of a row
 * of the walk's table whose cues the walk leaves to this system at its own events (`cuesAtEvents`,
 * src/walk/types.ts: "what falls in the escape"; the lead's ruling of Dec 4, 2026, 5:00 AM MT, and note n2440,
 * point 5). The ids are the list's and the table's; none is written here.
 */
export function fallCues(world: Pick<World, 'sources' | 'table'>): { floor: string; water: string } {
  return kept(world.table, 'the cues of a block that lands', () => {
    const left = allMechanisms(world.table).filter((m) => m.cuesAtEvents).flatMap((m) => m.cues ?? []);
    const named = (name: string): string => {
      const cue = world.sources.cues.find((c) => c.name === name);
      if (!cue) throw new Error(`The escape: the sound list has no cue named "${name}", and a block that lands gives it.`);
      if (!left.includes(cue.id)) throw new Error(`The escape: no row of the walk's table leaves "${name}" (${cue.id}) to the unit's system at its own events, and a block that lands gives it.`);
      return cue.id;
    };
    return { floor: named(BLOCK_ON_FLOOR), water: named(BLOCK_INTO_WATER) };
  }, world.sources);
}

/** How high the sheet of a slot stands over a place seen from above: the top of the water there, or nothing where none stands. */
function sheetAt(slot: EscapeSlot, world: World, x: number, z: number): number {
  return Math.max(-Infinity, ...waterOf(slot, world).filter((w) => inside(w.shape, x, z)).map((w) => topOf(w.shape)));
}

/**
 * The cues that fall in a tick in which the blocks go from one share of their fall to another: for each block
 * that was falling, the cue of what it meets, at the place of contact (the walk's table, "Collapse, sinking and
 * the wave": "The world gives the cue of what a block meets, at the place of contact"). Where no water stands over
 * the floor under it, it breaks on the floor in the tick its fall ends, and is heard from where the layout's
 * travel ends. Where water stands over that floor, it falls into the water in the tick it goes from over the sheet
 * to not over it, and is heard from the sheet's top there; it gives no second cue at the floor. A block meets one
 * of the two, once: one that lay fallen before the tick gives none (a slot made at once, a set-back).
 */
export function fallCuesBetween(was: EscapeSlot, now: EscapeSlot, world: World): { cue: string; p: Vec3 }[] {
  if (!was.fallen.some((f) => f < 1)) return [];
  const cues = fallCues(world);
  const given: { cue: string; p: Vec3 }[] = [];
  for (const of of travellers(world)) {
    const i = was.fell.indexOf(of.thing.part);
    if (of.inRoom < 0 || i < 0 || !(was.fallen[i] < 1)) continue;
    const c = of.thing.solid.centre;
    const endYM = c[1] + fallFromM(world, of) + of.thing.solid.travel![1];
    const [x, z] = [c[0] + of.thing.solid.travel![0] * now.fallen[i], c[2] + of.thing.solid.travel![2] * now.fallen[i]];
    const [wasYM, nowYM] = [c[1] + travelBy(was, world, of)[1], c[1] + travelBy(now, world, of)[1]];
    const [sheetWas, sheetNow] = [sheetAt(was, world, x, z), sheetAt(now, world, x, z)];
    // Under the sheet already as the tick began: its cue lies behind.
    if (sheetWas > endYM && wasYM <= sheetWas) continue;
    if (sheetNow > endYM && nowYM <= sheetNow) given.push({ cue: cues.water, p: [x, sheetNow, z] });
    else if (now.fallen[i] >= 1) given.push({ cue: cues.floor, p: [x, endYM, z] });
  }
  return given;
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
 * hole over it (`fallFromM`) and from there by the share of its fall it has made. The wave stands at its place in
 * the layout when the boat leaves the flight, and from then by the layout's travel times the boat's share of its
 * line (addendum 009, rule 2), so that at the end of the boat's line it stands where the layout's travel ends.
 */
export function travelBy(slot: Pick<EscapeSlot, 'boatM' | 'fell' | 'fallen'>, world: World, of: { thing: Thing; inRoom: number }): Vec3 {
  const travel = of.thing.solid.travel!;
  if (of.inRoom >= 0) {
    const share = slot.fallen[slot.fell.indexOf(of.thing.part)] ?? 0;
    return [travel[0] * share, fallFromM(world, of) + travel[1] * share, travel[2] * share];
  }
  const share = slot.boatM / lengthOf(boatOf(world.sources).line);
  return [travel[0] * share, travel[1] * share, travel[2] * share];
}

export const mechanism: Mechanism<EscapeSlot> = {
  rest: (world) => ({ at: world.table.first, water: -1, surfaceYM: 0, alongM: 0, boatM: 0, fell: [], fallen: [], riseMps: 0, ...NO_CLIMB, kept: false }),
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

/** The names in the sound list of the three cues at events (the list's and the table's ids; none is written here). */
const EVENT_CUE_NAMES: Record<EventCue, string> = { shudder: 'Shudder', debris: 'Small debris patters down', roots: 'Roots whip and snap overhead' };

/**
 * The three cues at events by their ids in the sound list, each a cue of the walk's row whose cues the walk
 * leaves to this system at its own events (`cuesAtEvents`, as `fallCues` above reads the two of the blocks).
 */
export function eventCueIds(world: Pick<World, 'sources' | 'table'>): Record<EventCue, string> {
  return kept(world.table, 'the cues at events', () => {
    const left = allMechanisms(world.table).filter((m) => m.cuesAtEvents).flatMap((m) => m.cues ?? []);
    const named = (name: string): string => {
      const cue = world.sources.cues.find((c) => c.name === name);
      if (!cue) throw new Error(`The escape: the sound list has no cue named "${name}", and a run inside the temple gives it.`);
      if (!left.includes(cue.id)) throw new Error(`The escape: no row of the walk's table leaves "${name}" (${cue.id}) to the unit's system at its own events, and a run inside the temple gives it.`);
      return cue.id;
    };
    return { shudder: named(EVENT_CUE_NAMES.shudder), debris: named(EVENT_CUE_NAMES.debris), roots: named(EVENT_CUE_NAMES.roots) };
  }, world.sources);
}

/**
 * The runs of the escape inside the temple: the acts that set off the walk's row marked `cuesAtEvents` ("what
 * falls goes with every run inside the temple, from the altar to the round door") and lead into a room.
 */
export function runActs(world: World): string[] {
  return kept(world.table, 'the runs inside the temple', () => {
    const rows = allMechanisms(world.table).filter((m) => m.cuesAtEvents).flatMap((m) => m.setOffBy);
    const acts = world.table.areas.flatMap((a) => a.acts);
    return [...new Set(rows)].filter((id) => { const row = acts.find((r) => r.id === id); return row !== undefined && roomAt(world, row.to) >= 0; });
  }, world.sources);
}

/**
 * What a run inside the temple owes, from the tick it begins at (the lead's order EC-1 of Dec 14, 2026, rider 2:
 * "one E11, then one E09, then, only where rider 3 allows it, one E10. Each has a tick of its own, later than the
 * tick the run begins, from the seeded random the tree already uses and from numbers in config/showcase.json"):
 * the shudder after its seconds, the small debris after its seconds from the shudder, and, in a room whose made
 * parts hold roots overhead (./overhead.ts), the roots after their seconds from the debris. Five draws of the
 * stream, always in this order, whatever the room: the three waits, the side of the debris, the rattle's number.
 */
export function owedBy(world: World, run: Pick<ActRow, 'id' | 'to'>, atTick: number, stream: Stream): OwedCue[] {
  const numbers = eventCuesOf(world.sources);
  const room = roomAt(world, run.to);
  if (numbers === undefined || room < 0) return [];
  const hz = world.sources.config.clock.tickHz;
  const after = (least: number, most: number): number => Math.max(1, Math.round(stream.range(least, most) * hz));
  const shudder = atTick + after(numbers.shudderLeastSeconds, numbers.shudderMostSeconds);
  const debris = shudder + after(numbers.debrisLeastSeconds, numbers.debrisMostSeconds);
  const roots = debris + after(numbers.rootsLeastSeconds, numbers.rootsMostSeconds);
  const side = stream.next() < 0.5 ? -1 : 1;
  const phase = stream.int(0, 0x7ffffffe);
  const owed = (cue: EventCue, tick: number): OwedCue => ({ cue, run: run.id, room, tick, side, phase });
  const hasRoots = overheadRoots(world.sources, roomsOf(world)[room].area.unit).length > 0;
  return [owed('shudder', shudder), owed('debris', debris), ...(hasRoots ? [owed('roots', roots)] : [])];
}

/** How far it is from one point of the way that is tried for the debris to the next, in metres: a quarter of a metre. */
const DEBRIS_STEP_M = 0.25;

/** Every solid of the layout that fills its box, with its shape seen from above and its underside and top: all but the empty spaces. */
function fullSolids(sources: WalkSources): { shape: Shape; bottom: number; top: number }[] {
  return kept(sources, 'escape/the solids that fill their boxes', () => routeAreas(sources).flatMap((area) => area.solids.filter((s) => s.kind !== KIND.void && s.size !== undefined).map((s) => {
    const shape = walkShape(s);
    const [bottom, top] = shape.kind === 'box' ? [shape.centre[1] - shape.size[1] / 2, shape.centre[1] + shape.size[1] / 2] : [shape.centre[1] - shape.heightM / 2, shape.centre[1] + shape.heightM / 2];
    return { shape, bottom, top };
  })));
}

/** Whether a point lies in a solid of the layout, as the layout places it. */
export const inSolid = (sources: WalkSources, p: readonly number[]): boolean => fullSolids(sources).some((s) => p[1] >= s.bottom && p[1] <= s.top && inside(s.shape, p[0], p[2]));

/** Whether a solid of the layout stands within so many metres of a point, seen from above, between two heights: one that only meets a height from under or from over stands in neither. */
export const solidNear = (sources: WalkSources, x: number, z: number, withinM: number, lowYM: number, highYM: number): boolean => fullSolids(sources).some((s) => s.top > lowYM + 1e-6 && s.bottom < highYM - 1e-6 && gapTo(s.shape, x, z) <= withinM);

/** Whether a point lies inside the temple: within the box of a room of the escape, and on no side of it. */
export const inTemple = (world: World, p: readonly number[]): boolean => roomsOf(world).some((r) => { const b = boundsOf(r.area); return [0, 1, 2].every((k) => p[k] > b.min[k] && p[k] < b.max[k]); });

/** Where the temple ends along the way out: the end of the last room's stretch, the last point of the way inside it. */
export const templeEndM = (world: World): number => { const rooms = roomsOf(world); return rooms.length === 0 ? 0 : rooms[rooms.length - 1].endM; };

/**
 * The place the small debris (E09) is heard from at the tick of its event, or nothing where there is none (the
 * lead's ruling EC-3, points 3 (a) and U5): beside the way and never over it. The point of the way out
 * `debrisAheadM` ahead of the walker (of the room's point, where he stands behind it), held back to the last
 * point of the way inside the temple; `debrisOverM` over the way's floor there; and off the way's line by
 * `debrisBesideM`, to the side the run drew, or to the other where the first is not free. A place is free where
 * it lies inside the temple, in no solid of the layout, no nearer to any stretch of the way's line than
 * `debrisBesideM`, and at least a body's width from the walker's feet, seen from above. Where the first point is
 * not free on either side, the next point ahead is tried, a quarter of a metre on, as far as the temple's end;
 * then the points back toward the walker, never behind him. With no free place the cue is not given.
 */
export function debrisPlace(world: World, room: number, feet: readonly number[], side: number): Vec3 | null {
  const numbers = eventCuesOf(world.sources);
  const of = roomsOf(world)[room];
  if (numbers === undefined || of === undefined) return null;
  const way = wayOut(world.sources);
  const body = world.sources.config.walk.bodyWidthM;
  const fromM = Math.max(alongOf(way, feet), alongOf(way, of.point));
  const endM = templeEndM(world);
  const firstM = Math.min(fromM + numbers.debrisAheadM, endM);
  const tried: number[] = [];
  for (let m = firstM; m <= endM + 1e-9; m += DEBRIS_STEP_M) tried.push(Math.min(m, endM));
  for (let m = firstM - DEBRIS_STEP_M; m >= fromM - 1e-9; m -= DEBRIS_STEP_M) tried.push(m);
  for (const m of tried) {
    const on = pointAlong(way, m);
    const [a, b] = [pointAlong(way, Math.max(0, m - 1e-3)), pointAlong(way, m + 1e-3)];
    const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (!(length > 0)) continue;
    // Across the way's line, seen from above: to the left of the way he goes for one side, to the right for the other.
    const across = [-(b[2] - a[2]) / length, (b[0] - a[0]) / length];
    for (const to of [side, -side]) {
      const p: Vec3 = [on[0] + across[0] * to * numbers.debrisBesideM, on[1] + numbers.debrisOverM, on[2] + across[1] * to * numbers.debrisBesideM];
      if (!inTemple(world, p) || inSolid(world.sources, p)) continue;
      if (fromWay(way, p[0], p[2]) < numbers.debrisBesideM - 1e-9) continue;
      if (Math.hypot(p[0] - feet[0], p[2] - feet[2]) < body) continue;
      return p;
    }
  }
  return null;
}

/**
 * The place the roots overhead (E10) are heard from at the tick of their event: the middle of the underside of
 * the box of such a root of the room (./overhead.ts), the first one ahead of the walker along the way out (of the room's point,
 * where he stands behind it), or the last one behind him where none lies ahead. Nothing in a room with none.
 */
export function rootsPlace(world: World, room: number, feet: readonly number[]): Vec3 | null {
  return rootsAt(world, room, feet)?.p ?? null;
}

/** The one root overhead that the roots' cue (E10) is given at, with the cue's place at it (`rootsPlace`). Nothing in a room with none. */
export function rootsAt(world: World, room: number, feet: readonly number[]): { root: OverheadRoot; p: Vec3 } | null {
  const of = roomsOf(world)[room];
  if (of === undefined) return null;
  const way = wayOut(world.sources);
  const fromM = Math.max(alongOf(way, feet), alongOf(way, of.point));
  const roots = overheadRoots(world.sources, of.area.unit).map((r) => { const p: Vec3 = [(r.min[0] + r.max[0]) / 2, r.min[1], (r.min[2] + r.max[2]) / 2]; return { root: r, p, m: alongOf(way, p) }; }).sort((x, y) => x.m - y.m);
  if (roots.length === 0) return null;
  const at = roots.find((r) => r.m >= fromM) ?? roots[roots.length - 1];
  return { root: at.root, p: at.p };
}

/**
 * The slot with what it owes and its last shudder written in, each without its key while it says nothing; and
 * with the marks of its bursts of grit (./grit.ts), none where none is named: a slot put back bears none.
 * The mark of its last whip of a root is written in the same way, and is gone where none is named.
 */
export function withEventCues(slot: EscapeSlot, owed: readonly OwedCue[], shook: Shook | undefined, grits: readonly Grit[] = [], whipped?: Whipped): EscapeSlot {
  return withWhipped(withOwedAndShook(slot, owed, shook, grits), whipped);
}

function withOwedAndShook(slot: EscapeSlot, owed: readonly OwedCue[], shook: Shook | undefined, grits: readonly Grit[]): EscapeSlot {
  const sameOwed = (slot.owed ?? []).length === owed.length && owed.every((o, i) => o === slot.owed![i]);
  const sameShook = slot.shook === shook || (slot.shook !== undefined && shook !== undefined && slot.shook.tick === shook.tick && slot.shook.unit === shook.unit && slot.shook.phase === shook.phase);
  if (sameOwed && sameShook) return withGritMarks(slot, grits);
  const { owed: _owed, shook: _shook, ...rest } = slot;
  return withGritMarks({ ...rest, ...(owed.length > 0 ? { owed: owed.map((o) => ({ ...o })) } : {}), ...(shook ? { shook: { tick: shook.tick, unit: shook.unit, phase: shook.phase } } : {}) }, grits);
}

/**
 * The cues at events in one tick (the lead's orders EC-1, riders 1 to 4, and EC-3, point 3, of Dec 14, 2026).
 * `taken` are the rows of the table the walk took since the tick before; `landed` says that a cue of a block was
 * given in this tick. A run among the rows owes its cues from this tick on (`owedBy`), each due at a later tick:
 * none is given at the tick a run begins. What the runs of another room owed is dropped: the slot keeps only what
 * the room of its state owes, so nothing is given for a room he has left, by a run of another room or through the
 * round door (point 3 (b)). Of what is due, one cue is given in a tick, the earliest first, and none in a tick a
 * block lands in: no two cues of the walk's row of what falls share a tick, and a cue that waits is given at the
 * next free tick. The shudder has no place; the debris and the roots are given at their places as the tick has
 * the walker (`debrisPlace`, `rootsPlace`), and one that has no place is not given, takes no tick and is told in
 * `without`. The last shudder is kept for as long as its rattle lasts, for the rooms' folders to read
 * (./shudder.ts). Nothing of the walker is changed, and nothing of the water, the blocks or the boat.
 * With the small debris a burst of grit begins at its place (./grit.ts; the lead's order EC-4, point 3): its mark
 * is kept while the burst is handed, with the height it ends at as the tick has the water and with the part of its
 * square that is free of the layout's solids; a run of another room and the round door passed take the mark away,
 * and a set-back takes every one. Where the walker stands ends no burst: the rooms leave out the grains near his eyes.
 * With the roots overhead the one root the cue is given at is marked (`whipped`), where it may rattle, and kept for
 * as long as its rattle lasts, for its room's folder to read (./shudder.ts; the lead's ruling EC-6, point 6).
 */
export function eventCuesNext(slot: EscapeSlot, taken: readonly Pick<ActRow, 'id' | 'to'>[], tick: { tick: number; world: World; walker: { feet: readonly number[] }; stream(part?: string): Stream }, landed: boolean): { slot: EscapeSlot; give: { cue: string; p?: Vec3; owed: OwedCue }[]; dropped: OwedCue[]; without: OwedCue[] } {
  const world = tick.world;
  const numbers = eventCuesOf(world.sources);
  if (numbers === undefined) return { slot: withEventCues(slot, [], undefined), give: [], dropped: [], without: [] };
  const runs = runActs(world);
  let owed: OwedCue[] = slot.owed ?? [];
  for (const row of taken) if (runs.includes(row.id)) owed = [...owed, ...owedBy(world, row, tick.tick, tick.stream(`cues at events/${row.id}`))];
  const room = roomAt(world, slot.at);
  const dropped = owed.filter((o) => o.room !== room);
  if (dropped.length > 0) owed = owed.filter((o) => o.room === room);
  const hz = world.sources.config.clock.tickHz;
  let shook = slot.shook !== undefined && tick.tick - slot.shook.tick > rattleTicks(numbers, hz) ? undefined : slot.shook;
  let whipped = slot.whipped !== undefined && tick.tick - slot.whipped.tick > rattleTicks(numbers, hz) ? undefined : slot.whipped;
  const give: { cue: string; p?: Vec3; owed: OwedCue }[] = [];
  const without: OwedCue[] = [];
  while (!landed && give.length === 0) {
    // The earliest of what is due; of two due at one tick, the one owed longer.
    let first = -1;
    for (let i = 0; i < owed.length; i += 1) if (owed[i].tick <= tick.tick && (first < 0 || owed[i].tick < owed[first].tick)) first = i;
    if (first < 0) break;
    const due = owed[first];
    owed = owed.filter((_o, i) => i !== first);
    const ids = eventCueIds(world);
    if (due.cue === 'shudder') {
      give.push({ cue: ids.shudder, owed: due });
      shook = { tick: tick.tick, unit: roomsOf(world)[due.room].area.unit, phase: due.phase };
    } else {
      const at = due.cue === 'roots' ? rootsAt(world, due.room, tick.walker.feet) : null;
      const p = due.cue === 'debris' ? debrisPlace(world, due.room, tick.walker.feet, due.side) : (at?.p ?? null);
      if (p) give.push({ cue: ids[due.cue], p, owed: due });
      else without.push(due);
      // The whip is heard and not seen: the one root it is given at rattles from this tick, where it may (`mayRattle`).
      if (at && mayRattle(world.sources, at.root, numbers)) whipped = { tick: tick.tick, unit: at.root.unit, part: at.root.part, phase: due.phase };
    }
  }
  // The grit: a burst at each place the small debris is given from in this tick, seeded by the draw of its run; it ends at the floor of the way there, or at the sheet where that stands higher.
  const grits = gritMarksNext(gritOf(world.sources), gritsOf(slot), { tick: tick.tick, tickHz: hz, unit: roomsOf(world)[room]?.area.unit, bodyWidthM: world.sources.config.walk.bodyWidthM, besideM: numbers.debrisBesideM },
    give.flatMap((g) => (g.owed.cue === 'debris' && g.p ? [{ p: g.p, seed: g.owed.phase }] : [])), (p) => Math.max(p[1] - numbers.debrisOverM, sheetAt(slot, world, p[0], p[2])), (x, z, withinM, lowYM, highYM) => solidNear(world.sources, x, z, withinM, lowYM, highYM));
  return { slot: withEventCues(slot, owed, shook, grits, whipped), give, dropped, without };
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
function walked(slot: EscapeSlot, world: World, at: string, taken?: ActRow[]): EscapeSlot {
  if (slot.at === at) return slot;
  let next = slot;
  for (const row of rowsBetween(world.table, slot.at, at)) { next = { ...mechanism.on({ ...next, at: row.from }, row, world), at: row.to }; taken?.push(row); }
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
  permitsGoing(slot, act, world) {
    // The last look back starts After. Let the wave pass and the temple settle on a prior tick (addendum 009, rule 8).
    if (act.to !== world.table.last || act.from !== boarding(world.sources, world.table).carried[0]) return true;
    return slot.sink !== undefined && slot.sink.downM >= sinkingOf(world).settledM && waveMoments(slot.boatM, world)[2];
  },
  step(before, tick) {
    const world = tick.world;
    // The rows of the table that the walk took since the tick before, as they are taken: a run among them owes its cues at events (`eventCuesNext`).
    const taken: ActRow[] = [];
    let slot = walked(before, world, tick.table().at, taken);
    report(tick, reachOf(slot, world), (_reach, row) => {
      const next = mechanism.on(slot, row, world);
      slot = { ...next, at: row.to };
      // Only a successful boarding, never the replay of a row by a preset.
      if (!slot.fireflies && row.id === boarding(world.sources, world.table).act) {
        slot = { ...slot, fireflies: { born: tick.tick, seed: tick.seed } };
      }
    });
    slot = walked(slot, world, tick.table().at, taken);
    // The sheet kept since he went through the gap is drawn no more once the round door is shut for good; the door
    // is the gate's, read as it stood a tick ago (and a world with no gate has no door to see it through).
    if (slot.kept) {
      const door = tick.before.slots[GATE] as GateSlot | undefined;
      if (door === undefined || doorState(door, world).stands === SHUT_FOR_GOOD) slot = { ...slot, kept: false, water: -1, surfaceYM: 0 };
    }
    const at = tick.table().at;
    const alongM = alongOf(wayOut(world.sources), tick.walker.feet);
    // Whose move the water counts (the lead's rulings EC-32, EC-42, EC-43 and EC-45 of Dec 15, 2026). THE ONE RULE: in
    // every tick his own move is his feet less the move his head made inside the rig in that tick; those moves are summed
    // along the way out while a room's water stands, and the water holds for him only in a tick with a push and only for
    // what takes that sum past its farthest, what he owes being never above OWED_BOUND_M (the farthest, below).
    // The head's move inside the rig is read from the walk's own two places of the head in the rig (src/walk/state.ts):
    // the one before, turned by this tick's turn, and the one now. A real step and a lean are the same move of the head
    // inside the rig and earn no time from the water; where a wall takes a lean, his feet stay and the sum moves by the
    // lean, back at a wall ahead of him and forward at a wall behind him.
    // The opening this shuts (one who lets go, leans his head forward into a wall and pushes again) is MEASURED shut at
    // one wall alone, the pier beside the stair top (./farthest.test.ts, four lean walkers), and claimed at no other.
    // `alongM`, the place under his head, stays what the slot keeps and where the floor ahead of his eyes is read.
    // The corner's clause (the lead's ruling VD-56 of Dec 15, 2026; it adds to his own gain and takes nothing from the
    // rulings above): on a corner's outer side the way along stands for every move, so there, and only there, his own
    // move about the corner (`aboutM`, `aboutCorner` in ./way.ts) is his gain as the water sums it: in the sense of the
    // turn a gain, the other way a loss, standing none. The way along itself is as it was for floors, cues, shudder and sinking.
    const [was, now] = [tick.before.walker, tick.walker];
    const [wasX, wasZ] = turned(was.feet[0] - was.rig.p[0], was.feet[2] - was.rig.p[2], tick.inputs.turnDeg);
    const [nowX, nowZ] = [now.feet[0] - now.rig.p[0], now.feet[2] - now.rig.p[2]];
    const pushes = tick.inputs.move.forward !== 0 || tick.inputs.move.right !== 0;
    const own = [now.feet[0] - (nowX - wasX), now.feet[1], now.feet[2] - (nowZ - wasZ)];
    const aboutM = aboutCorner(wayOut(world.sources), was.feet, own);
    const ownM = pushes ? alongOf(wayOut(world.sources), own) + aboutM : alongOf(wayOut(world.sources), was.feet);
    const room = roomsOf(world)[slot.water];
    // The farthest (the lead's rulings EC-42, EC-43 and EC-45 of Dec 15, 2026). While a room's water stands, his own
    // moves along the way out are summed with their sign (`sumGainM`: in every tick, with a push or without, his feet
    // less the move of his head in the rig), and a tick with a push has a gain only by what takes that sum past its
    // farthest. Kept as one number, what he owes (`owedM`): the farthest less the sum, never below none and never above
    // OWED_BOUND_M. The sum runs in every tick in which a room's water stands, whether that water rises, climbs by its
    // ease or is held by the stand after a set-back. It begins anew at none where no room's water stands (before the
    // escape and outside, and behind the round door while the sheet is kept), where the room's water changes, at a
    // set-back (`putBack`) and at rest. The slot holds the number only where it is above none, so that the slot of one
    // who owes nothing reads as it did before the rule. On a corner's outer side his move about the corner is summed
    // with his move along the way (`aboutM`, the lead's ruling VD-56 of Dec 15, 2026); the bound and the rest stand as written.
    // Known and accepted (the lead's ruling EC-45, point 6), three things. A wall at his back that takes his lean or his
    // step back is a gain with no push: it holds no water in that tick, yet it pays what he owes, so one who paces more
    // than the bound between a wall ahead and a wall behind earns his whole span. The first push at a wall counts whole,
    // since nothing is owed yet: once at a wall, and once more each time the sum is set to none. And the slow walker who
    // lets go of the stick may carry a number under 0.0005 m for a few ticks, with no change of any count.
    const waterStands = room !== undefined && !slot.kept;
    const owedWasM = waterStands && before.water === slot.water && !before.kept ? slot.owedM ?? 0 : 0;
    const ownGainM = ownM - slot.alongM;
    const overM = Math.max(0, ownGainM - owedWasM);
    // The water is handed nothing in a tick with no push (`ownGainM` is none there); the sum takes that tick as it takes any other.
    const sumGainM = alongOf(wayOut(world.sources), own) + aboutM - slot.alongM;
    const owedM = waterStands ? Math.min(OWED_BOUND_M, Math.max(0, owedWasM - sumGainM)) : 0;
    // The water rises wherever it can get him: in the states of the row's obstacle, and in the state he is put back to, where he may wait (the lead's ruling of Dec 3, 2026, 9:00 AM MT).
    // While the sheet climbs to the room's floor it goes by the ease of its climb and by no walker; from there it
    // rises as walk's rule has it, at the rate set when he came in.
    // In a tick in which the stand after a set-back holds him (the walk's own test, src/walk/state.ts: a flash that runs, or
    // WalkerPart.stands, read from the state before the step) the water is not stepped at all: it keeps its level and the
    // count of its climb, whatever set him back, and rises again in the first tick the walk holds him no more. The stand
    // is not his choice (the lead's rulings EC-22, EC-25 and EC-27 of Dec 14, 2026).
    const stood = tick.before.walker.flashTicks > 0 || tick.before.walker.stands !== undefined;
    const rises = !slot.kept && room !== undefined && risesAt(room, at) && !stood;
    const climbedTicks = rises && climbing(slot) ? slot.climbedTicks + 1 : slot.climbedTicks;
    const surfaceYM = !rises ? slot.surfaceYM
      : climbing(slot) ? Math.max(slot.surfaceYM, slot.climbFromYM + (slot.climbToYM - slot.climbFromYM) * eased(climbedTicks / slot.climbTicks))
      : waterNext(world, slot.surfaceYM, tick.walker.head.p[1], overM, slot.riseMps, eyesAhead(world, room, alongM, tick.walker.head.p[1] - tick.walker.feet[1]));
    const length = lengthOf(boatOf(world.sources).line);
    const boatM = boarding(world.sources, world.table).carried.includes(at) ? Math.min(length, slot.boatM + buildOf(world.sources).boatSpeedMps * world.tickSeconds) : slot.boatM;
    // The wave goes by the boat's metres: the cue of each of its moments falls in the tick the boat carries him past it, once (addendum 009, rule 8).
    for (const given of waveCuesBetween(slot.boatM, boatM, world)) tick.cue(given.cue, given.p);
    // A block falls by the tick, in the seconds the config gives the fall.
    const perTick = world.tickSeconds / buildOf(world.sources).blockFallSeconds;
    const fallen = slot.fallen.some((f) => f < 1) ? slot.fallen.map((f) => (f + perTick >= 1 - 1e-9 ? 1 : f + perTick)) : slot.fallen;
    const { owedM: _owedWas, ...bare } = slot;
    const next: EscapeSlot = { ...bare, surfaceYM, climbedTicks, alongM, boatM, fallen, ...(owedM > 0 ? { owedM } : {}) };
    // What a block meets: its cue falls in the tick it lands, from the place of contact, once (the walk's row marked `cuesAtEvents`).
    const landed = fallCuesBetween(slot, next, world);
    for (const given of landed) tick.cue(given.cue, given.p);
    // The shudder, the small debris and the roots overhead: each at a tick of its own after the tick its run began, never in a tick a block lands in (`eventCuesNext`).
    const events = eventCuesNext(next, taken, tick, landed.length > 0);
    for (const given of events.give) tick.cue(given.cue, given.p);
    return sunkAtTick(events.slot, before, tick);
  },
  moving(slot, _tick, world) {
    // No floor of the boat, and no step onto it, stands at the foot of the flight before the boat has come there.
    // While the round door follows the walker to its last gap, the side that steers him into the gap stands before it (`gapSteer`).
    const steer = slot.at === shutRows(world).follows ? gapSteer(world) : null;
    // To a walker at the side's near end or past it: the round end first and the ended side behind it (`gapSteerEnd`).
    const end = steer ? gapSteerEnd(world) : null;
    const shapes = !steer ? [] : end && slot.alongM >= end.fromM ? end.parts : [steer];
    if (!boatLeftLanding(slot, world)) return { shapes, waters: waterOf(slot, world), floors: [] };
    const step = slot.boatM === 0 ? stepOn(world) : null;
    return { shapes, waters: waterOf(slot, world), floors: step ? [boatFloor(slot, world.sources), step] : [boatFloor(slot, world.sources)] };
  },
  // After a set-back the room's water starts again from its own height, at once: the set-back stands behind the flash.
  // There it stays for as long as the stand after the set-back holds him (`stood`, in the step above), and it rises from
  // the first tick after that stand, slower than at the try before where that try was in the same room (`riseAfterSetBack`).
  putBack(slot, back) {
    // What he owed the water (`owedM`) is dropped: the room's water begins anew for him, and so does the farthest.
    const { owedM: _owedWas, ...went } = follow(mechanism, slot, back.world, back.row.to);
    // A sheet kept at the round door is behind the flash: the state he is put back to says which water stands.
    const next = went.kept ? { ...went, kept: false, water: roomAt(back.world, back.row.to), surfaceYM: 0 } : went;
    const room = roomsOf(back.world)[next.water];
    // What the runs before the set-back still owed is dropped, and the shudder's mark with it: the next run of the room owes its own.
    return withEventCues({ ...next, surfaceYM: room ? room.fromYM : next.surfaceYM, riseMps: room ? riseAfterSetBack(back.world, room, !slot.kept && slot.water === next.water ? slot.riseMps : undefined) : next.riseMps, ...NO_CLIMB, alongM: alongOf(wayOut(back.world.sources), back.walker.feet), fallen: next.fallen.map(() => 1) }, [], undefined);
  },
};
