// The moving state and the table are one state: an act of the table that is a going happens when the walker's feet
// come to its place, or pass the line of a set-back point, and never from outside. In the escape the set-back
// point is that of the room furthest toward the way out that the walker has come into (kit/05-ARCHITECTURE.md, The state).
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { systems as hands } from '../hands/systems.ts';
import type { Ground, Shape, System, TickEvent, TickInputs, Vec3, WorldState } from './contract.ts';
import { awayFrom, moveToward } from './drive.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, presetPlace, setBackPresets, stepState, stillInputs } from './state.ts';
import { actsFrom, messagesShowing, startWalk, step, withinReach } from './step.ts';
import { allActs, allSetBacks, allStates, buildWalkTable, outlineOf } from './table.ts';
import { spot, testGround, wayFloor } from './testworld.ts';
import type { SetBackRow } from './types.ts';

const ROOT = resolve(__dirname, '..', '..');
const sources = readWalkSources(ROOT);
const cfg = sources.config;
const table = buildWalkTable(sources);
const hz = cfg.clock.tickHz;
const rise = cfg.walk.build.stepRiseM;
const states = allStates(table);

/** The rooms of the escape, in the order of the way out: the set-back rows of the area the table ends in. */
const lastArea = table.areas.find((a) => a.states.some((s) => s.id === table.last))!;
const rooms: SetBackRow[] = allSetBacks(table).filter((r) => r.area === lastArea.area);
const points: Vec3[] = rooms.map((r) => [r.point[0], r.point[1], r.point[2]]);
/** The test's own width of the way, in metres, and how far past the last point its floor goes on. */
const WAY_M = 3;
const ON_M = 6;

/** A place for each state of a room that is not its point: the stretch of the way from its point to the next. */
function escapeGround(): Ground {
  const last = points.at(-1)!;
  const before = points.at(-2)!;
  const d = Math.hypot(last[0] - before[0], last[2] - before[2]);
  const end: Vec3 = [last[0] + ((last[0] - before[0]) / d) * ON_M, last[1], last[2] + ((last[2] - before[2]) / d) * ON_M];
  const way = [...points, end];
  const floors = wayFloor(way, WAY_M, rise);
  const places: Ground['places'] = [];
  rooms.forEach((row, i) => {
    const [a, b] = [way[i], way[i + 1]];
    const shape: Shape = { kind: 'box', centre: [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2], size: [WAY_M, 100, Math.hypot(b[0] - a[0], b[2] - a[2])], turnYDeg: Math.atan2(-(b[0] - a[0]), -(b[2] - a[2])) * (180 / Math.PI) };
    // The states of the room's obstacle that lie in the room itself, not behind its point.
    const room = states.find((s) => s.id === row.to)!.room;
    for (const id of row.obstacle) if (states.find((s) => s.id === id)!.room === room) places.push({ state: id, shape });
  });
  return { floors, solids: [], waters: [], places };
}

/** The test's system: it asks for the set-back when the other hand closes, and counts what it is asked to put back. */
const asker: System<{ backs: string[] }> = {
  name: 'test',
  ground: escapeGround,
  make: () => ({ backs: [] }),
  step(slot, tick) { if (tick.gripped.other) tick.setBack('the test'); return slot; },
  putBack: (slot, back) => ({ backs: [...slot.backs, back.row.to] }),
};
const world = makeWorld(sources, [asker]);
const still = stillInputs(world);
const run = (state: WorldState, inputs: Partial<TickInputs> = {}): { state: WorldState; events: TickEvent[] } => stepState(world, state, { ...still, ...inputs });
function walkTo(from: WorldState, p: Vec3, share = 1): { state: WorldState; events: TickEvent[] } {
  let state = from;
  const events: TickEvent[] = [];
  for (let n = 0; n < 120 * hz && awayFrom(state, [p[0], p[2]]) > 1e-6; n += 1) {
    const r = run(state, { move: moveToward(world, state, still, [p[0], p[2]], share) });
    state = r.state;
    events.push(...r.events);
  }
  return { state, events };
}
const caught = (state: WorldState): { state: WorldState; events: TickEvent[] } => run(state, { grip: { main: false, other: true } });
const between = (a: Vec3, b: Vec3, f: number): Vec3 => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
const escapeStart = setBackPresets(world).find((x) => x.row.to === rooms[0].to)!.name;

