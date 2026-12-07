// The build writes every model of the site again with its geometry as compressed buffers (src/build/pack-model.ts,
// src/build/pack-site.ts; the lead's note n3040). Held here: the file gets smaller, the page's own loader reads
// every attribute and every index back byte for byte, a reader by code gets the plain bytes back, and what the
// packer does not pack it leaves untouched. The models are shapes of the tests' own, made by code.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { MeshoptEncoder } from 'meshoptimizer';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { modelLoader } from '../../src/core/models.ts';
import { PACKED_EXTENSION, isPacked, packModel, plainModel, readGlb, writeGlb } from '../../src/build/pack-model.ts';
import { MODEL_ENDING, packSite } from '../../src/build/pack-site.ts';
import { model, sheet } from './packed/sheet.mjs';

const SIDE = 24;
const PICTURE = Uint8Array.from({ length: 67 }, (_, k) => (k * 37 + 11) % 256);
const pad4 = (n) => (n + 3) & ~3;
const whole = (bytes) => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
const bytesOf = (array) => new Uint8Array(array.buffer, array.byteOffset, array.byteLength);

/**
 * A waved sheet of floats, as a pipeline writes a model: its places, its normals and its uvs each in a view of
 * its own, its triangles as 16-bit indices, one matrix as a skin would hold it, and a picture's bytes that no
 * material names. `side` is its quads a side.
 */
function floatModel(side = SIDE) {
  const count = (side + 1) * (side + 1);
  const place = new Float32Array(count * 3); const normal = new Float32Array(count * 3); const uv = new Float32Array(count * 2);
  for (let j = 0, k = 0; j <= side; j += 1) for (let i = 0; i <= side; i += 1, k += 1) {
    const u = i / side; const v = j / side;
    place.set([u * 2 - 1, 0.2 * Math.sin(u * 9) * Math.cos(v * 7), v * 2 - 1], k * 3);
    normal.set([0, 1, 0], k * 3);
    uv.set([u, v], k * 2);
  }
  const index = new Uint16Array(side * side * 6);
  for (let j = 0, k = 0; j < side; j += 1) for (let i = 0; i < side; i += 1, k += 6) {
    const a = j * (side + 1) + i; const b = a + 1; const c = a + side + 1; const d = c + 1;
    index.set([a, c, b, b, c, d], k);
  }
  const matrix = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const runs = [bytesOf(place), bytesOf(normal), bytesOf(uv), bytesOf(index), bytesOf(matrix), PICTURE];
  const views = []; let at = 0;
  for (const run of runs) { views.push({ buffer: 0, byteOffset: at, byteLength: run.length }); at += pad4(run.length); }
  const bin = new Uint8Array(at);
  runs.forEach((run, k) => bin.set(run, views[k].byteOffset));
  const json = {
    asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, name: 'sheet' }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0, NORMAL: 1, TEXCOORD_0: 2 }, indices: 3 }] }],
    accessors: [
      { bufferView: 0, componentType: 5126, count, type: 'VEC3', min: [-1, -0.2, -1], max: [1, 0.2, 1] },
      { bufferView: 1, componentType: 5126, count, type: 'VEC3' },
      { bufferView: 2, componentType: 5126, count, type: 'VEC2' },
      { bufferView: 3, componentType: 5123, count: index.length, type: 'SCALAR' },
      { bufferView: 4, componentType: 5126, count: 1, type: 'MAT4' },
    ],
    images: [{ bufferView: 5, mimeType: 'image/png' }],
    buffers: [{ byteLength: bin.length }], bufferViews: views,
  };
  return { bytes: writeGlb(json, bin), runs };
}

/** Every attribute and the index of the one mesh the page's loader reads out of a file, as bytes by name. */
async function readByLoader(bytes) {
  const { scene } = await modelLoader().parseAsync(whole(bytes), '');
  const meshes = [];
  scene.traverse((o) => { if (o.isMesh) meshes.push(o); });
  expect(meshes.length).toBe(1);
  const out = { index: Buffer.from(bytesOf(meshes[0].geometry.index.array)) };
  for (const [name, attribute] of Object.entries(meshes[0].geometry.attributes)) {
    // An attribute of a view with rows of several kinds is read through the view's whole rows.
    const array = attribute.isInterleavedBufferAttribute ? attribute.data.array : attribute.array;
    out[name] = Buffer.from(bytesOf(array));
  }
  return out;
}

