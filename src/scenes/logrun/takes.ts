// The plain mechanisms of the far areas, shared by their folders: a thing that an act of the table takes away
// (roots and webs that are cut), and a thing that an act leaves as it stands (murals lit, a journal read). Which
// act does what is read from the table's rows, never from a list of words: an act that needs a tool and changes
// the state takes its things away; one that needs a tool and changes no state leaves them; one that needs no tool
// is done by a hand that closes on the thing. The acts of gripping a thing to carry it are the hands' and the acts
// on a creature are the creatures' (the lead's ruling of Dec 3, 2026, 2:43 AM MT): none of them is taken up here.
import { NO_TURN, type DrawList, type FolderDrawing, type StandIn } from '../../core/draw.ts';
import type { Ground, MovingShape, Place, Shape, Solid, System, World } from '../../walk/contract.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { buildWalkTable } from '../../walk/table.ts';
import type { ActRow, WalkTable } from '../../walk/types.ts';
import type { Reach as SceneReach, ReachOf } from '../reach.ts';
import { lowered, sunkAtMake, sunkAtTick } from '../escape/sinking.ts';
import { areaOf, boxBetween, creatureWords, kept, drawThings, follow, groundOf, grown, methodIn, partId, reachMarginM, report, slotAt, thingActs, thingsNamed, thingsOf, walkShape, withMet, type Mechanism, type OwnPart, type Reach, type Seen, type Thing } from './blockout.ts';
import { BY_DANGER, BY_WALKER } from './words.ts';

/** The words of the acts of gripping, which src/hands/ reports: the ruling's own list, point 1. */
export const GRIPPING: readonly string[] = ['take', 'stow', 'hold', 'set down', 'pick up', 'let go'];

/** An act of the table on things of a unit, and what it does to them. */
export interface Take {
  verb: string;
  thing: string;
  /** How the walker does it: with the tool of the row in his hand, or with a hand that closes. */
  by: 'tool' | 'grip';
  /** True where the act takes its things away for good; false where they stand as before. */
  gone: boolean;
  parts: Thing[];
}

/**
 * The slot of a unit of plain mechanisms: the state of the table it last saw, the parts an act took away, and of
 * those the ones that are cut into and still hang in the way (`heldOf`). `shut` is absent where none is.
 */
export interface GoneSlot extends Seen { gone: string[]; shut?: string[] }

/** The acts of a unit's own area on its own things, each with the things the table's words name. */
export function takesOf(sources: WalkSources, table: WalkTable, unit: string): Take[] {
  return kept(table, `takesOf/${unit}`, () => takesOfAfresh(sources, table, unit), sources);
}

function takesOfAfresh(sources: WalkSources, table: WalkTable, unit: string): Take[] {
  const area = areaOf(sources, unit);
  const things = thingsOf(sources, unit);
  const creatures = creatureWords(sources);
  const rows = table.areas.find((a) => a.area === area.id)?.acts ?? [];
  const acts = thingActs(table, sources, unit).filter((a) => !GRIPPING.includes(a.verb) && !creatures.some((c) => a.thing.toLowerCase().includes(c)));
  return acts.flatMap((act): Take[] => {
    const named = thingsNamed(things, act.thing);
    // Where another act names a part of these things with more words ("thin roots" beside "roots"), those are that act's.
    const finer = acts.filter((o) => o !== act && o.thing !== act.thing).map((o) => thingsNamed(things, o.thing)).filter((set) => set.length < named.length && set.every((t) => named.includes(t))).flat();
    const mine = rows.filter((r) => r.by === BY_WALKER && r.verb === act.verb && r.thing === act.thing);
    const gone = act.tool !== undefined && mine.every((r) => r.to !== r.from);
    const by = act.tool === undefined ? 'grip' : 'tool';
    // What is taken away is a thing the layout has as moving; what is lit or read is one that stands.
    const parts = named.filter((t) => !finer.includes(t) && (by === 'grip' || t.solid.moves === gone));
    return parts.length === 0 ? [] : [{ verb: act.verb, thing: act.thing, by, gone, parts }];
  });
}

/**
 * What the hands carry off: an act of gripping of the unit's own area that changes the state, on a thing the layout
 * has as moving and that no take of the unit takes away. src/hands/ reports the act and draws the thing in every
 * state, where it lies and where it is carried (the lead's rulings of Dec 3, 2026, 4:00 and 4:20 AM MT: one drawer
 * for each thing); the unit draws none of it, and keeps its place and the shape a hand reaches while it lies there.
 */
export function carriedOf(sources: WalkSources, table: WalkTable, unit: string): Take[] {
  return kept(table, `carriedOf/${unit}`, () => carriedOfAfresh(sources, table, unit), sources);
}

