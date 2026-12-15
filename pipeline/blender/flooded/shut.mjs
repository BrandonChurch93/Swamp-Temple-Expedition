#!/usr/bin/env node
// The flooded room, shut at its walls: flat sheets laid into made files that stand already, with no run of the
// modelling program (the lead's rulings FF-37, points 4 and 5, and FF-39, points 1 to 3, of Dec 14, 2026; the sheets
// of the second pass by FF-44, FF-47, FF-50 and FF-51 of the same day). No render, no picture written, drawn or opened.
//
//   node pipeline/blender/flooded/shut.mjs <the folder of the made files> <the folder to write>
//
// The folder of the made files is public/models/flooded of the tree the sheets are laid on: its files, its table
// models.json, and the same under the folder of each smaller set. The table of the sheets is shut.json beside this
// script. For each file it names, in each set:
//   - the file is taken in only if its sha256 is the one the table names for that set; any other file is REFUSED and
//     nothing at all is written, so the sheets cannot be laid twice, or on another bake;
//   - each sheet is a rectangle on one plane of the frame, turned to one side: four corners and two faces more, in
//     the first mesh of the file, wearing that mesh's own surface. The corners carry what a plain face of the room's
//     bake carries (the far door's block is one): the normal of the side, the plane's own UV in metres, the tangent
//     of that UV, the colour 0, 1, 0, 1 and, where the mesh has a tone, the tone 1;
//   - every earlier corner and face stays as it was, byte for byte, before the new ones;
//   - a row is printed: the counts and the sums before and after.
// The rows of the two tables models.json that name these files are written anew: triangles, bytes, sha256 and the
// table's whole count of triangles; no other byte of a table changes.
// Run twice on the same files taken in, it writes the same bytes: nothing here reads a clock or a seed.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [IN, OUT] = process.argv.slice(2);
if (!IN || !OUT) { console.error('use: node shut.mjs <the folder of the made files> <the folder to write>'); process.exit(2); }
const HERE = dirname(fileURLToPath(import.meta.url));
const table = JSON.parse(readFileSync(join(HERE, 'shut.json'), 'utf8'));
const sumOf = (bytes) => createHash('sha256').update(bytes).digest('hex');
const refuse = (words) => { console.error(`REFUSED: ${words}. Nothing is written.`); process.exit(1); };

const FLOAT = 5126, USHORT = 5123;
const SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const AXES = ['x', 'y', 'z'];
const align4 = (n) => (n + 3) & ~3;

/** A file of the made set, read: its JSON, its text as it stands, and its binary part. */
function readGlb(bytes, name) {
  if (bytes.readUInt32LE(0) !== 0x46546c67 || bytes.readUInt32LE(4) !== 2 || bytes.readUInt32LE(8) !== bytes.length) refuse(`${name} is no whole glTF binary file`);
  const jsonLength = bytes.readUInt32LE(12);
  if (bytes.readUInt32LE(16) !== 0x4e4f534a) refuse(`${name}: its first part is not JSON`);
  const text = bytes.subarray(20, 20 + jsonLength).toString('utf8');
  const binAt = 20 + jsonLength;
  const binLength = bytes.readUInt32LE(binAt);
  if (bytes.readUInt32LE(binAt + 4) !== 0x004e4942 || binAt + 8 + binLength !== bytes.length) refuse(`${name}: its second part is not the one binary part`);
  const json = JSON.parse(text);
  // The text is written again by JSON.stringify: it must give the file's own text back, so that no word of it changes but the numbers this script changes.
  if (JSON.stringify(json) !== text.trimEnd()) refuse(`${name}: its JSON is not written the way this script writes it`);
  return { json, bin: bytes.subarray(binAt + 8, binAt + 8 + binLength) };
}

/** The triangles of a file: of every primitive of every mesh. */
const trianglesOf = (json) => json.meshes.reduce((n, m) => n + m.primitives.reduce((k, p) => k + json.accessors[p.indices].count / 3, 0), 0);

