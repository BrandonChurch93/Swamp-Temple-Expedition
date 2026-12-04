// What the walk keeps between asks (the lead's note of Dec 4, 2026, 2:59 PM MT: the whole test's time): the
// moving shapes of a slot at a tick (movingOf, ./state.ts) and the acts of a table laid end to end (allActs,
// ./table.ts). What is kept must be what asking afresh gives, at every tick and after every change, and it must
// be asked for again wherever the slot, the tick, the world or a row is another. Each test holds a broken copy: a
// keeping that looks at too little, caught by the same check. The seconds a stretch runs are the test's own;
// every other number is read from the config and the layout.
import { describe, expect, it, vi } from 'vitest';
import { resolve } from 'node:path';
import type { Moving, System, World, WorldState } from './contract.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, movingOf, presetPlace, stepState, stillInputs } from './state.ts';
import { gatherSystems } from './systems.ts';
import { allActs, allStates, buildWalkTable } from './table.ts';
import { SLOW_TEST_MS, flatFloor } from './testworld.ts';
import type { WalkTable } from './types.ts';

vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const cfg = sources.config;
const hz = cfg.clock.tickHz;
const PRESET = allStates(buildWalkTable(sources))[0].unit;
const base = presetPlace(sources, PRESET);
/** The side of the test's floor, in metres: room to stand. */
const FLOOR_SIDE_M = 20;
const ground = flatFloor({ x: base.p[0], y: base.p[1], z: base.p[2] }, FLOOR_SIDE_M);

/** What every system's `moving` gives of a state, asked afresh: no keeping. */
const afresh = (world: World, state: WorldState): { system: string; moving: Moving }[] =>
  world.systems.flatMap((s) => (s.moving ? [{ system: s.name, moving: s.moving(state.slots[s.name], state.tick, world) }] : []));
const written = (list: { system: string; moving: Moving }[]): string => JSON.stringify(list);

/** A floor that moves, of the test's own: it stands by its slot's count and the tick, and counts how often it is asked. */
function counting<S>(name: string, first: S, countOf: (slot: S) => number, next: (slot: S) => S = (slot) => slot): { system: System<S>; asked: () => number } {
  let asked = 0;
  const system: System<S> = {
    name,
    ground: () => ground,
    make: () => first,
    step: (slot) => next(slot),
    moving: (slot, tick) => {
      asked += 1;
      const along = countOf(slot) + tick / hz;
      return { shapes: [], waters: [], floors: [{ id: `${name} floor`, shape: { kind: 'box', centre: [base.p[0] + along, base.p[1] - 1, base.p[2] + FLOOR_SIDE_M], size: [1, 1, 1], turnYDeg: 0 } }] };
    },
  };
  return { system, asked: () => asked };
}

/** The states of a world over some ticks with nobody at the controls, the first of them the one made. */
function stretch(world: World, preset: string, ticks: number): WorldState[] {
  const still = stillInputs(world);
  const out = [makeState(world, cfg.seed, preset)];
  for (let t = 0; t < ticks; t += 1) out.push(stepState(world, out[out.length - 1], still).state);
  return out;
}

/** The first state of a row whose kept moving shapes are not what asking afresh gives, or -1. */
const firstWrong = (world: World, states: WorldState[], ask: (world: World, state: WorldState) => { system: string; moving: Moving }[]): number =>
  states.findIndex((s) => written(ask(world, s)) !== written(afresh(world, s)) || written(ask(world, s)) !== written(afresh(world, s)));

