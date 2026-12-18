// The three questions of a point and a shape (./geometry.ts: inside, gapTo, gapOrDepth) are asked many times a
// tick, and lay the point into the box's frame themselves (the lead's notes of Dec 4, 2026, 2:59 and 4:13 PM MT:
// the whole test's time). Here they are held, to the last bit, against the plain form that lays the point with
// `turned`: over boxes turned and not turned, round shapes, and points inside, on the sides, at the corners and
// outside. The numbers of the shapes and the points are the test's own; nothing of the layout is in it.
// The broken copy: a form that takes every box as not turned is caught on the turned ones and on no other.
import { describe, expect, it } from 'vitest';
import type { Quat, Shape, World, WorldState } from './contract.ts';
import { moveToward } from './drive.ts';
import { facing, gapOrDepth, gapTo, inside, moveBasis, turned, turnedBy } from './geometry.ts';

describe('movement on the floor', () => {
  // The tilted head and the rig after its turn at tick 4196. The oracle never passes through an angle.
  const q: Quat = [-0.05936626737670808, -0.0362365217106089, -0.0021564542442336463, 0.9975760174027672];
  const yaw = 3.479176700680997;
  const [x, , z] = turnedBy([0, 0, -1], q);
  const h = Math.hypot(x, z);
  const [fx, fz] = turned(x / h, z / h, yaw);

  it('projects before turning the rig, to the last bit, with right perpendicular to forward', () => {
    const { forward, right } = moveBasis(q, yaw);
    expect(forward).toEqual([fx, fz]);
    expect(right).toEqual([-fz, fx]);
    expect(forward[0] * right[0] + forward[1] * right[1]).toBe(0);
    expect(forward[0]).toBeGreaterThan(0);
    expect(forward[1]).toBeLessThan(0);
    expect(right[0]).toBeGreaterThan(0);
  });

  it('keeps the tilted steps at 3413 and 3417 identical in the recorded and browser walks', () => {
    const at3413: Quat = [-0.059808793269575965, -0.08487415739431274, -0.005103874027313973, 0.994581940377039];
    expect(moveBasis(at3413, 26.14669670068099)).toEqual({
      forward: [-0.28219891396067187, -0.959355915684798],
      right: [0.959355915684798, -0.28219891396067187],
    });
    const at3417: Quat = [-0.059456595412001725, -0.08410390785490077, -0.005027333362012692, 0.9946688754881271];
    expect(moveBasis(at3417, 26.03015670068099)).toEqual({
      forward: [-0.28173691652377597, -0.9594916934855013],
      right: [0.9594916934855013, -0.28173691652377597],
    });
  });

  it('keeps the small turn in each quadrant and after full turns in either direction', () => {
    const straightAhead: Quat = [0, 0, 0, 1];
    const up: Quat = [Math.SQRT1_2, 0, 0, Math.SQRT1_2];
    const s = 0.19509032201612825;
    const c = 0.9807852804032304;
    for (const head of [straightAhead, up]) {
      for (const turn of [-720, 0, 1080]) {
        expect(moveBasis(head, turn + 11.25).forward).toEqual([-s, -c]);
        expect(moveBasis(head, turn + 101.25).forward).toEqual([-c, s]);
        expect(moveBasis(head, turn + 191.25).forward).toEqual([s, c]);
        expect(moveBasis(head, turn + 281.25).forward).toEqual([c, -s]);
      }
    }
    expect(moveBasis(straightAhead, 45).forward).toEqual([-0.7071067811865476, -0.7071067811865475]);
    expect(moveBasis(straightAhead, -1e-10).forward).toEqual([1.7453292519943296e-12, -1]);
  });

  it('keeps an exact sideways direction free of any residual forward component', () => {
    const { forward, right } = moveBasis([0.5, 0.5, 0.5, 0.5], 0);
    expect(forward).toEqual([-1, 0]);
    expect(right[1]).toBe(-1);
  });

  it('uses the rig alone when looking straight up or straight down', () => {
    const [a, b] = facing(-37);
    for (const sign of [-1, 1]) {
      expect(moveBasis([sign * Math.SQRT1_2, 0, 0, Math.SQRT1_2], -37)).toEqual({ forward: [a, b], right: [-b, a] });
    }
  });

  it('drives toward each world axis with the inverse of the projected basis', () => {
    // Dry ground at the origin, with targets farther than a single tick.
    const world = { tickSeconds: 0.1, sources: { config: { walk: { walkSpeedMps: 1, build: { wadeFullDepthM: 1 } } } } } as World;
    const state = { walker: { feet: [0, 0, 0], depthM: 0, rig: { yawDeg: yaw } } } as WorldState;
    const head = { p: [0, 1, 0] as [number, number, number], q };
    expect(moveToward(world, state, { head }, [1, 0])).toEqual({ forward: fx, right: -fz, run: false });
    expect(moveToward(world, state, { head }, [0, 1])).toEqual({ forward: fz, right: fx, run: false });
  });
});

