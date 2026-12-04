// The carried light's place (the lead's note n2140, Dec 3, 2026, 10:58 PM MT; kit/04-LOOK.md, line 62): where the
// lantern's flame is, from the hands' state and on a walker who stands at a place in plan. The flame's place in
// the lantern's file is read here out of the file's own bytes, not out of ./things.json: so the test holds the
// record to the file as well. Each test here fails on a broken copy of what it guards.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { BuiltModel, Pose, Vec3 } from '../core/draw.ts';
import { facing, headingOf, turnedBy, yawOf } from '../walk/geometry.ts';
import { floorAt } from '../walk/state.ts';
import { allStates } from '../walk/table.ts';
import type { ToolPlace } from '../walk/types.ts';
import { handAtRest } from '../capture/hand-rest.ts';
import { thingFile } from './built.ts';
import { drawing, partOf } from './draw.ts';
import { flameInFile, lightHand, lightOf, lightOn, lightTool } from './light.ts';
import { buildOf } from './numbers.ts';
import { sideOf } from './places.ts';
import { settle } from './slot.ts';
import { ROOT, Walk, sources } from './testing.ts';

const PLACES: readonly ToolPlace[] = ['found', 'hand', 'rides', 'down', 'lost', 'done'];

/** The middle of the one shape of a `.glb` that wears a material, from the file's first chunk. */
function middleOf(bytes: Buffer, material: string): Vec3 {
  const length = bytes.readUInt32LE(12);
  const file = JSON.parse(bytes.subarray(20, 20 + length).toString('utf8')) as {
    meshes: { primitives: { material: number; attributes: Record<string, number> }[] }[];
    materials: { name: string }[];
    accessors: { min?: number[]; max?: number[] }[];
  };
  const worn = file.meshes.flatMap((m) => m.primitives).filter((p) => file.materials[p.material].name === material);
  expect(worn.length, `shapes that wear ${material}`).toBe(1);
  const at = file.accessors[worn[0].attributes.POSITION];
  return [0, 1, 2].map((axis) => ((at.min as number[])[axis] + (at.max as number[])[axis]) / 2) as Vec3;
}

/** The name of the material the flame wears: the one surface of the look file that gives light of its own (glow) among those the lantern's file wears. */
function flameMaterial(w: Walk): string {
  const look = JSON.parse(readFileSync(resolve(ROOT, 'config', 'look.json'), 'utf8')) as { surfaces: { byName: Record<string, { glow?: number }> } };
  const bytes = readFileSync(resolve(ROOT, thingFile(w.world, 'light')));
  const names = (JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString('utf8')) as { materials: { name: string }[] }).materials.map((m) => m.name);
  const lit = names.filter((n) => (look.surfaces.byName[n]?.glow ?? 0) > 0);
  expect(lit.length, 'materials of the lantern that glow').toBe(1);
  return lit[0];
}

const round = (p: Vec3 | null): number[] | null => (p ? p.map((v) => Math.round(v * 1000) / 1000) : null);

