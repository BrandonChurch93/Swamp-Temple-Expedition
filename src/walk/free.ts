// The free walkers of addendum 013 (kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md): what its
// rule 1 calls "in the water" and "on the way down", read from a walker's feet, and the lists of inputs of its
// rule 4 for the pass and for the crossing. src/creatures/ reads this file too (the lead's note of Dec 3, 2026,
// 8:09 PM MT): one reading of the words and one set of lists for the tests of both folders.
//
// A list is made once, by driving a walker in the world it is given, and kept as its inputs tick by tick from its
// preset and seed: played in another world (the alligator left out, solid, never giving way) the same inputs are
// given, whatever they then do to him. One walker stands on the deck at the set-back's point until the pass is
// over, and every list of the pass leaves his kept state at its own tick.
//
// Every number is read from the config, the layout and the ground. The figures of rule 4 are the keys of
// `walk.build.freeWalkers`. Whose the pass is and where the animal's line runs is the alligator's folder's: both
// are handed in (Animal), and nothing here reads a slot of another folder.
import type { Floor, Shape, TickInputs, WalkerPart, World, WorldState } from './contract.ts';
import { awayFrom, moveToward, REACHED_M } from './drive.ts';
import { gapTo, inside, topOf } from './geometry.ts';
import { floorsIn, makeState, noFloorBoxes, setBackPresets, stepState, stillInputs } from './state.ts';
import { allStates } from './table.ts';

/** A hair, in metres, for the sums of the floats. */
const EPS_M = 1e-9;

/** A place of the plan: x and z. */
type Plan = readonly [number, number];

// ---------------------------------------------------------------------------------------------------------------
// In the water, on the way down.

/** A way of steps that goes down into water: its steps from the highest, and with them the seams that join them. */
export interface WayDown { id: string; steps: Floor[]; floors: Floor[] }

/** The id of a step of a way of steps, as the ground has it: `<unit>.<key>/<n>` (src/scenes/area.ts, groundOf). */
const STEP_ID = /^([^/]+)\/\d+$/;

const waysOf = new WeakMap<World, WayDown[]>();

/**
 * The ways of steps of the ground of which a step lies under the surface of a water: the way down off the broken
 * end, and no other as the site stands (./free.test.ts holds this to `stairs` of the units' `build`).
 */
export function waysDown(world: World): WayDown[] {
  let ways = waysOf.get(world);
  if (ways) return ways;
  const by = new Map<string, Floor[]>();
  for (const f of world.ground.floors) {
    const way = STEP_ID.exec(f.id)?.[1];
    if (way !== undefined) by.set(way, [...(by.get(way) ?? []), f]);
  }
  ways = [];
  for (const [id, steps] of by) {
    const under = (f: Floor): boolean => world.ground.waters.some((w) => inside(w.shape, f.shape.centre[0], f.shape.centre[2]) && topOf(f.shape) < topOf(w.shape));
    if (!steps.some(under)) continue;
    const seams = world.ground.floors.filter((f) => steps.some((s) => f.id.startsWith(`${s.id}/`)));
    ways.push({ id, steps: [...steps].sort((a, b) => topOf(b.shape) - topOf(a.shape)), floors: [...steps, ...seams] });
  }
  waysOf.set(world, ways);
  return ways;
}

/** Rule 1 of addendum 013, of one walker at one tick. */
export interface Wet {
  /** "A walker is in the water when his feet are under its surface." */
  inWater: boolean;
  /** "He is on the way down while his feet are on its dry treads, whichever way he goes." */
  onWayDown: boolean;
}

/**
 * Where a walker is to the water, read from his feet and never from the table: on his first step off the deck's
 * end the table still has the state of the deck, and on the way back up it still has the state of the water.
 * His feet are on a tread when they stand on it: inside its plan and at its height.
 */
export function wetOf(world: World, walker: Pick<WalkerPart, 'feet' | 'waterYM'>): Wet {
  const [x, y, z] = walker.feet;
  const inWater = walker.waterYM !== null && y < walker.waterYM;
  const onWayDown = !inWater && waysDown(world).some((w) => w.floors.some((f) => Math.abs(topOf(f.shape) - y) <= REACHED_M && inside(f.shape, x, z)));
  return { inWater, onWayDown };
}

// ---------------------------------------------------------------------------------------------------------------
// The figures of rule 4.

/** The figures of rule 4 of addendum 013 (`walk.build.freeWalkers`), in ticks where they are times. */
export interface FreeFigures { startsApartTicks: number; standTicks: number; pressTicks: number; headBelowM: number; atLeast: number }