describe('the table goes with the walker', () => {
  it('the escape has its rooms in the table, one set-back each, with the points of world/layout.json', () => {
    expect(rooms.length).toBe(cfg.danger.causes.filter((c) => c.unit === lastArea.unit).length);
    expect(rooms.length).toBeGreaterThan(1);
  });

  it('a room is come into when the walker passes its point going out: the set-back point moves on with him, at that tick', () => {
    let s = makeState(world, cfg.seed, escapeStart);
    expect(s.walker.setBack).toEqual({ id: rooms[0].id, point: rooms[0].point });
    for (let i = 1; i < rooms.length; i += 1) {
      // A step short of the point it is still the room before; a step past it, this room.
      const short = walkTo(s, between(points[i - 1], points[i], 0.98)).state;
      expect(short.walker.setBack?.id).toBe(rooms[i - 1].id);
      expect(rooms[i - 1].obstacle).toContain(short.walker.table.at);
      const past = walkTo(short, between(points[i], points[i + 1] ?? between(points[i - 1], points[i], 2), 0.02)).state;
      expect(past.walker.setBack).toEqual({ id: rooms[i].id, point: rooms[i].point });
      s = past;
    }
  });

  it('caught, he stands at the point of that room, wherever he is caught; it never moves back', () => {
    let s = makeState(world, cfg.seed, escapeStart);
    for (let i = 1; i < rooms.length; i += 1) {
      s = walkTo(s, between(points[i], points[i + 1] ?? between(points[i - 1], points[i], 2), 0.3)).state;
      // Caught on the way on: back to this room's point.
      const on = caught(s);
      expect(on.events.find((e) => e.kind === 'setBack')).toMatchObject({ id: rooms[i].id, point: rooms[i].point });
      expect(on.state.walker.feet).toEqual(rooms[i].point);
      expect(on.state.walker.table.at).toBe(rooms[i].to);
      // Waiting there, he is caught as well, and stands on the point again.
      const waited = caught(run(on.state).state);
      expect(waited.events.find((e) => e.kind === 'setBack')).toMatchObject({ id: rooms[i].id });
      expect(waited.state.walker.table.at).toBe(rooms[i].to);
      // Turned back past the point and caught behind it: set back to the point of the room he turned back from.
      const behind = walkTo(run(waited.state).state, between(points[i], points[i - 1], 0.3));
      expect(rooms[i].obstacle).toContain(behind.state.walker.table.at);
      expect(states.find((x) => x.id === behind.state.walker.table.at)!.room).not.toBe(states.find((x) => x.id === rooms[i].to)!.room);
      const back = caught(behind.state);
      expect(back.events.find((e) => e.kind === 'setBack')).toMatchObject({ id: rooms[i].id, point: rooms[i].point });
      expect(back.state.walker.feet).toEqual(rooms[i].point);
      s = run(back.state).state;
    }
    // Each system was asked to put back the room of the point, every time.
    expect((s.slots.test as { backs: string[] }).backs).toEqual(rooms.slice(1).flatMap((r) => [r.to, r.to, r.to]));
  });

  it('the side room is entered from the ledge at any count of rings pulled, and left to the state he came from (kit/02-SUBJECT.md, The route, area 7)', () => {
    // The side way of the outline names the verbs; the states of the room it leaves are found from the table.
    const aside = allActs(table).filter((a) => a.by === 'walker' && a.thing === undefined && a.area !== states.find((s) => s.id === a.to)!.area && table.areas.find((x) => x.area === states.find((s) => s.id === a.to)!.area)!.optional.some((o) => o.verb === a.verb));
    const room = table.areas.find((x) => x.area === aside[0].area)!;
    const ledge = room.states.filter((s) => s.place === undefined);
    expect(ledge.length).toBeGreaterThan(2);
    expect(aside.map((a) => a.from)).toEqual(ledge.map((s) => s.id));
    expect(new Set(aside.map((a) => a.to)).size).toBe(ledge.length);
    for (const a of aside) {
      // In the cell, and with the journal read: each way back leads to the state he left, its catches as they were.
      const backs = actsFrom(table, a.to).filter((x) => x.thing === undefined);
      expect(backs.map((x) => x.to)).toEqual([a.from]);
      const read = actsFrom(table, a.to).find((x) => x.thing !== undefined)!;
      expect(actsFrom(table, read.to).filter((x) => x.thing === undefined).map((x) => x.to)).toEqual([a.from]);
    }
    // A place of the cell sets none of them off from a state that has no such act: here, the table's first state.
    const base = presetPlace(sources, 'start');
    const [x, z] = spot(base, 2, 0);
    const ground = testGround(base, rise);
    for (const a of aside) ground.places.push({ state: a.to, shape: { kind: 'box', centre: [x, base.p[1], z], size: [1, 4, 1], turnYDeg: base.yawDeg } });
    const w = makeWorld(sources, [{ name: 'test', ground: () => ground, make: () => null, step: (slot) => slot }]);
    let s = makeState(w, cfg.seed, 'start');
    for (let n = 0; n < 3 * hz; n += 1) s = stepState(w, s, { ...stillInputs(w), move: { forward: 1, right: 0, run: false } }).state;
    expect(s.walker.table.at).toBe(table.first);
  });

  it('a going happens when the feet come into its place, with its cues, and at no other tick', () => {
    // The first going of the table from its first state, at a place of the test's own, 3 m on.
    const first = actsFrom(table, table.first).find((a) => a.by === 'walker' && a.thing === undefined)!;
    const base = presetPlace(sources, 'start');
    const [x, z] = spot(base, 3, 0);
    const ground = testGround(base, rise);
    ground.places.push({ state: first.to, shape: { kind: 'box', centre: [x, base.p[1], z], size: [1, 4, 1], turnYDeg: base.yawDeg } });
    const w = makeWorld(sources, [{ name: 'test', ground: () => ground, make: () => null, step: (slot) => slot }]);
    let s = makeState(w, cfg.seed, 'start');
    const went: number[] = [];
    for (let n = 0; n < 4 * hz; n += 1) {
      const r = stepState(w, s, { ...stillInputs(w), move: { forward: 1, right: 0, run: false } });
      if (r.events.some((e) => e.kind === 'table')) went.push(r.state.tick);
      if (went.length === 1 && went[0] === r.state.tick) {
        expect(r.state.walker.table.at).toBe(first.to);
        expect(r.events.filter((e) => e.kind === 'cue').map((e) => (e.kind === 'cue' ? e.cue : ''))).toEqual(first.cues ?? []);
      }
      s = r.state;
    }
    // Once, at the tick his feet crossed the near side of the place: 2.5 m on.
    expect(went).toEqual([Math.ceil((2.5 / cfg.walk.walkSpeedMps) * hz - 1e-9)]);
  });
});

