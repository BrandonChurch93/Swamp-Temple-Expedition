// The walker never sees the end of his own arm, and his arm never comes down into his view from above (the lead's
// words of Dec 3, 2026, 4:46 PM MT, point 2a, and 5:38 PM MT, point 3): the forearm of each hand aims at an elbow
// below his eyes on the hand's own side (./rig.ts, elbowOf) and runs on until its end lies outside his view at
// every tick of the whole take, in every hold of the hands and at rest. The end is the file's own: the points of
// the skin round the far end of the forearm and its middle, as the hand-in wrote them from the file's bytes
// (./skin.json, `arm`), carried to the tick by the rig (armEnd). The views judged are the walker's own at every
// tick of the whole take, as the capture draws them from his head and as the performer sums them
// (src/perform/view.ts): no picture is drawn here. The take is played once for this file.
// This test fails on a broken copy of what it guards: with the forearm cut where it was, its end stands in view;
// with the forearm left to run straight on from the palm, the arm of the hand that holds the blade enters from the top.
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Vec3 } from '../core/draw.ts';
import { buildOf as performBuild } from '../perform/numbers.ts';
import { worldOf } from '../perform/perform-node.ts';
import { perform } from '../perform/take.ts';
import { framed, inFrame } from '../perform/view.ts';
import { slotOf } from '../walk/state.ts';
import { HANDS, HAND_NAMES, buildOf, type HandName } from './numbers.ts';
import { armEnd, elbowOf, skinPose } from './rig.ts';
import type { HandsSlot } from './slot.ts';

const world = worldOf(resolve(import.meta.dirname, '..', '..'));

interface Sight { tick: number; hand: HandName; holds: string | null; points?: number }
const seen: Sight[] = [];
const fromTop: Sight[] = [];
const elbowsUp: Sight[] = [];
/** The ticks at which a hand's wrist stood in view, by what the hand held ('' for a free hand): the arm is looked at where it shows. */
const inView = new Map<string, number>();
let ticks = 0;
/** No bound of this file's own on the playing of the take: it reads no clock, and the run as a whole is held by the runner. */
const NO_CLOCK = 0;
/** The forearm is looked at in this many places from the wrist to its end. The file's own, no number of the world. */
const ALONG = 32;

beforeAll(() => {
  const eyesUp = world.sources.config.walk.eyeHeightM;
  perform(world, performBuild(world).wholeTake, world.sources.config.seed, (_was, _inputs, state) => {
    const slot = slotOf<HandsSlot>(state, HANDS);
    const head = state.walker.head;
    ticks += 1;
    for (const hand of HAND_NAMES) {
      const holds = slot.hands[hand].holds;
      const wrist = skinPose(world, slot, hand).p;
      const end = armEnd(world, slot, hand);
      const points = end.filter((at) => inFrame(framed(world, head, at))).length;
      if (points > 0) seen.push({ tick: state.tick, hand, holds, points });
      // The elbow the forearm aims at lies below the eyes.
      const elbow = elbowOf(world, slot, hand);
      if (!(elbow[1] < slot.body.feet[1] + eyesUp)) elbowsUp.push({ tick: state.tick, hand, holds });
      const first = framed(world, head, wrist);
      if (!inFrame(first)) continue;
      inView.set(holds ?? '', (inView.get(holds ?? '') ?? 0) + 1);
      // From the wrist along the forearm to the middle of its end: where it leaves the frame, and by which side.
      const middle = end[end.length - 1];
      let last = first;
      for (let i = 1; i <= ALONG; i += 1) {
        const at: Vec3 = [wrist[0] + ((middle[0] - wrist[0]) * i) / ALONG, wrist[1] + ((middle[1] - wrist[1]) * i) / ALONG, wrist[2] + ((middle[2] - wrist[2]) * i) / ALONG];
        const f = framed(world, head, at);
        if (!inFrame(f)) {
          // By the top: past the upper edge more than past a side; or gone behind the eyes out of the upper part of the frame.
          const top = f.ahead ? f.y > 1 && f.y > Math.abs(f.x) : last.y > 0 && last.y > Math.abs(last.x);
          if (top) fromTop.push({ tick: state.tick, hand, holds });
          break;
        }
        last = f;
      }
    }
  });
}, NO_CLOCK);

describe('the walker\'s arm', () => {
  it('has its end outside his view at every tick of the whole take, with a thing in hand and at rest', () => {
    // The take is the whole one, and the hands are in view in it, free and holding the blade and the light: the arm is looked at where it shows.
    const n = buildOf(world);
    expect(ticks).toBeGreaterThan(0);
    for (const held of ['', n.bladeThing, n.lightThing]) expect(inView.get(held) ?? 0, `ticks with the wrist in view, holding "${held}"`).toBeGreaterThan(0);
    // No point of the end of either arm stands in the frame at any tick; the first few that do are named.
    expect({ ticksWithTheEndInView: seen.length, first: seen.slice(0, 5) }).toEqual({ ticksWithTheEndInView: 0, first: [] });
  });

  it('comes into his view from below or from the side in every hold, never from the top, toward an elbow below his eyes', () => {
    expect({ ticksWithTheElbowNotBelow: elbowsUp.length, first: elbowsUp.slice(0, 5) }).toEqual({ ticksWithTheElbowNotBelow: 0, first: [] });
    expect({ ticksWithTheArmFromTheTop: fromTop.length, first: fromTop.slice(0, 5) }).toEqual({ ticksWithTheArmFromTheTop: 0, first: [] });
  });
});
