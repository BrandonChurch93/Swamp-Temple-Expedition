// The blockout of the far half of the route, shared by the folders of its six units (logrun, roots, flooded,
// sideroom, heart, escape). It lies in this folder because the files directly under src/scenes/ belong to the
// builder of the near half. Everything here is read from world/layout.json, the config and the walk's table:
// a thing's size and place are the layout's, a part's id is made from the unit and the layout's name for it.
// A stand-in is grey and plain (kit/03-METHOD.md): nothing here says how a thing looks.
import { HANDS as HANDS_UNIT, handShape, handsOf, handsWith, journalPalm, lanternShape, swingShape, type HandsSlot } from '../../hands/shapes.ts';
import { NO_TURN, turnAboutY, type DrawList, type PlanPoint, type Pose, type StandIn, type StandInShape } from '../../core/draw.ts';
import type { Ceiling, Floor, Ground, GroundKind, HandName, Place, Shape, Solid, TickContext, Vec3, Water, World } from '../../walk/contract.ts';
import { bottomOf, gapOrDepth, gapTo, inside, topOf, turned } from '../../walk/geometry.ts';
import type { LayoutArea, LayoutSolid, WalkSources } from '../../walk/sources.ts';
import { actsFrom, placeOf, startWalk, step as stepTable } from '../../walk/step.ts';
import { allActs, allStates, buildWalkTable, outlineOf } from '../../walk/table.ts';
import type { ActRow, StateRow, WalkTable } from '../../walk/types.ts';
import { BY_WALKER, KIND, LAYOUT_CYLINDER, TOOL_IN_HAND, UPRIGHT_AXIS } from './words.ts';

/** A solid of world/layout.json with the keys the far areas use beside the walk's own. */
export interface FarSolid extends LayoutSolid { line?: number[][] }
export interface FarDoor { name: string; p: number[] | null; width: number | null; height: number | null; from_unit: string; to_unit: string }
export interface FarArea extends Omit<LayoutArea, 'solids'> {
  solids: FarSolid[];
  doors?: FarDoor[];
  floor_y?: number;
  water_level_y?: number;
  walk_keep_out?: { name: string; min: number[]; max: number[] }[];
  boat_from_index?: number;
  water?: { inside_levels: { area: string; level_y: number }[]; temple_goes_down?: { areas: string[]; settled_m: number } };
}

/** The kinds of world/layout.json, as the blockout reads them. */
export const FLOOR_KINDS: readonly string[] = [KIND.floor, KIND.step, KIND.platform];
const SOLID_KINDS: readonly string[] = [KIND.wall, KIND.pillar, KIND.statue, KIND.plinth, KIND.rock, KIND.tree, KIND.prop];
const WATER_KIND = KIND.water;
const LEFT_OUT_KINDS: readonly string[] = [KIND.void];
/** The kinds that are the place itself, beside its floors: their method is the places'. */
const PLACE_KINDS: readonly string[] = [KIND.wall, KIND.ceiling, KIND.pillar, KIND.plinth];

/**
 * The headings of kit/03-METHOD.md under which a thing is made to act: the `method` of its row in parts.json
 * (kit/03-METHOD.md, The parts register and fallback chain: the table of parts and their method sections; a row
 * names one heading, ruled by the lead, Dec 3, 2026, 1:09 PM MT).
 */
export const METHOD = {
  place: 'The places', scenery: 'Scenery from the pictures', hero: 'Hero things', water: 'Water', breaks: 'Rooms that break',
  hands: 'The hands and the tools', run: 'Determinism and simulation caching',
} as const;

const v3 = (n: readonly number[]): Vec3 => [n[0], n[1], n[2]];

const keptBy = new WeakMap<object, Map<string, unknown>>();

/**
 * What a function of the sources or of the table gave, kept for the next call with the same ones: the systems ask
 * for the things and the acts of a unit in every tick, and neither the sources nor the table change in a walk.
 * What is kept is read and never changed by who gets it.
 */
export function kept<T>(of: object, name: string, make: () => T, also?: object): T {
  let byName = keptBy.get(of);
  if (!byName) { byName = new Map(); keptBy.set(of, byName); }
  if (also === undefined) {
    if (!byName.has(name)) byName.set(name, make());
    return byName.get(name) as T;
  }
  let byOther = byName.get(name) as WeakMap<object, T> | undefined;
  if (!byOther) { byOther = new WeakMap(); byName.set(name, byOther); }
  if (!byOther.has(also)) byOther.set(also, make());
  return byOther.get(also) as T;
}

/** The unit whose part of the config carries the readings the six far scenes share (`units.logrun.build`). */
const SHARED = 'logrun';
/**
 * The readings the six far scenes share, each the build's own and each a key of the config with its note
 * (`units.logrun.build`; the lead's ruling 4 of Dec 3, 2026, 9:00 AM MT): how far beyond a thing's shape a hand
 * or a tool still reaches it, the step at which a way is sampled for a floor the layout lists none of and the
 * width of the slab laid there, all in widths of the walker's body; the arm of the walker of the far half's own
 * walk in lengths of a step; and how far down the water the eyes of a walker rest in a state under it.
 */
export interface FarBuild { reachMarginBodyWidths: number; joinStepBodyWidths: number; joinWidthBodyWidths: number; armStepLengths: number; restEyesDepthShare: number }
const FAR_KEYS: readonly (keyof FarBuild)[] = ['reachMarginBodyWidths', 'joinStepBodyWidths', 'joinWidthBodyWidths', 'armStepLengths', 'restEyesDepthShare'];
/** A unit's own numbers of the config (`units.<unit>.build`): each of `keys` a number above zero, or an error that names the key. */
export function buildOf<K extends string>(sources: WalkSources, unit: string, keys: readonly K[]): Record<K, number> {
  const build = (sources.config.units as unknown as Record<string, { build?: Record<string, unknown> }>)[unit]?.build ?? {};
  for (const key of keys) { const v = build[key]; if (typeof v !== 'number' || !(v > 0)) throw new Error(`The far scenes: config/showcase.json has no number above zero at units.${unit}.build.${key}.`); }
  return build as Record<K, number>;
}
export const farBuild = (sources: WalkSources): FarBuild => buildOf(sources, SHARED, FAR_KEYS);
/** How far beyond a thing a hand or a tool still reaches it, in metres: `reachMarginBodyWidths` widths of the walker's body. */
export const reachMarginM = (sources: WalkSources): number => farBuild(sources).reachMarginBodyWidths * sources.config.walk.bodyWidthM;

