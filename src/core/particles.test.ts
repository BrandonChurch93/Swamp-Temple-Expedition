import { describe, expect, it } from 'vitest';
import { PARTICLES_MOST, type Particles } from './draw.ts';
import { PARTICLE_NUMBERS, bornAtOf, countOf, particlesAt, seedOfSource } from './particles.ts';

const HZ = 60;

/** A torrent out of a wall: a lip half a metre high, the water leaving along +x and falling. */
const torrent: Particles = {
  is: 'particles', part: 'small.torrent', unit: 'small', standIn: false,
  pose: { p: [0, 0, 0], q: [0, 0, 0, 1] },
  box: { min: [0, 2.5, -1], max: [0.1, 3, 0.5] },
  speed: [2, 0, 0], scatter: 0.2, pull: 9.81, perSecond: 240, lifeS: 0.75, sizeM: 0.05,
  surface: 'torrent-water', seed: 12345, bornTick: 100,
};

const bytesOf = (numbers: Float32Array) => Array.from(new Uint8Array(numbers.buffer, numbers.byteOffset, numbers.byteLength));
const rowsOf = (numbers: Float32Array) => Array.from({ length: countOf(numbers) }, (_, i) => Array.from(numbers.subarray(i * PARTICLE_NUMBERS, (i + 1) * PARTICLE_NUMBERS)));

