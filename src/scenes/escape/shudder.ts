// The shudder of the escape as the world shows it. For the view: kit/02-SUBJECT.md row 376, "Nothing shakes the
// walker's view: the flood shakes things in the world, not the view", and kit/04-LOOK.md row 67, "No camera path,
// no zoom, no added shake" (the lead's rulings EC-2, EC-3 and EC-6 of Dec 14, 2026). From the tick the
// escape's system gives the shudder's cue (E11) in a run of a room, named made things of that room rattle for
// `units.escape.build.eventCues.rattleSeconds`, each a few millimetres off its place, fading. Drawn things are
// moved and none is added; nothing is turned; no solid, no floor and no water is touched. A rattling thing is
// drawn only: it has no solid and moves `rattleM` (0.008 m) at most, so a walker who is off the line of the way
// and stands at one meets nothing new. The escape's system reads his feet for the two places of its cues and
// writes nothing of him: his view never answers. The flooded room has no such thing: its shudder is heard and
// not seen. And the whip of a root (E10) is shown the same way, by the same numbers: the one root overhead that
// cue is given at rattles from the cue's tick, and no other thing (the lead's ruling EC-6, point 6).
// This file holds what the rooms' folders share: the numbers of the config, what the escape's slot says
// of its last shudder, the mark a room's slot keeps of it, which things may rattle, and how far each stands off
// its place at a tick. It reads the rooms' bake tables through the rooms' own modules and is read by the rooms'
// systems and drawings; it does not read the escape's system (the heart's system is read by it).
import type { DrawThing } from '../../core/draw.ts';
import { hash01, hashText } from '../../core/random.ts';
import type { TickContext, Vec3 } from '../../walk/contract.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { bake as boughsBake } from '../heart/crown.ts';
import { bake as heartBake } from '../heart/stone.ts';
import { areaOf, boundsOf, kept } from '../logrun/blockout.ts';
import { dressed as logRunDressed } from '../logrun/dressing.ts';
import { bake as logRunBake } from '../logrun/stone.ts';
import { bake as hallBake } from '../roots/dressing.ts';
import { UNIT, wayOut } from './way.ts';

/** The numbers of the escape's three cues at events of its own, and of the rattle: `units.escape.build.eventCues`. */
export interface EventCues {
  shudderLeastSeconds: number; shudderMostSeconds: number;
  debrisLeastSeconds: number; debrisMostSeconds: number;
  rootsLeastSeconds: number; rootsMostSeconds: number;
  debrisAheadM: number; debrisOverM: number; debrisBesideM: number;
  rattleSeconds: number; rattleM: number; rattleHz: number;
}

const KEYS: (keyof EventCues)[] = ['shudderLeastSeconds', 'shudderMostSeconds', 'debrisLeastSeconds', 'debrisMostSeconds', 'rootsLeastSeconds', 'rootsMostSeconds', 'debrisAheadM', 'debrisOverM', 'debrisBesideM', 'rattleSeconds', 'rattleM', 'rattleHz'];

/**
 * The block of the config, or nothing where the config has none: then the escape gives none of the three cues
 * and nothing rattles (the world "with the cues off" that the tests hold the walker's view against). A block that
 * is there is held to its notes: every number a number, the least seconds above zero and no more than the most.
 */
export function eventCuesOf(sources: WalkSources): EventCues | undefined {
  return kept(sources, 'escape/the cues at events', () => {
    const block = (sources.config.units as unknown as Record<string, { build?: { eventCues?: EventCues } }>)[UNIT]?.build?.eventCues;
    if (block === undefined) return undefined;
    for (const key of KEYS) if (typeof block[key] !== 'number' || !Number.isFinite(block[key]) || block[key] < 0) throw new Error(`The escape's cues at events: units.escape.build.eventCues.${key} is no number of nought or more.`);
    for (const of of ['shudder', 'debris', 'roots'] as const) {
      const [least, most] = [block[`${of}LeastSeconds`], block[`${of}MostSeconds`]];
      if (!(least > 0) || most < least) throw new Error(`The escape's cues at events: units.escape.build.eventCues.${of}LeastSeconds is to be above zero and no more than ${of}MostSeconds.`);
    }
    return block;
  });
}

