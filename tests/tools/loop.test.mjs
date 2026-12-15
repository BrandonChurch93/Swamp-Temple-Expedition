// npm run loop (the lead's ruling FC-46 of Dec 14, 2026): the portfolio loop and the portfolio screenshot, on stand-ins
// alone. Small frames made by code, 64 by 36; no browser is started, no page is opened and nothing of the world is
// drawn. What a case writes lies in a scratch folder of its own under out/work/tests/, made here and removed here.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, constants, copyFileSync, existsSync, linkSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { FILM_QUALITY_AT, qualityFault } from '../../tools/lib/film-command.mjs';
import { chunkPlan, encodeArgs, shotsOf } from '../../tools/lib/film-core.mjs';
import { sumOf } from '../../tools/lib/kept-take-core.mjs';
import { JOIN_WORDS, LOOP_DELIVER_RECORD, LOOP_FOLDER, LOOP_RECORD, LOOP_SECONDS_AT, LOOP_VIEW, SCREENSHOT_RECORD, cropArgs, cropsOf, deliverFaults, holesOf, holesWords, joinOf, lengthOf, loopCutList, loopNames, loopSettings, loopTakes, sourceOf, stepBetween, stepOf, streamsFault, viewTakeFile, walkFaults } from '../../tools/lib/loop-core.mjs';
import { ContextFell } from '../../tools/lib/page-context.mjs';
import { decodePng, encodePng } from '../../tools/lib/png.mjs';
import { takeFaults, walkTakeOf } from '../../tools/lib/seq-core.mjs';
import { PART, VIEW_TAKE, WALK_TAKE, runLoop } from '../../tools/loop.mjs';

const W = 64; const H = 36;
const sha = (data) => createHash('sha256').update(data).digest('hex');
const shaOf = (path) => sha(readFileSync(rootPath(path)));
const COMMIT = '2'.repeat(40);
const FORMAT = 'walk-take/stand-in';
const frameName = (index) => `frame-${String(index).padStart(6, '0')}.png`;

// The repository's config with a stand-in laid over: small frames at both sizes and a loop of a few frames. The key
// film.loop.seconds and the film's quality are laid by the case that needs them, never read as they stand today.
const QUALITY = 12;
const configOf = (over = () => {}) => {
  const config = structuredClone(readConfig());
  config.formats.preview = { width: W, height: H, fps: config.film.fps };
  config.formats.film = { width: W, height: H };
  config.film.loop.minSeconds = 0.2; config.film.loop.maxSeconds = 1;
  delete config.film.loop.seconds;
  config.tools.film.quality = null;
  over(config);
  return config;
};
// The repository's config with the plan's own bounds, the key and the film's quality as a case lays them.
const realOf = (over = () => {}) => { const config = structuredClone(readConfig()); delete config.film.loop.seconds; config.tools.film.quality = null; over(config); return config; };
const filmReady = (config) => { config.tools.film.quality = QUALITY; config.film.loop.seconds = 0.4; };

// Mild colours: none so strong that the film's matrix and range cannot carry it there and back.
const COLOURS = [[150, 110, 90], [120, 140, 100], [100, 120, 150], [160, 150, 120]];
/** A stand-in frame at a place of the loop: bands of colour that grow darker from frame to frame. */
const picture = (phase, w = W, h = H) => encodePng(w, h, (x, y) => [...COLOURS[Math.floor(x / 16) % COLOURS.length].map((v) => Math.max(0, v - phase * 3 + Math.floor(y / 2))), 255]);
const rgbOf = (png) => { const got = decodePng(png); const rgb = Buffer.alloc(got.width * got.height * 3); for (let p = 0; p < got.width * got.height; p += 1) for (let c = 0; c < 3; c += 1) rgb[p * 3 + c] = got.data[p * got.channels + c]; return rgb; };

/**
 * A stand-in for the drawer: called as the film's drawer is, it writes the chunk's frames by code. Where the loop
 * `closes` the frame after the last is frame 0 again; else the frames go on as they went. `fall` names a chunk under
 * which the stand-in's context falls, after its frames were written and removed as the film's drawer removes them.
 */
function standIn({ closes = true, fall = null, short = false, flat = false } = {}) {
  const calls = []; let start = null; let count = null;
  const draw = async (chunk, settings) => {
    calls.push({ id: chunk.id, from: chunk.take.from, frames: chunk.frames, take: chunk.take.file, width: settings.width, height: settings.height });
    if (chunk.id === 'loop') { start = chunk.take.from; count = chunk.frames; }
    const phase = (index) => (closes ? (index - start) % count : index - start);
    const frames = short ? chunk.frames - 1 : chunk.frames;
    for (let i = 0; i < frames; i += 1) writeFileSync(rootPath(chunk.framesFolder, frameName(i)), flat ? encodePng(W, H, () => [9, 9, 9, 255]) : picture(phase(chunk.take.from + i)));
    if (fall === chunk.id) {
      for (let i = 0; i < frames; i += 1) rmSync(rootPath(chunk.framesFolder, frameName(i)));
      throw new ContextFell(`chunk ${chunk.id} failed: the page's drawing context fell.`, { lost: true });
    }
    return { id: chunk.id, frames: chunk.frames, drawn: frames, kept: 0, seconds: [] };
  };
  return { draw, calls };
}

/** The take of a walk, as a stand-in: the walker stands in the view's unit from tick 100 until tick 300. */
const WALK = { preset: 'start', seed: 1936, inputs: [{ tick: 0 }, { tick: 50, forward: 1 }, { tick: 90 }], frames: 200 };
const walkRead = (more = {}) => async () => ({ take: WALK, entries: [{ unit: 'causeway', tick: 0 }, { unit: readConfig().views[LOOP_VIEW].unit, tick: 100 }, { unit: 'roots', tick: 300 }], list: 'out/work/takes/whole.inputs.json', sha256: 'a'.repeat(64), ...more });
const keptOfWalk = () => JSON.stringify({ format: 'kept-take/1', ...sumOf(WALK) });

mkdirSync(rootPath('out', 'work', 'tests'), { recursive: true });
const scratch = mkdtempSync(rootPath('out', 'work', 'tests', 'loop-'));
const id = basename(scratch);
afterAll(() => rmSync(scratch, { recursive: true, force: true }));
const folderOf = (name) => `out/work/tests/${id}/${name}/loop`;
const deliverOf = (name) => `out/work/tests/${id}/${name}/deliver`;
const listOf = (path) => (existsSync(rootPath(path)) ? readdirSync(rootPath(path)).sort() : []);

/** A run of the command's function on stand-ins, in the scratch folder `name`. */
function run(name, flags, { over, draw, said = [], readTake = async () => { throw new Error('this case reads no take of the walk'); }, keptText = keptOfWalk, args, copier, nameStep, code = { commit: COMMIT, changed: false }, freeGb = () => 100 } = {}) {
  return runLoop({
    flags, config: configOf(over), code, draw: draw === undefined ? standIn().draw : draw, freeGb, when: () => 'a time', say: (line) => said.push(line),
    readTake, takeFormat: async () => FORMAT, keptText, folder: folderOf(name), deliverFolder: deliverOf(name), ...(args ? { args } : {}), ...(copier ? { copier } : {}), ...(nameStep ? { nameStep } : {}),
  });
}
const ROUGH = { go: true, tier: 'rough', source: 'view', seconds: '0.4' };
/** Copiers a test hands in: the system's copy, then the copy spoiled where `only(to)` says so: one byte changed (the same length), or cut short by 7 bytes. */
const changedCopy = (only = () => true) => (from, to) => { copyFileSync(from, to, constants.COPYFILE_EXCL); if (only(to)) { const bytes = readFileSync(to); bytes[bytes.length - 1] ^= 1; writeFileSync(to, bytes); } };
const shortCopy = (only = () => true) => (from, to) => { copyFileSync(from, to, constants.COPYFILE_EXCL); if (only(to)) writeFileSync(to, readFileSync(to).subarray(0, -7)); };
const refusalOf = (running) => running.then(() => null, (error) => error);
/** A copier that copies as the system does and, where `only(to)` says so, also lays a file of another hand under the name the copy is to take. */
const OTHER = 'a file of another hand';
/**
 * Steps to the name a test hands in ({ link(part, to), takeOff(part) }; the tool's own is the hard link, then its own name
 * taken off). `taken` gathers each name the step was asked to take off. spoiltStep: the file under the name comes out not
 * its source where `only(to)` says so, one byte changed or 7 bytes short. stuckStep: the tool's own name cannot be taken off.
 * refusedStep: the system refuses the link with `code`, as in a folder that takes no hard links.
 */
const spoiltStep = ({ taken, short = false, only = () => true }) => ({
  link: (part, to) => {
    if (!only(to)) return linkSync(part, to);
    const bytes = readFileSync(part); if (!short) bytes[bytes.length - 1] ^= 1;
    return writeFileSync(to, short ? bytes.subarray(0, -7) : bytes, { flag: 'wx' });
  },
  takeOff: (part) => { taken.push(part); unlinkSync(part); },
});
const stuckStep = ({ taken }) => ({ link: (part, to) => linkSync(part, to), takeOff: (part) => { taken.push(part); throw Object.assign(new Error('the name cannot be taken off'), { code: 'EPERM' }); } });
const refusedStep = ({ taken, code, only = () => true }) => ({ link: (part, to) => { if (!only(to)) return linkSync(part, to); throw Object.assign(new Error('the system refuses the link'), { code }); }, takeOff: (part) => { taken.push(part); unlinkSync(part); } });
const lateFile = (only = () => true) => (from, to) => { copyFileSync(from, to, constants.COPYFILE_EXCL); if (only(to)) writeFileSync(to.slice(0, -PART.length), OTHER); };
/** That a run that failed left no record and neither of the two files. */
const nothingMade = (name, tier = 'rough') => {
  const names = listOf(`${folderOf(name)}/${tier}`);
  expect(names).not.toContain(LOOP_RECORD);
  expect(names).not.toContain(SCREENSHOT_RECORD);
  expect(names.filter((file) => file.startsWith('Swamp Temple Expedition'))).toEqual([]);
};

