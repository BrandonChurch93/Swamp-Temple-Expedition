// The two alligators of the escape, the walk's timetable (kit/addenda/009-the-layouts-seventh-pass.md, rule 9;
// the lead's note of Dec 4, 2026, 2:11 AM MT): "Both stay at their rests until the wave is in sight from the
// boat. Each then makes off along its line and draws a wake. Each is under before the wave front reaches the end
// of its line ... The exact start within that window is the builder's, logged."
//
// This file gives where each of the two is, and whether it is drawn and draws a wake, by the metres the boat has
// gone along its line, and by no clock: the wave stands by the boat's metres too (rule 2 of the addendum: "The
// boat metres govern"), so an animal that is laid by them is under before the front comes to the end of its line
// however the boat goes, and a walk that is made with the boat part of the way has the two where they belong.
// It draws nothing and moves nothing: the animal's own code (src/creatures/alligator/) lays the two by it.
//
// The window, and the start in it (the key `walk.build.scatter` of config/showcase.json, with its note beside
// it; addendum 005, rule 23):
//   - It opens when the wave is in sight from the boat (the lead's ruling of Dec 4, 2026, 3:55 AM MT): "a
//     straight line from his eyes in the boat, where the walk has them at that boat metre, to the top of the
//     wave's front at its middle crosses no solid of world/layout.json." `sightAt` measures that line at a metre
//     of the boat's, and `sightBoatM` is the first metre of the boat's at which it holds, measured over the
//     whole of the boat's line. A start that lies before it fails: both lie at their rests until then.
//   - It shuts where an animal that makes off would no longer be under before the front stands at the end of its
//     line.
//   - Each goes under while it still makes off, over the last of its line, so that it is wholly under as its nose
//     comes to the line's end, as the animal of the landing's arrival does (./arrival.ts).
// The lines, the boat's line and the wave are the layout's, read by code; no number of them is written here.
import type { Vec3, World } from './contract.ts';
import { lineLengthM as lengthOf, turned } from './geometry.ts';
import type { LayoutSolid } from './sources.ts';
import { allBeats } from './table.ts';

/** A hair, for the sums of the floats. */
const EPS = 1e-9;

/** The fields of the solid of the two that hold their lines, in the layout's order: the second animal's, then the big one's. */
const FIELDS = ['line', 'line_2'] as const;

/** One of the two, as the layout has it. */
export interface ScatterAnimal {
  /** The field of its solid in world/layout.json that holds its line. */
  field: (typeof FIELDS)[number];
  /** Its line, from its rest to where it is under. */
  line: Vec3[];
  /** The line's length, seen from above, in metres. */
  lengthM: number;
  /** The metres the boat has gone along its line when the wave's front stands at the end of this line. */
  frontBoatM: number;
}

/** The walk's timetable of the two, in metres the boat has gone along its line. */
export interface Scatter {
  /** The beat of the table it is the timetable of: the creature's key, its line of `does`, its cues, and the state it hangs on. */
  creature: string;
  does: number;
  cues: string[];
  state: string;
  /** The two, in the layout's order. */
  animals: ScatterAnimal[];
  /** The length of the boat's line, in metres. */
  boatLineM: number;
  /** The first of the boat's metres at which the wave is in sight from the boat (`sightAt`): no start lies before it. */
  sightBoatM: number;
  /** The boat's metres up to which both lie at their rests: beyond them each makes off, and the beat's cues fall. */
  startBoatM: number;
  /** The boat's metres from which each goes under as it makes off. */
  underFromBoatM: number;
  /** The boat's metres from which each is wholly under, at its line's end, and not drawn. */
  underBoatM: number;
}

/** One of the two when the boat has gone so many metres, as the walk's timetable has it. */
export interface ScatterAt {
  /** Where it is: at its rest, on its line, or under at the line's end. */
  where: 'rest' | 'line' | 'under';
  /** How far along its line its nose is, in metres. */
  alongM: number;
  /** Its nose's place on its line, at the line's own height there. */
  p: Vec3;
  /** How far under it lies, as a share of the way from how its own code has it at its rest to wholly under: 0 as at its rest, 1 wholly under. */
  under01: number;
  /** False where it is not drawn: wholly under. */
  drawn: boolean;
  /** True where it draws a wake: drawn, and making off along its line. */
  wake: boolean;
}

/** The line of sight from the boat to the wave when the boat has gone so many metres along its line. */
export interface ScatterSight {
  /** The eyes on the boat the line is drawn from. */
  eyes: Vec3;
  /** The top of the wave's front at its middle: where the line is drawn to. */
  top: Vec3;
  /** The solids of world/layout.json that the straight line between the two crosses, each by its area and its name. */
  behind: string[];
  /** True where it crosses none: the wave is in sight from the boat. */
  inSight: boolean;
}

