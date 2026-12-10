// What every unit's test of src/scenes/ checks, written once (the far units' tests may use it as it stands).
// Everything is read by code: the layout, the config, the table, the drawing.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { faultsOf, standInsOf, type DrawList, type FolderDrawing, type Pose, type StandIn, type WaterShape } from '../../src/core/draw.ts';
import { Stream } from '../../src/core/random.ts';
import { foundPose, gripPoint } from '../../src/hands/places.ts';
import { areaOf, buildOf, partOf, roleOf } from '../../src/scenes/area.ts';
import { systems } from '../../src/scenes/systems.ts';
import type { TickEvent, TickInputs, Vec3, World, WorldState } from '../../src/walk/contract.ts';
import { headingOf, turned } from '../../src/walk/geometry.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeState, makeWorld, rideIn, setBackPresets, stepState, stillInputs } from '../../src/walk/state.ts';
import { startWalk, step } from '../../src/walk/step.ts';
import { allActs, allStates, outlineOf } from '../../src/walk/table.ts';
import type { ActRow, ToolRow, Walker } from '../../src/walk/types.ts';

export const ROOT = resolve(__dirname, '..', '..');
export const sources = readWalkSources(ROOT);
export const world: World = makeWorld(sources, systems);
export const SEED = sources.config.seed;

const drawings = import.meta.glob<{ drawing: FolderDrawing }>('../../src/scenes/*/draw.ts', { eager: true });

/** A thing the table has found in a unit: its row, the act that takes it for the first time, and where a hand grips it while it waits. */
export interface Found { tool: ToolRow; take: ActRow; at: Vec3 }

/**
 * The things that are found in a unit, by the table (the act that gives each for the first time starts from a
 * state of the unit) and by the hands' own measure of where each waits (src/hands/places.ts): the scenes keep
 * nothing of them.
 */
export function foundIn(unit: string): Found[] {
  const units = new Map(allStates(world.table).map((s) => [s.id, s.unit]));
  return world.table.tools.flatMap((tool) => {
    const take = allActs(world.table).find((a) => a.gives === tool.id);
    return take && units.get(take.from) === unit ? [{ tool, take, at: gripPoint(world, tool, foundPose(world, tool)) }] : [];
  });
}

/** The drawing of a unit's folder. */
export function drawingOf(unit: string): FolderDrawing {
  const path = Object.keys(drawings).find((p) => p.endsWith(`/${unit}/draw.ts`));
  if (!path) throw new Error(`no draw.ts of ${unit}`);
  return drawings[path].drawing;
}

/** What a unit draws as a state stands. */
export const drawn = (unit: string, state: WorldState): DrawList => drawingOf(unit).draw(state.slots[unit], state.tick, world);

/** The table's walker in a state, reached by the acts of the route's outline from the start. */
export function tableIn(stateId: string): Walker {
  let walker = startWalk(world.table, SEED).walker;
  if (walker.at === stateId) return walker;
  for (const input of outlineOf(world.table)) {
    const r = step(world.table, walker, input);
    if (!r.ok) throw new Error(`the outline stops at ${walker.at}: ${r.why}`);
    walker = r.walker;
    if (walker.at === stateId) return walker;
  }
  throw new Error(`the outline never stands in ${stateId}`);
}

/** The table's walker just before the outline of the route does an act (by the id of its row): what he holds is as that act needs it. */
export function tableBefore(actId: string): Walker {
  let walker = startWalk(world.table, SEED).walker;
  for (const input of outlineOf(world.table)) {
    const r = step(world.table, walker, input);
    if (!r.ok) throw new Error(`the outline stops at ${walker.at}: ${r.why}`);
    if (r.act === actId) return walker;
    walker = r.walker;
  }
  throw new Error(`the outline never does ${actId}`);
}

