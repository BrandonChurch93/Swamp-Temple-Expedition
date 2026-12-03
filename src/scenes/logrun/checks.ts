// What the tests of the six folders of the far half hold, as functions that say in words what is wrong: a test
// asks for no fault of the folder's own drawing and ground, and for a fault of a broken copy of each. Used by
// tests only; the page never loads this file.
import { faultsOf, standInsOf, type DrawList, type StandIn } from '../../core/draw.ts';
import type { Ground, Shape, System, Vec3, World } from '../../walk/contract.ts';
import { inside, topOf } from '../../walk/geometry.ts';
import { INPUT_LIST_FORMAT } from '../../walk/inputs.ts';
import { playList } from '../../walk/play.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { floorAt, makeWorld } from '../../walk/state.ts';
import { idleSystem } from '../../walk/testworld.ts';
import { areaOf, groundOf, joinsOf, partRows, poseOf, routeAreas, shapeOf, thingsOf, walkShape, wayOf, type FarArea } from './blockout.ts';

const EPS = 1e-9;
const same = (a: readonly number[], b: readonly number[]): boolean => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) <= EPS);

/** The units of the far half, in route order: the folders this builder owns. */
export const FAR_UNITS = (sources: WalkSources): string[] => {
  const all = Object.keys(sources.config.units);
  const areas = routeAreas(sources);
  const from = areas.findIndex((a) => a.solids.some((s) => s.moves && s.travel !== undefined && s.length !== undefined));
  return areas.slice(from).map((a) => a.unit).filter((u) => all.includes(u));
};

/** What a thing the state moves is drawn as, in the place of the layout's rest: its sizes and its place. */
export interface Moved { size: readonly number[]; p: readonly number[] }

/**
 * Every thing world/layout.json names for the unit is drawn once, at its size and place (or where `moved` says
 * the state has it; `gone` names the parts the state has taken away), and the list has no fault of the contract.
 */
export function drawnFaults(sources: WalkSources, unit: string, list: DrawList, moved: Record<string, Moved> = {}, gone: readonly string[] = []): string[] {
  const faults = [...faultsOf(list, Object.keys(sources.config.units))];
  const standIns = standInsOf(list);
  for (const s of standIns) if (s.unit !== unit) faults.push(`${s.part}: its unit is ${s.unit}, not ${unit}`);
  const known = new Set<string>();
  for (const thing of thingsOf(sources, unit)) {
    known.add(thing.part);
    const drawn = standIns.filter((s) => s.part === thing.part);
    if (gone.includes(thing.part)) { if (drawn.length > 0) faults.push(`${thing.part}: it is gone and is drawn`); continue; }
    if (drawn.length !== 1) { faults.push(`${thing.part}: drawn ${drawn.length} times`); continue; }
    const s: StandIn = drawn[0];
    const want = shapeOf(thing.solid);
    const at = moved[thing.part];
    const p = at ? at.p : poseOf(thing.solid).p;
    if (!same(s.pose.p, p)) faults.push(`${thing.part}: it stands at ${s.pose.p.join(', ')}, not at ${p.join(', ')}`);
    if (at) {
      if (s.shape.kind !== 'box' || !same(s.shape.size, at.size)) faults.push(`${thing.part}: its sizes are not ${at.size.join(', ')}`);
      continue;
    }
    if (!same(s.pose.q, poseOf(thing.solid).q)) faults.push(`${thing.part}: its turn is not the layout's`);
    if (s.shape.kind !== want.kind) { faults.push(`${thing.part}: it is a ${s.shape.kind}, not a ${want.kind}`); continue; }
    if ((s.shape.kind === 'box' || s.shape.kind === 'cylinder') && (want.kind === 'box' || want.kind === 'cylinder')) {
      if (!same(s.shape.size, want.size)) faults.push(`${thing.part}: its sizes are ${s.shape.size.join(', ')}, not ${want.size.join(', ')}`);
      if (s.shape.kind === 'cylinder' && want.kind === 'cylinder' && s.shape.axis !== want.axis) faults.push(`${thing.part}: its axis is ${s.shape.axis}, not ${want.axis}`);
    }
    if (s.shape.kind === 'water' && want.kind === 'water') {
      if (s.shape.depthM !== want.depthM || s.shape.outline.length !== want.outline.length || !s.shape.outline.every((q, i) => same(q, want.outline[i]))) faults.push(`${thing.part}: its sheet of water is not the layout's`);
    }
  }
  for (const join of joinsOf(sources, unit)) {
    known.add(join.part);
    const drawn = standIns.filter((s) => s.part === join.part);
    if (drawn.length !== 1) faults.push(`${join.part}: drawn ${drawn.length} times`);
    else if (join.shape.kind === 'box' && (!same(drawn[0].pose.p, join.shape.centre) || drawn[0].shape.kind !== 'box' || !same(drawn[0].shape.size, join.shape.size))) faults.push(`${join.part}: it is not drawn where the floor is`);
  }
  for (const s of standIns) if (!known.has(s.part)) faults.push(`${s.part}: it is drawn and is no thing of the layout for ${unit}`);
  return faults;
}

