// The alligator as a grey rig: a run of boxes from the nose to the tip of the tail that follows a line through
// the water. It has no legs to plant: it glides. Where it glides, how long it is and where the broken end of the
// boardwalk lies come from world/layout.json; the lines of its `does` and the beats they start on from the walk's
// table; every other number from `creatures.alligator.build` of the config.
//
// The second alligator of the escape is the same rig on a line of its own.
import type { Quat, Vec3, World } from '../../walk/contract.ts';
import type { LayoutSolid } from '../../walk/sources.ts';
import { arrivalOf } from '../../walk/arrival.ts';
import { inside, topOf } from '../../walk/geometry.ts';
import type { BeatRow } from '../../walk/types.ts';
import { add, bodyTurn, distFlat, headingOf, mix3, turned } from '../math.ts';
import { areaOf, beatOf, buildOf, creatureOf, numberOf, numbersOf, routeIndex, stateOfBeat } from '../table.ts';

/** The alligator's key in `creatures` of the config: the name of its system and of its part of the state. */
export const ALLIGATOR = 'alligator';

const fail = (what: string): never => { throw new Error(`The alligator: ${what}`); };

/** The first words of the alligator's lines in `does` of the config, in the order of the route. */
export const ALLIGATOR_DOES = { wake: 'its wake', pass: 'is first seen far off', eyes: 'its eyes shine once more', scatter: 'in the escape two alligators' } as const;
export type AlligatorBeat = keyof typeof ALLIGATOR_DOES;
/** The beats in the order of the route. */
export const BEATS = Object.keys(ALLIGATOR_DOES) as AlligatorBeat[];

/** A line through the water: its corners, and how far along it each corner lies. */
export interface WaterLine { points: Vec3[]; at: number[]; lengthM: number }

/**
 * One animal: which line it is on, how far along it its nose is, and how deep below its gliding height it lies.
 * `gave` is there only while it gives way to a walker (kit/addenda/013, rule 1): the ticks since it last had cause
 * to, 0 while it has. An animal that has never given way, or has come up again, carries no such mark.
 * `wentM` is there only in a tick in which it went on along its line: the metres its nose went in that tick. An
 * animal that lay still in the tick, or lies on another line than the tick before, carries none. It is what the
 * water's surface needs for a wake behind it (`wakeOf`; the lead's ruling n2410, Dec 4, 2026).
 */
export interface Animal { line: number; alongM: number; deepM: number; gave?: number; wentM?: number }

/** The alligator's part of the state. Plain data. `beat` is the last beat begun, -1 before the first. */
export interface AlligatorSlot {
  beat: number;
  animals: Animal[];
  /**
   * Set while the walk's timetable of the arrival lays the animal (src/walk/arrival.ts; kit/addenda/009, rule 6): in
   * a walk that began with the arrival, until it lies afloat at its rest or a later beat begins.
   */
  arrives?: true;
  /**
   * Set while the cues of the beat are still owed: the beat was begun as the state was made (the start of the
   * walk, a preset or a set-back that puts the table in the beat's state), where nothing can be set off. The
   * first step sets them off and the mark is gone.
   */
  owes?: true;
}