/** The bytes of each view of a plain file, in the views' order. */
function viewsOf(bytes) {
  const { json, bin } = readGlb(bytes);
  return json.bufferViews.map((view) => Buffer.from(bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength)));
}

beforeAll(async () => { await MeshoptEncoder.ready; await MeshoptDecoder.ready; });

describe('a model written again with its geometry as compressed buffers', () => {
  it('is smaller, names the extension as used and required, and keeps a picture inside it as it was', () => {
    const { bytes } = floatModel();
    const packed = packModel(bytes, MeshoptEncoder);
    expect(packed.length).toBeLessThan(bytes.length);
    const { json, bin } = readGlb(packed);
    expect(isPacked(json)).toBe(true);
    expect(json.extensionsUsed).toContain(PACKED_EXTENSION);
    expect(json.extensionsRequired).toContain(PACKED_EXTENSION);
    // The second buffer is only named: the file carries one.
    expect(json.buffers.length).toBe(2);
    expect(json.buffers[1].extensions[PACKED_EXTENSION].fallback).toBe(true);
    expect(json.buffers[1].uri).toBeUndefined();
    // Places, normals and uvs as rows, the triangles as a sequence, each with no filter: nothing is rounded.
    const modes = json.bufferViews.map((view) => view.extensions?.[PACKED_EXTENSION]?.mode ?? null);
    expect(modes.slice(0, 4)).toEqual(['ATTRIBUTES', 'ATTRIBUTES', 'ATTRIBUTES', 'INDICES']);
    for (const view of json.bufferViews) if (view.extensions) expect(view.extensions[PACKED_EXTENSION].filter).toBe('NONE');
    // The picture lies in the file byte for byte, in a view that is not compressed.
    const picture = json.bufferViews[json.images[0].bufferView];
    expect(picture.extensions).toBeUndefined();
    expect(picture.buffer).toBe(0);
    expect(Buffer.from(bin.subarray(picture.byteOffset, picture.byteOffset + picture.byteLength)).equals(Buffer.from(PICTURE))).toBe(true);
  });

  it('is read by the page\'s loader byte for byte as the file it was made from: every attribute and the index', async () => {
    const { bytes } = floatModel();
    const plain = await readByLoader(bytes);
    const packed = await readByLoader(packModel(bytes, MeshoptEncoder));
    expect(Object.keys(packed)).toEqual(Object.keys(plain));
    expect(Object.keys(plain).sort()).toEqual(['index', 'normal', 'position', 'uv']);
    for (const name of Object.keys(plain)) expect(packed[name].equals(plain[name]), name).toBe(true);
  });

  it('is read back the same where the rows of a view hold several kinds of numbers (quantized corners)', async () => {
    const bytes = model(sheet(), null);
    const packedBytes = packModel(bytes, MeshoptEncoder);
    expect(packedBytes.length).toBeLessThan(bytes.length);
    const plain = await readByLoader(bytes);
    const packed = await readByLoader(packedBytes);
    expect(Object.keys(packed)).toEqual(Object.keys(plain));
    for (const name of Object.keys(plain)) expect(packed[name].equals(plain[name]), name).toBe(true);
  });

  it('gives a reader by code its plain bytes back: every view as it was, one buffer, no word of the extension', () => {
    const { bytes, runs } = floatModel();
    const back = plainModel(packModel(bytes, MeshoptEncoder), MeshoptDecoder);
    const { json } = readGlb(back);
    expect(isPacked(json)).toBe(false);
    expect(json.extensionsUsed).toBeUndefined();
    expect(json.extensionsRequired).toBeUndefined();
    expect(json.buffers).toEqual([{ byteLength: json.buffers[0].byteLength }]);
    expect(JSON.stringify(json)).not.toContain(PACKED_EXTENSION);
    const views = viewsOf(back);
    expect(views.length).toBe(runs.length);
    runs.forEach((run, k) => expect(views[k].equals(Buffer.from(run)), `view ${k}`).toBe(true));
    // And the accessors, the mesh and the picture's entry stand as they stood.
    const before = readGlb(bytes).json;
    for (const key of ['accessors', 'meshes', 'images', 'nodes', 'scenes']) expect(json[key]).toEqual(before[key]);
  });

  it('leaves untouched a file that is packed already, a file that does not get smaller, and a plain file asked for its plain bytes', () => {
    const packedAlready = new Uint8Array(readFileSync(fileURLToPath(new URL('./packed/sheet.glb', import.meta.url))));
    expect(packModel(packedAlready, MeshoptEncoder)).toBe(packedAlready);
    // One quad: the packed rows with their own head are no shorter than the rows.
    const small = floatModel(1).bytes;
    expect(packModel(small, MeshoptEncoder)).toBe(small);
    const { bytes } = floatModel();
    expect(plainModel(bytes, MeshoptDecoder)).toBe(bytes);
    // Packing twice is packing once.
    const once = packModel(bytes, MeshoptEncoder);
    expect(packModel(once, MeshoptEncoder)).toBe(once);
  });

  it('refuses in words a file that is no binary glTF', () => {
    expect(() => packModel(new TextEncoder().encode('{"asset":{"version":"2.0"}}        '), MeshoptEncoder)).toThrow(/no binary glTF/);
  });
});

