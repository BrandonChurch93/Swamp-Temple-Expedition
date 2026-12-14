// The lean of the machete where it waits in the post's top (hands.build.bladeFoundLeanDeg; ./built.ts, bladePose):
// a number of the DRAWING alone. At 0, which the config holds, the blade is drawn at the state's own pose, value for
// value, in every place. Other than 0, on a copy of the config, the state, the point a hand closes on and the take
// stay as they are, and the drawn blade leans that many degrees about the point where it meets the post's top, in the
// upright plane across the level line from the camera of the landing's picture to that point: to that picture's
// right above 0, to its left below 0, and neither toward the camera nor away from it. A TRIAL's key (the lead's word
// LLLL2 of Dec 13, 2026). Each test here fails on a broken copy of what it guards.
import { describe, expect, it } from 'vitest';
import type { BuiltModel, DrawThing } from '../core/draw.ts';
import type { Pose, Vec3 } from '../walk/contract.ts';
import { turnedBy } from '../walk/geometry.ts';
import type { WalkSources } from '../walk/sources.ts';
import type { ToolPlace, ToolRow } from '../walk/types.ts';
import { bladePose } from './built.ts';
import { drawing, partOf } from './draw.ts';
import { buildOf } from './numbers.ts';
import { areaOf, gripPoint, kindOf, solidOf } from './places.ts';
import { settle } from './slot.ts';
import { Walk, sources } from './testing.ts';

const PLACES: readonly ToolPlace[] = ['found', 'hand', 'rides', 'down', 'lost', 'done'];
type Changed = { hands: { build: Record<string, unknown> } };

/** The sources with a copy of the config whose lean is another, and, where asked, a copy of the layout changed. */
function leanedBy(deg: unknown, layout?: (areas: WalkSources['layout']['areas']) => void): WalkSources {
  const config = JSON.parse(JSON.stringify(sources.config)) as WalkSources['config'];
  (config as unknown as Changed).hands.build.bladeFoundLeanDeg = deg;
  if (!layout) return { ...sources, config };
  const copy = JSON.parse(JSON.stringify(sources.layout)) as WalkSources['layout'];
  layout(copy.areas);
  return { ...sources, config, layout: copy };
}

const bladeOf = (w: Walk): ToolRow => w.world.table.tools.find((t) => kindOf(w.world, t.id) === 'blade') as ToolRow;
const isBlade = (w: Walk) => (t: DrawThing): t is BuiltModel => t.is === 'model' && t.part === partOf(bladeOf(w).id);
const drawnBlade = (w: Walk): BuiltModel => {
  const models = drawing.draw(w.hands, w.state.tick, w.world).filter(isBlade(w));
  expect(models.length).toBe(1);
  return models[0];
};
const placedAt = (w: Walk, place: ToolPlace) => settle(w.world, w.hands, w.state.walker, { ...w.table, tools: { ...w.table.tools, [bladeOf(w).id]: place } }, true);

const minus = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** A vector turned about an axis of length 1 by an angle, by the plain rule of the three parts: no turn of ./built.ts is read here. */
const about = (v: Vec3, axis: Vec3, deg: number): Vec3 => {
  const [c, s] = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
  const [x, d] = [cross(axis, v), dot(axis, v)];
  return [v[0] * c + x[0] * s + axis[0] * d * (1 - c), v[1] * c + x[1] * s + axis[1] * d * (1 - c), v[2] * c + x[2] * s + axis[2] * d * (1 - c)];
};
const near = (a: Vec3, b: Vec3, what: string): void => { for (const i of [0, 1, 2]) expect(a[i], `${what} [${i}]`).toBeCloseTo(b[i], 9); };

/** What the lean is measured against, read from the layout and the config and not from ./built.ts: the post's top under the blade, the level line from the picture's camera to it, and that picture's right. */
function frameOf(w: Walk) {
  const n = buildOf(w.world);
  const tool = bladeOf(w);
  const post = solidOf(w.world, tool)!.solid;
  const top: Vec3 = [post.centre[0], post.centre[1] + (post.size as number[])[1] / 2, post.centre[2]];
  const area = sources.layout.areas.find((a) => a.id === areaOf(w.world, tool))!;
  const camera = area.cameras![0].p;
  const far = Math.hypot(top[0] - camera[0], top[2] - camera[2]);
  const line: Vec3 = [(top[0] - camera[0]) / far, 0, (top[2] - camera[2]) / far];
  return { top, line, right: cross(line, [0, 1, 0]), reach: n.macheteGripM[2] / 2 + n.macheteBladeM[2] - n.bladeInPostM };
}

