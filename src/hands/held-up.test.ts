// The hands held up into the walker's own view (./held-up.ts): in the frame of the hands' own view of the config
// both hands, the lantern whole with its flame and the blade's tip stand inside the picture, and the elbow of the
// arm with the light stands outside it; that arm runs across his view toward the point the slot states for it, and
// no arm's far end stands in the frame; the hand with the light lies along that arm, its wrist near straight, and
// the lantern hangs where it hung and turns with the hand; the table and the walker are as the state has them; nothing of the given
// slot is changed. Each test here fails on a broken copy of what it guards.
import { describe, expect, it } from 'vitest';
import { faultsOf, type DrawThing } from '../core/draw.ts';
import type { Quat, Vec3 } from '../walk/contract.ts';
import { facing, quatOfYaw, turnedBy, yawOf } from '../walk/geometry.ts';
import { configPaths } from './config-paths.ts';
import { drawing } from './draw.ts';
import { HELD_UP_PATHS, heldUpSlot } from './held-up.ts';
import { lightTool } from './light.ts';
import { HAND_NAMES, buildOf } from './numbers.ts';
import { bladeEnds, heldPose, kindOf } from './places.ts';
import { armEnd, elbowAt, elbowOf, sideOfHand, skinPose } from './rig.ts';
import skin from './skin.json';
import { handsHolding, type HandsSlot } from './slot.ts';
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
/** A quarter of a turn, in degrees. */
const RIGHT_ANGLE_DEG = 90;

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
  it(`stand inside the frame of ${viewId}: both hands, the lantern from its top to its bottom with its flame, and the blade's tip, the elbow of the arm with the light outside it; at the state's own rest they do not`, () => {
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
    // The lantern stands whole in the picture, not its middle alone: its body's top and its bottom.
    const halfUpM = buildOf(w.world).lanternBodyM[1] / 2;
    for (const [name, upM] of [['top', halfUpM], ['bottom', -halfUpM]] as const) {
      const s = seen(up, [lantern.p[0], lantern.p[1] + upM, lantern.p[2]]);
      expect(inFrame(s), `the lantern's ${name}: ${JSON.stringify(s)}`).toBe(true);
    }
    // The arm with the light comes in from his side as a forearm: its elbow stands outside the picture.
    const lightHand = handsHolding(up, light.id)[0];
    const elbow = seen(up, elbowAt(w.world, up, lightHand));
    expect(inFrame(elbow), `the elbow of the arm with the light: ${JSON.stringify(elbow)}`).toBe(false);
    const bladePose = up.things[blade.id].pose;
    if (!bladePose) throw new Error('The held-up slot has no blade.');
    const ends = bladeEnds(w.world, bladePose);
    expect(inFrame(seen(up, ends.tip)), 'the blade\'s tip').toBe(true);
    expect(inFrame(seen(up, ends.from)), 'the blade\'s foot').toBe(true);
    // What the member mends: at the rest the walk gives a walker who does nothing, neither hand stands in the frame.
    expect(HAND_NAMES.filter((h) => inFrame(seen(slot, slot.hands[h].pose.p))), 'the hands in the frame at the state\'s own rest').toEqual([]);
  });

  it('lie where the config\'s keys put them: each hand on its side, the hand with the blade in the middle of a reach and the hand with the light a quarter of the way from there to the far end of a reach, the lantern\'s middle half as far under the eyes as the hand with the blade, the blade aimed at the place straight ahead of his eyes at the far end of a reach with its flat and the back of the hand toward his eyes', () => {
    const w = new Walk({ preset: view.state.preset });
    // Each key the held-up hands are placed by stands in the hands' own list of paths: the page carries no other.
    for (const p of HELD_UP_PATHS) expect(configPaths, `the hands' list of paths names ${p}`).toContain(p);
    const [sideM, reachDownM, farM, nearM] = HELD_UP_PATHS.map((p) => at(p) as number);
    const downM = reachDownM / 2;
    const midM = (nearM + farM) / 2;
    expect(midM, 'the middle of a reach lies nearer than its far end').toBeLessThan(farM);
    const lightM = midM + (farM - midM) / 4;
    const up = heldUpSlot(w.world, w.hands);
    const eyesY = up.body.feet[1] + up.body.eyesUpM;
    const light = lightTool(w.world);
    const blade = w.world.table.tools.find((t) => kindOf(w.world, t.id) === 'blade');
    if (!light || !blade) throw new Error('The table has no light or no blade.');
    const bladeHand = handsHolding(up, blade.id)[0];
    for (const h of HAND_NAMES) {
      const s = seen(up, up.hands[h].pose.p);
      expect(s.aheadM, `${h}: ahead`).toBeCloseTo(h === bladeHand ? midM : lightM, 9);
      expect(Math.abs(s.across * acrossTan * s.aheadM), `${h}: to its side`).toBeCloseTo(sideM, 9);
    }
    const [main, other] = HAND_NAMES.map((h) => seen(up, up.hands[h].pose.p).across);
    expect(Math.sign(main)).toBe(-Math.sign(other));
    expect(eyesY - (up.things[light.id].pose as { p: Vec3 }).p[1], 'the lantern\'s middle under the eyes').toBeCloseTo(downM / 2, 9);
    const lightHand = handsHolding(up, light.id)[0];
    expect(up.hands[lightHand].pose.p[1], 'the fist over the lantern stands higher than the hand with the blade').toBeGreaterThan(eyesY - downM);
    expect(eyesY - up.hands[bladeHand].pose.p[1], 'the hand with the blade under the eyes').toBeCloseTo(downM, 9);
    // The blade: from its foot through its tip it runs on to the place straight ahead of his eyes, farM out at their height.
    const bladePose = up.things[blade.id].pose as { p: Vec3; q: [number, number, number, number] };
    const ends = bladeEnds(w.world, bladePose);
    const [fx, fz] = facing(up.body.yawDeg);
    const eyes: Vec3 = [up.body.feet[0], eyesY, up.body.feet[2]];
    const aim: Vec3 = [eyes[0] + fx * farM, eyesY, eyes[2] + fz * farM];
    const less = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const one = (a: Vec3): Vec3 => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; };
    const runs = one(less(ends.tip, ends.from));
    const toAim = one(less(aim, ends.from));
    expect(Math.hypot(...cross(runs, toAim)), 'the blade\'s line meets the place straight ahead').toBeCloseTo(0, 9);
    expect(dot(runs, toAim), 'the blade runs toward that place, not away from it').toBeGreaterThan(0);
    expect(ends.tip[1], 'the blade rises from the fist').toBeGreaterThan(ends.from[1]);
    // Its flat (the thing's own x) faces his eyes as seen from the blade's middle, by the hand's outer side: no roll about its length would show more of it.
    const middle: Vec3 = [(ends.from[0] + ends.tip[0]) / 2, (ends.from[1] + ends.tip[1]) / 2, (ends.from[2] + ends.tip[2]) / 2];
    const toEyes = one(less(eyes, middle));
    const outer = Math.sign(seen(up, up.hands[bladeHand].pose.p).across);
    const flat = turnedBy([1, 0, 0], bladePose.q).map((v) => v * outer) as Vec3;
    expect(dot(flat, runs), 'the flat is square to the blade\'s length').toBeCloseTo(0, 9);
    expect(dot(cross(runs, flat), toEyes), 'the flat, the length and the line to his eyes lie in one plane').toBeCloseTo(0, 9);
    expect(dot(flat, toEyes), 'the flat faces his eyes').toBeGreaterThan(0);
    // What the deputy's note n3058 found is mended: he sees more of the flat than the blade's length hides of it.
    expect(dot(flat, toEyes), 'the flat shows more than the length hides').toBeGreaterThan(Math.abs(dot(runs, toEyes)));
  });

  it('lead the arm of the hand with the light across his view, not along it: the slot states the point that arm runs toward, out to that hand\'s side by the shoulder and an upper arm, at his shoulder\'s height, as far ahead of his middle as that fist is held past where a reach starts; the arm\'s far end stays outside the frame; the state\'s own slot states no such point', () => {
    const w = new Walk({ preset: view.state.preset });
    const slot = w.hands;
    const [, , farM, nearM] = HELD_UP_PATHS.map((p) => at(p) as number);
    const midM = (nearM + farM) / 2;
    const lightM = midM + (farM - midM) / 4;
    const arm = buildOf(w.world).arm;
    const up = heldUpSlot(w.world, slot);
    const light = lightTool(w.world);
    const blade = w.world.table.tools.find((t) => kindOf(w.world, t.id) === 'blade');
    if (!light || !blade) throw new Error('The table has no light or no blade.');
    const lightHand = handsHolding(up, light.id)[0];
    const bladeHand = handsHolding(up, blade.id)[0];
    // The state's own slot states no point for either arm, and the held-up slot none for the hand with the blade.
    for (const h of HAND_NAMES) expect(slot.hands[h].armTo, `the state's ${h} hand`).toBeUndefined();
    expect(up.hands[bladeHand].armTo, 'the hand with the blade').toBeUndefined();
    const to = up.hands[lightHand].armTo;
    if (!to) throw new Error('The held-up slot states no point for the arm of the hand with the light.');
    // Where the point lies, by the config's keys alone.
    const eyesY = up.body.feet[1] + up.body.eyesUpM;
    const s = seen(up, to);
    const wrist = seen(up, up.hands[lightHand].pose.p);
    expect(s.aheadM, 'ahead of his middle').toBeCloseTo(lightM - nearM, 9);
    expect(Math.abs(s.across * acrossTan * s.aheadM), 'to its side').toBeCloseTo(arm.shoulderToSideM + arm.upperArmM, 9);
    expect(Math.sign(s.across), 'on the hand\'s own side').toBe(Math.sign(wrist.across));
    expect(eyesY - to[1], 'under his eyes').toBeCloseTo(arm.shoulderBelowEyesM, 9);
    // The rig reads it: the point the arm aims at is the stated one in the held-up slot, and the point behind him in the state's own.
    expect(elbowOf(w.world, up, lightHand)).toEqual(to);
    expect(seen(slot, elbowOf(w.world, slot, lightHand)).aheadM, 'the state\'s own point lies behind him').toBeLessThan(0);
    expect(seen(up, elbowOf(w.world, up, bladeHand)).aheadM, 'the point of the hand with the blade lies behind him').toBeLessThan(0);
    // The forearm runs across his view more than along it, where the state's own point led it along his line of sight.
    const [fx, fz] = facing(up.body.yawDeg);
    const runs = (from: Vec3, toward: Vec3): { along: number; across: number } => {
      const d: Vec3 = [toward[0] - from[0], toward[1] - from[1], toward[2] - from[2]];
      const along = d[0] * fx + d[2] * fz;
      return { along: Math.abs(along), across: Math.sqrt(Math.max(0, d[0] * d[0] + d[1] * d[1] + d[2] * d[2] - along * along)) };
    };
    const now = runs(up.hands[lightHand].pose.p, elbowAt(w.world, up, lightHand));
    expect(now.across, `the forearm: ${JSON.stringify(now)}`).toBeGreaterThan(now.along);
    const bare = { ...up, hands: { ...up.hands, [lightHand]: { ...up.hands[lightHand], armTo: undefined } } };
    const before = runs(bare.hands[lightHand].pose.p, elbowAt(w.world, bare, lightHand));
    expect(before.along, `the forearm led to the point behind him: ${JSON.stringify(before)}`).toBeGreaterThan(before.across);
    // His arm's far end is never seen (the lead's note n2140, point 5): no point of it stands in the frame.
    for (const h of HAND_NAMES) {
      const end = armEnd(w.world, up, h).map((p) => seen(up, p));
      expect(end.filter(inFrame), `the far end of the ${h} hand's arm`).toEqual([]);
    }
  });

  it('lay the hand with the light along its own arm: its wrist is near straight, where a hand held flat along his body is bent hard; the lantern hangs where it hung and turns about its upright with the hand', () => {
    const w = new Walk({ preset: view.state.preset });
    const up = heldUpSlot(w.world, w.hands);
    const light = lightTool(w.world);
    if (!light) throw new Error('The table has no light.');
    const h = handsHolding(up, light.id)[0];
    const lies = (skin.hands as unknown as Record<string, { arm: { elbow: number[] } }>)[sideOfHand(h)].arm.elbow as unknown as Vec3;
    /** The bend at the wrist, in degrees: between the forearm as the rig leads it and the forearm as the hand's own file has it. */
    const bendDeg = (s: HandsSlot): number => {
      const sp = skinPose(w.world, s, h);
      const e = elbowAt(w.world, s, h, sp);
      const led: Vec3 = [e[0] - sp.p[0], e[1] - sp.p[1], e[2] - sp.p[2]];
      const own = turnedBy(lies, sp.q as unknown as Quat);
      const cos = (led[0] * own[0] + led[1] * own[1] + led[2] * own[2]) / Math.hypot(led[0], led[1], led[2]) / Math.hypot(own[0], own[1], own[2]);
      return (Math.acos(Math.max(-1, Math.min(1, cos))) * RIGHT_ANGLE_DEG * 2) / Math.PI;
    };
    // The same slot with that hand as a reach leaves a hand: flat, its fingers along his body's heading, the lantern hung from it.
    const flatPose = { p: up.hands[h].pose.p, q: quatOfYaw(up.body.yawDeg) };
    const flat: HandsSlot = { ...up, hands: { ...up.hands, [h]: { ...up.hands[h], pose: flatPose } }, things: { ...up.things, [light.id]: { ...up.things[light.id], pose: heldPose(w.world, light, [flatPose]) } } };
    const now = bendDeg(up);
    const before = bendDeg(flat);
    expect(now, `the wrist's bend: ${now} now, ${before} flat`).toBeLessThan(RIGHT_ANGLE_DEG / 10);
    expect(now, `the wrist's bend: ${now} now, ${before} flat`).toBeLessThan(before / 4);
    // The lantern hangs from the same point, and it turns about its upright as the hand does.
    const lantern = up.things[light.id].pose;
    const hung = flat.things[light.id].pose;
    if (!lantern || !hung) throw new Error('The held-up slot has no lantern.');
    for (const i of [0, 1, 2]) expect(lantern.p[i], `the lantern's place, axis ${i}`).toBeCloseTo(hung.p[i], 9);
    expect(lantern).toEqual(heldPose(w.world, light, [up.hands[h].pose]));
    expect(Math.abs(yawOf(up.hands[h].pose.q as unknown as Quat) - up.body.yawDeg), 'the hand is turned off his body\'s heading').toBeGreaterThan(0);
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
