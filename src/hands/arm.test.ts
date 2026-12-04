// The walker never sees the end of his own arm (the lead's word of Dec 3, 2026, 4:46 PM MT, point 2a): the
// forearm of each hand runs on until its end lies outside his view at every tick of the whole take, with a
// thing in hand and at rest. The end is the file's own: the points of the skin round the far end of the forearm
// and its middle, as the hand-in wrote them from the file's bytes (./skin.json, `arm`), carried to the tick by
// the rig (./rig.ts, armEnd). The view is the one the capture draws from his head, as the performer sums it
// (src/perform/view.ts): no picture is drawn here. The take is played once for this file.
// This test fails on a broken copy of what it guards: with the forearm cut where it was, its end stands in view.
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { buildOf as performBuild } from '../perform/numbers.ts';
import { worldOf } from '../perform/perform-node.ts';
import { perform } from '../perform/take.ts';
import { framed, inFrame } from '../perform/view.ts';
import { slotOf } from '../walk/state.ts';
import { HANDS, HAND_NAMES, type HandName } from './numbers.ts';
import { armEnd, skinPose } from './rig.ts';
import type { HandsSlot } from './slot.ts';

const world = worldOf(resolve(import.meta.dirname, '..', '..'));

interface Sight { tick: number; hand: HandName; holds: string | null; points: number }
const seen: Sight[] = [];
/** The ticks at which a hand's wrist stood in view, by whether the hand held a thing: the arm is looked at where it shows. */
const inView = { held: 0, free: 0 };
let ticks = 0;
/** No bound of this file's own on the playing of the take: it reads no clock, and the run as a whole is held by the runner. */
const NO_CLOCK = 0;

beforeAll(() => {
  perform(world, performBuild(world).wholeTake, world.sources.config.seed, (_was, _inputs, state) => {
    const slot = slotOf<HandsSlot>(state, HANDS);
    const head = state.walker.head;
    ticks += 1;
    for (const hand of HAND_NAMES) {
      const holds = slot.hands[hand].holds;
      if (inFrame(framed(world, head, skinPose(world, slot, hand).p))) inView[holds === null ? 'free' : 'held'] += 1;
      const points = armEnd(world, slot, hand).filter((at) => inFrame(framed(world, head, at))).length;
      if (points > 0) seen.push({ tick: state.tick, hand, holds, points });
    }
  });
}, NO_CLOCK);

describe('the end of the walker\'s arm', () => {
  it('lies outside his view at every tick of the whole take, with a thing in hand and at rest', () => {
    // The take is the whole one, and the hands are in view in it, holding and free: the arm is looked at where it shows.
    expect(ticks).toBeGreaterThan(0);
    expect(inView.held).toBeGreaterThan(0);
    expect(inView.free).toBeGreaterThan(0);
    // No point of the end of either arm stands in the frame at any tick; the first few that do are named.
    expect({ ticksWithTheEndInView: seen.length, first: seen.slice(0, 5) }).toEqual({ ticksWithTheEndInView: 0, first: [] });
  });
});
