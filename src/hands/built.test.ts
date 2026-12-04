// The built things the hands hold (./built.ts): the machete, its sheath and the lantern are the files their
// record names, with their sheets and the folder's table; every material they wear is a surface of the look
// file, and each sheet is found by its material's name as the look reads a table; what ./things.json says of a
// file is what the file's own bytes say; and each file is laid on the place the state gives its thing: in the
// post, in a hand, riding, and let go on a floor. Each test here fails on a broken copy of what it guards.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { faultsOf, type BuiltModel, type DrawThing } from '../core/draw.ts';
import type { Pose, Vec3 } from '../walk/contract.ts';
import { quatOfYaw, quatTimes, turnedBy } from '../walk/geometry.ts';
import { floorAt } from '../walk/state.ts';
import type { ToolPlace, ToolRow } from '../walk/types.ts';
import { readLook } from '../world/look.ts';
import { sheetsOf } from '../world/maps.ts';
import { surfaceMaterial, surfaceNames } from '../world/surfaces.ts';
import { bladePose, lightPose, sheathPose, thingBox, thingFile, thingMaterials, type BuiltThing } from './built.ts';
import { drawing, partOf } from './draw.ts';
import { HANDS, buildOf } from './numbers.ts';
import { bodyOf, gripPoint, kindOf, ridePoint, topOfThing } from './places.ts';
import { handFile } from './rig.ts';
import { settle } from './slot.ts';
import { ROOT, Walk, sources } from './testing.ts';
import record from './model.json';

const THINGS: readonly BuiltThing[] = ['blade', 'sheath', 'light'];
const PLACES: readonly ToolPlace[] = ['found', 'hand', 'rides', 'down', 'lost', 'done'];
const config = sources.config as unknown as { seed: number; units: Record<string, { build?: { models?: string } }>; look: { file: string; lightGroups: string[] } };
const units = Object.keys(config.units);
const lookFile = JSON.parse(readFileSync(resolve(ROOT, config.look.file), 'utf8')) as Record<string, unknown>;
const look = readLook(lookFile, config.look.lightGroups, sources.layout.areas.map((a) => String(a.id)));
const tools = record.tools as unknown as {
  branch: string; commit: string;
  files: Record<BuiltThing, { bytes: number; sha256: string }>;
  sheets: Record<string, { bytes: number; sha256: string }>;
  table: { bytes: number; sha256: string; file: string };
};
const sha = (bytes: Buffer): string => createHash('sha256').update(bytes).digest('hex');
const toolOf = (w: Walk, kind: 'blade' | 'light'): ToolRow => w.world.table.tools.find((t) => kindOf(w.world, t.id) === kind) as ToolRow;
const modelsOf = (list: readonly DrawThing[], part: string): BuiltModel[] => list.filter((t): t is BuiltModel => t.is === 'model' && t.part === part);
const plus = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

interface Primitive { material: string; min: number[]; max: number[]; placesMin: number[] | null; placesMax: number[] | null }

/** What a `.glb` says of itself in its first chunk: for each part of a mesh the name of its material, its box, and the box of its places in a sheet. */
function primitivesOf(bytes: Buffer): Primitive[] {
  const length = bytes.readUInt32LE(12);
  const file = JSON.parse(bytes.subarray(20, 20 + length).toString('utf8')) as {
    nodes: { mesh?: number; translation?: unknown; rotation?: unknown; scale?: unknown; matrix?: unknown }[];
    meshes: { primitives: { material: number; attributes: Record<string, number> }[] }[];
    materials: { name: string }[];
    accessors: { min?: number[]; max?: number[]; bufferView: number; byteOffset?: number; count: number }[];
    bufferViews: { byteOffset?: number; byteStride?: number }[];
  };
  // The second chunk holds the numbers: a mesh's places in a sheet are pairs of floats there.
  const numbers = bytes.subarray(20 + length + 8);
  const placesOf = (index: number): [number[], number[]] => {
    const a = file.accessors[index];
    const view = file.bufferViews[a.bufferView];
    const [from, stride] = [(view.byteOffset ?? 0) + (a.byteOffset ?? 0), view.byteStride ?? 8];
    const [min, max] = [[Infinity, Infinity], [-Infinity, -Infinity]];
    for (let i = 0; i < a.count; i += 1) for (const axis of [0, 1]) {
      const v = numbers.readFloatLE(from + i * stride + axis * 4);
      min[axis] = Math.min(min[axis], v);
      max[axis] = Math.max(max[axis], v);
    }
    return [min, max];
  };
  const out: Primitive[] = [];
  for (const node of file.nodes) {
    // Every node rests at the file's origin: the box of a file is the box of its points.
    expect([node.translation, node.rotation, node.scale, node.matrix]).toEqual([undefined, undefined, undefined, undefined]);
    if (node.mesh === undefined) continue;
    for (const p of file.meshes[node.mesh].primitives) {
      const at = file.accessors[p.attributes.POSITION];
      const places = p.attributes.TEXCOORD_0 === undefined ? null : placesOf(p.attributes.TEXCOORD_0);
      out.push({ material: file.materials[p.material].name, min: at.min as number[], max: at.max as number[], placesMin: places?.[0] ?? null, placesMax: places?.[1] ?? null });
    }
  }
  return out;
}

