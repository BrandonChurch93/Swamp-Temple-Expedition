// The key of the round particle (src/core/draw.ts, `PARTICLES_ROUND`; the deputy's note n4327 of Dec 11, 2026: "Build
// the round patch behind a key that is off. With the key off the draw is today's, shown by a test"). Off, the drawer
// lays each particle as the square it laid before the key was there; on, as a flat patch of eight sides, as wide and
// as high as that square (src/core/standins.ts, `particleRoundTriangles`).
//
// What "today's draw" is here: the corners the drawer of main 71d40e9cc laid for this file's torrent at tick 400,
// read from its kept mesh before the key was built and held below by their sha256, with eyes not turned and with
// eyes turned a quarter. A drawer that is handed the key on gives other corners and fails those lines: the broken
// copy of this file. The key itself is held off by a line of its own.
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { NO_TURN, PARTICLES_ROUND, type Particles, type Pose } from '../../src/core/draw.ts';
import { PARTICLE_NUMBERS, countOf, particlesAt } from '../../src/core/particles.ts';
import {
  PARTICLE_ROUND_TRIANGLE_NUMBERS, PARTICLE_TRIANGLE_NUMBERS, particleRoundTriangles, particleTriangles, StandInWorld,
  type StandInNumbers, type WorldPicture,
} from '../../src/core/standins.ts';
import { SMALL_COLLIDERS, SMALL_FLOOR, SMALL_PATH, smallWorld, UNREAD_WORLD } from './small-world/small-world.ts';

const ROOT = resolve(__dirname, '..', '..');
const config = readRawConfig(ROOT) as {
  units: Record<string, unknown>;
  formats: { captureFovDegrees: number };
  walk: { eyeHeightM: number; bodyWidthM: number };
  messages: { readDistanceM: number };
  engine: Record<string, number>;
};
const unit = Object.keys(config.units)[0];
const e = config.engine;
const numbers: StandInNumbers = {
  fovWidthDegrees: config.formats.captureFovDegrees, nearM: e.cameraNearM, farM: e.cameraFarM,
  greyMiddle01: e.standInGreyMiddle01, greyUp01: e.standInGreyUp01, greyRight01: e.standInGreyRight01, greyBack01: e.standInGreyBack01,
  greyWater01: e.standInGreyWater01, rigGreyShare01: e.standInRigGreyShare01, roundSides: e.standInRoundSidesCount,
};
const HZ = 60;
const TICK = 400;
/** The torrent of tests/core/standins.test.ts, number for number. */
const torrent: Particles = {
  is: 'particles', part: 'small.torrent', unit, standIn: false,
  pose: { p: [0, 0, 0], q: NO_TURN },
  box: { min: [0, 2.5, -1], max: [0.1, 3, 0.5] },
  speed: [2, 0, 0], scatter: 0.2, pull: 9.81, perSecond: 240, lifeS: 0.75, sizeM: 0.05,
  surface: 'torrent-water', seed: 12345, bornTick: 100,
};
/** Eyes turned a quarter about the height: they look along -x. */
const QUARTER: Pose['q'] = [0, Math.SQRT1_2, 0, Math.SQRT1_2];
const pictureAt = (q: Pose['q']): WorldPicture => ({
  things: [...smallWorld(unit).draw({ swingTicks: 240, taken: false }, 0, UNREAD_WORLD), torrent],
  tick: TICK,
  eyes: { p: [0, config.walk.eyeHeightM, 0], q },
  colliders: SMALL_COLLIDERS,
  walker: { feet: [0, 0, 0], headY: config.walk.eyeHeightM, widthM: config.walk.bodyWidthM },
  path: [SMALL_PATH],
  floor: [{ outline: SMALL_FLOOR, y: 0 }],
  readDistanceM: config.messages.readDistanceM,
});
const sumOf = (corners: Float32Array): string => createHash('sha256').update(new Uint8Array(corners.buffer, corners.byteOffset, corners.byteLength)).digest('hex');
/** What the drawer lays for the torrent: with no word on the key, or with the key handed in. */
function laid(q: Pose['q'], roundParticles?: boolean): { corners: Float32Array; inTheAir: number; world: StandInWorld } {
  const world = new StandInWorld({ ...numbers, tickHz: HZ, ...(roundParticles === undefined ? {} : { roundParticles }) });
  world.show(pictureAt(q));
  return { corners: world.cornersOfSources(torrent.part), inTheAir: world.describe().particlesInTheAir as number, world };
}