it('keeps the lantern in the side room through reading, a changed catch and a reset, never on the ledge', () => {
  let { walker } = startWalk(table, cfg.seed);
  const act = (verb: string, thing?: string) => {
    const result = step(table, walker, { verb, thing });
    expect(result.ok, `${walker.at}: ${verb}`).toBe(true);
    walker = result.walker;
  };
  const outside = (at: string) => {
    expect(walker.at).toBe(at);
    expect(walker.tools.lantern).toBe('down');
    expect(step(table, walker, { verb: 'pick up', thing: 'lantern' }).ok).toBe(false);
  };
  for (const input of outlineOf(table)) {
    if (walker.at === 'flooded.foot') break;
    act(input.verb, input.thing);
  }
  act('turn aside');
  act('set down', 'lantern');
  act('walk back');
  outside('flooded.foot');
  act('duck');
  act('pull', 'ring 1');
  act('rise');
  outside('flooded.catch1');
  act('turn aside');
  act('pick up', 'lantern');
  act('set down', 'lantern');
  act('read', 'journal');
  act('close', 'journal');
  act('pick up', 'lantern');
  act('set down', 'lantern');
  act('walk back');
  outside('flooded.catch1');
  act('pull', 'ring 3');
  outside('flooded.foot');
  act('turn aside');
  act('pick up', 'lantern');
  expect(walker.tools.lantern).toBe('hand');
});

