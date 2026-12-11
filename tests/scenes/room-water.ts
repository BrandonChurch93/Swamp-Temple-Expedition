// What a room's water owes a player, read by code alone: the folder draws it as ONE flat sheet at the level
// world/layout.json gives it, over the water the walk is handed, and the walker wades it as the walk's table says.
// The tests of the two rooms (./room-water-flooded.test.ts, ./room-water-sideroom.test.ts) feed these the folder's
// own drawing and system, and broken copies of them. Nothing here draws a picture, and nothing here says how the
// water looks. Since the lead's water rule on ruling W3 (his word of Dec 11, 2026, 1:16 AM MT; the helper's note n4030)
// the sheet is handed in by the contract's built form (src/core/draw.ts, `builtWaterOf`) and its row reads built: a
// first pass, unjudged.
import type { BuiltWater, DrawList, StandIn } from '../../src/core/draw.ts';
import type { Ground, TickInputs, World, WorldState } from '../../src/walk/contract.ts';
import { inside, topOf } from '../../src/walk/geometry.ts';
import { INPUT_LIST_FORMAT } from '../../src/walk/inputs.ts';
import { playList } from '../../src/walk/play.ts';
import type { WalkSources } from '../../src/walk/sources.ts';
import { makeState, stepState, stillInputs } from '../../src/walk/state.ts';
import { STEP_VERB } from '../../src/walk/steps.ts';
import { thingsOf } from '../../src/scenes/logrun/blockout.ts';

const EPS = 1e-6;

/** A water as world/layout.json has it: its part and name, its level (its top) and its reach in the plan (x and z). */
export interface LayoutWater { part: string; name: string; levelY: number; min: [number, number]; max: [number, number] }

/** The water of a unit as world/layout.json has it: the one thing of the kind. */
export function layoutWater(sources: WalkSources, unit: string, kind: string): LayoutWater {
  const waters = thingsOf(sources, unit).filter((t) => t.solid.kind === kind);
  if (waters.length !== 1) throw new Error(`${unit}: world/layout.json names ${waters.length} waters, not one.`);
  const { centre, size } = waters[0].solid as { centre: number[]; size: number[] };
  return { part: waters[0].part, name: waters[0].name, levelY: centre[1] + size[1] / 2, min: [centre[0] - size[0] / 2, centre[2] - size[2] / 2], max: [centre[0] + size[0] / 2, centre[2] + size[2] / 2] };
}

/**
 * What is wrong with a room's water as it is drawn and as the walk is handed it. Right is: one sheet of water in the
 * list, under the part of the layout's water, a built sheet that carries the flag false, lying flat at the layout's level, reaching in the plan
 * exactly as far as the layout's water; and one water in the ground with its top at that level and the same reach.
 */
export function sheetFaults(water: LayoutWater, list: DrawList, ground: Pick<Ground, 'waters'>): string[] {
  const faults: string[] = [];
  const sheets = list.filter((t): t is StandIn | BuiltWater => t.is === 'water' || (t.is === 'standin' && t.shape.kind === 'water'));
  if (sheets.length !== 1) faults.push(`${sheets.length} sheets of water are drawn, not one`);
  for (const t of sheets) {
    if (t.is !== 'water') { faults.push(`${t.part} is handed as a stand-in: its row reads built`); continue; }
    if (t.shape.kind !== 'water') continue;
    if (t.part !== water.part) faults.push(`the sheet is of the part ${t.part}, not ${water.part}`);
    if ((t as { standIn: unknown }).standIn !== false) faults.push(`${t.part} says it is built and does not carry the flag false`);
    const [qx, qy, qz, qw] = t.pose.q;
    if (Math.abs(qx) > EPS || Math.abs(qy) > EPS || Math.abs(qz) > EPS || Math.abs(qw - 1) > EPS) faults.push(`${t.part} is turned: it does not lie flat and square`);
    if (Math.abs(t.pose.p[1] - water.levelY) > EPS) faults.push(`${t.part} lies at ${t.pose.p[1]}, not at the layout's level ${water.levelY}`);
    const xs = t.shape.outline.map(([x]) => x + t.pose.p[0]);
    const zs = t.shape.outline.map(([, z]) => z + t.pose.p[2]);
    const reach = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
    const want = [...water.min, ...water.max];
    if (reach.some((v, i) => Math.abs(v - want[i]) > EPS)) faults.push(`${t.part} reaches ${reach.join(', ')} in the plan, not ${want.join(', ')}`);
    if (t.shape.outline.length !== 4) faults.push(`${t.part} has ${t.shape.outline.length} corners, not the four of one flat sheet`);
  }
  if (ground.waters.length !== 1) faults.push(`the walk is handed ${ground.waters.length} waters, not one`);
  for (const w of ground.waters) {
    if (w.shape.kind !== 'box') { faults.push(`${w.id}: the walk's water is no box`); continue; }
    if (Math.abs(topOf(w.shape) - water.levelY) > EPS) faults.push(`${w.id}: the walk's water stands at ${topOf(w.shape)}, not at ${water.levelY}`);
    const reach = [w.shape.centre[0] - w.shape.size[0] / 2, w.shape.centre[2] - w.shape.size[2] / 2, w.shape.centre[0] + w.shape.size[0] / 2, w.shape.centre[2] + w.shape.size[2] / 2];
    const want = [...water.min, ...water.max];
    if (reach.some((v, i) => Math.abs(v - want[i]) > EPS)) faults.push(`${w.id}: the walk's water reaches ${reach.join(', ')}, not ${want.join(', ')}`);
  }
  return faults;
}

