// What the tests of the escape's cues at events share (the lead's orders EC-1, EC-2 and EC-3 of Dec 14, 2026):
// a world with the cues off, a plain walk from the altar toward the round door, a watch that writes down what
// each run owes and what becomes of it, and the checks of the riders, written once and read by the quick tests
// (./event-cues.test.ts, ./shudder.test.ts) and by the one that plays the performer's whole take
// (./event-cues-take.test.ts). Nothing here is read by the page.
import { Stream } from '../../core/random.ts';
import type { System, TickEvent, TickInputs, Vec3, World, WorldState } from '../../walk/contract.ts';
import { moveToward } from '../../walk/drive.ts';
import { bottomOf, inside, topOf } from '../../walk/geometry.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { makeState, stepState, stillInputs } from '../../walk/state.ts';
import { allActs } from '../../walk/table.ts';
import { areaOf, boundsOf } from '../logrun/blockout.ts';
import { dressed as logRunDressed } from '../logrun/dressing.ts';
import { bake as hallBake } from '../roots/dressing.ts';
import { eventCuesOf, type EventCues } from './shudder.ts';
import { eventCueIds, fallCues, owedBy, roomAt, roomsOf, templeEndM, UNIT, type EscapeSlot, type EventCue, type OwedCue } from './system.ts';
import { alongOf, wayOut } from './way.ts';

/** The preset the escape begins at: the altar, the idol in the walker's hand. */
export const PRESET = UNIT;

type Units = Record<string, { build?: { eventCues?: Record<string, unknown> } }>;

/** The sources with the block of the cues at events changed by a function of it: a copy; the sources handed in stay as they are. */
export function withBlock(sources: WalkSources, change: (block: Record<string, unknown>) => Record<string, unknown> | undefined): WalkSources {
  const config = JSON.parse(JSON.stringify(sources.config)) as WalkSources['config'];
  const build = (config.units as unknown as Units)[UNIT].build!;
  const next = change(build.eventCues ?? {});
  if (next === undefined) delete build.eventCues;
  else build.eventCues = next;
  return { ...sources, config };
}

/** The sources with the cues off: the config without `units.escape.build.eventCues`, and all else the same. */
export const withoutEventCues = (sources: WalkSources): WalkSources => withBlock(sources, () => undefined);

/** The sources with some numbers of the block set anew. */
export const withNumbers = (sources: WalkSources, numbers: Partial<EventCues>): WalkSources => withBlock(sources, (block) => ({ ...block, ...numbers }));

/** An event with the tick it came in. */
export type Timed = TickEvent & { tick: number };

/** What a run owes from the tick it begins: its act in the table, the tick, and its cues as the slot first held them. */
export interface Begun { run: string; tick: number; owed: OwedCue[] }

/** A cue that a slot owed and owes no longer: the tick it went at, and the room of the escape's state after that tick (-1 for none). */
export interface Lost { tick: number; owed: OwedCue; roomNow: number }

/** Where the walker stood after a tick, and the state of the table the escape's slot was in. */
export interface Stood { feet: Vec3; at: string }

const same = (a: OwedCue, b: OwedCue): boolean => a.run === b.run && a.cue === b.cue && a.tick === b.tick;
const owedOf = (state: WorldState): readonly OwedCue[] => (state.slots[UNIT] as EscapeSlot | undefined)?.owed ?? [];

/** Writes down, tick by tick, what the escape's slot owes: what is new in it, what has gone from it, and where the walker stood. */
export class Watch {
  begun: Begun[] = [];
  lost: Lost[] = [];
  stood = new Map<number, Stood>();
  constructor(private readonly world: World) {}

  see(was: WorldState, state: WorldState): void {
    const [before, now] = [owedOf(was), owedOf(state)];
    const slot = state.slots[UNIT] as EscapeSlot | undefined;
    this.stood.set(state.tick, { feet: [state.walker.feet[0], state.walker.feet[1], state.walker.feet[2]], at: slot?.at ?? '' });
    if (before === now) return;
    for (const o of before) if (!now.some((n) => same(n, o))) this.lost.push({ tick: state.tick, owed: o, roomNow: slot ? roomAt(this.world, slot.at) : -1 });
    for (const o of now) {
      if (before.some((b) => same(b, o))) continue;
      const of = this.begun.find((b) => b.run === o.run && b.tick === state.tick);
      if (of) of.owed.push(o);
      else this.begun.push({ run: o.run, tick: state.tick, owed: [o] });
    }
  }
}