describe('the carried light', () => {
  it('is the flame of the lantern where the state has it: in the hand, on the belt, on the post\'s hook, lying; and nowhere while the state has no place for the lantern', () => {
    const w = new Walk();
    const tool = lightTool(w.world);
    if (!tool) throw new Error('The table has no light.');
    const flame = middleOf(readFileSync(resolve(ROOT, thingFile(w.world, 'light'))), flameMaterial(w));
    // The record the page reads says what the file says.
    for (const axis of [0, 1, 2]) expect(flameInFile()[axis]).toBeCloseTo(flame[axis], 5);
    const made = w.hands;
    const seen: Partial<Record<ToolPlace, number[] | null>> = {};
    let withLight = 0;
    for (const state of allStates(w.world.table)) {
      for (const place of PLACES) {
        const table = { ...w.table, at: state.id, tools: { ...w.table.tools, [tool.id]: place } };
        const slot = settle(w.world, made, w.state.walker, table, true);
        const before = JSON.stringify(slot);
        const at = drawing.light(slot, 0, w.world);
        // Pure: the same place again, and the state as it was.
        expect(drawing.light(slot, 0, w.world)).toEqual(at);
        expect(JSON.stringify(slot)).toBe(before);
        expect(at).toEqual(lightOf(w.world, slot));
        const drawn = drawing.draw(slot, 0, w.world).find((t): t is BuiltModel => t.is === 'model' && t.part === partOf(tool.id)) ?? null;
        seen[place] ??= round(at);
        if (place === 'lost' || place === 'done') {
          expect(at, `${state.id}, ${place}`).toBeNull();
          expect(drawn).toBeNull();
          continue;
        }
        // The light is in the flame that is drawn: the file's own flame, carried by the pose the lantern's file is drawn at.
        if (!at || !drawn) throw new Error(`${state.id}, ${place}: the lantern has a place and ${at ? 'is not drawn' : 'gives no light'}.`);
        const off = turnedBy(flame, drawn.pose.q);
        for (const axis of [0, 1, 2]) expect(at[axis], `${state.id}, ${place}, axis ${axis}`).toBeCloseTo(drawn.pose.p[axis] + off[axis], 5);
        // It hangs inside the lantern: under its top, over its foot.
        const top = drawn.pose.p[1];
        expect(at[1]).toBeLessThan(top);
        expect(at[1]).toBeGreaterThan(top - buildOf(w.world).lanternBodyM[1]);
        withLight += 1;
      }
    }
    expect(withLight).toBe(allStates(w.world.table).length * (PLACES.length - 2));
    // MEASURED, at the walk's first state: the flame's place by where the table has the lantern.
    console.log(`the carried light, by the lantern's place, walker's feet at ${JSON.stringify(round(w.state.walker.feet as Vec3))}: ${JSON.stringify(seen)}; the flame in its file ${JSON.stringify(round(flame))}`);
  });

  it('rides on a walker who stands at a place in plan: in the hand that carries the lantern, at rest, at each camera of the layout that stands over a floor', () => {
    const w = new Walk();
    const tool = lightTool(w.world);
    if (!tool) throw new Error('The table has no light.');
    const n = buildOf(w.world);
    const engine = w.world.sources.config.engine;
    const eye = w.world.sources.config.walk.eyeHeightM;
    const hand = lightHand(w.world, tool);
    const flame = middleOf(readFileSync(resolve(ROOT, thingFile(w.world, 'light'))), flameMaterial(w));
    const cameras = sources.layout.areas.flatMap((a) => ((a as { cameras?: { p: number[]; look_at: number[]; scene: string }[] }).cameras ?? []));
    const measured: Record<string, unknown> = {};
    let stood = 0;
    for (const camera of cameras) {
      const [x, , z] = camera.p;
      const yawDeg = headingOf(camera.look_at[0] - x, camera.look_at[2] - z);
      const floor = floorAt(w.world.ground, x, z);
      const at = drawing.light(w.hands, 0, w.world, { x, z, yawDeg });
      if (floor === null) { expect(at).toBeNull(); continue; }
      if (!at) throw new Error(`${camera.scene}: a floor lies under the camera and the light has no place.`);
      stood += 1;
      // The same place again, whatever the state says of where the walker is; and at the state's own place it is another.
      expect(drawing.light(w.hands, 7, w.world, { x, z, yawDeg })).toEqual(at);
      // In plan: beside him on the carrying hand's own side by engine.desktopHandSideM, ahead of him by engine.desktopHandNearM, the flame under the hand.
      const [fx, fz] = facing(yawDeg);
      const ahead = (at[0] - x) * fx + (at[2] - z) * fz;
      const toRight = (at[0] - x) * -fz + (at[2] - z) * fx;
      expect(ahead, camera.scene).toBeCloseTo(engine.desktopHandNearM - flame[2], 5);
      expect(toRight, camera.scene).toBeCloseTo(sideOf(hand) * engine.desktopHandSideM + flame[0], 5);
      // In height: the hand engine.desktopHandDownM below the eyes, the lantern's top half a hand under it, the flame as far under the top as its file has it.
      expect(at[1] - floor, camera.scene).toBeCloseTo(eye - engine.desktopHandDownM - n.handSizeM[1] / 2 + flame[1], 5);
      // The hand it hangs from is the walk's hand at rest.
      const rest: Pose = handAtRest(hand, { p: [x, floor + eye, z], q: [0, Math.sin((yawDeg * Math.PI) / 360), 0, Math.cos((yawDeg * Math.PI) / 360)] }, engine);
      expect(Math.hypot(at[0] - rest.p[0], at[2] - rest.p[2]), camera.scene).toBeLessThan(Math.hypot(flame[0], flame[2]) + 1e-6);
      expect(yawOf(rest.q)).toBeCloseTo(yawDeg, 6);
      measured[camera.scene] = { camera: round(camera.p as Vec3), floorY: Math.round(floor * 1000) / 1000, yawDeg: Math.round(yawDeg * 10) / 10, light: round(at), overTheFloorM: Math.round((at[1] - floor) * 1000) / 1000 };
    }
    expect(stood).toBeGreaterThan(1);
    // With no heading given he faces along -z.
    const [x, , z] = cameras[0].p;
    expect(drawing.light(w.hands, 0, w.world, { x, z })).toEqual(lightOn(w.world, { x, z, yawDeg: 0 }));
    console.log(`the carried light on a walker who stands at each camera of the layout (hand "${hand}", at rest): ${JSON.stringify(measured)}`);
  });
});