describe('the moving shapes kept by slot and tick', () => {
  it('a state asked of twice is asked of its systems once, and is handed the same', () => {
    const { system, asked } = counting('kept', { n: 0 }, (slot) => slot.n);
    const world = makeWorld(sources, [system]);
    const state = makeState(world, cfg.seed, PRESET);
    const before = asked();
    const one = movingOf(world, state);
    const two = movingOf(world, state);
    // Asked of once more since the state was made: movingOf itself asked once, and its second ask was answered from what was kept.
    expect(asked() - before).toBeLessThanOrEqual(1);
    expect(two[0].moving).toBe(one[0].moving);
    expect(written(two)).toBe(written(afresh(world, state)));
    const again = asked();
    movingOf(world, state);
    movingOf(world, { ...state });
    expect(asked()).toBe(again);
  });

  it('the same slot at another tick, another slot at the same tick, and the same slot in another world are each asked of again', () => {
    const { system, asked } = counting('kept', { n: 0 }, (slot) => slot.n);
    const world = makeWorld(sources, [system]);
    const state = makeState(world, cfg.seed, PRESET);
    movingOf(world, state);
    const at = asked();
    // The same slot, a tick later: the floor has moved though the slot is the same object.
    const later = { ...state, tick: state.tick + 1 };
    expect(later.slots.kept).toBe(state.slots.kept);
    expect(written(movingOf(world, later))).toBe(written(afresh(world, later)));
    expect(written(movingOf(world, later))).not.toBe(written(afresh(world, state)));
    expect(asked()).toBe(at + 3);
    // And the first tick asked of again, after the later one, is the first tick's.
    expect(written(movingOf(world, state))).toBe(written(afresh(world, state)));
    // Another slot at the same tick.
    const other = { ...state, slots: { ...state.slots, kept: { n: 5 } } };
    expect(written(movingOf(world, other))).toBe(written(afresh(world, other)));
    expect(written(movingOf(world, other))).not.toBe(written(afresh(world, state)));
    // The same slot in another world, whose system of the same name stands elsewhere.
    const elsewhere = makeWorld(sources, [counting('kept', { n: 0 }, (slot) => slot.n + 3).system]);
    expect(written(movingOf(elsewhere, state))).toBe(written(afresh(elsewhere, state)));
    expect(written(movingOf(elsewhere, state))).not.toBe(written(movingOf(world, state)));
  });

  it('a slot that is no object is asked of each time', () => {
    const { system, asked } = counting<number>('kept', 0, (slot) => slot);
    const world = makeWorld(sources, [system]);
    const state = makeState(world, cfg.seed, PRESET);
    const at = asked();
    movingOf(world, state);
    movingOf(world, state);
    expect(asked()).toBe(at + 2);
    const other = { ...state, slots: { ...state.slots, kept: 4 } };
    expect(written(movingOf(world, other))).toBe(written(afresh(world, other)));
    expect(written(movingOf(world, other))).not.toBe(written(movingOf(world, state)));
  });

  it('over a stretch of ticks the kept is what asking afresh gives, where the slot stays and where it is new each tick; a keeping by the slot alone is caught', () => {
    const SECONDS = 2;
    const stays = makeWorld(sources, [counting('kept', { n: 0 }, (slot) => slot.n).system]);
    const renews = makeWorld(sources, [counting('kept', { n: 0 }, (slot) => slot.n, (slot) => ({ n: slot.n + 1 })).system]);
    for (const world of [stays, renews]) expect(firstWrong(world, stretch(world, PRESET, SECONDS * hz), movingOf)).toBe(-1);
    // The broken copy: what a slot gave is kept by the slot alone, whatever the tick.
    const bySlot = new WeakMap<object, Moving>();
    const broken = (world: World, state: WorldState) =>
      world.systems.flatMap((s) => {
        if (!s.moving) return [];
        const slot = state.slots[s.name] as object;
        if (!bySlot.has(slot)) bySlot.set(slot, s.moving(slot, state.tick, world));
        return [{ system: s.name, moving: bySlot.get(slot)! }];
      });
    expect(firstWrong(stays, stretch(stays, PRESET, SECONDS * hz), broken)).toBe(1);
    expect(firstWrong(renews, stretch(renews, PRESET, SECONDS * hz), broken)).toBe(-1);
  });

  it('in the world as it is built, from each unit\'s start, the kept is what asking afresh gives at every tick of a stretch', () => {
    const SECONDS = 3;
    const world = makeWorld(sources, gatherSystems());
    const units = [...new Set(allStates(world.table).map((s) => s.unit))];
    expect(units.length).toBeGreaterThan(1);
    let shapes = 0;
    for (const unit of units) {
      const states = stretch(world, unit, SECONDS * hz);
      expect(firstWrong(world, states, movingOf), unit).toBe(-1);
      // Asked of in another order, the last tick first, it is the same.
      expect(firstWrong(world, [...states].reverse(), movingOf), unit).toBe(-1);
      shapes += movingOf(world, states[states.length - 1]).reduce((n, m) => n + m.moving.shapes.length + m.moving.floors.length + m.moving.waters.length, 0);
    }
    // The stretch is no empty one: something moves in the world.
    expect(shapes).toBeGreaterThan(0);
  });
});

