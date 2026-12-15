// The tools of the dark bay's test (tests/world/dark-bay-core.mjs), tried on numbers whose answer is known: the
// test of the page (tests/world/dark-bay.test.mjs) reads frames with them, and what it prints is worth what they are.
import { describe, expect, test } from 'vitest';
import { fallOf, flatLight, headOf, moveAgainst, poolsOf, roundingOf, spreadOf } from './dark-bay-core.mjs';

/** A wall as the bay's: its face across x, the flames before it on the side of smaller x; a light as the lantern's inside. */
const FACE = { axis: 0, at: 1.3, side: -1 };
const LIGHT = { reachM: 5.5, leastM: 1.5 };
const BEFORE_M = 1.6;
/** The cells of a patch of the face, 0.05 m apart, each with the logarithm of the second flame's light over the first's by the law itself. */
function cellsBy(first, second, strength = 1, bent = () => 1) {
  const cells = [];
  for (let y = 0.175; y < 1.6; y += 0.05) {
    for (let z = -12.575; z < -11.1; z += 0.05) {
      const point = [FACE.at, y, z];
      // What stands on the face (its colour, a relief lit the same from both flames) is in both frames and leaves the ratio.
      const on = bent(point);
      cells.push({ point, g: Math.log((strength * on * flatLight(point, second, FACE, LIGHT)) / (on * flatLight(point, first, FACE, LIGHT))) });
    }
  }
  return cells;
}
const START = [FACE.at, 0.875, -11.85];

