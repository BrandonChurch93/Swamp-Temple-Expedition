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
import { beltHookPose, bladePose, hangRiseM, hasFile, lightPose, sheathPose, thingBox, thingFile, thingMaterials, thingRing, type BuiltThing } from './built.ts';
import { drawing, partOf } from './draw.ts';
import { HANDS, buildOf } from './numbers.ts';
import { bodyOf, foundPose, gripPoint, isRound, kindOf, postHook, ridePoint, ridePose, sizeOf, topOfThing, type PostHook } from './places.ts';
import { handFile } from './rig.ts';
import { handsHolding, settle } from './slot.ts';
import { ROOT, Walk, sources } from './testing.ts';
import record from './model.json';

const THINGS: readonly BuiltThing[] = ['blade', 'sheath', 'light'];
/** The two hooks the light hangs on: built files of a take of their own (the lead's note n2510 of Dec 4, 2026, 2:59 PM MT, point 1). */
const HOOKS: readonly BuiltThing[] = ['beltHook', 'postHook'];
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
  more: { branch: string; commit: string; things: string[] };
  record: Record<string, { boxM: number[]; figure?: { boxM: number[]; ears: number; rings: number; limbs: number }; carved?: { lugs: number; pits: number; rings: number; radiusM: number; bodyRadiusM: number; highM: number; faceM: number; ringDeepM: number; rollHighM?: number; pitDeepM: number; lugFromM: number; lugHighM: number; lugHalfWideM: number } }>;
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

/** Every point of the meshes of a `.glb`, in the file's own frame, read from its second chunk. */
function pointsOf(bytes: Buffer): Vec3[] {
  const length = bytes.readUInt32LE(12);
  const file = JSON.parse(bytes.subarray(20, 20 + length).toString('utf8')) as {
    meshes: { primitives: { attributes: Record<string, number> }[] }[];
    accessors: { bufferView: number; byteOffset?: number; count: number }[];
    bufferViews: { byteOffset?: number; byteStride?: number }[];
  };
  const numbers = bytes.subarray(20 + length + 8);
  const out: Vec3[] = [];
  for (const mesh of file.meshes) for (const p of mesh.primitives) {
    const a = file.accessors[p.attributes.POSITION];
    const view = file.bufferViews[a.bufferView];
    const [from, stride] = [(view.byteOffset ?? 0) + (a.byteOffset ?? 0), view.byteStride ?? 12];
    for (let i = 0; i < a.count; i += 1) out.push([numbers.readFloatLE(from + i * stride), numbers.readFloatLE(from + i * stride + 4), numbers.readFloatLE(from + i * stride + 8)]);
  }
  return out;
}