/** The area of a unit: the one whose id the config gives the unit. */
export function areaOf(sources: WalkSources, unit: string): FarArea {
  const id = (sources.config.units as unknown as Record<string, { area: string }>)[unit]?.area;
  const area = sources.layout.areas.find((a) => a.id === id);
  if (!area) throw new Error(`The blockout of ${unit}: world/layout.json has no area for it.`);
  return area as FarArea;
}

/** The areas of the route in the layout's order. */
export const routeAreas = (sources: WalkSources): FarArea[] => sources.layout.areas as FarArea[];

/** The keys of the big creatures of the config: a thing of the layout named for one is the creature's folder's to draw. */
export function creatureWords(sources: WalkSources): string[] {
  return Object.entries(sources.config.creatures).filter(([, v]) => typeof v === 'object' && v !== null && !Array.isArray(v)).map(([k]) => k.toLowerCase());
}

/** A thing of an area: a solid of the layout with the id of its part. */
export interface Thing { part: string; unit: string; name: string; solid: FarSolid }

const slug = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** The id of a part: the unit, a dot, and the layout's name in small letters with no space. */
export const partId = (unit: string, name: string): string => `${unit}.${slug(name)}`;

/** Every thing of a unit's area that this folder draws: all the layout names but the empty spaces and the creatures. */
export function thingsOf(sources: WalkSources, unit: string): Thing[] {
  return kept(sources, `things/${unit}`, () => thingsAfresh(sources, unit));
}

function thingsAfresh(sources: WalkSources, unit: string): Thing[] {
  const creatures = creatureWords(sources);
  return areaOf(sources, unit).solids
    .filter((s) => !LEFT_OUT_KINDS.includes(s.kind) && s.size !== undefined && !creatures.some((c) => s.name.toLowerCase().includes(c)))
    .map((solid) => ({ part: partId(unit, solid.name), unit, name: solid.name, solid }));
}

/** The words of a name, in small letters. */
const wordsOf = (text: string): string[] => text.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 0);

/** The things whose name holds every word of these words (the table's word for a thing: "thin roots", "webs", "journal"). */
export function thingsNamed(things: readonly Thing[], words: string): Thing[] {
  const asked = wordsOf(words);
  return things.filter((t) => { const has = wordsOf(t.name); return asked.every((w) => has.includes(w)); });
}

const sizeOf = (s: LayoutSolid): Vec3 => [s.size?.[0] ?? 0, s.size?.[1] ?? 0, s.size?.[2] ?? 0];
const axisOf = (s: LayoutSolid): 'x' | 'y' | 'z' => (s.axis === 'x' || s.axis === 'z' ? s.axis : UPRIGHT_AXIS);

/** The stand-in's shape of a solid of the layout, at the layout's size. */
export function shapeOf(s: LayoutSolid): StandInShape {
  const size = sizeOf(s);
  if (s.kind === WATER_KIND) {
    const [hx, hz] = [size[0] / 2, size[2] / 2];
    const outline: PlanPoint[] = [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]];
    return { kind: 'water', outline, depthM: size[1] };
  }
  return s.shape === LAYOUT_CYLINDER ? { kind: 'cylinder', size, axis: axisOf(s) } : { kind: 'box', size };
}

/** The pose of a solid of the layout, moved by `by`: its centre, or for water the middle of its surface. */
export function poseOf(s: LayoutSolid, by: readonly number[] = [0, 0, 0]): Pose {
  const up = s.kind === WATER_KIND ? sizeOf(s)[1] / 2 : 0;
  return { p: [s.centre[0] + by[0], s.centre[1] + by[1] + up, s.centre[2] + by[2]], q: s.turn_y_deg ? turnAboutY(s.turn_y_deg) : [...NO_TURN] };
}

/** The stand-in of a thing as the layout has it, or moved by `by`, or with another shape of the folder's own. */
export function standIn(thing: Thing, by: readonly number[] = [0, 0, 0], shape: StandInShape = shapeOf(thing.solid)): StandIn {
  return { is: 'standin', part: thing.part, unit: thing.unit, standIn: true, shape, pose: poseOf(thing.solid, by) };
}

/** The shape of a solid for the walk, moved by `by`: an upright cylinder is round, everything else a box. */
export function walkShape(s: LayoutSolid, by: readonly number[] = [0, 0, 0]): Shape {
  const size = sizeOf(s);
  const centre: Vec3 = [s.centre[0] + by[0], s.centre[1] + by[1], s.centre[2] + by[2]];
  if (s.shape === LAYOUT_CYLINDER && axisOf(s) === UPRIGHT_AXIS) return { kind: 'round', centre, radiusM: size[0] / 2, heightM: size[1] };
  return { kind: 'box', centre, size, turnYDeg: s.turn_y_deg ?? 0 };
}

/** A box between two corners. */
export function boxBetween(min: readonly number[], max: readonly number[]): Shape {
  return { kind: 'box', centre: [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2], size: [max[0] - min[0], max[1] - min[1], max[2] - min[2]], turnYDeg: 0 };
}

/** The whole box of an area. */
export function boundsOf(area: FarArea): { min: number[]; max: number[] } {
  if (!area.bounds) throw new Error(`The blockout: the area ${area.id} has no bounds in world/layout.json.`);
  return area.bounds;
}

/** The part of an area's box between two places along the way in (z): a place of the table that runs from wall to wall. */
export function span(area: FarArea, nearZ: number, farZ: number): Shape {
  const b = boundsOf(area);
  return boxBetween([b.min[0], b.min[1], Math.min(nearZ, farZ)], [b.max[0], b.max[1], Math.max(nearZ, farZ)]);
}