describe('the acts of a table kept end to end', () => {
  const laid = (t: WalkTable) => t.areas.flatMap((a) => a.acts);
  const same = (t: WalkTable, ask: (t: WalkTable) => unknown[]): boolean => {
    const got = ask(t);
    const want = laid(t);
    return got.length === want.length && got.every((r, i) => r === want[i]);
  };
  /** The changes a test makes to a table's acts: each leaves a table whose acts are another row of rows. */
  const changes: { name: string; change: (t: WalkTable) => void }[] = [
    { name: 'a row pushed onto an area\'s list', change: (t) => { t.areas[t.areas.length - 1].acts.push({ ...t.areas[0].acts[0] }); } },
    { name: 'an area handed a new list', change: (t) => { t.areas[0].acts = t.areas[0].acts.slice(1); } },
    { name: 'a row taken out of a list', change: (t) => { t.areas[0].acts.splice(0, 1); } },
    { name: 'a row put in the place of another', change: (t) => { t.areas[0].acts[0] = { ...t.areas[0].acts[0] }; } },
    { name: 'two rows of a list changing places', change: (t) => { const a = t.areas[0].acts; [a[0], a[1]] = [a[1], a[0]]; } },
    { name: 'the areas handed anew, the last left out', change: (t) => { t.areas = t.areas.slice(0, -1); } },
  ];

  it('are the areas\' lists end to end, the same list at each ask while no row changes', () => {
    const table = buildWalkTable(sources);
    expect(table.areas[0].acts.length).toBeGreaterThan(1);
    expect(same(table, allActs)).toBe(true);
    expect(allActs(table)).toBe(allActs(table));
    expect(allActs(table).length).toBeGreaterThan(table.areas.length);
    // Another table of the same sources has its own rows.
    const other = buildWalkTable(sources);
    expect(same(other, allActs)).toBe(true);
    expect(allActs(other)).not.toBe(allActs(table));
  });

  it('are laid again after every change a test makes to a table; a keeping by the table alone, or by the lists and their lengths, is caught', () => {
    // The broken copies: one keeps by the table alone; one looks at each list and its length and at no row.
    const byTable = new WeakMap<WalkTable, unknown[]>();
    const tableAlone = (t: WalkTable) => byTable.get(t) ?? (byTable.set(t, laid(t)), byTable.get(t)!);
    const byLists = new WeakMap<WalkTable, { lists: unknown[][]; lengths: number[]; all: unknown[] }>();
    const listsAlone = (t: WalkTable) => {
      const kept = byLists.get(t);
      if (kept && kept.lists.length === t.areas.length && t.areas.every((a, i) => a.acts === kept.lists[i] && a.acts.length === kept.lengths[i])) return kept.all;
      const lists = t.areas.map((a) => a.acts);
      byLists.set(t, { lists, lengths: lists.map((l) => l.length), all: lists.flat() });
      return byLists.get(t)!.all;
    };
    const caught = { tableAlone: 0, listsAlone: 0 };
    for (const { name, change } of changes) {
      const t = buildWalkTable(sources);
      const before = allActs(t);
      tableAlone(t);
      listsAlone(t);
      change(t);
      expect(same(t, allActs), name).toBe(true);
      expect(allActs(t), name).not.toBe(before);
      // And kept again from there on.
      expect(allActs(t), name).toBe(allActs(t));
      if (!same(t, tableAlone)) caught.tableAlone += 1;
      if (!same(t, listsAlone)) caught.listsAlone += 1;
    }
    expect(caught.tableAlone).toBe(changes.length);
    expect(caught.listsAlone).toBeGreaterThan(0);
    expect(caught.listsAlone).toBeLessThan(changes.length);
  });
});