/** What the escape's slot says of its last shudder while its rattle lasts: the tick its cue was given at, the unit of the room it was given in, and its draw of the stream (a whole number). */
export interface Shook { tick: number; unit: string; phase: number }

/** The mark a room's slot keeps of one shudder while its things rattle from it: the tick of the shudder and its draw of the stream. */
export interface Rattle { fromTick: number; phase: number }

/** The marks of a room's slot, the oldest first; none while nothing rattles (the key `rattle` is then absent). A room's slot is its folder's own; the key is read here and written here alone. */
export const rattlesOf = (slot: unknown): readonly Rattle[] => (slot as { rattle?: Rattle[] } | undefined | null)?.rattle ?? [];

/** The whole ticks a rattle lasts. */
export const rattleTicks = (numbers: EventCues, tickHz: number): number => Math.round(numbers.rattleSeconds * tickHz);

/**
 * What the escape's slot says of the last whip of a root (E10) while that root rattles: the tick its cue was given
 * at, the unit of its room, the part of the one root it was given at, and its run's draw of the stream. It is
 * written only for a root that may rattle (`mayRattle`), under the key `whipped`.
 */
export interface Whipped { tick: number; unit: string; part: string; phase: number }

/** The mark a room's slot keeps of one whip while its root rattles from it: a rattle's mark, and the part of the one root that rattles by it. Under the key `whipped`, the oldest first. */
export interface Whip extends Rattle { part: string }

/** The marks of the whips in a room's slot, the oldest first; none while no root rattles from one (the key `whipped` is then absent). */
export const whipsOf = (slot: unknown): readonly Whip[] => { const has = (slot as { whipped?: unknown } | undefined | null)?.whipped; return Array.isArray(has) ? (has as Whip[]) : []; };

/** The escape's slot with the mark of its last whip written in, or without the key where there is none. */
export function withWhipped<S>(slot: S, whipped: Whipped | undefined): S {
  const has = (slot as { whipped?: Whipped }).whipped;
  if (has === whipped || (has !== undefined && whipped !== undefined && has.tick === whipped.tick && has.unit === whipped.unit && has.part === whipped.part && has.phase === whipped.phase)) return slot;
  const { whipped: _was, ...rest } = slot as S & { whipped?: Whipped };
  return (whipped ? { ...rest, whipped: { tick: whipped.tick, unit: whipped.unit, part: whipped.part, phase: whipped.phase } } : rest) as S;
}

/** A slot without the key `whipped`. */
function whipOff<S>(slot: S): S {
  if ((slot as { whipped?: unknown } | undefined | null)?.whipped === undefined) return slot;
  const { whipped: _was, ...rest } = slot as S & { whipped?: unknown };
  return rest as S;
}

/** A slot without the key `rattle`. */
function shudderOff<S>(slot: S): S {
  if ((slot as { rattle?: Rattle[] } | undefined | null)?.rattle === undefined) return slot;
  const { rattle: _was, ...rest } = slot as S & { rattle?: Rattle[] };
  return rest as S;
}

/** The slot without its marks, of the shudders and of the whips: after a set-back every thing stands at its place again (kit/03-METHOD.md, The escape: what falls stands again). */
export const rattleOff = <S>(slot: S): S => whipOff(shudderOff(slot));

/**
 * A room's slot after a tick, with the marks of the shudders its things rattle from: one taken from the escape's
 * slot as it stood a tick ago (so that the order of the systems says nothing), where that shudder was given in
 * this room and is newer than every mark kept; each kept from the room's own slot of the tick before while its
 * rattle lasts, also where the walker has left the room (a rattle already begun runs out as it would); and each
 * gone once it has run out, the key with the last of them. A second shudder ends no first one: both run out.
 * The marks of the whips of the roots are kept beside them in the same way (`whipNext`).
 */
