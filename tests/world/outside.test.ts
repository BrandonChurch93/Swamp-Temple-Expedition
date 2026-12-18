// What the look of the outside works out without drawing (src/world/outside.ts): the sun's frame for its one shadow
// map, the water's ripples and the fog's noise from the seed. Each is a function of its numbers and the seed alone.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { marchStepsOf, readLook } from '../../src/world/look.ts';
import { LUMA, airNearTheEye, farTrunks, fogBankColour, fogFrag, fogNear, fogSunLight, noiseCube, ripples, sunFrame, surroundColour, surroundPicture, wakeCrestAt, wakeGlintAt, wakeSlots, weedCubePlace, weedFleck } from '../../src/world/outside.ts';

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

describe('the far trunks of the outside', () => {
  const around = {
    min: [0, 1, 2].map((i) => Math.min(...layout.areas.map((a) => a.bounds.min[i]))) as [number, number, number],
    max: [0, 1, 2].map((i) => Math.max(...layout.areas.map((a) => a.bounds.max[i]))) as [number, number, number],
  };
  const t = look.farTrunks;
  const waterY = 0.5;
  const away = (x: number, z: number) => Math.hypot(Math.max(around.min[0] - x, 0, x - around.max[0]), Math.max(around.min[2] - z, 0, z - around.max[2]));

  it('stand by the seed alone, as many as the look file says, each beyond the box the areas fill by its foot and nearM, none past farM', () => {
    const far = farTrunks(config.seed, around, waterY, t);
    expect(far.trunks).toHaveLength(t.count);
    expect(farTrunks(config.seed, around, waterY, t)).toEqual(far);
    expect(farTrunks(config.seed + 1, around, waterY, t).trunks).not.toEqual(far.trunks);
    for (const trunk of far.trunks) {
      expect(trunk.girthM).toBeGreaterThanOrEqual(t.girthM[0]);
      expect(trunk.girthM).toBeLessThanOrEqual(t.girthM[1]);
      // No part of a trunk's foot reaches into the box, or nearer to it than nearM: nobody walks into one.
      expect(away(trunk.x, trunk.z) - trunk.girthM * t.flare).toBeGreaterThanOrEqual(t.nearM - 1e-9);
      expect(away(trunk.x, trunk.z)).toBeLessThanOrEqual(t.farM);
    }
    // Thicker near than far: more of them stand in the nearer half of the way out than in the farther.
    const half = (t.nearM + t.farM) / 2;
    const near = far.trunks.filter((trunk) => away(trunk.x, trunk.z) < half).length;
    expect(near).toBeGreaterThan(t.count - near);
  });

  it('are closed tubes of triangles from under the water to their height, the foot wider than the trunk, every corner outside the box', () => {
    const far = farTrunks(config.seed, around, waterY, t);
    const ringsOfATrunk = 4;
    expect(far.positions.length).toBe(t.count * ringsOfATrunk * t.sides * 2 * 9);
    let low = Infinity;
    let high = -Infinity;
    let widestAtWater = 0;
    let widestAtTop = 0;
    const first = far.trunks[0];
    const own = ringsOfATrunk * t.sides * 2 * 9;
    for (let i = 0; i < far.positions.length; i += 3) {
      const [x, y, z] = [far.positions[i], far.positions[i + 1], far.positions[i + 2]];
      low = Math.min(low, y);
      high = Math.max(high, y);
      expect(away(x, z)).toBeGreaterThan(0);
      if (i < own) {
        const wide = Math.hypot(x - first.x, z - first.z);
        if (Math.abs(y - waterY) < 1e-6) widestAtWater = Math.max(widestAtWater, wide);
        if (Math.abs(y - (waterY + t.heightM)) < 1e-4) widestAtTop = Math.max(widestAtTop, wide);
      }
    }
    expect(low).toBeCloseTo(waterY - t.sinkM, 5);
    expect(high).toBeCloseTo(waterY + t.heightM, 4);
    expect(widestAtWater).toBeCloseTo(first.girthM * t.flare, 4);
    expect(widestAtTop).toBeCloseTo(first.girthM * t.topShare01, 4);
    // None where the count is 0.
    expect(farTrunks(config.seed, around, waterY, { ...t, count: 0 }).positions).toHaveLength(0);
  });
});