/** What the layout has of the escape's water: the area, the solid of the two, the boat, the wave, and the length of the boat's line. */
interface Parts { area: World['sources']['layout']['areas'][number]; solid: LayoutSolid; boat: LayoutSolid; wave: LayoutSolid; boatLineM: number }

const made = new WeakMap<World, Scatter>();
const parts = new WeakMap<World, Parts>();

const fail = (why: string): never => { throw new Error(`The two alligators of the escape: ${why}`); };

/** The point of a line so many metres along it, seen from above, at the line's own height there. */
function along(line: readonly Vec3[], m: number): Vec3 {
  let left = Math.max(0, m);
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const leg = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (left <= leg || i === line.length - 1) {
      const share = leg > EPS ? Math.min(1, left / leg) : 1;
      return [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share, a[2] + (b[2] - a[2]) * share];
    }
    left -= leg;
  }
  return line[line.length - 1];
}

/** The solids of the escape's water, found once for a world in world/layout.json by what they are, by no name. */
function partsOf(world: World): Parts {
  const kept = parts.get(world);
  if (kept) return kept;
  const { layout } = world.sources;
  // The solid of the two: the one that moves and has both lines. Its area is the beat's, its name the creature's.
  const found = layout.areas.flatMap((area) => area.solids.filter((s) => s.moves && FIELDS.every((f) => s[f] !== undefined)).map((solid) => ({ area, solid })));
  if (found.length !== 1) return fail(`${found.length} solids of world/layout.json move and have a \`${FIELDS.join('` and a `')}\`; the two of the escape are the one.`);
  const { area, solid } = found[0];
  // The boat: the one other solid of the area that moves along a line. The wave: the one water of the area that
  // moves by a `travel` and along no line; its place is its centre and its travel times the boat's share of its line.
  const boats = area.solids.filter((s) => s !== solid && s.moves && s.line !== undefined && s.line.length > 1 && s.size !== undefined);
  if (boats.length !== 1) return fail(`${boats.length} other solids of area ${area.id} move along a \`line\`; the boat is the one.`);
  const boatLineM = lengthOf(boats[0].line!);
  if (!(boatLineM > EPS)) return fail(`the \`line\` of "${boats[0].name}" has no length.`);
  const waves = area.solids.filter((s) => s.moves && s.kind === 'water' && s.travel !== undefined && s.line === undefined && s.size !== undefined);
  if (waves.length !== 1) return fail(`${waves.length} waters of area ${area.id} move by a \`travel\`; the wave is the one.`);
  const out: Parts = { area, solid, boat: boats[0], wave: waves[0], boatLineM };
  parts.set(world, out);
  return out;
}

/** The walk's timetable of the two, read once for a world from the layout, the table and `walk.build.scatter`. */
export function scatterOf(world: World): Scatter {
  const kept = made.get(world);
  if (kept) return kept;
  const { config } = world.sources;
  const { area, solid, wave, boatLineM } = partsOf(world);
  const beats = allBeats(world.table).filter((b) => b.area === area.id && 'state' in b.on && solid.name.toLowerCase().includes(b.creature.toLowerCase()));
  if (beats.length !== 1) return fail(`${beats.length} beats of area ${area.id} hang on a state and are a creature's that "${solid.name}" is named after; the beat of the two is the one.`);
  const beat = beats[0];
  const vec = (p: readonly number[], what: string): Vec3 => (p.length === 3 && p.every((v) => Number.isFinite(v)) ? [p[0], p[1], p[2]] : fail(`${what} of "${solid.name}" in world/layout.json is no point of three numbers.`));
  const front = frontOf(wave, fail);
  const animals = FIELDS.map((field): ScatterAnimal => {
    const line = (solid[field] ?? []).map((p) => vec(p, `a point of \`${field}\``));
    if (line.length < 2) return fail(`\`${field}\` of "${solid.name}" has ${line.length} points; a line has two or more.`);
    const lengthM = lengthOf(line);
    if (!(lengthM > EPS)) return fail(`\`${field}\` of "${solid.name}" has no length.`);
    const end = line[line.length - 1];
    return { field, line, lengthM, frontBoatM: front(end[0], end[2]) * boatLineM };
  });
  const keys = config.walk.build.scatter;
  if (keys === undefined) return fail('the config has no `walk.build.scatter`.');
  const metres = (key: keyof typeof keys): number => (Number.isFinite(keys[key]) && keys[key] > 0 ? keys[key] : fail(`\`walk.build.scatter.${key}\` is ${keys[key]}: more than no metre is wanted.`));
  // No wave is in the scene before the boat leaves the flight: at no metre of the boat's, both lie at their rests.
  const startBoatM = metres('startBoatM');
  const runBoatM = metres('runBoatM');
  const sinkBoatM = metres('sinkBoatM');
  if (sinkBoatM > runBoatM) return fail(`\`walk.build.scatter.sinkBoatM\` (${keys.sinkBoatM}) is longer than \`runBoatM\` (${keys.runBoatM}): each goes under while it makes off.`);
  // In sight from the boat: measured at every stretch of the boat's line that a tick of the slowest gait is long,
  // from its start on; the first at which the line of sight is clear. The boat goes no stretch shorter in a tick.
  const stretchM = config.walk.wadeSpeedMps * world.tickSeconds;
  if (!(stretchM > EPS)) return fail(`\`walk.wadeSpeedMps\` times a tick is ${stretchM} m: no stretch to measure the sight by.`);
  let sightBoatM = Number.NaN;
  for (let i = 0; i * stretchM <= boatLineM && Number.isNaN(sightBoatM); i++) if (sightAt(world, i * stretchM).inSight) sightBoatM = i * stretchM;
  if (Number.isNaN(sightBoatM)) return fail('at no metre of the boat\'s line is the wave in sight from the boat: there is no window for the two to make off in.');
  if (startBoatM < sightBoatM - EPS) return fail(`\`walk.build.scatter.startBoatM\` (${keys.startBoatM}) lies before the wave is in sight from the boat (boat metre ${sightBoatM.toFixed(2)}): both stay at their rests until then (addendum 009, rule 9).`);
  const out: Scatter = {
    creature: beat.creature, does: beat.does, cues: beat.cues ?? [], state: (beat.on as { state: string }).state,
    animals, boatLineM, sightBoatM, startBoatM, underFromBoatM: startBoatM + runBoatM - sinkBoatM, underBoatM: startBoatM + runBoatM,
  };
  made.set(world, out);
  return out;
}

