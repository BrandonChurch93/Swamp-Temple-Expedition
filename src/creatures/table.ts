// What both creatures read of the walk's table and of the config: the beats of a creature, found by the first
// words of the line of its `does` as the table finds them (never by an index), the acts and the states the beats
// hang on, and the numbers of a creature's `build` in the config, each checked as it is read.
import type { World } from '../walk/contract.ts';
import type { BigCreature } from '../walk/sources.ts';
import type { ActRow, BeatRow } from '../walk/types.ts';

const fail = (what: string): never => { throw new Error(`The creatures: ${what}`); };

/** A creature of the config that has a unit of its own. */
export function creatureOf(world: World, id: string): BigCreature {
  const c = world.sources.config.creatures[id];
  if (!c || Array.isArray(c) || typeof c === 'string') return fail(`\`${id}\` is no creature of the config.`);
  return c;
}

/** The area of a creature: the one its unit names in `units` of the config, where every thing drawn names its unit. */
export function areaOf(world: World, id: string): string {
  const unit = creatureOf(world, id).unit;
  const found = world.sources.config.units[unit];
  if (!found || typeof found.area !== 'string') return fail(`the unit \`${unit}\` of \`${id}\` is no unit of the config with an area.`);
  return found.area;
}

/** The beat of a creature whose line of `does` starts with these words. There is one, or this fails. */
export function beatOf(world: World, creature: string, starts: string): BeatRow {
  const does = creatureOf(world, creature).does;
  const lines = does.filter((line) => line.startsWith(starts));
  if (lines.length !== 1) return fail(`\`${creature}\` has ${lines.length} lines in its \`does\` that start with "${starts}".`);
  // The beat of that line: the table keeps, with each beat, which line of `does` it is.
  const found = world.table.areas.flatMap((a) => a.beats).filter((b) => b.creature === creature && does[b.does] === lines[0]);
  if (found.length !== 1) return fail(`the table has ${found.length} beats of \`${creature}\` for "${starts}".`);
  return found[0];
}

/** Every beat of a creature, in the order of the route. */
export function beatsOf(world: World, creature: string): BeatRow[] {
  return world.table.areas.flatMap((a) => a.beats).filter((b) => b.creature === creature);
}

/** An act of the table, by its id. */
export function actOf(world: World, id: string): ActRow {
  for (const a of world.table.areas) for (const act of a.acts) if (act.id === id) return act;
  return fail(`the table has no act \`${id}\`.`);
}

/** The state a beat starts in: its own state, or the state its act leads to. */
export function stateOfBeat(world: World, beat: BeatRow): string {
  return 'state' in beat.on ? beat.on.state : actOf(world, beat.on.act).to;
}

/** True where a beat starts as the table goes from one state to another in a tick. */
export function beatStarts(world: World, beat: BeatRow, from: string, to: string): boolean {
  if (from === to) return false;
  if ('state' in beat.on) return beat.on.state === to;
  const act = actOf(world, beat.on.act);
  return act.from === from && act.to === to;
}

/** Where a state stands along the route: the states of the table counted in the order of its areas. -1 for no state of it. */
export function routeIndex(world: World, state: string): number {
  let n = 0;
  for (const a of world.table.areas) for (const s of a.states) { if (s.id === state) return n; n += 1; }
  return -1;
}

/** The numbers a creature keeps under `build` in the config. A key that is not there, or is no number, fails by its name. */
export function buildOf(world: World, creature: string): Record<string, unknown> {
  const build = (creatureOf(world, creature) as unknown as { build?: unknown }).build;
  if (typeof build !== 'object' || build === null || Array.isArray(build)) return fail(`creatures.${creature}.build is not in the config.`);
  return build as Record<string, unknown>;
}

export function numberOf(build: Record<string, unknown>, creature: string, key: string): number {
  const v = build[key];
  if (typeof v !== 'number' || !Number.isFinite(v)) return fail(`creatures.${creature}.build.${key} is not a number in the config.`);
  return v;
}

export function numbersOf(build: Record<string, unknown>, creature: string, key: string, count?: number): number[] {
  const v = build[key];
  if (!Array.isArray(v) || v.some((x) => typeof x !== 'number' || !Number.isFinite(x)) || (count !== undefined && v.length !== count)) {
    return fail(`creatures.${creature}.build.${key} is not a list of ${count ?? 'some'} numbers in the config.`);
  }
  return v as number[];
}

/** A list of points [x, y, z] under a key of `build`. */
export function pointsOf(build: Record<string, unknown>, creature: string, key: string, count: number): [number, number, number][] {
  const v = build[key];
  const ok = Array.isArray(v) && v.length === count && v.every((p) => Array.isArray(p) && p.length === 3 && p.every((x) => typeof x === 'number' && Number.isFinite(x)));
  if (!ok) return fail(`creatures.${creature}.build.${key} is not a list of ${count} points in the config.`);
  return v as [number, number, number][];
}
