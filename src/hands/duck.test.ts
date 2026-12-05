// The walker's arm while he ducks (the lead's note n2180 of Dec 4, 2026, 12:51 AM MT, point 1): the elbow and the
// shoulder of each arm are placed from where his eyes are at the tick (./rig.ts, elbowOf, shoulderOf; the body's
// `eyesUpM`), not from the standing eye height, so that the forearm comes into his view from below or from the
// side in every state: standing, ducked, crouched, the lowered head. Found by perform_builder on Dec 4, 2026,
// 12:45 AM MT: with the elbow placed from the standing height, a walker ducked under the water with a hand in his
// view had the elbow 0.60 m over his eyes, and his forearm ran up out of the top of his view at 18 ticks.
// The measure is that of ./arm.test.ts (the arm's end outside the view; the arm leaving the view by its lower
// edge or by a side, never by the top; the elbow below the eyes), taken without the performer's take: the walker
// stands still with his eyes at each of a row of heights from walk.eyeHeightM down to engine.desktopLoweredHeadM
// over his feet, looks straight ahead and down, and holds each hand where the walk holds a hand (src/capture/hand-rest.ts:
// where a hand lies that nothing holds, where a reach starts, and reached out), free and holding the blade and
// the light. No picture is drawn.
// This test fails on a broken copy of what it guards: with the elbow placed from the standing eye height, the
// forearm leaves the view by the top at the low heights.
import { describe, expect, it } from 'vitest';
import type { Pose, Vec3 } from '../core/draw.ts';
import { HAND_REST_PATHS, HAND_RESTING_PATHS, handAtRest, handHeld, handResting, lookOf, turnOf, type HandRestKeys, type HandRestingKeys } from '../capture/hand-rest.ts';
import { framed, inFrame } from '../perform/view.ts';
import { HAND_NAMES, buildOf, type HandName } from './numbers.ts';
import { kindOf } from './places.ts';
import { armEnd, elbowAt, elbowOf, skinPose } from './rig.ts';
import { lightTool } from './light.ts';
import { settle } from './slot.ts';
import { Walk } from './testing.ts';

/** The row of eye heights has this many steps from standing down to the lowered head. The file's own, no number of the world. */
const HEIGHTS = 12;
/** The looks tried, each a share of the engine's limit of the tilt of the head: straight ahead, and down by two tenths and four tenths of it. The file's own. */
const LOOKS_OF_LIMIT = [0, -0.2, -0.4];
/** Each of the arm's two lengths is looked at in this many places, as in ./arm.test.ts. The file's own. */
const ALONG = 32;

interface Fault { eyesUpM: number; lookDeg: number; held: string; hold: string; hand: HandName; what: string }

