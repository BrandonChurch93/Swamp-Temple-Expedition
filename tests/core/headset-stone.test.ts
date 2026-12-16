// A loose stone in a hand of a session, drawn where the device has that hand at each drawn frame (the lead's word
// SS-9 of Dec 14, 2026, point 3: "a loose stone held in a hand that the device tracks is drawn at that hand's
// tracked pose at that frame"). The stone came into the tree beside the hands of a frame (src/hands/stones.ts and
// src/hands/tracked.ts, joined in src/hands/draw.ts), and no case held the two together.
// No page and nothing drawn here: the whole world of the site and the page's own seam, as
// tests/core/headset-hands.test.ts lays them, on poses written by the test. What the case holds is the picture
// of a frame, the list of things the page draws; how that list comes to an eye is held by the page's own files.
// What is held, each failing on a broken copy of what it guards:
//   - the stone of a frame is under the palm of the hand as the device has it at that frame, turned with it,
//     where a tick made with that pose lays it; and that is not where the state of the last tick has it;
//   - a stone in a hand the device does not track stays where the state has it;
//   - the picture of a frame writes no state, and the state's own picture still draws the stone where the state has it.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { viewCameras } from '../../src/build/view-cameras.ts';
import { walkSeam } from '../../src/capture/walked.ts';
import { gatherDrawings, gatherHandsSlots, gatherRigSlots } from '../../src/capture/world.ts';
import type { DrawThing } from '../../src/core/draw.ts';
import { HANDS, HAND_NAMES, buildOf, type HandName } from '../../src/hands/numbers.ts';
import type { HandsSlot } from '../../src/hands/slot.ts';
import { STONE_PART, holdPoint, type Stone } from '../../src/hands/stones.ts';
import { handInputs } from '../../src/hands/testing.ts';
import { handInWorld } from '../../src/hands/tracked.ts';
import type { Pose, TickInputs, Vec3, WorldState } from '../../src/walk/contract.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeState, makeWorld } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';

const ROOT = resolve(__dirname, '..', '..');
const CONFIG = JSON.parse(readFileSync(resolve(ROOT, 'config', 'showcase.json'), 'utf8'));
const LAYOUT = JSON.parse(readFileSync(resolve(ROOT, ...CONFIG.world.layout.path.split('/')), 'utf8'));
const world = makeWorld(readWalkSources(ROOT), gatherSystems());
/** The seam of the page: every folder's drawing, as src/capture/walked.ts lays it (loadWorld), without the look's hook. */
const page = walkSeam(world, gatherDrawings(), { roundSides: CONFIG.engine.standInRoundSidesCount, rigSlots: gatherRigSlots(), handsSlots: gatherHandsSlots(), viewCameras: viewCameras(CONFIG, LAYOUT) });
const N = buildOf(world);
/** The unit the config lays the one stone of the site in: its preset is where the walker stands beside it. */
const UNIT: string = N.stones.lie[0].unit;
/** How far under a hand's point the stone's middle is held (src/hands/stones.ts, holdPoint). */
const PALM = (N.handSizeM[1] + N.stones.acrossM) / 2;
/** A hundredth of a millimetre: the sums of the test, not a number of the world. */
const HAIR_M = 1e-5;

const slotOf = (state: WorldState): HandsSlot => state.slots[HANDS] as HandsSlot;
const stoneOf = (state: WorldState): Stone => {
  const stone = slotOf(state).stones?.stones[0];
  if (!stone) throw new Error('The test: the world of the site holds no stone.');
  return stone;
};
const bytes = (value: unknown): string => JSON.stringify(value);
const apart = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const carries = (state: WorldState) => ({ rig: state.walker.rig, ...(state.walker.sunkM ? { sunkM: state.walker.sunkM } : {}) });
/** A pose of the rig's frame moved by a few centimetres and turned about its own x: a hand that moved as a hand moves. */
function moved(pose: Pose, by: readonly [number, number, number], turn: number): Pose {
  const [x, y, z, w] = pose.q;
  const [s, c] = [Math.sin(turn / 2), Math.cos(turn / 2)];
  const q: [number, number, number, number] = [w * s + x * c, y * c + z * s, z * c - y * s, w * c - x * s];
  const len = Math.hypot(...q);
  return { p: [pose.p[0] + by[0], pose.p[1] + by[1], pose.p[2] + by[2]], q: [q[0] / len, q[1] / len, q[2] / len, q[3] / len] };
}
/** The stone as a picture draws it: its one built file of the list (the model src/hands/draw.ts lays for a loose stone), by the stone's own id. Read as a stand-in until the stone's body was made; the lead's ruling SS-35 of Dec 15, 2026, point 4. */
function drawnStone(things: readonly DrawThing[], id: string): { pose: Pose } {
  const found = things.filter((t) => t.is === 'model' && t.part === STONE_PART && t.piece === id);
  expect(found.length, `the stone ${id} is drawn once`).toBe(1);
  return found[0] as unknown as { pose: Pose };
}

/**
 * The walker beside the stone, with the stone in a hand: the hand sets down what it holds (it grips it and opens),
 * then closes on the stone where it lies, as src/hands/stones.test.ts does it in the world of the site. Gives the
 * state after that tick and the inputs the tick was made with.
 */