export function freeFigures(world: World): FreeFigures {
  const f = world.sources.config.walk.build.freeWalkers;
  if (f === undefined) throw new Error('The free walkers: the config has no `walk.build.freeWalkers`.');
  const ticks = (seconds: number): number => seconds / world.tickSeconds;
  const out: FreeFigures = {
    // "Not more than 0.25 s apart": the whole ticks that fit into it. "For 30 s", "for 10 s": the whole ticks that fill it.
    startsApartTicks: Math.floor(ticks(f.startsApartSeconds) + EPS_M),
    standTicks: Math.ceil(ticks(f.standSeconds) - EPS_M),
    pressTicks: Math.ceil(ticks(f.pressSeconds) - EPS_M),
    headBelowM: f.headBelowM,
    atLeast: f.atLeastLists,
  };
  for (const [key, value] of Object.entries(out)) if (!(value > 0)) throw new Error(`The free walkers: \`walk.build.freeWalkers\` gives ${key} as ${value}; above zero is wanted.`);
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// The lists.

/** What the alligator's folder hands in: whether its pass is ahead, running or over at a state, and its line of the way in (world/layout.json). */
export interface Animal {
  passNow(world: World, state: WorldState): 'ahead' | 'running' | 'over';
  line: readonly (readonly number[])[];
}

export type FreeGait = 'walk' | 'run';
export type FreeKind = 'middle' | 'edge' | 'stand' | 'ahead' | 'end' | 'drop' | 'press' | 'off';

/** One free walker's list: where he is made, and his inputs tick by tick from there. */
export interface FreeList {
  /** Said in a failing test: the group, the kind, the side where there is one, the gait and the tick of his first step down after the pass's start. */
  name: string;
  group: 'pass' | 'crossing' | 'drop' | 'behind' | 'boat' | 'escape' | 'corner' | 'edges';
  kind: FreeKind;
  gait: FreeGait;
  seed: number;
  preset: string;
  /**
   * Where the list follows the performer's list first (addendum 013, rule 4: "A list may follow the performer's
   * list up to a tick and leave it there"): the tick of his list at which it leaves it. Its inputs are its own,
   * from that tick on, and it is played from the state his list has brought the world to at that tick (the lists
   * of the escape, ./boats.ts). No state is made for it.
   */
  leavesAtTick?: number;
  inputs: TickInputs[];
  /** The tick his feet first stand on a dry tread of the way down, as the list was made; none where he never did. */
  firstDownTick: number | null;
  /** The tick his feet are first under the surface, as the list was made. */
  firstWetTick: number | null;
  /** The tick a set-back first took him, as the list was made; none where none did. */
  setBackTick: number | null;
}

/** The way down as the lists walk it: its line from the set-back's point to its foot, and the wading path beyond. */
interface Site {
  way: WayDown;
  preset: string;
  seed: number;
  /** The state the walker of the preset is made in: the pass's. */
  state: string;
  /** The set-back's point, where the walker of the preset stands. */
  stand: Plan;
  /** The middle of the way: abreast of the set-back's point at its top, and abreast of the wading path's first point at its foot. */
  top: Plan;
  foot: Plan;
  /** One metre down the way, and one to the right of a walker who faces down it. */
  along: Plan;
  right: Plan;
  /** How far from the middle of the way an edge's walker goes: half the way less half his body. */
  edgeM: number;
  /** The wading path from the foot on, and the path of the areas after it. */
  path: Plan[];
  /** The last state of the way's unit in the table. */
  lastState: string;
}

const planOf = (p: readonly number[]): Plan => (p.length > 2 ? [p[0], p[2]] : [p[0], p[1]]);
const off = (p: Plan, d: Plan, m: number): Plan => [p[0] + d[0] * m, p[1] + d[1] * m];
const apart = (a: Plan, b: Plan): number => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** How far from `from` along `dir` a thing that holds at `from` stops holding: found between, to a hair. */
function reachM(holds: (p: Plan) => boolean, from: Plan, dir: Plan, startM: number): number {
  let far = startM;
  for (let i = 0; holds(off(from, dir, far)); i++) {
    if (i > 40) throw new Error('The free walkers: a shape of the ground has no end along a line.');
    far *= 2;
  }
  let near = 0;
  while (far - near > REACHED_M) {
    const mid = (near + far) / 2;
    if (holds(off(from, dir, mid))) near = mid; else far = mid;
  }
  return near;
}

/** The point of a line of the plan nearest to a place. */
export function nearestOn(line: readonly Plan[], p: Plan): Plan {
  let best: Plan = line[0];
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
    const len2 = dx * dx + dz * dz;
    const share = len2 > 0 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / len2)) : 0;
    const q: Plan = [a[0] + dx * share, a[1] + dz * share];
    if (apart(q, p) < apart(best, p)) best = q;
  }
  return best;
}

/** Where two lines of the plan cross: the first crossing along the first. None where they do not. */
export function crossingOf(first: readonly Plan[], second: readonly Plan[]): Plan | null {
  for (let i = 0; i + 1 < first.length; i++) {
    let best: { share: number; p: Plan } | null = null;
    for (let j = 0; j + 1 < second.length; j++) {
      const [a, b, c, d] = [first[i], first[i + 1], second[j], second[j + 1]];
      const [rx, rz, sx, sz] = [b[0] - a[0], b[1] - a[1], d[0] - c[0], d[1] - c[1]];
      const den = rx * sz - rz * sx;
      if (Math.abs(den) <= EPS_M) continue;
      const t = ((c[0] - a[0]) * sz - (c[1] - a[1]) * sx) / den;
      const u = ((c[0] - a[0]) * rz - (c[1] - a[1]) * rx) / den;
      if (t < 0 || t > 1 || u < 0 || u > 1) continue;
      if (best === null || t < best.share) best = { share: t, p: [a[0] + rx * t, a[1] + rz * t] };
    }
    if (best) return best.p;
  }
  return null;
}

/** The point of a line of the plan `backM` short of its end, along it. */
export function shortOfEnd(line: readonly Plan[], backM: number): Plan {
  let left = backM;
  for (let i = line.length - 1; i > 0; i--) {
    const len = apart(line[i - 1], line[i]);
    if (left <= len) return off(line[i], [(line[i - 1][0] - line[i][0]) / len, (line[i - 1][1] - line[i][1]) / len], left);
    left -= len;
  }
  return line[0];
}

const sites = new WeakMap<World, Site>();

