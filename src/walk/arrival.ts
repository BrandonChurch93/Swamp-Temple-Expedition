// The landing's arrival (kit/addenda/009-the-layouts-seventh-pass.md, rule 6; the lead's note of Dec 4, 2026,
// 2:11 AM MT): "The animal of the arrival crosses behind the boat on `line_before` and goes under at that line's
// end. Between there and its rest ... it is under water and not drawn. It is afloat at its rest by the time the
// walker stands on the landing platform and first faces the boardwalk (area 1, `path`, index 1 ...). There the
// walker sees it again, ahead and left, as picture 01 shows. How it comes up is the builder's, logged."
//
// This file is the walk's timetable of that, in ticks, and nothing else: when the beat's cue is owed, how long the
// crossing takes, where and from which tick the animal is wholly under and not drawn, from which tick it comes up
// at its rest and at which it is afloat there. It moves nothing and draws nothing. The animal's own code
// (src/creatures/alligator/) reads `arrivalAt` tick by tick and lays the animal as it says: where its nose is, how
// far under it lies as a share of its own depth under, whether it is drawn, whether it draws a wake.
//
// The clock is the walk's: the ticks of a walk made in the table's first state that is no set-back's, the same word
// the boat's glide in goes by (`arrivalBegins`; src/scenes/landing/system.ts, `make`). In every other walk the
// arrival is over: the animal lies afloat at its rest until its next beat.
//
// How it goes under and how it comes up are the builder's (the key `walk.build.arrival` of config/showcase.json,
// with its note beside it; addendum 005, rule 23):
//   - It goes under while it still glides, over the last stretch of the line, so that it is wholly under as its
//     nose comes to the line's end: from the line's end on it is not drawn. (The other reading of "goes under at
//     that line's end", that it comes to the end afloat and sinks there, would have it drawn at the end for as long
//     as it sinks.)
//   - It comes up at its rest, straight up from wholly under to afloat, where it lies: it is drawn again from the
//     first tick of its way up, and it draws no wake there.
// The line and the rest are the layout's (`line_before` and `centre` of the one solid of the first unit's area
// that has such a line), read by code; no number of either is written here.
import type { Vec3, World } from './contract.ts';
import { setBackPresets } from './state.ts';
import { allBeats } from './table.ts';

/** A hair, for the sums of the floats. */
const EPS = 1e-9;

/** The walk's timetable of the arrival, in ticks of a walk that began with it. */
export interface Arrival {
  /** The beat of the table it is the timetable of: the creature's key, its line of `does`, and its cues. */
  creature: string;
  does: number;
  cues: readonly string[];
  /** The tick the beat's cues are owed at: the first step of the walk, at the animal's nose where the crossing begins. */
  cueTick: number;
  /** The line it crosses on (`line_before` of world/layout.json), and its length in metres. */
  line: readonly Vec3[];
  lengthM: number;
  /** Its rest (the solid's `centre` in world/layout.json). */
  rest: Vec3;
  /** The crossing: from tick 0 at the line's start to this tick, at which its nose is at the line's end. */
  crossTicks: number;
  /** The tick from which it goes under, still gliding, and how far along the line its nose is then, in metres. */
  underFromTick: number;
  underFromM: number;
  /** The tick from which it is wholly under and not drawn: its nose at the line's end. */
  underTick: number;
  /** The last tick at which it is wholly under: from the next it comes up at its rest and is drawn again. */
  upFromTick: number;
  /** The tick from which it lies afloat at its rest. */
  afloatTick: number;
}

/** The animal of the arrival at a tick, as the walk's timetable has it. */
export interface ArrivalAt {
  /** Where it is: on the line of the crossing, under water between that line's end and its rest, or at its rest. */
  where: 'line' | 'under' | 'rest';
  /** How far along the line of the crossing its nose is, in metres: the whole line from the tick it is under. */
  alongM: number;
  /** Its place on the plan, at the layout's own height there: on the line its nose's; from the tick it is under its rest, the `centre` of its solid in the layout, which is its middle. */
  p: Vec3;
  /** How far under it lies, as a share of the depth at which its own code has it wholly under: 0 afloat, 1 wholly under. */
  under01: number;
  /** False where it is not drawn: wholly under. */
  drawn: boolean;
  /** True where it draws a wake: drawn, and gliding along the line. */
  wake: boolean;
}

const made = new WeakMap<World, Arrival>();

const fail = (why: string): never => { throw new Error(`The landing's arrival: ${why}`); };

