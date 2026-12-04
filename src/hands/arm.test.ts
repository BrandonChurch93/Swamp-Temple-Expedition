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
// The elbow (the lead's note n2130 of Dec 3, 2026, 10:45 PM MT, point 2): the forearm turns about an elbow that
// stays at the walker's side. At every tick the elbow lies the forearm's own length from the wrist; where the
// wrist stands no farther from the shoulder than the upper arm is long, the arm is wholly bent and the elbow lies
// the upper arm's length from the shoulder; past the arm's reach the arm is straight, the elbow on the line from
// the wrist to the point behind the walker (elbowOf). Broken copy: with the elbow left on that line at every
// tick, as it was before the arm had a joint, it lies farther from the shoulder than the upper arm is long.
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Vec3 } from '../core/draw.ts';
import { buildOf as performBuild } from '../perform/numbers.ts';
import { worldOf } from '../perform/perform-node.ts';
import { perform } from '../perform/take.ts';
import { framed, inFrame } from '../perform/view.ts';
import { slotOf } from '../walk/state.ts';
import { HANDS, HAND_NAMES, buildOf, type HandName } from './numbers.ts';
import { armEnd, elbowAt, elbowOf, hangsOf, shoulderOf, skinPose } from './rig.ts';
import skin from './skin.json';
import { MAIN_HAND_SIDE, OTHER_HAND_SIDE } from '../capture/hand-side.ts';
import type { HandsSlot } from './slot.ts';

const world = worldOf(resolve(import.meta.dirname, '..', '..'));

interface Sight { tick: number; hand: HandName; holds: string | null; points?: number }
const seen: Sight[] = [];
const fromTop: Sight[] = [];
const elbowsUp: Sight[] = [];
/** The ticks at which the elbow did not lie where the two lengths of the arm put it. */
const elbowsOff: (Sight & { fromWristM: number; fromShoulderM: number })[] = [];
/** How many hand-ticks had the wrist no farther from the shoulder than the upper arm is long, where the arm is wholly bent, and how many past the arm's reach, where it is straight. */
const reach = { within: 0, past: 0 };
const elbowsNotHung: (Sight & { hangsM: number })[] = [];
/** The slack of a length, in metres: the sum of rounding in the turns. The file's own, no number of the world. */
const SLACK_M = 1e-6;
const apart = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** The ticks at which a hand's wrist stood in view, by what the hand held ('' for a free hand): the arm is looked at where it shows. */
const inView = new Map<string, number>();
let ticks = 0;
/** No bound of this file's own on the playing of the take: it reads no clock, and the run as a whole is held by the runner. */
const NO_CLOCK = 0;
/** Each of the arm's two lengths is looked at in this many places, from the wrist to the elbow and from the elbow to the arm's end. The file's own, no number of the world. */
const ALONG = 32;

beforeAll(() => {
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
      // The elbow the forearm aims at lies below the eyes, where they are at this tick (ducked, they are lower than the standing height).
      const elbow = elbowOf(world, slot, hand);
      if (!(elbow[1] < head.p[1])) elbowsUp.push({ tick: state.tick, hand, holds });
      // The elbow of the arm: the forearm's own length from the wrist, and within the reach the upper arm's length from the shoulder.
      const side = hand === 'main' ? MAIN_HAND_SIDE : OTHER_HAND_SIDE;
      const fore = Math.hypot(...(skin.hands[side].arm.elbow as [number, number, number]));
      const upper = buildOf(world).arm.upperArmM;
      const joint = elbowAt(world, slot, hand);
      const shoulder = shoulderOf(world, slot, hand);
      const within = apart(wrist, shoulder) <= Math.max(fore, upper);
      const past = apart(wrist, shoulder) >= fore + upper;
      if (within) reach.within += 1;
      if (past) reach.past += 1;
      const fromWristM = apart(joint, wrist);
      const fromShoulderM = apart(joint, shoulder);
      // Past the reach the elbow lies on the line from the wrist to the point behind the walker: the forearm's length along it.
      const aim = elbowOf(world, slot, hand);
      const line = apart(aim, wrist);
      const onLine: Vec3 = [wrist[0] + ((aim[0] - wrist[0]) * fore) / line, wrist[1] + ((aim[1] - wrist[1]) * fore) / line, wrist[2] + ((aim[2] - wrist[2]) * fore) / line];
      if (Math.abs(fromWristM - fore) > SLACK_M || (within && Math.abs(fromShoulderM - upper) > SLACK_M) || (past && apart(joint, onLine) > SLACK_M)) elbowsOff.push({ tick: state.tick, hand, holds, fromWristM, fromShoulderM });
      // Within the reach the elbow hangs from the line between shoulder and wrist: down and out to its own side (hangsOf), never up and in before his face.
      if (within && apart(wrist, shoulder) > SLACK_M) {
        const along = [0, 1, 2].map((axis) => (wrist[axis] - shoulder[axis]) / apart(wrist, shoulder));
        const run = [0, 1, 2].reduce((sum, axis) => sum + (joint[axis] - shoulder[axis]) * along[axis], 0);
        const hangs = hangsOf(slot, hand);
        const hangsM = [0, 1, 2].reduce((sum, axis) => sum + (joint[axis] - shoulder[axis] - along[axis] * run) * hangs[axis], 0);
        if (!(hangsM > -SLACK_M)) elbowsNotHung.push({ tick: state.tick, hand, holds, hangsM });
      }
      const first = framed(world, head, wrist);
      if (!inFrame(first)) continue;
      inView.set(holds ?? '', (inView.get(holds ?? '') ?? 0) + 1);
      // From the wrist along the forearm to the elbow and on along the upper arm to the middle of its end: where the arm leaves the frame, and by which side.
      const middle = end[end.length - 1];
      let last = first;
      for (let i = 1; i <= 2 * ALONG; i += 1) {
        const [from, to, share] = i <= ALONG ? [wrist, joint, i / ALONG] : [joint, middle, (i - ALONG) / ALONG];
        const at: Vec3 = [from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share, from[2] + (to[2] - from[2]) * share];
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

  it('bends at an elbow that stays at his side: the forearm\'s length from the wrist and, with the hand held near, the upper arm\'s length from the shoulder; held out past its reach it is straight', () => {
    // The take holds both: wrists held near, where the arm is wholly bent, and wrists held out past its reach, where it is straight.
    expect(reach.within).toBeGreaterThan(0);
    expect(reach.past).toBeGreaterThan(0);
    expect({ ticksWithTheElbowOff: elbowsOff.length, first: elbowsOff.slice(0, 5) }).toEqual({ ticksWithTheElbowOff: 0, first: [] });
    expect({ ticksWithTheElbowNotHung: elbowsNotHung.length, first: elbowsNotHung.slice(0, 5) }).toEqual({ ticksWithTheElbowNotHung: 0, first: [] });
  });
});
