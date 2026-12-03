// The alligator as a grey rig: a run of boxes from the nose to the tip of the tail that follows a line through
// the water. It has no legs to plant: it glides. Where it glides, how long it is and where the broken end of the
// boardwalk lies come from world/layout.json; the lines of its `does` and the beats they start on from the walk's
// table; every other number from `creatures.alligator.build` of the config.
//
// The second alligator of the escape is the same rig on a line of its own.
import type { Quat, Vec3, World } from '../../walk/contract.ts';
import type { LayoutSolid } from '../../walk/sources.ts';
import { inside, topOf } from '../../walk/geometry.ts';
import type { BeatRow } from '../../walk/types.ts';
import { add, bodyTurn, distFlat, headingOf, mix3, turned } from '../math.ts';
import { areaOf, beatOf, buildOf, creatureOf, numberOf, numbersOf, stateOfBeat } from '../table.ts';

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

/** One animal: which line it is on, how far along it its nose is, and how deep below its gliding height it lies. */
export interface Animal { line: number; alongM: number; deepM: number }

/** The alligator's part of the state. Plain data. `beat` is the last beat begun, -1 before the first. */
export interface AlligatorSlot {
  beat: number;
  animals: Animal[];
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
  /** The lines: the way in first, then the two lines of the escape. */
  lines: WaterLine[];
  /** The lines the two animals of the escape move off along, the big one's first. */
  scatterLines: [number, number];
  /** Where along the way in the nose passes the broken end of the boardwalk, and the broken end. */
  passAtM: number;
  brokenEnd: Vec3;
  /** The beats of the table, and how far along the way in each of the first three takes it. */
  beats: Record<AlligatorBeat, BeatRow>;
  states: Record<AlligatorBeat, string>;
  toM: Record<AlligatorBeat, number>;
  glideTickM: number;
  scatterTickM: number;
  sinkTickM: number;
  widths01: number[];
  waveLengthM: number;
  waveReachM: number;
  eyeM: number;
  underAfterPassM: number;
  underDepthM: number;
  eyesDepthM: number;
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
 * among them. Without end where no folder has handed in a floor under the lines.
 */
function bedRoomM(world: World, lines: readonly WaterLine[], size: Vec3, liftM: number, pieces: number): number {
  let room = Infinity;
  const each = size[2] / pieces;
  for (const line of lines) {
    for (let alongM = -size[2]; alongM <= line.lengthM; alongM += each) {
      const on = onLine(line, alongM);
      const undersideY = on.p[1] + liftM - size[1] / 2;
      const bed = bedUnder(world, on.p[0], on.p[2], undersideY);
      if (bed !== null) room = Math.min(room, undersideY - bed);
    }
  }
  return room;
}

const made = new WeakMap<World, AlligatorNumbers>();

/** Where the two lines of the escape stand among the lines: after the line of the way in, the entry's `line` and then its `line_2` (world/layout.json). */
const FIRST_LINE = 1;
const SECOND_LINE = 2;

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
  const withLine = (areaId: string): (LayoutSolid & { line?: unknown; line_2?: unknown })[] => {
    if (!areas.includes(areaId)) fail(`area ${areaId}, where a beat of the table has it, is not one of its unit's areas (${areas.join(', ')}).`);
    const area = layout.areas.find((a) => a.id === areaId) ?? fail(`world/layout.json has no area \`${areaId}\`.`);
    return (area.solids as (LayoutSolid & { line?: unknown; line_2?: unknown })[]).filter((s) => s.moves && s.line !== undefined && s.name.toLowerCase().includes(creature.unit));
  };
  const first = withLine(beats.wake.area);
  if (first.length !== 1) fail(`area ${beats.wake.area} of world/layout.json has ${first.length} solids of the alligator with a line; the way in is the one.`);
  const last = withLine(beats.scatter.area).filter((s) => s.line_2 !== undefined);
  if (last.length !== 1) fail(`area ${beats.scatter.area} of world/layout.json has ${last.length} solids of the alligator with two lines; the two of the escape are the one.`);
  const size = v3(first[0].size, 'the size of the alligator in world/layout.json');
  const way = lineOf(first[0].line, 'the alligator\'s line in world/layout.json');
  const lines = [way, lineOf(last[0].line, 'the first line of the escape'), lineOf(last[0].line_2, 'the second line of the escape')];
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
  const liftM = v3(first[0].centre, 'the centre of the alligator in world/layout.json')[1] - way.points[0][1];
  // It slides under by the config's depth, and no deeper than the bed under its lines lets it: its underside never goes into the bed.
  const underDepthM = Math.min(n('underDepthM'), bedRoomM(world, lines, size, liftM, widths01.length));
  if (!(underDepthM > n('eyesDepthM'))) fail('the bed under its lines leaves it no room to slide under: less than creatures.alligator.build.eyesDepthM.');
  const out: AlligatorNumbers = {
    unit: creature.unit,
    size,
    liftM,
    lines,
    // The big one moves off along the second line of the escape, which starts where the way in left it lying, turned end for end (kit/addenda/008, rule 6); the other along the first.
    scatterLines: [SECOND_LINE, FIRST_LINE],
    passAtM,
    brokenEnd,
    beats,
    states,
    toM: { wake: way.at[1], pass: pastPass, eyes: way.lengthM, scatter: 0 },
    glideTickM: n('glideSpeedMps') * world.tickSeconds,
    scatterTickM: n('scatterSpeedMps') * world.tickSeconds,
    sinkTickM: n('sinkMps') * world.tickSeconds,
    widths01,
    model,
    waveLengthM: n('waveLengthM'),
    waveReachM: n('waveReachM'),
    eyeM: n('eyeM'),
    underAfterPassM: n('underAfterPassM'),
    underDepthM,
    eyesDepthM: n('eyesDepthM'),
  };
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

/** One piece of the built body at a tick: where its pivot stands, the middle of the piece on the spine, and how it is turned. */
export interface BuiltPose { p: Vec3; q: Quat }

/**
 * The pieces of the built body, from the nose to the tip of the tail (kit/03-METHOD.md, The creatures: a body in
 * parts on pivots). The ends of the pieces, its joints, lie on the line behind the nose and swing to a side with the
 * way travelled: the tip of the tail the most, the nose not at all. Each piece lies from its front joint to its rear
 * one, its nose end toward -z of its own frame, so the body bends at its joints and the wave runs down spine and
 * tail. No clock is read.
 */
export function builtPiecesOf(animal: Animal, n: AlligatorNumbers): BuiltPose[] {
  const line = n.lines[animal.line];
  const count = n.widths01.length;
  const each = n.size[2] / count;
  const joints: Vec3[] = Array.from({ length: count + 1 }, (_, j) => {
    const alongM = animal.alongM - j * each;
    const on = onLine(line, alongM);
    const swing = n.waveReachM * (j / count) * Math.sin((2 * Math.PI * alongM) / n.waveLengthM);
    return add(on.p, turned(bodyTurn(on.yawDeg, 0, 0), [swing, n.liftM - animal.deepM, 0]));
  });
  return n.widths01.map((_, k) => {
    const front = joints[k];
    const rear = joints[k + 1];
    return { p: mix3(front, rear, 1 / 2), q: bodyTurn(headingOf(front[0] - rear[0], front[2] - rear[2]), 0, 0) };
  });
}

/** A node of the built body as its record keeps it: its name in the file, the node it rides (none: a piece of the spine) and its pivot in the body's frame. */
export interface BuiltNode { name: string; rides: string | null; pivot: readonly number[] }

/**
 * Every node of the built body at a tick, in the order of its record. A piece of the spine stands where
 * `builtPiecesOf` puts it. A node that rides another (the lower jaw on the head, each part of a leg on its piece of
 * the trunk) is carried by it whole: it keeps its place on that piece and turns with it. The jaw is shut and the
 * legs lie as the file has them; no motion of their own is built yet.
 */
export function builtNodesOf(animal: Animal, n: AlligatorNumbers, nodes: readonly BuiltNode[]): BuiltPose[] {
  const spine = builtPiecesOf(animal, n);
  const pieces = nodes.filter((node) => node.rides === null);
  if (pieces.length !== spine.length) fail(`the record of the built body names ${pieces.length} pieces of the spine, creatures.alligator.build.widths01 has ${spine.length}.`);
  const poseOf = new Map(pieces.map((node, k) => [node.name, { node, pose: spine[k] }]));
  return nodes.map((node) => {
    const own = poseOf.get(node.name);
    if (own) return own.pose;
    const carrier = poseOf.get(node.rides ?? '') ?? fail(`the node ${node.name} of the built body rides ${node.rides}, which is no piece of the spine.`);
    const off: Vec3 = [node.pivot[0] - carrier.node.pivot[0], node.pivot[1] - carrier.node.pivot[1], node.pivot[2] - carrier.node.pivot[2]];
    return { p: add(carrier.pose.p, turned(carrier.pose.q, off)), q: carrier.pose.q };
  });
}

/** The two eye bumps of an animal: on the second piece from the nose, standing over the back. */
export function eyesOf(animal: Animal, n: AlligatorNumbers): PiecePose[] {
  const head = piecesOf(animal, n)[1];
  return [-1, 1].map((side) => ({
    p: add(head.p, turned(head.q, [(side * head.size[0]) / 4, (head.size[1] + n.eyeM) / 2, 0])),
    q: head.q,
    size: [n.eyeM, n.eyeM, n.eyeM],
  }));
}

/** Where an animal's nose is. */
export function noseOf(animal: Animal, n: AlligatorNumbers): Vec3 {
  const on = onLine(n.lines[animal.line], animal.alongM);
  return [on.p[0], on.p[1] + n.liftM - animal.deepM, on.p[2]];
}
