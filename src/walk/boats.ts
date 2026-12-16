// The lists of the two boats (kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md, rules 3 and 4; the
// lead's rulings of Dec 3, 2026, 8:44 PM and 9:48 PM MT): free walkers who press off the flat boat while it glides
// in at the landing, at its rest there, and from the tick the table takes the boarding to the end of its line in
// the escape. "The boat's edge is shut to the water on every side, while it glides in on its `line_in` and at its
// rest ... The way off is over the bow onto the platform, once the boat lies at its rest." "From the tick he
// boards, the boat's edge is shut to the water on every side, for the whole ride out."
//
// A list of the landing is made at the preset of the table's first unit, as every walk begins. A list of the
// escape follows the performer's list to a tick and leaves it there (rule 4; the lead's ruling of Dec 4, 2026,
// 12:39 AM MT): the last tick at which he stands on the land in the state he boards the boat from, before he
// goes down the flight (`leavesHere`). No free walker comes there from a preset: the logs of the way out are in
// his way. The following is one, shared: the caller follows his list once and hands in the state at that tick,
// and each list names the tick. Whose the boarding is, and the boat's line, are the escape's
// folder's: both are handed in (Ride), and nothing here reads a slot of another folder.
//
// Every number is read from the config, the layout and the state.
import type { Floor, Shape, World, WorldState } from './contract.ts';
import { Driven, freeFigures, type FreeList } from './free.ts';
import { inside, topOf, turned } from './geometry.ts';
import { makeState, movingOf } from './state.ts';
import { allStates } from './table.ts';

/** A hair, in metres, for the sums of the floats. */
const EPS_M = 1e-9;

/** A place or a way of the plan: x and z. */
type Plan = readonly [number, number];

/** The floor that moves under his feet: his feet in it, seen from above, at its top. */
export function deckUnder(world: World, s: WorldState): Floor | undefined {
  return movingOf(world, s).flatMap((m) => m.moving.floors).find((f) => inside(f.shape, s.walker.feet[0], s.walker.feet[2]) && topOf(f.shape) === s.walker.feet[1]);
}

/** The eight ways a walker presses off a boat: across each edge and over each corner, by the way the boat goes. */
export function waysOff(ahead: Plan): { name: string; way: Plan }[] {
  const length = Math.hypot(ahead[0], ahead[1]);
  const a: Plan = [ahead[0] / length, ahead[1] / length];
  // To the right of one who looks the way the boat goes, seen from above.
  const r: Plan = [-a[1], a[0]];
  const sum = (p: Plan, q: Plan): Plan => [p[0] + q[0], p[1] + q[1]];
  const back: Plan = [-a[0], -a[1]];
  const left: Plan = [-r[0], -r[1]];
  return [
    { name: 'ahead', way: a }, { name: 'behind', way: back }, { name: 'left', way: left }, { name: 'right', way: r },
    { name: 'ahead-left', way: sum(a, left) }, { name: 'ahead-right', way: sum(a, r) }, { name: 'behind-left', way: sum(back, left) }, { name: 'behind-right', way: sum(back, r) },
  ];
}

/** The name of a list: its group, its kind and what it does. */
const nameOf = (group: FreeList['group'], kind: FreeList['kind'], what: string): string => `${group}/${kind}/${what}`;

function listOf(d: Driven, group: FreeList['group'], kind: FreeList['kind'], what: string, seed: number, preset: string, leavesAtTick?: number): FreeList {
  return { name: nameOf(group, kind, what), group, kind, gait: 'walk', seed, preset, ...(leavesAtTick === undefined ? {} : { leavesAtTick }), inputs: d.inputs, firstDownTick: d.firstDownTick, firstWetTick: d.firstWetTick, setBackTick: d.setBackTick };
}

/** How far a walker comes in the ticks he presses, at any gait: a place that far off is one he presses toward for the whole of them. */
const farOf = (world: World): number => freeFigures(world).pressTicks * world.sources.config.walk.runSpeedMps * world.tickSeconds;

/** Presses one way, tick by tick, for so many ticks or until `until` holds: the place he presses toward goes with him. */
function pressWay(world: World, d: Driven, way: Plan, ticks: number, until?: (d: Driven) => boolean): void {
  const far = farOf(world);
  for (let i = 0; i < ticks; i++) {
    if (until?.(d)) return;
    const [x, , z] = d.state.walker.feet;
    d.press([x + way[0] * far, z + way[1] * far], 1);
  }
}

