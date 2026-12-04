// A model's file for the tests of the engine, written by code: one square sheet of a metre, standing in the
// plane of x and y with its face to +z and its middle at its origin, with a colour map and a normal map inside
// the file. Binary glTF 2.0, in metres, +y up: what the drawer of built models reads (src/core/models.ts).
// It is no model of the world and never ships: a test writes it into the folder of its own site.
import { encodePng } from '../../../tools/lib/png.mjs';

const pad = (buffer, fill) => (buffer.length % 4 === 0 ? buffer : Buffer.concat([buffer, Buffer.alloc(4 - (buffer.length % 4), fill)]));
const byte = (share) => Math.max(0, Math.min(255, Math.round(share * 255)));

/**
 * `colour` is the sheet's colour as the bytes of its map hold it (sRGB, 0 to 1 a channel); `normal` is the
 * way its surface faces in the sheet's own frame (x right, y up, z out of the face), as its normal map holds it.
 * `nodes` are the nodes of the file, each the same sheet under its own name: one, at the origin, where none is given.
 * `mask` gives every corner of the sheet one colour of its own (`COLOR_0`, 0 to 1 a channel): the look's masks.
 */
export function sheetGlb({ colour, normal, nodes = [{ name: 'sheet' }], mask = null }) {
  const length = Math.hypot(...normal);
  const colourMap = encodePng(4, 4, () => [byte(colour[0]), byte(colour[1]), byte(colour[2]), 255]);
  const normalMap = encodePng(4, 4, () => [byte(normal[0] / length / 2 + 0.5), byte(normal[1] / length / 2 + 0.5), byte(normal[2] / length / 2 + 0.5), 255]);
  const positions = Buffer.from(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]).buffer);
  const normals = Buffer.from(new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]).buffer);
  const uvs = Buffer.from(new Float32Array([0, 1, 1, 1, 1, 0, 0, 0]).buffer);
  const indices = Buffer.from(new Uint16Array([0, 1, 2, 0, 2, 3]).buffer);
  const masks = mask ? Buffer.from(new Float32Array([0, 1, 2, 3].flatMap(() => [mask[0], mask[1], mask[2], 1])).buffer) : null;
  const whole = [positions, normals, uvs, indices, colourMap, normalMap, ...(masks ? [masks] : [])];
  const parts = whole.map((b) => pad(b, 0));
  const views = [];
  let at = 0;
  for (const [i, part] of parts.entries()) {
    views.push({ buffer: 0, byteOffset: at, byteLength: whole[i].length });
    at += part.length;
  }
  const json = {
    asset: { version: '2.0', generator: 'tests/core/small-world/glb.mjs' },
    scene: 0,
    scenes: [{ nodes: nodes.map((_, i) => i) }],
    // Each node is the one sheet, where the file rests it: at its `at`, turned by its `turn` (a quaternion), where it has them.
    nodes: nodes.map((node) => ({ mesh: 0, name: node.name, ...(node.at ? { translation: node.at } : {}), ...(node.turn ? { rotation: node.turn } : {}) })),
    meshes: [{ primitives: [{ attributes: { POSITION: 0, NORMAL: 1, TEXCOORD_0: 2, ...(masks ? { COLOR_0: 4 } : {}) }, indices: 3, material: 0 }] }],
    materials: [{ name: 'sheet', pbrMetallicRoughness: { baseColorTexture: { index: 0 }, metallicFactor: 0, roughnessFactor: 1 }, normalTexture: { index: 1 } }],
    textures: [{ source: 0, sampler: 0 }, { source: 1, sampler: 0 }],
    samplers: [{ magFilter: 9728, minFilter: 9728 }],
    images: [{ bufferView: 4, mimeType: 'image/png' }, { bufferView: 5, mimeType: 'image/png' }],
    accessors: [
      { bufferView: 0, componentType: 5126, count: 4, type: 'VEC3', min: [-0.5, -0.5, 0], max: [0.5, 0.5, 0] },
      { bufferView: 1, componentType: 5126, count: 4, type: 'VEC3' },
      { bufferView: 2, componentType: 5126, count: 4, type: 'VEC2' },
      { bufferView: 3, componentType: 5123, count: 6, type: 'SCALAR' },
      ...(masks ? [{ bufferView: 6, componentType: 5126, count: 4, type: 'VEC4' }] : []),
    ],
    bufferViews: views,
    buffers: [{ byteLength: at }],
  };
  const text = pad(Buffer.from(JSON.stringify(json), 'utf8'), 0x20);
  const bin = Buffer.concat(parts);
  const head = Buffer.alloc(12);
  head.writeUInt32LE(0x46546c67, 0);
  head.writeUInt32LE(2, 4);
  head.writeUInt32LE(12 + 8 + text.length + 8 + bin.length, 8);
  const chunk = (type, data) => { const h = Buffer.alloc(8); h.writeUInt32LE(data.length, 0); h.writeUInt32LE(type, 4); return Buffer.concat([h, data]); };
  return Buffer.concat([head, chunk(0x4e4f534a, text), chunk(0x004e4942, bin)]);
}

/**
 * The bones of the strip of `stripGlb`, by their names in the file, and where the second one's pivot lies in the
 * strip's own frame. The second name carries a dot, as the names Blender gives a mirrored or a numbered bone do
 * (`finger.L`, `tail.003`): the loader strips the dot from the name of its own node, and the drawer still finds
 * the bone by the name the file gives it.
 */
export const STRIP = { bones: ['root', 'tip.001'], widthM: 0.5, heightM: 1, tipPivot: [0, 0, 0] };

