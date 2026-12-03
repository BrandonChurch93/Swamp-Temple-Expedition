// What the look of the outside works out without drawing (src/world/outside.ts): the sun's frame for its one shadow
// map, the water's ripples and the fog's noise from the seed. Each is a function of its numbers and the seed alone.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { readLook } from '../../src/world/look.ts';
import { fogBankColour, noiseCube, ripples, sunFrame, surroundColour, surroundPicture } from '../../src/world/outside.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as { seed: number; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number; fog_end_m?: number; bounds: { min: number[]; max: number[] } }[]; sun: Record<string, { direction_to_sun: [number, number, number] }> };
const look = readLook(read(config.look.file), config.look.lightGroups, layout.areas.map((a) => String(a.id)));
const toSun = Object.values(layout.sun)[0].direction_to_sun;
const outside = layout.areas.filter((a) => typeof a.fog_end_m === 'number');
const covers = {
  min: [0, 1, 2].map((i) => Math.min(...outside.map((a) => a.bounds.min[i]))) as [number, number, number],
  max: [0, 1, 2].map((i) => Math.max(...outside.map((a) => a.bounds.max[i]))) as [number, number, number],
};

describe('the sun\'s frame', () => {
  it('holds every corner of what it covers, with the margin around it, and looks along the sun\'s light', () => {
    const f = sunFrame(toSun, covers, look.shadow.marginM, look.shadow.sunDistanceM);
    const len = Math.hypot(...toSun);
    const z = toSun.map((n) => n / len);
    const away = [0, 1, 2].map((i) => f.position[i] - f.target[i]);
    const awayLen = Math.hypot(...away);
    // The frame stands off toward the sun.
    for (let i = 0; i < 3; i += 1) expect(away[i] / awayLen).toBeCloseTo(z[i], 6);
    // x and y of the frame, as the shadow camera has them.
    const x = [z[2], 0, -z[0]].map((n) => n / Math.hypot(z[2], z[0]));
    const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
    const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    for (let i = 0; i < 8; i += 1) {
      const c = [i & 1 ? covers.max[0] : covers.min[0], i & 2 ? covers.max[1] : covers.min[1], i & 4 ? covers.max[2] : covers.min[2]].map((n, k) => n - f.position[k]);
      expect(dot(c, x)).toBeGreaterThanOrEqual(f.left + look.shadow.marginM - 1e-6);
      expect(dot(c, x)).toBeLessThanOrEqual(f.right - look.shadow.marginM + 1e-6);
      expect(dot(c, y)).toBeGreaterThanOrEqual(f.bottom + look.shadow.marginM - 1e-6);
      expect(dot(c, y)).toBeLessThanOrEqual(f.top - look.shadow.marginM + 1e-6);
      expect(-dot(c, z)).toBeGreaterThan(f.near);
      expect(-dot(c, z)).toBeLessThanOrEqual(f.far - look.shadow.marginM + 1e-6);
    }
    expect(f.near).toBeGreaterThan(0);
  });
});

describe('the water\'s ripples', () => {
  it('are the same for the same seed, others for another, and as many and as long as the look file says', () => {
    const a = ripples(config.seed, look.water);
    expect(ripples(config.seed, look.water)).toEqual(a);
    expect(ripples(config.seed + 1, look.water)).not.toEqual(a);
    expect(a).toHaveLength(look.water.rippleCount);
    const lengths = a.map((w) => (2 * Math.PI) / Math.hypot(w[0], w[1]));
    expect(Math.min(...lengths)).toBeCloseTo(look.water.rippleLengthM[0], 6);
    expect(Math.max(...lengths)).toBeCloseTo(look.water.rippleLengthM[1], 6);
    // Each wave is as steep as the look file says: its height times its wave number.
    for (const w of a) expect(w[3] * Math.hypot(w[0], w[1])).toBeCloseTo(look.water.rippleSlope, 6);
  });
});