describe('the models of a built site', () => {
  it('are each written again smaller in place, the other files left alone; a second build takes them out of the store', () => {
    const folder = mkdtempSync(join(tmpdir(), 'pack-site-'));
    try {
      const site = join(folder, 'site'); const store = join(folder, 'store');
      const lay = () => {
        rmSync(site, { recursive: true, force: true });
        mkdirSync(join(site, 'models', 'one'), { recursive: true });
        writeFileSync(join(site, 'models', 'one', `sheet${MODEL_ENDING}`), floatModel().bytes);
        writeFileSync(join(site, 'models', `small${MODEL_ENDING}`), floatModel(1).bytes);
        writeFileSync(join(site, 'index.html'), '<!doctype html>');
      };
      lay();
      const plain = floatModel().bytes; const small = floatModel(1).bytes;
      const first = packSite(site, store, MeshoptEncoder);
      expect(first.files).toBe(2);
      expect(first.smaller).toBe(1);
      expect(first.fromStore).toBe(0);
      expect(first.bytesBefore).toBe(plain.length + small.length);
      const written = new Uint8Array(readFileSync(join(site, 'models', 'one', `sheet${MODEL_ENDING}`)));
      expect(Buffer.from(written).equals(Buffer.from(packModel(plain, MeshoptEncoder)))).toBe(true);
      expect(first.bytesAfter).toBe(written.length + small.length);
      expect(first.largest).toEqual({ path: `models/one/sheet${MODEL_ENDING}`, bytes: written.length });
      // The file that does not get smaller, and the page, lie as they lay.
      expect(Buffer.from(readFileSync(join(site, 'models', `small${MODEL_ENDING}`))).equals(Buffer.from(small))).toBe(true);
      expect(readFileSync(join(site, 'index.html'), 'utf8')).toBe('<!doctype html>');
      // The store holds one entry a model and no half-written file.
      expect(readdirSync(store).length).toBe(2);
      expect(readdirSync(store).every((name) => name.endsWith(MODEL_ENDING))).toBe(true);
      // The same site built again: both out of the store, the same bytes written.
      lay();
      const second = packSite(site, store, MeshoptEncoder);
      expect(second).toEqual({ ...first, fromStore: 2 });
      expect(Buffer.from(readFileSync(join(site, 'models', 'one', `sheet${MODEL_ENDING}`))).equals(Buffer.from(written))).toBe(true);
      expect(Buffer.from(readFileSync(join(site, 'models', `small${MODEL_ENDING}`))).equals(Buffer.from(small))).toBe(true);
      // With no store each file is packed anew, to the same bytes.
      lay();
      expect(packSite(site, null, MeshoptEncoder)).toEqual(first);
      expect(Buffer.from(readFileSync(join(site, 'models', 'one', `sheet${MODEL_ENDING}`))).equals(Buffer.from(written))).toBe(true);
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  });

  it('are none where the site does not stand, and a file that is no model stops the step in words that name it', () => {
    const folder = mkdtempSync(join(tmpdir(), 'pack-site-'));
    try {
      expect(packSite(join(folder, 'none'), null, MeshoptEncoder)).toEqual({ files: 0, smaller: 0, fromStore: 0, bytesBefore: 0, bytesAfter: 0, largest: null });
      expect(existsSync(join(folder, 'none'))).toBe(false);
      mkdirSync(join(folder, 'site', 'models'), { recursive: true });
      writeFileSync(join(folder, 'site', 'models', `broken${MODEL_ENDING}`), 'not a model at all, only words');
      expect(() => packSite(join(folder, 'site'), null, MeshoptEncoder)).toThrow(/models\/broken\.glb: .*no binary glTF/);
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  });
});
