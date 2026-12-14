// Each thing of the hands lies found where world/layout.json gives it (the lead's ruling 5, Dec 3, 2026,
// 4:00 AM MT: one drawer for each thing; the hands draw each where it lies found, and no scene draws it). A
// thing with a solid of its own in the layout lies at that solid. A thing the layout only names at another solid
// (the machete and the lantern, at the mooring post) lies at that solid as its name says; the layout gives no
// nearer place for it, and the test says so. Nothing of the layout is moved. Each test here fails on a broken
// copy of what it guards.
import { describe, expect, it } from 'vitest';
import { facing, headingOf } from '../creatures/math.ts';
import type { Pose } from '../walk/contract.ts';
import { quatOfYaw } from '../walk/geometry.ts';
import type { ToolRow } from '../walk/types.ts';
import { buildOf } from './numbers.ts';
import { areaOf, bladeEnds, gripPoint, sizeOf } from './places.ts';
import { Walk } from './testing.ts';

const w = new Walk();
const layout = w.world.sources.layout;
const things = w.world.table.tools;
const lastWord = (tool: ToolRow): string => tool.name.toLowerCase().split(' ').pop() as string;
const areaIn = (tool: ToolRow) => layout.areas.find((a) => a.id === areaOf(w.world, tool)) as (typeof layout.areas)[number];
/** The solid of the layout that is the thing itself: one that moves and whose name begins with the thing's name, or with its last word. */
const ownSolid = (tool: ToolRow) => areaIn(tool).solids.find((s) => s.moves === true && [tool.name.toLowerCase(), lastWord(tool)].some((n) => s.name.toLowerCase().startsWith(n)));
/** The solids of the thing's area whose name speaks of the thing. */
const namedAt = (tool: ToolRow) => areaIn(tool).solids.filter((s) => s.name.toLowerCase().includes(lastWord(tool)));
/** Where the hands hold the thing at the first state of the table: found, and so drawn there. */
const found = (tool: ToolRow): Pose => {
  expect(w.hands.things[tool.id].place, tool.id).toBe('found');
  return w.hands.things[tool.id].pose as Pose;
};
const own = things.filter((t) => ownSolid(t) !== undefined);
const atAnother = things.filter((t) => ownSolid(t) === undefined);

describe('each thing of the hands lies found where world/layout.json gives it', () => {
  it('a thing with a solid of its own lies at that solid, turned as it is', () => {
    expect(own.length).toBeGreaterThan(0);
    for (const tool of own) {
      const solid = ownSolid(tool) as NonNullable<ReturnType<typeof ownSolid>>;
      const pose = found(tool);
      expect(pose.p, tool.id).toEqual([solid.centre[0], solid.centre[1], solid.centre[2]]);
      expect(pose.q, tool.id).toEqual(solid.turn_y_deg === undefined ? [0, 0, 0, 1] : quatOfYaw(solid.turn_y_deg));
      expect(sizeOf(w.world, tool), tool.id).toEqual(solid.size);
    }
  });

  it('the blade and the light, which the layout names at one post and gives no solid, are at that post: the blade in its top, the light hung at its side', () => {
    Object.assign(w, new Walk({ sources: { ...w.world.sources, config: JSON.parse(JSON.stringify(w.world.sources.config), (k, v) => (k === 'postHookHeadingDeg' ? undefined : v)) } })); // this test's world is built without hands.build.postHookHeadingDeg: the side toward the path, the rule where the key is not there
    const n = buildOf(w.world);
    // Every thing is either its own solid or named at exactly one: none is placed by the hands alone.
    expect(atAnother.map((t) => t.id).sort()).toEqual([n.bladeThing, n.lightThing].sort());
    for (const tool of atAnother) expect(namedAt(tool).length, tool.id).toBe(1);
    const [blade, light] = [n.bladeThing, n.lightThing].map((id) => things.find((t) => t.id === id) as ToolRow);
    const post = namedAt(blade)[0];
    expect(namedAt(light)[0]).toBe(post);
    const size = post.size as number[];
    const top = post.centre[1] + size[1] / 2;

    // The blade: on the post's own upright, its tip inside the post under the top, its grip clear above the top.
    const ends = bladeEnds(w.world, found(blade));
    for (const end of [ends.from, ends.tip]) expect([end[0], end[2]]).toEqual([post.centre[0], post.centre[2]]);
    expect(ends.tip[1]).toBeLessThan(top);
    expect(ends.tip[1]).toBeGreaterThan(post.centre[1] - size[1] / 2);
    expect(ends.from[1]).toBeGreaterThan(top);

    // The light: outside the post and against it, on the side of the walker's path, under the post's top and over the floor.
    const pose = found(light);
    const body = sizeOf(w.world, light);
    const [dx, dz] = [pose.p[0] - post.centre[0], pose.p[2] - post.centre[2]];
    const gap = Math.hypot(dx, dz) - Math.max(size[0], size[2]) / 2;
    expect(gap).toBeGreaterThan(0);
    expect(gap).toBeLessThan(Math.max(body[0], body[2]));
    expect(gripPoint(w.world, light, pose)[1]).toBeLessThanOrEqual(top);
    // The point of the area's path nearest the post: where the walker stands to take them, on the floor.
    const near = [...areaIn(light).path].sort((a, b) => Math.hypot(a.p[0] - post.centre[0], a.p[2] - post.centre[2]) - Math.hypot(b.p[0] - post.centre[0], b.p[2] - post.centre[2]))[0];
    expect(pose.p[1] - body[1] / 2).toBeGreaterThan(near.p[1]);
    expect(dx * (near.p[0] - post.centre[0]) + dz * (near.p[2] - post.centre[2])).toBeGreaterThan(0);
  });
});

