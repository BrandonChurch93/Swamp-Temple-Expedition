// A small PNG reader and writer, so a tool can check a picture by code and never needs to open it.
// It reads and writes 8-bit RGB and RGBA pictures with no interlace, which is what a canvas gives.
import { deflateSync, inflateSync } from 'node:zlib';

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
function crc32(buffer) { let c = 0xffffffff; for (let i = 0; i < buffer.length; i += 1) c = CRC[(c ^ buffer[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }

/** The size of a PNG, read from its first chunk. Returns null when the bytes are not a PNG. */
export function pngSize(buffer) {
  if (!buffer || buffer.length < 33 || !buffer.subarray(0, 8).equals(SIGNATURE) || buffer.toString('latin1', 12, 16) !== 'IHDR') return null;
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20), bitDepth: buffer[24], colourType: buffer[25], interlace: buffer[28] };
}

function chunk(type, data) {
  const head = Buffer.alloc(8); head.writeUInt32BE(data.length, 0); head.write(type, 4, 'latin1');
  const tail = Buffer.alloc(4); tail.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data])), 0);
  return Buffer.concat([head, data, tail]);
}

/** Writes an RGBA picture. `pixel(x, y)` gives [r, g, b, a], each 0 to 255. */
export function encodePng(width, height, pixel) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const row = y * (width * 4 + 1);
    raw[row] = 0;
    for (let x = 0; x < width; x += 1) { const p = pixel(x, y); raw[row + 1 + x * 4] = p[0]; raw[row + 2 + x * 4] = p[1]; raw[row + 3 + x * 4] = p[2]; raw[row + 4 + x * 4] = p[3] ?? 255; }
  }
  const head = Buffer.alloc(13); head.writeUInt32BE(width, 0); head.writeUInt32BE(height, 4); head[8] = 8; head[9] = 6;
  return Buffer.concat([SIGNATURE, chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 6 })), chunk('IEND', Buffer.alloc(0))]);
}

/** Reads a PNG into { width, height, channels, data }, data being the rows of bytes with no filter left on them. */
export function decodePng(buffer) {
  const size = pngSize(buffer);
  if (!size) throw new Error('not a PNG');
  if (size.bitDepth !== 8 || (size.colourType !== 2 && size.colourType !== 6) || size.interlace !== 0) throw new Error(`a PNG of a kind this reader does not read (depth ${size.bitDepth}, colour type ${size.colourType}, interlace ${size.interlace})`);
  const parts = []; let at = 8;
  while (at + 8 <= buffer.length) {
    const length = buffer.readUInt32BE(at); const type = buffer.toString('latin1', at + 4, at + 8);
    if (type === 'IDAT') parts.push(buffer.subarray(at + 8, at + 8 + length));
    if (type === 'IEND') break;
    at += 12 + length;
  }
  const raw = inflateSync(Buffer.concat(parts));
  const channels = size.colourType === 6 ? 4 : 3; const stride = size.width * channels;
  const data = Buffer.alloc(stride * size.height);
  for (let y = 0; y < size.height; y += 1) {
    const filter = raw[y * (stride + 1)]; const from = y * (stride + 1) + 1; const to = y * stride;
    for (let i = 0; i < stride; i += 1) {
      const a = i >= channels ? data[to + i - channels] : 0; const b = y > 0 ? data[to + i - stride] : 0; const c = i >= channels && y > 0 ? data[to + i - stride - channels] : 0;
      let add = 0;
      if (filter === 1) add = a; else if (filter === 2) add = b; else if (filter === 3) add = (a + b) >> 1;
      else if (filter === 4) { const p = a + b - c; const pa = Math.abs(p - a); const pb = Math.abs(p - b); const pc = Math.abs(p - c); add = pa <= pb && pa <= pc ? a : (pb <= pc ? b : c); }
      data[to + i] = (raw[from + i] + add) & 0xff;
    }
  }
  return { width: size.width, height: size.height, channels, data };
}
