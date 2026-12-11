// The escape lists (kit/05-ARCHITECTURE.md, the escape's lists; kit/08-BUILD-ORDER.md, Phase 4, step 2): "three
// scripted walkers in each room of the escape. One stops: he is caught and set back to that room's point. One
// turns back: he is caught and set back to that room's point. One keeps moving toward the way out at a quarter
// of `walk.walkSpeedMps`, or a quarter of `walk.wadeSpeedMps` where he is in water: he is never caught and never
// shut in. For each doorway between two rooms of the escape (three here), one list passes the point of the room
// beyond it, turns back past that point into the room behind and stops there: he is caught and set back to the
// point he had passed". "At the round door, scripted walkers reach the end of the corridor's walls (z -1.0) at
// places 0.1 m apart across its width and, from there, head for the middle of the last gap: every one gets
// through, and none comes to a stop." The quarter and 0.1 m are the test's numbers.
// `npm run walk -- --escape` writes these lists and plays each (./run-walk.mjs): its report holds the block
// `escapeList`.
//
// A list is made by code, from the table, the layout's path of the escape, the logged line of the log run
// (./logline.ts) and the world it is played on: the rooms are the set-backs of the escape's causes in
// danger.causes, in their order along the way out; the corridor's walls, the door and its gap are measured from
// the solids the folders hand in. No number of a room is written here.
import type { BoxShape, Shape, World, WorldState } from './contract.ts';
import { INPUT_LIST_FORMAT, type InputList, type ListStep } from './inputs.ts';
import { logRunOf } from './logline.ts';
import { playList, type Played } from './play.ts';
import { longestWaitSeconds } from './setbacklists.ts';
import { makeState, movingOf, setBackPresets, stepState } from './state.ts';
import { actsFrom } from './step.ts';
import { allSetBacks } from './table.ts';
import type { SetBackRow } from './types.ts';

/** The unit whose causes of danger.causes are the rooms of the escape. */
export const ESCAPE_UNIT = 'escape';

/** The test's numbers, in words in the kit: a quarter of the speed, and places 0.1 m apart across the corridor. */
export const ESCAPE_TEST = { quarter: 0.25, apartM: 0.1 } as const;

export type EscapeWalker = 'stops' | 'turns back' | 'keeps moving' | 'doorway' | 'round door';
export const CAUGHT: readonly EscapeWalker[] = ['stops', 'turns back', 'doorway'];

type P2 = [number, number];

const flat = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** How far along a line of places of the plan the place nearest to `p` lies, in metres. */
export function alongOf(line: readonly P2[], p: readonly number[]): number {
  let [best, at, before] = [Infinity, 0, 0];
  for (let i = 0; i + 1 < line.length; i += 1) {
    const [a, b] = [line[i], line[i + 1]];
    const length = flat(a, b);
    const share = length === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (length * length)));
    const far = Math.hypot(p[0] - (a[0] + (b[0] - a[0]) * share), p[1] - (a[1] + (b[1] - a[1]) * share));
    if (far < best) [best, at] = [far, before + share * length];
    before += length;
  }
  return at;
}

/** The place `m` metres along a line of places of the plan. */
export function pointAlong(line: readonly P2[], m: number): P2 {
  let left = Math.max(0, m);
  for (let i = 0; i + 1 < line.length; i += 1) {
    const [a, b] = [line[i], line[i + 1]];
    const length = flat(a, b);
    if (left <= length && length > 0) return [a[0] + ((b[0] - a[0]) * left) / length, a[1] + ((b[1] - a[1]) * left) / length];
    left -= length;
  }
  const end = line[line.length - 1];
  return [end[0], end[1]];
}

/** The places a walker goes by from `fromM` to `toM` along a line, either way: the line's own places between them, and the place at `toM`. */
export function stretchOf(line: readonly P2[], fromM: number, toM: number): P2[] {
  const [lo, hi] = [Math.min(fromM, toM), Math.max(fromM, toM)];
  const between = line.filter((p, i) => { const m = lengthTo(line, i); return m > lo + 1e-9 && m < hi - 1e-9; });
  return [...(toM >= fromM ? between : between.reverse()), pointAlong(line, toM)];
}

