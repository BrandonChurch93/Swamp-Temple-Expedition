// The sample causeway head (src/scenes/causeway/sample/): the model's file against its record, the layout's
// box and the form agreed for a model; its place from world/layout.json; the data file of its numbers; and
// that no file of this branch imports Blender's module. Each guard is shown to fail on a broken copy.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT, sources, world } from '../../../../tests/scenes/checks.ts';
import { cutToPaths, gatherConfigPaths, pathsForFolders } from '../../../build/page-cut.ts';
import { readRawConfig } from '../../../core/config-facts.ts';
import { areaOf } from '../../area.ts';
import { UNIT } from '../system.ts';
import { GROUND_KINDS } from '../../../walk/steps.ts';
import { blenderFaults, dataFaults, grainFaults, rootEaseFaults, rootEndFaults, rootUprightFaults, rootDiveKeepFaults, rootFootReachFaults, plinthsDue, rootFootFaults, rootSkinFaults, eyeFaults, type EyeSaid, windowMossOf, clearFaceFaults, type FaceWindow, rootsOverFaults, noseOf, noseFaults, rootReachFaults, type RootsSaid, toneFaults, toneUnevenFaults, toneSaidFaults, flakeFaults, type FlakesSaid, pointCountFaults, groundText, unseenFaults, type UnseenRecord, mapSidesOf, modelFaults, placeFaults, readGlb, rowsOf, sheetFaults, tierFaults, walkedGround, writeGlb, type Glb, type HeadData, type ModelLimits, type ModelRecord, type TierRecord } from './checks.ts';
import { filesFaults, fullTier, headRecord, headTable, otherHeadSolids, sampleHead, sampleHeadKeys, sampleHeadSolid, tierNames } from './head.ts';
import { faceLooks, faceMiddle, headViewCandidate, headViewWords, squarest, standingPlaces } from './head-view.ts';
import { closeWorkingCamera, heightOfView, nearestOnPath, sideThePathPasses } from './working-frame.ts';

const HERE = resolve(__dirname);
const BAKE = join(ROOT, 'pipeline', 'blender', UNIT, 'sample');
const keys = sampleHeadKeys(sources);
const TIERS = tierNames(sources);
const FULL = fullTier(sources);
const data = { ...JSON.parse(readFileSync(join(BAKE, 'head.json'), 'utf8')), modelFile: keys.file } as HeadData & { materials: { stone: string; fallenStone: string; roots: string; plant: string }; attributes: { along: string; tone: string } };
const numberOf = (name: string): number => data.numbers[name].v as number;
const heightOf = (name: string): number => (data.measured[name] as { v: number }).v;
const HEIGHTS = ['bandTopZ', 'bandBottomZ', 'browEdgeZ', 'noseBaseZ', 'mouthZ', 'underLipZ'] as const;

const BODY = (sources.config.walk as { bodyWidthM: number }).bodyWidthM;

const record: ModelRecord = headRecord(sources);
const solid = sampleHeadSolid(sources);
const bytes = new Uint8Array(readFileSync(join(ROOT, record.file)));
const sha = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex');
const limits: ModelLimits = {
  hostedFileMaxMb: (sources.config.repo as { hostedFileMaxMb: number }).hostedFileMaxMb,
  fitToleranceM: numberOf('fitToleranceM'),
  fillToleranceM: numberOf('fillToleranceM'),
  rootsReachM: data.numbers.rootsReachM.v as number[],
  walked: walkedGround(areaOf(sources, UNIT), BODY),
  materials: { stone: data.materials.stone, roots: data.materials.roots, plant: data.materials.plant },
  plantFootM: data.numbers.fernFootReachM.v as [number, number],
  plantLeanMost: numberOf('fernLeanMost'),
  noseBetween: [heightOf('noseBaseZ'), heightOf('browEdgeZ')],
  noAreaM: numberOf('meshNoAreaM'),
};
const faultsOf = (b: Uint8Array, r: ModelRecord = record, l: ModelLimits = limits): string[] => modelFaults(b, sha(b), r, solid, l);

/** A copy of the model with its table or its numbers changed by `change`, put together again. */
function broken(change: (glb: Glb) => void): Uint8Array {
  const glb = readGlb(bytes);
  const copy: Glb = { json: JSON.parse(JSON.stringify(glb.json)) as Glb['json'], bin: new Uint8Array(glb.bin) };
  change(copy);
  return writeGlb(copy);
}
/** The mesh of a material in a copy: its primitive. */
function primOf(glb: Glb, material: string) {
  for (const mesh of glb.json.meshes ?? []) for (const prim of mesh.primitives) if (glb.json.materials?.[prim.material ?? -1]?.name === material) return prim;
  throw new Error(`no mesh of ${material}`);
}
/** Every float of one accessor of a copy, changed in place. */
function changeRows(glb: Glb, index: number, change: (row: number[]) => number[]): void {
  const a = glb.json.accessors![index];
  const bv = glb.json.bufferViews![a.bufferView];
  const width = rowsOf(glb, index)[0].length;
  const view = new DataView(glb.bin.buffer, glb.bin.byteOffset, glb.bin.byteLength);
  const start = (bv.byteOffset ?? 0) + (a.byteOffset ?? 0);
  // floats, or parts of one kept as whole numbers of two bytes or of one (the point colour of the made file)
  const size = a.componentType === 5126 ? 4 : a.componentType === 5123 ? 2 : 1;
  const stride = bv.byteStride ?? width * size;
  const get = (p: number): number => (size === 4 ? view.getFloat32(p, true) : size === 2 ? view.getUint16(p, true) / 65535 : view.getUint8(p) / 255);
  const set = (p: number, v: number): void => {
    if (size === 4) view.setFloat32(p, v, true);
    else if (size === 2) view.setUint16(p, Math.round(Math.min(Math.max(v, 0), 1) * 65535), true);
    else view.setUint8(p, Math.round(Math.min(Math.max(v, 0), 1) * 255));
  };
  for (let i = 0; i < a.count; i += 1) {
    const row = Array.from({ length: width }, (_, k) => get(start + i * stride + k * size));
    change(row).forEach((v, k) => set(start + i * stride + k * size, v));
  }
}
const has = (faults: string[], pattern: RegExp): boolean => faults.some((f) => pattern.test(f));

