// A trial behind the key `hands.build.reachTrial` (the lead's notes n2700 of Dec 4, 2026, 9:46 PM MT, point 2, and
// n2740 of 10:25 PM MT, points 2 and 3): an open, empty hand is drawn on its way to a thing that waits within taking
// distance of it. The drawing alone: the state's hand stays where the device has it. Every number is the config's
// or the layout's, read through the world.
import { describe, expect, it } from 'vitest';
import type { Vec3 } from '../walk/contract.ts';
import type { WalkSources } from '../walk/sources.ts';
import { turnedBy } from '../walk/geometry.ts';
import { HAND_NAMES, buildOf } from './numbers.ts';
import { apart, gapToThing, gripPoint, kindOf, sizeOf } from './places.ts';
import { curlOf, reachOf, skinPose } from './rig.ts';
import type { HandsSlot } from './slot.ts';
import { Walk, sources } from './testing.ts';

type Hand = (typeof HAND_NAMES)[number];
const plus = (a: readonly number[], b: readonly number[], times = 1): Vec3 => [a[0] + b[0] * times, a[1] + b[1] * times, a[2] + b[2] * times];
const less = (a: readonly number[], b: readonly number[]): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

/** The sources with the trial's key set, so that a test shows both ways of it. */
function withReach(on: boolean): WalkSources {
  const config = sources.config as unknown as { hands: { build: object } };
  return { ...sources, config: { ...sources.config, hands: { ...config.hands, build: { ...config.hands.build, reachTrial: on } } } as unknown as WalkSources['config'] };
}
/** The middle of a drawn hand: its wrist stands half its length behind it (./rig.ts, skinPose). */
function middle(w: Walk, slot: HandsSlot, hand: Hand): Vec3 {
  const skin = skinPose(w.world, slot, hand);
  return less(skin.p, turnedBy([0, 0, buildOf(w.world).handSizeM[2] / 2], skin.q));
}
/** The angle of the turn from one turn to another, in radians. */
const turnBetween = (a: readonly number[], b: readonly number[]): number => 2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3])));
/** A slot with one hand changed. */
const with_ = (slot: HandsSlot, hand: Hand, part: Partial<HandsSlot['hands'][Hand]>): HandsSlot => ({ ...slot, hands: { ...slot.hands, [hand]: { ...slot.hands[hand], ...part } } });

/** Both hands over a thing where it was found, a hand's width apart, open: each within taking distance by the state's measure. */
function over(w: Walk, id: string): { slot: HandsSlot; asked: Record<Hand, Vec3> } | null {
  const tool = w.world.table.tools.find((t) => t.id === id);
  const pose = w.hands.things[id]?.pose;
  if (!tool || !pose || w.hands.things[id].place !== 'found') return null;
  const n = buildOf(w.world);
  const size = sizeOf(w.world, tool);
  const half = kindOf(w.world, id) === 'plain' ? Math.max(size[0], size[2]) / 2 : 0;
  const grip = gripPoint(w.world, tool, pose);
  const up = half + n.reachM / 2;
  const asked = { main: plus(grip, [n.handSizeM[0] / 2, up, 0]), other: plus(grip, [-n.handSizeM[0] / 2, up, 0]) } as Record<Hand, Vec3>;
  w.tick({ main: { at: asked.main, closed: false }, other: { at: asked.other, closed: false } });
  return { slot: w.hands, asked };
}