/** One of the five cues of the walk's row of what falls, as the escape gave it: which, its tick, its place, and the cue a run owed that it pays (none for a block that lands). */
export interface Given { cue: string; kind: EventCue | 'block'; tick: number; p?: Vec3; owed?: OwedCue }

/**
 * What became of the cues of a walk: the runs as they began, the five cues as given, what was owed and dropped
 * (at a set-back, or when the escape's state left the room that owed it) and what was due and not given.
 */
export interface CueLog { begun: Begun[]; given: Given[]; dropped: Lost[]; notGiven: Lost[]; stood: Map<number, Stood>; setBacks: number[] }

/** The log of a walk, from its watch and its events. */
export function cueLog(world: World, watch: Watch, events: readonly Timed[]): CueLog {
  const ids = eventCueIds(world);
  const kindOf = new Map<string, EventCue | 'block'>([[ids.shudder, 'shudder'], [ids.debris, 'debris'], [ids.roots, 'roots'], ...Object.values(fallCues(world)).map((id): [string, 'block'] => [id, 'block'])]);
  const setBacks = events.filter((e) => e.kind === 'setBack').map((e) => e.tick);
  const paid = new Set<Lost>();
  const given: Given[] = [];
  for (const e of events) {
    if (e.kind !== 'cue' || e.from !== UNIT || !kindOf.has(e.cue)) continue;
    const kind = kindOf.get(e.cue)!;
    const pays = kind === 'block' ? undefined : watch.lost.find((l) => l.tick === e.tick && l.owed.cue === kind && !paid.has(l));
    if (pays) paid.add(pays);
    given.push({ cue: e.cue, kind, tick: e.tick, ...(e.p ? { p: e.p } : {}), ...(pays ? { owed: pays.owed } : {}) });
  }
  const unpaid = watch.lost.filter((l) => !paid.has(l));
  const dropped = unpaid.filter((l) => setBacks.includes(l.tick) || l.roomNow !== l.owed.room);
  return { begun: watch.begun, given, dropped, notGiven: unpaid.filter((l) => !dropped.includes(l)), stood: watch.stood, setBacks };
}

/** How far a point lies from the line of the way out, seen from above: the test's own sum. */
export function offTheWay(way: readonly (readonly number[])[], p: readonly number[]): number {
  let best = Infinity;
  for (let i = 0; i + 1 < way.length; i += 1) {
    const [a, b] = [way[i], way[i + 1]];
    const [dx, dz] = [b[0] - a[0], b[2] - a[2]];
    const length = dx * dx + dz * dz;
    const t = length === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[2] - a[2]) * dz) / length));
    best = Math.min(best, Math.hypot(p[0] - a[0] - dx * t, p[2] - a[2] - dz * t));
  }
  return best;
}

/** The solids of the walk's own ground that a point lies in: the shapes that stop the walker, each with its underside and its top. */
export const solidsAt = (world: World, p: readonly number[]): string[] => world.ground.solids.filter((s) => p[1] >= bottomOf(s.shape) && p[1] <= topOf(s.shape) && inside(s.shape, p[0], p[2])).map((s) => s.id);

/** Whether a point lies inside the temple, by the layout's own boxes of the rooms and by the way's length: inside a room's box, on none of its sides, and no farther along the way out than the last point inside. */
export function insideTemple(world: World, p: readonly number[]): boolean {
  const inRoom = roomsOf(world).some((r) => { const b = boundsOf(r.area); return [0, 1, 2].every((k) => p[k] > b.min[k] && p[k] < b.max[k]); });
  return inRoom && alongOf(wayOut(world.sources), p) <= templeEndM(world) + 1e-9;
}

/** A box of the layout's frame. */
export interface Box { min: readonly number[]; max: readonly number[] }

/**
 * The roots overhead in a unit's room, read by the tests from the two bake tables and not from the folder's own rule: a
 * row of the hall's or the log run's dressing whose name says roots and whose box lies wholly over the eyes of a
 * walker on the highest floor of the way out in that room. The heart and the flooded room have none (EC-3, U4).
 */