describe('the rules of the loop', () => {
  it('takes one step at a time, with the flags of that step; --deliver takes the film tier alone', () => {
    expect(stepOf({ plan: true, tier: 'rough', source: 'view', seconds: '8' })).toBe('plan');
    expect(stepOf({ go: true, tier: 'preview', source: 'walk', from: '120' })).toBe('go');
    expect(stepOf({ deliver: true, tier: 'film' })).toBe('deliver');
    expect(() => stepOf({})).toThrow(/one step at a time: --plan .*--go .*--deliver .*None was given/);
    expect(() => stepOf({ plan: true, go: true })).toThrow(/Given: --plan, --go/);
    expect(() => stepOf({ go: 'yes' })).toThrow(/--go takes no value; "yes" was given/);
    expect(() => stepOf({ go: true, sound: 'a.wav' })).toThrow(/the loop knows no flag --sound/);
    expect(() => stepOf({ deliver: true, tier: 'film', source: 'view' })).toThrow(/--deliver does not take --source: its flags are --tier/);
    expect(() => stepOf({ deliver: true, tier: 'rough' })).toThrow(/--deliver takes the film tier alone \(--tier film\); "rough" was given\. A loop of another tier is a working loop and is never delivered/);
    expect(() => stepOf({ deliver: true })).toThrow(/--deliver takes the film tier alone \(--tier film\); null was given/);
  });

  it('reads its length from the flag below the film tier and from the key alone at the film tier, inside the plan\'s bounds', () => {
    const config = realOf();
    expect(config.film.loop).toMatchObject({ minSeconds: 6, maxSeconds: 9 });
    expect(config.film.fps).toBe(30);
    expect(LOOP_SECONDS_AT).toBe('film.loop.seconds');
    // Below the film tier: the flag, while the key is not there; the run is refused in words with neither.
    expect(() => lengthOf({ config, tier: 'rough' })).toThrow(/give the length with --seconds: film\.loop\.seconds is not in the config yet/);
    expect(lengthOf({ config, tier: 'rough', flag: '8' })).toEqual({ seconds: 8, frames: 240, from: 'the flag', at: '--seconds' });
    expect(lengthOf({ config, tier: 'preview', flag: '6.5' })).toMatchObject({ seconds: 6.5, frames: 195 });
    expect(() => lengthOf({ config, tier: 'rough', flag: '5' })).toThrow(/--seconds reads 5 s, and the loop is at least film\.loop\.minSeconds \(6\) and at most film\.loop\.maxSeconds \(9\) seconds long/);
    expect(() => lengthOf({ config, tier: 'rough', flag: '9.5' })).toThrow(/at most film\.loop\.maxSeconds \(9\)/);
    expect(() => lengthOf({ config, tier: 'rough', flag: '6.01' })).toThrow(/the loop holds a whole count of frames/);
    expect(() => lengthOf({ config, tier: 'rough', flag: 'eight' })).toThrow(/--seconds takes a number of seconds; "eight" was given/);
    expect(() => lengthOf({ config, tier: 'rough', flag: true })).toThrow(/--seconds takes a number of seconds; true was given/);
    // At the film tier: the key alone. The flag is refused whether the key is there or not.
    expect(() => lengthOf({ config, tier: 'film' })).toThrow(/film\.loop\.seconds is not in the config: at the film tier the length of the loop is read there and nowhere else/);
    expect(() => lengthOf({ config, tier: 'film', flag: '8' })).toThrow(/--seconds is for a run below the film tier alone/);
    const keyed = realOf((c) => { c.film.loop.seconds = 8; });
    expect(lengthOf({ config: keyed, tier: 'film' })).toEqual({ seconds: 8, frames: 240, from: 'the config', at: 'film.loop.seconds' });
    expect(() => lengthOf({ config: keyed, tier: 'film', flag: '8' })).toThrow(/--seconds is for a run below the film tier alone/);
    expect(() => lengthOf({ config: realOf((c) => { c.film.loop.seconds = 10; }), tier: 'film' })).toThrow(/film\.loop\.seconds reads 10 s, and the loop is at least/);
    // Below the film tier with the key there: the key where no flag is given, the flag where one is.
    expect(lengthOf({ config: keyed, tier: 'rough' })).toMatchObject({ seconds: 8, from: 'the config' });
    expect(lengthOf({ config: keyed, tier: 'rough', flag: '6' })).toMatchObject({ seconds: 6, frames: 180, from: 'the flag' });
    expect(() => lengthOf({ config: realOf((c) => { delete c.film.loop.minSeconds; }), tier: 'rough', flag: '8' })).toThrow(/the config names no bounds of the loop/);
  });

  it('names at the film tier everything that is not there yet, at once, the quality in the film command\'s own words', () => {
    const draw = async () => {};
    const holes = holesOf({ config: realOf(), draw: null });
    expect(holes).toHaveLength(3);
    expect(holes[0]).toMatch(/nothing draws the frames of the loop: no drawer is named in LOOP_DRAW of tools\/loop\.mjs/);
    expect(holes[1]).toMatch(/tools\.film\.quality is not named \(it reads null\)/);
    expect(holes[2]).toMatch(/film\.loop\.seconds is not in the config/);
    expect(holesWords('go', holes)).toMatch(/^loop --go at the film tier stops here: three things are not there yet\. \(1\) .*; \(2\) .*; \(3\) .*\. Nothing was opened, drawn, written or copied\.$/);
    // A number that is no quality is a hole in the words of the one function the film command asks.
    for (const quality of [0, 60, -3]) expect(holesOf({ config: realOf((c) => { c.tools.film.quality = quality; c.film.loop.seconds = 8; }), draw })).toEqual([qualityFault(FILM_QUALITY_AT, quality)]);
    expect(holesOf({ config: realOf((c) => { c.tools.film.quality = 12; c.film.loop.seconds = 8; }), draw })).toEqual([]);
    expect(holesOf({ config: realOf((c) => { c.tools.film.quality = 12; c.film.loop.seconds = 8; }), draw: null })).toHaveLength(1);
    expect(holesWords('plan', ['a'])).toMatch(/one thing is not there yet/);
    // The pin: the committed tool names no drawer.
    expect(readFileSync(rootPath('tools', 'loop.mjs'), 'utf8')).toMatch(/^const LOOP_DRAW = null;$/m);
    expect(JSON.parse(readFileSync(rootPath('package.json'), 'utf8')).scripts.loop).toBe('node tools/loop.mjs');
    // The pin: the tool's own copier never writes over a file; the command hands in no other, and no flag names one.
    const text = readFileSync(rootPath('tools', 'loop.mjs'), 'utf8');
    expect(text).toMatch(/^const ownCopy = \(from, to\) => copyFileSync\(from, to, constants\.COPYFILE_EXCL\);$/m);
    expect(text).toMatch(/args, copier = ownCopy \}\) \{$/m);
    const entry = text.slice(text.indexOf('// Run as a command'));
    expect(entry).toMatch(/await runLoop\(\{/);
    expect(entry).not.toMatch(/copier/i);
    expect(() => stepOf({ go: true, copier: 'x' })).toThrow(/the loop knows no flag --copier/);
    // The pin: a copy takes its name by a hard link, which writes over nothing, and never by a rename. What the tool takes
    // off is of three kinds and no fourth. One: drawn frames that are not yet encoded, by the 5 calls of deleteFrames of
    // tools/lib/film-run.mjs on three rows here: all frames of both chunks where the drawing context fell, all frames of
    // both chunks where frame 0 is of one value, and the one frame after the last, which is measured and never encoded.
    // deleteFrames takes off the files named frame-NNNNNN.png of a chunk's own folder, that folder where it is left empty,
    // and the drawer's list beside it; finishChunk of that file calls it for the loop's chunk once it is encoded. Two: the
    // chunk's file and its record where the streams are wrong. Three: the tool's own name of a copy, once the file is
    // read under its delivery name. The pin holds the calls in tools/loop.mjs alone, by their count; what deleteFrames
    // itself takes off is for the tests of tools/lib/film-run.mjs to hold.
    expect(PART).toBe('.part');
    expect(text).toMatch(/^const ownNameStep = \{ link: \(part, to\) => linkSync\(part, to\), takeOff: \(part\) => unlinkSync\(part\) \};$/m);
    expect(text.match(/\blinkSync\(/g)).toHaveLength(1);
    expect(text).not.toMatch(/renameSync|rmSync|rmdirSync/);
    expect(text.match(/unlinkSync\(/g)).toHaveLength(2);
    expect(text.match(/deleteFrames\(/g)).toHaveLength(5);
    expect(text.split('\n').filter((row) => /deleteFrames\(/.test(row))).toHaveLength(3);
    // The step is the tool's own unless a test hands one in: the command hands in none, and no flag names one.
    expect(text).toMatch(/walkTake = WALK_TAKE, nameStep = ownNameStep, args, copier = ownCopy \}\) \{$/m);
    expect(entry).not.toMatch(/nameStep/i);
    expect(() => stepOf({ go: true, nameStep: 'x' })).toThrow(/the loop knows no flag --nameStep/);
    // The order, in the one place a copy takes its name: the link; the read under the name; only then the taking off.
    const place = text.slice(text.indexOf('function placeCopies('), text.indexOf('/** The copy step:'));
    const at = ['nameStep.link(rootPath(part), rootPath(copy.to))', 'const there = fileOf(copy.to); const fault = copyFault({ source: copy, copy: there });', 'if (fault) throw stop(', 'nameStep.takeOff(rootPath(part))', 'placed.set(copy.to, there)'].map((words) => [place.indexOf(words), place.lastIndexOf(words)]);
    for (const [first, last] of at) { expect(first).toBeGreaterThan(-1); expect(last).toBe(first); }
    expect(at.map(([first]) => first)).toEqual(at.map(([first]) => first).sort((one, other) => one - other));
  });

  it('names the two files from export.files alone, the blank filled with the size', () => {
    const config = readConfig();
    const names = loopNames({ config, width: 3840, height: 2160 });
    expect(names.loop).toEqual({ key: 'portfolioLoop', pattern: config.export.files.portfolioLoop, name: config.export.files.portfolioLoop.replace('<Res>', '3840x2160') });
    expect(names.screenshot).toEqual({ key: 'portfolioScreenshot', pattern: config.export.files.portfolioScreenshot, name: config.export.files.portfolioScreenshot.replace('<Res>', '3840x2160') });
    expect(names.loop.name).toMatch(/ - 3840x2160\.mp4$/);
    expect(names.screenshot.name).toMatch(/ - 3840x2160\.png$/);
    const withFiles = (files) => ({ export: { files } });
    expect(() => loopNames({ config: withFiles({ portfolioScreenshot: 'S <Res>.png' }), width: 4, height: 2 })).toThrow(/the config names no file for the portfolio loop: export\.files\.portfolioLoop reads null/);
    expect(() => loopNames({ config: withFiles({ portfolioLoop: 'L <Res> <Res>.mp4', portfolioScreenshot: 'S <Res>.png' }), width: 4, height: 2 })).toThrow(/holds one blank, <Res>, names no folder and ends in \.mp4/);
    expect(() => loopNames({ config: withFiles({ portfolioLoop: 'deliver/L <Res>.mp4', portfolioScreenshot: 'S <Res>.png' }), width: 4, height: 2 })).toThrow(/names no folder/);
    expect(() => loopNames({ config: withFiles({ portfolioLoop: 'L <Res>.mp4', portfolioScreenshot: 'S <Res>.jpg' }), width: 4, height: 2 })).toThrow(/export\.files\.portfolioScreenshot reads "S <Res>\.jpg".*ends in \.png/);
    expect(() => loopNames({ config: withFiles({ portfolioLoop: 'L <Res>.mp4', portfolioScreenshot: 'L <Res>.png' }), width: 4, height: 2 })).toThrow(/would carry one name/);
    expect(() => loopNames({ config: {}, width: 4, height: 2 })).toThrow(/no delivery names/);
    expect(() => loopNames({ config, width: 0, height: 2 })).toThrow(/the size of the loop is not known/);
  });

  it('cuts each shape from the middle, in numbers, and refuses a cut that is not exact', () => {
    const config = readConfig();
    expect(config.film.loop.crops).toEqual(['4:3', '1:1']);
    expect(cropsOf({ config, width: 3840, height: 2160 })).toEqual([
      { shape: '4:3', width: 2880, height: 2160, x: 480, y: 0, file: 'loop.crop-4x3.mp4' },
      { shape: '1:1', width: 2160, height: 2160, x: 840, y: 0, file: 'loop.crop-1x1.mp4' },
    ]);
    expect(cropsOf({ config, width: 1280, height: 720 }).map((c) => [c.width, c.height, c.x, c.y])).toEqual([[960, 720, 160, 0], [720, 720, 280, 0]]);
    expect(cropsOf({ config, width: W, height: H }).map((c) => [c.width, c.height, c.x, c.y])).toEqual([[48, 36, 8, 0], [36, 36, 14, 0]]);
    const shaped = (crops) => ({ film: { loop: { crops } } });
    // A frame narrower than the shape is cut across its whole width.
    expect(cropsOf({ config: shaped(['16:9']), width: 64, height: 64 })).toEqual([{ shape: '16:9', width: 64, height: 36, x: 0, y: 14, file: 'loop.crop-16x9.mp4' }]);
    expect(() => cropsOf({ config, width: 96, height: 54 })).toThrow(/the shape 1:1 cut from the middle of 96 by 54 is 54 by 54 from 21 across and 0 down: its first pixel across is no whole even number.*nothing is cut/);
    expect(() => cropsOf({ config: shaped(['4:3']), width: 100, height: 50 })).toThrow(/its width and its first pixel across are no whole even number/);
    expect(() => cropsOf({ config: shaped(['4x3']), width: W, height: H })).toThrow(/film\.loop\.crops holds "4x3": a shape is two whole numbers above 0 with a colon between them/);
    expect(() => cropsOf({ config: shaped(['1:1', '1:1']), width: W, height: H })).toThrow(/holds the shape 1:1 twice/);
    expect(() => cropsOf({ config: {}, width: W, height: H })).toThrow(/names no shapes/);
    expect(cropsOf({ config: shaped([]), width: W, height: H })).toEqual([]);
    // The cut handed to ffmpeg is asked to be exact, so that ffmpeg never rounds it by itself; no sound goes along.
    const settings = loopSettings({ config: configOf(), tier: 'rough' });
    const args = cropArgs({ settings, from: 'in.mp4', to: 'out.mp4', crop: { width: 48, height: 36, x: 8, y: 0 } });
    expect(args[args.indexOf('-vf') + 1]).toMatch(/^crop=48:36:8:0:exact=1,setparams=/);
    expect(args).toContain('-an');
    expect(args.slice(args.indexOf('-crf'), args.indexOf('-crf') + 2)).toEqual(['-crf', String(settings.quality)]);
    expect(args.at(-1)).toBe('out.mp4');
  });

  it('takes its source from the flag alone and never chooses one', () => {
    const config = readConfig();
    const view = config.views[LOOP_VIEW];
    expect(LOOP_VIEW).toBe('boardwalk.look');
    expect(() => sourceOf({ flags: {}, config })).toThrow(/give the source of the loop with --source: view .* or walk .*; null was given\. The tool chooses no source by itself/);
    expect(() => sourceOf({ flags: { source: 'film' }, config })).toThrow(/"film" was given/);
    const ticksAFrame = config.clock.tickHz / config.clock.captureFps;
    const got = sourceOf({ flags: { source: 'view' }, config });
    expect(got).toEqual({ kind: 'view', view: LOOP_VIEW, unit: view.unit, preset: view.state.preset, seed: config.seed, tick: view.state.tick, ticksAFrame, firstFrame: Math.ceil(view.state.tick / ticksAFrame), firstTick: Math.ceil(view.state.tick / ticksAFrame) * ticksAFrame });
    // The first frame is the first whose tick is the view's or after it: an odd tick lies between two frames.
    const laid = (tick) => { const c = structuredClone(config); c.clock.tickHz = 60; c.clock.captureFps = 30; c.views[LOOP_VIEW].state.tick = tick; return sourceOf({ flags: { source: 'view' }, config: c }); };
    expect(laid(479)).toMatchObject({ tick: 479, firstFrame: 240, firstTick: 480 });
    expect(laid(480)).toMatchObject({ tick: 480, firstFrame: 240, firstTick: 480 });
    expect(laid(0)).toMatchObject({ firstFrame: 0, firstTick: 0 });
    expect(() => sourceOf({ flags: { source: 'view', from: '10' }, config })).toThrow(/--from is for --source walk alone/);
    expect(sourceOf({ flags: { source: 'walk', from: '120' }, config })).toEqual({ kind: 'walk', view: LOOP_VIEW, unit: view.unit, ticksAFrame, firstFrame: 120, firstTick: 120 * ticksAFrame });
    for (const from of [undefined, true, '-1', '1.5', 'first']) expect(() => sourceOf({ flags: { source: 'walk', from }, config })).toThrow(/--source walk takes the first frame with --from, a whole number of 0 or more: which frame of the walk matches the view is named by the lead or the reader, and the tool never chooses it/);
    expect(() => sourceOf({ flags: { source: 'view' }, config: { ...config, views: {} } })).toThrow(/the config holds no view boardwalk\.look/);
  });

  it('writes the take of the view in the form the walk writes, so that the walk\'s own reader takes it', () => {
    const config = readConfig();
    const source = sourceOf({ flags: { source: 'view' }, config });
    const file = viewTakeFile({ source, frames: 240, format: FORMAT });
    expect(file).toMatchObject({ format: FORMAT, take: { preset: source.preset, seed: config.seed, inputs: [{ tick: 0 }], frames: source.firstFrame + 241 }, areas: [{ unit: source.unit, tick: 0 }] });
    expect(takeFaults(file.take)).toEqual([]);
    expect(walkTakeOf(file, { format: FORMAT }).take).toEqual(file.take);
    expect(() => viewTakeFile({ source: { kind: 'walk' }, frames: 240, format: FORMAT })).toThrow(/for --source view alone/);
    expect(() => viewTakeFile({ source, frames: 240, format: '' })).toThrow(/format of the walk's take file was not handed in/);
  });

  it('holds the walk\'s take against the kept take, its count of frames and the view\'s unit', async () => {
    const config = readConfig();
    const source = sourceOf({ flags: { source: 'walk', from: '60' }, config });
    const read = await walkRead()();
    const kept = sumOf(WALK);
    expect(walkFaults({ source, frames: 12, read, sum: sumOf(read.take), kept })).toEqual([]);
    expect(walkFaults({ source, frames: 12, read, sum: sumOf(read.take), kept: { ticks: 41394, sha256: 'e'.repeat(64) } })[0]).toMatch(/the take is not the kept take of the walk \(tools\/kept-take\.json\): 3 ticks with the sum [0-9a-f]{64}, and the kept one holds 41394 ticks/);
    expect(walkFaults({ source: { ...source, firstFrame: 40 }, frames: 12, read, sum: kept, kept })).toEqual([expect.stringMatching(/frames 40 to 52 lie on the ticks 80 to 104, and the walker stands in boardwalk from tick 100 until tick 300: the loop is of that unit alone/)]);
    // The frame after the last is read as well: a loop whose frame after the last lies in the next area is refused.
    expect(walkFaults({ source: { ...source, firstFrame: 138 }, frames: 12, read, sum: kept, kept })).toEqual([expect.stringMatching(/frames 138 to 150 lie on the ticks 276 to 300/)]);
    expect(walkFaults({ source: { ...source, firstFrame: 137 }, frames: 12, read, sum: kept, kept })).toEqual([]);
    expect(walkFaults({ source: { ...source, firstFrame: 60 }, frames: 12, read: { ...read, take: { ...WALK, frames: 72 } }, sum: kept, kept })).toEqual([expect.stringMatching(/the loop reads frames 60 to 72 of the take \(its 12 frames and the one after\), and the take holds 72 \(0 to 71\)/)]);
    expect(walkFaults({ source, frames: 12, read: { ...read, entries: [{ unit: 'causeway', tick: 0 }] }, sum: kept, kept })).toEqual([expect.stringMatching(/the take never enters the unit boardwalk/)]);
  });

  it('is two shots of one take by the film\'s own chunks: the loop, and the one frame after its last', () => {
    const list = loopCutList(240);
    expect(shotsOf(list)).toEqual([{ id: 'loop', first: 0, last: 239, frames: 240 }, { id: 'after', first: 240, last: 240, frames: 1 }]);
    const settings = loopSettings({ config: configOf(), tier: 'rough', folder: 'out/work/tests/none' });
    const chunks = chunkPlan({ shots: shotsOf(list), takes: loopTakes({ file: 'a.take.json', sha256: 'b'.repeat(64), firstFrame: 240, frames: 240 }), settings, commit: COMMIT });
    expect(chunks.map((c) => [c.id, c.frames, c.take.from, c.take.file, c.framesFolder])).toEqual([['loop', 240, 240, 'a.take.json', 'out/work/tests/none/rough/frames/loop'], ['after', 1, 480, 'a.take.json', 'out/work/tests/none/rough/frames/after']]);
    expect(() => loopCutList(0)).toThrow(/a whole count of frames/);
  });

  it('reads its settings as the film command does, in the loop\'s own folder, every frame proven', () => {
    expect(LOOP_FOLDER).toBe('out/work/loop');
    const config = configOf((c) => { c.tools.film.proof.everyFrames = 5; });
    const settings = loopSettings({ config, tier: 'rough' });
    expect(settings).toMatchObject({ folder: 'out/work/loop/rough', tier: 'rough', width: W, height: H, fps: config.film.fps, quality: config.tools.film.previewQuality, proof: { everyFrames: 1, maxMeanDifference: config.tools.film.proof.maxMeanDifference, maxPartDifference: config.tools.film.proof.maxPartDifference } });
    // The config handed in is not changed.
    expect(config.tools.film.proof.everyFrames).toBe(5);
    expect(config.tools.film.folder).toBe(readConfig().tools.film.folder);
    expect(loopSettings({ config: configOf((c) => { c.tools.film.quality = 12; }), tier: 'film' })).toMatchObject({ folder: 'out/work/loop/film', quality: 12 });
    expect(() => loopSettings({ config, tier: 'film' })).toThrow(/tools\.film\.quality is not named \(it reads null\)/);
    expect(() => loopSettings({ config, tier: 'final' })).toThrow(/give the tier of the run with --tier/);
  });

  it('measures the join in numbers and gives no verdict on it', () => {
    const flat = (value) => Buffer.alloc(4 * 2 * 3, value);
    expect(stepBetween(flat(10), flat(13), { width: 4, height: 2 })).toEqual({ meanAbsolute: 3, mean: [3, 3, 3] });
    expect(stepBetween(flat(10), flat(8), { width: 4, height: 2, parts: { across: 2, down: 1 } })).toEqual({ meanAbsolute: 2, mean: [-2, -2, -2], part: { across: 1, down: 1, channel: 'R', value: -2 } });
    const parts = { across: 2, down: 1 };
    const steps = [10, 13, 14, 18].slice(1).map((value, i) => ({ from: i, to: i + 1, ...stepBetween(flat([10, 13, 14, 18][i]), flat(value), { width: 4, height: 2, parts }) }));
    const join = joinOf({ frames: 4, steps, back: stepBetween(flat(10), flat(21), { width: 4, height: 2, parts }), parts });
    expect(JOIN_WORDS).toMatch(/^not judged: no key of the config names a limit for the join yet/);
    expect(join.is.startsWith(JOIN_WORDS)).toBe(true);
    expect(join).toMatchObject({ limit: null, frameAfterLast: { frame: 4, against: 0, meanAbsolute: 11, mean: [11, 11, 11], part: { value: 11 } }, inside: { steps: 3, meanOfSteps: 8 / 3, largest: { from: 2, to: 3, meanAbsolute: 4 }, largestPart: { from: 2, to: 3, value: 4 } }, parts });
    expect(() => joinOf({ frames: 4, steps: steps.slice(1), back: steps[0], parts })).toThrow(/3 steps for 4 frames, and 2 were handed in/);
    expect(() => joinOf({ frames: 4, steps, back: null, parts })).toThrow(/the frame after the last against frame 0/);
    expect(joinOf({ frames: 1, steps: [], back: stepBetween(flat(1), flat(1), { width: 4, height: 2 }) })).toMatchObject({ frameAfterLast: { meanAbsolute: 0 }, inside: { steps: 0, largest: null, meanOfSteps: null } });
  });

  it('takes one picture stream and nothing else for a loop', () => {
    expect(streamsFault([{ kind: 'video', codec: 'h264' }])).toBeNull();
    expect(streamsFault([{ kind: 'video', codec: 'h264' }, { kind: 'audio', codec: 'aac' }])).toMatch(/holds 2 stream\(s\), video \(h264\), audio \(aac\): the loop is one picture stream and nothing else, no sound/);
    expect(streamsFault([{ kind: 'audio', codec: 'aac' }])).toMatch(/holds 1 stream\(s\), audio \(aac\)/);
    expect(streamsFault([])).toMatch(/holds no stream/);
  });

  it('stops as a command in words where no step is given', () => {
    const got = spawnSync('node', ['tools/loop.mjs'], { cwd: rootPath(), encoding: 'utf8' });
    expect(got.status).toBe(1);
    expect(got.stderr).toMatch(/^loop: the loop takes one step at a time: --plan .*None was given/);
    expect(got.stdout).toBe('');
  });
});

/** Every key of a value, at any depth, and every value that is true or false. */
function keysAndBooleans(value, keys = new Set(), booleans = []) {
  if (typeof value === 'boolean') booleans.push(value);
  else if (Array.isArray(value)) value.forEach((v) => keysAndBooleans(v, keys, booleans));
  else if (value && typeof value === 'object') for (const [key, v] of Object.entries(value)) { keys.add(key); keysAndBooleans(v, keys, booleans); }
  return { keys: [...keys], booleans };
}
const VERDICT_KEYS = ['pass', 'passes', 'passed', 'ok', 'holds', 'closes', 'closed', 'seamless', 'verdict', 'judged'];
const notJudged = (join) => {
  expect(join.is.startsWith('not judged: ')).toBe(true);
  expect(join.limit).toBeNull();
  const { keys, booleans } = keysAndBooleans(join);
  expect(keys.filter((key) => VERDICT_KEYS.includes(key))).toEqual([]);
  expect(booleans).toEqual([]);
};

describe('a run of the loop on stand-in frames', () => {
  it('--plan says what a run would make and writes nothing', async () => {
    const stand = standIn();
    const got = await run('plan', { plan: true, tier: 'rough', source: 'view', seconds: '0.4' }, { draw: stand.draw });
    expect(got).toMatchObject({ step: 'plan', code: 0, length: { frames: 12 } });
    expect(got.lines.join('\n')).toMatch(/12 frames, 0\.4 s \(--seconds\), and one frame after the last, which is measured against frame 0 and never encoded/);
    expect(got.lines.join('\n')).toMatch(/the join is not judged/);
    expect(got.lines.at(-1)).toBe('loop: --plan: nothing is drawn, encoded or written');
    expect(stand.calls).toEqual([]);
    expect(existsSync(rootPath(`out/work/tests/${id}/plan`))).toBe(false);
    // With nothing that draws the plan says that a --go would stop, and a --go stops in words and writes nothing.
    const none = await run('plan', { plan: true, tier: 'rough', source: 'view', seconds: '0.4' }, { draw: null });
    expect(none.lines.join('\n')).toMatch(/a --go would stop here: nothing draws the frames of the loop yet \(LOOP_DRAW of tools\/loop\.mjs names no drawer\)/);
    await expect(run('plan', ROUGH, { draw: null })).rejects.toThrow(/nothing draws the frames of the loop yet: no drawer is named in LOOP_DRAW of tools\/loop\.mjs/);
    expect(existsSync(rootPath(`out/work/tests/${id}/plan`))).toBe(false);
  });

  it('goes from the frames to both records, every field held; the screenshot is frame 0 by its bytes', async () => {
    const stand = standIn(); const said = [];
    const config = configOf();
    const source = sourceOf({ flags: { source: 'view' }, config });
    const first = source.firstFrame;
    const got = await run('whole', ROUGH, { draw: stand.draw, said });
    const folder = `${folderOf('whole')}/rough`;
    const names = loopNames({ config, width: W, height: H });
    // The drawer was called as the film's is: the loop's chunk, then the one frame after its last, of the same take.
    expect(stand.calls).toEqual([
      { id: 'loop', from: first, frames: 12, take: `${folder}/${VIEW_TAKE}`, width: W, height: H },
      { id: 'after', from: first + 12, frames: 1, take: `${folder}/${VIEW_TAKE}`, width: W, height: H },
    ]);
    const loop = JSON.parse(readFileSync(rootPath(folder, LOOP_RECORD), 'utf8'));
    const shot = JSON.parse(readFileSync(rootPath(folder, SCREENSHOT_RECORD), 'utf8'));
    expect(got.loop).toEqual(loop);
    expect(got.screenshot).toEqual(shot);
    const frames = Array.from({ length: 12 }, (_, i) => picture(i));
    const loopFile = `${folder}/${names.loop.name}`; const shotFile = `${folder}/${names.screenshot.name}`;

    // loop.json. The fields the lead names: file, commit, sha256, bytes, frames, seconds, and the stream's four.
    expect(loop).toMatchObject({
      tool: 'loop', what: 'the portfolio loop', when: 'a time', file: loopFile, name: { config: 'export.files.portfolioLoop', pattern: config.export.files.portfolioLoop, name: names.loop.name },
      commit: COMMIT, dirty: false, sha256: shaOf(loopFile), bytes: readFileSync(rootPath(loopFile)).length, frames: 12, seconds: 0.4, rate: 30, width: W, height: H,
      length: { seconds: 0.4, from: 'the flag', at: '--seconds' }, tier: 'rough', quality: config.tools.film.previewQuality,
      stream: { codec_name: 'h264', pix_fmt: 'yuv420p', width: W, height: H, r_frame_rate: '30/1', nb_read_frames: '12' },
      streams: [{ kind: 'video', codec: 'h264' }],
      source: { kind: 'view', view: LOOP_VIEW, unit: source.unit, preset: source.preset, seed: config.seed, tick: source.tick, firstFrame: first, firstTick: source.firstTick, take: { file: `${folder}/${VIEW_TAKE}`, sha256: shaOf(`${folder}/${VIEW_TAKE}`), writtenBy: 'this run' } },
      drawn: { frames: 12, listSha256: sha(`${frames.map(sha).join('\n')}\n`), frame0Sha256: sha(frames[0]), frameAfterLastSha256: sha(picture(0)) },
      proof: { pass: true, limit: config.tools.film.proof.maxMeanDifference, against: 'the frames as drawn', frames: 12, every: 1, parts: { pass: true, limit: config.tools.film.proof.maxPartDifference, across: 8, down: 6 } },
      chunk: { id: 'loop', file: `${folder}/chunks/loop.mp4`, record: `${folder}/chunks/loop.json` },
      drawer: { loop: { id: 'loop', frames: 12, drawn: 12 }, after: { id: 'after', frames: 1, drawn: 1 } },
    });
    expect(loop.context).toMatch(/neither call of the drawer ended with a fallen context/);
    expect(loop.chunk.key).toMatch(/^[0-9a-f]{64}$/);
    // The loop under its delivery name is the chunk the film's machinery proved, byte for byte.
    expect(shaOf(`${folder}/chunks/loop.mp4`)).toBe(loop.sha256);
    expect(JSON.parse(readFileSync(rootPath(folder, 'chunks', 'loop.json'), 'utf8'))).toMatchObject({ id: 'loop', sha256: loop.sha256, frames: 12, proof: { pass: true, frames: 12 } });
    // The take the tool wrote is one the walk's own reader takes.
    expect(walkTakeOf(JSON.parse(readFileSync(rootPath(folder, VIEW_TAKE), 'utf8')), { format: FORMAT }).take).toEqual({ preset: source.preset, seed: config.seed, inputs: [{ tick: 0 }], frames: first + 13 });

    // The join: this stand-in closes, so the frame after the last is frame 0; numbers alone, no verdict.
    notJudged(loop.join);
    expect(loop.join).toMatchObject({ frameAfterLast: { frame: 12, against: 0, meanAbsolute: 0, mean: [0, 0, 0] }, inside: { steps: 11 }, parts: { across: 8, down: 6 } });
    expect(loop.join.inside.largest.meanAbsolute).toBeGreaterThan(2);
    expect(loop.join.inside.largest.meanAbsolute).toBeLessThanOrEqual(3);
    expect(said.join('\n')).toMatch(/the join is not judged: no key of the config names a limit/);
    expect(said.join('\n')).not.toMatch(/the join (holds|passes|is good|is seamless)|loop (closes|joins)/);

    // The working copies: each shape cut from the middle, recorded, never delivered.
    expect(loop.crops.map((c) => [c.shape, c.width, c.height, c.x, c.y, c.frames, c.stream.width, c.stream.height])).toEqual([['4:3', 48, 36, 8, 0, 12, 48, 36], ['1:1', 36, 36, 14, 0, 12, 36, 36]]);
    for (const crop of loop.crops) {
      expect(crop.file).toBe(`${folder}/loop.crop-${crop.shape.replace(':', 'x')}.mp4`);
      expect(crop.sha256).toBe(shaOf(crop.file));
      expect(crop.bytes).toBe(readFileSync(rootPath(crop.file)).length);
      expect(crop.is).toMatch(/it is not delivered/);
      // The cut is the middle of the loop: its first frame, read back, is the same part of the loop's first frame.
      const raw = (file, w, h, more = []) => execFileSync('ffmpeg', ['-v', 'error', '-i', rootPath(file), '-frames:v', '1', ...more, '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], { maxBuffer: 1 << 24 }).subarray(0, w * h);
      const cut = raw(crop.file, crop.width, crop.height);
      const whole = raw(loopFile, crop.width, crop.height, ['-vf', `crop=${crop.width}:${crop.height}:${crop.x}:${crop.y}:exact=1`]);
      let far = 0; for (let i = 0; i < cut.length; i += 1) far += Math.abs(cut[i] - whole[i]);
      expect(far / cut.length).toBeLessThan(2);
    }

    // screenshot.json. The fields the lead names: file, commit, sha256, bytes, width, height.
    expect(readFileSync(rootPath(shotFile)).equals(frames[0])).toBe(true);
    expect(shot).toEqual({
      tool: 'loop', what: 'the portfolio screenshot', when: 'a time', file: shotFile, name: { config: 'export.files.portfolioScreenshot', pattern: config.export.files.portfolioScreenshot, name: names.screenshot.name },
      commit: COMMIT, dirty: false, sha256: sha(frames[0]), bytes: frames[0].length, width: W, height: H,
      size: 'read from the PNG\'s own header by code', pixelSha256: sha(rgbOf(frames[0])), pixelSha256Of: 'sha256 over the R, G, B bytes of the picture as decoded by code, row by row', allOneValue: false,
      tier: 'rough', ofLoop: { record: `${folder}/${LOOP_RECORD}`, file: loopFile, sha256: loop.sha256, frame: 0, frame0Sha256: sha(frames[0]) },
    });
    expect(shot.sha256).toBe(loop.drawn.frame0Sha256);

    // The frames are gone, the loop's by the film's machinery and the one after the last by the run.
    expect(existsSync(rootPath(folder, 'frames', 'loop'))).toBe(false);
    expect(existsSync(rootPath(folder, 'frames', 'after'))).toBe(false);
    // The folder frames/ itself stays, empty, as the film command leaves it.
    expect(listOf(`${folder}/frames`)).toEqual([]);
    expect(listOf(folder)).toEqual([names.loop.name, names.screenshot.name, 'chunks', 'frames', 'loop.crop-1x1.mp4', 'loop.crop-4x3.mp4', LOOP_RECORD, SCREENSHOT_RECORD, VIEW_TAKE].sort());
    expect(said.at(-1)).toMatch(/This is a working loop: it is never delivered\.$/);

    // A second run writes over nothing of a loop that stands, and draws nothing.
    const again = standIn();
    await expect(run('whole', ROUGH, { draw: again.draw })).rejects.toThrow(/A loop stands in .*\/rough\/ already \(.*\): this tool writes over none of it\. Move that folder away yourself/);
    expect(again.calls).toEqual([]);
    expect(shaOf(loopFile)).toBe(loop.sha256);
    expect(JSON.parse(readFileSync(rootPath(folder, LOOP_RECORD), 'utf8'))).toEqual(loop);
    // A working loop is never delivered.
    await expect(run('whole', { deliver: true, tier: 'rough' })).rejects.toThrow(/--deliver takes the film tier alone/);
    expect(existsSync(rootPath(deliverOf('whole')))).toBe(false);
  });

  it('gives the numbers of a loop that does not close, and still no verdict', async () => {
    const stand = standIn({ closes: false });
    const got = await run('open', ROUGH, { draw: stand.draw });
    notJudged(got.loop.join);
    // The frame after the last is one step beyond the last, eleven steps and one from frame 0.
    expect(got.loop.join.frameAfterLast.meanAbsolute).toBeGreaterThan(got.loop.join.inside.largest.meanAbsolute * 5);
    expect(got.loop.drawn.frameAfterLastSha256).toBe(sha(picture(12)));
    expect(got.loop.drawn.frameAfterLastSha256).not.toBe(got.loop.drawn.frame0Sha256);
    expect(Object.keys(got.loop).filter((key) => VERDICT_KEYS.includes(key))).toEqual([]);
    expect(got.lines.join('\n')).toMatch(/the join is not judged/);
  });

  it('draws from the kept take of the walk only from the frame it is given, and only inside the view\'s unit', async () => {
    const stand = standIn();
    const flags = { go: true, tier: 'rough', source: 'walk', seconds: '0.4', from: '60' };
    const got = await run('walk', flags, { draw: stand.draw, readTake: walkRead() });
    expect(stand.calls.map((c) => [c.id, c.from, c.frames, c.take])).toEqual([['loop', 60, 12, WALK_TAKE], ['after', 72, 1, WALK_TAKE]]);
    expect(got.loop.source).toMatchObject({ kind: 'walk', view: LOOP_VIEW, firstFrame: 60, take: { file: WALK_TAKE, sha256: 'a'.repeat(64), kept: { ...sumOf(WALK), at: 'tools/kept-take.json' } } });
    expect(existsSync(rootPath(`${folderOf('walk')}/rough/${VIEW_TAKE}`))).toBe(false);
    // Refused before a frame is drawn, each in words; a run of the walk never becomes a run of the view.
    const refused = async (name, flagsOf, more, words) => {
      const none = standIn();
      await expect(run(name, flagsOf, { draw: none.draw, readTake: walkRead(), ...more })).rejects.toThrow(words);
      expect(none.calls).toEqual([]);
      expect(existsSync(rootPath(`out/work/tests/${id}/${name}`))).toBe(false);
    };
    await refused('walk-a', { ...flags, from: undefined }, {}, /--source walk takes the first frame with --from/);
    await refused('walk-b', { ...flags, from: '40' }, {}, /The loop is not drawn from the walk: frames 40 to 52 lie on the ticks 80 to 104, .*the loop is of that unit alone\. Nothing was drawn or written\./);
    await refused('walk-c', flags, { keptText: () => JSON.stringify({ format: 'kept-take/1', ticks: 41394, sha256: 'e'.repeat(64) }) }, /the take is not the kept take of the walk/);
    await refused('walk-d', flags, { readTake: walkRead({ list: 'out/work/takes/landing.inputs.json' }) }, /does not name the performer's whole take as the list it was made from/);
    await refused('walk-e', { go: true, tier: 'rough', seconds: '0.4', from: '60' }, {}, /The tool chooses no source by itself/);
  });

  describe('gives no record', () => {
    const tone = () => {
      const rate = 48000; const samples = Buffer.alloc(rate * 2);
      for (let i = 0; i < rate; i += 1) samples.writeInt16LE(Math.round(8000 * Math.sin((2 * Math.PI * 440 * i) / rate)), i * 2);
      const head = Buffer.alloc(44); head.write('RIFF', 0); head.writeUInt32LE(36 + samples.length, 4); head.write('WAVEfmt ', 8); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22); head.writeUInt32LE(rate, 24); head.writeUInt32LE(rate * 2, 28); head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34); head.write('data', 36); head.writeUInt32LE(samples.length, 40);
      return Buffer.concat([head, samples]);
    };
    const filtered = (more) => (given) => { const line = encodeArgs(given); const at = line.indexOf('-vf'); return [...line.slice(0, at + 1), `${line[at + 1]},${more}`, ...line.slice(at + 2)]; };

    it('to a loop with a sound stream', async () => {
      writeFileSync(`${scratch}/tone.wav`, tone());
      const withSound = (given) => { const line = encodeArgs(given); const at = line.indexOf('-an'); return [...line.slice(0, at), '-i', `${scratch}/tone.wav`, ...line.slice(at + 1, -1), '-c:a', 'aac', '-shortest', line.at(-1)]; };
      await expect(run('sound', ROUGH, { args: withSound })).rejects.toThrow(/The loop gets no record: the file holds 2 stream\(s\), video \(h264\), audio \(aac\): the loop is one picture stream and nothing else, no sound\. The chunk's file and its record were removed/);
      nothingMade('sound');
      expect(listOf(`${folderOf('sound')}/rough/chunks`)).toEqual([]);
    });

    it('to a loop of a wrong size', async () => {
      await expect(run('size', ROUGH, { args: filtered('scale=32:18') })).rejects.toThrow(/chunk loop does not enter the join: width reads 32 and is to read 64; height reads 18 and is to read 36/);
      nothingMade('size');
      expect(listOf(`${folderOf('size')}/rough/chunks`)).not.toContain('loop.json');
    });

    it('to a loop of a wrong rate', async () => {
      const slower = (given) => { const line = encodeArgs(given); return [...line.slice(0, -1), '-r', '25', line.at(-1)]; };
      await expect(run('rate', ROUGH, { args: slower })).rejects.toThrow(/chunk loop does not enter the join: r_frame_rate reads 25\/1 and is to read 30\/1/);
      nothingMade('rate');
    });

    it('to a loop with one frame beyond a limit of the proof, and its frames stay', async () => {
      await expect(run('proof', ROUGH, { args: filtered('eq=brightness=0.1:enable=\'eq(n,5)\'') })).rejects.toThrow(/chunk loop does not enter the join: frame 5: [RGB] lies \+\d+\.\d+ from the drawn frame, beyond 0\.5 of 255\. Its frames stay in /);
      nothingMade('proof');
      expect(listOf(`${folderOf('proof')}/rough/frames/loop`)).toHaveLength(12);
      expect(listOf(`${folderOf('proof')}/rough/chunks`)).not.toContain('loop.json');
    });

    it('to a loop whose copy is not the proven chunk, by one byte or by its length: no file takes the delivery name', async () => {
      const names = loopNames({ config: configOf(), width: W, height: H });
      for (const [name, copier, words] of [
        ['copy-changed', changedCopy(), /: the sha256 of the copy is [0-9a-f]{64} and its source's [0-9a-f]{64}\. Expected: /],
        ['copy-short', shortCopy(), /: the copy is \d+ bytes long and its source \d+\. Expected: /],
      ]) {
        const folder = `${folderOf(name)}/rough`; const part = `${folder}/${names.loop.name}${PART}`; const chunk = `${folder}/chunks/loop.mp4`;
        const refusal = await refusalOf(run(name, ROUGH, { copier }));
        expect(refusal?.message, name).toContain(`The loop gets no record: the copy of the loop at ${part} is not its source ${chunk}: `);
        expect(refusal.message, name).toMatch(words);
        // The words say what was expected and what was found, by length and by sha256, and that the file stays.
        expect(refusal.message, name).toMatch(/move it away yourself, then run again\. No record was written\.$/);
        expect(refusal.message, name).toContain(`Expected: ${readFileSync(rootPath(chunk)).length} bytes, sha256 ${shaOf(chunk)}. Found: ${readFileSync(rootPath(part)).length} bytes, sha256 ${shaOf(part)}. It is NOT proven, and no file took its name: nothing stands under ${folder}/${names.loop.name} by this run. ${part} stays where it lies, for this tool removes nothing after a copy that went wrong: move it away yourself, then run again. No record was written.`);
        // What stands after it: no file under the delivery name, neither record and no screenshot; the proven chunk and
        // its record; and the copy that is not the chunk, under the tool's own name.
        expect(listOf(folder), name).toEqual([`${names.loop.name}${PART}`, 'chunks', 'frames', VIEW_TAKE].sort());
        expect(listOf(`${folder}/frames`), name).toEqual([]);
        expect(listOf(`${folder}/chunks`), name).toEqual(['loop.json', 'loop.mp4']);
        expect(shaOf(part), name).not.toBe(shaOf(chunk));
        // The next run names that file, stops before it draws, and leaves it byte for byte.
        const before = shaOf(part);
        await expect(run(name, ROUGH), name).rejects.toThrow(`${part} lies there from a run that did not end: this tool writes over none of it and removes none of it. Move that file away yourself, then run again. Nothing was drawn or written.`);
        expect(shaOf(part), name).toBe(before);
        expect(listOf(folder), name).toEqual([`${names.loop.name}${PART}`, 'chunks', 'frames', VIEW_TAKE].sort());
      }
    });

    it('where a file under the tool\'s own name lay there before the run, untouched; and the step to the delivery name writes over nothing', async () => {
      const names = loopNames({ config: configOf(), width: W, height: H });
      // A file lay under the tool's own name before the run: the run names it and stops; it is there byte for byte.
      const folder = `${folderOf('part-before')}/rough`; const part = `${folder}/${names.loop.name}${PART}`;
      mkdirSync(rootPath(folder), { recursive: true }); writeFileSync(rootPath(part), OTHER);
      let drawn = 0;
      await expect(run('part-before', ROUGH, { draw: () => { drawn += 1; } })).rejects.toThrow(`${part} lies there from a run that did not end: this tool writes over none of it and removes none of it. Move that file away yourself, then run again. Nothing was drawn or written.`);
      expect(drawn).toBe(0);
      expect(listOf(folder)).toEqual([`${names.loop.name}${PART}`]);
      expect(readFileSync(rootPath(part), 'utf8')).toBe(OTHER);

      // A file came to stand under the delivery name after the run looked there: the step refuses, the file is as it
      // was, the proven copy stays under the tool's own name, and no record is written.
      const late = `${folderOf('late')}/rough`; const lateLoop = `${late}/${names.loop.name}`;
      const refusal = await refusalOf(run('late', ROUGH, { copier: lateFile() }));
      expect(refusal?.message).toBe(`The loop gets no record: a file came to stand at ${lateLoop} after this run looked there: it is not written over and not removed, and the loop did not take its name. Proven, and still under the tool's own name: ${lateLoop}${PART} stays where it lies, for this tool removes nothing after a copy that went wrong: move it away yourself, then run again. No record was written.`);
      expect(readFileSync(rootPath(lateLoop), 'utf8')).toBe(OTHER);
      expect(shaOf(`${lateLoop}${PART}`)).toBe(shaOf(`${late}/chunks/loop.mp4`));
      expect(listOf(late)).toEqual([names.loop.name, `${names.loop.name}${PART}`, 'chunks', 'frames', VIEW_TAKE].sort());
    });

    it('and no frame where the drawing context fell under either chunk', async () => {
      for (const fall of ['loop', 'after']) {
        const stand = standIn({ fall });
        const thrown = await run(`fell-${fall}`, ROUGH, { draw: stand.draw }).catch((error) => error);
        expect(thrown).toBeInstanceOf(ContextFell);
        expect(thrown.message).toMatch(/^The loop is not made: chunk (loop|after) failed: the page's drawing context fell\. Nothing of the loop is kept: \d+ frame file\(s\) of its two chunks were removed, and no record was written\.$/);
        expect(thrown.answer).toEqual({ lost: true });
        nothingMade(`fell-${fall}`);
        const folder = `${folderOf(`fell-${fall}`)}/rough`;
        expect(listOf(`${folder}/frames/loop`)).toEqual([]);
        expect(listOf(`${folder}/frames/after`)).toEqual([]);
        expect(listOf(`${folder}/chunks`)).toEqual([]);
      }
    });

    it('to a loop whose frame 0 is of one value, to a frame that is missing, to a tree that is not clean, to a short disk', async () => {
      await expect(run('flat', ROUGH, { draw: standIn({ flat: true }).draw })).rejects.toThrow(/The loop is not made: frame 0, which is the screenshot, is refused: every pixel of the still has one value \(9, 9, 9, 255\): nothing was drawn into it\. Nothing of the loop is kept: 13 frame file\(s\)/);
      nothingMade('flat');
      expect(listOf(`${folderOf('flat')}/rough/frames/loop`)).toEqual([]);
      await expect(run('short', ROUGH, { draw: standIn({ short: true }).draw })).rejects.toThrow(/chunk loop: 11 drawn frame\(s\) lie in .* and the chunk holds 12 .*nothing was encoded and no record was written/);
      nothingMade('short');
      const none = standIn();
      await expect(run('dirty', ROUGH, { draw: none.draw, code: { commit: COMMIT, changed: true } })).rejects.toThrow(/tracked files differ from the commit: the loop is drawn and delivered from a clean working copy alone/);
      await expect(run('dirty', ROUGH, { draw: none.draw, code: { commit: COMMIT, changed: null } })).rejects.toThrow(/tracked files differ from the commit/);
      await expect(run('dirty', ROUGH, { draw: none.draw, code: { commit: 'abc', changed: false } })).rejects.toThrow(/git names no commit here/);
      await expect(run('dirty', ROUGH, { draw: none.draw, freeGb: () => 1 })).rejects.toThrow(/Free disk is 1\.0 GB and a render needs \d+ GB \(work\.freeDiskGb\): nothing is drawn\./);
      await expect(run('dirty', { ...ROUGH, seconds: '5' }, { draw: none.draw })).rejects.toThrow(/--seconds reads 5 s, and the loop is at least film\.loop\.minSeconds \(0\.2\) and at most film\.loop\.maxSeconds \(1\)/);
      expect(none.calls).toEqual([]);
      expect(existsSync(rootPath(`out/work/tests/${id}/dirty`))).toBe(false);
    });
  });
});

describe('the film tier and the copy into deliver/', () => {
  it('stops at every step while the drawer, the film\'s quality and film.loop.seconds are not there', async () => {
    for (const [step, flags] of [['plan', { plan: true, tier: 'film', source: 'view' }], ['go', { go: true, tier: 'film', source: 'view' }], ['deliver', { deliver: true, tier: 'film' }]]) {
      await expect(run('holes', flags, { draw: null })).rejects.toThrow(new RegExp(`^loop --${step} at the film tier stops here: three things are not there yet\\. \\(1\\) nothing draws the frames of the loop.*; \\(2\\) tools\\.film\\.quality is not named.*; \\(3\\) film\\.loop\\.seconds is not in the config.*\\. Nothing was opened, drawn, written or copied\\.$`));
    }
    // With a drawer handed in, the two keys still stop it; with the keys in and no drawer, the drawer does.
    await expect(run('holes', { go: true, tier: 'film', source: 'view' })).rejects.toThrow(/two things are not there yet\. \(1\) tools\.film\.quality is not named.*; \(2\) film\.loop\.seconds is not in the config/);
    await expect(run('holes', { deliver: true, tier: 'film' }, { draw: null, over: filmReady })).rejects.toThrow(/^loop --deliver at the film tier stops here: one thing is not there yet\. \(1\) nothing draws the frames of the loop/);
    await expect(run('holes', { go: true, tier: 'film', source: 'view' }, { over: (c) => { filmReady(c); c.tools.film.quality = 60; } })).rejects.toThrow(/one thing is not there yet\. \(1\) tools\.film\.quality is 60: a quality is a number above 0 and at most 51/);
    // The flag --seconds does not stand at the film tier, even where everything is there.
    await expect(run('holes', { go: true, tier: 'film', source: 'view', seconds: '0.4' }, { over: filmReady })).rejects.toThrow(/--seconds is for a run below the film tier alone/);
    expect(existsSync(rootPath(`out/work/tests/${id}/holes`))).toBe(false);
  });

  it('copies the two files of a film-tier loop under their names, each copy proven, and never writes over', async () => {
    const config = configOf(filmReady);
    const names = loopNames({ config, width: W, height: H });
    const folder = `${folderOf('film')}/film`; const deliver = deliverOf('film');
    const flags = { deliver: true, tier: 'film' };
    // Nothing to deliver before a loop stands.
    await expect(run('film', flags, { over: filmReady })).rejects.toThrow(/loop --deliver stops: the two records of a finished loop of the film tier do not both lie there.*\. Nothing was copied\./);
    const made = await run('film', { go: true, tier: 'film', source: 'view' }, { over: filmReady });
    expect(made.loop).toMatchObject({ tier: 'film', quality: QUALITY, seconds: 0.4, frames: 12, length: { from: 'the config', at: 'film.loop.seconds' }, file: `${folder}/${names.loop.name}` });
    expect(made.lines.at(-1)).not.toMatch(/working loop/);
    notJudged(made.loop.join);

    // A file of another kind lies where the screenshot would go: nothing is copied, and that file stays as it is.
    mkdirSync(rootPath(deliver), { recursive: true });
    writeFileSync(rootPath(deliver, names.screenshot.name), 'someone else\'s file');
    await expect(run('film', flags, { over: filmReady })).rejects.toThrow(/loop --deliver stops: a file lies at .* that is not the portfolio screenshot \(the copy is 19 bytes long and its source \d+\)\. The loop never writes over and never removes a file under .*\/; of names it takes off its own \.part name alone: move that file yourself, then run --deliver again\. Nothing was copied\./);
    expect(readFileSync(rootPath(deliver, names.screenshot.name), 'utf8')).toBe('someone else\'s file');
    expect(listOf(deliver)).toEqual([names.screenshot.name]);
    rmSync(rootPath(deliver, names.screenshot.name));

    // The copy: both files under their delivery names, each the same as its source by length and sha256.
    const said = [];
    const done = await run('film', flags, { over: filmReady, said });
    expect(listOf(deliver)).toEqual([names.loop.name, names.screenshot.name].sort());
    expect(shaOf(`${deliver}/${names.loop.name}`)).toBe(made.loop.sha256);
    expect(shaOf(`${deliver}/${names.screenshot.name}`)).toBe(made.screenshot.sha256);
    expect(done.copies).toEqual([
      { what: 'the portfolio loop', name: names.loop.name, from: { config: 'export.files.portfolioLoop', pattern: config.export.files.portfolioLoop }, source: made.loop.file, to: `${deliver}/${names.loop.name}`, bytes: made.loop.bytes, sha256: made.loop.sha256, proven: 'by length and sha256, both read from the disk after the copy, against the source read before it', written: true },
      { what: 'the portfolio screenshot', name: names.screenshot.name, from: { config: 'export.files.portfolioScreenshot', pattern: config.export.files.portfolioScreenshot }, source: made.screenshot.file, to: `${deliver}/${names.screenshot.name}`, bytes: made.screenshot.bytes, sha256: made.screenshot.sha256, proven: 'by length and sha256, both read from the disk after the copy, against the source read before it', written: true },
    ]);
    expect(JSON.parse(readFileSync(rootPath(folder, LOOP_DELIVER_RECORD), 'utf8'))).toEqual(done.record);
    expect(done.record).toMatchObject({ tool: 'loop', when: 'a time', folder: deliver, commit: COMMIT, size: `${W}x${H}` });
    expect(said.at(-1)).toMatch(/No file under .*\/ was removed or written over; of names the tool took off its own \.part name alone\.$/);
    // The working copies are not delivered.
    expect(listOf(deliver).filter((file) => file.includes('crop'))).toEqual([]);
    // Again: the copies stand and are their sources; nothing is written.
    const again = await run('film', flags, { over: filmReady });
    expect(again.copies.map((copy) => copy.written)).toEqual([false, false]);

    // Refused where the records do not fit today: another commit, another quality, another length; a changed file.
    await expect(run('film', flags, { over: filmReady, code: { commit: '3'.repeat(40), changed: false } })).rejects.toThrow(/the loop was drawn at the commit 2{40} and the screenshot at 2{40}, and the tree stands at 3{40}/);
    await expect(run('film', flags, { over: (c) => { filmReady(c); c.tools.film.quality = 13; } })).rejects.toThrow(/the loop was encoded with the quality 12 and tools\.film\.quality reads 13 today/);
    await expect(run('film', flags, { over: (c) => { filmReady(c); c.film.loop.seconds = 0.5; } })).rejects.toThrow(/the loop is 0\.4 s long and film\.loop\.seconds reads 0\.5 today/);
    await expect(run('film', flags, { over: filmReady, code: { commit: COMMIT, changed: true } })).rejects.toThrow(/tracked files differ from the commit/);
    // A screenshot that is not frame 0 of this loop by the two records is not delivered, whichever of the three sums differs.
    const held = { loop: { bytes: made.loop.bytes, sha256: made.loop.sha256 }, screenshot: { bytes: made.screenshot.bytes, sha256: made.screenshot.sha256 } };
    const faultsOf = (loop, screenshot) => deliverFaults({ loop, screenshot, files: held, config, names, commit: COMMIT });
    expect(faultsOf(made.loop, made.screenshot)).toEqual([]);
    const other = 'e'.repeat(64);
    for (const [loop, screenshot] of [
      [made.loop, { ...made.screenshot, ofLoop: { ...made.screenshot.ofLoop, sha256: other } }],
      [made.loop, { ...made.screenshot, ofLoop: { ...made.screenshot.ofLoop, frame0Sha256: other } }],
      [{ ...made.loop, drawn: { ...made.loop.drawn, frame0Sha256: other } }, made.screenshot],
    ]) expect(faultsOf(loop, screenshot)).toEqual(['the screenshot is not frame 0 of this loop by the two records: the loop\'s sha256 and the sha256 of its frame 0 as drawn do not both fit']);
    appendFileSync(rootPath(made.loop.file), 'x');
    await expect(run('film', flags, { over: filmReady })).rejects.toThrow(/the loop's file \(.*\) is not the one its record names: \d+ bytes with the sha256 [0-9a-f]{64}, and the record holds \d+ bytes with [0-9a-f]{64}.*\. Nothing was copied\./);
    // The delivered copy was not touched by any of it.
    expect(shaOf(`${deliver}/${names.loop.name}`)).toBe(made.loop.sha256);
  });

  it('refuses a copy into deliver/ that came out changed or short, by sha256 or by length, names the file and writes no record: no file takes a delivery name', async () => {
    const config = configOf(filmReady);
    const names = loopNames({ config, width: W, height: H });
    const folder = `${folderOf('badcopy')}/film`; const deliver = deliverOf('badcopy');
    const flags = { deliver: true, tier: 'film' };
    const made = await run('badcopy', { go: true, tier: 'film', source: 'view' }, { over: filmReady });
    const loopTo = `${deliver}/${names.loop.name}`; const shotTo = `${deliver}/${names.screenshot.name}`;
    const parts = [`${names.loop.name}${PART}`, `${names.screenshot.name}${PART}`].sort();
    const stay = `${loopTo}${PART} and ${shotTo}${PART} stay where they lie, for this tool removes nothing after a copy that went wrong: move them away yourself, then run again. No record was written.`;

    // The copy of the loop comes out with one byte changed, the same length; the screenshot's is right. Refused by
    // sha256, the file named, with what was expected and what was found. Both were to be proven before either took its
    // name, so neither did: both stay under the tool's own names, the right one as well.
    const first = await refusalOf(run('badcopy', flags, { over: filmReady, copier: changedCopy((to) => to.endsWith(`.mp4${PART}`)) }));
    expect(first?.message).toBe(`loop --deliver stops: the copy of the portfolio loop at ${loopTo}${PART} is not its source ${made.loop.file}: the sha256 of the copy is ${shaOf(`${loopTo}${PART}`)} and its source's ${made.loop.sha256}. Expected: ${made.loop.bytes} bytes, sha256 ${made.loop.sha256}. Found: ${made.loop.bytes} bytes, sha256 ${shaOf(`${loopTo}${PART}`)}. It is NOT proven, and no file took its name: nothing stands under ${loopTo} or ${shotTo} by this run. ${stay}`);
    expect(listOf(deliver)).toEqual(parts);
    expect(shaOf(`${loopTo}${PART}`)).not.toBe(made.loop.sha256);
    expect(shaOf(`${shotTo}${PART}`)).toBe(made.screenshot.sha256);
    expect(listOf(folder)).not.toContain(LOOP_DELIVER_RECORD);
    expect(shaOf(made.loop.file)).toBe(made.loop.sha256);
    // The next --deliver names both files, copies nothing, and leaves them byte for byte.
    const sums = [shaOf(`${loopTo}${PART}`), shaOf(`${shotTo}${PART}`)];
    await expect(run('badcopy', flags, { over: filmReady })).rejects.toThrow(`loop --deliver stops: ${loopTo}${PART} and ${shotTo}${PART} lie there from a run that did not end: this tool writes over none of it and removes none of it. Move those files away yourself, then run again. Nothing was copied.`);
    expect(listOf(deliver)).toEqual(parts);
    expect([shaOf(`${loopTo}${PART}`), shaOf(`${shotTo}${PART}`)]).toEqual(sums);
    expect(listOf(folder)).not.toContain(LOOP_DELIVER_RECORD);

    // Those files moved away by hand. Now the loop is copied as it is and the screenshot comes out short: refused by length.
    for (const part of parts) rmSync(rootPath(deliver, part));
    const second = await refusalOf(run('badcopy', flags, { over: filmReady, copier: shortCopy((to) => to.endsWith(`.png${PART}`)) }));
    expect(second?.message).toBe(`loop --deliver stops: the copy of the portfolio screenshot at ${shotTo}${PART} is not its source ${made.screenshot.file}: the copy is ${made.screenshot.bytes - 7} bytes long and its source ${made.screenshot.bytes}. Expected: ${made.screenshot.bytes} bytes, sha256 ${made.screenshot.sha256}. Found: ${made.screenshot.bytes - 7} bytes, sha256 ${shaOf(`${shotTo}${PART}`)}. It is NOT proven, and no file took its name: nothing stands under ${loopTo} or ${shotTo} by this run. ${stay}`);
    expect(listOf(deliver)).toEqual(parts);
    expect(shaOf(`${loopTo}${PART}`)).toBe(made.loop.sha256);
    expect(readFileSync(rootPath(`${shotTo}${PART}`)).length).toBe(made.screenshot.bytes - 7);
    expect(listOf(folder)).not.toContain(LOOP_DELIVER_RECORD);

    // Moved away by hand again: the tool's own copier now, and both files stand under their names alone, with the record.
    for (const part of parts) rmSync(rootPath(deliver, part));
    const done = await run('badcopy', flags, { over: filmReady });
    expect(listOf(deliver)).toEqual([names.loop.name, names.screenshot.name].sort());
    expect([shaOf(loopTo), shaOf(shotTo)]).toEqual([made.loop.sha256, made.screenshot.sha256]);
    expect(done.copies.map((copy) => copy.written)).toEqual([true, true]);
    expect(listOf(folder)).toContain(LOOP_DELIVER_RECORD);
  });

  it('writes over no file that came to stand under a delivery name after it looked: the first file has its name, the second keeps the tool\'s own', async () => {
    const names = loopNames({ config: configOf(filmReady), width: W, height: H });
    const folder = `${folderOf('latecopy')}/film`; const deliver = deliverOf('latecopy');
    const flags = { deliver: true, tier: 'film' };
    const made = await run('latecopy', { go: true, tier: 'film', source: 'view' }, { over: filmReady });
    const loopTo = `${deliver}/${names.loop.name}`; const shotTo = `${deliver}/${names.screenshot.name}`;

    // Both copies are proven. The loop takes its name. Under the screenshot's a file of another hand stands by then.
    const refusal = await refusalOf(run('latecopy', flags, { over: filmReady, copier: lateFile((to) => to.endsWith(`.png${PART}`)) }));
    expect(refusal?.message).toBe(`loop --deliver stops: a file came to stand at ${shotTo} after this run looked there: it is not written over and not removed, and the portfolio screenshot did not take its name. Under its name by this run, proven: ${loopTo}. Proven, and still under the tool's own name: ${shotTo}${PART} stays where it lies, for this tool removes nothing after a copy that went wrong: move it away yourself, then run again. No record was written.`);
    expect(listOf(deliver)).toEqual([names.loop.name, names.screenshot.name, `${names.screenshot.name}${PART}`].sort());
    expect(shaOf(loopTo)).toBe(made.loop.sha256);
    expect(readFileSync(rootPath(shotTo), 'utf8')).toBe(OTHER);
    expect(shaOf(`${shotTo}${PART}`)).toBe(made.screenshot.sha256);
    expect(listOf(folder)).not.toContain(LOOP_DELIVER_RECORD);
    // The next --deliver names the file of another hand, copies nothing and touches nothing.
    await expect(run('latecopy', flags, { over: filmReady })).rejects.toThrow(/loop --deliver stops: a file lies at .* that is not the portfolio screenshot \(the copy is \d+ bytes long and its source \d+\)\..*Nothing was copied\./);
    expect(readFileSync(rootPath(shotTo), 'utf8')).toBe(OTHER);
    // The file of another hand moved away: the tool's own name is still named and still untouched.
    rmSync(rootPath(shotTo));
    await expect(run('latecopy', flags, { over: filmReady })).rejects.toThrow(`loop --deliver stops: ${shotTo}${PART} lies there from a run that did not end: this tool writes over none of it and removes none of it. Move that file away yourself, then run again. Nothing was copied.`);
    expect(shaOf(`${shotTo}${PART}`)).toBe(made.screenshot.sha256);
    // That one moved away too: the loop stood there already and is its source; the screenshot is copied; the record is written.
    rmSync(rootPath(`${shotTo}${PART}`));
    const done = await run('latecopy', flags, { over: filmReady });
    expect(done.copies.map((copy) => copy.written)).toEqual([false, true]);
    expect(listOf(deliver)).toEqual([names.loop.name, names.screenshot.name].sort());
    expect([shaOf(loopTo), shaOf(shotTo)]).toEqual([made.loop.sha256, made.screenshot.sha256]);
    expect(listOf(folder)).toContain(LOOP_DELIVER_RECORD);
  });

  it('reads the file under its delivery name before it takes its own name off: a file that is not its source there is refused, both names stand, no record', async () => {
    const names = loopNames({ config: configOf(filmReady), width: W, height: H });
    // At --go: the step leaves the loop under its name with one byte changed. Refused by sha256 before any record.
    const go = `${folderOf('spoilt-go')}/rough`; const goLoop = `${go}/${names.loop.name}`; const chunk = `${go}/chunks/loop.mp4`;
    const taken = [];
    const first = await refusalOf(run('spoilt-go', ROUGH, { nameStep: spoiltStep({ taken }) }));
    expect(first?.message).toBe(`The loop gets no record: the loop at ${goLoop} is not its source ${chunk} after it took its name: the sha256 of the copy is ${shaOf(goLoop)} and its source's ${shaOf(chunk)}. It is NOT proven. The tool's own name was not taken off and no copy is removed: both names stand, ${goLoop} and ${goLoop}${PART}. Proven before the link and not read again since, and still under the tool's own name: ${goLoop}${PART} stays where it lies, for this tool removes nothing after a copy that went wrong: move it away yourself, then run again. No record was written.`);
    expect(taken).toEqual([]);
    expect(listOf(go)).toEqual([names.loop.name, `${names.loop.name}${PART}`, 'chunks', 'frames', VIEW_TAKE].sort());
    expect(shaOf(`${goLoop}${PART}`)).toBe(shaOf(chunk));
    expect(shaOf(goLoop)).not.toBe(shaOf(chunk));

    // At --deliver: the loop is right under its name; the screenshot comes out 7 bytes short under its own. Refused by
    // length: the loop has its name alone, the screenshot stands under both names, and no record of a delivery is written.
    const folder = `${folderOf('spoilt')}/film`; const deliver = deliverOf('spoilt');
    const made = await run('spoilt', { go: true, tier: 'film', source: 'view' }, { over: filmReady });
    const loopTo = `${deliver}/${names.loop.name}`; const shotTo = `${deliver}/${names.screenshot.name}`;
    const off = [];
    const second = await refusalOf(run('spoilt', { deliver: true, tier: 'film' }, { over: filmReady, nameStep: spoiltStep({ taken: off, short: true, only: (to) => to.endsWith('.png') }) }));
    expect(second?.message).toBe(`loop --deliver stops: the portfolio screenshot at ${shotTo} is not its source ${made.screenshot.file} after it took its name: the copy is ${made.screenshot.bytes - 7} bytes long and its source ${made.screenshot.bytes}. It is NOT proven. The tool's own name was not taken off and no copy is removed: both names stand, ${shotTo} and ${shotTo}${PART}. Under its name by this run, proven: ${loopTo}. Proven before the link and not read again since, and still under the tool's own name: ${shotTo}${PART} stays where it lies, for this tool removes nothing after a copy that went wrong: move it away yourself, then run again. No record was written.`);
    expect(off).toEqual([rootPath(`${loopTo}${PART}`)]);
    expect(listOf(deliver)).toEqual([names.loop.name, names.screenshot.name, `${names.screenshot.name}${PART}`].sort());
    expect(shaOf(loopTo)).toBe(made.loop.sha256);
    expect(shaOf(`${shotTo}${PART}`)).toBe(made.screenshot.sha256);
    expect(readFileSync(rootPath(shotTo)).length).toBe(made.screenshot.bytes - 7);
    expect(listOf(folder)).not.toContain(LOOP_DELIVER_RECORD);
  });

  it('where its own name cannot be taken off: says so, does nothing further and writes no record', async () => {
    const names = loopNames({ config: configOf(filmReady), width: W, height: H });
    const folder = `${folderOf('stuck')}/film`; const deliver = deliverOf('stuck');
    const made = await run('stuck', { go: true, tier: 'film', source: 'view' }, { over: filmReady });
    const loopTo = `${deliver}/${names.loop.name}`; const shotTo = `${deliver}/${names.screenshot.name}`;
    const taken = [];
    const refusal = await refusalOf(run('stuck', { deliver: true, tier: 'film' }, { over: filmReady, nameStep: stuckStep({ taken }) }));
    expect(refusal?.message).toBe(`loop --deliver stops: the portfolio loop stands under its name ${loopTo}, but the tool's own name ${loopTo}${PART} could not be taken off it (EPERM): the same file stands under both names. Nothing further was done, and no record was written.`);
    // The loop under both names, both its source; the screenshot never took its name and was never asked to lose its own.
    expect(taken).toEqual([rootPath(`${loopTo}${PART}`)]);
    expect(listOf(deliver)).toEqual([names.loop.name, `${names.loop.name}${PART}`, `${names.screenshot.name}${PART}`].sort());
    expect([shaOf(loopTo), shaOf(`${loopTo}${PART}`), shaOf(`${shotTo}${PART}`)]).toEqual([made.loop.sha256, made.loop.sha256, made.screenshot.sha256]);
    expect(listOf(folder)).not.toContain(LOOP_DELIVER_RECORD);
  });

  it('where the system refuses the link for another reason than a file standing there: names the name and the code, leaves the proven files, removes no copy and writes no record', async () => {
    const names = loopNames({ config: configOf(filmReady), width: W, height: H });
    // At --deliver: both copies are proven and neither takes its name.
    const folder = `${folderOf('nolink')}/film`; const deliver = deliverOf('nolink');
    const made = await run('nolink', { go: true, tier: 'film', source: 'view' }, { over: filmReady });
    const loopTo = `${deliver}/${names.loop.name}`; const shotTo = `${deliver}/${names.screenshot.name}`;
    const taken = [];
    const refusal = await refusalOf(run('nolink', { deliver: true, tier: 'film' }, { over: filmReady, nameStep: refusedStep({ taken, code: 'ENOTSUP' }) }));
    expect(refusal?.message).toBe(`loop --deliver stops: ${loopTo}${PART} could not take its name ${loopTo}: the system refused the hard link with the code ENOTSUP. No copy went wrong, and none was removed. Proven by length and sha256, and still under the tool's own names: ${loopTo}${PART} and ${shotTo}${PART}. Move those files away yourself before another run. In a folder that takes no hard links another run ends the same way, so ${deliver}/ has to be a folder that takes them. No record was written.`);
    expect(taken).toEqual([]);
    expect(listOf(deliver)).toEqual([`${names.loop.name}${PART}`, `${names.screenshot.name}${PART}`].sort());
    expect([shaOf(`${loopTo}${PART}`), shaOf(`${shotTo}${PART}`)]).toEqual([made.loop.sha256, made.screenshot.sha256]);
    expect(listOf(folder)).not.toContain(LOOP_DELIVER_RECORD);

    // At --go: the proven copy of the chunk keeps the tool's own name in the working folder, and neither record is written.
    const go = `${folderOf('nolink-go')}/rough`; const goLoop = `${go}/${names.loop.name}`;
    const off = [];
    const second = await refusalOf(run('nolink-go', ROUGH, { nameStep: refusedStep({ taken: off, code: 'EPERM' }) }));
    expect(second?.message).toBe(`The loop gets no record: ${goLoop}${PART} could not take its name ${goLoop}: the system refused the hard link with the code EPERM. No copy went wrong, and none was removed. Proven by length and sha256, and still under the tool's own name: ${goLoop}${PART}. Move that file away yourself before another run. In a folder that takes no hard links another run ends the same way, so ${go}/ has to be a folder that takes them. No record was written.`);
    expect(off).toEqual([]);
    expect(listOf(go)).toEqual([`${names.loop.name}${PART}`, 'chunks', 'frames', VIEW_TAKE].sort());
    expect(shaOf(`${goLoop}${PART}`)).toBe(shaOf(`${go}/chunks/loop.mp4`));

    // Where the first file took its name and the second is refused: the first is named as standing, the second stays as it lies.
    const part = deliverOf('nolink-one'); const made2 = await run('nolink-one', { go: true, tier: 'film', source: 'view' }, { over: filmReady });
    const one = [];
    const third = await refusalOf(run('nolink-one', { deliver: true, tier: 'film' }, { over: filmReady, nameStep: refusedStep({ taken: one, code: 'ENOTSUP', only: (to) => to.endsWith('.png') }) }));
    expect(third?.message).toBe(`loop --deliver stops: ${part}/${names.screenshot.name}${PART} could not take its name ${part}/${names.screenshot.name}: the system refused the hard link with the code ENOTSUP. No copy went wrong, and none was removed. Under its name by this run, proven: ${part}/${names.loop.name}. Proven by length and sha256, and still under the tool's own name: ${part}/${names.screenshot.name}${PART}. Move that file away yourself before another run. In a folder that takes no hard links another run ends the same way, so ${part}/ has to be a folder that takes them. No record was written.`);
    expect(one.map((name) => name.slice(name.lastIndexOf('/') + 1))).toEqual([`${names.loop.name}${PART}`]);
    expect(listOf(part)).toEqual([names.loop.name, `${names.screenshot.name}${PART}`].sort());
    expect([shaOf(`${part}/${names.loop.name}`), shaOf(`${part}/${names.screenshot.name}${PART}`)]).toEqual([made2.loop.sha256, made2.screenshot.sha256]);
    expect(listOf(`${folderOf('nolink-one')}/film`)).not.toContain(LOOP_DELIVER_RECORD);
  });

  it('refuses a file that stood under its delivery name, was its source at the first look and is not at the second: it stays where it lies, and no record is written', async () => {
    const names = loopNames({ config: configOf(filmReady), width: W, height: H });
    const folder = `${folderOf('turned')}/film`; const deliver = deliverOf('turned');
    const made = await run('turned', { go: true, tier: 'film', source: 'view' }, { over: filmReady });
    const loopTo = `${deliver}/${names.loop.name}`; const shotTo = `${deliver}/${names.screenshot.name}`;
    // The loop stands under its delivery name before the run and is its source; the screenshot does not stand there yet.
    mkdirSync(rootPath(deliver), { recursive: true });
    copyFileSync(rootPath(made.loop.file), rootPath(loopTo));
    expect(shaOf(loopTo)).toBe(made.loop.sha256);
    // A copier handed in by the test: it copies as the system does, and while it does another hand changes one byte of the loop that stood there.
    const asked = [];
    const turning = (from, to) => { asked.push(to); copyFileSync(from, to, constants.COPYFILE_EXCL); const bytes = readFileSync(rootPath(loopTo)); bytes[bytes.length - 1] ^= 1; writeFileSync(rootPath(loopTo), bytes); };
    const refusal = await refusalOf(run('turned', { deliver: true, tier: 'film' }, { over: filmReady, copier: turning }));
    const changed = shaOf(loopTo);
    expect(changed).not.toBe(made.loop.sha256);
    expect(refusal?.message).toBe(`loop --deliver stops: the portfolio loop at ${loopTo} is not its source ${made.loop.file}: the sha256 of the copy is ${changed} and its source's ${made.loop.sha256}. It stays where it lies, for this tool removes no file there and of names takes off its own ${PART} name alone; it is NOT proven, and no record of it was written.`);
    // One copy was asked of the copier, the screenshot's, and the loop that stood there was not copied again.
    expect(asked).toEqual([rootPath(`${shotTo}${PART}`)]);
    // The changed file stays where it lies, as long as it was; the screenshot stands under its name and is its source; no name of the tool's own is left.
    expect(listOf(deliver)).toEqual([names.loop.name, names.screenshot.name].sort());
    expect(readFileSync(rootPath(loopTo)).length).toBe(made.loop.bytes);
    expect(shaOf(shotTo)).toBe(made.screenshot.sha256);
    expect(listOf(folder)).not.toContain(LOOP_DELIVER_RECORD);
  });
});