const bytesOf = (w: Walk, thing: BuiltThing): Buffer => readFileSync(resolve(ROOT, thingFile(w.world, thing)));
/** The size of a PNG, from its first chunk. */
const pngSize = (bytes: Buffer): [number, number] => [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

/** The eight corners of a file's box, turned and placed by a pose. */
function cornersAt(thing: BuiltThing, pose: Pose): Vec3[] {
  const { min, max } = thingBox(thing);
  const out: Vec3[] = [];
  for (const x of [min[0], max[0]]) for (const y of [min[1], max[1]]) for (const z of [min[2], max[2]]) out.push(plus(pose.p, turnedBy([x, y, z], pose.q)));
  return out;
}

/** A slot with one thing at a place of the table, the rest as a new walk has them. */
function placed(w: Walk, tool: ToolRow, place: ToolPlace) {
  const table = { ...w.table, tools: { ...w.table.tools, [tool.id]: place } };
  return settle(w.world, w.hands, w.state.walker, table, true);
}

describe('the built things the hands hold', () => {
  it('are the files their record names, byte for byte, with every sheet and the table beside them, from the branch of the hands\' scripts', () => {
    const w = new Walk();
    const seen = new Set<string>();
    for (const thing of THINGS) {
      const path = thingFile(w.world, thing);
      expect(path.endsWith(buildOf(w.world).toolModels[thing])).toBe(true);
      const bytes = readFileSync(resolve(ROOT, path));
      expect(bytes.length, thing).toBe(tools.files[thing].bytes);
      expect(sha(bytes), thing).toBe(tools.files[thing].sha256);
      seen.add(tools.files[thing].sha256);
    }
    expect(seen.size).toBe(THINGS.length);
    // The table lies in the folder of the files, under the name the look file gives a table; every sheet lies beside it.
    const folder = dirname(resolve(ROOT, thingFile(w.world, THINGS[0])));
    for (const thing of THINGS) expect(dirname(resolve(ROOT, thingFile(w.world, thing)))).toBe(folder);
    // The table is the one the hands' own unit names in the config (`units.hands.build.models`), a path from the
    // root of the repo: the look asks for it by that key, and the record of the hand-in names the same file.
    const key = config.units[HANDS]?.build?.models;
    expect(typeof key).toBe('string');
    expect(resolve(ROOT, key as string)).toBe(resolve(ROOT, tools.table.file));
    expect(dirname(resolve(ROOT, key as string))).toBe(folder);
    // The two hands lie in that folder too: one table for every built file of the unit.
    for (const hand of ['main', 'other'] as const) expect(dirname(resolve(ROOT, handFile(w.world, hand))), hand).toBe(folder);
    const table = readFileSync(resolve(ROOT, tools.table.file));
    expect(table.length).toBe(tools.table.bytes);
    expect(sha(table)).toBe(tools.table.sha256);
    expect(Object.keys(tools.sheets).length).toBeGreaterThan(0);
    for (const [name, facts] of Object.entries(tools.sheets)) {
      const bytes = readFileSync(resolve(folder, name));
      expect(bytes.length, name).toBe(facts.bytes);
      expect(sha(bytes), name).toBe(facts.sha256);
    }
    expect(tools.branch).toBe(record.branch);
    expect(record.scripts.some((path) => existsSync(resolve(ROOT, path)))).toBe(false);       // the scripts live on their bake branch alone
  });

  it('are read only from beside the table their unit names: a config whose unit names no table, or one in another folder, stops the hands by the key\'s name', () => {
    const copyOf = (change: (unit: { build?: { models?: string } }) => void) => {
      const copy = structuredClone(sources.config) as unknown as typeof config;
      change(copy.units[HANDS]);
      return { sources: { ...sources, config: copy } } as unknown as Parameters<typeof buildOf>[0];
    };
    const key = new RegExp(`units\\.${HANDS}\\.build\\.models`);
    expect(() => buildOf(copyOf(() => undefined))).not.toThrow();
    expect(() => buildOf(copyOf((unit) => { delete unit.build; }))).toThrow(key);
    expect(() => buildOf(copyOf((unit) => { (unit.build as { models: string }).models = `${dirname(dirname(config.units[HANDS].build?.models as string))}/elsewhere/models.json`; }))).toThrow(key);
  });

  it('wear only surfaces of the look file, which draws nothing for a name it does not know and says so by name; each sheet is found by its material\'s name, a square picture its faces lie inside', () => {
    const w = new Walk();
    const known = surfaceNames(look);
    const folder = dirname(resolve(ROOT, thingFile(w.world, THINGS[0])));
    const table = JSON.parse(readFileSync(resolve(ROOT, tools.table.file), 'utf8')) as { maps: Record<string, { sizePx: number }> };
    const worn = new Set<string>();
    const sheeted = new Set<string>();
    for (const thing of THINGS) {
      const parts = primitivesOf(bytesOf(w, thing));
      expect([...new Set(parts.map((p) => p.material))]).toEqual(thingMaterials(thing));
      for (const part of parts) {
        // A surface of the look file: on the page the look dresses a mesh by this name alone.
        expect(known, `${thing}: ${part.material}`).toContain(part.material);
        worn.add(part.material);
        const sheets = sheetsOf(table, part.material);
        if (sheets === null) continue;
        // A colour sheet, and no other: it lies on its faces' own places, each inside the one square.
        expect(sheets.colour, part.material).not.toBeNull();
        expect([sheets.normal, sheets.height, sheets.alpha]).toEqual([null, null, false]);
        expect(part.placesMin, part.material).not.toBeNull();
        for (const v of [...(part.placesMin as number[]), ...(part.placesMax as number[])]) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(1); }
        const bytes = readFileSync(resolve(folder, sheets.colour as string));
        expect([...bytes.subarray(0, PNG.length)]).toEqual(PNG);
        expect(pngSize(bytes)).toEqual([table.maps[part.material].sizePx, table.maps[part.material].sizePx]);
        expect(Object.keys(tools.sheets)).toContain(sheets.colour);
        sheeted.add(part.material);
      }
    }
    // Every row of the table is worn by a thing, and every sheet of the record is a row's.
    // (The hands' own row, the sheet of their skin, lies in the same table: ./rig.test.ts holds it.)
    const ofThings = Object.keys(table.maps).filter((name) => name !== (record as unknown as { skinSheet?: { material: string } }).skinSheet?.material);
    expect([...sheeted].sort()).toEqual(ofThings.sort());
    expect(Object.keys(tools.sheets).sort()).toEqual(ofThings.map((name) => sheetsOf(table, name)?.colour).sort());
    // What the look does with a name it does not know: no surface is made, and the name is said. So no file of the hands may wear one.
    const strange = `${[...worn][0]}-of-no-look`;
    expect(known).not.toContain(strange);
    const pass = { uLookWaterY: { value: 0 }, uLookSee: { value: 1 }, uLookOn: { value: 1 }, uLookPlain: { value: 0 } };
    expect(() => surfaceMaterial(strange, look, { seed: config.seed, waterY: 0, pass }, 'up')).toThrow(strange);
    for (const name of worn) expect(() => surfaceMaterial(name, look, { seed: config.seed, waterY: 0, pass }, 'up'), name).not.toThrow();
  });

  it('stand in their files as ./things.json says, and fit the boxes the walk measures with: the blade\'s tip, the lantern\'s height, a sheath that holds the blade', () => {
    const w = new Walk();
    const n = buildOf(w.world);
    for (const thing of THINGS) {
      const parts = primitivesOf(bytesOf(w, thing));
      const box = thingBox(thing);
      for (const axis of [0, 1, 2]) {
        expect(box.min[axis]).toBeCloseTo(Math.min(...parts.map((p) => p.min[axis])), 5);
        expect(box.max[axis]).toBeCloseTo(Math.max(...parts.map((p) => p.max[axis])), 5);
      }
    }
    // The machete: held at its origin, the middle of the grip; its tip as far along -z as the walk's blade reaches; its edge toward -y.
    const blade = thingBox('blade');
    expect(-blade.min[2]).toBeCloseTo(n.macheteGripM[2] / 2 + n.macheteBladeM[2], 3);
    expect(blade.max[2]).toBeGreaterThanOrEqual(n.macheteGripM[2] / 2);
    expect(-blade.min[1]).toBeGreaterThan(blade.max[1]);
    // The lantern: hung by its origin, its foot the height of the walk's box under it, its ring above.
    const light = thingBox('light');
    expect(-light.min[1]).toBeCloseTo(n.lanternBodyM[1], 3);
    expect(light.max[1]).toBeGreaterThanOrEqual(0);
    // The sheath: its pocket runs from its mouth, the origin, farther than the blade is long, and is wider and thicker than the steel.
    const sheath = thingBox('sheath');
    const steel = primitivesOf(bytesOf(w, 'blade')).reduce((far, p) => (p.min[2] < far.min[2] ? p : far));
    expect(-sheath.min[2]).toBeGreaterThan(n.macheteBladeM[2]);
    for (const axis of [0, 1]) { expect(sheath.min[axis]).toBeLessThan(steel.min[axis]); expect(sheath.max[axis]).toBeGreaterThan(steel.max[axis]); }
  });

  it('are laid on the place the state gives: the machete at its grip along its hold, on its flat on a floor; the sheath at its mouth, the riding blade in it; the lantern hung by its top', () => {
    const w = new Walk();
    const n = buildOf(w.world);
    const [machete, lantern] = [toolOf(w, 'blade'), toolOf(w, 'light')];
    let checked = 0;
    for (const place of PLACES) {
      for (const tool of [machete, lantern]) {
        const slot = placed(w, tool, place);
        const list = drawing.draw(slot, 0, w.world);
        expect(faultsOf(list, units)).toEqual([]);
        const thing = slot.things[tool.id];
        const models = modelsOf(list, partOf(tool.id));
        if (thing.pose === null) { expect(models).toEqual([]); continue; }
        expect(models.length).toBe(1);
        const [drawn] = models;
        expect(drawn.standIn).toBe(false);
        expect(drawn.bones).toBeUndefined();
        expect(drawn.node).toBeUndefined();
        if (tool === lantern) {
          expect(drawn.file).toBe(thingFile(w.world, 'light'));
          expect(drawn.pose).toEqual(lightPose(w.world, thing.pose));
          // Its top is the point a hand closes on, and the top the walk reckons; it stands upright as the thing does.
          expect(drawn.pose.p).toEqual(gripPoint(w.world, tool, thing.pose));
          expect(drawn.pose.p[1]).toBeCloseTo(topOfThing(w.world, tool, thing.pose), 9);
          expect(drawn.pose.q).toEqual(thing.pose.q);
          if (place === 'down') expect(Math.min(...cornersAt('light', drawn.pose).map((c) => c[1]))).toBeCloseTo(floorAt(w.world.ground, thing.pose.p[0], thing.pose.p[2]) ?? slot.body.feet[1], 3);
        } else {
          expect(drawn.file).toBe(thingFile(w.world, 'blade'));
          expect(drawn.pose).toEqual(bladePose(w.world, thing.pose, place));
          const along = turnedBy([0, 0, -1], drawn.pose.q);
          expect(along[0]).toBeCloseTo(turnedBy([0, 0, -1], thing.pose.q)[0], 9);
          expect(along[1]).toBeCloseTo(turnedBy([0, 0, -1], thing.pose.q)[1], 9);
          expect(along[2]).toBeCloseTo(turnedBy([0, 0, -1], thing.pose.q)[2], 9);
          if (place === 'down') {
            // On its flat: its underside on the floor its box lies on, no higher over it than the file is thick, its edge and its spine at one height.
            const floor = floorAt(w.world.ground, thing.pose.p[0], thing.pose.p[2]) ?? slot.body.feet[1];
            const heights = cornersAt('blade', drawn.pose).map((c) => c[1]);
            const box = thingBox('blade');
            expect(Math.min(...heights)).toBeCloseTo(floor, 9);
            expect(Math.max(...heights) - floor).toBeCloseTo(box.max[0] - box.min[0], 9);
            expect(turnedBy([0, 1, 0], drawn.pose.q)[1]).toBeCloseTo(0, 9);
          } else {
            // At its grip, turned as its thing: on its edge in a hand, point down in the post and in the sheath.
            expect(drawn.pose).toEqual({ p: thing.pose.p, q: thing.pose.q });
          }
          if (place === 'hand') {
            // The tip of the file is the tip of the blade the walk swings.
            const tip = plus(drawn.pose.p, turnedBy([0, 0, thingBox('blade').min[2]], drawn.pose.q));
            for (const axis of [0, 1, 2]) expect(tip[axis]).toBeCloseTo((slot.blade as { tip: Vec3 }).tip[axis], 3);
          }
        }
        checked += 1;
      }
    }
    expect(checked).toBe(4 * 2);
    // The sheath: drawn while the walker has a place for the blade to ride, its mouth there, pointing down, turned with the body.
    const riding = placed(w, machete, 'rides');
    const sheaths = modelsOf(drawing.draw(riding, 0, w.world), partOf('sheath'));
    expect(sheaths.length).toBe(1);
    const mouth = ridePoint(w.world, machete, bodyOf(w.state.walker)) as Vec3;
    expect(sheaths[0].file).toBe(thingFile(w.world, 'sheath'));
    expect(sheaths[0].pose).toEqual(sheathPose(mouth, riding.body.yawDeg));
    expect(sheaths[0].pose.p).toEqual(mouth);
    expect(turnedBy([0, 0, -1], sheaths[0].pose.q)[1]).toBeCloseTo(-1, 9);
    expect(sheaths[0].pose.q).toEqual(quatTimes(quatOfYaw(riding.body.yawDeg), [-Math.SQRT1_2, 0, 0, Math.SQRT1_2]));
    // The blade that rides stands in it: turned as the sheath is, its grip's front end at the mouth, its tip above the pocket's end.
    const [ridden] = modelsOf(drawing.draw(riding, 0, w.world), partOf(machete.id));
    expect(ridden.pose.q).toEqual(sheaths[0].pose.q);
    expect(ridden.pose.p[1] - n.macheteGripM[2] / 2).toBeCloseTo(mouth[1], 9);
    expect([ridden.pose.p[0], ridden.pose.p[2]]).toEqual([mouth[0], mouth[2]]);
    const tipY = Math.min(...cornersAt('blade', ridden.pose).map((c) => c[1]));
    const endY = Math.min(...cornersAt('sheath', sheaths[0].pose).map((c) => c[1]));
    expect(tipY).toBeGreaterThan(endY);
  });

  it('are drawn the same at the same tick, and nothing of them is kept from one tick to the next', () => {
    const [a, b] = [new Walk(), new Walk()];
    for (const w of [a, b]) for (const tool of w.world.table.tools.filter((t) => t.mustCarry)) w.to(tool.foundIn);
    expect(JSON.stringify(drawing.draw(a.hands, a.state.tick, a.world))).toBe(JSON.stringify(drawing.draw(b.hands, b.state.tick, b.world)));
    const before = JSON.stringify(a.state);
    drawing.draw(a.hands, a.state.tick, a.world);
    expect(JSON.stringify(a.state)).toBe(before);
  });
});