export function rattleNext<S>(slot: S, before: S, unit: string, tick: Pick<TickContext, 'tick' | 'before' | 'world'>): S {
  return whipNext(shudderNext(slot, before, unit, tick), before, unit, tick);
}

function shudderNext<S>(slot: S, before: S, unit: string, tick: Pick<TickContext, 'tick' | 'before' | 'world'>): S {
  const numbers = eventCuesOf(tick.world.sources);
  const was = rattlesOf(before);
  const shook = (tick.before.slots[UNIT] as { shook?: Shook } | undefined)?.shook;
  if (numbers === undefined || (was.length === 0 && shook === undefined)) return shudderOff(slot);
  const whole = rattleTicks(numbers, tick.world.sources.config.clock.tickHz);
  const taken = shook !== undefined && shook.unit === unit && was.every((r) => shook.tick > r.fromTick) ? [...was, { fromTick: shook.tick, phase: shook.phase }] : was;
  const now = taken.filter((r) => tick.tick - r.fromTick < whole);
  if (now.length === 0) return shudderOff(slot);
  const has = rattlesOf(slot);
  if (has.length === now.length && now.every((r, i) => has[i].fromTick === r.fromTick && has[i].phase === r.phase)) return slot;
  return { ...shudderOff(slot), rattle: now.map((r) => ({ fromTick: r.fromTick, phase: r.phase })) } as S;
}

/**
 * The same for the whips of the roots (E10), under the key `whipped`: a mark taken from the escape's slot as it
 * stood a tick ago, where that whip was given in this room and is newer than every mark kept; each kept while its
 * rattle lasts, and each gone once it has run out, the key with the last of them.
 */
function whipNext<S>(slot: S, before: S, unit: string, tick: Pick<TickContext, 'tick' | 'before' | 'world'>): S {
  const numbers = eventCuesOf(tick.world.sources);
  const was = whipsOf(before);
  const whipped = (tick.before.slots[UNIT] as { whipped?: Whipped } | undefined)?.whipped;
  if (numbers === undefined || (was.length === 0 && whipped === undefined)) return whipOff(slot);
  const whole = rattleTicks(numbers, tick.world.sources.config.clock.tickHz);
  const taken = whipped !== undefined && whipped.unit === unit && was.every((r) => whipped.tick > r.fromTick) ? [...was, { fromTick: whipped.tick, phase: whipped.phase, part: whipped.part }] : was;
  const now = taken.filter((r) => tick.tick - r.fromTick < whole);
  if (now.length === 0) return whipOff(slot);
  const has = whipsOf(slot);
  if (has.length === now.length && now.every((r, i) => has[i].fromTick === r.fromTick && has[i].phase === r.phase && has[i].part === r.part)) return slot;
  return { ...whipOff(slot), whipped: now.map((r) => ({ fromTick: r.fromTick, phase: r.phase, part: r.part })) } as S;
}

/** How a thing rattles: one that hangs or stands over the walker's head sways sideways; one that lies on a floor hops, and never stands under its place. */
export type How = 'sways' | 'hops';

/** A thing named to rattle: its part and name in its room's bake table, its box there in the layout's frame (none where the table gives none), and how it rattles. */
export interface Rattler { unit: string; part: string; name: string; how: How; min?: readonly number[]; max?: readonly number[] }

interface Row { part: string; name: string; min?: number[]; max?: number[] }

/**
 * The made things named to rattle, room by room, by the names their bake tables give them (the lead's ruling
 * EC-3, point 3 (d): the rows of the plan as listed). A name a new bake no longer holds names nothing, and
 * nothing rattles for it. The flooded room names none (point 3 (c)).
 */
