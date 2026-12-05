// A model's file (.glb) written again with its geometry as compressed buffers, and back: the kit's "Geometry
// compressed with meshopt where the three.js build in use reads it" (kit/06-ASSETS.md, Models), read by the
// loader of src/core/models.ts (`modelLoader`). Nothing is lost on the way: no number is rounded, no corner and
// no triangle changes its place in its list, so every attribute and every index comes back byte for byte
// (./pack-model.test.ts) and a drawn frame does not move.
//
// Plain functions on bytes. The encoder and the decoder are handed in, so this file names no package: the build
// hands in the encoder of the package that is installed beside three's types (vite.config.ts), a reader by code
// hands in the decoder that three carries.
//
// What is packed: a view of the file's one buffer that accessors read whole numbers of rows from. A view of
// indices as a sequence (mode INDICES), every other as rows (mode ATTRIBUTES), each with the filter NONE.
// What stays as it lies: a picture inside the file, a view no accessor reads, a view whose rows are no multiple
// of four bytes long (the rows' rule of the extension), and a view that does not get smaller; a file that
// does not get smaller as a whole is left as it is.

/** The name of the extension, as a file names it among what it uses and requires. */
export const PACKED_EXTENSION = 'EXT_meshopt_compression';
/** The version of this packer: part of the name under which the build stores what it packed (vite.config.ts). */
export const PACKER_VERSION = 1;

export interface ModelEncoder {
  encodeVertexBuffer(source: Uint8Array, count: number, size: number): Uint8Array;
  encodeIndexSequence(source: Uint8Array, count: number, size: number): Uint8Array;
}
export interface ModelDecoder {
  decodeGltfBuffer(target: Uint8Array, count: number, size: number, source: Uint8Array, mode: string, filter?: string): void;
}

interface PackedView { buffer: number; byteOffset?: number; byteLength: number; byteStride: number; count: number; mode: string; filter?: string }
interface View { buffer: number; byteOffset?: number; byteLength: number; byteStride?: number; target?: number; extensions?: Record<string, unknown> }
interface Accessor { bufferView?: number; byteOffset?: number; componentType: number; type: string; count: number }
interface Buffer_ { byteLength: number; uri?: string; extensions?: Record<string, unknown> }
interface Gltf {
  buffers?: Buffer_[]; bufferViews?: View[]; accessors?: Accessor[];
  meshes?: { primitives: { indices?: number }[] }[]; images?: { bufferView?: number }[];
  extensionsUsed?: string[]; extensionsRequired?: string[];
  [key: string]: unknown;
}

const MAGIC = 0x46546c67; // "glTF"
const JSON_CHUNK = 0x4e4f534a;
const BIN_CHUNK = 0x004e4942;
/** The bytes of one number of an accessor, by its component type, and the numbers of one row, by its type. */
const BYTES: Record<number, number> = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };
const NUMBERS: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16 };
/** The longest row the extension packs, in bytes. */
const LONGEST_ROW = 256;

/** The two chunks of a binary glTF file. A file that is none, or that holds more than these two, is refused in words. */
export function readGlb(bytes: Uint8Array): { json: Gltf; bin: Uint8Array } {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.length < 20 || view.getUint32(0, true) !== MAGIC) throw new Error('pack-model: the file is no binary glTF (.glb): it does not begin with "glTF".');
  if (view.getUint32(4, true) !== 2) throw new Error(`pack-model: the file is binary glTF of version ${view.getUint32(4, true)}, and this reader knows version 2.`);
  const jsonLength = view.getUint32(12, true);
  if (view.getUint32(16, true) !== JSON_CHUNK) throw new Error('pack-model: the first chunk of the file is not its JSON.');
  const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength))) as Gltf;
  let at = 20 + jsonLength;
  let bin: Uint8Array = new Uint8Array(0);
  if (at < bytes.length) {
    const binLength = view.getUint32(at, true);
    if (view.getUint32(at + 4, true) !== BIN_CHUNK) throw new Error('pack-model: the second chunk of the file is not its buffer.');
    bin = bytes.subarray(at + 8, at + 8 + binLength);
    at += 8 + binLength;
  }
  if (at < bytes.length) throw new Error('pack-model: the file holds a third chunk, which this reader does not know.');
  return { json, bin };
}