function carriedOfAfresh(sources: WalkSources, table: WalkTable, unit: string): Take[] {
  const area = areaOf(sources, unit);
  const things = thingsOf(sources, unit);
  const taken = takesOf(sources, table, unit).flatMap((t) => t.parts.map((p) => p.part));
  const rows = table.areas.find((a) => a.area === area.id)?.acts ?? [];
  return thingActs(table, sources, unit).filter((a) => GRIPPING.includes(a.verb)).flatMap((act): Take[] => {
    const mine = rows.filter((r) => r.by === BY_WALKER && r.verb === act.verb && r.thing === act.thing);
    const parts = thingsNamed(things, act.thing).filter((t) => t.solid.moves && !taken.includes(t.part));
    return parts.length === 0 || !mine.every((r) => r.to !== r.from) ? [] : [{ verb: act.verb, thing: act.thing, by: 'grip', gone: true, parts }];
  });
}

/**
 * What is cut into and still hangs in the way (kit/addenda/008, rule 10: the way on stays shut until the fight is
 * over and the creature has fallen; the lead's word of Dec 3, 2026, 6:01 AM MT). Read from the table and from no
 * list of words: where an area has a fight (a row that counts hits and names where it goes once the creature is
 * down), the things whose cut leads to the state the fight's set-back returns to are held: they stop the body, and
 * are drawn, from the cut until the table stands in the state the last hit leads to (`until`), and are gone from
 * then on, for good. A unit with no fight holds nothing.
 */
export interface Held { parts: string[]; until: string[] }

export function heldOf(sources: WalkSources, table: WalkTable, unit: string): Held {
  return kept(table, `heldOf/${unit}`, () => {
    const rows = table.areas.find((a) => a.area === areaOf(sources, unit).id)?.acts ?? [];
    const until = [...new Set(rows.flatMap((r) => (r.hits !== undefined && r.toWhenDown !== undefined ? [r.toWhenDown] : [])))];
    const backTo = rows.filter((r) => r.by === BY_DANGER).map((r) => r.to);
    const leadsThere = (t: Take): boolean => rows.some((r) => r.by === BY_WALKER && r.verb === t.verb && r.thing === t.thing && backTo.includes(r.to));
    const parts = until.length === 0 ? [] : takesOf(sources, table, unit).filter((t) => t.gone && leadsThere(t)).flatMap((t) => t.parts.map((p) => p.part));
    return { parts, until };
  }, sources);
}

/** The parts that are cut into and hang in the way as the slot stands: none once the table stands where the fight is over. */
export function shutAt(slot: GoneSlot, world: Pick<World, 'sources' | 'table'>, unit: string): string[] {
  if (!slot.shut || slot.shut.length === 0) return [];
  return heldOf(world.sources, world.table, unit).until.includes(slot.at) ? [] : slot.shut;
}

/** The parts of a unit that are away as the slot stands: taken by an act, and not held in the way. */
export function awayAt(slot: GoneSlot, world: Pick<World, 'sources' | 'table'>, unit: string): string[] {
  const shut = shutAt(slot, world, unit);
  return shut.length === 0 ? slot.gone : slot.gone.filter((id) => !shut.includes(id));
}

/**
 * The mechanism of the takes: a row of the unit's area that takes things away, or with which the hands carry one
 * off, adds them to what is gone; those of them that are held in the way are shut until a row leaves the state
 * in which the fight is over.
 */
export function goneMechanism(unit: string): Mechanism<GoneSlot> {
  return {
    rest: (world) => ({ at: world.table.first, gone: [] }),
    on(slot, row: ActRow, world) {
      const held = heldOf(world.sources, world.table, unit);
      // The fight is over: what was held is gone for good from the row that leaves that state.
      const open = slot.shut !== undefined && held.until.includes(row.from);
      const { shut: _was, ...rest } = slot;
      const before: GoneSlot = open ? rest : slot;
      if (row.by !== BY_WALKER || row.thing === undefined || row.area !== areaOf(world.sources, unit).id) return before;
      const take = [...takesOf(world.sources, world.table, unit), ...carriedOf(world.sources, world.table, unit)].find((t) => t.gone && t.verb === row.verb && t.thing === row.thing);
      const more = take?.parts.map((p) => p.part).filter((id) => !before.gone.includes(id)) ?? [];
      if (more.length === 0) return before;
      const shut = more.filter((id) => held.parts.includes(id));
      return { ...before, gone: [...before.gone, ...more], ...(shut.length === 0 ? {} : { shut: [...(before.shut ?? []), ...shut] }) };
    },
  };
}

/** How far beyond a thing a hand or a tool still reaches it (./blockout.ts, from the config). */
export { reachMarginM };

