// The plain mechanisms of the far areas, shared by their folders: a thing that an act of the table takes away
// (roots and webs that are cut), and a thing that an act leaves as it stands (murals lit, a journal read). Which
// act does what is read from the table's rows, never from a list of words: an act that needs a tool and changes
// the state takes its things away; one that needs a tool and changes no state leaves them; one that needs no tool
// is done by a hand that closes on the thing. The acts of gripping a thing to carry it are the hands' and the acts
// on a creature are the creatures' (the lead's ruling of Dec 3, 2026, 2:43 AM MT): none of them is taken up here.
import type { DrawList, FolderDrawing } from '../../core/draw.ts';
import type { Ground, MovingShape, Place, System, World } from '../../walk/contract.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { buildWalkTable } from '../../walk/table.ts';
import type { ActRow, WalkTable } from '../../walk/types.ts';
import type { Reach as SceneReach, ReachOf } from '../reach.ts';
import { lowered, sunkAtMake, sunkAtTick } from '../escape/sinking.ts';
import { areaOf, creatureWords, kept, drawThings, follow, groundOf, grown, report, slotAt, thingActs, thingsNamed, thingsOf, walkShape, withMet, type Mechanism, type Reach, type Seen, type Thing } from './blockout.ts';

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

/** The slot of a unit of plain mechanisms: the state of the table it last saw, and the parts an act took away. */
export interface GoneSlot extends Seen { gone: string[] }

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
    const mine = rows.filter((r) => r.by === 'walker' && r.verb === act.verb && r.thing === act.thing);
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
    const mine = rows.filter((r) => r.by === 'walker' && r.verb === act.verb && r.thing === act.thing);
    const parts = thingsNamed(things, act.thing).filter((t) => t.solid.moves && !taken.includes(t.part));
    return parts.length === 0 || !mine.every((r) => r.to !== r.from) ? [] : [{ verb: act.verb, thing: act.thing, by: 'grip', gone: true, parts }];
  });
}

/** The mechanism of the takes: a row of the unit's area that takes things away, or with which the hands carry one off, adds them to what is gone. */
export function goneMechanism(unit: string): Mechanism<GoneSlot> {
  return {
    rest: (world) => ({ at: world.table.first, gone: [] }),
    on(slot, row: ActRow, world) {
      if (row.by !== 'walker' || row.thing === undefined || row.area !== areaOf(world.sources, unit).id) return slot;
      const take = [...takesOf(world.sources, world.table, unit), ...carriedOf(world.sources, world.table, unit)].find((t) => t.gone && t.verb === row.verb && t.thing === row.thing);
      const more = take?.parts.map((p) => p.part).filter((id) => !slot.gone.includes(id)) ?? [];
      return more.length === 0 ? slot : { ...slot, gone: [...slot.gone, ...more] };
    },
  };
}

/** How far beyond a thing a hand or a tool still reaches it: half the walker's width, until src/hands/ exports its shapes. */
export const reachMarginM = (sources: WalkSources): number => sources.config.walk.bodyWidthM / 2;

/** What a hand or a tool reaches of the takes: every part that still stands, a little grown. */
export function takeReaches(slot: GoneSlot, world: World, unit: string): Reach[] {
  const margin = reachMarginM(world.sources);
  return takesOf(world.sources, world.table, unit).flatMap((take) =>
    take.parts.filter((p) => !slot.gone.includes(p.part)).map((p): Reach => ({ id: p.part, verb: take.verb, thing: take.thing, shape: grown(walkShape(p.solid), margin), by: take.by })));
}

/** What stops the body of the takes: a thing that can be taken away stands in the way until it is. */
export function takeShapes(slot: GoneSlot, world: World, unit: string): MovingShape[] {
  return takesOf(world.sources, world.table, unit).filter((t) => t.gone).flatMap((take) =>
    take.parts.filter((p) => !slot.gone.includes(p.part)).map((p): MovingShape => ({ id: p.name, shape: walkShape(p.solid), solid: true, touch: false })));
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

/** The drawing of a unit of plain mechanisms: its things without those a take took away, and never one that is the hands' to draw. */
export function goneDrawing(unit: string): FolderDrawing<GoneSlot | undefined> {
  return { slot: unit, draw: (part, _tick, world) => lowered(goneList(world.sources, unit, [...(part?.gone ?? []), ...handsParts(world, unit)]), part?.sink) };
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
