// The temple going down, outside the round door (world/layout.json, the escape, `water.temple_goes_down`): nothing
// of it while the walker is in the temple; from where he comes out, by the share of the way to the last look back
// he has made; never back up; and every folder of a room that goes down draws its room lower by the same metres.
// Where it has gone down the swamp stands over its rooms, at the height it holds outside.
import { describe, expect, it } from 'vitest';
import { faultsOf, standInsOf, waterSheetsOf, type DrawList } from '../../core/draw.ts';
import type { System, TickContext, World, WorldState } from '../../walk/contract.ts';
import { makeWorld } from '../../walk/state.ts';
import { builtSheetsOf, drawingOf, sources, stateIn, statesOnTheWay, walkTo, world } from '../../../tests/scenes/checks.ts';
import * as gate from '../gate/system.ts';
import { systems } from '../systems.ts';
import { areaOf, boundsOf, routeAreas, thingsOf, type Seen, type Sink } from '../logrun/blockout.ts';
import { bake } from './made.ts';
import { downAt, goesDown, lowered, sinkAt, sinkingOf, sinkNext, swamp, swampHeight, swampOver } from './sinking.ts';
import { alongOf, pointAlong, UNIT, wayOut } from './way.ts';

const rule = sinkingOf(world);
const way = wayOut(sources);
/** The folders that hold the metres: those of the rooms that go down whole, and the escape's own. */
const MINE = [...rule.whole, UNIT];
const body = sources.config.walk.bodyWidthM;
const settled = areaOf(sources, UNIT).water?.temple_goes_down?.settled_m as number;
/** The layout's picture of the escape outside, read here by itself: its metres down, and the point of the way out abreast of its camera. */
const picture = (() => {
  const [key, m] = Object.entries(areaOf(sources, UNIT).water?.temple_goes_down as unknown as Record<string, unknown>).find(([k]) => /^in_picture_\d+_m$/.test(k)) as [string, number];
  const camera = (areaOf(sources, UNIT) as unknown as { cameras: { scene: string; p: number[] }[] }).cameras.find((c) => c.scene.startsWith(`${/\d+/.exec(key)![0]} `))!;
  return { m, abreast: pointAlong(way, alongOf(way, camera.p)) };
})();

const sinkOf = (state: WorldState, unit: string): Sink | undefined => (state.slots[unit] as Seen).sink;
const said = (sink: Sink | undefined): string => (sink ? `${sink.downM} m from ${sink.fromM}` : 'nothing');
/** A folder's drawing of its slot: the folder's own, or a broken copy of it. */
type Draw = (unit: string, slot: Seen, tick: number, of: World) => DrawList;
const own: Draw = (unit, slot, at, of) => drawingOf(unit).draw(slot, at, of);
const without = (slot: Seen): Seen => { const { sink: _was, ...rest } = slot; return rest; };

/** The things of a room that stand at a place: its stand-ins and its made files alike. A room whose things are all made files has no stand-in left to ask. */
const placedOf = (list: DrawList): Extract<DrawList[number], { is: 'standin' | 'model' }>[] => list.flatMap((t) => (t.is === 'standin' || t.is === 'model' ? [t] : []));

/** A broken drawing: everything that stands at a place, stand-in and made file alike, lower by the metres the temple is down. */
const allDown = (list: DrawList, sink: Sink | undefined): DrawList => list.map((t) => (t.is === 'standin' || t.is === 'model' ? { ...t, pose: { ...t.pose, p: [t.pose.p[0], t.pose.p[1] - (sink?.downM ?? 0), t.pose.p[2]] } } : t));