const NAMED: { unit: string; rows: readonly Row[]; names: readonly (readonly [string, How])[] }[] = [
  { unit: heartBake.unit, rows: [...heartBake.dressing, ...boughsBake.dressing], names: [
    ['Fallen block carved with ripple rings before the passage wall', 'hops'],
    ['Ferns on the paving', 'hops'],
    ['Orchids at the foot of the tree', 'hops'],
    ['Low boughs of the giant tree, with their leaves', 'sways'],
  ] },
  { unit: hallBake.unit, rows: hallBake.dressing, names: [
    ['Roots through: Near hole in the roof', 'sways'],
    ['Roots through: Hole in the roof above the webs', 'sways'],
    ['Roots hanging from the vault before the webs', 'sways'],
    ['Veil of web: Hole in the roof above the webs', 'sways'],
  ] },
  { unit: logRunBake.unit, rows: logRunDressed, names: [
    ['Rootlets under: Roof slabs, near', 'sways'],
    ['Rootlets under: Roof slabs, far', 'sways'],
    ['Roots through: Hole in the roof', 'sways'],
    ['Fallen branch on the floor at the left', 'hops'],
  ] },
];

/** The units whose things are named to rattle. */
export const rattleUnits: string[] = NAMED.map((n) => n.unit);

/** Every thing named to rattle that its room's bake table holds, whether it may rattle or not. */
export function namedToRattle(unit?: string): Rattler[] {
  return NAMED.filter((n) => unit === undefined || n.unit === unit).flatMap((n) => n.names.flatMap(([name, how]): Rattler[] => {
    const row = n.rows.find((r) => r.name === name);
    return row ? [{ unit: n.unit, part: row.part, name, how, ...(row.min && row.max ? { min: row.min, max: row.max } : {}) }] : [];
  }));
}

/** How far a point lies from a stretch between two points, seen from above. */
function fromStretch(p: readonly [number, number], a: readonly number[], b: readonly number[]): number {
  const [dx, dz] = [b[0] - a[0], b[2] - a[2]];
  const length = dx * dx + dz * dz;
  const share = length === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[2]) * dz) / length));
  return Math.hypot(p[0] - (a[0] + dx * share), p[1] - (a[2] + dz * share));
}

/** How far a point lies from the line of the way out, seen from above. */
export function fromWay(way: readonly (readonly number[])[], x: number, z: number): number {
  let best = Infinity;
  for (let i = 0; i + 1 < way.length; i += 1) best = Math.min(best, fromStretch([x, z], way[i], way[i + 1]));
  return best;
}

/** How far a box lies from the line of the way out, seen from above: nought where the way passes under, over or through it. */
export function boxFromWay(way: readonly (readonly number[])[], min: readonly number[], max: readonly number[]): number {
  const within = (p: readonly number[]): boolean => p[0] >= min[0] && p[0] <= max[0] && p[2] >= min[2] && p[2] <= max[2];
  const corners: [number, number][] = [[min[0], min[2]], [max[0], min[2]], [max[0], max[2]], [min[0], max[2]]];
  const sides = corners.map((c, i): [number[], number[]] => [[c[0], 0, c[1]], [corners[(i + 1) % 4][0], 0, corners[(i + 1) % 4][1]]]);
  const crosses = (a: readonly number[], b: readonly number[], c: readonly number[], d: readonly number[]): boolean => {
    const turn = (p: readonly number[], q: readonly number[], r: readonly number[]): number => Math.sign((q[0] - p[0]) * (r[2] - p[2]) - (q[2] - p[2]) * (r[0] - p[0]));
    return turn(a, b, c) !== turn(a, b, d) && turn(c, d, a) !== turn(c, d, b);
  };
  let best = Infinity;
  for (let i = 0; i + 1 < way.length; i += 1) {
    const [a, b] = [way[i], way[i + 1]];
    if (within(a) || within(b) || sides.some(([c, d]) => crosses(a, b, c, d))) return 0;
    for (const c of corners) best = Math.min(best, fromStretch(c, a, b));
    for (const [c, d] of sides) best = Math.min(best, fromStretch([a[0], a[2]], c, d), fromStretch([b[0], b[2]], c, d));
  }
  return best;
}

