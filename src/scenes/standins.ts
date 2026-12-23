// The grey stand-ins of a scene, from the layout (src/core/draw.ts, the drawing contract). Shared by the
// `draw.ts` of the units. Every thing here is a stand-in and carries the flag (kit/05-ARCHITECTURE.md,
// Placeholders; addendum 005, rule 55): nothing of it is shown as built.
import { NO_TURN, turnAboutY, type BuiltModel, type Quat, type StandIn, type StandInShape, type Vec3 } from '../core/draw.ts';
import type { Shape, World } from '../walk/contract.ts';
import { inside, topOf } from '../walk/geometry.ts';
import type { LayoutSolid, WalkSources } from '../walk/sources.ts';
import { areaOf, buildOf, partOf, roleOf, shapeOf, stairsOf, stillThings, thingOf } from './area.ts';
import { CUT, cutBuildOf, fallTicks, type CutSlot } from './cut.ts';

const stand = (unit: string, part: string, shape: StandInShape, p: Vec3, q: Quat, piece?: string): StandIn =>
  ({ is: 'standin', part, unit, standIn: true, ...(piece === undefined ? {} : { piece }), shape, pose: { p, q } });

/** A thing of the layout as a stand-in, at its size and place: a box, a cylinder on its axis, or a sheet of water. */
export function standInOf(unit: string, solid: LayoutSolid, options: { piece?: string; by?: readonly number[]; depthM?: number | null; water?: boolean } = {}): StandIn {
  const c = solid.centre;
  const s = solid.size ?? [];
  const by = options.by ?? [0, 0, 0];
  const size: Vec3 = [s[0], s[1], s[2]];
  const q = turnAboutY(solid.turn_y_deg ?? 0);
  const part = partOf(unit, solid.name);
  if (options.water) {
    const outline: [number, number][] = [[-s[0] / 2, -s[2] / 2], [s[0] / 2, -s[2] / 2], [s[0] / 2, s[2] / 2], [-s[0] / 2, s[2] / 2]];
    return stand(unit, part, { kind: 'water', outline, depthM: options.depthM ?? null }, [c[0] + by[0], c[1] + s[1] / 2 + by[1], c[2] + by[2]], q, options.piece);
  }
  const p: Vec3 = [c[0] + by[0], c[1] + by[1], c[2] + by[2]];
  if (solid.shape === 'cylinder') return stand(unit, part, { kind: 'cylinder', size, axis: (solid.axis ?? 'y') as 'x' | 'y' | 'z' }, p, q, options.piece);
  return stand(unit, part, { kind: 'box', size }, p, q, options.piece);
}

/** A shape of the walk as a grey box or an upright cylinder: for what the build adds to the layout so that the walk holds. */
export function shapeStandIn(unit: string, part: string, shape: Shape, piece?: string): StandIn {
  if (shape.kind === 'round') return stand(unit, part, { kind: 'cylinder', size: [2 * shape.radiusM, shape.heightM, 2 * shape.radiusM], axis: 'y' }, [...shape.centre], NO_TURN, piece);
  return stand(unit, part, { kind: 'box', size: [...shape.size] }, [...shape.centre], turnAboutY(shape.turnYDeg), piece);
}

const still = new WeakMap<object, Map<string, StandIn[]>>();

/**
 * The things of the unit's area that stand still: every thing of the layout that the unit's kinds draw, and the
 * steps of its ways of steps (each a part named by its key in `units.<unit>.build.stairs`). The same list at every tick.
 */
export function stillStandIns(sources: WalkSources, unit: string): StandIn[] {
  let of = still.get(sources);
  if (!of) still.set(sources, (of = new Map()));
  let list = of.get(unit);
  if (!list) {
    const things = stillThings(sources, unit);
    const floors = things.filter(({ solid }) => roleOf(sources, unit, solid.kind) === 'floors').map(({ solid }) => shapeOf(solid));
    list = [];
    for (const { solid } of things) {
      const role = roleOf(sources, unit, solid.kind);
      if (role === 'notDrawn') continue;
      if (role !== 'waters') { list.push(standInOf(unit, solid)); continue; }
      const top = solid.centre[1] + (solid.size?.[1] ?? 0) / 2;
      const under = floors.filter((f) => inside(f, solid.centre[0], solid.centre[2]) && topOf(f) < top).map(topOf);
      list.push(standInOf(unit, solid, { water: true, depthM: under.length ? top - Math.min(...under) : null }));
    }
    for (const step of stairsOf(sources, unit)) list.push(shapeStandIn(unit, stairPart(unit, step.key), step.shape, String(step.index)));
    of.set(unit, list);
  }
  return list;
}