/** A shape grown by `m` to every side: what a hand can reach of a thing. */
export function grown(shape: Shape, m: number): Shape {
  if (shape.kind === 'round') return { ...shape, radiusM: shape.radiusM + m, heightM: shape.heightM + 2 * m };
  return { ...shape, size: [shape.size[0] + 2 * m, shape.size[1] + 2 * m, shape.size[2] + 2 * m] };
}

/** True where a point lies inside a shape, in all three directions. */
export const holds = (shape: Shape, p: readonly number[]): boolean => inside(shape, p[0], p[2]) && p[1] >= bottomOf(shape) && p[1] <= topOf(shape);

/** The floors that the layout leaves out along a unit's way, as the blockout joins them. */
export interface Join { id: string; part: string; name: string; shape: Shape }

/** The area a door of this area leads to: the first door leads back, the last one on. */
function neighbour(sources: WalkSources, area: FarArea, which: 'before' | 'after'): FarArea | undefined {
  const own = area.unit;
  const others = (area.doors ?? []).map((d) => d.to_unit).filter((u) => u !== own);
  const unit = which === 'before' ? others[0] : others.length > 1 ? others[others.length - 1] : undefined;
  return unit === undefined ? undefined : routeAreas(sources).find((a) => a.unit === unit && a.path.length > 0);
}

const inBox = (area: FarArea | undefined, p: readonly number[]): boolean => {
  const b = area?.bounds;
  return b !== undefined && p[0] >= b.min[0] - 1e-6 && p[0] <= b.max[0] + 1e-6 && p[2] >= b.min[2] - 1e-6 && p[2] <= b.max[2] + 1e-6;
};

/**
 * The way of a unit: the last point of the path of the area it is entered from, its own path, and the first point
 * of the area it leads on to. A unit's first point may stand well inside it (the flooded room's is on its stair),
 * and the floor up to it, and on to its far door, is the unit's to hold.
 */
export function wayOf(sources: WalkSources, unit: string): Vec3[] {
  const area = areaOf(sources, unit);
  const before = neighbour(sources, area, 'before');
  const after = neighbour(sources, area, 'after');
  return [...(before ? [v3(before.path[before.path.length - 1].p)] : []), ...area.path.map((x) => v3(x.p)), ...(after ? [v3(after.path[0].p)] : [])];
}

const floorsOf = (area: FarArea): Floor[] => area.solids.filter((s) => FLOOR_KINDS.includes(s.kind) && !s.moves && s.size !== undefined).map((s) => ({ id: s.name, shape: walkShape(s) }));

const topAt = (floors: readonly Floor[], x: number, z: number): number | null => {
  let top: number | null = null;
  for (const f of floors) if (inside(f.shape, x, z)) top = top === null ? topOf(f.shape) : Math.max(top, topOf(f.shape));
  return top;
};

/**
 * Where the layout lists no floor under a unit's way inside the unit's own box, a slab of the blockout joins the
 * floors on both sides: at the height of the floor before the gap, as wide as the unit's narrowest door, down to
 * the bottom of the unit's box. Each is an open point for the layout, and is drawn and listed as a part.
 *
 * The way may be wider than such a slab (the flooded room's stair is as wide as its door from the hall; its narrowest
 * door is the side passage's). So beside each slab of the way, on each side, a slab of the same size is laid for as
 * long as a body can stand off the outer edge of the last one (`besideOf`, below). Those are numbered after the slabs
 * of the way, which keep their numbers, and are open points for the layout like them (the lead's ruling FF-4 of
 * Dec 14, 2026, on the fault `flooded-1` of kit/FAULTS.md).
 */
export function joinsOf(sources: WalkSources, unit: string): Join[] {
  const area = areaOf(sources, unit);
  if (!area.bounds) return [];
  const b = area.bounds;
  const floors = floorsOf(area);
  if (floors.length === 0) return [];
  const far = farBuild(sources);
  const stepM = far.joinStepBodyWidths * sources.config.walk.bodyWidthM;
  const widths = (area.doors ?? []).map((d) => d.width).filter((w): w is number => typeof w === 'number' && w > 0);
  const widthM = widths.length > 0 ? Math.min(...widths) : far.joinWidthBodyWidths * sources.config.walk.bodyWidthM;
  const way = wayOf(sources, unit);
  const before = neighbour(sources, area, 'before');
  // A place of the way is the unit's to floor where it lies in the unit's box, or, on the leg into it, in no box at all.
  const own = (p: readonly number[], leg: number) => inBox(area, p) || (before !== undefined && leg === 0 && !inBox(before, p));
  const joins: Join[] = [];
  /** For each slab of the way: whether the way runs along z there. */
  const alongZs: boolean[] = [];
  let lastTop: number | null = null;
  let gap: { from: Vec3; to: Vec3; top: number } | null = null;
  const close = () => {
    if (!gap) return;
    const [dx, dz] = [gap.to[0] - gap.from[0], gap.to[2] - gap.from[2]];
    const alongZ = Math.abs(dz) >= Math.abs(dx);
    const lengthM = Math.hypot(dx, dz) + 2 * stepM;
    const bottom = Math.min(b.min[1], gap.top - sources.config.walk.build.stepRiseM);
    const n = joins.length + 1;
    alongZs.push(alongZ);
    const name = `Floor joined where the layout lists none, ${n}`;
    joins.push({
      id: name, part: partId(unit, name), name,
      shape: { kind: 'box', centre: [(gap.from[0] + gap.to[0]) / 2, (gap.top + bottom) / 2, (gap.from[2] + gap.to[2]) / 2], size: alongZ ? [widthM, gap.top - bottom, lengthM] : [lengthM, gap.top - bottom, widthM], turnYDeg: 0 },
    });
    gap = null;
  };
  for (let i = 0; i + 1 < way.length; i += 1) {
    const [p, q] = [way[i], way[i + 1]];
    const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[2] - p[2]) / stepM));
    for (let k = 0; k <= n; k += 1) {
      const at: Vec3 = [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n, p[2] + ((q[2] - p[2]) * k) / n];
      const top = topAt(floors, at[0], at[2]);
      if (top !== null || !own(at, i)) { close(); if (top !== null) lastTop = top; continue; }
      if (gap) gap.to = at; else gap = { from: at, to: at, top: lastTop ?? way[0][1] };
    }
  }
  close();
  return [...joins, ...besideOf(sources, unit, joins, alongZs, stepM)];
}

