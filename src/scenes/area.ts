// What every scene folder reads of its area, from the sources the walk hands over (world/layout.json through
// `sources.layout`, the unit's own numbers through `config.units.<unit>.build`). Shared by the folders under
// src/scenes/. It imports no drawing and no three.js: a unit's system.ts may import it (src/walk/HANDING-IN.md, 1).
//
// THE UNIT'S OWN KEYS IN THE CONFIG (`units.<unit>.build`, each the build's starting number, addendum 005, rule 23):
//   kinds          which kinds of the layout's things are floors, solids and waters to the walk, which are drawn
//                  only, and which are not drawn. A kind of the area that no list names is a fault.
//   others         the layout's things of the area that another folder hands in (a creature's track).
//   things         the layout's things that the unit's code reads by a key; one of them that moves is a mechanism's.
//   places         where each state of the table is: stretches of the route's path, or a thing of `things`.
//   stairs, falls  floors the layout does not give and the walk needs: a way of steps, a floor a fall ends on.
//   joinM          how near two floors of one height lie to be joined over the seam between them.
//
// A STRETCH is a piece of the route's path: `path` [from, to] counts the path points of the route from the first
// point of the unit's own area (0), so that -1 is the last point of the area before; `widthM` is its width;
// `trimStartM` and `trimEndM` shorten it at its ends (a number below zero lengthens it).
import type { Floor, Ground, Place, Shape, Solid, Vec3, Water } from '../walk/contract.ts';
import { gapTo, headingOf, inside, topOf } from '../walk/geometry.ts';
import type { LayoutArea, LayoutSolid, WalkSources } from '../walk/sources.ts';
import { allActs, allStates } from '../walk/table.ts';
import type { ActRow, WalkTable } from '../walk/types.ts';

export interface Stretch { path: [number, number]; widthM: number; trimStartM?: number; trimEndM?: number }
export interface Stairs extends Stretch { rises: number }
/** Where a state is: a stretch of the path, or a thing of `things` by its key (its own outline). */
export type PlaceSpec = Stretch | { thing: string };
export interface Kinds { floors: string[]; solids: string[]; waters: string[]; drawnOnly: string[]; notDrawn: string[] }

/** The keys every unit has under `units.<unit>.build`. A unit's own further keys are read by its own folder. */
export interface UnitBuild {
  kinds: Kinds;
  others: string[];
  things: Record<string, string>;
  places: Record<string, PlaceSpec[]>;
  stairs: Record<string, Stairs>;
  falls: Stretch[];
  joinM: number;
  /** Things of the layout that are drawn and do not stop the body (a post the layout's own path runs into). */
  noStop?: string[];
}

/** Smaller than any turn or length the layout gives. */
const EPS = 1e-9;

const fail = (text: string): never => { throw new Error(`src/scenes: ${text}`); };

/** The unit's own keys of the config. Loud where the config has none. */
export function buildOf<B extends UnitBuild = UnitBuild>(sources: WalkSources, unit: string): B {
  const build = (sources.config.units as unknown as Record<string, { build?: B }>)[unit]?.build;
  return build ?? fail(`config/showcase.json has no \`units.${unit}.build\`.`);
}

/** The area of the layout that is the unit's. */
export function areaOf(sources: WalkSources, unit: string): LayoutArea {
  return sources.layout.areas.find((a) => a.unit === unit) ?? fail(`world/layout.json has no area of the unit \`${unit}\`.`);
}

/** The height recorded for the area's water, not a height inferred from a solid. */
export function waterSurfaceOf(area: LayoutArea): number {
  const y = (area as LayoutArea & { water_level_y?: number }).water_level_y;
  if (typeof y !== 'number' || !Number.isFinite(y)) return fail(`No finite water surface for ${area.id} in world/layout.json.`);
  return y;
}

/** The id of a part: the unit and the layout's name of the thing, with no space in it. */
export function partOf(unit: string, name: string): string {
  return `${unit}.${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
}

/** A thing of the area by its name in the layout. */
export function solidOf(area: LayoutArea, name: string): LayoutSolid {
  return area.solids.find((s) => s.name === name) ?? fail(`world/layout.json, area ${area.id}, has no thing named "${name}".`);
}

/** The thing a mechanism of the unit moves, by the key of `units.<unit>.build.things`. */
export function thingOf(sources: WalkSources, unit: string, key: string): LayoutSolid {
  const name = buildOf(sources, unit).things[key];
  return name === undefined ? fail(`\`units.${unit}.build.things\` has no \`${key}\`.`) : solidOf(areaOf(sources, unit), name);
}

