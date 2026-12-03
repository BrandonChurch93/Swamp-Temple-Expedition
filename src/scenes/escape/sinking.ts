// The temple going down (world/layout.json, the escape, `water.temple_goes_down`; the table's row "Collapse,
// sinking and the wave": outside, the temple sinks behind the walker until only the crown of the tree shows).
// Outside the round door the swamp's water holds its height and the causeway holds; the areas the layout names go down, by
// `settled_m` in all. How far they are down comes from where the walker is on the way out and from no clock, as
// the round door follows the walker: nothing while he is in a room of the temple; from where he comes out of it
// to the layout's last look back the share of that stretch he has made, of `settled_m`; and it never comes back
// up when he walks back. Every folder of an area that goes down holds the same metres in its own slot (a folder's
// drawing is given its own slot and no other), reckoned from the same two things: the table's state at the end
// of the tick before, and where the walker's feet are in this tick. It is drawn only: the walk's floors and
// solids stay where the layout has them, and the round door is shut for good behind him.
// The area the layout names in part (the gate: its front and the round door, not the forecourt's paving) is its
// own folder's to draw: `sinkingOf(world).inPart` names it, and `sunkAtMake`, `sunkAtTick` and `lowered` are what a
// folder calls to hold the same metres and to draw by them.
import type { DrawList } from '../../core/draw.ts';
import type { MakeContext, TickContext, World } from '../../walk/contract.ts';
import { areaOf, boundsOf, kept, routeAreas, withSink, type Sink } from '../logrun/blockout.ts';
import { alongOf, UNIT, wayOut } from './way.ts';

/**
 * The rule, read once for a world: the units whose whole area goes down and those the layout names in part (with
 * words after the area's id: the gate's front and the round door); the metres down at the settled point; the
 * stretch of the way out it goes down over, in metres along the way; and the states of the table outside.
 */
export interface Sinking { whole: string[]; inPart: string[]; settledM: number; fromM: number; toM: number; outside: string[] }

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
    return { whole, inPart, settledM: down.settled_m, fromM, toM, outside };
  }, sources);
}

/** The metres down for a walker so far along the way out, on a stretch that started at `fromM`. */
export function downAt(rule: Sinking, fromM: number, alongM: number): number {
  const share = rule.toM > fromM ? Math.max(0, Math.min(1, (alongM - fromM) / (rule.toM - fromM))) : 1;
  return rule.settledM * share;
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
  const fromM = was ? was.fromM : Math.min(rule.toM, Math.max(rule.fromM, alongM));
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