/**
 * The slabs beside the slabs of a unit's way. A body can stand off an edge of a slab where, at some place along that
 * edge, the layout lists no floor and no solid of the layout that stops a body at the slab's height (the walk's own
 * rule: src/walk/state.ts, `stopOf`) is nearer than half a body. There a slab of the same size is laid against that
 * edge, and so on outward from its own outer edge, no further than the unit's box is wide. The solids and the floors
 * of every area are asked: the wall beside a way into a unit may be the wall of the area it is entered from.
 */
function besideOf(sources: WalkSources, unit: string, ofWay: readonly Join[], alongZs: readonly boolean[], stepM: number): Join[] {
  const b = areaOf(sources, unit).bounds;
  if (!b) return [];
  const walk = sources.config.walk;
  const areas = routeAreas(sources);
  const walls: Shape[] = areas.flatMap((a) => a.solids.filter((s) => SOLID_KINDS.includes(s.kind) && !s.moves && s.size !== undefined).map((s) => walkShape(s)));
  const listed: Floor[] = areas.flatMap((a) => floorsOf(a));
  const beside: Join[] = [];
  ofWay.forEach((join, at) => {
    const shape = join.shape;
    if (shape.kind !== 'box') return;
    const alongZ = alongZs[at];
    const [across, along] = alongZ ? [0, 2] : [2, 0];
    const [widthM, lengthM] = [shape.size[across], shape.size[along]];
    const top = topOf(shape);
    const stops = walls.filter((s) => topOf(s) > top + walk.build.stepRiseM + 1e-6 && bottomOf(s) < top + walk.eyeHeightM);
    const most = Math.ceil((b.max[across] - b.min[across]) / widthM);
    const places = Math.max(1, Math.ceil(lengthM / stepM));
    for (const side of [-1, 1]) {
      for (let k = 1; k <= most; k += 1) {
        // The outer edge of the slab before this one, on this side.
        const edge = shape.centre[across] + side * (k - 0.5) * widthM;
        let free = false;
        for (let i = 0; i <= places && !free; i += 1) {
          const t = shape.centre[along] - lengthM / 2 + (lengthM * i) / places;
          const [x, z] = alongZ ? [edge, t] : [t, edge];
          free = topAt(listed, x, z) === null && stops.every((s) => gapOrDepth(s, x, z) > walk.bodyWidthM / 2 + 1e-6);
        }
        if (!free) break;
        const name = `Floor joined where the layout lists none, ${ofWay.length + beside.length + 1}`;
        const centre: Vec3 = [shape.centre[0], shape.centre[1], shape.centre[2]];
        centre[across] += side * k * widthM;
        beside.push({ id: name, part: partId(unit, name), name, shape: { ...shape, centre } });
      }
    }
  });
  return beside;
}

/** The stand-in of a joined floor: a box at its place. */
export function joinStandIn(unit: string, join: Join): StandIn {
  const s = join.shape;
  if (s.kind !== 'box') throw new Error('A joined floor is a box.');
  return { is: 'standin', part: join.part, unit, standIn: true, shape: { kind: 'box', size: s.size }, pose: { p: s.centre, q: [...NO_TURN] } };
}

/**
 * What the floors of the far units are made of, for the walker's steps (src/walk/contract.ts, Floor.ground;
 * src/walk/steps.ts; the lead's notes n2440, point 4, and n2460, point 1, of Dec 4, 2026). The layout says of none
 * of these floors what lies on it (its floors are "floor slabs", ledges, steps and paving), so the cue list tells
 * it (kit/12-SOUND.md, Footsteps by surface): F09 "Wet stone: Causeway and temple floors", and F11 "Stone with
 * leaf litter and roots: Hall of roots, the heart". Every other row of the steps is picked by the walk itself
 * (water by its depth, the escape). A unit that is not here hands in floors without a kind.
 */
export const GROUND_OF_UNIT: Readonly<Record<string, GroundKind>> = { logrun: 'stone', roots: 'litter', flooded: 'stone', sideroom: 'stone', heart: 'litter' };
/**
 * The floors of those units that are of another kind than the rest of their unit, by their names in the layout.
 * The steps up out of the flooded room and their landing lie in the area of the heart and are stone (the lead's
 * ruling of Dec 4, 2026, 12:07 PM MT, note n2460: "the temple's passage up out of the flooded room's water";
 * "F11's litter lies where the heart stands open to the sky, not on steps the water washes").
 */
export const GROUND_OF_FLOOR: Readonly<Record<string, readonly { floors: RegExp; ground: GroundKind }[]>> = { heart: [{ floors: /^(Step up to the heart \d+|Passage landing)$/, ground: 'stone' }] };
/** The kind of one floor of a unit, by its name in the layout or as a joined floor: undefined where the unit names none. */
export const groundKindOf = (unit: string, floor: string): GroundKind | undefined => GROUND_OF_FLOOR[unit]?.find((row) => row.floors.test(floor))?.ground ?? GROUND_OF_UNIT[unit];
const withKind = (unit: string, floor: Floor): Floor => { const ground = groundKindOf(unit, floor.id); return ground === undefined ? floor : { ...floor, ground }; };

/**
 * The ground of a unit as the layout gives it: its floors (floors, steps, platforms), its solids (walls, pillars,
 * statues, plinths, rocks, trees, things that stand), its waters, the boxes the layout keeps the walker out of,
 * and the joined floors. What moves is left out: its system hands it over at every tick. Roots, webs and roofs
 * stop nobody. The roofs (the layout's ceilings that stand still) go into a list of their own, each once, which
 * the moving never reads (src/walk/contract.ts, Ground.ceilings); a unit that has none leaves the list out.
 */