/** The states of a unit that the outline of the route stands in, in its order. */
export function statesOnTheWay(unit: string): string[] {
  const ids = new Set(allStates(world.table).filter((s) => s.unit === unit).map((s) => s.id));
  const out: string[] = [];
  let walker = startWalk(world.table, SEED).walker;
  if (ids.has(walker.at)) out.push(walker.at);
  for (const input of outlineOf(world.table)) {
    walker = step(world.table, walker, input).walker;
    if (ids.has(walker.at) && !out.includes(walker.at)) out.push(walker.at);
  }
  return out;
}

/** The whole state at a preset's place, with the table in a state of its own and every slot made to fit it. */
export function stateIn(preset: string, stateId: string | Walker, of: World = world): WorldState {
  const base = makeState(of, SEED, preset);
  const table = typeof stateId === 'string' ? tableIn(stateId) : stateId;
  // A preset whose walk begins with a ride (src/walk/state.ts, rideIn: the flat boat gliding in) makes the walker
  // on the floor that carries him. In any other state of the table that floor lies at its rest from the first
  // tick, so he stands where the ride sets him down.
  const walker = { ...(table.at === base.walker.table.at ? base.walker : carriedIn(of, preset, base)), table };
  const slots: WorldState['slots'] = {};
  for (const s of of.systems) slots[s.name] = s.make({ world: of, seed: SEED, preset, table, walker, stream: (part?: string) => new Stream(SEED, `${s.name}/test/${part ?? ''}`) });
  return { ...base, walker, slots };
}

const carried = new WeakMap<World, Map<string, WorldState['walker']>>();
/** The walker of a preset's state after its ride, standing still: as made, where nothing carries him. */
function carriedIn(of: World, preset: string, base: WorldState): WorldState['walker'] {
  let by = carried.get(of);
  if (!by) carried.set(of, (by = new Map()));
  let walker = by.get(preset);
  if (!walker) {
    // Only the walk's own ride counts: a floor that carries him at another preset (the boat of the escape) is that state's own.
    const rides = !setBackPresets(of).some((back) => back.name === preset) && rideIn(of.sources, preset) !== null;
    const moved = (a: WorldState, b: WorldState): boolean => a.walker.feet.some((v, i) => v !== b.walker.feet[i]);
    let [was, now] = [base, base];
    if (rides) do [was, now] = [now, stepState(of, now, stillInputs(of)).state]; while (moved(was, now));
    by.set(preset, (walker = now.walker));
  }
  return walker;
}

/** One tick with given inputs; the events are added to `events`. */
export function tick(state: WorldState, inputs: TickInputs, events: TickEvent[] = [], of: World = world): WorldState {
  const stepped = stepState(of, state, inputs);
  ticksOf.set(events, [...(ticksOf.get(events) ?? []), events.length]);
  events.push(...stepped.events);
  return stepped.state;
}

const turnTo = (from: number, to: number): number => ((((to - from) % 360) + 540) % 360) - 180;

/** Walks toward a point of the plan, a tick at a time, until the feet are within `nearM` of it or the ticks are over. */
export function walkTo(state: WorldState, target: readonly number[], options: { nearM?: number; maxTicks?: number; events?: TickEvent[]; of?: World } = {}): WorldState {
  const of = options.of ?? world;
  const nearM = options.nearM ?? 0.05;
  let now = state;
  for (let i = 0; i < (options.maxTicks ?? 6000); i++) {
    const dx = target[0] - now.walker.feet[0];
    const dz = target[2] - now.walker.feet[2];
    const far = Math.hypot(dx, dz);
    if (far <= nearM) return now;
    const stride = of.sources.config.walk.wadeSpeedMps * of.tickSeconds;
    const inputs: TickInputs = { ...stillInputs(of), turnDeg: turnTo(now.walker.rig.yawDeg, headingOf(dx, dz)), move: { forward: Math.min(1, far / stride), right: 0, run: false } };
    now = tick(now, inputs, options.events, of);
  }
  return now;
}