export function rootsOverhead(from: WalkSources, unit: string): Box[] {
  const table = unit === hallBake.unit ? hallBake.dressing : unit === 'logrun' ? logRunDressed : [];
  const b = boundsOf(areaOf(from, unit));
  const floors = wayOut(from).filter((p) => p[0] >= b.min[0] && p[0] <= b.max[0] && p[2] >= b.min[2] && p[2] <= b.max[2]).map((p) => p[1]);
  const eyes = Math.max(...floors) + from.config.walk.eyeHeightM;
  return table.filter((row) => /\broot(let)?s?\b/i.test(row.name) && row.min[1] > eyes).map((row) => ({ min: row.min, max: row.max }));
}

const SMALL = 1e-9;

/** What is wrong with the place of a debris cue (EC-3, points 3 (a) and U5): the four things the lead's tests ask, and that it never lies behind the walker. */
export function debrisFaults(world: World, p: readonly number[] | undefined, feet: readonly number[], what: string): string[] {
  const numbers = eventCuesOf(world.sources);
  if (!numbers) return [`${what}: the config has no numbers of the cues at events`];
  if (!p) return [`${what}: the small debris has no place`];
  const way = wayOut(world.sources);
  const body = world.sources.config.walk.bodyWidthM;
  const out: string[] = [];
  const off = offTheWay(way, p);
  if (off < numbers.debrisBesideM - SMALL) out.push(`${what}: the small debris lies ${off} m off the way's line, under the ${numbers.debrisBesideM} m of debrisBesideM`);
  const from = Math.hypot(p[0] - feet[0], p[2] - feet[2]);
  if (from < body - SMALL) out.push(`${what}: the small debris lies ${from} m from the walker's feet, under a body's width of ${body} m`);
  const solids = solidsAt(world, p);
  if (solids.length > 0) out.push(`${what}: the small debris lies in a solid (${solids.join(', ')})`);
  if (!insideTemple(world, p)) out.push(`${what}: the small debris lies outside the temple`);
  if (alongOf(way, p) < alongOf(way, feet) - 1e-6) out.push(`${what}: the small debris lies behind the walker`);
  return out;
}

/**
 * What is wrong with the cues of a walk (EC-1, riders 1 to 3; EC-3, points 3 (a), (b), U4 and U5). `roots` gives
 * the boxes of the roots overhead in a unit's room as the test itself reads them from the bake's tables; `seed`
 * is the walk's. A cue that a run owes is held to the stream of the tick the run began at.
 */