/** The highest floor of the way out inside a unit's area, seen from above: what a head height in that room is counted over. */
export function wayFloorOf(sources: WalkSources, unit: string): number {
  const b = boundsOf(areaOf(sources, unit));
  const inRoom = wayOut(sources).filter((p) => p[0] >= b.min[0] && p[0] <= b.max[0] && p[2] >= b.min[2] && p[2] <= b.max[2]);
  return inRoom.length === 0 ? b.min[1] : Math.max(...inRoom.map((p) => p[1]));
}

/** How high over a floor the top of the walker's head is counted: his eyes' height and half his body's width more. */
export const headOverFloorM = (sources: WalkSources): number => sources.config.walk.eyeHeightM + sources.config.walk.bodyWidthM / 2;

/**
 * Whether a named thing may rattle (the plan's row 19, which the lead's ruling EC-3, point 3 (d), lets decide):
 * its box in the layout's frame, grown on every side by the most a rattle moves it, lies wholly over the walker's
 * head on the highest floor of the way in its room, or at least half a body's width beside the line of the way
 * out. So no rattling thing lies on the line of the way or under the height of a head on it. A walker who is off
 * that line can stand at one: it is drawn only, has no solid and moves `rattleM` (0.008 m) at most. A thing
 * whose table gives no box cannot be held to this and stays still.
 */
export function mayRattle(sources: WalkSources, thing: Pick<Rattler, 'unit' | 'min' | 'max'>, numbers: Pick<EventCues, 'rattleM'> | undefined = eventCuesOf(sources)): boolean {
  if (numbers === undefined || thing.min === undefined || thing.max === undefined) return false;
  const grow = numbers.rattleM;
  const overHead = thing.min[1] - grow >= wayFloorOf(sources, thing.unit) + headOverFloorM(sources);
  const beside = boxFromWay(wayOut(sources), [thing.min[0] - grow, 0, thing.min[2] - grow], [thing.max[0] + grow, 0, thing.max[2] + grow]) >= sources.config.walk.bodyWidthM / 2;
  return overHead || beside;
}

/** The things of a unit that rattle at a shudder: those named that may. By part. */
export function rattlersOf(sources: WalkSources, unit: string): ReadonlyMap<string, Rattler> {
  return kept(sources, `escape/what rattles/${unit}`, () => new Map(namedToRattle(unit).filter((r) => mayRattle(sources, r)).map((r) => [r.part, r])));
}

/** The things named to rattle that stay still: those the check above does not let move. They are named to the lead, and nothing of them is changed. */
export const stayStill = (sources: WalkSources): Rattler[] => namedToRattle().filter((r) => !mayRattle(sources, r));

const NONE: Vec3 = [0, 0, 0];

/**
 * How strong one shudder's rattle stands at a tick, from 0 to 1: nothing at the shudder's own tick, at the tick
 * its rattle ends and ever after; between them it swells over its first beat and fades to nothing over the
 * rattle's seconds.
 */
function strengthOf(numbers: EventCues, tickHz: number, rattle: Rattle, tick: number): number {
  const ticks = tick - rattle.fromTick;
  const whole = rattleTicks(numbers, tickHz);
  if (!(ticks > 0 && ticks < whole) || !(numbers.rattleM > 0)) return 0;
  return (1 - ticks / whole) ** 2 * Math.min(1, (ticks / tickHz) * numbers.rattleHz);
}

/**
 * How far one shudder has a thing off its place at a tick: the thing shakes at about `rattleHz`, with phases of
 * its own from the shudder's draw of the stream and from its name, never farther off than `rattleM` times the
 * rattle's strength at the tick (`strengthOf`). A thing that sways moves sideways alone; a thing that hops moves
 * up alone.
 */
