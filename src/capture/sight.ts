// A TRIAL, off by default: the key engine.reachNeedsSight01 (the lead's note n2710 of Dec 4, 2026, point 2).
//
// The fault it is tried against is older than any number of the reach: ring 1 of the flooded room and the idol
// of the heart come into a hand's reach through a solid of the layout (MEASURED Dec 4, 2026: src/core/REPORT.md).
// The rule tried, in the lead's words: "a thing is in reach only where the straight line from the eyes to it
// meets no solid of the layout".
//
// WHERE IT IS LAID. What is in reach is decided by the folders that hand in the systems: the hands for the things
// of the table (src/hands/systems.ts), each scene for its own mechanisms (src/scenes/reach.ts). Neither is the
// engine's to change. So the trial is laid over the one door all of them report through, `tick.act` of the walk's
// contract (src/walk/contract.ts, TickContext): `sighted(systems, ...)` gives the same systems, each stepping
// with an `act` that first asks whether the thing of the act is in sight. Where it is not, the act is refused:
// the table does not step, and the system is told `ok: false`, as for any act that does not hold from where the
// table stands.
//
// THE THING OF AN ACT, and its one point:
// 1. a shape a scene hands in for the act's verb and thing (src/scenes/reach.ts): the middle of the shape; of
//    several, the one nearest the place the act names (`where.p`), or nearest the eyes where it names none;
// 2. else a thing of the table that the act puts into a hand from where it lies in the world: the thing an act
//    row gives from the state the table stands in, or the thing that is picked up: its place as the hands' slot
//    of the tick before has it;
// 3. else none, and the act goes through as ever: time that passes, a thing put away, set down, drawn from where
//    it rides on the walker, a hit, a move.
// The eyes are the head of the walker as moved in this tick. The solids are those of the walk's ground, which
// come from the layout; a moving shape is none of them.
//
// NO SOLID OF THE LAYOUT: a box under an area's `walk_keep_out` in world/layout.json. It keeps the walker's feet
// out of a place (the deep pool of the flooded room) and is nothing the eyes meet; a scene hands it to the walk's
// ground as a solid under its name (src/scenes/logrun/blockout.ts). The line of sight leaves out every solid of
// the ground that bears the name of such a box (`keptOut`). MEASURED Dec 4, 2026 on the performer's whole take:
// counted as a solid, the pool's box stands between the eyes and ring 1 at tick 23821 and the take ends there.
//
// WHAT IT DOES NOT REACH. It acts in a world whose systems went through `sighted`: the engine's own (the page:
// a walk, a session, a take played, a still). `npm run walk`, the performer and the tests of the other folders
// make their world from gatherSystems() themselves and do not read the key. For a batch the one call belongs
// where the systems are gathered (src/walk/systems.ts), which is walk_builder's file.
import type { Pose, Shape, System, TickContext, Vec3, World } from '../walk/contract.ts';
import { actsFrom } from '../walk/step.ts';
import type { Input, StepResult } from '../walk/types.ts';
import { reachAt } from '../scenes/reach.ts';

const RAD = Math.PI / 180;
/** A rounding's width, in metres: a line that only grazes a face, or ends on one, has not met the solid. */
const GRAZE_M = 1e-9;
/** The hands' verb for a thing taken up from where it was set down (src/hands/systems.ts, close). */
const PICK_UP = 'pick up';

/** Where a line from `o` along the unit `d` goes into a shape and comes out of it, in metres along it; null where it misses. */
export function through(shape: Shape, o: Vec3, d: Vec3): [number, number] | null {
  let t0 = -Infinity;
  let t1 = Infinity;
  const slab = (p: number, v: number, half: number): boolean => {
    if (Math.abs(v) < 1e-12) return Math.abs(p) <= half;
    let a = (-half - p) / v;
    let b = (half - p) / v;
    if (a > b) [a, b] = [b, a];
    if (a > t0) t0 = a;
    if (b < t1) t1 = b;
    return t0 <= t1;
  };
  const px = o[0] - shape.centre[0];
  const py = o[1] - shape.centre[1];
  const pz = o[2] - shape.centre[2];
  if (shape.kind === 'box') {
    // The box's own frame: src/walk/geometry.ts, turned(x, z, deg) gives [x c + z s, -x s + z c].
    const c = Math.cos(-shape.turnYDeg * RAD);
    const s = Math.sin(-shape.turnYDeg * RAD);
    const lx = px * c + pz * s;
    const lz = -px * s + pz * c;
    const vx = d[0] * c + d[2] * s;
    const vz = -d[0] * s + d[2] * c;
    if (!slab(lx, vx, shape.size[0] / 2) || !slab(py, d[1], shape.size[1] / 2) || !slab(lz, vz, shape.size[2] / 2)) return null;
    return [t0, t1];
  }
  if (!slab(py, d[1], shape.heightM / 2)) return null;
  const a = d[0] * d[0] + d[2] * d[2];
  const b = px * d[0] + pz * d[2];
  const c = px * px + pz * pz - shape.radiusM * shape.radiusM;
  if (a < 1e-12) return c <= 0 ? [t0, t1] : null;
  const disc = b * b - a * c;
  if (disc < 0) return null;
  const root = Math.sqrt(disc);
  t0 = Math.max(t0, (-b - root) / a);
  t1 = Math.min(t1, (-b + root) / a);
  return t0 <= t1 ? [t0, t1] : null;
}

