// The temple going down (world/layout.json, the escape, `water.temple_goes_down`; the table's row "Collapse,
// sinking and the wave": outside, the temple sinks behind the walker until only the crown of the tree shows).
// Outside the round door the swamp's water holds its height and the causeway holds; the areas the layout names go down, by
// `settled_m` in all. How far they are down comes from where the walker is on the way out and from no clock, as
// the round door follows the walker: nothing while he is in a room of the temple, and two shares that meet where
// he is abreast of the camera of the layout's picture of the escape outside (the lead's ruling of Dec 3, 2026,
// 6:28 AM MT, in his note of 6:45 AM MT). The first, by the way: from where he comes out of the temple to that
// place the share of the stretch he has made, of `in_picture_<n>_m`. The second, by the boat's way and the stop's
// seconds: from that place to where the stop of the last look back ends, the rest up to `settled_m`. The boat of
// the blockout does not stand still at the look back, so the stop's seconds are the way the boat makes in them
// at its own speed (`units.escape.build.boatSpeedMps`), past the point of the look back. It never comes back up
// when he walks back. Every folder of an area that goes down holds the same metres in its own slot (a folder's
// drawing is given its own slot and no other), reckoned from the same two things: the table's state at the end
// of the tick before, and where the walker's feet are in this tick. It is drawn only: the walk's floors and
// solids stay where the layout has them, and the round door is shut for good behind him.
// The area the layout names in part (the gate: its front and the round door, not the forecourt's paving) is its
// own folder's to draw: `sinkingOf(world).inPart` names it, and `sunkAtMake`, `sunkAtTick` and `lowered` are what a
// folder calls to hold the same metres and to draw by them.
import { NO_TURN, type DrawList, type PlanPoint, type StandIn } from '../../core/draw.ts';
import type { MakeContext, TickContext, World } from '../../walk/contract.ts';
import { areaOf, boundsOf, kept, METHOD, partId, routeAreas, withSink, type OwnPart, type Sink } from '../logrun/blockout.ts';
import { alongOf, UNIT, wayOut } from './way.ts';

/**
 * The rule, read once for a world: the units whose whole area goes down and those the layout names in part (with
 * words after the area's id: the gate's front and the round door); the metres down at the settled point; the
 * stretch of the way out it goes down over, in metres along the way; and the states of the table outside.
 */
export interface Sinking {
  whole: string[]; inPart: string[]; settledM: number; fromM: number; toM: number; outside: string[];
  /** The metres down where the walker is abreast of the picture's camera, and how far along the way out that is. */
  pictureM: number; midM: number;
  /** How far along the way out the stop of the last look back ends: the boat's way in the stop's seconds past `toM`. */
  endM: number;
}

type Seeing = Pick<World, 'sources' | 'table'>;