export interface AlligatorNumbers {
  unit: string;
  /** Across, high and long, from world/layout.json. */
  size: Vec3;
  /** How far the middle of the body lies above its line. */
  liftM: number;
  /** The lines: the way in first, then the two lines of the escape, then the line of the arrival's crossing. */
  lines: WaterLine[];
  /** Which of the lines the animal of the arrival crosses on, behind the boat (`line_before` of world/layout.json; kit/addenda/009, rule 6). */
  crossLine: number;
  /** How far along the way in its nose lies at its rest: its middle at the layout's `centre` of its solid. */
  restM: number;
  /**
   * The swim in of the arrival (the lead's ruling n2500, Dec 4, 2026; kit/addenda/009, rule 6: "How it comes up is
   * the builder's"): it comes up behind its rest and swims in along the way in, carried straight back past its
   * start. `swimInM` is how far short of its rest its nose is at the tick the walk's timetable has it afloat, the
   * tick of the landing's judged view; `swimInTickM` how far it swims in a tick.
   */
  swimInM: number;
  swimInTickM: number;
  /**
   * The state of the table in which it leaves its rest (creatures.alligator.build.leaveRest), and where that state
   * stands along the route: from there on it glides to the first corner of the way in and waits there for the pass.
   */
  leaveRest: string;
  leaveRestAt: number;
  /** The lines the two animals of the escape move off along, the big one's first. */
  scatterLines: [number, number];
  /** The same two lines in the layout's order (`line`, then `line_2`): the order of the walk's timetable of the two (src/walk/scatter.ts). */
  escapeLines: [number, number];
  /**
   * The unit of the area of the escape's beat in the table: the name of the part of the state in which the metres
   * the boat has gone along its line are kept (`boatM`), by which the walk's timetable lays the two.
   */
  boatUnit: string;
  /** Where along the way in the nose passes the broken end of the boardwalk, and the broken end. */
  passAtM: number;
  brokenEnd: Vec3;
  /** The beats of the table, and how far along the way in each of the first three takes it. */
  beats: Record<AlligatorBeat, BeatRow>;
  states: Record<AlligatorBeat, string>;
  toM: Record<AlligatorBeat, number>;
  /** The length of a tick in seconds. */
  tickSeconds: number;
  glideTickM: number;
  sinkTickM: number;
  /** The giving way (kit/addenda/013, rule 1): how near a walker in the water or on the way down may come before it starts, how far it goes under in a tick then, and how many ticks it stays under after its cause is gone. */
  giveWayM: number;
  giveTickM: number;
  stayTicks: number;
  widths01: number[];
  waveLengthM: number;
  waveReachM: number;
  eyeM: number;
  underAfterPassM: number;
  underDepthM: number;
  eyesDepthM: number;
  /**
   * How far higher than its gliding height each of the two of the escape floats at its rest (the lead's ruling n2550,
   * Dec 4, 2026, point 4): an animal that lies so has a `deepM` under 0, and its back and tail lie flat behind its
   * neck by that share (./skin.ts).
   */
  escapeRestUpM: number;
  /**
   * How far lower than it floats each of the two of the escape is drawn, at its rest and as it makes off (the lead's
   * note n2710, Dec 4, 2026, point 4). The pose's alone (`drawnDeepM`): no state holds it.
   */
  escapeDrawnDownM: number;
  /**
   * How far higher than its gliding height the one of the way in is drawn while it is afloat: as it swims in to its
   * rest and lies there (the lead's note n2610, Dec 4, 2026, point 3), as it glides off and as it passes the broken
   * end. The pose's alone (`drawnDeepM`): no state holds it.
   */
  restUpM: number;
  /** The file of the built body, as a path under the folder the build copies into the site. */
  model: string;
}

function v3(v: unknown, what: string): Vec3 {
  if (!Array.isArray(v) || v.length !== 3 || v.some((x) => typeof x !== 'number' || !Number.isFinite(x))) return fail(`${what} is not a point of three numbers.`);
  return [v[0], v[1], v[2]];
}

function lineOf(v: unknown, what: string): WaterLine {
  if (!Array.isArray(v) || v.length < 2) return fail(`${what} is not a line of two points or more.`);
  const points = v.map((p, i) => v3(p, `point ${i} of ${what}`));
  const at = [0];
  for (let i = 1; i < points.length; i += 1) at.push(at[i - 1] + distFlat(points[i - 1], points[i]));
  if (at.some((a, i) => i > 0 && a === at[i - 1])) return fail(`${what} has two corners at one place.`);
  return { points, at, lengthM: at[at.length - 1] };
}

/** The point of a line at a distance along it, and the way it heads there. Before its start and past its end the line runs straight on. */
export function onLine(line: WaterLine, alongM: number): { p: Vec3; yawDeg: number } {
  let i = 1;
  while (i < line.points.length - 1 && alongM > line.at[i]) i += 1;
  const a = line.points[i - 1];
  const b = line.points[i];
  const k = (alongM - line.at[i - 1]) / (line.at[i] - line.at[i - 1]);
  return { p: mix3(a, b, k), yawDeg: headingOf(b[0] - a[0], b[2] - a[2]) };
}

