// The fallen heads the causeway's folder has built, by node: the one before the steps, in the crossing, with the
// mound it rests on, and the two in the water beside the causeway. Each stands in its unit's drawing once in
// every state of the route, a made file laid over the layout's own box as the bake's data lays it (a fallen head
// is larger than its box and stands off the box's middle by the data's numbers: src/scenes/causeway/sample/head.ts,
// fallenPose); the mound stands once on the bed under the middle of that box, turned as the layout turns it; the
// walk reads the layout's box alone, and neither the box nor the drawn head hinders a step: both lie clear of the
// unit's path, the path is walked to its end, and a walker sent at the head is kept out of the box and still
// reaches the end of the path. No source is changed and no picture is opened.
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { areaOf, partOf } from '../../src/scenes/area.ts';
import headData from '../../pipeline/blender/causeway/sample/head.json';
import { bedTopUnder, fallenBeforeRecord, fallenBeforeSolids, fallenHeadRecord, fallenHeadSolids, fallenPose, headTable, turnedBy, unitBefore } from '../../src/scenes/causeway/sample/head.ts';
import { UNIT as CAUSEWAY } from '../../src/scenes/causeway/system.ts';
import { inside, topOf } from '../../src/walk/geometry.ts';
import { drawn, farFrom, lastStateOf, pathFaults, pathOf, sources, stateIn, statesOnTheWay, walkTo, world } from './checks.ts';

type Thing = { is: string; part: string; piece?: string; file?: string; files?: Record<string, string>; pose: { p: number[]; q: number[] } };
const BEFORE = unitBefore(sources);
/** The numbers of the head before the steps, which has its own in the place of the ones a side. */
const OWN = (headData.numbers as unknown as Record<string, { v: Record<string, unknown> } | undefined>).fallenBefore?.v;
const heads = [
  ...fallenBeforeSolids(sources).map((solid) => ({ unit: BEFORE, solid, mound: headTable.fallenBeforeMounds?.[solid.name] !== undefined, own: OWN, lying: fallenBeforeRecord(sources, solid.name).lying })),
  ...fallenHeadSolids(sources).map((solid) => ({ unit: CAUSEWAY, solid, mound: false, own: undefined, lying: fallenHeadRecord(sources, solid.name).lying })),
].map((row) => ({ ...row, name: `${row.unit}: ${row.solid.name}` }));
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
const body = (sources.config.walk as unknown as { bodyWidthM: number }).bodyWidthM;

it('the folder has built one fallen head before the steps, with a mound, and two beside the causeway', () => {
  expect(heads.map((h) => [h.unit, h.mound])).toEqual([[BEFORE, true], [CAUSEWAY, false], [CAUSEWAY, false]]);
  expect(BEFORE).toBe('crossing');
});

