// The heart's two waters and the bed beside the causeway, by node: each stands in its unit's drawing once at the
// layout's place, holds in the ground of the walk as world/layout.json says, and hinders no step of the walk.
// The bed's row is held as a row that waits: live while it waits, and where it does not, on a copy in memory of
// the room's rows with the bed's row turned back to waiting (the deputy's note n4129 of Dec 11, 2026), drawn by the
// same functions; no file of rows is written. The heart's two waters are handed in as built sheets (the lead's ruling of Dec 10,
// 2026, 11:50 PM MT, on ruling W3), a first pass, unjudged. This case asks only that they stand and that the walk
// goes through. No picture.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { wetOf } from '../../src/walk/free.ts';
import { inside, topOf } from '../../src/walk/geometry.ts';
import { floorAt, makeState } from '../../src/walk/state.ts';
import { areaOf, partOf } from '../../src/scenes/area.ts';
import { drawn, farFrom, lastStateOf, pathFaults, pathOf, SEED, sources, stateIn, statesOnTheWay, walkTo, world } from './checks.ts';
import rows from '../../src/scenes/causeway/parts.json';

type Thing = { is: string; part: string; standIn?: boolean; file?: string; shape?: { kind: string }; pose: { p: number[] } };
const solidOf = (unit: string, name: string) => {
  const solid = areaOf(sources, unit).solids.find((s) => s.name === name);
  if (!solid) throw new Error(`world/layout.json has no solid "${name}" in ${unit}`);
  return solid;
};
const thingsOf = (unit: string, name: string) => (drawn(unit, makeState(world, SEED, unit)) as unknown as Thing[]).filter((t) => t.part === partOf(unit, name));
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;

describe.each([
  // name, the least depth the layout gives it over the floor under its centre, the most
  ['Water at the foot of the steps', 0.3, 0.5],
  ['Puddle in front of the altar', 0.005, 0.05],
])('the heart: %s', (name, least, most) => {
  const solid = solidOf('heart', name);
  const [x, z] = [solid.centre[0], solid.centre[2]];
  const top = solid.centre[1] + solid.size![1] / 2;

  it('stands in the drawing once, a built sheet of water at the top of the layout sheet, and nowhere as a stand-in', () => {
    const things = thingsOf('heart', name);
    expect(things.length).toBe(1);
    const [thing] = things;
    expect(thing.is).toBe('water');
    expect(thing.standIn).toBe(false);
    expect(thing.shape?.kind).toBe('water');
    expect(near(thing.pose.p[0], x) && near(thing.pose.p[1], top) && near(thing.pose.p[2], z)).toBe(true);
  });

  it('holds in the ground as a water over a floor, at the depth the layout gives', () => {
    const waters = world.ground.waters.filter((w) => inside(w.shape, x, z));
    expect(waters.map((w) => w.id)).toEqual([name]);
    expect(near(topOf(waters[0].shape), top)).toBe(true);
    const floor = floorAt(world.ground, x, z);
    expect(floor).not.toBeNull();
    const depth = top - (floor as number);
    expect(depth).toBeGreaterThanOrEqual(least);
    expect(depth).toBeLessThanOrEqual(most);
    expect(world.ground.solids.filter((s) => inside(s.shape, x, z)).map((s) => s.id)).toEqual([]);
  });

  it('is waded straight across and left dry behind, in every state of the heart', () => {
    const half = solid.size![2] / 2 + 0.6;
    for (const id of statesOnTheWay('heart')) {
      let state = walkTo(stateIn('heart', id), [x, 0, z + half]);
      expect(farFrom(state, [x, 0, z + half]), `${id}: the near side`).toBeLessThanOrEqual(0.06);
      const target = [x, 0, z - half];
      let wet = 0;
      for (let i = 0; i < 3000 && farFrom(state, target) > 0.05; i += 1) {
        state = walkTo(state, target, { maxTicks: 1 });
        if (wetOf(world, state.walker).inWater) wet += 1;
      }
      expect(farFrom(state, target), `${id}: the far side`).toBeLessThanOrEqual(0.06);
      expect(wet, `${id}: ticks in the water`).toBeGreaterThan(0);
      expect(wetOf(world, state.walker).inWater, `${id}: dry on the far side`).toBe(false);
    }
  });
});