const vec = (v: readonly number[] | undefined, what: string): Vec3 => (v && v.length === 3 ? [v[0], v[1], v[2]] : fail(`${what} is not three numbers.`));

/** A thing of the layout as a shape of the walk: its box as it lies, or its upright cylinder as a round. */
export function shapeOf(solid: LayoutSolid): Shape {
  const centre = vec(solid.centre, `the centre of "${solid.name}"`);
  const size = vec(solid.size, `the size of "${solid.name}"`);
  if (solid.shape === 'cylinder' && solid.axis === 'y') return { kind: 'round', centre, radiusM: size[0] / 2, heightM: size[1] };
  return { kind: 'box', centre, size, turnYDeg: solid.turn_y_deg ?? 0 };
}

/** A shape moved by a vector. */
export function movedBy(shape: Shape, by: readonly number[]): Shape {
  return { ...shape, centre: [shape.centre[0] + by[0], shape.centre[1] + by[1], shape.centre[2] + by[2]] };
}

/** A box grown by a margin on every side; a round grown the same. What a hand can reach of a thing. */
export function grown(shape: Shape, byM: number): Shape {
  return shape.kind === 'round'
    ? { ...shape, radiusM: shape.radiusM + byM, heightM: shape.heightM + 2 * byM }
    : { ...shape, size: [shape.size[0] + 2 * byM, shape.size[1] + 2 * byM, shape.size[2] + 2 * byM] };
}

/** Whether a point lies in a shape: inside it seen from above, and between its bottom and its top. */
export function within(shape: Shape, p: readonly number[]): boolean {
  const half = (shape.kind === 'box' ? shape.size[1] : shape.heightM) / 2;
  return inside(shape, p[0], p[2]) && Math.abs(p[1] - shape.centre[1]) <= half;
}

/** The path points of the whole route in the layout's order, and where the unit's own first point stands in it. */
function routeOf(sources: WalkSources, unit: string): { points: Vec3[]; first: number } {
  const points: Vec3[] = [];
  let first = -1;
  for (const a of sources.layout.areas) {
    if (a.unit === unit && first < 0) first = points.length;
    for (const at of a.path) points.push(vec(at.p, `a path point of area ${a.id}`));
  }
  return first < 0 ? fail(`the unit \`${unit}\` has no area with a path.`) : { points, first };
}

/** A path point of the route, counted from the first point of the unit's own area. */
export function pointAt(sources: WalkSources, unit: string, index: number): Vec3 {
  const { points, first } = routeOf(sources, unit);
  return points[first + index] ?? fail(`the route has no path point ${index} from the first of \`${unit}\`.`);
}

/** The two ends of a stretch after its trims, with the points between them. */
function lineOf(sources: WalkSources, unit: string, s: Stretch): Vec3[] {
  const line: Vec3[] = [];
  for (let i = s.path[0]; i <= s.path[1]; i++) line.push(pointAt(sources, unit, i));
  if (line.length < 2) return line;
  const trim = (at: number, toward: number, byM: number) => {
    const d = [0, 1, 2].map((k) => line[toward][k] - line[at][k]);
    const n = Math.hypot(d[0], d[2]);
    if (n > 0 && byM !== 0) line[at] = [line[at][0] + (d[0] / n) * byM, line[at][1], line[at][2] + (d[2] / n) * byM];
  };
  trim(0, 1, s.trimStartM ?? 0);
  trim(line.length - 1, line.length - 2, s.trimEndM ?? 0);
  return line;
}

/** A box along the line from one point of the plan to another: `top` is its top, `thickM` how far down it goes. */
function boxAlong(a: Vec3, b: Vec3, widthM: number, top: number, thickM: number): Shape {
  const dx = b[0] - a[0];
  const dz = b[2] - a[2];
  return { kind: 'box', centre: [(a[0] + b[0]) / 2, top - thickM / 2, (a[2] + b[2]) / 2], size: [widthM, thickM, Math.hypot(dx, dz)], turnYDeg: headingOf(dx, dz) };
}