describe('the fog\'s noise', () => {
  it('is the same bytes for the same seed, other bytes for another, and uses the range it has', () => {
    const side = look.fog.noiseSide;
    const a = noiseCube(config.seed, side, look.fog.noiseOctaveShares, look.fog.noiseContrast);
    expect(a).toHaveLength(side * side * side);
    expect(noiseCube(config.seed, side, look.fog.noiseOctaveShares, look.fog.noiseContrast)).toEqual(a);
    expect(noiseCube(config.seed + 1, side, look.fog.noiseOctaveShares, look.fog.noiseContrast)).not.toEqual(a);
    let low = 255; let high = 0;
    for (const v of a) { low = Math.min(low, v); high = Math.max(high, v); }
    // Thick and thin fog both: without both no fog is seen to move through a shaft.
    expect(low).toBeLessThan(64);
    expect(high).toBeGreaterThan(191);
  });
});

describe('the surroundings that a wet, metal or glass surface mirrors', () => {
  const groups = { sun: config.look.lightGroups[0], sky: config.look.lightGroups[1] };
  const bank = fogBankColour(look, groups);
  const flat = Math.hypot(toSun[0], toSun[2]);
  const toward: [number, number, number] = [toSun[0] / flat, 0, toSun[2] / flat];
  const away: [number, number, number] = [-toward[0], 0, -toward[2]];

  it('are the fog bank at eye height, darker away from the sun by the share of the look file, the canopy above and the water below', () => {
    const s = look.surround;
    const sunSide = surroundColour(toward, toSun, bank, s);
    const farSide = surroundColour(away, toSun, bank, s);
    for (let i = 0; i < 3; i++) {
      expect(sunSide[i]).toBeCloseTo(bank[i], 9);
      expect(farSide[i]).toBeCloseTo(bank[i] * (1 - s.awayShare01), 9);
    }
    expect(s.awayShare01).toBeGreaterThan(0);
    expect(surroundColour([0, 1, 0], toSun, bank, s)).toEqual([...s.aboveColour]);
    expect(surroundColour([0, -1, 0], toSun, bank, s)).toEqual([...s.belowColour]);
    // Nothing in it is brighter than the bank it is made from: it is no light of its own.
    const most = Math.max(...bank, ...s.aboveColour, ...s.belowColour);
    for (const d of [[1, 0.3, 0], [0, 0.6, 1], [-1, -0.2, 0.4], [0.2, -0.9, -0.3]] as [number, number, number][]) {
      for (const c of surroundColour(d, toSun, bank, s)) expect(c).toBeLessThanOrEqual(most + 1e-12);
    }
  });

  it('are one picture of all directions, twice as wide as high, with the water in its lowest row and the canopy in its highest', () => {
    const s = look.surround;
    const p = surroundPicture(toSun, bank, s);
    expect([p.width, p.height]).toEqual([2 * s.sidePx, s.sidePx]);
    expect(p.data.length).toBe(p.width * p.height * 4);
    const at = (i: number, j: number) => [0, 1, 2].map((k) => THREE.DataUtils.fromHalfFloat(p.data[(j * p.width + i) * 4 + k]));
    const lat = (j: number) => ((j + 0.5) / p.height - 0.5) * Math.PI;
    const low = surroundColour([Math.cos(lat(0)), Math.sin(lat(0)), 0], toSun, bank, s);
    const high = surroundColour([Math.cos(lat(p.height - 1)), Math.sin(lat(p.height - 1)), 0], toSun, bank, s);
    const middle = p.width / 2;
    for (let k = 0; k < 3; k++) {
      expect(at(middle, 0)[k]).toBeCloseTo(low[k], 3);
      expect(at(middle, p.height - 1)[k]).toBeCloseTo(high[k], 3);
    }
    // The lowest row is the water, the highest the canopy: each nearer its own end than the other.
    const near = (a: number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    expect(near(at(middle, 0), s.belowColour)).toBeLessThan(near(at(middle, 0), s.aboveColour));
    expect(near(at(middle, p.height - 1), s.aboveColour)).toBeLessThan(near(at(middle, p.height - 1), s.belowColour));
  });
});
