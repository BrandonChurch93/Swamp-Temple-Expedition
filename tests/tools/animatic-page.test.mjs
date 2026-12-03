// Tests of the copy of the rough cut for the working review page (`npm run animatic -- --page`): it has
// the cut's frames and length, lies under `repo.hostedFileMaxMb` megabytes, and where no encode comes
// under the limit the tool's part ends with an error and leaves no such file. The frames are flat
// colours and a pattern made by code; no picture of `keys` is read. No clock is read.
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { roughCutNumbers } from '../../tools/lib/animatic-core.mjs';
import { MEGABYTE, encodeFromFrames, makePageCopy, measureFilm, pageCopyName, pageLimitBytes, qualitiesBetween, qualitySteps, startFramesKeeper, writeToAll } from '../../tools/lib/animatic-page.mjs';

const config = readConfig();
const small = { width: 96, height: 54, fps: config.formats.preview.fps };
const FRAMES = 12;
const want = { frames: FRAMES, seconds: FRAMES / small.fps, fps: small.fps };
const numbers = roughCutNumbers(config);
// One thread, so that the small encodes of the tests do not follow the machine.
const ENCODE = { preset: numbers.encoder.preset, threads: 1, x264: `aq-mode=${numbers.encoder.aqMode}` };
const FILTER = numbers.encoder.filter;

let root; let kept;

beforeAll(async () => {
  mkdirSync(rootPath('out', 'work', 'tests'), { recursive: true });
  root = mkdtempSync(rootPath('out', 'work', 'tests', 'page-'));
  // The frames: a flat colour that changes from frame to frame, with a pattern from a counted rule over it.
  kept = `${root}/frames.mp4`;
  const keeper = startFramesKeeper({ file: kept, preview: small, filter: FILTER, threads: 1, words: numbers.file });
  const closed = new Promise((resolve) => keeper.on('close', resolve));
  let seed = 7;
  for (let f = 0; f < FRAMES; f += 1) {
    const frame = Buffer.alloc(small.width * small.height * 3);
    for (let p = 0; p < frame.length; p += 1) { seed = (seed * 1103515245 + 12345) % 2147483648; frame[p] = (40 + f * 9 + (seed >> 16) % 120) & 0xff; }
    keeper.stdin.write(frame);
  }
  keeper.stdin.end();
  expect(await closed).toBe(0);
});
afterAll(() => { if (root) rmSync(root, { recursive: true, force: true }); });

const real = { encode: (quality, to) => encodeFromFrames({ frames: kept, quality, to, encode: ENCODE, words: numbers.file }), measure: measureFilm };