describe('the tools of the dark bay\'s test', () => {
  test('the fall of the carried light is the square of the distance, held from below at the least distance, and ends at the reach', () => {
    expect(fallOf(0.2, 5.5, 1.5)).toBeCloseTo(fallOf(1.5, 5.5, 1.5) * (1 - (0.2 / 5.5) ** 4) ** 2 / (1 - (1.5 / 5.5) ** 4) ** 2, 12);
    expect(fallOf(3, 5.5, 1.5) / fallOf(2, 5.5, 1.5)).toBeCloseTo((4 / 9) * ((1 - (3 / 5.5) ** 4) / (1 - (2 / 5.5) ** 4)) ** 2, 12);
    expect(fallOf(5.5, 5.5, 1.5)).toBe(0);
    expect(fallOf(7, 5.5, 1.5)).toBe(0);
  });

  test('a flat matte face is brightest at the foot of the flame', () => {
    const flame = [FACE.at - BEFORE_M, 1.0, -12.0];
    const foot = flatLight([FACE.at, 1.0, -12.0], flame, FACE, LIGHT);
    for (const [dy, dz] of [[0.1, 0], [-0.1, 0], [0, 0.1], [0, -0.1]]) expect(flatLight([FACE.at, 1.0 + dy, -12.0 + dz], flame, FACE, LIGHT)).toBeLessThan(foot);
  });

  test('the two pools are found where the two flames stand, from the ratio of the frames alone, whatever the face\'s colour and the flames\' strengths', () => {
    const first = [FACE.at - BEFORE_M, 1.075, -12.027];
    const second = [FACE.at - BEFORE_M, 1.075, -11.627];
    const stained = (point) => 0.2 + 0.8 * Math.abs(Math.sin(37 * point[1]) * Math.cos(23 * point[2]));
    for (const cells of [cellsBy(first, second), cellsBy(first, second, 1.3, stained)]) {
      const pools = poolsOf(cells, FACE, BEFORE_M, LIGHT, START);
      for (const [pool, flame] of [[pools.first, first], [pools.second, second]]) {
        expect(pool[0]).toBe(FACE.at);
        expect(Math.hypot(pool[1] - flame[1], pool[2] - flame[2])).toBeLessThan(0.002);
      }
      expect(pools.residual).toBeLessThan(0.001);
      const against = moveAgainst([0, 1, 2].map((a) => pools.second[a] - pools.first[a]), [0, 0, 0.4]);
      expect(against.ratio).toBeCloseTo(1, 2);
      expect(against.cosine).toBeGreaterThan(0.9999);
    }
  });

  test('a pool that does not move is found not to move, and one that moves the other way is found to move the other way', () => {
    const flame = [FACE.at - BEFORE_M, 1.0, -11.9];
    const still = poolsOf(cellsBy(flame, flame, 1.2), FACE, BEFORE_M, LIGHT, START);
    expect(Math.hypot(still.second[1] - still.first[1], still.second[2] - still.first[2])).toBeLessThan(0.002);
    const back = poolsOf(cellsBy([FACE.at - BEFORE_M, 1.0, -11.7], [FACE.at - BEFORE_M, 1.0, -12.0]), FACE, BEFORE_M, LIGHT, START);
    const against = moveAgainst([0, 1, 2].map((a) => back.second[a] - back.first[a]), [0, 0, 0.3]);
    expect(against.along).toBeLessThan(0);
    expect(against.cosine).toBeLessThan(-0.9999);
  });

  test('one move against another: its length, its share along the other and the cosine between them', () => {
    const a = moveAgainst([0, 0.3, 0.4], [0, 0, 0.5]);
    expect(a.lengthM).toBeCloseTo(0.5, 12);
    expect(a.ratio).toBeCloseTo(1, 12);
    expect(a.cosine).toBeCloseTo(0.8, 12);
    expect(a.along).toBeCloseTo(0.4, 12);
    expect(Number.isNaN(moveAgainst([0, 0, 0], [0, 0, 0.5]).cosine)).toBe(true);
  });

  test('faces lit flat give no spread, and the rounding of the bytes alone grows with the frames that stand in a number', () => {
    // The wall as it ships over the wall lit flat is 1 in every cell where the lantern lights the faces flat: its logarithm 0, its spread 0.
    expect(spreadOf([0, 0, 0, 0])).toEqual({ mean: 0, rms: 0 });
    expect(spreadOf([1, 3]).mean).toBe(2);
    expect(spreadOf([1, 3]).rms).toBe(1);
    expect(roundingOf(100, 400, 400, 2) / roundingOf(100, 400, 400)).toBeCloseTo(Math.SQRT2, 12);
    // A cell of 100 pixels at 4 of 255 each, against the same: each sum is rounded by the root of 100 parts of a step.
    expect(roundingOf(100, 400, 400)).toBeCloseTo(Math.sqrt(2 * 100 * ((0.2126 ** 2 + 0.7152 ** 2 + 0.0722 ** 2) / 12)) / 400, 12);
  });

  test('the head of a made file says what a baked map could lie in: its images, its sheets and its unwraps', () => {
    /** A .glb of a head alone: the twelve bytes of the file's start, then the head as one piece padded with spaces. */
    const glbOf = (head) => {
      let text = JSON.stringify(head);
      while (text.length % 4) text += ' ';
      const out = Buffer.alloc(20 + text.length);
      out.writeUInt32LE(0x46546c67, 0); out.writeUInt32LE(2, 4); out.writeUInt32LE(out.length, 8);
      out.writeUInt32LE(text.length, 12); out.writeUInt32LE(0x4e4f534a, 16); out.write(text, 20, 'utf8');
      return out;
    };
    const plain = { meshes: [{ primitives: [{ attributes: { POSITION: 0, NORMAL: 1, TEXCOORD_0: 2, COLOR_0: 3 } }, { attributes: { POSITION: 4, TEXCOORD_0: 5 } }] }] };
    expect(headOf(glbOf(plain))).toEqual({ images: 0, textures: 0, unwraps: ['TEXCOORD_0'] });
    const baked = { images: [{ uri: 'a.png' }], textures: [{ source: 0 }], meshes: [{ primitives: [{ attributes: { POSITION: 0, TEXCOORD_1: 2, TEXCOORD_0: 1 } }] }] };
    expect(headOf(glbOf(baked))).toEqual({ images: 1, textures: 1, unwraps: ['TEXCOORD_0', 'TEXCOORD_1'] });
    expect(headOf(glbOf({}))).toEqual({ images: 0, textures: 0, unwraps: [] });
    expect(() => headOf(Buffer.alloc(24))).toThrow('no .glb');
  });
});