describe('the open hand near a thing that waits (a trial behind its key)', () => {
  it('with the key off, as the config stands, is drawn where the device has it, open', () => {
    expect((sources.config as unknown as { hands: { build: { reachTrial?: unknown } } }).hands.build.reachTrial).toBe(false);
    let seen = 0;
    for (const on of [false, true]) {
      for (const tool of new Walk().world.table.tools) {
        const w = new Walk({ sources: withReach(on) });
        const found = over(w, tool.id);
        if (!found) continue;
        for (const hand of HAND_NAMES) {
          const reach = reachOf(w.world, found.slot, hand);
          expect(reach !== null, `${tool.id} ${hand} key ${on}`).toBe(on);
          expect(apart(middle(w, found.slot, hand), found.slot.hands[hand].pose.p) < 1e-9).toBe(!on);
          expect(curlOf(w.world, found.slot, hand) === 0).toBe(!on);
        }
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(2);
  });

  it('with the key on, eases out to the thing by the reach alone, half shut as it arrives, its palm at the surface, while the state keeps the hand where the device has it', () => {
    let seen = 0;
    let turned = 0;
    const kinds = new Set<string>();
    for (const tool of new Walk().world.table.tools) {
      const w = new Walk({ sources: withReach(true) });
      const found = over(w, tool.id);
      if (!found) continue;
      // The thing alone: every other thing out of the world, so that the hand reaches to none of them in its place.
      const { asked } = found;
      const slot: HandsSlot = { ...found.slot, things: Object.fromEntries(Object.entries(found.slot.things).map(([id, thing]) => [id, id === tool.id ? thing : { ...thing, place: 'lost' }])) as HandsSlot['things'] };
      const n = buildOf(w.world);
      const pose = slot.things[tool.id].pose as NonNullable<HandsSlot['things'][string]['pose']>;
      const kind = kindOf(w.world, tool.id);
      const size = sizeOf(w.world, tool);
      const half = kind === 'plain' ? Math.max(size[0], size[2]) / 2 : 0;
      const grip = gripPoint(w.world, tool, pose);
      for (const hand of HAND_NAMES) {
        const at = slot.hands[hand].pose.p;
        // The state: where the device has it, open, empty; the thing still waits.
        expect(apart(at, asked[hand])).toBeLessThan(1e-9);
        expect(slot.hands[hand].closed).toBe(false);
        expect(slot.hands[hand].holds).toBe(null);
        expect(slot.things[tool.id].place).toBe('found');
        // A hand set on the line from the thing through where it is, at a gap of the state's own measure.
        const way = less(at, grip);
        const far = Math.hypot(way[0], way[1], way[2]);
        const atGap = (gap: number): HandsSlot => with_(slot, hand, { pose: { p: plus(grip, way, (gap + half) / far), q: slot.hands[hand].pose.q } });
        const drawnOff = (s: HandsSlot): number => apart(middle(w, s, hand), s.hands[hand].pose.p);
        // Out of taking distance: where the device has it, open. At its edge: the same, to a hair (no snap in).
        const outside = atGap(n.reachM * 1.001);
        expect(reachOf(w.world, outside, hand)).toBe(null);
        expect(drawnOff(outside)).toBeLessThan(1e-9);
        expect(curlOf(w.world, outside, hand)).toBe(0);
        const edge = atGap(n.reachM * 0.999);
        expect(gapToThing(w.world, tool, pose, edge.hands[hand].pose.p)).toBeCloseTo(n.reachM * 0.999, 9);
        expect((reachOf(w.world, edge, hand) as NonNullable<ReturnType<typeof reachOf>>).share01).toBeLessThan(0.01);
        expect(drawnOff(edge)).toBeLessThan(n.reachM * 0.01);
        expect(curlOf(w.world, edge, hand)).toBeLessThan(0.01);
        // Nearer, further on its way and further shut, step by step, with no step larger than the hand's own move asks.
        let last = { share: 0, curl: 0 };
        const steps = 40;
        for (let k = 1; k <= steps; k += 1) {
          const s = atGap(n.reachM * (1 - k / steps));
          const reach = reachOf(w.world, s, hand) as NonNullable<ReturnType<typeof reachOf>>;
          expect(reach.tool.id).toBe(tool.id);
          expect(reach.share01).toBeGreaterThanOrEqual(last.share);
          expect(reach.share01 - last.share).toBeLessThan(0.2);
          const curl = curlOf(w.world, s, hand);
          expect(curl).toBeCloseTo((n.gripCurl01[kind] / 2) * reach.share01, 9);
          expect(curl).toBeGreaterThanOrEqual(last.curl);
          last = { share: reach.share01, curl };
          // Arrived when the gap is half the reach or less (the step on the half itself is left to its rounding).
          if (k * 2 !== steps) expect(reach.share01 === 1).toBe(k * 2 > steps);
        }
        // Arrived: on a grip, the skin lies where it lies at the tick he closes, so the palm is at the grip's surface
        // and not in it; at a plain thing the hand's middle stands half its thickness off the solid.
        const near = atGap(n.reachM / 4);
        const arrived = skinPose(w.world, near, hand);
        if (kind === 'plain') {
          const own = less(middle(w, near, hand), pose.p);
          const outOf = Math.max(Math.hypot(own[0], own[2]) - half, Math.abs(own[1]) - size[1] / 2);
          expect(outOf).toBeGreaterThan(n.handSizeM[1] / 2 - 1e-9);
          expect(outOf).toBeLessThan(n.reachM);
        } else {
          const held: HandsSlot = { ...with_(near, hand, { closed: true, holds: tool.id }), things: { ...near.things, [tool.id]: { ...near.things[tool.id], place: 'hand' } } };
          const shut = skinPose(w.world, held, hand);
          expect(apart(arrived.p, shut.p)).toBeLessThan(1e-9);
          for (const i of [0, 1, 2, 3]) expect(arrived.q[i]).toBeCloseTo(shut.q[i], 9);
          expect(curlOf(w.world, near, hand)).toBeCloseTo(curlOf(w.world, held, hand) / 2, 9);
          // Half of the way there it has turned more than half of the turn to the grip: the turn runs ahead of the way.
          const midway = atGap((n.reachM * 2) / 3);
          expect((reachOf(w.world, midway, hand) as NonNullable<ReturnType<typeof reachOf>>).share01).toBeCloseTo(1 / 2, 9);
          const whole = turnBetween(slot.hands[hand].pose.q, shut.q);
          const left = turnBetween(skinPose(w.world, midway, hand).q, shut.q);
          if (whole > 1e-6) { expect(left).toBeGreaterThan(0); expect(left).toBeLessThan(whole / 2 - 1e-6); turned += 1; }
        }
        // Shut, full, or the thing on him or gone: drawn where the device has it.
        expect(reachOf(w.world, with_(slot, hand, { closed: true }), hand)).toBe(null);
        expect(reachOf(w.world, with_(slot, hand, { holds: tool.id }), hand)).toBe(null);
        for (const place of ['rides', 'hand', 'lost', 'done'] as const) {
          expect(reachOf(w.world, { ...slot, things: { ...slot.things, [tool.id]: { ...slot.things[tool.id], place } } }, hand)).toBe(null);
        }
        // Set down, it waits again.
        expect(reachOf(w.world, { ...slot, things: { ...slot.things, [tool.id]: { ...slot.things[tool.id], place: 'down' } } }, hand)).not.toBe(null);
        // A thing of two hands wants both that near.
        const one = HAND_NAMES.find((h) => h !== hand) as Hand;
        const lone = with_(slot, one, { pose: { p: plus(slot.hands[one].pose.p, [0, n.reachM * 2, 0]), q: slot.hands[one].pose.q } });
        expect(reachOf(w.world, lone, hand) === null).toBe(tool.hands > 1);
      }
      kinds.add(kind);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
    expect(kinds.has('plain')).toBe(true);
    expect(kinds.size).toBeGreaterThan(1);
    expect(turned).toBeGreaterThan(0);
  });
});