/** The plain form: the point laid into the box's frame by `turned`. */
const plain = {
  inside(s: Shape, x: number, z: number): boolean {
    const dx = x - s.centre[0];
    const dz = z - s.centre[2];
    if (s.kind === 'round') return dx * dx + dz * dz <= s.radiusM * s.radiusM;
    const [lx, lz] = turned(dx, dz, -s.turnYDeg);
    return Math.abs(lx) <= s.size[0] / 2 && Math.abs(lz) <= s.size[2] / 2;
  },
  gapTo(s: Shape, x: number, z: number): number {
    const dx = x - s.centre[0];
    const dz = z - s.centre[2];
    if (s.kind === 'round') return Math.max(0, Math.hypot(dx, dz) - s.radiusM);
    const [lx, lz] = turned(dx, dz, -s.turnYDeg);
    return Math.hypot(Math.max(0, Math.abs(lx) - s.size[0] / 2), Math.max(0, Math.abs(lz) - s.size[2] / 2));
  },
  gapOrDepth(s: Shape, x: number, z: number): number {
    const dx = x - s.centre[0];
    const dz = z - s.centre[2];
    if (s.kind === 'round') return Math.hypot(dx, dz) - s.radiusM;
    if (!plain.inside(s, x, z)) return plain.gapTo(s, x, z);
    const [lx, lz] = turned(dx, dz, -s.turnYDeg);
    return -Math.min(s.size[0] / 2 - Math.abs(lx), s.size[2] / 2 - Math.abs(lz));
  },
};

/** The turns of the test's boxes, in degrees: none, none written with its sign, a quarter, a half, a whole, and four that are no quarter. */
const TURNS = [0, -0, 90, -90, 180, 360, 37.5, -120, 0.001, 271.3];
/** The middles and the sizes of the test's boxes, in metres. */
const MIDDLES: [number, number][] = [[0, 0], [3.1, 67.2], [-12.75, 4.5]];
const SIZES: [number, number][] = [[1.2, 4.5], [2, 2], [0.02, 46]];
const boxes: Shape[] = TURNS.flatMap((turnYDeg) => MIDDLES.flatMap(([x, z]) => SIZES.map(([w, l]): Shape => ({ kind: 'box', centre: [x, 0.5, z], size: [w, 1, l], turnYDeg }))));
const rounds: Shape[] = MIDDLES.map(([x, z]): Shape => ({ kind: 'round', centre: [x, 0.5, z], radiusM: 1.5, heightM: 1 }));

/** The points asked of a shape: its middle, a lattice about it, and for a box its corners and the middles of its sides as `turned` lays them. */
function pointsOf(s: Shape): [number, number][] {
  const out: [number, number][] = [[s.centre[0], s.centre[2]]];
  const STEPS = 9;
  const reach = s.kind === 'box' ? Math.max(s.size[0], s.size[2]) : s.radiusM * 2;
  for (let i = -STEPS; i <= STEPS; i += 1) for (let j = -STEPS; j <= STEPS; j += 1) out.push([s.centre[0] + (i * reach) / STEPS, s.centre[2] + (j * reach) / (STEPS + 2)]);
  if (s.kind === 'box') {
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [0, 1], [-1, 0], [0, -1]]) {
      const [x, z] = turned((a * s.size[0]) / 2, (b * s.size[2]) / 2, s.turnYDeg);
      out.push([s.centre[0] + x, s.centre[2] + z]);
    }
  }
  return out;
}

type Form = typeof plain;
/** How many of the points of some shapes a form answers otherwise than the plain form, bit for bit. */
function differing(form: Form, shapes: Shape[]): number {
  let n = 0;
  for (const s of shapes) {
    for (const [x, z] of pointsOf(s)) {
      if (form.inside(s, x, z) !== plain.inside(s, x, z) || !Object.is(form.gapTo(s, x, z), plain.gapTo(s, x, z)) || !Object.is(form.gapOrDepth(s, x, z), plain.gapOrDepth(s, x, z))) n += 1;
    }
  }
  return n;
}

describe('a point and a shape', () => {
  const built: Form = { inside, gapTo, gapOrDepth };

  it('inside, gapTo and gapOrDepth answer as the plain form does, to the last bit, of every box, turned or not, and every round shape', () => {
    expect(boxes.length).toBe(TURNS.length * MIDDLES.length * SIZES.length);
    expect(differing(built, boxes)).toBe(0);
    expect(differing(built, rounds)).toBe(0);
    // The points are no empty asking: some lie inside, some on the outline or outside, some deep in.
    const all = boxes.flatMap((s) => pointsOf(s).map(([x, z]) => gapOrDepth(s, x, z)));
    expect(all.some((g) => g < 0)).toBe(true);
    expect(all.some((g) => g > 0)).toBe(true);
    expect(boxes.some((s) => pointsOf(s).some(([x, z]) => inside(s, x, z) && gapTo(s, x, z) === 0))).toBe(true);
  });

  it('a form that takes every box as not turned is caught on the turned boxes, and on none that is not turned', () => {
    const flat = (s: Shape): Shape => (s.kind === 'box' ? { ...s, turnYDeg: 0 } : s);
    const broken: Form = {
      inside: (s, x, z) => plain.inside(flat(s), x, z),
      gapTo: (s, x, z) => plain.gapTo(flat(s), x, z),
      gapOrDepth: (s, x, z) => plain.gapOrDepth(flat(s), x, z),
    };
    const unturned = boxes.filter((s) => s.kind === 'box' && s.turnYDeg === 0);
    const turnedOnes = boxes.filter((s) => s.kind === 'box' && s.turnYDeg !== 0);
    expect(unturned.length).toBeGreaterThan(0);
    expect(differing(broken, unturned)).toBe(0);
    expect(differing(broken, turnedOnes)).toBeGreaterThan(0);
    // And each turn that is no whole or half turn is caught by itself.
    for (const t of TURNS.filter((d) => d % 180 !== 0)) expect(differing(broken, boxes.filter((s) => s.kind === 'box' && s.turnYDeg === t)), `${t}`).toBeGreaterThan(0);
  });
});