/** Where a thing of the escape stands: a stand-in at its pose; a made file of the escape, which stands at its thing's place in the layout and is moved by its pose, at that place moved by it. */
// The dressing (the torrents) is no thing of the layout: its place is the middle of its box in the bake's table.
const boxes = new Map<string, readonly number[]>([
  ...thingsOf(sources, UNIT).map((thing): [string, readonly number[]] => [thing.part, thing.solid.centre]),
  ...bake.dressing.map((d): [string, readonly number[]] => [d.part, d.min.map((v, i) => (v + d.max[i]) / 2)]),
]);
const placeOf = (t: { is: string; unit: string; part: string; pose: { p: readonly number[] } }): number[] => {
  const at = t.is === 'model' && t.unit === UNIT ? boxes.get(t.part) : undefined;
  return at ? [at[0] + t.pose.p[0], at[1] + t.pose.p[1], at[2] + t.pose.p[2]] : [...t.pose.p];
};

/** What is wrong with how a state's folders draw the temple down: each stand-in and each made file of a room lower by the metres, nothing else moved. */
function drawnFaults(state: WorldState, of: World, draw: Draw = own): string[] {
  const faults: string[] = [];
  const where = goesDown(of);
  for (const unit of MINE) {
    const sink = sinkOf(state, unit);
    const slot = state.slots[unit] as Seen;
    // The swamp over the sunk rooms is the escape's own and is drawn only once the temple is down: it has its own test below.
    const [stood, now] = [placedOf(own(unit, without(slot), state.tick, of)), placedOf(draw(unit, slot, state.tick, of)).filter((t) => t.part !== swamp.part)];
    if (stood.length === 0 || stood.length !== now.length) { faults.push(`${unit}: ${now.length} things drawn, ${stood.length} with the temple standing`); continue; }
    let lower = 0;
    stood.forEach((s, i) => {
      const want = unit === UNIT && !where(placeOf(s)) ? 0 : sink?.downM ?? 0;
      if (want > 0) lower += 1;
      const [dx, dy, dz] = [now[i].pose.p[0] - s.pose.p[0], s.pose.p[1] - now[i].pose.p[1], now[i].pose.p[2] - s.pose.p[2]];
      if (now[i].part !== s.part || dx !== 0 || dz !== 0 || Math.abs(dy - want) > 1e-9) faults.push(`${unit}: ${s.part} is drawn ${dy} m lower, not ${want} m`);
    });
    if ((sink?.downM ?? 0) > 0 && lower === 0) faults.push(`${unit}: nothing of it is drawn lower`);
  }
  return faults;
}

/** The walk out through the gap, on over the forecourt, and a part of the way back: what goes wrong with the temple going down. */
function walkFaults(of: World): string[] {
  const faults: string[] = [];
  const { follows, shut } = gate.shutRows(of);
  const from = gate.gapPoint(sources, body);
  const base = stateIn(UNIT, follows, of);
  let now = { ...base, walker: { ...base.walker, rig: { ...base.walker.rig, p: from }, feet: from } } as unknown as WorldState;
  for (const unit of MINE) if (sinkOf(now, unit)) faults.push(`${unit}: in the temple, made in ${follows}, it holds ${said(sinkOf(now, unit))}`);
  const perTick = (sink: Sink): number => (settled * 3 * sources.config.walk.runSpeedMps * of.tickSeconds) / (rule.toM - sink.fromM);
  let first = true;
  const go = (to: readonly number[], ticks: number, back = false): void => {
    for (let i = 0; i < ticks && Math.hypot(now.walker.feet[0] - to[0], now.walker.feet[2] - to[2]) > 0.05; i += 1) {
      const before = now;
      now = walkTo(now, to, { of, maxTicks: 1 });
      const out = shut.has(before.walker.table.at);
      const sink = sinkOf(now, UNIT);
      for (const unit of MINE) if (JSON.stringify(sinkOf(now, unit)) !== JSON.stringify(sink)) faults.push(`tick ${now.tick}: ${unit} holds ${said(sinkOf(now, unit))}, the escape ${said(sink)}`);
      if (!out) { if (sink) faults.push(`tick ${now.tick}: in ${before.walker.table.at}, in the temple, the temple is ${said(sink)} down`); continue; }
      if (!sink) { faults.push(`tick ${now.tick}: outside, in ${before.walker.table.at}, nothing is held`); continue; }
      const was = sinkOf(before, UNIT);
      if (first && sink.downM !== 0) faults.push(`at the first tick outside the temple is ${sink.downM} m down at once`);
      first = false;
      if (sink.downM < (was?.downM ?? 0)) faults.push(`tick ${now.tick}: the temple came back up, from ${was?.downM} m to ${sink.downM} m`);
      if (sink.downM - (was?.downM ?? 0) > perTick(sink)) faults.push(`tick ${now.tick}: the temple jumped ${sink.downM - (was?.downM ?? 0)} m down in one tick`);
      const want = downAt(rule, sink.fromM, alongOf(way, now.walker.feet));
      if (!back && Math.abs(sink.downM - Math.max(want, was?.downM ?? 0)) > 1e-9) faults.push(`tick ${now.tick}: the temple is ${sink.downM} m down, and the walker's place on the way out gives ${want} m`);
    }
  };
  // Out along the line through the gap until the body is clear; on to the forecourt's point and a stretch toward the boat.
  go(gate.gapPoint(sources, -4 * body), 2000);
  if (!shut.has(now.walker.table.at)) return [...faults, `outside the door the table stands in ${now.walker.table.at}`];
  const outAt = way.findIndex((p) => alongOf(way, p) >= rule.fromM);
  go(way[outAt + 1], 2000);
  go(way[outAt + 2], 240);
  const furthest = sinkOf(now, UNIT)?.downM ?? 0;
  if (!(furthest > 0 && furthest < settled)) faults.push(`on the forecourt the temple is ${furthest} m down, of ${settled} m`);
  faults.push(...drawnFaults(now, of));
  // Back toward the door: it stays as far down as it was.
  go(way[outAt + 1], 180, true);
  for (const unit of MINE) if (sinkOf(now, unit)?.downM !== furthest) faults.push(`${unit}: after the walk back the temple is ${sinkOf(now, unit)?.downM} m down, not ${furthest} m`);
  faults.push(...drawnFaults(now, of));
  return faults;
}