describe.each(heads)('$name', ({ unit, solid, mound, own, lying }) => {
  const long = lying?.tall ?? NaN;
  const part = partOf(unit, solid.name);
  const [x, y, z] = solid.centre;
  const size = solid.size!;
  const box = world.ground.solids.filter((s) => s.id === part);
  const points = areaOf(sources, unit).path.map((p) => p.p);
  const way = points.reduce((sum, p) => sum + p[0], 0) / points.length;
  /** The least distance in plan from the unit's path to a place. */
  const fromPath = (ax: number, az: number): number => {
    let least = Infinity;
    for (let i = 0; i + 1 < points.length; i += 1) {
      for (let k = 0; k <= 100; k += 1) least = Math.min(least, Math.hypot(points[i][0] + ((points[i + 1][0] - points[i][0]) * k) / 100 - ax, points[i][2] + ((points[i + 1][2] - points[i][2]) * k) / 100 - az));
    }
    return least;
  };

  it('stands in the drawing once in every state of the route, a made file, the middle of its height off the middle of the layout\'s box by the data\'s numbers', () => {
    expect(Number.isFinite(long) && long > 0, 'the record says how tall the head is').toBe(true);
    const pose = fallenPose(solid.centre[0] < way ? -1 : 1, own);
    for (const id of statesOnTheWay(unit)) {
      const things = (drawn(unit, stateIn(unit, id)) as unknown as Thing[]).filter((t) => t.part === part && t.piece === undefined);
      expect(things.length, `${id}: the head`).toBe(1);
      const [thing] = things;
      expect(thing.is, id).toBe('model');
      for (const file of new Set([thing.file ?? '', ...Object.values(thing.files ?? {})])) expect(existsSync(file), `${id}: ${file}`).toBe(true);
      const half = turnedBy(thing.pose.q as [number, number, number, number], [0, long / 2, 0]);
      const middle = thing.pose.p.map((v, i) => v + half[i]);
      expect(box.length).toBe(1);
      expect(near(middle[0], x + pose.outXM), `${id}: along x, ${middle[0].toFixed(3)}`).toBe(true);
      expect(near(middle[1], y + pose.riseM), `${id}: in height, ${middle[1].toFixed(3)}`).toBe(true);
      expect(near(middle[2], z + pose.outZM), `${id}: along z, ${middle[2].toFixed(3)}`).toBe(true);
      // the drawn head, whole: by its record it is `tall` by `wide` by `deep`, so no point of it lies farther from the middle of its height than half the three together
      expect(fromPath(middle[0], middle[2]), `${id}: the drawn head's reach lies clear of the path`).toBeGreaterThan(Math.hypot(long, lying?.wide ?? NaN, lying?.deep ?? NaN) / 2 + body / 2);
    }
  });

  it(mound ? 'has its mound once in every state, on the bed under the middle of the box, turned as the layout turns it' : 'has no mound', () => {
    for (const id of statesOnTheWay(unit)) {
      const mounds = (drawn(unit, stateIn(unit, id)) as unknown as Thing[]).filter((t) => t.part === part && t.piece !== undefined);
      expect(mounds.length, id).toBe(mound ? 1 : 0);
      if (!mound) continue;
      const [thing] = mounds;
      expect(thing.piece).toBe('mound');
      expect(thing.is).toBe('model');
      expect(existsSync(thing.file ?? ''), thing.file).toBe(true);
      const half = ((solid.turn_y_deg ?? 0) * Math.PI) / 360;
      expect(near(thing.pose.p[0], x) && near(thing.pose.p[1], bedTopUnder(sources, unit, solid.centre)) && near(thing.pose.p[2], z)).toBe(true);
      expect(near(thing.pose.q[0], 0) && near(thing.pose.q[1], Math.sin(half)) && near(thing.pose.q[2], 0) && near(thing.pose.q[3], Math.cos(half))).toBe(true);
    }
  });

  it('is read by the walk as the layout\'s box alone, at the box\'s top', () => {
    expect(world.ground.solids.filter((s) => inside(s.shape, x, z)).map((s) => s.id)).toEqual([part]);
    expect(near(topOf(box[0].shape), y + size[1] / 2)).toBe(true);
    expect(world.ground.floors.some((f) => f.id === part)).toBe(false);
  });

  it('hinders no step: its box lies clear of the path, the path is walked to its end, and a walker sent at it is kept out and walks on', () => {
    expect(fromPath(x, z), 'the path\'s least distance in plan from the middle of the box').toBeGreaterThan(Math.hypot(size[0], size[2]) / 2 + body / 2);
    const last = stateIn(unit, lastStateOf(unit));
    expect(pathFaults(last, pathOf(unit))).toEqual([]);
    const end = points[points.length - 1];
    const sent = walkTo(last, [x, 0, z], { maxTicks: 1500 });
    expect(inside(box[0].shape, sent.walker.feet[0], sent.walker.feet[2]), 'the walker stands outside the box').toBe(false);
    const back = walkTo(sent, end, { maxTicks: 3000 });
    expect(farFrom(back, end), 'and reaches the end of the path after').toBeLessThanOrEqual(0.06);
  });
});

describe('the crossing: the walk past the fallen head before the steps', () => {
  it('reaches every point of the path from the first state the route stands in', () => {
    expect(pathFaults(stateIn(BEFORE, statesOnTheWay(BEFORE)[0]), pathOf(BEFORE))).toEqual([]);
  });
});