/** The walk's timetable of the arrival, read once for a world from the layout, the table and `walk.build.arrival`. */
export function arrivalOf(world: World): Arrival {
  const kept = made.get(world);
  if (kept) return kept;
  const { layout, config } = world.sources;
  const first = allBeats(world.table).filter((b) => 'state' in b.on && b.on.state === world.table.first);
  const areas = [...new Set(first.map((b) => b.area))];
  const comers = layout.areas.filter((a) => areas.includes(a.id)).flatMap((a) => a.solids.filter((s) => s.moves && s.line_before !== undefined));
  if (comers.length !== 1) return fail(`the areas of the beats on the table's first state (${areas.join(', ') || 'none'}) hold ${comers.length} solids that move and have a \`line_before\` in world/layout.json; the animal of the arrival is the one.`);
  const solid = comers[0];
  const beats = first.filter((b) => solid.name.toLowerCase().includes(b.creature.toLowerCase()));
  if (beats.length !== 1) return fail(`${beats.length} beats on the table's first state are a creature's that "${solid.name}" is named after; the arrival is the one.`);
  const beat = beats[0];
  const vec = (p: readonly number[], what: string): Vec3 => (p.length === 3 && p.every((v) => Number.isFinite(v)) ? [p[0], p[1], p[2]] : fail(`${what} of "${solid.name}" in world/layout.json is no point of three numbers.`));
  const line = (solid.line_before ?? []).map((p) => vec(p, 'a point of `line_before`'));
  if (line.length < 2) return fail(`\`line_before\` of "${solid.name}" has ${line.length} points; a line has two or more.`);
  let lengthM = 0;
  for (let i = 1; i < line.length; i++) lengthM += Math.hypot(line[i][0] - line[i - 1][0], line[i][2] - line[i - 1][2]);
  if (!(lengthM > EPS)) return fail(`\`line_before\` of "${solid.name}" has no length.`);
  const keys = config.walk.build.arrival;
  if (keys === undefined) return fail('the config has no `walk.build.arrival`.');
  const ticks = (seconds: number, key: string, least: number): number => {
    const n = Math.round(seconds * config.clock.tickHz);
    return Number.isFinite(seconds) && n >= least ? n : fail(`\`walk.build.arrival.${key}\` is ${seconds}: ${least} tick${least === 1 ? '' : 's'} or more is wanted.`);
  };
  const crossTicks = ticks(keys.crossSeconds, 'crossSeconds', 1);
  const underTicks = ticks(keys.underSeconds, 'underSeconds', 1);
  const hiddenTicks = ticks(keys.hiddenSeconds, 'hiddenSeconds', 0);
  const upTicks = ticks(keys.upSeconds, 'upSeconds', 1);
  if (underTicks > crossTicks) return fail(`\`walk.build.arrival.underSeconds\` (${keys.underSeconds}) is longer than \`crossSeconds\` (${keys.crossSeconds}): it goes under while it crosses.`);
  const underFromTick = crossTicks - underTicks;
  const upFromTick = crossTicks + hiddenTicks;
  const out: Arrival = {
    creature: beat.creature, does: beat.does, cues: beat.cues ?? [], cueTick: 1,
    line, lengthM, rest: vec(solid.centre, 'the `centre`'),
    crossTicks, underFromTick, underFromM: (lengthM * underFromTick) / crossTicks, underTick: crossTicks, upFromTick, afloatTick: upFromTick + upTicks,
  };
  made.set(world, out);
  return out;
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

/** The animal of the arrival at a tick of a walk that began with it. It crosses at one speed. */
export function arrivalAt(world: World, tick: number): ArrivalAt {
  const a = arrivalOf(world);
  if (tick >= a.afloatTick) return { where: 'rest', alongM: a.lengthM, p: a.rest, under01: 0, drawn: true, wake: false };
  if (tick > a.upFromTick) return { where: 'rest', alongM: a.lengthM, p: a.rest, under01: (a.afloatTick - tick) / (a.afloatTick - a.upFromTick), drawn: true, wake: false };
  if (tick >= a.underTick) return { where: 'under', alongM: a.lengthM, p: a.rest, under01: 1, drawn: false, wake: false };
  const t = Math.max(0, tick);
  const alongM = (a.lengthM * t) / a.crossTicks;
  const under01 = t <= a.underFromTick ? 0 : (t - a.underFromTick) / (a.underTick - a.underFromTick);
  return { where: 'line', alongM, p: along(a.line, alongM), under01, drawn: true, wake: t > 0 };
}

/**
 * Whether a walk begins with the arrival: it is made in the table's first state and at no set-back's preset. The
 * word is the one the boat's glide in goes by. What it is asked with is what a system's `make` is given.
 */
export function arrivalBegins(world: World, at: { preset: string; table: { at: string } }): boolean {
  return at.table.at === world.table.first && !setBackPresets(world).some((back) => back.name === at.preset);
}
