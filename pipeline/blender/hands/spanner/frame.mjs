// Swamp Temple Expedition, side-room spanner. After bake.py:
// node frame.mjs <out/work/.../spanner.glb> <out/work/.../spanner.glb>
// Use two distinct directories. Never patch a baked file in place.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, sep } from 'node:path';

const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const seal = 'cdb42048d1572c25b41018a6a40b4047f026f00438f798cd67cc5f7443334de0';
const limit = 1e-6;
assert.equal(process.argv.length, 4);
const source = realpathSync(process.argv[2]);
const dest = join(realpathSync(dirname(process.argv[3])), basename(process.argv[3]));
const marker = sep + 'out' + sep + 'work' + sep;
assert(source.includes(marker) && dest.includes(marker) && source !== dest);
assert.equal(statSync(source).size, 181216);
const input = readFileSync(source);
assert.equal(input.length, 181216);
assert.equal(digest(input), seal);
const output = Buffer.from(input);

// The seal fixes the layout; also check the two float vectors explicitly.
const jsonEnd = 20 + input.readUInt32LE(12);
const gltf = JSON.parse(input.toString('utf8', 20, jsonEnd));
const attributes = gltf.meshes[0].primitives[0].attributes;
function start(name, components) {
  const a = gltf.accessors[attributes[name]];
  const v = gltf.bufferViews[a.bufferView];
  assert.equal(a.componentType, 5126);
  assert.equal(a.type, 'VEC' + components);
  assert.equal(a.count, 3074);
  assert.equal(v.buffer, 0);
  assert.equal(a.byteOffset ?? 0, 0);
  assert.equal(v.byteStride ?? components * 4, components * 4);
  assert.equal(v.byteLength, a.count * components * 4);
  return jsonEnd + 8 + (v.byteOffset ?? 0);
}
const normals = start('NORMAL', 3);
const tangents = start('TANGENT', 4);
const count = gltf.accessors[attributes.TANGENT].count;
const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
const vec = (data, offset) => [0, 4, 8].map(k => data.readFloatLE(offset + k));
function measure(data) {
  let maxLengthError = 0, maxAbsDot = 0, badLengths = 0, badDots = 0;
  for (let i = 0; i < count; i++) {
    const n = vec(data, normals + i*12);
    const t = vec(data, tangents + i*16);
    const w = data.readFloatLE(tangents + i*16 + 12);
    assert([...n, ...t].every(Number.isFinite) && Math.abs(w) === 1);
    assert(Math.abs(Math.hypot(...n) - 1) < limit);
    const lengthError = Math.abs(Math.hypot(...t) - 1);
    const absDot = Math.abs(dot(n, t));
    maxLengthError = Math.max(maxLengthError, lengthError);
    maxAbsDot = Math.max(maxAbsDot, absDot);
    if (lengthError >= limit) badLengths++;
    if (absDot >= limit) badDots++;
  }
  return { count, maxLengthError, maxAbsDot, badLengths, badDots };
}
const before = measure(input);
console.log('Original (retained)', seal, before);
assert(before.badLengths > 0);
for (let i = 0; i < count; i++) {
  const offset = tangents + i*16;
  const n = vec(input, normals + i*12);
  const t = vec(input, offset);
  // Do not assume a stored float32 normal is exactly unit length.
  const projection = dot(t, n) / dot(n, n);
  const plane = t.map((x, k) => x - projection*n[k]);
  const length = Math.hypot(...plane);
  assert(Number.isFinite(length) && length > 1e-12);
  plane.forEach((x, k) => output.writeFloatLE(x / length, offset + 4*k));
}
const after = measure(output);
assert(after.maxLengthError < limit && after.maxAbsDot < limit);
let unchangedOutsideXYZ = 0, changedBytes = 0;
for (let i = 0; i < input.length; i++) {
  const rel = i - tangents;
  if (rel < 0 || rel >= count*16 || rel%16 >= 12) {
    assert.equal(output[i], input[i]);
    unchangedOutsideXYZ++;
  } else if (output[i] !== input[i]) changedBytes++;
}
assert.equal(unchangedOutsideXYZ, input.length - 12*count);
assert(changedBytes > 0);
writeFileSync(dest, output, { flag: 'wx' });
assert(readFileSync(dest).equals(output));
assert(readFileSync(source).equals(input));
console.log('Corrected', digest(output), output.length, after);
console.log({ normals, tangents, changedBytes, unchangedOutsideXYZ, handednessPreserved: count });