/** The four corners of a sheet and what they carry, in the order of its two faces (0 1 2, 0 2 3), wound so that the faces are turned to the side named. */
function cornersOf(sheet, name) {
  const side = sheet.turned;
  const axis = AXES.indexOf(side?.[1]);
  const sign = side?.[0] === '+' ? 1 : side?.[0] === '-' ? -1 : 0;
  if (axis < 0 || sign === 0 || side.length !== 2) refuse(`${name}: sheet "${sheet.name}" is turned to no side`);
  const [u, v] = [0, 1, 2].filter((a) => a !== axis);
  const at = sheet[AXES[axis]], us = sheet[AXES[u]], vs = sheet[AXES[v]];
  if (typeof at !== 'number' || !Array.isArray(us) || !Array.isArray(vs) || us.length !== 2 || vs.length !== 2 || !(us[0] < us[1]) || !(vs[0] < vs[1])) refuse(`${name}: sheet "${sheet.name}" is no rectangle on the plane of its side`);
  const p = (a, b) => { const c = [0, 0, 0]; c[axis] = at; c[u] = a; c[v] = b; return c; };
  const ring = [p(us[0], vs[0]), p(us[1], vs[0]), p(us[1], vs[1]), p(us[0], vs[1])];
  // Wound against the clock as seen from the side it is turned to.
  const e1 = ring[1].map((c, i) => c - ring[0][i]), e2 = ring[2].map((c, i) => c - ring[0][i]);
  const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
  if (n[axis] * sign < 0) ring.reverse();
  const normal = [0, 0, 0]; normal[axis] = sign;
  // The UV of a plain face of the bake, in metres, and its tangent (read off the far door's block): across x, (y, 1 - z)
  // with the tangent +y; across y, (z, 1 - x) with the tangent +z; across z, (x, 1 - y) with the tangent +x; the
  // tangent's fourth number is the side.
  const uv = [(c) => [c[1], 1 - c[2]], (c) => [c[2], 1 - c[0]], (c) => [c[0], 1 - c[1]]][axis];
  const tangent = [[0, 1, 0, sign], [0, 0, 1, sign], [1, 0, 0, sign]][axis];
  return ring.map((c) => ({ POSITION: c, NORMAL: normal, TEXCOORD_0: uv(c), TANGENT: tangent, COLOR_0: [0, 65535, 0, 65535], _TONE: [1] }));
}

/** The file with the sheets laid in: its bytes, and the counts before and after. */
function lay(bytes, sheets, name) {
  const { json, bin } = readGlb(bytes, name);
  if (json.buffers.length !== 1 || json.bufferViews.some((v) => v.buffer !== 0 || v.byteStride !== undefined) || json.accessors.some((a) => a.byteOffset || a.sparse)) refuse(`${name}: its numbers do not lie one list to a view in one buffer`);
  const viewUse = new Map();
  for (const a of json.accessors) viewUse.set(a.bufferView, (viewUse.get(a.bufferView) ?? 0) + 1);
  const prim = json.meshes[0].primitives[0];
  const own = [...Object.values(prim.attributes), prim.indices];
  const used = json.meshes.flatMap((m) => m.primitives.flatMap((q) => [...Object.values(q.attributes), q.indices]));
  if (own.some((a) => used.filter((b) => b === a).length !== 1 || viewUse.get(json.accessors[a].bufferView) !== 1)) refuse(`${name}: a list of its first mesh is shared`);
  const before = { corners: json.accessors[prim.attributes.POSITION].count, faces: json.accessors[prim.indices].count / 3, triangles: trianglesOf(json) };
  const corners = sheets.flatMap((s) => cornersOf(s, name));
  const index = json.accessors[prim.indices];
  if (index.componentType !== USHORT || before.corners + corners.length > 65535) refuse(`${name}: its faces are not counted in 16 bits, or the new corners do not fit them`);
  // What follows each view of the first mesh: the new numbers of that list.
  const more = new Map();
  for (const [key, a] of Object.entries(prim.attributes)) {
    const acc = json.accessors[a];
    const size = SIZE[acc.type];
    if (!corners[0] || !(key in corners[0]) || corners[0][key].length !== size) refuse(`${name}: this script knows no ${key} of ${acc.type}`);
    const want = key === 'COLOR_0' ? USHORT : FLOAT;
    if (acc.componentType !== want || (key === 'COLOR_0') !== (acc.normalized === true)) refuse(`${name}: its ${key} is not written as the bake writes it`);
    const add = Buffer.alloc(corners.length * size * (want === FLOAT ? 4 : 2));
    corners.forEach((c, i) => c[key].forEach((n, k) => (want === FLOAT ? add.writeFloatLE(n, (i * size + k) * 4) : add.writeUInt16LE(n, (i * size + k) * 2))));
    more.set(acc.bufferView, add);
    acc.count += corners.length;
    if (key === 'POSITION') {
      for (const c of corners) for (let k = 0; k < 3; k += 1) { const f = Math.fround(c.POSITION[k]); acc.min[k] = Math.min(acc.min[k], f); acc.max[k] = Math.max(acc.max[k], f); }
    }
  }
  const addIndex = Buffer.alloc(sheets.length * 6 * 2);
  sheets.forEach((_, s) => [0, 1, 2, 0, 2, 3].forEach((c, k) => addIndex.writeUInt16LE(before.corners + s * 4 + c, (s * 6 + k) * 2)));
  more.set(index.bufferView, addIndex);
  index.count += sheets.length * 6;
  // The binary part anew: each view's earlier bytes as they were, then its new ones; each view begins on a fourth byte.
  const parts = [];
  let at = 0;
  json.bufferViews.forEach((view, i) => {
    const old = bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength);
    const add = more.get(i) ?? Buffer.alloc(0);
    const begin = align4(at);
    if (begin > at) parts.push(Buffer.alloc(begin - at));
    parts.push(old, add);
    view.byteOffset = begin;
    view.byteLength = old.length + add.length;
    at = begin + view.byteLength;
  });
  if (align4(at) > at) parts.push(Buffer.alloc(align4(at) - at));
  const newBin = Buffer.concat(parts);
  json.buffers[0].byteLength = newBin.length;
  let text = Buffer.from(JSON.stringify(json), 'utf8');
  if (text.length % 4) text = Buffer.concat([text, Buffer.from(' '.repeat(4 - (text.length % 4)))]);
  const head = Buffer.alloc(12);
  head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + text.length + 8 + newBin.length, 8);
  const jsonHead = Buffer.alloc(8); jsonHead.writeUInt32LE(text.length, 0); jsonHead.writeUInt32LE(0x4e4f534a, 4);
  const binHead = Buffer.alloc(8); binHead.writeUInt32LE(newBin.length, 0); binHead.writeUInt32LE(0x004e4942, 4);
  const out = Buffer.concat([head, jsonHead, text, binHead, newBin]);
  // Read back: every earlier corner and face stands as it was, before the new ones.
  const back = readGlb(out, name);
  const backPrim = back.json.meshes[0].primitives[0];
  const old = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString('utf8'));
  old.accessors.forEach((acc, a) => {
    const from = old.bufferViews[acc.bufferView], to = back.json.bufferViews[back.json.accessors[a].bufferView];
    if (!bin.subarray(from.byteOffset ?? 0, (from.byteOffset ?? 0) + from.byteLength).equals(back.bin.subarray(to.byteOffset, to.byteOffset + from.byteLength))) refuse(`${name}: an earlier number of it moved`);
  });
  const after = { corners: back.json.accessors[backPrim.attributes.POSITION].count, faces: back.json.accessors[backPrim.indices].count / 3, triangles: trianglesOf(back.json) };
  return { out, before, after };
}