describe('the heart: the walk past both waters', () => {
  it('reaches every point of the path from the first state and from the last', () => {
    expect(pathFaults(stateIn('heart', statesOnTheWay('heart')[0]), pathOf('heart'))).toEqual([]);
    expect(pathFaults(stateIn('heart', lastStateOf('heart')), pathOf('heart'))).toEqual([]);
  });
});

describe('the causeway: Bed beside the causeway', () => {
  const name = 'Bed beside the causeway';
  const solid = solidOf('causeway', name);
  const part = partOf('causeway', name);
  // the word of a row that waits, as the scene's code reads it: the first state of tools.parts.madeBy in the config
  const waits = Object.keys((sources.config.tools as unknown as { parts: { madeBy: Record<string, string[]> } }).parts.madeBy)[0];
  const rowFiles = ['src/scenes/causeway/parts.json', 'parts/PARTS.json'];
  // The specimen: the room's rows copied in memory with the bed's own row turned back to waiting, and the causeway
  // drawn anew over that copy by the same functions that draw a live row (checks.ts `drawn`, the unit's drawing,
  // `bed`, `readsStandIn`). The module of rows is stood in for this one drawing and given back; no file is written.
  const specimenOf = async (): Promise<Thing[]> => {
    const copy = { ...rows, parts: rows.parts.map((row) => (row.id === part ? { ...row, state: waits } : row)) };
    vi.resetModules();
    vi.doMock('../../src/scenes/causeway/parts.json', () => ({ ...copy, default: copy }));
    try {
      const fresh = await import('./checks.ts');
      const { makeState: stateOf } = await import('../../src/walk/state.ts');
      return (fresh.drawn('causeway', stateOf(fresh.world, fresh.SEED, 'causeway')) as unknown as Thing[]).filter((t) => t.part === part);
    } finally {
      vi.doUnmock('../../src/scenes/causeway/parts.json');
      vi.resetModules();
    }
  };

  it('stands in the drawing once, the made file as a recorded stand-in at the base of the layout box', async () => {
    const row = rows.parts.find((r) => r.id === part);
    expect(row, part).toBeDefined();
    const bytes = rowFiles.map((file) => readFileSync(file, 'utf8'));
    const live = thingsOf('causeway', name);
    // While the bed's row waits, the case keeps it: the live drawing is held. Where it does not wait, the live
    // drawing carries no flag, and the case holds its specimen in the live drawing's place.
    const rowWaits = row!.state === waits;
    if (!rowWaits) expect(live.map((t) => t.standIn)).toEqual([false]);
    const things = rowWaits ? live : await specimenOf();
    expect(rowFiles.map((file) => readFileSync(file, 'utf8'))).toEqual(bytes);
    expect(things.length).toBe(1);
    const [thing] = things;
    expect(thing.is).toBe('model');
    expect(thing.standIn).toBe(true);
    expect(thing.file && existsSync(thing.file)).toBe(true);
    const base = solid.centre[1] - solid.size![1] / 2;
    expect(near(thing.pose.p[0], solid.centre[0]) && near(thing.pose.p[1], base) && near(thing.pose.p[2], solid.centre[2])).toBe(true);
  });

  it('is drawn and never walked: no floor and no solid of the walk, and it lies under the swamp water', () => {
    expect(world.ground.floors.some((f) => f.id === part)).toBe(false);
    expect(world.ground.solids.some((s) => s.id === part || s.id === name)).toBe(false);
    const bedTop = solid.centre[1] + solid.size![1] / 2;
    for (const [x, z] of [[6, 12], [-6, 8], [8.9, 19.9]]) {
      expect(floorAt(world.ground, x, z), `floor at ${x}, ${z}`).toBeNull();
      const waters = world.ground.waters.filter((w) => inside(w.shape, x, z));
      expect(waters.length, `water over ${x}, ${z}`).toBe(1);
      expect(topOf(waters[0].shape)).toBeGreaterThan(bedTop);
    }
  });

  it('hinders no step: the open causeway is walked end to end, and the deck keeps the walker off the bed', () => {
    const open = stateIn('causeway', lastStateOf('causeway'));
    expect(pathFaults(open, pathOf('causeway'))).toEqual([]);
    const side = walkTo(walkTo(open, [0, 0, 12]), [6, 0, 12], { maxTicks: 600 });
    expect(near(side.walker.feet[1], 0)).toBe(true);
    expect(Math.abs(side.walker.feet[0])).toBeLessThan(2);
    expect(wetOf(world, side.walker).inWater).toBe(false);
  });
});