export function groundOf(sources: WalkSources, unit: string, places: Place[]): Ground {
  const area = areaOf(sources, unit);
  const things = thingsOf(sources, unit).filter((t) => !t.solid.moves);
  const solids: Solid[] = things.filter((t) => SOLID_KINDS.includes(t.solid.kind)).map((t) => ({ id: t.name, shape: walkShape(t.solid) }));
  for (const keep of area.walk_keep_out ?? []) solids.push({ id: keep.name, shape: boxBetween(keep.min, keep.max) });
  const waters: Water[] = things.filter((t) => t.solid.kind === WATER_KIND).map((t) => ({ id: t.name, shape: walkShape(t.solid) }));
  const ceilings: Ceiling[] = things.filter((t) => t.solid.kind === KIND.ceiling).map((t) => ({ id: t.name, shape: walkShape(t.solid) }));
  return { floors: [...floorsOf(area), ...joinsOf(sources, unit).map((j) => ({ id: j.id, shape: j.shape }))].map((floor) => withKind(unit, floor)), solids, waters, places, ...(ceilings.length > 0 ? { ceilings } : {}) };
}

/** Every stand-in of a unit: each thing as the layout has it, but for those `over` gives another list for (none: it is gone). */
export function drawThings(sources: WalkSources, unit: string, over: (thing: Thing) => StandIn[] | undefined = () => undefined): DrawList {
  const list: StandIn[] = [];
  for (const thing of thingsOf(sources, unit)) list.push(...(over(thing) ?? [standIn(thing)]));
  for (const join of joinsOf(sources, unit)) list.push(joinStandIn(unit, join));
  return list;
}

/** A row of a folder's parts.json. */
export interface PartRow { id: string; name: string; method: string; state: 'stand-in'; madeOf: { by: 'stand-in'; files: string[] } }

/** A thing that swings: the layout has it moving, with a length along an axis and a travel to each side. */
export const swings = (s: LayoutSolid): boolean => s.moves && s.travel !== undefined && s.length !== undefined;

/**
 * The heading under which a thing is made to act, by what the layout alone says of it: water that moves is the
 * wave of a room that breaks, and so is rock that moves; a thing that swings is run by the tick (the spiked logs
 * with their ropes); any other thing that moves is a hero thing; what stands is the place or its scenery.
 */
export function methodOf(s: FarSolid): string {
  if (s.kind === WATER_KIND) return s.moves ? METHOD.breaks : METHOD.water;
  if (FLOOR_KINDS.includes(s.kind) || PLACE_KINDS.includes(s.kind)) return METHOD.place;
  if (s.moves && s.kind === KIND.rock) return METHOD.breaks;
  if (swings(s)) return METHOD.run;
  if (s.moves && (s.kind === KIND.prop || s.kind === KIND.statue)) return METHOD.hero;
  return METHOD.scenery;
}

/** The letter that makes a word many. */
const MANY = 's';
/** Two words that are one word, in the one and in the many ("web", "webs"). */
const oneWord = (a: string, b: string): boolean => a === b || a === `${b}${MANY}` || b === `${a}${MANY}`;

/**
 * Whether an act's words for its thing name a thing of the layout: every word stands in the thing's name, in the
 * one or in the many. Where the table counts things of one word ("ring 1"), the layout names each of them with
 * that word first (as the flooded room's `ringsOf` reads them), and the count is left aside.
 */
function namedByAct(thing: Thing, words: string): boolean {
  const has = wordsOf(thing.name);
  const asked = wordsOf(words);
  const counted = asked.length > 1 && Number.isInteger(Number(asked[asked.length - 1]));
  if (counted) return asked.slice(0, -1).every((w, i) => has[i] !== undefined && oneWord(has[i], w));
  return asked.every((w) => has.some((h) => oneWord(h, w)));
}

/**
 * The things of a unit that a walker's hand or tool works where they hang: the layout has each as moving, an act
 * of the table that a walker does in the unit's own area names it (`namedByAct`), and either the act is done with a tool in the hand (the hanging roots and the webs, cut), or the layout
 * gives the thing a travel of its own that the bare hand moves it along (the rings, pulled). What a hand carries
 * off or steps into has no such travel and is none of these.
 */
export function workedOf(sources: WalkSources, table: WalkTable, unit: string): Thing[] {
  return kept(table, `worked/${unit}`, () => {
    const acts = thingActs(table, sources, unit);
    return thingsOf(sources, unit).filter((t) => t.solid.moves && acts.some((act) => namedByAct(t, act.thing) && (act.tool !== undefined || t.solid.travel !== undefined)));
  }, sources);
}

/** The carved things that carry what the bare hand pulls (the heads the rings hang on): for each such thing the statue of the unit nearest to it. */
export function carriersOf(sources: WalkSources, table: WalkTable, unit: string): Thing[] {
  return kept(table, `carriers/${unit}`, () => {
    const statues = thingsOf(sources, unit).filter((t) => t.solid.kind === KIND.statue);
    const far = (a: Thing, b: Thing): number => Math.hypot(...a.solid.centre.map((v, i) => v - b.solid.centre[i]));
    const pulled = workedOf(sources, table, unit).filter((t) => t.solid.travel !== undefined);
    const carriers = statues.length === 0 ? [] : pulled.map((ring) => statues.reduce((best, s) => (far(s, ring) < far(best, ring) ? s : best)));
    return statues.filter((s) => carriers.includes(s));
  }, sources);
}

/**
 * The heading under which a thing of a unit is made to act: "The hands and the tools" for what a hand or a tool
 * works where it hangs, "Hero things" for the carved thing that carries one of those, and for every other thing
 * what the layout alone says of it.
 */
export function methodIn(sources: WalkSources, table: WalkTable, unit: string, part: string): string {
  if (workedOf(sources, table, unit).some((t) => t.part === part)) return METHOD.hands;
  if (carriersOf(sources, table, unit).some((t) => t.part === part)) return METHOD.hero;
  const thing = thingsOf(sources, unit).find((t) => t.part === part);
  if (!thing) throw new Error(`The blockout of ${unit}: the layout has no thing \`${part}\` to name a method for.`);
  return methodOf(thing.solid);
}

/** A part that a unit draws of its own, beside the things of the layout: one that comes and goes with a mechanism. */
export interface OwnPart { part: string; name: string; method: string }