/** How far along a line the point of it lies that is nearest to a place, seen from above. */
function nearestAlong(line: WaterLine, to: Vec3): number {
  let best = 0;
  let bestD = Infinity;
  for (let i = 1; i < line.points.length; i += 1) {
    const a = line.points[i - 1];
    const b = line.points[i];
    const span = line.at[i] - line.at[i - 1];
    const k = Math.min(1, Math.max(0, ((to[0] - a[0]) * (b[0] - a[0]) + (to[2] - a[2]) * (b[2] - a[2])) / (span * span)));
    const d = distFlat(mix3(a, b, k), to);
    if (d < bestD) { bestD = d; best = line.at[i - 1] + span * k; }
  }
  return best;
}

/** The bed under a point of the plan, for an animal whose underside lies at `undersideY`: the lowest top among the floors under it there, or null where there is none. */
export function bedUnder(world: World, x: number, z: number, undersideY: number): number | null {
  let bed: number | null = null;
  for (const f of world.ground.floors) {
    if (!inside(f.shape, x, z)) continue;
    const y = topOf(f.shape);
    if (y <= undersideY && (bed === null || y < bed)) bed = y;
  }
  return bed;
}

/**
 * How far an animal can slide under before its underside meets the bed: the least room between the two, from its
 * underside as it lies on the water, at every piece's length along every line, the tail's length before the start
 * among them; and, before the start of the first of them, the way in, as far back as its tail lies where it comes
 * up to swim in (`backM`), by the same steps on. Without end where no folder has handed in a floor under the lines.
 */
function bedRoomM(world: World, lines: readonly WaterLine[], size: Vec3, liftM: number, pieces: number, backM: number): number {
  let room = Infinity;
  const each = size[2] / pieces;
  const at = (line: WaterLine, alongM: number): void => {
    const on = onLine(line, alongM);
    const undersideY = on.p[1] + liftM - size[1] / 2;
    const bed = bedUnder(world, on.p[0], on.p[2], undersideY);
    if (bed !== null) room = Math.min(room, undersideY - bed);
  };
  lines.forEach((line, i) => {
    for (let alongM = -size[2]; alongM <= line.lengthM; alongM += each) at(line, alongM);
    if (i === 0) for (let alongM = -size[2] - each; alongM > -size[2] - backM - each; alongM -= each) at(line, alongM);
  });
  return room;
}

const made = new WeakMap<World, AlligatorNumbers>();

/** Where the two lines of the escape stand among the lines: after the line of the way in, the entry's `line` and then its `line_2` (world/layout.json). */
const FIRST_LINE = 1;
const SECOND_LINE = 2;
/** Where the line of the arrival's crossing stands among the lines: after them. */
const CROSS_LINE = 3;