function siteOf(world: World): Site {
  let site = sites.get(world);
  if (site) return site;
  const ways = waysDown(world);
  if (ways.length !== 1) throw new Error(`The free walkers: the ground has ${ways.length} ways of steps down into water; the lists are made for one.`);
  const way = ways[0];
  const [high, low] = [way.steps[0], way.steps[way.steps.length - 1]];
  const [c0, c1] = [planOf(high.shape.centre), planOf(low.shape.centre)];
  const length = apart(c0, c1);
  if (!(length > EPS_M)) throw new Error(`The free walkers: the way \`${way.id}\` has no length.`);
  const along: Plan = [(c1[0] - c0[0]) / length, (c1[1] - c0[1]) / length];
  const right: Plan = [-along[1], along[0]];
  // The set-back's point nearest above the way: the preset a walker who fell stands at, in the state of the pass.
  const backs = setBackPresets(world);
  if (backs.length === 0) throw new Error('The free walkers: the table has no set-back.');
  const back = backs.reduce((a, b) => (apart(planOf(b.row.point), c0) < apart(planOf(a.row.point), c0) ? b : a));
  const unit = way.id.split('.')[0];
  const areas = world.sources.layout.areas;
  const at = areas.findIndex((a) => a.unit === unit);
  if (at < 0 || areas[at].path.length === 0) throw new Error(`The free walkers: the unit \`${unit}\` of the way down has no path in world/layout.json.`);
  const path = areas.slice(at).flatMap((a) => a.path.map((p) => planOf(p.p)));
  const body = world.sources.config.walk.bodyWidthM;
  const halfM = reachM((p) => inside(high.shape, p[0], p[1]), c0, right, body);
  const states = allStates(world.table).filter((s) => s.unit === unit);
  // A place as it lies abreast of the way: on the line through the middles of its steps.
  const abreast = (p: Plan): Plan => off(c0, along, (p[0] - c0[0]) * along[0] + (p[1] - c0[1]) * along[1]);
  const stand = planOf(back.row.point);
  site = {
    way, preset: back.name, seed: world.sources.config.seed, state: back.row.to,
    stand, top: abreast(stand), foot: abreast(path[0]), along, right, edgeM: Math.max(0, halfM - body / 2), path,
    lastState: states[states.length - 1].id,
  };
  sites.set(world, site);
  return site;
}

/** A walker who is driven: every input he is given is kept. */
export class Driven {
  readonly inputs: TickInputs[] = [];
  firstDownTick: number | null = null;
  firstWetTick: number | null = null;
  setBackTick: number | null = null;
  private still: TickInputs;

  /**
   * `watch`, where it is given, is handed every state he stands in, as `playFree` hands them of the list his
   * inputs make: the state he starts from, then the state after each tick, in their order.
   */
  constructor(private readonly world: World, public state: WorldState, private readonly watch?: (state: WorldState) => void) {
    this.still = stillInputs(world);
    watch?.(state);
  }

  private step(inputs: TickInputs): void {
    const stepped = stepState(this.world, this.state, inputs);
    this.state = stepped.state;
    this.inputs.push(inputs);
    if (this.setBackTick === null && stepped.events.some((e) => e.kind === 'setBack')) this.setBackTick = this.state.tick;
    const wet = wetOf(this.world, this.state.walker);
    if (wet.onWayDown && this.firstDownTick === null) this.firstDownTick = this.state.tick;
    if (wet.inWater && this.firstWetTick === null) this.firstWetTick = this.state.tick;
    this.watch?.(this.state);
  }

  get wet(): Wet { return wetOf(this.world, this.state.walker); }

  stand(ticks: number): void {
    for (let i = 0; i < ticks; i++) this.step(this.still);
  }

  /** From here on he holds his head so high over his feet. */
  lower(headM: number): void {
    this.still = { ...this.still, head: { ...this.still.head, p: [this.still.head.p[0], headM, this.still.head.p[2]] } };
  }

  /** Toward a place for so many ticks, whether he comes nearer or not. */
  press(p: Plan, ticks: number): void {
    for (let i = 0; i < ticks; i++) this.step({ ...this.still, move: moveToward(this.world, this.state, this.still, p, 1, false) });
  }

  /**
   * Straight toward a place until he is there, or `until` holds, or he is stopped (he stood two ticks without
   * coming nearer). True where he came there or `until` held.
   */
  to(p: Plan, run: boolean, until?: (d: Driven) => boolean): boolean {
    const w = this.world.sources.config.walk;
    // No walker is slower than one who wades: twice his ticks for the way, and the ticks of two steps over.
    const cap = 2 * Math.ceil(awayFrom(this.state, p) / (w.wadeSpeedMps * this.world.tickSeconds)) + 2 * Math.ceil(w.stepLengthM / (w.wadeSpeedMps * this.world.tickSeconds));
    let stopped = 0;
    for (let i = 0; i < cap; i++) {
      if (until?.(this)) return true;
      const away = awayFrom(this.state, p);
      if (away <= REACHED_M) return true;
      this.step({ ...this.still, move: moveToward(this.world, this.state, this.still, p, 1, run) });
      stopped = awayFrom(this.state, p) < away - EPS_M ? 0 : stopped + 1;
      if (stopped >= 2) return false;
    }
    return until?.(this) ?? awayFrom(this.state, p) <= REACHED_M;
  }
}

/** The walker who stands on the deck through the pass: his state at every tick, and the ticks the pass starts and is over. */
interface Trunk { states: WorldState[]; inputs: TickInputs[]; passStartTick: number; passEndTick: number }

