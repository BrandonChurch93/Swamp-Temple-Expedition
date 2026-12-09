// The contract of the one state (./contract.ts): the same seed and inputs step to the same state.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import type { TickInputs } from './contract.ts';
import type { Ceiling } from './contract.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, slotOf, stepState, stillInputs } from './state.ts';
import { gatherSystems } from './systems.ts';
import { flatFloor, idleSystem } from './testworld.ts';

const ROOT = resolve(__dirname, '..', '..');
const sources = readWalkSources(ROOT);
const start = sources.layout.areas[0].path[0].p;
const SIDE_M = 40;
const world = makeWorld(sources, [idleSystem('test', flatFloor({ x: start[0], y: start[1], z: start[2] }, SIDE_M))]);

/** A walker who walks forward, turns a little each tick and closes a hand now and then: the inputs of tick n. */
function inputsOf(n: number): TickInputs {
  const still = stillInputs(world);
  return { ...still, move: { forward: 1, right: n % 7 === 0 ? 0.5 : 0, run: n % 5 === 0 }, turnDeg: 1, grip: { main: n % 3 === 0, other: false } };
}

function play(seed: number, ticks: number) {
  let state = makeState(world, seed, 'start');
  const events = [];
  for (let n = 1; n <= ticks; n += 1) {
    const r = stepState(world, state, inputsOf(n));
    state = r.state;
    events.push(...r.events);
  }
  return { state, events };
}

describe('the one state', () => {
  it('a system that does nothing, on a flat test floor, steps to the same state from the same seed and inputs', () => {
    const seed = sources.config.seed;
    const TICKS = 600;
    const a = play(seed, TICKS);
    const b = play(seed, TICKS);
    expect(JSON.stringify(a.state)).toBe(JSON.stringify(b.state));
    expect(JSON.stringify(a.events)).toBe(JSON.stringify(b.events));
    // It is plain data, and it moved: the ticks were counted, the walker left his first place and stayed on the floor.
    expect(structuredClone(a.state)).toEqual(a.state);
    expect(a.state.tick).toBe(TICKS);
    const first = makeState(world, seed, 'start');
    expect(first.tick).toBe(0);
    expect(Math.hypot(a.state.walker.feet[0] - first.walker.feet[0], a.state.walker.feet[2] - first.walker.feet[2])).toBeGreaterThan(0);
    expect(Math.abs(a.state.walker.feet[0] - start[0])).toBeLessThanOrEqual(SIDE_M / 2);
    expect(Math.abs(a.state.walker.feet[2] - start[2])).toBeLessThanOrEqual(SIDE_M / 2);
    expect(a.state.walker.feet[1]).toBe(start[1]);
    expect(slotOf<{ idle: true }>(a.state, 'test')).toEqual({ idle: true });
    // The state of the table is in it, at the table's first state, and the seed is the one given.
    expect(a.state.walker.table.at).toBe(world.table.first);
    expect(a.state.seed).toBe(seed);
    // The systems of the other folders are gathered without a fault, however many of them there are yet.
    expect(Array.isArray(gatherSystems())).toBe(true);
  });

  it('the amount by which a head is laid lower under a roof is one field of the walker\'s part, left out where it is none', () => {
    const seed = sources.config.seed;
    const still = stillInputs(world);
    // On the flat test floor, which has no roof, the field is not in the state at its making nor after a tick.
    const open = stepState(world, makeState(world, seed, 'start'), still).state;
    expect('sunkM' in makeState(world, seed, 'start').walker).toBe(false);
    expect('sunkM' in open.walker).toBe(false);
    // The same floor with one roof over it, handed in as the contract's list (Ground.ceilings): a slab whose
    // underside lies half the eye's height over the floor. The roof's size and height are the test's own.
    const floor = flatFloor({ x: start[0], y: start[1], z: start[2] }, SIDE_M);
    const underM = start[1] + sources.config.walk.eyeHeightM / 2;
    const THICK_M = 0.4;
    const roof: Ceiling = { id: 'test roof', shape: { kind: 'box', centre: [start[0], underM + THICK_M / 2, start[2]], size: [SIDE_M, THICK_M, SIDE_M], turnYDeg: 0 } };
    const roofed = makeWorld(sources, [idleSystem('test', { ...floor, ceilings: [roof] })]);
    expect(roofed.ground.ceilings).toEqual([roof]);
    expect(roofed.ground.solids).toEqual(world.ground.solids);
    const under = stepState(roofed, makeState(roofed, seed, 'start'), still).state;
    // The amount is the head's height over the underside and the room the eye needs under it; the head and both
    // hands are lower by it; the rig stays the point on the floor; nothing else of his part differs.
    const amount = sources.config.walk.eyeHeightM - sources.config.walk.eyeHeightM / 2 + sources.config.engine.cameraNearM;
    expect(under.walker.sunkM).toBeCloseTo(amount, 12);
    expect(under.walker.head.p[1]).toBeCloseTo(underM - sources.config.engine.cameraNearM, 12);
    expect(under.walker.rig).toEqual(open.walker.rig);
    expect(under.walker.feet).toEqual(open.walker.feet);
    const sunk = under.walker.sunkM ?? 0;
    const raised = (p: readonly number[]): number[] => [p[0], p[1] + sunk, p[2]];
    const { sunkM: _amount, ...rest } = under.walker;
    const again = { ...rest, head: { ...rest.head, p: raised(rest.head.p) }, hands: { main: { ...rest.hands.main, p: raised(rest.hands.main.p) }, other: { ...rest.hands.other, p: raised(rest.hands.other.p) } } };
    expect(Object.keys(under.walker).filter((k) => !(k in open.walker))).toEqual(['sunkM']);
    expect(JSON.parse(JSON.stringify(again))).toEqual(JSON.parse(JSON.stringify(open.walker)));
    // It is plain data, and the same seed and inputs give the same amount.
    expect(structuredClone(under)).toEqual(under);
    expect(JSON.stringify(stepState(roofed, makeState(roofed, seed, 'start'), still).state)).toBe(JSON.stringify(under));
  });
});