const lengthTo = (line: readonly P2[], i: number): number => line.slice(1, i + 1).reduce((sum, p, k) => sum + flat(line[k], p), 0);

export interface EscapeRoom {
  /** The index of the room's cause in danger.causes, its set-back, the preset of its point and how far along the way out the point lies. */
  cause: number;
  row: SetBackRow;
  preset: string;
  atM: number;
}

/** The round door, as it is measured from the solids of the world with the walker at the end of the corridor's walls. */
export interface RoundDoor {
  /** The end of the corridor's walls along the way (z), the middle between them (x) and half the width a body's middle may stand in. */
  endZ: number;
  middleX: number;
  halfM: number;
  /** The last gap: its middle (x), its width, and the door's near and far faces along the way (z). */
  gapX: number;
  gapM: number;
  nearZ: number;
  farZ: number;
  /** +1 where the way out goes toward greater z, else -1. */
  out: number;
  /** The state of the table in which the walker is through the gap. */
  through: string;
}

export interface EscapeWay {
  rooms: EscapeRoom[];
  /** The way out, as places of the plan from the first room's point on: the layout's path, in the log run the logged line turned round on the gap's side, and the line through the gap. */
  points: P2[];
  /** How far along the way the corridor's end, the middle of the gap and the place outside the door lie. */
  endM: number;
  gapAtM: number;
  outM: number;
  door: RoundDoor;
}

const boxes = (shapes: readonly Shape[]): BoxShape[] => shapes.filter((s): s is BoxShape => s.kind === 'box' && s.turnYDeg === 0);
const lowOf = (s: BoxShape, k: number): number => s.centre[k] - s.size[k] / 2;
const highOf = (s: BoxShape, k: number): number => s.centre[k] + s.size[k] / 2;

/**
 * The round door, measured in a state in which the walker stands at the end of the log run's lane: the walls are
 * the solids nearest to him on each side, at the height of his body; the door is the moving solid nearest beyond
 * their end; the last gap is the widest free stretch across the way that the door's edge bounds.
 */
export function roundDoorOf(world: World, state: WorldState, out: number, through: string): RoundDoor {
  const walk = world.sources.config.walk;
  const feet = state.walker.feet;
  const atBody = (s: BoxShape): boolean => lowOf(s, 1) < feet[1] + walk.eyeHeightM && highOf(s, 1) > feet[1];
  const still = boxes(world.ground.solids.map((x) => x.shape)).filter(atBody);
  const beside = still.filter((s) => lowOf(s, 2) <= feet[2] && highOf(s, 2) >= feet[2]);
  const left = beside.filter((s) => highOf(s, 0) <= feet[0]).sort((a, b) => highOf(b, 0) - highOf(a, 0))[0];
  const right = beside.filter((s) => lowOf(s, 0) >= feet[0]).sort((a, b) => lowOf(a, 0) - lowOf(b, 0))[0];
  if (!left || !right) throw new Error('The escape lists: no wall stands on each side of the walker at the end of the log run.');
  const endOf = (s: BoxShape): number => (out > 0 ? highOf(s, 2) : lowOf(s, 2));
  const endZ = out > 0 ? Math.min(endOf(left), endOf(right)) : Math.max(endOf(left), endOf(right));
  const moving = boxes(movingOf(world, state).flatMap((m) => m.moving.shapes).filter((m) => m.solid).map((m) => m.shape)).filter(atBody);
  const door = moving.filter((s) => out * (s.centre[2] - endZ) > 0).sort((a, b) => out * (a.centre[2] - b.centre[2]))[0];
  if (!door) throw new Error('The escape lists: no moving solid stands beyond the end of the corridor\'s walls: the round door is not found.');
  // What stands across the way where the door stands, from side to side; the free stretches between, of which one is bounded by the door.
  const across = [door, ...still.filter((s) => lowOf(s, 2) < highOf(door, 2) && highOf(s, 2) > lowOf(door, 2))].map((s): P2 => [lowOf(s, 0), highOf(s, 0)]).sort((a, b) => a[0] - b[0]);
  const gaps: P2[] = [];
  let reach = across[0][1];
  for (const [lo, hi] of across.slice(1)) { if (lo > reach) gaps.push([reach, lo]); reach = Math.max(reach, hi); }
  const edges = [lowOf(door, 0), highOf(door, 0)];
  const gap = gaps.filter((g) => edges.includes(g[0]) || edges.includes(g[1])).sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))[0];
  if (!gap) throw new Error('The escape lists: the round door leaves no gap beside it.');
  return {
    endZ, middleX: (highOf(left, 0) + lowOf(right, 0)) / 2, halfM: (lowOf(right, 0) - highOf(left, 0)) / 2 - walk.bodyWidthM / 2,
    gapX: (gap[0] + gap[1]) / 2, gapM: gap[1] - gap[0], nearZ: out > 0 ? lowOf(door, 2) : highOf(door, 2), farZ: out > 0 ? highOf(door, 2) : lowOf(door, 2), out, through,
  };
}