const trunks = new WeakMap<World, WeakMap<Animal, Trunk>>();

function trunkOf(world: World, of: Animal): Trunk {
  let by = trunks.get(world);
  if (!by) trunks.set(world, (by = new WeakMap()));
  let trunk = by.get(of);
  if (trunk) return trunk;
  const site = siteOf(world);
  const still = stillInputs(world);
  let state = makeState(world, site.seed, site.preset);
  const states = [state];
  const inputs: TickInputs[] = [];
  // A pass that has not run out after the ticks of its own stand, many times over, never will.
  const cap = freeFigures(world).standTicks * freeFigures(world).atLeast;
  let start: number | null = of.passNow(world, state) === 'running' ? 0 : null;
  let end: number | null = null;
  while (end === null) {
    if (state.tick >= cap) throw new Error(`The free walkers: with a walker standing on the deck at \`${site.preset}\` the pass ${start === null ? 'never starts' : 'is never over'}.`);
    state = stepState(world, state, still).state;
    states.push(state);
    inputs.push(still);
    const now = of.passNow(world, state);
    if (now === 'running' && start === null) start = state.tick;
    if (now === 'over' && start !== null) end = state.tick;
  }
  trunk = { states, inputs, passStartTick: start!, passEndTick: end };
  by.set(of, trunk);
  return trunk;
}

/** A walker who leaves the one on the deck at a tick. */
function leave(world: World, trunk: Trunk, tick: number): Driven {
  const d = new Driven(world, trunk.states[tick]);
  d.inputs.push(...trunk.inputs.slice(0, tick));
  return d;
}

/** One start of the pass: the gait, and the tick the list leaves the walker on the deck. */
export interface PassStart { gait: FreeGait; leaveTick: number }

/** The pass as the lists have it, and their starts. */
export interface Pass { preset: string; seed: number; passStartTick: number; passEndTick: number; starts: PassStart[] }

const speedOf = (world: World, gait: FreeGait): number => (gait === 'run' ? world.sources.config.walk.runSpeedMps : world.sources.config.walk.walkSpeedMps);

/**
 * The starts of the lists of the pass, walking and running (rule 4): "lists whose first step down the way comes
 * not more than 0.25 s apart, from the earliest tick a walker can take it to the pass's end". The earliest is that
 * of a walker who comes along the deck: the pass starts as he walks into the place of its state, and he has the
 * rest of the deck to go at his gait. The walker of the lists stands nearer, at the set-back's point, and waits there.
 */
export function passOf(world: World, of: Animal): Pass {
  const site = siteOf(world);
  const trunk = trunkOf(world, of);
  const figures = freeFigures(world);
  const high = site.way.steps[0];
  // From the set-back's point: down the way to its first tread, and back up the deck to the edge of the place of the pass's state.
  const c0 = planOf(high.shape.centre);
  const back: Plan = [-site.along[0], -site.along[1]];
  const toTreadM = (c0[0] - site.top[0]) * site.along[0] + (c0[1] - site.top[1]) * site.along[1] - reachM((p) => inside(high.shape, p[0], p[1]), c0, back, world.sources.config.walk.bodyWidthM);
  const inPlace = (p: Plan): boolean => world.ground.places.some((x) => x.state === site.state && inside(x.shape, p[0], p[1]));
  const backM = inPlace(site.top) ? reachM(inPlace, site.top, back, world.sources.config.walk.bodyWidthM) : 0;
  const starts: PassStart[] = [];
  for (const gait of ['walk', 'run'] as const) {
    const perTick = speedOf(world, gait) * world.tickSeconds;
    // The ticks his own way down to the first tread takes, measured on a walker who leaves at the first tick.
    const probe = leave(world, trunk, 0);
    if (probe.to(site.top, gait === 'run')) probe.to(site.foot, gait === 'run', (d) => d.firstDownTick !== null);
    if (probe.firstDownTick === null) throw new Error(`The free walkers: a walker who goes down the middle of \`${site.way.id}\` at a ${gait} never stands on a tread.`);
    const ownTicks = probe.firstDownTick;
    const earliest = trunk.passStartTick + Math.ceil((backM + toTreadM) / perTick - EPS_M);
    const last = trunk.passEndTick - ownTicks;
    for (let leaveTick = Math.max(0, earliest - ownTicks); leaveTick < last; leaveTick += figures.startsApartTicks) starts.push({ gait, leaveTick });
    // And the one whose first step down comes at the tick the pass is over.
    if (last >= 0) starts.push({ gait, leaveTick: last });
  }
  return { preset: site.preset, seed: site.seed, passStartTick: trunk.passStartTick, passEndTick: trunk.passEndTick, starts };
}

function listOf(world: World, of: Animal, d: Driven, group: FreeList['group'], kind: FreeKind, gait: FreeGait, what: string): FreeList {
  const site = siteOf(world);
  const after = d.firstDownTick === null ? 'never down' : `+${d.firstDownTick - trunkOf(world, of).passStartTick}`;
  return { name: `${group}/${kind}${what === '' ? '' : `/${what}`}/${gait}/${after}`, group, kind, gait, seed: site.seed, preset: site.preset, inputs: d.inputs, firstDownTick: d.firstDownTick, firstWetTick: d.firstWetTick, setBackTick: d.setBackTick };
}

/** Along the wading path from where he is, until his feet are dry again. */
function wadeOn(world: World, d: Driven, run: boolean): void {
  const site = siteOf(world);
  const dry = (x: Driven): boolean => x.firstWetTick !== null && !x.wet.inWater;
  for (const p of site.path) if (dry(d) || !d.to(p, run, dry) || dry(d)) return;
}