export function cueFaults(world: World, log: CueLog, seed: number, roots: (unit: string) => readonly Box[]): string[] {
  const numbers = eventCuesOf(world.sources);
  if (!numbers) return ['the config has no numbers of the cues at events'];
  const out: string[] = [];
  const hz = world.sources.config.clock.tickHz;
  const rooms = roomsOf(world);
  const acts = allActs(world.table);
  const unitOf = (room: number): string => rooms[room]?.area.unit ?? '';
  // No two of the five share a tick.
  const byTick = new Map<number, Given[]>();
  for (const g of log.given) byTick.set(g.tick, [...(byTick.get(g.tick) ?? []), g]);
  for (const [tick, list] of byTick) if (list.length > 1) out.push(`tick ${tick}: ${list.length} cues of what falls share the tick (${list.map((g) => g.cue).join(', ')})`);
  // Each of the three is owed by a run, and given in the room the escape's state is in.
  for (const g of log.given) {
    if (g.kind === 'block') continue;
    if (!g.owed) out.push(`tick ${g.tick}: ${g.cue} is given, and no run owed it at that tick`);
    const at = log.stood.get(g.tick)?.at ?? '';
    const room = roomAt(world, at);
    if (g.kind === 'roots' && roots(unitOf(room)).length === 0) out.push(`tick ${g.tick}: the roots overhead are given in a room that holds none (${unitOf(room) || at})`);
    if (g.owed && g.owed.room !== room) out.push(`tick ${g.tick}: ${g.cue} is given for the room of ${unitOf(g.owed.room)}, and the walker has left it`);
  }
  for (const b of log.begun) {
    const what = `${b.run} begun at tick ${b.tick}`;
    const row = acts.find((r) => r.id === b.run);
    if (!row) { out.push(`${what}: no act of the table`); continue; }
    const room = roomAt(world, row.to);
    const want: EventCue[] = ['shudder', 'debris', ...(roots(unitOf(room)).length > 0 ? ['roots' as const] : [])];
    if (b.owed.map((o) => o.cue).join() !== want.join()) out.push(`${what}: it owes ${b.owed.map((o) => o.cue).join(', ') || 'nothing'}, and the room of ${unitOf(room)} asks for ${want.join(', ')}`);
    // Its ticks: each later than the one before by its seconds of the config, and the ones the stream of its tick gives.
    let from = b.tick;
    for (const o of b.owed) {
      const [least, most] = [Math.max(1, Math.round(numbers[`${o.cue}LeastSeconds`] * hz)), Math.round(numbers[`${o.cue}MostSeconds`] * hz)];
      if (!(o.tick - from >= least && o.tick - from <= most)) out.push(`${what}: its ${o.cue} is due ${o.tick - from} ticks after the one before, outside ${least} to ${most}`);
      from = o.tick;
    }
    const drawn = owedBy(world, row, b.tick, new Stream(seed, `${UNIT}/tick/${b.tick}/cues at events/${b.run}`));
    if (JSON.stringify(drawn) !== JSON.stringify(b.owed)) out.push(`${what}: its ticks are not the ones the seed gives (${b.owed.map((o) => o.tick).join(', ')} for ${drawn.map((o) => o.tick).join(', ')})`);
    // As given: none at the run's own tick; each at its tick, or at the next tick that no other of the five holds; in their order.
    const mine = log.given.filter((g) => g.owed !== undefined && b.owed.some((o) => same(o, g.owed!)));
    for (const g of mine) {
      if (g.tick <= b.tick) out.push(`${what}: its ${g.kind} is given at tick ${g.tick}, no later than the run begins`);
      if (g.tick < g.owed!.tick) out.push(`${what}: its ${g.kind} is given at tick ${g.tick}, before its tick ${g.owed!.tick}`);
      for (let t = g.owed!.tick; t < g.tick; t += 1) if (!byTick.has(t)) { out.push(`${what}: its ${g.kind} is given at tick ${g.tick}, after its tick ${g.owed!.tick}, and tick ${t} between them was free`); break; }
    }
    const order = mine.map((g) => want.indexOf(g.kind as EventCue));
    if (order.some((k, i) => k !== i) || mine.some((g, i) => i > 0 && g.tick <= mine[i - 1].tick)) out.push(`${what}: its cues are given as ${mine.map((g) => `${g.kind} at ${g.tick}`).join(', ')}, not one shudder, then one debris${want.length > 2 ? ', then one roots' : ''}`);
  }
  // The places.
  for (const g of log.given) {
    const what = `tick ${g.tick}`;
    if (g.kind === 'shudder' && g.p) out.push(`${what}: the shudder is given a place`);
    if (g.kind === 'debris') out.push(...debrisFaults(world, g.p, log.stood.get(g.tick)?.feet ?? [NaN, NaN, NaN], what));
    if (g.kind === 'roots') {
      const boxes = roots(unitOf(g.owed?.room ?? roomAt(world, log.stood.get(g.tick)?.at ?? '')));
      if (!g.p) out.push(`${what}: the roots overhead have no place`);
      else if (!boxes.some((box) => [0, 1, 2].every((k) => g.p![k] >= box.min[k] - SMALL && g.p![k] <= box.max[k] + SMALL))) out.push(`${what}: the roots overhead are given at ${g.p.join(', ')}, in no box of a root overhead of their room`);
    }
  }
  return out;
}

/** How many of each of the three were given. */
export const countsOf = (log: CueLog): Record<EventCue, number> => ({ shudder: log.given.filter((g) => g.kind === 'shudder').length, debris: log.given.filter((g) => g.kind === 'debris').length, roots: log.given.filter((g) => g.kind === 'roots').length });

/** A walk as it was stepped: its states after each tick (the first is the state it began from), its inputs, its events, and its watch. */
export interface Walked { states: WorldState[]; inputs: TickInputs[]; events: Timed[]; watch: Watch }

/**
 * A plain walk from the altar: straight from point to point of the way out as far as the last point inside the
 * temple, at the walk's own speed, set back and walking on where the water gets the walker. `most` ticks at most.
 */