const wayKept = new WeakMap<World, EscapeWay>();

/** The rooms of the escape and the way out through them, in a world. It says in words what it cannot find. */
export function escapeWayOf(world: World): EscapeWay {
  const kept = wayKept.get(world);
  if (kept) return kept;
  const sources = world.sources;
  const causes = sources.config.danger.causes;
  const rows = allSetBacks(world.table).filter((r, i, all) => causes[r.cause]?.unit === ESCAPE_UNIT && all.findIndex((x) => x.cause === r.cause) === i);
  if (rows.length === 0) throw new Error(`The escape lists: no set-back of the table has a cause of the unit \`${ESCAPE_UNIT}\` in danger.causes.`);
  const area = sources.layout.areas.find((a) => a.id === rows[0].area);
  if (!area || area.path.length < 2 || rows.some((r) => r.area !== rows[0].area)) throw new Error('The escape lists: the set-backs of the escape do not stand in one area of world/layout.json with a path.');
  const path = area.path.map((s): P2 => [s.p[0], s.p[2]]);
  const presets = setBackPresets(world);
  const presetOf = (row: SetBackRow): string => {
    const found = presets.find((p) => p.row.id === row.id && p.row.to === row.to);
    if (!found) throw new Error(`The escape lists: no preset stands at \`${row.to}\`.`);
    return found.name;
  };
  const ordered = [...rows].sort((a, b) => alongOf(path, [a.point[0], a.point[2]]) - alongOf(path, [b.point[0], b.point[2]]));
  const last = ordered[ordered.length - 1];
  const through = actsFrom(world.table, last.obstacle[0]).find((a) => a.by === 'walker' && !ordered.some((r) => r.to === a.to || r.obstacle.includes(a.to)))?.to;
  if (through === undefined) throw new Error('The escape lists: the table has no way on from the last room of the escape.');

  // In the log run the logs hang dead on the axis: the way is the logged line of the way in, turned round.
  const run = logRunOf(sources);
  const nearEnd = Math.max(...run.logs.map((l) => l.centre[2] + (l.length ?? 0) / 2));
  const before = path.findIndex((p, i) => i + 1 < path.length && p[1] < run.farSideZ && path[i + 1][1] > nearEnd);
  if (before < 0) throw new Error('The escape lists: the path of the escape in world/layout.json does not go through the log run.');
  const turned = [...run.line].reverse();
  const out = Math.sign(turned[turned.length - 1][1] - turned[0][1]) || 1;
  // The door is measured with the walker at the end of that line, on the line's own side; then the line is laid on the gap's side.
  const lastPoint: P2 = [last.point[0], last.point[2]];
  const atEnd = playList(world, { format: INPUT_LIST_FORMAT, preset: presetOf(last), steps: turned.map((p) => ({ do: 'walk to' as const, p })) });
  if (atEnd.steps.some((s) => s.end !== 'done')) throw new Error('The escape lists: a walker does not come down the log run along its logged line turned round.');
  const first = roundDoorOf(world, atEnd.state, out, through);
  const side = Math.sign(first.gapX - first.middleX) || 1;
  const lane = turned.map(([x, z]): P2 => [first.middleX + side * Math.abs(x - first.middleX), z]);
  // And once more from before the gap, on its side, where the door has followed him to its last gap.
  const body = sources.config.walk.bodyWidthM;
  const nearer = playList(world, { format: INPUT_LIST_FORMAT, preset: presetOf(last), steps: [...lane, [lane[lane.length - 1][0], first.endZ] as P2].map((p) => ({ do: 'walk to' as const, p })) });
  const door = roundDoorOf(world, nearer.state, out, through);
  const gapAt: P2 = [door.gapX, (door.nearZ + door.farZ) / 2];
  const outside: P2 = [door.gapX, door.farZ + out * body];
  const after = path.slice(before + 1).filter((p) => out * (p[1] - outside[1]) > body);
  const points: P2[] = [...path.slice(0, before + 1), ...lane, [lane[lane.length - 1][0], door.endZ], gapAt, outside, ...after];
  const from = alongOf(points, [ordered[0].point[0], ordered[0].point[2]]);
  const way: EscapeWay = {
    rooms: ordered.map((row) => ({ cause: row.cause, row, preset: presetOf(row), atM: alongOf(points, [row.point[0], row.point[2]]) - from })),
    points: stretchOfWhole(points, from),
    endM: 0, gapAtM: 0, outM: 0, door,
  };
  way.rooms.forEach((r) => { r.atM = alongOf(way.points, [r.row.point[0], r.row.point[2]]); });
  way.endM = alongOf(way.points, [lane[lane.length - 1][0], door.endZ]);
  way.gapAtM = alongOf(way.points, gapAt);
  way.outM = alongOf(way.points, outside);
  if (!(alongOf(way.points, lastPoint) < way.endM)) throw new Error('The escape lists: the last room\'s point does not lie before the end of the corridor on the way out.');
  wayKept.set(world, way);
  return way;
}

