// The hall of roots (area 6): its ground, and what the machete and the lantern do in it. The thick roots, the thin
// roots across the hall and the webs at the far end stand in the way until their act of the table is taken, and are
// gone from then on: what was cut stays cut, through a set-back and in the escape. The murals are lit and stand.
// The spider and the acts on it are the creatures' folder's (the lead's ruling of Dec 3, 2026, 2:43 AM MT).
import type { Place, System, World } from '../../walk/contract.ts';
import { allStates } from '../../walk/table.ts';
import { flightAt, type Vault } from '../../walk/vault.ts';
import { solidOf, areaOf as layoutArea } from '../area.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { actsFrom } from '../../walk/step.ts';
import type { WalkTable } from '../../walk/types.ts';
import { sunkAtMake, sunkAtTick } from '../escape/sinking.ts';
import { gritNext, gritOff } from '../escape/grit.ts';
import { rattleNext, rattleOff } from '../escape/shudder.ts';
import { areaOf, boundsOf, follow, report, slotAt, span, statesOf, withMet, withShared, type Mechanism, type Thing } from '../logrun/blockout.ts';
import { placesOf as logRunPlaces } from '../logrun/system.ts';
import { goneMechanism, goneReach, goneSystem, takeReaches, takesOf, type GoneSlot } from '../logrun/takes.ts';
import { BY_WALKER } from '../logrun/words.ts';

export const UNIT = 'roots';

const nearFace = (parts: readonly Thing[]): number => Math.max(...parts.map((p) => p.solid.centre[2] + p.solid.size![2] / 2));
const farFace = (parts: readonly Thing[]): number => Math.min(...parts.map((p) => p.solid.centre[2] - p.solid.size![2] / 2));

/**
 * The places of the table's states that are places of their own and are walked into. The near end reaches from
 * the way in to the far face of the roots cut there; a state before a thing to cut reaches from there to that
 * thing's near face; the state at the way on lies behind the last thing cut.
 */
function ownPlaces(sources: WalkSources, table: WalkTable): Place[] {
  const area = areaOf(sources, UNIT);
  const b = boundsOf(area);
  const takes = takesOf(sources, table, UNIT).filter((t) => t.gone);
  const states = statesOf(table, sources, UNIT).filter((s) => s.place === undefined);
  const cutFrom = (state: string) => takes.find((t) => actsFrom(table, state).some((r) => r.by === BY_WALKER && r.verb === t.verb && r.thing === t.thing));
  const first = states[0];
  const nearEnd = cutFrom(first.id);
  if (!nearEnd || takes.length === 0) throw new Error('The hall of roots: the walk\'s table has no cut at its near end.');
  const places: Place[] = [{ state: first.id, shape: span(area, b.max[2], farFace(nearEnd.parts)) }];
  for (const state of states.slice(1)) {
    const walkedInto = table.areas.some((a) => a.acts.some((r) => r.to === state.id && r.by === BY_WALKER && r.thing === undefined));
    if (!walkedInto) continue;
    const cut = cutFrom(state.id);
    if (cut) places.push({ state: state.id, shape: span(area, farFace(nearEnd.parts), nearFace(cut.parts)) });
    else places.push({ state: state.id, shape: span(area, Math.min(...takes.map((t) => farFace(t.parts))), b.min[2]) });
  }
  return places;
}

/** The places of every state of the hall that is walked into: its own, those that share one, and the one back in the log run. */
export const placesOf = (sources: WalkSources, table: WalkTable): Place[] => withShared(table, sources, UNIT, ownPlaces(sources, table), logRunPlaces(sources, table));

/**
 * The hall's slot: what is cut and, a STAND-IN named as one (the deputy's note n3938 of Dec 10, 2026), the mark
 * that this walker has lit the murals. The table's act of lighting them leaves him in the state he is in and takes
 * nothing away, so nothing but this mark tells the hall of it; with it the hall's drawing hands the order of the
 * rings as a line of words (./draw.ts). Absent until the lantern meets the murals; kept from then on.
 */
