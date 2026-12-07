// A model with quantized attributes and a compressed buffer is read by the loader the page reads every model
// with (src/core/models.ts, `modelLoader`), corner for corner (the lead's note n3030, point 1). The file is
// ./packed/sheet.glb, made by ./packed/make.mjs out of the sheet of ./packed/sheet.mjs; the same sheet with
// its buffer as it is stands beside it here, made at the run.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { modelLoader } from '../../src/core/models.ts';
import { model, sheet } from './packed/sheet.mjs';

const PACKED_EXTENSION = 'EXT_meshopt_compression';
const packedBytes = () => new Uint8Array(readFileSync(fileURLToPath(new URL('./packed/sheet.glb', import.meta.url))));
const whole = (bytes) => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);

/** The one mesh of what was read: how many corners and triangles, and how far the worst place and uv lie from the sheet's own. */
function readBack(scene, s) {
  const meshes = [];
  scene.traverse((o) => { if (o.isMesh) meshes.push(o); });
  expect(meshes.length).toBe(1);
  const at = meshes[0].geometry.getAttribute('position');
  const uv = meshes[0].geometry.getAttribute('uv');
  const index = meshes[0].geometry.index;
  let place = 0; let uvOff = 0;
  for (let k = 0; k < Math.min(at.count, s.count); k += 1) {
    place = Math.max(place, Math.abs(at.getX(k) - s.pos[k * 3]), Math.abs(at.getY(k) - s.pos[k * 3 + 1]), Math.abs(at.getZ(k) - s.pos[k * 3 + 2]));
    uvOff = Math.max(uvOff, Math.abs(uv.getX(k) - s.uv[k * 2]), Math.abs(uv.getY(k) - s.uv[k * 2 + 1]));
  }
  return { corners: at.count, triangles: Array.from(index.array), place, uvOff, normalUp: meshes[0].geometry.getAttribute('normal').getY(0) };
}

describe('a model with quantized attributes and a compressed buffer', () => {
  it('is the file kept beside this test, smaller than the same sheet with its buffer as it is', () => {
    const s = sheet();
    const bytes = packedBytes();
    const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + new DataView(whole(bytes)).getUint32(12, true))));
    expect(json.extensionsRequired).toContain(PACKED_EXTENSION);
    expect(json.extensionsRequired).toContain('KHR_mesh_quantization');
    expect(json.accessors[0].count).toBe(s.count);
    expect(bytes.length).toBeLessThan(model(s, null).length);
  });

  it('is read by the page\'s loader corner for corner, as the same sheet with its buffer as it is', async () => {
    const s = sheet();
    const plain = readBack((await modelLoader().parseAsync(whole(model(s, null)), '')).scene, s);
    const packed = readBack((await modelLoader().parseAsync(whole(packedBytes()), '')).scene, s);
    for (const got of [plain, packed]) {
      expect(got.corners).toBe(s.count);
      expect(got.triangles).toEqual(Array.from(s.idx));
      // A quantized place or uv lies within half a step of its own.
      expect(got.place).toBeLessThanOrEqual(s.placeStep);
      expect(got.uvOff).toBeLessThanOrEqual(s.uvStep);
      expect(got.normalUp).toBe(1);
    }
    expect(packed.place).toBe(plain.place);
    expect(packed.uvOff).toBe(plain.uvOff);
  });

  it('is refused by a loader that was given no decoder: the decoder is what reads it', async () => {
    await expect(new GLTFLoader().parseAsync(whole(packedBytes()), '')).rejects.toThrow(/setMeshoptDecoder/);
  });
});