/** A line from `fromM` along it to its end. */
const stretchOfWhole = (line: readonly P2[], fromM: number): P2[] => [pointAlong(line, fromM), ...line.filter((_, i) => lengthTo(line, i) > fromM + 1e-9)];

export interface EscapeList {
  walker: EscapeWalker;
  /** The room: the index of its cause in danger.causes. For a doorway, the room beyond it, whose point he passes. Not at the round door. */
  room?: number;
  /** At the round door: the place's number across the corridor's width, from 0, and how far from the middle between the walls it lies (m). */
  place?: number;
  offsetM?: number;
  /** For a walker who keeps moving: the share of the speed the config gives for where he is. */
  share?: number;
  /** The step of the list with which he turns back (turns back, doorway). */
  turnStep?: number;
  /** The states he should have stood in, in this order, and for a caught walker the state his set-back returns him to. */
  shouldStandIn: string[];
  shouldEndIn?: string;
  /** The name of the list's file, without its ending. */
  name: string;
  list: InputList;
}

const walkTo = (points: readonly P2[], share?: number): ListStep[] => points.map((p) => (share === undefined ? { do: 'walk to' as const, p } : { do: 'walk to' as const, p, share }));

/** A list that should end with a set-back: played once, it ends with the step in which the set-back came, a wait as long as it took. */
function cutAtSetBack(world: World, list: InputList): InputList {
  const played = playList(world, list, true);
  if (!played.events.some((e) => e.kind === 'setBack')) return list;
  const n = played.steps.length;
  const steps = list.steps.slice(0, n);
  if (steps[n - 1].do === 'wait') steps[n - 1] = { do: 'wait', seconds: played.steps[n - 1].ticks / world.sources.config.clock.tickHz };
  return { ...list, steps };
}