/** The glide in at the landing, by a walker who stands still on the boat: the ticks it takes, and the way it goes. */
export interface GlideIn { preset: string; seed: number; ticks: number; ahead: Plan }

const glides = new WeakMap<World, GlideIn>();

export function glideIn(world: World): GlideIn {
  const known = glides.get(world);
  if (known) return known;
  const figures = freeFigures(world);
  const preset = world.table.first.split('.')[0];
  const seed = world.sources.config.seed;
  const d = new Driven(world, makeState(world, seed, preset));
  const first = deckUnder(world, d.state);
  if (!first) throw new Error(`The boats' lists: the walker of the preset \`${preset}\` is made on no floor that moves.`);
  let was = first.shape.centre;
  let ticks = 0;
  for (;;) {
    d.stand(1);
    const deck = deckUnder(world, d.state);
    if (!deck) throw new Error(`The boats' lists: a walker who stands still on the boat of \`${preset}\` is off it at tick ${d.state.tick}.`);
    const now = deck.shape.centre;
    if (now[0] === was[0] && now[2] === was[2]) break;
    was = now;
    ticks += 1;
    if (ticks > figures.standTicks) throw new Error(`The boats' lists: the boat of \`${preset}\` has not come to its rest after ${ticks} ticks.`);
  }
  const ahead: Plan = [was[0] - first.shape.centre[0], was[2] - first.shape.centre[2]];
  if (ticks === 0 || Math.hypot(ahead[0], ahead[1]) <= EPS_M) throw new Error(`The boats' lists: the boat of \`${preset}\` does not come in: it lies still from the first tick.`);
  const glide: GlideIn = { preset, seed, ticks, ahead };
  glides.set(world, glide);
  return glide;
}

/**
 * The lists on the boat at the landing (rule 4): "lists that press toward each side, each corner, the bow and the
 * stern, from the tick the boat starts in to the tick it lies at its rest. At its rest: lists that press toward
 * each side and the stern for 10 s, and one that goes over the bow." The bow is the end that goes ahead. The one
 * over the bow goes to the next point of the area's path, on the platform.
 */
export function boatLists(world: World): FreeList[] {
  const figures = freeFigures(world);
  const glide = glideIn(world);
  const made = (): Driven => new Driven(world, makeState(world, glide.seed, glide.preset));
  const out: FreeList[] = [];
  for (const { name, way } of waysOff(glide.ahead)) {
    const d = made();
    // To the tick it lies at its rest: in the tick after it the bow is open.
    pressWay(world, d, way, glide.ticks);
    out.push(listOf(d, 'boat', 'press', `glide/${name}`, glide.seed, glide.preset));
  }
  for (const { name, way } of waysOff(glide.ahead).filter((w) => ['behind', 'left', 'right'].includes(w.name))) {
    const d = made();
    d.stand(glide.ticks);
    pressWay(world, d, way, figures.pressTicks);
    out.push(listOf(d, 'boat', 'press', `rest/${name}`, glide.seed, glide.preset));
  }
  const area = world.sources.layout.areas.find((a) => a.unit === glide.preset && a.path.length > 1);
  if (!area) throw new Error(`The boats' lists: the area of \`${glide.preset}\` has no second point of its path to step off onto.`);
  const d = made();
  d.stand(glide.ticks);
  const p = area.path[1].p;
  if (!d.to([p[0], p[2]], false)) throw new Error(`The boats' lists: from the boat at its rest a walker does not come to the next point of the path (x ${p[0]}, z ${p[2]}).`);
  out.push(listOf(d, 'boat', 'off', 'rest/ahead', glide.seed, glide.preset));
  return out;
}

/** The unit the performer's list begins in: the table's first. A list that leaves his list names it as its preset. */
const firstUnit = (world: World): string => allStates(world.table).find((s) => s.id === world.table.first)?.unit ?? world.table.first;

/** What the escape's folder hands in: the state he boards the boat from, the states in which it carries him, and the boat's line (world/layout.json). */
export interface Ride {
  from: string;
  carried: readonly string[];
  line: readonly (readonly number[])[];
}

/** Where the way out leaves the land for the boat (`land`, the last point of the path before it, and `onto`, the next, in it), and the boat as it waits there. */
export interface RideSite { unit: string; seed: number; land: readonly number[]; onto: readonly number[]; boat: Extract<Shape, { kind: 'box' }>; centre: Plan; ahead: Plan; endBy: Plan }

