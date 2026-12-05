// A trial (the lead's note n2700 of Dec 4, 2026, 9:46 PM MT, point 2): an open, empty hand is drawn reached out to
// a thing that waits within taking distance of it. The drawing alone: the state's hand stays where the device has
// it. Every number is the config's or the layout's, read through the world.
import { describe, expect, it } from 'vitest';
import type { Vec3 } from '../walk/contract.ts';
import { turnedBy } from '../walk/geometry.ts';
import { HAND_NAMES, buildOf } from './numbers.ts';
import { apart, gapToThing, gripPoint, isRound, kindOf, sizeOf } from './places.ts';
import { reachedTo, skinPose } from './rig.ts';
import type { HandsSlot } from './slot.ts';
import { Walk } from './testing.ts';

const plus = (a: readonly number[], b: readonly number[]): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const less = (a: readonly number[], b: readonly number[]): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
/** The middle of a drawn hand: its wrist stands half its length behind it (./rig.ts, skinPose). */
function middle(w: Walk, slot: HandsSlot, hand: (typeof HAND_NAMES)[number]): Vec3 {
  const skin = skinPose(w.world, slot, hand);
  return less(skin.p, turnedBy([0, 0, buildOf(w.world).handSizeM[2] / 2], skin.q));
}

describe('the open hand near a thing that waits (a trial)', () => {
  it('is drawn reached out to the thing, no further than the reach, while the state keeps the hand where the device has it; a shut hand, a full hand and a hand out of reach are drawn where they are', () => {
    let seen = 0;
    const kinds = new Set<string>();
    for (const tool of new Walk().world.table.tools) {
      const w = new Walk();
      const n = buildOf(w.world);
      const pose = w.hands.things[tool.id]?.pose;
      if (!pose || w.hands.things[tool.id].place !== 'found') continue;
      const plain = kindOf(w.world, tool.id) === 'plain';
      const size = sizeOf(w.world, tool);
      const half = plain ? Math.max(size[0], size[2]) / 2 : 0;
      const grip = gripPoint(w.world, tool, pose);
      // Both hands over the thing, a hand's width apart, open: each within taking distance by the state's measure.
      const over = half + n.reachM / 2;
      const asked = { main: plus(grip, [n.handSizeM[0] / 2, over, 0]), other: plus(grip, [-n.handSizeM[0] / 2, over, 0]) };
      w.tick({ main: { at: asked.main, closed: false }, other: { at: asked.other, closed: false } });
      const slot = w.hands;
      for (const hand of HAND_NAMES) {
        const at = slot.hands[hand].pose.p;
        // The state: where the device has it, open, empty; the thing still waits.
        expect(apart(at, asked[hand])).toBeLessThan(1e-9);
        expect(slot.hands[hand].closed).toBe(false);
        expect(slot.hands[hand].holds).toBe(null);
        expect(slot.things[tool.id].place).toBe('found');
        expect(gapToThing(w.world, tool, pose, at)).toBeLessThanOrEqual(n.reachM);
        // The drawing: reached out, nearer to the thing, no further from the state's hand than the reach.
        const to = reachedTo(w.world, slot, hand) as Vec3;
        expect(to, tool.id).not.toBe(null);
        expect(apart(to, at)).toBeGreaterThan(0);
        expect(apart(to, at)).toBeLessThanOrEqual(n.reachM + 1e-9);
        expect(apart(middle(w, slot, hand), to)).toBeLessThan(1e-9);
        if (!plain) expect(apart(to, grip)).toBeLessThan(1e-9);
        else {
          // On the solid of the thing or, where that is further than the reach, a whole reach toward it.
          const own = turnedBy(less(to, pose.p), [-pose.q[0], -pose.q[1], -pose.q[2], pose.q[3]]);
          const outside = isRound(w.world, tool) ? Math.hypot(own[0], own[2]) - size[0] / 2 : Math.max(Math.abs(own[0]) - size[0] / 2, Math.abs(own[2]) - size[2] / 2);
          const above = Math.abs(own[1]) - size[1] / 2;
          if (apart(to, at) < n.reachM - 1e-9) {
            expect(Math.max(outside, above)).toBeCloseTo(0, 9);
          } else expect(Math.max(outside, above)).toBeGreaterThan(-1e-9);
          expect(above).toBeLessThan(over - half);
        }
        // Shut, full, out of reach, or the thing on him: drawn where the device has it.
        const with_ = (part: Partial<HandsSlot['hands'][typeof hand]>): HandsSlot => ({ ...slot, hands: { ...slot.hands, [hand]: { ...slot.hands[hand], ...part } } });
        const away = { p: plus(at, [0, n.reachM * 2, 0]), q: slot.hands[hand].pose.q };
        for (const other of [with_({ closed: true }), with_({ pose: away })]) {
          expect(reachedTo(w.world, other, hand)).toBe(null);
          expect(apart(middle(w, other, hand), other.hands[hand].pose.p)).toBeLessThan(1e-9);
        }
        expect(reachedTo(w.world, with_({ holds: tool.id }), hand)).toBe(null);
        for (const place of ['rides', 'hand', 'lost', 'done'] as const) {
          expect(reachedTo(w.world, { ...slot, things: { ...slot.things, [tool.id]: { ...slot.things[tool.id], place } } }, hand)).toBe(null);
        }
        // Set down, it waits again.
        expect(reachedTo(w.world, { ...slot, things: { ...slot.things, [tool.id]: { ...slot.things[tool.id], place: 'down' } } }, hand)).not.toBe(null);
        // A thing of two hands wants both that near.
        const one = HAND_NAMES.find((h) => h !== hand) as typeof hand;
        const lone: HandsSlot = { ...slot, hands: { ...slot.hands, [one]: { ...slot.hands[one], pose: { p: plus(slot.hands[one].pose.p, [0, n.reachM * 2, 0]), q: slot.hands[one].pose.q } } } };
        expect(reachedTo(w.world, lone, hand) === null).toBe(tool.hands > 1);
      }
      kinds.add(kindOf(w.world, tool.id));
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
    expect(kinds.has('plain')).toBe(true);
    expect(kinds.size).toBeGreaterThan(1);
  });
});