/** A copy of the world in which the folders named step their slot through `mend` after their own step. */
const with_ = (units: readonly string[], mend: (slot: Seen, tick: TickContext) => Seen, make?: (slot: Seen) => Seen): World =>
  makeWorld(sources, systems.map((s) => (units.includes(s.name) ? ({ ...s, make: (at) => (make ? make(s.make(at) as Seen) : s.make(at)), step: (slot: unknown, t: TickContext) => mend(s.step(slot, t) as Seen, t) } as System) : s)));

/** What is wrong with the rule's own numbers, by a function that says how far the temple is down for a walker made at a place. */
function ruleFaults(at: typeof sinkAt): string[] {
  const faults: string[] = [];
  const states = world.table.areas.flatMap((a) => a.states.map((s) => s.id));
  const inside = states.filter((s) => !rule.outside.includes(s));
  if (rule.outside.length === 0 || inside.length === 0) faults.push('the table has no state outside, or none in the temple');
  if (!rule.outside.includes(world.table.last)) faults.push('the last state of the table is not outside');
  if (!gate.shutRows(world).shut.has(rule.outside[0]) || rule.outside.length !== gate.shutRows(world).shut.size) faults.push('the states outside are not the states after the gap of the round door');
  for (const s of inside) for (const p of way) if (at(world, s, p)) faults.push(`${s}: in the temple, at ${p.join(', ')}, the temple is down`);
  const end = way.length - 1;
  const stops = areaOf(sources, UNIT).path.map((p) => (p as { stop_s?: number }).stop_s ?? 0);
  const lookBack = stops.reduce((last, stop, i) => (stop > 0 ? i : last), -1);
  for (const s of rule.outside) {
    if (at(world, s, gate.gapPoint(sources, 0))?.downM !== 0) faults.push(`${s}: in the gap the temple is ${at(world, s, gate.gapPoint(sources, 0))?.downM} m down`);
    // Abreast of the picture's camera it is down by the picture's metres; where the stop of the last look back
    // begins, between those and the settled ones; where the stop has ended, and at the end of the way, settled.
    const abreast = at(world, s, picture.abreast)?.downM ?? -1;
    if (Math.abs(abreast - picture.m) > 1e-9) faults.push(`${s}: abreast of the picture's camera the temple is ${abreast} m down, not ${picture.m} m`);
    const looks = at(world, s, way[lookBack])?.downM ?? -1;
    if (!(looks > picture.m && looks < settled)) faults.push(`${s}: where the stop of the last look back begins the temple is ${looks} m down`);
    const ended = pointAlong(way, alongOf(way, way[lookBack]) + stops[lookBack] * (sources.config.units as unknown as Record<string, { build: { boatSpeedMps: number } }>)[UNIT].build.boatSpeedMps);
    if (at(world, s, ended)?.downM !== settled) faults.push(`${s}: where the stop of the last look back ends the temple is ${at(world, s, ended)?.downM} m down, not ${settled} m`);
    if (at(world, s, way[end])?.downM !== settled) faults.push(`${s}: at the end of the way out the temple is ${at(world, s, way[end])?.downM} m down, not ${settled} m`);
    const half = at(world, s, way[lookBack - 1])?.downM ?? -1;
    if (!(half > 0 && half < picture.m)) faults.push(`${s}: a point before the picture's camera has the temple ${half} m down`);
  }
  return faults;
}

