// The hands held up into the walker's own view (./held-up.ts): in the frame of the hands' own view of the config
// both hands, the lantern with its flame and the blade's tip stand inside the picture; the table and the walker
// are as the state has them; nothing of the given slot is changed. Each test here fails on a broken copy of what
// it guards.
import { describe, expect, it } from 'vitest';
import { faultsOf, type DrawThing } from '../core/draw.ts';
import type { Vec3 } from '../walk/contract.ts';
import { facing } from '../walk/geometry.ts';
import { drawing } from './draw.ts';
import { HELD_UP_PATHS, heldUpSlot } from './held-up.ts';
import { lightTool } from './light.ts';
import { HAND_NAMES } from './numbers.ts';
import { bladeEnds, kindOf } from './places.ts';
import { handsHolding } from './slot.ts';
import { Walk, sources } from './testing.ts';

const config = sources.config as unknown as Record<string, unknown>;
const at = (path: string): unknown => path.split('.').reduce<unknown>((v, key) => (v as Record<string, unknown>)[key], config);
/** The row of the hands' own view: its unit is the hands', and its camera is the walker's own eyes. */
const [viewId, view] = Object.entries(at('views') as Record<string, { unit: string; fovDegrees: string; format: string; state: { preset: string } }>).find(([, v]) => v.unit === drawing.slot && v.state?.preset !== undefined) ?? [];
if (!viewId || !view) throw new Error('The config has no view of the hands with a state of its own.');
const fovDeg = at(view.fovDegrees) as number;
const format = at(view.format) as { width: number; height: number };
const acrossTan = Math.tan((fovDeg * Math.PI) / 360);
const upTan = (acrossTan * format.height) / format.width;

/** A point as the walker's eyes see it, looking straight ahead along his body: how far ahead, and its place in the frame as shares of the half frame (1 = the frame's edge). */
function seen(slot: { body: { feet: Vec3; yawDeg: number; eyesUpM: number } }, p: Vec3): { aheadM: number; across: number; up: number } {
  const [fx, fz] = facing(slot.body.yawDeg);
  const d: Vec3 = [p[0] - slot.body.feet[0], p[1] - slot.body.feet[1] - slot.body.eyesUpM, p[2] - slot.body.feet[2]];
  const aheadM = d[0] * fx + d[2] * fz;
  const rightM = d[0] * -fz + d[2] * fx;
  return { aheadM, across: rightM / aheadM / acrossTan, up: d[1] / aheadM / upTan };
}
const inFrame = (s: { aheadM: number; across: number; up: number }): boolean => s.aheadM > 0 && Math.abs(s.across) < 1 && Math.abs(s.up) < 1;