function shakeBy(numbers: EventCues, tickHz: number, rattle: Rattle, part: string, how: How, tick: number, strength: number): Vec3 {
  if (!(strength > 0)) return NONE;
  const seconds = (tick - rattle.fromTick) / tickHz;
  const seed = hashText(part);
  const turn = (k: number): number => 2 * Math.PI * hash01(seed, k, rattle.phase);
  const beat = 2 * Math.PI * numbers.rattleHz * seconds;
  if (how === 'hops') return [0, numbers.rattleM * strength * Math.abs(Math.sin(beat / 2 + turn(1))), 0];
  // Two shakes across each other at rates a little apart, each at most the half of the square: together never over `rattleM`.
  const other = 1 + 0.25 * (hash01(seed, 4, rattle.phase) - 0.5);
  const reach = (numbers.rattleM * strength) / Math.SQRT2;
  return [reach * Math.sin(beat + turn(2)), 0, reach * Math.sin(beat * other + turn(3))];
}

/**
 * How far a thing stands off its place at a tick, from every shudder whose rattle lasts: the sum of what each
 * has it off by (`shakeBy`), and where two rattles meet and their strengths together are over one, that sum made
 * smaller by their strengths together: so the thing is never farther off than `rattleM`, and it never stands
 * held at that most from one tick to the next. A thing that hops never stands under its place. A function of
 * the tick: no state of it is kept from one tick to the next.
 */
export function rattleBy(numbers: EventCues, tickHz: number, rattles: readonly Rattle[], part: string, how: How, tick: number): Vec3 {
  let by: Vec3 = NONE;
  let together = 0;
  for (const rattle of rattles) {
    const strength = strengthOf(numbers, tickHz, rattle, tick);
    const one = shakeBy(numbers, tickHz, rattle, part, how, tick, strength);
    if (one === NONE) continue;
    together += strength;
    by = [by[0] + one[0], by[1] + one[1], by[2] + one[2]];
  }
  return together > 1 ? [by[0] / together, by[1] / together, by[2] / together] : by;
}

/**
 * A room's list of things to draw with its rattling things moved as the tick has them: each made file of a
 * thing that rattles stands off its place by `rattleBy`, turned as it was; every other thing, and every thing
 * while the room's slot bears no mark, is handed on as it is, in its order. Nothing is added and nothing left out.
 * The one root a whip was given at stands off its place in the same way, from that whip's tick (the key `whipped`).
 */
export function withRattle(list: readonly DrawThing[], unit: string, slot: unknown, tick: number, world: { sources: WalkSources }): DrawThing[] {
  const rattles = rattlesOf(slot);
  const whips = whipsOf(slot);
  const numbers = eventCuesOf(world.sources);
  if ((rattles.length === 0 && whips.length === 0) || numbers === undefined) return list as DrawThing[];
  const rattlers = rattlersOf(world.sources, unit);
  const hz = world.sources.config.clock.tickHz;
  return list.map((thing) => {
    if (thing.is !== 'model') return thing;
    // A root rattles from the shudders of its room where it is named to, and from each whip given at it; it sways. Together never farther than `rattleM` (`rattleBy`).
    const of = rattlers.get(thing.part);
    const own = whips.filter((w) => w.part === thing.part);
    const from = [...(of ? rattles : []), ...own];
    if (from.length === 0) return thing;
    const by = rattleBy(numbers, hz, from, thing.part, of?.how ?? 'sways', tick);
    if (by[0] === 0 && by[1] === 0 && by[2] === 0) return thing;
    return { ...thing, pose: { p: [thing.pose.p[0] + by[0], thing.pose.p[1] + by[1], thing.pose.p[2] + by[2]], q: [...thing.pose.q] } };
  });
}