describe('the temple going down outside the round door', () => {
  it('reads from the layout the rooms that go down whole and the area named in part, and from the table the states outside', () => {
    expect(rule.whole.length).toBeGreaterThan(0);
    for (const unit of rule.whole) expect(Object.keys(sources.config.units)).toContain(unit);
    expect(rule.inPart).toEqual([gate.UNIT]);
    expect(rule.whole).not.toContain(UNIT);
    expect(ruleFaults(sinkAt)).toEqual([]);
  });
  it('fails on a broken copy: a rule that settles at half the layout\'s metres, and one that goes down inside the temple', () => {
    expect(ruleFaults((w, s, p) => { const sink = sinkAt(w, s, p); return sink ? { ...sink, downM: sink.downM / 2 } : sink; })).not.toEqual([]);
    expect(ruleFaults((w, _s, p) => sinkAt(w, world.table.last, p))).not.toEqual([]);
    // The reading that was overruled: one straight share of the settled metres from the round door to the last look back.
    const straight: typeof sinkAt = (w, s, p) => { const sink = sinkAt(w, s, p); return sink ? { ...sink, downM: settled * Math.max(0, Math.min(1, (alongOf(way, p) - rule.fromM) / (rule.toM - rule.fromM))) } : sink; };
    expect(ruleFaults(straight)).not.toEqual([]);
    expect(ruleFaults(straight).some((fault) => fault.includes('abreast of the picture'))).toBe(true);
  });
  it('stands while the walker is in the temple, goes down from the tick he is out by where he is on the way out with no jump, never comes back up, and is drawn by every folder of a room that goes down, lower by the same metres', () => {
    expect(walkFaults(world)).toEqual([]);
  });
  it('fails on a broken copy: a folder that does not hold the metres; one that follows the walker back up; one that is down in the temple; one that is down at once', () => {
    const outside = (t: TickContext): boolean => rule.outside.includes(t.before.walker.table.at);
    const one = [rule.whole[rule.whole.length - 1]];
    expect(walkFaults(with_(one, without))).not.toEqual([]);
    expect(walkFaults(with_(MINE, (slot, t) => (slot.sink && outside(t) ? { ...slot, sink: { ...slot.sink, downM: downAt(rule, slot.sink.fromM, alongOf(way, t.walker.feet)) } } : slot)))).not.toEqual([]);
    expect(walkFaults(with_(MINE, (slot) => (slot.sink ? slot : { ...slot, sink: { fromM: rule.fromM, downM: 1 } }), (slot) => ({ ...slot, sink: { fromM: rule.fromM, downM: 1 } })))).not.toEqual([]);
    expect(walkFaults(with_(MINE, (slot, t) => (outside(t) ? { ...slot, sink: sinkNext({ fromM: rule.fromM - body, downM: 0 }, world, t.before.walker.table.at, t.walker.feet) } : slot)))).not.toEqual([]);
  });
  it('is drawn settled by every folder, and fails on a broken copy: a drawing that leaves its room standing, and one of the escape that takes the boat down with the temple', () => {
    const state = stateIn(UNIT, world.table.last);
    const down = { ...state, slots: Object.fromEntries(Object.entries(state.slots).map(([unit, slot]) => [unit, MINE.includes(unit) ? { ...(slot as Seen), sink: { fromM: rule.fromM, downM: settled } } : slot])) } as WorldState;
    expect(drawnFaults(down, world)).toEqual([]);
    for (const unit of rule.whole) expect(drawnFaults(down, world, (u, slot, at, of) => own(u, u === unit ? without(slot) : slot, at, of))).not.toEqual([]);
    expect(drawnFaults(down, world, (u, slot, at, of) => (u === UNIT ? allDown(own(u, without(slot), at, of), slot.sink) : own(u, slot, at, of)))).not.toEqual([]);
  });
});