/**
 * A list of the pass that goes "down the middle of the way and wades on along the path until its feet are dry".
 * `upTo: 'water'` cuts it at the tick his feet are first under the surface: the same inputs, for a test that
 * reads no further (the Third).
 */
export function middleList(world: World, of: Animal, start: PassStart, upTo: 'water' | 'dry' = 'dry'): FreeList {
  const site = siteOf(world);
  const d = leave(world, trunkOf(world, of), start.leaveTick);
  const run = start.gait === 'run';
  if (d.to(site.top, run) && d.to(site.foot, run, upTo === 'water' ? (x) => x.firstWetTick !== null : undefined) && upTo === 'dry') wadeOn(world, d, run);
  return listOf(world, of, d, 'pass', 'middle', start.gait, '');
}

/** A list of the pass that goes "down along each edge of the way and wade[s] from its foot straight at the nearest point of its `line`". */
export function edgeList(world: World, of: Animal, start: PassStart, side: 'left' | 'right'): FreeList {
  const site = siteOf(world);
  const d = leave(world, trunkOf(world, of), start.leaveTick);
  const run = start.gait === 'run';
  const by = side === 'right' ? site.edgeM : -site.edgeM;
  const foot = off(site.foot, site.right, by);
  if (d.to(off(site.top, site.right, by), run) && d.to(foot, run)) d.to(nearestOn(of.line.map(planOf), foot), run);
  return listOf(world, of, d, 'pass', 'edge', start.gait, side);
}

/** A list of the pass that reaches "the place where the path crosses its `line`" and stands there for the stand of rule 4. */
export function standList(world: World, of: Animal, start: PassStart): FreeList {
  const site = siteOf(world);
  const at = crossingOf(site.path, of.line.map(planOf));
  if (at === null) throw new Error('The free walkers: the wading path does not cross the line of the animal.');
  const d = leave(world, trunkOf(world, of), start.leaveTick);
  const run = start.gait === 'run';
  if (d.to(site.top, run) && d.to(site.foot, run) && d.to(at, run)) d.stand(freeFigures(world).standTicks);
  return listOf(world, of, d, 'pass', 'stand', start.gait, '');
}

/**
 * Every list of the pass (rule 4): the middle and each edge at every start, and the first starts of each gait
 * standing where the path crosses its line. A test that needs fewer names the starts it takes.
 */
export function passLists(world: World, of: Animal, starts: readonly PassStart[] = passOf(world, of).starts): FreeList[] {
  const out: FreeList[] = [];
  for (const start of starts) out.push(middleList(world, of, start), edgeList(world, of, start, 'left'), edgeList(world, of, start, 'right'));
  for (const gait of ['walk', 'run'] as const) for (const start of starts.filter((s) => s.gait === gait).slice(0, freeFigures(world).atLeast)) out.push(standList(world, of, start));
  return out;
}

/**
 * The lists of the crossing (rule 4), "lists that leave the wading path", each made after the pass is over. The
 * animal glides to its rest from the tick the table comes to the last state of the way's unit (./areas: the beat
 * of the crossing is set off by the going to it), and the table comes to it where his feet stand in its place.
 *
 * `ahead`: he wades the path as far as it lies outside that place, then straight to the point of the place
 * nearest to the end of the animal's line, into it, and from the tick the table has that state straight to its
 * line: onto its end, and half a body and a body short of it, where he stands. No shorter way from that place
 * to its line is there.
 * `end`: he wades the path into that place, leaves it at the tick the table has that state, at the last point of
 * the unit's path, or between the two, wades "straight onto the end of its `line`", stands and wades back to
 * where he left the path.
 * As many of each as rule 4's "three or more".
 */
