// What the tests of the six folders of the far half hold, as functions that say in words what is wrong: a test
// asks for no fault of the folder's own drawing and ground, and for a fault of a broken copy of each. Used by
// tests only; the page never loads this file.
import { faultsOf, standInsOf, type DrawList, type StandIn } from '../../core/draw.ts';
import type { Ground, HandName, MovingShape, Shape, System, TickInputs, Vec3, World, WorldState } from '../../walk/contract.ts';
import { inside, topOf } from '../../walk/geometry.ts';
import { INPUT_LIST_FORMAT } from '../../walk/inputs.ts';
import { playList } from '../../walk/play.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { floorAt, makeState, makeWorld, slotOf, stepState, stillInputs } from '../../walk/state.ts';
import { actsFrom } from '../../walk/step.ts';
import { allActs } from '../../walk/table.ts';
import type { ActRow } from '../../walk/types.ts';
import { carriedOf, heldOf, takesOf, wallParts, type GoneSlot } from './takes.ts';
import { idleSystem } from '../../walk/testworld.ts';
import { actsOn, areaOf, farBuild, FLOOR_KINDS, groundOf, holds, joinsOf, partRows, poseOf, routeAreas, shapeOf, slotAt, statesOf, thingsOf, walkShape, wayOf, wayTo, type FarArea, type Mechanism, type OwnPart, type Reach } from './blockout.ts';
import { BY_WALKER, TOOL_IN_HAND, TOOL_RIDES } from './words.ts';

const EPS = 1e-9;
const same = (a: readonly number[], b: readonly number[]): boolean => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) <= EPS);

/** The units of the far half, in route order: the folders this builder owns. */
export const FAR_UNITS = (sources: WalkSources): string[] => {
  const all = Object.keys(sources.config.units);
  const areas = routeAreas(sources);
  const from = areas.findIndex((a) => a.solids.some((s) => s.moves && s.travel !== undefined && s.length !== undefined));
  return areas.slice(from).map((a) => a.unit).filter((u) => all.includes(u));
};

/** What a thing the state moves is drawn as, in the place of the layout's rest: its sizes and its place. */
/** Where a state has a thing, and its sizes there as a box; `asLaid` for a thing that keeps the layout's own shape and only stands elsewhere. */
export interface Moved { size: readonly number[]; p: readonly number[]; asLaid?: boolean }

/**
 * Every thing world/layout.json names for the unit is drawn once, at its size and place (or where `moved` says
 * the state has it; `gone` names the parts the state has taken away), and the list has no fault of the contract.
 */
export function drawnFaults(sources: WalkSources, unit: string, list: DrawList, moved: Record<string, Moved> = {}, gone: readonly string[] = [], own: readonly string[] = []): string[] {
  const faults = [...faultsOf(list, Object.keys(sources.config.units))];
  const standIns = standInsOf(list);
  for (const s of standIns) if (s.unit !== unit) faults.push(`${s.part}: its unit is ${s.unit}, not ${unit}`);
  // A part of the unit's own (`own`) is no thing of the layout: the unit's test holds where it stands.
  const known = new Set<string>(own);
  for (const thing of thingsOf(sources, unit)) {
    known.add(thing.part);
    const drawn = standIns.filter((s) => s.part === thing.part);
    if (gone.includes(thing.part)) { if (drawn.length > 0) faults.push(`${thing.part}: it is gone and is drawn`); continue; }
    if (drawn.length !== 1) { faults.push(`${thing.part}: drawn ${drawn.length} times`); continue; }
    const s: StandIn = drawn[0];
    const want = shapeOf(thing.solid);
    const at = moved[thing.part];
    const p = at ? at.p : poseOf(thing.solid).p;
    if (!same(s.pose.p, p)) faults.push(`${thing.part}: it stands at ${s.pose.p.join(', ')}, not at ${p.join(', ')}`);
    if (at && !at.asLaid && want.kind !== 'water') {
      if (s.shape.kind !== 'box' || !same(s.shape.size, at.size)) faults.push(`${thing.part}: its sizes are not ${at.size.join(', ')}`);
      continue;
    }
    if (!same(s.pose.q, poseOf(thing.solid).q)) faults.push(`${thing.part}: its turn is not the layout's`);
    if (s.shape.kind !== want.kind) { faults.push(`${thing.part}: it is a ${s.shape.kind}, not a ${want.kind}`); continue; }
    if ((s.shape.kind === 'box' || s.shape.kind === 'cylinder') && (want.kind === 'box' || want.kind === 'cylinder')) {
      if (!same(s.shape.size, want.size)) faults.push(`${thing.part}: its sizes are ${s.shape.size.join(', ')}, not ${want.size.join(', ')}`);
      if (s.shape.kind === 'cylinder' && want.kind === 'cylinder' && s.shape.axis !== want.axis) faults.push(`${thing.part}: its axis is ${s.shape.axis}, not ${want.axis}`);
    }
    if (s.shape.kind === 'water' && want.kind === 'water') {
      if (s.shape.depthM !== want.depthM || s.shape['outline'].length !== want['outline'].length || !s.shape['outline'].every((q, i) => same(q, want['outline'][i]))) faults.push(`${thing.part}: its sheet of water is not the layout's`);
    }
  }
  for (const join of joinsOf(sources, unit)) {
    known.add(join.part);
    const drawn = standIns.filter((s) => s.part === join.part);
    if (drawn.length !== 1) faults.push(`${join.part}: drawn ${drawn.length} times`);
    else if (join.shape.kind === 'box' && (!same(drawn[0].pose.p, join.shape.centre) || drawn[0].shape.kind !== 'box' || !same(drawn[0].shape.size, join.shape.size))) faults.push(`${join.part}: it is not drawn where the floor is`);
  }
  for (const s of standIns) if (!known.has(s.part)) faults.push(`${s.part}: it is drawn and is no thing of the layout for ${unit}`);
  return faults;
}