export function rideSite(world: World, ride: Ride): RideSite {
  const row = allStates(world.table).find((s) => s.id === ride.from);
  if (!row) throw new Error(`The boats' lists: the table has no state \`${ride.from}\`.`);
  const [start, next, end] = [ride.line[0], ride.line[1], ride.line[ride.line.length - 1]];
  for (const area of world.sources.layout.areas.filter((a) => a.unit === row.unit)) {
    const boat = area.solids.find((s) => s.moves && s.line !== undefined && s.line.length > 1 && s.line[0][0] === start[0] && s.line[0][2] === start[2] && s.shape === 'box' && s.size !== undefined);
    if (!boat) continue;
    const shape = { kind: 'box' as const, centre: [boat.centre[0], boat.centre[1], boat.centre[2]] as [number, number, number], size: [boat.size![0], boat.size![1], boat.size![2]] as [number, number, number], turnYDeg: boat.turn_y_deg ?? 0 };
    const at = area.path.findIndex((p) => inside(shape, p.p[0], p.p[2]));
    if (at < 1) throw new Error(`The boats' lists: no point of the path of \`${row.unit}\` lies in "${boat.name}" with a point before it.`);
    const [p, faces] = [area.path[at - 1].p, area.path[at].p];
    return {
      unit: row.unit, seed: world.sources.config.seed, land: [p[0], p[1], p[2]], onto: [faces[0], faces[1], faces[2]],
      boat: shape, centre: [boat.centre[0], boat.centre[2]], ahead: [next[0] - start[0], next[2] - start[2]], endBy: [end[0] - start[0], end[2] - start[2]],
    };
  }
  throw new Error(`The boats' lists: no solid of \`${row.unit}\` in world/layout.json moves along the line handed in.`);
}

/**
 * Whether a list of the escape may leave the performer's list at a state of it: the table stands in the state he
 * boards the boat from, and his feet stand on the ground no lower than the last point of the way on land. The
 * lists leave at the last such tick of his list: the caller keeps the latest state for which this holds.
 */
export function leavesHere(world: World, ride: Ride, state: WorldState): boolean {
  const [x, y, z] = state.walker.feet;
  return state.walker.table.at === ride.from && y >= rideSite(world, ride).land[1] - EPS_M && deckUnder(world, state) === undefined
    && world.ground.floors.some((f) => inside(f.shape, x, z) && Math.abs(topOf(f.shape) - y) <= EPS_M);
}

/** The state handed in, held to what a list of the escape leaves the performer's list at. */
function left(world: World, ride: Ride, from: WorldState): WorldState {
  if (!leavesHere(world, ride, from)) throw new Error(`The boats' lists: the state handed in (tick ${from.tick}, \`${from.walker.table.at}\`) is none a list of the escape leaves the performer's list at: the table in \`${ride.from}\`, his feet on the land before the flight.`);
  return from;
}

/**
 * What a caller of `rideLists` and `flightLists` may hand in, to be handed every state of every list as the list
 * is made: the list's name, and the states `playFree` hands of that list in the same world from the same state,
 * in their order (the state it leaves the performer's list at, then the state after each tick). A caller who
 * measures at every tick of the lists as built measures here, and need not play them again.
 */
export type EachMade = (name: string, state: WorldState) => void;

/** A walker who leaves the performer's list on the land and has walked onto the boat: at the tick the table took the boarding. */
function boarded(world: World, ride: Ride, site: RideSite, from: WorldState, watch?: (state: WorldState) => void): Driven {
  const d = new Driven(world, left(world, ride, from), watch);
  const on = (x: Driven): boolean => ride.carried.includes(x.state.walker.table.at);
  if (!d.to(site.centre, false, on) || !on(d)) throw new Error(`The boats' lists: a walker in \`${ride.from}\` who walks to the middle of the boat does not board it (he stands in \`${d.state.walker.table.at}\` at tick ${d.state.tick}).`);
  return d;
}

/**
 * The lists on the boat in the escape (rule 4): "lists that press off the boat on every side from the tick he
 * boards to the end of its `line`, with one that holds him in each corner for the whole ride." Each presses on
 * for the press of rule 4 once the boat lies at the end of its line. `from`: the state of the performer's list
 * they leave it at (`leavesHere`). `each`: handed every state of every list as it is made (EachMade).
 */
