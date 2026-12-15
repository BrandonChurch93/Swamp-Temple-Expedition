// Drawing through the frame interface (kit/05-ARCHITECTURE.md, The frame interface; Recording and rendering).
// Every helper command that draws goes through these three calls. The contract is fixed:
//
//   openShowcase({ mode = 'capture', width, height, tier, query = {} })  ->  { page, info, close() }
//   drawStill(session, { view, tier, width, height, diagnostic = null, tick = null })  ->  { png, sha256, seconds }
//   drawFrame(session, index)                                             ->  { png, sha256, seconds }
//
// `png` is a Buffer. A frame is read from the page as raw 8-bit pixels and written as a PNG here, with
// fixed settings, so the same pixels give the same file. Beside the contract each result also carries
// `pixelSha256` (the hash of the raw pixels), `width`, `height` and `record` (what the page says it drew:
// tier, samples, seed, stand-in or not).
//
// THE SECONDS OF A DRAW, AND THEIR TWO PARTS (the lead's word of Dec 10, 2026, 5:13 AM MT). `seconds` is the whole,
// by the tool's clock in node: one call into the page, from asking it to draw until its answer has come back. Beside
// it each result carries the two parts of that same time:
//   `pageDrawSeconds`   the page's call `frame(index)` or `still(view)` WHOLE, by the page's own clock
//                       (performance.now, read by the tool's own lines inside the page, before the call and after
//                       it): going to the tick, the wait for the models, the draw, AND THE READ OF THE PIXELS OFF
//                       THE GRAPHICS CARD into the page's memory (src/capture/interface.ts, drawAt: the page reads
//                       them inside its draw), and for a frame of the world the sum of its list of stand-ins.
//   `handBackSeconds`   the rest of `seconds`, `seconds - pageDrawSeconds`: the page's `pixels()`, which packs the
//                       pixels it holds as a text (base64), and the answer's way from the page to node.
// So the read off the card is on the DRAW's side, not on the hand-back's. The two parts are of two clocks (the
// page's for the first, node's for the whole); the second is what is left, so they sum to `seconds` as they are
// handed on. Parting the page's call further (the tick, the models, the draw, the read) takes a line of the page's.
// Both parts are null, never 0, where the page's answer names no time of its draw (a stand-in of a test that
// answers without running the tool's lines): a time that was not clocked is not written as one.
//
// `tick` of drawStill is for choosing a tick: absent or null, the page is asked for `still(view)` exactly as
// before; a whole number of 0 or more asks for `still(view, { tick })`, the view's own state at that tick in
// place of the state's. The page's record then carries `tickAsked` and `ofState`: a still whose `ofState` is
// not true is a working one, never the view's judged one.
import { createHash } from 'node:crypto';
import { cpus, freemem, hostname, platform, release, totalmem } from 'node:os';
import { statfsSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { deflateSync } from 'node:zlib';
import { launchBrowser, openPage } from './browser.mjs';
import { readConfig, rootPath } from './config.mjs';
import { serveDist } from './serve.mjs';
import { LIST_OF } from './record-list.mjs';

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffers) {
  let c = 0xffffffff;
  for (const buf of buffers) for (let i = 0; i < buf.length; i += 1) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(data.length, 0);
  head.write(type, 4, 'latin1');
  const tail = Buffer.alloc(4);
  tail.writeUInt32BE(crc32([head.subarray(4), data]), 0);
  return Buffer.concat([head, data, tail]);
}