describe('the air round the eye', () => {
  const fog = look.fog;

  it('is clearer than the fog by the share of the look file, takes the whole fog from the far number on, and never thins with distance', () => {
    expect(fogNear(fog)).toEqual([fog.nearClearM, fog.nearFullM, fog.nearShare01]);
    expect(fog.nearFullM).toBeGreaterThan(fog.nearClearM);
    expect(fog.nearShare01).toBeGreaterThanOrEqual(0);
    expect(fog.nearShare01).toBeLessThan(1);
    expect(airNearTheEye(0, fog)).toBe(fog.nearShare01);
    expect(airNearTheEye(fog.nearClearM, fog)).toBe(fog.nearShare01);
    expect(airNearTheEye(fog.nearFullM, fog)).toBe(1);
    expect(airNearTheEye(fog.maxDistanceM, fog)).toBe(1);
    const middle = airNearTheEye((fog.nearClearM + fog.nearFullM) / 2, fog);
    expect(middle).toBeCloseTo((1 + fog.nearShare01) / 2, 12);
    let last = airNearTheEye(0, fog);
    for (let d = 0; d <= fog.nearFullM + 1; d += (fog.nearFullM + 1) / 64) {
      const now = airNearTheEye(d, fog);
      expect(now).toBeGreaterThanOrEqual(last);
      last = now;
    }
  });

  it('is the same line in the fog\'s pass: the density of every step of the march is taken by it, by the step\'s distance from the eye', () => {
    const frag = fogFrag(marchStepsOf(fog));
    expect(frag).toMatch(/uniform vec3 uNear;/);
    expect(frag).toMatch(/float t = \(float\(i\) \+ jitter\) \* stepLen;/);
    expect(frag).toMatch(/float nearAir = uNear\.z \+ \(1\.0 - uNear\.z\) \* smoothstep\(uNear\.x, uNear\.y, t\);/);
    expect(frag).toMatch(/float dens = uDensity \* [^;]* \* nearAir;/);
  });
});

describe('the sun\'s light as the fog gives it back', () => {
  const groups = { sun: config.look.lightGroups[0], sky: config.look.lightGroups[1] };
  const sun = look.lightGroups[groups.sun];
  const sky = look.lightGroups[groups.sky];
  const bright = (c: readonly number[]) => LUMA[0] * c[0] + LUMA[1] * c[1] + LUMA[2] * c[2];

  it('is paler than the sun by the share of the look file and as bright as the sun\'s own colour would be', () => {
    const fog = look.fog;
    expect(fog.sunPale01).toBeGreaterThanOrEqual(0);
    expect(fog.sunPale01).toBeLessThanOrEqual(1);
    const own = fogSunLight(sun, { ...fog, sunPale01: 0 });
    for (let i = 0; i < 3; i++) expect(own[i]).toBeCloseTo(sun.colour[i] * sun.strength * fog.sunScatter, 12);
    const grey = fogSunLight(sun, { ...fog, sunPale01: 1 });
    expect(grey[0]).toBeCloseTo(grey[1], 12);
    expect(grey[1]).toBeCloseTo(grey[2], 12);
    const now = fogSunLight(sun, fog);
    expect(bright(now)).toBeCloseTo(bright(own), 12);
    expect(bright(grey)).toBeCloseTo(bright(own), 12);
    // What parts red from blue in the sun's colour is left in the fog by one less the share.
    expect(now[0] - now[2]).toBeCloseTo((own[0] - own[2]) * (1 - fog.sunPale01), 12);
  });

  it('is what the fog bank is made of, with the sky\'s share, so the mirror and the surroundings are as pale as the fog', () => {
    const lit = fogSunLight(sun, look.fog);
    const bank = fogBankColour(look, groups);
    for (let i = 0; i < 3; i++) {
      expect(bank[i]).toBeCloseTo(sky.colour[i] * sky.strength * look.fog.skyScatter + lit[i] / (4 * Math.PI), 12);
    }
    // The fog's pass takes the sun's light from the same one place: nowhere else is the fog's share of the sun worked out.
    const source = readFileSync(resolve(root, 'src/world/outside.ts'), 'utf8');
    // (The air by place carries the number to the pass, `fog.byArea`; the product with the sun's light is made once.)
    expect(source.match(/\* fog\.sunScatter/g)).toHaveLength(1);
    expect(source.match(/uSunColor: \{ value: vec\(fogSunLight\(sun, fog\)\) \}/g)).toHaveLength(1);
    expect(source.match(/fu\.uSunColor\.value\.copy\(vec\(fogSunLight\(s, at\.sunScatter === look\.fog\.sunScatter && at\.sunPale01 === look\.fog\.sunPale01 \? look\.fog : \{ \.\.\.look\.fog, sunScatter: at\.sunScatter, sunPale01: at\.sunPale01 \}\), on\(sun\)\)\);/g)).toHaveLength(1);
  });
});

