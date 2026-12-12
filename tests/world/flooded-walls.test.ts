// The flooded room's own stone for its walls (`surfaces.wearByUnit.flooded` of the look file): the room's files name
// the shared wall stone "wet-wall-block-stone", which the hall of roots, the gate and the hands wear too; the room
// wears a row of its own in its place, so that no shared row changes. Beside S09 at phone size the helper saw "soft
// grey blocks, one pattern repeating, no moss, no wet streaks, no depth in the joints; S09's stone is dark, worn,
// mossed low down and streaked where it is wet" (its notes n4328 and n4331 of Dec 11, 2026). A trial: nothing here
// says how the room reads; the helper looks and scores.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { makeLook } from '../../src/world/index.ts';
import { readLook } from '../../src/world/look.ts';
import { coursesOf, mossRunsOf, pitsOf, wornName } from '../../src/world/surfaces.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { units: Record<string, unknown>; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number }[] };
const lookFile = read(config.look.file);
const look = readLook(lookFile, config.look.lightGroups, layout.areas.map((a) => String(a.id)));

const UNIT = 'flooded';
const SHARED = 'wet-wall-block-stone';
const OWN = 'flooded-wall-stone';
const sum = (c: readonly number[]) => c[0] + c[1] + c[2];

describe('the flooded room\'s own stone for its walls', () => {
  it('is worn by the room\'s unit in place of the shared wall stone, and by no other unit', () => {
    expect(Object.keys(config.units)).toContain(UNIT);
    expect(look.surfaces.wearByUnit[UNIT]).toEqual({ [SHARED]: OWN, 'causeway-head-stone-pitted-with-lichen': 'flooded-head-stone' });
    expect(wornName(look.surfaces.wearByUnit[UNIT], SHARED)).toBe(OWN);
    for (const [unit, row] of Object.entries(look.surfaces.wearByUnit)) {
      if (unit !== UNIT) expect(Object.values(row), unit).not.toContain(OWN);
    }
    const hook = makeLook({ config, layout, inventory: null, lookFile }, null);
    const mesh = () => new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ name: SHARED }));
    const [mine, others] = [mesh(), mesh()];
    hook.dressModel({ is: 'model', unit: UNIT, part: 'a wall of the room', standIn: false }, mine);
    expect((mine.material as THREE.Material).name).toBe(OWN);
    // Another unit that has no row for the shared stone wears it as its files name it.
    const elsewhere = Object.keys(config.units).find((u) => u !== UNIT && !Object.hasOwn(look.surfaces.wearByUnit[u] ?? {}, SHARED)) as string;
    expect(typeof elsewhere).toBe('string');
    hook.dressModel({ is: 'model', unit: elsewhere, part: 'a wall elsewhere', standIn: false }, others);
    expect((others.material as THREE.Material).name).toBe(SHARED);
  });

  it('is a darker stone than the shared one, and one that moss takes more readily', () => {
    const shared = look.surfaces.byName[SHARED];
    const own = look.surfaces.byName[OWN];
    expect(sum(own.colour)).toBeLessThan(0.9 * sum(shared.colour));
    expect(sum(own.colour)).toBeGreaterThan(sum(own.darkColour));
    expect(own.moss01).toBeGreaterThan(shared.moss01);
    // The marks that read as veins of marble on these walls at a higher furrow stay away, and the wet stays matte.
    expect(own.furrow01).toBeLessThanOrEqual(shared.furrow01);
    expect(own.wetGloss01).toBeLessThanOrEqual(shared.wetGloss01);
  });

  it('has joints that reach further, fall deeper and are darker, stains that darken more, and runs of moss', () => {
    const shared = coursesOf(look, SHARED);
    const own = coursesOf(look, OWN);
    if (shared === null || own === null) throw new Error('a row of courses is not there');
    // The blocks' own measure is the walls' as built: the row changes what lies in and at the joints alone.
    expect(own.courseM).toBe(shared.courseM);
    expect(own.blockM).toBe(shared.blockM);
    expect(own.jointM).toBeGreaterThan(shared.jointM);
    expect(own.wearM).toBeGreaterThan(shared.wearM);
    expect(own.wearDeepM).toBeGreaterThan(shared.wearDeepM);
    expect(own.wearDark01).toBeGreaterThan(shared.wearDark01);
    expect(own.stain01).toBeGreaterThan(shared.stain01);
    // The reader's own bounds hold for the room's row as for every row.
    expect(own.wearM).toBeGreaterThanOrEqual(own.jointM);
    expect(own.wearM).toBeLessThanOrEqual(own.courseM / 2);
    expect(own.wearDeepM).toBeLessThanOrEqual(own.wearM);
    // A stain runs down the wall: far longer down than across.
    expect(own.stainM[1]).toBeGreaterThan(4 * own.stainM[0]);
    expect(pitsOf(look, OWN)).not.toBeNull();
    const runs = mossRunsOf(look, OWN);
    if (runs === null) throw new Error('the row of moss runs is not there');
    expect(runs.run01).toBeGreaterThan(0);
    expect(runs.runDownM).toBeGreaterThanOrEqual(2 * runs.runAcrossM);
  });
});
