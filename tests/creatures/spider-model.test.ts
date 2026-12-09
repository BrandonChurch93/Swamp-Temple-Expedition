// The spider's built body (kit/06-ASSETS.md, Built assets: "binary glTF (.glb) written by headless Blender, with
// skeletons ... inside for the creatures"; the lead's note n2440, point 3). The file the bake's script wrote is the
// bytes its record names, and it is what the rig and the look are promised: one mesh of the kit's material with
// UVs, hung on one skeleton whose bones are the record's by name, and how long the look draws the coat as one
// number a point under the name its record says. The drawing hands in one thing, the whole file with the bones of
// the tick, under the spider's one part. Its points carry a tone too, one number a point, which the look lays onto
// the surface's colour (the lead's note n2900, point 3). Beside it lies a thinner file for the tiers that draw fewer
// (the same note, point 5): the same skin, skeleton, bones and material with fewer hairs, handed by tier from the
// drawing. Each check is shown once failing on a broken copy of what it guards.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { faultsOf, type DrawList } from '../../src/core/draw.ts';
import { SPIDER_PART, drawing, lighterFiles, modelFile } from '../../src/creatures/spider/draw.ts';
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

/** How many bones the file has: the body's, the abdomen's, two fangs', two feelers', and three for each of eight legs. */
const BONES = 30;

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
  const [least, most] = [all.reduce((a, b) => Math.min(a, b), Infinity), all.reduce((a, b) => Math.max(a, b), -Infinity)];
  if (rows.length > 0 && (least !== coat.least || most !== coat.most)) faults.push(`the coat: it runs from ${least} to ${most}, its record says ${coat.least} to ${coat.most}.`);
  return faults;
}