describe('where the particles of a source are at a tick', () => {
  it('gives the same bytes for the same source and tick: twice, and after any other tick was asked', () => {
    const first = bytesOf(particlesAt(torrent, 400, HZ));
    expect(first.length).toBeGreaterThan(0);
    expect(bytesOf(particlesAt(torrent, 400, HZ))).toEqual(first);
    for (const other of [0, 99, 100, 101, 399, 401, 5000, 400000]) particlesAt(torrent, other, HZ);
    expect(bytesOf(particlesAt(torrent, 400, HZ))).toEqual(first);
    // A copy of the source, field by field, is the same source.
    expect(bytesOf(particlesAt(JSON.parse(JSON.stringify(torrent)) as Particles, 400, HZ))).toEqual(first);
  });

  it('holds the numbers of one tick, so that a change of the reckoning is seen', () => {
    // The first particle of the source, one tick after the source began: born at the source's own tick.
    const one = rowsOf(particlesAt({ ...torrent, perSecond: 1, lifeS: 10 }, 101, HZ));
    expect(one).toHaveLength(1);
    const [x, y, z, spent] = one[0];
    const age = 1 / HZ;
    expect(spent).toBeCloseTo(age / 10, 6);
    // Within the box it was born in, moved by at most its speed and its stray for one tick, and pulled down.
    expect(x).toBeGreaterThanOrEqual(0 + (2 - 0.2) * age - 1e-6);
    expect(x).toBeLessThanOrEqual(0.1 + (2 + 0.2) * age + 1e-6);
    expect(y).toBeGreaterThanOrEqual(2.5 - 0.2 * age - (9.81 * age * age) / 2 - 1e-6);
    expect(y).toBeLessThanOrEqual(3 + 0.2 * age - (9.81 * age * age) / 2 + 1e-6);
    expect(z).toBeGreaterThanOrEqual(-1 - 0.2 * age - 1e-6);
    expect(z).toBeLessThanOrEqual(0.5 + 0.2 * age + 1e-6);
  });

  it('has nothing in the air before the source began, and its first particle at the tick it began', () => {
    expect(countOf(particlesAt(torrent, 0, HZ))).toBe(0);
    expect(countOf(particlesAt(torrent, 99, HZ))).toBe(0);
    expect(countOf(particlesAt(torrent, 100, HZ))).toBe(1);
    // 240 a second at 60 ticks a second: four more with every tick, until the first die.
    expect(countOf(particlesAt(torrent, 101, HZ))).toBe(5);
    expect(countOf(particlesAt(torrent, 110, HZ))).toBe(41);
  });

  it('has as many in the air as are born in one life once the first have died, at every tick after', () => {
    const steady = torrent.perSecond * torrent.lifeS;
    for (const tick of [100 + 45, 100 + 46, 500, 5001, 41152, 400000]) expect(countOf(particlesAt(torrent, tick, HZ)), `tick ${tick}`).toBe(steady);
    // The cost does not grow with the tick: a tick far on is the same count, and each is within its life.
    for (const [, , , spent] of rowsOf(particlesAt(torrent, 400000, HZ))) {
      expect(spent).toBeGreaterThanOrEqual(0);
      expect(spent).toBeLessThan(1);
    }
  });

  it('tells the oldest first, each by its own birth', () => {
    const spent = rowsOf(particlesAt(torrent, 500, HZ)).map((row) => row[3]);
    for (let i = 1; i < spent.length; i += 1) expect(spent[i]).toBeLessThan(spent[i - 1]);
    expect(bornAtOf(torrent, 0, HZ)).toBe(100);
    expect(bornAtOf(torrent, 240, HZ)).toBe(160);
    expect(bornAtOf(torrent, 1, HZ)).toBe(100.25);
  });

  it('never tells more than the most a source may have, whatever the source asks: the newest of them', () => {
    const flood: Particles = { ...torrent, perSecond: 6000, lifeS: 2 };
    const told = particlesAt(flood, 1000, HZ);
    expect(countOf(told)).toBe(PARTICLES_MOST);
    const all = rowsOf(told).map((row) => row[3]);
    // The newest: the last told was born in this tick, and none has spent more than the share the most allows.
    expect(all[all.length - 1]).toBeLessThan(1 / (flood.lifeS * HZ));
    expect(Math.max(...all)).toBeLessThanOrEqual(PARTICLES_MOST / (flood.perSecond * flood.lifeS) + 1e-6);
  });

  it('keeps every particle within the reach its fields give it', () => {
    const { min, max } = torrent.box;
    for (const tick of [130, 400, 4000]) {
      for (const [x, y, z, spent] of rowsOf(particlesAt(torrent, tick, HZ))) {
        const age = spent * torrent.lifeS;
        const stray = torrent.scatter * age + 1e-4;
        expect(x).toBeGreaterThanOrEqual(min[0] + torrent.speed[0] * age - stray);
        expect(x).toBeLessThanOrEqual(max[0] + torrent.speed[0] * age + stray);
        expect(y).toBeGreaterThanOrEqual(min[1] - (torrent.pull * age * age) / 2 - stray);
        expect(y).toBeLessThanOrEqual(max[1] - (torrent.pull * age * age) / 2 + stray);
        expect(z).toBeGreaterThanOrEqual(min[2] - stray);
        expect(z).toBeLessThanOrEqual(max[2] + stray);
      }
    }
  });

  it('moves each particle from one tick to the next by its speed and the pull, and by nothing else', () => {
    // No stray, a point for a box: every particle is on one line, and one tick moves it by the same step.
    const jet: Particles = { ...torrent, scatter: 0, box: { min: [0, 3, 0], max: [0, 3, 0] }, perSecond: 60, lifeS: 0.5 };
    const now = rowsOf(particlesAt(jet, 400, HZ));
    const next = rowsOf(particlesAt(jet, 401, HZ));
    expect(now).toHaveLength(30);
    expect(next).toHaveLength(30);
    // The particle that is i-th at this tick is (i - 1)-th at the next: the oldest has died and a new one was born.
    for (let i = 1; i < now.length; i += 1) {
      const age = now[i][3] * jet.lifeS;
      const older = next[i - 1];
      expect(older[0] - now[i][0]).toBeCloseTo(jet.speed[0] / HZ, 5);
      expect(older[2]).toBeCloseTo(now[i][2], 6);
      const fall = (jet.pull * ((age + 1 / HZ) ** 2 - age ** 2)) / 2;
      expect(now[i][1] - older[1]).toBeCloseTo(fall, 5);
    }
  });

  it('gives other places for another seed, another part and another piece, and the same count', () => {
    const base = particlesAt(torrent, 400, HZ);
    for (const other of [{ ...torrent, seed: 12346 }, { ...torrent, part: 'small.spray' }, { ...torrent, piece: 'left' }] as Particles[]) {
      const told = particlesAt(other, 400, HZ);
      expect(countOf(told)).toBe(countOf(base));
      expect(bytesOf(told)).not.toEqual(bytesOf(base));
    }
    expect(seedOfSource({ seed: 1, part: 'a', piece: 'left' })).not.toBe(seedOfSource({ seed: 1, part: 'a', piece: 'right' }));
    expect(seedOfSource({ seed: 1, part: 'a' })).toBe(seedOfSource({ seed: 1, part: 'a' }));
  });

  it('leaves out a particle that is under the height the source names', () => {
    const whole = rowsOf(particlesAt(torrent, 400, HZ));
    const floorYM = 1.5;
    const cut = rowsOf(particlesAt({ ...torrent, floorYM }, 400, HZ));
    expect(cut.length).toBeGreaterThan(0);
    expect(cut.length).toBeLessThan(whole.length);
    expect(cut).toEqual(whole.filter((row) => row[1] >= floorYM));
  });

  it('follows the source as it is handed at this tick: a box that has moved carries the particles in the air with it', () => {
    const lifted: Particles = { ...torrent, box: { min: [0, 3.5, -1], max: [0.1, 4, 0.5] } };
    const low = rowsOf(particlesAt(torrent, 400, HZ));
    const high = rowsOf(particlesAt(lifted, 400, HZ));
    expect(high).toHaveLength(low.length);
    high.forEach((row, i) => {
      expect(row[1] - low[i][1]).toBeCloseTo(1, 5);
      expect(row[0]).toBeCloseTo(low[i][0], 6);
    });
  });

  it('measures the box from the place of the pose: a source put elsewhere has every particle moved by the same step', () => {
    const moved: Particles = { ...torrent, pose: { p: [4, -0.5, 2], q: [0, 0, 0, 1] } };
    const here = rowsOf(particlesAt(torrent, 400, HZ));
    const there = rowsOf(particlesAt(moved, 400, HZ));
    expect(there).toHaveLength(here.length);
    there.forEach((row, i) => {
      expect(row[0] - here[i][0]).toBeCloseTo(4, 5);
      expect(row[1] - here[i][1]).toBeCloseTo(-0.5, 5);
      expect(row[2] - here[i][2]).toBeCloseTo(2, 5);
      expect(row[3]).toBe(here[i][3]);
    });
  });

  it('gives nothing for a source it cannot reckon, and does not throw', () => {
    for (const broken of [{ ...torrent, perSecond: 0 }, { ...torrent, lifeS: 0 }, { ...torrent, perSecond: Number.NaN }] as Particles[]) expect(countOf(particlesAt(broken, 400, HZ))).toBe(0);
    expect(countOf(particlesAt(torrent, 400, 0))).toBe(0);
    expect(countOf(particlesAt(torrent, Number.NaN, HZ))).toBe(0);
  });

  it('leaves out a particle inside the round the source keeps clear, seen from above and at whatever height, and no other; a source without the field keeps its bytes', () => {
    const whole = rowsOf(particlesAt(torrent, 400, HZ));
    const clearOf = { at: [0.8, -0.25] as [number, number], withinM: 0.4 };
    const from = (row: number[]) => Math.hypot(row[0] - clearOf.at[0], row[2] - clearOf.at[1]);
    // No particle of this tick lies within a float's width of the round's edge, where it could be told either way.
    expect(whole.every((row) => Math.abs(from(row) - clearOf.withinM) > 1e-5)).toBe(true);
    const cut = rowsOf(particlesAt({ ...torrent, clearOf }, 400, HZ));
    expect(cut.length).toBeGreaterThan(0);
    expect(cut.length).toBeLessThan(whole.length);
    expect(cut).toEqual(whole.filter((row) => from(row) >= clearOf.withinM));
    // At whatever height: those left out lie at more heights than one, and the round names none.
    const out = whole.filter((row) => from(row) < clearOf.withinM);
    expect(Math.max(...out.map((row) => row[1])) - Math.min(...out.map((row) => row[1]))).toBeGreaterThan(0.1);
    // A round that holds the whole source leaves nothing; a round far off, and no round, give the same bytes.
    expect(countOf(particlesAt({ ...torrent, clearOf: { at: clearOf.at, withinM: 100 } }, 400, HZ))).toBe(0);
    expect(bytesOf(particlesAt({ ...torrent, clearOf: { at: [1e6, 1e6], withinM: 0.4 } }, 400, HZ))).toEqual(bytesOf(particlesAt(torrent, 400, HZ)));
    expect('clearOf' in torrent).toBe(false);
  });
});