const roomWords = (world: World, room: EscapeRoom): string => `cause ${room.cause} of danger.causes (${room.row.what})`;

/** Where the stretch of a room ends on the way out: at the point of the room beyond it, or for the last room outside the door. */
const endOfRoom = (way: EscapeWay, i: number): number => (i + 1 < way.rooms.length ? way.rooms[i + 1].atM : way.outM);
/** The middle of a room's stretch inside its walls. */
const middleOf = (way: EscapeWay, i: number): number => (way.rooms[i].atM + (i + 1 < way.rooms.length ? way.rooms[i + 1].atM : way.endM)) / 2;

/** The three lists of one room: he stops, he turns back, he keeps moving at a quarter of his speed. */
export function roomLists(world: World, way: EscapeWay, i: number): EscapeList[] {
  const room = way.rooms[i];
  const longest = longestWaitSeconds(world, room.row);
  const into = stretchOf(way.points, room.atM, middleOf(way, i));
  const base = { format: INPUT_LIST_FORMAT, preset: room.preset } as const;
  const stops: EscapeList = {
    walker: 'stops', room: room.cause, shouldStandIn: [room.row.obstacle[0]], shouldEndIn: room.row.to, name: `escape-${room.cause}-stops`,
    list: cutAtSetBack(world, { ...base, what: `Escape list, a walker who stops, in the room of ${roomWords(world, room)}. From the preset of \`${room.row.to}\`, on the room's point, he walks on along the way out to the middle of the room's stretch and stands until the water takes him. It should end in \`${room.row.to}\`.`, steps: [...walkTo(into), { do: 'wait', seconds: longest }] }),
  };
  const back = stretchOf(way.points, middleOf(way, i), room.atM);
  const turns: EscapeList = {
    walker: 'turns back', room: room.cause, turnStep: into.length, shouldStandIn: [room.row.obstacle[0]], shouldEndIn: room.row.to, name: `escape-${room.cause}-turns-back`,
    list: cutAtSetBack(world, { ...base, what: `Escape list, a walker who turns back, in the room of ${roomWords(world, room)}. From the preset of \`${room.row.to}\`, on the room's point, he walks on along the way out to the middle of the room's stretch, turns back and walks back to the room's point, where he stands if the water has not taken him. It should end in \`${room.row.to}\`.`, steps: [...walkTo(into), ...walkTo(back), { do: 'wait', seconds: longest }] }),
  };
  const next = way.rooms[i + 1];
  const moves: EscapeList = {
    walker: 'keeps moving', room: room.cause, share: ESCAPE_TEST.quarter, shouldStandIn: [room.row.obstacle[0], next ? next.row.to : way.door.through], name: `escape-${room.cause}-keeps-moving`,
    list: { ...base, what: `Escape list, a walker who keeps moving, in the room of ${roomWords(world, room)}. From the preset of \`${room.row.to}\`, on the room's point, he walks along the way out at a quarter of the speed the config gives for where he is, ${next ? `to the point of the room beyond it: he should come into \`${next.row.to}\`` : `through the last gap of the round door: he should come into \`${way.door.through}\``} and no water should take him.`, steps: walkTo(stretchOf(way.points, room.atM, endOfRoom(way, i)), ESCAPE_TEST.quarter) },
  };
  return [stops, turns, moves];
}

/**
 * The list of the doorway between room `i` and the room beyond it: he passes that room's point by a body's width,
 * turns back past it by a body's width into the room behind and stops there. He goes out at his speed; where
 * that does not bring him past the point (a door that is not yet down), at the quarter.
 */
export function doorwayList(world: World, way: EscapeWay, i: number): EscapeList {
  const [room, beyond] = [way.rooms[i], way.rooms[i + 1]];
  if (!beyond) throw new Error(`The escape lists: no room lies beyond room ${i} of the escape: there is no doorway.`);
  const body = world.sources.config.walk.bodyWidthM;
  const longest = longestWaitSeconds(world, beyond.row);
  const outTo = stretchOf(way.points, room.atM, beyond.atM + body);
  const back = stretchOf(way.points, beyond.atM + body, beyond.atM - body);
  const made = (share?: number): EscapeList => ({
    walker: 'doorway', room: beyond.cause, turnStep: outTo.length, shouldStandIn: [room.row.obstacle[0], beyond.row.to], shouldEndIn: beyond.row.to, name: `escape-doorway-${beyond.cause}`,
    list: cutAtSetBack(world, {
      format: INPUT_LIST_FORMAT, preset: room.preset,
      what: `Escape list, the doorway into the room of ${roomWords(world, beyond)}. From the preset of \`${room.row.to}\` he walks the way out${share === undefined ? '' : ' at a quarter of his speed'} past the point of the room beyond by a body's width, turns back past that point by a body's width into the room behind and stops there until the water takes him. It should end in \`${beyond.row.to}\`, on the point he had passed.`,
      steps: [...walkTo(outTo, share), ...walkTo(back), { do: 'wait', seconds: longest }],
    }),
  });
  const fast = made();
  const played = playList(world, fast.list);
  const cameBeyond = played.steps.slice(0, outTo.length).every((s) => s.end === 'done') && played.stood.some((s) => s.at === beyond.row.to);
  return cameBeyond ? fast : made(ESCAPE_TEST.quarter);
}

