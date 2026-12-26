import assert from 'node:assert/strict';
import { test } from 'vitest';
import { Stream } from '../core/random.ts';
import type { Pose, WalkerPart, WorldState } from '../walk/contract.ts';
import { readWalkSources } from '../walk/sources-node.ts';
import { makeWorld, setBackPresets, slotOf, stepState, stillInputs, tableAt } from '../walk/state.ts';
import { drawing, partOf } from './draw.ts';
import { buildOf, HAND_NAMES } from './numbers.ts';
import { sizeOf } from './places.ts';
import { settle, type HandsSlot } from './slot.ts';
import { systems } from './systems.ts';

const hands = systems[0];
// Only the floor under the opening palm is needed from the scene.
const world = makeWorld(readWalkSources(process.cwd()), [{
  ...hands,
  ground: () => ({
    floors: [{ id: 'causeway', shape: { kind: 'box', centre: [0, -.5, 16.8], size: [2, 1, 2], turnYDeg: 0 } }],
    solids: [], waters: [], places: [],
  }),
}]);
const discSize = sizeOf(world, world.table.tools.find(t => t.id === 'disc')!);
const radiusM = Math.hypot(...buildOf(world).handSizeM) / 2;
const ticks = Math.ceil(discSize[0] / world.sources.config.walk.walkSpeedMps / world.tickSeconds);
const still = stillInputs(world);
const slot = (state: WorldState) => slotOf<HandsSlot>(state, hands.name);

function step(before: WorldState, closed: boolean, y: number, spread = .22, x = 0) {
  const palm = (side: number): Pose => ({ p: [x + side * spread, y, -.45], q: [0, 0, 0, 1] });
  return stepState(world, before, {
    ...still, grip: { main: closed, other: closed }, hands: { main: palm(1), other: palm(-1) },
  }).state;
}

function held() {
  const seed = 1, preset = 'causeway.vines';
  const start = tableAt(world, seed, preset);
  const walker: WalkerPart = {
    rig: { p: [0, 0, 16.8], yawDeg: 0 }, feet: [0, 0, 16.8],
    head: { ...still.head, p: [0, still.head.p[1], 16.8] },
    hands: { main: { p: [.22, 1.5, 16.35], q: still.head.q }, other: { p: [-.22, 1.5, 16.35], q: still.head.q } },
    grip: still.grip, gait: 'still', waterYM: null, depthM: 0, setBack: null, flashTicks: 0,
    table: { ...start, at: preset, tools: { ...start.tools, disc: 'hand', lantern: 'rides', machete: 'rides' } },
  };
  // Close on the initially loose disc before opening either hand.
  const initial = settle(world, null, walker, walker.table, true);
  return step({ seed, preset, walker, tick: 0, slots: { [hands.name]: initial } }, true, 1.5);
}

function model(list: ReturnType<typeof drawing.draw>, name: string) {
  const file = list.find(d => 'part' in d && d.part === partOf(name));
  assert.ok(file && 'pose' in file);
  return file;
}

const draw = (state: WorldState) => drawing.draw(slot(state), state.tick, world);
const disc = (state: WorldState) => model(draw(state), 'disc');

function palms(state: WorldState, live: boolean) {
  const list = draw(state);
  return HAND_NAMES.map(hand => {
    const file = model(list, hand);
    const press = 'carryPress' in file ? file.carryPress : undefined;
    if (!live) {
      assert.equal(press, undefined);
      return null;
    }
    assert.ok(press);
    assert.equal(press.length, 1);
    const [palm] = press;
    const centre = slot(state).hands[hand].pose.p;
    assert.ok(Math.hypot(...palm.at.map((v, i) => v - centre[i])) < 1e-6);
    assert.ok(Math.hypot(...palm.at.map((v, i) => v - file.pose.p[i])) > 1e-6);
    assert.equal(palm.radiusM, radiusM);
    assert.equal(palm.strength ?? 1, 1);
    assert.equal(palm.depthOnly, true);
    return [...palm.at];
  });
}

function contacts(state: WorldState) {
  const file = disc(state);
  return 'carryPress' in file ? file.carryPress?.map(({ at, radiusM, strength = 1 }) => ({ at: [...at], radiusM, strength })) : undefined;
}

