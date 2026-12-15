// Tests of npm run render:local (tools/render-local.mjs, tools/lib/render-local-core.mjs, tools/lib/local-browser.mjs).
// No browser is started and nothing of the film is drawn: the page, its opening and the drawer of a shot are stand-ins,
// and every frame is made by code, 96 by 54. ffmpeg and ffprobe do run, on those small frames, in a scratch folder under
// out/work/tests/ that the run makes and removes.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, rmdirSync, statSync, symlinkSync, writeFileSync, appendFileSync } from 'node:fs';
import { connect } from 'node:net';
import { basename } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DRAW_FLAGS } from '../../tools/lib/browser.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { filmRunSettings } from '../../tools/lib/film-command.mjs';
import { keyParts } from '../../tools/lib/film-core.mjs';
import { streamKinds } from '../../tools/lib/film-run.mjs';
import { chromePaths, findChrome, localFlags, openLocal, softwareWords } from '../../tools/lib/local-browser.mjs';
import { encodePng } from '../../tools/lib/png.mjs';
import { BUDGET_FRAME, KEPT, LIST_NAME, LOCAL_FOLDER, cleanPlan, folderFault, frameBytesAtMost, holesOf, holesWords, listRow, listRows, localSettings, pathFault, psnrOfStills, rangeOf, reckon, sharePsnrWords, spaceFault, spaceOf, stepOf } from '../../tools/lib/render-local-core.mjs';
import { runLocal } from '../../tools/render-local.mjs';
import { spawnSync } from 'node:child_process';
import { pngSize } from '../../tools/lib/png.mjs';
import { readCommit } from '../../tools/lib/record.mjs';
import { REFERENCE_KIND, SOFTWARE_REFERENCE_WORDS, referenceRecordPath } from '../../tools/lib/render-local-core.mjs';
import { writeReference } from '../../tools/lib/render-local-reference.mjs';
import { STILL_TIER, stillWords } from '../../tools/lib/render-local-still.mjs';

const W = 96; const H = 54;
const sha = (data) => createHash('sha256').update(data).digest('hex');
const shaOf = (path) => sha(readFileSync(rootPath(path)));
const COMMIT = '1'.repeat(40);
const APPLE = { renderer: 'ANGLE (Apple, ANGLE Metal Renderer: Apple M4 Pro, Unspecified Version)', vendor: 'Google Inc. (Apple)', version: 'WebGL 2.0 (OpenGL ES 3.0 Chromium)' };
const SWIFT = { renderer: 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)', vendor: 'Google Inc. (Google)', version: 'WebGL 2.0 (OpenGL ES 3.0 Chromium)' };

// The repository's config with a stand-in laid over: a small film format, and the quality and the sound named.
const configOf = (over = () => {}) => {
  const config = structuredClone(readConfig());
  config.formats.film = { width: W, height: H };
  config.tools.film.quality = 12;
  config.tools.film.sound = { encoder: 'aac', bitrate: '96k' };
  over(config);
  return config;
};

// Frames made by code, as the film's own tests make them: six upright bands, turning with the shot, stepping with the frame.
const COLOURS = [[200, 40, 30], [220, 120, 30], [60, 160, 40], [150, 170, 40], [120, 70, 30], [40, 120, 60]];
const pixelOf = (shot, frame) => (x, y) => COLOURS[(Math.floor(x / 16) + shot) % COLOURS.length].map((v) => Math.max(0, v - frame * 3 + Math.floor(y / 2)));
const frameBytes = (shot, frame, shift = [0, 0, 0]) => { const at = pixelOf(shot, frame); return encodePng(W, H, (x, y) => [...at(x, y).map((v, c) => Math.min(255, v + shift[c])), 255]); };
// The still of the test step: the stand-in page draws frame `index` as the bands of shot 0 at that step.
const stillOf = (index, shift) => frameBytes(0, index % 20, shift);

const cutList = { byFrame: { shots: [{ id: 's01', bar: 1, first: 0, last: 5, frames: 6 }, { id: 's02', bar: 3, first: 6, last: 9, frames: 4 }, { id: 's03', bar: 5, first: 10, last: 17, frames: 8 }] } };
const TAKES = { s01: { take: 'takes/a.json' }, s02: { take: 'takes/b.json' }, s03: { take: 'takes/c.json', from: 40 } };
const MACHINE = () => ({ host: 'a machine', platform: 'darwin 24.1.0 arm64', cpus: 12, cpuModel: 'a chip', memoryMb: 24576, node: 'v20.0.0' });

/** A second of a plain tone as a WAV file, made by code: 16-bit, one channel, 48,000 a second. */
function tone(hz) {
  const rate = 48000; const samples = Buffer.alloc(rate * 2);
  for (let i = 0; i < rate; i += 1) samples.writeInt16LE(Math.round(8000 * Math.sin((2 * Math.PI * hz * i) / rate)), i * 2);
  const head = Buffer.alloc(44); head.write('RIFF', 0); head.writeUInt32LE(36 + samples.length, 4); head.write('WAVEfmt ', 8); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22); head.writeUInt32LE(rate, 24); head.writeUInt32LE(rate * 2, 28); head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34); head.write('data', 36); head.writeUInt32LE(samples.length, 40);
  return Buffer.concat([head, samples]);
}

/** A stand-in for the page's side: the opening, the capture module and the drawer of a shot, each counting its calls. */
function standIn({ graphics = APPLE, world = null, loaded = {} } = {}) {
  const calls = { load: 0, open: [], closed: 0, frames: [], evaluated: [], shots: [] };
  const open = async (options) => {
    calls.open.push(options);
    return {
      page: { evaluate: async (_fn, arg) => { calls.evaluated.push(arg ?? null); return { walker: { head: { p: [0, 1.6, 0] }, hands: { left: { p: [-0.2, 1.2, -0.3] }, right: { p: [0.2, 1.2, -0.3] } } } }; } },
      info: { graphics, world, hashes: { commit: COMMIT } }, loadSeconds: 3.5, browser: { kind: 'the machine\'s Chrome', version: 'a Chrome 1.2' },
      async close() { calls.closed += 1; },
    };
  };
  const capture = {
    standInTake: (config) => ({ preset: 'start', seed: config.seed, inputs: [] }),
    async loadTake(_session, take) { return { preset: take.preset ?? 'start', presetBuilt: true, presetLacks: null, inputs: take.inputs.length, inputsHandled: take.inputs.length, frames: take.frames ?? null, ...loaded }; },
    async drawFrame(_session, index) {
      calls.frames.push(index);
      const png = stillOf(index);
      return { png, sha256: sha(png), seconds: 0.25 + index / 1000, pageDrawSeconds: 0.2 + index / 1000, handBackSeconds: 0.05, pixelSha256: sha(`pixels ${index}`), width: W, height: H, record: { samples: 4, drawCalls: 10, triangles: 1000 } };
    },
  };
  const draw = async ({ chunk }) => {
    calls.shots.push(chunk.id);
    mkdirSync(rootPath(chunk.framesFolder), { recursive: true });
    for (let i = 0; i < chunk.frames; i += 1) writeFileSync(rootPath(chunk.framesFolder, `frame-${String(i).padStart(6, '0')}.png`), frameBytes(Number(chunk.id.slice(1)), i));
  };
  const load = async () => { calls.load += 1; return { capture, open }; };
  return { load, draw, calls };
}

describe('the steps and the flags of render:local', () => {
  it('takes one step at a time, with the flags of that step alone', () => {
    expect(stepOf({ test: true, reference: 'a.png' })).toBe('test');
    expect(stepOf({ go: true, space: '150', takes: 't.json', sound: 's.wav' })).toBe('go');
    expect(stepOf({ clean: true })).toBe('clean');
    expect(() => stepOf({})).toThrow(/one step at a time: --test .*--go .*--clean .*None was given/);
    expect(() => stepOf({ test: true, go: true })).toThrow(/Given: --test, --go/);
    expect(() => stepOf({ go: 'now' })).toThrow(/--go takes no value/);
    expect(() => stepOf({ clean: true, space: '3' })).toThrow(/--clean does not take --space: it takes no flag/);
    expect(() => stepOf({ test: true, space: '3' })).toThrow(/--test does not take --space/);
    expect(() => stepOf({ go: true, reference: 'a.png' })).toThrow(/--go does not take --reference/);
    expect(() => stepOf({ go: true, force: true })).toThrow(/render:local knows no flag --force/);
  });

  it('writes into one folder of its own under out/work/, and never into the deploy\'s', () => {
    expect(LOCAL_FOLDER).toBe('out/work/render-local');
    expect(folderFault(LOCAL_FOLDER)).toBeNull();
    for (const folder of ['deliver', 'out/work', 'out/keep/render', 'out/work/../keep', 'out/work/deploy', 'out/work/deploy/site', 'audio/private', 'planning/x', '/tmp/x', '']) expect(folderFault(folder)).toEqual(expect.any(String));
  });
});