/** What a hand or a tool reaches of the takes: every part that still stands, a little grown. */
export function takeReaches(slot: GoneSlot, world: World, unit: string): Reach[] {
  const margin = reachMarginM(world.sources);
  return takesOf(world.sources, world.table, unit).flatMap((take) =>
    take.parts.filter((p) => !slot.gone.includes(p.part)).map((p): Reach => ({ id: p.part, verb: take.verb, thing: take.thing, shape: grown(walkShape(p.solid), margin), by: take.by })));
}

/**
 * STAND-IN, named as one: a thing that is held in the way reaches both walls (the manager's call of Dec 3, 2026,
 * 6:24 AM MT, in kit/PROGRESS.md: the build holds the way shut with a named stand-in solid from wall to wall, at
 * the thing's own place and height). It stands only where world/layout.json leaves a gap between the thing and a
 * wall (the lead's note of Dec 3, 2026, 10:04 AM MT): on each side of the thing's box a solid fills what is open
 * as far as the nearest face of a solid of the ground that stands beside it, and where the thing itself reaches
 * that face there is none. The gap is read from the layout by code, so the same code holds whichever width the
 * layout gives the thing. It stops the body with the thing and goes with it, and no point of the layout moves. It
 * is drawn in the grey of the stand-ins and has its row in the unit's parts.json (the lead's ruling of Dec 3,
 * 2026, 7:25 AM MT: no unseen wall stands in the blockout): `wallParts`.
 */
export const TO_THE_WALL = 'STAND-IN to the wall';

export function toTheWalls(id: string, shape: Shape, solids: readonly Solid[]): MovingShape[] {
  const span = (s: Shape): { min: number[]; max: number[] } | undefined =>
    s.kind === 'box' && s.turnYDeg === 0 ? { min: s.centre.map((c, i) => c - s.size[i] / 2), max: s.centre.map((c, i) => c + s.size[i] / 2) } : undefined;
  const own = span(shape);
  if (!own) return [];
  const beside = solids.flatMap((solid) => {
    const b = span(solid.shape);
    return b && [1, 2].every((i) => b.min[i] < own.max[i] && b.max[i] > own.min[i]) ? [{ id: solid.id, ...b }] : [];
  });
  const fill = (from: number, to: number, wall: string): MovingShape[] =>
    to - from <= 1e-9 ? [] : [{ id: `${TO_THE_WALL}: ${id}, as far as ${wall}`, shape: boxBetween([from, own.min[1], own.min[2]], [to, own.max[1], own.max[2]]), solid: true, touch: false }];
  const low = beside.filter((b) => b.max[0] <= own.min[0] + 1e-9).sort((a, b) => b.max[0] - a.max[0])[0];
  const high = beside.filter((b) => b.min[0] >= own.max[0] - 1e-9).sort((a, b) => a.min[0] - b.min[0])[0];
  return [...(low ? fill(low.max[0], own.min[0], low.id) : []), ...(high ? fill(own.max[0], high.min[0], high.id) : [])];
}

/** A stand-in to the wall of a unit: the part it widens, its own row for parts.json, and where it stands. */
export interface WallPart { of: string; own: OwnPart; shape: Shape }

const wallsByWorld = new WeakMap<object, Map<string, WallPart[]>>();

/** The stand-ins to the walls of a unit: for each thing that is held in the way, what `toTheWalls` gives beside it. */
export function wallParts(world: World, unit: string): WallPart[] {
  const known = wallsByWorld.get(world) ?? new Map<string, WallPart[]>();
  wallsByWorld.set(world, known);
  let walls = known.get(unit);
  if (!walls) {
    const held = heldOf(world.sources, world.table, unit).parts;
    walls = takesOf(world.sources, world.table, unit).filter((t) => t.gone).flatMap((take) => take.parts).filter((p) => held.includes(p.part)).flatMap((p) =>
      toTheWalls(p.name, walkShape(p.solid), world.ground.solids).map((m): WallPart => ({ of: p.part, own: { part: partId(unit, m.id), name: m.id, method: methodIn(world.sources, world.table, unit, p.part) }, shape: m.shape })));
    known.set(unit, walls);
  }
  return walls;
}

/**
 * What stops the body of the takes: a thing that can be taken away stands in the way until it is, and one that is
 * held, until the fight is over. A thing that is held reaches both walls while it stands (`wallParts`).
 */
export function takeShapes(slot: GoneSlot, world: World, unit: string): MovingShape[] {
  const away = awayAt(slot, world, unit);
  const walls = wallParts(world, unit);
  return takesOf(world.sources, world.table, unit).filter((t) => t.gone).flatMap((take) =>
    take.parts.filter((p) => !away.includes(p.part)).flatMap((p): MovingShape[] =>
      [{ id: p.name, shape: walkShape(p.solid), solid: true, touch: false }, ...walls.filter((w) => w.of === p.part).map((w): MovingShape => ({ id: w.own.name, shape: w.shape, solid: true, touch: false }))]));
}