/** How far the feet are from a point, seen from above. */
export const farFrom = (state: WorldState, p: readonly number[]): number => Math.hypot(state.walker.feet[0] - p[0], state.walker.feet[2] - p[2]);

/** The inputs of a walker who stands still with a hand at a point of the world (the hand's pose is given in the rig's frame). */
export function handAt(state: WorldState, hand: 'main' | 'other', p: readonly number[], inputs: TickInputs = stillInputs(world)): TickInputs {
  const [x, z] = turned(p[0] - state.walker.rig.p[0], p[2] - state.walker.rig.p[2], -state.walker.rig.yawDeg);
  const at: Vec3 = [x, p[1] - state.walker.rig.p[1], z];
  return { ...inputs, hands: { ...inputs.hands, [hand]: { p: at, q: inputs.hands[hand].q } } };
}

const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;

/**
 * A built sheet of water, as the plan for the drawing contract words it (agent/core-state-report 271087dba,
 * plan-built-water.md, section 2): a thing that says `is: 'water'`, carries the flag `standIn: false` and lies as a
 * stand-in sheet lies (the same shape, the same pose). src/core/draw.ts does not hold the kind yet, so it is known
 * here by its data alone; once the contract holds it, this reads the contract's own `waterSheetsOf`.
 */
export interface BuiltSheet { is: 'water'; part: string; unit: string; standIn: false; piece?: string; shape: WaterShape; pose: Pose }

/** Every thing of a list that says it is a built sheet of water, whatever else it carries. */
export const builtSheetsOf = (list: readonly unknown[]): BuiltSheet[] => list.filter((thing): thing is BuiltSheet => typeof thing === 'object' && thing !== null && (thing as { is?: unknown }).is === 'water');

/**
 * The faults of a unit's drawing against the layout: every thing of its area, at its size and place, under its part id.
 * `list` is what the unit's test hands in: the stand-ins of the drawing and the layout's own stand-in of every part a
 * model stands for. The built sheets of water are taken here, from `drawnAs`: what the unit draws as it starts, or the
 * list a test names. A water of the layout is found once, as a stand-in sheet of `list` or as a built sheet of
 * `drawnAs`, and is held to the same sums in either kind; found in neither it is drawn 0 times, in both 2 times.
 */
