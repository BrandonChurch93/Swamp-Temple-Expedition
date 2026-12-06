// The hands on a walker who stands at a place in plan (./standing.ts): what the drawing gives with `standing`,
// at each camera of the layout that stands over a floor and in every place the table can have the two things
// that ride. Each test here fails on a broken copy of what it guards.
import { describe, expect, it } from 'vitest';
import { faultsOf, type BuiltModel, type DrawThing, type Vec3 } from '../core/draw.ts';
import { headingOf, turnedBy } from '../walk/geometry.ts';
import { floorAt } from '../walk/state.ts';
import type { ToolPlace } from '../walk/types.ts';
import { handAtRest } from '../capture/hand-rest.ts';
import { beltHookPose, lightPose, sheathPose } from './built.ts';
import { drawing, partOf } from './draw.ts';
import { flameInFile, lightTool } from './light.ts';
import { HAND_NAMES } from './numbers.ts';
import { apart, kindOf, ridePoint, ridePose, type Body } from './places.ts';
import { handsHolding, settle } from './slot.ts';
import { Walk, sources } from './testing.ts';

const PLACES: readonly ToolPlace[] = ['found', 'hand', 'rides', 'down', 'lost', 'done'];
const units = Object.keys(sources.config.units);
const modelOf = (list: DrawThing[], part: string): BuiltModel | null => list.find((t): t is BuiltModel => t.is === 'model' && t.part === part) ?? null;

