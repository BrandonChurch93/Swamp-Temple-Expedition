// What the hands' tests share: a world with the hands' own system on a plain floor along the path of the
// layout, a stand-in for the scenes' reports of the walker's way (the hands report none of those), and inputs
// that put a hand at a point of the world and close or open it. A stand-in for tests: no room of the site.
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Pose, System, TickContext, TickInputs, Vec3, World, WorldState } from '../walk/contract.ts';
import { headingOf, inside, quatOfYaw, turned } from '../walk/geometry.ts';
import { readWalkSources } from '../walk/sources-node.ts';
import { makeState, makeWorld, stepState, stillInputs } from '../walk/state.ts';
import { wayFloor } from '../walk/testworld.ts';
import type { WalkSources } from '../walk/sources.ts';
import { actsFrom } from '../walk/step.ts';
import type { Input, StepResult } from '../walk/types.ts';
import { handsOf } from './shapes.ts';
import type { HandsSlot } from './slot.ts';
import type { HandName } from './numbers.ts';
import { systems } from './systems.ts';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const sources = readWalkSources(ROOT);

/** The acts that a test asks the stand-in of the scenes to report at the next tick, and what the table said to each. */
export interface Told { acts: Input[]; said: StepResult[] }

/** The sources with the engine's letter height set to a test's own number, so that a test shows the hands read the key and hold no number of their own. */
export function withLetterHeight(heightM: number): WalkSources {
  const config = sources.config as unknown as { engine?: object };
  return { ...sources, config: { ...sources.config, engine: { ...config.engine, wordsLetterHeightM: heightM } } as unknown as WalkSources['config'] };
}

/**
 * Where the first point of an area's path stands on a solid of the layout that comes in along a line (`line_in`:
 * the flat boat of the landing), the far end of that solid as it lies, on the line through the path's point along
 * the solid's own line: the end away from the path's next point, at the path point's height. So the tests' floor
 * lies under the whole of the deck behind the path's first point, and the walker has a floor wherever on that
 * line the walk stands him at the start: on the path's point, or further back, abreast of the landing's camera
 * (the lead's note n2630 of Dec 4, 2026, 8:10 PM MT; all read from world/layout.json, no place of the walk copied).
 * Empty where the path's first point stands on no such solid.
 */
function deckEnd(area: WalkSources['layout']['areas'][number]): Vec3[] {
  const first = area.path[0]?.p;
  if (!first) return [];
  for (const s of area.solids) {
    const line = s.line_in;
    if (!s.moves || !line || line.length < 2 || !s.size) continue;
    if (!inside({ kind: 'box', centre: [s.centre[0], s.centre[1], s.centre[2]], size: [s.size[0], s.size[1], s.size[2]], turnYDeg: s.turn_y_deg ?? 0 }, first[0], first[2])) continue;
    const [start, end] = [line[0], line[line.length - 1]];
    const length = Math.hypot(end[0] - start[0], end[2] - start[2]);
    if (!(length > 0)) continue;
    const [dx, dz] = [(end[0] - start[0]) / length, (end[2] - start[2]) / length];
    // How far along its own line the solid reaches to each side of its middle: its box seen along that line.
    const [ax, az] = turned(1, 0, s.turn_y_deg ?? 0);
    const [bx, bz] = turned(0, 1, s.turn_y_deg ?? 0);
    const half = (Math.abs(ax * dx + az * dz) * s.size[0] + Math.abs(bx * dx + bz * dz) * s.size[2]) / 2;
    const middle = (s.centre[0] - first[0]) * dx + (s.centre[2] - first[2]) * dz;
    const next = area.path[1]?.p ?? first;
    const ahead = (next[0] - first[0]) * dx + (next[2] - first[2]) * dz;
    const far = ahead >= 0 ? middle - half : middle + half;
    return [[first[0] + dx * far, first[1], first[2] + dz * far]];
  }
  return [];
}

/** A world of the hands: the floor along the whole path of the layout, the stand-in of the scenes first, then the hands. */
export function handsWorld(told: Told, hands: readonly System[] = systems, from: WalkSources = sources): World {
  const points = from.layout.areas.flatMap((a) => [...deckEnd(a), ...a.path.map((x): Vec3 => [x.p[0], x.p[1], x.p[2]])]);
  const scenes: System<{ said: number }> = {
    name: 'test scenes',
    ground: (src) => ({ floors: wayFloor(points, src.config.walk.bodyWidthM * 6, src.config.walk.build.stepRiseM), solids: [], waters: [], places: [] }),
    make: () => ({ said: 0 }),
    step(slot, tick) {
      const acts = told.acts.splice(0);
      for (const act of acts) told.said.push(tick.act(act));
      return acts.length ? { said: slot.said + acts.length } : slot;
    },
  };
  return makeWorld(from, [scenes as System, ...hands]);
}

/** The hands' system with every act it reports written down: the tick and the input. */
export function spied(log: { tick: number; input: Input }[]): System[] {
  return systems.map((system) => ({
    ...system,
    step: (slot: unknown, tick: TickContext) => system.step(slot, { ...tick, act: (input, where) => { log.push({ tick: tick.tick, input }); return tick.act(input, where); } }),
  }));
}