/** The floors of an area as the layout lists them: what stands in for a neighbour's ground in a test. */
function layoutFloors(area: FarArea): Ground {
  const floors = area.solids.filter((s) => FLOOR_KINDS.includes(s.kind) && !s.moves && s.size !== undefined).map((s) => ({ id: `${area.id}/${s.name}`, shape: walkShape(s) }));
  return { floors, solids: [], waters: [], places: [] };
}

/**
 * A world of grounds only, for the test of a unit's floors: the unit's own ground (`ground`, without the places of
 * the table, so that nothing but the floors and the solids is asked), and the floors of the areas its doors lead to.
 */
export function floorWorld(sources: WalkSources, unit: string, ground: Ground = groundOf(sources, unit, [])): World {
  const area = areaOf(sources, unit);
  const others = [...new Set((area.doors ?? []).map((d) => d.to_unit).filter((u) => u !== unit))];
  const far = FAR_UNITS(sources);
  const systems: System[] = [idleSystem(unit, { ...ground, places: [] })];
  for (const other of others) {
    const there = routeAreas(sources).find((a) => a.unit === other);
    if (!there) continue;
    systems.push(idleSystem(other, far.includes(other) ? { ...groundOf(sources, other, []), places: [] } : layoutFloors(there)));
  }
  return makeWorld(sources, systems);
}

/**
 * The floors hold the walker along the unit's way, from where it is entered to where it is left: he is placed at
 * the first point of its path, walks to the point he came in by, and then to every point of the way in order.
 * A step that stops short, or a floor that is more than a step from the height the layout gives a point, is a fault.
 */
export function walkFaults(sources: WalkSources, unit: string, world: World = floorWorld(sources, unit)): string[] {
  const faults: string[] = [];
  const rise = sources.config.walk.build.stepRiseM;
  const area = areaOf(sources, unit);
  const own = area.path.map((x) => x.p);
  const way = wayOf(sources, unit).filter((p) => floorAt(world.ground, p[0], p[2]) !== null || own.some((o) => same(o, p)));
  for (const p of own) {
    const top = floorAt(world.ground, p[0], p[2]);
    if (top === null) faults.push(`no floor lies under the path point ${p.join(', ')}`);
    else if (Math.abs(top - p[1]) > rise + EPS) faults.push(`the floor under the path point ${p.join(', ')} is at ${top}`);
  }
  if (faults.length > 0) return faults;
  const entered = way[0];
  const points: Vec3[] = same(entered, own[0]) ? way.slice(1) : [entered, ...way.slice(1)];
  const played = playList(world, { format: INPUT_LIST_FORMAT, preset: unit, steps: points.map((p) => ({ do: 'walk to' as const, p: [p[0], p[2]] as [number, number] })) });
  played.steps.forEach((step, i) => { if (step.end !== 'done') faults.push(`the walk to ${points[i].join(', ')} ended "${step.end}"`); });
  const last = points[points.length - 1];
  const feet = played.state.walker.feet;
  if (Math.hypot(feet[0] - last[0], feet[2] - last[2]) > sources.config.walk.bodyWidthM) faults.push(`the walker ends at ${feet.join(', ')}, not at ${last.join(', ')}`);
  return faults;
}