/** What a walk through a room's water came to: its faults, and the counts a test asks to be more than nothing. */
export interface Waded { faults: string[]; wetTicks: number; dryTicks: number; fullSpeedTicks: number; wadingCues: number; /** The cues of steps in water as deep as walk.build.wadeFullDepthM to within a rounding. */ edgeCues: string[]; deepestM: number; state: WorldState; stood: string[] }

/**
 * A walker is walked from a preset along points of the plan, and every tick is held to the walk's table:
 * - where his feet stand under the layout's level inside the water's reach, the water at his feet is that level and
 *   its depth the level less his feet; everywhere else he stands in no water of this room;
 * - a tick he moves in, begun in water, is waded; begun in water as deep as walk.build.wadeFullDepthM or deeper it
 *   covers no more than walk.wadeSpeedMps gives a tick;
 * - a step that falls in water that deep has the cue the table's row of the steps gives for water, waist-deep, and
 *   a step on shallower ground does not.
 */
export function wade(world: World, water: LayoutWater | readonly LayoutWater[], preset: string, points: readonly (readonly [number, number])[], more: readonly TickInputs[] = []): Waded {
  const cfg = world.sources.config;
  const faults: string[] = [];
  const played = playList(world, { format: INPUT_LIST_FORMAT, preset, steps: [...points.map((p) => ({ do: 'walk to' as const, p: [p[0], p[1]] as [number, number] })), ...(more.length > 0 ? [{ do: 'ticks' as const, inputs: [...more] }] : [])] });
  played.steps.forEach((step, i) => { if (step.end !== 'done') faults.push(`step ${i} of the list ended "${step.end}"`); });
  const steps = world.table.free.find((f) => f.verb === STEP_VERB && f.thing === undefined);
  const wading = steps?.meets?.find((m) => m.what === 'water, waist-deep')?.cue;
  if (steps === undefined || wading === undefined) return { faults: ['the table names no cue for a step in water, waist-deep'], wetTicks: 0, dryTicks: 0, fullSpeedTicks: 0, wadingCues: 0, edgeCues: [], deepestM: 0, state: played.state, stood: [] };
  const tickM = cfg.walk.wadeSpeedMps / cfg.clock.tickHz;
  const full = cfg.walk.build.wadeFullDepthM;
  // Several waters where a way leads from one room's into the next's: he stands in the one whose reach holds his feet.
  const waters = (Array.isArray(water) ? water : [water]) as readonly LayoutWater[];
  const boxOf = (l: LayoutWater) => ({ kind: 'box' as const, centre: [(l.min[0] + l.max[0]) / 2, l.levelY, (l.min[1] + l.max[1]) / 2] as [number, number, number], size: [l.max[0] - l.min[0], 1, l.max[1] - l.min[1]] as [number, number, number], turnYDeg: 0 });
  let state = makeState(world, cfg.seed, preset);
  const out: Waded = { faults, wetTicks: 0, dryTicks: 0, fullSpeedTicks: 0, wadingCues: 0, edgeCues: [], deepestM: 0, state, stood: [state.walker.table.at] };
  for (const inputs of played.inputs) {
    const before = state.walker;
    const stepped = stepState(world, state, inputs);
    state = stepped.state;
    const w = state.walker;
    const at = `tick ${state.tick}, feet ${w.feet.map((v) => v.toFixed(3)).join(', ')}`;
    if (w.table.at !== out.stood[out.stood.length - 1]) out.stood.push(w.table.at);
    const here = waters.find((l) => inside(boxOf(l), w.feet[0], w.feet[2]) && l.levelY - w.feet[1] > EPS);
    if (here !== undefined) {
      out.wetTicks += 1;
      out.deepestM = Math.max(out.deepestM, w.depthM);
      if (w.waterYM === null || Math.abs(w.waterYM - here.levelY) > EPS) faults.push(`${at}: the water at his feet is ${w.waterYM}, not ${here.levelY}`);
      if (Math.abs(w.depthM - (here.levelY - w.feet[1])) > EPS) faults.push(`${at}: the water is ${w.depthM} deep at his feet, not ${here.levelY - w.feet[1]}`);
    } else {
      out.dryTicks += 1;
      if (w.waterYM !== null) faults.push(`${at}: he stands in water at ${w.waterYM} where ${waters.map((l) => l.name).join(' and ')} does not stand`);
    }
    const moved = Math.hypot(w.feet[0] - before.feet[0], w.feet[2] - before.feet[2]);
    const asked = Math.hypot(inputs.move.forward, inputs.move.right) > 0;
    if (asked && before.waterYM !== null && w.gait !== 'wade') faults.push(`${at}: he moves in water with the gait "${w.gait}"`);
    if (asked && before.waterYM === null && w.gait === 'wade') faults.push(`${at}: he wades on dry ground`);
    if (asked && before.depthM >= full - EPS) {
      if (moved > tickM + EPS) faults.push(`${at}: he covers ${moved} m in a tick in water ${before.depthM} deep; wading gives ${tickM}`);
      else if (moved > tickM - EPS) out.fullSpeedTicks += 1;
    }
    for (const e of stepped.events) {
      if (e.kind !== 'cue' || e.from !== steps.id) continue;
      // Water that stands at walk.build.wadeFullDepthM to within a rounding of the sum is the walk's to call: a
      // floor the layout puts exactly that deep comes out a hair under it (-1.2 less -1.4), and the step there is
      // a step on its floor. Deeper than that it is waded; shallower it is not.
      if (w.depthM >= full + EPS) {
        if (e.cue === wading) out.wadingCues += 1;
        else faults.push(`${at}: a step in water ${w.depthM} deep has the cue ${e.cue}, not ${wading}`);
      } else if (w.depthM <= full - EPS) {
        if (e.cue === wading) faults.push(`${at}: a step in water ${w.depthM} deep has the wading cue`);
      } else out.edgeCues.push(e.cue);
    }
  }
  out.state = state;
  return out;
}

