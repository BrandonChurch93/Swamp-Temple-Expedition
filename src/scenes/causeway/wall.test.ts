// The cut stone wall each side of the flight (./wall.json, ./draw.ts weirs): held here by node, with no picture. Each
// length is the wing's own made file drawn once more, a piece of the wing's own part, moved outward by the wing's own
// width and by nothing else; it joins the wing face to face, has the wing's top and lies inside the area; it stands in
// the drawing once in every state of the way, last, beside the wing itself; and the walk knows nothing of it.
import { describe, expect, it } from 'vitest';
import type { BuiltModel, DrawList } from '../../core/draw.ts';
import { makeState } from '../../walk/state.ts';
import { inside, topOf } from '../../walk/geometry.ts';
import { drawn, SEED, sources, wayStates, stateIn, world } from '../../../tests/scenes/checks.ts';
import { areaOf, partOf } from '../area.ts';
import { weirs, type Wall } from './draw.ts';
import wall from './wall.json';
import { stone } from './sample/head.ts';
import { UNIT } from './system.ts';

const file = wall as Wall;
const solidOf = (name: string) => {
  const solid = areaOf(sources, UNIT).solids.find((s) => s.name === name);
  if (!solid) throw new Error(`world/layout.json has no thing "${name}" in ${UNIT}`);
  return solid as typeof solid & { size: number[] };
};
const modelsOf = (list: DrawList): BuiltModel[] => list.filter((thing): thing is BuiltModel => thing.is === 'model');

describe('the cut stone wall each side of the flight', () => {
  it('is two lengths, one beyond each wing: the wing\'s own made file, files by tier and turn, a piece of the wing\'s own part, moved along x alone by the wing\'s own width, away from the paved way', () => {
    const made = weirs(sources);
    expect(file.lengths.map((length) => length.of)).toEqual(['Head platform, left wing', 'Head platform, right wing']);
    expect(made.length).toBe(2);
    made.forEach((length, i) => {
      const wing = stone(sources, file.lengths[i].of);
      const solid = solidOf(file.lengths[i].of);
      expect(length.part).toBe(partOf(UNIT, solid.name));
      expect(length.piece).toBe(file.piece);
      expect(wing.piece).toBeUndefined();
      expect({ ...length, piece: undefined, pose: undefined }).toEqual({ ...wing, piece: undefined, pose: undefined });
      expect(length.pose.q).toEqual(wing.pose.q);
      expect(length.pose.p[1]).toBe(wing.pose.p[1]);
      expect(length.pose.p[2]).toBe(wing.pose.p[2]);
      expect(length.pose.p[0] - wing.pose.p[0]).toBeCloseTo(Math.sign(solid.centre[0]) * solid.size[0], 9);
    });
  });

  it('joins the wings face to face, has the wings\' top, and lies inside the causeway\'s own area', () => {
    const area = areaOf(sources, UNIT);
    weirs(sources).forEach((length, i) => {
      const solid = solidOf(file.lengths[i].of);
      const half = solid.size[0] / 2;
      expect(Math.abs(length.pose.p[0]) - half).toBeCloseTo(Math.abs(solid.centre[0]) + half, 9);
      expect(Math.abs(length.pose.p[0]) + half).toBeLessThanOrEqual(area.bounds!.max[0]);
      expect(length.pose.p[1] + solid.size[1]).toBeCloseTo(solid.centre[1] + solid.size[1] / 2, 9);
    });
  });

  it('stands in the drawing once each in every state of the way, last, and each wing stands there once as before', () => {
    const made = weirs(sources);
    for (const list of [drawn(UNIT, makeState(world, SEED, UNIT)), ...wayStates().map((s) => drawn(UNIT, stateIn(UNIT, s)))]) {
      const models = modelsOf(list);
      expect(models.filter((model) => model.piece === file.piece)).toEqual(made);
      expect(models.slice(-made.length)).toEqual(made);
      for (const length of made) expect(models.filter((model) => model.part === length.part && model.piece === undefined)).toEqual([stone(sources, file.lengths[made.indexOf(length)].of)]);
    }
  });

  it('is drawn and never walked: the walk has no floor at its height where it lies, and no solid of this unit there (a trunk of the crossing stands in the left one\'s outer corner, as the layout has it)', () => {
    weirs(sources).forEach((length, i) => {
      const solid = solidOf(file.lengths[i].of);
      const top = length.pose.p[1] + solid.size[1];
      for (const dx of [-0.4, 0, 0.4]) for (const dz of [-0.4, 0, 0.4]) {
        const [x, z] = [length.pose.p[0] + dx * solid.size[0], length.pose.p[2] + dz * solid.size[2]];
        expect(world.ground.floors.filter((f) => inside(f.shape, x, z) && Math.abs(topOf(f.shape) - top) < 0.5)).toEqual([]);
        expect(world.ground.solids.filter((s) => s.id.startsWith(`${UNIT}.`) && inside(s.shape, x, z) && topOf(s.shape) > top - 0.5)).toEqual([]);
      }
    });
  });
});