export function layoutFaults(unit: string, list: DrawList, drawnAs: readonly unknown[] = drawn(unit, makeState(world, SEED, unit))): string[] {
  const faults = faultsOf(list, Object.keys(sources.config.units));
  const build = buildOf(sources, unit);
  const things = standInsOf(list);
  for (const thing of list) if (thing.is !== 'standin' || thing.unit !== unit || thing.standIn !== true) faults.push(`a thing of the list is no stand-in of ${unit}`);
  const sheets = builtSheetsOf(drawnAs);
  for (const sheet of sheets) {
    if (sheet.unit !== unit || sheet.standIn !== false) faults.push(`a built sheet of water of the drawing ("${String(sheet.part)}") is not one of ${unit} that carries the flag false`);
    if (sheet.shape?.kind !== 'water' || !Array.isArray(sheet.shape.outline) || !Array.isArray(sheet.pose?.p) || !Array.isArray(sheet.pose?.q)) faults.push(`a built sheet of water of the drawing ("${String(sheet.part)}") has not a water's shape and a pose`);
  }
  const whole = sheets.filter((sheet) => sheet.shape?.kind === 'water' && Array.isArray(sheet.shape.outline) && Array.isArray(sheet.pose?.p) && Array.isArray(sheet.pose?.q));
  // A thing a hand carries (a tool of the table, named among the unit's things by its id) is the hands' thing in
  // every state: src/hands/ draws it where it lies found, and no scene draws it (the lead's ruling 5, 4:00 AM MT).
  const carried = world.table.tools.map((t) => build.things[t.id]).filter((name) => name !== undefined);
  for (const solid of areaOf(sources, unit).solids) {
    if (build.others.includes(solid.name)) continue;
    if (carried.includes(solid.name)) {
      if (things.some((t) => t.part === partOf(unit, solid.name)) || sheets.some((t) => t.part === partOf(unit, solid.name))) faults.push(`"${solid.name}" is drawn, and it is the hands' to draw`);
      continue;
    }
    // A thing that moves and that the unit names as its own (its vines, its door) has no role among the still things.
    const role = solid.moves && Object.values(build.things).includes(solid.name) ? 'solids' : roleOf(sources, unit, solid.kind);
    const found = [...things, ...whole].filter((t) => t.part === partOf(unit, solid.name) && t.piece === undefined);
    if (role === 'notDrawn') { if (found.length) faults.push(`"${solid.name}" is drawn and its kind is not`); continue; }
    if (found.length !== 1) { faults.push(`"${solid.name}" is drawn ${found.length} times`); continue; }
    const [t] = found as [StandIn | BuiltSheet];
    const size = solid.size as number[];
    const turn = solid.turn_y_deg ?? 0;
    const half = (turn * Math.PI) / 360;
    if (!near(t.pose.q[1], Math.sin(half)) || !near(t.pose.q[3], Math.cos(half)) || !near(t.pose.q[0], 0) || !near(t.pose.q[2], 0)) faults.push(`"${solid.name}" is not turned as the layout turns it`);
    if (t.shape.kind === 'water') {
      const xs = t.shape.outline.map((p) => p[0]);
      const zs = t.shape.outline.map((p) => p[1]);
      if (role !== 'waters') faults.push(`"${solid.name}" is drawn as water and is none`);
      if (!near(Math.max(...xs) - Math.min(...xs), size[0]) || !near(Math.max(...zs) - Math.min(...zs), size[2]) || !near(Math.max(...xs) + Math.min(...xs), 0) || !near(Math.max(...zs) + Math.min(...zs), 0)) faults.push(`"${solid.name}" has not the layout's size`);
      if (!near(t.pose.p[0], solid.centre[0]) || !near(t.pose.p[1], solid.centre[1] + size[1] / 2) || !near(t.pose.p[2], solid.centre[2])) faults.push(`"${solid.name}" is not at the layout's place`);
      continue;
    }
    if (role === 'waters') faults.push(`"${solid.name}" is water and is not drawn as water`);
    if (t.shape.kind !== 'box' && t.shape.kind !== 'cylinder') { faults.push(`"${solid.name}" is neither a box nor a cylinder`); continue; }
    if ((solid.shape === 'cylinder') !== (t.shape.kind === 'cylinder') || (t.shape.kind === 'cylinder' && t.shape.axis !== (solid.axis ?? 'y'))) faults.push(`"${solid.name}" has not the layout's shape`);
    if (![0, 1, 2].every((k) => near(t.shape.kind === 'water' ? 0 : (t.shape as { size: Vec3 }).size[k], size[k]))) faults.push(`"${solid.name}" has not the layout's size`);
    if (![0, 1, 2].every((k) => near(t.pose.p[k], solid.centre[k]))) faults.push(`"${solid.name}" is not at the layout's place`);
  }
  return faults;
}

export interface PartsFile { unit: string; parts: { id: string; name: string; method: string; state: string; madeOf: { by: string; files: string[] }; ended?: { addendum: string; rule: number; commit: string } }[] }

/**
 * A part that an addendum of the manager's ended by name (kit/addenda, addendum 012, rule 7): its row stays in the
 * folder's list as it last stood and carries `ended` (the addendum, its rule, the commit at which the last of the
 * part left the drawing). The tools' check holds the mark; here the row is known by what it carries.
 */
const isEnded = (row: { ended?: unknown }): boolean => row.ended !== undefined && row.ended !== null;

