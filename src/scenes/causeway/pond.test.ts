// The causeway's own water (./pond.json, ./draw.ts upperWaters): the body that stands beside the paved way over the
// site's one water. Held here by node, with no picture: the two sheets stand where the file has them, in the unit's
// drawing once each beside the layout's own two waters, which stand as the layout has them; the layout's one water
// level is untouched; the walk knows nothing of the upper water; and the body lies between the kerbs and the area's
// sides, over the wings and under the kerbs' tops.
import { describe, expect, it } from 'vitest';
import { builtWaterOf, type BuiltWater, type DrawList } from '../../core/draw.ts';
import { makeState } from '../../walk/state.ts';
import { inside, topOf } from '../../walk/geometry.ts';
import { drawn, SEED, sources, wayStates, stateIn, world } from '../../../tests/scenes/checks.ts';
import { areaOf, partOf } from '../area.ts';
import { stillStandIns } from '../standins.ts';
import { upperWaters, type Pond } from './draw.ts';
import pond from './pond.json';
import { UNIT } from './system.ts';

const file = pond as Pond;
/** A thing of the area by the layout's own name. */
const thingOf = (_sources: typeof sources, unit: string, name: string) => {
  const solid = areaOf(sources, unit).solids.find((s) => s.name === name);
  if (!solid) throw new Error(`world/layout.json has no thing "${name}" in ${unit}`);
  return solid;
};
const sheetsOf = (list: DrawList): BuiltWater[] => list.filter((thing): thing is BuiltWater => thing.is === 'water');
const topOfSolid = (name: string): number => { const s = thingOf(sources, UNIT, name); return s.centre[1] + (s.size as number[])[1] / 2; };
const reachOf = (sheet: BuiltWater): { x: [number, number]; z: [number, number]; y: number } => {
  const xs = sheet.shape.outline.map((p) => p[0] + sheet.pose.p[0]);
  const zs = sheet.shape.outline.map((p) => p[1] + sheet.pose.p[2]);
  return { x: [Math.min(...xs), Math.max(...xs)], z: [Math.min(...zs), Math.max(...zs)], y: sheet.pose.p[1] };
};

describe("the causeway's own water", () => {
  it('is two built sheets, one a side, each a piece of the layout water of that side, flat at the height of the file and reaching as the file says', () => {
    const upper = upperWaters();
    expect(upper.length).toBe(2);
    expect(file.sides.map((side) => side.of)).toEqual(['Swamp water, causeway left', 'Swamp water, causeway right']);
    upper.forEach((sheet, i) => {
      const side = file.sides[i];
      expect(sheet.is).toBe('water');
      expect(sheet.standIn).toBe(false);
      expect(sheet.unit).toBe(UNIT);
      expect(sheet.part).toBe(partOf(UNIT, thingOf(sources, UNIT, side.of).name));
      expect(sheet.piece).toBe(file.piece);
      expect(sheet.pose.q).toEqual([0, 0, 0, 1]);
      const reach = reachOf(sheet);
      expect(reach.y).toBe(file.topY);
      expect(reach.x[0]).toBeCloseTo(side.x[0], 9);
      expect(reach.x[1]).toBeCloseTo(side.x[1], 9);
      expect(reach.z[0]).toBeCloseTo(side.z[0], 9);
      expect(reach.z[1]).toBeCloseTo(side.z[1], 9);
    });
  });

  it('stands in the drawing once each in every state of the way, beside the two waters of the layout, which stand as the layout has them', () => {
    const layoutWaters = stillStandIns(sources, UNIT).filter((thing) => thing.shape.kind === 'water').map(builtWaterOf);
    expect(layoutWaters.length).toBe(2);
    for (const list of [drawn(UNIT, makeState(world, SEED, UNIT)), ...wayStates().map((s) => drawn(UNIT, stateIn(UNIT, s)))]) {
      const sheets = sheetsOf(list);
      expect(sheets.filter((sheet) => sheet.piece === undefined)).toEqual(layoutWaters);
      expect(sheets.filter((sheet) => sheet.piece !== undefined)).toEqual(upperWaters());
    }
  });

  it('leaves the one water of the site as it is: the area keeps its water level, and the layout sheets lie at it', () => {
    const area = areaOf(sources, UNIT) as unknown as { water_level_y: number };
    const others = (sources.layout as unknown as { areas: { water_level_y?: number; fog_end_m?: number }[] }).areas.filter((a) => typeof a.fog_end_m === 'number').map((a) => a.water_level_y);
    expect(new Set(others).size).toBe(1);
    expect(others[0]).toBe(area.water_level_y);
    for (const side of file.sides) expect(topOfSolid(side.of)).toBeCloseTo(area.water_level_y, 9);
    expect(file.topY).toBeGreaterThan(area.water_level_y);
  });

  it('lies beside the paved way: from the outer face of the kerbs to the side of the area, from the back of the area to the front of the wings, over the wings and the paving and under the tops of the kerbs', () => {
    const area = areaOf(sources, UNIT);
    const kerbs = ['Kerb, left', 'Kerb, right'].map((name) => thingOf(sources, UNIT, name));
    const wings = ['Head platform, left wing', 'Head platform, right wing'].map((name) => thingOf(sources, UNIT, name));
    const deck = thingOf(sources, UNIT, 'Causeway deck (paved way)');
    const kerbOuter = Math.max(...kerbs.map((k) => Math.abs(k.centre[0]) + (k.size as number[])[0] / 2));
    const wingsFront = Math.max(...wings.map((w) => w.centre[2] + (w.size as number[])[2] / 2));
    upperWaters().forEach((sheet) => {
      const reach = reachOf(sheet);
      const inner = Math.min(Math.abs(reach.x[0]), Math.abs(reach.x[1]));
      const outer = Math.max(Math.abs(reach.x[0]), Math.abs(reach.x[1]));
      expect(inner).toBeCloseTo(kerbOuter, 9);
      expect(outer).toBeCloseTo(area.bounds!.max[0], 9);
      expect(reach.z[0]).toBeCloseTo(area.bounds!.min[2], 9);
      expect(reach.z[1]).toBeCloseTo(wingsFront, 9);
    });
    for (const wing of wings) expect(file.topY).toBeGreaterThanOrEqual(wing.centre[1] + (wing.size as number[])[1] / 2);
    expect(file.topY).toBeGreaterThanOrEqual(deck.centre[1] + (deck.size as number[])[1] / 2);
    for (const kerb of kerbs) expect(file.topY).toBeLessThan(kerb.centre[1] + (kerb.size as number[])[1] / 2);
  });

  it('is drawn and never walked: the walk has the layout waters alone over the place, at the site level', () => {
    const area = areaOf(sources, UNIT) as unknown as { water_level_y: number };
    for (const sheet of upperWaters()) {
      const [x, z] = [sheet.pose.p[0], sheet.pose.p[2]];
      const waters = world.ground.waters.filter((w) => inside(w.shape, x, z));
      expect(waters.length).toBe(1);
      expect(topOf(waters[0].shape)).toBeCloseTo(area.water_level_y, 9);
    }
  });
});