/** The rows of a unit's parts.json: one for each thing it draws, each a stand-in made in the unit's draw.ts. */
export function partRows(sources: WalkSources, unit: string, own: readonly OwnPart[] = [], others: readonly string[] = []): { unit: string; parts: PartRow[] } {
  const files = [`src/scenes/${unit}/draw.ts`];
  const row = (id: string, name: string, method: string): PartRow => ({ id, name, method, state: 'stand-in', madeOf: { by: 'stand-in', files } });
  const table = kept(sources, 'the table, for the methods of the rows', () => buildWalkTable(sources));
  return {
    unit,
    parts: [
      // A thing of the layout that another folder draws (`others`: the idol, which is the hands') has its row in that folder's list.
      ...thingsOf(sources, unit).filter((t) => !others.includes(t.part)).map((t) => row(t.part, t.name, methodIn(sources, table, unit, t.part))),
      ...joinsOf(sources, unit).map((j) => row(j.part, j.name, METHOD.place)),
      ...own.map((o) => row(o.part, o.name, o.method)),
    ],
  };
}

// THE TABLE. A mechanism is moved by the state the walk hands over: a folder's slot keeps the state of the table
// it last saw, and takes each row of the table that lies between that state and the one of this tick.

export const stateRow = (table: WalkTable, id: string): StateRow | undefined => allStates(table).find((s) => s.id === id);

/** The id of a state of a unit by the walk's key for it; it fails in words where the table has none. */
export function stateOf(table: WalkTable, unit: string, key: string): string {
  const id = `${unit}.${key}`;
  if (!stateRow(table, id)) throw new Error(`The blockout of ${unit}: the walk's table has no state \`${id}\`.`);
  return id;
}

/** The states of a unit's own area, in the table's order. */
export function statesOf(table: WalkTable, sources: WalkSources, unit: string): StateRow[] {
  const area = areaOf(sources, unit);
  return table.areas.find((a) => a.area === area.id)?.states ?? [];
}

/** The states of a unit's area that a going of the table leads into: each needs a place under its own id (the walk's state.ts, goingOf). */
export function walkedInto(table: WalkTable, sources: WalkSources, unit: string): StateRow[] {
  const goings = allActs(table).filter((r) => r.by === BY_WALKER && r.thing === undefined && r.line === undefined);
  return statesOf(table, sources, unit).filter((s) => goings.some((r) => r.to === s.id));
}

/**
 * The places, with one more for every state walked into that the table gives the place of another state: the
 * same shape under its own id. `elsewhere` are the places of another unit, for a state that stands in its room.
 */
export function withShared(table: WalkTable, sources: WalkSources, unit: string, places: readonly Place[], elsewhere: readonly Place[] = []): Place[] {
  const out = [...places];
  for (const state of walkedInto(table, sources, unit)) {
    if (out.some((p) => p.state === state.id)) continue;
    const of = placeOf(table, state.id);
    for (const p of [...places, ...elsewhere]) if (p.state === of) out.push({ state: state.id, shape: p.shape });
  }
  return out;
}

/** The states a row of the table can lead into: its own, and for a hit the one it leads into when the thing hit is down. */
export const leadsTo = (row: ActRow): string[] => [row.to, ...(row.toWhenDown === undefined ? [] : [row.toWhenDown])];

/**
 * The fewest rows of the table that lead from one state to another: one row where one joins them. A hit joins its
 * state to both of the states it can lead into, so the state behind a fight is reached by the hit that ends it.
 */
export function rowsBetween(table: WalkTable, from: string, to: string, leads: (row: ActRow) => string[] = leadsTo): ActRow[] {
  if (from === to) return [];
  const came = new Map<string, ActRow>();
  const queue = [from];
  const seen = new Set(queue);
  for (let n = 0; n < queue.length; n += 1) {
    for (const row of actsFrom(table, queue[n])) {
      for (const into of leads(row)) {
        if (seen.has(into)) continue;
        seen.add(into);
        came.set(into, row);
        if (into === to) {
          const rows: ActRow[] = [];
          for (let at = to; at !== from;) { const r = came.get(at)!; rows.unshift(r); at = r.from; }
          return rows;
        }
        queue.push(into);
      }
    }
  }
  return [];
}

/**
 * The rows that lead a walker from the start of the walk to a state: along the outline as far as it comes nearest,
 * then by the fewest rows off it. A slot made at a preset is the slot of a walker who came this way.
 */
export function wayTo(table: WalkTable, seed: number, to: string): ActRow[] {
  const rowsById = new Map(allActs(table).map((r) => [r.id, r]));
  let walker = startWalk(table, seed).walker;
  const taken: ActRow[] = [];
  let best: { rows: ActRow[]; more: ActRow[] } | null = walker.at === to ? { rows: [], more: [] } : null;
  const weigh = () => {
    if (best && best.more.length === 0) return;
    const more = walker.at === to ? [] : rowsBetween(table, walker.at, to);
    if (walker.at !== to && more.length === 0) return;
    if (!best || more.length < best.more.length) best = { rows: [...taken], more };
  };
  weigh();
  for (const input of outlineOf(table)) {
    if (best && best.more.length === 0) break;
    const r = stepTable(table, walker, input);
    if (!r.ok) continue;
    const row = r.act === undefined ? undefined : rowsById.get(r.act);
    if (row) taken.push(row);
    walker = r.walker;
    weigh();
  }
  return best ? [...best.rows, ...best.more] : [];
}

/** A folder's slot: the state of the table it last saw, and whatever of its own. */
export interface Seen {
  at: string;
  /** The reach shapes that a tool in a hand met at the last tick, by id: an act is reported at the tick the tool comes to meet its shape. Absent while none is met. */
  met?: string[];
  /** How far the temple is down, once the walker is out of it (src/scenes/escape/sinking.ts). Absent until then. */
  sink?: Sink;
}

/** The temple going down: where on the way out it started for this walker, and the metres it is down. It never comes back up. */
export interface Sink { fromM: number; downM: number }