function stoneIn(hand: HandName): { state: WorldState; inputs: TickInputs } {
  let state = makeState(world, CONFIG.seed, UNIT);
  let inputs: TickInputs = page.still(state);
  const tick = (ask: Parameters<typeof handInputs>[2]): void => { inputs = handInputs(world, state, ask); state = page.step(state, inputs).state; };
  const lies = stoneOf(state).at as Vec3;
  expect(stoneOf(state).is, 'the stone lies as the world is made').toBe('lies');
  if (slotOf(state).hands[hand].holds !== null) {
    const aside = state.walker.hands[hand].p;
    expect(Math.hypot(aside[0] - lies[0], aside[2] - lies[2]), `${hand}: what the hand sets down lies out of the stone's reach`).toBeGreaterThan(N.reachM * 2);
    tick({ [hand]: { closed: true } });
    tick({ [hand]: { closed: false } });
    expect(slotOf(state).hands[hand].holds, `${hand}: the hand is free`).toBeNull();
  }
  const at: Vec3 = [lies[0], lies[1] + N.stones.acrossM / 2, lies[2]];
  tick({ [hand]: { at, closed: false } });
  tick({ [hand]: { at, closed: true } });
  expect(stoneOf(state).is, `${hand}: the stone is in the hand`).toBe('held');
  expect(stoneOf(state).hand, `${hand}: in this hand`).toBe(hand);
  return { state, inputs };
}

describe('a frame of a session: a loose stone in a hand the device tracks', () => {
  it('is drawn under the palm of that hand as the device has it at the frame, turned with it, where a tick made with that pose lays it, and not where the state of the last tick has it; the state is the same bytes', () => {
    for (const hand of HAND_NAMES) {
      const { state, inputs } = stoneIn(hand);
      const id = stoneOf(state).id;
      const before = bytes(state);
      // The state's own picture: the stone where the last tick has it, under the palm of the hand of that tick.
      const own = drawnStone(page.picture(state).things, id);
      expect(own.pose.p, `${hand}: the state's own picture`).toEqual(stoneOf(state).at);
      // A frame after that tick: the device has both hands a few centimetres on, each turned.
      const now: Record<HandName, Pose> = { main: moved(inputs.hands.main, [0.04, 0.03, -0.05], 0.3), other: moved(inputs.hands.other, [-0.03, 0.05, 0.02], -0.25) };
      const frame = page.picture(state, { tracked: now });
      expect(frame.tracked, `${hand}: the picture names the slot drawn from the device`).toEqual([HANDS]);
      expect(bytes(state), `${hand}: the state is not moved by the picture of a frame`).toBe(before);
      const drawn = drawnStone(frame.things, id);
      // Where the device has the hand at the frame, laid into the world as the walk lays it at a tick.
      const tracked = handInWorld(now[hand], carries(state));
      expect(drawn.pose.p, `${hand}: under the palm of the hand of the frame`).toEqual(holdPoint(world, tracked));
      expect(drawn.pose.q, `${hand}: turned with the hand of the frame`).toEqual(tracked.q);
      expect(Math.abs(apart(drawn.pose.p, tracked.p) - PALM), `${hand}: its middle the palm's measure from the hand's point`).toBeLessThan(HAIR_M);
      // Not the state's place: a frame that drew the stone where the last tick has it is caught here.
      expect(apart(drawn.pose.p, own.pose.p), `${hand}: the stone of the frame stands off the state's own`).toBeGreaterThan(0.03);
      expect(bytes(drawn.pose.q), `${hand}: and is turned off the state's own`).not.toBe(bytes(own.pose.q));
      // The tick the walk would make with the same poses lays the stone where the frame drew it.
      const next = page.step(state, { ...inputs, hands: now }).state;
      expect(next.walker.rig, `${hand}: no floor carried the walker in that tick`).toEqual(state.walker.rig);
      expect(stoneOf(next).is, `${hand}: the stone stays in the hand`).toBe('held');
      for (const i of [0, 1, 2]) expect((stoneOf(next).at as Vec3)[i], `${hand}: the tick with the same pose`).toBeCloseTo(drawn.pose.p[i], 9);
    }
  });

  it('in a hand the device does not track stays where the state has it, while the hand the device tracks is drawn where the device has it', () => {
    for (const hand of HAND_NAMES) {
      const free: HandName = hand === 'main' ? 'other' : 'main';
      const { state, inputs } = stoneIn(hand);
      const id = stoneOf(state).id;
      const own = drawnStone(page.picture(state).things, id);
      // The device gives the other hand alone, moved.
      const frame = page.picture(state, { tracked: { [free]: moved(inputs.hands[free], [0.04, 0.03, -0.05], 0.3) } });
      expect(frame.tracked, hand).toEqual([HANDS]);
      expect(bytes(drawnStone(frame.things, id).pose), `${hand}: the stone of a hand that is not tracked`).toBe(bytes(own.pose));
      // And with this hand alone tracked, the stone goes with it.
      const with_ = moved(inputs.hands[hand], [-0.03, 0.05, 0.02], -0.25);
      const alone = page.picture(state, { tracked: { [hand]: with_ } });
      expect(drawnStone(alone.things, id).pose.p, `${hand}: tracked alone`).toEqual(holdPoint(world, handInWorld(with_, carries(state))));
    }
  });
});