/** A stretch as shapes with their tops at `top`: a box along each leg, a round on each point between two legs (or on its one point). */
export function stretchShapes(sources: WalkSources, unit: string, s: Stretch, top: number, thickM: number): Shape[] {
  const line = lineOf(sources, unit, s);
  const round = (p: Vec3): Shape => ({ kind: 'round', centre: [p[0], top - thickM / 2, p[2]], radiusM: s.widthM / 2, heightM: thickM });
  if (line.length === 1) return [round(line[0])];
  const out: Shape[] = [];
  for (let i = 0; i + 1 < line.length; i++) {
    out.push(boxAlong(line[i], line[i + 1], s.widthM, top, thickM));
    if (i > 0) out.push(round(line[i]));
  }
  return out;
}

export interface StairStep { key: string; index: number; shape: Shape }

/**
 * A way of steps the layout does not give, along a stretch from its first point's height to its last point's:
 * `rises` rises of one height, so one step fewer than rises, each as deep as the others and standing on the
 * lower end's height. The upper and the lower end are floors of the layout.
 */
export function stairsOf(sources: WalkSources, unit: string): StairStep[] {
  const out: StairStep[] = [];
  for (const [key, s] of Object.entries(buildOf(sources, unit).stairs)) {
    const line = lineOf(sources, unit, s);
    if (line.length !== 2 || !(s.rises >= 2)) fail(`\`units.${unit}.build.stairs.${key}\` is no way of steps between two path points.`);
    const [a, b] = line;
    const low = Math.min(a[1], b[1]);
    const steps = s.rises - 1;
    for (let i = 0; i < steps; i++) {
      const at = (t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, 0, a[2] + (b[2] - a[2]) * t];
      const top = a[1] + ((b[1] - a[1]) * (i + 1)) / s.rises;
      out.push({ key, index: i + 1, shape: boxAlong(at(i / steps), at((i + 1) / steps), s.widthM, top, top - low) });
    }
  }
  return out;
}

/** The things of the area that stand still and are the unit's own to hand in, each with its part id. */
export function stillThings(sources: WalkSources, unit: string): { solid: LayoutSolid; part: string }[] {
  const build = buildOf(sources, unit);
  const named = new Set(Object.values(build.things));
  return areaOf(sources, unit).solids
    .filter((s) => !(s.moves && named.has(s.name)) && !build.others.includes(s.name))
    .map((solid) => ({ solid, part: partOf(unit, solid.name) }));
}

/** What a kind of the layout is to the unit: one of the lists of `kinds`. Loud on a kind no list names. */
export function roleOf(sources: WalkSources, unit: string, kind: string): keyof Kinds {
  const kinds = buildOf(sources, unit).kinds;
  const roles = (Object.keys(kinds) as (keyof Kinds)[]).filter((role) => Array.isArray(kinds[role]) && kinds[role].includes(kind));
  return roles.length === 1 ? roles[0] : fail(`\`units.${unit}.build.kinds\` names the kind "${kind}" ${roles.length} times; once is wanted.`);
}

/**
 * The seams between floors of one height, or of heights no more than a step's rise apart (the treads of a flight):
 * a round where two ends meet, a strip where an end meets a side, at the height of the lower of the two.
 */