describe('the hands on a walker who stands at a place in plan', () => {
  it('are drawn on him: the hands at rest, what he holds in them, what rides on his belt, the sheath and the hook; what waits or lies stays in the world; and without a place the list is the state\'s own', () => {
    const w = new Walk();
    const light = lightTool(w.world);
    const blade = w.world.table.tools.find((t) => kindOf(w.world, t.id) === 'blade');
    if (!light || !blade) throw new Error('The table has no light or no blade.');
    const engine = w.world.sources.config.engine;
    const eye = w.world.sources.config.walk.eyeHeightM;
    const cameras = sources.layout.areas.flatMap((a) => ((a as { cameras?: { p: number[]; look_at: number[]; scene: string }[] }).cameras ?? []));
    const made = w.hands;
    let stood = 0;
    const measured: Record<string, unknown> = {};
    for (const camera of cameras) {
      const [x, , z] = camera.p;
      const yawDeg = headingOf(camera.look_at[0] - x, camera.look_at[2] - z);
      const standing = { x, z, yawDeg };
      const floor = floorAt(w.world.ground, x, z);
      for (const place of PLACES) {
        // Both things that ride, in the same place of the table.
        const table = { ...w.table, tools: { ...w.table.tools, [light.id]: place, [blade.id]: place } };
        const slot = settle(w.world, made, w.state.walker, table, true);
        const before = JSON.stringify(slot);
        const own = drawing.draw(slot, 0, w.world);
        const list = drawing.draw(slot, 0, w.world, standing);
        // Pure: the same list again, the slot as it was, and the list without a place as it always was.
        expect(JSON.stringify(drawing.draw(slot, 0, w.world, standing))).toBe(JSON.stringify(list));
        expect(JSON.stringify(slot)).toBe(before);
        expect(JSON.stringify(drawing.draw(slot, 0, w.world))).toBe(JSON.stringify(own));
        if (floor === null) { expect(JSON.stringify(list)).toBe(JSON.stringify(own)); expect(drawing.stand(slot, w.world, standing)).toBeNull(); continue; }
        expect(faultsOf(list, units)).toEqual([]);
        expect(list.map((t) => (t.is === 'words' ? t.id : t.part))).toEqual(own.map((t) => (t.is === 'words' ? t.id : t.part)));
        const body: Body = { feet: [x, floor, z], yawDeg, eyesUpM: eye };
        const stands = drawing.stand(slot, w.world, standing);
        if (!stands) throw new Error(`${camera.scene}: a floor lies under the camera and no walker stands there.`);
        expect(stands.body).toEqual(body);
        // The hands: at rest beside, below and before his head, as the walk rests them.
        const q = [0, Math.sin((yawDeg * Math.PI) / 360), 0, Math.cos((yawDeg * Math.PI) / 360)] as [number, number, number, number];
        for (const h of HAND_NAMES) {
          const rest = handAtRest(h, { p: [x, floor + eye, z], q }, engine);
          for (const axis of [0, 1, 2]) expect(stands.hands[h].pose.p[axis]).toBeCloseTo(rest.p[axis], 9);
          expect(stands.hands[h].holds).toBe(slot.hands[h].holds);
          expect(modelOf(list, partOf(h))).not.toBeNull();
        }
        // The sheath's mouth and the belt's hook: on him.
        const mouth = ridePoint(w.world, blade, body) as Vec3;
        expect(modelOf(list, partOf('sheath'))?.pose).toEqual(sheathPose(mouth, yawDeg));
        // The hook on his belt is a built file, its origin over where the light rides by the rise of the lantern's bail.
        expect(modelOf(list, partOf('beltHook'))?.pose.p ?? null).toEqual(beltHookPose(ridePoint(w.world, light, body) as Vec3, yawDeg).p);
        const lantern = modelOf(list, partOf(light.id));
        const machete = modelOf(list, partOf(blade.id));
        if (place === 'rides') {
          // What rides, rides on him.
          expect(lantern?.pose).toEqual(lightPose(w.world, ridePose(w.world, light, body) as NonNullable<ReturnType<typeof ridePose>>));
          expect(machete?.pose.p).toEqual((ridePose(w.world, blade, body) as NonNullable<ReturnType<typeof ridePose>>).p);
        } else if (place === 'hand') {
          // What he holds is in the hand that holds it: the machete at that hand, the lantern hung under its hand, and its flame where `light` says the carried light rides.
          const bladeHand = handsHolding(slot, blade.id)[0];
          const lightHand = handsHolding(slot, light.id)[0];
          expect(machete?.pose.p).toEqual(stands.hands[bladeHand].pose.p);
          if (!lantern) throw new Error(`${camera.scene}: the lantern is in a hand and is not drawn.`);
          expect(Math.hypot(lantern.pose.p[0] - stands.hands[lightHand].pose.p[0], lantern.pose.p[2] - stands.hands[lightHand].pose.p[2])).toBeLessThan(1e-9);
          const off = turnedBy(flameInFile(), lantern.pose.q);
          const flame: Vec3 = [lantern.pose.p[0] + off[0], lantern.pose.p[1] + off[1], lantern.pose.p[2] + off[2]];
          const rides = drawing.light(slot, 0, w.world, standing) as Vec3;
          expect(apart(flame, rides)).toBeLessThan(1e-9);
          expect(apart(drawing.light(stands, 0, w.world) as Vec3, rides)).toBeLessThan(1e-9);
          measured[camera.scene] = { hands: Object.fromEntries(HAND_NAMES.map((h) => [h, stands.hands[h].pose.p.map((v) => Math.round(v * 1000) / 1000)])), sheathMouth: mouth.map((v) => Math.round(v * 1000) / 1000), beltHook: (ridePoint(w.world, light, body) as Vec3).map((v) => Math.round(v * 1000) / 1000), flameInHand: rides.map((v) => Math.round(v * 1000) / 1000) };
        } else {
          // What waits where it is found, or lies, is not on him: it stays where the state has it; what the state has no place for is not drawn.
          expect(lantern?.pose ?? null).toEqual(modelOf(own, partOf(light.id))?.pose ?? null);
          expect(machete?.pose ?? null).toEqual(modelOf(own, partOf(blade.id))?.pose ?? null);
        }
        // He stands there, not where the state has the walker: nearer to the place than a hand's rest is to his side and before him together, each hand and each riding place.
        for (const p of [stands.hands.main.pose.p, stands.hands.other.pose.p, mouth]) expect(Math.hypot(p[0] - x, p[2] - z)).toBeLessThan(engine.desktopHandSideM + engine.desktopHandNearM);
        stood += 1;
      }
    }
    expect(stood).toBeGreaterThan(PLACES.length);
    console.log(`the hands on a walker who stands at each camera of the layout, both things in a hand: ${JSON.stringify(measured)}`);
  });

  it('names what is not on him: a thing that waits or lies where the state has it, and the hook on the post; never a hand, a thing in a hand, a thing that rides, the sheath or the hook on the belt', () => {
    const w = new Walk();
    const onHim = [...HAND_NAMES.map((h) => partOf(h)), partOf('sheath'), partOf('beltHook')];
    const seen: Record<string, readonly string[]> = {};
    // Before the walker acts every thing waits where it is found: the two carried things and the hook on the post are named.
    const first = drawing.waiting(w.hands, 0, w.world);
    const light = lightTool(w.world);
    const blade = w.world.table.tools.find((t) => kindOf(w.world, t.id) === 'blade');
    if (!light || !blade) throw new Error('The table has no light or no blade.');
    for (const id of [partOf(light.id), partOf(blade.id), partOf('postHook')]) expect(first).toContain(id);
    for (const place of PLACES) {
      // Both things that ride, in the same place of the table; every other thing as the table has it.
      const table = { ...w.table, tools: { ...w.table.tools, [light.id]: place, [blade.id]: place } };
      const slot = settle(w.world, w.hands, w.state.walker, table, true);
      const before = JSON.stringify(slot);
      const waits = drawing.waiting(slot, 0, w.world);
      // Pure, and each id once.
      expect(drawing.waiting(slot, 0, w.world)).toEqual(waits);
      expect(JSON.stringify(slot)).toBe(before);
      expect(new Set(waits).size).toBe(waits.length);
      // Each id is the part of a thing of the list at the same state.
      const drawn = drawing.draw(slot, 0, w.world).flatMap((t) => (t.is === 'words' ? [] : [t.part]));
      for (const id of waits) expect(drawn).toContain(id);
      // Nothing that is on him.
      for (const id of onHim) expect(waits).not.toContain(id);
      // The hook on the post stays on its post whatever hangs there.
      expect(waits.includes(partOf('postHook'))).toBe(drawn.includes(partOf('postHook')));
      // A thing is named where it waits or lies and has a place in the world, and nowhere else.
      for (const tool of w.world.table.tools) {
        const off = (slot.things[tool.id].place === 'found' || slot.things[tool.id].place === 'down') && slot.things[tool.id].pose !== null;
        expect([place, tool.id, waits.includes(partOf(tool.id))]).toEqual([place, tool.id, off]);
      }
      seen[place] = waits;
    }
    // The guard bites: in a hand and riding neither carried thing is named and the post's hook is, and waiting the two carried things are.
    for (const on of ['hand', 'rides'] as const) {
      expect(seen[on]).toContain(partOf('postHook'));
      expect(seen[on].includes(partOf(light.id)) || seen[on].includes(partOf(blade.id))).toBe(false);
    }
    expect(seen.found).toContain(partOf(light.id));
    expect(seen.found).toContain(partOf(blade.id));
    console.log(`what is not on the walker, both things that ride in the same place of the table: ${JSON.stringify(seen)}`);
  });
});