export function crossingLists(world: World, of: Animal): FreeList[] {
  const site = siteOf(world);
  const trunk = trunkOf(world, of);
  const figures = freeFigures(world);
  const w = world.sources.config.walk;
  const line = of.line.map(planOf);
  const end = line[line.length - 1];
  const places = world.ground.places.filter((p) => p.state === site.lastState).map((p) => p.shape);
  if (places.length === 0) throw new Error(`The free walkers: the state \`${site.lastState}\` has no place in the ground.`);
  const inPlace = (p: Plan): boolean => places.some((s) => inside(s, p[0], p[1]));
  const gap = (p: Plan): number => Math.min(...places.map((s) => gapTo(s, p[0], p[1])));
  const there = (x: Driven): boolean => x.state.walker.table.at === site.lastState;
  const unit = site.way.id.split('.')[0];
  const own = world.sources.layout.areas.find((a) => a.unit === unit)!.path.map((p) => planOf(p.p));
  const down = (): Driven => {
    const d = leave(world, trunk, trunk.passEndTick);
    if (d.to(site.top, false)) d.to(site.foot, false);
    return d;
  };
  const out: FreeList[] = [];

  // Toward the place from the end of its line: down the slope of the gap, read a thousandth of the gap to each side.
  const away = gap(end);
  if (!(away > REACHED_M)) throw new Error(`The free walkers: the end of the animal's line lies in the place of \`${site.lastState}\`; the lists of the crossing are made for a line that ends before it.`);
  const h = away / 1000;
  const slope: Plan = [gap([end[0] + h, end[1]]) - gap([end[0] - h, end[1]]), gap([end[0], end[1] + h]) - gap([end[0], end[1] - h])];
  const toward: Plan = [-slope[0] / Math.hypot(slope[0], slope[1]), -slope[1] / Math.hypot(slope[0], slope[1])];
  for (let i = 0; i < figures.atLeast; i++) {
    const d = down();
    let reached = true;
    for (const p of own) { if (inPlace(p) || !reached) break; reached = d.to(p, false); }
    // To a step short of the place, into it until the table has its state, and back to the line.
    if (!(reached && d.to(off(end, toward, Math.max(0, away - w.stepLengthM)), false) && d.to(off(end, toward, away + w.stepLengthM), false, there) && there(d) && d.to(shortOfEnd(line, (i * w.bodyWidthM) / 2), false))) {
      throw new Error(`The free walkers: the way from the path into \`${site.lastState}\` and onto the animal's line is not free.`);
    }
    d.stand(figures.standTicks);
    out.push(listOf(world, of, d, 'crossing', 'ahead', 'walk', `${i + 1}`));
  }

  // Where he leaves the path: where the table came to the state, at the path's last point, and between the two by
  // halves, quarters and eighths, until as many lists as are wanted have come onto the end of its line. One who
  // is stopped on his way there, by a post that stands in the water, is no list.
  const last = own[own.length - 1];
  const shares = [0, 1];
  for (let parts = 2; shares.length < 4 * figures.atLeast; parts *= 2) for (let k = 1; k < parts; k += 2) shares.push(k / parts);
  const ends: FreeList[] = [];
  for (const share of shares) {
    if (ends.length >= figures.atLeast) break;
    const d = down();
    let reached = true;
    for (const p of own) { if (there(d) || !reached) break; reached = d.to(p, false, there); }
    if (!reached || !there(d)) throw new Error(`The free walkers: a walker who wades the path of \`${unit}\` after the pass never comes to \`${site.lastState}\`.`);
    const from: Plan = [d.state.walker.feet[0], d.state.walker.feet[2]];
    const leaveAt: Plan = [from[0] + (last[0] - from[0]) * share, from[1] + (last[1] - from[1]) * share];
    if (!d.to(leaveAt, false) || !d.to(end, false)) continue;
    d.stand(figures.standTicks);
    d.to(leaveAt, false);
    ends.push(listOf(world, of, d, 'crossing', 'end', 'walk', `${ends.length + 1}`));
  }
  if (ends.length < figures.atLeast) throw new Error(`The free walkers: only ${ends.length} of the ways tried from the path onto the end of the animal's line are free; ${figures.atLeast} are wanted.`);
  out.push(...ends);
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// The drop off the broken end, and the waters that are no floor of the walk.

const planArea = (s: Shape): number => (s.kind === 'box' ? s.size[0] * s.size[2] : s.kind === 'round' ? Math.PI * s.radiusM * s.radiusM : 0);

/** The floor of the ground his feet stand on: of those at their height and under them, the widest that no fall ends on. */
function floorUnder(world: World, feet: readonly number[]): Floor {
  const under = world.ground.floors.filter((f) => !f.fall && Math.abs(topOf(f.shape) - feet[1]) <= REACHED_M && inside(f.shape, feet[0], feet[2]));
  if (under.length === 0) throw new Error(`The free walkers: no floor of the ground lies under feet at [${feet.join(', ')}].`);
  return under.reduce((a, b) => (planArea(b.shape) > planArea(a.shape) ? b : a));
}

/** A floor of the layout that is no floor of the walk: `noFloor` under its unit's `build` in the config, by the solid's name (rule 3 of the addendum). */
export interface BedOff { unit: string; name: string; shape: Shape }

export function bedsOff(world: World): BedOff[] {
  const units = world.sources.config.units as unknown as Record<string, { build?: { noFloor?: string[] } } | undefined>;
  const out: BedOff[] = [];
  for (const area of world.sources.layout.areas) {
    for (const name of units[area.unit]?.build?.noFloor ?? []) {
      const s = area.solids.find((x) => x.name === name);
      if (!s || s.shape !== 'box' || s.size === undefined) throw new Error(`The free walkers: \`units.${area.unit}.build.noFloor\` names "${name}", which is no box of the area in world/layout.json.`);
      out.push({ unit: area.unit, name, shape: { kind: 'box', centre: [s.centre[0], s.centre[1], s.centre[2]], size: [s.size[0], s.size[1], s.size[2]], turnYDeg: s.turn_y_deg ?? 0 } });
    }
  }
  return out;
}

/** After the pass: down the middle of the way to its foot. */
function downAfterPass(world: World, of: Animal): Driven {
  const site = siteOf(world);
  const trunk = trunkOf(world, of);
  const d = leave(world, trunk, trunk.passEndTick);
  if (!(d.to(site.top, false) && d.to(site.foot, false))) throw new Error(`The free walkers: after the pass the way \`${site.way.id}\` is not free down to its foot.`);
  return d;
}

/** The deck over the set-back's point, and how far it reaches from the middle of the way to a side. */
function deckHalfM(world: World, of: Animal, side: Plan): number {
  const site = siteOf(world);
  const deck = floorUnder(world, trunkOf(world, of).states[0].walker.feet);
  return reachM((p) => inside(deck.shape, p[0], p[1]), site.top, side, world.sources.config.walk.bodyWidthM);
}

/**
 * The list of the drop (kit/02-SUBJECT.md, line 266; rule 2 of the addendum: as built at batch 14 "a drop off the
 * broken end sets nothing off once the table has `crossing.water`"): after the pass he goes down the middle of the
 * way, wades on along the path until the table has left the first state of the way's unit, comes back up the way
 * onto the deck, and walks off the deck's end beside the way, on its left, between the way and the deck's side.
 * It ends as many ticks after the set-back as two starts lie apart, or where he stands in the water with none.
 */
export function dropList(world: World, of: Animal): FreeList {
  const site = siteOf(world);
  const unit = site.way.id.split('.')[0];
  const first = allStates(world.table).find((s) => s.unit === unit)?.id;
  const past = (x: Driven): boolean => x.state.walker.table.at !== site.state && x.state.walker.table.at !== first;
  const d = downAfterPass(world, of);
  for (const p of site.path) if (past(d) || !d.to(p, false, past)) break;
  if (!past(d)) throw new Error(`The free walkers: a walker who wades the path of \`${unit}\` after the pass never leaves its first state.`);
  if (!(d.to(site.foot, false) && d.to(site.top, false))) throw new Error(`The free walkers: the way \`${site.way.id}\` is not free back up onto the deck.`);
  const left: Plan = [-site.right[0], -site.right[1]];
  const wayHalfM = site.edgeM + world.sources.config.walk.bodyWidthM / 2;
  const beside = off(site.top, left, (wayHalfM + deckHalfM(world, of, left)) / 2);
  const over = (x: Driven): boolean => x.setBackTick !== null || x.wet.inWater;
  if (d.to(beside, false)) d.to(off(beside, site.along, apart(site.top, site.foot)), false, over);
  d.stand(freeFigures(world).startsApartTicks);
  return listOf(world, of, d, 'drop', 'drop', 'walk', '');
}

/**
 * The lists behind the broken end and beside the causeway (rule 4), each made after the pass, from the foot of the
 * way, wading. Each first wades two bodies on from the foot, clear of what stands beside it, then goes to where
 * it starts (a list that does not come there is not made: it throws), then on toward its end until he is
 * stopped, and presses on for the press of rule 4. On each side:
 * `end`: a body's width beside the deck, "back from the foot of the way toward the landing".
 * `strip`: outward along the edge of the bed behind the foot, half a body inside it, toward the strips of rule 3.
 * (Rule 4 has "along z 39"; the near trunks stand on that line, and this one runs clear of them.)
 * `beyond`: beside the unit after the way's, "toward the temple ... outside the head platform": in the middle of
 * the water between the side of the bed that lies off the walk there and the first dry floor inward.
 * `under`, one list, on the left: "One goes at the deck's end with his head lower than 1.40 m over his feet". He
 * comes along the bed's edge from beside the deck, lowers his head under the bound of rule 4 by the rise of a
 * step, goes in under the deck's side, between the way and the side, and presses back from there.
 * The lists of the two corners of the bed with no water over them are `cornerLists`, below.
 */
export function behindLists(world: World, of: Animal): FreeList[] {
  const site = siteOf(world);
  const figures = freeFigures(world);
  const w = world.sources.config.walk;
  const body = w.bodyWidthM;
  const back: Plan = [-site.along[0], -site.along[1]];
  // Further than he comes in the ticks he presses, at any gait.
  const farM = figures.pressTicks * w.runSpeedMps * world.tickSeconds;
  // The bed of the water at the foot: of the floors of the ground under it, seen from above, the lowest that no fall ends on.
  const under = world.ground.floors.filter((f) => !f.fall && inside(f.shape, site.foot[0], site.foot[1]));
  if (under.length === 0) throw new Error(`The free walkers: no floor of the ground lies under the foot of \`${site.way.id}\`.`);
  const bed = under.reduce((a, b) => (topOf(b.shape) < topOf(a.shape) ? b : a));
  const inBed = (p: Plan): boolean => inside(bed.shape, p[0], p[1]);
  const go = (d: Driven, name: string, ...places: Plan[]): void => {
    for (const p of places) if (!d.to(p, false)) throw new Error(`The free walkers: the list \`${name}\` does not come to [${p.join(', ')}], where it starts.`);
  };
  const pressOn = (d: Driven, toward: Plan): void => {
    const to = off(planOf(d.state.walker.feet), toward, farM);
    d.to(to, false);
    d.press(to, figures.pressTicks);
  };
  // The bed's edges behind the foot and beyond it, and the bed off the walk that lies beyond.
  const behindM = reachM(inBed, site.foot, back, body);
  const beyondM = reachM(inBed, site.foot, site.along, body);
  const over = off(site.foot, site.along, beyondM + body);
  const beyond = bedsOff(world).find((b) => inside(b.shape, over[0], over[1]));
  const ahead = off(site.foot, site.along, 2 * body);
  const out: FreeList[] = [];
  for (const [name, sign] of [['left', -1], ['right', 1]] as const) {
    const side: Plan = [site.right[0] * sign, site.right[1] * sign];
    const inward: Plan = [-side[0], -side[1]];
    const besideM = deckHalfM(world, of, side) + body;

    const end = downAfterPass(world, of);
    go(end, `end/${name}`, ahead, off(ahead, side, besideM));
    pressOn(end, back);
    out.push(listOf(world, of, end, 'behind', 'press', 'walk', `end/${name}`));

    const strip = downAfterPass(world, of);
    go(strip, `strip/${name}`, ahead, off(ahead, side, besideM), off(off(site.foot, back, Math.max(0, behindM - body / 2)), side, besideM));
    pressOn(strip, side);
    out.push(listOf(world, of, strip, 'behind', 'press', 'walk', `strip/${name}`));

    if (sign < 0) {
      const low = figures.headBelowM - w.build.stepRiseM;
      if (!(low > 0)) throw new Error(`The free walkers: \`walk.build.freeWalkers.headBelowM\` less a step's rise is ${low}; above zero is wanted.`);
      const edge = off(site.foot, back, Math.max(0, behindM - body / 2));
      const under = downAfterPass(world, of);
      go(under, `under/${name}`, ahead, off(ahead, side, besideM), off(edge, side, besideM));
      under.lower(low);
      go(under, `under/${name}`, off(edge, side, (site.edgeM + body / 2 + deckHalfM(world, of, side)) / 2));
      pressOn(under, back);
      out.push(listOf(world, of, under, 'behind', 'press', 'walk', `under/${name}`));
    }

    if (beyond) {
      // From the side of that bed inward, as far as the ground has neither a floor over the bed nor a solid there.
      const open = (p: Plan): boolean => inside(beyond.shape, p[0], p[1])
        && !world.ground.floors.some((f) => topOf(f.shape) > topOf(bed.shape) + REACHED_M && inside(f.shape, p[0], p[1]))
        && !world.ground.solids.some((s) => inside(s.shape, p[0], p[1]));
      const outerM = reachM((p) => inside(beyond.shape, p[0], p[1]), over, side, body) - body / 2;
      const outer = off(over, side, outerM);
      const mid = off(outer, inward, open(outer) ? reachM(open, outer, inward, body) / 2 : 0);
      // Abreast of that, a step short of the bed's far edge.
      const acrossM = (mid[0] - site.foot[0]) * side[0] + (mid[1] - site.foot[1]) * side[1];
      const d = downAfterPass(world, of);
      go(d, `beyond/${name}`, ahead, off(off(site.foot, site.along, Math.max(0, beyondM - w.stepLengthM)), side, acrossM));
      pressOn(d, site.along);
      out.push(listOf(world, of, d, 'behind', 'press', 'walk', `beyond/${name}`));
    }
  }
  return out;
}

/**
 * Plays a list in a world: the state after every tick is handed to `each`. A list is played from its preset and
 * seed; one that leaves the performer's list at a tick is played from the state of his list at that tick, which
 * the caller hands in (`from`).
 */
export function playFree(world: World, list: FreeList, each: (state: WorldState) => void, from?: WorldState): WorldState {
  if (list.leavesAtTick === undefined ? from !== undefined : from?.tick !== list.leavesAtTick) {
    throw new Error(list.leavesAtTick === undefined
      ? `The free walkers: \`${list.name}\` is played from its preset; no state is handed in for it.`
      : `The free walkers: \`${list.name}\` leaves the performer's list at tick ${list.leavesAtTick}; it is played from his state at that tick, and ${from ? `the state handed in is of tick ${from.tick}` : 'none was handed in'}.`);
  }
  let state = from ?? makeState(world, list.seed, list.preset);
  each(state);
  for (const inputs of list.inputs) {
    state = stepState(world, state, inputs).state;
    each(state);
  }
  return state;
}

/**
 * The lists of the corners of a bed with no water over them (`noFloorBoxesM` under a unit's `build`; the lead's
 * ruling of Dec 3, 2026, 8:44 PM MT, point 6: "A list presses into each corner for 10 s"). One for each box: a
 * walker made at the preset of the box's unit, who wades to a place a body's width off one of its sides, where a
 * floor of his lies under a water of the ground, and presses toward the middle of the box for the press of rule 4.
 */
export function cornerLists(world: World): FreeList[] {
  const figures = freeFigures(world);
  const body = world.sources.config.walk.bodyWidthM;
  const seed = world.sources.config.seed;
  const boxes = noFloorBoxes(world);
  const out: FreeList[] = [];
  for (const [i, box] of boxes.entries()) {
    const row = allStates(world.table).find((s) => s.unit === box.unit);
    if (!row) throw new Error(`The free walkers: the table has no state of the unit \`${box.unit}\`, whose key \`noFloorBoxesM\` holds a box.`);
    const floors = floorsIn(world, row.id);
    const [cx, , cz] = box.shape.centre;
    const [sx, , sz] = box.shape.size;
    const sides: Plan[] = [[0, 1], [0, -1], [1, 0], [-1, 0]];
    const from = sides.map((s): Plan => [cx + s[0] * (sx / 2 + body), cz + s[1] * (sz / 2 + body)]).find((p) => {
      if (boxes.some((b) => inside(b.shape, p[0], p[1]))) return false;
      const tops = floors.filter((f) => inside(f.shape, p[0], p[1])).map((f) => topOf(f.shape));
      return tops.length > 0 && world.ground.waters.some((w) => inside(w.shape, p[0], p[1]) && topOf(w.shape) > Math.max(...tops));
    });
    if (!from) throw new Error(`The free walkers: beside the box ${i} of \`units.${box.unit}.build.noFloorBoxesM\` no floor of the walk lies under a water of the ground.`);
    const d = new Driven(world, makeState(world, seed, box.unit));
    if (!d.to(from, false) || d.setBackTick !== null) throw new Error(`The free walkers: from the preset of \`${box.unit}\` a walker does not come beside the box ${i} of its \`noFloorBoxesM\` (he stands at x ${d.state.walker.feet[0]}, z ${d.state.walker.feet[2]} at tick ${d.state.tick}).`);
    d.press([cx, cz], figures.pressTicks);
    out.push({ name: `corner/press/${box.unit}/${i}`, group: 'corner', kind: 'press', gait: 'walk', seed, preset: box.unit, inputs: d.inputs, firstDownTick: d.firstDownTick, firstWetTick: d.firstWetTick, setBackTick: d.setBackTick });
  }
  return out;
}