/**
 * What is wrong with the swamp over the temple in what the escape draws, for the metres the temple is down: none
 * while it stands; once it is down, over every point of every room that goes down whole one sheet of water, at the
 * height the layout gives the swamp where the walk begins, and no lower however far the temple is down.
 */
function swampFaults(list: DrawList, sink: Sink | undefined): string[] {
  const faults: string[] = [];
  // The swamp's sheets in either form the contract has for a sheet of water (src/core/draw.ts, waterSheetsOf): every measure below is taken of
  // them as before. The one state flipped is in the last line: the escape hands the swamp in as built sheets of water and nowhere as a
  // stand-in (the lead's ruling of Dec 11, 2026, 2:36 AM MT, on the pattern of ruling W3; the deputy's notes n4037 and n4060). A first pass, unjudged.
  const sheets = waterSheetsOf(list).filter((t) => t.part === swamp.part);
  if ((sink?.downM ?? 0) <= 0) return sheets.length > 0 ? [`${sheets.length} sheets of the swamp are drawn over a temple that stands`] : [];
  const height = routeAreas(sources)[0].water_level_y as number;
  const holds = (t: (typeof sheets)[number], x: number, z: number): boolean => {
    if (t.shape.kind !== 'water') return false;
    const [xs, zs] = [t.shape.outline.map((q) => q[0] + t.pose.p[0]), t.shape.outline.map((q) => q[1] + t.pose.p[2])];
    return x >= Math.min(...xs) && x <= Math.max(...xs) && z >= Math.min(...zs) && z <= Math.max(...zs);
  };
  for (const unit of rule.whole) {
    const b = boundsOf(areaOf(sources, unit));
    for (const fx of [0.02, 0.5, 0.98]) for (const fz of [0.02, 0.5, 0.98]) {
      const [x, z] = [b.min[0] + fx * (b.max[0] - b.min[0]), b.min[2] + fz * (b.max[2] - b.min[2])];
      const over = sheets.filter((t) => holds(t, x, z));
      if (over.length !== 1) faults.push(`${unit}: ${over.length} sheets of the swamp over ${x.toFixed(2)}, ${z.toFixed(2)}`);
      else if (Math.abs(over[0].pose.p[1] - height) > 1e-9) faults.push(`${unit}: the swamp over ${x.toFixed(2)}, ${z.toFixed(2)} stands at ${over[0].pose.p[1]}, not at ${height}`);
    }
  }
  if (sheets.some((t) => t.unit !== UNIT || t.is !== 'water' || t.standIn)) faults.push('a sheet of the swamp is no built sheet of water of the escape');
  return faults;
}