/** Every number of the alligator, read once for a world. */
export function alligatorNumbers(world: World): AlligatorNumbers {
  const kept = made.get(world);
  if (kept) return kept;
  const creature = creatureOf(world, ALLIGATOR);
  const build = buildOf(world, ALLIGATOR);
  const n = (key: string): number => numberOf(build, ALLIGATOR, key);
  const layout = world.sources.layout;
  const beats = Object.fromEntries(BEATS.map((b) => [b, beatOf(world, ALLIGATOR, ALLIGATOR_DOES[b])])) as Record<AlligatorBeat, BeatRow>;
  const states = Object.fromEntries(BEATS.map((b) => [b, stateOfBeat(world, beats[b])])) as Record<AlligatorBeat, string>;
  // Its areas are its unit's; its solids there are those that carry its unit's name and a line through the water.
  const areas = areaOf(world, ALLIGATOR).split(',').map((id) => id.trim());
  const withLine = (areaId: string): (LayoutSolid & { line?: unknown; line_2?: unknown; line_before?: unknown })[] => {
    if (!areas.includes(areaId)) fail(`area ${areaId}, where a beat of the table has it, is not one of its unit's areas (${areas.join(', ')}).`);
    const area = layout.areas.find((a) => a.id === areaId) ?? fail(`world/layout.json has no area \`${areaId}\`.`);
    return (area.solids as (LayoutSolid & { line?: unknown; line_2?: unknown; line_before?: unknown })[]).filter((s) => s.moves && s.line !== undefined && s.name.toLowerCase().includes(creature.unit));
  };
  const first = withLine(beats.wake.area);
  if (first.length !== 1) fail(`area ${beats.wake.area} of world/layout.json has ${first.length} solids of the alligator with a line; the way in is the one.`);
  const last = withLine(beats.scatter.area).filter((s) => s.line_2 !== undefined);
  if (last.length !== 1) fail(`area ${beats.scatter.area} of world/layout.json has ${last.length} solids of the alligator with two lines; the two of the escape are the one.`);
  const size = v3(first[0].size, 'the size of the alligator in world/layout.json');
  const way = lineOf(first[0].line, 'the alligator\'s line in world/layout.json');
  const lines = [way, lineOf(last[0].line, 'the first line of the escape'), lineOf(last[0].line_2, 'the second line of the escape'), lineOf(first[0].line_before, 'the line of the arrival\'s crossing')];
  // The broken end of the boardwalk: where the path of the area of the pass ends.
  const passArea = layout.areas.find((a) => a.id === beats.pass.area) ?? fail(`world/layout.json has no area \`${beats.pass.area}\`.`);
  if (passArea.path.length === 0) fail(`area ${passArea.id} of world/layout.json has no path: the broken end is where it ends.`);
  const brokenEnd = v3(passArea.path[passArea.path.length - 1].p, 'the broken end of the boardwalk');
  const passAtM = nearestAlong(way, brokenEnd);
  // The wake of the landing runs the first stretch of the line; the pass runs on to the first corner past the broken end; the crossing to the line's end.
  const pastPass = way.at.find((a) => a > passAtM) ?? way.lengthM;
  const widths01 = numbersOf(build, ALLIGATOR, 'widths01');
  const model = typeof build.model === 'string' && build.model !== '' ? build.model : fail('creatures.alligator.build.model is not a path in the config.');
  if (widths01.length < 2 || widths01.some((w) => !(w > 0) || w > 1)) fail('creatures.alligator.build.widths01 is not a list of two shares or more, each over 0 and no more than 1.');
  const centre = v3(first[0].centre, 'the centre of the alligator in world/layout.json');
  const liftM = centre[1] - way.points[0][1];
  // Its rest is the layout's: the middle of its body at the `centre` of its solid, which lies on the way in; its nose half its length on.
  const restAtM = nearestAlong(way, centre);
  if (distFlat(onLine(way, restAtM).p, centre) > 1e-6) fail('the centre of its solid in world/layout.json does not lie on its line: its rest is where its middle lies on the way in.');
  const restM = restAtM + size[2] / 2;
  if (!(restM <= way.at[1])) fail('its rest lies past the first corner of its line: it glides from its rest to that corner before the pass.');
  // It leaves its rest as the table comes to a state of the walk's own: one after the state of the wake, and no later than the state of the pass.
  const leaveRest = typeof build.leaveRest === 'string' ? build.leaveRest : fail('creatures.alligator.build.leaveRest is not the name of a state in the config.');
  const leaveRestAt = routeIndex(world, leaveRest);
  if (leaveRestAt < 0) fail(`creatures.alligator.build.leaveRest names \`${leaveRest}\`, which is no state of the table.`);
  if (!(leaveRestAt > routeIndex(world, states.wake)) || leaveRestAt > routeIndex(world, states.pass)) fail(`creatures.alligator.build.leaveRest names \`${leaveRest}\`: it leaves its rest after the state of its wake (\`${states.wake}\`) and no later than the state of the pass (\`${states.pass}\`).`);
  // It slides under by the config's depth, and no deeper than the bed under its lines lets it: its underside never goes into the bed.
  const swimInM = n('swimInM');
  const swimInTickM = n('swimInMps') * world.tickSeconds;
  const arrival = arrivalOf(world);
  const underDepthM = Math.min(n('underDepthM'), bedRoomM(world, lines, size, liftM, widths01.length, Math.max(0, swimInM + (arrival.afloatTick - arrival.upFromTick) * swimInTickM - restM)));
  if (!(underDepthM > n('eyesDepthM'))) fail('the bed under its lines leaves it no room to slide under: less than creatures.alligator.build.eyesDepthM.');
  const out: AlligatorNumbers = {
    unit: creature.unit,
    size,
    liftM,
    lines,
    // The big one moves off along the second line of the escape, which starts where the way in left it lying, turned end for end (kit/addenda/008, rule 6); the other along the first.
    scatterLines: [SECOND_LINE, FIRST_LINE],
    escapeLines: [FIRST_LINE, SECOND_LINE],
    boatUnit: (world.table.areas.find((a) => a.area === beats.scatter.area) ?? fail(`the table has no area \`${beats.scatter.area}\`, where the beat of the escape has the two.`)).unit,
    crossLine: CROSS_LINE,
    restM,
    swimInM,
    swimInTickM,
    leaveRest,
    leaveRestAt,
    passAtM,
    brokenEnd,
    beats,
    states,
    toM: { wake: way.at[1], pass: pastPass, eyes: way.lengthM, scatter: 0 },
    tickSeconds: world.tickSeconds,
    glideTickM: n('glideSpeedMps') * world.tickSeconds,
    sinkTickM: n('sinkMps') * world.tickSeconds,
    giveWayM: n('giveWayM'),
    giveTickM: n('giveWaySinkMps') * world.tickSeconds,
    stayTicks: Math.round(n('giveWayStaySeconds') / world.tickSeconds),
    widths01,
    model,
    waveLengthM: n('waveLengthM'),
    waveReachM: n('waveReachM'),
    eyeM: n('eyeM'),
    underAfterPassM: n('underAfterPassM'),
    underDepthM,
    eyesDepthM: n('eyesDepthM'),
    escapeRestUpM: n('escapeRestUpM'),
    escapeDrawnDownM: n('escapeDrawnDownM'),
    restUpM: n('restUpM'),
  };
  if (!(out.escapeRestUpM >= 0)) fail('creatures.alligator.build.escapeRestUpM is under 0: the two of the escape float no lower at their rests than the one at the landing.');
  if (!(out.escapeDrawnDownM >= 0 && out.escapeDrawnDownM <= out.escapeRestUpM)) fail('creatures.alligator.build.escapeDrawnDownM is under 0 or over escapeRestUpM: the two of the escape are drawn no higher than they float and no lower than they glide.');
  if (!(out.restUpM >= 0)) fail('creatures.alligator.build.restUpM is under 0: the one at the landing is drawn no lower at its rest than it glides.');
  if (out.restM + out.size[2] > out.toM.wake) fail('the alligator is longer than the way from its rest to the first corner of its line: the pass would begin with its back and tail still carried up as at its rest.');
  if (!(out.swimInM >= 0)) fail('creatures.alligator.build.swimInM is under 0: it swims in from behind its rest.');
  if (!(out.swimInTickM > 0)) fail('creatures.alligator.build.swimInMps is not over 0: it would never come to its rest.');
  if (!(out.giveWayM > 0)) fail('creatures.alligator.build.giveWayM is not over 0.');
  if (!(out.giveTickM >= out.sinkTickM)) fail('creatures.alligator.build.giveWaySinkMps is under creatures.alligator.build.sinkMps: it would give way more slowly than it slides under.');
  if (!(out.stayTicks >= 0)) fail('creatures.alligator.build.giveWayStaySeconds is under 0.');
  if (!(out.waveLengthM > 0)) fail('creatures.alligator.build.waveLengthM is not over 0.');
  made.set(world, out);
  return out;
}