it('returns a released idol silently on the boat, including just after the last look back', () => {
  const { dropSeconds, returnSeconds } = table.numbers;
  let { walker } = startWalk(table, cfg.seed);
  const act = (verb: string, thing?: string, seconds?: number) => {
    const result = step(table, walker, { verb, thing, seconds });
    expect(result.ok, `${walker.at}: ${verb}`).toBe(true);
    walker = result.walker;
    return result.events;
  };
  for (const input of outlineOf(table)) {
    if (walker.at === 'escape.flight') break;
    act(input.verb, input.thing);
  }
  expect(walker.at).toBe('escape.flight');
  act('set down', 'idol');
  expect(withinReach(table, walker, 'idol')).toBe(true);
  act('wait', undefined, dropSeconds);
  expect(messagesShowing(table, walker)).toContain('idol.dropped');
  act('pick up', 'idol');
  act('board', 'boat');

  const release = (at: string) => {
    expect(walker.at).toBe(at);
    expect(act('set down', 'idol')).toEqual([{ kind: 'tool', tool: 'idol', place: 'lost', how: 'lost' }]);
    expect(withinReach(table, walker, 'idol')).toBe(false);
    expect(step(table, walker, { verb: 'pick up', thing: 'idol' }).ok).toBe(false);
    expect(messagesShowing(table, walker)).toEqual([]);
    expect(act('wait', undefined, dropSeconds)).toEqual([]);
    expect(messagesShowing(table, walker)).toEqual([]);
    expect(act('wait', undefined, returnSeconds - dropSeconds - 1 / hz)).toEqual([]);
    expect(walker.tools.idol).toBe('lost');
    expect(act('wait', undefined, 1 / hz)).toEqual([{ kind: 'tool', tool: 'idol', place: 'hand', how: 'came back' }]);
    expect(walker.tools.idol).toBe('hand');
    expect(messagesShowing(table, walker)).toEqual([]);
    expect(walker.at).toBe(at);
  };
  release('escape.boat');
  act('look back');
  release('escape.away');
  expect(act('wait', undefined, returnSeconds)).toEqual([]);
  release('escape.away');
  expect(walker.at).toBe(table.last);
});

it('keeps the lantern on the wading ledge through catches and a reset, but not in either adjoining room', () => {
  let { walker } = startWalk(table, cfg.seed);
  const act = (verb: string, thing?: string) => {
    const result = step(table, walker, { verb, thing });
    expect(result.ok, `${walker.at}: ${verb}`).toBe(true);
    walker = result.walker;
  };
  const liftAndLeave = (at: string) => {
    expect(walker.at).toBe(at);
    expect(withinReach(table, walker, 'lantern')).toBe(true);
    act('pick up', 'lantern');
    expect(walker.tools.lantern).toBe('hand');
    act('set down', 'lantern');
  };
  const outside = (at: string) => {
    expect(walker.at).toBe(at);
    expect(withinReach(table, walker, 'lantern')).toBe(false);
    expect(step(table, walker, { verb: 'pick up', thing: 'lantern' }).ok).toBe(false);
  };
  for (const input of outlineOf(table)) {
    if (walker.at === 'flooded.foot') break;
    act(input.verb, input.thing);
  }
  act('duck');
  act('set down', 'lantern');
  liftAndLeave('flooded.under');
  act('pull', 'ring 1');
  expect(withinReach(table, walker, 'lantern')).toBe(true);
  act('rise');
  liftAndLeave('flooded.catch1');
  act('pull', 'ring 2');
  liftAndLeave('flooded.catch2');
  act('turn aside');
  outside('sideroom.cellCatch2');
  expect(walker.tools.lantern).toBe('down');
  act('walk back');
  expect(walker.at).toBe('flooded.catch2');
  act('pull', 'ring 3');
  liftAndLeave('flooded.catch3');
  act('pull', 'ring 2');
  liftAndLeave('flooded.foot');
  act('duck');
  act('pull', 'ring 1');
  act('rise');
  for (const ring of ['ring 2', 'ring 3', 'ring 4']) act('pull', ring);
  expect(walker.lies.lantern).toBe('flooded.foot');
  liftAndLeave('flooded.open');
  act('walk');
  outside('heart.chamber');
  expect(walker.tools.lantern).toBe('lost');
});