describe('what the fog\'s pass reads of the frame', () => {
  it('is the picture and its depth through the two uniforms tColor and tDepth and nothing else: the drawer hands a line of words to the same pass by those names (src/core/look-hook.ts)', () => {
    const frag = fogFrag(marchStepsOf(look.fog));
    const samplers = [...frag.matchAll(/uniform\s+(?:highp\s+)?sampler\w+\s+(\w+);/g)].map((m) => m[1]).sort();
    expect(samplers).toEqual(['tColor', 'tDepth', 'tNoise', 'tShadow']);
    // Each is read at the pixel itself, so a pass cut to a rectangle of the picture reads what a whole pass reads there.
    expect(frag).toMatch(/texelFetch\(tColor, px, 0\)/);
    expect(frag).toMatch(/texelFetch\(tDepth, px, 0\)/);
    expect(frag.match(/\btColor\b/g)).toHaveLength(2);
    expect(frag.match(/\btDepth\b/g)).toHaveLength(2);
  });
});

describe('the sun\'s light on the deep of the water', () => {
  it('is given back by the look file\'s share only, while the sky\'s light is given back whole', () => {
    expect(look.water.deepSun01).toBeGreaterThanOrEqual(0);
    expect(look.water.deepSun01).toBeLessThanOrEqual(1);
    const source = readFileSync(resolve(root, 'src/world/outside.ts'), 'utf8');
    // The deep colour takes the sky whole and the sun by the share: one line makes that light and one line uses it.
    expect(source.match(/vec3 deepLit = uSkyColor \+ uSunColor \* \(lit \* max\(uSunDir\.y, 0\.0\) \* uDeepSun\);/g)).toHaveLength(1);
    expect(source.match(/vec3 col = uDeep \* deepLit \* \(1\.0 - fres\) \+ refl \* fres;/g)).toHaveLength(1);
    // The deep colour is lit by nothing else, and the share is the look file's number, not a literal.
    expect(source.match(/uDeep \* /g)).toHaveLength(1);
    expect(source.match(/uDeepSun: \{ value: w\.deepSun01 \}/g)).toHaveLength(1);
    expect(source.match(/uDeepSun/g)).toHaveLength(3);
  });
});