/** One piece of the body at a tick: its middle, its turn and its size. */
export interface PiecePose { p: Vec3; q: Quat; size: Vec3 }

/** True where an animal shows at all: it has not slid wholly under. */
export function shows(animal: Animal, n: AlligatorNumbers): boolean {
  return animal.deepM < n.underDepthM;
}

/** True where the alligator of the way in has left its rest: it glides off along its line, passes the broken end, slides under or lies in the crossing. */
export function glidesOff(animal: Animal, n: Pick<AlligatorNumbers, 'restM'>): boolean {
  return animal.line === 0 && animal.alongM > n.restM;
}

/**
 * The share by which the alligator of the way in has let its back and its tail hang again since it left its rest:
 * 0 at its rest and short of it, 1 once it has glided its own length (its size in world/layout.json) past it, and
 * from there on: at the first corner of its line, at the pass, in the crossing. The pose's alone (./skin.ts); 0 for
 * the two of the escape. No clock is read.
 */
export function hangs01(animal: Animal, n: Pick<AlligatorNumbers, 'restM' | 'size'>): number {
  return animal.line === 0 ? Math.min(1, Math.max(0, (animal.alongM - n.restM) / n.size[2])) : 0;
}

/**
 * Over how much of its sinking the alligator of the way in loses what it is drawn higher
 * (creatures.alligator.build.restUpM): short of its rest and at it, where it comes up from wholly under, over the
 * whole way under (creatures.alligator.build.underDepthM); past its rest, where it glides, passes the broken end
 * and slides under, over the depth at which it lies in the crossing (creatures.alligator.build.eyesDepthM), so
 * that in the crossing and under it is drawn exactly as its state has it.
 */
