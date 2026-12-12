// The flooded room's own stone for its carved heads (`surfaces.wearByUnit.flooded` of the look file): the room's
// files name the stone of the causeway's standing heads, "causeway-head-stone-pitted-with-lichen", a dark stone
// under a full coat of moss and lichen; the room wears a row of its own in its place, so that the causeway's row
// does not change. Beside S09 the room's heads stood olive and dim where the picture's are pale grey stone with moss
// in streaks down the face (the helper's notes n4400, point 4, and n4414 of Dec 12, 2026: "THE CARVED HEADS: agreed
// as the fault"). A trial: nothing here says how the heads read; the helper looks and scores.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { makeLook } from '../../src/world/index.ts';
import { readLook } from '../../src/world/look.ts';
import { mossRunsOf, wornName } from '../../src/world/surfaces.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { units: Record<string, unknown>; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number }[] };
const lookFile = read(config.look.file);
const look = readLook(lookFile, config.look.lightGroups, layout.areas.map((a) => String(a.id)));

const UNIT = 'flooded';
const SHARED = 'causeway-head-stone-pitted-with-lichen';
const OWN = 'flooded-head-stone';
const WALL = 'flooded-wall-stone';
const sum = (c: readonly number[]) => c[0] + c[1] + c[2];

describe('the flooded room\'s own stone for its carved heads', () => {
  it('is worn by the room\'s unit in place of the causeway\'s head stone, and by no other unit', () => {
    expect(Object.keys(config.units)).toContain(UNIT);
    expect(look.surfaces.wearByUnit[UNIT][SHARED]).toBe(OWN);
    expect(wornName(look.surfaces.wearByUnit[UNIT], SHARED)).toBe(OWN);
    for (const [unit, row] of Object.entries(look.surfaces.wearByUnit)) {
      if (unit !== UNIT) expect(Object.values(row), unit).not.toContain(OWN);
    }
    const hook = makeLook({ config, layout, inventory: null, lookFile }, null);
    const mesh = () => new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ name: SHARED }));
    const [mine, others] = [mesh(), mesh()];
    hook.dressModel({ is: 'model', unit: UNIT, part: 'a carved head of the room', standIn: false }, mine);
    expect((mine.material as THREE.Material).name).toBe(OWN);
    // The causeway, whose heads the stone is named for, wears it as its files name it.
    expect(Object.keys(config.units)).toContain('causeway');
    expect(Object.hasOwn(look.surfaces.wearByUnit.causeway ?? {}, SHARED)).toBe(false);
    hook.dressModel({ is: 'model', unit: 'causeway', part: 'a standing head of the causeway', standIn: false }, others);
    expect((others.material as THREE.Material).name).toBe(SHARED);
  });

  it('is a paler stone than the causeway\'s, a warm grey where that one is cool, and one that wears less moss and lichen', () => {
    const shared = look.surfaces.byName[SHARED];
    const own = look.surfaces.byName[OWN];
    expect(own).not.toBe(shared);
    // Pale: each share over twice the causeway's, and still a stone's, under a half.
    for (let i = 0; i < 3; i += 1) {
      expect(own.colour[i]).toBeGreaterThan(2 * shared.colour[i]);
      expect(own.colour[i]).toBeLessThan(0.5);
      expect(own.darkColour[i]).toBeLessThan(own.colour[i] / 2);
    }
    // A warm grey (red at the least blue) where the causeway's stone is cool (blue over red), and paler than the room's own walls.
    expect(own.colour[0]).toBeGreaterThanOrEqual(own.colour[2]);
    expect(shared.colour[2]).toBeGreaterThan(shared.colour[0]);
    expect(sum(own.colour)).toBeGreaterThan(sum(look.surfaces.byName[WALL].colour));
    // Less of a coat: the moss takes it under half as readily, and the model's own moss mask counts less. The lichen
    // stays as the causeway's: pale specks on the grey, as S09 has them.
    expect(own.moss01).toBeLessThan(shared.moss01 / 2);
    expect(own.moss01).toBeGreaterThan(0);
    expect(own.mossMaskTimes).toBeLessThan(shared.mossMaskTimes);
    expect(own.lichen01).toBe(shared.lichen01);
    // Stone: no metal, nothing in it gives light or lets light through, and it is no clear thing.
    expect(own.metal01).toBe(0);
    expect(own.glow).toBe(0);
    expect(own.through01).toBe(0);
    expect(own.clear01).toBe(0);
  });

  it('has runs of moss down the face, shorter than the walls\' and no wider', () => {
    const runs = mossRunsOf(look, OWN);
    const walls = mossRunsOf(look, WALL);
    expect(runs).not.toBeNull();
    expect(walls).not.toBeNull();
    expect(runs!.run01).toBeGreaterThan(0);
    expect(runs!.run01).toBeLessThanOrEqual(1);
    expect(runs!.runDownM).toBeGreaterThanOrEqual(2 * runs!.runAcrossM);
    expect(runs!.runDownM).toBeLessThan(walls!.runDownM);
    expect(runs!.runAcrossM).toBeLessThanOrEqual(walls!.runAcrossM);
    // A run lays moss only where the surface takes moss at all.
    expect(look.surfaces.byName[OWN].moss01).toBeGreaterThan(0);
  });

  // Added with the darker trial (the helper's notes n4434, point 1, and n4440, point 4, of Dec 12, 2026: the heads
  // "darker toward S09", the heads' row only). The cases above stand as they were written and bound it: the colour
  // stays over twice the causeway's, so the row stands at the dark end of what they allow.
  it('stands at the dark end of that pale stone: little paler than the room\'s walls, with deep hollows and its runs of moss laid in full', () => {
    const own = look.surfaces.byName[OWN];
    // Paler than the walls (the case above), and by no more than a fifth.
    expect(sum(own.colour)).toBeLessThan(1.2 * sum(look.surfaces.byName[WALL].colour));
    // Deep hollows: under a tenth of the face's colour, and no black.
    for (let i = 0; i < 3; i += 1) {
      expect(own.darkColour[i]).toBeLessThan(own.colour[i] / 10);
      expect(own.darkColour[i]).toBeGreaterThan(0);
    }
    // The runs: laid in full, and long beside their width.
    const runs = mossRunsOf(look, OWN);
    expect(runs!.run01).toBe(1);
    expect(runs!.runDownM).toBeGreaterThan(20 * runs!.runAcrossM);
  });

  it('leaves the causeway\'s own row dark and mossed, as its heads wear it', () => {
    const shared = look.surfaces.byName[SHARED];
    expect(sum(shared.colour)).toBeLessThan(0.45);
    expect(shared.moss01).toBeGreaterThanOrEqual(0.5);
    expect(mossRunsOf(look, SHARED)).toBeNull();
  });
});