describe('the hands held up into the walker\'s own view', () => {
  it(`stand inside the frame of ${viewId}: both hands, the lantern's middle and its flame, and the blade's tip; at the state's own rest they do not`, () => {
    const w = new Walk({ preset: view.state.preset });
    const slot = w.hands;
    const light = lightTool(w.world);
    const blade = w.world.table.tools.find((t) => kindOf(w.world, t.id) === 'blade');
    if (!light || !blade) throw new Error('The table has no light or no blade.');
    // The row's state has both things in his hands.
    expect(handsHolding(slot, light.id).length, 'the light in a hand').toBe(1);
    expect(handsHolding(slot, blade.id).length, 'the blade in a hand').toBe(1);
    const up = drawing.heldUp(slot, w.state.tick, w.world);
    for (const h of HAND_NAMES) expect(inFrame(seen(up, up.hands[h].pose.p)), `${h} hand: ${JSON.stringify(seen(up, up.hands[h].pose.p))}`).toBe(true);
    const lantern = up.things[light.id].pose;
    const flame = drawing.light(up, w.state.tick, w.world);
    if (!lantern || !flame) throw new Error('The held-up slot has no lantern or no flame.');
    expect(inFrame(seen(up, lantern.p)), 'the lantern\'s middle').toBe(true);
    expect(inFrame(seen(up, flame)), 'the flame').toBe(true);
    const bladePose = up.things[blade.id].pose;
    if (!bladePose) throw new Error('The held-up slot has no blade.');
    const ends = bladeEnds(w.world, bladePose);
    expect(inFrame(seen(up, ends.tip)), 'the blade\'s tip').toBe(true);
    expect(inFrame(seen(up, ends.from)), 'the blade\'s foot').toBe(true);
    // What the member mends: at the rest the walk gives a walker who does nothing, neither hand stands in the frame.
    expect(HAND_NAMES.filter((h) => inFrame(seen(slot, slot.hands[h].pose.p))), 'the hands in the frame at the state\'s own rest').toEqual([]);
  });

  it('lie where the config\'s keys put them: each hand on its side and held out as far as a hand is reached, the lantern\'s middle half as far under the eyes as a reach starts, the blade\'s tip at the height of the eyes', () => {
    const w = new Walk({ preset: view.state.preset });
    const [sideM, reachDownM, farM] = HELD_UP_PATHS.map((p) => at(p) as number);
    const downM = reachDownM / 2;
    const up = heldUpSlot(w.world, w.hands);
    const eyesY = up.body.feet[1] + up.body.eyesUpM;
    const light = lightTool(w.world);
    const blade = w.world.table.tools.find((t) => kindOf(w.world, t.id) === 'blade');
    if (!light || !blade) throw new Error('The table has no light or no blade.');
    for (const h of HAND_NAMES) {
      const s = seen(up, up.hands[h].pose.p);
      expect(s.aheadM, `${h}: ahead`).toBeCloseTo(farM, 9);
      expect(Math.abs(s.across * acrossTan * s.aheadM), `${h}: to its side`).toBeCloseTo(sideM, 9);
    }
    const [main, other] = HAND_NAMES.map((h) => seen(up, up.hands[h].pose.p).across);
    expect(Math.sign(main)).toBe(-Math.sign(other));
    expect(eyesY - (up.things[light.id].pose as { p: Vec3 }).p[1], 'the lantern\'s middle under the eyes').toBeCloseTo(downM, 9);
    const lightHand = handsHolding(up, light.id)[0];
    expect(up.hands[lightHand].pose.p[1], 'the fist over the lantern stands higher than the hand with the blade').toBeGreaterThan(eyesY - downM);
    const bladeHand = handsHolding(up, blade.id)[0];
    expect(eyesY - up.hands[bladeHand].pose.p[1], 'the hand with the blade under the eyes').toBeCloseTo(downM, 9);
    expect(bladeEnds(w.world, up.things[blade.id].pose as { p: Vec3; q: [number, number, number, number] }).tip[1], 'the blade\'s tip at the height of the eyes').toBeCloseTo(eyesY, 9);
  });

  it('move nothing of the state: the table, the body, what rides and what waits stay; the given slot is not changed; the same slot gives the same hands; and the list drawn is whole', () => {
    const presets = [view.state.preset, 'start'];
    for (const preset of presets) {
      const w = new Walk({ preset });
      const slot = w.hands;
      const before = JSON.stringify(slot);
      const up = heldUpSlot(w.world, slot);
      expect(JSON.stringify(slot), preset).toBe(before);
      expect(JSON.stringify(heldUpSlot(w.world, slot)), preset).toBe(JSON.stringify(up));
      expect(up.body, preset).toEqual(slot.body);
      expect(up.rides, preset).toEqual(slot.rides);
      expect(up.messages, preset).toEqual(slot.messages);
      for (const h of HAND_NAMES) {
        expect(up.hands[h].holds, `${preset} ${h}`).toBe(slot.hands[h].holds);
        expect(up.hands[h].closed, `${preset} ${h}`).toBe(slot.hands[h].closed);
      }
      for (const tool of w.world.table.tools) {
        expect(up.things[tool.id].place, `${preset} ${tool.id}`).toBe(slot.things[tool.id].place);
        if (slot.things[tool.id].place !== 'hand') expect(up.things[tool.id].pose, `${preset} ${tool.id}`).toEqual(slot.things[tool.id].pose);
      }
      const units = Object.keys(at('units') as object);
      const list: DrawThing[] = drawing.draw(up, w.state.tick, w.world);
      expect(faultsOf(list, units), preset).toEqual([]);
      const parts = (l: DrawThing[]): string[] => l.map((t) => (t.is === 'words' ? `words ${t.id}` : `${t.is} ${t.part}`)).sort();
      expect(parts(list), preset).toEqual(parts(drawing.draw(slot, w.state.tick, w.world)));
    }
  });
});