/** The acts of the walker's way from one state of the table to another, none of them a taking: the shortest row of them. */
export function wayTo(world: World, from: string, to: string): Input[] {
  const queue: { at: string; acts: Input[] }[] = [{ at: from, acts: [] }];
  const seen = new Set([from]);
  for (let n = 0; n < queue.length; n += 1) {
    if (queue[n].at === to) return queue[n].acts;
    for (const act of actsFrom(world.table, queue[n].at)) {
      if (act.by !== 'walker' || act.gives !== undefined || seen.has(act.to)) continue;
      seen.add(act.to);
      queue.push({ at: act.to, acts: [...queue[n].acts, { verb: act.verb, ...(act.thing === undefined ? {} : { thing: act.thing }) }] });
    }
  }
  throw new Error(`The hands' tests: no way leads from ${from} to ${to}.`);
}

/** The pose of a point of the world in the rig's own frame, which is what the inputs of a tick carry. */
export function inRig(state: WorldState, p: Vec3, yawDeg = 0): Pose {
  const rig = state.walker.rig;
  const [x, z] = turned(p[0] - rig.p[0], p[2] - rig.p[2], -rig.yawDeg);
  return { p: [x, p[1] - rig.p[1], z], q: quatOfYaw(yawDeg - rig.yawDeg) };
}

export interface HandAsk { at?: Vec3; closed?: boolean }

/** The inputs of one tick: the walker stands, and each hand named is put at a point of the world, closed or open. */
export function handInputs(world: World, state: WorldState, ask: Partial<Record<HandName, HandAsk>>): TickInputs {
  const still = stillInputs(world);
  const hands = { ...still.hands };
  const grip = { main: state.walker.grip.main, other: state.walker.grip.other };
  for (const h of ['main', 'other'] as const) {
    const a = ask[h];
    hands[h] = a?.at ? inRig(state, a.at) : inRig(state, state.walker.hands[h].p);
    if (a?.closed !== undefined) grip[h] = a.closed;
  }
  return { ...still, hands, grip };
}

/** A walk of the hands' tests: the state, stepped a tick at a time, with every event kept. */
export class Walk {
  readonly told: Told = { acts: [], said: [] };
  readonly world: World;
  state: WorldState;
  events: ReturnType<typeof stepState>['events'] = [];

  constructor(with_: { preset?: string; hands?: readonly System[]; sources?: WalkSources } = {}) {
    this.world = handsWorld(this.told, with_.hands ?? systems, with_.sources ?? sources);
    this.state = makeState(this.world, sources.config.seed, with_.preset ?? 'start');
  }

  /** The hands' slot as it stands. */
  get hands(): HandsSlot { return handsOf(this.state); }

  /** The table's state as it stands. */
  get table() { return this.state.walker.table; }

  /** The scenes' stand-in walks the walker's way to a state of the table. */
  to(state: string): this {
    for (const act of wayTo(this.world, this.table.at, state)) this.scene(act);
    if (this.table.at !== state) throw new Error(`The hands' tests: the walker did not get to ${state}, he is at ${this.table.at}.`);
    return this;
  }

  /**
   * The walker walks on his own feet toward a point of the floor, the hands where they are, until he is there or
   * `until` holds: the table's state is moved by nothing here. The bound is the file's own, no number of the world.
   */
  walkTo(p: Vec3, until: (w: this) => boolean = () => false): this {
    const nearM = sources.config.walk.bodyWidthM / 10;
    for (let i = 0; i < 20000 && !until(this); i += 1) {
      const feet = this.state.walker.feet;
      if (Math.hypot(p[0] - feet[0], p[2] - feet[2]) <= nearM) break;
      const turnDeg = headingOf(p[0] - feet[0], p[2] - feet[2]) - this.state.walker.rig.yawDeg;
      const stepped = stepState(this.world, this.state, { ...handInputs(this.world, this.state, {}), move: { forward: 1, right: 0, run: false }, turnDeg });
      this.state = stepped.state;
      this.events.push(...stepped.events);
    }
    return this;
  }

  /** One tick with the hands as asked. */
  tick(ask: Partial<Record<HandName, HandAsk>> = {}): this {
    const stepped = stepState(this.world, this.state, handInputs(this.world, this.state, ask));
    this.state = stepped.state;
    this.events.push(...stepped.events);
    return this;
  }

  /** Whole ticks of standing with the hands where they are. */
  wait(ticks: number): this {
    for (let i = 0; i < ticks; i += 1) this.tick();
    return this;
  }

  /** The scenes' stand-in reports acts of the walker's way at the next tick. */
  scene(...acts: Input[]): this {
    this.told.acts.push(...acts);
    return this.tick();
  }
}

/**
 * The ticks after which the table's count of a tick's seconds, added a tick at a time as the hands report them
 * (src/walk/HANDING-IN.md, Who reports an act, point 4), has reached a number of seconds.
 */
export function ticksUntil(world: World, seconds: number): number {
  let sum = 0;
  let ticks = 0;
  while (sum < seconds) { sum += world.tickSeconds; ticks += 1; }
  return ticks;
}