/** A ground with one floor taken away: the one under a point of the plan. The broken copy for the test of the floors. */
export function withoutFloorAt(ground: Ground, x: number, z: number): Ground {
  const under = ground.floors.filter((f) => inside(f.shape, x, z)).sort((a, b) => topOf(b.shape) - topOf(a.shape))[0];
  return { ...ground, floors: ground.floors.filter((f) => f !== under) };
}

/** The same part, tick and world give the same list, twice over and after another tick was drawn between. */
export function frameFaults(draw: (tick: number) => DrawList, ticks: readonly number[]): string[] {
  const faults: string[] = [];
  for (const tick of ticks) {
    const first = JSON.stringify(draw(tick));
    draw(tick + 1);
    if (JSON.stringify(draw(tick)) !== first) faults.push(`tick ${tick} drew two different frames`);
  }
  return faults;
}

/** The folder's parts.json is the list of what its draw.ts draws: the same ids, each row a stand-in in the form of the tools. */
export function partsFaults(sources: WalkSources, unit: string, file: unknown, list: DrawList, own: readonly OwnPart[] = [], others: readonly string[] = []): string[] {
  const faults: string[] = [];
  const want = partRows(sources, unit, own, others);
  if (JSON.stringify(file) !== JSON.stringify(want)) faults.push('parts.json is not the list the layout gives');
  const rows = (file as { parts?: { id: string }[] }).parts ?? [];
  const drawn = new Set(standInsOf(list).map((s) => s.part));
  for (const row of rows) if (!drawn.has(row.id) && !own.some((o) => o.part === row.id)) faults.push(`${row.id}: a row of parts.json that draw.ts does not draw at rest`);
  for (const part of drawn) if (!rows.some((r) => r.id === part)) faults.push(`${part}: drawn, and no row of parts.json`);
  if (new Set(rows.map((r) => r.id)).size !== rows.length) faults.push('an id stands twice in parts.json');
  for (const row of rows) if (/\s/.test(row.id)) faults.push(`${row.id}: a space in an id`);
  return faults;
}

/**
 * A folder's parts.json names for each thing of the layout the heading under which it is made to act
 * (kit/03-METHOD.md, The parts register and fallback chain; ruled by the lead, Dec 3, 2026, 1:09 PM MT): `rule`
 * gives the heading of a part, and a row that names another is a fault.
 */
export function methodFaults(sources: WalkSources, unit: string, file: unknown, rule: (part: string) => string): string[] {
  const rows = (file as { parts?: { id: string; method: string }[] }).parts ?? [];
  const faults: string[] = [];
  for (const thing of thingsOf(sources, unit)) {
    const row = rows.find((r) => r.id === thing.part);
    if (row && row.method !== rule(thing.part)) faults.push(`${row.id}: its row names "${row.method}", and it is made to act under "${rule(thing.part)}"`);
  }
  return faults;
}

/** A list with one thing moved by a metre: the broken copy for the test of sizes and places. */
export function withOneMoved(list: DrawList, part: string): DrawList {
  return list.map((t) => (t.is === 'standin' && t.part === part ? { ...t, pose: { ...t.pose, p: [t.pose.p[0] + 1, t.pose.p[1], t.pose.p[2]] as Vec3 } } : t));
}

/** True where two shapes of the walk are the same. */
export const sameShape = (a: Shape, b: Shape): boolean => JSON.stringify(a) === JSON.stringify(b);

/** The inputs of a tick with a hand brought to a point of the world, for a walker who stands as the state has him. */
export function withHandAt<I extends { hands: Record<string, { p: number[]; q: number[] }> }>(inputs: I, rig: { p: readonly number[]; yawDeg: number }, hand: string, p: readonly number[]): I {
  const rad = (-rig.yawDeg * Math.PI) / 180;
  const [dx, dz] = [p[0] - rig.p[0], p[2] - rig.p[2]];
  // The turn of the walk's frame: at 90 degrees a thing faces -x, so a point of the world turns back by the rig's heading.
  const local = [dx * Math.cos(rad) + dz * Math.sin(rad), p[1] - rig.p[1], -dx * Math.sin(rad) + dz * Math.cos(rad)];
  return { ...inputs, hands: { ...inputs.hands, [hand]: { ...inputs.hands[hand], p: local } } };
}