function joinsOf(floors: readonly Floor[], joinM: number, riseM: number): Floor[] {
  const out: Floor[] = [];
  const sides = (f: Floor): { p: [number, number]; alongM: number; deg: number }[] => {
    if (f.shape.kind !== 'box') return [];
    const { centre, size, turnYDeg } = f.shape;
    const rad = (turnYDeg * Math.PI) / 180;
    const ax: [number, number] = [Math.cos(rad), -Math.sin(rad)];
    const az: [number, number] = [Math.sin(rad), Math.cos(rad)];
    const at = (axis: [number, number], half: number): [number, number] => [centre[0] + axis[0] * half, centre[2] + axis[1] * half];
    return [
      { p: at(az, size[2] / 2), alongM: size[0], deg: turnYDeg }, { p: at(az, -size[2] / 2), alongM: size[0], deg: turnYDeg },
      { p: at(ax, size[0] / 2), alongM: size[2], deg: turnYDeg + 90 }, { p: at(ax, -size[0] / 2), alongM: size[2], deg: turnYDeg + 90 },
    ];
  };
  floors.forEach((a, i) => {
    for (const side of sides(a)) {
      floors.forEach((b, j) => {
        const apart = Math.abs(topOf(a.shape) - topOf(b.shape));
        if (i === j || (apart > joinM && apart > riseM + joinM) || gapTo(b.shape, side.p[0], side.p[1]) > joinM) return;
        const top = Math.min(topOf(a.shape), topOf(b.shape));
        // A round only at a bend, where the two are turned against each other; two in one line meet in a strip.
        const bent = a.shape.kind === 'box' && b.shape.kind === 'box' && Math.abs(Math.sin(((a.shape.turnYDeg - b.shape.turnYDeg) * Math.PI) / 180)) > EPS;
        const met = bent ? sides(b).find((other) => Math.hypot(other.p[0] - side.p[0], other.p[1] - side.p[1]) <= joinM) : undefined;
        if (met && j < i) return;
        const id = `${a.id}/join/${out.length}`;
        if (met) out.push({ id, shape: { kind: 'round', centre: [side.p[0], top - joinM / 2, side.p[1]], radiusM: Math.min(side.alongM, met.alongM) / 2, heightM: joinM } });
        else out.push({ id, shape: { kind: 'box', centre: [side.p[0], top - joinM / 2, side.p[1]], size: [side.alongM, joinM, 2 * joinM], turnYDeg: side.deg } });
      });
    }
  });
  return out;
}

/** The floors, solids and waters of every area of the layout that stand still, as the units' own lists have their kinds. */
function layoutFloors(sources: WalkSources, unit: string): Floor[] {
  return stillThings(sources, unit).filter(({ solid }) => roleOf(sources, unit, solid.kind) === 'floors').map(({ solid, part }) => ({ id: part, shape: shapeOf(solid) }));
}

/** The places of the unit's states: each stretch of `places.<state>`, under the state's name in the table. */
export function placesOf(sources: WalkSources, unit: string): Place[] {
  const tall = sources.config.walk.eyeHeightM;
  const out: Place[] = [];
  for (const [state, stretches] of Object.entries(buildOf(sources, unit).places)) {
    for (const s of stretches) {
      if ('thing' in s) { out.push({ state: `${unit}.${state}`, shape: shapeOf(thingOf(sources, unit, s.thing)) }); continue; }
      const y = pointAt(sources, unit, s.path[0])[1];
      for (const shape of stretchShapes(sources, unit, s, y + tall, tall)) out.push({ state: `${unit}.${state}`, shape });
    }
  }
  return out;
}

/**
 * The ground the unit hands in from the layout: the floors a fall ends on first (so that, of two floors of one
 * height, the one marked as a fall is the one stood on), then the layout's floors, the steps of its ways of
 * steps, and the seams; the solids; the waters; the places. A unit's system adds what is its own.
 */