export function restUpOverM(animal: Animal, n: Pick<AlligatorNumbers, 'restM' | 'eyesDepthM' | 'underDepthM'>): number {
  return glidesOff(animal, n) && n.eyesDepthM > 0 ? Math.min(n.eyesDepthM, n.underDepthM) : n.underDepthM;
}

/**
 * How deep an animal's built body is drawn (./skin.ts): as deep as its state has it, and the one of the way in
 * higher by creatures.alligator.build.restUpM wherever it is afloat at its gliding height: while it swims in to
 * its rest and lies there (the lead's note n2610, Dec 4, 2026, point 3), and as it glides off and passes the
 * broken end (MEASURED Dec 7, 2026: at the pass's judged tick 211 of the skin's 14,527 points stood over the water,
 * none higher than 0.030 m, and no animal was seen in the judged views; kit/02-SUBJECT.md has "eye bumps, nostrils
 * and scute tips" over the water wherever it is seen). The number is the pose's alone: the state keeps its depth.
 * It has the whole of the number afloat; less by the share it has sunk of `restUpOverM`, and none from there down:
 * in the crossing, where only its eyes show, and under, it is drawn exactly as its state has it. Each of the two of
 * the escape is drawn lower than it floats by creatures.alligator.build.escapeDrawnDownM (the lead's note n2710,
 * Dec 4, 2026, point 4), the pose's alone as well: the whole of the number at its full float
 * (creatures.alligator.build.escapeRestUpM), less by the share of that float it has lost, and none from its
 * gliding height down. No clock is read.
 */
export function drawnDeepM(animal: Animal, n: AlligatorNumbers): number {
  if (animal.line !== 0) {
    if (!(n.escapeDrawnDownM > 0) || !(n.escapeRestUpM > 0) || !(animal.deepM < 0)) return animal.deepM;
    return animal.deepM + n.escapeDrawnDownM * Math.min(1, -animal.deepM / n.escapeRestUpM);
  }
  if (!(n.restUpM > 0)) return animal.deepM;
  return animal.deepM - n.restUpM * Math.min(1, Math.max(0, 1 - animal.deepM / restUpOverM(animal, n)));
}

/**
 * The pieces of an animal, from the nose to the tip of the tail. Each lies on the line behind the nose, and swings
 * to a side with the way it has travelled: the tail the most, the nose not at all. No clock is read.
 */