/** The offsets of the places across the corridor's width, from its middle: 0.1 m apart, as far as a body's middle may stand. */
export function placesOf(way: EscapeWay): number[] {
  const most = Math.floor(way.door.halfM / ESCAPE_TEST.apartM + 1e-9);
  return Array.from({ length: 2 * most + 1 }, (_, k) => +((k - most) * ESCAPE_TEST.apartM).toFixed(6));
}

/** The list of one place at the round door: down the log run, to the place at the end of the corridor's walls, and from there for the middle of the last gap and out. */
export function roundDoorList(world: World, way: EscapeWay, place: number): EscapeList {
  const offsets = placesOf(way);
  if (!Number.isInteger(place) || place < 0 || place >= offsets.length) throw new Error(`The escape lists: there is no place ${place} at the round door; the places are 0 to ${offsets.length - 1}.`);
  const offsetM = offsets[place];
  const last = way.rooms[way.rooms.length - 1];
  const door = way.door;
  // Down the log run on the side of his place, along the logged line turned round; the gap's side for the middle.
  const lane = stretchOf(way.points, last.atM, way.endM).slice(0, -1);
  const gapSide = Math.sign(door.gapX - door.middleX) || 1;
  const side = Math.sign(offsetM) || gapSide;
  const down = lane.map(([x, z]): P2 => [door.middleX + side * gapSide * (x - door.middleX), z]);
  const at: P2 = [door.middleX + offsetM, door.endZ];
  const on = stretchOf(way.points, way.endM, way.outM);
  return {
    walker: 'round door', place, offsetM, shouldStandIn: [last.row.obstacle[0], door.through], name: `escape-round-door-${String(place).padStart(String(offsets.length - 1).length, '0')}`,
    list: {
      format: INPUT_LIST_FORMAT, preset: last.preset,
      what: `Escape list, the round door, place ${place} of ${offsets.length}: ${offsetM.toFixed(1)} m from the middle between the corridor's walls. From the preset of \`${last.row.to}\` he walks down the log run to that place at the end of the walls and, from there, heads for the middle of the last gap and out. He should come into \`${door.through}\` without coming to a stop, and no water should take him.`,
      steps: walkTo([...down, at, ...on]),
    },
  };
}