/** The slot with how far the temple is down written in, and without the key while it stands. */
export function withSink<S extends { sink?: Sink }>(slot: S, sink: Sink | undefined): S {
  if (slot.sink === sink || (slot.sink !== undefined && sink !== undefined && slot.sink.fromM === sink.fromM && slot.sink.downM === sink.downM)) return slot;
  const { sink: _was, ...rest } = slot;
  return (sink ? { ...rest, sink: { fromM: sink.fromM, downM: sink.downM } } : rest) as S;
}

/** The slot with the reach shapes met at this tick written in, and without the key while none is met. */
export function withMet<S extends Seen>(slot: S, met: readonly string[]): S {
  if (met.length === 0 && slot.met === undefined) return slot;
  const { met: _was, ...rest } = slot;
  return (met.length > 0 ? { ...rest, met: [...met] } : rest) as S;
}

/** A mechanism as a fold over the rows of the table. */
export interface Mechanism<S extends Seen> {
  /** The slot before the walk's first act. */
  rest(world: World): S;
  /** The slot after one row of the table was taken. */
  on(slot: S, row: ActRow, world: World): S;
}

/** The slot of a walker who stands in a state, come the way of `wayTo`. */
export function slotAt<S extends Seen>(mech: Mechanism<S>, world: World, seed: number, at: string): S {
  let slot = mech.rest(world);
  for (const row of wayTo(world.table, seed, at)) slot = mech.on(slot, row, world);
  return { ...slot, at };
}

/** The slot brought to the state of the table of this tick: every row between the state it last saw and this one is taken. */
export function follow<S extends Seen>(mech: Mechanism<S>, slot: S, world: World, at: string): S {
  if (slot.at === at) return slot;
  let next = slot;
  for (const row of rowsBetween(world.table, slot.at, at)) next = mech.on(next, row, world);
  return { ...next, at };
}

/** True for a row that a walker's hand or tool does to a thing with these words. */
export const actsOn = (row: ActRow, verb: string, thing: string): boolean => row.by === BY_WALKER && row.verb === verb && row.thing === thing;

/** The acts on things of a unit's own area that a walker does: each verb and thing once. */
export function thingActs(table: WalkTable, sources: WalkSources, unit: string): { verb: string; thing: string; tool?: string }[] {
  return kept(table, `acts/${unit}`, () => thingActsAfresh(table, sources, unit), sources);
}

function thingActsAfresh(table: WalkTable, sources: WalkSources, unit: string): { verb: string; thing: string; tool?: string }[] {
  const area = areaOf(sources, unit);
  const out: { verb: string; thing: string; tool?: string }[] = [];
  for (const row of table.areas.find((a) => a.area === area.id)?.acts ?? []) {
    if (row.by !== BY_WALKER || row.thing === undefined || out.some((x) => x.verb === row.verb && x.thing === row.thing)) continue;
    out.push({ verb: row.verb, thing: row.thing, ...(row.needs?.inHand?.[0] === undefined ? {} : { tool: row.needs.inHand[0] }) });
  }
  return out;
}

// THE REACH. What a hand or a tool can reach of a unit's things, each with the table's verb and thing for it
// (the lead's ruling of Dec 3, 2026, 2:43 AM MT: a scene reports the acts on its own mechanisms). Until
// src/scenes/reach.ts of the near half and the exports of src/hands/ stand, this is the folder's own form.

export interface Reach {
  /** The thing reached: the name of its part. */
  id: string;
  verb: string;
  thing: string;
  shape: Shape;
  /** `tool`: the hand that holds the row's tool comes into the shape. `grip`: a hand closes inside it. `feet`: the walker steps into it. */
  by: 'tool' | 'grip' | 'feet';
  /** Flooded rings take the palm's pose on the closing tick. */
  currentGrip?: true;
}

const HANDS: readonly HandName[] = ['main', 'other'];

/** One winner even if both close together. The room reports read; the hands use this same choice to carry it. */
export function journalHand(tick: TickContext, shape: Shape): HandName | undefined {
  return HANDS.find((hand) => {
    const palm = journalPalm(tick, hand);
    return palm !== null && meets(palm, shape);
  });
}

/**
 * The hands that hold a tool at this tick. The one place that reads what the hands grip. In a world without the
 * hands' system (a unit's own tests) a tool in a hand is in the hand the config gives it, or in either where it gives both.
 */
export function handsHolding(tick: TickContext, tool: string): HandName[] {
  if (tick.table().tools[tool] !== TOOL_IN_HAND) return [];
  // Where the hands' own system stands in the world, the hands say which of them holds the tool (src/hands/shapes.ts):
  // the scenes step before the hands, so that is the hands as the walker last saw them.
  if (HANDS_UNIT in tick.before.slots) return handsWith(handsOf(tick.before), tool);
  const hand = tick.world.sources.config.hands.items[tool]?.hand;
  return HANDS.includes(hand as HandName) ? [hand as HandName] : [...HANDS];
}

/** The four corners of a box of the walk, seen from above. */
function cornersOf(s: Extract<Shape, { kind: 'box' }>): [number, number][] {
  const [hx, hz] = [s.size[0] / 2, s.size[2] / 2];
  return [[hx, hz], [-hx, hz], [-hx, -hz], [hx, -hz]].map(([x, z]): [number, number] => {
    const [wx, wz] = turned(x, z, s.turnYDeg);
    return [s.centre[0] + wx, s.centre[2] + wz];
  });
}

/** Whether two shapes of the walk meet: their heights overlap, and seen from above they touch or overlap. */
export function meets(a: Shape, b: Shape): boolean {
  if (bottomOf(a) > topOf(b) || bottomOf(b) > topOf(a)) return false;
  if (a.kind === 'round' && b.kind === 'round') return Math.hypot(a.centre[0] - b.centre[0], a.centre[2] - b.centre[2]) <= a.radiusM + b.radiusM;
  if (a.kind === 'round') return gapTo(b, a.centre[0], a.centre[2]) <= a.radiusM;
  if (b.kind === 'round') return gapTo(a, b.centre[0], b.centre[2]) <= b.radiusM;
  // Two boxes: they are apart exactly where the corners of one lie all to one side of the other along a side of either.
  const [ca, cb] = [cornersOf(a), cornersOf(b)];
  for (const deg of [a.turnYDeg, b.turnYDeg]) {
    for (const axis of [turned(1, 0, deg), turned(0, 1, deg)]) {
      const along = (c: [number, number]): number => c[0] * axis[0] + c[1] * axis[1];
      const [pa, pb] = [ca.map(along), cb.map(along)];
      if (Math.max(...pa) < Math.min(...pb) || Math.max(...pb) < Math.min(...pa)) return false;
    }
  }
  return true;
}

