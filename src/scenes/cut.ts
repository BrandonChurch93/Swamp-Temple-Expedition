// Vines that are cut (src/walk/WALK.md, the mechanism "Vines that are cut"; kit/02-SUBJECT.md, Mechanisms): a
// curtain or a wall of vines that closes the way until the machete has swung through it. Shared by the units
// that have one. The unit's numbers stand under `units.<unit>.build.cut`, and the layout's thing under
// `units.<unit>.build.things.cut`. It stands as the table's state says and is moved by nothing else: its count
// of swings, the tick and the place of each, and the ticks its pieces have fallen are part of the unit's slot. It imports no drawing.
import type { MakeContext, MovingShape, TickContext, Vec3, World } from '../walk/contract.ts';
import type { WalkSources } from '../walk/sources.ts';
import type { ActRow } from '../walk/types.ts';
import { actOf, buildOf, grown, partOf, shapeOf, statesAfter, thingOf, within, type UnitBuild } from './area.ts';
import { holding } from './hands.ts';
import type { Reach } from './reach.ts';

/** The key of `units.<unit>.build.things` that names the vines. */
export const CUT = 'cut';

export interface CutBuild {
  /** The verb and the thing of the table's row. */
  verb: string;
  thing: string;
  /** How many swings cut it through; how fast the blade's hand moves in a swing; how far beyond the vines it still cuts. */
  swings: number;
  swingMps: number;
  reachM: number;
  /** How long the cut pieces fall, and how many pieces the stand-in falls in. */
  fallSeconds: number;
  pieces: number;
}

export interface CutSlot {
  /** Cut through: the way is open. */
  cut: boolean;
  /** The swings that have gone through it, and whether the blade is in a swing now. */
  swings: number;
  swinging: boolean;
  /** The ticks the cut pieces have fallen, up to the ticks of the fall. */
  fallenTicks: number;
  /**
   * The swings that were counted, in their order, each with the tick it was counted at and where the hand with the
   * blade was then (the lead's note n2400 of Dec 4, 2026, 5:47 AM MT, point 4: every swing is seen to cut). Left out
   * where none was counted: the table went on without the swings, or no swing has come yet.
   */
  passes?: CutPass[];
}

/** A swing that went through the vines: the tick it was counted at, and where across the vines the hand with the blade was then (`acrossOf`). */
export interface CutPass { tick: number; across: number }

/** Where a point is across the vines, in metres from their middle along their width, as the layout turns them (the frame `cutStandIns` lays its pieces in). */
export function acrossOf(vines: { centre: readonly number[]; turn_y_deg?: number }, p: readonly number[]): number {
  const turn = ((vines.turn_y_deg ?? 0) * Math.PI) / 180;
  return (p[0] - vines.centre[0]) * Math.cos(turn) - (p[2] - vines.centre[2]) * Math.sin(turn);
}

export const cutBuildOf = (sources: WalkSources, unit: string): CutBuild => buildOf<UnitBuild & { cut: CutBuild }>(sources, unit).cut;

const rows = new WeakMap<object, Map<string, { row: ActRow; after: Set<string> }>>();

/** The table's row of the cut in a unit, and the states in which it is done. */
export function cutRow(world: World, unit: string): { row: ActRow; after: Set<string> } {
  let of = rows.get(world.table);
  if (!of) rows.set(world.table, (of = new Map()));
  let found = of.get(unit);
  if (!found) {
    const build = cutBuildOf(world.sources, unit);
    const row = actOf(world.table, unit, build.verb, build.thing);
    found = { row, after: statesAfter(world.table, row) };
    if (found.after.has(row.from)) throw new Error(`src/scenes: the table leads from \`${row.to}\` back to \`${row.from}\`, so the state does not say whether the vines of \`${unit}\` are cut.`);
    of.set(unit, found);
  }
  return found;
}

/** The ticks the cut pieces fall. */
export const fallTicks = (world: World, unit: string): number => Math.max(1, Math.round(cutBuildOf(world.sources, unit).fallSeconds / world.tickSeconds));

/** The vines as the table's state has them: cut, with their pieces down, in every state after the cut; whole before. */
export function makeCut(at: MakeContext, unit: string): CutSlot {
  const cut = cutRow(at.world, unit).after.has(at.table.at);
  return { cut, swings: cut ? cutBuildOf(at.world.sources, unit).swings : 0, swinging: false, fallenTicks: cut ? fallTicks(at.world, unit) : 0 };
}

/**
 * One tick. A swing is the hand that holds the blade moving at `swingMps` or faster within reach of the vines,
 * counted once from where it starts to where it slows or leaves. At the last swing the unit reports the act to
 * the table, once; the table says whether it holds.
 */
export function stepCut(slot: CutSlot, tick: TickContext, unit: string): CutSlot {
  const total = fallTicks(tick.world, unit);
  if (slot.cut) return slot.fallenTicks < total ? { ...slot, fallenTicks: slot.fallenTicks + 1 } : slot;
  const { row, after } = cutRow(tick.world, unit);
  const at = tick.table().at;
  // The table went on without the swings (a preset, a take that begins later): the vines stand as its state says.
  if (after.has(at)) return { cut: true, swings: slot.swings, swinging: false, fallenTicks: 0 };
  if (at !== row.from) return slot.swinging ? { ...slot, swinging: false } : slot;
  const build = cutBuildOf(tick.world.sources, unit);
  const vines = thingOf(tick.world.sources, unit, CUT);
  const reach = grown(shapeOf(vines), build.reachM);
  const blades = (row.needs?.inHand ?? []).flatMap((tool) => holding(tick, tool));
  const blade = blades.find((h) => h.mps >= build.swingMps && within(reach, h.p));
  if (blade === undefined) return slot.swinging ? { ...slot, swinging: false } : slot;
  if (slot.swinging) return slot;
  // The swing is counted here, once: with its tick and its place across the vines, so that what it went through is drawn cut from this tick on.
  const passes: CutPass[] = [...(slot.passes ?? []), { tick: tick.tick, across: acrossOf(vines, blade.p) }];
  if (slot.swings + 1 < build.swings) return { ...slot, swings: slot.swings + 1, swinging: true, passes };
  const p: Vec3 = [vines.centre[0], vines.centre[1], vines.centre[2]];
  const done = tick.act({ verb: row.verb, thing: row.thing as string }, { p });
  return done.ok ? { cut: true, swings: build.swings, swinging: false, fallenTicks: 0, passes } : { ...slot, swinging: true };
}

/** The vines as a shape of the walk: they stop the body while they are whole. */
export function movingCut(slot: CutSlot, world: World, unit: string): MovingShape[] {
  if (slot.cut) return [];
  const vines = thingOf(world.sources, unit, CUT);
  return [{ id: partOf(unit, vines.name), shape: shapeOf(vines), solid: true, touch: false }];
}

/** Where the blade reaches the vines, while they are whole. The act is the scene's to report. */
export function reachCut(slot: CutSlot, world: World, unit: string): Reach[] {
  if (slot.cut) return [];
  const build = cutBuildOf(world.sources, unit);
  const vines = thingOf(world.sources, unit, CUT);
  return [{ unit, part: partOf(unit, vines.name), verb: build.verb, thing: build.thing, by: 'scene', shape: grown(shapeOf(vines), build.reachM) }];
}