describe('the duckweed on the water', () => {
  const side = look.fog.noiseSide;
  const cube = noiseCube(config.seed, side, look.fog.noiseOctaveShares, look.fog.noiseContrast);
  const wrap = (v: number) => ((Math.floor(v * side) % side) + side) % side;
  const at = (p: readonly number[]) => cube[(wrap(p[2]) * side + wrap(p[1])) * side + wrap(p[0])];
  /** How alike a field of the given length is to itself one length further along x: 1 where it has come back whole. */
  const alike = (lengthM: number, slant: readonly [number, number]) => {
    const a: number[] = [];
    const b: number[] = [];
    for (let i = 0; i < 48; i++) {
      for (let j = 0; j < 48; j++) {
        const x = (i + 0.5) * lengthM / 48;
        const z = (j + 0.5) * lengthM / 48;
        a.push(at(weedCubePlace(x, z, lengthM, 0.25, slant)));
        b.push(at(weedCubePlace(x + lengthM, z, lengthM, 0.25, slant)));
      }
    }
    const mean = (v: number[]) => v.reduce((t, n) => t + n, 0) / v.length;
    const ma = mean(a);
    const mb = mean(b);
    const cov = mean(a.map((n, i) => (n - ma) * (b[i] - mb)));
    return cov / Math.sqrt(mean(a.map((n) => (n - ma) ** 2)) * mean(b.map((n) => (n - mb) ** 2)));
  };

  it('does not come back after a field\'s own length: no regular net of drifts on the water', () => {
    const water = look.water;
    for (const lengthM of [water.weedPatchM, water.weedFineM, water.weedSpeckM]) {
      // Read flat, the cube comes back whole after one length: that was the net.
      expect(alike(lengthM, [0, 0])).toBeGreaterThan(0.99);
      // On the look file's slant it does not.
      expect(Math.abs(alike(lengthM, water.weedSlant))).toBeLessThan(0.5);
      // Nor within six lengths along x, along z or along either diagonal: the place in the cube stays a cell and a half away.
      for (const [dx, dz] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
        for (let k = 1; k <= 6; k++) {
          const climbed = weedCubePlace(k * dx * lengthM, k * dz * lengthM, lengthM, 0, water.weedSlant)[2];
          const away = Math.abs(climbed - Math.round(climbed));
          expect(away * side, `${dx},${dz} x ${k}`).toBeGreaterThan(1.5);
        }
      }
    }
    // The water's shader reads the cube at the same place, for each of the three fields.
    const source = readFileSync(resolve(root, 'src/world/outside.ts'), 'utf8');
    expect(source.match(/\+ dot\(vWorld\.xz, uWeedSlant\) \* uWeedShape\.x\)\)\.r;/g)).toHaveLength(1);
    expect(source.match(/\+ dot\(vWorld\.xz, uWeedSlant\) \* uWeedShape\.y\)\)\.r;/g)).toHaveLength(1);
    expect(source.match(/\+ dot\(vWorld\.xz, uWeedSlant\) \* uWeedSpeck\.y\)\)\.r;/g)).toHaveLength(1);
    expect(source.match(/texture\(tNoise, vec3\(vWorld\.xz \* uWeed/g)).toHaveLength(3);
    expect(source.match(/uWeedSlant: \{ value: new THREE\.Vector2\(\.\.\.w\.weedSlant\) \}/g)).toHaveLength(1);
  });
  it('lies as small separate flecks: none where there is no drift, a few in a thin drift, a mat with gaps in a thick one', () => {
    const water = look.water;
    const [open, thick, soft] = water.weedFleck;
    expect(soft).toBeGreaterThan(0);
    // Where there is no drift no value of the noise makes a fleck.
    expect(open - soft).toBeGreaterThanOrEqual(1);
    for (let i = 0; i <= 20; i++) expect(weedFleck(0, i / 20, water.weedFleck)).toBe(0);
    // The share of the water the flecks cover, over the cube's own values: it grows with the drift, a thin drift
    // is mostly open water, and the thickest keeps gaps.
    const covered = (drift01: number) => cube.reduce((t, v) => t + weedFleck(drift01, v / 255, water.weedFleck), 0) / cube.length;
    const thin = covered(0.3);
    const half = covered(0.6);
    const full = covered(1);
    expect(thin).toBeGreaterThan(0);
    expect(thin).toBeLessThan(0.2);
    expect(half).toBeGreaterThan(thin);
    expect(full).toBeGreaterThan(half);
    expect(full).toBeGreaterThan(0.5);
    expect(full).toBeLessThan(0.97);
    expect(thick).toBeLessThan(open);
    // A fleck is a fleck: between open water and a covered place the rim is narrow in the noise's measure.
    expect(soft).toBeLessThan(0.1);
    // The water's shader has the same lines, and reads the three numbers of the look file.
    const source = readFileSync(resolve(root, 'src/world/outside.ts'), 'utf8');
    expect(source.match(/float edge = uWeedFleck\.x \+ \(uWeedFleck\.y - uWeedFleck\.x\) \* drift;/g)).toHaveLength(1);
    expect(source.match(/float fleck = smoothstep\(edge - uWeedFleck\.z, edge \+ uWeedFleck\.z, speck\);/g)).toHaveLength(1);
    // Flecks finer than the picture go over into the drift's share: by how many flecks one pixel holds.
    expect(water.weedFlecksPerLength).toBeGreaterThan(1);
    expect(source.match(/float flecks = \(abs\(dx\.x\) \+ abs\(dx\.y\) \+ abs\(dy\.x\) \+ abs\(dy\.y\)\) \* uWeedSpeck\.y \* uWeedFleck\.w;/g)).toHaveLength(1);
    expect(source.match(/float weed = mix\(fleck, drift \* uWeedSpeck\.z, smoothstep\(uFade\.x, uFade\.y, flecks\)\);/g)).toHaveLength(1);
    expect(source.match(/uWeedFleck: \{ value: new THREE\.Vector4\(\.\.\.w\.weedFleck, w\.weedFlecksPerLength\) \}/g)).toHaveLength(1);
  });
});

describe('the fog\'s march by tier', () => {
  const names = Object.keys(look.fog.marchStepsByTier);
  const best = names.reduce((a, b) => (look.fog.marchStepsByTier[b] > look.fog.marchStepsByTier[a] ? b : a));

  it('keeps the film tier\'s shader as it is with no tier named, letter for letter, and changes one line of it at another tier: the count of steps', () => {
    const film = fogFrag(marchStepsOf(look.fog, best));
    expect(film).toBe(fogFrag(marchStepsOf(look.fog)));
    expect(film.match(/^const int STEPS = \d+;$/gm)).toHaveLength(1);
    for (const name of names) {
      const steps = marchStepsOf(look.fog, name);
      const frag = fogFrag(steps);
      expect(frag).toContain(`const int STEPS = ${steps};`);
      if (name !== best) expect(frag).not.toBe(film);
      // Put the film's count back in that one line and the text is the film's.
      expect(frag.replace(/^const int STEPS = \d+;$/m, `const int STEPS = ${marchStepsOf(look.fog, best)};`)).toBe(film);
    }
  });

  it('is the one thing the tier\'s name reaches in the look: the name is read once, for the steps, and no target, map or number else is sized by it', () => {
    const source = readFileSync(resolve(root, 'src/world/outside.ts'), 'utf8');
    const start = source.indexOf('  beginFrame(frame: FrameRenderer, _seconds: number, _tierSamples: number, tier?: string): void {');
    expect(start).toBeGreaterThan(0);
    const body = source.slice(start, source.indexOf('\n  }\n', start));
    expect(body.match(/\btier\b/g)).toHaveLength(2);
    expect(body).toContain('const steps = marchStepsOf(this.facts.look.fog, tier);');
    // Outside beginFrame the class knows no tier at all, and the count of samples sizes nothing.
    expect((source.slice(0, start) + source.slice(start + body.length)).match(/\btier\b/g)).toBeNull();
    expect(source.match(/_tierSamples\b/g)).toHaveLength(1);
  });
});