/** The drawer of main 71d40e9cc, before the key: 180 particles in the air, six corners each. MEASURED Dec 12, 2026. */
const AS_IT_WAS = {
  inTheAir: 180,
  corners: 1080,
  notTurned: '38328d1f1f9668feea3af3429e7bddb5502cb38791442c41ee1fa918018fa180',
  aQuarter: 'fc1a9ba56f1e50195fa4c396fc122e8da2ad1c0a7432fb598e648899bfe4a475',
};

describe('the key of the round particle', () => {
  it('is off', () => {
    expect(PARTICLES_ROUND).toBe(false);
  });

  it('off, the drawer lays what it laid before the key was there: the same corners, byte for byte', () => {
    for (const [q, sum] of [[NO_TURN, AS_IT_WAS.notTurned], [QUARTER, AS_IT_WAS.aQuarter]] as const) {
      const now = laid(q);
      expect(now.inTheAir).toBe(AS_IT_WAS.inTheAir);
      expect(now.corners.length).toBe(AS_IT_WAS.corners * 3);
      expect(sumOf(now.corners)).toBe(sum);
      // And they are the square's: what `particleTriangles` gives for the same places.
      const square = new Float32Array(AS_IT_WAS.inTheAir * PARTICLE_TRIANGLE_NUMBERS);
      expect(particleTriangles(particlesAt(torrent, TICK, HZ), torrent.sizeM, q, square)).toBe(AS_IT_WAS.inTheAir);
      expect(sumOf(square)).toBe(sum);
      // Handed the key off by name it is the same draw.
      expect(sumOf(laid(q, false).corners)).toBe(sum);
    }
  });

  it('fails on a broken copy: a drawer handed the key on lays other corners, three times as many', () => {
    for (const [q, sum] of [[NO_TURN, AS_IT_WAS.notTurned], [QUARTER, AS_IT_WAS.aQuarter]] as const) {
      const on = laid(q, true);
      expect(on.inTheAir).toBe(AS_IT_WAS.inTheAir);
      expect(on.corners.length).toBe(AS_IT_WAS.corners * 3 * 3);
      expect(sumOf(on.corners)).not.toBe(sum);
    }
  });

  it('on, the drawer lays the round patch of each particle, and counts and bounds the part as it did', () => {
    const [off, on] = [laid(NO_TURN), laid(NO_TURN, true)];
    const round = new Float32Array(AS_IT_WAS.inTheAir * PARTICLE_ROUND_TRIANGLE_NUMBERS);
    expect(particleRoundTriangles(particlesAt(torrent, TICK, HZ), torrent.sizeM, NO_TURN, round)).toBe(AS_IT_WAS.inTheAir);
    expect(sumOf(on.corners)).toBe(sumOf(round));
    expect(on.world.ballOfPart(torrent.part)).toEqual(off.world.ballOfPart(torrent.part));
    expect(on.world.countsOfList()).toEqual(off.world.countsOfList());
    // The same tick again is the same corners, alone or after another tick.
    const again = new StandInWorld({ ...numbers, tickHz: HZ, roundParticles: true });
    again.show({ ...pictureAt(NO_TURN), tick: 7 });
    again.show(pictureAt(NO_TURN));
    expect(sumOf(again.cornersOfSources(torrent.part))).toBe(sumOf(on.corners));
  });
});