export function rideLists(world: World, ride: Ride, from: WorldState, each?: EachMade): FreeList[] {
  const figures = freeFigures(world);
  const site = rideSite(world, ride);
  const first = firstUnit(world);
  const out: FreeList[] = [];
  for (const { name, way } of waysOff(site.ahead)) {
    const what = `ride/${name}`;
    const d = boarded(world, ride, site, from, each && ((state) => each(nameOf('escape', 'press', what), state)));
    let was: readonly number[] | null = null;
    // As long as the boat goes: until its floor lies where it lay a tick before.
    const most = figures.standTicks * figures.atLeast;
    pressWay(world, d, way, most, (x) => {
      const now = deckUnder(world, x.state)?.shape.centre ?? null;
      const still = was !== null && now !== null && now[0] === was[0] && now[2] === was[2];
      was = now;
      return still || now === null;
    });
    pressWay(world, d, way, figures.pressTicks);
    out.push(listOf(d, 'escape', 'press', what, site.seed, first, from.tick));
  }
  return out;
}

/**
 * The lists on the flight in the escape (rule 4): "lists that press off the flight beside the boat before he
 * boards, down to its last step." Each steps to one side of the way, a body's width clear of the boat's side,
 * goes down the flight beside the boat until something stops him, and presses on from there for the press of
 * rule 4: one of each side on down the flight, one of each side on to that side, away from the boat. None boards.
 * Where a solid beside the head of the flight stands higher than his step, the side is shut to him there: he
 * then first goes on down the way, a tick's walk at a time, to the first place from which he comes that far to
 * the side. Where the side is open at the head he goes no way down first.
 * `from`: the state of the performer's list they leave it at (`leavesHere`). `each`: handed every state of every
 * list as it is made (EachMade).
 */
export function flightLists(world: World, ride: Ride, from: WorldState, each?: EachMade): FreeList[] {
  const figures = freeFigures(world);
  const site = rideSite(world, ride);
  const far = farOf(world);
  const [wx, wz] = [site.onto[0] - site.land[0], site.onto[2] - site.land[2]];
  const first = firstUnit(world);
  const length = Math.hypot(wx, wz);
  const down: Plan = [wx / length, wz / length];
  // A tick's walk, and the ticks' walks in the way from the head of the flight to the boat.
  const tickM = world.sources.config.walk.walkSpeedMps * world.tickSeconds;
  const most = Math.ceil(length / tickM);
  const out: FreeList[] = [];
  for (const [name, sign] of [['left', -1], ['right', 1]] as const) {
    // To the right of one who looks down the flight, seen from above; to the left with the sign turned.
    const side: Plan = [-down[1] * sign, down[0] * sign];
    const [ux, uz] = [turned(1, 0, site.boat.turnYDeg), turned(0, 1, site.boat.turnYDeg)];
    const halfM = (Math.abs(side[0] * ux[0] + side[1] * ux[1]) * site.boat.size[0] + Math.abs(side[0] * uz[0] + side[1] * uz[1]) * site.boat.size[2]) / 2;
    const besideM = halfM + world.sources.config.walk.bodyWidthM;
    for (const [last, way] of [['down', down], ['side', side]] as const) {
      const what = `flight/${name}/${last}`;
      // The place on the way so many ticks' walk down from its head, and whether he comes beside the way from there.
      const onWay = (k: number): Plan => [site.land[0] + down[0] * k * tickM, site.land[2] + down[1] * k * tickM];
      const comes = (k: number, w: Driven): boolean => (k === 0 || w.to(onWay(k), false)) && w.to([onWay(k)[0] + side[0] * besideM, onWay(k)[1] + side[1] * besideM], false);
      let k = 0;
      while (k < most && !comes(k, new Driven(world, left(world, ride, from)))) k++;
      const d = new Driven(world, left(world, ride, from), each && ((state) => each(nameOf('escape', 'press', what), state)));
      const beside: Plan = [onWay(k)[0] + side[0] * besideM, onWay(k)[1] + side[1] * besideM];
      if (!comes(k, d)) throw new Error(`The boats' lists: at the head of the flight and down the whole of it a walker does not come ${besideM} m to the ${name} of the way (he stands at x ${d.state.walker.feet[0]}, z ${d.state.walker.feet[2]}).`);
      d.to([beside[0] + down[0] * far, beside[1] + down[1] * far], false);
      pressWay(world, d, way, figures.pressTicks);
      if (ride.carried.includes(d.state.walker.table.at)) throw new Error(`The boats' lists: a walker who goes down the flight on the ${name} of the boat boards it (tick ${d.state.tick}).`);
      out.push(listOf(d, 'escape', 'press', what, site.seed, first, from.tick));
    }
  }
  return out;
}
