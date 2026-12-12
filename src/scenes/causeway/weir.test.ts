// The weirs of the causeway's own water (./pond.json `weirs`, ./draw.ts weirs): what holds that water at its front,
// beyond the wings of the head platform. Held here by node, with no picture: each is the wing's own made file drawn
// once more, a piece of the wing's own part, moved outward by the wing's own width and by nothing else; it joins the
// wing face to face, has the wing's top, dry over the water's top, and lies inside the water's reach; it stands in the
// drawing once in every state of the way, beside the wing itself; and the walk knows nothing of it.
import { describe, expect, it } from 'vitest';
import type { BuiltModel, DrawList } from '../../core/draw.ts';
import { makeState } from '../../walk/state.ts';
import { inside, topOf } from '../../walk/geometry.ts';
import { drawn, SEED, sources, wayStates, stateIn, world } from '../../../tests/scenes/checks.ts';
import { areaOf, partOf } from '../area.ts';
import { upperWaters, weirs, type Pond } from './draw.ts';
import pond from './pond.json';
import { stone } from './sample/head.ts';
import { UNIT } from './system.ts';

const file = pond as Pond;
const solidOf = (name: string) => {
  const solid = areaOf(sources, UNIT).solids.find((s) => s.name === name);
  if (!solid) throw new Error(`world/layout.json has no thing "${name}" in ${UNIT}`);
  return solid as typeof solid & { size: number[] };
};
const modelsOf = (list: DrawList): BuiltModel[] => list.filter((thing): thing is BuiltModel => thing.is === 'model');

describe("the weirs of the causeway's own water", () => {
  it('are two, one beyond each wing: the wing\'s own made file, files by tier and turn, a piece of the wing\'s own part, moved along x alone by the wing\'s own width, away from the paved way', () => {
    const made = weirs(sources);
    expect(file.weirs.map((weir) => weir.of)).toEqual(['Head platform, left wing', 'Head platform, right wing']);
    expect(made.length).toBe(2);
    made.forEach((weir, i) => {
      const wing = stone(sources, file.weirs[i].of);
      const solid = solidOf(file.weirs[i].of);
      expect(weir.part).toBe(partOf(UNIT, solid.name));
      expect(weir.piece).toBe(file.weirPiece);
      expect(wing.piece).toBeUndefined();
      expect({ ...weir, piece: undefined, pose: undefined }).toEqual({ ...wing, piece: undefined, pose: undefined });
      expect(weir.pose.q).toEqual(wing.pose.q);
      expect(weir.pose.p[1]).toBe(wing.pose.p[1]);
      expect(weir.pose.p[2]).toBe(wing.pose.p[2]);
      expect(weir.pose.p[0] - wing.pose.p[0]).toBeCloseTo(Math.sign(solid.centre[0]) * solid.size[0], 9);
    });
  });

  it('join the wings face to face, have the wings\' top, dry over the water\'s top, and lie inside the water\'s own reach: no further out than its side, and to its front', () => {
    const sheets = upperWaters();
    const area = areaOf(sources, UNIT);
    weirs(sources).forEach((weir, i) => {
      const solid = solidOf(file.weirs[i].of);
      const half = solid.size[0] / 2;
      const inner = Math.abs(weir.pose.p[0]) - half;
      const outer = Math.abs(weir.pose.p[0]) + half;
      expect(inner).toBeCloseTo(Math.abs(solid.centre[0]) + half, 9);
      expect(outer).toBeLessThanOrEqual(area.bounds!.max[0]);
      const top = weir.pose.p[1] + solid.size[1];
      expect(top).toBeCloseTo(solid.centre[1] + solid.size[1] / 2, 9);
      expect(top).toBeGreaterThan(file.topY);
      const sheet = sheets[i];
      const xs = sheet.shape.outline.map((p) => Math.abs(p[0] + sheet.pose.p[0]));
      const front = Math.max(...sheet.shape.outline.map((p) => p[1] + sheet.pose.p[2]));
      expect(Math.sign(sheet.pose.p[0])).toBe(Math.sign(weir.pose.p[0]));
      expect(outer).toBeLessThanOrEqual(Math.max(...xs));
      expect(weir.pose.p[2] + solid.size[2] / 2).toBeCloseTo(front, 9);
    });
  });

  it('stand in the drawing once each in every state of the way, last, and each wing stands there once as before', () => {
    const made = weirs(sources);
    for (const list of [drawn(UNIT, makeState(world, SEED, UNIT)), ...wayStates().map((s) => drawn(UNIT, stateIn(UNIT, s)))]) {
      const models = modelsOf(list);
      expect(models.filter((model) => model.piece === file.weirPiece)).toEqual(made);
      expect(models.slice(-made.length)).toEqual(made);
      for (const weir of made) expect(models.filter((model) => model.part === weir.part && model.piece === undefined)).toEqual([stone(sources, file.weirs[made.indexOf(weir)].of)]);
    }
  });

  it('are drawn and never walked: the walk has no floor at their height where they lie, and no solid of this unit there (a trunk of the crossing stands in the left one\'s outer corner, as the layout has it)', () => {
    weirs(sources).forEach((weir, i) => {
      const solid = solidOf(file.weirs[i].of);
      const top = weir.pose.p[1] + solid.size[1];
      for (const dx of [-0.4, 0, 0.4]) for (const dz of [-0.4, 0, 0.4]) {
        const [x, z] = [weir.pose.p[0] + dx * solid.size[0], weir.pose.p[2] + dz * solid.size[2]];
        expect(world.ground.floors.filter((f) => inside(f.shape, x, z) && Math.abs(topOf(f.shape) - top) < 0.5)).toEqual([]);
        expect(world.ground.solids.filter((s) => s.id.startsWith(`${UNIT}.`) && inside(s.shape, x, z) && topOf(s.shape) > top - 0.5)).toEqual([]);
      }
    });
  });
});