describe('the swamp over the temple that has gone down', () => {
  const last = stateIn(UNIT, world.table.last);
  const slot = last.slots[UNIT] as Seen;
  const drawn = (sink: Sink | undefined): DrawList => own(UNIT, sink ? { ...without(slot), sink } : without(slot), last.tick, world);
  const down = (m: number): Sink => ({ fromM: rule.fromM, downM: m });
  it('is drawn over every room that goes down whole, at the height the swamp holds, from the first metre down to the settled ones, and by no other folder', () => {
    expect(typeof swampHeight(world)).toBe('number');
    for (const m of [0.01, picture.m, settled]) {
      expect(swampFaults(drawn(down(m)), down(m)), `${m} m down`).toEqual([]);
      expect(builtSheetsOf(drawn(down(m))).filter((t) => t.part === swamp.part).length).toBe(rule.whole.length);
      expect(standInsOf(drawn(down(m))).some((t) => t.part === swamp.part), `${m} m down, as a stand-in`).toBe(false);
      for (const unit of rule.whole) expect(waterSheetsOf(own(unit, { ...(last.slots[unit] as Seen), sink: down(m) }, last.tick, world)).some((t) => t.part === swamp.part), unit).toBe(false);
    }
  });
  it('hands its sheets over as the pieces of one part, each named by its room, so that the drawing contract finds no fault in the list', () => {
    // Found by creatures_builder on Dec 4, 2026, 6:47 AM MT: the world's page refused the take at ticks 38,160 and 38,520,
    // since the sheets stood under one part with no piece ("stand twice in the list").
    const units = Object.keys(sources.config.units);
    for (const m of [0.01, picture.m, settled]) {
      const list = drawn(down(m));
      expect(faultsOf(list, units), `${m} m down`).toEqual([]);
      expect(builtSheetsOf(list).filter((t) => t.part === swamp.part).map((t) => t.piece).sort(), `${m} m down`).toEqual([...rule.whole].sort());
      // A broken copy: the sheets with no piece, as they were.
      const bare = list.map((t) => (t.is === 'water' && t.part === swamp.part ? { ...t, piece: undefined } : t));
      expect(faultsOf(bare, units).some((f) => f.includes('stand twice in the list')), `${m} m down, a broken copy`).toBe(true);
    }
  });
  it('is not drawn while the temple stands: at rest, in every state inside, and outside before the first metre', () => {
    expect(swampFaults(own(UNIT, undefined as unknown as Seen, 0, world), undefined)).toEqual([]);
    expect(swampFaults(drawn(undefined), undefined)).toEqual([]);
    expect(swampFaults(drawn(down(0)), down(0))).toEqual([]);
    const inside = statesOnTheWay(UNIT).filter((id) => !rule.outside.includes(id));
    expect(inside.length).toBeGreaterThan(0);
    for (const id of inside) { const state = stateIn(UNIT, id); expect(swampFaults(own(UNIT, state.slots[UNIT] as Seen, state.tick, world), sinkOf(state, UNIT)), id).toEqual([]); }
    expect(swampOver(world, undefined)).toEqual([]);
  });
  it('fails on a broken copy: no sheet over the sunk rooms, a room left open, sheets that go down with the temple, sheets over a temple that stands', () => {
    const sink = down(picture.m);
    const list = drawn(sink);
    const isSheet = (t: DrawList[number]): boolean => t.is === 'water' && t.part === swamp.part;
    expect(swampFaults(list.filter((t) => !isSheet(t)), sink)).not.toEqual([]);
    const first = list.findIndex(isSheet);
    expect(swampFaults(list.filter((_t, i) => i !== first), sink)).not.toEqual([]);
    // The sheets that go down with the temple: `lowered` moves stand-ins alone, so the copy's built sheets are set down by the same metres here.
    expect(swampFaults(list.map((t) => (t.is === 'water' && t.part === swamp.part ? { ...t, pose: { ...t.pose, p: [t.pose.p[0], t.pose.p[1] - sink.downM, t.pose.p[2]] } } : t)), sink)).not.toEqual([]);
    expect(swampFaults(list, undefined)).not.toEqual([]);
    // And a copy that hands the same sheets over as stand-ins, as they were before the ruling: at the same places, and caught.
    expect(swampFaults(list.map((t) => (t.is === 'water' && t.part === swamp.part ? { ...t, is: 'standin' as const, standIn: true as const } : t)), sink)).toEqual(['a sheet of the swamp is no built sheet of water of the escape']);
  });
});