export function groundOf(sources: WalkSources, unit: string): Ground {
  const build = buildOf(sources, unit);
  const things = stillThings(sources, unit);
  const of = (role: keyof Kinds) => things.filter(({ solid }) => roleOf(sources, unit, solid.kind) === role);
  for (const { solid } of things) roleOf(sources, unit, solid.kind);
  const bed = (x: number, z: number): number => {
    let top: number | null = null;
    for (const f of layoutFloors(sources, unit)) if (inside(f.shape, x, z) && (top === null || topOf(f.shape) < top)) top = topOf(f.shape);
    return top ?? fail(`\`units.${unit}.build.falls\`: no floor of the unit lies under a fall.`);
  };
  const falls: Floor[] = build.falls.flatMap((s, i) => {
    const a = pointAt(sources, unit, s.path[0]);
    const b = pointAt(sources, unit, s.path[1]);
    const top = bed((a[0] + b[0]) / 2, (a[2] + b[2]) / 2);
    return stretchShapes(sources, unit, s, top, build.joinM).map((shape, k) => ({ id: `${unit}.fall/${i}/${k}`, shape, fall: true }));
  });
  // A floor of the layout that is no floor of the walk (addendum 013, rule 3: `noFloor` under the unit's `build`,
  // by the solid's name) is left out here and among the floors the seams are found between. It keeps its kind in
  // the layout and is drawn. The floor a fall ends on is still read off it above: nothing of the fall changes.
  // A floor that is no floor of the walk in the states of other units (`noFloorIn` under the unit's `build`: the
  // solid's name, and the units; addendum 013, rule 3, the bed under the crossing in the escape) takes the mark
  // `notIn` (src/walk/contract.ts, Floor), and so does every seam that is found only with it.
  const walked = (u: string): Floor[] => {
    const floors = layoutFloors(sources, u);
    const off = new Set(((buildOf(sources, u) as UnitBuild & { noFloor?: string[] }).noFloor ?? []).map((name) => partOf(u, name)));
    for (const id of off) if (!floors.some((f) => f.id === id)) fail(`\`units.${u}.build.noFloor\` names \`${id}\`, which is no floor of the unit in world/layout.json.`);
    const marks = Object.entries((buildOf(sources, u) as UnitBuild & { noFloorIn?: Record<string, string[]> }).noFloorIn ?? {}).map(([name, units]) => ({ id: partOf(u, name), units }));
    for (const mark of marks) {
      if (!floors.some((f) => f.id === mark.id)) fail(`\`units.${u}.build.noFloorIn\` names \`${mark.id}\`, which is no floor of the unit in world/layout.json.`);
      for (const other of mark.units) if (!Object.hasOwn(sources.config.units, other)) fail(`\`units.${u}.build.noFloorIn\` names the unit \`${other}\`, which the config does not have.`);
    }
    return floors.filter((f) => !off.has(f.id)).map((f) => { const mark = marks.find((m) => m.id === f.id); return mark ? { ...f, notIn: mark.units } : f; });
  };
  const own: Floor[] = [...walked(unit), ...stairsOf(sources, unit).map((s) => ({ id: `${unit}.${s.key}/${s.index}`, shape: s.shape }))];
  // The seams are found among the floors of every unit, and each unit hands in those of its own floors.
  const all: Floor[] = sources.layout.areas.flatMap((a) => (a.unit === unit || !hasBuild(sources, a.unit) ? [] : walked(a.unit)));
  const mine = new Set(own.map((f) => f.id));
  const found = joinsOf([...own, ...all], build.joinM, sources.config.walk.build.stepRiseM).filter((j) => mine.has(j.id.split('/join/')[0]));
  // A seam that is found only with a marked floor among the floors is no floor where that floor is none.
  const marked = [...own, ...all].filter((f) => f.notIn !== undefined);
  const without = new Set(marked.length === 0 ? [] : joinsOf([...own, ...all].filter((f) => f.notIn === undefined), build.joinM, sources.config.walk.build.stepRiseM).map((j) => JSON.stringify(j.shape)));
  const joins = marked.length === 0 ? found : found.map((j) => (without.has(JSON.stringify(j.shape)) ? j : { ...j, notIn: [...new Set(marked.flatMap((f) => f.notIn ?? []))] }));
  const solids: Solid[] = of('solids').filter(({ solid }) => !(build.noStop ?? []).includes(solid.name)).map(({ solid, part }) => ({ id: part, shape: shapeOf(solid) }));
  const waters: Water[] = of('waters').map(({ solid, part }) => ({ id: part, shape: shapeOf(solid) }));
  return { floors: [...falls, ...own, ...joins], solids, waters, places: placesOf(sources, unit) };
}

function hasBuild(sources: WalkSources, unit: string): boolean {
  return (sources.config.units as unknown as Record<string, { build?: { kinds?: unknown } }>)[unit]?.build?.kinds !== undefined;
}

/** The row of the table for an act on a thing, from a state of the unit. */
export function actOf(table: WalkTable, unit: string, verb: string, thing: string): ActRow {
  const units = new Map(allStates(table).map((s) => [s.id, s.unit]));
  const rows = allActs(table).filter((a) => a.verb === verb && a.thing === thing && units.get(a.from) === unit);
  return rows.length === 1 ? rows[0] : fail(`the table has ${rows.length} rows for \`${verb} ${thing}\` in \`${unit}\`; one is wanted.`);
}

/** Every state the table can be in once an act is done: the state the act leads to and all that follow it. */
export function statesAfter(table: WalkTable, act: ActRow): Set<string> {
  const seen = new Set<string>([act.to]);
  const queue = [act.to];
  const acts = allActs(table);
  while (queue.length > 0) {
    const s = queue.pop()!;
    for (const r of acts) {
      if (r.from !== s) continue;
      for (const to of [r.to, ...(r.toWhenDown === undefined ? [] : [r.toWhenDown])]) if (!seen.has(to)) { seen.add(to); queue.push(to); }
    }
  }
  return seen;
}