const bytesOf = (w: Walk, thing: BuiltThing): Buffer => readFileSync(resolve(ROOT, thingFile(w.world, thing)));
/** The size of a PNG, from its first chunk. */
const pngSize = (bytes: Buffer): [number, number] => [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
/** Whether a PNG holds one grey channel and nothing else (the kind of colour its header names: 0). */
const pngGrey = (bytes: Buffer): boolean => bytes.readUInt8(25) === 0;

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
    // A plain thing's own sheet (the stone disc's, the idol's) lies there as well, its row marked with the thing it is of: the test of the plain things below holds it.
    const rows = table.maps as Record<string, { sizePx: number; of?: string }>;
    const skin = (record as unknown as { skinSheet?: { material: string } }).skinSheet?.material;
    const ofThings = Object.keys(rows).filter((name) => name !== skin && rows[name].of === undefined);
    const ofPlain = Object.keys(rows).filter((name) => name !== skin && rows[name].of !== undefined);
    expect([...sheeted].sort()).toEqual(ofThings.sort());
    // A sheet that stands under a file's own name alone (the post hook's dark iron: the name of its material holds the
    // lantern's sheet in `maps`) is of the record as well. The hands' own files are ./rig.test.ts's.
    const byFile = ((table as unknown as { mapsByFile?: Record<string, Record<string, { colour?: string }>> }).mapsByFile ?? {});
    const ofFiles = Object.values(byFile).flatMap((own) => Object.entries(own)).filter(([name, row]) => name !== skin && row.colour !== undefined && row.colour !== sheetsOf(table, name)?.colour).map(([, row]) => row.colour);
    // A plain thing's height sheet, where its row names one, is of the record too.
    const ofHeights = ofPlain.map((name) => sheetsOf(table, name)?.height ?? null).filter((name): name is string => name !== null);
    expect(Object.keys(tools.sheets).sort()).toEqual([...[...ofThings, ...ofPlain].map((name) => sheetsOf(table, name)?.colour), ...ofFiles, ...ofHeights].sort());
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
          // Its top is the point a hand closes on, and the top the walk reckons; it stands upright as the thing does. Where it hangs
          // on the post's hook as it was found, a hand closes on the place it hangs by, the rise of its bail over its top (./places.ts, gripPoint).
          const closesOn = gripPoint(w.world, tool, thing.pose);
          expect([closesOn[0], closesOn[2]]).toEqual([drawn.pose.p[0], drawn.pose.p[2]]);
          if (place === 'found') expect(closesOn[1]).toBeCloseTo(drawn.pose.p[1] + hangRiseM(), 9); else expect(closesOn[1]).toBe(drawn.pose.p[1]);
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
  it('counts the two hooks among them, a take of their own: the bytes their record names, in surfaces of the look with no other thing\'s sheet laid on them; the belt\'s hook fills the box the walk gives it and the riding lantern\'s ring reaches into it; the bar of the post\'s hook comes out of the post and runs through the hole of the ring where the lantern hangs', () => {
    const w = new Walk();
    const n = buildOf(w.world);
    const known = surfaceNames(look);
    const folder = dirname(resolve(ROOT, tools.table.file));
    const table = JSON.parse(readFileSync(resolve(ROOT, tools.table.file), 'utf8')) as { maps: Record<string, unknown>; parts: { thing: string; file: string }[] };
    expect(tools.more.branch).toBe(record.branch);
    for (const hook of HOOKS) expect(tools.more.things).toContain(hook);
    const points = {} as Record<BuiltThing, Vec3[]>;
    for (const hook of HOOKS) {
      const path = thingFile(w.world, hook);
      expect(dirname(resolve(ROOT, path)), hook).toBe(folder);
      const bytes = bytesOf(w, hook);
      expect(bytes.length, hook).toBe(tools.files[hook].bytes);
      expect(sha(bytes), hook).toBe(tools.files[hook].sha256);
      expect(table.parts.filter((row) => row.thing === hook).map((row) => row.file)).toEqual([path.slice(path.lastIndexOf('/') + 1)]);
      const parts = primitivesOf(bytes);
      expect([...new Set(parts.map((p) => p.material))]).toEqual(thingMaterials(hook));
      for (const material of thingMaterials(hook)) {
        // A surface of the look. Under the file's own name the table names no sheet for it, or one colour sheet of
        // the hook's own (the post hook's dark iron), of the record, a square of the size its row says, this file's
        // faces inside it: so the sheet another thing wears under the same material's name is never laid on a hook.
        expect(known, `${hook}: ${material}`).toContain(material);
        const own = sheetsOf(table, material, path);
        if (own === null) continue;
        expect(own.colour, `${hook}: ${material}`).not.toBeNull();
        expect([own.normal, own.height, own.alpha], `${hook}: ${material}`).toEqual([null, null, false]);
        expect(own.colour, `${hook}: ${material}`).not.toBe(sheetsOf(table, material)?.colour);
        expect(Object.keys(tools.sheets), `${hook}: ${material}`).toContain(own.colour);
        const row = (table as unknown as { mapsByFile: Record<string, Record<string, { sizePx: number; of?: string }>> }).mapsByFile[path.slice(path.lastIndexOf('/') + 1)][material];
        expect(row.of, `${hook}: ${material}`).toBe(hook);
        const picture = readFileSync(resolve(folder, own.colour as string));
        expect([...picture.subarray(0, PNG.length)]).toEqual(PNG);
        expect(pngSize(picture), `${hook}: ${material}`).toEqual([row.sizePx, row.sizePx]);
        for (const part of parts.filter((p) => p.material === material)) {
          expect(part.placesMin, `${hook}: ${material}`).not.toBeNull();
          for (const v of [...(part.placesMin as number[]), ...(part.placesMax as number[])]) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(1); }
        }
      }
      points[hook] = pointsOf(bytes);
      expect(points[hook].length).toBeGreaterThan(0);
      const box = thingBox(hook);
      for (const axis of [0, 1, 2]) {
        expect(box.min[axis]).toBeCloseTo(Math.min(...points[hook].map((p) => p[axis])), 5);
        expect(box.max[axis]).toBeCloseTo(Math.max(...points[hook].map((p) => p[axis])), 5);
      }
    }
    // One of them at least wears a material that has a sheet in the table under no file's name: the row of the file is what keeps it off.
    expect(HOOKS.flatMap((hook) => thingMaterials(hook)).some((material) => sheetsOf(table, material) !== null)).toBe(true);
    const light = toolOf(w, 'light');
    const ring = thingRing('light');
    const ringTop = thingBox('light').max[1];                    // over the lantern's origin, its top: the ring's top is the top of its file's box

    // The belt's hook: inside the box the walk measures the hook with, about the file's origin, and no speck in
    // it: as high as the box nearly, and more than half as wide.
    const belt = thingBox('beltHook');
    for (const axis of [0, 1, 2]) {
      expect(belt.min[axis]).toBeGreaterThanOrEqual(-n.beltHookM[axis] / 2 - 1e-6);
      expect(belt.max[axis]).toBeLessThanOrEqual(n.beltHookM[axis] / 2 + 1e-6);
    }
    expect(belt.max[1] - belt.min[1]).toBeGreaterThan(n.beltHookM[1] * 0.9);
    expect(belt.max[0] - belt.min[0]).toBeGreaterThan(n.beltHookM[0] / 2);
    // Where the lantern rides, the top of its ring stands inside the hook's box, between the hook's lowest point and its top:
    // the hook is drawn over the riding place by the rise of the lantern's bail, and the lantern's body keeps its place
    // (the lead's note n3030 of Dec 5, 2026, point 2).
    const body = bodyOf(w.state.walker);
    const ride = ridePoint(w.world, light, body) as Vec3;
    const riding = lightPose(w.world, ridePose(w.world, light, body) as Pose);
    const beltAt = beltHookPose(ride, body.yawDeg);
    expect(beltAt.p).toEqual([ride[0], ride[1] + hangRiseM(), ride[2]]);
    expect(riding.p[1]).toBeCloseTo(ride[1] - n.beltHookM[1] / 2, 9);
    expect(riding.p[1] + ringTop).toBeGreaterThan(beltAt.p[1] + belt.min[1]);
    expect(riding.p[1] + ringTop).toBeLessThan(beltAt.p[1] + belt.max[1]);
    // The bail's rise is what its eye stands over where the ring alone stood: the ring's top stood less than its own breadth over the lantern's top.
    expect(ringTop - hangRiseM()).toBeGreaterThan(0);
    expect(ringTop - hangRiseM()).toBeLessThan(ring.outerM);

    // The post's hook (the lead's note n2560, point 2, Dec 4, 2026): a short stout forged hook lying flat down the
    // post's face, an eye with a nail at its top, its foot bent out and up; the lantern hangs in its crook, as
    // far out from the post as the config hangs it. In the file +z is the post's side and -z is out.
    const hook = postHook(w.world, light) as PostHook;
    const size = n.postHookM;
    const post = thingBox('postHook');
    const face = size[2] / 2;
    const hung = lightPose(w.world, foundPose(w.world, light));
    expect(hung.q).toEqual(quatOfYaw(hook.turnYDeg));
    const out = turnedBy([0, 0, -1], quatOfYaw(hook.turnYDeg));
    const along = (hung.p[0] - hook.centre[0]) * out[0] + (hung.p[2] - hook.centre[2]) * out[2];
    const aside = (hung.p[0] - hook.centre[0]) * out[2] - (hung.p[2] - hook.centre[2]) * out[0];
    // The lantern hangs on the hook's middle line, hands.build.postHookOutM out from the post's side.
    expect(Math.abs(aside)).toBeLessThan(1e-6);
    const crookAt = -along;
    expect(face - crookAt).toBeCloseTo(n.postHookOutM, 9);
    // The crook: the points of the file under the lantern's ring.
    const bar = points.postHook.filter((p) => Math.abs(p[2] - crookAt) < size[0] / 8);
    expect(bar.length).toBeGreaterThan(0);
    const [barLow, barHigh] = [Math.min(...bar.map((p) => p[1])), Math.max(...bar.map((p) => p[1]))];
    const barHalfAcross = Math.max(...bar.map((p) => Math.abs(p[0])));
    const thick = barHigh - barLow;
    // Stout and forged flat: thicker than the wire of the lantern's ring, broader than thick, and thinner than the box across and up.
    expect(thick).toBeGreaterThan(1.5 * ring.wireM);
    expect(barHalfAcross * 2).toBeGreaterThan(thick);
    expect(thick).toBeLessThan(size[1]);
    expect(barHalfAcross * 2).toBeLessThan(size[0]);
    // Flat down the post's face: it lies on the face and nowhere in the wood, and what lies on the face runs up
    // from the crook several times as far as the bar is broad.
    expect(post.max[2]).toBeLessThanOrEqual(face + 1e-6);
    expect(post.max[2]).toBeGreaterThan(face - 1e-4);
    const onFace = points.postHook.filter((p) => p[2] > face - thick * 1.5);
    const top = Math.max(...onFace.map((p) => p[1]));
    expect(Math.abs(top - post.max[1])).toBeLessThan(1e-6);
    expect(top - barHigh).toBeGreaterThan(3 * barHalfAcross * 2);
    // The eye at its top is broader than the bar, and the nail's head stands out of it, farther from the face than the bar is thick.
    const eye = points.postHook.filter((p) => p[1] > top - barHalfAcross * 4);
    expect(Math.max(...eye.map((p) => Math.abs(p[0])))).toBeGreaterThan(barHalfAcross * 1.3);
    expect(face - Math.min(...eye.map((p) => p[2]))).toBeGreaterThan(thick * 1.2);
    expect(face - Math.min(...eye.map((p) => p[2]))).toBeLessThan((face - crookAt) / 2);
    // The foot: bent out to the crook, its lowest stretch, and its end turned up past the crook, over the bar.
    expect(post.min[1]).toBeGreaterThan(barLow - 1e-6);
    const end = points.postHook.filter((p) => p[2] < crookAt - barHalfAcross);
    expect(end.length).toBeGreaterThan(0);
    expect(Math.max(...end.map((p) => p[1]))).toBeGreaterThan(barHigh + 2 * thick);
    // Between the face and the crook the foot lies higher than in the crook: what hangs in it stays in it.
    const foot = points.postHook.filter((p) => p[2] < face - thick * 1.5 && p[2] > crookAt + barHalfAcross * 2);
    expect(foot.length).toBeGreaterThan(0);
    expect(Math.max(...foot.map((p) => p[1]))).toBeGreaterThan(barHigh);
    // Short: no higher than the lantern, and it ends less than half as far again from the post as the lantern hangs.
    expect(post.max[1] - post.min[1]).toBeLessThan(n.lanternBodyM[1]);
    expect(face - post.min[2]).toBeLessThan(n.postHookOutM * 1.5);
    // The lantern where it waits: its ring stands across the crook's bar (the ring in the plane of its file's x
    // and y, the bar along the hook's z, both turned alike), the bar inside the ring's hole and up against the hole's top.
    const holeTop = hung.p[1] + ringTop - ring.wireM;
    const holeLow = holeTop - ring.innerM;
    // (The bar's rounded bend may stand a fifth of the ring's wire into the wire, less than the eye finds.)
    expect(hook.centre[1] + barHigh).toBeLessThanOrEqual(holeTop + ring.wireM / 5);
    expect(holeTop - (hook.centre[1] + barHigh)).toBeLessThan(ring.wireM);
    expect(hook.centre[1] + barLow).toBeGreaterThan(holeLow);
    expect(barHalfAcross * 2).toBeLessThan(ring.innerM);
    // Each hook is drawn at its box's place: the belt's at the riding place when the lantern rides or is in a hand, the post's at the place of ./places.ts.
    const list = drawing.draw(placed(w, light, 'rides'), 0, w.world);
    expect(modelsOf(list, partOf('beltHook')).map((m) => [m.file, m.pose])).toEqual([[thingFile(w.world, 'beltHook'), beltAt]]);
    expect(modelsOf(list, partOf('postHook')).map((m) => [m.file, m.pose])).toEqual([[thingFile(w.world, 'postHook'), { p: hook.centre, q: quatOfYaw(hook.turnYDeg) }]]);
    expect(faultsOf(list, units)).toEqual([]);
  });
  it('counts the stone disc and the idol among them: a plain thing the config names a file for is drawn as that file at the thing\'s pose, and one it names none for stays a grey stand-in; the disc fills the round of its solid in the layout, its lugs on its face at the rim, and its upper face is carved: a boss in the middle, rings and pits cut under the face; the idol stands inside its solid, on its floor', () => {
    const w = new Walk();
    const known = surfaceNames(look);
    const folder = dirname(resolve(ROOT, tools.table.file));
    const table = JSON.parse(readFileSync(resolve(ROOT, tools.table.file), 'utf8')) as { maps: Record<string, unknown>; parts: { thing: string; file: string }[] };
    const plain = w.world.table.tools.filter((t) => kindOf(w.world, t.id) === 'plain');
    const filed = plain.filter((t) => hasFile(w.world, t.id));
    expect(filed.some((t) => isRound(w.world, t))).toBe(true);
    expect(filed.some((t) => !isRound(w.world, t))).toBe(true);
    /** How many runs of angles a set of points makes round the file's y: points nearer than a twentieth of a turn are one run. */
    const runsRound = (points: Vec3[], gap = (2 * Math.PI) / 20): number => {
      const angles = points.map((p) => Math.atan2(p[2], p[0])).sort((a, b) => a - b);
      let runs = 0;
      for (let i = 0; i < angles.length; i += 1) if ((i === 0 ? angles[0] + 2 * Math.PI - angles[angles.length - 1] : angles[i] - angles[i - 1]) > gap) runs += 1;
      return runs;
    };
    for (const tool of filed) {
      const path = thingFile(w.world, tool.id);
      expect(dirname(resolve(ROOT, path)), tool.id).toBe(folder);
      const bytes = bytesOf(w, tool.id);
      expect(bytes.length, tool.id).toBe(tools.files[tool.id].bytes);
      expect(sha(bytes), tool.id).toBe(tools.files[tool.id].sha256);
      expect(tools.more.things).toContain(tool.id);
      expect(table.parts.filter((row) => row.thing === tool.id).map((row) => row.file)).toEqual([path.slice(path.lastIndexOf('/') + 1)]);
      expect([...new Set(primitivesOf(bytes).map((p) => p.material))]).toEqual(thingMaterials(tool.id));
      for (const material of thingMaterials(tool.id)) {
        expect(known, `${tool.id}: ${material}`).toContain(material);
        // A plain thing wears the look's own surface, or a colour sheet of its own (the lead's note n2940, point 5: the
        // stone's pattern is the maker's, how dark it stands the look's). Its own, and no other thing's: the row stands
        // under the file's own name and under the material's, marked with this thing; the sheet is a square picture of
        // the size its row says, in the record; this file's faces lie inside its one square, and no other file of the
        // table wears the material.
        const own = sheetsOf(table, material, path);
        if (own === null) continue;
        expect(own.colour, `${tool.id}: ${material}`).not.toBeNull();
        expect([own.normal, own.alpha], `${tool.id}: ${material}`).toEqual([null, false]);
        expect(sheetsOf(table, material)?.colour, `${tool.id}: ${material}`).toBe(own.colour);
        // A height sheet of its own beside the colour, where the bake made one (a stone's grain and pits, which the
        // page bends the light by: src/world/maps.ts): the same under the material's name, a square picture of the
        // row's size with one grey channel, in the record, and no other sheet's file.
        expect(sheetsOf(table, material)?.height ?? null, `${tool.id}: ${material}`).toBe(own.height);
        if (own.height !== null) {
          const high = readFileSync(resolve(folder, own.height));
          expect([...high.subarray(0, PNG.length)], `${tool.id}: ${material}`).toEqual(PNG);
          expect(pngSize(high), `${tool.id}: ${material}`).toEqual([(table.maps as Record<string, { sizePx: number }>)[material].sizePx, (table.maps as Record<string, { sizePx: number }>)[material].sizePx]);
          expect(pngGrey(high), `${tool.id}: ${material}`).toBe(true);
          expect(Object.keys(tools.sheets), `${tool.id}: ${material}`).toContain(own.height);
          expect(own.height, `${tool.id}: ${material}`).not.toBe(own.colour);
          expect(high.length, `${tool.id}: ${material}`).toBe(tools.sheets[own.height].bytes);
        }
        const row = (table.maps as Record<string, { sizePx: number; of?: string }>)[material];
        expect(row.of, `${tool.id}: ${material}`).toBe(tool.id);
        const picture = readFileSync(resolve(folder, own.colour as string));
        expect([...picture.subarray(0, PNG.length)]).toEqual(PNG);
        expect(pngSize(picture), `${tool.id}: ${material}`).toEqual([row.sizePx, row.sizePx]);
        expect(Object.keys(tools.sheets), `${tool.id}: ${material}`).toContain(own.colour);
        for (const part of primitivesOf(bytes).filter((p) => p.material === material)) {
          expect(part.placesMin, `${tool.id}: ${material}`).not.toBeNull();
          for (const v of [...(part.placesMin as number[]), ...(part.placesMax as number[])]) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(1); }
        }
        expect((table.parts as unknown as { thing: string; materials: string[] }[]).filter((part) => part.materials.includes(material)).map((part) => part.thing), `${tool.id}: ${material}`).toEqual([tool.id]);
      }
      const size = sizeOf(w.world, tool);
      const points = pointsOf(bytes);
      const box = thingBox(tool.id);
      if (!isRound(w.world, tool)) {
        // A figure (the idol, its first form): it stands inside its solid in the layout, on the solid's floor, its
        // origin the solid's middle; the bake's record names its box. It fills most of the solid's height and more than
        // half of it across and from back to front: the approved picture's figure is a tall crouch with a long back,
        // not a cube (the fifteenth pass; before it the figure had to fill most of the solid each way, and stood squat).
        const figure = tools.record[tool.id]?.figure;
        if (!figure) throw new Error(`./model.json holds no record of the figure \`${tool.id}\``);
        expect(figure.boxM).toEqual(size);
        for (const axis of [0, 1, 2]) {
          expect(box.min[axis]).toBeCloseTo(Math.min(...points.map((p) => p[axis])), 5);
          expect(box.max[axis]).toBeCloseTo(Math.max(...points.map((p) => p[axis])), 5);
          expect(box.max[axis]).toBeLessThanOrEqual(size[axis] / 2 + 1e-6);
          expect(box.min[axis]).toBeGreaterThanOrEqual(-size[axis] / 2 - 1e-6);
          expect(box.max[axis] - box.min[axis]).toBeGreaterThan(size[axis] * (axis === 1 ? 0.75 : 0.5));
        }
        expect(box.min[1]).toBeLessThan(-size[1] / 2 + size[1] / 50);
        // The bake's record names the figure's box to a tenth of a millimetre, the table of things its two corners to a
        // thousandth: the two agree within half a step of the record's. (They were held equal after rounding; a side that
        // ends on a half step, 0.22095 m, then rounds one way in the record and the other way here.)
        const named = [...tools.record[tool.id].boxM].sort((a, b) => a - b);
        const measured = [0, 1, 2].map((axis) => box.max[axis] - box.min[axis]).sort((a, b) => a - b);
        expect(named.length).toBe(measured.length);
        for (const side of [0, 1, 2]) expect(Math.abs(named[side] - measured[side]), `${tool.id}: side ${side} of its box, ${named[side]} named, ${measured[side]} measured`).toBeLessThanOrEqual(1e-4 / 2 + 2e-6);
        // A crouched figure, not a block: rings on the two sides of its head, its limbs, and a middle wider than its crown.
        expect(figure.ears).toBe(2);
        expect(figure.limbs).toBeGreaterThan(3);
        const wideAt = (from: number, to: number): number => {
          const xs = points.filter((p) => p[1] >= from && p[1] < to).map((p) => p[0]);
          return Math.max(...xs) - Math.min(...xs);
        };
        expect(wideAt(box.max[1] - size[1] / 20, box.max[1] + 1)).toBeLessThan(wideAt(-size[1] / 20, size[1] / 20));
      } else {
      // The round of its solid: as high as the solid, inside its box, and out to the box on every side.
      for (const axis of [0, 1, 2]) {
        expect(box.min[axis]).toBeCloseTo(Math.min(...points.map((p) => p[axis])), 5);
        expect(box.max[axis]).toBeCloseTo(Math.max(...points.map((p) => p[axis])), 5);
        expect(box.max[axis]).toBeCloseTo(size[axis] / 2, 4);
        expect(box.min[axis]).toBeCloseTo(-size[axis] / 2, 4);
      }
      const radius = Math.min(size[0], size[2]) / 2;
      const out = (p: Vec3): number => Math.hypot(p[0], p[2]);
      for (const p of points) expect(out(p)).toBeLessThanOrEqual(radius + 1e-5);
      // Carved, as the bake's record says it made it. The lugs stand on the upper face at the rim, as the approved
      // picture of the disc has them (the lead's notes n2650, point 5, and n2670, point 3, of Dec 4, 2026): the runs
      // of points that stand over the face by more than half a lug's height, each from the lug's inner end out to the
      // rim; and the body is round, as wide as its solid all the way round: no lug stands out of its edge.
      const carved = tools.record[tool.id]?.carved;
      if (!carved) throw new Error(`./model.json holds no record of how \`${tool.id}\` is carved`);
      expect(carved.radiusM).toBeCloseTo(radius, 5);
      expect(carved.bodyRadiusM).toBeCloseTo(radius, 5);
      expect(carved.lugs).toBeGreaterThan(1);
      expect(carved.lugHighM).toBeGreaterThan(0);
      expect(carved.lugFromM).toBeGreaterThan(radius / 2);
      expect(carved.lugFromM).toBeLessThan(radius);
      const lugs = points.filter((p) => out(p) > carved.bodyRadiusM / 2 && p[1] > carved.faceM + carved.lugHighM / 2);
      expect(runsRound(lugs)).toBe(carved.lugs);
      expect(Math.min(...lugs.map(out))).toBeGreaterThan(carved.lugFromM);
      expect(Math.max(...lugs.map(out))).toBeGreaterThan(radius * 0.9);
      expect(Math.max(...lugs.map((p) => p[1]))).toBeCloseTo(size[1] / 2, 4);
      for (const p of lugs) expect(Math.abs(out(p) * Math.sin(((Math.atan2(p[2], p[0]) * carved.lugs) / (2 * Math.PI) - Math.round((Math.atan2(p[2], p[0]) * carved.lugs) / (2 * Math.PI))) * ((2 * Math.PI) / carved.lugs)))).toBeLessThanOrEqual(carved.lugHalfWideM + 1e-5);
      const side = points.filter((p) => out(p) > radius * 0.99);
      expect(side.length).toBeGreaterThan(0);
      expect(runsRound(side)).toBe(0);
      // The boss: the middle of the upper face rises to the top of the box, over a face that lies under it.
      expect(Math.max(...points.filter((p) => out(p) < carved.bodyRadiusM / 10).map((p) => p[1]))).toBeCloseTo(size[1] / 2, 4);
      expect(carved.faceM).toBeLessThan(size[1] / 2);
      const face = points.filter((p) => p[1] > 0 && out(p) > carved.bodyRadiusM * 0.3 && out(p) < Math.min(carved.bodyRadiusM * 0.85, carved.lugFromM));
      // The rolls: round bands that stand over the face between the grooves, no higher than the record says and under the lugs' tops.
      const rollHighM = carved.rollHighM ?? 0;
      expect(rollHighM).toBeGreaterThanOrEqual(0);
      expect(rollHighM).toBeLessThan(carved.lugHighM);
      expect(Math.max(...face.map((p) => p[1]))).toBeLessThanOrEqual(carved.faceM + rollHighM + 1e-5);
      if (rollHighM > 0) expect(Math.max(...face.map((p) => p[1]))).toBeGreaterThan(carved.faceM + rollHighM / 2);
      // The rings: cut under the face all the way round; the pits: deeper than a ring, each a run of its own, told
      // apart by half the angle from one pit to the next.
      expect(carved.rings).toBeGreaterThan(0);
      expect(runsRound(face.filter((p) => p[1] < carved.faceM - carved.ringDeepM / 2))).toBe(0);
      expect(face.some((p) => p[1] < carved.faceM - carved.ringDeepM / 2)).toBe(true);
      expect(carved.pitDeepM).toBeGreaterThan(carved.ringDeepM);
      expect(runsRound(face.filter((p) => p[1] < carved.faceM - (carved.ringDeepM + carved.pitDeepM) / 2), Math.PI / carved.pits)).toBe(carved.pits);
      // The underside is flat: it lies on a floor.
      expect(points.filter((p) => p[1] < -size[1] / 2 + 1e-5).some((p) => out(p) > carved.bodyRadiusM * 0.9)).toBe(true);
      }
      // Drawn at the thing's pose, wherever the state has it, once, and as no stand-in.
      let posed = 0;
      for (const place of PLACES) {
        const slot = placed(w, tool, place);
        const list = drawing.draw(slot, 0, w.world);
        const pose = slot.things[tool.id]?.pose;
        expect(list.filter((t) => t.is === 'standin' && t.part === partOf(tool.id))).toEqual([]);
        const carried = pose !== undefined && pose !== null && place === 'hand' && isRound(w.world, tool) && handsHolding(slot, tool.id).length === 2;
        if (!carried) expect(modelsOf(list, partOf(tool.id)).map((m) => [m.file, m.pose])).toEqual(pose ? [[path, { p: [...pose.p], q: [...pose.q] }]] : []);
        else if (pose) for (const lifted of [0, buildOf(w.world).handSizeM[1], -buildOf(w.world).handSizeM[1]]) {
          // In two hands the round thing is drawn lying on them, tipped (the lead's notes n2610, point 3, and n2620,
          // points 1 to 3, of Dec 4, 2026): seen from the drawn thing's own frame the middle of the two hands (the
          // state's pose) lies under it and behind its middle, where the config's key says, and its far edge is up.
          // With the one hand higher or lower than the other by a hand's thickness it is rolled onto the two: the
          // line from hand to hand lies in its plane (the lead's note n2650, point 5).
          const key = (buildOf(w.world) as unknown as { discCarry: { tipDeg: number; beforeHandsM: number } }).discCarry;
          const walker = w.state.walker;
          const up = { p: [walker.hands.main.p[0], walker.hands.main.p[1] + lifted, walker.hands.main.p[2]] as Vec3, q: walker.hands.main.q };
          const slot = settle(w.world, w.hands, { ...walker, hands: { ...walker.hands, main: up } }, { ...w.table, tools: { ...w.table.tools, [tool.id]: place } }, true);
          const pose = slot.things[tool.id]?.pose as Pose;
          const drawn = modelsOf(drawing.draw(slot, 0, w.world), partOf(tool.id));
          expect(drawn.map((m) => m.file)).toEqual([path]);
          const at = drawn[0].pose;
          const tip = (key.tipDeg * Math.PI) / 180;
          const lift = sizeOf(w.world, tool)[1] / 2 + buildOf(w.world).handSizeM[1] / 2;
          const back: [number, number, number, number] = [-at.q[0], -at.q[1], -at.q[2], at.q[3]];
          const hands = turnedBy([pose.p[0] - at.p[0], pose.p[1] - at.p[1], pose.p[2] - at.p[2]], back);
          expect(key.tipDeg).toBeGreaterThan(0);
          expect(key.beforeHandsM).toBeGreaterThan(0);
          expect(Math.abs(hands[0])).toBeLessThan(1e-9);
          expect(hands[1]).toBeCloseTo(-lift * Math.cos(tip), 9);
          expect(hands[2]).toBeCloseTo(key.beforeHandsM + lift * Math.sin(tip), 9);
          // The far edge (the thing's own -z) stands higher than the near one by the tip, and its heading is the state's.
          const far = turnedBy([0, 0, -1], at.q);
          const ahead = turnedBy([0, 0, -1], pose.q);
          expect(far[1]).toBeCloseTo(Math.sin(tip), 9);
          expect(far[0] * ahead[2] - far[2] * ahead[0]).toBeCloseTo(0, 9);
          expect(far[0] * ahead[0] + far[2] * ahead[2]).toBeGreaterThan(0);
          const [a, b] = handsHolding(slot, tool.id).map((h) => slot.hands[h].pose.p);
          const normal = turnedBy([0, 1, 0], at.q);
          expect(Math.abs(a[1] - b[1])).toBeCloseTo(Math.abs(lifted + walker.hands.main.p[1] - walker.hands.other.p[1]), 9);
          expect(normal[0] * (a[0] - b[0]) + normal[1] * (a[1] - b[1]) + normal[2] * (a[2] - b[2])).toBeCloseTo(0, 9);
          expect(normal[1]).toBeGreaterThan(0);
          if (lifted !== 0) expect(Math.abs(turnedBy([1, 0, 0], at.q)[1])).toBeGreaterThan(0);
        }
        expect(faultsOf(list, units)).toEqual([]);
        if (pose) posed += 1;
      }
      expect(posed).toBeGreaterThan(0);
    }
    // A plain thing with no file stays a grey stand-in where the state has a place for it.
    for (const tool of plain.filter((t) => !hasFile(w.world, t.id))) {
      const list = drawing.draw(w.hands, 0, w.world);
      expect(modelsOf(list, partOf(tool.id))).toEqual([]);
      expect(list.filter((t) => t.is === 'standin' && t.part === partOf(tool.id)).length).toBe(w.hands.things[tool.id]?.pose ? 1 : 0);
      expect(() => thingFile(w.world, tool.id)).toThrow(tool.id);
    }
  });

  // The lead's ruling LR-25 of Dec 14, 2026, point 2: the made files of the loose stone stood by their sums in the
  // register's row alone. Here each is held to the record that names it, and its box to ./things.json. The case walks
  // the config's own list of stones through the slot a world is made with and the drawing of it, so a stone laid
  // later, by the same file or by a file of its own, is held by this case as it comes.
  it('holds every made file of the loose stones to the record that names it: for each stone the config lays, the file it is drawn as, byte for byte by its sha256, each sheet that file wears by its sha256, and the file\'s box as ./things.json says it', () => {
    const w = new Walk();
    const n = buildOf(w.world);
    // hands.build.stones.lie: a stone of a made slot is an entry of that list, named by its unit and its count among that unit's entries.
    const laid = n.stones.lie.map((lie, i) => `${lie.unit}.${n.stones.lie.slice(0, i + 1).filter((other) => other.unit === lie.unit).length}`);
    const stones = w.hands.stones?.stones ?? [];
    expect(laid.length).toBeGreaterThan(0);
    expect(stones.length).toBeGreaterThan(0);
    for (const stone of stones) expect(laid, stone.id).toContain(stone.id);
    const list = drawing.draw(w.hands, 0, w.world);
    const table = JSON.parse(readFileSync(resolve(ROOT, tools.table.file), 'utf8')) as { maps: Record<string, unknown> };
    const folder = dirname(resolve(ROOT, tools.table.file));
    const held = new Set<string>();
    for (const stone of stones) {
      // Drawn once, as a built file and as no stand-in: the file held is the one the drawing itself names for this stone.
      const drawn = list.filter((t) => (t as { piece?: string }).piece === stone.id);
      expect(drawn.map((t) => t.is), stone.id).toEqual(['model']);
      const path = (drawn[0] as BuiltModel).file;
      // The record that names it: the one key of hands.build.toolModels whose file this is; ./model.json holds that key's sum.
      const keys = Object.keys(n.toolModels).filter((key) => thingFile(w.world, key) === path);
      expect(keys, `${stone.id}: ${path}`).toHaveLength(1);
      const [thing] = keys;
      expect(Object.keys(tools.files), `${stone.id}: ${path}`).toContain(thing);
      const bytes = readFileSync(resolve(ROOT, path));
      expect(bytes.length, `${stone.id}: ${path}`).toBe(tools.files[thing].bytes);
      expect(sha(bytes), `${stone.id}: ${path}`).toBe(tools.files[thing].sha256);
      held.add(path);
      // Each sheet the file wears, as the table beside it names it for this file: the record's sum of that sheet.
      expect([...new Set(primitivesOf(bytes).map((part) => part.material))], `${stone.id}: ${path}`).toEqual(thingMaterials(thing));
      for (const material of thingMaterials(thing)) {
        const own = sheetsOf(table, material, path);
        for (const sheet of own === null ? [] : [own.colour, own.normal, own.height]) {
          if (sheet === null) continue;
          expect(Object.keys(tools.sheets), `${stone.id}: ${material}: ${sheet}`).toContain(sheet);
          const picture = readFileSync(resolve(folder, sheet));
          expect(picture.length, `${stone.id}: ${material}: ${sheet}`).toBe(tools.sheets[sheet].bytes);
          expect(sha(picture), `${stone.id}: ${material}: ${sheet}`).toBe(tools.sheets[sheet].sha256);
          held.add(sheet);
        }
      }
      // Its box: what ./things.json says of the file is what the file's own points say.
      const points = pointsOf(bytes);
      const box = thingBox(thing);
      expect(points.length, `${stone.id}: ${path}`).toBeGreaterThan(0);
      for (const axis of [0, 1, 2]) {
        expect(box.min[axis], `${stone.id}: ${path}: the least of axis ${axis}`).toBeCloseTo(Math.min(...points.map((p) => p[axis])), 5);
        expect(box.max[axis], `${stone.id}: ${path}: the most of axis ${axis}`).toBeCloseTo(Math.max(...points.map((p) => p[axis])), 5);
      }
    }
    expect(held.size).toBeGreaterThan(0);
  });
});