describe('the walker\'s arm while he ducks', () => {
  it('comes into his view from below or from the side, its end outside his view and its elbow below his eyes, at every eye height from standing down to the lowered head, each hand, free and holding', () => {
    const w = new Walk();
    const world = w.world;
    const n = buildOf(world);
    // The keys of `engine` this file reads: where a hand is held and where it rests (src/capture/hand-rest.ts), the head's lowered height, the limit of its tilt, and the farthest a hand is reached out.
    const engine = world.sources.config.engine as unknown as HandRestKeys & HandRestingKeys & { desktopLoweredHeadM: number; desktopPitchLimitDegrees: number; desktopHandFarM: number };
    // The keys of a hand's place are named by the engine's own lists and written nowhere here (tests/core/hand-rest.test.ts: no other folder of src/ names the two keys of a hand that rests).
    const own = ['desktopLoweredHeadM', 'desktopPitchLimitDegrees', 'desktopHandFarM'];
    const asked = [...new Set([...HAND_REST_PATHS, ...HAND_RESTING_PATHS].map((path) => path.split('.')[1]).concat(own))];
    for (const key of asked) expect(Number.isFinite((engine as unknown as Record<string, number>)[key]) && (engine as unknown as Record<string, number>)[key] > 0, `engine.${key}`).toBe(true);
    const standingM = world.sources.config.walk.eyeHeightM;
    const loweredM = engine.desktopLoweredHeadM;
    expect(loweredM).toBeLessThan(standingM);
    const light = lightTool(world);
    const blade = world.table.tools.find((t) => kindOf(world, t.id) === 'blade');
    if (!light || !blade) throw new Error('The table has no light or no blade.');
    const feet = w.state.walker.feet;
    const faults: Fault[] = [];
    /** The hand-poses with the wrist in his view, by eye height and by what the hands hold: the arm is looked at where it shows. */
    const inView = new Map<string, number>();
    let looked = 0;
    for (let step = 0; step <= HEIGHTS; step += 1) {
      const eyesUpM = standingM + ((loweredM - standingM) * step) / HEIGHTS;
      for (const share of LOOKS_OF_LIMIT) {
        const lookDeg = share * engine.desktopPitchLimitDegrees;
        const head: Pose = { p: [feet[0], feet[1] + eyesUpM, feet[2]], q: turnOf(0, lookDeg) };
        const look = lookOf(head.q);
        const holds: Record<string, (hand: HandName) => Pose> = {
          'lies where nothing holds it': (hand) => handResting(hand, head, engine),
          'where a reach starts': (hand) => handAtRest(hand, head, engine),
          'reached out': (hand) => handHeld(hand, head.p, look.yawDeg, engine, { yawDeg: 0, pitchDeg: look.pitchDeg, reachM: engine.desktopHandFarM }),
        };
        for (const [hold, at] of Object.entries(holds)) {
          for (const held of ['free', 'holding'] as const) {
            const place = held === 'holding' ? 'hand' : 'found';
            const table = { ...w.table, tools: { ...w.table.tools, [light.id]: place, [blade.id]: place } } as typeof w.table;
            const walker = { ...w.state.walker, head, hands: { main: at('main'), other: at('other') } };
            const slot = settle(world, w.hands, walker, table, true);
            expect(slot.body.eyesUpM).toBeCloseTo(eyesUpM, 9);
            for (const hand of HAND_NAMES) {
              expect(slot.hands[hand].holds === null).toBe(held === 'free');
              looked += 1;
              const row = { eyesUpM: Math.round(eyesUpM * 1000) / 1000, lookDeg, held, hold, hand };
              const wrist = skinPose(world, slot, hand).p;
              const end = armEnd(world, slot, hand);
              // No point of the arm's end stands in his view.
              const points = end.filter((p) => inFrame(framed(world, head, p))).length;
              if (points > 0) faults.push({ ...row, what: `${points} points of the arm's end in view` });
              // The elbow the forearm aims at lies below his eyes where they are.
              if (!(elbowOf(world, slot, hand)[1] < head.p[1])) faults.push({ ...row, what: 'the elbow not below the eyes' });
              const first = framed(world, head, wrist);
              if (!inFrame(first)) continue;
              const key = `${step}:${held}`;
              inView.set(key, (inView.get(key) ?? 0) + 1);
              // From the wrist along the forearm to the elbow and on to the middle of the arm's end: where the arm leaves the view, and by which side.
              const joint = elbowAt(world, slot, hand);
              const middle = end[end.length - 1];
              let last = first;
              for (let i = 1; i <= 2 * ALONG; i += 1) {
                const [from, to, part] = i <= ALONG ? [wrist, joint, i / ALONG] : [joint, middle, (i - ALONG) / ALONG];
                const p: Vec3 = [from[0] + (to[0] - from[0]) * part, from[1] + (to[1] - from[1]) * part, from[2] + (to[2] - from[2]) * part];
                const f = framed(world, head, p);
                if (!inFrame(f)) {
                  const top = f.ahead ? f.y > 1 && f.y > Math.abs(f.x) : last.y > 0 && last.y > Math.abs(last.x);
                  if (top) faults.push({ ...row, what: `the arm leaves the view by the top, at place ${i} of ${2 * ALONG} along it` });
                  break;
                }
                last = f;
              }
            }
          }
        }
      }
    }
    // The guard bites: at every eye height a wrist stands in his view, free and holding.
    for (let step = 0; step <= HEIGHTS; step += 1) for (const held of ['free', 'holding']) expect(inView.get(`${step}:${held}`) ?? 0, `hand-poses with the wrist in view at step ${step} of the heights, ${held}`).toBeGreaterThan(0);
    expect({ faults: faults.length, first: faults.slice(0, 5) }).toEqual({ faults: 0, first: [] });
    console.log(`the walker's arm while he ducks: ${looked} hand-poses looked at, at ${HEIGHTS + 1} eye heights from ${standingM} m down to ${loweredM} m over his feet; with the wrist in view ${[...inView.values()].reduce((a, b) => a + b, 0)}; faults ${faults.length}; the blade ${n.bladeThing}, the light ${n.lightThing}`);
  });
});