/** Every list of the escape: three for each room, one for each doorway, one for each place at the round door. */
export function escapeLists(world: World): EscapeList[] {
  const way = escapeWayOf(world);
  return [
    ...way.rooms.flatMap((_, i) => roomLists(world, way, i)),
    ...way.rooms.slice(1).map((_, i) => doorwayList(world, way, i)),
    ...placesOf(way).map((_, place) => roundDoorList(world, way, place)),
  ];
}

/** What is held of a played escape list: `npm run walk -- --escape` writes it into the report, as the block `escapeList`, and prints it. */
export interface EscapeVerdict {
  name: string;
  walker: EscapeWalker;
  room?: number;
  place?: number;
  offsetM?: number;
  share?: number;
  setBacks: number;
  /** The tick the first set-back came at, and the step of the list it came in (from 1); null where none came. */
  caughtAtTick: number | null;
  caughtInStep: number | null;
  /** The ticks in which his feet did not move over the floor, and the least they moved over it in a tick (m). */
  standingTicks: number;
  slowestTickM: number;
  /** The first tick in which he moved that little. */
  slowestAtTick: number | null;
  endedIn: string;
  endedAtTick: number;
  verdict: 'PASS' | 'FAIL';
  why: string;
}

/**
 * The ticks of a played list in which the walker's feet did not move over the floor, and the least they moved
 * over it in a tick, in metres: the list's inputs, stepped again.
 */
export function standingOf(world: World, list: InputList, played: Played): { ticks: number; leastM: number; leastAtTick: number | null } {
  let state = makeState(world, list.seed ?? world.sources.config.seed, list.preset);
  let [ticks, leastM, leastAtTick] = [0, Infinity, null as number | null];
  for (const inputs of played.inputs) {
    const next = stepState(world, state, inputs).state;
    const moved = Math.hypot(next.walker.feet[0] - state.walker.feet[0], next.walker.feet[2] - state.walker.feet[2]);
    if (moved === 0) ticks += 1;
    if (moved < leastM) [leastM, leastAtTick] = [moved, next.tick];
    state = next;
  }
  return { ticks, leastM: played.inputs.length === 0 ? 0 : leastM, leastAtTick };
}

/**
 * PASS for a walker who should be caught (stops, turns back, doorway) when one set-back took him, of the room's
 * own cause, at the list's last tick, onto the room's point, after he stood in the states he should have, and,
 * where he turns back, not before he turned. PASS for a walker who should not be caught (keeps moving, round
 * door) when no set-back came, every step was done, nothing was refused, his feet moved in every tick and he
 * stood in the states he should have. A walker who stops and is never caught is a fault, and so is a moving
 * walker who is caught.
 */