/**
 * The share of the boat's line at which the wave's front stands at a place, seen from above: the front is the
 * face of the wave's box that looks along its travel, and the box stands at its `centre` plus its `travel` times
 * the share.
 */
function frontOf(wave: LayoutSolid, fail: (why: string) => never): (x: number, z: number) => number {
  const [tx, tz] = [wave.travel![0], wave.travel![2]];
  const travelM = Math.hypot(tx, tz);
  if (!(travelM > EPS)) return fail(`the \`travel\` of "${wave.name}" has no length on the plan.`);
  const [ux, uz] = [tx / travelM, tz / travelM];
  // Half the box along its travel: the travel's way in the box's own frame, on its two halves.
  const [ax, az] = turned(ux, uz, -(wave.turn_y_deg ?? 0));
  const halfM = (Math.abs(ax) * wave.size![0] + Math.abs(az) * wave.size![2]) / 2;
  return (x, z) => ((x - wave.centre[0]) * ux + (z - wave.centre[2]) * uz - halfM) / travelM;
}

/** The three axes a round solid of the layout may lie along, by the letter the layout gives. */
const AXES = ['x', 'y', 'z'] as const;

/**
 * Whether the straight line from one point to another crosses a solid of the layout, as the layout has it: a box
 * by its `size`, turned about y by its `turn_y_deg`; a round one (`shape`: cylinder) by its length along its
 * `axis` and the wider of its two other sizes across.
 */
function crosses(s: LayoutSolid, from: Vec3, to: Vec3): boolean {
  if (s.size === undefined) return false;
  const local = (p: Vec3): Vec3 => {
    const [x, z] = turned(p[0] - s.centre[0], p[2] - s.centre[2], -(s.turn_y_deg ?? 0));
    return [x, p[1] - s.centre[1], z];
  };
  const a = local(from);
  const b = local(to);
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  // The shares of the line, from 0 at its start to 1 at its end, between which it lies inside the solid.
  let [t0, t1] = [0, 1];
  const slab = (k: number, half: number): boolean => {
    if (Math.abs(d[k]) < EPS) return Math.abs(a[k]) <= half;
    const [u, v] = [(-half - a[k]) / d[k], (half - a[k]) / d[k]];
    t0 = Math.max(t0, Math.min(u, v));
    t1 = Math.min(t1, Math.max(u, v));
    return t0 <= t1;
  };
  if (s.shape !== 'cylinder') return [0, 1, 2].every((k) => slab(k, s.size![k] / 2));
  const k = AXES.indexOf(s.axis as (typeof AXES)[number]);
  if (k < 0) return fail(`"${s.name}" of world/layout.json is round and lies along \`${s.axis}\`, no axis of the three.`);
  if (!slab(k, s.size[k] / 2)) return false;
  const [i, j] = [0, 1, 2].filter((n) => n !== k);
  const r = Math.max(s.size[i], s.size[j]) / 2;
  // The nearest the line comes to the axis between those shares.
  const dd = d[i] * d[i] + d[j] * d[j];
  const t = dd < EPS ? t0 : Math.min(t1, Math.max(t0, -(a[i] * d[i] + a[j] * d[j]) / dd));
  return Math.hypot(a[i] + d[i] * t, a[j] + d[j] * t) <= r;
}

