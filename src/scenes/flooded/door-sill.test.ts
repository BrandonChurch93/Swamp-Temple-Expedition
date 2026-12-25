// Movement sees the previous slot, not the table's word "open". Start at the last ring and
// let the real grip, sinking mechanism, shapes and movement settle which step gets through.
import { resolve } from 'node:path';
import { expect, it } from 'vitest';
import type { System, World, WorldState } from '../../walk/contract.ts';
import { topOf } from '../../walk/geometry.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeState, makeWorld, movingOf, slotOf, stepState, stillInputs } from '../../walk/state.ts';
import { step } from '../../walk/step.ts';
import { system, UNIT, type FloodedSlot } from './system.ts';

const sources = readWalkSources(resolve(__dirname, '../../..'));
const floorY = -2.2;
const stride = sources.config.walk.wadeSpeedMps / sources.config.clock.tickHz;
// Front of the slab plus the body's radius and 1 mm of air. No reliance on exact tangency.
const stopZ = -38.9 + sources.config.walk.bodyWidthM / 2 + 0.001;
const duration = 120;
const slot = (s: WorldState) => slotOf<FloodedSlot>(s, UNIT);
const shapes = (world: World, s: WorldState) =>
  movingOf(world, s).filter(m => m.system === UNIT).flatMap(m => m.moving.shapes);

function push(world: World, s: WorldState, forward: number, right = 0): WorldState {
  const input = stillInputs(world);
  input.move = { forward, right, run: false };
  return stepState(world, s, input).state;
}

function atDoor(world: World): WorldState {
  const start = makeState(world, sources.config.seed, UNIT);
  let table = start.walker.table;
  expect(table.at).toBe('flooded.foot');
  // Only the earlier catches are staged. Take the same table rows as the approach.
  for (const action of [
    { verb: 'stow', thing: 'lantern' }, { verb: 'duck' }, { verb: 'pull', thing: 'ring 1' },
    { verb: 'rise' }, { verb: 'pull', thing: 'ring 2' }, { verb: 'pull', thing: 'ring 3' },
  ]) {
    const result = step(world.table, table, action);
    expect(result.ok).toBe(true);
    table = result.walker;
  }
  expect(table.at).toBe('flooded.catch3');
  start.walker.table = table;
  start.slots[UNIT] = { at: table.at, sunk: false, share: 0 } satisfies FloodedSlot;
  start.walker.feet = [-0.9, floorY, -38.1];
  start.walker.rig = { p: [...start.walker.feet], yawDeg: 0 };
  const ready = stepState(world, start, stillInputs(world)).state;
  expect(ready.walker.depthM).toBeCloseTo(1, 10);
  expect(slot(ready).share).toBe(0);
  const grip = stillInputs(world);
  grip.hands.other.p = [-0.29, 1.4, -0.35];
  grip.grip.other = true;
  let s = stepState(world, ready, grip).state;
  expect(s.walker.table.at).toBe('flooded.open');
  expect(slot(s).share).toBeCloseTo(1 / duration, 12);
  expect(slot(s).pulls?.other).toBeDefined();

  // This is a walk, not a teleport to the lip. The push stays below a full wading stride.
  const count = 93;
  const right = 0.9 / (count * stride);
  const forward = (-38.1 - stopZ) / (count * stride);
  expect(Math.hypot(right, forward)).toBeLessThan(1);
  for (let i = 0; i < count; i++) s = push(world, s, forward, right);
  expect(s.walker.feet[0]).toBeCloseTo(0, 10);
  expect(s.walker.feet[2]).toBeCloseTo(stopZ, 10);
  expect(slot(s).share).toBeCloseTo(94 / duration, 12);
  return s;
}

function checkOpening(tracked: boolean) {
  const world = makeWorld(sources, [system]);
  let s = atDoor(world);
  const held = [...s.walker.feet];
  let headZ = 0;
  function advance() {
    const input = stillInputs(world);
    if (tracked) {
      headZ -= stride;
      input.head.p[2] = headZ;
    } else input.move.forward = 1;
    s = stepState(world, s, input).state;
  }
  for (let elapsed = 94; elapsed < duration; elapsed++) {
    expect(slot(s).share).toBeCloseTo(elapsed / duration, 12);
    const moving = shapes(world, s);
    expect(moving).toHaveLength(1);
    expect(moving[0]).toMatchObject({ solid: true, touch: false, blocksStep: true });
    // Never substitute a taller box just to defeat the normal step threshold.
    expect(topOf(moving[0].shape) - floorY).toBeCloseTo(2.6 * (1 - elapsed / duration), 10);
    advance();
    expect(s.walker.feet).toEqual(held);
  }
  expect(slot(s).share).toBe(1);
  expect(shapes(world, s)).toHaveLength(0);
  advance();
  expect(s.walker.feet[2]).toBeCloseTo(stopZ - stride, 10);
  expect(s.walker.feet[1]).toBeCloseTo(floorY, 10);
}

it('holds a forward push until the entire slab is down and frees the next step', () => checkOpening(false));
it('holds tracked steps at the same face without storing up movement', () => checkOpening(true));

it('can slide and retreat while the last few centimetres of stone are still up', () => {
  const world = makeWorld(sources, [system]);
  let s = atDoor(world);
  for (let i = 94; i < 117; i++) s = push(world, s, 0);
  const slide = push(world, s, 0.8, 0.6);
  expect(slide.walker.feet[0]).toBeCloseTo(0.6 * stride, 10);
  expect(slide.walker.feet[2]).toBeCloseTo(stopZ, 10);
  const away = push(world, slide, -1);
  expect(slot(away).share).toBeCloseTo(119 / duration, 12);
  expect(away.walker.feet[2]).toBeCloseTo(stopZ + stride, 10);
});

it('still steps over an ordinary moving solid as soon as it is low enough', () => {
  // Separate world and slots: never alter a cached shape in place. Keep even the id the same.
  const ordinary: System<FloodedSlot> = {
    ...system,
    moving(s, tick, w) {
      const m = system.moving!(s, tick, w);
      return { ...m, shapes: m.shapes.map(({ blocksStep: _flag, ...shape }) => shape) };
    },
  };
  const world = makeWorld(sources, [ordinary]);
  let s = atDoor(world);
  for (let i = 94; i < 109; i++) s = push(world, s, 1);
  expect(s.walker.feet[2]).toBeCloseTo(stopZ, 10);
  const height = topOf(shapes(world, s)[0].shape) - floorY;
  expect(height).toBeGreaterThan(0);
  expect(height).toBeLessThan(sources.config.walk.build.stepRiseM);
  for (let i = 109; i < duration; i++) s = push(world, s, 1);
  expect(s.walker.feet[2]).toBeCloseTo(stopZ - 11 * stride, 10);
});