/** A binary glTF file of the JSON and the one buffer, each padded to four bytes as the format asks. */
export function writeGlb(json: Gltf, bin: Uint8Array): Uint8Array {
  const text = new TextEncoder().encode(JSON.stringify(json));
  const jsonLength = text.length + ((4 - (text.length % 4)) % 4);
  const binLength = bin.length + ((4 - (bin.length % 4)) % 4);
  const out = new Uint8Array(12 + 8 + jsonLength + (binLength > 0 ? 8 + binLength : 0));
  const view = new DataView(out.buffer);
  view.setUint32(0, MAGIC, true); view.setUint32(4, 2, true); view.setUint32(8, out.length, true);
  view.setUint32(12, jsonLength, true); view.setUint32(16, JSON_CHUNK, true);
  out.fill(0x20, 20, 20 + jsonLength); out.set(text, 20);
  if (binLength > 0) {
    view.setUint32(20 + jsonLength, binLength, true); view.setUint32(24 + jsonLength, BIN_CHUNK, true);
    out.set(bin, 28 + jsonLength);
  }
  return out;
}

/** Lays byte runs one after the other, each from a place that four divides, and gives the whole. */
function layer() {
  const runs: { at: number; bytes: Uint8Array }[] = [];
  let length = 0;
  return {
    lay(bytes: Uint8Array): number { const at = length; runs.push({ at, bytes }); length = at + bytes.length + ((4 - (bytes.length % 4)) % 4); return at; },
    whole(): Uint8Array { const out = new Uint8Array(length); for (const run of runs) out.set(run.bytes, run.at); return out; },
  };
}

/** True where the file's JSON says that some of its views are compressed already. */
export function isPacked(json: Gltf): boolean {
  return (json.extensionsUsed ?? []).includes(PACKED_EXTENSION) || (json.bufferViews ?? []).some((view) => view.extensions?.[PACKED_EXTENSION] !== undefined);
}

/** How each view of the file may be packed: its mode and the length of its rows; null where it stays as it lies. */
function plan(json: Gltf): ({ mode: 'ATTRIBUTES' | 'INDICES'; stride: number } | null)[] {
  const views = json.bufferViews ?? [];
  const accessors = json.accessors ?? [];
  const pictures = new Set((json.images ?? []).map((image) => image.bufferView));
  const indices = new Set<number | undefined>();
  for (const mesh of json.meshes ?? []) for (const primitive of mesh.primitives) if (primitive.indices !== undefined) indices.add(accessors[primitive.indices]?.bufferView);
  return views.map((view, at) => {
    if (view.buffer !== 0 || pictures.has(at) || view.extensions !== undefined) return null;
    const readers = accessors.filter((accessor) => accessor.bufferView === at);
    if (readers.length === 0) return null;
    const rows = readers.map((accessor) => (BYTES[accessor.componentType] ?? 0) * (NUMBERS[accessor.type] ?? 0));
    // Rows of one length: the view's own stride where it names one, else the one length its accessors share.
    const stride = view.byteStride ?? (rows.every((row) => row === rows[0]) ? rows[0] : 0);
    if (stride <= 0 || view.byteLength % stride !== 0) return null;
    if (indices.has(at)) return stride === 2 || stride === 4 ? { mode: 'INDICES' as const, stride } : null;
    return stride % 4 === 0 && stride <= LONGEST_ROW ? { mode: 'ATTRIBUTES' as const, stride } : null;
  });
}

/**
 * The file with its geometry as compressed buffers. The same bytes are given back, untouched, where the file is
 * packed already, where it keeps a buffer outside itself or more than one, and where the whole file does not get smaller.
 */