export function piecesOf(animal: Animal, n: AlligatorNumbers): PiecePose[] {
  const line = n.lines[animal.line];
  const count = n.widths01.length;
  const each = n.size[2] / count;
  return n.widths01.map((share, k) => {
    const alongM = animal.alongM - (k + 1 / 2) * each;
    const on = onLine(line, alongM);
    const q = bodyTurn(on.yawDeg, 0, 0);
    const swing = n.waveReachM * (k / (count - 1)) * Math.sin((2 * Math.PI * alongM) / n.waveLengthM);
    const p = add(on.p, turned(q, [swing, n.liftM - animal.deepM, 0]));
    return { p, q, size: [n.size[0] * share, n.size[1], each] };
  });
}

/** Where the frame of the built body's file stands at a tick, and how it is turned (./skin.ts). */
export interface BuiltPose { p: Vec3; q: Quat }

/** The two eye bumps of an animal: on the second piece from the nose, standing over the back. */
export function eyesOf(animal: Animal, n: AlligatorNumbers): PiecePose[] {
  const head = piecesOf(animal, n)[1];
  return [-1, 1].map((side) => ({
    p: add(head.p, turned(head.q, [(side * head.size[0]) / 4, (head.size[1] + n.eyeM) / 2, 0])),
    q: head.q,
    size: [n.eyeM, n.eyeM, n.eyeM],
  }));
}

/**
 * The mark an animal gives the water for a wake (kit/03-METHOD.md, Water; the lead's ruling n2410, Dec 4, 2026):
 * the water's own surface draws the wake, and the animal draws none. `p` is where its nose parts the water, on its
 * line and at the line's height, which is the water's; `yawDeg` the way it heads there; `speedMps` how fast its
 * nose goes along its line in this tick; `strong01` how much of it is above the water: 1 afloat, less as it lies
 * deeper, 0 as it goes wholly under.
 */
export interface WakeMark { p: Vec3; yawDeg: number; speedMps: number; strong01: number }

/** The mark of an animal's wake at a tick: none where it lay still in the tick, and none where it is wholly under and not drawn. No clock is read. */
export function wakeOf(animal: Animal, n: AlligatorNumbers): WakeMark | null {
  if (animal.wentM === undefined || !(animal.wentM > 0) || !shows(animal, n)) return null;
  const on = onLine(n.lines[animal.line], animal.alongM);
  return { p: on.p, yawDeg: on.yawDeg, speedMps: animal.wentM / n.tickSeconds, strong01: Math.min(1, Math.max(0, 1 - animal.deepM / n.underDepthM)) };
}

/**
 * The mark of an animal at its rest at the landing (the lead's ruling n2483, Dec 4, 2026): there while it is at its
 * rest on the way in, the first of the lines, drawn, and lay still in the tick, so while it lies there, from the
 * tick after its swim in ends. It has the fields of a wake's mark: `p` is where its middle lies on the water, `yawDeg` the way its
 * body heads, `speedMps` 0, since it does not go on, and `strong01` as a wake has it. None for an animal anywhere
 * else, for one that went on along its line in the tick (`wakeOf` has that one) and for one wholly under. No clock
 * is read.
 */
export function restMarkOf(animal: Animal, n: AlligatorNumbers): WakeMark | null {
  if (animal.line !== 0 || animal.alongM !== n.restM || (animal.wentM !== undefined && animal.wentM > 0) || !shows(animal, n)) return null;
  const on = onLine(n.lines[0], n.restM - n.size[2] / 2);
  return { p: on.p, yawDeg: on.yawDeg, speedMps: 0, strong01: Math.min(1, Math.max(0, 1 - animal.deepM / n.underDepthM)) };
}

/** Where an animal's nose is. */
export function noseOf(animal: Animal, n: AlligatorNumbers): Vec3 {
  const on = onLine(n.lines[animal.line], animal.alongM);
  return [on.p[0], on.p[1] + n.liftM - animal.deepM, on.p[2]];
}