export function escapeVerdictOf(world: World, of: EscapeList, played: Played): EscapeVerdict {
  const w = played.state.walker;
  const backs = played.events.filter((e) => e.kind === 'setBack');
  const one = backs[0];
  const firstTick = played.state.tick - played.ticks;
  let [caughtInStep, upTo] = [null as number | null, firstTick];
  if (one) for (let i = 0; i < played.steps.length && caughtInStep === null; i += 1) { upTo += played.steps[i].ticks; if (one.tick <= upTo) caughtInStep = i + 1; }
  const standing = standingOf(world, of.list, played);
  const standingTicks = standing.ticks;
  const faults: string[] = [];
  // The states he should have stood in, in their order, before a set-back took him.
  let from = 0;
  for (const at of of.shouldStandIn) {
    const found = played.stood.findIndex((s, i) => i >= from && s.at === at && (!one || s.tick < one.tick));
    if (found < 0) { faults.push(`he never stood in \`${at}\`${one ? ' before he was set back' : ''}`); break; }
    from = found;
  }
  if (CAUGHT.includes(of.walker)) {
    if (backs.length === 0) faults.push('he was never caught');
    else if (backs.length !== 1) faults.push(`${backs.length} set-backs, not one`);
    if (one && one.kind === 'setBack') {
      if (one.cause !== of.room) faults.push(`a set-back of cause ${one.cause}, not ${of.room}`);
      if (one.tick !== played.state.tick) faults.push(`the set-back came at tick ${one.tick} and the list ended at tick ${played.state.tick}`);
      if (!one.point.every((v, i) => v === w.feet[i])) faults.push(`his feet at [${w.feet.join(', ')}], not on the set-back's point [${one.point.join(', ')}]`);
      if (of.turnStep !== undefined && caughtInStep !== null && caughtInStep <= of.turnStep) faults.push(`he was caught in step ${caughtInStep}, before he turned back (step ${of.turnStep + 1})`);
      if (of.walker === 'stops' && caughtInStep !== null && of.list.steps[caughtInStep - 1]?.do !== 'wait') faults.push(`he was caught in step ${caughtInStep}, before he stood`);
    }
    if (of.shouldEndIn !== undefined && w.table.at !== of.shouldEndIn) faults.push(`it ended in \`${w.table.at}\`, not in \`${of.shouldEndIn}\``);
  } else {
    if (one && one.kind === 'setBack') faults.push(`a moving walker was caught: ${backs.length} set-backs, the first of cause ${one.cause} at tick ${one.tick}`);
    const stopped = played.steps.findIndex((s) => s.end !== 'done');
    if (stopped >= 0) faults.push(`step ${stopped + 1} (${played.steps[stopped].do}) ended ${played.steps[stopped].end}`);
    const refused = played.events.filter((e) => e.kind === 'refused').length;
    if (refused > 0) faults.push(`${refused} refused`);
    if (standingTicks > 0) faults.push(`his feet stood for ${standingTicks} ticks`);
  }
  return {
    name: of.name, walker: of.walker, ...(of.room !== undefined ? { room: of.room } : {}), ...(of.place !== undefined ? { place: of.place, offsetM: of.offsetM } : {}), ...(of.share !== undefined ? { share: of.share } : {}),
    setBacks: backs.length, caughtAtTick: one ? one.tick : null, caughtInStep, standingTicks, slowestTickM: standing.leastM, slowestAtTick: standing.leastAtTick, endedIn: w.table.at, endedAtTick: played.state.tick,
    verdict: faults.length === 0 ? 'PASS' : 'FAIL', why: faults.join('; '),
  };
}

/** What the lists show together. */
export interface EscapeRunVerdict {
  rooms: number;
  doorways: number;
  places: number;
  /** How far apart the places lie across the corridor's width (m). */
  apartM: number;
  verdict: 'PASS' | 'FAIL';
  why: string;
}

/**
 * PASS when every room has its three walkers, every doorway between two rooms its list, the round door a list
 * for every place across the corridor's width, and every list held.
 */
export function escapeRunVerdictOf(way: EscapeWay, held: readonly EscapeVerdict[]): EscapeRunVerdict {
  const faults: string[] = [];
  const good = (v: EscapeVerdict): boolean => v.verdict === 'PASS';
  for (const room of way.rooms) for (const walker of ['stops', 'turns back', 'keeps moving'] as const) {
    if (!held.some((v) => v.walker === walker && v.room === room.cause)) faults.push(`room ${room.cause} has no list of a walker who ${walker}`);
  }
  for (const beyond of way.rooms.slice(1)) if (!held.some((v) => v.walker === 'doorway' && v.room === beyond.cause)) faults.push(`the doorway into room ${beyond.cause} has no list`);
  const places = placesOf(way);
  places.forEach((_, place) => { if (!held.some((v) => v.walker === 'round door' && v.place === place)) faults.push(`place ${place} at the round door has no list`); });
  const failed = held.filter((v) => !good(v));
  if (failed.length > 0) faults.push(`${failed.length} lists did not hold: ${failed.map((v) => `${v.name} (${v.why})`).join('; ')}`);
  return { rooms: way.rooms.length, doorways: way.rooms.length - 1, places: places.length, apartM: ESCAPE_TEST.apartM, verdict: faults.length === 0 ? 'PASS' : 'FAIL', why: faults.join('; ') };
}