it('keeps a dropped light on the crossing bed through both wades, and the disc there on the way back', () => {
  let { walker } = startWalk(table, cfg.seed);
  const act = (verb: string, thing?: string, seconds?: number) => {
    const result = step(table, walker, { verb, thing, seconds });
    expect(result.ok, `${walker.at}: ${verb}`).toBe(true);
    walker = result.walker;
  };
  const outside = (thing: string) => {
    expect(walker.tools[thing]).toBe('down');
    expect(withinReach(table, walker, thing)).toBe(false);
    expect(step(table, walker, { verb: 'pick up', thing }).ok).toBe(false);
  };
  for (const input of outlineOf(table)) {
    if (walker.at === 'crossing.climb') break;
    if (walker.at === 'landing.dock' && input.verb === 'walk') {
      act('set down', 'lantern');
      act('walk');
      expect(walker.at).toBe('landing.run');
      outside('lantern');
      act('walk back');
      act('pick up', 'lantern');
    }
    act(input.verb, input.thing);
  }
  const bed = ['crossing.climb', 'crossing.water', 'crossing.shallows'];
  for (const id of bed) expect(states.find((s) => s.id === id)!.place).toBeUndefined();
  expect(walker.at).toBe(bed[0]);
  for (const next of bed.slice(1)) {
    const from = walker.at;
    act('set down', 'lantern');
    expect(messagesShowing(table, walker)).not.toContain('lantern.dropped');
    act('wait', undefined, table.numbers.dropSeconds);
    expect(messagesShowing(table, walker)).toContain('lantern.dropped');
    act('wade');
    expect(walker.at).toBe(next);
    expect(walker.lies.lantern).toBe(from);
    expect(walker.seconds.lantern).toBe(table.numbers.dropSeconds);
    expect(messagesShowing(table, walker)).toContain('lantern.dropped');
    act('wait', undefined, table.numbers.returnSeconds);
    expect(withinReach(table, walker, 'lantern')).toBe(true);
    act('pick up', 'lantern');
    expect(walker.tools.lantern).toBe('hand');
    expect(messagesShowing(table, walker)).not.toContain('lantern.dropped');
  }
  act('stow', 'machete');
  act('stow', 'lantern');
  act('take', 'disc');
  act('set down', 'disc');
  act('climb');
  outside('disc');
  act('walk');
  act('hold', 'machete');
  act('cut', 'vines');
  act('walk');
  act('cut', 'vines');
  act('stow', 'machete');
  act('walk back');
  act('walk back');
  outside('disc');
  act('walk back');
  expect(walker.at).toBe('gate.backShallows');
  expect(states.find((s) => s.id === walker.at)!.place).toBe('crossing.shallows');
  expect(walker.lies.disc).toBe('crossing.shallows');
  act('pick up', 'disc');
  act('set down', 'disc');
  expect(walker.lies.disc).toBe('gate.backShallows');
  act('climb');
  outside('disc');
  act('walk back');
  act('pick up', 'disc');
  expect(walker.tools.disc).toBe('hand');
});