export type RootsSlot = GoneSlot & { lit?: true; vault?: Vault };

/** Numeric centres only. The table names the actual room even on a return or in the escape.
 * Supply the walker's world eye level at this tick, not a height relative to the sinking room. */
export function batsAt(slot: RootsSlot, tick: number, world: World, eyesYM: number) {
  if (!slot.vault) return [];
  const row = allStates(world.table).find(r => r.id === slot.at);
  const hall = layoutArea(world.sources, UNIT);
  return flightAt(slot.vault, tick, world.tickSeconds, row?.room ?? row?.unit,
    slot.sink?.downM ?? 0, eyesYM + world.sources.config.walk.bodyWidthM / 2, {
      near: solidOf(hall, 'Near hole in the roof').centre,
      far: solidOf(hall, 'Hole in the roof above the webs').centre,
      logs: solidOf(layoutArea(world.sources, 'logrun'), 'Hole in the roof').centre,
    });
}

const cuts = goneMechanism(UNIT);
/** The hall's mechanism: the cuts as every such folder has them, and the mark at the row that lights the murals. */
export const mechanism: Mechanism<RootsSlot> = {
  rest: (world) => cuts.rest(world),
  on(slot, row, world) {
    // What is cut is the cuts' own fold; it carries the mark along as it stands.
    const next: RootsSlot = cuts.on(slot, row, world);
    if (next.lit || row.by !== BY_WALKER || row.thing === undefined || row.area !== areaOf(world.sources, UNIT).id) return next;
    // The acts of the hall that take nothing away: the lighting of the murals.
    const lights = takesOf(world.sources, world.table, UNIT).some((t) => !t.gone && t.verb === row.verb && t.thing === row.thing);
    return lights ? { ...next, lit: true } : next;
  },
};

const cutSystem = goneSystem(UNIT, placesOf);
/** The hall's system: that of the cuts (../logrun/takes.ts, `goneSystem`), its slot made, stepped and put back by the hall's own mechanism, so that the mark is kept. */
export const system: System<RootsSlot> = {
  ...cutSystem,
  make: (at) => sunkAtMake(slotAt(mechanism, at.world, at.seed, at.table.at), at),
  step(before, tick) {
    let slot = follow(mechanism, before, tick.world, tick.table().at);
    // The ruled line (02, Creatures) precedes the far face of the thick roots. Going may
    // already have changed the table this tick. Only report sees an actual successful cut:
    // mechanism.on is also called for every row replayed to make a later preset.
    const crossed = tick.before.walker.table.at === 'roots.curtains'
      && tick.before.walker.feet[2] > -17 && tick.walker.feet[2] <= -17;
    let cut = false;
    const met = report(tick, takeReaches(slot, tick.world, UNIT), (_reach, row) => {
      if (row.id === 'roots.curtains:cut:roots') cut = true;
      slot = { ...mechanism.on(slot, row, tick.world), at: row.to };
    }, before.met);
    if (!slot.vault && (crossed || cut)) slot = { ...slot, vault: { born: tick.tick, seed: tick.seed } };
    // With the mark of the escape's shudder while the hall's named things rattle (../escape/shudder.ts).
    // And with the marks of the bursts of grit that fall in the hall (../escape/grit.ts).
    return gritNext(rattleNext(sunkAtTick(withMet(follow(mechanism, slot, tick.world, tick.table().at), met), before, tick), before, UNIT, tick), UNIT, tick);
  },
  // A set-back leaves what was cut as it is, and the murals lit; it takes the shudder's mark away, and the marks of the grit.
  putBack: (slot, back) => gritOff(rattleOff(follow(mechanism, slot, back.world, back.row.to))),
};
/** What a hand or a tool can reach here as the slot stands, in the form of src/scenes/reach.ts. */
export const reach = goneReach(UNIT);