export function sinkingOf(world: Seeing): Sinking {
  const { sources, table } = world;
  return kept(table, 'the temple going down', () => {
    const area = areaOf(sources, UNIT);
    const down = area.water?.temple_goes_down;
    if (!down) throw new Error('The escape: world/layout.json does not say how far the temple goes down.');
    // The unit of an area is the one world/layout.json gives it: the area's own folder.
    const unitsOf = (named: (entry: string, id: string) => boolean): string[] => routeAreas(sources).filter((a) => a.id !== area.id && down.areas.some((entry) => named(entry, a.id))).map((a) => a.unit);
    const whole = unitsOf((entry, id) => entry === id);
    const inPart = unitsOf((entry, id) => entry !== id && entry.split(/\s/)[0] === id);
    // Outside: the states of the escape that stand in no room that goes down whole.
    const outside = (table.areas.find((a) => a.area === area.id)?.states ?? []).filter((s) => !whole.includes(s.room ?? s.unit)).map((s) => s.id);
    // From where he comes out: the point of the way out after the last one that lies in a room that goes down.
    const way = wayOut(sources);
    const rooms = routeAreas(sources).filter((a) => whole.some((unit) => areaOf(sources, unit).id === a.id)).map(boundsOf);
    const inRoom = (p: readonly number[]): boolean => rooms.some((b) => p[0] >= b.min[0] && p[0] <= b.max[0] && p[2] >= b.min[2] && p[2] <= b.max[2]);
    const out = way.reduce((last, p, i) => (inRoom(p) ? i : last), -1) + 1;
    // To the last look back: the last point of the way out at which the layout has the walker stop.
    const back = (area.path as { stop_s?: number }[]).reduce((last, point, i) => (i >= out && (point.stop_s ?? 0) > 0 ? i : last), -1);
    if (out < 1 || out >= way.length || back < 0 || whole.length === 0 || outside.length === 0) throw new Error('The escape: the way out, the table or the layout does not say where the temple starts to go down, or where it has settled.');
    const [fromM, toM] = [alongOf(way, way[out]), alongOf(way, way[back])];
    if (toM <= fromM) throw new Error('The escape: the last look back does not lie after the round door on the way out.');
    // Abreast of the picture's camera: the key of the layout names the picture by its number, and the area's camera
    // of the scene with that number is where it stands; the point of the way out nearest to it, seen from above.
    const named = Object.entries(down as unknown as Record<string, unknown>).flatMap(([key, m]) => { const n = /^in_picture_(\d+)_m$/.exec(key); return n && typeof m === 'number' ? [{ n: n[1], m }] : []; })[0];
    const camera = named && ((area as unknown as { cameras?: { scene: string; p: number[] }[] }).cameras ?? []).find((c) => c.scene.split(/\s/)[0] === named.n);
    if (!named || !camera) throw new Error('The escape: world/layout.json does not say how far the temple is down in its picture of the escape outside, or where that picture\'s camera stands.');
    const midM = alongOf(way, camera.p);
    if (!(midM > fromM && midM < toM) || !(named.m > 0 && named.m < down.settled_m)) throw new Error('The escape: the camera of the picture does not stand between the round door and the last look back, or its metres do not lie under the settled ones.');
    // Where the stop of the last look back ends: the boat goes on at its own speed through the stop's seconds.
    const speed = (sources.config.units as unknown as Record<string, { build: { boatSpeedMps: number } }>)[UNIT].build.boatSpeedMps;
    const length = alongOf(way, way[way.length - 1]);
    const endM = Math.min(length, toM + ((area.path as { stop_s?: number }[])[back].stop_s ?? 0) * speed);
    return { whole, inPart, settledM: down.settled_m, fromM, toM, outside, pictureM: named.m, midM, endM };
  }, sources);
}

/**
 * The metres down for a walker so far along the way out, on a stretch that started at `fromM`: two shares that
 * meet where he is abreast of the picture's camera. A stretch that started past that place has one share to the end.
 */
export function downAt(rule: Sinking, fromM: number, alongM: number): number {
  const share = (a: number, b: number): number => (b > a ? Math.max(0, Math.min(1, (alongM - a) / (b - a))) : 1);
  if (fromM >= rule.midM) return rule.settledM * share(fromM, rule.endM);
  if (alongM <= rule.midM) return rule.pictureM * share(fromM, rule.midM);
  return rule.pictureM + (rule.settledM - rule.pictureM) * share(rule.midM, rule.endM);
}

/** How far the temple is down for a walker made in a state of the table, his feet at `feet`: nothing in the temple. */
export function sinkAt(world: Seeing, at: string, feet: readonly number[]): Sink | undefined {
  const rule = sinkingOf(world);
  if (!rule.outside.includes(at)) return undefined;
  return { fromM: rule.fromM, downM: downAt(rule, rule.fromM, alongOf(wayOut(world.sources), feet)) };
}

/**
 * How far the temple is down after a tick: `was` of the tick before, the table's state at the end of that tick,
 * and the walker's feet in this one. It starts where he first stands outside (never before the point he comes
 * out at), so that nothing jumps at that tick, and it keeps the furthest it has gone down.
 */
