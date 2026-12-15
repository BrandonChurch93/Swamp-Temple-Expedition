// Tests of the drawer of the film from a take of the walk (tools/lib/film-draw.mjs) and of the one shared function
// that draws the frames of a take (tools/lib/take-frames.mjs): the lead's ruling FC-7 of Dec 14, 2026, point 7,
// stage A. No browser is started, no world is drawn, no take of the performer is read and no picture is opened: the
// page is a stand-in whose canvas answers as a canvas does, and the frames are made by code, 96 by 54. The runs with
// ffmpeg work in a folder of their own under out/work/tests/, made by the run and removed by it.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { afterEach, vi } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { filmCommand, takesOfShots } from '../../tools/lib/film-command.mjs';
import { chunkPlan, drawnListPath, shotsOf } from '../../tools/lib/film-core.mjs';
import { FrameTooLong, UNDRAWN, VIEW, chunkFaults, filmDrawer, frameName, framesKept, undrawnWords } from '../../tools/lib/film-draw.mjs';
import { readStanding, runFilm } from '../../tools/lib/film-run.mjs';
import { ContextFell } from '../../tools/lib/page-context.mjs';
import { decodePng, encodePng } from '../../tools/lib/png.mjs';
import { WORLD_ADDRESS } from '../../tools/lib/preset-core.mjs';
import { openTake } from '../../tools/lib/take-frames.mjs';
import { OpeningTooLong } from '../../tools/lib/film-draw.mjs';
import { pageGate } from '../../tools/lib/page-memory.mjs';
import { watchOpening } from '../../tools/lib/take-frames.mjs';

const W = 96; const H = 54;
const sha = (data) => createHash('sha256').update(data).digest('hex');
const COMMIT = '1'.repeat(40);
const real = readConfig();

// A frame made by code, as tests/tools/film-command.test.mjs makes it: upright bands of colours, the brightness
// stepping with the frame of the take and rising down the frame.
const COLOURS = [[200, 40, 30], [220, 120, 30], [60, 160, 40], [150, 170, 40], [120, 70, 30], [40, 120, 60]];
const frameBytes = (index) => encodePng(W, H, (x, y) => [...COLOURS[Math.floor(x / 16) % COLOURS.length].map((v) => Math.max(0, v - (index % 20) * 3 + Math.floor(y / 2))), 255]);

/** A stand-in canvas, answering as a canvas does (as in tests/tools/page-context.test.mjs). */
function canvasOf() {
  const listeners = { webglcontextlost: [], webglcontextrestored: [] };
  const state = { lost: false };
  const tell = (name) => { for (const listener of listeners[name]) listener({ type: name, preventDefault() { throw new Error('the tool\'s listener stopped the canvas\'s event'); } }); };
  const canvas = { addEventListener(name, listener) { listeners[name].push(listener); }, getContext: (kind) => (kind === 'webgl2' ? { isContextLost: () => state.lost } : null) };
  return { canvas, fall() { state.lost = true; tell('webglcontextlost'); } };
}

/**
 * A stand-in for the page's side. `fallAt`: the frame of the take under which the drawing context falls; `stopAt`:
 * the frame at which the page stops with an error of its own; `size`: the size the page hands back.
 * `order` holds every call in the order it came: open, load, state (the reading of the hands), ask (the question on
 * the context), frame N, close.
 */
function standIn({ fallAt = null, stopAt = null, fallenBefore = false, size = [W, H], world = { reachedBy: { world: 'scene=world' }, state: true, drawn: true } } = {}) {
  const view = canvasOf();
  // `fallenBefore`: the context is found fallen at the first question, before any frame.
  if (fallenBefore) view.fall();
  const order = [];
  const calls = { open: [], frames: [], closed: 0, loaded: 0 };
  const page = {
    evaluate: async () => { order.push('state'); return { walker: { head: { p: [0, 1.6, 0] }, hands: { left: { p: [-0.2, 1.2, -0.3] }, right: { p: [0.2, 1.2, -0.3] } } } }; },
    $eval: async (_selector, fn) => { order.push('ask'); return fn(view.canvas); },
  };
  const capture = {
    async openShowcase(options) { order.push('open'); calls.open.push(options); return { page, info: { world, hashes: { commit: 'c0ffee' } }, browser: { version: 'a browser 1.2' }, async close() { order.push('close'); calls.closed += 1; } }; },
    async loadTake(_session, take) { order.push('load'); return { preset: 'start', presetBuilt: true, presetLacks: null, inputs: take.inputs.length, inputsHandled: take.inputs.length, frames: take.frames }; },
    async drawFrame(_session, index) {
      order.push(`frame ${index}`); calls.frames.push(index);
      if (index === stopAt) throw new Error(`the page stopped at frame ${index}`);
      if (index === fallAt) view.fall();
      const png = frameBytes(index);
      return { png, sha256: sha(png), seconds: 0.25, width: size[0], height: size[1] };
    },
  };
  return { capture, load: async () => { calls.loaded += 1; return capture; }, calls, order, view };
}

const TAKE = { name: 'a stand-in walk', preset: 'start', frames: 60, inputs: [1, 2, 3] };
const TAKE_FILE = 'out/work/takes/a.take.json';
const TAKE_SUM = sha('a stand-in take');
const readTake = async (path) => { if (path !== TAKE_FILE) throw new Error(`the take of the walk is not there: ${path}`); return { take: TAKE, sha256: TAKE_SUM, bytes: 1234 }; };