/**
 * Whether the wave is in sight from the boat when the boat has gone so many metres along its line (the lead's
 * ruling of Dec 4, 2026, 3:55 AM MT): the straight line from his eyes in the boat to the top of the wave's front
 * at its middle crosses no solid of world/layout.json.
 *
 * His eyes, where none are given: over the point of the area's way that lies in the boat as it waits (where the
 * way has him board it), `walk.eyeHeightM` above that point's own height, where his feet stand in the boat,
 * carried with the boat along its line without a turn, as the boat carries him. A test gives the eyes of the
 * performer's take instead (./scatter.test.ts).
 *
 * The solids: every solid of every area, where the layout has it. Left out are the wave (the line ends on it),
 * the boat (he stands in it) and the solids of the kind `void`, which are holes and no matter; a wall counts
 * whole where a hole is cut in it. A solid that moves counts where the layout lays it.
 */
export function sightAt(world: World, boatM: number, eyes?: Vec3): ScatterSight {
  const { area, boat, wave, boatLineM } = partsOf(world);
  const share = Math.min(1, Math.max(0, boatM / boatLineM));
  const at = along(boat.line!.map((p) => [p[0], p[1], p[2]] as Vec3), share * boatLineM);
  const by = [at[0] - boat.line![0][0], at[1] - boat.line![0][1], at[2] - boat.line![0][2]];
  let from = eyes;
  if (from === undefined) {
    const half = (k: number) => boat.size![k] / 2;
    const on = area.path.map((x) => x.p).filter((p) => {
      const [x, z] = turned(p[0] - boat.centre[0], p[2] - boat.centre[2], -(boat.turn_y_deg ?? 0));
      return Math.abs(x) <= half(0) && Math.abs(z) <= half(2);
    });
    if (on.length !== 1) return fail(`${on.length} points of the way of area ${area.id} lie in "${boat.name}" as it waits; where he boards it is the one.`);
    from = [on[0][0] + by[0], on[0][1] + world.sources.config.walk.eyeHeightM + by[1], on[0][2] + by[2]];
  }
  // The wave where it stands at this share of the boat's line, and the top of its front face at the face's middle.
  const travel = wave.travel!;
  const travelM = Math.hypot(travel[0], travel[2]);
  if (!(travelM > EPS)) return fail(`the \`travel\` of "${wave.name}" has no length on the plan.`);
  const [ux, uz] = [travel[0] / travelM, travel[2] / travelM];
  const [ax, az] = turned(ux, uz, -(wave.turn_y_deg ?? 0));
  const halfM = (Math.abs(ax) * wave.size![0] + Math.abs(az) * wave.size![2]) / 2;
  const top: Vec3 = [wave.centre[0] + travel[0] * share + ux * halfM, wave.centre[1] + travel[1] * share + wave.size![1] / 2, wave.centre[2] + travel[2] * share + uz * halfM];
  const behind = world.sources.layout.areas.flatMap((a) => a.solids.filter((s) => s !== wave && s !== boat && s.kind !== 'void' && crosses(s, from!, top)).map((s) => `${a.id}: ${s.name}`));
  return { eyes: from, top, behind, inSight: behind.length === 0 };
}

/** The two when the boat has gone so many metres along its line, in the layout's order. Each makes off at one share of its line to a metre of the boat's. */
export function scatterAt(world: World, boatM: number): ScatterAt[] {
  const s = scatterOf(world);
  return s.animals.map((animal): ScatterAt => {
    const end = animal.line[animal.line.length - 1];
    if (!(boatM > s.startBoatM)) return { where: 'rest', alongM: 0, p: animal.line[0], under01: 0, drawn: true, wake: false };
    if (boatM >= s.underBoatM) return { where: 'under', alongM: animal.lengthM, p: end, under01: 1, drawn: false, wake: false };
    const alongM = (animal.lengthM * (boatM - s.startBoatM)) / (s.underBoatM - s.startBoatM);
    const under01 = boatM <= s.underFromBoatM ? 0 : (boatM - s.underFromBoatM) / (s.underBoatM - s.underFromBoatM);
    return { where: 'line', alongM, p: along(animal.line, alongM), under01, drawn: true, wake: true };
  });
}
