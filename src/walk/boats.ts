// The lists of the two boats (kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md, rules 3 and 4; the
// lead's rulings of Dec 3, 2026, 8:44 PM and 9:48 PM MT): free walkers who press off the flat boat while it glides
// in at the landing, at its rest there, and from the tick the table takes the boarding to the end of its line in
// the escape. "The boat's edge is shut to the water on every side, while it glides in on its `line_in` and at its
// rest ... The way off is over the bow onto the platform, once the boat lies at its rest." "From the tick he
// boards, the boat's edge is shut to the water on every side, for the whole ride out."
//
// A list of the landing is made at the preset of the table's first unit, as every walk begins. A list of the
// escape is made where the way out leaves the land for the boat, with the table in the state he boards it from
// and every system made to fit that state (./state.ts, makeState, `put`): following the performer's list there
// would give each list his whole walk to play first. Whose the boarding is, and the boat's line, are the escape's
// folder's: both are handed in (Ride), and nothing here reads a slot of another folder.
//
// Every number is read from the config, the layout and the state.
import type { Floor, Shape, World, WorldState } from './contract.ts';
import { Driven, freeFigures, type FreeList } from './free.ts';
import { inside, topOf, turned } from './geometry.ts';
import { makeState, movingOf, type Put } from './state.ts';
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

function listOf(d: Driven, group: FreeList['group'], kind: FreeList['kind'], what: string, seed: number, preset: string, put?: Put): FreeList {
  return { name: `${group}/${kind}/${what}`, group, kind, gait: 'walk', seed, preset, ...(put ? { put } : {}), inputs: d.inputs, firstDownTick: d.firstDownTick, firstWetTick: d.firstWetTick, setBackTick: d.setBackTick };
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

/** What the escape's folder hands in: the state he boards the boat from, the states in which it carries him, and the boat's line (world/layout.json). */
export interface Ride {
  from: string;
  carried: readonly string[];
  line: readonly (readonly number[])[];
}

/** Where a list of the escape is made, and the boat as it waits there. */
export interface RideSite { unit: string; seed: number; put: Put; boat: Extract<Shape, { kind: 'box' }>; centre: Plan; ahead: Plan; endBy: Plan }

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
      unit: row.unit, seed: world.sources.config.seed, put: { state: ride.from, p: [p[0], p[1], p[2]], faces: [faces[0], faces[1], faces[2]] },
      boat: shape, centre: [boat.centre[0], boat.centre[2]], ahead: [next[0] - start[0], next[2] - start[2]], endBy: [end[0] - start[0], end[2] - start[2]],
    };
  }
  throw new Error(`The boats' lists: no solid of \`${row.unit}\` in world/layout.json moves along the line handed in.`);
}

/** A walker made at the way's last point on land who has walked onto the boat: at the tick the table took the boarding. */
function boarded(world: World, ride: Ride, site: RideSite): Driven {
  const d = new Driven(world, makeState(world, site.seed, site.unit, site.put));
  const on = (x: Driven): boolean => ride.carried.includes(x.state.walker.table.at);
  if (!d.to(site.centre, false, on) || !on(d)) throw new Error(`The boats' lists: a walker made in \`${ride.from}\` who walks to the middle of the boat does not board it (he stands in \`${d.state.walker.table.at}\` at tick ${d.state.tick}).`);
  return d;
}

/**
 * The lists on the boat in the escape (rule 4): "lists that press off the boat on every side from the tick he
 * boards to the end of its `line`, with one that holds him in each corner for the whole ride." Each presses on
 * for the press of rule 4 once the boat lies at the end of its line.
 */
export function rideLists(world: World, ride: Ride): FreeList[] {
  const figures = freeFigures(world);
  const site = rideSite(world, ride);
  const out: FreeList[] = [];
  for (const { name, way } of waysOff(site.ahead)) {
    const d = boarded(world, ride, site);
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
    out.push(listOf(d, 'escape', 'press', `ride/${name}`, site.seed, site.unit, site.put));
  }
  return out;
}

/**
 * The lists on the flight in the escape (rule 4): "lists that press off the flight beside the boat before he
 * boards, down to its last step." Each steps to one side of the way, a body's width clear of the boat's side,
 * goes down the flight beside the boat until something stops him, and presses on from there for the press of
 * rule 4: one of each side on down the flight, one of each side on to that side, away from the boat. None boards.
 */
export function flightLists(world: World, ride: Ride): FreeList[] {
  const figures = freeFigures(world);
  const site = rideSite(world, ride);
  const far = farOf(world);
  const [wx, wz] = [site.put.faces[0] - site.put.p[0], site.put.faces[2] - site.put.p[2]];
  const length = Math.hypot(wx, wz);
  const down: Plan = [wx / length, wz / length];
  const out: FreeList[] = [];
  for (const [name, sign] of [['left', -1], ['right', 1]] as const) {
    // To the right of one who looks down the flight, seen from above; to the left with the sign turned.
    const side: Plan = [-down[1] * sign, down[0] * sign];
    const [ux, uz] = [turned(1, 0, site.boat.turnYDeg), turned(0, 1, site.boat.turnYDeg)];
    const halfM = (Math.abs(side[0] * ux[0] + side[1] * ux[1]) * site.boat.size[0] + Math.abs(side[0] * uz[0] + side[1] * uz[1]) * site.boat.size[2]) / 2;
    const besideM = halfM + world.sources.config.walk.bodyWidthM;
    for (const [last, way] of [['down', down], ['side', side]] as const) {
      const d = new Driven(world, makeState(world, site.seed, site.unit, site.put));
      const beside: Plan = [site.put.p[0] + side[0] * besideM, site.put.p[2] + side[1] * besideM];
      if (!d.to(beside, false)) throw new Error(`The boats' lists: at the head of the flight a walker does not come ${besideM} m to the ${name} of the way (he stands at x ${d.state.walker.feet[0]}, z ${d.state.walker.feet[2]}).`);
      d.to([beside[0] + down[0] * far, beside[1] + down[1] * far], false);
      pressWay(world, d, way, figures.pressTicks);
      if (ride.carried.includes(d.state.walker.table.at)) throw new Error(`The boats' lists: a walker who goes down the flight on the ${name} of the boat boards it (tick ${d.state.tick}).`);
      out.push(listOf(d, 'escape', 'press', `flight/${name}/${last}`, site.seed, site.unit, site.put));
    }
  }
  return out;
}