const PLATFORM = 'platform';
const fallbacks = new WeakMap<object, Map<string, WeakMap<object, BuiltModel[]>>>();

/**
 * A unit's models, the whole model of each layout thing of kind `platform` naming the layout's own grey box as
 * what is drawn where its file fails (src/core/draw.ts, BuiltModel.failedStandIn). Once a part; every other
 * model as it is. Kept by the sources, the unit and the list, so no unit reads another's.
 */
export function withPlatformFallbacks(sources: WalkSources, unit: string, models: readonly BuiltModel[]): BuiltModel[] {
  let units = fallbacks.get(sources);
  if (!units) fallbacks.set(sources, (units = new Map()));
  let lists = units.get(unit);
  if (!lists) units.set(unit, (lists = new WeakMap()));
  let list = lists.get(models);
  if (!list) {
    const parts = new Set(areaOf(sources, unit).solids.filter((solid) => solid.kind === PLATFORM).map((solid) => partOf(unit, solid.name)));
    const boxes = new Map(stillStandIns(sources, unit).filter((thing) => thing.piece === undefined && parts.has(thing.part)).map((thing): [string, StandIn] => [thing.part, thing]));
    const named = new Set<string>();
    list = models.map((model): BuiltModel => {
      const box = model.piece === undefined && !named.has(model.part) ? boxes.get(model.part) : undefined;
      if (box === undefined) return model;
      named.add(model.part);
      return { ...model, failedStandIn: box };
    });
    lists.set(models, list);
  }
  return list;
}

/** The part id of a way of steps of the unit. */
export const stairPart = (unit: string, key: string): string => `${unit}.${key}`;

/** The parts the unit draws that the layout does not name: its ways of steps. */
export function ownParts(sources: WalkSources, unit: string): string[] {
  return Object.keys(buildOf(sources, unit).stairs).map((key) => stairPart(unit, key));
}

/**
 * The vines of a unit as its slot has them. Whole: the layout's box. Cut: the box in `pieces` strips side by
 * side, each tipping over about its foot, one forward and the next back, until it lies on the floor under the
 * vines when the ticks of the fall are over.
 */
export function cutStandIns(slot: CutSlot, world: World, unit: string): StandIn[] {
  const vines = thingOf(world.sources, unit, CUT);
  if (!slot.cut) return [standInOf(unit, vines)];
  const build = cutBuildOf(world.sources, unit);
  const [w, h, d] = vines.size as number[];
  const [cx, cy, cz] = vines.centre;
  const floors = world.ground.floors.filter((f) => inside(f.shape, cx, cz) && topOf(f.shape) <= cy).map((f) => topOf(f.shape));
  const restY = (floors.length ? Math.max(...floors) : cy - h / 2) + d / 2;
  const angle = (Math.min(1, slot.fallenTicks / fallTicks(world, unit)) * Math.PI) / 2;
  const turn = (vines.turn_y_deg ?? 0) * (Math.PI / 180);
  const part = partOf(unit, vines.name);
  const out: StandIn[] = [];
  for (let i = 0; i < build.pieces; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const across = (-w / 2 + (w * (i + 0.5)) / build.pieces);
    const along = side * Math.sin(angle) * (h / 2);
    // In the vines' own frame: x across, z along the way; then turned as the layout turns them.
    const x = cx + across * Math.cos(turn) + along * Math.sin(turn);
    const z = cz - across * Math.sin(turn) + along * Math.cos(turn);
    const y = restY + Math.cos(angle) * (cy - restY);
    const tip: Quat = [Math.sin((side * angle) / 2), 0, 0, Math.cos((side * angle) / 2)];
    const qy = turnAboutY(vines.turn_y_deg ?? 0);
    out.push(stand(unit, part, { kind: 'box', size: [w / build.pieces, h, d] }, [x, y, z], times(qy, tip), `piece ${i + 1}`));
  }
  return out;
}

/** The turn `a` and then the turn `b`, as one. */
function times(b: Quat, a: Quat): Quat {
  const [ax, ay, az, aw] = a;
  const [bx, by, bz, bw] = b;
  return [bw * ax + bx * aw + by * az - bz * ay, bw * ay - bx * az + by * aw + bz * ax, bw * az + bx * ay - by * ax + bz * aw, bw * aw - bx * ax - by * ay - bz * az];
}

/** The area's name for a record or a message of a test. */
export const areaName = (sources: WalkSources, unit: string): string => areaOf(sources, unit).name;
