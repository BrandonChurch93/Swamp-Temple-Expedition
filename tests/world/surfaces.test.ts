// The surfaces of the look (src/world/surfaces.ts) and the runs of stand-ins that wear them (src/world/outside.ts,
// standInSurfaces): a surface is found by the name of its material in the look file and by no other, the grain of a
// thing runs where its shape says, and the grain's place in the world comes from the seed alone.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { NO_TURN, turnAboutY, type StandIn } from '../../src/core/draw.ts';
import { readLook } from '../../src/world/look.ts';
import { standInSurfaces, type Worn } from '../../src/world/outside.ts';
import { grainOffset, surfaceMaterial, surfaceNames } from '../../src/world/surfaces.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as { seed: number; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; engine: { standInRoundSidesCount: number } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const areaIds = (read(config.world.layout.path).areas as { id: string | number }[]).map((a) => String(a.id));
const look = readLook(read(config.look.file), config.look.lightGroups, areaIds);
const names = surfaceNames(look);
const pass = { uLookWaterY: { value: 0 }, uLookSee: { value: 1 }, uLookOn: { value: 1 }, uLookPlain: { value: 0 } };
const facts = { seed: config.seed, waterY: 0, pass };

const thing = (part: string, shape: StandIn['shape'], turnDeg = 0): StandIn => ({ is: 'standin', part, unit: 'a unit of the test', standIn: true, shape, pose: { p: [0, 0, 0], q: turnDeg === 0 ? NO_TURN : turnAboutY(turnDeg) } });

describe('a surface of the look', () => {
  it('is found by the name of its material in the look file, and a name the file lacks is a loud failure', () => {
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      const m = surfaceMaterial(name, look, facts, 'attribute');
      expect(m.name).toBe(name);
    }
    expect(() => surfaceMaterial('a surface the look file lacks', look, facts, 'attribute')).toThrow(/has no surface "a surface the look file lacks"/);
  });

  it('is as much a metal as the look file says, and gives light by itself only where it is a flame or a firefly', () => {
    let metals = 0;
    let lit = 0;
    for (const name of names) {
      const numbers = look.surfaces.byName[name];
      const m = surfaceMaterial(name, look, facts, 'attribute');
      expect(m.metalness).toBe(numbers.metal01);
      expect(m.emissiveIntensity).toBe(numbers.glow);
      if (numbers.metal01 > 0) metals += 1;
      if (numbers.glow > 0) {
        lit += 1;
        // Nothing in this world glows by itself except a flame and a firefly (the kit's rule).
        expect(name).toMatch(/flame|firefly/);
        expect([m.emissive.r, m.emissive.g, m.emissive.b]).toEqual([...numbers.colour]);
      } else {
        expect(m.emissiveIntensity).toBe(0);
      }
    }
    expect(metals).toBeGreaterThan(0);
    expect(lit).toBeGreaterThan(0);
    // A stand-in with no surface is no metal and gives no light.
    const plain = surfaceMaterial(null, look, facts, 'attribute');
    expect(plain.metalness).toBe(0);
    expect(plain.emissive.getHex()).toBe(0);
  });

  it('gives a stand-in without a surface the one grey of the look file', () => {
    const m = surfaceMaterial(null, look, facts, 'attribute');
    expect(m.color.r).toBeCloseTo(look.standIn.albedo01, 6);
    expect(m.roughness).toBe(look.standIn.roughness01);
  });

  it('takes the place of its grain from the seed alone', () => {
    expect(grainOffset(config.seed)).toEqual(grainOffset(config.seed));
    expect(grainOffset(config.seed)).not.toEqual(grainOffset(config.seed + 1));
    for (const n of grainOffset(config.seed)) expect(Number.isFinite(n)).toBe(true);
  });
});

describe('the runs of stand-ins by the surface they wear', () => {
  const [first, second] = names;
  const things = [
    thing('trunk', { kind: 'cylinder', size: [2, 9, 2], axis: 'y' }),
    thing('deck', { kind: 'box', size: [2, 0.2, 12] }),
    thing('rail', { kind: 'box', size: [0.1, 0.1, 5] }, 90),
    thing('grey thing', { kind: 'box', size: [1, 1, 1] }),
    thing('pond', { kind: 'water', outline: [[0, 0], [1, 0], [1, 1]], depthM: null }),
  ];
  const worn: Record<string, Worn> = { trunk: { name: first, grain: 'long' }, deck: { name: second, grain: 'across' }, rail: { name: second, grain: 'long' } };
  const runs = standInSurfaces({ things, eyes: { p: [0, 0, 0], q: NO_TURN } } as never, config.engine.standInRoundSidesCount, (t) => worn[t.part] ?? null);

  it('puts every triangle that stands into one run, the grey ones first, and leaves the water out', () => {
    expect(runs.runs.map((r) => r.surface)).toEqual([null, ...[first, second].sort()]);
    let at = 0;
    for (const run of runs.runs) {
      expect(run.start).toBe(at);
      expect(run.count % 3).toBe(0);
      at += run.count;
    }
    expect(at).toBe(runs.positions.length / 3);
    expect(runs.grains.length).toBe(runs.positions.length);
    // A box is twelve triangles: the grey run is the one box without a surface.
    expect(runs.runs[0].count).toBe(36);
  });

  it('runs the grain up a trunk, across a deck and along a rail as the rail is turned', () => {
    const grainOf = (surface: string, corner: number) => {
      const run = runs.runs.find((r) => r.surface === surface)!;
      const i = (run.start + corner) * 3;
      return [runs.grains[i], runs.grains[i + 1], runs.grains[i + 2]];
    };
    const near = (a: number[], b: number[]) => a.forEach((n, i) => expect(Math.abs(n)).toBeCloseTo(Math.abs(b[i]), 6));
    near(grainOf(first, 0), [0, 1, 0]);
    // The deck comes first in its run (the order of the list): its planks lie across its long side.
    near(grainOf(second, 0), [1, 0, 0]);
    // The rail is long in z and turned a quarter about y: its grain runs along x.
    near(grainOf(second, 36), [1, 0, 0]);
  });
});