describe('the spider\'s built body', () => {
  it('is the file its record names: one skin of the kit\'s material with UVs over one skeleton of 30 bones', () => {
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
    // Weights held as whole numbers that the file does not mark as shares of their most (pipeline/blender/spider/pack.py writes them as shares).
    const weightsAt = file.json.meshes![0].primitives[0].attributes.WEIGHTS_0;
    expect(file.json.accessors![weightsAt].normalized).toBe(true);
    expect(changed((json) => { delete json.accessors![weightsAt].normalized; }).join(' ')).toMatch(/not each hung on bones/);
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

/** What is wrong with the tone of a file against what its record says of it: one float a point over nought, under the record's name. */
function toneFaults(json: Gltf, bin: Uint8Array, tone: { attribute: string; count: number; least: number; most: number }): string[] {
  const prim = json.meshes?.[0]?.primitives[0];
  const index = prim?.attributes[tone.attribute];
  if (prim === undefined || index === undefined) return [`the tone: the mesh holds no attribute ${tone.attribute}.`];
  const rows = rowsOf(json, bin, index);
  const points = prim.attributes.POSITION === undefined ? 0 : (json.accessors?.[prim.attributes.POSITION]?.count ?? 0);
  const faults: string[] = [];
  if (rows.length !== points || rows.length !== tone.count) faults.push(`the tone: ${rows.length} numbers for ${points} points, its record says ${tone.count}.`);
  if (rows.some((row) => row.length !== 1 || !(row[0] > 0))) faults.push('the tone: a point holds no one number over nought.');
  const all = rows.map((row) => row[0]);
  const [least, most] = [all.reduce((a, b) => Math.min(a, b), Infinity), all.reduce((a, b) => Math.max(a, b), -Infinity)];
  if (rows.length > 0 && (Math.abs(least - tone.least) > 1e-5 || Math.abs(most - tone.most) > 1e-5)) faults.push(`the tone: it runs from ${least} to ${most}, its record says ${tone.least} to ${tone.most}.`);
  return faults;
}

describe('the tone the built body carries in its own points', () => {
  it('is one number a point over nought under the record\'s name, dark on the skin and paler toward a hair\'s tip, and fails on a file without it and on a record of another count', () => {
    expect(toneFaults(file.json, file.bin, body.tone)).toEqual([]);
    // The skin is darkened and a hair's tip is not: the tone tells the two apart.
    expect(body.tone.least).toBeLessThan(body.tone.most);
    const bare = unpack(bytes);
    delete bare.json.meshes![0].primitives[0].attributes[body.tone.attribute];
    expect(toneFaults(bare.json, bare.bin, body.tone).join(' ')).toMatch(/holds no attribute/);
    expect(toneFaults(file.json, file.bin, { ...body.tone, count: body.tone.count + 1 }).join(' ')).toMatch(/its record says/);
    expect(toneFaults(file.json, file.bin, { ...body.tone, least: body.tone.most }).join(' ')).toMatch(/it runs from/);
  });
});

/** The tiers of the config by how many samples each takes, the fewest first: what the thinner file is named and handed by. */
const tiers = Object.entries(sources.config.tiers as unknown as Record<string, unknown>)
  .flatMap(([name, tier]) => (typeof tier === 'object' && tier !== null && typeof (tier as { samples?: unknown }).samples === 'number' ? [{ name, samples: (tier as { samples: number }).samples }] : []))
  .sort((a, b) => a.samples - b.samples);
const fullest = tiers[tiers.length - 1];
const lighter = tiers.filter((tier) => tier.samples < fullest.samples);
/** The thinner file: the body's own path with the name of the lightest tier before its ending. */
const thinFile = kept.file.replace(/\.glb$/, `.${lighter[0].name}.glb`);
const thinBytes = new Uint8Array(readFileSync(resolve(ROOT, thinFile)));
const thin = unpack(thinBytes);
const thinKept: ModelRecord = { ...kept, file: thinFile, sha256: body.thin.sha256, bytes: body.thin.bytes, restSpanM: body.thin.restSpanM };
/** The place of the thinner file is the body's folder under another name: that one check of the body's own place is not asked of it. */
const butPlace = (faults: string[]): string[] => faults.filter((fault) => !fault.startsWith('the place'));
const trianglesOf = (json: Gltf): number => (json.accessors?.[(json.meshes![0].primitives[0] as unknown as { indices: number }).indices]?.count ?? 0) / 3;
const jointsOf = (json: Gltf): (string | undefined)[] => (json.skins?.[0]?.joints ?? []).map((index) => json.nodes?.[index]?.name);
const materialsOf = (json: Gltf): (string | undefined)[] => (json.materials ?? []).map((material) => material.name);
/** What is wrong with a thinner file beside the whole one: the same bones in the same order, the same materials, and fewer triangles. */
function thinnerFaults(whole: Gltf, other: Gltf): string[] {
  const faults: string[] = [];
  if (JSON.stringify(jointsOf(other)) !== JSON.stringify(jointsOf(whole))) faults.push('the thinner file\'s bones are not the whole file\'s, each in its place');
  if (JSON.stringify(materialsOf(other)) !== JSON.stringify(materialsOf(whole))) faults.push('the thinner file\'s materials are not the whole file\'s');
  if (!(trianglesOf(other) < trianglesOf(whole))) faults.push(`the thinner file has ${trianglesOf(other)} triangles, the whole one ${trianglesOf(whole)}: it is no thinner`);
  return faults;
}

describe('the thinner file of the spider\'s built body', () => {
  it('is the file its record names: the same skin over the same 30 bones in the same material, with fewer triangles', () => {
    expect(lighter.length).toBeGreaterThan(0);
    expect(butPlace(modelFaults(thinBytes, thinKept, bar))).toEqual([]);
    expect(thinFile.startsWith(kept.file.slice(0, kept.file.lastIndexOf('/') + 1))).toBe(true);
    expect(thinnerFaults(file.json, thin.json)).toEqual([]);
    expect(coatFaults(thin.json, thin.bin, body.thin.coat)).toEqual([]);
    expect(toneFaults(thin.json, thin.bin, body.thin.tone)).toEqual([]);
    expect((thin.json as unknown as { animations?: unknown[] }).animations ?? []).toEqual([]);
  });

  it('fails on a broken copy of each thing it guards', () => {
    // One byte changed, and the whole file's record held against the thinner file.
    const flipped = thinBytes.slice();
    flipped[flipped.length - 1] ^= 1;
    expect(modelFaults(flipped, thinKept, bar).join(' ')).toMatch(/sha256/);
    expect(butPlace(modelFaults(thinBytes, { ...thinKept, sha256: kept.sha256, bytes: kept.bytes }, bar)).join(' ')).toMatch(/the bytes/);
    // The whole file beside itself is no thinner; a file with a bone under another name, or of another material, is not the same body.
    expect(thinnerFaults(file.json, file.json).join(' ')).toMatch(/it is no thinner/);
    const renamed = unpack(thinBytes);
    nodeOf(renamed.json, kept.bones[kept.bones.length - 1]).name = 'other';
    expect(thinnerFaults(file.json, renamed.json).join(' ')).toMatch(/bones are not the whole file's/);
    const dressed = unpack(thinBytes);
    dressed.json.materials![0].name = 'other';
    expect(thinnerFaults(file.json, dressed.json).join(' ')).toMatch(/materials are not the whole file's/);
    // A thinner file without the coat or the tone.
    const bare = unpack(thinBytes);
    delete bare.json.meshes![0].primitives[0].attributes[body.thin.coat.attribute];
    delete bare.json.meshes![0].primitives[0].attributes[body.thin.tone.attribute];
    expect(coatFaults(bare.json, bare.bin, body.thin.coat).join(' ')).toMatch(/holds no attribute/);
    expect(toneFaults(bare.json, bare.bin, body.thin.tone).join(' ')).toMatch(/holds no attribute/);
  });

  it('is named in the record for the tiers of the whole config that take fewer samples than its fullest, the fewest first, and is told from a record that names another', () => {
    // The page carries a cut of the config without its tiers, so the drawing reads the tiers' names from the record; here the record is held to the whole config.
    const tierFaults = (named: readonly string[]): string[] => (JSON.stringify(named) === JSON.stringify(lighter.map((tier) => tier.name)) ? [] : [`the record names the tiers ${named.join(', ')}, the config has ${lighter.map((tier) => tier.name).join(', ')}`]);
    expect(lighter.length).toBeGreaterThan(0);
    expect(tierFaults((body.thin as unknown as { tiers: string[] }).tiers)).toEqual([]);
    // Broken: a record that also names the fullest tier, one that names none, and one in another order.
    expect(tierFaults([...lighter.map((tier) => tier.name), fullest.name]).join(' ')).toMatch(/the record names the tiers/);
    expect(tierFaults([]).join(' ')).toMatch(/the record names the tiers/);
    if (lighter.length > 1) expect(tierFaults(lighter.map((tier) => tier.name).reverse()).join(' ')).toMatch(/the record names the tiers/);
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
      // By tier: the thinner file under every tier that takes fewer samples than the fullest, and no file under the fullest.
      const byTier = thing.files ?? {};
      for (const tier of lighter) if (byTier[tier.name] !== thinFile) faults.push(`thing ${i} hands the tier ${tier.name} the file ${byTier[tier.name]}, not the thinner ${thinFile}`);
      for (const name of Object.keys(byTier)) if (!lighter.some((tier) => tier.name === name)) faults.push(`thing ${i} hands a file to "${name}", which is no tier that draws fewer`);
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
    // The files by tier: what the drawing hands is what its own function gives, and each broken copy is refused.
    expect(one.files).toEqual(lighterFiles(world));
    expect(Object.keys(one.files ?? {}).sort()).toEqual(lighter.map((tier) => tier.name).sort());
    expect(handFaults([{ ...one, files: undefined }]).join(' ')).toMatch(/not the thinner/);
    expect(handFaults([{ ...one, files: { ...one.files, [lighter[0].name]: kept.file } }]).join(' ')).toMatch(/not the thinner/);
    expect(handFaults([{ ...one, files: { ...one.files, [fullest.name]: thinFile } }]).join(' ')).toMatch(/no tier that draws fewer/);
    expect(faultsOf([{ ...one, files: { ...one.files, [lighter[0].name]: '' } }], units).join(' ')).toMatch(/files by tier/);
    expect(faultsOf([...things, { ...one }], units).join(' ')).toMatch(/stand twice/);
  });
});
