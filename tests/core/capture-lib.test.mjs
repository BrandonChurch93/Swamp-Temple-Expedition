// The helper library's own parts that need no browser: the PNG writer and the local server.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { afterAll, describe, expect, it } from 'vitest';
import { encodePng, sha256, standInTake, startPreset } from '../../tools/lib/capture.mjs';
import { START_PRESET } from '../../src/capture/presets.ts';
import { rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';

function decodePng(png) {
  expect([...png.subarray(0, 8)]).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  let at = 8;
  let width = 0;
  let height = 0;
  const idat = [];
  while (at < png.length) {
    const length = png.readUInt32BE(at);
    const type = png.toString('latin1', at + 4, at + 8);
    const data = png.subarray(at + 8, at + 8 + length);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      expect([data[8], data[9]]).toEqual([8, 2]);
    }
    if (type === 'IDAT') idat.push(data);
    at += 12 + length;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * 3;
  const rgb = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)];
    for (let x = 0; x < stride; x += 1) {
      const v = raw[y * (stride + 1) + 1 + x];
      rgb[y * stride + x] = filter === 2 ? (v + rgb[(y - 1) * stride + x]) & 0xff : v;
    }
  }
  return { width, height, rgb };
}

describe('the PNG writer', () => {
  it('writes pixels that read back the same, and the same file for the same pixels', () => {
    const width = 7;
    const height = 5;
    const rgb = Buffer.alloc(width * height * 3);
    for (let i = 0; i < rgb.length; i += 1) rgb[i] = (i * 37 + 11) & 0xff;
    const png = encodePng(rgb, width, height);
    const back = decodePng(png);
    expect(back.width).toBe(width);
    expect(back.height).toBe(height);
    expect(back.rgb.equals(rgb)).toBe(true);
    expect(sha256(encodePng(rgb, width, height))).toBe(sha256(png));
  });
  it('refuses pixels of the wrong length', () => {
    expect(() => encodePng(Buffer.alloc(10), 2, 2)).toThrow(/2x2/);
  });
});

describe('the local server', () => {
  const dir = rootPath('out', 'work', 'test-serve');
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  it('serves a folder on a free local port and nothing outside it', async () => {
    mkdirSync(dir, { recursive: true });
    writeFileSync(`${dir}/index.html`, '<!doctype html><title>t</title>');
    const server = await serveDist({ dir });
    try {
      expect(server.url).toMatch(/^http:\/\/127\.0\.0\.1:\d+\/$/);
      const page = await fetch(server.url);
      expect(page.status).toBe(200);
      expect(await page.text()).toContain('<title>t</title>');
      expect((await fetch(`${server.url}missing.js`)).status).toBe(404);
      expect((await fetch(`${server.url}..%2f..%2fpackage.json`)).status).not.toBe(200);
    } finally {
      await server.close();
    }
  });
  it('says what to do when the folder is not built', async () => {
    await expect(serveDist({ dir: rootPath('out', 'work', 'no-such-folder') })).rejects.toThrow(/npm run build/);
  });
});

describe('the take of the stand-in scene', () => {
  it('starts at the preset the engine names as the start, read from the file that names it, with the seed it is given', () => {
    expect(startPreset()).toBe(START_PRESET);
    expect(standInTake({ seed: 7 })).toEqual({ preset: START_PRESET, seed: 7, inputs: [] });
    expect(standInTake({ seed: 7 }, 12)).toEqual({ preset: START_PRESET, seed: 7, inputs: [], frames: 12 });
  });
});
