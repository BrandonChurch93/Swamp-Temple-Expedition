// Makes ./sheet.glb again: the sheet of ./sheet.mjs with quantized attributes and a compressed buffer
// (EXT_meshopt_compression). Run by hand, `node tests/core/packed/make.mjs`; no test and no build runs it.
// The encoder is the one of the package `meshoptimizer`, which is installed beside the types of three and ships
// in nothing: the page only decodes (src/core/models.ts), with the decoder that comes with three itself.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MeshoptEncoder } from 'meshoptimizer';
import { model, sheet, STRIDE } from './sheet.mjs';

await MeshoptEncoder.ready;
const s = sheet();
const corners = MeshoptEncoder.encodeVertexBuffer(s.quant, s.count, STRIDE);
const triangles = MeshoptEncoder.encodeIndexBuffer(new Uint8Array(s.idx.buffer), s.idx.length, Uint32Array.BYTES_PER_ELEMENT);
const bytes = model(s, { corners, triangles });
const to = fileURLToPath(new URL('./sheet.glb', import.meta.url));
writeFileSync(to, bytes);
console.log(`${to}: ${bytes.length} bytes (${model(s, null).length} with the buffer as it is)`);