/** The solid a line of sight met first: its id in the walk's ground, how far from the eyes the line goes into it, and the line's whole length. */
export interface Met { id: string; atM: number; ofM: number }

/** The names of the layout's boxes that keep the walker's feet out of a place (an area's `walk_keep_out`): none of them is a solid to the eyes. */
export function keptOut(world: Pick<World, 'sources'>): ReadonlySet<string> {
  const areas = (world.sources?.layout?.areas ?? []) as readonly { walk_keep_out?: readonly { name: string }[] }[];
  return new Set(areas.flatMap((area) => (area.walk_keep_out ?? []).map((keep) => keep.name)));
}

/** The first solid of the layout that the straight line from `eyes` to `at` meets, or null where it meets none. A point inside a solid is met by that solid. A solid whose id is in `leave` is passed over. */
export function solidBetween(world: Pick<World, 'ground'>, eyes: Vec3, at: Vec3, leave?: ReadonlySet<string>): Met | null {
  const v = [at[0] - eyes[0], at[1] - eyes[1], at[2] - eyes[2]];
  const ofM = Math.hypot(v[0], v[1], v[2]);
  if (ofM <= GRAZE_M) return null;
  const d: Vec3 = [v[0] / ofM, v[1] / ofM, v[2] / ofM];
  let first: Met | null = null;
  for (const solid of world.ground.solids) {
    if (leave?.has(solid.id)) continue;
    const hit = through(solid.shape, eyes, d);
    if (!hit || hit[1] <= GRAZE_M || hit[0] >= ofM - GRAZE_M) continue;
    const atM = Math.max(0, hit[0]);
    if (first === null || atM < first.atM) first = { id: solid.id, atM, ofM };
  }
  return first;
}

/** The thing of an act and its one point in the world. */
export interface Aim { what: string; at: Vec3 }
export type AimOf = (tick: TickContext, input: Input, where?: { p?: Vec3 }) => Aim | null;

const apart = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** The thing of an act (the head of this file, THE THING OF AN ACT). `handsSlots` are the slots of the state in which the hands keep where each thing of the table is. */
export function aimIn(handsSlots: readonly string[]): AimOf {
  return (tick, input, where) => {
    // Time that passes has no thing.
    if (input.seconds !== undefined) return null;
    const { world, before } = tick;
    const near = where?.p ?? tick.walker.head.p;
    const rows = reachAt(world, before).filter((r) => r.verb === input.verb && r.thing === input.thing);
    if (rows.length > 0) {
      const row = rows.reduce((a, b) => (apart(b.shape.centre, near) < apart(a.shape.centre, near) ? b : a));
      return { what: `${row.unit}: ${row.part}`, at: [row.shape.centre[0], row.shape.centre[1], row.shape.centre[2]] };
    }
    const id = input.verb === PICK_UP ? input.thing : actsFrom(world.table, tick.table().at).find((a) => a.by === 'walker' && a.verb === input.verb && a.thing === input.thing)?.gives;
    if (id === undefined || !world.table.tools.some((t) => t.id === id)) return null;
    for (const name of handsSlots) {
      const p = (before.slots[name] as { things?: Record<string, { pose?: Pose | null } | undefined> } | undefined)?.things?.[id]?.pose?.p;
      if (p) return { what: id, at: [p[0], p[1], p[2]] };
    }
    return null;
  };
}

/** One act that has a thing, as the trial read it. */
export interface Sight {
  tick: number;
  system: string;
  verb: string;
  thing: string;
  what: string;
  eyes: Vec3;
  at: Vec3;
  /** The solid on the line from the eyes to the thing, or null where the thing is in sight. */
  met: Met | null;
  /** True where the trial refused the act for it. */
  refused: boolean;
  /** True where the table took the act. */
  held: boolean;
}

export interface SightOptions {
  /** The trial: an act on a thing that is not in sight is refused. */
  on: boolean;
  aim: AimOf;
  /** Told of every act that has a thing, refused or not: for a measure. */
  tell?: (sight: Sight) => void;
}

/** Whether the trial is on, by its key of the config: off at 0, its default. */
export function trialOn(engine: { reachNeedsSight01: number }): boolean {
  return engine.reachNeedsSight01 > 0;
}

/** The systems, each stepping with an `act` that asks for sight of its thing first. With the trial off and nobody to tell, the list itself. */
export function sighted(systems: readonly System[], options: SightOptions): readonly System[] {
  const { on, aim, tell } = options;
  if (!on && !tell) return systems;
  return systems.map((system): System => ({
    ...system,
    step(slot, tick) {
      const act: TickContext['act'] = (input, where) => {
        const found = aim(tick, input, where);
        if (found === null) return tick.act(input, where);
        const eyes = tick.walker.head.p;
        const met = solidBetween(tick.world, eyes, found.at, keptOut(tick.world));
        const refused = on && met !== null;
        const result: StepResult = on && met !== null
          ? { ok: false, walker: tick.table(), why: `Not in sight (${found.what}): the solid "${met.id}" stands between the eyes and it (engine.reachNeedsSight01).`, events: [] }
          : tick.act(input, where);
        tell?.({ tick: tick.tick, system: system.name, verb: input.verb, thing: input.thing ?? '', what: found.what, eyes: [eyes[0], eyes[1], eyes[2]], at: found.at, met, refused, held: result.ok });
        return result;
      };
      return system.step(slot, { ...tick, act });
    },
  }));
}