/** The inputs of ticks in which he stands still with his eyes at a height over the floor. */
export function standing(world: World, headM: number, ticks: number): TickInputs[] {
  const still = stillInputs(world);
  return Array.from({ length: ticks }, () => ({ ...still, head: { ...still.head, p: [still.head.p[0], headM, still.head.p[2]] } }));
}

/** Broken copies of a folder's list, each with its sheet of water wrong in one way: `sheetFaults` finds a fault in every one. */
export function brokenSheets(list: DrawList): [string, DrawList][] {
  const change = (how: (sheet: BuiltWater) => DrawList): DrawList => list.flatMap((t) => (t.is === 'water' ? how(t) : [t]));
  return [
    ['no sheet', change(() => [])],
    ['two sheets', change((s) => [s, s])],
    ['lower', change((s) => [{ ...s, pose: { ...s.pose, p: [s.pose.p[0], s.pose.p[1] - 0.5, s.pose.p[2]] } }])],
    ['half as wide', change((s) => [{ ...s, shape: { ...s.shape, outline: s.shape.outline.map(([x, z]) => [x / 2, z] as const) } } as BuiltWater])],
    ['tilted', change((s) => [{ ...s, pose: { ...s.pose, q: [Math.sin(0.05), 0, 0, Math.cos(0.05)] } }])],
    ['of another part', change((s) => [{ ...s, part: `${s.part}-2` }])],
    ['the flag true', change((s) => [{ ...s, standIn: true } as unknown as BuiltWater])],
    ['handed as a stand-in', change((s) => [{ ...s, is: 'standin', standIn: true } as unknown as StandIn])],
  ];
}

/** A copy of a ground with every water of the walk half a metre lower. */
export const lowerWaters = (waters: Ground['waters']): Ground['waters'] => waters.map((w) => (w.shape.kind === 'box' ? { ...w, shape: { ...w.shape, centre: [w.shape.centre[0], w.shape.centre[1] - 0.5, w.shape.centre[2]] } } : w));