describe('the round patch of a particle', () => {
  const places = Float32Array.from([1, 2, 3, 0.5, -4, 0.5, 6, 0.25]);
  const SIZE = 0.2;
  const H = SIZE / 2;
  const cornersOf = (from: Float32Array, i: number): number[][] => Array.from({ length: PARTICLE_ROUND_TRIANGLE_NUMBERS / 3 }, (_, c) => Array.from(from.subarray(i * PARTICLE_ROUND_TRIANGLE_NUMBERS + c * 3, i * PARTICLE_ROUND_TRIANGLE_NUMBERS + c * 3 + 3)));
  const out = new Float32Array(2 * PARTICLE_ROUND_TRIANGLE_NUMBERS);

  it('is six triangles of eight corners about the particle\'s place, as wide and as high as the square, flat before the eyes', () => {
    expect(PARTICLE_ROUND_TRIANGLE_NUMBERS).toBe(6 * 3 * 3);
    expect(countOf(places)).toBe(2);
    expect(PARTICLE_NUMBERS).toBe(4);
    expect(particleRoundTriangles(places, SIZE, NO_TURN, out)).toBe(2);
    for (const [i, at] of [[0, [1, 2, 3]], [1, [-4, 0.5, 6]]] as [number, number[]][]) {
      const corners = cornersOf(out, i);
      expect(corners.length).toBe(18);
      // Eyes that are not turned look along -z: the patch lies across x and y, at the particle's own z.
      for (const corner of corners) expect(corner[2]).toBeCloseTo(at[2], 6);
      const across = corners.map((corner) => [corner[0] - at[0], corner[1] - at[1]]);
      // As wide and as high as the square of the same size, and no wider.
      for (const axis of [0, 1]) {
        expect(Math.max(...across.map((c) => c[axis]))).toBeCloseTo(H, 6);
        expect(Math.min(...across.map((c) => c[axis]))).toBeCloseTo(-H, 6);
      }
      // Eight corners, each as far from the place as the others: on one circle, a little wider than the square is.
      const distinct = [...new Set(across.map((c) => `${c[0].toFixed(5)} ${c[1].toFixed(5)}`))];
      expect(distinct.length).toBe(8);
      for (const c of across) expect(Math.hypot(c[0], c[1])).toBeCloseTo(H * Math.sqrt(4 - 2 * Math.SQRT2), 6);
      // Its eight sides are of one length.
      const ring = distinct.map((word) => word.split(' ').map(Number)).sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]));
      for (let k = 0; k < 8; k += 1) expect(Math.hypot(ring[k][0] - ring[(k + 1) % 8][0], ring[k][1] - ring[(k + 1) % 8][1])).toBeCloseTo(SIZE * (Math.SQRT2 - 1), 5);
      // Every triangle faces the eyes, as the square's two do, and together they are the whole patch: 0.83 of the square.
      let area = 0;
      for (let t = 0; t < 6; t += 1) {
        const [a, b, c] = [across[t * 3], across[t * 3 + 1], across[t * 3 + 2]];
        const twice = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
        expect(twice).toBeGreaterThan(0);
        area += twice / 2;
      }
      expect(area).toBeCloseTo(2 * (Math.SQRT2 - 1) * SIZE * SIZE, 6);
      expect(area / (SIZE * SIZE)).toBeGreaterThan(0.82);
      expect(area / (SIZE * SIZE)).toBeLessThan(0.83);
    }
  });

  it('turns with the eyes, and is the same bytes for the same numbers', () => {
    const turned = new Float32Array(2 * PARTICLE_ROUND_TRIANGLE_NUMBERS);
    expect(particleRoundTriangles(places, SIZE, QUARTER, turned)).toBe(2);
    // Eyes turned a quarter about the height look along -x: the patch lies across z and y, at the particle's own x.
    for (const [i, at] of [[0, [1, 2, 3]], [1, [-4, 0.5, 6]]] as [number, number[]][]) {
      const corners = cornersOf(turned, i);
      for (const corner of corners) expect(corner[0]).toBeCloseTo(at[0], 6);
      expect(Math.max(...corners.map((c) => c[2] - at[2]))).toBeCloseTo(H, 6);
      expect(Math.max(...corners.map((c) => c[1] - at[1]))).toBeCloseTo(H, 6);
    }
    const again = new Float32Array(2 * PARTICLE_ROUND_TRIANGLE_NUMBERS);
    particleRoundTriangles(places, SIZE, QUARTER, again);
    expect(sumOf(again)).toBe(sumOf(turned));
  });

  it('writes no more particles than it is handed room for', () => {
    const one = new Float32Array(PARTICLE_ROUND_TRIANGLE_NUMBERS + 5);
    expect(particleRoundTriangles(places, SIZE, NO_TURN, one)).toBe(1);
    expect(Array.from(one.subarray(PARTICLE_ROUND_TRIANGLE_NUMBERS))).toEqual([0, 0, 0, 0, 0]);
    expect(particleRoundTriangles(places, SIZE, NO_TURN, new Float32Array(0))).toBe(0);
  });
});
