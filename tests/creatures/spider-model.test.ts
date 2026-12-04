// The spider's built body (kit/06-ASSETS.md, Built assets: "binary glTF (.glb) written by headless Blender, with
// skeletons ... inside for the creatures"; the lead's note n2440, point 3). The file the bake's script wrote is the
// bytes its record names, and it is what the rig and the look are promised: one mesh of the kit's material with
// UVs, hung on one skeleton whose bones are the record's by name, and how long the look draws the coat as one
// number a point under the name its record says. The drawing hands in one thing, the whole file with the bones of
// the tick, under the spider's one part. Each check is shown once failing on a broken copy of what it guards.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { faultsOf, type DrawList } from '../../src/core/draw.ts';
import { SPIDER_PART, drawing, modelFile } from '../../src/creatures/spider/draw.ts';
import { spiderNumbers } from '../../src/creatures/spider/rig.ts';
import record from '../../src/creatures/spider/model.json';
import body from '../../src/creatures/spider/body.json';
import { ROOT, atCutWebs, fighter, hallWorld, run, sources } from './hall.ts';
import { modelFaults, pack, rowsOf, spanOf, unpack, type Gltf, type ModelBar, type ModelRecord } from './model.ts';

const world = hallWorld(true);
const n = spiderNumbers(world);
const repo = (sources.config as unknown as { repo: { hostedFileMaxMb: number; branch: string } }).repo;
const bar: ModelBar = { unit: n.unit, size: n.body, maxMb: repo.hostedFileMaxMb, mainBranch: repo.branch };
// The file's path is the config's, under the folder its record names. The spider has no spine: its record names none.
const kept: ModelRecord = { file: modelFile(world), sha256: body.sha256, bytes: body.bytes, skin: body.skin, skeleton: body.skeleton, bones: body.bones.map((bone) => bone.name), material: body.material, restSpanM: body.restSpanM, script: record.script, command: record.command };
const bytes = new Uint8Array(readFileSync(resolve(ROOT, kept.file)));
const file = unpack(bytes);

/** How many bones the file has: the body's, the abdomen's, two fangs', and three for each of eight legs. */
const BONES = 28;

/** A copy of the file with its text part changed, and the record of that copy's own bytes: only what was changed is wrong with it. */
function changed(change: (json: Gltf) => void): string[] {
  const { json, bin } = unpack(bytes);
  change(json);
  return modelFaults(pack(json, bin), kept, bar).filter((fault) => !fault.startsWith('the bytes'));
}
const nodeOf = (json: Gltf, name: string) => json.nodes!.find((node) => node.name === name)!;

/** What is wrong with the coat of a file against what its record says of it: one float a point, from nought to one, under the record's name. */
function coatFaults(json: Gltf, bin: Uint8Array, coat: { attribute: string; count: number; least: number; most: number; over0: number }): string[] {
  const prim = json.meshes?.[0]?.primitives[0];
  const index = prim?.attributes[coat.attribute];
  if (prim === undefined || index === undefined) return [`the coat: the mesh holds no attribute ${coat.attribute}.`];
  const rows = rowsOf(json, bin, index);
  const points = prim.attributes.POSITION === undefined ? 0 : (json.accessors?.[prim.attributes.POSITION]?.count ?? 0);
  const faults: string[] = [];
  if (rows.length !== points || rows.length !== coat.count) faults.push(`the coat: ${rows.length} numbers for ${points} points, its record says ${coat.count}.`);
  if (rows.some((row) => row.length !== 1 || !(row[0] >= 0 && row[0] <= 1))) faults.push('the coat: a point holds no one number from nought to one.');
  const all = rows.map((row) => row[0]);
  const over = all.filter((v) => v > 0).length;
  if (over !== coat.over0) faults.push(`the coat: ${over} points are over nought, its record says ${coat.over0}.`);
  if (rows.length > 0 && (Math.min(...all) !== coat.least || Math.max(...all) !== coat.most)) faults.push(`the coat: it runs from ${Math.min(...all)} to ${Math.max(...all)}, its record says ${coat.least} to ${coat.most}.`);
  return faults;
}