/** A unit's parts.json as it lies in its folder. */
export const partsFileOf = (unit: string): PartsFile => JSON.parse(readFileSync(resolve(ROOT, 'src', 'scenes', unit, 'parts.json'), 'utf8')) as PartsFile;

/** The words the config gives a row whose part is built by code (tools.parts: madeBy and codeMade). */
export const builtByCode = (): { state: string; by: string } => {
  const parts = (sources.config as unknown as { tools: { parts: { madeBy: Record<string, string[]>; codeMade: string } } }).tools.parts;
  const state = Object.keys(parts.madeBy).find((word) => parts.madeBy[word].includes(parts.codeMade));
  if (state === undefined) throw new Error('tests/scenes/checks.ts: config tools.parts.madeBy names no state that code makes.');
  return { state, by: parts.codeMade };
};

/**
 * The faults of a unit's parts.json against the format, the kit's headings and what the unit draws. `file` is the
 * unit's own parts.json, or the copy a test names.
 *
 * For water the row's word is held against the kind drawn, both ways (the plan for a built sheet of water,
 * plan-built-water.md, section 5, view 5; the lead's ruling W3 of Dec 9): a row whose part the lists draw as a built
 * sheet (`builtSheetsOf`) must read built, by code; a row whose part they draw as a stand-in must read stand-in, as
 * every row did; a part drawn in both kinds, or as a sheet that says it is built and carries no flag false, is a
 * fault whatever its row reads; a row drawn in neither kind is "never drawn" as it was.
 */