describe('the one shared function that draws the frames of a take', () => {
  it('opens the page in the world, in capture, at the size and tier handed in, and keeps the order of every such tool', async () => {
    const page = standIn();
    const take = await openTake({ capture: page.capture, take: TAKE, width: W, height: H, tier: 'rough' });
    expect(page.calls.open).toEqual([{ mode: 'capture', width: W, height: H, tier: 'rough', query: WORLD_ADDRESS }]);
    // The load, the door (the hands read), the question on the context: all before a frame.
    expect(page.order).toEqual(['open', 'load', 'state', 'ask']);
    const drawn = await take.frame(7);
    expect([drawn.width, drawn.height, drawn.sha256]).toEqual([W, H, sha(frameBytes(7))]);
    await take.frame(8);
    // Behind every frame the hands are read again, and behind that the page is asked on its context: before the next frame.
    expect(page.order.slice(4)).toEqual(['frame 7', 'state', 'ask', 'frame 8', 'state', 'ask']);
    expect(page.calls.closed).toBe(0);
    await take.close();
    expect(page.calls.closed).toBe(1);
  });

  it('throws a frame under which the drawing context fell, and one of another size, and hands neither on', async () => {
    const fell = standIn({ fallAt: 3 });
    const take = await openTake({ capture: fell.capture, take: TAKE, width: W, height: H, tier: 'rough' });
    await expect(take.frame(2)).resolves.toMatchObject({ width: W });
    const error = await take.frame(3).catch((e) => e);
    expect(error).toBeInstanceOf(ContextFell);
    expect(error.message).toMatch(/^The page's drawing context fell \(asked behind frame 3\)/);
    const other = standIn({ size: [W * 2, H * 2] });
    const big = await openTake({ capture: other.capture, take: TAKE, width: W, height: H, tier: 'rough' });
    await expect(big.frame(0)).rejects.toThrow(/frame 0 came out 192x108, not 96x54/);
  });

  it('closes the page itself and draws nothing where the page cannot play the take', async () => {
    const heavy = standIn({ world: { reachedBy: { world: 'scene=world' }, state: true, drawn: false } });
    await expect(openTake({ capture: heavy.capture, take: TAKE, width: W, height: H, tier: 'rough' })).rejects.toThrow(/the page cannot play the take: the page did not put the world behind the frame interface/);
    expect([heavy.calls.closed, heavy.calls.frames]).toEqual([1, []]);
    // A page that counted other inputs than the take holds did not play it: closed, nothing drawn.
    const other = standIn();
    other.capture.loadTake = async () => ({ preset: 'start', presetBuilt: true, presetLacks: null, inputs: 2, inputsHandled: 2, frames: 60 });
    await expect(openTake({ capture: other.capture, take: TAKE, width: W, height: H, tier: 'rough' })).rejects.toThrow(/the page did not play the take: the page counted 2 inputs; the take holds 3/);
    expect([other.calls.closed, other.calls.frames]).toEqual([1, []]);
    const none = standIn({ world: null });
    await expect(openTake({ capture: none.capture, take: TAKE, width: W, height: H, tier: 'rough' })).rejects.toThrow(/the page cannot play the take/);
    expect(none.calls.closed).toBe(1);
  });

  it('holds in its own text what the tools that draw a take hold: behind every frame mayKeep and then the question, and the door before the first', () => {
    const code = readFileSync(rootPath('tools', 'lib', 'take-frames.mjs'), 'utf8').split('\n').filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line)).join('\n');
    const draws = code.split(/\bdrawFrame\(/).slice(1);
    expect(draws).toHaveLength(1);
    for (const behind of draws) {
      const keep = behind.search(/\bmayKeep\(/);
      expect(keep).toBeGreaterThan(-1);
      expect(behind.search(/\bcontextHolds\(/)).toBeGreaterThan(keep);
    }
    expect(code.search(/\bmayRecord\(/)).toBeGreaterThan(code.search(/\bloadTake\(/));
    expect(code.search(/\bdrawFrame\(/)).toBeGreaterThan(code.search(/\bmayRecord\(/));
    // It writes nothing and starts no browser of its own: the page is the capture module's, handed in.
    expect(code).not.toMatch(/writeFileSync|playwright|chromium|launch\(|capture\.mjs/);
  });
});

describe('the drawer of a chunk of the film', () => {
  mkdirSync(rootPath('out', 'work', 'tests'), { recursive: true });
  const scratch = mkdtempSync(rootPath('out', 'work', 'tests', 'film-draw-'));
  afterAll(() => rmSync(scratch, { recursive: true, force: true }));
  const folderOf = (name) => `out/work/tests/${basename(scratch)}/${name}`;
  const settings = { width: W, height: H, tier: 'rough' };
  /** A chunk as the plan of the film gives it, for a shot of `frames` frames that starts on frame `from` of the take. */
  const chunkOf = (name, { frames = 4, from = 10, over = {}, take = {} } = {}) => {
    const parts = { take: TAKE_SUM, from, frames, tier: 'rough', width: W, height: H, commit: COMMIT, encode: 'e'.repeat(64) };
    return { id: 's01', index: 0, first: 0, last: frames - 1, frames, parts, key: sha(JSON.stringify(parts)), framesFolder: `${folderOf(name)}/frames/s01`, take: { file: TAKE_FILE, sha256: TAKE_SUM, from, ...take }, ...over };
  };
  const names = (chunk) => (existsSync(rootPath(chunk.framesFolder)) ? readdirSync(rootPath(chunk.framesFolder)).sort() : null);
  const listOf = (chunk) => (existsSync(rootPath(drawnListPath(chunk))) ? JSON.parse(readFileSync(rootPath(drawnListPath(chunk)), 'utf8')) : null);
  const drawerOf = (page, over = {}) => filmDrawer({ load: page.load, readTake, ...over });

  it('writes exactly the frames of the chunk, named as the command wants, at the settings\' size, through the walker\'s eyes', async () => {
    const page = standIn();
    const chunk = chunkOf('whole', { frames: 4, from: 10 });
    const said = [];
    const done = await drawerOf(page, { say: (line) => said.push(line) })(chunk, settings);
    expect(done).toEqual({ id: 's01', frames: 4, drawn: 4, kept: 0, seconds: [0.25, 0.25, 0.25, 0.25] });
    // Exactly the count, frame-000000.png on, in the chunk's own folder: the names the command's encode reads.
    expect(names(chunk)).toEqual(['frame-000000.png', 'frame-000001.png', 'frame-000002.png', 'frame-000003.png']);
    expect([frameName(0), frameName(123456)]).toEqual(['frame-000000.png', 'frame-123456.png']);
    // The frames of the take from the shot's first on, each the page's own frame, at the settings' size.
    expect(page.calls.frames).toEqual([10, 11, 12, 13]);
    for (let i = 0; i < 4; i += 1) {
      const bytes = readFileSync(rootPath(chunk.framesFolder, frameName(i)));
      expect(sha(bytes)).toBe(sha(frameBytes(10 + i)));
      const { width, height } = decodePng(bytes);
      expect([width, height]).toEqual([W, H]);
    }
    // One page, opened in the world at the run's size and tier: the page has one camera, the walker's eyes.
    expect(page.calls.open).toEqual([{ mode: 'capture', width: W, height: H, tier: 'rough', query: WORLD_ADDRESS }]);
    expect(VIEW).toBe('walker');
    // The question on the context: once before the first frame, and behind every frame, each behind the reading of the hands.
    expect(page.order).toEqual(['open', 'load', 'state', 'ask', ...[10, 11, 12, 13].flatMap((n) => [`frame ${n}`, 'state', 'ask']), 'close']);
    expect(page.calls.closed).toBe(1);
    // The list beside the folder, never in it: the chunk's key and each frame's sha256.
    expect(drawnListPath(chunk)).toBe(`${chunk.framesFolder}.drawn.json`);
    expect(listOf(chunk)).toMatchObject({ kind: 'film-draw/1', id: 's01', key: chunk.key, frames: Object.fromEntries([0, 1, 2, 3].map((i) => [frameName(i), sha(frameBytes(10 + i))])) });
    expect(said[0]).toBe(`film: chunk s01: 4 frame(s), 10 to 13 of the take ${TAKE_FILE}; 0 kept from an earlier start, 4 to draw`);
    expect(said).toHaveLength(5);
  });

  it('fails the chunk where the drawing context fell, and keeps nothing of it: no frame and no list', async () => {
    const page = standIn({ fallAt: 12 });
    const chunk = chunkOf('fell', { frames: 4, from: 10 });
    const error = await drawerOf(page)(chunk, settings).catch((e) => e);
    expect(error).toBeInstanceOf(ContextFell);
    expect(error.message).toMatch(/^chunk s01 failed: The page's drawing context fell \(asked behind frame 12\)/);
    expect(error.message).toMatch(/Nothing of the chunk is kept: its 2 frame file\(s\) and the list of them are removed\.$/);
    expect(error.answer).toMatchObject({ lost: true });
    // Frames 10 and 11 were drawn and written; 12 was drawn while the context fell; none after it. All are gone.
    expect(page.calls.frames).toEqual([10, 11, 12]);
    expect(names(chunk)).toEqual([]);
    expect(listOf(chunk)).toBeNull();
    expect(page.calls.closed).toBe(1);
    // Started again on a page that holds, the whole chunk is drawn: nothing was kept to go on from.
    const again = standIn();
    expect(await drawerOf(again)(chunk, settings)).toMatchObject({ drawn: 4, kept: 0 });
    expect(again.calls.frames).toEqual([10, 11, 12, 13]);
  });

  it('refuses in words, before a page is opened, what it cannot draw: it fakes nothing', async () => {
    const page = standIn();
    const draw = drawerOf(page);
    const refused = async (chunk, words, s = settings) => { await expect(draw(chunk, s)).rejects.toThrow(words); expect(names(chunk)).toBeNull(); };
    // Another view than the walker's eyes: the page has no other camera.
    await refused(chunkOf('view', { take: { view: 'overhead' } }), /chunk s01: nothing of it is drawn: it asks for the view "overhead", and the page draws through the walker's eyes alone \("walker"\): a shot seen from any other view/);
    // No path of the take on the chunk; a take whose file is another than the plan's; frames the take does not hold.
    await refused(chunkOf('path', { over: { take: { sha256: TAKE_SUM, from: 10 } } }), /it names no file of its take/);
    await refused({ ...chunkOf('sum'), parts: { ...chunkOf('sum').parts, take: 'b'.repeat(64) } }, new RegExp(`the take that lies at ${TAKE_FILE} has the sha256 ${TAKE_SUM}, and the chunk is keyed by b{64}`));
    await refused(chunkOf('beyond', { frames: 4, from: 57 }), /it asks for frames 57 to 60 of the take, and the take holds 60 \(0 to 59\)/);
    await refused(chunkOf('size'), /it is keyed for 96 by 54 at the tier rough, and the run draws 192 by 108 at the tier rough/, { width: 192, height: 108, tier: 'rough' });
    await expect(draw(chunkOf('gone', { take: { file: 'out/work/takes/none.take.json' } }), settings)).rejects.toThrow(/the take of the walk is not there: out\/work\/takes\/none\.take\.json/);
    // The walker's view, named or left out, is drawn.
    expect(chunkFaults({ chunk: chunkOf('named', { take: { view: 'walker' } }), settings })).toEqual([]);
    expect(chunkFaults({ chunk: chunkOf('left-out'), settings })).toEqual([]);
    // No page was opened for any of them, and the page's side was not even loaded.
    expect([page.calls.loaded, page.calls.open]).toEqual([0, []]);
    expect(() => filmDrawer({ load: page.load })).toThrow(/is handed the page's side \(load\) and the reader of a take \(readTake\)/);
  });

  it('says in words what stays undrawn: another view, the opening with the prompt, words over the picture', () => {
    expect(UNDRAWN).toHaveLength(3);
    expect(UNDRAWN[0]).toMatch(/^a shot seen from any other view than the walker's eyes/);
    expect(UNDRAWN[1]).toMatch(/^the opening with the prompt/);
    expect(UNDRAWN[2]).toMatch(/^words laid over the picture/);
    expect(undrawnWords()).toMatch(/^Drawn through the walker's own eyes, from a take of the walk, one chunk a shot\. NOT DRAWN, and never faked: \(1\) a shot seen .*; \(2\) the opening with the prompt .*; \(3\) words laid over the picture .*\.$/);
    // The drawer's own text opens no page but through the shared function, and draws no words and no other view.
    const code = readFileSync(rootPath('tools', 'lib', 'film-draw.mjs'), 'utf8').split('\n').filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line)).join('\n');
    expect(code).toMatch(/await openTake\(\{ capture, take: read\.take, width: settings\.width, height: settings\.height, tier: settings\.tier \}\)/);
    expect(code).not.toMatch(/openShowcase\(|drawFrame\(|drawStill\(|loadTake\(|playwright|chromium|launch\(|capture\.mjs|drawtext|fillText/);
  });

  describe('stopped and started again inside a chunk', () => {
    it('keeps the frames whose rows fit and draws the rest alone', async () => {
      // The page stops with an error of its own at the third frame: the two before it stay, with their rows.
      const first = standIn({ stopAt: 22 });
      const chunk = chunkOf('resume', { frames: 5, from: 20 });
      await expect(drawerOf(first)(chunk, settings)).rejects.toThrow(/the page stopped at frame 22/);
      expect(names(chunk)).toEqual(['frame-000000.png', 'frame-000001.png']);
      expect(Object.keys(listOf(chunk).frames)).toEqual(['frame-000000.png', 'frame-000001.png']);
      expect(framesKept(chunk)).toEqual([0, 1]);
      expect(first.calls.closed).toBe(1);
      // Started again: frames 22 to 24 of the take alone are drawn; the two kept are the same bytes as before.
      const before = [0, 1].map((i) => sha(readFileSync(rootPath(chunk.framesFolder, frameName(i)))));
      const second = standIn();
      const said = [];
      const done = await drawerOf(second, { say: (line) => said.push(line) })(chunk, settings);
      expect(done).toMatchObject({ frames: 5, drawn: 3, kept: 2 });
      expect(second.calls.frames).toEqual([22, 23, 24]);
      expect(said[0]).toMatch(/; 2 kept from an earlier start, 3 to draw$/);
      expect(names(chunk)).toEqual([0, 1, 2, 3, 4].map(frameName));
      expect([0, 1].map((i) => sha(readFileSync(rootPath(chunk.framesFolder, frameName(i)))))).toEqual(before);
      for (let i = 0; i < 5; i += 1) expect(sha(readFileSync(rootPath(chunk.framesFolder, frameName(i))))).toBe(sha(frameBytes(20 + i)));
      // Started a third time, every frame stands: no page is opened, and the page's side is not even loaded.
      const third = standIn();
      expect(await drawerOf(third)(chunk, settings)).toEqual({ id: 's01', frames: 5, drawn: 0, kept: 5, seconds: [] });
      expect([third.calls.loaded, third.calls.open]).toEqual([0, []]);
    });

    it('draws again a frame whose bytes are not its row\'s, a frame with no row, and a frame that is gone', async () => {
      const chunk = chunkOf('changed', { frames: 5, from: 30 });
      await drawerOf(standIn())(chunk, settings);
      // Frame 1 is written over by other bytes; frame 2 loses its row; frame 3 loses its file.
      writeFileSync(rootPath(chunk.framesFolder, frameName(1)), frameBytes(99));
      const list = listOf(chunk);
      delete list.frames[frameName(2)];
      writeFileSync(rootPath(drawnListPath(chunk)), JSON.stringify(list));
      rmSync(rootPath(chunk.framesFolder, frameName(3)));
      expect(framesKept(chunk)).toEqual([0, 4]);
      const page = standIn();
      const said = [];
      expect(await drawerOf(page, { say: (line) => said.push(line) })(chunk, settings)).toMatchObject({ drawn: 3, kept: 2 });
      expect(page.calls.frames).toEqual([31, 32, 33]);
      expect(said[0]).toMatch(/; 2 kept from an earlier start, 3 to draw; 2 frame file\(s\) with no fitting row removed$/);
      for (let i = 0; i < 5; i += 1) expect(sha(readFileSync(rootPath(chunk.framesFolder, frameName(i))))).toBe(sha(frameBytes(30 + i)));
    });

    it('keeps no frame of another key: a chunk whose key changed is drawn whole, and frames beyond its count are removed', async () => {
      const long = chunkOf('key', { frames: 5, from: 40 });
      await drawerOf(standIn())(long, settings);
      // The same shot, now three frames from another place of the take: another key, the same folder.
      const short = chunkOf('key', { frames: 3, from: 50 });
      expect(short.key).not.toBe(long.key);
      expect(framesKept(short)).toEqual([]);
      const page = standIn();
      expect(await drawerOf(page)(short, settings)).toMatchObject({ drawn: 3, kept: 0 });
      expect(page.calls.frames).toEqual([50, 51, 52]);
      expect(names(short)).toEqual([0, 1, 2].map(frameName));
      expect(listOf(short).key).toBe(short.key);
      // A list that cannot be read, or is no list of this drawer, keeps nothing.
      writeFileSync(rootPath(drawnListPath(short)), '{ not json');
      expect(framesKept(short)).toEqual([]);
      writeFileSync(rootPath(drawnListPath(short)), JSON.stringify({ key: short.key, frames: {} }));
      expect(framesKept(short)).toEqual([]);
    });

    it('a context found fallen before the first frame fails the chunk and draws nothing; the frames kept from an earlier start stay with their list, and the next start draws the rest alone', async () => {
      const chunk = chunkOf('fallen-before', { frames: 5, from: 40 });
      // A first start stops at its third frame by an error of the page's own: frames 40 and 41 are kept with their rows.
      await expect(drawerOf(standIn({ stopAt: 42 }))(chunk, settings)).rejects.toThrow('the page stopped at frame 42');
      const keptNames = names(chunk);
      const keptList = listOf(chunk);
      expect(keptNames).toEqual(['frame-000000.png', 'frame-000001.png']);
      const sums = keptNames.map((name) => sha(readFileSync(rootPath(chunk.framesFolder, name))));
      // The second start finds the context fallen at the question before the first frame.
      const fallen = standIn({ fallenBefore: true });
      const error = await drawerOf(fallen)(chunk, settings).catch((e) => e);
      expect(error).toBeInstanceOf(ContextFell);
      expect(error.message).toMatch(/^chunk s01 failed: The page's drawing context fell \(asked before the first frame\): the canvas says its drawing context is lost now/);
      expect(error.message).toMatch(/No frame of this start was drawn\. The 2 frame\(s\) kept from an earlier start stay, with the list of them: each passed the question in the start that drew it, and its sha256 is held against its row at the next start\.$/);
      expect(error.answer).toMatchObject({ lost: true });
      // No frame was drawn, the page was closed, and the kept frames and their list lie as they lay, byte for byte.
      expect([fallen.calls.frames, fallen.calls.closed]).toEqual([[], 1]);
      expect(names(chunk)).toEqual(keptNames);
      expect(keptNames.map((name) => sha(readFileSync(rootPath(chunk.framesFolder, name))))).toEqual(sums);
      expect(listOf(chunk)).toEqual(keptList);
      // The third start, on a page that holds, keeps the two and draws the other three.
      const third = standIn();
      expect(await drawerOf(third)(chunk, settings)).toMatchObject({ drawn: 3, kept: 2 });
      expect(third.calls.frames).toEqual([42, 43, 44]);
      // Where nothing was kept from an earlier start, the words say that.
      const none = await drawerOf(standIn({ fallenBefore: true }))(chunkOf('fallen-before-none', { frames: 2, from: 40 }), settings).catch((e) => e);
      expect(none.message).toMatch(/No frame of this start was drawn\. No frame of the chunk was kept from an earlier start, and none lies in its folder\.$/);
    });

    it('asks for room before every frame, and a short disk stops the chunk with its frames kept for the next start', async () => {
      const chunk = chunkOf('room', { frames: 4, from: 5 });
      let asked = 0;
      const room = () => { asked += 1; if (asked === 3) throw new Error('Free disk is 9.0 GB and a render needs 10 GB (work.freeDiskGb): nothing is drawn.'); };
      const page = standIn();
      await expect(drawerOf(page, { room })(chunk, settings)).rejects.toThrow(/^Free disk is 9\.0 GB/);
      expect(page.calls.frames).toEqual([5, 6]);
      expect(framesKept(chunk)).toEqual([0, 1]);
      expect(page.calls.closed).toBe(1);
    });
  });

  describe('with the gate of the memory handed in (the trial\'s: tools/lib/page-memory.mjs)', () => {
    /** A stand-in gate that writes into the page's own order: 'gate in' when it is passed, 'gate out' at its release. */
    const gateOf = (page, { refuse = null } = {}) => {
      const gate = { asked: [], released: 0 };
      gate.enter = async (who) => {
        gate.asked.push(who);
        if (refuse) throw new Error(`${who}: ${refuse}`);
        page.order.push('gate in');
        return () => { gate.released += 1; page.order.push('gate out'); };
      };
      return gate;
    };

    it('passes the gate before the page is opened and gives it back behind the page\'s closing', async () => {
      const page = standIn();
      const gate = gateOf(page);
      const chunk = chunkOf('gate', { frames: 2, from: 10 });
      expect(await drawerOf(page, { gate })(chunk, settings)).toMatchObject({ drawn: 2, kept: 0 });
      expect(gate.asked).toEqual(['chunk s01']);
      expect([page.order.indexOf('gate in') < page.order.indexOf('open'), page.order.at(-2), page.order.at(-1)]).toEqual([true, 'close', 'gate out']);
      expect(gate.released).toBe(1);
    });

    it('opens no page and draws nothing where the gate refuses, in the gate\'s words', async () => {
      const page = standIn();
      const gate = gateOf(page, { refuse: 'no page is opened: 3.50 GB of memory are free and one page of the world holds 5 GB (tools.film.trial.pageMemoryGb): not even one fits' });
      const chunk = chunkOf('gate-refused', { frames: 2, from: 10 });
      await expect(drawerOf(page, { gate })(chunk, settings)).rejects.toThrow(/^chunk s01: no page is opened: 3\.50 GB of memory are free/);
      expect([page.calls.open.length, page.calls.frames, page.calls.closed]).toEqual([0, [], 0]);
      expect(names(chunk)).toEqual([]);
    });

    it('gives the gate back where the context fell under the chunk, and where the page stopped', async () => {
      const fell = standIn({ fallAt: 11 });
      const gateA = gateOf(fell);
      await expect(drawerOf(fell, { gate: gateA })(chunkOf('gate-fell', { frames: 3, from: 10 }), settings)).rejects.toBeInstanceOf(ContextFell);
      expect([gateA.released, fell.calls.closed, fell.order.at(-1)]).toEqual([1, 1, 'gate out']);
      const stopped = standIn({ stopAt: 11 });
      const gateB = gateOf(stopped);
      await expect(drawerOf(stopped, { gate: gateB })(chunkOf('gate-stopped', { frames: 3, from: 10 }), settings)).rejects.toThrow('the page stopped at frame 11');
      expect([gateB.released, stopped.calls.closed, stopped.order.at(-1)]).toEqual([1, 1, 'gate out']);
    });

    it('gives the gate back where the page cannot be opened for the take', async () => {
      const heavy = standIn({ world: { reachedBy: { world: 'scene=world' }, state: true, drawn: false } });
      const gate = gateOf(heavy);
      await expect(drawerOf(heavy, { gate })(chunkOf('gate-heavy', { frames: 2, from: 10 }), settings)).rejects.toThrow();
      expect(gate.asked).toEqual(['chunk s01']);
      expect(gate.released).toBe(1);
      expect(heavy.calls.frames).toEqual([]);
    });

    it('does not ask the gate where every frame of the chunk is kept, nor where the chunk is refused: no page is opened there', async () => {
      const chunk = chunkOf('gate-kept', { frames: 2, from: 10 });
      await drawerOf(standIn())(chunk, settings);
      const page = standIn();
      const gate = gateOf(page);
      expect(await drawerOf(page, { gate })(chunk, settings)).toMatchObject({ drawn: 0, kept: 2 });
      await expect(drawerOf(page, { gate })(chunkOf('gate-view', { frames: 2, from: 10, take: { view: 'camera' } }), settings)).rejects.toThrow(/nothing of it is drawn/);
      expect([gate.asked, page.calls.loaded, page.calls.open.length]).toEqual([[], 0, 0]);
    });

    it('with the real gate, draws the chunks of two lanes one page at a time where one page fits', async () => {
      const { pageGate } = await import('../../tools/lib/page-memory.mjs');
      const pages = [standIn(), standIn()];
      const order = [];
      const said = [];
      let open = 0;
      const gate = pageGate({ pageGb: 5, available: () => 7 - 4.5 * open, say: (line) => said.push(line) });
      // Every page tells the case when it opens and closes; `open` is the memory the stand-in machine holds.
      const loadOf = (page, name) => async () => {
        const capture = await page.load();
        return { ...capture, async openShowcase(options) { const session = await capture.openShowcase(options); open += 1; order.push(`${name} opens`); return { ...session, async close() { await session.close(); open -= 1; order.push(`${name} closes`); } }; } };
      };
      const one = { ...chunkOf('gate-lane-a', { frames: 2, from: 10 }), id: 'a' };
      const two = { ...chunkOf('gate-lane-b', { frames: 2, from: 20 }), id: 'b' };
      const got = await Promise.all([
        filmDrawer({ load: loadOf(pages[0], 'a'), readTake, gate })(one, settings),
        filmDrawer({ load: loadOf(pages[1], 'b'), readTake, gate })(two, settings),
      ]);
      expect(got.map((row) => row.drawn)).toEqual([2, 2]);
      expect(order).toEqual(['a opens', 'a closes', 'b opens', 'b closes']);
      // Lane b asks while lane a's page is passed but not opened yet: the machine still says 7 GB, and the reckoning holds b back.
      expect(said).toEqual(['chunk b waits: 1 page(s) are open and one more does not fit (7.00 GB free now, 2.00 GB by the reckoning of 5 GB a page, tools.film.trial.pageMemoryGb); it goes on when a page is closed', 'chunk b goes on: a page was closed and one fits now']);
      expect(gate.open()).toBe(0);
    });
  });

  // The lead's ruling FC-23 of Dec 14, 2026, point 3 (the builder's P1): the drawing of one frame has a bound in the
  // trial's drawer, so every open page ends and with it every wait at the gate of the memory.
  describe('with a bound on the drawing of one frame handed in (the trial\'s: tools.film.trial.frameSeconds)', () => {
    /** A stand-in clock: every bound asked for, whether it was called off, and `fire()`, which lets the last live one run out. */
    const clockOf = () => {
      const clock = { timers: [] };
      clock.after = (seconds, fn) => { const timer = { seconds, fn, off: false, ranOut: false }; clock.timers.push(timer); return () => { timer.off = true; }; };
      clock.fire = () => { const timer = clock.timers.findLast((row) => !row.off && !row.ranOut); timer.ranOut = true; timer.fn(); };
      clock.live = () => clock.timers.filter((row) => !row.off && !row.ranOut).length;
      return clock;
    };
    const gateOf = (page) => { const gate = { released: 0 }; gate.enter = async () => { page.order.push('gate in'); return () => { gate.released += 1; page.order.push('gate out'); }; }; return gate; };
    /** A page whose frame `at` of the take never comes; `reached` settles once it was asked for. With `noClose`, its closing never comes either. */
    const stuck = (at, { noClose = false } = {}) => {
      const page = standIn();
      let tell;
      page.reached = new Promise((resolve) => { tell = resolve; });
      const draw = page.capture.drawFrame;
      page.capture.drawFrame = (session, index) => { if (index !== at) return draw(session, index); page.order.push(`frame ${index}`); page.calls.frames.push(index); tell(); return new Promise(() => {}); };
      if (noClose) {
        const open = page.capture.openShowcase;
        page.capture.openShowcase = async (options) => ({ ...(await open(options)), close() { page.order.push('close asked'); return new Promise(() => {}); } });
      }
      return page;
    };
    const turn = () => new Promise((resolve) => { setTimeout(resolve, 0); });
    const AT = 'tools.film.trial.frameSeconds';

    it('fails the chunk in words where a frame is not drawn within it, closes the page, gives the gate back, and keeps the frames drawn before it: the next start draws the rest alone', async () => {
      const page = stuck(12);
      const clock = clockOf();
      const gate = gateOf(page);
      const said = [];
      const chunk = chunkOf('frame-too-long', { frames: 4, from: 10 });
      const run = drawerOf(page, { gate, frameSeconds: 600, frameSecondsAt: AT, after: clock.after, say: (line) => said.push(line) })(chunk, settings);
      const end = run.then(() => null, (error) => error);
      await page.reached;
      await turn();
      // Frames 10 and 11 came in time and their bounds were called off; frame 12's still runs.
      expect(clock.timers.map((row) => [row.seconds, row.off])).toEqual([[600, true], [600, true], [600, false]]);
      expect(page.calls.closed).toBe(0);
      clock.fire();
      const error = await end;
      expect(error).toBeInstanceOf(FrameTooLong);
      expect(error).not.toBeInstanceOf(ContextFell);
      expect(error.message).toBe(`chunk s01 failed: frame 12 of the take (3 of 4) was not drawn within 600 s (tools.film.trial.frameSeconds). The page is closed and its place at the gate of the memory is given back. The 2 frame(s) of the chunk drawn before it stay in ${chunk.framesFolder} with their list, and the next start draws the rest alone.`);
      // The page is closed, then the gate is given back; the closing came in time and its bound was called off.
      expect([page.calls.closed, gate.released, page.order.at(-2), page.order.at(-1)]).toEqual([1, 1, 'close', 'gate out']);
      expect(clock.live()).toBe(0);
      expect(said.filter((line) => /was not closed/.test(line))).toEqual([]);
      // What was drawn before it stays, with its rows; the frame that never came has neither file nor row.
      expect(names(chunk)).toEqual([frameName(0), frameName(1)]);
      expect(Object.keys(listOf(chunk).frames)).toEqual([frameName(0), frameName(1)]);
      // The next start, on a page that draws: the two are kept, the rest is drawn.
      const next = standIn();
      expect(await drawerOf(next, { frameSeconds: 600, frameSecondsAt: AT })(chunk, settings)).toMatchObject({ frames: 4, drawn: 2, kept: 2 });
      expect(next.calls.frames).toEqual([12, 13]);
      expect(names(chunk)).toEqual([0, 1, 2, 3].map(frameName));
    });

    it('gives the gate back all the same where the page that did not draw does not close in time either, with the frame\'s error standing and a row that says so', async () => {
      const page = stuck(10, { noClose: true });
      const clock = clockOf();
      const gate = gateOf(page);
      const said = [];
      const chunk = chunkOf('frame-and-close-too-long', { frames: 3, from: 10 });
      const end = drawerOf(page, { gate, frameSeconds: 45, frameSecondsAt: AT, after: clock.after, say: (line) => said.push(line) })(chunk, settings).then(() => null, (error) => error);
      await page.reached;
      await turn();
      clock.fire();
      await turn();
      // The closing was asked for and has its own bound, the same seconds; the gate is not given back before it ends.
      expect([page.order.at(-1), gate.released, clock.live()]).toEqual(['close asked', 0, 1]);
      clock.fire();
      const error = await end;
      expect(error).toBeInstanceOf(FrameTooLong);
      // The first frame of the chunk never came: nothing of it is kept.
      expect(error.message).toBe('chunk s01 failed: frame 10 of the take (1 of 3) was not drawn within 45 s (tools.film.trial.frameSeconds). The page is closed and its place at the gate of the memory is given back. No frame of the chunk is kept.');
      expect(said.at(-1)).toBe('film: chunk s01: the page that did not draw in time was not closed (it did not close within 45 s (tools.film.trial.frameSeconds) either); the gate is given back all the same, and it reads the memory the machine can give before the next page');
      expect([gate.released, page.order.at(-1)]).toEqual([1, 'gate out']);
      expect(names(chunk)).toEqual([]);
      expect(Object.keys(listOf(chunk).frames)).toEqual([]);
    });

    it('asks no further frame of a page once a frame\'s bound has run out: what follows is the stop in words and the close of that page, and the frame that comes late is dropped (the lead\'s ruling FC-27, point 3)', async () => {
      // A page whose frame 11 of the take comes only when `arrive()` is called: late, after its bound has run out.
      const page = standIn();
      let tell; let arrive;
      page.reached = new Promise((resolve) => { tell = resolve; });
      const draw = page.capture.drawFrame;
      page.capture.drawFrame = (session, index) => {
        if (index !== 11) return draw(session, index);
        page.order.push(`frame ${index}`); page.calls.frames.push(index); tell();
        return new Promise((resolve) => { arrive = () => { const png = frameBytes(index); resolve({ png, sha256: sha(png), seconds: 0.25, width: W, height: H }); }; });
      };
      const clock = clockOf();
      const gate = gateOf(page);
      const chunk = chunkOf('no-frame-after-the-bound', { frames: 4, from: 10 });
      const end = drawerOf(page, { gate, frameSeconds: 600, frameSecondsAt: AT, after: clock.after })(chunk, settings).then(() => null, (error) => error);
      await page.reached;
      await turn();
      const before = page.order.length;
      expect(page.order.at(-1)).toBe('frame 11');
      clock.fire();
      const error = await end;
      expect(error).toBeInstanceOf(FrameTooLong);
      expect(error.message).toMatch(/^chunk s01 failed: frame 11 of the take \(2 of 4\) was not drawn within 600 s \(tools\.film\.trial\.frameSeconds\)\. /);
      // Of this page two frames were asked, 10 and 11, and behind the frame whose bound ran out comes its close alone.
      expect(page.calls.frames).toEqual([10, 11]);
      expect(page.order.slice(before)).toEqual(['close', 'gate out']);
      // The frame comes after all. It is no one's: no file, no row, and still no next frame asked of that page.
      arrive();
      await turn();
      await turn();
      expect(page.calls.frames).toEqual([10, 11]);
      expect(page.order.slice(before).filter((row) => /^frame /.test(row))).toEqual([]);
      expect([page.calls.closed, gate.released]).toEqual([1, 1]);
      expect(names(chunk)).toEqual([frameName(0)]);
      expect(Object.keys(listOf(chunk).frames)).toEqual([frameName(0)]);
    });

    it('calls every bound off where every frame comes in time, asks for no clock where no bound is handed in, and takes a number above 0 alone', async () => {
      const page = standIn();
      const clock = clockOf();
      const chunk = chunkOf('frames-in-time', { frames: 3, from: 10 });
      expect(await drawerOf(page, { frameSeconds: 600, after: clock.after })(chunk, settings)).toMatchObject({ drawn: 3, kept: 0 });
      expect(clock.timers.map((row) => [row.seconds, row.off])).toEqual([[600, true], [600, true], [600, true]]);
      // With the real clock too: three bounds of an hour are called off, and nothing holds the run open.
      const real_ = standIn();
      expect(await drawerOf(real_, { frameSeconds: 3600 })(chunkOf('frames-in-time-real', { frames: 3, from: 10 }), settings)).toMatchObject({ drawn: 3 });
      // No bound handed in: as before, no clock.
      const plain = standIn();
      const none = clockOf();
      expect(await drawerOf(plain, { after: none.after })(chunkOf('no-bound', { frames: 2, from: 10 }), settings)).toMatchObject({ drawn: 2 });
      expect(none.timers).toEqual([]);
      // A page that stops with its own error under a bound: its error, as before, and the bound called off.
      const stopped = standIn({ stopAt: 11 });
      const third = clockOf();
      await expect(drawerOf(stopped, { frameSeconds: 600, after: third.after })(chunkOf('stopped-under-bound', { frames: 3, from: 10 }), settings)).rejects.toThrow(/the page stopped at frame 11/);
      expect([third.live(), stopped.calls.closed]).toEqual([0, 1]);
      // A context that falls under a bound is still a fallen context, and nothing of the chunk is kept.
      const fell = standIn({ fallAt: 11 });
      const fellChunk = chunkOf('fell-under-bound', { frames: 3, from: 10 });
      await expect(drawerOf(fell, { frameSeconds: 600, after: clockOf().after })(fellChunk, settings)).rejects.toBeInstanceOf(ContextFell);
      expect(names(fellChunk)).toEqual([]);
      for (const frameSeconds of [0, -5, '600', NaN, Infinity]) expect(() => drawerOf(page, { frameSeconds, frameSecondsAt: AT })).toThrow(/^the bound of one frame's drawing is a number of seconds above 0 \(tools\.film\.trial\.frameSeconds\)/);
    });
  });

  // The lead's ruling FC-30 of Dec 14, 2026, points 2 to 4: the opening of a page gets a bound too, round the whole of
  // it, from the gate's grant to its end, so that no page holds its place at the gate without end while it loads the take.
  describe('with a bound on the opening of a page handed in (the trial\'s: tools.film.trial.openSeconds)', () => {
    const clockOf = () => {
      const clock = { timers: [] };
      clock.after = (seconds, fn) => { const timer = { seconds, fn, off: false, ranOut: false }; clock.timers.push(timer); return () => { timer.off = true; }; };
      clock.fire = () => { const timer = clock.timers.findLast((row) => !row.off && !row.ranOut); timer.ranOut = true; timer.fn(); };
      clock.live = () => clock.timers.filter((row) => !row.off && !row.ranOut).length;
      return clock;
    };
    const turn = () => new Promise((resolve) => { setTimeout(resolve, 0); });
    const AT = 'tools.film.trial.openSeconds';
    const FRAME_AT = 'tools.film.trial.frameSeconds';
    /** The real gate of the memory, on a machine where one page fits and a second does not. */
    const gateOfOne = (said = []) => pageGate({ pageGb: 5, available: () => 7, say: (line) => said.push(line) });
    /**
     * A page whose opening does not end. `at` says where it hangs: 'load', the page is open and the take never loads;
     * 'open', the page itself never comes open. `reached` settles once that step was asked; `arrive()` lets it end
     * after all. With `noClose`, the closing of the page never comes either.
     */
    const hung = (at, { noClose = false } = {}) => {
      const page = standIn();
      let tell;
      page.reached = new Promise((resolve) => { tell = resolve; });
      const open = page.capture.openShowcase; const load = page.capture.loadTake;
      if (at === 'load') {
        page.capture.loadTake = (session, take) => { tell(); return new Promise((resolve) => { page.arrive = () => resolve(load(session, take)); }); };
        if (noClose) page.capture.openShowcase = async (options) => ({ ...(await open(options)), close() { page.order.push('close asked'); return new Promise(() => {}); } });
      } else {
        page.capture.openShowcase = (options) => { tell(); return new Promise((resolve) => { page.arrive = () => resolve(open(options)); }); };
      }
      return page;
    };

    it('gives the place at the gate back where an opening never ends, with an error of its own that names the chunk and the key, and the lane behind draws', async () => {
      const first = hung('load');
      const second = standIn();
      const clock = clockOf();
      const said = [];
      const gate = gateOfOne(said);
      const one = chunkOf('opening-never-ends', { frames: 3, from: 10 });
      const two = chunkOf('the-lane-behind', { frames: 3, from: 10, over: { id: 's02' } });
      let closedWhenTheSecondOpened = null;
      const open = second.capture.openShowcase;
      second.capture.openShowcase = (options) => { closedWhenTheSecondOpened = first.calls.closed; return open(options); };
      const drawer = (page) => drawerOf(page, { gate, openSeconds: 600, openSecondsAt: AT, frameSeconds: 45, frameSecondsAt: FRAME_AT, after: clock.after, say: (line) => said.push(line) });
      const end = drawer(first)(one, settings).then(() => null, (error) => error);
      await first.reached;
      const behind = drawer(second)(two, settings);
      await turn();
      // The first page is open and its take does not load; the lane behind waits at the gate and has opened nothing.
      expect([first.calls.open.length, first.calls.closed, second.calls.open.length, gate.open()]).toEqual([1, 0, 0, 1]);
      expect(said.filter((line) => / waits: /.test(line))).toHaveLength(1);
      expect(said.find((line) => / waits: /.test(line))).toMatch(/^chunk s02 waits: 1 page\(s\) are open and one more does not fit/);
      // One clock runs: the bound of the first page's opening.
      expect(clock.timers.map((row) => [row.seconds, row.off])).toEqual([[600, false]]);
      clock.fire();
      const error = await end;
      expect(error).toBeInstanceOf(OpeningTooLong);
      expect(error).not.toBeInstanceOf(FrameTooLong);
      expect(error).not.toBeInstanceOf(ContextFell);
      expect(error.message).toBe('chunk s01 failed: its page did not stand open, with the take loaded, within 600 s (tools.film.trial.openSeconds). The page, which was open and not ready, is closed, and its place at the gate of the memory is given back. No frame of this start was drawn. No frame of the chunk was kept from an earlier start, and none lies in its folder.');
      // The page that was open is closed, once; no frame was asked of it; nothing lies in its folder.
      expect([first.calls.closed, first.calls.frames, names(one)]).toEqual([1, [], []]);
      // The lane behind is woken, opens its page only after the first was closed, and draws its chunk.
      expect(await behind).toMatchObject({ id: 's02', frames: 3, drawn: 3, kept: 0 });
      expect(closedWhenTheSecondOpened).toBe(1);
      expect([second.calls.open.length, second.calls.frames, second.calls.closed, gate.open()]).toEqual([1, [10, 11, 12], 1, 0]);
      expect(said.some((line) => line === 'chunk s02 goes on: a page was closed and one fits now')).toBe(true);
      // Every clock is called off or has run out: the first opening's ran out, its close's was called off, and the second page's were called off.
      expect(clock.live()).toBe(0);
      expect(clock.timers.map((row) => [row.seconds, row.off, row.ranOut])).toEqual([[600, false, true], [45, true, false], [600, true, false], [45, true, false], [45, true, false], [45, true, false]]);
    });

    it('closes the page of an opening that ends late, after its bound: one that comes open late is closed at once and no take is loaded into it, and one whose take loads late is not asked a frame', async () => {
      // The page itself comes open late. Nothing was open when the bound ran out; the gate is given back all the same.
      const slow = hung('open');
      const clock = clockOf();
      const gate = gateOfOne();
      const chunk = chunkOf('opens-late', { frames: 3, from: 10 });
      const end = drawerOf(slow, { gate, openSeconds: 600, openSecondsAt: AT, after: clock.after })(chunk, settings).then(() => null, (error) => error);
      await slow.reached;
      await turn();
      expect([gate.open(), slow.calls.open.length, slow.calls.closed]).toEqual([1, 0, 0]);
      clock.fire();
      const error = await end;
      expect(error).toBeInstanceOf(OpeningTooLong);
      expect(error.message).toBe('chunk s01 failed: its page did not stand open, with the take loaded, within 600 s (tools.film.trial.openSeconds). No page had come open yet, and one that comes open late is closed at once, and its place at the gate of the memory is given back. No frame of this start was drawn. No frame of the chunk was kept from an earlier start, and none lies in its folder.');
      expect([gate.open(), slow.calls.closed, clock.live()]).toEqual([0, 0, 0]);
      slow.arrive();
      await turn(); await turn();
      // It came open after all: it is closed, and neither a take nor a frame was asked of it.
      expect([slow.calls.open.length, slow.calls.closed]).toEqual([1, 1]);
      expect(slow.order).toEqual(['open', 'close']);
      expect(slow.calls.frames).toEqual([]);

      // The page was open, and its take loads late: it was closed when the bound ran out, and stays closed; no frame is asked.
      const late = hung('load');
      const other = clockOf();
      const lateGate = gateOfOne();
      const lateChunk = chunkOf('loads-late', { frames: 3, from: 10 });
      const lateEnd = drawerOf(late, { gate: lateGate, openSeconds: 600, openSecondsAt: AT, after: other.after })(lateChunk, settings).then(() => null, (failure) => failure);
      await late.reached;
      await turn();
      other.fire();
      expect(await lateEnd).toBeInstanceOf(OpeningTooLong);
      expect([late.calls.closed, lateGate.open()]).toEqual([1, 0]);
      late.arrive();
      await turn(); await turn();
      expect(late.calls.closed).toBe(1);
      expect(late.calls.frames).toEqual([]);
      expect(names(lateChunk)).toEqual([]);
      expect([lateGate.open(), other.live()]).toEqual([0, 0]);

      // The watch itself, as the drawer uses it: the session is known as soon as the page is open, and after drop() a page that comes open is closed and its opening fails.
      const page = standIn();
      const watch = watchOpening(page.capture);
      expect(watch.session()).toBeNull();
      const session = await watch.capture.openShowcase({ mode: 'capture' });
      expect(watch.session()).toBe(session);
      expect(watch.capture.loadTake).toBe(page.capture.loadTake);
      expect(watch.capture.drawFrame).toBe(page.capture.drawFrame);
      const gone = watchOpening(page.capture);
      gone.drop();
      await expect(gone.capture.openShowcase({ mode: 'capture' })).rejects.toThrow(/^the page came open after its opening was given up: it is closed$/);
      expect([gone.session(), page.calls.open.length, page.calls.closed]).toEqual([null, 2, 1]);
    });

    it('gives the gate back whatever became of the close: the page that did not come open in time is closed under the close\'s bound, and where that runs out too the run says so', async () => {
      const page = hung('load', { noClose: true });
      const clock = clockOf();
      const said = [];
      const gate = gateOfOne();
      const chunk = chunkOf('opening-and-close-never-end', { frames: 3, from: 10 });
      const end = drawerOf(page, { gate, openSeconds: 600, openSecondsAt: AT, frameSeconds: 45, frameSecondsAt: FRAME_AT, after: clock.after, say: (line) => said.push(line) })(chunk, settings).then(() => null, (error) => error);
      await page.reached;
      await turn();
      clock.fire();
      await turn();
      // The close was asked and does not come: it stands under the close's bound, the frame's 45 s, and the gate is still held.
      expect(page.order.at(-1)).toBe('close asked');
      expect(clock.timers.map((row) => [row.seconds, row.off, row.ranOut])).toEqual([[600, false, true], [45, false, false]]);
      expect(gate.open()).toBe(1);
      clock.fire();
      const error = await end;
      expect(error).toBeInstanceOf(OpeningTooLong);
      expect(error.message).toMatch(/^chunk s01 failed: its page did not stand open, with the take loaded, within 600 s \(tools\.film\.trial\.openSeconds\)\. /);
      expect(said.at(-1)).toBe('film: chunk s01: the page that did not come open in time was not closed (it did not close within 45 s (tools.film.trial.frameSeconds) either); the gate is given back all the same, and it reads the memory the machine can give before the next page');
      expect([gate.open(), clock.live()]).toEqual([0, 0]);
      // With no bound of a frame handed in the close stands under the opening's own bound.
      const lone = hung('load', { noClose: true });
      const second = clockOf();
      const loneSaid = [];
      const loneEnd = drawerOf(lone, { openSeconds: 30, openSecondsAt: AT, after: second.after, say: (line) => loneSaid.push(line) })(chunkOf('opening-bound-alone', { frames: 3, from: 10 }), settings).then(() => null, (failure) => failure);
      await lone.reached;
      await turn();
      second.fire();
      await turn();
      expect(second.timers.map((row) => [row.seconds, row.off, row.ranOut])).toEqual([[30, false, true], [30, false, false]]);
      second.fire();
      expect(await loneEnd).toBeInstanceOf(OpeningTooLong);
      expect(loneSaid.at(-1)).toMatch(/was not closed \(it did not close within 30 s \(tools\.film\.trial\.openSeconds\) either\)/);
    });

    it('asks for no clock where no bound is handed in, and then the opening is the one of the page\'s side handed in; calls the bound off where the page comes open in time; takes a number above 0 alone', async () => {
      // No bound: no clock, and the page is opened by the very object the page's side handed in.
      const plain = standIn();
      const none = clockOf();
      const asked = (page) => { const by = []; const load = page.capture.loadTake; page.capture.loadTake = function loads(session, take) { by.push(this); return load.call(this, session, take); }; return by; };
      const plainBy = asked(plain);
      expect(await drawerOf(plain, { after: none.after })(chunkOf('no-opening-bound', { frames: 2, from: 10 }), settings)).toMatchObject({ drawn: 2 });
      expect(none.timers).toEqual([]);
      expect(plainBy).toHaveLength(1);
      expect(plainBy[0]).toBe(plain.capture);
      // With a bound the page's side is watched: the take is asked of the watch's copy, not of the object handed in.
      const watched = standIn();
      const watchedBy = asked(watched);
      await drawerOf(watched, { openSeconds: 600, after: clockOf().after })(chunkOf('watched-opening', { frames: 2, from: 10 }), settings);
      expect(watchedBy).toHaveLength(1);
      expect(watchedBy[0]).not.toBe(watched.capture);
      // The bound of the opening alone: one clock, called off once the page stands open; no clock for a frame.
      const page = standIn();
      const clock = clockOf();
      expect(await drawerOf(page, { openSeconds: 600, openSecondsAt: AT, after: clock.after })(chunkOf('opening-in-time', { frames: 3, from: 10 }), settings)).toMatchObject({ drawn: 3, kept: 0 });
      expect(clock.timers.map((row) => [row.seconds, row.off, row.ranOut])).toEqual([[600, true, false]]);
      expect([page.calls.open.length, page.calls.closed]).toEqual([1, 1]);
      // Both bounds: the opening's first, then one for each frame, all called off.
      const both = standIn();
      const third = clockOf();
      expect(await drawerOf(both, { openSeconds: 600, frameSeconds: 45, after: third.after })(chunkOf('both-bounds-in-time', { frames: 2, from: 10 }), settings)).toMatchObject({ drawn: 2 });
      expect(third.timers.map((row) => [row.seconds, row.off])).toEqual([[600, true], [45, true], [45, true]]);
      // With the real clock: a bound of an hour is called off and nothing holds the run open.
      expect(await drawerOf(standIn(), { openSeconds: 3600 })(chunkOf('opening-in-time-real', { frames: 2, from: 10 }), settings)).toMatchObject({ drawn: 2 });
      // A page that refuses the take under the bound: its own refusal, as before, the bound called off, the page closed by the shared function.
      const refused = standIn({ world: { reachedBy: { world: 'scene=world' }, state: false, drawn: true } });
      const fourth = clockOf();
      await expect(drawerOf(refused, { openSeconds: 600, after: fourth.after })(chunkOf('refused-under-bound', { frames: 2, from: 10 }), settings)).rejects.toThrow(/the page cannot play the take/);
      expect([fourth.live(), refused.calls.closed]).toEqual([0, 1]);
      // A context found fallen before the first frame under the bound is still a fallen context.
      const fell = standIn({ fallenBefore: true });
      await expect(drawerOf(fell, { openSeconds: 600, after: clockOf().after })(chunkOf('fell-under-opening-bound', { frames: 2, from: 10 }), settings)).rejects.toBeInstanceOf(ContextFell);
      // Where every frame is kept no page is opened, and so no clock is asked for.
      const kept = standIn();
      const keptChunk = chunkOf('all-kept-under-bound', { frames: 2, from: 10 });
      await drawerOf(kept)(keptChunk, settings);
      const fifth = clockOf();
      expect(await drawerOf(kept, { openSeconds: 600, after: fifth.after })(keptChunk, settings)).toMatchObject({ drawn: 0, kept: 2 });
      expect(fifth.timers).toEqual([]);
      // A number above 0 alone.
      for (const openSeconds of [0, -5, '600', NaN, Infinity]) expect(() => drawerOf(page, { openSeconds, openSecondsAt: AT }), String(openSeconds)).toThrow(/^the bound of a page's opening is a number of seconds above 0 \(tools\.film\.trial\.openSeconds\); /);
    });
  });

  // The lead's ruling FC-30 of Dec 14, 2026, point 6: the drawer's real clock turns seconds by times 1000.
  describe('with the drawer\'s real clock, under timers made by the test tool', () => {
    afterEach(() => { vi.useRealTimers(); });
    const made = () => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
    /** Lets every promise that can go on, go on, with no timer. */
    const settle = async () => { for (let i = 0; i < 50; i += 1) await Promise.resolve(); };
    const stateOf = async (promise) => { let state = 'waits'; promise.then(() => { state = 'ended'; }, (error) => { state = error; }); await settle(); return state; };

    it('a bound of 7 s on a frame has not run out one thousandth of a second before its time and has run out at its time', async () => {
      made();
      // A page whose frame 11 of the take never comes.
      const page = standIn();
      let tell;
      const reached = new Promise((resolve) => { tell = resolve; });
      const draw = page.capture.drawFrame;
      page.capture.drawFrame = (session, index) => { if (index !== 11) return draw(session, index); page.calls.frames.push(index); tell(); return new Promise(() => {}); };
      const chunk = chunkOf('real-clock-frame', { frames: 3, from: 10 });
      // No clock handed in: the drawer's own.
      const run = drawerOf(page, { frameSeconds: 7, frameSecondsAt: 'tools.film.trial.frameSeconds' })(chunk, settings);
      await reached;
      await settle();
      // Frame 10 came in time and its clock was called off; frame 11's runs alone.
      expect(vi.getTimerCount()).toBe(1);
      vi.advanceTimersByTime(6999);
      expect(await stateOf(run)).toBe('waits');
      expect(page.calls.closed).toBe(0);
      vi.advanceTimersByTime(1);
      const error = await stateOf(run);
      expect(error).toBeInstanceOf(FrameTooLong);
      expect(error.message).toMatch(/^chunk s01 failed: frame 11 of the take \(2 of 3\) was not drawn within 7 s \(tools\.film\.trial\.frameSeconds\)\. /);
      expect([page.calls.closed, vi.getTimerCount()]).toEqual([1, 0]);
    });

    it('a bound of 9 s on an opening has not run out one thousandth of a second before its time and has run out at its time', async () => {
      made();
      // A page that is open and whose take never loads.
      const page = standIn();
      let tell;
      const reached = new Promise((resolve) => { tell = resolve; });
      page.capture.loadTake = () => { tell(); return new Promise(() => {}); };
      const chunk = chunkOf('real-clock-opening', { frames: 3, from: 10 });
      const run = drawerOf(page, { openSeconds: 9, openSecondsAt: 'tools.film.trial.openSeconds' })(chunk, settings);
      await reached;
      await settle();
      expect(vi.getTimerCount()).toBe(1);
      vi.advanceTimersByTime(8999);
      expect(await stateOf(run)).toBe('waits');
      expect(page.calls.closed).toBe(0);
      vi.advanceTimersByTime(1);
      const error = await stateOf(run);
      expect(error).toBeInstanceOf(OpeningTooLong);
      expect(error.message).toMatch(/^chunk s01 failed: its page did not stand open, with the take loaded, within 9 s \(tools\.film\.trial\.openSeconds\)\. /);
      expect([page.calls.closed, page.calls.frames, vi.getTimerCount()]).toEqual([1, [], 0]);
    });
  });
});

describe('the film command with the drawer handed in, on frames made by code', () => {
  mkdirSync(rootPath('out', 'work', 'tests'), { recursive: true });
  const scratch = mkdtempSync(rootPath('out', 'work', 'tests', 'film-draw-cmd-'));
  afterAll(() => rmSync(scratch, { recursive: true, force: true }));
  const folder = `out/work/tests/${basename(scratch)}/film/trial`;
  const FILTER = 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p';
  const { threads, aqMode, preset } = real.film.roughCut.encoder;
  // As tests/tools/film-command.test.mjs lays it: frames this small hold the proof at a finer quality than the repo's own, and are read over 2 by 2 parts.
  const block = { folder, proof: { maxMeanDifference: 0.5, everyFrames: 1, parts: { across: 2, down: 2 }, maxPartDifference: 3 }, encoder: { threads, aqMode, preset, filter: FILTER }, quality: null, previewQuality: 12, sound: { encoder: null, bitrate: null } };
  const config = { ...real, formats: { ...real.formats, preview: { width: W, height: H, fps: 30 } }, tools: { ...real.tools, film: block } };
  // A made-up cut of two shots of three frames, and the list of their takes in the form of the trial.
  const cutList = { byFrame: { shots: [{ id: 't01', bar: 1, first: 0, last: 2, frames: 3 }, { id: 't02', bar: 2, first: 3, last: 5, frames: 3 }] } };
  const takesList = { t01: { take: TAKE_FILE, sha256: TAKE_SUM, from: 4 }, t02: { take: TAKE_FILE, sha256: TAKE_SUM, from: 31, view: 'walker' } };
  const command = (page, over = {}) => filmCommand({
    flags: { tier: 'rough', takes: 'takes.json', cut: 'made-up.json', lanes: '1' }, config, cutList, takesList, code: { commit: COMMIT, changed: false },
    sha256OfTake: (path) => (path === TAKE_FILE ? TAKE_SUM : null), standing: readStanding, run: runFilm, draw: filmDrawer({ load: page.load, readTake }), undrawn: [undrawnWords()], freeGb: () => 50, when: () => 'Dec 14, 2026, 6:00 PM MT', ...over,
  });

  it('carries the take\'s path on the chunk beside its sha256, and the view where the list names one', () => {
    const shots = shotsOf(cutList);
    const takes = takesOfShots({ list: takesList, shots, sha256OfTake: () => TAKE_SUM });
    expect(takes).toEqual({ t01: { sha256: TAKE_SUM, from: 4, file: TAKE_FILE }, t02: { sha256: TAKE_SUM, from: 31, file: TAKE_FILE, view: 'walker' } });
    const settings = { folder: 'out/work/x', tier: 'rough', width: W, height: H, fps: 30, quality: 12, encoder: block.encoder, file: real.tools.animatic.file };
    const [one, two] = chunkPlan({ shots, takes, settings, commit: COMMIT });
    expect(one.take).toEqual({ file: TAKE_FILE, sha256: TAKE_SUM, from: 4 });
    expect(two.take).toEqual({ file: TAKE_FILE, sha256: TAKE_SUM, from: 31, view: 'walker' });
    // The path is beside the key, not in it: the same take at another path is the same chunk.
    const [moved] = chunkPlan({ shots, takes: { ...takes, t01: { ...takes.t01, file: 'out/work/takes/elsewhere.take.json' } }, settings, commit: COMMIT });
    expect(moved.key).toBe(one.key);
    expect(one.parts.take).toBe(TAKE_SUM);
    // A sum named in the list is held to the file: another file at the path is refused, by the shot's name.
    expect(() => takesOfShots({ list: { ...takesList, t02: { ...takesList.t02, sha256: 'c'.repeat(64) } }, shots, sha256OfTake: () => TAKE_SUM })).toThrow(new RegExp(`1 of the 2 shots name a take whose file is not the one the list names by its sha256: t02 \\(${TAKE_FILE}: the list says c{64}, the file is ${TAKE_SUM}\\)`));
    expect(() => takesOfShots({ list: { ...takesList, t01: { ...takesList.t01, sha256: 'short' } }, shots, sha256OfTake: () => TAKE_SUM })).toThrow(/whose file is not the one the list names by its sha256: t01/);
    expect(() => takesOfShots({ list: { ...takesList, t01: { ...takesList.t01, view: 7 } }, shots, sha256OfTake: () => TAKE_SUM })).toThrow(/the view of a shot is a word: t01 \(7\)/);
  });

  it('takes --cut and --lanes, and refuses lanes that are no count or more than the config\'s', async () => {
    const page = standIn();
    const got = await command(page, { flags: { tier: 'rough', takes: 'takes.json', cut: 'made-up.json', lanes: '1', plan: true } });
    expect(got.lines).toEqual([
      `film: tier rough, 96 by 54, 30 frames a second, quality 12, in ${folder}/rough/`,
      'film: 2 chunks, one a shot; 6 frames, 0.2 s; 0 stand and are reused, 2 are drawn',
      'film: t01, frames 0 to 2 (3): drawn (it has no record: it was never encoded and proven)',
      'film: t02, frames 3 to 5 (3): drawn (it has no record: it was never encoded and proven)',
      'film: lane 1 of at most 1: t01, t02 (6 frames)',
      'film: the cut list is made-up.json, given with --cut',
      'film: the lanes of this run are 1, given with --lanes (work.renderProcessesPerMachine is 2)',
      `film: ${undrawnWords()}`,
      'film: --plan: nothing is drawn, encoded, joined or written',
    ]);
    expect(got.settings.processes).toBe(1);
    expect([page.calls.loaded, existsSync(rootPath(folder))]).toEqual([0, false]);
    const withLanes = (lanes) => command(page, { flags: { tier: 'rough', takes: 'takes.json', lanes, plan: true } });
    expect((await withLanes(2)).settings.processes).toBe(2);
    for (const lanes of ['0', '-1', '1.5', 'two', true, '']) await expect(withLanes(lanes)).rejects.toThrow(/--lanes takes a whole number, 1 or more/);
    await expect(withLanes('3')).rejects.toThrow(/--lanes is at most work\.renderProcessesPerMachine \(2\); 3 was given/);
    await expect(command(page, { flags: { tier: 'rough', takes: 'takes.json', cut: true, plan: true } })).rejects.toThrow(/--cut takes the path of a cut list/);
    // With neither flag the lines are as they were: no row of a cut list and no row of lanes.
    const plain = await command(page, { flags: { tier: 'rough', takes: 'takes.json', plan: true }, undrawn: undefined });
    expect(plain.lines.filter((line) => /--cut|--lanes|NOT DRAWN/.test(line))).toEqual([]);
    expect(plain.settings.processes).toBe(real.work.renderProcessesPerMachine);
  });

  it('draws two shots of three frames in one lane, encodes and proves them, joins them, and deletes the frames and their lists', async () => {
    const page = standIn();
    const got = await command(page);
    expect(got.drawn).toEqual(['t01', 't02']);
    // One lane: one page at a time, the second opened behind the first's closing.
    expect(page.order.filter((row) => row === 'open' || row === 'close')).toEqual(['open', 'close', 'open', 'close']);
    expect(page.calls.frames).toEqual([4, 5, 6, 31, 32, 33]);
    expect([got.film.file, got.film.frames]).toEqual([`${folder}/rough/film.mp4`, 6]);
    expect(existsSync(rootPath(got.film.file))).toBe(true);
    expect(got.lines.at(-1)).toBe(`film: 2 chunks drawn, 0 reused; the film: ${folder}/rough/film.mp4, ${got.film.bytes} bytes, 6 frames, 0.2 s, sha256 ${got.film.sha256}`);
    expect(got.lines.at(-2)).toBe(`film: ${undrawnWords()}`);
    // The frames are deleted by the command as always, and the drawer's lists with them.
    expect(readdirSync(rootPath(folder, 'rough', 'frames'))).toEqual([]);
    // Started again, both chunks stand: nothing is drawn and no page is opened.
    const again = standIn();
    const second = await command(again);
    expect([second.drawn, second.reused, again.calls.loaded]).toEqual([[], ['t01', 't02'], 0]);
    expect(second.film.sha256).toBe(got.film.sha256);
  }, 120000);

  it('gives no film where the context fell under a chunk: the chunk before it stands, and the next start draws the failed one alone', async () => {
    const other = `${folder}-fell`;
    const fellConfig = { ...config, tools: { ...config.tools, film: { ...block, folder: other } } };
    const page = standIn({ fallAt: 32 });
    await expect(command(page, { config: fellConfig })).rejects.toThrow(/^chunk t02 failed: The page's drawing context fell \(asked behind frame 32\)/);
    expect(existsSync(rootPath(other, 'rough', 'film.mp4'))).toBe(false);
    expect(existsSync(rootPath(other, 'rough', 'chunks', 't01.mp4'))).toBe(true);
    expect(existsSync(rootPath(other, 'rough', 'chunks', 't02.mp4'))).toBe(false);
    expect(readdirSync(rootPath(other, 'rough', 'frames', 't02'))).toEqual([]);
    const again = standIn();
    const got = await command(again, { config: fellConfig });
    expect([got.drawn, got.reused]).toEqual([['t02'], ['t01']]);
    expect(again.calls.frames).toEqual([31, 32, 33]);
    rmSync(rootPath(other), { recursive: true, force: true });
  }, 120000);
});