// Every file is read and laid before any is written: a refusal leaves the folder to write untouched.
const written = [];
const rows = [];
for (const set of table.sets) {
  const tablePath = join(IN, set.folder, 'models.json');
  let tableText = readFileSync(tablePath, 'utf8');
  if (sumOf(Buffer.from(tableText, 'utf8')) !== set.tableTakenIn) refuse(`${set.folder}models.json has not the sum the table of the sheets names for the ${set.set} set`);
  let whole = 0;
  for (const file of table.files) {
    const name = `${set.folder}${file.file}`;
    const bytes = readFileSync(join(IN, set.folder, file.file));
    const taken = sumOf(bytes);
    if (taken !== file.takenIn[set.set]) refuse(`${name} has the sum ${taken}, not ${file.takenIn[set.set]} that the table of the sheets names: laid already, or of another bake`);
    const { out, before, after } = lay(bytes, file.sheets, name);
    // The file's row of the table, by its own words: the three numbers after the file's name.
    const row = new RegExp(`("file": ${JSON.stringify(file.file).replace(/[.]/g, '\\.')},[^}]*?"triangles": )${before.triangles}(,\\s*"bytes": )${bytes.length}(,\\s*"sha256": ")${taken}(")`);
    if (!row.test(tableText)) refuse(`${set.folder}models.json holds no row of ${file.file} with its triangles ${before.triangles}, bytes ${bytes.length} and sum`);
    tableText = tableText.replace(row, `$1${after.triangles}$2${out.length}$3${sumOf(out)}$4`);
    whole += after.triangles - before.triangles;
    written.push([join(OUT, set.folder, file.file), out]);
    rows.push(`${set.set} ${file.file}: ${file.sheets.length} sheets; corners of the first mesh ${before.corners} to ${after.corners}, its faces ${before.faces} to ${after.faces}; triangles of the file ${before.triangles} to ${after.triangles}; bytes ${bytes.length} to ${out.length}; sha256 ${taken} to ${sumOf(out)}; made before by ${file.madeBy.path} at ${file.madeBy.commit} of ${file.madeBy.branch}`);
  }
  // The table's whole count: its last "triangles" that stands at the table's own depth.
  const wholeRow = /(\n "triangles": )(\d+)(,?\n)/;
  const m = wholeRow.exec(tableText);
  if (!m) refuse(`${set.folder}models.json holds no whole count of triangles`);
  const parts = JSON.parse(tableText).parts.reduce((n, p) => n + p.triangles, 0);
  tableText = tableText.replace(wholeRow, `$1${Number(m[2]) + whole}$3`);
  const read = JSON.parse(tableText);
  rows.push(`${set.set} models.json: whole count of triangles ${m[2]} to ${read.triangles} (its rows sum to ${parts}); bytes ${readFileSync(tablePath).length} to ${Buffer.byteLength(tableText)}; sha256 ${set.tableTakenIn} to ${sumOf(Buffer.from(tableText, 'utf8'))}`);
  written.push([join(OUT, set.folder, 'models.json'), Buffer.from(tableText, 'utf8')]);
}
for (const [path, bytes] of written) { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, bytes); }
for (const row of rows) console.log(`SHUT ${row}`);
console.log(`SHUT written: ${written.length} files under ${OUT}`);
