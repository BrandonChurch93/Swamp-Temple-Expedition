// Each thing of the hands lies found where world/layout.json gives it (the lead's ruling 5, Dec 3, 2026,
// 4:00 AM MT: one drawer for each thing; the hands draw each where it lies found, and no scene draws it). A
// thing with a solid of its own in the layout lies at that solid. A thing the layout only names at another solid
// (the machete and the lantern, at the mooring post) lies at that solid as its name says; the layout gives no
// nearer place for it, and the test says so. Nothing of the layout is moved. Each test here fails on a broken
// copy of what it guards.
import { describe, expect, it } from 'vitest';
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