describe('the four route models carry their own substitute for a failed file', () => {
  const ids = ['machete', 'lantern', 'disc', 'idol'];
  const parts = ids.map(partOf);

  function checked(w: Walk, slot: ReturnType<typeof placed>) {
    const before = JSON.stringify([slot, w.state]);
    const list = drawing.draw(slot, 0, w.world);
    const first = JSON.stringify(list);
    expect(JSON.stringify(drawing.draw(slot, 0, w.world))).toBe(first);
    expect(JSON.stringify([slot, w.state])).toBe(before);
    expect(faultsOf(list, units)).toEqual([]);
    for (const item of list) {
      if (item.is === 'model' && !parts.includes(item.part)) expect(item.failedStandIn, item.part).toBeUndefined();
    }
    for (const id of ids) {
      const part = partOf(id);
      const posed = slot.things[id]?.pose;
      const models = modelsOf(list, part);
      expect(list.filter((t) => t.is === 'standin' && t.part === part)).toEqual([]);
      expect(models, id).toHaveLength(posed ? 1 : 0);
      if (!posed) continue;
      const [model] = models;
      expect(model).toMatchObject({ unit: HANDS, standIn: false });
      expect(model.failedStandIn).toMatchObject({ is: 'standin', standIn: true, part, unit: model.unit });
      expect(model.failedStandIn?.piece).toBe(model.piece);
    }
    return list;
  }

  it('keeps a single demanded model per pose, none without one, and leaves other files alone', () => {
    const w = new Walk();
    const list = checked(w, w.hands);
    for (const part of [...parts, ...['main', 'other', 'postHook'].map(partOf)]) expect(modelsOf(list, part), part).toHaveLength(1);
    for (const stone of w.hands.stones?.stones ?? []) expect(list.some((t) => t.is === 'model' && t.piece === stone.id)).toBe(true);
    for (const id of ids) {
      const tool = w.world.table.tools.find((t) => t.id === id)!;
      const gone = placed(w, tool, 'lost');
      expect(gone.things[id]?.pose ?? null, id).toBeNull();
      checked(w, gone);
    }
    for (const [kind, extra] of [['blade', 'sheath'], ['light', 'beltHook']] as const) {
      expect(modelsOf(checked(w, placed(w, toolOf(w, kind), 'rides')), partOf(extra))).toHaveLength(1);
    }
  });

  it('fits all eight corners of each file in its final frame, including the blade lying flat', () => {
    const w = new Walk();
    for (const kind of ['blade', 'light'] as const) for (const place of ['found', 'hand', 'down'] as const) {
      const tool = toolOf(w, kind);
      const walker = w.state.walker;
      const other = { ...walker.hands.other, q: quatOfYaw(37) };
      const slot = kind === 'light' && place === 'hand'
        ? settle(w.world, w.hands, { ...walker, hands: { ...walker.hands, other } },
          { ...w.table, tools: { ...w.table.tools, [tool.id]: place } }, true)
        : placed(w, tool, place);
      const [model] = modelsOf(checked(w, slot), partOf(tool.id));
      if (kind === 'light' && place === 'hand') expect(Math.abs(turnedBy([0, 0, -1], model.pose.q)[0])).toBeGreaterThan(0);
      const box = model.failedStandIn!;
      expect(box.shape.kind).toBe('box');
      if (box.shape.kind !== 'box') throw new Error(tool.id);
      expect(box.pose.q).toEqual(model.pose.q);
      const [x, y, z] = box.shape.size;
      const corners = cornersAt(kind, model.pose);
      let i = 0;
      for (const a of [-x / 2, x / 2]) for (const b of [-y / 2, y / 2]) for (const c of [-z / 2, z / 2]) {
        const corner = plus(box.pose.p, turnedBy([a, b, c], box.pose.q));
        for (const axis of [0, 1, 2]) expect(corner[axis]).toBeCloseTo(corners[i][axis], 9);
        i += 1;
      }
    }
  });

  it('uses layout sizes at the final pose, including the tip and roll over unequal hands', () => {
    const w = new Walk();
    const walker = w.state.walker;
    const main = { ...walker.hands.main, p: plus(walker.hands.main.p, [0, buildOf(w.world).handSizeM[1], 0]) };
    for (const id of ['disc', 'idol']) for (const place of ['found', 'hand'] as const) {
      const tool = w.world.table.tools.find((t) => t.id === id)!;
      const slot = settle(w.world, w.hands, { ...walker, hands: { ...walker.hands, main } },
        { ...w.table, tools: { ...w.table.tools, [id]: place } }, true);
      const [model] = modelsOf(checked(w, slot), partOf(id));
      const size = sizeOf(w.world, tool);
      const shape = id === 'disc' ? { kind: 'cylinder', axis: 'y', size } : { kind: 'box', size };
      expect(model.failedStandIn!.shape).toEqual(shape);
      expect(model.failedStandIn!.pose).toEqual(model.pose);
      if (id === 'disc' && place === 'hand') {
        expect(handsHolding(slot, id)).toHaveLength(2);
        expect(turnedBy([0, 0, -1], model.pose.q)[1]).toBeGreaterThan(0);
        expect(Math.abs(turnedBy([1, 0, 0], model.pose.q)[1])).toBeGreaterThan(0);
        expect(model.pose.p).not.toEqual(slot.things[id].pose!.p);
      } else expect(model.pose).toEqual(slot.things[id].pose);
    }
  });
});
