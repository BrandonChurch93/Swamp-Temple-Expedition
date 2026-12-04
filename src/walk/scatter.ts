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
//   - It opens when the wave is in the scene: there is no wave before the boat leaves the flight. From where a
//     walker on the boat first has it in sight is not measured here; the start is laid late enough for either.
//   - It shuts where an animal that makes off would no longer be under before the front stands at the end of its
//     line.
//   - Each goes under while it still makes off, over the last of its line, so that it is wholly under as its nose
//     comes to the line's end, as the animal of the landing's arrival does (./arrival.ts).
// The lines, the boat's line and the wave are the layout's, read by code; no number of them is written here.
import type { Vec3, World } from './contract.ts';
import { turned } from './geometry.ts';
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

const made = new WeakMap<World, Scatter>();

const fail = (why: string): never => { throw new Error(`The two alligators of the escape: ${why}`); };

/** The length of a line seen from above, in metres. */
function lengthOf(line: readonly (readonly number[])[]): number {
  let m = 0;
  for (let i = 1; i < line.length; i++) m += Math.hypot(line[i][0] - line[i - 1][0], line[i][2] - line[i - 1][2]);
  return m;
}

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

/** The walk's timetable of the two, read once for a world from the layout, the table and `walk.build.scatter`. */
export function scatterOf(world: World): Scatter {
  const kept = made.get(world);
  if (kept) return kept;
  const { layout, config } = world.sources;
  // The solid of the two: the one that moves and has both lines. Its area is the beat's, its name the creature's.
  const found = layout.areas.flatMap((area) => area.solids.filter((s) => s.moves && FIELDS.every((f) => s[f] !== undefined)).map((solid) => ({ area, solid })));
  if (found.length !== 1) return fail(`${found.length} solids of world/layout.json move and have a \`${FIELDS.join('` and a `')}\`; the two of the escape are the one.`);
  const { area, solid } = found[0];
  const beats = allBeats(world.table).filter((b) => b.area === area.id && 'state' in b.on && solid.name.toLowerCase().includes(b.creature.toLowerCase()));
  if (beats.length !== 1) return fail(`${beats.length} beats of area ${area.id} hang on a state and are a creature's that "${solid.name}" is named after; the beat of the two is the one.`);
  const beat = beats[0];
  const vec = (p: readonly number[], what: string): Vec3 => (p.length === 3 && p.every((v) => Number.isFinite(v)) ? [p[0], p[1], p[2]] : fail(`${what} of "${solid.name}" in world/layout.json is no point of three numbers.`));
  // The boat: the one other solid of the area that moves along a line. The wave: the one water of the area that
  // moves by a `travel` and along no line; its place is its centre and its travel times the boat's share of its line.
  const boats = area.solids.filter((s) => s !== solid && s.moves && s.line !== undefined && s.line.length > 1);
  if (boats.length !== 1) return fail(`${boats.length} other solids of area ${area.id} move along a \`line\`; the boat is the one.`);
  const boatLineM = lengthOf(boats[0].line!);
  if (!(boatLineM > EPS)) return fail(`the \`line\` of "${boats[0].name}" has no length.`);
  const waves = area.solids.filter((s) => s.moves && s.kind === 'water' && s.travel !== undefined && s.line === undefined && s.size !== undefined);
  if (waves.length !== 1) return fail(`${waves.length} waters of area ${area.id} move by a \`travel\`; the wave is the one.`);
  const front = frontOf(waves[0], fail);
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
  const out: Scatter = {
    creature: beat.creature, does: beat.does, cues: beat.cues ?? [], state: (beat.on as { state: string }).state,
    animals, boatLineM, startBoatM, underFromBoatM: startBoatM + runBoatM - sinkBoatM, underBoatM: startBoatM + runBoatM,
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