// The side the light hangs at on its post is a key of its own, hands.build.postHookHeadingDeg: a heading out of
// the post in degrees, as the code reckons a heading (headingOf and facing of src/creatures/math.ts: 0 looks to
// -z, 90 to -x). Where the key is not there or is null the light hangs toward the path, which the test above holds
// on a world built without the key. A TRIAL (the lead's rulings QQQQQQ and RRRRRR of Dec 13, 2026).
describe('the side of its post the light hangs at is hands.build.postHookHeadingDeg, where that key holds a number', () => {
  /** A walk on the config as it is shipped, or with the key set to a test's own number. */
  const walkAt = (deg?: number): Walk => {
    const fresh = new Walk();
    if (deg === undefined) return fresh;
    const config = fresh.world.sources.config as unknown as { hands: { build: object } };
    return new Walk({ sources: { ...fresh.world.sources, config: { ...config, hands: { ...config.hands, build: { ...config.hands.build, postHookHeadingDeg: deg } } } as unknown as typeof fresh.world.sources.config } });
  };
  const shipped = (at: Walk): unknown => (buildOf(at.world) as unknown as { postHookHeadingDeg?: unknown }).postHookHeadingDeg;

  it('a set heading is the side the light hangs at: out of the post along that heading, as far out and as high as before', () => {
    const numbers = [shipped(walkAt()) as number, 0, 90, 135, -37.5];
    expect(new Set(numbers).size).toBeGreaterThan(1);
    for (const deg of numbers) {
      const at = walkAt(deg);
      const n = buildOf(at.world);
      const light = at.world.table.tools.find((t) => t.id === n.lightThing) as ToolRow;
      const post = (at.world.sources.layout.areas.find((a) => a.id === areaOf(at.world, light)) as (typeof layout.areas)[number]).solids.find((s) => s.name.toLowerCase().includes(lastWord(light))) as { centre: number[]; size: number[] };
      const pose = at.hands.things[light.id].pose as Pose;
      const [dx, dz] = [pose.p[0] - post.centre[0], pose.p[2] - post.centre[2]];
      // The heading out of the post is the key's number, and the light is turned to it.
      expect(headingOf(dx, dz), String(deg)).toBeCloseTo(deg, 9);
      const [fx, , fz] = facing(deg);
      const out = Math.max(post.size[0], post.size[2]) / 2 + n.postHookOutM;
      expect(dx, String(deg)).toBeCloseTo(fx * out, 9);
      expect(dz, String(deg)).toBeCloseTo(fz * out, 9);
      pose.q.forEach((v, i) => expect(v, String(deg)).toBeCloseTo(quatOfYaw(deg)[i], 9));
      // The height is no matter of the side: it is the height of the light on a world without the key.
      expect(pose.p[1], String(deg)).toBeCloseTo(found(light).p[1], 9);
    }
  });

  it('the shipped setting is -90: the right face of the post as the camera of the landing sees it', () => {
    expect(shipped(walkAt())).toBe(-90);
  });
});