describe('a close grip across an open, flat border', () => {
  // The real hands at the boardwalk and roots presets. The test floor puts one tick
  // between places; only the feet change places, only the hands report pickups.
  function trial(kind: 'open' | 'gap' | 'wall' | 'high' | 'low' | 'lost' | 'murals' | 'uncut') {
    const hall = kind === 'murals' || kind === 'uncut';
    const preset = hall ? 'roots' : 'boardwalk';
    const base = presetPlace(sources, preset);
    const stride = cfg.walk.walkSpeedMps / hz;
    const strip = (from: number, to: number, top = 0, height = 1): Shape => {
      const [x, z] = spot(base, (from + to) / 2, 0);
      return { kind: 'box', centre: [x, base.p[1] + top - height / 2, z], size: [2, height, to - from], turnYDeg: base.yawDeg };
    };
    const route = hall ? ['roots.curtains', 'roots.thin'] : ['boardwalk.curtain', 'landing.run', 'landing.dock'];
    const ground: Ground = {
      floors: [{ id: 'near', shape: strip(-1, 0.4) }],
      solids: kind === 'wall' ? [{ id: 'wall', shape: strip(0.39, 0.41, 2, 2) }] : [],
      waters: [],
      places: route.map((state, i) => ({ state, shape: strip((i - 0.4) * stride, (i + 0.4) * stride) })),
    };
    if (kind !== 'lost') ground.floors.push({ id: 'far', shape: strip(kind === 'gap' ? 0.401 : 0.4, 2, kind === 'high' ? 0.05 : kind === 'low' ? -0.05 : 0) });
    const scene: System = {
      name: 'test border', ground: () => ground, make: () => null,
      step(slot, tick) {
        if (kind === 'murals' && tick.tick === 1) tick.act({ verb: 'cut', thing: 'roots' });
        return slot;
      },
    };
    const w = makeWorld(sources, [scene, ...hands]);
    let s = makeState(w, cfg.seed, preset);
    const tick = (closed: boolean, forward = 0, height = 0.45) => {
      const inputs = stillInputs(w);
      inputs.hands.other.p = [0, height, -0.65];
      inputs.grip.other = closed;
      inputs.move.forward = forward;
      const r = stepState(w, s, inputs);
      s = r.state;
      return s.walker.table;
    };
    const cross = (from: string, to: string, forward: number) => {
      expect(tick(false).lies.lantern).toBe(from);
      const there = tick(false, forward);
      expect(there.at).toBe(to);
      expect(there.tools.lantern).toBe('down');
      expect(there.lies.lantern).toBe(from);
      expect(step(w.table, there, { verb: 'pick up', thing: 'lantern' }).ok).toBe(false);
      expect(tick(true, 0, 1).tools.lantern).toBe('down');
      tick(false);
      return tick(true).tools.lantern;
    };
    expect(tick(true).tools.lantern).toBe('hand');
    return { tick, cross };
  }

  it('takes the lantern both ways on the planks, never by a table command or a distant grip', () => {
    const { cross } = trial('open');
    expect(cross('boardwalk.curtain', 'landing.run', 1)).toBe('hand');
    expect(cross('landing.run', 'landing.dock', 1)).toBe('hand');
    expect(cross('landing.dock', 'landing.run', -1)).toBe('hand');
    expect(cross('landing.run', 'boardwalk.curtain', -1)).toBe('hand');
  });

  it('accepts only the uncovered murals, not their movement alias', () => {
    expect(trial('murals').cross('roots.murals', 'roots.thin', 1)).toBe('hand');
    expect(trial('uncut').cross('roots.curtains', 'roots.thin', 1)).toBe('down');
  });

  it('does not reach across a gap, through a wall, up or down a step, or recover a lost item', () => {
    for (const kind of ['gap', 'wall', 'high', 'low'] as const) {
      expect(trial(kind).cross('boardwalk.curtain', 'landing.run', 1), kind).toBe('down');
    }
    const { tick } = trial('lost');
    expect(tick(false).tools.lantern).toBe('lost');
    expect(tick(false, 1).at).toBe('landing.run');
    expect(tick(true).tools.lantern).toBe('lost');
  });
});