// THE TAKES AND THEIR REPORT, for the units of plain mechanisms (./takes.ts) and for any unit with reach shapes.

/**
 * The takes of a unit at every state of the table that can name them (the states of its own area, and those of
 * the last area, where what was cut stays cut): a thing whose act lies on the walker's way to the state is neither
 * drawn nor in the walk, every other thing is drawn at its size and place, and one that can be taken away stops the body.
 * `ownParts` are the parts the unit draws of its own in every state, which are no things of the layout.
 */
export function takeFaults(sources: WalkSources, world: World, unit: string, mech: Mechanism<GoneSlot>, drawAt: (slot: GoneSlot) => DrawList, movingAt: (slot: GoneSlot) => MovingShape[], ownParts: readonly string[] = []): string[] {
  const faults: string[] = [];
  const seed = sources.config.seed;
  const takes = takesOf(sources, world.table, unit).filter((t) => t.gone);
  if (takes.length === 0) faults.push(`no act of the table takes a thing of ${unit} away`);
  // What the hands carry off is the hands' to draw in every state: the unit draws none of it, and it stops nobody's body either way.
  const carried = carriedOf(sources, world.table, unit);
  const own = statesOf(world.table, sources, unit);
  const atTheEnd = world.table.areas[world.table.areas.length - 1].states;
  let most = 0;
  for (const state of own.concat(atTheEnd)) {
    const way = wayTo(world.table, seed, state.id);
    const cut = takes.concat(carried).filter((t) => way.some((r) => r.area === areaOf(sources, unit).id && actsOn(r, t.verb, t.thing))).flatMap((t) => t.parts.map((p) => p.part));
    most = Math.max(most, cut.length);
    // What is cut into and held in the way (takes.ts, `heldOf`) stands until the table has stood where the fight is over.
    const held = heldOf(sources, world.table, unit);
    const over = held.until.includes(state.id) || way.some((r) => held.until.includes(r.from));
    const gone = cut.filter((id) => over || !held.parts.includes(id));
    const slot = slotAt(mech, world, seed, state.id);
    const list = drawAt(slot);
    const hands = carried.flatMap((t) => t.parts.map((p) => p.part));
    for (const fault of drawnFaults(sources, unit, list, {}, [...new Set([...gone, ...hands])], [...wallParts(world, unit).map((wall) => wall.own.part), ...ownParts])) faults.push(`${state.id}: ${fault}`);
    const drawn = new Set(standInsOf(list).map((s) => s.part));
    const solid = new Set(movingAt(slot).filter((m) => m.solid).map((m) => m.id));
    for (const take of takes.concat(carried)) for (const part of take.parts) {
      const away = gone.includes(part.part);
      if (carried.includes(take)) { if (drawn.has(part.part)) faults.push(`${state.id}: "${part.name}" is drawn, and it is the hands' to draw`); }
      else if (drawn.has(part.part) === away) faults.push(`${state.id}: "${part.name}" is ${away ? 'still drawn' : 'not drawn'}`);
      if (!carried.includes(take) && solid.has(part.name) === away) faults.push(`${state.id}: "${part.name}" ${away ? 'still stops the body' : 'does not stop the body'}`);
    }
  }
  if (most !== takes.concat(carried).flatMap((t) => t.parts).length) faults.push(`at no state of the table is every thing of ${unit} that can be taken away gone`);
  return faults;
}


/**
 * Where a test stands the walker for a state of the table: at the first point of the layout's path of the area that
 * lies in no place a going of this state leads to by his feet, so that the walk takes no step of its own. Where that point lies
 * in no place of a state of the unit (`unit`: their ids; the stair down to the flooded room), he stands at the
 * first such point in a place of the state itself, or else of a state of the unit, where there is one, so that he
 * stands in the room the table speaks of.
 */