describe('the sample causeway head: its model', () => {
  it('is the file of its record, in the agreed form, inside the layout\'s box, face to +z, skin outward', () => {
    expect(faultsOf(bytes)).toEqual([]);
  });

  it('is told from a copy with another length, another sha256, or over the size the site ships', () => {
    expect(has(faultsOf(bytes, { ...record, bytes: record.bytes + 1 }), /bytes, its record/)).toBe(true);
    expect(has(modelFaults(bytes, sha(bytes.subarray(1)), record, solid, limits), /sha256/)).toBe(true);
    expect(has(faultsOf(bytes, record, { ...limits, hostedFileMaxMb: record.bytes / 1024 / 1024 / 2 }), /hostedFileMaxMb/)).toBe(true);
    expect(has(faultsOf(bytes.subarray(4)), /not a \.glb/)).toBe(true);
  });

  it('is told from a copy that uses what the page does not read', () => {
    for (const ext of ['KHR_draco_mesh_compression', 'EXT_meshopt_compression', 'KHR_texture_basisu']) {
      expect(has(faultsOf(broken((g) => { g.json.extensionsUsed = [...(g.json.extensionsUsed ?? []), ext]; })), /does not read/)).toBe(true);
    }
    expect(has(faultsOf(broken((g) => { g.json.skins = [{}]; })), /skeleton/)).toBe(true);
    expect(has(faultsOf(broken((g) => { g.json.images![0].uri = 'beside.png'; })), /outside the file/)).toBe(true);
    expect(has(faultsOf(broken((g) => { g.json.images![0].mimeType = 'image/ktx2'; })), /of the kind/)).toBe(true);
  });

  it('is told from a copy with a wrong material name, a missing mesh, a missing attribute or no normal map', () => {
    const { stone, roots } = limits.materials;
    expect(has(faultsOf(broken((g) => { g.json.materials!.find((m) => m.name === stone)!.name = 'Stone 01'; })), /lower case with hyphens/)).toBe(true);
    expect(has(faultsOf(broken((g) => { g.json.materials!.find((m) => m.name === roots)!.name = 'some-other-bark'; })), /has no mesh of the material/)).toBe(true);
    for (const key of ['NORMAL', 'TEXCOORD_0', 'COLOR_0']) {
      expect(has(faultsOf(broken((g) => { delete primOf(g, stone).attributes[key]; })), new RegExp(`has no .*${key}`))).toBe(true);
    }
    // no mesh carries TANGENT (the page draws the normal sheets without it): a copy with it put back on the stone or on the roots is told
    expect(has(faultsOf(bytes), /TANGENT/)).toBe(false);
    for (const name of [stone, roots]) {
      const told = faultsOf(broken((g) => { primOf(g, name).attributes.TANGENT = primOf(g, name).attributes.NORMAL; }));
      expect(told.filter((f) => /carries TANGENT/.test(f) && f.includes(name)).length).toBe(1);
    }
    for (const name of [stone, roots]) {
      const told = faultsOf(broken((g) => { delete g.json.materials!.find((m) => m.name === name)!.normalTexture; }));
      expect(told.filter((f) => /no normal map/.test(f) && f.includes(name)).length).toBe(1);
    }
    expect(has(faultsOf(bytes, { ...record, meshes: record.meshes.map((m) => ({ ...m, triangles: m.triangles + 1 })) }), /triangles, its record/)).toBe(true);
  });

  it('holds its maps inside at the side its record says, and is told from a record of another side', () => {
    const sides = mapSidesOf(readGlb(bytes));
    expect(sides.length).toBe(2);
    const said = headRecord(sources).mapSize;
    for (const side of sides) expect(side).toEqual([said, said]);
    expect(said).toBe(keys.mapSide[FULL]);
    expect(has(faultsOf(bytes, { ...record, mapSize: said + 1 }), /px, its record says/)).toBe(true);
    for (const t of TIERS) {
      const r = headRecord(sources, t);
      for (const side of mapSidesOf(readGlb(new Uint8Array(readFileSync(join(ROOT, r.file)))))) expect(side, t).toEqual([keys.mapSide[t], keys.mapSide[t]]);
    }
  });

  it('has its ferns: each clump at its foot on the skin, every leaf with a back, and is told from a copy without', () => {
    const { plant } = limits.materials;
    expect((record.plantFeet ?? []).length).toBeGreaterThan(0);
    expect(record.meshes.some((m) => m.material === plant && m.triangles > 0)).toBe(true);
    // the ferns gone, or under another name
    expect(has(faultsOf(broken((g) => { g.json.materials!.find((m) => m.name === plant)!.name = 'some-other-leaf'; })), new RegExp(`has no mesh of the material "${plant}"`))).toBe(true);
    // the ferns moved off their feet
    expect(has(faultsOf(broken((g) => changeRows(g, primOf(g, plant).attributes.POSITION, (p) => [p[0] + 0.5, p[1], p[2]]))), /fern 0 begins .* m from its foot/)).toBe(true);
    // a foot written into the air
    expect(has(faultsOf(bytes, { ...record, plantFeet: record.plantFeet!.map((f) => [f[0] + 0.5, f[1], f[2]]) }), /grows from the air/)).toBe(true);
    expect(has(faultsOf(bytes, { ...record, plantFeet: [] }), /names no foot of a fern/)).toBe(true);
    // the material two-sided in the file
    expect(has(faultsOf(broken((g) => { g.json.materials!.find((m) => m.name === plant)!.doubleSided = true; })), /two-sided in the file/)).toBe(true);
    // the leaves without their backs: one triangle alone
    expect(has(faultsOf(broken((g) => { g.json.accessors![primOf(g, plant).indices!].count = 3; })), /not every leaf of .* has a back/)).toBe(true);
    // a leaf needs no tangent and no normal map; its place, its normal, its unwrap and its colour it needs
    expect(has(faultsOf(broken((g) => { delete primOf(g, plant).attributes.COLOR_0; })), /has no COLOR_0/)).toBe(true);
  });

  it("tells the page which way the wood runs: a row a point on the roots at every tier, of length 1, in the skin; told from a copy without", () => {
    const { roots } = limits.materials;
    const row = data.attributes.along;
    const [unit, off] = [numberOf('grainRowUnitTolerance'), numberOf('grainRowOffSkinMost')];
    for (const t of TIERS) {
      const b = new Uint8Array(readFileSync(join(ROOT, headRecord(sources, t).file)));
      expect(grainFaults(b, roots, row, unit, off), t).toEqual([]);
    }
    const grain = (b: Uint8Array): string[] => grainFaults(b, roots, row, unit, off);
    // the row gone, or under another name
    expect(has(grain(broken((g) => { delete primOf(g, roots).attributes[row]; })), new RegExp(`has no ${row}`))).toBe(true);
    expect(has(grain(broken((g) => { const a = primOf(g, roots).attributes; a[`${row}_2`] = a[row]; delete a[row]; })), new RegExp(`has no ${row}`))).toBe(true);
    // rows of another length
    expect(has(grain(broken((g) => changeRows(g, primOf(g, roots).attributes[row], (r) => r.map((v) => v * 2)))), /are not of length 1/)).toBe(true);
    // rows that stand straight out of the skin: the normals handed in as the wood's run
    expect(has(grain(broken((g) => { const a = primOf(g, roots).attributes; a[row] = a.NORMAL; })), /out of the skin in the mean/)).toBe(true);
    // rows of another kind (the point colour, four parts a point), and a file with no roots
    expect(has(grain(broken((g) => { const a = primOf(g, roots).attributes; a[row] = a.COLOR_0; })), /not three floats a point/)).toBe(true);
    expect(has(grain(broken((g) => { g.json.materials!.find((m) => m.name === roots)!.name = 'some-other-bark'; })), /has no mesh of the material/)).toBe(true);
  });

  it('is told from a copy that is too large, too small, inside out, turned away or of one flat colour', () => {
    const { stone, roots } = limits.materials;
    const moved = (material: string, change: (row: number[]) => number[]) => faultsOf(broken((g) => changeRows(g, primOf(g, material).attributes.POSITION, change)));
    expect(has(moved(stone, (p) => p.map((v) => v * 1.2)), /stands out of the layout's box/)).toBe(true);
    expect(has(moved(stone, (p) => p.map((v) => v * 0.8)), /does not fill the layout's box/)).toBe(true);
    expect(has(moved(roots, (p) => p.map((v) => v * 1.5)), /stands out of the reach of the roots/)).toBe(true);
    expect(has(moved(stone, (p) => [-p[0], p[1], -p[2]]), /\+z is not the face/)).toBe(true);
    expect(has(faultsOf(broken((g) => changeRows(g, primOf(g, stone).attributes.NORMAL, (n) => n.map((v) => -v)))), /normals of the stone point outward/)).toBe(true);
    // a triangle of no area: the second corner of the first triangle of the roots set on its first corner
    const flat = broken((g) => {
      const a = g.json.accessors![primOf(g, roots).indices!];
      const bv = g.json.bufferViews![a.bufferView];
      const size = a.componentType === 5125 ? 4 : a.componentType === 5123 ? 2 : 1;
      const start = g.bin.byteOffset + (bv.byteOffset ?? 0) + (a.byteOffset ?? 0);
      new Uint8Array(g.bin.buffer).copyWithin(start + size, start, start + size);
    });
    expect(has(faultsOf(flat), /1 triangles of the mesh of .* have no area/)).toBe(true);
    // the point colour, whichever kind of number the file keeps it in: moss gone flat, the stains gone flat, alpha under one
    const coloured = (change: (c: number[]) => number[]) => faultsOf(broken((g) => changeRows(g, primOf(g, stone).attributes.COLOR_0, change)));
    expect(has(coloured((c) => [0.5, ...c.slice(1)]), /red \(moss\) of the stone is one flat number/)).toBe(true);
    expect(has(coloured((c) => [c[0], 0.03, ...c.slice(2)]), /green \(wet\) of the stone is one flat number/)).toBe(true);
    const colour = readGlb(bytes).json.accessors![primOf(readGlb(bytes), stone).attributes.COLOR_0];
    if (colour.type === 'VEC4') expect(has(coloured((c) => [c[0], c[1], c[2], 0.5]), /alpha of .* is not one/)).toBe(true);
    if (colour.componentType === 5126) expect(has(coloured((c) => [c[0], 2, ...c.slice(2)]), /green \(wet\).*leaves 0 to 1/)).toBe(true);
  });
});

describe("the sample causeway head: the walker's path", () => {
  it('finds the ground the walker walks in the area from the layout: the way and its steps, not the platform the head stands on', () => {
    const area = areaOf(sources, UNIT);
    expect(limits.walked.length).toBeGreaterThan(0);
    const foot = [solid.centre[0], solid.centre[2]];
    expect(limits.walked.some((b) => foot[0] > b.x[0] && foot[0] < b.x[1] && foot[1] > b.z[0] && foot[1] < b.z[1])).toBe(false);
    // where the walker passes nearest the head he stands on walked ground
    const far = (q: { p: number[] }): number => Math.hypot(q.p[0] - foot[0], q.p[2] - foot[1]);
    const { p } = area.path.reduce((a, b) => (far(b) < far(a) ? b : a));
    expect(limits.walked.some((b) => p[0] >= b.x[0] && p[0] <= b.x[1] && p[2] >= b.z[0] && p[2] <= b.z[1])).toBe(true);
    // a broken copy: a layout whose path runs high over everything walks on nothing
    const tall = area.solids.reduce((m, q) => Math.max(m, q.centre[1] + (q.size?.[1] ?? 0)), 0);
    expect(walkedGround({ ...area, path: area.path.map((q) => ({ p: [q.p[0], q.p[1] + 2 * tall + 1, q.p[2]] })) }, BODY)).toEqual([]);
  });

  it('keeps the trunk and the roots off it, and is told from a copy whose roots lie over the way', () => {
    const { roots } = limits.materials;
    expect(has(faultsOf(bytes), /walker's path/)).toBe(false);
    const way = limits.walked[0];
    const dx = (way.x[0] + way.x[1]) / 2 - solid.centre[0];
    const dz = (way.z[0] + way.z[1]) / 2 - solid.centre[2];
    const moved = faultsOf(broken((g) => changeRows(g, primOf(g, roots).attributes.POSITION, (p) => [p[0] + dx, p[1], p[2] + dz])));
    expect(has(moved, /stand over the walker's path/)).toBe(true);
  });
});

describe('the sample causeway head: the camera of its close working frame', () => {
  const area = areaOf(sources, UNIT);
  const { eyeHeightM } = sources.config.walk as { eyeHeightM: number };
  const { captureFovDegrees: wide, sceneStill } = sources.config.formats;
  const [W, H] = [sceneStill.width ?? 0, sceneStill.height ?? 0];

  it("stands at the walker's eye height on walked ground, where the path passes nearest the head, and looks at the head", () => {
    const camera = closeWorkingCamera(sources, W, H);
    const [x, , z] = camera.p;
    expect(limits.walked.some((b) => x >= b.x[0] && x <= b.x[1] && z >= b.z[0] && z <= b.z[1])).toBe(true);
    const from = (p: number[]): number => Math.hypot(p[0] - solid.centre[0], p[2] - solid.centre[2]);
    for (const q of area.path) expect(from(camera.p)).toBeLessThanOrEqual(from(q.p));
    expect(camera.p[1]).toBeCloseTo(nearestOnPath(area.path, solid.centre[0], solid.centre[2])[1] + eyeHeightM, 9);
    expect(camera.lookAt).toEqual(solid.centre);
    // as wide as the walker's own view, as high as the frame's shape makes it: a square frame is as high as wide
    expect(camera.vfovDeg).toBeCloseTo(heightOfView(wide, W, H), 9);
    expect(camera.vfovDeg).toBeLessThan(wide);
    expect(heightOfView(wide, H, H)).toBeCloseTo(wide, 9);
    expect(() => heightOfView(wide, 0, H)).toThrow(/needs a width/);
    expect(camera.what).toMatch(/working frame, no judged view/);
  });

  it('follows the layout and the config: another path, another eye height, another camera; no path, no camera', () => {
    const camera = closeWorkingCamera(sources, W, H);
    const other = (change: (a: typeof area) => typeof area, walk: Record<string, unknown> = {}): ReturnType<typeof closeWorkingCamera> =>
      closeWorkingCamera({ ...sources, config: { ...sources.config, walk: { ...(sources.config.walk as object), ...walk } }, layout: { ...sources.layout, areas: sources.layout.areas.map((a) => (a.id === area.id ? change(a) : a)) } } as typeof sources, W, H);
    const aside = other((a) => ({ ...a, path: a.path.map((q) => ({ p: [q.p[0] + 1, q.p[1], q.p[2]] })) }));
    expect(aside.p[0]).toBeCloseTo(camera.p[0] + 1, 9);
    expect(other((a) => a, { eyeHeightM: eyeHeightM + 0.5 }).p[1]).toBeCloseTo(camera.p[1] + 0.5, 9);
    expect(() => other((a) => ({ ...a, path: [] }))).toThrow(/no nearest point/);
    // a point between two points of a path is found, not only its ends
    expect(nearestOnPath([{ p: [0, 0, 0] }, { p: [0, 2, 10] }], 3, 5)).toEqual([0, 1, 5]);
  });

  it("spares in the bake the side of the head that the layout's path passes: what is thinned by its side (the roots, since run head.v89) is thinned on the far one first", () => {
    const [spared] = data.numbers.thinAway.v as number[];
    expect(sideThePathPasses(solid, area.path)).toBeCloseTo(spared, 9);
    // a head the layout turned, or one that stood across the path, would be thinned on the walker's side: told
    const half = sideThePathPasses({ centre: [0, 0, 0] }, [{ p: [0, 0, -1] }, { p: [0, 0, -2] }]);
    expect(sideThePathPasses({ ...solid, turn_y_deg: (solid.turn_y_deg ?? 0) + half }, area.path)).not.toBeCloseTo(spared, 9);
    const on = nearestOnPath(area.path, solid.centre[0], solid.centre[2]);
    const across = { ...solid, centre: [2 * on[0] - solid.centre[0], solid.centre[1], 2 * on[2] - solid.centre[2]] };
    expect(sideThePathPasses(across, [{ p: on }, { p: [on[0] + (solid.centre[2] - on[2]), on[1], on[2] + (on[0] - solid.centre[0])] }])).not.toBeCloseTo(spared, 9);
    // the four sides, each in the block's own space; a path through the middle passes none
    expect([[0, 1], [1, 0], [0, -1], [-1, 0]].map(([x, z]) => sideThePathPasses({ centre: [0, 0, 0] }, [{ p: [x, 0, z] }]) / half)).toEqual([0, 0.5, 1, 1.5]);
    expect(sideThePathPasses({ centre: [0, 0, 0], turn_y_deg: half / 2 }, [{ p: [1, 0, 0] }])).toBeCloseTo(0, 9);
    expect(() => sideThePathPasses({ centre: [1, 0, 1] }, [{ p: [1, 0, 1] }])).toThrow(/passes no side/);
  });
});

describe('the sample causeway head: a candidate for the camera of its close view', () => {
  const area = areaOf(sources, UNIT);
  const still = (sources.config.formats as unknown as { sceneStill: { width: number; height: number } }).sceneStill;
  const { eyeHeightM } = sources.config.walk as { eyeHeightM: number };
  const step = numberOf('viewLatticeStepM');
  const candidate = headViewCandidate(sources, still.width, still.height, step);
  const places = standingPlaces(area, BODY, step);

  it("follows the view's own words in the config: the one view of the unit whose look targets name the head's sheet, and its most distance", () => {
    const views = sources.config.views as unknown as Record<string, { unit: string; camera: string; lookTargets?: string[]; tier?: string }>;
    const words = headViewWords(sources);
    expect(candidate.view).toBe(words.view);
    expect(views[words.view].unit).toBe(UNIT);
    expect(views[words.view].tier).toBe(FULL);
    expect(views[words.view].camera).toContain(`no further than ${words.mostM} m`);
    expect(views[words.view].camera).toContain('walk.eyeHeightM');
    expect(candidate.mostM).toBe(words.mostM);
    // told from a config whose view says nothing of a distance, or that has no such view
    const without = (change: (v: { camera: string; lookTargets?: string[] }) => void) => {
      const copy = JSON.parse(JSON.stringify(sources.config)) as typeof sources.config;
      change((copy.views as unknown as Record<string, { camera: string; lookTargets?: string[] }>)[words.view]);
      return () => headViewWords({ ...sources, config: copy });
    };
    expect(without((v) => { v.camera = 'somewhere near the head'; })).toThrow(/name no most distance/);
    expect(without((v) => { v.lookTargets = []; })).toThrow(/0 views of the unit/);
  });

  it("stands at the walker's eye height on a thing of the layout his path runs over, his whole body on such ground, in front of the face and within the view's distance, looking at the middle of the face", () => {
    const under = area.solids.find((s) => s.name === candidate.standsOn)!;
    const size = under.size as number[];
    expect(candidate.floorY).toBeCloseTo(under.centre[1] + size[1] / 2, 9);
    expect(candidate.p[1]).toBeCloseTo(candidate.floorY + eyeHeightM, 9);
    expect(Math.abs(candidate.p[0] - under.centre[0])).toBeLessThanOrEqual(size[0] / 2 + 1e-9);
    expect(Math.abs(candidate.p[2] - under.centre[2])).toBeLessThanOrEqual(size[2] / 2 + 1e-9);
    // his body's four sides lie on walked ground: inside the plans widened by nothing
    const walked = walkedGround(area, 0);
    expect(walked.some((b) => b.name === candidate.standsOn)).toBe(true);
    for (const [dx, dz] of [[BODY / 2, 0], [-BODY / 2, 0], [0, BODY / 2], [0, -BODY / 2]]) {
      const [x, z] = [candidate.p[0] + dx, candidate.p[2] + dz];
      expect(walked.some((b) => x >= b.x[0] - 1e-9 && x <= b.x[1] + 1e-9 && z >= b.z[0] - 1e-9 && z <= b.z[1] + 1e-9)).toBe(true);
    }
    // the face: the middle of the block's own +z side, turned as the layout turns it
    const face = faceMiddle(solid);
    const size0 = solid.size as number[];
    expect(Math.hypot(face[0] - solid.centre[0], face[2] - solid.centre[2])).toBeCloseTo(size0[2] / 2, 9);
    expect(face[1]).toBe(solid.centre[1]);
    expect(candidate.lookAt).toEqual(face);
    const [lx, lz] = faceLooks(solid);
    const [dx, dy, dz] = [candidate.p[0] - face[0], candidate.p[1] - face[1], candidate.p[2] - face[2]];
    expect(dx * lx + dz * lz).toBeGreaterThan(0);
    expect(candidate.distanceM).toBeCloseTo(Math.hypot(dx, dy, dz), 9);
    expect(candidate.distanceM).toBeLessThanOrEqual(candidate.mostM);
    expect(candidate.offFrontDeg).toBeCloseTo((Math.atan2(Math.abs(dx * lz - dz * lx), dx * lx + dz * lz) * 180) / Math.PI, 9);
    expect(candidate.upDeg).toBeCloseTo((Math.asin(-dy / candidate.distanceM) * 180) / Math.PI, 9);
    expect(candidate.vfovDeg).toBeCloseTo(heightOfView((sources.config.formats as { captureFovDegrees: number }).captureFovDegrees, still.width, still.height), 9);
  });

  it('is the squarest of them: no place where the walker can stand within that distance looks at the face more squarely', () => {
    expect(places.length).toBeGreaterThan(0);
    const face = faceMiddle(solid);
    const [lx, lz] = faceLooks(solid);
    let within = 0;
    for (const place of places) {
      const [dx, dy, dz] = [place.x - face[0], place.floorY + eyeHeightM - face[1], place.z - face[2]];
      const ahead = dx * lx + dz * lz;
      if (!(ahead > 0) || Math.hypot(dx, dy, dz) > candidate.mostM) continue;
      within += 1;
      expect((Math.atan2(Math.abs(dx * lz - dz * lx), ahead) * 180) / Math.PI).toBeGreaterThanOrEqual(candidate.offFrontDeg - 1e-9);
    }
    expect(within).toBeGreaterThan(1);
    // no place on the head's own block, its plinth or the platform it stands on: the path runs over none of them
    for (const place of places) expect(Math.hypot(place.x - solid.centre[0], place.z - solid.centre[2])).toBeGreaterThan((solid.size as number[])[0] / 2);
  });

  it('follows the layout and the config: another turn of the head, another eye height, a shorter reach, another candidate; out of reach, none', () => {
    const at = (s: typeof solid, eye = eyeHeightM, most = candidate.mostM) => squarest(places, s, eye, most);
    const same = at(solid)!;
    expect([same.x, same.floorY + eyeHeightM, same.z]).toEqual(candidate.p);
    // the head turned half round looks away from every place that was in front of it
    const half = sideThePathPasses({ centre: [0, 0, 0] }, [{ p: [0, 0, -1] }, { p: [0, 0, -2] }]);
    const turnedHead = at({ ...solid, turn_y_deg: (solid.turn_y_deg ?? 0) + half });
    expect(turnedHead === undefined || turnedHead.x !== same.x || turnedHead.z !== same.z).toBe(true);
    // the eye higher or lower: another distance to the same face
    expect(at(solid, eyeHeightM + 0.1)!.distanceM).not.toBeCloseTo(same.distanceM, 6);
    // a shorter reach than the nearest place: none; a reach just under the candidate's: a less square place
    const nearest = Math.min(...places.map((p) => Math.hypot(p.x - faceMiddle(solid)[0], p.floorY + eyeHeightM - faceMiddle(solid)[1], p.z - faceMiddle(solid)[2])));
    expect(at(solid, eyeHeightM, nearest / 2)).toBeUndefined();
    const shorter = at(solid, eyeHeightM, same.distanceM - 1e-6);
    expect(shorter === undefined || shorter.offFrontDeg > same.offFrontDeg).toBe(true);
    // a head set square before a place: the angle is 0 there
    const before = places[0];
    const square = squarest([before], { ...solid, centre: [before.x, before.floorY + eyeHeightM, before.z - 2], turn_y_deg: 0 }, eyeHeightM, 5)!;
    expect(square.offFrontDeg).toBeCloseTo(0, 9);
    expect(square.distanceM).toBeCloseTo(2 - (solid.size as number[])[2] / 2, 9);
    expect(() => standingPlaces(area, BODY, 0)).toThrow(/step above zero/);
    // an area whose path runs over nothing has no standing place
    expect(standingPlaces({ ...area, path: area.path.map((q) => ({ ...q, p: [q.p[0], q.p[1] + 50, q.p[2]] })) }, BODY, step)).toEqual([]);
  });
});

describe('the sample causeway head: its place', () => {
  it('stands as a built model on the foot of the layout\'s thing, turned as the layout turns it, under the unit\'s part id', () => {
    expect(placeFaults(sampleHead(sources), solid, UNIT, record.file)).toEqual([]);
  });

  it('is told from a thing moved, turned, renamed or handed in as a stand-in', () => {
    const thing = sampleHead(sources);
    const p = thing.pose.p;
    expect(has(placeFaults({ ...thing, pose: { ...thing.pose, p: [p[0], p[1] + 0.01, p[2]] } }, solid, UNIT, record.file), /foot stands at/)).toBe(true);
    expect(has(placeFaults({ ...thing, pose: { ...thing.pose, q: [0, 1, 0, 0] } }, solid, UNIT, record.file), /not turned/)).toBe(true);
    expect(has(placeFaults({ ...thing, file: `${record.file}.other` }, solid, UNIT, record.file), /does not name the file/)).toBe(true);
    expect(has(placeFaults({ ...thing, unit: 'elsewhere' }, solid, UNIT, record.file), /not a part of the unit/)).toBe(true);
    expect(has(placeFaults({ ...thing, standIn: true } as unknown as typeof thing, solid, UNIT, record.file), /not a built model/)).toBe(true);
  });

  it('follows the layout: the same head on another thing of the layout stands on that thing', () => {
    const other = { ...solid, centre: [solid.centre[0] + 1, solid.centre[1], solid.centre[2]] };
    expect(has(placeFaults(sampleHead(sources), other, UNIT, record.file), /foot stands at/)).toBe(true);
  });
});

describe('the sample causeway head: a file for each tier', () => {
  const copy = (): { tiers: Record<string, TierRecord | undefined> } => JSON.parse(JSON.stringify(headTable)) as { tiers: Record<string, TierRecord> };
  const lighter = TIERS.filter((t) => t !== FULL);
  const split = { roots: data.materials.roots, plant: data.materials.plant, leastShare: (data.numbers.lighterRootShare.v as number[])[1] };

  it('has the table the config names, with a record a tier: the config\'s thing, the config\'s file, counts and map sides', () => {
    expect(JSON.parse(readFileSync(join(ROOT, keys.models), 'utf8'))).toEqual(headTable);
    // the look reads the same table from the folder of the files for the sheets of a material: none is named for the files of every tier alike
    expect(dirname(keys.models)).toBe(dirname(keys.file));
    expect(headTable.maps).toEqual({});
    expect(lighter.length).toBeGreaterThan(0);
    expect(tierFaults(headTable, keys, TIERS, FULL, split)).toEqual([]);
  });

  it("gives each lighter tier a split of its own: its roots hold their share of the tier whatever the heaviest tier's split is; told from a table whose roots were thinned for the stone", () => {
    expect(split.leastShare).toBeGreaterThan(0);
    expect(split.leastShare).toBeLessThanOrEqual((data.numbers.lighterRootShare.v as number[])[0]);
    for (const t of lighter) {
      const table = copy();
      const rows = table.tiers[t]!.meshes;
      const wood = rows.find((m) => m.material === split.roots)!;
      const rock = rows.find((m) => m.material === data.materials.stone)!;
      const least = Math.round((keys.triangles[t] - rows.find((m) => m.material === split.plant)!.triangles) * split.leastShare);
      expect(wood.triangles, t).toBeGreaterThanOrEqual(least);
      // the same tier with as many triangles, its roots just under their share and the stone given the rest: told, and only for that tier
      rock.triangles += wood.triangles - (least - 1);
      wood.triangles = least - 1;
      const told = tierFaults(table, keys, TIERS, FULL, split);
      expect(told.filter((f) => /under their share/.test(f)), t).toEqual([expect.stringContaining(`"${t}"`)]);
      // the heaviest tier's split binds no lighter tier: with the heaviest tier's roots at any count the lighter tiers still hold
      const other = copy();
      other.tiers[FULL]!.meshes.find((m) => m.material === split.roots)!.triangles += 1;
      expect(has(tierFaults(other, keys, TIERS, FULL, split), /under their share/), t).toBe(false);
    }
  });

  it("lays the sample head's roots in long curves, the thick ones thicker, as the data has it (take 22): the record of every tier says the data's rootEase and rootThickFrom and its lines, and an other head that says how its roots were laid says the easing it keeps; told from a record that is silent, from one eased otherwise, from one thickened otherwise, from one without a line, from data that would lay a thick root thinner, and (take 23) from a record that is silent on the turn above an open place or says another", () => {
    const list = (name: string): number[] => data.numbers[name].v as number[];
    const [ease, thick] = [list('rootEase'), list('rootThickFrom')];
    const said = (): Record<string, { roots?: RootsSaid }> => JSON.parse(JSON.stringify(Object.fromEntries(TIERS.map((t) => [t, headTable.tiers[t]])))) as Record<string, { roots?: RootsSaid }>;
    const lead = data.numbers.rootOpenLead.v as number;
    const leadOfOthers = data.numbers.variantRootOpenLead.v as number;
    const faultsOfRoots = (records = said(), e = ease, k = thick, l = lead): string[] => rootEaseFaults(records, e, k, true, l);
    expect(faultsOfRoots()).toEqual([]);
    // the take's own numbers: a line eased more often than the thickness, lifted back onto the skin, the thick roots thicker
    expect(ease[0]).toBeGreaterThan(ease[1]);
    expect(ease[2]).toBeGreaterThan(0);
    expect(thick[1]).toBeGreaterThan(1);
    let c = said();
    delete c[TIERS[0]].roots;
    expect(has(faultsOfRoots(c), /does not say how its roots were laid/)).toBe(true);
    c = said();
    c[TIERS[0]].roots!.ease = list('variantRootEase');
    expect(has(faultsOfRoots(c), /its roots were eased by/)).toBe(true);
    c = said();
    c[TIERS[0]].roots!.thickFrom = list('variantRootThickFrom');
    expect(has(faultsOfRoots(c), /its thick roots were laid by/)).toBe(true);
    c = said();
    c[TIERS[0]].roots!.lines = 0;
    expect(has(faultsOfRoots(c), /0 lines of roots/)).toBe(true);
    expect(has(faultsOfRoots(said(), ease, [thick[0], 0.9]), /would lay a thick root thinner/)).toBe(true);
    expect(has(faultsOfRoots(said(), [ease[0], ease[1], -0.01]), /is not three numbers of 0 or more/)).toBe(true);
    // take 23: a root is turned aside from above a place the roots leave open; told from a record that is silent on it, from one turned otherwise, and from data that is no share
    expect(lead).toBeGreaterThan(0);
    c = said();
    delete c[TIERS[0]].roots!.openLead;
    expect(has(faultsOfRoots(c), /were turned aside over undefined/)).toBe(true);
    c = said();
    c[TIERS[0]].roots!.openLead = leadOfOthers;
    expect(has(faultsOfRoots(c), /were turned aside over/)).toBe(true);
    expect(has(faultsOfRoots(said(), ease, thick, 1), /is no share of the head's height/)).toBe(true);
    expect(has(faultsOfRoots(said(), ease, thick, -0.1), /is no share of the head's height/)).toBe(true);
    // the other heads keep the easing they were baked with: none that says how its roots were laid says another, and none is thickened
    const others = Object.fromEntries(Object.entries({ ...(headTable.others ?? {}), ...((headTable as unknown as { fallen?: Record<string, { tiers: Record<string, unknown> }> }).fallen ?? {}) })
      .flatMap(([name, row]) => Object.entries(row.tiers).map(([t, r]) => [`${name}, ${t}`, r as { roots?: RootsSaid }])));
    expect(Object.keys(others).length).toBeGreaterThan(0);
    expect(rootEaseFaults(others, list('variantRootEase'), list('variantRootThickFrom'), false, leadOfOthers)).toEqual([]);
    expect(leadOfOthers).toBe(0);
    // what the other heads keep of the lists as they were baked (variantRootLists): each entry names a place of its list where the sample head has another entry now; one that keeps what the sample head has keeps nothing
    const kept = data.numbers.variantRootLists.v as unknown as Record<string, Record<string, unknown>>;
    const keptFaults = (of: Record<string, Record<string, unknown>>): string[] => Object.entries(of).flatMap(([listName, rows]) => Object.entries(rows).flatMap(([at, row]) => {
      const now = (data.numbers[listName]?.v as unknown as unknown[] | undefined)?.[Number(at)];
      if (now === undefined) return [`${listName} has no entry ${at}`];
      return JSON.stringify(now) === JSON.stringify(row) ? [`${listName}, entry ${at}: kept for the other heads as the sample head has it`] : [];
    }));
    expect(Object.keys(kept).length).toBeGreaterThan(0);
    expect(keptFaults(kept)).toEqual([]);
    expect(has(keptFaults({ roots: { '1': (data.numbers.roots.v as unknown as unknown[])[1] } }), /kept for the other heads as the sample head has it/)).toBe(true);
    expect(has(keptFaults({ roots: { '999': [0] } }), /has no entry 999/)).toBe(true);
    // and of whole numbers (variantKept, take 39): each names a number of the data that the sample head has changed since; one that keeps what the sample head has keeps nothing
    const keptWhole = (data.numbers as unknown as Record<string, { v: unknown }>).variantKept.v as Record<string, unknown>;
    const keptWholeFaults = (of: Record<string, unknown>): string[] => Object.entries(of).flatMap(([name, was]) => {
      const now = (data.numbers as unknown as Record<string, { v: unknown } | undefined>)[name]?.v;
      if (now === undefined) return [`the data has no number ${name}`];
      return JSON.stringify(now) === JSON.stringify(was) ? [`${name}: kept for the other heads as the sample head has it`] : [];
    });
    expect(Object.keys(keptWhole).length).toBeGreaterThan(0);
    expect(keptWholeFaults(keptWhole)).toEqual([]);
    expect(has(keptWholeFaults({ socketDepthM: data.numbers.socketDepthM.v }), /kept for the other heads as the sample head has it/)).toBe(true);
    expect(has(keptWholeFaults({ noSuchNumber: 1 }), /the data has no number noSuchNumber/)).toBe(true);
    expect(list('variantRootThickFrom')[1]).toBe(1);
    const told = JSON.parse(JSON.stringify(others)) as typeof others;
    told[Object.keys(told)[0]].roots = { lines: 1, ease, thickFrom: thick };
    expect(has(rootEaseFaults(told, list('variantRootEase'), list('variantRootThickFrom'), false, leadOfOthers), /its roots were eased by/)).toBe(true);
    // an other head whose record speaks of the turn says the others' own: told from one that says the sample head's
    told[Object.keys(told)[0]].roots = { lines: 1, ease: list('variantRootEase'), thickFrom: list('variantRootThickFrom'), openLead: lead };
    expect(has(rootEaseFaults(told, list('variantRootEase'), list('variantRootThickFrom'), false, leadOfOthers), /were turned aside over/)).toBe(true);
  });

  it("ends the feet of an upright head's roots where the plinth meets the platform (take 48; the deputy's picture note of 6:18 AM MT, Dec 8, 2026, on take 46 beside S04: the feet ran over the plinth's edge and down onto the sunlit paving and ended like long toes; they end in the joints, not on the open paving): the record of every tier of every upright head that bears roots says its feet as the data has them (rootFoot, rootGroundTaperM) and a longest run over the platform that ends where the data ends it, and in every such file no root stands further out of the plinth's box under the head's foot than the data's rootFootOutM; told from a record that is silent, from one laid by other numbers, from a run past the data's, from counts that are none, from a file whose root lies out on the paving, whose roots do not come down, without roots, and from data that is no run", () => {
    const list = (name: string): number[] => data.numbers[name].v as number[];
    const [at, taper, step, out] = [list('rootFoot'), numberOf('rootGroundTaperM'), numberOf('rootStepM'), numberOf('rootFootOutM')];
    type Said = { roots?: RootsSaid; file: string };
    // every upright head: the sample head's tiers and the other upright heads' (a head that bears no roots says none and is left alone)
    const heads: { key: string; name: string; record: Said }[] = [
      ...TIERS.map((t) => ({ key: `the sample head, ${t}`, name: solid.name, record: headTable.tiers[t] as unknown as Said })),
      ...Object.entries(headTable.others ?? {}).flatMap(([name, entry]) => Object.entries(entry.tiers).map(([t, r]) => ({ key: `${name}, ${t}`, name, record: r as unknown as Said }))),
    ];
    const upright = (): Record<string, Said> => JSON.parse(JSON.stringify(Object.fromEntries(heads.map((h) => [h.key, h.record])))) as Record<string, Said>;
    expect(rootEndFaults(upright(), at, taper, step)).toEqual([]);
    const bearing = heads.filter((h) => h.record.roots !== undefined);
    expect(bearing.length).toBeGreaterThan(TIERS.length);
    expect(new Set(bearing.map((h) => h.name)).size).toBeGreaterThan(1);
    // the take's own numbers: a run ends inside the room a foot has beside the plinth, and every upright head's feet are laid by the same numbers (no other head keeps its own)
    expect(at[0] + step).toBeLessThan(out);
    const keptWhole = Object.keys((data.numbers as unknown as Record<string, { v: Record<string, unknown> }>).variantKept.v);
    expect(keptWhole).not.toContain('rootFoot');
    expect(keptWhole).not.toContain('rootGroundTaperM');
    const first = bearing[0].key;
    const withFoot = (change: (f: NonNullable<RootsSaid['foot']>) => void): Record<string, Said> => {
      const c = upright();
      change(c[first].roots!.foot!);
      return c;
    };
    const c = upright();
    delete c[first].roots!.foot;
    expect(has(rootEndFaults(c, at, taper, step), /does not say how its roots' feet were laid/)).toBe(true);
    expect(has(rootEndFaults(withFoot((f) => { f.at[0] += 0.25; }), at, taper, step), /its roots' feet were laid by/)).toBe(true);
    expect(has(rootEndFaults(withFoot((f) => { f.groundTaperM *= 2; }), at, taper, step), /thin to their ends over/)).toBe(true);
    expect(has(rootEndFaults(withFoot((f) => { f.runMostM = at[0] + 2 * step; }), at, taper, step), /over the platform before it went in/)).toBe(true);
    expect(has(rootEndFaults(withFoot((f) => { f.onPlatform = 0.5; }), at, taper, step), /no whole count from 0 to its lines/)).toBe(true);
    expect(has(rootEndFaults(withFoot((f) => { f.onPlatform = 0; }), at, taper, step), /do not go together/)).toBe(true);
    expect(has(rootEndFaults(upright(), [-0.1, at[1]], taper, step), /does not begin with a run of 0 m or more/)).toBe(true);
    expect(has(rootEndFaults(upright(), at, 0, step), /no length over 0/)).toBe(true);
    expect(has(rootEndFaults(upright(), at, taper, 0), /is not over 0/)).toBe(true);
    // the files: under the head's foot stands its plinth (the thing of the layout it stands on); no root lies further out of that box than the room the data gives a foot
    const area = areaOf(sources, UNIT);
    const stands = plinthsDue(area.solids, solid.name);
    const halfOf = (name: string): [number, number] => {
      const head = area.solids.find((s) => s.name === name)!;
      const under = stands.find((s) => s.centre[0] === head.centre[0] && s.centre[2] === head.centre[2])!;
      return [under.size![0] / 2, under.size![2] / 2];
    };
    const roots = data.materials.roots;
    const files = new Map(bearing.map((h) => [h.record.file, h.name]));
    expect(files.size).toBeGreaterThanOrEqual(TIERS.length);
    for (const [file, name] of files) {
      const b = new Uint8Array(readFileSync(join(ROOT, file)));
      const half = halfOf(name);
      expect(rootFootReachFaults(b, roots, half, out), file).toEqual([]);
      // told from the same roots over a plinth narrower by that room: they lie out on the paving then
      expect(has(rootFootReachFaults(b, roots, [half[0] - out, half[1] - out], out), /lies on the open paving/), file).toBe(true);
    }
    // broken copies of the sample head's heaviest file: a root pushed out over the paving, the roots lifted off the plinth, a file without roots
    const half = halfOf(solid.name);
    expect(has(rootFootReachFaults(broken((g) => changeRows(g, primOf(g, roots).attributes.POSITION, (r) => (r[1] < 0 ? [r[0] * 1.5, r[1], r[2]] : r))), roots, half, out), /lies on the open paving/)).toBe(true);
    expect(has(rootFootReachFaults(broken((g) => changeRows(g, primOf(g, roots).attributes.POSITION, (r) => [r[0], Math.abs(r[1]), r[2]])), roots, half, out), /no root comes down the plinth/)).toBe(true);
    expect(has(rootFootReachFaults(broken((g) => { g.json.materials!.find((m) => m.name === roots)!.name = 'some-other-bark'; }), roots, half, out), /has no mesh of the material/)).toBe(true);
    expect(has(rootFootReachFaults(bytes, roots, half, 0), /is not over 0/)).toBe(true);
    expect(has(rootFootReachFaults(bytes, roots, [0, half[1]], out), /are not over 0/)).toBe(true);
  });

  it("takes a root of the sample head down a plinth's upright side with less swing aside than the other heads keep (take 49: straight down; since take 50 a third of the swing, each root a little aslant by its own chance; scratch trials T2 and T3 of Dec 8, 2026, by the bake's own lines: the old main root crossed the near left plinth's front slantwise and read from the camera of S04 as a thin stick leaning on it): the record of every tier of the sample head says the share of the foot's swing the data keeps there (rootFootUpright), every other upright head's record the share kept for it (variantKept; a record baked before the number stood names none and kept the whole swing); told from a sample record that says another share or none, from an other head's record that says the sample head's, and from data that is no share", () => {
    const kept = (data.numbers as unknown as Record<string, { v: Record<string, unknown> }>).variantKept.v;
    const [share, keptShare] = [numberOf('rootFootUpright'), kept.rootFootUpright as number];
    type Said = { roots?: RootsSaid };
    const copy = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
    const ofSample = (): Record<string, Said> => copy(Object.fromEntries(TIERS.map((t) => [`the sample head, ${t}`, headTable.tiers[t] as unknown as Said])));
    const ofOthers = (): Record<string, Said> => copy(Object.fromEntries(Object.entries(headTable.others ?? {}).flatMap(([name, entry]) => Object.entries(entry.tiers).map(([t, r]) => [`${name}, ${t}`, r as unknown as Said]))));
    expect(rootUprightFaults(ofSample(), ofOthers(), share, keptShare)).toEqual([]);
    // the take's own numbers: the sample head's roots keep less of the swing than the other heads', which keep what they were baked with
    expect(share).toBeLessThan(keptShare);
    expect(Object.values(ofSample()).filter((r) => r.roots?.foot !== undefined).length).toBe(TIERS.length);
    expect(Object.values(ofOthers()).filter((r) => r.roots?.foot !== undefined).length).toBeGreaterThan(0);
    const first = `the sample head, ${TIERS[0]}`;
    let c = ofSample();
    c[first].roots!.foot!.upright = keptShare;
    expect(has(rootUprightFaults(c, ofOthers(), share, keptShare), /of the foot's swing on the plinth's upright sides, the data has .* for the sample head/)).toBe(true);
    c = ofSample();
    delete c[first].roots!.foot!.upright;
    expect(has(rootUprightFaults(c, ofOthers(), share, keptShare), /for the sample head/)).toBe(true);
    const o = ofOthers();
    const bearing = Object.keys(o).find((k) => o[k].roots?.foot !== undefined)!;
    o[bearing].roots!.foot!.upright = share;
    expect(has(rootUprightFaults(ofSample(), o, share, keptShare), /for an other head/)).toBe(true);
    expect(has(rootUprightFaults(ofSample(), ofOthers(), 1.5, keptShare), /no share from 0 to 1/)).toBe(true);
    expect(has(rootUprightFaults(ofSample(), ofOthers(), share, -0.5), /for the other heads: no share from 0 to 1/)).toBe(true);
  });

  it("thins a root of the sample head to a point as it goes into the stone (take 50; scratch trials V1 and V2 of Dec 8, 2026, by the bake's own lines: a thick root went under the near left plinth's top and ended as thick as it came, a blunt stub in the sun on the plinth's edge from the camera of S04): the record of every tier of the sample head says the share of its thickness the data keeps at the end of a root's dive (rootDiveKeep), every other upright head's record the share kept for it (variantKept; a record baked before the number stood names none and kept the whole thickness); told from a sample record that says another share or none, from an other head's record that says the sample head's, and from data that is no share", () => {
    const kept = (data.numbers as unknown as Record<string, { v: Record<string, unknown> }>).variantKept.v;
    const [share, keptShare] = [numberOf('rootDiveKeep'), kept.rootDiveKeep as number];
    type Said = { roots?: RootsSaid };
    const copy = <T,>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
    const ofSample = (): Record<string, Said> => copy(Object.fromEntries(TIERS.map((t) => [`the sample head, ${t}`, headTable.tiers[t] as unknown as Said])));
    const ofOthers = (): Record<string, Said> => copy(Object.fromEntries(Object.entries(headTable.others ?? {}).flatMap(([name, entry]) => Object.entries(entry.tiers).map(([t, r]) => [`${name}, ${t}`, r as unknown as Said]))));
    expect(rootDiveKeepFaults(ofSample(), ofOthers(), share, keptShare)).toEqual([]);
    // the take's own numbers: the sample head's roots end thinner than the other heads', which keep what they were baked with
    expect(share).toBeLessThan(keptShare);
    expect(Object.values(ofSample()).filter((r) => r.roots?.foot !== undefined).length).toBe(TIERS.length);
    const first = `the sample head, ${TIERS[0]}`;
    let c = ofSample();
    c[first].roots!.foot!.diveKeep = keptShare;
    expect(has(rootDiveKeepFaults(c, ofOthers(), share, keptShare), /of their thickness at the end of the dive, the data has .* for the sample head/)).toBe(true);
    c = ofSample();
    delete c[first].roots!.foot!.diveKeep;
    expect(has(rootDiveKeepFaults(c, ofOthers(), share, keptShare), /for the sample head/)).toBe(true);
    const o = ofOthers();
    const bearing = Object.keys(o).find((k) => o[k].roots?.foot !== undefined)!;
    o[bearing].roots!.foot!.diveKeep = share;
    expect(has(rootDiveKeepFaults(ofSample(), o, share, keptShare), /for an other head/)).toBe(true);
    expect(has(rootDiveKeepFaults(ofSample(), ofOthers(), 0, keptShare), /no share over 0 and up to 1/)).toBe(true);
    expect(has(rootDiveKeepFaults(ofSample(), ofOthers(), share, 1.5), /for the other heads: no share over 0 and up to 1/)).toBe(true);
  });

  it("shades the sample head's roots where they lie on the stone from further off than the other heads' (take 25), and says so: the record of every tier says the data's rootBridgeM and rootHollowReachM, and an other head that says them says what it keeps; told from a record that is silent on either, from one that says the other heads' numbers, and from data that is not over 0", () => {
    const num = (name: string): number => data.numbers[name].v as number;
    const [bridge, reach] = [num('rootBridgeM'), num('rootHollowReachM')];
    const [bridgeOfOthers, reachOfOthers] = [num('variantRootBridgeM'), num('variantRootHollowReachM')];
    const said = (): Record<string, { roots?: RootsSaid }> => JSON.parse(JSON.stringify(Object.fromEntries(TIERS.map((t) => [t, headTable.tiers[t]])))) as Record<string, { roots?: RootsSaid }>;
    expect(rootReachFaults(said(), bridge, reach, true)).toEqual([]);
    // the take's own number: the sample head's roots are shaded from further off the stone than the other heads', which keep what they were baked with
    expect(reach).toBeGreaterThan(reachOfOthers);
    let c = said();
    delete c[TIERS[0]].roots!.hollowReachM;
    expect(has(rootReachFaults(c, bridge, reach, true), /count as open from undefined m off the stone/)).toBe(true);
    c = said();
    delete c[TIERS[0]].roots!.bridgeM;
    expect(has(rootReachFaults(c, bridge, reach, true), /bridge hollows of undefined m/)).toBe(true);
    c = said();
    c[TIERS[0]].roots!.hollowReachM = reachOfOthers;
    expect(has(rootReachFaults(c, bridge, reach, true), /count as open from/)).toBe(true);
    c = said();
    c[TIERS[0]].roots!.bridgeM = bridgeOfOthers;
    expect(has(rootReachFaults(c, bridge, reach, true), /bridge hollows of/)).toBe(true);
    c = said();
    delete c[TIERS[0]].roots;
    expect(has(rootReachFaults(c, bridge, reach, true), /does not say how its roots were laid/)).toBe(true);
    expect(has(rootReachFaults(said(), 0, reach, true), /width of a bridged hollow, 0 m, is not over 0/)).toBe(true);
    expect(has(rootReachFaults(said(), bridge, -0.1, true), /reach of the shade under a root, -0.1 m, is not over 0/)).toBe(true);
    // the other heads: a record baked before the take may be silent; one that speaks says the others' own. A fallen head that lies in roots has a reach of its own since take 26 (fallenRootHollowReachM) and says how damp its roots are: its record is held to the data by fallen.test.ts
    const others = Object.fromEntries(Object.entries({ ...(headTable.others ?? {}), ...((headTable as unknown as { fallen?: Record<string, { tiers: Record<string, unknown> }> }).fallen ?? {}) })
      .flatMap(([name, row]) => Object.entries(row.tiers).map(([t, r]) => [`${name}, ${t}`, r as { roots?: RootsSaid }] as const))
      .filter(([, r]) => r.roots?.wet === undefined));
    expect(Object.keys(others).length).toBeGreaterThan(0);
    // an upright other head is held to its own number of the data's list, in the order the layout has those heads (take 27: the far left head is shaded from as far off as the sample head); every other record to the others' common number
    const sampleSolid = sampleHeadSolid(sources);
    const upright = areaOf(sources, UNIT).solids.filter((s) => s.kind === sampleSolid.kind && s.name !== sampleSolid.name && (s.turn_y_deg ?? 0) === 0).map((s) => s.name);
    const reachEach = data.numbers['variantRootHollowReachEach'].v as number[];
    expect(reachEach.length).toBe(upright.length);
    const reachOf = (key: string): number => { const at = upright.indexOf(key.slice(0, key.lastIndexOf(', '))); return at < 0 ? reachOfOthers : reachEach[at]; };
    const byReach = new Map<number, typeof others>();
    for (const [key, record] of Object.entries(others)) byReach.set(reachOf(key), { ...(byReach.get(reachOf(key)) ?? {}), [key]: record });
    for (const [own, group] of byReach) expect(rootReachFaults(group, bridgeOfOthers, own, false)).toEqual([]);
    const common = byReach.get(reachOfOthers)!;
    expect(Object.keys(common).length).toBeGreaterThan(0);
    const told = JSON.parse(JSON.stringify(common)) as typeof others;
    told[Object.keys(told)[0]].roots = { lines: 1, ease: [], thickFrom: [], bridgeM: bridgeOfOthers, hollowReachM: reach };
    expect(has(rootReachFaults(told, bridgeOfOthers, reachOfOthers, false), /count as open from/)).toBe(true);
  });

  it("lays the sample head's roots rounder and less swollen at the foot than the other heads' (take 32; S04 has that head's roots round and slender down to the water), and says so: the record of every tier says the data's rootFlare and rootFlat, and an other head that says them says what it keeps; told from a record that is silent on either, from one that says the other heads' numbers, and from data that is no swelling or no flattening", () => {
    const list = (name: string): number[] => data.numbers[name].v as number[];
    const [flare, flat] = [list('rootFlare'), list('rootFlat')];
    const [flareOfOthers, flatOfOthers] = [list('variantRootFlare'), list('variantRootFlat')];
    const said = (): Record<string, { roots?: RootsSaid }> => JSON.parse(JSON.stringify(Object.fromEntries(TIERS.map((t) => [t, headTable.tiers[t]])))) as Record<string, { roots?: RootsSaid }>;
    expect(rootFootFaults(said(), flare, flat, true)).toEqual([]);
    // the take's own numbers: the sample head's roots swell less toward the foot, stand higher off the stone and spread less along it than the other heads', which keep what they were baked with
    expect(flare[1]).toBeLessThan(flareOfOthers[1]);
    expect(flat[0]).toBeGreaterThan(flatOfOthers[0]);
    expect(flat[1]).toBeLessThan(flatOfOthers[1]);
    let c = said();
    delete c[TIERS[0]].roots!.flare;
    expect(has(rootFootFaults(c, flare, flat, true), /swell toward the foot by \[undefined\]/)).toBe(true);
    c = said();
    delete c[TIERS[0]].roots!.flat;
    expect(has(rootFootFaults(c, flare, flat, true), /are flattened by \[undefined\]/)).toBe(true);
    c = said();
    c[TIERS[0]].roots!.flare = flareOfOthers;
    expect(has(rootFootFaults(c, flare, flat, true), /swell toward the foot by/)).toBe(true);
    c = said();
    c[TIERS[0]].roots!.flat = flatOfOthers;
    expect(has(rootFootFaults(c, flare, flat, true), /are flattened by/)).toBe(true);
    c = said();
    delete c[TIERS[0]].roots;
    expect(has(rootFootFaults(c, flare, flat, true), /does not say how its roots were laid/)).toBe(true);
    expect(has(rootFootFaults(said(), [0, flare[1]], flat, true), /is not a share of the height over 0/)).toBe(true);
    expect(has(rootFootFaults(said(), flare, [flat[0], 0], true), /is not two shares over 0/)).toBe(true);
    // the other heads, upright or fallen: a record baked before the take may be silent; one that speaks says the others' own
    const others = Object.fromEntries(Object.entries({ ...(headTable.others ?? {}), ...((headTable as unknown as { fallen?: Record<string, { tiers: Record<string, unknown> }> }).fallen ?? {}) })
      .flatMap(([name, row]) => Object.entries(row.tiers).map(([t, r]) => [`${name}, ${t}`, r as { roots?: RootsSaid }] as const)));
    expect(Object.keys(others).length).toBeGreaterThan(0);
    expect(rootFootFaults(others, flareOfOthers, flatOfOthers, false)).toEqual([]);
    const told = JSON.parse(JSON.stringify(others)) as typeof others;
    told[Object.keys(told)[0]].roots = { lines: 1, ease: [], thickFrom: [], flare, flat: flatOfOthers };
    expect(has(rootFootFaults(told, flareOfOthers, flatOfOthers, false), /swell toward the foot by/)).toBe(true);
  });

  it("carves the sample head's nose further out and with steeper sides, and its lips fuller on a narrower mouth, than it bore before take 33 (the sheet T-G and S04): on the points of every tier's file the nose stands as far before the cheeks and is as narrow half way out as the data's noseSeen asks, and the data keeps no number of the face back for the other heads (take 34: each takes the sample head's, where it has none of its own); told from a copy whose nose is pressed back, from one whose nose is spread, from a file with no stone, and from data that is no five numbers", () => {
    const seen = data.numbers.noseSeen.v as number[];
    const between = [heightOf('noseBaseZ'), heightOf('browEdgeZ')];
    const stone = data.materials.stone;
    const fileOf = (t: string): Uint8Array => new Uint8Array(readFileSync(join(ROOT, headRecord(sources, t).file)));
    for (const t of TIERS) expect(noseFaults(t, noseOf(fileOf(t), stone, between, seen), seen), t).toEqual([]);
    // broken copies of the first tier's file: its points moved, measured the same way
    const first = readGlb(fileOf(TIERS[0]));
    const rows = rowsOf(first, primOf(first, stone).attributes.POSITION);
    const [left, right] = [Math.min(...rows.map((p) => p[0])), Math.max(...rows.map((p) => p[0]))];
    const [middle, wide] = [(left + right) / 2, right - left];
    const moved = (change: (p: number[]) => number[]): string[] => {
      const copy = readGlb(fileOf(TIERS[0]));
      changeRows(copy, primOf(copy, stone).attributes.POSITION, change);
      return noseFaults(TIERS[0], noseOf(writeGlb(copy), stone, between, seen), seen);
    };
    const tipFront = Math.max(...rows.filter((p) => Math.abs(p[0] - middle) < seen[2] * wide).map((p) => p[2]));
    // pressed back: no point of the middle stands further forward than the tip less the least the data asks for
    expect(has(moved((p) => (Math.abs(p[0] - middle) < seen[2] * wide ? [p[0], p[1], Math.min(p[2], tipFront - seen[0])] : p)), /stands only/)).toBe(true);
    // spread: every point of the nose's front set out sideways, half way between the width the data allows and where the cheek is taken
    const aside = seen[1] + (seen[3] * wide - seen[1]) / 2;
    expect(has(moved((p) => (Math.abs(p[0] - middle) < seen[3] * wide && p[2] > tipFront - seen[0] / 2 ? [middle + (p[0] < middle ? -aside : aside), p[1], p[2]] : p)), /wide half way out/)).toBe(true);
    expect(has(noseFaults(TIERS[0], noseOf(fileOf(TIERS[0]), 'no-such-stone', between, seen), seen), /has no nose to measure/)).toBe(true);
    expect(has(noseFaults(TIERS[0], noseOf(fileOf(TIERS[0]), stone, between, seen), seen.slice(0, 4)), /is not five numbers/)).toBe(true);
    // the data (take 34): no number of the face is kept back for the other heads; a name set there again would have to be one of the numbers
    const keptFaults = (kept: Record<string, unknown>): string[] => Object.keys(kept).map((name) => (data.numbers[name] === undefined ? `variantFaceKept names ${name}, which is no number of the data.` : `variantFaceKept keeps ${name} back for the other heads: they would not bear the sample head's.`));
    expect(keptFaults(data.numbers.variantFaceKept.v as Record<string, unknown>)).toEqual([]);
    expect(has(keptFaults({ noseTipOutM: 0 }), /keeps noseTipOutM back/)).toBe(true);
    expect(has(keptFaults({ noSuchNumber: 0 }), /is no number of the data/)).toBe(true);
  });

  it("gives every other head, upright or fallen, a nose that stands out and is narrow as the sample head's (take 34; the lead's note n2620: a fallen head is the same carving as a standing one, lying): on the points of each file of every other upright head, every fallen head and the fallen head before the steps the nose stands as far before the cheeks and is as narrow half way out as the data's noseSeen asks, in the measure of the head's own size; told from a copy whose nose is pressed back and from one whose nose is spread", () => {
    const seen = data.numbers.noseSeen.v as number[];
    const between = [heightOf('noseBaseZ'), heightOf('browEdgeZ')];
    type Row = { tiers: Record<string, { file: string; meshes: { material: string }[]; lying?: { tall: number } }> };
    const table = headTable as unknown as { others?: Record<string, Row>; fallen?: Record<string, Row>; fallenBefore?: Record<string, Row> };
    const rows = [table.others, table.fallen, table.fallenBefore].flatMap((group) => Object.values(group ?? {}));
    const files = [...new Map(rows.flatMap((row) => TIERS.map((t) => row.tiers[t])).map((r) => [r.file, r])).values()];
    expect(rows.length).toBeGreaterThan(0);
    // a fallen head is smaller than a standing one by its record's own height over the sample head's in the layout: its nose is asked for in that measure
    const standing = solid.size?.[1] ?? Number.NaN;
    expect(standing).toBeGreaterThan(0);
    const seenOf = (r: { lying?: { tall: number } }): number[] => {
      const share = r.lying === undefined ? 1 : r.lying.tall / standing;
      return [seen[0] * share, seen[1] * share, seen[2], seen[3], seen[4]];
    };
    const bytesOf = (file: string): Uint8Array => new Uint8Array(readFileSync(join(ROOT, file)));
    for (const r of files) expect(noseFaults(r.file, noseOf(bytesOf(r.file), r.meshes[0].material, between, seenOf(r)), seenOf(r)), r.file).toEqual([]);
    // broken copies of each group's first file: its points moved, measured the same way
    for (const group of [table.others, table.fallen, table.fallenBefore]) {
      const r = Object.values(group ?? {})[0]?.tiers[TIERS[0]];
      if (r === undefined) continue;
      const [stone, asked] = [r.meshes[0].material, seenOf(r)];
      const first = readGlb(bytesOf(r.file));
      const points = rowsOf(first, primOf(first, stone).attributes.POSITION);
      const [left, right] = [Math.min(...points.map((q) => q[0])), Math.max(...points.map((q) => q[0]))];
      const [middle, wide] = [(left + right) / 2, right - left];
      const moved = (change: (q: number[]) => number[]): string[] => {
        const copy = readGlb(bytesOf(r.file));
        changeRows(copy, primOf(copy, stone).attributes.POSITION, change);
        return noseFaults(r.file, noseOf(writeGlb(copy), stone, between, asked), asked);
      };
      const low = Math.min(...points.map((q) => q[1]));
      const tall = Math.max(...points.map((q) => q[1])) - low;
      const inBand = (q: number[]): boolean => q[1] - low > between[0] * tall && q[1] - low < between[1] * tall;
      const tipFront = Math.max(...points.filter((q) => inBand(q) && Math.abs(q[0] - middle) < asked[2] * wide).map((q) => q[2]));
      expect(has(moved((q) => (Math.abs(q[0] - middle) < asked[2] * wide ? [q[0], q[1], Math.min(q[2], tipFront - asked[0])] : q)), /stands only/), r.file).toBe(true);
      const aside = asked[1] + (asked[3] * wide - asked[1]) / 2;
      expect(has(moved((q) => (Math.abs(q[0] - middle) < asked[3] * wide && inBand(q) && q[2] > tipFront - asked[0] / 2 ? [middle + (q[0] < middle ? -aside : aside), q[1], q[2]] : q)), /wide half way out/), r.file).toBe(true);
    }
  });

  it("twists the roots of every head into ropes of wood (take 35; S04 has the near left head's roots as a few thick strands twisted round each other, where they hung as smooth pale tape; the lead's note n3044 on roots that read as pale smooth tubes): the record of every tier of the sample head, and every record of an other head that bears roots, upright or fallen, says the data's rootRidges, rootLump and bark; told from a record that is silent on one of them, from one that says other numbers, from a sample head's record without roots, and from data that is no ridge, no share or no bark", () => {
    const list = (name: string): number[] => data.numbers[name].v as number[];
    const [ridges, lump, bark] = [list('rootRidges'), data.numbers.rootLump.v as number, list('bark')];
    const said = (): Record<string, { roots?: RootsSaid }> => JSON.parse(JSON.stringify(Object.fromEntries(TIERS.map((t) => [t, headTable.tiers[t]])))) as Record<string, { roots?: RootsSaid }>;
    expect(rootSkinFaults(said(), ridges, lump, bark, true)).toEqual([]);
    // the take's own: a root's ridges turn round it along its length, as the strands of a rope do
    expect(ridges[3]).toBeGreaterThan(0);
    type Row = { tiers: Record<string, { roots?: RootsSaid }> };
    const table = headTable as unknown as { others?: Record<string, Row>; fallen?: Record<string, Row>; fallenBefore?: Record<string, Row> };
    const others = Object.fromEntries([table.others, table.fallen, table.fallenBefore].flatMap((group) => Object.entries(group ?? {}))
      .flatMap(([name, row]) => Object.entries(row.tiers).map(([t, r]) => [`${name}, ${t}`, r] as const)));
    const rooted = Object.fromEntries(Object.entries(others).filter(([, r]) => r.roots !== undefined));
    expect(Object.keys(rooted).length).toBeGreaterThan(0);
    expect(Object.keys(rooted).length).toBeLessThan(Object.keys(others).length);
    expect(rootSkinFaults(rooted, ridges, lump, bark, true)).toEqual([]);
    expect(rootSkinFaults(others, ridges, lump, bark, false)).toEqual([]);
    // broken copies of the records
    let c = said();
    delete c[TIERS[0]].roots!.ridges;
    expect(has(rootSkinFaults(c, ridges, lump, bark, true), /are ridged by \[undefined\]/)).toBe(true);
    c = said();
    delete c[TIERS[0]].roots!.lump;
    expect(has(rootSkinFaults(c, ridges, lump, bark, true), /swell and thin along their length by undefined/)).toBe(true);
    c = said();
    delete c[TIERS[0]].roots!.bark;
    expect(has(rootSkinFaults(c, ridges, lump, bark, true), /the bark of its roots is \[undefined\]/)).toBe(true);
    c = said();
    c[TIERS[0]].roots!.ridges = ridges.map((v) => v / 2);
    expect(has(rootSkinFaults(c, ridges, lump, bark, true), /are ridged by/)).toBe(true);
    c = said();
    c[TIERS[0]].roots!.lump = lump / 2;
    expect(has(rootSkinFaults(c, ridges, lump, bark, true), /swell and thin along their length by/)).toBe(true);
    c = said();
    c[TIERS[0]].roots!.bark = bark.map((v) => v * 2);
    expect(has(rootSkinFaults(c, ridges, lump, bark, true), /the bark of its roots is/)).toBe(true);
    c = said();
    delete c[TIERS[0]].roots;
    expect(has(rootSkinFaults(c, ridges, lump, bark, true), /does not say how its roots were laid/)).toBe(true);
    const told = JSON.parse(JSON.stringify(rooted)) as typeof rooted;
    told[Object.keys(told)[0]].roots!.ridges = ridges.map((v) => v / 2);
    expect(has(rootSkinFaults(told, ridges, lump, bark, true), /are ridged by/)).toBe(true);
    // broken data
    expect(has(rootSkinFaults(said(), [0, ...ridges.slice(1)], lump, bark, true), /are not four numbers/)).toBe(true);
    expect(has(rootSkinFaults(said(), ridges, 1, bark, true), /is not a share of its radius/)).toBe(true);
    expect(has(rootSkinFaults(said(), ridges, lump, bark.slice(0, 4), true), /is not five numbers over 0/)).toBe(true);
  });

  it("opens the eye of every standing head (take 35; the sheet T-G and S04 have a large open almond, a full ball between heavy lids, deep under the brow, where the near left head's eye read as a shallow slit): the record of every file says the eye as its bake carved it; the sample head and every other standing head say the data's hollow, lids, ball, cut line and inner corner, a fallen head those with the data's fallenCarve laid over them; told from a record that is silent, from ones that say another hollow, other lids, another ball, another line or another corner, and from data whose ball fills its lids, whose hollow has no depth, or that is not the numbers of an eye", () => {
    const NAMES: Record<keyof EyeSaid, string> = { socketDepthM: 'socketDepthM', lidOuterM: 'lidOuterM', lidInnerM: 'lidInnerM', lidLine: 'lidLine', cornerPit: 'eyeCornerPit' };
    const eyeOf = (over: Record<string, unknown> = {}): EyeSaid => Object.fromEntries(Object.entries(NAMES).map(([k, name]) => [k, over[name] ?? data.numbers[name].v])) as unknown as EyeSaid;
    const [standing, lying] = [eyeOf(), eyeOf(data.numbers.fallenCarve.v as Record<string, unknown>)];
    type Row = { tiers: Record<string, { eye?: EyeSaid }> };
    const table = headTable as unknown as { others?: Record<string, Row>; fallen?: Record<string, Row>; fallenBefore?: Record<string, Row> };
    const recordsOf = (...groups: (Record<string, Row> | undefined)[]): Record<string, { eye?: EyeSaid }> => Object.fromEntries(groups.flatMap((group) => Object.entries(group ?? {}))
      .flatMap(([name, row]) => Object.entries(row.tiers).map(([t, r]) => [`${name}, ${t}`, r] as const)));
    const said = (): Record<string, { eye?: EyeSaid }> => JSON.parse(JSON.stringify(Object.fromEntries(TIERS.map((t) => [t, headTable.tiers[t]])))) as Record<string, { eye?: EyeSaid }>;
    expect(eyeFaults(said(), standing)).toEqual([]);
    const [upright, fallen] = [recordsOf(table.others), recordsOf(table.fallen, table.fallenBefore)];
    expect(Object.keys(upright).length).toBeGreaterThan(0);
    expect(Object.keys(fallen).length).toBeGreaterThan(0);
    // take 39: the sample head's hollow lies deeper; every other standing head says the hollow it was baked with, the data's own with what `variantKept` keeps laid over it, until it is baked anew
    const keptNumbers = ('variantKept' in data.numbers ? (data.numbers as unknown as Record<string, { v: unknown }>).variantKept.v : {}) as Record<string, unknown>;
    const asBaked = eyeOf(keptNumbers);
    // take 40: an upright other head that has been held beside the picture with the sample head's value of a kept number takes it (the data's variantKeptFreeEach, a list of
    // names for each upright other head in the layout's order; today the near right head's eye hollow and pale spots). Each head's record says the eye of the data with what
    // is still kept for it, and names what it was freed of (variant.keptFree), no more and no fewer
    const freeEach = ('variantKeptFreeEach' in data.numbers ? (data.numbers as unknown as Record<string, { v: unknown }>).variantKeptFreeEach.v : []) as string[][];
    const sampleSolid = sampleHeadSolid(sources);
    const uprightOrder = areaOf(sources, UNIT).solids.filter((s) => s.kind === sampleSolid.kind && s.name !== sampleSolid.name && (s.turn_y_deg ?? 0) === 0).map((s) => s.name);
    type FreeRow = Row & { tiers: Record<string, { eye?: EyeSaid; variant?: { keptFree?: string[] } }> };
    const freeFaults = (free: string[][] = freeEach, others = (table.others ?? {}) as Record<string, FreeRow>): string[] => {
      if (free.length !== 0 && free.length !== uprightOrder.length) return [`variantKeptFreeEach names ${free.length} heads, the layout has ${uprightOrder.length} upright other heads`];
      const faults = free.flatMap((names, at) => names.filter((name) => !(name in keptNumbers)).map((name) => `variantKeptFreeEach frees ${uprightOrder[at]} of ${name}, which variantKept does not keep`));
      for (const [name, row] of Object.entries(others)) {
        const freed = free[uprightOrder.indexOf(name)] ?? [];
        const kept = Object.fromEntries(Object.entries(keptNumbers).filter(([key]) => !freed.includes(key)));
        faults.push(...eyeFaults(recordsOf({ [name]: row }), eyeOf(kept)));
        for (const [t, record] of Object.entries(row.tiers)) {
          const said = [...(record.variant?.keptFree ?? [])].sort().join(', ');
          if (said !== [...freed].sort().join(', ')) faults.push(`${name}, ${t}: its record says it was freed of [${said}], the data frees it of [${[...freed].sort().join(', ')}]`);
        }
      }
      return faults;
    };
    expect(freeFaults()).toEqual([]);
    // broken data: a list that frees no head, one that frees every head of every kept number, one of another length, and one that names a number nothing keeps
    const freed = freeEach.findIndex((names) => names.includes(NAMES.socketDepthM));
    if (freed >= 0 && asBaked.socketDepthM !== standing.socketDepthM) {
      expect(has(freeFaults(freeEach.map(() => [])), /its eye's hollow is/)).toBe(true);
      expect(has(freeFaults(freeEach.map(() => [])), /its record says it was freed of/)).toBe(true);
      expect(has(freeFaults(freeEach.map(() => Object.keys(keptNumbers))), /its eye's hollow is/)).toBe(true);
      expect(has(freeFaults([...freeEach, []]), /upright other heads/)).toBe(true);
      expect(has(freeFaults(freeEach.map((names, at) => (at === freed ? [...names, 'someOtherNumber'] : names))), /which variantKept does not keep/)).toBe(true);
      // and a broken record: the freed head silent on what it was freed of
      const silent = JSON.parse(JSON.stringify(table.others ?? {})) as Record<string, FreeRow>;
      delete silent[uprightOrder[freed]].tiers[TIERS[0]].variant!.keptFree;
      expect(has(freeFaults(freeEach, silent), /its record says it was freed of \[\]/)).toBe(true);
    }
    if (asBaked.socketDepthM !== standing.socketDepthM) expect(has(eyeFaults(upright, standing), /its eye's hollow is/)).toBe(true);
    expect(eyeFaults(fallen, lying)).toEqual([]);
    // the take's own: a line is cut round the standing heads' lids, and the ball stands over half as tall as its lids: an open eye, no slit
    expect(standing.lidLine[0]).toBeGreaterThan(0);
    // take 36: the line stands over the upper lid alone (its third number, the share kept under the eye's middle, is under 1): in take 35's frames the far heads' eyes read as outlined rings
    expect(standing.lidLine.length).toBe(3);
    expect(standing.lidLine[2]).toBeLessThan(1);
    expect(lying.lidLine.length).toBe(2);
    expect(standing.lidInnerM[1]).toBeGreaterThan(standing.lidOuterM[1] / 2);
    // a fallen head's eye is its own: a standing head's numbers are told on it
    expect(has(eyeFaults(fallen, standing), /its eye's hollow is/)).toBe(true);
    // broken copies of the records
    const broken = (change: (eye: EyeSaid) => void, drop = false): string[] => {
      const c = said();
      if (drop) delete c[TIERS[0]].eye; else change(c[TIERS[0]].eye!);
      return eyeFaults(c, standing);
    };
    expect(has(broken(() => undefined, true), /does not say how its eye was carved/)).toBe(true);
    expect(has(broken((e) => { e.socketDepthM /= 2; }), /its eye's hollow is/)).toBe(true);
    expect(has(broken((e) => { e.lidOuterM = e.lidOuterM.map((v) => v / 2); }), /its lids are/)).toBe(true);
    expect(has(broken((e) => { e.lidInnerM = e.lidInnerM.map((v) => v / 2); }), /its ball is/)).toBe(true);
    expect(has(broken((e) => { e.lidLine = [0, e.lidLine[1]]; }), /the cut line round its lids is/)).toBe(true);
    expect(has(broken((e) => { e.cornerPit = e.cornerPit.map((v) => v / 2); }), /its eye's inner corner is/)).toBe(true);
    // broken data
    expect(has(eyeFaults(said(), { ...standing, lidInnerM: standing.lidOuterM }), /is not smaller than its lids/)).toBe(true);
    expect(has(eyeFaults(said(), { ...standing, socketDepthM: 0 }), /is not over 0/)).toBe(true);
    expect(has(eyeFaults(said(), { ...standing, lidLine: standing.lidLine.slice(0, 1) }), /is not two numbers each/)).toBe(true);
    expect(has(eyeFaults(said(), { ...standing, lidLine: [...standing.lidLine.slice(0, 2), 2] }), /is not two numbers each/)).toBe(true);
    expect(has(eyeFaults(said(), { ...standing, lidLine: [...standing.lidLine, 0] }), /is not two numbers each/)).toBe(true);
  });

  it("keeps the face of every standing head clear of moss (take 36; S04 and the sheet T-G have bare carved faces, their moss on the crown, the band and the sides, where the far heads of take 35 bore green patches at the root of the nose, under the nose and on the lips): in every tier's file of the sample head and of every other standing head the moss inside the face's window, by area, is no more than the data's kept share of the moss on the rest of the stone; told from a face with the rest's moss, from a head with no moss at all, from a window that holds no triangle and from a share that is none", () => {
    const [keep, halfM, fromShare, insetM] = data.numbers.faceMoss.v as number[];
    expect(keep).toBeGreaterThanOrEqual(0);
    expect(keep).toBeLessThan(1);
    const windowOf = (tall: number): FaceWindow => ({ halfM, fromM: fromShare * tall, toM: heightOf('bandBottomZ') * tall, insetM });
    const tallOf = (s: { name: string; size?: number[] }): number => s.size?.[1] ?? Number.NaN;
    const files: { file: string; tall: number }[] = [
      ...TIERS.map((t) => ({ file: headRecord(sources, t).file, tall: tallOf(solid) })),
      ...otherHeadSolids(sources).flatMap((s) => TIERS.map((t) => ({ file: headTable.others![s.name].tiers[t].file, tall: tallOf(s) }))),
    ];
    const seen = [...new Map(files.map((f) => [f.file, f])).values()];
    expect(seen.length).toBeGreaterThan(TIERS.length);
    for (const { file, tall } of seen) {
      expect(tall, file).toBeGreaterThan(0);
      const moss = windowMossOf(new Uint8Array(readFileSync(join(ROOT, file))), data.materials.stone, windowOf(tall));
      expect(clearFaceFaults(moss, keep), file).toEqual([]);
      // broken copies of the measure: a face that bears what the rest bears; a head with no moss anywhere; a window that holds nothing
      expect(has(clearFaceFaults({ ...moss, inside: moss.outside }, keep), /keeps the face of a standing head to/), file).toBe(true);
      expect(has(clearFaceFaults({ ...moss, inside: 0, outside: 0 }, keep), /bears no moss outside the face's window/), file).toBe(true);
      expect(has(clearFaceFaults(windowMossOf(new Uint8Array(readFileSync(join(ROOT, file))), data.materials.stone, { ...windowOf(tall), halfM: 0 }), keep), /no triangle inside its face's window/), file).toBe(true);
    }
    expect(has(clearFaceFaults({ inside: 0, outside: 1, insideTriangles: 1 }, 1), /is not a share under 1/)).toBe(true);
  });

  it("darkens the roots of every head and the stone of the unit's two fallen heads and pales the proud stone of the standing heads by the maker's own tone (take 37; S04 has dark wood on the heads and dark weathered fallen heads, where the rows alone drew pale smooth roots and pale dry blocks; the lead's note n3044 and the deputy's notes n3049 and n3050): in every file of every head the roots bear the data's rootTone made uneven by its rootToneVary (take 38: bark darker at the stone, in patches along a root and in streaks with the wood, where one tone at every point read as painted tubes), no point outside the data's bounds, some darker and some paler than the whole bark's tone, the stone of a fallen head of this unit the data's fallenStoneTone from its lowest point as it lies to its highest, the stone of a standing head what its own record says, which the data bounds (proudTone, paleSpots and, for another head, variantProudToneEach: paler where the carving stands proud and in its pale spots, never one tone; the deputy's note n3050: near heads almost black, the face shallow and clean), and no other mesh a tone: not a leaf, not the stone of the fallen head of the unit before this one, which the data keeps at 1; told from a record that is silent on the stone, from one of one tone, from one paler than the data allows, from a stone not as its record says, from a bark of one tone and from one with no point paler than the whole bark, from a file without the row, with another tone, with the row of another kind, with a row on a mesh the data names none for, with tones that do not run from the least to the most, from a file without the mesh and from a tone that is none", () => {
    const row = data.attributes.tone;
    const tol = numberOf('toneRowTolerance');
    const rootTone = numberOf('rootTone');
    const fallenTone = data.numbers.fallenStoneTone.v as number[];
    const beforeTone = (data.numbers.fallenBefore.v as { fallenStoneTone: number[] }).fallenStoneTone;
    const { stone, fallenStone, roots, plant } = data.materials;
    expect(row.length).toBeGreaterThan(1);
    expect(rootTone).toBeGreaterThan(0);
    expect(rootTone).toBeLessThan(1);
    // the bark's tone is uneven (take 38, the data's rootToneVary): darker at the stone, in patches along a root, in streaks with the wood. The data bounds it: no point under
    // its least tone, none over the whole bark's tone raised by both shares; some point darker than the whole bark's tone and some paler, as far apart as the greater share at least
    const vary = data.numbers.rootToneVary.v as number[];
    expect(vary.length).toBe(8);
    expect(vary[6]).toBeGreaterThan(0);
    expect(vary[6]).toBeLessThan(rootTone);
    // (take 42: an upright other head may bear bark of its own tone, the data's variantRootToneEach times rootTone; the bounds go by the head's own tone)
    const rootRunOf = (tone: number): number[] => [vary[6], Math.min(1, tone * (1 + vary[1]) * (1 + vary[3]))];
    const rootSpreadOf = (tone: number): number => tone * Math.max(vary[1], vary[3]);
    const rootRun = rootRunOf(rootTone);
    expect(rootSpreadOf(rootTone)).toBeGreaterThan(tol);
    const rootFaults = (b: Uint8Array, must = true, tone = rootTone): string[] => [...toneFaults(b, roots, row, rootRunOf(tone), tol, must, false), ...toneUnevenFaults(b, roots, row, tone, rootSpreadOf(tone), must)];
    expect(fallenTone[0]).toBeLessThan(1);
    expect(beforeTone).toEqual([1, 1]);
    const filesOf = (table: Record<string, { tiers: Record<string, { file: string }> }> | undefined): string[] => [...new Set(Object.values(table ?? {}).flatMap((head) => Object.values(head.tiers).map((r) => r.file)))];
    const read = (file: string): Uint8Array => new Uint8Array(readFileSync(join(ROOT, file)));
    // a standing head's stone (take 37): paler where the carving stands proud and in its pale spots. The record says the least, the mean and the greatest tone its bake wrote;
    // the data bounds them (from the tone of the whole stone to the palest of the proudest point and a spot's middle), something stands paler than the whole stone, and the file
    // holds what its record says
    const proud = data.numbers.proudTone.v as number[];
    const proudEach = data.numbers.variantProudToneEach.v as number[][];
    const spotTone = (data.numbers.paleSpots.v as number[])[4];
    type ToneSaid = { tone?: { stone?: number[] | null } };
    // take 47: the record of every file that bears bark names the least, the mean and the greatest tone its bake laid on the bark (tone.rootsRun), and the file holds
    // them: the least and the greatest as a float holds them, the mean over the mesh's places within the data's rootToneMeanTolerance. A record that names no tone of
    // the bark names no such three
    const meanTol = numberOf('rootToneMeanTolerance');
    expect(meanTol).toBeGreaterThan(0);
    expect(meanTol).toBeLessThan(rootSpreadOf(rootTone));
    type RunSaid = { file: string; tone?: { roots?: number | null; rootsRun?: number[] | null } };
    const runFaults = (record: RunSaid): string[] => {
      if (record.tone?.roots == null) return record.tone?.rootsRun == null ? [] : ['the record names the tones of bark and no tone of the whole bark.'];
      return toneSaidFaults(read(record.file), roots, row, record.tone.rootsRun, tol, meanTol);
    };
    const saidFaults = (record: ToneSaid, whole: number, gain: number): string[] => {
      const said = record.tone?.stone;
      if (!Array.isArray(said) || said.length !== 3 || !said.every((v) => Number.isFinite(v))) return ['the record names no least, mean and greatest tone of the standing stone.'];
      const most = Math.max(whole + gain, spotTone);
      const faults: string[] = [];
      if (!(said[0] <= said[1] && said[1] <= said[2])) faults.push(`the record's tones of the stone, ${JSON.stringify(said)}, do not rise from the least to the greatest.`);
      if (said[0] < whole - tol || said[2] > most + tol) faults.push(`the record's tones of the stone run from ${said[0]} to ${said[2]}: the data bounds them by ${whole} and ${most}.`);
      if (!(said[2] > whole + tol)) faults.push(`no point of the stone stands paler than the whole stone's ${whole}: nothing proud and no spot.`);
      return faults;
    };
    const stoneFaults = (file: string, record: ToneSaid, whole: number, gain: number): string[] => {
      const faults = saidFaults(record, whole, gain);
      return faults.length > 0 ? faults : toneFaults(read(file), stone, row, [record.tone!.stone![0], record.tone!.stone![2]], tol);
    };
    expect(proud[0]).toBeGreaterThan(0);
    expect(proud[1]).toBeGreaterThan(0);
    expect(spotTone).toBeGreaterThan(proud[0]);
    // the sample head: its roots and its stone at every tier; its leaves bear none
    for (const t of TIERS) {
      const record = headRecord(sources, t);
      expect(rootFaults(read(record.file)), record.file).toEqual([]);
      expect((record as RunSaid).tone?.roots, record.file).toBe(rootTone);
      expect(runFaults(record as RunSaid), record.file).toEqual([]);
      expect(stoneFaults(record.file, record as ToneSaid, proud[0], proud[1]), record.file).toEqual([]);
      expect(toneFaults(read(record.file), plant, row, null, tol), record.file).toEqual([]);
    }
    // every other standing head: its roots, where it has any; its stone by its own two numbers, in the layout's order
    const area = areaOf(sources, UNIT);
    const sample = sampleHeadSolid(sources);
    const order = area.solids.filter((s) => s.kind === sample.kind && s.name !== sample.name && (s.turn_y_deg ?? 0) === 0).map((s) => s.name);
    expect(proudEach.length).toBe(order.length);
    const standing = Object.entries(headTable.others ?? {});
    expect(standing.length).toBe(order.length);
    // take 42: the bark of an upright other head bears the whole bark's tone times its own number of the data's variantRootToneEach (the far left head of S04 stands in
    // grey-brown roots near its stone's tone); a head whose number is not 1 says its tone in its record (variant.rootTone), a head with 1 says nothing of it
    const toneEach = data.numbers.variantRootToneEach.v as number[];
    expect(toneEach.length).toBe(order.length);
    const ownRootTone = (name: string): number => Math.round(rootTone * toneEach[order.indexOf(name)] * 1e4) / 1e4;
    type RootToneSaid = { variant?: { rootTone?: number; rootKeep?: number; bare?: boolean } };
    for (const [name, head] of standing) {
      const [whole, gain] = proudEach[order.indexOf(name)];
      expect(whole).toBeGreaterThan(0);
      expect(gain).toBeGreaterThan(0);
      expect(ownRootTone(name)).toBeGreaterThan(vary[6]);
      expect(ownRootTone(name)).toBeLessThan(1);
      for (const t of TIERS) {
        const record = head.tiers[t];
        expect(rootFaults(read(record.file), false, ownRootTone(name)), record.file).toEqual([]);
        expect((record as RootToneSaid).variant?.rootTone, record.file).toBe(toneEach[order.indexOf(name)] === 1 ? undefined : ownRootTone(name));
        expect(runFaults(record as RunSaid), record.file).toEqual([]);
        expect(stoneFaults(record.file, record as ToneSaid, whole, gain), record.file).toEqual([]);
      }
    }
    // broken copies: the file of a head with bark of its own tone held to the whole bark's tone, and the sample head's file, whose bark bears the whole bark's tone, held to that head's
    const rooted = (name: string): boolean => standing.some(([n, head]) => n === name && TIERS.every((t) => (head.tiers[t] as RootToneSaid).variant?.bare !== true && ((head.tiers[t] as RootToneSaid).variant?.rootKeep ?? 0) > 0));
    const ownToned = order.filter((name, at) => toneEach[at] !== 1 && rooted(name));
    expect(ownToned.length).toBeGreaterThan(0);
    const fileOf = (name: string): string => standing.find(([n]) => n === name)![1].tiers[TIERS[0]].file;
    // take 46: the bark is paler (rootTone nearer 1), and the greatest tone the data allows is then the row's own colour, 1, for the whole bark and for a head's own tone
    // alike. Where the two bounds part, the two copies above are held as before; where they do not, a file's bounds cannot tell the one tone from the other, and that is
    // said plainly here and in REPORT.md and not passed over: the record of such a head still says its own tone (held above). Since take 47 the stronger hold stands:
    // the record names the bark's least, mean and greatest tone as it names the stone's, and the file is held to them (runFaults, above and below)
    const parted = rootRunOf(ownRootTone(ownToned[0]))[1] !== rootRun[1];
    if (parted) {
      expect(rootFaults(read(fileOf(ownToned[0])), false).length).toBeGreaterThan(0);
      expect(rootFaults(read(headRecord(sources, TIERS[0]).file), true, ownRootTone(ownToned[0])).length).toBeGreaterThan(0);
    }
    // broken copies that hold with any numbers: each of the two files held to the data's least tone as if it were the whole bark's (points paler than that tone's bounds
    // allow), and held to the row's own colour as the whole bark's tone (no point paler than it)
    expect(rootRunOf(vary[6])[1]).toBeLessThan(1);
    for (const file of [fileOf(ownToned[0]), headRecord(sources, TIERS[0]).file]) {
      expect(rootFaults(read(file), false, vary[6]).length, file).toBeGreaterThan(0);
      expect(toneUnevenFaults(read(file), roots, row, 1 + tol, rootSpreadOf(rootTone), false).length, file).toBeGreaterThan(0);
    }
    // broken copies of take 47's hold: the file of the head with bark of its own tone held to the sample head's record and the sample head's file held to that head's
    // (another head's bake laid under this name); a record whose mean stands off by twice the tolerance; a record that names the whole bark's tone and no three tones
    const ownRecord = standing.find(([n]) => n === ownToned[0])![1].tiers[TIERS[0]] as RunSaid;
    const sampleRecord = headRecord(sources, TIERS[0]) as RunSaid;
    expect(runFaults({ ...ownRecord, tone: sampleRecord.tone }).length, ownRecord.file).toBeGreaterThan(0);
    expect(runFaults({ ...sampleRecord, tone: ownRecord.tone }).length, sampleRecord.file).toBeGreaterThan(0);
    for (const record of [ownRecord, sampleRecord]) {
      const said = record.tone!.rootsRun!;
      expect(runFaults({ ...record, tone: { ...record.tone, rootsRun: [said[0], said[1] + 2 * meanTol, said[2]] } }), record.file).toEqual([expect.stringMatching(/^the mean tone of /)]);
      expect(runFaults({ ...record, tone: { roots: record.tone!.roots } }), record.file).toEqual([expect.stringMatching(/names no least, mean and greatest tone/)]);
      expect(runFaults({ ...record, tone: { roots: null, rootsRun: said } }), record.file).toEqual([expect.stringMatching(/no tone of the whole bark/)]);
    }
    // the unit's fallen heads: the stone from the least to the most, the roots where a head lies in roots
    const lying = filesOf(headTable.fallen);
    expect(lying.length).toBeGreaterThan(0);
    for (const file of lying) expect(rootFaults(read(file), false), file).toEqual([]);
    const lyingRun = Object.values(headTable.fallen ?? {}).flatMap((head) => Object.values(head.tiers) as RunSaid[]);
    for (const record of lyingRun) expect(runFaults(record), record.file).toEqual([]);
    expect(lyingRun.some((record) => record.tone?.roots != null)).toBe(true);
    // take 40: a fallen head bears pale spots where the data's fallenPaleSpotsEach has nine numbers for its side (the head left of the walker's way, then the head right of
    // it; S04's fallen heads bear white lichen flakes, n3050 and the note of 12:54 PM MT, Dec 7), and none where it has 0. With spots its record says so (variant.lyingSpots)
    // and names the least, the mean and the greatest tone its bake wrote: none under the lying stone's own least, none over a spot's middle, some point paler than the lying
    // stone's palest, the mean no paler than that (few flecks, no wash: scratch trial P read as splashed paint), and the file holds what the record says
    const spotsEach = ('fallenPaleSpotsEach' in data.numbers ? (data.numbers as unknown as Record<string, { v: unknown }>).fallenPaleSpotsEach.v : [0, 0]) as (number[] | 0)[];
    const way = area.path.reduce((sum, point) => sum + point.p[0], 0) / area.path.length;
    const sideOf = (name: string): number => (area.solids.find((s) => s.name === name)!.centre[0] < way ? 0 : 1);
    type LyingSaid = ToneSaid & { file: string; variant?: { lyingSpots?: boolean } };
    const lyingStoneFaults = (b: Uint8Array, record: LyingSaid, spots: number[] | 0 | undefined): string[] => {
      const says = record.variant?.lyingSpots === true;
      if (spots === 0 || spots === undefined) return [...(says ? ['the record says pale spots on this lying head, and the data names none for it.'] : []), ...toneFaults(b, fallenStone, row, fallenTone, tol)];
      if (!says) return ['the data names pale spots for this lying head, and its record does not say they were laid.'];
      const said = record.tone?.stone;
      if (!Array.isArray(said) || said.length !== 3 || !said.every((v) => Number.isFinite(v))) return ['the record names no least, mean and greatest tone of the lying stone.'];
      const most = Math.max(fallenTone[1], spots[4]);
      const faults: string[] = [];
      if (!(said[0] <= said[1] && said[1] <= said[2])) faults.push(`the record's tones of the lying stone, ${JSON.stringify(said)}, do not rise from the least to the greatest.`);
      if (said[0] < fallenTone[0] - tol || said[2] > most + tol) faults.push(`the record's tones of the lying stone run from ${said[0]} to ${said[2]}: the data bounds them by ${fallenTone[0]} and ${most}.`);
      if (!(said[2] > fallenTone[1] + tol)) faults.push(`no point of the lying stone stands paler than its own palest, ${fallenTone[1]}: no spot.`);
      if (!(said[1] <= fallenTone[1] + tol)) faults.push(`the mean tone of the lying stone, ${said[1]}, is paler than its own palest, ${fallenTone[1]}: a wash, no flecks.`);
      return faults.length > 0 ? faults : toneFaults(b, fallenStone, row, [said[0], said[2]], tol);
    };
    const lyingRecords = Object.entries((headTable.fallen ?? {}) as unknown as Record<string, { tiers: Record<string, LyingSaid> }>).flatMap(([name, head]) => Object.values(head.tiers).map((record) => ({ name, record })));
    expect(spotsEach.length).toBe(2);
    for (const { name, record } of lyingRecords) expect(lyingStoneFaults(read(record.file), record, spotsEach[sideOf(name)]), record.file).toEqual([]);
    // broken copies, of a head with spots where the data has one: data that names none for it, a record silent on the spots, one silent on its tones, one paler than a spot's
    // middle, one with no spot, one washed pale, and a file whose stone is not as its record says
    const spotted = lyingRecords.find(({ name }) => spotsEach[sideOf(name)] !== 0);
    if (spotted) {
      const spots = spotsEach[sideOf(spotted.name)] as number[];
      const [b, r] = [read(spotted.record.file), spotted.record];
      const saidStone = r.tone!.stone!;
      const withStone = (stone: number[] | null): LyingSaid => ({ ...r, tone: { stone } });
      expect(spots.length).toBe((data.numbers.paleSpots.v as number[]).length);
      expect(spots[4]).toBeGreaterThan(fallenTone[1]);
      expect(has(lyingStoneFaults(b, r, 0), /the data names none for it/)).toBe(true);
      expect(has(lyingStoneFaults(b, r, 0), /bear a tone outside the data's/)).toBe(true);
      expect(has(lyingStoneFaults(b, { ...r, variant: {} }, spots), /does not say they were laid/)).toBe(true);
      expect(has(lyingStoneFaults(b, withStone(null), spots), /names no least, mean and greatest tone of the lying stone/)).toBe(true);
      expect(has(lyingStoneFaults(b, withStone([saidStone[0], saidStone[1], spots[4] * 2]), spots), /the data bounds them/)).toBe(true);
      expect(has(lyingStoneFaults(b, withStone([saidStone[0], saidStone[1], fallenTone[1]]), spots), /no spot/)).toBe(true);
      expect(has(lyingStoneFaults(b, withStone([saidStone[0], (fallenTone[1] + spots[4]) / 2, saidStone[2]]), spots), /a wash, no flecks/)).toBe(true);
      expect(has(lyingStoneFaults(b, withStone([saidStone[2], saidStone[1], saidStone[0]]), spots), /do not rise/)).toBe(true);
      const plain = (() => { const g = readGlb(b); const copy: Glb = { json: JSON.parse(JSON.stringify(g.json)) as Glb['json'], bin: new Uint8Array(g.bin) }; changeRows(copy, primOf(copy, fallenStone).attributes[row], (v) => v.map((x) => Math.min(x, fallenTone[1]))); return writeGlb(copy); })();
      expect(has(lyingStoneFaults(plain, r, spots), /run from/)).toBe(true);
    }
    // the fallen head of the unit before this one keeps its row's colour whole
    const before = filesOf(headTable.fallenBefore);
    expect(before.length).toBeGreaterThan(0);
    for (const file of before) expect(toneFaults(read(file), fallenStone, row, beforeTone, tol), file).toEqual([]);
    // broken copies of the sample head's heaviest file
    const tone = (b: Uint8Array): string[] => rootFaults(b);
    expect(has(tone(broken((g) => changeRows(g, primOf(g, roots).attributes[row], () => [rootTone]))), /bark of one tone/)).toBe(true);
    expect(has(tone(broken((g) => changeRows(g, primOf(g, roots).attributes[row], (r) => r.map((v) => Math.min(v, rootTone * 0.9))))), /none darker, or none paler/)).toBe(true);
    expect(has(tone(broken((g) => { delete primOf(g, roots).attributes[row]; })), new RegExp(`has no ${row}`))).toBe(true);
    expect(has(tone(broken((g) => changeRows(g, primOf(g, roots).attributes[row], (r) => r.map((v) => v * 2)))), /bear a tone outside the data's/)).toBe(true);
    expect(has(tone(broken((g) => { const a = primOf(g, roots).attributes; a[row] = a.COLOR_0; })), /is not one float a point/)).toBe(true);
    expect(has(tone(broken((g) => { g.json.materials!.find((m) => m.name === roots)!.name = 'some-other-bark'; })), /has no mesh of the material/)).toBe(true);
    expect(has(toneFaults(broken((g) => { primOf(g, plant).attributes[row] = primOf(g, roots).attributes[row]; }), plant, row, null, tol), /names no tone for it/)).toBe(true);
    // the standing stone: a record that is silent, one whose stone is of one tone, one paler than the data allows, and a file whose stone is not as its record says
    const full = headRecord(sources, FULL) as ToneSaid;
    const fullSaid = full.tone?.stone ?? [];
    expect(has(saidFaults({}, proud[0], proud[1]), /names no least, mean and greatest tone/)).toBe(true);
    expect(has(saidFaults({ tone: { stone: [proud[0], proud[0], proud[0]] } }, proud[0], proud[1]), /no point of the stone stands paler/)).toBe(true);
    expect(has(saidFaults({ tone: { stone: [fullSaid[0], fullSaid[1], Math.max(proud[0] + proud[1], spotTone) * 2] } }, proud[0], proud[1]), /the data bounds them/)).toBe(true);
    expect(has(saidFaults({ tone: { stone: [fullSaid[2], fullSaid[1], fullSaid[0]] } }, proud[0], proud[1]), /do not rise/)).toBe(true);
    const stoneOf = (b: Uint8Array): string[] => toneFaults(b, stone, row, [fullSaid[0], fullSaid[2]], tol);
    expect(has(stoneOf(broken((g) => { delete primOf(g, stone).attributes[row]; })), new RegExp(`has no ${row}`))).toBe(true);
    expect(has(stoneOf(broken((g) => changeRows(g, primOf(g, stone).attributes[row], () => [fullSaid[0]]))), /run from/)).toBe(true);
    expect(has(stoneOf(broken((g) => changeRows(g, primOf(g, stone).attributes[row], (r) => r.map((v) => v * 2)))), /bear a tone outside the data's/)).toBe(true);
    expect(has(toneFaults(bytes, roots, row, [rootTone, rootTone / 2], tol), /is not two numbers over 0, the lesser first/)).toBe(true);
    expect(has(toneFaults(bytes, roots, row, [rootRun[0] / 2, rootRun[1]], tol), /run from/)).toBe(true);
    // and of a fallen head's file: the whole stone at one tone, and the stone without its row
    const fallenBytes = read(lying[0]);
    const brokenFallen = (change: (glb: Glb) => void): Uint8Array => { const g = readGlb(fallenBytes); const copy: Glb = { json: JSON.parse(JSON.stringify(g.json)) as Glb['json'], bin: new Uint8Array(g.bin) }; change(copy); return writeGlb(copy); };
    expect(has(toneFaults(brokenFallen((g) => changeRows(g, primOf(g, fallenStone).attributes[row], () => [(fallenTone[0] + fallenTone[1]) / 2])), fallenStone, row, fallenTone, tol), /run from/)).toBe(true);
    expect(has(toneFaults(brokenFallen((g) => { delete primOf(g, fallenStone).attributes[row]; }), fallenStone, row, fallenTone, tol), new RegExp(`has no ${row}`))).toBe(true);
  });

  it("leaves the sample head's eyes, nose and mouth free of every root save those the data lays across the face on purpose (take 24; the lead's word on run v75): the record of every tier says which lines lie over each of the three, and each comes from rootsNotHeldOff; told from a record that is silent, from one silent on one height, and from one with a root of the list roots over an eye", () => {
    const heights = ['eyeZ', 'noseBaseZ', 'mouthZ'];
    const free = ['rootsNotHeldOff'];
    // the three heights are the data's own names: a starting number or a height measured on the sheet
    for (const name of heights) expect(data.numbers[name] ?? data.measured[name], name).toBeDefined();
    for (const name of [...free, 'roots']) expect(data.numbers[name], name).toBeDefined();
    const said = (): Record<string, { roots?: RootsSaid }> => JSON.parse(JSON.stringify(Object.fromEntries(TIERS.map((t) => [t, headTable.tiers[t]])))) as Record<string, { roots?: RootsSaid }>;
    expect(rootsOverFaults(said(), heights, free)).toEqual([]);
    // the take's own number: the sample head's roots bridge wider hollows than the other heads' do, which keep what they were baked with
    expect(data.numbers.rootBridgeM.v as number).toBeGreaterThan(data.numbers.variantRootBridgeM.v as number);
    let c = said();
    delete c[TIERS[0]].roots!.over;
    expect(has(rootsOverFaults(c, heights, free), /does not say which roots lie over the face/)).toBe(true);
    c = said();
    delete c[TIERS[0]].roots!.over![heights[1]];
    expect(has(rootsOverFaults(c, heights, free), /does not say which roots lie over the height "noseBaseZ"/)).toBe(true);
    c = said();
    c[TIERS[0]].roots!.over![heights[0]].push({ line: '0/3', list: 'roots', at: -0.52 });
    expect(has(rootsOverFaults(c, heights, free), /lies over the height "eyeZ", -0.52 m from the middle; the face is left free/)).toBe(true);
    // a root the data lays across the face on purpose may lie there, and is named: none is passed over in silence
    expect(rootsOverFaults(said(), heights, [])).toEqual(expect.arrayContaining([expect.stringMatching(/of the list "rootsNotHeldOff" lies over/)]));
  });

  it('is told from a table with a tier missing, misnamed, too heavy, with other maps, for another thing, or with one file twice', () => {
    const t = lighter[0];
    const told = (change: (table: { tiers: Record<string, TierRecord | undefined> }) => void, pattern: RegExp): boolean => {
      const table = copy();
      change(table);
      return has(tierFaults(table, keys, TIERS, FULL), pattern);
    };
    expect(told((c) => { delete c.tiers[t]; }, /no record for the tier/)).toBe(true);
    expect(told((c) => { c.tiers[t]!.tier = FULL; }, /says it is of the tier/)).toBe(true);
    expect(told((c) => { c.tiers[t]!.meshes[0].triangles = keys.triangles[t] + 1; }, /over the config's/)).toBe(true);
    expect(told((c) => { c.tiers[t]!.meshes = c.tiers[FULL]!.meshes; }, /no lighter than/)).toBe(true);
    expect(told((c) => { c.tiers[t]!.mapSize += 1; }, /px a side/)).toBe(true);
    expect(told((c) => { c.tiers[t]!.layoutSolid = 'another thing'; }, /not for the thing/)).toBe(true);
    expect(told((c) => { c.tiers[t]!.file = c.tiers[FULL]!.file; }, /two tiers name the file/)).toBe(true);
    expect(told((c) => { c.tiers[FULL]!.file = 'public/elsewhere/head.glb'; }, /not the one the config names/)).toBe(true);
    expect(told((c) => { c.tiers.other = c.tiers[t]; }, /no tier of the config/)).toBe(true);
    expect(has(tierFaults(headTable, { ...keys, triangles: { ...keys.triangles, [t]: 1 } }, TIERS, FULL), /over the config's/)).toBe(true);
  });

  it("bears the pale spots of the sample head, and of every other upright head the data frees for them, as flakes: the same found at every tier, a point of a flake's whole tone for each laid and no sliver among their triangles; told from a record that names more, from one with more laid than found, from a file with none and from a higher bound for a sliver", () => {
    // take 45: held beside S04 at twice the size the spots of take 44 read at the preview tier as white angular shards (a paler tone at the points of a thinned skin);
    // S04's lichen is roundish flakes in clusters. The bake lays them as thin crusts of the stone's own mesh (the data's lichenFlakes), found on the fine mesh so that every
    // tier bears the same ones
    const stone = data.materials.stone;
    const row = data.attributes.tone;
    const tol = numberOf('toneRowTolerance');
    const flakes = data.numbers.lichenFlakes.v as number[];
    const spots = data.numbers.paleSpots.v as number[];
    expect(flakes[0]).toBeGreaterThan(0);
    expect(flakes[7]).toBeGreaterThan(0);
    expect(flakes[7]).toBeLessThanOrEqual(1);
    const least = 1 + (spots[4] - 1) * flakes[7]; // the tone of the darkest flake
    // no triangle of a flake is a sliver (lichenFlakeSliverM; the first bake of take 45 left ten in one file, one of them without area); the slack is the length the data calls none
    const sliver = { leastM: numberOf('lichenFlakeSliverM'), slackM: numberOf('meshNoAreaM') };
    expect(sliver.leastM).toBeGreaterThan(sliver.slackM);
    const proud = data.numbers.proudTone.v as number[];
    expect(least).toBeGreaterThan(proud[0] + proud[1] + tol); // no point of the stone's own reaches a flake's tone
    type Said = { flakes?: FlakesSaid };
    const read = (file: string): Uint8Array => new Uint8Array(readFileSync(join(ROOT, file)));
    const area = areaOf(sources, UNIT);
    const sample = sampleHeadSolid(sources);
    const order = area.solids.filter((s) => s.kind === sample.kind && s.name !== sample.name && (s.turn_y_deg ?? 0) === 0).map((s) => s.name);
    const free = data.numbers.variantKeptFreeEach.v as string[][];
    expect(free.length).toBe(order.length);
    expect((data.numbers.variantKept.v as Record<string, unknown>).lichenFlakes).toEqual([]);
    const bearing: [string, Record<string, { file: string }>][] = [[sample.name, Object.fromEntries(TIERS.map((t) => [t, headRecord(sources, t)]))]];
    for (const [name, head] of Object.entries(headTable.others ?? {})) {
      if (free[order.indexOf(name)].includes('lichenFlakes')) bearing.push([name, head.tiers]);
      else for (const t of TIERS) expect((head.tiers[t] as Said).flakes, `${name} ${t}`).toBeUndefined();
    }
    expect(bearing.length).toBeGreaterThan(1);
    for (const [name, tiers] of bearing) {
      const first = (tiers[TIERS[0]] as Said).flakes;
      for (const t of TIERS) {
        const said = (tiers[t] as Said).flakes;
        expect(flakeFaults(read(tiers[t].file), stone, row, said, least, tol, sliver), `${name} ${t}`).toEqual([]);
        expect(said!.found, `${name} ${t}`).toEqual(first!.found);
      }
    }
    // broken copies: a record that names one flake more laid than the file has points of a flake's tone; one with more laid than found; no record; a file that bears none
    const [, tiers] = bearing[0];
    const said = (tiers[TIERS[0]] as Said).flakes!;
    const bytes = read(tiers[TIERS[0]].file);
    const glbOf = readGlb(bytes);
    const prim = primOf(glbOf, stone);
    const tones = rowsOf(glbOf, prim.attributes[row]);
    const colours = rowsOf(glbOf, prim.attributes.COLOR_0);
    const middles = tones.filter((v, k) => v[0] >= least - tol && colours[k][0] <= tol && colours[k][1] <= tol).length;
    expect(has(flakeFaults(bytes, stone, row, { ...said, found: [middles + 1, 0], laid: [middles + 1, 0], triangles: middles + 1 }, least, tol), /points of a flake's whole tone/)).toBe(true);
    expect(has(flakeFaults(bytes, stone, row, { ...said, laid: [said.found![0] + 1, said.laid![1]] }, least, tol), /flakes laid of/)).toBe(true);
    expect(has(flakeFaults(bytes, stone, row, undefined, least, tol), /names no flakes/)).toBe(true);
    // and a sliver is told: the same file held to a least height as large as a spot's least radius, under which many a sound triangle of a flake lies
    expect(has(flakeFaults(bytes, stone, row, said, least, tol, { leastM: spots[2], slackM: sliver.slackM }), /of the flakes' triangles on the mesh of .* are slivers/)).toBe(true);
    const none = Object.entries(headTable.others ?? {}).find(([name]) => !free[order.indexOf(name)].includes('lichenFlakes'));
    expect(none).toBeDefined();
    expect(has(flakeFaults(read(none![1].tiers[TIERS[0]].file), stone, row, said, least, tol), /points of a flake's whole tone/)).toBe(true);
  });

  it("keeps the stone of every tier's file under the data file's count of points, its triangles naming their points in two bytes each; told from a lower count and from a copy whose list is four bytes a point", () => {
    const under = numberOf('stonePointsUnder');
    for (const t of TIERS) {
      const b = new Uint8Array(readFileSync(join(ROOT, headRecord(sources, t).file)));
      expect(pointCountFaults(b, data.materials.stone, under), t).toEqual([]);
    }
    const stonePoints = readGlb(bytes).json.accessors![primOf(readGlb(bytes), data.materials.stone).attributes.POSITION].count;
    expect(has(pointCountFaults(bytes, data.materials.stone, stonePoints), /points in the file, not under/)).toBe(true);
    expect(has(pointCountFaults(broken((g) => { g.json.accessors![primOf(g, data.materials.stone).indices!].componentType = 5125; }), data.materials.stone, under), /other than two bytes/)).toBe(true);
    expect(has(pointCountFaults(bytes, 'no-such-material', under), /no mesh of/)).toBe(true);
  });

  it('has each lighter file as its record has it, in the agreed form, inside the same box, and is told from a copy of another length', () => {
    for (const t of lighter) {
      const r = headRecord(sources, t);
      const b = new Uint8Array(readFileSync(join(ROOT, r.file)));
      expect(modelFaults(b, sha(b), r, solid, limits), t).toEqual([]);
      const cut = modelFaults(b.subarray(0, b.length - 4), sha(b), r, solid, limits);
      expect(has(cut, /bytes, its record/), t).toBe(true);
      expect(has(cut, /cut short/), t).toBe(true);
    }
  });

  it('hands in the file of every tier where no tier is named, the tier\'s file alone where one is, at the same place, and stops on a name that is no tier', () => {
    const whole = sampleHead(sources);
    expect(whole.file).toBe(headRecord(sources, FULL).file);
    // the list the drawer reads (src/core/draw.ts, `BuiltModel.files`): every tier of the config, each with its own file of the table
    expect(Object.keys(whole.files ?? {}).sort()).toEqual([...TIERS].sort());
    for (const t of TIERS) {
      expect(whole.files?.[t], t).toBe(headRecord(sources, t).file);
      const thing = sampleHead(sources, t);
      expect(thing.file).toBe(headRecord(sources, t).file);
      expect(thing.files, t).toBeUndefined();
      expect({ ...thing, file: whole.file, files: whole.files }).toEqual(whole);
    }
    expect(filesFaults(whole, sources)).toEqual([]);
    // broken copies: a tier left out, a tier under another tier's file, a name that is no tier, no list at all
    const { [TIERS[0]]: _gone, ...fewer } = whole.files ?? {};
    expect(has(filesFaults({ ...whole, files: fewer }, sources), /names no file for the tier/)).toBe(true);
    expect(has(filesFaults({ ...whole, files: { ...whole.files, [TIERS[0]]: headRecord(sources, FULL).file } }, sources), /not the file the table has/)).toBe(TIERS[0] !== FULL);
    expect(has(filesFaults({ ...whole, files: { ...whole.files, 'no-such-tier': whole.file } }, sources), /is no tier of the config/)).toBe(true);
    expect(has(filesFaults({ ...whole, files: undefined }, sources), /hands in no list of files by tier/)).toBe(true);
    expect(new Set(TIERS.map((t) => sampleHead(sources, t).file)).size).toBe(TIERS.length);
    expect(() => sampleHead(sources, 'no-such-tier')).toThrow(/not a tier of the config/);
  });

  it("has beside each tier's file the height sheet of its stone, as that tier's own bake recorded it, named by the table under the file's own name; told from broken copies", () => {
    type SheetTable = Parameters<typeof sheetFaults>[0];
    const whole = headTable as unknown as SheetTable;
    const stone = data.materials.stone;
    const ending = (data as unknown as { heightSheet: { ending: string } }).heightSheet.ending;
    const last = (file: string): string => file.slice(file.lastIndexOf('/') + 1);
    const read = (file: string): { bytes: Uint8Array; sha256: string } | null => {
      if (!existsSync(join(ROOT, file))) return null;
      const b = new Uint8Array(readFileSync(join(ROOT, file)));
      return { bytes: b, sha256: sha(b) };
    };
    // the files of the other heads, the plinths, the fallen heads, the fallen head of the unit before and the stone floors and walls of the table (./others.test.ts, ./plinth.test.ts, ./fallen.test.ts, ./before.test.ts and ./stone.test.ts hold their sheets): their rows stand beside the sample head's
    const ofOthers = [...new Set([...Object.values(headTable.others ?? {}), ...Object.values(headTable.plinths ?? {}), ...Object.values(headTable.fallen ?? {}), ...Object.values(headTable.fallenBefore ?? {}), ...Object.values(headTable.stones ?? {})].flatMap((o) => Object.values(o.tiers).map((r) => last(r.file))))];
    const faults = (table: SheetTable = whole, reader = read): string[] => sheetFaults(table, TIERS, stone, ending, limits.hostedFileMaxMb, reader, ofOthers);
    const fresh = (): SheetTable => JSON.parse(JSON.stringify(headTable)) as SheetTable;
    const rowsOfTable = (table: SheetTable) => table.mapsByFile as Record<string, Record<string, { height: string; sizePx: number }>>;
    expect(faults()).toEqual([]);
    // the look reads a file's own row first and `maps` for every file alike: `maps` stays empty, and every tier's file has its row
    expect(headTable.maps).toEqual({});
    expect(Object.keys(rowsOfTable(whole)).sort()).toEqual([...TIERS.map((t) => last(headRecord(sources, t).file)), ...ofOthers].sort());
    // a row for a file that is neither a tier's nor another head's is still found
    expect(has(sheetFaults(whole, TIERS, stone, ending, limits.hostedFileMaxMb, read, ofOthers.slice(1)), /which is no file of a tier/)).toBe(ofOthers.length > 0);
    for (const t of TIERS) {
      const model = headRecord(sources, t).file;
      const sheet = whole.tiers[t]!.heightSheet!;
      const real = read(sheet.file)!;
      // the sheet's side is the side of the tier's maps, as the config has it; its depth and what it leaves in the blue are the data file's numbers
      expect(sheet.sizePx, t).toBe(keys.mapSide[t]);
      expect(sheet.depthM, t).toBe(numberOf('sheetDepthM'));
      expect(sheet.pitShadeUnder, t).toBe(numberOf('pitShadeUnderSheet'));
      let c = fresh();
      (c.maps as Record<string, unknown>)[stone] = { height: last(sheet.file) };
      expect(has(faults(c), /under `maps`/), t).toBe(true);
      c = fresh();
      delete rowsOfTable(c)[last(model)];
      expect(has(faults(c), /names no height sheet for the stone/), t).toBe(true);
      const other = TIERS.find((o) => o !== t)!;
      c = fresh();
      rowsOfTable(c)[last(model)][stone].height = last(whole.tiers[other]!.heightSheet!.file);
      expect(has(faults(c), /as the height sheet of/), t).toBe(true);
      c = fresh();
      rowsOfTable(c)[last(model)][stone].sizePx = sheet.sizePx / 2;
      expect(has(faults(c), /another side or other bytes/), t).toBe(true);
      c = fresh();
      delete c.tiers[t]!.heightSheet;
      expect(has(faults(c), /names no height sheet\./), t).toBe(true);
      c = fresh();
      c.tiers[t]!.heightSheet!.sizePx = sheet.sizePx / 2;
      expect(has(faults(c), /px a side, the tier's maps are/), t).toBe(true);
      c = fresh();
      c.tiers[t]!.heightSheet!.file = sheet.file.replace(ending, '.png');
      expect(has(faults(c), /not its model's name with/), t).toBe(true);
      const withFile = (b: Uint8Array | null) => (file: string) => (file === sheet.file ? (b === null ? null : { bytes: b, sha256: sha(b) }) : read(file));
      expect(has(faults(whole, withFile(null)), /does not lie at/), t).toBe(true);
      const bent = new Uint8Array(real.bytes);
      bent[bent.length - 20] ^= 1;
      expect(has(faults(whole, withFile(bent)), /not the file of its record/), t).toBe(true);
      expect(has(faults(whole, withFile(real.bytes.subarray(0, real.bytes.length - 4))), /bytes, its record/), t).toBe(true);
      const coloured = new Uint8Array(real.bytes);
      coloured[25] = 2;
      expect(has(faults(whole, withFile(coloured)), /not one grey channel of 8 bits/), t).toBe(true);
      const noPng = new Uint8Array(real.bytes);
      noPng[1] = 0x4a;
      expect(has(faults(whole, withFile(noPng)), /is no PNG/), t).toBe(true);
      expect(has(sheetFaults(whole, TIERS, stone, ending, real.bytes.length / (1024 * 1024) / 2, read), /over the size the site ships/), t).toBe(true);
    }
    const c = fresh();
    rowsOfTable(c)['another.glb'] = {};
    expect(has(faults(c), /which is no file of a tier/)).toBe(true);
  });
});

describe('the sample causeway head: what no eye of the walker sees', () => {
  type Thinned = { tiers: Record<string, (TierRecord & { unseen?: UnseenRecord }) | undefined> };
  const committed = readFileSync(join(BAKE, 'floors.json'), 'utf8');
  const shaOfText = (text: string): string => createHash('sha256').update(text, 'utf8').digest('hex');
  const today = groundText(world.ground, sources.config.walk as { eyeHeightM: number; bodyWidthM: number });
  const copy = (): Thinned => JSON.parse(JSON.stringify(headTable)) as Thinned;
  const faults = (t: Thinned, table = committed, now = today): string[] => unseenFaults(t, FULL, data.materials.stone, table, shaOfText(table), now);

  it("was thinned at the heaviest tier alone, from the walk's own ground as it is today, with nothing in sight moved", () => {
    expect(faults(headTable as Thinned)).toEqual([]);
    const u = (headTable as Thinned).tiers[FULL]!.unseen!;
    expect(u.gone).toBeGreaterThan(0);
    // the numbers the thinning went by stand in the data file, each with its note
    expect((data.numbers.unseenEyes.v as number[]).length).toBe(6);
    expect((data.numbers.unseenThin.v as number[]).length).toBe(5);
  });

  it("is told from a ground that moved, another table, a triangle in sight or of the ring that moved, one that came into sight, counts that do not hold, a lighter tier thinned so, or no record", () => {
    const moved = JSON.parse(today) as { eyeHeightM: number; floors: { shape: { centre: number[] } }[] };
    moved.floors[0].shape.centre[0] += 0.5;
    expect(faults(headTable as Thinned, committed, JSON.stringify(moved)).join(' ')).toMatch(/not what the walk makes of the layout today/);
    expect(faults(headTable as Thinned, committed, JSON.stringify({ ...moved, floors: (JSON.parse(today) as { floors: unknown[] }).floors, eyeHeightM: moved.eyeHeightM + 0.1 })).join(' ')).toMatch(/not what the walk makes/);
    expect(faults(headTable as Thinned, committed + ' ').join(' ')).toMatch(/another table of the walk's ground/);
    const set = (change: (u: UnseenRecord) => void): string => { const t = copy(); change(t.tiers[FULL]!.unseen!); return faults(t).join(' '); };
    expect(set((u) => { u.seenTrianglesMoved = 1; })).toMatch(/moved 1 triangles that an eye sees/);
    expect(set((u) => { u.ringTrianglesMoved = 3; })).toMatch(/moved 3 triangles of the ring/);
    expect(set((u) => { u.ringKept = u.unseen; })).toMatch(/counts do not hold/);
    expect(set((u) => { u.cameIntoSight = 2; })).toMatch(/brought 2 new triangles into sight/);
    expect(set((u) => { u.floorsSha256 = u.floorsSha256.replace(/^./, (c) => (c === '0' ? '1' : '0')); })).toMatch(/another table/);
    expect(set((u) => { u.gone += 1; })).toMatch(/the stone has/);
    // the flakes of lichen are laid after the thinning (take 45): the stone's count holds them, by the record's own word
    const flaked = copy();
    const said = (flaked.tiers[FULL] as { flakes?: { triangles?: number } }).flakes;
    expect(said?.triangles).toBeGreaterThan(0);
    said!.triangles! += 1;
    expect(faults(flaked).join(' ')).toMatch(/the stone has \d+ triangles, the thinning left \d+ and the flakes laid after it are \d+/);
    said!.triangles = 0.5;
    expect(faults(flaked).join(' ')).toMatch(/no whole count/);
    expect(set((u) => { u.thinnedFrom = u.gone - 1; })).toMatch(/counts do not hold/);
    expect(set((u) => { u.eyePlaces = 0; })).toMatch(/no eye place/);
    expect(set((u) => { u.nearestEyePlaceM = 0; })).toMatch(/nearest eye place/);
    const light = copy(); const t = TIERS.find((x) => x !== FULL)!;
    light.tiers[t]!.unseen = { ...light.tiers[FULL]!.unseen! };
    expect(faults(light).join(' ')).toMatch(new RegExp(`the tier "${t}" was thinned`));
    const none = copy(); delete none.tiers[FULL]!.unseen;
    expect(faults(none).join(' ')).toMatch(/does not say what was thinned out of sight/);
  });

  it("reads of a floor what tells where his eyes can be, and not what it is made of: a floor that names its ground kind gives the same text, a moved one another", () => {
    const walk = sources.config.walk as { eyeHeightM: number; bodyWidthM: number };
    expect(GROUND_KINDS.length).toBeGreaterThan(0);
    for (const kind of GROUND_KINDS) {
      const named = { ...world.ground, floors: world.ground.floors.map((f) => ({ ...f, ground: kind })) };
      expect(groundText(named, walk)).toBe(today);
    }
    const bare = { ...world.ground, floors: world.ground.floors.map((f) => { const { ground: _kind, ...rest } = f; return rest; }) };
    expect(groundText(bare, walk)).toBe(today);
    // a floor that names a kind and has moved is still told
    const first = world.ground.floors[0];
    const shape = JSON.parse(JSON.stringify(first.shape)) as { centre: number[] };
    shape.centre[0] += 0.5;
    const moved = { ...world.ground, floors: [{ ...first, shape: shape as unknown as typeof first.shape, ground: GROUND_KINDS[0] }, ...world.ground.floors.slice(1)] };
    const text = groundText(moved, walk);
    expect(text).not.toBe(today);
    expect(faults(headTable as Thinned, committed, text).join(' ')).toMatch(/not what the walk makes of the layout today/);
    // and so are a floor that falls where it did not, and one that is no floor in another unit's states
    const falls = { ...world.ground, floors: [{ ...first, fall: !first.fall }, ...world.ground.floors.slice(1)] };
    expect(groundText(falls, walk)).not.toBe(today);
    const shut = { ...world.ground, floors: [{ ...first, notIn: [...(first.notIn ?? []), UNIT] }, ...world.ground.floors.slice(1)] };
    expect(groundText(shut, walk)).not.toBe(today);
  });
});

describe('the sample causeway head: in the page', () => {
  it('names the tiers as the whole config has them', () => {
    const whole = (sources.config as unknown as { tiers: Record<string, unknown> }).tiers;
    expect([...TIERS].sort()).toEqual(Object.keys(whole).filter((name) => typeof whole[name] === 'object' && whole[name] !== null).sort());
  });

  it('is the same thing from the cut of the config that the page carries as from the whole config, at every tier', async () => {
    const paths = pathsForFolders(await gatherConfigPaths(ROOT));
    const page = { ...sources, config: cutToPaths(readRawConfig(ROOT), paths) } as unknown as typeof sources;
    expect((page.config as unknown as { tiers?: unknown }).tiers, 'the page carries the tiers of the config now: this test may read them').toBeUndefined();
    expect(sampleHead(page)).toEqual(sampleHead(sources));
    for (const t of TIERS) expect(sampleHead(page, t), t).toEqual(sampleHead(sources, t));
    const { sceneStill } = sources.config.formats;
    const [W, H] = [sceneStill.width ?? 0, sceneStill.height ?? 0];
    expect(closeWorkingCamera(page, W, H)).toEqual(closeWorkingCamera(sources, W, H));
  });
});

describe('the sample causeway head: its numbers', () => {
  it('has every number of the shape in the data file with a note that it is a starting number, and the measured heights in order', () => {
    expect(dataFaults(data, UNIT, HEIGHTS)).toEqual([]);
    expect(record.file).toBe(data.modelFile);
  });

  it('is told from a data file with a number without its note, a height out of order or a file elsewhere', () => {
    const first = Object.keys(data.numbers)[0];
    expect(has(dataFaults({ ...data, numbers: { ...data.numbers, [first]: { v: 1 } } }, UNIT, HEIGHTS), /no note/)).toBe(true);
    expect(has(dataFaults({ ...data, numbers: { ...data.numbers, [first]: { note: 'Starting number.' } } }, UNIT, HEIGHTS), /no value/)).toBe(true);
    expect(has(dataFaults({ ...data, measured: { ...data.measured, mouthZ: { v: heightOf('noseBaseZ') + 0.01 } } }, UNIT, HEIGHTS), /does not lie under/)).toBe(true);
    expect(has(dataFaults({ ...data, modelFile: 'public/elsewhere/head.glb' }, UNIT, HEIGHTS), /not a \.glb under/)).toBe(true);
  });
});

describe('the sample causeway head: no Blender module on this branch', () => {
  const texts = (dir: string) => readdirSync(dir, { withFileTypes: true })
    .filter((f) => f.isFile() && /\.(py|ts|json|md)$/.test(f.name) && !f.name.endsWith('.test.ts'))
    .map((f) => ({ name: f.name, text: readFileSync(join(dir, f.name), 'utf8') }));

  it('has no file beside the data file or beside this test that imports it', () => {
    expect(blenderFaults([...texts(BAKE), ...texts(HERE)])).toEqual([]);
  });

  it('is told from a script that does', () => {
    expect(blenderFaults([{ name: 'sculpt.py', text: 'import json\nimport bpy\n' }, { name: 'bake.py', text: '    from bpy import data\n' }])).toHaveLength(2);
  });
});