it('keeps the original lie and words until the flood starts or the boat leaves', () => {
  const { dropSeconds, returnSeconds } = table.numbers;
  for (const [from, thing, action, to, gone, back] of [
    ['heart.chamber', 'lantern', 'walk', 'heart.altar', 'escape.altar', 'rides'],
    ['escape.forecourt', 'idol', 'run', 'escape.flight', 'escape.boat', 'hand'],
  ]) {
    let { walker } = startWalk(table, cfg.seed);
    const act = (verb: string, item?: string, seconds?: number) => {
      const result = step(table, walker, { verb, thing: item, seconds });
      expect(result.ok, `${walker.at}: ${verb}`).toBe(true);
      walker = result.walker;
    };
    for (const input of outlineOf(table)) {
      if (walker.at === from) break;
      act(input.verb, input.thing);
    }
    expect(walker.at).toBe(from);
    if (thing === 'lantern') act('hold', thing);
    act('set down', thing);
    act('wait', undefined, dropSeconds);
    const words = `${thing}.dropped`;
    expect(messagesShowing(table, walker)).toContain(words);
    act(action);
    expect(walker.at).toBe(to);
    expect(states.find((s) => s.id === to)!.place).toBeUndefined();
    const accessible = () => {
      expect(walker.lies[thing]).toBe(from);
      expect(walker.seconds[thing]).toBe(dropSeconds);
      expect(messagesShowing(table, walker)).toContain(words);
      // Check both choices from this state: pick it up, or leave it behind.
      const pickup = step(table, walker, { verb: 'pick up', thing });
      expect(pickup.ok).toBe(true);
      expect(pickup.walker.tools[thing]).toBe('hand');
      expect(messagesShowing(table, pickup.walker)).not.toContain(words);
    };
    accessible();
    act('wait', undefined, returnSeconds);
    accessible();
    if (thing === 'lantern') {
      act('cut', 'roots');
      expect(walker.at).toBe('heart.freed');
      accessible();
      act('stow', 'machete');
      act('take', 'idol');
    } else act('board', 'boat');
    expect(walker.at).toBe(gone);
    expect(walker.lies[thing]).toBeUndefined();
    expect(walker.seconds[thing]).toBe(0);
    expect(messagesShowing(table, walker)).not.toContain(words);
    expect(step(table, walker, { verb: 'pick up', thing }).ok).toBe(false);
    act('wait', undefined, returnSeconds - 1 / hz);
    expect(walker.tools[thing]).toBe('lost');
    act('wait', undefined, 1 / hz);
    expect(walker.tools[thing]).toBe(back);
    expect(messagesShowing(table, walker)).not.toContain(words);
  }
});

it('still requires a close hand on the chamber floor after stepping to the altar', () => {
  const base = presetPlace(sources, 'heart');
  const ground = testGround(base, rise);
  const stride = cfg.walk.walkSpeedMps / hz;
  const [x, z] = spot(base, stride, 0);
  ground.places.push({ state: 'heart.altar', shape: { kind: 'box', centre: [x, base.p[1], z], size: [1, 1, stride], turnYDeg: base.yawDeg } });
  const floor: System = { name: 'test chamber', ground: () => ground, make: () => null, step: (slot) => slot };
  const w = makeWorld(sources, [floor, ...hands]);
  let s = makeState(w, cfg.seed, 'heart');
  const tick = (closed: boolean, height: number, forward = 0) => {
    const inputs = stillInputs(w);
    inputs.hands.main.p = [0, height, -0.65];
    inputs.grip.main = closed;
    inputs.move.forward = forward;
    s = stepState(w, s, inputs).state;
    return s.walker.table;
  };
  tick(true, 0.15);
  expect(tick(false, 0.15).lies.machete).toBe('heart.chamber');
  expect(tick(false, 0.15, 1).at).toBe('heart.altar');
  expect(tick(true, 1).tools.machete).toBe('down');
  tick(false, 0.15, -1);
  expect(s.walker.table.at).toBe('heart.altar');
  expect(tick(true, 0.15).tools.machete).toBe('hand');
});