/**
 * What a tool in a hand reaches with, as the hands hand it over (src/hands/shapes.ts): the swing of the blade
 * while it swings, the light while it is held up; for any other thing the box of the hand that holds it.
 * Null where the tool is in no hand, the blade does not swing or the light is not held up.
 */
function toolShape(slot: HandsSlot, world: World, tool: string): Shape | null {
  const hands = handsWith(slot, tool);
  if (hands.length === 0) return null;
  if (slot.blade && hands.includes(slot.blade.hand)) return swingShape(slot, world);
  if (slot.light && hands.includes(slot.light.hand)) return lanternShape(slot, world);
  return handShape(slot, world, hands[0]);
}

/** Choose by contact alone, before the table moves. An unavailable or refused ring gets no second choice. */
function gripTarget(tick: TickContext, reaches: readonly Reach[], hand: HandName): Reach | undefined {
  const pose = tick.walker.hands[hand];
  const palm = HANDS_UNIT in tick.before.slots ? handShape(handsOf(tick.before), tick.world, hand, pose) : null;
  let best: Reach | undefined;
  let distance = Infinity;
  for (const reach of reaches) {
    if (reach.by !== 'grip' || !reach.currentGrip) continue;
    if (palm ? !meets(palm, reach.shape) : !holds(reach.shape, pose.p)) continue;
    const [x, y, z] = reach.shape.centre;
    const d = Math.hypot(x - pose.p[0], y - pose.p[1], z - pose.p[2]);
    // A rig round trip can put an exact midpoint a few ulps to one side.
    if (!best || d < distance - 1e-12 || (Math.abs(d - distance) <= 1e-12 && reach.id < best.id)) {
      best = reach;
      distance = d;
    }
  }
  return best;
}

/**
 * Reports each act of the table that the walker does on a reach shape at this tick, once. Where the hands' own
 * system stands in the world the reach is judged by the hands' shapes as the walker last saw them (the scenes
 * step before the hands): the swing of the blade or the light held up meets the shape, or a hand closes whose box
 * meets it. Exception: a flooded ring uses that same box at the current grip pose, not its path to the ring.
 * In a world without the hands (a unit's own tests) it is judged by the hand's point: the tool's hand
 * comes into the shape, or a hand closes inside it. The feet step into a shape of theirs either way.
 * `done` is told each act that held. `was` is what the last tick's call gave back: the shapes a tool met then, so
 * that an act whose row leaves the table where it stands is reported once, as the tool comes to its shape.
 */
export function report(tick: TickContext, reaches: readonly Reach[], done: (reach: Reach, row: ActRow, hand?: HandName) => void = () => undefined, was: readonly string[] = []): string[] {
  const met: string[] = [];
  const choosing = (tick.gripped.main || tick.gripped.other) && reaches.some(r => r.by === 'grip' && r.currentGrip);
  const main = choosing && tick.gripped.main ? gripTarget(tick, reaches, 'main') : undefined;
  const other = choosing && tick.gripped.other ? gripTarget(tick, reaches, 'other') : undefined;
  const rowsById = kept(tick.world.table, 'rows by id', () => new Map(allActs(tick.world.table).map((r) => [r.id, r])));
  for (const reach of reaches) {
    const row = actsFrom(tick.world.table, tick.table().at).find((r) => actsOn(r, reach.verb, reach.thing));
    if (!row) continue;
    let where: Vec3 | null = null;
    let matched: HandName | undefined;
    if (reach.by === 'grip' && reach.currentGrip) {
      matched = reach === main ? 'main' : reach === other ? 'other' : undefined;
      if (matched) where = tick.walker.hands[matched].p;
    } else if (reach.by === 'feet') {
      const [now, was] = [tick.walker.feet, tick.before.walker.feet];
      if (inside(reach.shape, now[0], now[2]) && !inside(reach.shape, was[0], was[2])) where = now;
    } else if (HANDS_UNIT in tick.before.slots) {
      const slot = handsOf(tick.before);
      const tool = row.needs?.inHand?.[0];
      if (reach.by === 'tool' && tool !== undefined) {
        const shape = tick.table().tools[tool] === TOOL_IN_HAND ? toolShape(slot, tick.world, tool) : null;
        if (shape && meets(shape, reach.shape)) {
          met.push(reach.id);
          if (!was.includes(reach.id)) where = [shape.centre[0], shape.centre[1], shape.centre[2]];
        }
      } else if (reach.verb === 'read' && reach.thing === 'journal') {
        const hand = journalHand(tick, reach.shape);
        if (hand) where = tick.walker.hands[hand].p;
      } else {
        for (const hand of HANDS) {
          if (!tick.gripped[hand]) continue;
          if (meets(handShape(slot, tick.world, hand), reach.shape)) { matched = hand; where = tick.walker.hands[hand].p; break; }
        }
      }
    } else {
      const tool = row.needs?.inHand?.[0];
      const hands = reach.by === 'tool' && tool !== undefined ? handsHolding(tick, tool) : HANDS;
      for (const hand of hands) {
        const now = tick.walker.hands[hand].p;
        const entered = reach.by === 'tool' ? !holds(reach.shape, tick.before.walker.hands[hand].p) : tick.gripped[hand];
        if (holds(reach.shape, now) && entered) { if (reach.by === 'grip') matched = hand; where = now; break; }
      }
    }
    if (!where) continue;
    const result = tick.act({ verb: reach.verb, thing: reach.thing }, { p: where });
    const taken = result.ok && result.act !== undefined ? rowsById.get(result.act) : undefined;
    if (taken) done(reach, taken, matched);
  }
  return met;
}