// The wake (kit/04-LOOK.md, The water: "rings round the walker, a V behind the alligator"; the lead's notes n2410
// and n2450 of Dec 4, 2026): drawn in the water's own surface from the marks of the tick, with no mesh on the water.
describe('the wake behind what moves through the water', () => {
  const w = look.water;
  const wake = (x: number, strong01: number, speedMps = 1) => ({ x, z: 0, heading: [0, -3] as const, speedMps, strong01 });

  it('draws the strongest marks first, as many as the look names, and none of a mark that lies still or has no strength', () => {
    const slots = wakeSlots([wake(1, 0.2), wake(2, 0.9), wake(3, 0.5, 0), wake(4, 0), wake(5, 0.9), wake(6, 3)], 3, w.wakeLifeSeconds);
    expect(slots).toHaveLength(3);
    // The strongest first; of two as strong the one further left; a strength over 1 is 1 in the water.
    expect(slots.map((slot) => slot.at[0])).toEqual([6, 2, 5]);
    expect(slots[0].run[1]).toBe(1);
    // The heading is one long, whatever length it came in; the arms reach back the way it came in the wake's life.
    expect(slots[1].at.slice(2)).toEqual([0, -1]);
    expect(slots[1].run[0]).toBeCloseTo(1 * w.wakeLifeSeconds, 9);
    // A slot no mark fills is all noughts, and so are all where nothing moves.
    expect(wakeSlots([wake(3, 0.5, 0), wake(4, 0)], 2, w.wakeLifeSeconds)).toEqual([{ at: [0, 0, 0, 0], run: [0, 0] }, { at: [0, 0, 0, 0], run: [0, 0] }]);
    expect(Number.isInteger(w.wakeMax) && w.wakeMax >= 1).toBe(true);
  });

  it('opens as a V behind the mark: nothing before it, two arms alike at the half angle, crests side by side that fade with the way behind', () => {
    const [slot] = wakeSlots([{ x: 2, z: -5, heading: [0, -1], speedMps: 1, strong01: 1 }], 1, w.wakeLifeSeconds);
    const tan = Math.tan((w.wakeHalfAngleDeg * Math.PI) / 180);
    // The highest the crests stand along a line across the wake, a way behind the mark, and where.
    const across = (behindM: number, from: number, to: number) => {
      let best = { high: 0, aside: 0 };
      for (let aside = from; aside <= to; aside += 0.005) {
        const high = Math.abs(wakeCrestAt(2 + aside, -5 + behindM, slot, w));
        if (high > best.high) best = { high, aside };
      }
      return best;
    };
    // Before the mark, and at it, the water lies as it lay.
    expect(across(-1, -4, 4).high).toBe(0);
    expect(wakeCrestAt(2, -5, slot, w)).toBe(0);
    // Behind it the crests stand highest near each arm, which lies aside by the way behind times the tangent.
    const right = across(3, 0, 4);
    const left = across(3, -4, 0);
    expect(right.high).toBeGreaterThan(0.3);
    expect(Math.abs(right.aside - 3 * tan)).toBeLessThan(w.wakeCrestWidthM);
    expect(left.high).toBeCloseTo(right.high, 6);
    expect(left.aside).toBeCloseTo(-right.aside, 2);
    // More than one crest lies across an arm: the height changes its sign several times on the way across.
    let turns = 0;
    for (let aside = 0.005, last = 0; aside <= 4; aside += 0.005) {
      const high = wakeCrestAt(2 + aside, -2, slot, w);
      if (Math.abs(high) > 0.05) { if (last !== 0 && Math.sign(high) !== last) turns += 1; last = Math.sign(high); }
    }
    expect(turns).toBeGreaterThanOrEqual(2);
    expect(w.wakeCrests).toBeGreaterThanOrEqual(2);
    // And the wake fades with the way behind, to under a tenth past twice its arms' length.
    expect(across(1.5 * slot.run[0], 0, 8).high).toBeLessThan(right.high);
    expect(across(3 * slot.run[0], 0, 12).high).toBeLessThan(0.1);
    // A weaker mark stands lower by its strength.
    const [weak] = wakeSlots([{ x: 2, z: -5, heading: [0, -1], speedMps: 1, strong01: 0.5 }], 1, w.wakeLifeSeconds);
    expect(Math.abs(wakeCrestAt(2 + right.aside, -2, weak, w))).toBeCloseTo(right.high / 2, 6);
  });

  it('is drawn in the water\'s own surface, by the look\'s numbers: the shader tilts the same surface the rings tilt, and no mesh of a wake is made', () => {
    const source = readFileSync(resolve(root, 'src/world/outside.ts'), 'utf8');
    const start = source.indexOf('const waterFrag = (waves: number, rings: number, wakes: number) =>');
    expect(start).toBeGreaterThan(0);
    const frag = source.slice(start, source.indexOf('`;', start));
    // One loop over the look's count of wakes, which adds to the slope `g` that the rings add to, before the normal is made of it.
    expect(frag).toContain('for (int i = 0; i < ${wakes}; i++) {');
    const loop = frag.indexOf('for (int i = 0; i < ${wakes}; i++) {');
    expect(frag.indexOf('g += out2 * (uWake.y * run.y * band', loop)).toBeGreaterThan(loop);
    expect(frag.indexOf('vec3 n = normalize(vec3(-g.x, 1.0, -g.y));')).toBeGreaterThan(loop);
    // The numbers reach it from the look file and from nowhere else.
    expect(source).toContain('fragmentShader: waterFrag(w.rippleCount, w.ringMax, w.wakeMax)');
    expect(source).toContain('uWake: { value: new THREE.Vector4(Math.tan(w.wakeHalfAngleDeg * Math.PI / 180), w.wakeSlope, Math.cos(w.wakeHalfAngleDeg * Math.PI / 180), Math.sin(w.wakeHalfAngleDeg * Math.PI / 180)) }');
    expect(source).toContain('uWakeCrest: { value: new THREE.Vector2(w.wakeCrestWidthM, w.wakeCrests * w.wakeCrestWidthM / 2) }');
    expect(source).toContain('wakeSlots(wakes, at.length, this.facts.look.water.wakeLifeSeconds)');
    // No shape is made for a wake: the word stands in no geometry and no mesh.
    expect(source.match(/new THREE\.(Mesh|[A-Za-z]*Geometry)\([^)]*[Ww]ake/g)).toBeNull();
  });

  it('shows the bright bank low at the horizon on the faces of its crests alone, by the look\'s share: none before the mark, none at a share of nought, never over the share', () => {
    const [slot] = wakeSlots([{ x: 2, z: -5, heading: [0, -1], speedMps: 1, strong01: 1 }], 1, w.wakeLifeSeconds);
    expect(w.wakeGlint01).toBeGreaterThan(0);
    expect(w.wakeGlint01).toBeLessThanOrEqual(1);
    // Before the mark and at it the water shows what it showed.
    for (let aside = -4; aside <= 4; aside += 0.05) expect(wakeGlintAt(2 + aside, -6, slot, w)).toBe(0);
    expect(wakeGlintAt(2, -5, slot, w)).toBe(0);
    // Behind it the share lies where a crest's face is (the slope's cosine over nought) and nowhere else, as high as
    // the crests stand there, and never over the look's share.
    let most = 0;
    let lit = 0;
    let dark = 0;
    for (let aside = 0.005; aside <= 4; aside += 0.005) {
      const share = wakeGlintAt(2 + aside, -2, slot, w);
      expect(share).toBeGreaterThanOrEqual(0);
      expect(share).toBeLessThanOrEqual(w.wakeGlint01);
      most = Math.max(most, share);
      if (share > 0) lit += 1; else dark += 1;
    }
    expect(most).toBeGreaterThan(0.3 * w.wakeGlint01);
    // Bright faces and dark troughs side by side: both are there in number.
    expect(lit).toBeGreaterThan(50);
    expect(dark).toBeGreaterThan(50);
    // Both arms alike.
    expect(wakeGlintAt(2 - 1, -2, slot, w)).toBeCloseTo(wakeGlintAt(2 + 1, -2, slot, w), 9);
    // The share follows the look's number and the mark's strength: half of either is half the brightness, nought is none.
    const at = (() => { let best = 0; for (let aside = 0.005; aside <= 4; aside += 0.005) if (wakeGlintAt(2 + aside, -2, slot, w) === most) best = aside; return best; })();
    expect(wakeGlintAt(2 + at, -2, slot, { ...w, wakeGlint01: w.wakeGlint01 / 2 })).toBeCloseTo(most / 2, 9);
    expect(wakeGlintAt(2 + at, -2, slot, { ...w, wakeGlint01: 0 })).toBe(0);
    const [weak] = wakeSlots([{ x: 2, z: -5, heading: [0, -1], speedMps: 1, strong01: 0.5 }], 1, w.wakeLifeSeconds);
    expect(wakeGlintAt(2 + at, -2, weak, w)).toBeCloseTo(most / 2, 9);
  });

  it('mixes the water toward the sky\'s colour at the horizon in the water\'s own shader, by the look file\'s share and no number of the code', () => {
    const source = readFileSync(resolve(root, 'src/world/outside.ts'), 'utf8');
    const start = source.indexOf('const waterFrag = (waves: number, rings: number, wakes: number) =>');
    const frag = source.slice(start, source.indexOf('`;', start));
    const loop = frag.indexOf('for (int i = 0; i < ${wakes}; i++) {');
    // The share is gathered in the wakes' own loop, on the faces of the crests, with the slope's band and fade.
    expect(frag.indexOf('glint += uWakeGlint.w * run.y * band * max(cos(6.2831853 * u / uWakeCrest.x), 0.0) * (1.0 - smoothstep(uFade.x, uFade.y, fine));', loop)).toBeGreaterThan(loop);
    expect(frag).toContain('glint = min(glint, 1.0);');
    // It mixes toward what stands at the horizon: nothing is added, so no water is brighter than that sky.
    expect(frag).toContain('col = mix(col, uWakeGlint.rgb, glint);');
    expect(frag).not.toMatch(/col \+= [^;]*glint/);
    // The bank's colour and the share reach it from the look file.
    expect(source).toContain('uWakeGlint: { value: new THREE.Vector4(look.skySeen.horizonColour[0] * look.skySeen.strength, look.skySeen.horizonColour[1] * look.skySeen.strength, look.skySeen.horizonColour[2] * look.skySeen.strength, w.wakeGlint01) }');
  });
});