describe('the spider\'s built body', () => {
  it('is the file its record names: one skin of the kit\'s material with UVs over one skeleton of 28 bones', () => {
    expect(modelFaults(bytes, kept, bar)).toEqual([]);
    expect(kept.bones.length).toBe(BONES);
    expect(new Set(kept.bones).size).toBe(BONES);
    // The round trip of the test's own tools changes nothing but the bytes.
    expect(changed(() => {})).toEqual([]);
    // The record's span is the mesh's own at rest, and the body lies about its own middle from side to side.
    const span = spanOf(file.json, file.bin);
    for (let i = 0; i < 3; i++) { expect(span.low[i]).toBeCloseTo(body.restSpanM.low[i], 3); expect(span.high[i]).toBeCloseTo(body.restSpanM.high[i], 3); }
    // The file holds no action: the page sets every bone from the rig.
    expect((file.json as unknown as { animations?: unknown[] }).animations ?? []).toEqual([]);
  });

  it('fails on a broken copy of each thing it guards', () => {
    // One byte of the file changed: it is no longer what the script wrote.
    const flipped = bytes.slice();
    flipped[flipped.length - 1] ^= 1;
    expect(modelFaults(flipped, kept, bar).join(' ')).toMatch(/sha256/);
    // A record that names the main branch as the script's home, or no command.
    expect(modelFaults(bytes, { ...kept, script: { ...kept.script, branch: repo.branch } }, bar).join(' ')).toMatch(/the recipe/);
    expect(modelFaults(bytes, { ...kept, command: [] }, bar).join(' ')).toMatch(/no command/);
    // A file in another unit's folder, and a file over the size of a shipped one.
    expect(modelFaults(bytes, { ...kept, file: kept.file.replaceAll(n.unit, 'elsewhere') }, bar).join(' ')).toMatch(/the place/);
    expect(modelFaults(bytes, kept, { ...bar, maxMb: 0 }).join(' ')).toMatch(/the size/);
    // No skeleton, and a mesh that hangs on none.
    expect(changed((json) => { json.skins = []; }).join(' ')).toMatch(/the file holds 0/);
    expect(changed((json) => { delete json.nodes!.find((node) => node.mesh !== undefined)!.skin; }).join(' ')).toMatch(/hangs on no skeleton/);
    // A bone under a name the drawer does not keep, a bone the record does not name, and a record with a bone the file lacks.
    const last = kept.bones[kept.bones.length - 1];
    expect(changed((json) => { nodeOf(json, last).name = 'fang.right'; }).join(' ')).toMatch(/a name the page's drawer does not keep/);
    expect(changed((json) => { nodeOf(json, last).name = 'other'; }).join(' ')).toMatch(/its bones are not the record's/);
    expect(modelFaults(bytes, { ...kept, bones: [...kept.bones, 'wing'] }, bar).join(' ')).toMatch(/the file lacks \[wing\]/);
    // A material under another name, no normals, no UVs, no weights.
    expect(changed((json) => { json.materials![0].name = 'other'; }).join(' ')).toMatch(/a material is named other/);
    expect(changed((json) => { delete json.meshes![0].primitives[0].attributes.NORMAL; }).join(' ')).toMatch(/no normals/);
    expect(changed((json) => { delete json.meshes![0].primitives[0].attributes.TEXCOORD_0; }).join(' ')).toMatch(/no UVs/);
    expect(changed((json) => { delete json.meshes![0].primitives[0].attributes.WEIGHTS_0; }).join(' ')).toMatch(/not each hung on bones/);
    // A record of another span.
    expect(modelFaults(bytes, { ...kept, restSpanM: { low: kept.restSpanM.low.map((v) => v / 2), high: kept.restSpanM.high } }, bar).join(' ')).toMatch(/the span: on axis 0/);
  });
});

describe('the coat the built body carries in its own points', () => {
  it('is one number a point from nought to one under the record\'s name, and fails on a file without it and on a record of another count', () => {
    expect(coatFaults(file.json, file.bin, body.coat)).toEqual([]);
    const bare = unpack(bytes);
    delete bare.json.meshes![0].primitives[0].attributes[body.coat.attribute];
    expect(coatFaults(bare.json, bare.bin, body.coat).join(' ')).toMatch(/holds no attribute/);
    expect(coatFaults(file.json, file.bin, { ...body.coat, count: body.coat.count + 1 }).join(' ')).toMatch(/its record says/);
    expect(coatFaults(file.json, file.bin, { ...body.coat, over0: 0 }).join(' ')).toMatch(/over nought/);
  });
});

describe('the drawing of the spider\'s built body', () => {
  const units = Object.keys(sources.config.units);
  const names = (file.json.skins?.[0]?.joints ?? []).map((index) => file.json.nodes?.[index]?.name);
  /** What is wrong with what is handed in for the spider: one built model, the whole file, with bones the file holds. */
  function handFaults(things: DrawList): string[] {
    const faults: string[] = [];
    if (things.length !== 1) faults.push(`${things.length} things are handed in for the one spider`);
    things.forEach((thing, i) => {
      if (thing.is !== 'model') { faults.push(`thing ${i} is no built model`); return; }
      if (thing.file !== kept.file) faults.push(`thing ${i} names the file ${thing.file}, not ${kept.file}`);
      if (thing.part !== SPIDER_PART) faults.push(`thing ${i} goes under the part ${thing.part}`);
      if (thing.node !== undefined) faults.push(`thing ${i} names a node: the body is one skin, drawn whole`);
      const set = Object.keys(thing.bones ?? {});
      if (set.length !== BONES - 1) faults.push(`thing ${i} sets ${set.length} bones: every bone but the body's is set, ${BONES - 1}`);
      for (const name of set) if (!names.includes(name)) faults.push(`thing ${i} sets a bone "${name}" the file's skeleton does not hold`);
    });
    return faults;
  }

  it('hands in one thing: the whole file, its place and the bones of the tick, under the spider\'s one part', () => {
    // The first tick of a fight in the hall, from the walk's own preset.
    const [first] = run(world, atCutWebs(world, sources.config.seed), 1, fighter(world, { hits: true, stepsBack: true }));
    const things = drawing.draw(first.spider, first.state.tick, world);
    expect(faultsOf(things, units)).toEqual([]);
    expect(handFaults(things)).toEqual([]);
    const one = things[0] as Extract<DrawList[number], { is: 'model' }>;
    expect(faultsOf([{ ...one, node: body.skin }], units).join(' ')).toMatch(/a node and bones/);
    expect(handFaults([{ ...one, node: body.skin }]).join(' ')).toMatch(/names a node/);
    expect(handFaults([{ ...one, bones: {} }]).join(' ')).toMatch(/sets 0 bones/);
    expect(handFaults([{ ...one, bones: { ...one.bones, wing: { q: [0, 0, 0, 1] } } }]).join(' ')).toMatch(/a bone "wing"/);
    expect(handFaults([...things, { ...one }]).join(' ')).toMatch(/2 things are handed in/);
    expect(faultsOf([...things, { ...one }], units).join(' ')).toMatch(/stand twice/);
  });
});