/**
 * A strip for the tests of a skin: half a metre wide and a metre high, standing in the plane of x and y with its
 * face to +z and its middle at its origin, in two halves one above the other. With `skin` it carries a skeleton
 * of two bones: the first at the middle of its lower edge holds the lower half, and the second, its child, at the
 * strip's middle holds the upper edge. Without, it is the same shape with no skeleton. `colour` as in `sheetGlb`.
 */
export function stripGlb({ colour, skin = true, mask = null }) {
  const w = STRIP.widthM / 2;
  const h = STRIP.heightM / 2;
  const rows = [-h, 0, h];
  const f32 = (list) => Buffer.from(new Float32Array(list).buffer);
  const positions = f32(rows.flatMap((y) => [-w, y, 0, w, y, 0]));
  const normals = f32(rows.flatMap(() => [0, 0, 1, 0, 0, 1]));
  const uvs = f32(rows.flatMap((y) => [0, 0.5 - y, 1, 0.5 - y]));
  const indices = Buffer.from(new Uint16Array([0, 1, 3, 0, 3, 2, 2, 3, 5, 2, 5, 4]).buffer);
  const colourMap = encodePng(4, 4, () => [byte(colour[0]), byte(colour[1]), byte(colour[2]), 255]);
  // The lower and the middle row hang on the first bone (joint 0), the upper row on the second (joint 1), each whole.
  const joints = Buffer.from(new Uint8Array(rows.flatMap((_, row) => [row === 2 ? 1 : 0, 0, 0, 0, row === 2 ? 1 : 0, 0, 0, 0])));
  const weights = f32(rows.flatMap(() => [1, 0, 0, 0, 1, 0, 0, 0]));
  // The inverse of each bone's rest place in the strip's frame: the first rests at the lower edge, the second at the middle.
  const inverseBinds = f32([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, h, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const masks = mask ? f32(rows.flatMap(() => [mask[0], mask[1], mask[2], 1, mask[0], mask[1], mask[2], 1])) : null;
  const whole = [positions, normals, uvs, indices, colourMap, ...(skin ? [joints, weights, inverseBinds] : []), ...(masks ? [masks] : [])];
  const at = { joints: 5, weights: 6, inverseBinds: 7, masks: skin ? 8 : 5 };
  const parts = whole.map((b) => pad(b, 0));
  const views = [];
  let offset = 0;
  for (const [i, part] of parts.entries()) {
    views.push({ buffer: 0, byteOffset: offset, byteLength: whole[i].length });
    offset += part.length;
  }
  const accessors = [
    { bufferView: 0, componentType: 5126, count: 6, type: 'VEC3', min: [-w, -h, 0], max: [w, h, 0] },
    { bufferView: 1, componentType: 5126, count: 6, type: 'VEC3' },
    { bufferView: 2, componentType: 5126, count: 6, type: 'VEC2' },
    { bufferView: 3, componentType: 5123, count: 12, type: 'SCALAR' },
  ];
  const attributes = { POSITION: 0, NORMAL: 1, TEXCOORD_0: 2 };
  if (skin) {
    attributes.JOINTS_0 = accessors.push({ bufferView: at.joints, componentType: 5121, count: 6, type: 'VEC4' }) - 1;
    attributes.WEIGHTS_0 = accessors.push({ bufferView: at.weights, componentType: 5126, count: 6, type: 'VEC4' }) - 1;
  }
  const inverseBindMatrices = skin ? accessors.push({ bufferView: at.inverseBinds, componentType: 5126, count: 2, type: 'MAT4' }) - 1 : null;
  if (masks) attributes.COLOR_0 = accessors.push({ bufferView: at.masks, componentType: 5126, count: 6, type: 'VEC4' }) - 1;
  const json = {
    asset: { version: '2.0', generator: 'tests/core/small-world/glb.mjs' },
    scene: 0,
    scenes: [{ nodes: skin ? [0, 1] : [0] }],
    nodes: skin
      ? [{ mesh: 0, skin: 0, name: 'strip' }, { name: STRIP.bones[0], translation: [0, -h, 0], children: [2] }, { name: STRIP.bones[1], translation: [0, h, 0] }]
      : [{ mesh: 0, name: 'strip' }],
    ...(skin ? { skins: [{ joints: [1, 2], inverseBindMatrices, skeleton: 1 }] } : {}),
    meshes: [{ primitives: [{ attributes, indices: 3, material: 0 }] }],
    materials: [{ name: 'sheet', pbrMetallicRoughness: { baseColorTexture: { index: 0 }, metallicFactor: 0, roughnessFactor: 1 } }],
    textures: [{ source: 0, sampler: 0 }],
    samplers: [{ magFilter: 9728, minFilter: 9728 }],
    images: [{ bufferView: 4, mimeType: 'image/png' }],
    accessors,
    bufferViews: views,
    buffers: [{ byteLength: offset }],
  };
  const text = pad(Buffer.from(JSON.stringify(json), 'utf8'), 0x20);
  const bin = Buffer.concat(parts);
  const head = Buffer.alloc(12);
  head.writeUInt32LE(0x46546c67, 0);
  head.writeUInt32LE(2, 4);
  head.writeUInt32LE(12 + 8 + text.length + 8 + bin.length, 8);
  const chunk = (type, data) => { const c = Buffer.alloc(8); c.writeUInt32LE(data.length, 0); c.writeUInt32LE(type, 4); return Buffer.concat([c, data]); };
  return Buffer.concat([head, chunk(0x4e4f534a, text), chunk(0x004e4942, bin)]);
}