export function sinkNext(was: Sink | undefined, world: Seeing, at: string, feet: readonly number[]): Sink | undefined {
  const rule = sinkingOf(world);
  if (!rule.outside.includes(at)) return was;
  const alongM = alongOf(wayOut(world.sources), feet);
  const fromM = was ? was.fromM : Math.min(rule.endM, Math.max(rule.fromM, alongM));
  const downM = Math.max(was?.downM ?? 0, downAt(rule, fromM, alongM));
  return was && was.downM === downM ? was : { fromM, downM };
}

/** A slot made at a preset, with how far the temple is down for the walker the preset places. */
export const sunkAtMake = <S extends { sink?: Sink }>(slot: S, at: MakeContext): S => withSink(slot, sinkAt(at.world, at.table.at, at.walker.feet));

/** A slot stepped at a tick, with how far the temple is down after it: from the slot of the tick before. */
export const sunkAtTick = <S extends { sink?: Sink }>(slot: S, before: S, tick: TickContext): S => withSink(slot, sinkNext(before.sink, tick.world, tick.before.walker.table.at, tick.walker.feet));

/** A list of things to draw, each stand-in (or each that `where` takes) lower by the metres the temple is down. */
export function lowered(list: DrawList, sink: Sink | undefined, where: (p: readonly number[]) => boolean = () => true): DrawList {
  const m = sink?.downM ?? 0;
  if (m === 0) return list;
  return list.map((thing) => (thing.is === 'standin' && where(thing.pose.p) ? { ...thing, pose: { ...thing.pose, p: [thing.pose.p[0], thing.pose.p[1] - m, thing.pose.p[2]] } } : thing));
}

/** True for a point that lies, seen from above, in an area that goes down whole. */
export function goesDown(world: Seeing): (p: readonly number[]) => boolean {
  const rooms = sinkingOf(world).whole.map((unit) => boundsOf(areaOf(world.sources, unit)));
  return (p) => rooms.some((b) => p[0] >= b.min[0] && p[0] <= b.max[0] && p[2] >= b.min[2] && p[2] <= b.max[2]);
}

/**
 * The swamp over the temple as a part of the escape's own: the layout rules that outside the height of the swamp
 * holds while the temple goes down, and gives the water over the sunk rooms no solid. It is drawn only.
 */
const SWAMP_NAME = 'The swamp over the temple';
export const swamp: OwnPart = { part: partId(UNIT, SWAMP_NAME), name: SWAMP_NAME, method: METHOD.breaks };

/** The height the swamp holds outside: the one height of the water that every area outside the temple has in the layout. */
export function swampHeight(world: Seeing): number {
  return kept(world.table, 'the height of the swamp', () => {
    const rule = sinkingOf(world);
    const heights = [...new Set(routeAreas(world.sources).filter((a) => a.unit !== UNIT && !rule.whole.includes(a.unit) && typeof a.water_level_y === 'number').map((a) => a.water_level_y as number))];
    if (heights.length !== 1) throw new Error('The escape: world/layout.json does not give the areas outside the temple one height of the swamp.');
    return heights[0];
  }, world.sources);
}

/**
 * The swamp where the temple has gone down: over each room that goes down whole, one sheet at the height the swamp
 * holds, as deep as the room is down. None while the temple stands: inside, the water is the rooms' own.
 * The sheets are the pieces of one part, each named by its room's unit: the drawing contract takes a part and piece
 * once in a list.
 */
export function swampOver(world: Seeing, sink: Sink | undefined): StandIn[] {
  const m = sink?.downM ?? 0;
  if (m <= 0) return [];
  const y = swampHeight(world);
  return sinkingOf(world).whole.map((unit): StandIn => {
    const b = boundsOf(areaOf(world.sources, unit));
    const [hx, hz] = [(b.max[0] - b.min[0]) / 2, (b.max[2] - b.min[2]) / 2];
    const outline: PlanPoint[] = [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]];
    return { is: 'standin', part: swamp.part, piece: unit, unit: UNIT, standIn: true, shape: { kind: 'water', outline, depthM: m }, pose: { p: [(b.min[0] + b.max[0]) / 2, y, (b.min[2] + b.max[2]) / 2], q: [...NO_TURN] } };
  });
}