describe('the Chrome of the machine', () => {
  it('is never asked for software drawing: the choice of flags is a pure function of the system\'s name', () => {
    for (const [platform, backend] of [['darwin', 'metal'], ['win32', 'd3d11'], ['linux', 'gl']]) {
      const flags = localFlags({ platform });
      expect(flags).toEqual(localFlags({ platform }));
      expect(flags.join(' ')).not.toMatch(/swiftshader|software/i);
      expect(flags).toContain(`--use-angle=${backend}`);
      expect(flags.filter((flag) => flag.startsWith('--use-angle='))).toHaveLength(1);
      // Every flag of the build's own launcher that does not ask for software drawing is handed on: one colour profile, one pixel a pixel.
      for (const flag of DRAW_FLAGS.filter((f) => !/swiftshader/i.test(f))) expect(flags).toContain(flag);
      expect(flags).toContain('--force-color-profile=srgb');
      expect(flags).toContain('--force-device-scale-factor=1');
    }
    expect(DRAW_FLAGS.some((flag) => /swiftshader/i.test(flag))).toBe(true);
    expect(() => localFlags({ platform: 'sunos' })).toThrow(/knows no drawing backend for the system "sunos"/);
  });

  it('is the one named by --chrome, else the one in its usual place; none is downloaded', () => {
    const mac = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
    expect(chromePaths({ platform: 'darwin', env: {} })).toEqual([mac]);
    expect(findChrome({ flag: '/my/chrome', platform: 'darwin', env: {}, exists: (p) => p === '/my/chrome' || p === mac })).toEqual({ executablePath: '/my/chrome', from: '--chrome' });
    expect(findChrome({ platform: 'darwin', env: {}, exists: (p) => p === mac })).toEqual({ executablePath: mac, from: 'its usual place on this system' });
    expect(() => findChrome({ flag: '/my/chrome', platform: 'darwin', env: {}, exists: () => false })).toThrow(/--chrome names a path where no file lies: \/my\/chrome/);
    expect(() => findChrome({ platform: 'darwin', env: {}, exists: () => false })).toThrow(/no Chrome was found on this machine .*Give its path with --chrome <path>\. render:local downloads no browser/);
    expect(findChrome({ platform: 'win32', env: { PROGRAMFILES: 'C:\\Program Files' }, exists: () => true }).executablePath).toBe('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe');
    expect(findChrome({ platform: 'linux', env: {}, exists: (p) => p === '/usr/bin/google-chrome-stable' }).executablePath).toBe('/usr/bin/google-chrome-stable');
  });

  it('is refused where the page\'s own words name a software renderer, or the page says nothing', () => {
    expect(softwareWords(APPLE)).toBeNull();
    expect(softwareWords({ renderer: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 5080 (0x00002C02) Direct3D11 vs_5_0 ps_5_0, D3D11)', vendor: 'Google Inc. (NVIDIA)' })).toBeNull();
    expect(softwareWords(SWIFT)).toMatch(/a software renderer, not a graphics card\. render:local draws on the machine's graphics card or not at all, and nothing is drawn/);
    expect(softwareWords(SWIFT)).toContain(SWIFT.renderer);
    expect(softwareWords({ renderer: 'llvmpipe (LLVM 15.0.7, 256 bits)', vendor: 'Mesa' })).toMatch(/a software renderer/);
    expect(softwareWords({ renderer: 'Software Rasterizer' })).toMatch(/a software renderer/);
    for (const nothing of [null, undefined, {}, { renderer: '' }, { renderer: 42 }]) expect(softwareWords(nothing)).toMatch(/the page says nothing of the renderer it draws with/);
  });

  /**
   * A stand-in browser for openLocal: nothing is started. `info` is what the page's info() gives. The server is no
   * stand-in any longer (the lead's rulings FC-8, point 3, and FC-9 of Dec 14, 2026): the page is opened through the one
   * door, openShowcase of tools/lib/capture.mjs, which serves the built site itself (dist/, npm run build).
   */
  function fakeBrowser(graphics) {
    const seen = { launched: [], gone: [], formats: [], asked: [], browserClosed: 0 };
    const page = {
      on: () => {},
      goto: async (url) => { seen.gone.push(url); },
      waitForFunction: async () => true,
      evaluate: async (_fn, arg) => { if (arg && typeof arg === 'object' && 'w' in arg) { seen.formats.push(arg); return null; } seen.asked.push(arg); return { graphics, hashes: { commit: COMMIT }, world: null }; },
    };
    const browser = { newContext: async (given) => { seen.context = given; return { newPage: async () => page, close: async () => {} }; }, version: () => 'a Chrome 1.2', close: async () => { seen.browserClosed += 1; } };
    return { seen, launch: async (given) => { seen.launched.push(given); return browser; } };
  }
  /** Whether a program of this machine answers at 127.0.0.1 and the port: the door's own server, while it is open. */
  const answersAt = (port) => new Promise((done) => {
    const socket = connect({ host: '127.0.0.1', port });
    const end = (answer) => { socket.destroy(); done(answer); };
    socket.setTimeout(1500, () => end(false));
    socket.once('connect', () => end(true));
    socket.once('error', () => end(false));
  });
  const siteIsBuilt = () => expect(existsSync(rootPath('dist', 'index.html')), 'this case opens through the door, which serves the built site: run `npm run build` first').toBe(true);

  it('is started with the local flags and the path found, and gives a session in the form of the capture module', async () => {
    siteIsBuilt();
    const fake = fakeBrowser(APPLE);
    const session = await openLocal({ width: 3840, height: 2160, tier: 'film', query: { scene: 'world' }, chrome: '/my/chrome', platform: 'darwin', env: {}, exists: () => true, launch: fake.launch });
    expect(fake.seen.launched).toEqual([{ executablePath: '/my/chrome', args: localFlags({ platform: 'darwin' }) }]);
    // The page was sent once, to the door's own address: 127.0.0.1 at the door's own port, read from what the door
    // hands back, with the query the door built. The door's server answers there while the session is open.
    const address = new URL(session.url);
    expect(fake.seen.gone).toEqual([session.url]);
    expect([address.protocol, address.hostname, address.pathname, address.search]).toEqual(['http:', '127.0.0.1', '/', '?mode=capture&tier=film&scene=world']);
    expect(Number(address.port)).toBeGreaterThan(0);
    expect(await answersAt(Number(address.port))).toBe(true);
    // The window stays small; the frame's own size is set on the page.
    expect(fake.seen.context.viewport).toEqual({ width: 1280, height: 720 });
    expect(fake.seen.formats).toEqual([{ w: 3840, h: 2160 }]);
    expect(session.browser).toMatchObject({ version: 'a Chrome 1.2', executablePath: '/my/chrome', foundBy: '--chrome', flags: localFlags({ platform: 'darwin' }) });
    expect(session.info.graphics).toEqual(APPLE);
    await session.close();
    // The browser is closed once, and what the door opened is closed: nothing answers at the door's port any longer.
    expect(fake.seen.browserClosed).toBe(1);
    expect(await answersAt(Number(address.port))).toBe(false);
  });

  it('closes the browser and draws no frame where the page says it draws in software: one size is set, by the door, then the refusal', async () => {
    siteIsBuilt();
    const fake = fakeBrowser(SWIFT);
    await expect(openLocal({ width: W, height: H, tier: 'film', platform: 'darwin', env: {}, exists: () => true, launch: fake.launch })).rejects.toThrow(/a software renderer, not a graphics card/);
    // Exactly one size was set, the one the door sets: the door is the one place that sets a size, and it sets it
    // before the page's words of its renderer can be read (FC-9, point 4).
    expect(fake.seen.formats).toEqual([{ w: W, h: H }]);
    // No take was loaded and no frame drawn or kept: but for the size, the page was handed nothing, only asked its words.
    expect(fake.seen.asked.filter((arg) => arg !== undefined)).toEqual([]);
    // The browser is closed once, and what the door opened is closed: nothing answers at the port the page was sent to.
    expect(fake.seen.browserClosed).toBe(1);
    expect(fake.seen.gone).toHaveLength(1);
    const address = new URL(fake.seen.gone[0]);
    expect(address.hostname).toBe('127.0.0.1');
    expect(await answersAt(Number(address.port))).toBe(false);
  });
});

describe('the PSNR of the test step, on drawn pixels', () => {
  const picture = (pixel, channels = 4) => { const data = Buffer.alloc(W * H * channels); for (let p = 0; p < W * H; p += 1) { const v = pixel(p % W, Math.floor(p / W)); for (let c = 0; c < channels; c += 1) data[p * channels + c] = c < 3 ? v[c] : 255; } return { width: W, height: H, channels, data }; };

  it('is 10 log10 of 255 squared over the mean square of R, G and B', () => {
    const a = picture(() => [100, 100, 100]); const b = picture(() => [101, 101, 101]);
    const one = psnrOfStills({ drawn: a, reference: b });
    expect(one.psnrDb).toBeCloseTo(10 * Math.log10(65025), 10);
    expect(one).toMatchObject({ same: false, meanSquare: 1, pixels: W * H, pixelsThatDiffer: W * H, largestDifference: 1 });
    // One channel of three off by 2: the mean square is 4 over 3.
    const red = psnrOfStills({ drawn: a, reference: picture(() => [102, 100, 100]) });
    expect(red.psnrDb).toBeCloseTo(10 * Math.log10(65025 / (4 / 3)), 10);
    expect(red.byChannel).toEqual({ R: expect.closeTo(10 * Math.log10(65025 / 4), 10), G: null, B: null });
  });

  it('has no number where the two stills are the same in every pixel, and does not count the alpha', () => {
    const a = picture((x, y) => [x, y, 7]);
    expect(psnrOfStills({ drawn: a, reference: picture((x, y) => [x, y, 7], 3) })).toMatchObject({ same: true, psnrDb: null, pixelsThatDiffer: 0 });
  });

  it('is refused where the sizes differ: nothing is scaled', () => {
    const a = picture(() => [1, 2, 3]);
    expect(() => psnrOfStills({ drawn: a, reference: { width: 48, height: 27, channels: 4, data: Buffer.alloc(48 * 27 * 4) } })).toThrow(/the reference is 48 by 27 and the still drawn here is 96 by 54: .*nothing is scaled/);
    expect(() => psnrOfStills({ drawn: a, reference: { width: W, height: H, channels: 4, data: Buffer.alloc(8) } })).toThrow(/the reference is no picture of drawn pixels/);
  });

  it('prints work.sharePsnrDb beside it, marked as not a bound of this test', () => {
    expect(sharePsnrWords(50)).toBe('work.sharePsnrDb of the config reads 50 dB. It stands beside the PSNR to be read with it; it is not a bound of this test, and this test judges nothing.');
  });
});

describe('the space of the go step', () => {
  const settings = { width: 3840, height: 2160, processes: 1 };
  const chunks = [{ frames: 100, reused: false }, { frames: 240, reused: false }, { frames: 60, reused: true }];

  it('must be given: the code holds no number of its own for it', () => {
    expect(spaceOf('150')).toBe(150);
    expect(spaceOf(0.5)).toBe(0.5);
    for (const none of [undefined, true, '', 'much', '0', '-3']) expect(() => spaceOf(none)).toThrow(/give the space this render may fill on this machine with --space <GB>.*the code holds no number of its own for it/);
    const text = readFileSync(rootPath('tools', 'render-local.mjs'), 'utf8') + readFileSync(rootPath('tools', 'lib', 'render-local-core.mjs'), 'utf8');
    // The space is read from the flag alone: no line of the code gives it a number where the flag is missing.
    expect(text).toMatch(/const spaceGb = spaceOf\(flags\.space\);/);
    expect(text).not.toMatch(/flags\.space\s*(\?\?|\|\|)/);
    expect(text).not.toMatch(/spaceGb\s*=\s*\d/);
  });

  it('reckons the drawn frames at their most: not compressed at all, the largest chunk still to draw in each lane', () => {
    expect(frameBytesAtMost({ width: 3840, height: 2160 })).toBe(Math.ceil((3840 * 4 + 1) * 2160 * 1.001) + 1024);
    const one = reckon({ chunks, settings });
    expect(one.framesAtOnce).toBe(240);
    expect(one.framesBytes).toBe(240 * frameBytesAtMost(settings));
    expect(reckon({ chunks, settings: { ...settings, processes: 2 } }).framesAtOnce).toBe(340);
    expect(reckon({ chunks: chunks.map((c) => ({ ...c, reused: true })), settings }).framesBytes).toBe(0);
  });

  it('makes up no number for the encoded bytes: until a chunk stands they are not in the sum, and the words say so', () => {
    const none = reckon({ chunks, settings });
    expect(none).toMatchObject({ encodedKnown: false, encodedBytesAFrame: null, chunkBytes: null, filmBytes: null, frames: 400 });
    expect(none.sumBytes).toBe(none.framesBytes);
    expect(none.words).toMatch(/no chunk stands yet, so the bytes of the encoded chunks and of the joined film are not known and no number is made up for them/);
    const some = reckon({ chunks, settings, measured: [{ frames: 60, bytes: 6_000_000 }, { frames: 40, bytes: 2_000_000 }], soundBytes: 1000 });
    expect(some).toMatchObject({ encodedKnown: true, encodedBytesAFrame: 80_000, chunkBytes: 32_000_000, filmBytes: 32_001_000, encodedFrom: { chunks: 2, frames: 100 } });
    expect(some.sumBytes).toBe(some.framesBytes + 32_000_000 + 32_001_000);
  });

  it('refuses where the reckoned sum passes the space, or passes the free disk less work.freeDiskGb', () => {
    const reckoned = reckon({ chunks, settings, measured: [{ frames: 100, bytes: 8_000_000 }] });
    const need = reckoned.sumBytes / 1e9;
    expect(spaceFault({ reckoned, spaceGb: need + 1, freeGb: need + 11, keepFreeGb: 10 })).toBeNull();
    expect(spaceFault({ reckoned, spaceGb: need - 0.5, freeGb: 900, keepFreeGb: 10 })).toMatch(/is reckoned to fill .* GB at its fullest, and --space gives it .* GB: nothing more is drawn/);
    expect(spaceFault({ reckoned, spaceGb: 900, freeGb: need + 9, keepFreeGb: 10 })).toMatch(/GB free, of which 10 GB stay free \(work\.freeDiskGb\): nothing more is drawn/);
    // What stands already is not written again: it counts against the space and not against the free disk.
    expect(spaceFault({ reckoned, spaceGb: 900, freeGb: need + 9, keepFreeGb: 10, standingBytes: 2e9 })).toBeNull();
    expect(spaceFault({ reckoned, spaceGb: 900, freeGb: null, keepFreeGb: 10 })).toMatch(/could not be read/);
    expect(spaceFault({ reckoned, spaceGb: 900, freeGb: 900, keepFreeGb: undefined })).toMatch(/work\.freeDiskGb/);
  });

  it('draws in one lane, in the folder of its own', () => {
    expect(localSettings({ settings: { folder: 'out/work/film/film', processes: 2, quality: 12 }, folder: LOCAL_FOLDER })).toEqual({ folder: LOCAL_FOLDER, processes: 1, quality: 12 });
    expect(() => localSettings({ settings: { processes: 2 }, folder: 'deliver' })).toThrow(/a folder of its own under out\/work\//);
  });

  it('takes a short range by its first and last shot, counted anew from 0', () => {
    const shots = cutList.byFrame.shots;
    expect(rangeOf({ shots })).toMatchObject({ whole: true, shots });
    const range = rangeOf({ shots, from: 's02', to: 's03' });
    expect(range.shots).toEqual([{ id: 's02', bar: 3, first: 0, last: 3, frames: 4 }, { id: 's03', bar: 5, first: 4, last: 11, frames: 8 }]);
    expect(range.cutList).toEqual({ byFrame: { shots: range.shots } });
    expect(() => rangeOf({ shots, from: 's02' })).toThrow(/both: --from <shot id> --to <shot id>/);
    expect(() => rangeOf({ shots, from: 's09', to: 's03' })).toThrow(/s09 is no shot of the cut list/);
    expect(() => rangeOf({ shots, from: 's03', to: 's01' })).toThrow(/stands before s03/);
  });
});

describe('the list of the clean step', () => {
  it('holds a row only for a path that lies plainly inside the folder', () => {
    expect(listRow('file', 'chunks/s01.mp4')).toBe('file chunks/s01.mp4');
    expect(listRow('folder', 'frames/s01')).toBe('folder frames/s01');
    for (const path of ['../beside.txt', '/etc/passwd', 'chunks/../../x', './x', 'a//b', '', 'C:/x', 'a\\b', 'film.mp4', 'film.json', 'render-local.json', 'test.json', LIST_NAME]) {
      expect(pathFault(path)).toEqual(expect.any(String));
      expect(() => listRow('file', path)).toThrow(/no row is written into the list/);
    }
    expect(() => listRow('link', 'chunks/s01.mp4')).toThrow(/no kind of row/);
    expect(pathFault('range/film.mp4')).toBeNull();
    expect(KEPT).toEqual(['film.mp4', 'film.json', 'render-local.json', 'test.json', 'render-local.log']);
  });

  it('removes nothing but its own rows: a row that steps out, a whole path and a row of another form are refused by name', () => {
    const rows = listRows('folder chunks\nfile chunks/s01.mp4\nfile chunks/s01.mp4\nfolder frames/s01\nfile ../beside.txt\nfile /abs/deliver/film.mp4\nfile ../../deploy/site.txt\nwhatever\nlink chunks/x\nfile film.mp4\n\n');
    expect(rows).toHaveLength(9);
    const plan = cleanPlan({ rows });
    expect(plan.files).toEqual(['chunks/s01.mp4']);
    // The deepest folder first, so that a folder is empty when its turn comes.
    expect(plan.folders).toEqual(['frames/s01', 'chunks']);
    expect(plan.refused.map((r) => r.row)).toEqual(['file ../beside.txt', 'file /abs/deliver/film.mp4', 'file ../../deploy/site.txt', 'whatever', 'link chunks/x', 'file film.mp4']);
  });
});

describe('what is not there yet for the go step', () => {
  it('is three things on today\'s tree, each named', () => {
    const holes = holesOf({ config: readConfig(), draw: null });
    expect(holes).toHaveLength(3);
    expect(holes[0]).toMatch(/nothing draws the frames of a shot yet: the film of the page is not built \(src\/film\/\)/);
    expect(holes[1]).toMatch(/tools\.film\.quality is not named \(it reads null\)/);
    expect(holes[2]).toMatch(/tools\.film\.sound\.encoder and tools\.film\.sound\.bitrate are not named \(they read null\)/);
    expect(holesWords(holes)).toMatch(/^render:local --go stops here: three things are not there yet\. \(1\) .*; \(2\) .*; \(3\) .*\. Nothing was opened, drawn or written\.$/);
    expect(holesOf({ config: configOf(), draw: () => {} })).toEqual([]);
    // A short range carries no sound, so the sound's encoder is no hole of it.
    expect(holesOf({ config: readConfig(), draw: null, sound: false })).toHaveLength(2);
  });

  it('stands so in the tree: the drawer is named nowhere, and the film of the page is not built', () => {
    expect(readFileSync(rootPath('tools', 'render-local.mjs'), 'utf8')).toMatch(/^const LOCAL_DRAW = null;$/m);
    expect(existsSync(rootPath('src', 'film'))).toBe(false);
  });
});

describe('a run of render:local, on stand-ins', () => {
  mkdirSync(rootPath('out', 'work', 'tests'), { recursive: true }); // A clean copy has no such folder: it is made with its parents before the scratch folder below.
  const scratch = mkdtempSync(rootPath('out', 'work', 'tests', 'render-local-'));
  const id = basename(scratch);
  afterAll(() => rmSync(scratch, { recursive: true, force: true }));
  const folderOf = (name) => `out/work/tests/${id}/${name}`;
  const there = (path) => existsSync(rootPath(path));
  const readJson = (path) => { if (path === 'takes.json') return TAKES; if (path === 'cut/CUTLIST.json') return cutList; throw new Error(`${path} is not there`); };
  const run = (name, flags, { config = configOf(), page = standIn(), said = [], ...more } = {}) => runLocal({
    flags, config, folder: folderOf(name), load: page.load, draw: page.draw, code: { commit: COMMIT, changed: false }, cutList, readJson,
    sha256OfTake: (path) => sha(path), freeGb: () => 500, when: () => 'Dec 14, 2026, 3:00 PM MT', machine: MACHINE, say: (line) => said.push(line),
    readTake: async () => ({ take: { preset: 'start', seed: 7, inputs: [{ tick: 0 }], frames: 60 }, entries: [{ unit: 'flooded', tick: 0 }], sha256: sha('a take') }), ...more,
  }).then((done) => ({ ...done, page, said }));
  const soundOf = (name, hz) => { mkdirSync(rootPath(folderOf('sounds')), { recursive: true }); const path = `${folderOf('sounds')}/${name}.wav`; writeFileSync(rootPath(path), tone(hz)); return path; };
  const GO = { go: true, space: '0.01', takes: 'takes.json' };
  // A reference as the cloud hands it over: the still, and beside it the record, the two written together by the writer's
  // own function (tools/lib/render-local-reference.mjs, writeReference: the one npm run render:reference writes by), so
  // that a change of the record's form cannot pass these tests unseen. The record is true of the test that draws
  // against it: the commit of the run, the still's own length and sha256, formats.film, the film tier, the frame that
  // test draws, and the take where the still is of a take of the walk. A file that is no still of the film's size is
  // written alone, as it was: it is refused before any record is read.
  const STILL_OF = { 'take.png': { frame: 31, take: { file: 'a.take.json', sha256: sha('a take'), frames: 60 } } };
  const referenceWith = (name, bytes, { frame = BUDGET_FRAME, take = null, commit = COMMIT } = {}) => {
    mkdirSync(rootPath(folderOf('references')), { recursive: true });
    const path = rootPath(folderOf('references'), name);
    const size = pngSize(bytes);
    if (!size || size.width !== W || size.height !== H) { writeFileSync(path, bytes); return path; }
    return writeReference({ still: path, png: bytes, commit, graphics: SWIFT, over: true, of: { of: stillWords(take), frame, format: 'film', tier: STILL_TIER, width: W, height: H, take } }).still;
  };

  describe('the test step', () => {
    const reference = (name, bytes) => referenceWith(name, bytes, STILL_OF[name]);

    it('refuses at once where no reference is given, before anything is opened or drawn', async () => {
      const page = standIn();
      await expect(run('test-none', { test: true }, { page })).rejects.toThrow(/^render:local --test stops at once: no reference was given\..*Nothing was opened or drawn\.$/);
      expect(page.calls).toMatchObject({ load: 0, open: [], frames: [] });
      expect(there(folderOf('test-none'))).toBe(false);
    });

    it('refuses a reference that is not there, is no PNG, or is of another size, before anything is opened', async () => {
      const page = standIn();
      await expect(run('test-bad', { test: true, reference: rootPath(folderOf('references'), 'none.png') }, { page })).rejects.toThrow(/the reference is not there/);
      await expect(run('test-bad', { test: true, reference: reference('film.mp4', Buffer.from('\0\0\0 ftypisom not a picture')) }, { page })).rejects.toThrow(/is no PNG\. The PSNR of this test is of drawn pixels: a still as it was drawn, never a frame of an encoded file/);
      await expect(run('test-bad', { test: true, reference: reference('small.png', encodePng(48, 26, () => [1, 2, 3, 255])) }, { page })).rejects.toThrow(/the reference is 48 by 26 and the still of the test is drawn at formats\.film, 96 by 54/);
      expect(page.calls).toMatchObject({ load: 0, open: [], frames: [] });
      expect(there(folderOf('test-bad'))).toBe(false);
    });

    it('draws the heavy test scene\'s frame as budget draws it, at formats.film and tiers.film, and prints the PSNR, the seconds and the machine', async () => {
      // The reference: the same still with its red two levels up in every pixel.
      const done = await run('test', { test: true, reference: reference('red.png', stillOf(BUDGET_FRAME, [2, 0, 0])) });
      expect(done.code).toBe(0);
      expect(done.page.calls.open).toEqual([{ width: W, height: H, tier: 'rough', query: {} }]);
      // A first frame after the load, the tier set to the film's, then the frame.
      expect(done.page.calls.frames).toEqual([0, BUDGET_FRAME]);
      expect(done.page.calls.evaluated).toContain('film');
      expect(done.page.calls.closed).toBe(1);
      expect(done.record.psnr.psnrDb).toBeCloseTo(10 * Math.log10(65025 / (4 / 3)), 10);
      expect(done.record.psnr.of).toMatch(/^drawn pixels: .*no encoded file is read$/);
      expect(done.record.still).toMatchObject({ frame: 45, format: 'film', tier: 'film', width: W, height: H, take: null, sha256: sha(stillOf(45)) });
      expect(done.record.seconds).toMatchObject({ frame: 0.295, pageDraw: 0.245, handBack: 0.05, firstFrame: 0.25, pageReady: 3.5 });
      expect(done.record.machine).toEqual(MACHINE());
      expect(done.record.graphics.renderer).toBe(APPLE.renderer);
      expect(done.record.sharePsnrDb).toEqual({ value: readConfig().work.sharePsnrDb, words: sharePsnrWords(readConfig().work.sharePsnrDb), isABoundOfThisTest: false });
      const text = done.said.join('\n');
      expect(text).toMatch(/PSNR against the reference: 46\.88 dB/);
      expect(text).toMatch(/On drawn pixels; no encoded file was read\./);
      expect(text).toContain(sharePsnrWords(readConfig().work.sharePsnrDb));
      expect(text).toMatch(/seconds: 0\.295 s the frame \(0\.245 s the page's own call\), 0\.25 s the first frame after the load, 3\.5 s to the page's ready/);
      expect(text).toMatch(/the machine: a machine, darwin 24\.1\.0 arm64, 12 x a chip; drawn by: ANGLE \(Apple, ANGLE Metal Renderer: Apple M4 Pro/);
      expect(text).toMatch(/The test stops here; nothing is judged, and nothing of the film was drawn\./);
      expect(JSON.parse(readFileSync(rootPath(folderOf('test'), 'test.json'), 'utf8'))).toEqual(JSON.parse(JSON.stringify(done.record)));
      expect(shaOf(`${folderOf('test')}/test/still.png`)).toBe(sha(stillOf(45)));
      expect(readFileSync(rootPath(folderOf('test'), LIST_NAME), 'utf8')).toBe('folder test\nfile test/still.png\n');
      // The test stops: no chunk, no frame of the film, no film.
      expect(readdirSync(rootPath(folderOf('test'))).sort()).toEqual(['render-local.log', 'test', 'test.json', LIST_NAME].sort());
    });

    it('judges nothing: a still far under work.sharePsnrDb, and one that is the same in every pixel, both end with code 0', async () => {
      const far = await run('test-far', { test: true, reference: reference('far.png', stillOf(3, [40, 40, 40])) });
      expect(far.code).toBe(0);
      expect(far.record.psnr.psnrDb).toBeLessThan(readConfig().work.sharePsnrDb - 20);
      expect(far.record.judged).toBe('nothing');
      for (const key of ['pass', 'passed', 'fail', 'failed', 'verdict', 'ok']) expect(JSON.stringify(far.record)).not.toContain(`"${key}":`);
      const same = await run('test-same', { test: true, reference: reference('same.png', stillOf(BUDGET_FRAME)) });
      expect(same.code).toBe(0);
      expect(same.record.psnr).toMatchObject({ same: true, psnrDb: null });
      expect(same.said.join('\n')).toMatch(/PSNR against the reference: none, the two stills are the same in every pixel/);
    });

    it('takes the still by flags: a take of the walk and a frame of it, played in the world', async () => {
      const page = standIn({ world: { reachedBy: { world: 'scene=world' }, state: true, drawn: true }, loaded: { inputs: 1, inputsHandled: 1, frames: 60 } });
      const done = await run('test-take', { test: true, reference: reference('take.png', stillOf(31)), take: 'a.take.json', frame: '31', chrome: '/my/chrome' }, { page });
      expect(page.calls.open).toEqual([{ width: W, height: H, tier: 'film', query: { scene: 'world' }, chrome: '/my/chrome' }]);
      expect(page.calls.frames).toEqual([31]);
      expect(done.record.still).toMatchObject({ frame: 31, take: { file: 'a.take.json', sha256: sha('a take'), frames: 60 } });
      expect(done.record.psnr.same).toBe(true);
      await expect(run('test-take', { test: true, reference: reference('take.png', stillOf(31)), take: 'a.take.json', frame: '60' }, { page: standIn() })).rejects.toThrow(/the take holds 60 frames, and frame 60 was asked for/);
    });

    it('refuses a software renderer by the page\'s own words, and draws nothing', async () => {
      const page = standIn({ graphics: SWIFT });
      await expect(run('test-soft', { test: true, reference: reference('soft.png', stillOf(BUDGET_FRAME)) }, { page })).rejects.toThrow(/The page says it draws with "ANGLE \(Google, Vulkan 1\.3\.0 \(SwiftShader Device.*a software renderer, not a graphics card/);
      expect(page.calls.frames).toEqual([]);
      expect(page.calls.closed).toBe(1);
      expect(there(`${folderOf('test-soft')}/test.json`)).toBe(false);
    });

    describe('the record beside the reference (the lead\'s ruling of Dec 14, 2026)', () => {
      const nothingDrawn = (page, name) => { expect(page.calls).toMatchObject({ load: 0, open: [], frames: [], closed: 0 }); expect(there(folderOf(name))).toBe(false); };
      const recordOf = (path) => JSON.parse(readFileSync(referenceRecordPath(path), 'utf8'));

      it('is the writer\'s own: the still and its record are written together, in the one form of the record', () => {
        const path = referenceWith('written.png', stillOf(BUDGET_FRAME));
        const bytes = readFileSync(path);
        expect(referenceRecordPath(path)).toBe(path.replace(/\.png$/, '.json'));
        expect(recordOf(path)).toMatchObject({ kind: REFERENCE_KIND, commit: COMMIT, format: 'film', tier: 'film', frame: BUDGET_FRAME, width: W, height: H, take: null, png: { bytes: bytes.length, sha256: sha(bytes) }, renderer: { renderer: SWIFT.renderer }, software: { drawnInSoftware: true, words: SOFTWARE_REFERENCE_WORDS } });
        expect(recordOf(referenceWith('take.png', stillOf(31), STILL_OF['take.png']))).toMatchObject({ frame: 31, take: { file: 'a.take.json', sha256: sha('a take'), frames: 60 } });
      });

      it('(a) refuses a reference with no record beside it, names the record it looked for, and draws nothing', async () => {
        const page = standIn();
        const path = rootPath(folderOf('references'), 'bare.png');
        mkdirSync(rootPath(folderOf('references')), { recursive: true });
        writeFileSync(path, stillOf(BUDGET_FRAME));
        await expect(run('record-none', { test: true, reference: path }, { page })).rejects.toThrow(new RegExp(`^render:local --test stops: the reference has no record beside it \\(${referenceRecordPath(path).replace(/[.\\/]/g, '\\$&')} is not there, or is not read\\): .*the two travel together\\. Nothing was opened or drawn\\.$`));
        // A record that cannot be read is no record; neither is a file of another kind under that name.
        writeFileSync(referenceRecordPath(path), '{ not json');
        await expect(run('record-none', { test: true, reference: path }, { page })).rejects.toThrow(/the reference has no record beside it/);
        writeFileSync(referenceRecordPath(path), JSON.stringify({ kind: 'something/1', commit: COMMIT }));
        await expect(run('record-none', { test: true, reference: path }, { page })).rejects.toThrow(/says it is "something\/1", not "render-reference\/1": it is no record of npm run render:reference/);
        nothingDrawn(page, 'record-none');
      });

      it('(b) refuses a reference whose sha256 is not the record\'s, naming both, and draws nothing', async () => {
        const page = standIn();
        const path = referenceWith('swapped.png', stillOf(BUDGET_FRAME));
        const was = sha(readFileSync(path));
        // Another still of the same size is laid in its place; the record stays.
        const other = stillOf(BUDGET_FRAME, [9, 0, 0]);
        writeFileSync(path, other);
        expect(sha(other)).not.toBe(was);
        await expect(run('record-sha', { test: true, reference: path }, { page })).rejects.toThrow(new RegExp(`^render:local --test stops: the reference is not the still its record names: the sha256 of the file is ${sha(other)} and the record's is ${was}\\. Nothing was opened or drawn\\.$`));
        nothingDrawn(page, 'record-sha');
      });

      it('(c) refuses a reference whose record names another commit than the tree\'s, naming both, and draws nothing', async () => {
        const page = standIn();
        const theirs = '2'.repeat(40);
        const path = referenceWith('old.png', stillOf(BUDGET_FRAME), { commit: theirs });
        await expect(run('record-commit', { test: true, reference: path }, { page })).rejects.toThrow(new RegExp(`^render:local --test stops: the reference was drawn from another commit: its record names ${theirs} and the tree here is at ${COMMIT}\\. .*Nothing was opened or drawn\\.$`));
        nothingDrawn(page, 'record-commit');
      });

      it('(d) refuses a reference of another still than the one the step is about to draw: its format, tier, frame or take, naming both, and draws nothing', async () => {
        const page = standIn();
        const refused = async (flags, words) => { await expect(run('record-still', { test: true, ...flags }, { page })).rejects.toThrow(words); };
        // The frame: the record's is 45 and the step is asked for 44.
        await refused({ reference: referenceWith('frame.png', stillOf(BUDGET_FRAME)), frame: '44' }, /^render:local --test stops: the reference is another still than the one this step is about to draw: the frame: the record names frame 45 and this step draws frame 44\. A PSNR of two unlike stills would mislead whoever reads it\. Nothing was opened or drawn\.$/);
        // The take: the record's is of the heavy test scene and the step plays a take; and the other way round; and another take.
        await refused({ reference: referenceWith('scene.png', stillOf(31), { frame: 31 }), take: 'a.take.json', frame: '31' }, new RegExp(`the take: the record names no take \\(the heavy test scene\\) and this step draws the take of the walk with the sha256 ${sha('a take')}`));
        await refused({ reference: referenceWith('walk.png', stillOf(31), STILL_OF['take.png']), frame: '31' }, new RegExp(`the take: the record names the take of the walk with the sha256 ${sha('a take')} and this step draws no take \\(the heavy test scene\\)`));
        await refused({ reference: referenceWith('other-take.png', stillOf(31), { frame: 31, take: { file: 'b.take.json', sha256: sha('another take'), frames: 60 } }), take: 'a.take.json', frame: '31' }, new RegExp(`the take: the record names the take of the walk with the sha256 ${sha('another take')} and this step draws the take of the walk with the sha256 ${sha('a take')}`));
        // The format and the tier: a record of another format or tier, made by the writer's own function.
        const of = (over) => { const path = referenceWith('form.png', stillOf(BUDGET_FRAME)); const record = recordOf(path); writeFileSync(referenceRecordPath(path), JSON.stringify({ ...record, ...over })); return path; };
        await refused({ reference: of({ format: 'preview' }) }, /the format: the record names preview and this step draws at film/);
        await refused({ reference: of({ tier: 'rough' }) }, /the tier: the record names rough and this step draws at film/);
        await refused({ reference: of({ tier: 'rough', frame: 3 }) }, /the tier: the record names rough and this step draws at film; the frame: the record names frame 3 and this step draws frame 45/);
        nothingDrawn(page, 'record-still');
      });

      it('is read first, then the page\'s own words on the renderer, then the still is drawn', async () => {
        // A software renderer and a reference without a record: the record is what stops the step, and no page is opened to be asked.
        const soft = standIn({ graphics: SWIFT });
        const bare = rootPath(folderOf('references'), 'order.png');
        writeFileSync(bare, stillOf(BUDGET_FRAME));
        await expect(run('record-order', { test: true, reference: bare }, { page: soft })).rejects.toThrow(/the reference has no record beside it/);
        expect(soft.calls).toMatchObject({ load: 0, open: [], frames: [] });
        // With its record the page is opened, asked, and refused by its own words before a frame is drawn.
        await expect(run('record-order', { test: true, reference: referenceWith('order.png', stillOf(BUDGET_FRAME)) }, { page: soft })).rejects.toThrow(/a software renderer, not a graphics card/);
        expect(soft.calls).toMatchObject({ load: 1, frames: [], closed: 1 });
        // And with a graphics card the still is drawn, and the record of the test names the reference's record and what drew the reference.
        const done = await run('record-order', { test: true, reference: referenceWith('order.png', stillOf(BUDGET_FRAME)) });
        expect(done.page.calls.frames).toEqual([0, BUDGET_FRAME]);
        expect(done.record.reference.record).toMatchObject({ commit: COMMIT, renderer: { renderer: SWIFT.renderer }, software: { drawnInSoftware: true } });
      });

      it('ends the command itself with a code other than 0, the words on its error output, where the record is missing or of another commit', () => {
        // The command as it is started, on the tree's own config: a flat still of formats.film, made by code. It stops before any page is asked for.
        const film = readConfig().formats.film;
        const path = rootPath(folderOf('references'), 'whole.png');
        writeFileSync(path, encodePng(film.width, film.height, () => [20, 30, 40, 255]));
        const start = () => spawnSync(process.execPath, [rootPath('tools', 'render-local.mjs'), '--test', '--reference', path], { cwd: rootPath(), encoding: 'utf8' });
        const none = start();
        expect(none.status).toBe(1);
        expect(none.stderr).toMatch(/^render:local: render:local --test stops: the reference has no record beside it .*Nothing was opened or drawn\.$/m);
        const bytes = readFileSync(path);
        writeReference({ still: path, png: bytes, commit: '3'.repeat(40), graphics: SWIFT, over: true, of: { of: stillWords(null), frame: BUDGET_FRAME, format: 'film', tier: STILL_TIER, width: film.width, height: film.height, take: null } });
        const other = start();
        expect(other.status).toBe(1);
        expect(other.stderr).toMatch(new RegExp(`the reference was drawn from another commit: its record names ${'3'.repeat(40)} and the tree here is at ${readCommit().commit}`));
      });
    });
  });

  describe('the go step', () => {
    it('stops on today\'s tree in words naming the three things that are not there, before anything is opened or written', async () => {
      const page = standIn();
      await expect(runLocal({ flags: { go: true }, folder: folderOf('today'), load: page.load, say: () => {} })).rejects.toThrow(/^render:local --go stops here: three things are not there yet\. \(1\) nothing draws the frames of a shot yet: the film of the page is not built \(src\/film\/\).*; \(2\) tools\.film\.quality is not named \(it reads null\).*; \(3\) tools\.film\.sound\.encoder and tools\.film\.sound\.bitrate are not named \(they read null\).*Nothing was opened, drawn or written\.$/);
      // With every flag given it stops the same way: the flags are not weighed before the three are named.
      await expect(runLocal({ flags: { ...GO, space: '150', sound: 'audio/private/mix.wav' }, folder: folderOf('today'), load: page.load, say: () => {} })).rejects.toThrow(/three things are not there yet/);
      expect(page.calls).toMatchObject({ load: 0, open: [] });
      expect(there(folderOf('today'))).toBe(false);
    });

    // The lead's ruling FC-43 of Dec 14, 2026, point 3: the list of what is not there asks the function the run asks.
    it('names a number outside the range at tools.film.quality as a thing not there, in the words the run is refused with, and stops before anything is opened or written', async () => {
      const words = (value) => `tools.film.quality is ${value}: a quality is a number above 0 and at most 51, a fraction taken, and nothing is drawn or encoded with another`;
      const with_ = (quality) => configOf((c) => { c.tools.film.quality = quality; });
      for (const out of [60, 51.5, 0, -3, NaN, Infinity]) {
        expect(holesOf({ config: with_(out), draw: () => {} }), String(out)).toEqual([words(out)]);
        // The run's own settings refuse the same number in the same words: the two cannot disagree.
        expect(() => filmRunSettings({ config: with_(out), tier: 'film', sound: true }), String(out)).toThrow(new Error(words(out)));
      }
      for (const within of [51, 12, 0.5]) {
        expect(holesOf({ config: with_(within), draw: () => {} }), String(within)).toEqual([]);
        expect(filmRunSettings({ config: with_(within), tier: 'film', sound: true }).quality, String(within)).toBe(within);
      }
      // It is one thing among the others, at the place of the quality: the drawer first, the sound after it.
      const all = holesOf({ config: configOf((c) => { c.tools.film.quality = 60; c.tools.film.sound = { encoder: null, bitrate: null }; }), draw: null });
      expect(all).toHaveLength(3);
      expect(all[1]).toBe(words(60));
      // Through the command: every flag given, a drawer there, and the run stops on the one thing.
      const page = standIn();
      await expect(run('quality', GO, { config: with_(60), page })).rejects.toThrow(new Error(`render:local --go stops here: one thing is not there yet. (1) ${words(60)}. Nothing was opened, drawn or written.`));
      expect(page.calls).toMatchObject({ load: 0, open: [] });
      expect(there(folderOf('quality'))).toBe(false);
    });

    it('refuses, before anything is opened: no space, no takes, no sound, a working copy that differs from its commit', async () => {
      const page = standIn();
      const sound = soundOf('refused', 440);
      const refused = async (flags, words, more = {}) => { await expect(run('refused', flags, { page, ...more })).rejects.toThrow(words); };
      await refused({ go: true, takes: 'takes.json', sound }, /give the space this render may fill on this machine with --space <GB>/);
      await refused({ go: true, space: '0.01', sound }, /give the list of the takes of the shots with --takes/);
      await refused({ go: true, space: '0.01', takes: 'takes.json' }, /give the mixed sound of the film with --sound <file>: it is added at the join\. It lies in the private sound repo, cloned at audio\/private\//);
      await refused({ ...GO, sound: 'audio/private/none.wav' }, /the sound is not there: audio\/private\/none\.wav/);
      await refused({ ...GO, sound }, /tracked files differ from the commit/, { code: { commit: COMMIT, changed: true } });
      await refused({ ...GO, sound, from: 's01', to: 's02' }, /a short range is joined without sound.*--sound is not taken with --from and --to/);
      expect(page.calls).toMatchObject({ load: 0, open: [], shots: [] });
      expect(there(folderOf('refused'))).toBe(false);
    });

    it('refuses where the reckoned sum passes the space, or the free disk less work.freeDiskGb, before anything is opened', async () => {
      const page = standIn();
      const sound = soundOf('space', 440);
      // The frames of the largest shot, eight of them at their most, are more than 100,000 bytes.
      expect(8 * frameBytesAtMost({ width: W, height: H })).toBeGreaterThan(100_000);
      await expect(run('space', { ...GO, space: '0.0001', sound }, { page })).rejects.toThrow(/The render is reckoned to fill 0\.00 GB at its fullest, and --space gives it 0\.0001 GB: nothing more is drawn/);
      const keep = configOf().work.freeDiskGb;
      await expect(run('space', { ...GO, sound }, { page, freeGb: () => keep + 0.00001 })).rejects.toThrow(new RegExp(`this machine has ${keep}\\.0 GB free, of which ${keep} GB stay free \\(work\\.freeDiskGb\\): nothing more is drawn`));
      expect(page.calls).toMatchObject({ load: 0, open: [], shots: [] });
      expect(there(folderOf('space'))).toBe(false);
    });

    describe('a whole film, and the runs after it', () => {
      const folder = folderOf('whole');
      let first; let sound; let chunksBefore;
      const chunkFiles = () => Object.fromEntries(['s01', 's02', 's03'].map((shot) => [shot, { sha256: shaOf(`${folder}/chunks/${shot}.mp4`), mtimeMs: statSync(rootPath(folder, 'chunks', `${shot}.mp4`)).mtimeMs, record: shaOf(`${folder}/chunks/${shot}.json`) }]));
      beforeAll(async () => { sound = soundOf('mix', 440); first = await run('whole', { ...GO, sound }); chunksBefore = chunkFiles(); });

      it('draws every shot once in the machine\'s Chrome at the film\'s size and tier, and joins the film with its sound', () => {
        expect(first.page.calls.shots).toEqual(['s01', 's02', 's03']);
        expect(first.page.calls.open).toEqual([{ width: W, height: H, tier: 'film', query: { scene: 'world' } }]);
        expect(first.page.calls.closed).toBe(1);
        expect(first).toMatchObject({ code: 0, drawn: ['s01', 's02', 's03'], reused: [] });
        expect(first.film).toMatchObject({ file: `${folder}/film.mp4`, frames: 18, commit: COMMIT, proof: { pass: true, against: 'its chunks' } });
        expect(streamKinds(`${folder}/film.mp4`)).toEqual([{ kind: 'video', codec: 'h264' }, { kind: 'audio', codec: 'aac' }]);
        for (const shot of ['s01', 's02', 's03']) expect(streamKinds(`${folder}/chunks/${shot}.mp4`)).toEqual([{ kind: 'video', codec: 'h264' }]);
        // The frames of a chunk are gone once it is encoded.
        expect(there(`${folder}/frames/s01`)).toBe(false);
      });

      it('writes the measured peak of the folder, and the whole film reckoned from the measured bytes', () => {
        const record = JSON.parse(readFileSync(rootPath(folder, 'render-local.json'), 'utf8')).film;
        expect(record).toEqual(JSON.parse(JSON.stringify(first.record)));
        expect(record.range).toBeNull();
        expect(record.space.givenGb).toBe(0.01);
        expect(record.space.reckonedBefore).toMatchObject({ encodedKnown: false, framesAtOnce: 8, frames: 18 });
        const chunkBytes = ['s01', 's02', 's03'].reduce((sum, shot) => sum + statSync(rootPath(folder, 'chunks', `${shot}.mp4`)).size, 0);
        expect(record.space.measured.chunkBytes).toBe(chunkBytes);
        expect(record.space.measured.filmBytes).toBe(statSync(rootPath(folder, 'film.mp4')).size);
        expect(record.space.measured.peakBytes).toBeGreaterThanOrEqual(record.space.measured.bytesAtEnd);
        expect(record.space.measured.peakBytes).toBeGreaterThan(chunkBytes);
        expect(record.space.measured.peakAt).toEqual(expect.any(String));
        expect(record.space.wholeFilm).toMatchObject({ frames: 18, encodedKnown: true, encodedFrom: { chunks: 3, frames: 18 }, chunkBytes });
        expect(record.frames).toEqual({ all: 18, drawn: 18 });
        expect(record.machine).toEqual(MACHINE());
        expect(record.graphics.renderer).toBe(APPLE.renderer);
      });

      it('writes every render file into its list as it makes it, and never the film or a record', () => {
        const rows = listRows(readFileSync(rootPath(folder, LIST_NAME), 'utf8')).map((row) => `${row.kind} ${row.path}`);
        expect(rows).toEqual(['folder chunks', 'folder frames', 'file join.txt', 'file render-log.txt', 'folder frames/s01', 'file chunks/s01.mp4', 'file chunks/s01.json', 'folder frames/s02', 'file chunks/s02.mp4', 'file chunks/s02.json', 'folder frames/s03', 'file chunks/s03.mp4', 'file chunks/s03.json']);
        for (const kept of KEPT) expect(rows.some((row) => row.endsWith(` ${kept}`))).toBe(false);
      });

      it('holds no sound in what decides whether a chunk is drawn or encoded again', () => {
        const settings = { tier: 'film', width: W, height: H, fps: 30, quality: 12, encoder: configOf().tools.film.encoder, file: configOf().tools.animatic.file };
        const parts = (sound) => keyParts({ take: 'a'.repeat(64), from: 0, frames: 6, settings: { ...settings, ...(sound ? { sound } : {}) }, commit: COMMIT });
        expect(parts({ encoder: 'aac', bitrate: '96k' })).toEqual(parts());
        expect(parts({ encoder: 'libopus', bitrate: '320k' })).toEqual(parts());
        expect(JSON.stringify(parts({ encoder: 'aac', bitrate: '96k' }))).not.toMatch(/aac|96k|sound/);
      });

      it('draws nothing and opens no page on a second run: every chunk stands', async () => {
        const again = await run('whole', { ...GO, sound });
        expect(again.page.calls).toMatchObject({ load: 0, open: [], shots: [] });
        expect(again).toMatchObject({ drawn: [], reused: ['s01', 's02', 's03'] });
        expect(chunkFiles()).toEqual(chunksBefore);
      });

      it('draws no frame and encodes no chunk again where a sound setting or the sound has changed: only the join is made again', async () => {
        const filmBefore = shaOf(`${folder}/film.mp4`);
        // The bitrate of the sound, changed in the config.
        const louder = await run('whole', { ...GO, sound }, { config: configOf((config) => { config.tools.film.sound.bitrate = '192k'; }) });
        expect(louder.page.calls).toMatchObject({ load: 0, open: [], shots: [], frames: [] });
        expect(louder).toMatchObject({ drawn: [], reused: ['s01', 's02', 's03'] });
        expect(chunkFiles()).toEqual(chunksBefore);
        const afterBitrate = shaOf(`${folder}/film.mp4`);
        expect(afterBitrate).not.toBe(filmBefore);
        // Another file of sound.
        const other = await run('whole', { ...GO, sound: soundOf('other', 660) }, { config: configOf((config) => { config.tools.film.sound.bitrate = '192k'; }) });
        expect(other.page.calls).toMatchObject({ load: 0, open: [], shots: [] });
        expect(chunkFiles()).toEqual(chunksBefore);
        expect(shaOf(`${folder}/film.mp4`)).not.toBe(afterBitrate);
        expect(streamKinds(`${folder}/film.mp4`)).toEqual([{ kind: 'video', codec: 'h264' }, { kind: 'audio', codec: 'aac' }]);
        expect(other.film.proof).toMatchObject({ pass: true, worst: { value: 0 } });
      });

      it('draws a chunk again where its take has changed, and only that one', async () => {
        const moved = await run('whole', { ...GO, sound }, { readJson: (path) => (path === 'takes.json' ? { ...TAKES, s02: { take: 'takes/b2.json' } } : readJson(path)) });
        expect(moved.page.calls.shots).toEqual(['s02']);
        expect(moved).toMatchObject({ drawn: ['s02'], reused: ['s01', 's03'] });
        expect(moved.page.calls.open).toHaveLength(1);
      });

      it('runs a short range in a folder of its own, without sound, and reckons the whole film from its measured bytes', async () => {
        const filmBefore = shaOf(`${folder}/film.mp4`);
        const range = await run('whole', { go: true, space: '0.01', takes: 'takes.json', from: 's02', to: 's03' }, { readJson: (path) => (path === 'takes.json' ? { ...TAKES, s02: { take: 'takes/b2.json' } } : readJson(path)) });
        expect(range.page.calls.shots).toEqual(['s02', 's03']);
        expect(range.film).toMatchObject({ file: `${folder}/range/film.mp4`, frames: 12 });
        expect(streamKinds(`${folder}/range/film.mp4`)).toEqual([{ kind: 'video', codec: 'h264' }]);
        // The film that stands is not written over by a short range.
        expect(shaOf(`${folder}/film.mp4`)).toBe(filmBefore);
        const record = JSON.parse(readFileSync(rootPath(folder, 'render-local.json'), 'utf8'));
        expect(Object.keys(record).sort()).toEqual(['film', 'range']);
        expect(record.range.range).toEqual({ from: 's02', to: 's03', shots: ['s02', 's03'] });
        expect(record.range.space.wholeFilm).toMatchObject({ frames: 18, framesAtOnce: 8, encodedKnown: true, encodedFrom: { chunks: 2, frames: 12 } });
        expect(record.range.space.wholeFilm.words).toMatch(/^The whole film, 18 frames, reckoned from the bytes a frame of the 2 chunk\(s\) of this run: .* GB at its fullest, beside the 0\.01 GB of --space\./);
        expect(record.range.space.measured.peakBytes).toBeGreaterThan(0);
        const rows = listRows(readFileSync(rootPath(folder, LIST_NAME), 'utf8')).map((row) => `${row.kind} ${row.path}`);
        for (const row of ['folder range', 'folder range/chunks', 'file range/film.mp4', 'file range/film.json', 'file range/chunks/s02.mp4', 'file range/join.txt']) expect(rows).toContain(row);
      });
    });

    it('stops before the next chunk where the room runs out, keeps what stands, and goes on from there', async () => {
      const sound = soundOf('room', 440);
      const page = standIn();
      const keep = configOf().work.freeDiskGb;
      let free = 500;
      const drawThenLow = async (given) => { await page.draw(given); free = keep + 0.00001; };
      await expect(run('room', { ...GO, sound }, { page, draw: drawThenLow, freeGb: () => free })).rejects.toThrow(/The render is reckoned to write .* GB more, and this machine has .* GB free, of which .* GB stay free \(work\.freeDiskGb\): nothing more is drawn/);
      expect(page.calls.shots).toEqual(['s01']);
      expect(page.calls.closed).toBe(1);
      expect(there(`${folderOf('room')}/chunks/s01.mp4`)).toBe(true);
      expect(there(`${folderOf('room')}/film.mp4`)).toBe(false);
      const on = await run('room', { ...GO, sound });
      expect(on.page.calls.shots).toEqual(['s02', 's03']);
      expect(on).toMatchObject({ drawn: ['s02', 's03'], reused: ['s01'] });
      // With a chunk standing, the encoded bytes were in the sum before anything was drawn.
      expect(on.record.space.reckonedBefore).toMatchObject({ encodedKnown: true, encodedFrom: { chunks: 1, frames: 6 } });
    });

    it('refuses a software renderer by the page\'s own words, and draws no frame of the film', async () => {
      const sound = soundOf('soft', 440);
      const page = standIn({ graphics: SWIFT });
      await expect(run('soft', { ...GO, sound }, { page })).rejects.toThrow(/a software renderer, not a graphics card/);
      expect(page.calls.shots).toEqual([]);
      expect(page.calls.closed).toBe(1);
      expect(there(`${folderOf('soft')}/chunks/s01.mp4`)).toBe(false);
    });
  });

  describe('the clean step', () => {
    const folder = folderOf('clean');
    // One file beside the folder, one under out/work/deploy/ and one under deliver/: none of them is the run's.
    const beside = `out/work/tests/${id}/clean-beside.txt`;
    const deploy = `out/work/deploy/render-local-test-${id}.txt`;
    const deliver = `deliver/render-local-test-${id}.mp4`;
    const made = [];
    let done; let said;
    beforeAll(async () => {
      for (const dir of ['out/work/deploy', 'deliver']) if (!there(dir)) { mkdirSync(rootPath(dir), { recursive: true }); made.push(dir); }
      for (const path of [beside, deploy, deliver]) writeFileSync(rootPath(path), `not the run's: ${path}`);
      const sound = soundOf('clean', 440);
      await run('clean', { ...GO, sound });
      await run('clean', { go: true, space: '0.01', takes: 'takes.json', from: 's01', to: 's02' });
      mkdirSync(rootPath(folderOf('references')), { recursive: true });
      referenceWith('clean.png', stillOf(BUDGET_FRAME));
      await run('clean', { test: true, reference: rootPath(folderOf('references'), 'clean.png') });
      // A chunk that broke off midway: its frames still lie in its folder. And a file of someone else's inside a listed folder.
      mkdirSync(rootPath(folder, 'frames', 's03'), { recursive: true });
      writeFileSync(rootPath(folder, 'frames', 's03', 'frame-000000.png'), stillOf(1));
      writeFileSync(rootPath(folder, 'chunks', 'notes.txt'), 'not listed');
      // Rows no run writes, laid into the list by hand: each names one of the three files outside, by a way out or whole.
      appendFileSync(rootPath(folder, LIST_NAME), ['file ../clean-beside.txt', `file ../../../deploy/render-local-test-${id}.txt`, `file ../../../../../deliver/render-local-test-${id}.mp4`, `file ${rootPath(deliver)}`, `folder ${rootPath('deliver')}`, 'folder ../../deploy', 'file film.mp4', 'file render-local.json', ''].join('\n'));
      said = [];
      done = await run('clean', { clean: true }, { said });
    });
    afterAll(() => {
      for (const path of [deploy, deliver]) rmSync(rootPath(path), { force: true });
      for (const dir of made.reverse()) if (there(dir) && readdirSync(rootPath(dir)).length === 0) rmdirSync(rootPath(dir));
    });

    it('leaves the file beside the folder, the one under out/work/deploy/ and the one under deliver/', () => {
      for (const path of [beside, deploy, deliver]) {
        expect(there(path)).toBe(true);
        expect(readFileSync(rootPath(path), 'utf8')).toBe(`not the run's: ${path}`);
      }
    });

    it('refuses by name every row that does not lie plainly inside the folder, and ends with a code that is not 0', () => {
      expect(done.refused.map((row) => row.row)).toEqual(['file ../clean-beside.txt', `file ../../../deploy/render-local-test-${id}.txt`, `file ../../../../../deliver/render-local-test-${id}.mp4`, `file ${rootPath(deliver)}`, `folder ${rootPath('deliver')}`, 'folder ../../deploy', 'file film.mp4', 'file render-local.json']);
      expect(done.code).not.toBe(0);
      for (const row of done.refused) expect(said.some((line) => line.startsWith(`render:local --clean: NOT removed: ${row.row}: `))).toBe(true);
      expect(there(`${folder}/${LIST_NAME}`)).toBe(true);
    });

    it('removes the render files it listed and prints each: the chunks, the short range, the still of the test, the frames left behind', () => {
      for (const path of ['chunks/s01.mp4', 'chunks/s01.json', 'chunks/s03.mp4', 'join.txt', 'render-log.txt', 'range/film.mp4', 'range/film.json', 'range/chunks/s01.mp4', 'range/', 'test/still.png', 'test/', 'frames/s03/frame-000000.png', 'frames/s03/', 'frames/']) {
        expect(done.removed).toContain(path);
        expect(said).toContain(`render:local --clean: removed ${folder}/${path}`);
        expect(there(`${folder}/${path}`)).toBe(false);
      }
      expect(said.filter((line) => line.startsWith('render:local --clean: removed '))).toHaveLength(done.removed.length);
      // Every path removed lies inside the folder.
      for (const path of done.removed) expect(pathFault(path.replace(/\/$/, ''))).toBeNull();
    });

    it('leaves the film, the records, and what it did not list', () => {
      expect(readdirSync(rootPath(folder)).sort()).toEqual(['chunks', 'film.json', 'film.mp4', 'render-local.json', 'render-local.log', 'test.json', LIST_NAME].sort());
      expect(readdirSync(rootPath(folder, 'chunks'))).toEqual(['notes.txt']);
      expect(done.left).toEqual([{ folder: 'chunks', holds: 1 }]);
      expect(said).toContain(`render:local --clean: left: ${folder}/chunks/ still holds 1 path(s) the run did not list`);
      expect(streamKinds(`${folder}/film.mp4`)).toEqual([{ kind: 'video', codec: 'h264' }, { kind: 'audio', codec: 'aac' }]);
    });

    it('removes its list last, and ends with code 0, where every row was the run\'s own', async () => {
      const sound = soundOf('clean-plain', 440);
      await run('clean-plain', { ...GO, sound });
      const plain = await run('clean-plain', { clean: true });
      expect(plain).toMatchObject({ code: 0, refused: [], left: [] });
      expect(plain.removed.at(-1)).toBe(LIST_NAME);
      expect(readdirSync(rootPath(folderOf('clean-plain'))).sort()).toEqual(['film.json', 'film.mp4', 'render-local.json', 'render-local.log']);
      // A second clean finds no list and removes nothing.
      const again = await run('clean-plain', { clean: true });
      expect(again).toMatchObject({ code: 0, removed: [] });
      expect(again.said.join('\n')).toMatch(/no list lies at .*: the run wrote no render file here, and nothing is removed/);
    });

    it('does not follow a link out of the folder: a listed file whose folder leads outside stays', async () => {
      const name = 'clean-link';
      const outside = `out/work/tests/${id}/clean-link-outside`;
      mkdirSync(rootPath(outside), { recursive: true });
      writeFileSync(rootPath(outside, 's01.mp4'), 'not the run\'s');
      mkdirSync(rootPath(folderOf(name)), { recursive: true });
      symlinkSync(rootPath(outside), rootPath(folderOf(name), 'chunks'));
      writeFileSync(rootPath(folderOf(name), LIST_NAME), 'folder chunks\nfile chunks/s01.mp4\n');
      const linked = await run(name, { clean: true });
      expect(linked.removed).toEqual([]);
      expect(linked.refused.map((row) => row.row)).toEqual(['file chunks/s01.mp4', 'folder chunks']);
      expect(linked.code).not.toBe(0);
      expect(readFileSync(rootPath(outside, 's01.mp4'), 'utf8')).toBe('not the run\'s');
    });

    it('is never given a folder that is not render:local\'s own', async () => {
      for (const folderGiven of ['deliver', 'out/keep', 'out/work/deploy', 'audio/private', 'planning']) await expect(runLocal({ flags: { clean: true }, folder: folderGiven, say: () => {} })).rejects.toThrow(/out\/work/);
    });
  });
});

describe('the command as it stands in the tree', () => {
  const tool = readFileSync(rootPath('tools', 'render-local.mjs'), 'utf8');
  const launcher = readFileSync(rootPath('tools', 'lib', 'local-browser.mjs'), 'utf8');

  it('opens the page in the machine\'s Chrome and nowhere else, and only where the site was built from the head', () => {
    expect(tool).toMatch(/return \{ capture, open: ofHead\(openLocal\) \};/);
    expect(tool).not.toMatch(/launchBrowser|openShowcase/);
    expect(launcher).not.toMatch(/launchBrowser|findChromium/);
  });

  it('removes with no call that takes a folder and all in it', () => {
    expect(tool).not.toMatch(/rmSync|recursive: true, force|rm -rf/);
  });

  it('takes the frame of the heavy test scene that budget measures where none is named', () => {
    expect(BUDGET_FRAME).toBe(45);
    expect(readFileSync(rootPath('tools', 'budget.mjs'), 'utf8')).toMatch(/const frame = Number\(flags\.frame \?\? 45\);/);
  });

  it('is a command of package.json, beside stress', () => {
    const scripts = JSON.parse(readFileSync(rootPath('package.json'), 'utf8')).scripts;
    expect(scripts['render:local']).toBe('node tools/render-local.mjs');
    expect(scripts.stress).toBe('node tools/stress.mjs');
  });
});