/** The floors of an area as the layout lists them: what stands in for a neighbour's ground in a test. */
function layoutFloors(area: FarArea): Ground {
  const floors = area.solids.filter((s) => ['floor', 'step', 'platform'].includes(s.kind) && !s.moves && s.size !== undefined).map((s) => ({ id: `${area.id}/${s.name}`, shape: walkShape(s) }));
  return { floors, solids: [], waters: [], places: [] };
}

/**
 * A world of grounds only, for the test of a unit's floors: the unit's own ground (`ground`, without the places of
 * the table, so that nothing but the floors and the solids is asked), and the floors of the areas its doors lead to.
 */
export function floorWorld(sources: WalkSources, unit: string, ground: Ground = groundOf(sources, unit, [])): World {
  const area = areaOf(sources, unit);
  const others = [...new Set((area.doors ?? []).map((d) => d.to_unit).filter((u) => u !== unit))];
  const far = FAR_UNITS(sources);
  const systems: System[] = [idleSystem(unit, { ...ground, places: [] })];
  for (const other of others) {
    const there = routeAreas(sources).find((a) => a.unit === other);
    if (!there) continue;
    systems.push(idleSystem(other, far.includes(other) ? { ...groundOf(sources, other, []), places: [] } : layoutFloors(there)));
  }
  return makeWorld(sources, systems);
}

/**
 * The floors hold the walker along the unit's way, from where it is entered to where it is left: he is placed at
 * the first point of its path, walks to the point he came in by, and then to every point of the way in order.
 * A step that stops short, or a floor that is more than a step from the height the layout gives a point, is a fault.
 */
export function walkFaults(sources: WalkSources, unit: string, world: World = floorWorld(sources, unit)): string[] {
  const faults: string[] = [];
  const rise = sources.config.walk.build.stepRiseM;
  const area = areaOf(sources, unit);
  const own = area.path.map((x) => x.p);
  const way = wayOf(sources, unit).filter((p) => floorAt(world.ground, p[0], p[2]) !== null || own.some((o) => same(o, p)));
  for (const p of own) {
    const top = floorAt(world.ground, p[0], p[2]);
    if (top === null) faults.push(`no floor lies under the path point ${p.join(', ')}`);
    else if (Math.abs(top - p[1]) > rise + EPS) faults.push(`the floor under the path point ${p.join(', ')} is at ${top}`);
  }
  if (faults.length > 0) return faults;
  const entered = way[0];
  const points: Vec3[] = same(entered, own[0]) ? way.slice(1) : [entered, ...way.slice(1)];
  const played = playList(world, { format: INPUT_LIST_FORMAT, preset: unit, steps: points.map((p) => ({ do: 'walk to' as const, p: [p[0], p[2]] as [number, number] })) });
  played.steps.forEach((step, i) => { if (step.end !== 'done') faults.push(`the walk to ${points[i].join(', ')} ended "${step.end}"`); });
  const last = points[points.length - 1];
  const feet = played.state.walker.feet;
  if (Math.hypot(feet[0] - last[0], feet[2] - last[2]) > sources.config.walk.bodyWidthM) faults.push(`the walker ends at ${feet.join(', ')}, not at ${last.join(', ')}`);
  return faults;
}