export function standOf(world: World, area: { path: readonly { p: readonly number[] }[] }, at: string, unit: readonly string[]): readonly number[] | undefined {
  // A going that the walker's eyes tell against the water (types.ts, ActRow.head) leads to no other place: both states are one.
  const leads = actsFrom(world.table, at).filter((r) => r.by === BY_WALKER && r.thing === undefined && r.head === undefined).map((r) => r.to);
  const within = (states: (state: string) => boolean, p: readonly number[]): boolean => world.ground.places.some((pl) => states(pl.state) && inside(pl.shape, p[0], p[2]));
  const free = area.path.map((x) => x.p).filter((p) => !within((state) => leads.includes(state), p));
  const ofUnit = (state: string): boolean => unit.includes(state);
  if (free.length === 0 || within(ofUnit, free[0])) return free[0];
  return free.find((p) => within((state) => state === at, p)) ?? free.find((p) => within(ofUnit, p)) ?? free[0];
}
/**
 * Every point of the path at which a test stands the walker for a state of the table: the one `standOf` gives, and
 * after it every other point of the path that lies in a place of the state itself and in no place a going of the
 * state leads to (the stop before a thing to cut, a body's width from it).
 */
export function standsOf(world: World, area: { path: readonly { p: readonly number[] }[] }, at: string, unit: readonly string[]): (readonly number[])[] {
  const first = standOf(world, area, at, unit);
  if (!first) return [];
  const leads = actsFrom(world.table, at).filter((r) => r.by === BY_WALKER && r.thing === undefined && r.head === undefined).map((r) => r.to);
  const within = (states: (state: string) => boolean, p: readonly number[]): boolean => world.ground.places.some((pl) => states(pl.state) && inside(pl.shape, p[0], p[2]));
  const more = area.path.map((x) => x.p).filter((p) => p !== first && !within((state) => leads.includes(state), p) && within((state) => state === at, p));
  return [first, ...more.filter((p, i) => more.findIndex((q) => q.every((v, k) => v === p[k])) === i && !p.every((v, k) => v === first[k]))];
}
/** A hand's point drawn back from a thing: a body's width behind where he stands, away from the thing, at the hand's own height. */
export function drawnBack(sources: WalkSources, stand: readonly number[], thing: readonly number[], hand: readonly number[]): number[] {
  const [dx, dz] = [stand[0] - thing[0], stand[2] - thing[2]];
  const far = Math.hypot(dx, dz);
  const by = sources.config.walk.bodyWidthM as number;
  return far === 0 ? [stand[0], hand[1], stand[2]] : [stand[0] + (dx / far) * by, hand[1], stand[2] + (dz / far) * by];
}
/**
 * The report of a unit's acts, at every state of the table that names one: the walker stands in the area with no
 * tool in his hand, then the hand that holds the row's tool comes into the reach shape (or a hand closes in it),
 * and the table must hear that act once and no other act on a thing. A row of the state on a thing that is another
 * folder's (a creature, a thing the hands carry) must not be heard at all, with every tool at the thing and a hand closed.
 */