/** 8-bit RGB pixels, rows from the top, as a PNG. Fixed settings: filter "up" on every row, zlib level 6. */
export function encodePng(rgb, width, height) {
  if (rgb.length !== width * height * 3) throw new Error(`The pixels are ${rgb.length} bytes; ${width}x${height} RGB is ${width * height * 3}.`);
  const stride = width * 3;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const out = y * (stride + 1);
    const row = y * stride;
    if (y === 0) {
      raw[out] = 0;
      rgb.copy(raw, out + 1, row, row + stride);
    } else {
      raw[out] = 2;
      for (let x = 0; x < stride; x += 1) raw[out + 1 + x] = (rgb[row + x] - rgb[row - stride + x]) & 0xff;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bits a channel
  ihdr[9] = 2; // colour type: RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('sRGB', Buffer.from([0])),
    chunk('IDAT', deflateSync(raw, { level: 6 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

export function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

/** Free disk at the repo, in GB. */
export function freeDiskGb(path = rootPath()) {
  const s = statfsSync(path);
  return (Number(s.bavail) * Number(s.bsize)) / 1e9;
}

/** A render of a take checks free disk against work.freeDiskGb before it starts. still, budget and determinism write little and do not call this. */
export function checkFreeDisk(config = readConfig()) {
  const need = config.work.freeDiskGb;
  const free = freeDiskGb();
  if (free < need) throw new Error(`Free disk is ${free.toFixed(1)} GB and a render needs ${need} GB (work.freeDiskGb). Nothing was drawn.`);
  return free;
}

/** The record every output carries: code hashes, format, tier, machine. */
export function recordOf(session, extra = {}) {
  const info = session.info;
  return {
    made: new Date().toISOString(),
    code: info.hashes,
    versions: info.versions,
    browser: session.browser,
    graphics: { renderer: info.graphics.renderer, vendor: info.graphics.vendor, version: info.graphics.version, extensionsUsed: info.graphics.extensionsUsed, extensionsRefused: info.graphics.extensionsRefused ?? [] },
    machine: { host: hostname(), platform: `${platform()} ${release()}`, cpus: cpus().length, cpu: cpus()[0]?.model ?? null, memoryGb: +(totalmem() / 1e9).toFixed(1), freeMemoryGb: +(freemem() / 1e9).toFixed(1), node: process.version },
    seed: info.seed,
    scene: info.scene?.name ?? null,
    standIns: info.standIns,
    // That list was asked as the page opened: it is of the page's own run, not of any later draw (./record-list.mjs).
    // A tool that holds the list of a draw hands it in with its own word, and wins.
    listOf: LIST_OF.opening,
    ...extra,
  };
}

export function writeOut(file, data) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, data);
  return file;
}

/**
 * Serves dist/, starts the browser through tools/lib/browser.mjs, opens the page and waits for window.showcase.ready.
 * Resolves to a session { page, info, close() } (and, beside the contract, loadSeconds, url, browser, messages).
 * `launcher`, where one is given, starts the browser program in place of tools/lib/browser.mjs and hands back
 * { browser, build, kind } (the lead's ruling FC-8 of Dec 14, 2026, point 3: tools/lib/local-browser.mjs, the machine's
 * Chrome). It is called with nothing: it is given no address and builds none. The site is served, the address built and
 * the page opened here, as with no launcher, whichever browser is handed back.
 */
export async function openShowcase({ mode = 'capture', width, height, tier, query = {}, before = null, launcher = null } = {}) {
  const config = readConfig();
  const w = width ?? config.formats.preview.width;
  const h = height ?? config.formats.preview.height;
  if (!existsSync(rootPath('dist', 'index.html'))) throw new Error('dist/ is not built: run `npm run build` first.');
  const started = process.hrtime.bigint();
  const server = await serveDist();
  let launched = null;
  try {
    launched = await (launcher ?? launchBrowser)();
    // The page's own size is small and fixed: a frame is read from the drawing buffer, never from the window.
    const { context, page } = await openPage(launched.browser, { width: Math.min(w, 1280), height: Math.min(h, 720) });
    const messages = [];
    page.on('console', (m) => {
      if (m.type() === 'error' || m.type() === 'warning') messages.push(`${m.type()}: ${m.text()}`);
    });
    page.on('pageerror', (e) => messages.push(`pageerror: ${e.message}`));
    const params = new URLSearchParams({ mode, ...(tier ? { tier } : {}), ...Object.fromEntries(Object.entries(query).map(([k, v]) => [k, String(v)])) });
    const url = `${server.url}?${params.toString()}`;
    // `before`, where one is given, is handed the page before it is sent to the address: a probe lays its hold on the page's loads there.
    if (before) await before(page);
    await page.goto(url, { waitUntil: 'load', timeout: 180000 });
    await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { timeout: 180000 });
    let info;
    try {
      info = await page.evaluate(async () => {
        await window.showcase.ready;
        return window.showcase.info();
      });
    } catch (e) {
      throw new Error(`The page did not become ready. ${e.message}${messages.length ? `\nThe page said:\n${messages.join('\n')}` : ''}`);
    }
    if (mode === 'capture') {
      await page.evaluate(({ w, h }) => window.showcase.setFormat({ width: w, height: h }), { w, h });
      info = await page.evaluate(() => window.showcase.info());
    }
    const loadSeconds = Number(process.hrtime.bigint() - started) / 1e9;
    const session = {
      page,
      info,
      loadSeconds,
      url,
      messages,
      browser: { build: launched.build, kind: launched.kind, version: launched.browser.version() },
      async close() {
        await context.close().catch(() => undefined);
        await launched.browser.close().catch(() => undefined);
        await server.close();
      },
    };
    return session;
  } catch (e) {
    if (launched) await launched.browser.close().catch(() => undefined);
    await server.close();
    throw e;
  }
}

/**
 * The two parts of the seconds of one draw (the comment at the head of this file). `seconds` is the whole by the
 * tool's clock; `pageDrawMs` is what the page's own clock read round its call `frame` or `still` alone, in
 * milliseconds. Returns { pageDrawSeconds, handBackSeconds }: the page's call whole, and the rest of `seconds`.
 * Both are null where `pageDrawMs` is no time (no number, not finite, below 0): never 0 and never NaN.
 */
export function partsOfSeconds(seconds, pageDrawMs) {
  if (typeof pageDrawMs !== 'number' || !Number.isFinite(pageDrawMs) || pageDrawMs < 0) return { pageDrawSeconds: null, handBackSeconds: null };
  const pageDrawSeconds = pageDrawMs / 1000;
  return { pageDrawSeconds, handBackSeconds: seconds - pageDrawSeconds };
}

async function readDrawn(session, draw, arg, at = null) {
  const started = process.hrtime.bigint();
  const got = await session.page.evaluate(async ({ draw, arg, at }) => {
    const s = window.showcase;
    // The page's own clock round the page's call alone: what `pixels()` and the answer's way take is not in it.
    const before = performance.now();
    if (draw === 'frame') await s.frame(arg);
    else if (at === null) await s.still(arg);
    else await s.still(arg, at);
    const pageDrawMs = performance.now() - before;
    return { ...s.pixels(), pageDrawMs };
  }, { draw, arg, at });
  const seconds = Number(process.hrtime.bigint() - started) / 1e9;
  const rgb = Buffer.from(got.base64, 'base64');
  const png = encodePng(rgb, got.width, got.height);
  return { png, sha256: sha256(png), seconds, ...partsOfSeconds(seconds, got.pageDrawMs), pixelSha256: sha256(rgb), width: got.width, height: got.height, record: got.record };
}

/**
 * Draws the still of a view. Resolves to { png, sha256, seconds }; `seconds` is the drawing and the read-back, not the PNG.
 * Beside it `pageDrawSeconds` and `handBackSeconds`, its two parts (the comment at the head of this file).
 * With `tick`, a whole number of 0 or more, the still is of the view's own state at that tick in place of the state's.
 */
export async function drawStill(session, { view, tier, width, height, diagnostic = null, tick = null } = {}) {
  if (!view) throw new Error('drawStill needs a view.');
  if (tick !== null && tick !== undefined && !(Number.isInteger(tick) && tick >= 0)) throw new Error(`drawStill takes a whole number of 0 or more for \`tick\`, or none, and was given ${String(tick)}.`);
  await session.page.evaluate(({ tier, width, height, diagnostic }) => {
    const s = window.showcase;
    if (width && height) s.setFormat({ width, height });
    if (tier) s.setTier(tier);
    s.setDiagnostic(diagnostic);
  }, { tier: tier ?? null, width: width ?? null, height: height ?? null, diagnostic });
  return readDrawn(session, 'still', view, tick === null || tick === undefined ? null : { tick });
}

/** Draws one frame of the loaded take (window.showcase.loadTake). Resolves to { png, sha256, seconds }, with `pageDrawSeconds` and `handBackSeconds` beside it. */
export async function drawFrame(session, index) {
  return readDrawn(session, 'frame', index);
}

/** Loads a take into the page: a preset, a seed and a list of inputs. */
export async function loadTake(session, take) {
  return session.page.evaluate((t) => window.showcase.loadTake(t), take);
}

/** Where the presets get their names: the one file that gives them (kit/05-ARCHITECTURE.md, The state). */
const PRESETS_FILE = ['src', 'capture', 'presets.ts'];

/**
 * The name of the start preset, read from the file that gives it. The helper commands run in node, which
 * reads no TypeScript, so the one line that names it is read as text; a file that no longer has the line is loud.
 */
export function startPreset() {
  const text = readFileSync(rootPath(...PRESETS_FILE), 'utf8');
  const found = /^export const START_PRESET = '([^']+)';$/m.exec(text);
  if (!found) throw new Error(`${PRESETS_FILE.join('/')} has no line \`export const START_PRESET = '...';\`: the helper commands read the start preset's name from it.`);
  return found[1];
}

/** The take of the stand-in scene: the start, the config's seed, no inputs. Used until `npm run perform` makes real takes. */
export function standInTake(config = readConfig(), frames) {
  return { preset: startPreset(), seed: config.seed, inputs: [], ...(frames ? { frames } : {}) };
}