export function partsFaults(unit: string, lists: readonly DrawList[], file: PartsFile = partsFileOf(unit)): string[] {
  const faults: string[] = [];
  const made = builtByCode();
  const sheets = lists.flatMap((list) => builtSheetsOf(list));
  const asBuilt = new Set(sheets.map((t) => t.part));
  const asStandIn = new Set(lists.flatMap((list) => standInsOf(list).map((t) => t.part)));
  const asGreySheet = new Set(lists.flatMap((list) => standInsOf(list).filter((t) => t.shape.kind === 'water').map((t) => t.part)));
  for (const part of new Set(sheets.filter((t) => (t as { standIn?: unknown }).standIn !== false).map((t) => t.part))) faults.push(`${part} is drawn as a sheet of water that says it is built and carries no flag false`);
  for (const part of asBuilt) if (asStandIn.has(part)) faults.push(`${part} is drawn as a built sheet of water and as a stand-in`);
  const headings = new Set([...readFileSync(resolve(ROOT, 'kit', '03-METHOD.md'), 'utf8').matchAll(/^#{2,3} (.+)$/gm)].map((m) => m[1].trim()));
  if (file.unit !== unit) faults.push(`its unit is ${file.unit}`);
  const ids = file.parts.map((p) => p.id);
  if (new Set(ids).size !== ids.length) faults.push('an id stands twice');
  for (const p of file.parts) {
    if (/\s/.test(p.id) || !p.id.startsWith(`${unit}.`)) faults.push(`the id "${p.id}" has a space or is not the unit's`);
    if (!headings.has(p.method)) faults.push(`${p.id}: "${p.method}" is no heading of kit/03-METHOD.md`);
    // An ended row stays as it last stood, whatever it was then: it is not asked to be a stand-in.
    // A row whose part is drawn as a built sheet of water, and nowhere as a stand-in, is asked to read built, by
    // code; every other row is asked to be a stand-in, as it was.
    const builtAlone = asBuilt.has(p.id) && !asStandIn.has(p.id);
    if (!isEnded(p) && !builtAlone && (p.state !== 'stand-in' || p.madeOf.by !== 'stand-in')) faults.push(`${p.id} is not a stand-in`);
    if (!isEnded(p) && asBuilt.has(p.id) && (p.state !== made.state || p.madeOf.by !== made.by)) faults.push(`${p.id} is drawn as a built sheet of water and its row reads "${p.state}", made by "${p.madeOf.by}", not "${made.state}", made by "${made.by}"`);
    if (!isEnded(p) && asGreySheet.has(p.id) && (p.state !== 'stand-in' || p.madeOf.by !== 'stand-in')) faults.push(`${p.id} is drawn as a stand-in sheet of water and its row reads "${p.state}", made by "${p.madeOf.by}"`);
    if (p.madeOf.files.length === 0 || !p.madeOf.files.every((f) => existsSync(resolve(ROOT, f)))) faults.push(`${p.id}: a file it is made of is not there`);
    if (!p.name) faults.push(`${p.id} has no name`);
  }
  const drawnParts = new Set([...asStandIn, ...asBuilt]);
  // Turned round for an ended row: nothing draws an ended part, and one that is drawn is the fault.
  const ended = new Set(file.parts.filter(isEnded).map((p) => p.id));
  for (const id of ids) {
    if (ended.has(id)) { if (drawnParts.has(id)) faults.push(`${id} is ended in parts.json and is drawn`); }
    else if (!drawnParts.has(id)) faults.push(`${id} is in parts.json and is never drawn`);
  }
  for (const part of drawnParts) if (!ids.includes(part)) faults.push(`${part} is drawn and is not in parts.json`);
  return faults;
}

const ticksOf = new WeakMap<TickEvent[], number[]>();

/**
 * The acts of the table that a list of events reports, by the id of their rows: one for each act in each tick
 * (an act hands on several events under its id; the ticks are kept as `tick` below adds them). An act that is
 * refused is not among them: `refusedIn` has those.
 */
export function actsIn(events: TickEvent[]): string[] {
  const starts = ticksOf.get(events) ?? [0];
  const out: string[] = [];
  starts.forEach((from, i) => {
    const seen = new Set<string>();
    for (const e of events.slice(from, starts[i + 1] ?? events.length)) if (e.kind === 'table' && e.act !== undefined && !seen.has(e.act)) { seen.add(e.act); out.push(e.act); }
  });
  return out;
}

/** The acts that were asked of the table and refused. */
export const refusedIn = (events: readonly TickEvent[]): TickEvent[] => events.filter((e) => e.kind === 'refused');

// ---- The vines that are cut (src/scenes/cut.ts) ----
import { cutBuildOf, cutRow, fallTicks, type CutSlot } from '../../src/scenes/cut.ts';
import { reachAt } from '../../src/scenes/reach.ts';
import { shapeOf, thingOf } from '../../src/scenes/area.ts';
import { movingOf } from '../../src/walk/state.ts';

/** Every state the outline of the route stands in, in its order. */
export function wayStates(): string[] {
  const out: string[] = [];
  let walker = startWalk(world.table, SEED).walker;
  out.push(walker.at);
  for (const input of outlineOf(world.table)) {
    walker = step(world.table, walker, input).walker;
    if (!out.includes(walker.at)) out.push(walker.at);
  }
  return out;
}

/**
 * The faults of a unit's vines against the table, at every state the route stands in: whole, solid, within reach
 * and drawn as the layout's one box in every state before the cut; cut, no solid, out of reach and drawn in
 * pieces in every state from the cut on. `slotOf` gives the vines' part of the unit's slot. `drawnRight`, where a
 * unit hands it in, judges the drawn things of the vines in place of the box and its pieces.
 */
export function cutFaults(unit: string, slotOf: (slot: unknown) => CutSlot, drawnRight?: (things: DrawList, cut: boolean) => boolean): string[] {
  const faults: string[] = [];
  const { row } = cutRow(world, unit);
  const way = wayStates();
  const from = way.indexOf(row.to);
  if (from < 0) return [`the route never stands in ${row.to}`];
  const vines = thingOf(sources, unit, 'cut');
  const part = partOf(unit, vines.name);
  way.forEach((stateId, i) => {
    const state = stateIn(unit, stateId);
    const wanted = i >= from;
    const slot = slotOf(state.slots[unit]);
    if (slot.cut !== wanted) faults.push(`${stateId}: the slot says cut is ${slot.cut}`);
    const solid = movingOf(world, state).filter((m) => m.system === unit).flatMap((m) => m.moving.shapes).filter((s) => s.id === part && s.solid);
    if ((solid.length === 1) === wanted) faults.push(`${stateId}: ${solid.length} solid shapes of the vines`);
    if (solid.length === 1 && JSON.stringify(solid[0].shape) !== JSON.stringify(shapeOf(vines))) faults.push(`${stateId}: the solid is not the layout's box`);
    const reach = reachAt(world, state).filter((r) => r.unit === unit && r.part === part);
    if ((reach.length === 1) === wanted) faults.push(`${stateId}: ${reach.length} reach shapes of the vines`);
    // A unit whose vines are a built model says itself how they are drawn before the cut and from it on.
    if (drawnRight) {
      if (!drawnRight(drawn(unit, state).filter((t) => (t as { part?: string }).part === part), wanted)) faults.push(`${stateId}: the vines are not drawn as the state says`);
      return;
    }
    const things = standInsOf(drawn(unit, state)).filter((t) => t.part === part);
    const whole = things.length === 1 && things[0].piece === undefined;
    const pieces = things.length === cutBuildOf(sources, unit).pieces && things.every((t) => t.piece !== undefined);
    if (wanted ? !pieces : !whole) faults.push(`${stateId}: the vines are drawn as ${things.length} things`);
    // Fallen: every piece lies no higher than the vines stood.
    if (wanted && !things.every((t) => t.pose.p[1] < vines.centre[1])) faults.push(`${stateId}: a cut piece has not fallen`);
  });
  return faults;
}

/** Swings of a hand through a unit's vines, from a state: each swing is a fast move within reach and a tick of rest. */
export function swing(state: WorldState, unit: string, hand: 'main' | 'other', swings: number, events: TickEvent[] = []): WorldState {
  const c = thingOf(sources, unit, 'cut').centre;
  const ends: Vec3[] = [[c[0] - 0.3, c[1] - 0.2, c[2] + 0.3], [c[0] + 0.3, c[1] - 0.6, c[2] + 0.3]];
  let now = state;
  for (let i = 0; i < swings; i++) {
    now = tick(now, handAt(now, hand, ends[i % 2]), events);
    now = tick(now, handAt(now, hand, ends[i % 2]), events);
  }
  return now;
}

/** The hand the config gives the blade of a unit's cut. */
export function bladeHand(unit: string): 'main' | 'other' {
  const tool = cutRow(world, unit).row.needs?.inHand?.[0] as string;
  return sources.config.hands.items[tool].hand as 'main' | 'other';
}

export { fallTicks };

/**
 * The faults of the floors along path points: from a state, the walker is steered to each point in turn, and at
 * each one the feet are at the point and no further from its height than a step's rise.
 */
export function pathFaults(state: WorldState, points: readonly (readonly number[])[], events: TickEvent[] = []): string[] {
  const faults: string[] = [];
  const rise = sources.config.walk.build.stepRiseM;
  let now = state;
  for (const p of points) {
    now = walkTo(now, p, { events });
    if (farFrom(now, p) > 0.06) faults.push(`the walker does not reach ${p.join(', ')}: he stands at ${now.walker.feet.map((v) => v.toFixed(2)).join(', ')}`);
    else if (Math.abs(now.walker.feet[1] - p[1]) > rise + 1e-9) faults.push(`at ${p.join(', ')} the feet are at the height ${now.walker.feet[1].toFixed(3)}`);
  }
  return faults;
}

/** The path points of a unit's area. */
export const pathOf = (unit: string): number[][] => areaOf(sources, unit).path.map((at) => at.p);

/** The last state of a unit that the route stands in. */
export const lastStateOf = (unit: string): string => statesOnTheWay(unit).slice(-1)[0];