export function packModel(bytes: Uint8Array, encoder: ModelEncoder): Uint8Array {
  const { json, bin } = readGlb(bytes);
  if (isPacked(json) || (json.buffers ?? []).length !== 1 || json.buffers![0].uri !== undefined) return bytes;
  const plans = plan(json);
  const out = layer();
  let gained = false;
  const views = (json.bufferViews ?? []).map((view, at) => {
    const from = bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength);
    const how = plans[at];
    if (how !== null) {
      const count = view.byteLength / how.stride;
      const packed = how.mode === 'INDICES' ? encoder.encodeIndexSequence(from, count, how.stride) : encoder.encodeVertexBuffer(from, count, how.stride);
      if (packed.length < from.length) {
        gained = true;
        const inFile: PackedView = { buffer: 0, byteOffset: out.lay(packed), byteLength: packed.length, byteStride: how.stride, count, mode: how.mode, filter: 'NONE' };
        // The view keeps its own place and length, now in the second buffer: the one a reader without the
        // extension would ask for, which the file does not carry.
        return { ...view, buffer: 1, extensions: { [PACKED_EXTENSION]: inFile } };
      }
    }
    return view.buffer === 0 ? { ...view, byteOffset: out.lay(from) } : view;
  });
  if (!gained) return bytes;
  const packedBin = out.whole();
  const packed: Gltf = {
    ...json,
    buffers: [{ byteLength: packedBin.length }, { byteLength: json.buffers![0].byteLength, extensions: { [PACKED_EXTENSION]: { fallback: true } } }],
    bufferViews: views,
    extensionsUsed: [...new Set([...(json.extensionsUsed ?? []), PACKED_EXTENSION])],
    extensionsRequired: [...new Set([...(json.extensionsRequired ?? []), PACKED_EXTENSION])],
  };
  // The words of the extension have their own length: a small file can come out longer than it went in.
  const written = writeGlb(packed, packedBin);
  return written.length < bytes.length ? written : bytes;
}

/**
 * The file with every compressed view as plain bytes again, for a reader that reads a model's bytes by code:
 * one buffer, no word of the extension left. A file that is not packed is given back untouched.
 */
export function plainModel(bytes: Uint8Array, decoder: ModelDecoder): Uint8Array {
  const { json, bin } = readGlb(bytes);
  if (!isPacked(json)) return bytes;
  const out = layer();
  const views = (json.bufferViews ?? []).map((view) => {
    const inFile = view.extensions?.[PACKED_EXTENSION] as PackedView | undefined;
    if (inFile === undefined) {
      if (view.buffer !== 0) throw new Error(`pack-model: a view lies in buffer ${view.buffer}, which the file does not carry, and is not compressed.`);
      return { ...view, byteOffset: out.lay(bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength)) };
    }
    if (inFile.buffer !== 0) throw new Error(`pack-model: a compressed view lies in buffer ${inFile.buffer}, which the file does not carry.`);
    const plain = new Uint8Array(inFile.count * inFile.byteStride);
    decoder.decodeGltfBuffer(plain, inFile.count, inFile.byteStride, bin.subarray(inFile.byteOffset ?? 0, (inFile.byteOffset ?? 0) + inFile.byteLength), inFile.mode, inFile.filter);
    const { [PACKED_EXTENSION]: _gone, ...rest } = view.extensions ?? {};
    const back: View = { ...view, buffer: 0, byteOffset: out.lay(plain), byteLength: plain.length };
    if (Object.keys(rest).length > 0) back.extensions = rest; else delete back.extensions;
    return back;
  });
  const plainBin = out.whole();
  const without = (names: string[] | undefined) => (names ?? []).filter((name) => name !== PACKED_EXTENSION);
  const plain: Gltf = { ...json, buffers: [{ byteLength: plainBin.length }], bufferViews: views };
  if (without(json.extensionsUsed).length > 0) plain.extensionsUsed = without(json.extensionsUsed); else delete plain.extensionsUsed;
  if (without(json.extensionsRequired).length > 0) plain.extensionsRequired = without(json.extensionsRequired); else delete plain.extensionsRequired;
  return writeGlb(plain, plainBin);
}