describe('the lean of the machete where it waits in the post', () => {
  it('is 0 in the config, and at 0 the blade is drawn at the state\'s own pose, value for value, in every place but on a floor, where it lies as it did', () => {
    const w = new Walk();
    expect(buildOf(w.world).bladeFoundLeanDeg).toBe(0);
    const tool = bladeOf(w);
    expect(w.hands.things[tool.id].place).toBe('found');
    expect(drawnBlade(w).pose).toEqual(w.hands.things[tool.id].pose);
    let drawn = 0;
    for (const place of PLACES) {
      const slot = placedAt(w, place);
      const pose = slot.things[tool.id].pose;
      if (pose === null) continue;
      const models = drawing.draw(slot, 0, w.world).filter(isBlade(w));
      expect(models.length, place).toBe(1);
      if (place !== 'down') expect(models[0].pose, place).toEqual(pose);
      expect(models[0].pose, place).toEqual(bladePose(w.world, pose, place));
      drawn += 1;
    }
    expect(drawn).toBeGreaterThanOrEqual(4);
    // A copy of the config that says 0 again draws the same bytes, and so does one that says -0: nothing is turned at none.
    for (const none of [0, -0]) {
      const again = new Walk({ sources: leanedBy(none) });
      expect(JSON.stringify(drawing.draw(again.hands, 0, again.world))).toBe(JSON.stringify(drawing.draw(w.hands, 0, w.world)));
    }
  });

  it('at 8 degrees, on a copy of the config, leaves the state, the point a hand closes on and the take as they are, and leans the drawn blade 8 degrees about its point at the post\'s top, across the camera\'s line: to the picture\'s right, none toward the camera or away', () => {
    const [straight, leaned, other] = [new Walk(), new Walk({ sources: leanedBy(8) }), new Walk({ sources: leanedBy(-8) })];
    const tool = bladeOf(straight);
    const { top, line, right, reach } = frameOf(straight);
    const pose = straight.hands.things[tool.id].pose as Pose;

    // The state does not know the lean: the hands' whole slot, and the point a hand closes on, are the straight ones.
    for (const w of [leaned, other]) {
      expect(w.hands).toEqual(straight.hands);
      expect(gripPoint(w.world, tool, w.hands.things[tool.id].pose as Pose)).toEqual(gripPoint(straight.world, tool, pose));
    }
    // The state's blade stands on the post's top, straight down, as the frame of this test reads it from the layout.
    near(turnedBy([0, 0, -1], pose.q), [0, -1, 0], 'the state\'s blade points down');
    near([pose.p[0], pose.p[1] - reach, pose.p[2]], top, 'the state\'s blade meets the post\'s top');

    for (const [w, deg] of [[leaned, 8], [other, -8]] as const) {
      const drawn = drawnBlade(w).pose;
      const along = turnedBy([0, 0, -1], drawn.q);
      // Its point at the post's top stays.
      near([drawn.p[0] + along[0] * reach, drawn.p[1] + along[1] * reach, drawn.p[2] + along[2] * reach], top, `at ${deg}: the point at the post's top`);
      // It leans by the key's degrees from straight down.
      expect((Math.acos(dot(along, [0, -1, 0])) * 180) / Math.PI, `at ${deg}`).toBeCloseTo(8, 6);
      // None toward the camera or away: neither the blade's line nor the grip's move has a part along the camera's level line.
      expect(dot(along, line), `at ${deg}`).toBeCloseTo(0, 9);
      expect(dot(minus(drawn.p, pose.p), line), `at ${deg}`).toBeCloseTo(0, 9);
      // The grip, over the post's top, goes to the picture's right above 0 and to its left below 0, as far as the lean carries it.
      expect(dot(minus(drawn.p, pose.p), right), `at ${deg}`).toBeCloseTo(reach * Math.sin((deg * Math.PI) / 180), 9);
      expect(drawn.p[1] - top[1], `at ${deg}`).toBeCloseTo(reach * Math.cos((deg * Math.PI) / 180), 9);
      // The file is turned as a whole about the camera's line and no other way: each of its three axes is the straight one turned so.
      for (const axis of [[1, 0, 0], [0, 1, 0], [0, 0, 1]] as Vec3[]) near(turnedBy(axis, drawn.q), about(turnedBy(axis, pose.q), line, deg), `at ${deg}: the file's axis ${axis}`);
      // Nothing else that is drawn moves.
      const rest = (of: Walk) => drawing.draw(of.hands, 0, of.world).filter((t) => !isBlade(of)(t));
      expect(rest(w)).toEqual(rest(straight));
      // In a hand, riding, on a floor: drawn as with no lean.
      for (const place of PLACES.filter((p) => p !== 'found')) expect(drawing.draw(placedAt(w, place), 0, w.world), `${place} at ${deg}`).toEqual(drawing.draw(placedAt(straight, place), 0, straight.world));
    }

    // The take: the hand closes on the state's grip, straight over the post, and has the blade, tick for tick as with no lean.
    for (const w of [straight, leaned]) {
      w.to(tool.foundIn);
      w.tick({ main: { at: gripPoint(w.world, tool, w.hands.things[tool.id].pose as Pose), closed: true } });
      expect(w.table.tools[tool.id]).toBe('hand');
    }
    expect(leaned.hands).toEqual(straight.hands);
    expect(drawing.draw(leaned.hands, leaned.state.tick, leaned.world)).toEqual(drawing.draw(straight.hands, straight.state.tick, straight.world));
  });

  it('stops by the key\'s name: a lean that is no number or a quarter turn and more, and a lean with no camera of a picture in the blade\'s area to lean it across', () => {
    for (const wrong of [90, -90, Number.NaN, '8', null, undefined]) expect(() => new Walk({ sources: leanedBy(wrong) }), String(wrong)).toThrow(/bladeFoundLeanDeg/);
    const found = areaOf(new Walk().world, bladeOf(new Walk()));
    const noCamera = new Walk({ sources: leanedBy(8, (areas) => { delete areas.find((a) => a.id === found)!.cameras; }) });
    expect(() => drawing.draw(noCamera.hands, 0, noCamera.world)).toThrow(/bladeFoundLeanDeg/);
    // With no lean the same layout draws, the blade at the state's pose: the drawing reads the camera for a lean alone.
    const straight = new Walk({ sources: leanedBy(0, (areas) => { delete areas.find((a) => a.id === found)!.cameras; }) });
    expect(drawnBlade(straight).pose).toEqual(straight.hands.things[bladeOf(straight).id].pose);
  });
});