/** The system of a unit of plain mechanisms: its ground with the places given, its takes, and their report. */
export function goneSystem(unit: string, placesOf: (sources: WalkSources, table: WalkTable) => Place[]): System<GoneSlot> {
  const mech = goneMechanism(unit);
  return {
    name: unit,
    ground: (sources): Ground => groundOf(sources, unit, placesOf(sources, buildWalkTable(sources))),
    make: (at) => sunkAtMake(slotAt(mech, at.world, at.seed, at.table.at), at),
    step(before, tick) {
      let slot = follow(mech, before, tick.world, tick.table().at);
      const met = report(tick, takeReaches(slot, tick.world, unit), (_reach, row) => { slot = { ...mech.on(slot, row, tick.world), at: row.to }; }, before.met);
      return sunkAtTick(withMet(follow(mech, slot, tick.world, tick.table().at), met), before, tick);
    },
    moving: (slot, _tick, world) => ({ shapes: takeShapes(slot, world, unit), waters: [], floors: [] }),
    // A set-back leaves what was cut as it is: what was cut stays cut.
    putBack: (slot, back) => follow(mech, slot, back.world, back.row.to),
  };
}

/** The things of a unit as stand-ins, without those a take took away. */
export function goneList(sources: WalkSources, unit: string, gone: readonly string[]): DrawList {
  return drawThings(sources, unit, (thing) => (gone.includes(thing.part) ? [] : undefined));
}

/** The parts of a unit that are the hands' to draw in every state: what the hands carry off from it. */
export const handsParts = (world: Pick<World, 'sources' | 'table'>, unit: string): string[] => carriedOf(world.sources, world.table, unit).flatMap((t) => t.parts.map((p) => p.part));

/** The stand-ins to the walls as they are drawn: each a grey box where it stops the body, while the thing it widens stands. */
export function wallStandIns(world: World, unit: string, away: readonly string[]): StandIn[] {
  return wallParts(world, unit).filter((w) => !away.includes(w.of)).flatMap((w): StandIn[] =>
    (w.shape.kind === 'box' ? [{ is: 'standin', part: w.own.part, unit, standIn: true, shape: { kind: 'box', size: w.shape.size }, pose: { p: w.shape.centre, q: [...NO_TURN] } }] : []));
}

/**
 * The drawing of a unit of plain mechanisms: its things without those a take took away, and never one that is the
 * hands' to draw; and beside a thing that is held in the way its stand-ins to the walls, as long as it stands. `more`
 * gives what the unit draws of its own in every state (a crown over its tree): it goes down with the rest.
 */
export function goneDrawing(unit: string, more: (sources: WalkSources) => StandIn[] = () => []): FolderDrawing<GoneSlot | undefined> {
  return {
    slot: unit,
    draw: (part, _tick, world) => {
      const away = part ? awayAt(part, world, unit) : [];
      return lowered([...goneList(world.sources, unit, [...away, ...handsParts(world, unit)]), ...wallStandIns(world, unit, away), ...more(world.sources)], part?.sink);
    },
  };
}

/**
 * A folder's reach shapes in the form of src/scenes/reach.ts (the lead's ruling of Dec 3, 2026, 2:43 AM MT, point 2):
 * what a hand or a tool reaches, each with the table's verb and thing. What the feet reach is no row of that list.
 */
export function inSceneForm(unit: string, reaches: readonly Reach[]): SceneReach[] {
  return reaches.filter((r) => r.by !== 'feet').map((r): SceneReach => ({ unit, part: r.id, verb: r.verb, thing: r.thing, by: 'scene', shape: r.shape }));
}

/** What the hands carry off from a unit, as long as it lies there: the hands' own act to report, its shape given for them to know. */
export function carriedReaches(slot: GoneSlot, world: World, unit: string): SceneReach[] {
  const margin = reachMarginM(world.sources);
  return carriedOf(world.sources, world.table, unit).flatMap((take) =>
    take.parts.filter((p) => !slot.gone.includes(p.part)).map((p): SceneReach => ({ unit, part: p.part, verb: take.verb, thing: take.thing, by: 'hands', shape: grown(walkShape(p.solid), margin) })));
}

/** The reach shapes of a unit of plain mechanisms, for the unit's `system.ts` to export as `reach`. */
export const goneReach = (unit: string): ReachOf<GoneSlot> => (slot, world) => [...inSceneForm(unit, takeReaches(slot, world, unit)), ...carriedReaches(slot, world, unit)];