describe('the copy of the rough cut for the working review page', () => {
  it('the limit is repo.hostedFileMaxMb megabytes, read from the config, and the name says what the file is', () => {
    expect(pageLimitBytes(config)).toBe(config.repo.hostedFileMaxMb * MEGABYTE);
    expect(MEGABYTE).toBe(1024 * 1024);
    expect(() => pageLimitBytes({ repo: {} })).toThrow(/hostedFileMaxMb/);
    const cut = config.export.files.previewRoughCut;
    const name = pageCopyName(cut, 'Page Copy');
    expect(name).not.toBe(cut);
    expect(name.endsWith(' - Page Copy.mp4')).toBe(true);
    expect(name.startsWith(cut.replace(/\.mp4$/, ''))).toBe(true);
    expect(() => pageCopyName('a film.mov', 'Page Copy')).toThrow(/mp4/);
    expect(() => pageCopyName(cut, ' ')).toThrow(/mark/);
  });

  it('the qualities are tried from one step rougher than the cut\'s own to the roughest', () => {
    expect(qualitySteps(29, 31, 0.5)).toEqual([29.5, 30, 30.5, 31]);
    expect(qualitySteps(29, 32, 1)).toEqual([30, 31, 32]);
    expect(() => qualitySteps(29, 29, 1)).toThrow(/no quality/);
    expect(() => qualitySteps(29, 40, 0)).toThrow(/no quality/);
  });

  it('writes a copy with the cut\'s frames and length, under the limit', () => {
    const file = `${root}/${pageCopyName('A Cut.mp4', 'Page Copy')}`;
    const limitBytes = MEGABYTE;
    const got = makePageCopy({ file, limitBytes, qualities: qualitySteps(29, 33, 1), want, ...real });
    expect(existsSync(file)).toBe(true);
    expect(statSync(file).size).toBe(got.bytes);
    expect(got.bytes).toBeLessThan(limitBytes);
    expect(got.quality).toBe(30);
    expect(got.tried).toEqual([{ quality: 30, bytes: got.bytes, underTheLimit: true }]);
    const film = measureFilm(file);
    const source = measureFilm(kept);
    expect(film.frames).toBe(FRAMES);
    expect(film.frames).toBe(source.frames);
    expect(film.seconds).toBeCloseTo(source.seconds, 6);
    expect([film.width, film.height, film.frameRate]).toEqual([small.width, small.height, `${small.fps}/1`]);
    expect(readdirSync(root).filter((f) => f.includes('.part.'))).toEqual([]);
  });

  it('ends with an error, and leaves no such file, where no encode comes under the limit', () => {
    const file = `${root}/${pageCopyName('B Cut.mp4', 'Page Copy')}`;
    // A copy from an earlier run lies there: it is not this cut's copy and does not stay.
    writeFileSync(file, 'an older copy');
    expect(() => makePageCopy({ file, limitBytes: 200, qualities: qualitySteps(29, 32, 1), want, ...real })).toThrow(/no encode of the cut's frames comes under 200 bytes: quality 30 is \d+ bytes, quality 31 is \d+ bytes, quality 32 is \d+ bytes\. No copy for the page was written\./);
    expect(existsSync(file)).toBe(false);
    expect(readdirSync(root).filter((f) => f.includes('B Cut'))).toEqual([]);
  });

  it('takes the finest quality that comes under the limit; a file of just the limit is not under it', () => {
    const sizes = new Map([[30, 1200], [31, 1000], [32, 900], [33, 700]]);
    const made = [];
    const encode = (quality, to) => { made.push(quality); writeFileSync(to, Buffer.alloc(sizes.get(quality))); };
    const measure = () => ({ frames: want.frames, seconds: want.seconds });
    const file = `${root}/${pageCopyName('C Cut.mp4', 'Page Copy')}`;
    const got = makePageCopy({ file, limitBytes: 1000, qualities: [30, 31, 32, 33], encode, measure, want });
    expect(got.quality).toBe(32);
    expect(made).toEqual([30, 31, 32]);
    expect(got.tried).toEqual([{ quality: 30, bytes: 1200, underTheLimit: false }, { quality: 31, bytes: 1000, underTheLimit: false }, { quality: 32, bytes: 900, underTheLimit: true }]);
    expect(statSync(file).size).toBe(900);
  });

  it('then tries the small steps between the last that was over and the first that was under, the finest first', () => {
    expect(qualitiesBetween(31, 32, 0.25)).toEqual([31.25, 31.5, 31.75]);
    expect(qualitiesBetween(31, 32, 1)).toEqual([]);
    const sizes = new Map([[30, 1200], [31, 1010], [31.25, 1001], [31.5, 990], [31.75, 950], [32, 900]]);
    const made = [];
    const encode = (quality, to) => { made.push(quality); writeFileSync(to, Buffer.alloc(sizes.get(quality))); };
    const measure = () => ({ frames: want.frames, seconds: want.seconds });
    const file = `${root}/${pageCopyName('E Cut.mp4', 'Page Copy')}`;
    const between = (a, b) => qualitiesBetween(a, b, 0.25);
    const got = makePageCopy({ file, limitBytes: 1000, qualities: [30, 31, 32], encode, measure, want, between, finerThanAll: 29 });
    expect(made).toEqual([30, 31, 32, 31.25, 31.5]);
    expect([got.quality, got.bytes]).toEqual([31.5, 990]);
    expect(statSync(file).size).toBe(990);
    // Where no small step comes under, the first that was under stays.
    sizes.set(31.5, 1000); sizes.set(31.75, 1000); made.length = 0;
    const again = makePageCopy({ file, limitBytes: 1000, qualities: [30, 31, 32], encode, measure, want, between, finerThanAll: 29 });
    expect(made).toEqual([30, 31, 32, 31.25, 31.5, 31.75]);
    expect([again.quality, again.bytes]).toEqual([32, 900]);
    expect(statSync(file).size).toBe(900);
    // The first on the list is under: the steps between the cut's own quality and it are tried.
    made.length = 0;
    const first = makePageCopy({ file, limitBytes: 5000, qualities: [30, 31, 32], encode: (q, to) => { made.push(q); writeFileSync(to, Buffer.alloc(q < 29.6 ? 6000 : 100)); }, measure, want, between, finerThanAll: 29 });
    expect(made).toEqual([30, 29.25, 29.5, 29.75]);
    expect(first.quality).toBe(29.75);
    expect(readdirSync(root).filter((f) => f.includes('E Cut'))).toEqual([pageCopyName('E Cut.mp4', 'Page Copy')]);
  });

  it('the same frames go to the cut\'s encoder and to the keeper: two files of the same frames, to the byte', async () => {
    const files = [`${root}/one.frames.mp4`, `${root}/two.frames.mp4`];
    const keepers = files.map((file) => startFramesKeeper({ file, preview: small, filter: FILTER, threads: 1, words: numbers.file }));
    const closed = keepers.map((k) => new Promise((resolve) => k.on('close', resolve)));
    const sinks = keepers.map((k) => k.stdin);
    const many = 90;
    for (let f = 0; f < many; f += 1) {
      const frame = Buffer.alloc(small.width * small.height * 3, (f * 5) & 0xff);
      for (let p = 0; p < frame.length; p += 7) frame[p] = (p + f * 3) & 0xff;
      await writeToAll(sinks, frame);
    }
    for (const sink of sinks) sink.end();
    expect(await Promise.all(closed)).toEqual([0, 0]);
    expect(measureFilm(files[0]).frames).toBe(many);
    expect(readFileSync(files[0]).equals(readFileSync(files[1]))).toBe(true);
  });

  it('refuses a copy that has not the cut\'s frames or length, and a failed encode leaves no file', () => {
    const file = `${root}/${pageCopyName('D Cut.mp4', 'Page Copy')}`;
    const encode = (quality, to) => writeFileSync(to, Buffer.alloc(10));
    expect(() => makePageCopy({ file, limitBytes: 1000, qualities: [30], encode, measure: () => ({ frames: want.frames - 1, seconds: want.seconds }), want })).toThrow(/No copy was written/);
    expect(() => makePageCopy({ file, limitBytes: 1000, qualities: [30], encode, measure: () => ({ frames: want.frames, seconds: want.seconds + 1 }), want })).toThrow(/No copy was written/);
    expect(() => makePageCopy({ file, limitBytes: 1000, qualities: [30], encode: (q, to) => { writeFileSync(to, 'half'); throw new Error('the encoder stopped'); }, measure: () => want, want })).toThrow(/the encoder stopped/);
    expect(readdirSync(root).filter((f) => f.includes('D Cut'))).toEqual([]);
  });
});