export function walkOut(world: World, seed: number, most = 12000): Walked {
  const way = wayOut(world.sources);
  const endM = templeEndM(world);
  const stops = way.filter((p) => alongOf(way, p) <= endM + 1e-9);
  const still = stillInputs(world);
  let state = makeState(world, seed, PRESET);
  const walked: Walked = { states: [state], inputs: [], events: [], watch: new Watch(world) };
  for (const stop of stops) {
    for (let k = 0; k < 6000 && walked.inputs.length < most && Math.hypot(state.walker.feet[0] - stop[0], state.walker.feet[2] - stop[2]) > 1e-6; k += 1) {
      const inputs: TickInputs = { ...still, move: moveToward(world, state, still, [stop[0], stop[2]], 1) };
      state = stepInto(world, state, inputs, walked);
    }
  }
  return walked;
}

/** One tick of a walk, written into it. */
export function stepInto(world: World, state: WorldState, inputs: TickInputs, walked: Walked): WorldState {
  const stepped = stepState(world, state, inputs);
  walked.watch.see(state, stepped.state);
  walked.inputs.push(inputs);
  walked.states.push(stepped.state);
  for (const e of stepped.events) walked.events.push({ ...e, tick: stepped.state.tick });
  return stepped.state;
}

/** The same inputs stepped again in a world, from that world's own state at the preset. */
export function again(world: World, seed: number, inputs: readonly TickInputs[], preset = PRESET): Walked {
  let state = makeState(world, seed, preset);
  const walked: Walked = { states: [state], inputs: [], events: [], watch: new Watch(world) };
  for (const one of inputs) state = stepInto(world, state, one, walked);
  return walked;
}

/**
 * The keys that the cues at events write into the slots: the escape's two, the rooms' mark of a rattle, and the
 * marks of the grit that falls with the small debris (./grit.ts), in the escape's slot and in the rooms'. That the
 * grit writes that one key and nothing else is held from the other side in ./grit.test.ts, which also holds the
 * world without the grit against the world with the cues off by the cues' other keys alone. And the mark of the whip of
 * a root (./shudder.ts), `whipped`, in the escape's slot and in the rooms': that the whip writes that one key and
 * nothing else is held from the other side in ./whip.test.ts.
 */
const OWN_KEYS = ['owed', 'shook', 'rattle', 'grit', 'whipped'];

/** A state's slots without what the cues at events write into them, as text: all else of the world, to hold against a world with the cues off. */
export function restOf(state: WorldState): string {
  return JSON.stringify(state.slots, (key, value: unknown) => (OWN_KEYS.includes(key) ? undefined : value));
}

/**
 * THE VIEW (EC-2: "the view's pose with the cues on equals the view's pose with the cues off, tick for tick, on
 * the same inputs"). What the page's view is made from is the walker's part of the state: the rig's point and
 * heading, the head's pose (the eyes), how far he is laid lower, his feet, and the count of the set-back's flash.
 * The whole of the walker's part is held here, to the last bit: null where the two are the same, or what differs.
 */
export function viewFault(on: WorldState, off: WorldState): string | null {
  if (on.tick !== off.tick) return `the ticks differ: ${on.tick} and ${off.tick}`;
  const [a, b] = [JSON.stringify(on.walker), JSON.stringify(off.walker)];
  if (a === b) return null;
  const parts = Object.keys({ ...on.walker, ...off.walker }).filter((k) => JSON.stringify((on.walker as unknown as Record<string, unknown>)[k]) !== JSON.stringify((off.walker as unknown as Record<string, unknown>)[k]));
  return `tick ${on.tick}: the walker differs with the cues on and off in ${parts.join(', ')}`;
}

/** The events of a walk without the three cues at events, as text: what a world with the cues off is to give as well. */
export function eventsBut(world: World, events: readonly Timed[]): string[] {
  const ids = Object.values(eventCueIds(world));
  return events.filter((e) => !(e.kind === 'cue' && e.from === UNIT && ids.includes(e.cue))).map((e) => JSON.stringify(e));
}

/** A world's systems with one replaced by a changed copy of itself. */
export const withSystem = (systems: readonly System[], name: string, change: (system: System) => System): System[] => systems.map((s) => (s.name === name ? change(s) : s));