import { OutsideLook } from '../../src/world/outside.ts';

describe('the throwaway colour pass that asks for the sun map', () => {
  // Exercise drawSample itself. Supply the mirror normally allocated at frame start; no GL or surroundings bake.
  function fixture() {
    const [sun, sky, , lantern] = config.look.lightGroups;
    const world = new OutsideLook({ seed: config.seed, look, groups: { sun, sky, lantern }, directionToSun: toSun, covers, waterY: 0, roundSides: 8, exposure: 1 });
    world.shadowWithSample = true;
    const mirror = new THREE.WebGLRenderTarget(80, 45);
    world['mirror'] = mirror;
    const picture = new THREE.WebGLRenderTarget(160, 90);
    const guest = new THREE.Group();
    const caster = new THREE.Mesh(new THREE.BoxGeometry(), [new THREE.MeshStandardMaterial(), new THREE.MeshStandardMaterial()]);
    caster.layers.set(31);
    caster.castShadow = true;
    guest.add(caster);
    world.setGuest(guest);
    const planes = [new THREE.Plane()];
    const xr = { enabled: false, isPresenting: false, isMultiview: false };
    let target: THREE.WebGLRenderTarget;
    const calls: { camera: THREE.PerspectiveCamera; target: THREE.WebGLRenderTarget; due: boolean; water: boolean; sky: boolean }[] = [];
    const renderer = {
      xr, clippingPlanes: planes, capabilities: { reversedDepthBuffer: false },
      shadowMap: { enabled: true, autoUpdate: false, needsUpdate: false, type: THREE.PCFShadowMap },
      setRenderTarget(t: THREE.WebGLRenderTarget) { target = t; },
      clear() {}, setClearColor() {},
      render(scene: THREE.Scene, camera: THREE.PerspectiveCamera) {
        scene.updateMatrixWorld();
        camera.updateMatrixWorld();
        calls.push({ camera, target, due: this.shadowMap.needsUpdate, water: world['water'].visible, sky: world['sky'].visible });
        if (this.shadowMap.needsUpdate) {
          world['sun'].shadow.updateMatrices(world['sun']);
          this.shadowMap.needsUpdate = false;
        }
      },
    };
    const source = world.camera;
    const draw = (due = true) => {
      calls.length = 0;
      world['shadowStale'] = due;
      world.drawSample({
        frame: { renderer } as unknown as Parameters<OutsideLook['beginFrame']>[0], width: 160, height: 90, time: 0,
        camera: source, sceneTarget: picture, diagnostic: null, lightGroup: null, accumulate() {}, accumulateUnder() {},
        sample: { index: 0, count: 1, pixel: [0, 0], lens: [0, 0], weight: 1, shutter: 0, dither: 0.5 },
      });
      expect(calls.map(c => c.due)).toEqual(due ? [true, false, false] : [false, false]);
      expect(calls.at(-2)!.target).toBe(mirror);
      expect(calls.at(-1)!.target).toBe(picture);
      for (const call of calls.slice(-2)) expect(call.camera).toBe(source);
      expect(calls.slice(-2).map(c => [c.water, c.sky])).toEqual([[false, true], [true, true]]);
      expect(renderer.clippingPlanes).toBe(planes);
      expect(world['scene'].fog).toBeNull();
      expect(world['shadowStale']).toBe(false);
      expect(renderer.shadowMap.autoUpdate).toBe(false);
      if (due) {
        expect(calls[0].target).toBe(world['tiny']);
        expect([calls[0].water, calls[0].sky]).toEqual([false, false]);
      }
      return calls[0].camera;
    };
    return { world, source, guest, caster, xr, renderer, draw };
  }

  it('retains the full caster view and updates both camera copies, masking only the one colour viewport', () => {
    const { world, source, guest, caster, draw } = fixture();
    const parent = draw() as THREE.ArrayCamera;
    expect(parent).toBeInstanceOf(THREE.ArrayCamera);
    expect(parent.cameras).toHaveLength(1);
    const child = parent.cameras[0];
    const all = new THREE.Layers();
    all.enableAll();
    expect(child.layers.test(all)).toBe(false);
    source.layers.enable(31);
    source.position.set(7, 3, -11);
    source.lookAt(-2, 1, 4);
    source.zoom = 1.25;
    source.fov = 61;
    source.setViewOffset(160, 90, 0.25, -0.375, 160, 90);
    source.updateMatrixWorld();
    const original = source.clone();
    guest.position.set(4, 2, -6);
    guest.rotation.y = 0.4;
    caster.position.set(1, 0, 2);
    guest.updateMatrixWorld(true);
    const placed = caster.matrixWorld.clone();
    const light = world['sun'];
    world['scene'].updateMatrixWorld(true);
    light.shadow.updateMatrices(light);
    const expected = light.shadow.matrix.clone().multiply(placed);
    expect(draw()).toBe(parent);
    expect(parent.cameras[0]).toBe(child);
    for (const camera of [parent, child, source]) {
      expect(camera.matrixWorld.elements).toEqual(original.matrixWorld.elements);
      expect(camera.matrixWorldInverse.elements).toEqual(original.matrixWorldInverse.elements);
      expect(camera.projectionMatrix.elements).toEqual(original.projectionMatrix.elements);
      expect(camera.projectionMatrixInverse.elements).toEqual(original.projectionMatrixInverse.elements);
      expect(camera.view).toEqual(original.view);
    }
    expect(parent.layers.mask).toBe(original.layers.mask);
    expect(source.layers.mask).toBe(original.layers.mask);
    expect(parent.layers.test(light.layers)).toBe(true);
    expect(parent.layers.test(caster.layers)).toBe(true);
    expect(child.layers.test(all)).toBe(false);
    expect(child.viewport!.toArray()).toEqual([0, 0, 16, 16]);
    expect(source.viewport).toBeUndefined();
    expect(light.shadow.mapSize.toArray()).toEqual([4096, 4096]);
    expect(world['shadowMatrix'].clone().multiply(caster.matrixWorld).elements).toEqual(expected.elements);
    expect(draw(false)).toBe(source);
  });

  it('keeps the original trigger for headset eyes even with XR disabled, special state and late guest hooks', () => {
    const { world, source, xr, renderer, caster, draw } = fixture();
    const regular = draw();
    expect(regular).not.toBe(source);
    for (const key of ['isPresenting', 'enabled', 'isMultiview'] as const) {
      xr[key] = true;
      expect(draw()).toBe(source);
      xr[key] = false;
    }
    renderer.capabilities.reversedDepthBuffer = true;
    expect(draw()).toBe(source);
    renderer.capabilities.reversedDepthBuffer = false;
    source.matrixAutoUpdate = false;
    expect(draw()).toBe(source);
    source.matrixAutoUpdate = true;
    const scene = world['scene'];
    const before = scene.onBeforeRender;
    scene.onBeforeRender = () => {};
    expect(draw()).toBe(source);
    scene.onBeforeRender = before;
    for (const hook of ['onBeforeRender', 'onAfterRender', 'onBeforeShadow', 'onAfterShadow'] as const) {
      const saved = caster[hook];
      caster[hook] = () => {};
      expect(draw()).toBe(source);
      Object.assign(caster, { [hook]: saved });
    }
    const second = caster.material[1];
    const saved = second.onBeforeRender;
    second.onBeforeRender = () => {};
    expect(draw()).toBe(source);
    second.onBeforeRender = saved;
    expect(draw()).toBe(regular);
  });
});