function full(state: WorldState) {
  const part = slot(state);
  assert.equal(part.things.disc.place, 'hand');
  assert.equal(part.hands.main.holds, 'disc');
  assert.equal(part.hands.other.holds, 'disc');
  const [x, y, z] = discSize;
  palms(state, false);
  const spheres = [
    { at: disc(state).pose.p, radiusM: Math.hypot(Math.max(x, z), y) / 2 },
    { at: part.hands.main.pose.p, radiusM }, { at: part.hands.other.pose.p, radiusM },
  ];
  assert.deepEqual(contacts(state), spheres.map(s => ({ ...s, strength: 1 })));
  return spheres;
}

test('opening both hands leaves the last carry contacts to fade by walk ticks, not draws', () => {
  const carrying = held();
  const expected = full(carrying);
  let drawn = step(carrying, false, 1.2, .15);
  let skipped = step(held(), false, 1.2, .15);
  assert.equal(drawn.walker.table.tools.disc, 'down');
  assert.notDeepEqual(disc(drawn).pose.p, expected[0].at);
  const previous = [1, 1, 1];
  let last = palms(drawn, true);
  for (let age = 0; age < ticks; age++) {
    assert.equal(slot(drawn).things.disc.place, 'down');
    const press = contacts(drawn);
    assert.ok(press);
    assert.deepEqual(press.map(({ at, radiusM }) => ({ at, radiusM })), expected);
    press.forEach(({ strength }, i) => {
      assert.ok(Number.isFinite(strength) && strength > 0);
      if (age === 0) assert.equal(strength, 1);
      else assert.ok(strength < previous[i]);
      previous[i] = strength;
    });
    assert.deepEqual(contacts(drawn), press);
    if (age === ticks - 1) assert.deepEqual(contacts(skipped), press);
    drawn = step(drawn, false, 1 + age / ticks);
    skipped = step(skipped, false, 1 + age / ticks);
    const now = palms(drawn, true);
    now.forEach((at, i) => assert.notDeepEqual(at, last[i]));
    last = now;
  }
  assert.equal(contacts(drawn), undefined);
  assert.equal(contacts(skipped), undefined);
  const later = step(drawn, false, 1.3, .3);
  assert.equal(contacts(later), undefined);
  palms(later, true).forEach((at, i) => assert.notDeepEqual(at, last[i]));
});

test('a set-back clears the release and a new grip presses only at its own pose', () => {
  const down = step(held(), false, 1.2, .15);
  assert.ok(contacts(down));
  const { seed, tick, walker } = down;
  assert.ok(hands.putBack);
  const reset = hands.putBack(slot(down), {
    world, seed, tick: tick + 1, walker, before: down, row: setBackPresets(world)[0].row,
    stream: (part = '') => new Stream(seed, `hands/back/${tick + 1}/${part}`),
  });
  assert.equal(contacts({ ...down, tick: tick + 1, slots: { [hands.name]: reset } }), undefined);
  const pose = slot(down).things.disc.pose;
  assert.ok(pose);
  const picked = step(down, true, pose.p[1], .1, pose.p[0]);
  full(picked);
  const raised = step(picked, true, 1.1);
  full(raised);
  assert.deepEqual(contacts(step(raised, false, 1)), contacts(raised));
});

test('every release step respects peak speed and a late pickup replaces the old grip', () => {
  let down = step(held(), false, 1.2, .15);
  for (let left = ticks; left > 0; left--) {
    const press = contacts(down);
    assert.ok(press);
    assert.equal(press.length, 3);
    if (left === 4) {
      for (const { strength } of press) assert.ok(strength <= 1 / ticks);
      const pose = slot(down).things.disc.pose;
      assert.ok(pose);
      const picked = step(down, true, pose.p[1], .1, pose.p[0]);
      assert.ok(slot(picked).discRelease == null);
      const grip = full(picked);
      assert.notDeepEqual(grip[0].at, press[0].at);
      const reopened = step(picked, false, 1);
      assert.deepEqual(contacts(reopened), contacts(picked));
    }
    down = step(down, false, 1.2, .15);
    const next = contacts(down);
    if (left === 1) assert.equal(next, undefined);
    else assert.ok(next && next.length === press.length);
    press.forEach(({ strength }, i) => {
      const delta = strength - (next?.[i].strength ?? 0);
      assert.ok(delta > 0 && delta <= 1.5 / ticks + 1e-12);
    });
  }
});