/** A ground with one floor taken away: the one under a point of the plan. The broken copy for the test of the floors. */
export function withoutFloorAt(ground: Ground, x: number, z: number): Ground {
  const under = ground.floors.filter((f) => inside(f.shape, x, z)).sort((a, b) => topOf(b.shape) - topOf(a.shape))[0];
  return { ...ground, floors: ground.floors.filter((f) => f !== under) };
}

/** The same part, tick and world give the same list, twice over and after another tick was drawn between. */
export function frameFaults(draw: (tick: number) => DrawList, ticks: readonly number[]): string[] {
  const faults: string[] = [];
  for (const tick of ticks) {
    const first = JSON.stringify(draw(tick));
    draw(tick + 1);
    if (JSON.stringify(draw(tick)) !== first) faults.push(`tick ${tick} drew two different frames`);
  }
  return faults;
}

/** The folder's parts.json is the list of what its draw.ts draws: the same ids, each row a stand-in in the form of the tools. */
export function partsFaults(sources: WalkSources, unit: string, file: unknown, list: DrawList): string[] {
  const faults: string[] = [];
  const want = partRows(sources, unit);
  if (JSON.stringify(file) !== JSON.stringify(want)) faults.push('parts.json is not the list the layout gives');
  const rows = (file as { parts?: { id: string }[] }).parts ?? [];
  const drawn = new Set(standInsOf(list).map((s) => s.part));
  for (const row of rows) if (!drawn.has(row.id)) faults.push(`${row.id}: a row of parts.json that draw.ts does not draw at rest`);
  for (const part of drawn) if (!rows.some((r) => r.id === part)) faults.push(`${part}: drawn, and no row of parts.json`);
  if (new Set(rows.map((r) => r.id)).size !== rows.length) faults.push('an id stands twice in parts.json');
  for (const row of rows) if (/\s/.test(row.id)) faults.push(`${row.id}: a space in an id`);
  return faults;
}

/** A list with one thing moved by a metre: the broken copy for the test of sizes and places. */
export function withOneMoved(list: DrawList, part: string): DrawList {
  return list.map((t) => (t.is === 'standin' && t.part === part ? { ...t, pose: { ...t.pose, p: [t.pose.p[0] + 1, t.pose.p[1], t.pose.p[2]] as Vec3 } } : t));
}

/** True where two shapes of the walk are the same. */
export const sameShape = (a: Shape, b: Shape): boolean => JSON.stringify(a) === JSON.stringify(b);

/** The inputs of a tick with a hand brought to a point of the world, for a walker who stands as the state has him. */
export function withHandAt<I extends { hands: Record<string, { p: number[]; q: number[] }> }>(inputs: I, rig: { p: readonly number[]; yawDeg: number }, hand: string, p: readonly number[]): I {
  const rad = (-rig.yawDeg * Math.PI) / 180;
  const [dx, dz] = [p[0] - rig.p[0], p[2] - rig.p[2]];
  // The turn of the walk's frame: at 90 degrees a thing faces -x, so a point of the world turns back by the rig's heading.
  const local = [dx * Math.cos(rad) + dz * Math.sin(rad), p[1] - rig.p[1], -dx * Math.sin(rad) + dz * Math.cos(rad)];
  return { ...inputs, hands: { ...inputs.hands, [hand]: { ...inputs.hands[hand], p: local } } };
}