/** `handStays` is the check as it stood before: the hand is not drawn back where it rests in the shape (a broken copy, for the tests). */
export function reportFaults<S>(sources: WalkSources, sys: System<S>, unit: string, reachesOf: (slot: S, world: World) => Reach[], foreign: (row: ActRow) => boolean, handStays = false): string[] {
  const faults: string[] = [];
  const w = makeWorld(sources, [sys as System]);
  const seed = sources.config.seed;
  const area = areaOf(sources, unit);
  const rowsById = new Map(allActs(w.table).map((r) => [r.id, r]));
  const hands = Object.keys(stillInputs(w).hands) as HandName[];
  let heard = 0;
  for (const at of statesOf(w.table, sources, unit)) {
    const rows = actsFrom(w.table, at.id).filter((r) => r.by === BY_WALKER && r.thing !== undefined);
    if (rows.length === 0) continue;
    const stands = standsOf(w, area, at.id, statesOf(w.table, sources, unit).map((state) => state.id));
    if (stands.length === 0) { faults.push(`${at.id}: no point of the path lies outside the places its goings lead to`); continue; }
    for (const stand of stands) {
    const base = makeState(w, seed, unit);
    // A thing an act of this state gives the walker lies where it is found; every other tool rides or is in a hand.
    const found = actsFrom(w.table, at.id).map((r) => r.gives);
    const tools = (place: (tool: string) => string) => Object.fromEntries(Object.keys(base.walker.table.tools).map((t) => [t, found.includes(t) ? 'found' : place(t)]));
    const placed = { ...base, walker: { ...base.walker, rig: { ...base.walker.rig, p: [...stand] }, feet: [...stand], table: { ...base.walker.table, at: at.id, tools: tools(() => 'rides') } } } as WorldState;
    // He rests standing. Where the state does not hold him so and he stands in water, it is a state under the water
    // (the walk tells it by his eyes against the surface): he rests with his eyes down the water at his feet
    // by the share the config gives (`units.logrun.build.restEyesDepthShare`).
    let rest = stillInputs(w);
    let rested = stepState(w, placed, rest).state;
    if (rested.walker.table.at !== at.id && rested.walker.depthM > 0) {
      rest = { ...rest, head: { ...rest.head, p: [rest.head.p[0], rested.walker.depthM * farBuild(w.sources).restEyesDepthShare, rest.head.p[2]] } };
      rested = stepState(w, placed, rest).state;
    }
    if (rested.walker.table.at !== at.id) { faults.push(`${at.id}: the walker at rest left the state for ${rested.walker.table.at}`); continue; }
    // `first`, where given, is what the first tick is stepped with, before the ticks with `inputs`.
    const thingActs = (state: WorldState, inputs: TickInputs, ticks: number, first?: TickInputs): string[] => {
      const acts: string[] = [];
      let s = state;
      for (let i = first ? -1 : 0; i < ticks; i += 1) {
        const stepped = stepState(w, s, i < 0 ? first! : inputs);
        s = stepped.state;
        // One act of the table gives several events of a tick (the going, each mechanism it sets off): it is counted once a tick.
        // Only the acts on a thing are a folder's to report.
        const ofTick = new Set<string>();
        for (const e of stepped.events) if (e.kind === 'table' && e.act !== undefined && rowsById.get(e.act)?.thing !== undefined) ofTick.add(e.act);
        acts.push(...ofTick);
      }
      return acts;
    };
    const reaches = reachesOf(slotOf<S>(rested, unit), w);
    for (const row of rows) {
      const tool = row.needs?.inHand?.[0];
      const inHand = { ...rested, walker: { ...rested.walker, table: { ...rested.walker.table, tools: tools((t) => (tool === undefined || t === tool ? TOOL_IN_HAND : TOOL_RIDES)) } } } as WorldState;
      const reach = reaches.find((r) => r.verb === row.verb && r.thing === row.thing);
      if (foreign(row)) {
        if (reach) faults.push(`${at.id}: a reach shape stands for "${row.verb} ${row.thing}", which is another folder's to report`);
        const named = area.solids.filter((s) => s.size !== undefined && row.thing!.toLowerCase().split(/[^a-z0-9]+/).every((word) => s.name.toLowerCase().split(/[^a-z0-9]+/).includes(word)));
        for (const solid of named) for (const hand of hands) {
          const inputs = withHandAt(rest, rested.walker.rig, hand, solid.centre);
          const acts = thingActs(inHand, { ...inputs, grip: { ...inputs.grip, [hand]: true } }, 3);
          if (acts.length > 0) faults.push(`${at.id}: "${row.verb} ${row.thing}" is another folder's, and ${unit} reported ${acts.join(', ')}`);
        }
        continue;
      }
      if (!reach) { faults.push(`${at.id}: no reach shape stands for "${row.verb} ${row.thing}"`); continue; }
      const configHand = tool === undefined ? undefined : sources.config.hands.items[tool]?.hand;
      const hand = hands.find((h) => h === configHand) ?? hands[0];
      const inputs = withHandAt(rest, rested.walker.rig, hand, reach.shape.centre);
      // A tool's act counts as the hand comes into the shape. Where he stands so near that the hand at rest is in
      // it already (the stop of the path before the thin roots), the hand is drawn back out of it first.
      let first: TickInputs | undefined;
      if (!handStays && reach.by === 'tool' && holds(reach.shape, rested.walker.hands[hand].p)) {
        const back = drawnBack(sources, stand, reach.shape.centre, rested.walker.hands[hand].p);
        if (holds(reach.shape, back)) { faults.push(`${at.id}, standing at (${stand.join(', ')}): the hand cannot be drawn back out of the shape of "${row.verb} ${row.thing}"`); continue; }
        first = withHandAt(rest, rested.walker.rig, hand, back);
      }
      const acts = thingActs(inHand, reach.by === 'grip' ? { ...inputs, grip: { ...inputs.grip, [hand]: true } } : inputs, 4, first);
      if (acts.length !== 1 || acts[0] !== row.id) faults.push(`${at.id}, standing at (${stand.join(', ')}): "${row.verb} ${row.thing}" was to be reported once, and the table heard [${acts.join(', ')}]`);
      else heard += 1;
    }
    }
  }
  if (heard === 0) faults.push(`no act of ${unit} was heard at any state`);
  return faults;
}
