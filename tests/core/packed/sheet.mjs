// A small waved sheet made by code, and the bytes of a binary glTF around it: what tests/core/packed-model.test.mjs
// holds the loader's reading against, and what ./make.mjs packs into ./sheet.glb. No number here is a number of
// the world: the sheet is a shape of the tests' own.

/** Quads a side. */
export const SIDE = 8;
/** One packed corner: three places in 16 bits and two bytes of padding, three of the normal in 8 bits and one of padding, two of the uv in 16 bits. */
export const STRIDE = 16;
const PLACE_STEPS = 32767;
const NORMAL_STEPS = 127;
const UV_STEPS = 65535;
const INDEX_BYTES = 4;
const pad4 = (n) => (n + 3) & ~3;

/** The sheet as floats (places, uvs), its triangles, and the same corners packed (KHR_mesh_quantization). */
export function sheet() {
  const count = (SIDE + 1) * (SIDE + 1);
  const pos = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  for (let j = 0, k = 0; j <= SIDE; j += 1) for (let i = 0; i <= SIDE; i += 1, k += 1) {
    const u = i / SIDE; const v = j / SIDE;
    pos.set([u * 2 - 1, 0.2 * Math.sin(u * 9) * Math.cos(v * 7), v * 2 - 1], k * 3);
    uv.set([u, v], k * 2);
  }
  const idx = new Uint32Array(SIDE * SIDE * 6);
  for (let j = 0, k = 0; j < SIDE; j += 1) for (let i = 0; i < SIDE; i += 1) {
    const a = j * (SIDE + 1) + i; const b = a + 1; const c = a + SIDE + 1; const d = c + 1;
    idx.set([a, c, b, b, c, d], k); k += 6;
  }
  const quant = new Uint8Array(count * STRIDE);
  const dv = new DataView(quant.buffer);
  for (let k = 0; k < count; k += 1) {
    for (let c = 0; c < 3; c += 1) dv.setInt16(k * STRIDE + c * 2, Math.round(pos[k * 3 + c] * PLACE_STEPS), true);
    dv.setInt8(k * STRIDE + 9, NORMAL_STEPS); // the normal points up
    for (let c = 0; c < 2; c += 1) dv.setUint16(k * STRIDE + 12 + c * 2, Math.round(uv[k * 2 + c] * UV_STEPS), true);
  }
  return { count, pos, uv, idx, quant, placeStep: 1 / PLACE_STEPS, uvStep: 1 / UV_STEPS };
}

/** The bytes of a binary glTF: its JSON and its one buffer. */
export function glb(json, bin) {
  const text = new TextEncoder().encode(JSON.stringify(json));
  const jsonLen = pad4(text.length); const binLen = pad4(bin.length);
  const out = new Uint8Array(12 + 8 + jsonLen + 8 + binLen);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, 0x46546c67, true); dv.setUint32(4, 2, true); dv.setUint32(8, out.length, true);
  dv.setUint32(12, jsonLen, true); dv.setUint32(16, 0x4e4f534a, true);
  out.fill(0x20, 20, 20 + jsonLen); out.set(text, 20);
  dv.setUint32(20 + jsonLen, binLen, true); dv.setUint32(24 + jsonLen, 0x004e4942, true);
  out.set(bin, 28 + jsonLen);
  return out;
}

/**
 * The sheet as a model with quantized attributes. With `packed` (the two buffers as an encoder gave them: the
 * corners and the triangles) the buffer is compressed too (EXT_meshopt_compression) and the plain one is only
 * named, as the extension asks; without it the buffer holds the packed corners and the triangles as they are.
 */
export function model(s, packed) {
  const idxBytes = new Uint8Array(s.idx.buffer);
  const base = {
    asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, name: 'sheet' }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0, NORMAL: 1, TEXCOORD_0: 2 }, indices: 3 }] }],
    accessors: [
      { bufferView: 0, byteOffset: 0, componentType: 5122, normalized: true, count: s.count, type: 'VEC3', min: [-PLACE_STEPS, -PLACE_STEPS, -PLACE_STEPS], max: [PLACE_STEPS, PLACE_STEPS, PLACE_STEPS] },
      { bufferView: 0, byteOffset: 8, componentType: 5120, normalized: true, count: s.count, type: 'VEC3' },
      { bufferView: 0, byteOffset: 12, componentType: 5123, normalized: true, count: s.count, type: 'VEC2' },
      { bufferView: 1, componentType: 5125, count: s.idx.length, type: 'SCALAR' },
    ],
  };
  const plainLength = pad4(s.quant.length) + idxBytes.length;
  if (!packed) {
    const bin = new Uint8Array(plainLength);
    bin.set(s.quant, 0); bin.set(idxBytes, pad4(s.quant.length));
    return glb({ ...base, extensionsUsed: ['KHR_mesh_quantization'], extensionsRequired: ['KHR_mesh_quantization'],
      buffers: [{ byteLength: bin.length }],
      bufferViews: [
        { buffer: 0, byteOffset: 0, byteLength: s.quant.length, byteStride: STRIDE, target: 34962 },
        { buffer: 0, byteOffset: pad4(s.quant.length), byteLength: idxBytes.length, target: 34963 },
      ] }, bin);
  }
  const { corners, triangles } = packed;
  const bin = new Uint8Array(pad4(corners.length) + triangles.length);
  bin.set(corners, 0); bin.set(triangles, pad4(corners.length));
  return glb({ ...base, extensionsUsed: ['KHR_mesh_quantization', 'EXT_meshopt_compression'], extensionsRequired: ['KHR_mesh_quantization', 'EXT_meshopt_compression'],
    buffers: [{ byteLength: bin.length }, { byteLength: plainLength, extensions: { EXT_meshopt_compression: { fallback: true } } }],
    bufferViews: [
      { buffer: 1, byteOffset: 0, byteLength: s.quant.length, byteStride: STRIDE, target: 34962, extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: 0, byteLength: corners.length, byteStride: STRIDE, count: s.count, mode: 'ATTRIBUTES' } } },
      { buffer: 1, byteOffset: pad4(s.quant.length), byteLength: idxBytes.length, target: 34963, extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: pad4(corners.length), byteLength: triangles.length, byteStride: INDEX_BYTES, count: s.idx.length, mode: 'TRIANGLES' } } },
    ] }, bin);
}
