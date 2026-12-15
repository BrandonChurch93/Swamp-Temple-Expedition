// render:local, stage 3 (the lead's rulings of Dec 14, 2026, 3:00 PM MT): the two cuts joined from the same chunks, the
// copy into deliver/ as a step of its own, the kept films and the flag that removes them, and npm run render:reference.
// On stand-ins and small frames made by code: no browser is started and nothing of the film is drawn.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { joinedCovers, proofFrames } from '../../tools/lib/film-core.mjs';
import { fileFrames, streamKinds } from '../../tools/lib/film-run.mjs';
import { encodePng } from '../../tools/lib/png.mjs';
import { DELIVER_FOLDER, DELIVER_RECORD, KEPT, KEPT_FILMS, KEPT_TOO, LIST_NAME, PROMPT_NOT_GIVEN, REFERENCE, REFERENCE_KIND, SOFTWARE_REFERENCE_WORDS, WITH_PROMPT, copyFault, cutsOf, delayedSoundArgs, deliveryNames, listRow, listRows, openingOf, pathFault, reckon, referenceFault, referenceRecord, referenceRecordPath, samePicture, soundDelaySamples, stepOf, waitsWords, withPromptPlan } from '../../tools/lib/render-local-core.mjs';
import { cleanFilmsStep, deliverStep, pictureSha256 } from '../../tools/lib/render-local-cuts.mjs';
import { standingFilm } from '../../tools/lib/render-local-cuts.mjs';
import { REFERENCE_STILL, placeFault, runReference } from '../../tools/lib/render-local-reference.mjs';
import { runLocal } from '../../tools/render-local.mjs';

const W = 96; const H = 54;
const sha = (data) => createHash('sha256').update(data).digest('hex');
const shaOf = (path) => sha(readFileSync(rootPath(path)));
const COMMIT = '1'.repeat(40);
const APPLE = { renderer: 'ANGLE (Apple, ANGLE Metal Renderer: Apple M4 Pro, Unspecified Version)', vendor: 'Google Inc. (Apple)', version: 'WebGL 2.0 (OpenGL ES 3.0 Chromium)' };
const SWIFT = { renderer: 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)', vendor: 'Google Inc. (Google)', version: 'WebGL 2.0 (OpenGL ES 3.0 Chromium)' };
const TEXT = 'Build me a walk through a swamp temple.';

// The repository's config with a stand-in laid over: a small film format, the quality and the sound named, the prompt text in.
const configOf = (over = () => {}) => {
  const config = structuredClone(readConfig());
  config.formats.film = { width: W, height: H };
  config.tools.film.quality = 12;
  config.tools.film.sound = { encoder: 'aac', bitrate: '96k' };
  config.film.promptText = TEXT;
  over(config);
  return config;
};

const COLOURS = [[200, 40, 30], [220, 120, 30], [60, 160, 40], [150, 170, 40], [120, 70, 30], [40, 120, 60]];
const pixelOf = (shot, frame) => (x, y) => COLOURS[(Math.floor(x / 16) + shot) % COLOURS.length].map((v) => Math.max(0, v - frame * 3 + Math.floor(y / 2)));
const frameBytes = (shot, frame, shift = [0, 0, 0]) => { const at = pixelOf(shot, frame); return encodePng(W, H, (x, y) => [...at(x, y).map((v, c) => Math.min(255, v + shift[c])), 255]); };
const stillOf = (index, shift) => frameBytes(0, index % 20, shift);

const SHOTS = [{ id: 's01', bar: 1, first: 0, last: 5, frames: 6 }, { id: 's02', bar: 3, first: 6, last: 9, frames: 4 }, { id: 's03', bar: 5, first: 10, last: 17, frames: 8 }];
// The cut list as cut/CUTLIST.json holds it: the body's shots, and the prompt opening as an entry of its own outside the body.
const listOf = (frames) => ({ promptOpening: { id: 'prompt', cut: 'With Prompt', frames: null }, byFrame: { promptOpening: { frames, longestSeconds: 15 }, shots: SHOTS } });
const BODY_ONLY = { byFrame: { shots: SHOTS } };
const TAKES = { s01: { take: 'takes/a.json' }, s02: { take: 'takes/b.json' }, s03: { take: 'takes/c.json', from: 40 } };
const MACHINE = () => ({ host: 'a machine', platform: 'darwin 24.1.0 arm64', cpus: 12, cpuModel: 'a chip', memoryMb: 24576, node: 'v20.0.0' });

/** A second of a plain tone as a WAV file, made by code: 16-bit, one channel, 48,000 a second. */
function tone(hz) {
  const rate = 48000; const samples = Buffer.alloc(rate * 2);
  for (let i = 0; i < rate; i += 1) samples.writeInt16LE(Math.round(8000 * Math.sin((2 * Math.PI * hz * i) / rate)), i * 2);
  const head = Buffer.alloc(44); head.write('RIFF', 0); head.writeUInt32LE(36 + samples.length, 4); head.write('WAVEfmt ', 8); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22); head.writeUInt32LE(rate, 24); head.writeUInt32LE(rate * 2, 28); head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34); head.write('data', 36); head.writeUInt32LE(samples.length, 40);
  return Buffer.concat([head, samples]);
}

/** A stand-in for the page's side: the opening of the page, the capture module, the drawer of a shot and the drawer of the prompt opening, each counting its calls. */
function standIn({ graphics = APPLE, world = null, loaded = {} } = {}) {
  const calls = { load: 0, open: [], closed: 0, frames: [], evaluated: [], shots: [], openings: [], atOnce: 0, most: 0 };
  const open = async (options) => {
    calls.open.push(options); calls.atOnce += 1; calls.most = Math.max(calls.most, calls.atOnce);
    return {
      page: { evaluate: async (_fn, arg) => { calls.evaluated.push(arg ?? null); return { walker: { head: { p: [0, 1.6, 0] }, hands: { left: { p: [-0.2, 1.2, -0.3] }, right: { p: [0.2, 1.2, -0.3] } } } }; } },
      info: { graphics, world, hashes: { commit: COMMIT } }, loadSeconds: 3.5, browser: { kind: 'a browser', version: 'a browser 1.2' },
      async close() { calls.closed += 1; calls.atOnce -= 1; },
    };
  };
  const capture = {
    standInTake: (config) => ({ preset: 'start', seed: config.seed, inputs: [] }),
    async loadTake(_session, take) { return { preset: take.preset ?? 'start', presetBuilt: true, presetLacks: null, inputs: take.inputs.length, inputsHandled: take.inputs.length, frames: take.frames ?? null, ...loaded }; },
    async drawFrame(_session, index) {
      calls.frames.push(index);
      const png = stillOf(index);
      return { png, sha256: sha(png), seconds: 0.25, pageDrawSeconds: 0.2, handBackSeconds: 0.05, pixelSha256: sha(`pixels ${index}`), width: W, height: H, record: { samples: 4 } };
    },
  };
  const frames = (chunk, shot) => { mkdirSync(rootPath(chunk.framesFolder), { recursive: true }); for (let i = 0; i < chunk.frames; i += 1) writeFileSync(rootPath(chunk.framesFolder, `frame-${String(i).padStart(6, '0')}.png`), frameBytes(shot, i)); };
  const draw = async ({ chunk }) => { calls.shots.push(chunk.id); frames(chunk, Number(chunk.id.slice(1))); };
  const drawOpening = async ({ chunk, text }) => { calls.openings.push({ id: chunk.id, frames: chunk.frames, text }); frames(chunk, 5); };
  const load = async () => { calls.load += 1; return { capture, open }; };
  return { load, draw, drawOpening, calls };
}

describe('the steps of render:local, with the two that stage 3 adds', () => {
  it('are five, one at a time; --deliver and --clean-films take no flag', () => {
    expect(stepOf({ deliver: true })).toBe('deliver');
    expect(stepOf({ 'clean-films': true })).toBe('clean-films');
    expect(() => stepOf({})).toThrow(/one step at a time: --test .*--go .*--clean .*--deliver .*--clean-films .*None was given/);
    expect(() => stepOf({ clean: true, 'clean-films': true })).toThrow(/Given: --clean, --clean-films/);
    expect(() => stepOf({ deliver: true, space: '3' })).toThrow(/--deliver does not take --space: it takes no flag/);
    expect(() => stepOf({ 'clean-films': true, reference: 'a.png' })).toThrow(/--clean-films does not take --reference: it takes no flag/);
    // The clean step still takes no flag: the kept films go by a step of their own, never by a flag of --clean.
    expect(() => stepOf({ clean: true, films: true })).toThrow(/render:local knows no flag --films/);
  });

  it('never write the joined films, their records or the reference into the list the clean step removes by', () => {
    expect(KEPT).toEqual(['film.mp4', 'film.json', 'render-local.json', 'test.json', 'render-local.log']);
    expect(KEPT_FILMS).toEqual(['film.mp4', 'with-prompt.mp4']);
    for (const path of [...KEPT, ...KEPT_TOO, WITH_PROMPT.film, WITH_PROMPT.record, DELIVER_RECORD, REFERENCE.still, REFERENCE.record, 'reference/another.png']) {
      expect(pathFault(path), path).toMatch(/which the clean step never removes/);
      expect(() => listRow('file', path), path).toThrow(/no row is written into the list/);
    }
    for (const path of ['chunks/prompt.mp4', 'join-with-prompt.txt', 'film.resound.mp4', 'with-prompt.resound.mp4']) expect(pathFault(path), path).toBeNull();
  });
});

describe('the prompt opening and the two cuts', () => {
  const draw = async () => {};

  it('is not there where the cut list names none: the run is the body alone, as before', () => {
    expect(openingOf({ cutList: BODY_ONLY, config: configOf(), draw })).toBeNull();
  });

  it('waits on today\'s tree for three things, each named: no count of frames, no text, no drawer', () => {
    const cutList = JSON.parse(readFileSync(rootPath('cut', 'CUTLIST.json'), 'utf8'));
    const opening = openingOf({ cutList, config: readConfig(), draw: null });
    expect(opening).toMatchObject({ id: 'prompt', ready: false, frames: null, text: null, cuts: { withPrompt: 'With Prompt', withoutPrompt: 'Without Prompt' } });
    expect(opening.waits).toHaveLength(3);
    expect(opening.waits[0]).toMatch(/the cut list gives the prompt opening no count of frames \(byFrame\.promptOpening\.frames reads null\)/);
    expect(opening.waits[1]).toMatch(/film\.promptText reads "asked at the rough cut": the text of the opening is Brandon's, and it is not in yet/);
    expect(opening.waits[2]).toMatch(/nothing draws the frames of the prompt opening yet: there is no drawer to name in LOCAL_OPENING_DRAW/);
    expect(waitsWords(opening)).toMatch(/^The With Prompt cut is NOT made: \(1\) .*; \(2\) .*; \(3\) .*\. The body, which is the Without Prompt cut, does not wait for it/);
    expect(readConfig().film.promptText).toBe(PROMPT_NOT_GIVEN);
    expect(readFileSync(rootPath('tools', 'render-local.mjs'), 'utf8')).toMatch(/^const LOCAL_OPENING_DRAW = null;$/m);
  });

  it('is ready where its frames are counted, the text is in and a drawer is named', () => {
    expect(openingOf({ cutList: listOf(5), config: configOf(), draw })).toMatchObject({ id: 'prompt', frames: 5, text: TEXT, ready: true, waits: [] });
    expect(openingOf({ cutList: listOf(5), config: configOf((c) => { c.film.promptText = PROMPT_NOT_GIVEN; }), draw }).waits).toHaveLength(1);
  });

  // The lead's ruling of Dec 14, 2026: the mark of a text not yet given stays the config's own words, and no key is added for it.
  it('takes the text of the config as not given only while it reads exactly the words the config holds today, letter for letter', () => {
    const withText = (text) => openingOf({ cutList: listOf(5), config: configOf((c) => { c.film.promptText = text; }), draw });
    // The mark is the config's own value of today, and nothing else.
    expect(PROMPT_NOT_GIVEN).toBe('asked at the rough cut');
    expect(readConfig().film.promptText).toBe(PROMPT_NOT_GIVEN);
    const waiting = withText(PROMPT_NOT_GIVEN);
    expect(waiting).toMatchObject({ ready: false, text: null });
    expect(waiting.waits).toEqual(['film.promptText reads "asked at the rough cut": the text of the opening is Brandon\'s, and it is not in yet']);
    // Any other words are a text that was given, however near they stand to the mark: the tool reads nothing into them.
    const near = ['Asked at the rough cut', 'asked at the rough cut.', ' asked at the rough cut', 'asked at the rough cut ', 'asked  at the rough cut', 'asked at the rough', 'asked at the rough cut, and answered', 'It was asked at the rough cut', 'ASKED AT THE ROUGH CUT'];
    for (const text of near) expect(withText(text), JSON.stringify(text)).toMatchObject({ ready: true, text, waits: [] });
    // No value at all is no mark: a text that is missing or empty is not in either, and the row says what the key reads.
    for (const none of [undefined, null, '', '   ', 7]) {
      const opening = withText(none);
      expect(opening, JSON.stringify(none ?? null)).toMatchObject({ ready: false, text: null });
      expect(opening.waits).toEqual([`film.promptText reads ${JSON.stringify(none ?? null)}: the text of the opening is Brandon's, and it is not in yet`]);
    }
  });

  it('is refused where the entry cannot be read: its id, its cut, its length', () => {
    const list = (over) => { const made = listOf(5); over(made); return made; };
    expect(() => openingOf({ cutList: list((l) => { l.promptOpening.id = 'a/b'; }), config: configOf(), draw })).toThrow(/has no id a file can carry \(promptOpening\.id reads "a\/b"\)/);
    expect(() => openingOf({ cutList: list((l) => { l.promptOpening.id = 's02'; }), config: configOf(), draw, shots: SHOTS })).toThrow(/the prompt opening and a shot of the body carry the same id, s02/);
    expect(() => openingOf({ cutList: list((l) => { l.promptOpening.cut = 'Directors'; }), config: configOf(), draw })).toThrow(/gives the prompt opening to the cut "Directors", and film\.cuts names "With Prompt" and "Without Prompt"/);
    expect(() => openingOf({ cutList: listOf(5), config: configOf((c) => { c.film.cuts = ['With Prompt']; }), draw })).toThrow(/film\.cuts of the config does not name two cuts \(it reads \["With Prompt"\]\)/);
    // kit/01-BRIEF.md: "The prompt opening is at most `film.maxSeconds` minus `film.bodySeconds` seconds long."
    const film = readConfig().film; const most = (film.maxSeconds - film.bodySeconds) * film.fps;
    expect(openingOf({ cutList: listOf(most), config: configOf(), draw }).ready).toBe(true);
    expect(() => openingOf({ cutList: listOf(most + 1), config: configOf(), draw })).toThrow(new RegExp(`the prompt opening holds ${most + 1} frames.*at most film\\.maxSeconds less film\\.bodySeconds, ${film.maxSeconds - film.bodySeconds} seconds, long`));
    expect(cutsOf({ config: configOf(), withPrompt: 'With Prompt' })).toEqual({ withPrompt: 'With Prompt', withoutPrompt: 'Without Prompt' });
  });

  it('joins the With Prompt cut from the opening and the very chunks of the body, each moved on by the opening\'s frames', () => {
    const body = [{ id: 's01', index: 0, first: 0, last: 5, frames: 6, file: 'a.mp4', key: 'ka' }, { id: 's02', index: 1, first: 6, last: 9, frames: 4, file: 'b.mp4', key: 'kb' }];
    const plan = withPromptPlan({ opening: { id: 'prompt', frames: 5, file: 'p.mp4', key: 'kp' }, body });
    expect(plan.map((c) => [c.id, c.index, c.first, c.last, c.file, c.key])).toEqual([['prompt', 0, 0, 4, 'p.mp4', 'kp'], ['s01', 1, 5, 10, 'a.mp4', 'ka'], ['s02', 2, 11, 14, 'b.mp4', 'kb']]);
    expect(body[0].first).toBe(0);
    expect(samePicture({ record: { commit: COMMIT, chunks: [{ id: 's01', key: 'ka' }, { id: 's02', key: 'kb' }] }, plan: body, commit: COMMIT })).toBe(true);
    expect(samePicture({ record: { commit: COMMIT, chunks: [{ id: 's01', key: 'ka' }, { id: 's02', key: 'other' }] }, plan: body, commit: COMMIT })).toBe(false);
    expect(samePicture({ record: { commit: '2'.repeat(40), chunks: [{ id: 's01', key: 'ka' }, { id: 's02', key: 'kb' }] }, plan: body, commit: COMMIT })).toBe(false);
    expect(samePicture({ record: null, plan: body, commit: COMMIT })).toBe(false);
  });

  it('moves the body\'s sound on by the opening\'s length in whole samples, so that it starts on frame 0 of the body', () => {
    expect(soundDelaySamples({ frames: 5, fps: 30, rate: 48000 })).toBe(8000);
    expect(soundDelaySamples({ frames: 450, fps: 30, rate: 44100 })).toBe(661500);
    expect(() => soundDelaySamples({ frames: 1, fps: 30, rate: 44101 })).toThrow(/no whole count: the body's sound would not start on frame 0 of the body exactly/);
    const args = ['-i', 'list', '-i', 'sound.wav', '-map', '0:v:0', '-map', '1:a:0', '-c:a', 'aac', '-b:a', '96k', '-c:v', 'copy', 'out.mp4'];
    const moved = delayedSoundArgs(args, 8000);
    expect(moved).toEqual(['-i', 'list', '-i', 'sound.wav', '-map', '0:v:0', '-map', '1:a:0', '-af', 'adelay=delays=8000S:all=1', '-c:a', 'aac', '-b:a', '96k', '-c:v', 'copy', 'out.mp4']);
    // The picture is copied as ever: nothing of it is encoded for the second cut.
    expect(moved.slice(moved.indexOf('-c:v'), moved.indexOf('-c:v') + 2)).toEqual(['-c:v', 'copy']);
    expect(() => delayedSoundArgs(['-an', '-c:v', 'copy'], 8000)).toThrow(/carries no sound to move on/);
  });

  it('reckons the space of two joined films where the With Prompt cut is joined, and of one as before', () => {
    const settings = { width: 3840, height: 2160, processes: 1 };
    const chunks = [{ frames: 100, reused: true }, { frames: 60, reused: true }];
    const measured = [{ frames: 100, bytes: 5_000_000 }];
    const one = reckon({ chunks, settings, measured, soundBytes: 1000 });
    const two = reckon({ chunks, settings, measured, soundBytes: 1000, films: 2 });
    expect(one).toMatchObject({ films: 1, chunkBytes: 8_000_000, filmBytes: 8_001_000, sumBytes: 16_001_000 });
    expect(two).toMatchObject({ films: 2, chunkBytes: 8_000_000, filmBytes: 8_001_000, sumBytes: 24_002_000 });
    expect(two.words).toMatch(/the joined film in its two cuts/);
    expect(one.words).not.toMatch(/two cuts/);
  });
});

describe('the delivery names', () => {
  const cuts = { withPrompt: 'With Prompt', withoutPrompt: 'Without Prompt' };

  it('come from export.files of the config, with <Res> written as the film\'s size', () => {
    const config = readConfig();
    const names = deliveryNames({ config, cuts: cutsOf({ config, withPrompt: 'With Prompt' }), width: config.formats.film.width, height: config.formats.film.height });
    expect(names.withPrompt).toEqual({ key: 'withPrompt', pattern: config.export.files.withPrompt, name: 'Swamp Temple Expedition - With Prompt - 3840x2160.mp4' });
    expect(names.withoutPrompt).toEqual({ key: 'withoutPrompt', pattern: config.export.files.withoutPrompt, name: 'Swamp Temple Expedition - Without Prompt - 3840x2160.mp4' });
    // No name of a film stands in the code: the tool and its libraries hold neither the title nor a size.
    for (const file of ['tools/render-local.mjs', 'tools/lib/render-local-core.mjs', 'tools/lib/render-local-cuts.mjs']) expect(readFileSync(rootPath(file), 'utf8'), file).not.toMatch(/Swamp Temple Expedition - |3840x2160\.mp4/);
  });

  it('are refused in words that quote the row, where a key is missing or its row leaves a doubt', () => {
    const of = (over) => () => deliveryNames({ config: configOf(over), cuts, width: W, height: H });
    expect(of((c) => { delete c.export.files.withPrompt; })).toThrow(/the config names no file for the With Prompt cut: export\.files\.withPrompt reads null/);
    expect(of((c) => { delete c.export.files; })).toThrow(/the config holds no delivery names \(export\.files\)/);
    expect(of((c) => { c.export.files.withoutPrompt = c.export.files.withPrompt; })).toThrow(/export\.files\.withoutPrompt reads "Swamp Temple Expedition - With Prompt - <Res>\.mp4", and the cut is named "Without Prompt".*which row is right is not the code's to say/);
    expect(of((c) => { c.export.files.withPrompt = 'Swamp Temple Expedition - With Prompt - <Res> - <NN>.mp4'; })).toThrow(/export\.files\.withPrompt reads ".*<NN>\.mp4": the delivery name of a cut holds one blank, <Res>/);
    expect(of((c) => { c.export.files.withPrompt = 'films/Swamp Temple Expedition - With Prompt - <Res>.mp4'; })).toThrow(/names no folder/);
    expect(() => deliveryNames({ config: configOf(), cuts, width: null, height: H })).toThrow(/the size of the film is not known/);
  });

  it('prove a copy by its length and its sha256, naming both sides', () => {
    const source = { bytes: 10, sha256: 'a'.repeat(64) };
    expect(copyFault({ source, copy: { bytes: 10, sha256: 'a'.repeat(64) } })).toBeNull();
    expect(copyFault({ source, copy: null })).toBe('no copy lies there');
    expect(copyFault({ source, copy: { bytes: 9, sha256: 'a'.repeat(64) } })).toBe('the copy is 9 bytes long and its source 10');
    expect(copyFault({ source, copy: { bytes: 10, sha256: 'b'.repeat(64) } })).toBe(`the sha256 of the copy is ${'b'.repeat(64)} and its source's ${'a'.repeat(64)}`);
  });

  it('lie under deliver/, the folder the kit names for the films', () => {
    expect(DELIVER_FOLDER).toBe('deliver');
    expect(readConfig().tools.keep.folders).toContain(DELIVER_FOLDER);
    expect(readFileSync(rootPath('.gitignore'), 'utf8')).toMatch(/^deliver\/\*\.mp4$/m);
  });
});

describe('a run of render:local in two cuts, on stand-ins', () => {
  mkdirSync(rootPath('out', 'work', 'tests'), { recursive: true });
  const scratch = mkdtempSync(rootPath('out', 'work', 'tests', 'render-local-cuts-'));
  const id = basename(scratch);
  afterAll(() => rmSync(scratch, { recursive: true, force: true }));
  const folderOf = (name) => `out/work/tests/${id}/${name}`;
  const there = (path) => existsSync(rootPath(path));
  const json = (path) => JSON.parse(readFileSync(rootPath(path), 'utf8'));
  const run = (name, flags, { config = configOf(), page = standIn(), said = [], cutList = listOf(5), ...more } = {}) => runLocal({
    flags, config, folder: folderOf(name), deliverFolder: `${folderOf(name)}-deliver`, load: page.load, draw: page.draw, drawOpening: page.drawOpening, code: { commit: COMMIT, changed: false }, cutList,
    readJson: (path) => { if (path === 'takes.json') return TAKES; throw new Error(`${path} is not there`); },
    sha256OfTake: (path) => sha(path), freeGb: () => 500, when: () => 'Dec 14, 2026, 3:30 PM MT', machine: MACHINE, say: (line) => said.push(line), ...more,
  }).then((done) => ({ ...done, page, said }));
  const soundOf = (name, hz) => { mkdirSync(rootPath(folderOf('sounds')), { recursive: true }); const path = `${folderOf('sounds')}/${name}.wav`; writeFileSync(rootPath(path), tone(hz)); return path; };
  const GO = { go: true, space: '0.01', takes: 'takes.json' };
  const settings = { width: W, height: H, file: { colour: { space: 'bt709', range: 'tv' } } };
  const readSettings = () => { const film = json(`${folderOf('two')}/film.json`); return { ...settings, file: { colour: { space: film.stream.color_space, range: film.stream.color_range } } }; };
  const CHUNKS = ['prompt', 's01', 's02', 's03'];

  describe('the whole film with its opening, and the runs after it', () => {
    const folder = folderOf('two');
    const deliver = `${folder}-deliver`;
    const chunkFiles = () => Object.fromEntries(CHUNKS.map((chunk) => [chunk, { sha256: shaOf(`${folder}/chunks/${chunk}.mp4`), mtimeMs: statSync(rootPath(folder, 'chunks', `${chunk}.mp4`)).mtimeMs }]));
    let first; let sound; let chunksBefore;
    beforeAll(async () => { sound = soundOf('mix', 440); first = await run('two', { ...GO, sound }); chunksBefore = chunkFiles(); });

    it('draws every shot once and the opening once, one page at a time, and ends with code 0', () => {
      expect(first.code).toBe(0);
      expect(first.page.calls.shots).toEqual(['s01', 's02', 's03']);
      expect(first.page.calls.openings).toEqual([{ id: 'prompt', frames: 5, text: TEXT }]);
      expect(first.page.calls.open).toHaveLength(2);
      expect(first.page.calls).toMatchObject({ closed: 2, most: 1, atOnce: 0 });
      // The frames of every chunk, the opening's too, are gone once it is encoded.
      expect(there(`${folder}/frames/prompt`)).toBe(false);
      expect(there(`${folder}/frames/s01`)).toBe(false);
    });

    it('joins two films from the same chunks: the body is the Without Prompt cut, and the With Prompt cut is the opening and then the body', () => {
      const body = json(`${folder}/film.json`); const withPrompt = json(`${folder}/with-prompt.json`);
      expect(body).toMatchObject({ file: `${folder}/film.mp4`, frames: 18, commit: COMMIT, proof: { pass: true, against: 'its chunks' } });
      expect(withPrompt).toMatchObject({ cut: 'With Prompt', file: `${folder}/with-prompt.mp4`, frames: 23, commit: COMMIT, proof: { pass: true, against: 'its chunks' }, opening: { id: 'prompt', frames: 5 } });
      expect(withPrompt.sha256).toBe(shaOf(`${folder}/with-prompt.mp4`));
      expect(withPrompt.bytes).toBe(statSync(rootPath(folder, 'with-prompt.mp4')).size);
      expect(withPrompt.chunks.map((c) => c.id)).toEqual(CHUNKS);
      // The very chunks of the body, by id and key.
      expect(withPrompt.chunks.slice(1)).toEqual(body.chunks.map((c) => ({ id: c.id, key: c.key })));
      for (const film of ['film.mp4', 'with-prompt.mp4']) expect(streamKinds(`${folder}/${film}`)).toEqual([{ kind: 'video', codec: 'h264' }, { kind: 'audio', codec: 'aac' }]);
      expect(first.record.cuts).toMatchObject({ withoutPrompt: { cut: 'Without Prompt', file: `${folder}/film.mp4`, frames: 18 }, withPrompt: { cut: 'With Prompt', made: true, file: `${folder}/with-prompt.mp4`, frames: 23, opening: { drawn: true }, soundMovedOnSamples: 8000 } });
      expect(json(`${folder}/render-local.json`).film).toEqual(JSON.parse(JSON.stringify(first.record)));
    });

    it('holds in the proof of each cut\'s record the step and each chunk\'s id and count of frames; in the With Prompt cut the rows after the opening are the body\'s own, by id and by count (the lead\'s ruling FC-26, points 2 and 3)', () => {
      const body = json(`${folder}/film.json`); const withPrompt = json(`${folder}/with-prompt.json`);
      const step = configOf().tools.film.proof.everyFrames;
      expect([body.proof.every, withPrompt.proof.every]).toEqual([step, step]);
      expect(body.proof.chunks).toEqual([{ id: 's01', frames: 6 }, { id: 's02', frames: 4 }, { id: 's03', frames: 8 }]);
      expect(withPrompt.proof.chunks[0]).toEqual({ id: 'prompt', frames: 5 });
      // Point 3c: the rows after the opening carry the same ids and the same counts as the body's record.
      expect(withPrompt.proof.chunks.slice(1)).toEqual(body.proof.chunks);
      for (const record of [body, withPrompt]) {
        // Point 3a: the ids of proof.chunks are the ids of the record's own chunk rows, in the same order.
        expect(record.proof.chunks.map((row) => row.id)).toEqual(record.chunks.map((row) => row.id));
        // Point 3b: the counts add up to the film's count, and what the step names over them to the proof's own count.
        expect(record.proof.chunks.reduce((sum, row) => sum + row.frames, 0)).toBe(record.frames);
        expect(record.proof.chunks.reduce((sum, row) => sum + proofFrames(row.frames, step).length, 0)).toBe(record.proof.frames);
        expect(joinedCovers({ record, every: step })).toEqual({ covers: true, why: null });
      }
      // The With Prompt cut's own chunk rows are as they were: an id and a key.
      for (const row of withPrompt.chunks) expect(Object.keys(row)).toEqual(['id', 'key']);
    });

    it('holds the same film in both: every frame of the body is, pixel for pixel, the frame of the With Prompt cut five frames on', () => {
      const s = readSettings();
      const all = Array.from({ length: 18 }, (_, i) => i);
      const body = fileFrames(`${folder}/film.mp4`, s, all);
      const withPrompt = fileFrames(`${folder}/with-prompt.mp4`, s, all.map((i) => i + 5));
      for (const i of all) expect(Buffer.compare(body[i], withPrompt[i]), `frame ${i}`).toBe(0);
      // And the opening of it is the opening's chunk.
      const opening = fileFrames(`${folder}/chunks/prompt.mp4`, s, [0, 1, 2, 3, 4]);
      const head = fileFrames(`${folder}/with-prompt.mp4`, s, [0, 1, 2, 3, 4]);
      for (let i = 0; i < 5; i += 1) expect(Buffer.compare(opening[i], head[i]), `opening frame ${i}`).toBe(0);
    });

    it('gives each cut its sound at the join: the same sound, in the With Prompt cut moved on to frame 0 of the body, the opening silent', () => {
      const withPrompt = json(`${folder}/with-prompt.json`);
      expect(withPrompt.sound).toMatchObject({ movedOnSamples: 8000, movedOnSeconds: 8000 / 48000, from: { file: sound, rate: 48000, sha256: shaOf(sound) } });
      const { beforePeakDb, afterPeakDb } = withPrompt.sound.measured;
      // The tone is 8000 of 32768, about -12 dB; before the point it was moved on to there is nothing, or the little an encoder with loss rings.
      expect(afterPeakDb).toBeGreaterThan(-16);
      expect(beforePeakDb === null || beforePeakDb < afterPeakDb - 20).toBe(true);
      expect(first.record.sound).toEqual({ file: sound, bytes: statSync(rootPath(sound)).size, sha256: shaOf(sound) });
      // No chunk carries sound: it is added at the join alone.
      for (const chunk of CHUNKS) expect(streamKinds(`${folder}/chunks/${chunk}.mp4`)).toEqual([{ kind: 'video', codec: 'h264' }]);
    });

    it('writes the opening\'s chunk and the second join\'s list into the list of the clean step, and never a joined film or its record', () => {
      const rows = listRows(readFileSync(rootPath(folder, LIST_NAME), 'utf8')).map((row) => `${row.kind} ${row.path}`);
      for (const row of ['folder frames/prompt', 'file chunks/prompt.mp4', 'file chunks/prompt.json', 'file join-with-prompt.txt', 'file join.txt']) expect(rows).toContain(row);
      for (const path of ['film.mp4', 'film.json', 'with-prompt.mp4', 'with-prompt.json']) expect(rows).not.toContain(`file ${path}`);
    });

    it('draws nothing, encodes nothing and opens no page on a second run', async () => {
      const again = await run('two', { ...GO, sound });
      expect(again.page.calls).toMatchObject({ load: 0, open: [], shots: [], openings: [] });
      expect(again).toMatchObject({ code: 0, drawn: [], reused: ['s01', 's02', 's03'] });
      expect(again.record.cuts.withPrompt).toMatchObject({ made: true, opening: { drawn: false } });
      expect(chunkFiles()).toEqual(chunksBefore);
    });

    it('draws no frame and encodes no chunk again where the sound has changed: both joins are made again, of the same picture', async () => {
      const picture = { body: pictureSha256(`${folder}/film.mp4`), withPrompt: pictureSha256(`${folder}/with-prompt.mp4`) };
      const was = { body: shaOf(`${folder}/film.mp4`), withPrompt: shaOf(`${folder}/with-prompt.mp4`) };
      const other = soundOf('mix-2', 660);
      const again = await run('two', { ...GO, sound: other });
      expect(again.page.calls).toMatchObject({ load: 0, shots: [], openings: [] });
      expect(chunkFiles()).toEqual(chunksBefore);
      expect(shaOf(`${folder}/film.mp4`)).not.toBe(was.body);
      expect(shaOf(`${folder}/with-prompt.mp4`)).not.toBe(was.withPrompt);
      expect(pictureSha256(`${folder}/film.mp4`)).toBe(picture.body);
      expect(pictureSha256(`${folder}/with-prompt.mp4`)).toBe(picture.withPrompt);
      expect(json(`${folder}/with-prompt.json`).sound.from).toMatchObject({ file: other, sha256: shaOf(other) });
    });

    it('draws the opening again, and nothing else, where the text has changed', async () => {
      const again = await run('two', { ...GO, sound }, { config: configOf((c) => { c.film.promptText = 'Another text.'; }) });
      expect(again.page.calls.openings).toEqual([{ id: 'prompt', frames: 5, text: 'Another text.' }]);
      expect(again.page.calls.shots).toEqual([]);
      const now = chunkFiles();
      for (const shot of ['s01', 's02', 's03']) expect(now[shot]).toEqual(chunksBefore[shot]);
      // Back to the first text for the tests below: the opening is drawn once more, the body never.
      const back = await run('two', { ...GO, sound });
      expect(back.page.calls.shots).toEqual([]);
      expect(back.code).toBe(0);
    });

    describe('the copy into deliver/, a step of its own', () => {
      const names = { withPrompt: `Swamp Temple Expedition - With Prompt - ${W}x${H}.mp4`, withoutPrompt: `Swamp Temple Expedition - Without Prompt - ${W}x${H}.mp4` };
      let done;

      it('is not made by the go step: nothing lies in the delivery folder after the join', () => {
        expect(there(deliver)).toBe(false);
        expect(first.said.join('\n')).toMatch(/The two cuts are copied into deliver\/ under their delivery names with: npm run render:local -- --deliver/);
      });

      it('refuses where the cut list names no opening, where a name cannot be read from the config, and where the disk has no room: nothing is copied', async () => {
        await expect(run('two', { deliver: true }, { cutList: BODY_ONLY })).rejects.toThrow(/^render:local --deliver stops: the cut list names no prompt opening and so no cut that carries it \(promptOpening\.cut of cut\/CUTLIST\.json\).*Nothing was copied\.$/);
        await expect(run('two', { deliver: true }, { config: configOf((c) => { delete c.export.files.withoutPrompt; }) })).rejects.toThrow(/^render:local --deliver stops: the config names no file for the Without Prompt cut: export\.files\.withoutPrompt reads null\. Nothing was copied\.$/);
        await expect(run('two', { deliver: true }, { config: configOf((c) => { c.export.files.withPrompt = 'Swamp Temple Expedition - With Prompt - <Res> <NN>.mp4'; }) })).rejects.toThrow(/export\.files\.withPrompt reads "Swamp Temple Expedition - With Prompt - <Res> <NN>\.mp4": the delivery name of a cut holds one blank, <Res>.*Nothing was copied\.$/);
        const keep = configOf().work.freeDiskGb;
        await expect(run('two', { deliver: true }, { freeGb: () => keep })).rejects.toThrow(new RegExp(`the copies are 0\\.00 GB, and this machine has ${keep}\\.0 GB free, of which ${keep} GB stay free \\(work\\.freeDiskGb\\)\\. Nothing was copied\\.$`));
        await expect(run('two', { deliver: true }, { config: configOf((c) => { c.formats.film = { width: 3840, height: 2160 }; }) })).rejects.toThrow(/the films are 96x54 and 96x54, and the delivery is at formats\.film, 3840x2160/);
        expect(there(deliver)).toBe(false);
        expect(there(`${folder}/${DELIVER_RECORD}`)).toBe(false);
      });

      it('never writes over a file that lies under a delivery name: it stops, names it, and the file stays as it was', async () => {
        mkdirSync(rootPath(deliver), { recursive: true });
        writeFileSync(rootPath(deliver, names.withPrompt), 'someone else\'s film');
        await expect(run('two', { deliver: true })).rejects.toThrow(/a file lies at .*With Prompt - 96x54\.mp4 that is not the With Prompt cut \(the copy is 19 bytes long and its source \d+\)\. render:local never removes and never writes over anything under .*-deliver\/: move that file yourself.*Nothing was copied\.$/);
        expect(readFileSync(rootPath(deliver, names.withPrompt), 'utf8')).toBe('someone else\'s film');
        expect(readdirSync(rootPath(deliver))).toEqual([names.withPrompt]);
        // The one who runs it moves the file away; the test does so here.
        rmSync(rootPath(deliver, names.withPrompt));
      });

      it('copies both cuts under the delivery names of the config and proves each copy by length and sha256 against its source', async () => {
        writeFileSync(rootPath(deliver, 'notes.txt'), 'not the run\'s');
        done = await run('two', { deliver: true });
        expect(done.code).toBe(0);
        expect(readdirSync(rootPath(deliver)).sort()).toEqual([names.withPrompt, names.withoutPrompt, 'notes.txt'].sort());
        for (const [which, source] of [['withPrompt', 'with-prompt.mp4'], ['withoutPrompt', 'film.mp4']]) {
          expect(shaOf(`${deliver}/${names[which]}`)).toBe(shaOf(`${folder}/${source}`));
          expect(statSync(rootPath(deliver, names[which])).size).toBe(statSync(rootPath(folder, source)).size);
        }
        const record = json(`${folder}/${DELIVER_RECORD}`);
        expect(record).toEqual(JSON.parse(JSON.stringify(done.record)));
        expect(record.copies).toMatchObject([
          { cut: 'With Prompt', name: names.withPrompt, from: { config: 'export.files.withPrompt' }, source: `${folder}/with-prompt.mp4`, to: `${deliver}/${names.withPrompt}`, sha256: shaOf(`${folder}/with-prompt.mp4`), written: true },
          { cut: 'Without Prompt', name: names.withoutPrompt, from: { config: 'export.files.withoutPrompt' }, source: `${folder}/film.mp4`, to: `${deliver}/${names.withoutPrompt}`, sha256: shaOf(`${folder}/film.mp4`), written: true },
        ]);
        expect(readFileSync(rootPath(deliver, 'notes.txt'), 'utf8')).toBe('not the run\'s');
        expect(done.said.join('\n')).toMatch(/Nothing under .*-deliver\/ was removed or written over/);
        // The sources stay: the copy removes nothing.
        expect(there(`${folder}/film.mp4`) && there(`${folder}/with-prompt.mp4`)).toBe(true);
      });

      it('writes nothing again where the copies stand and are their sources, and says so', async () => {
        const before = Object.values(names).map((name) => statSync(rootPath(deliver, name)).mtimeMs);
        const again = await run('two', { deliver: true });
        expect(again.record.copies.map((copy) => copy.written)).toEqual([false, false]);
        expect(Object.values(names).map((name) => statSync(rootPath(deliver, name)).mtimeMs)).toEqual(before);
        expect(again.said.join('\n')).toMatch(/it stood there already and is its source, proven by length and sha256/);
      });

      it('gives a copy that is not its source no record, names both sha256, and leaves the copy where it lies', () => {
        const to = `${folder}-deliver-bad`;
        const lies = (path) => (path.includes('-deliver-bad') ? 'f'.repeat(64) : sha(readFileSync(path)));
        expect(() => deliverStep({ config: configOf(), say: () => {}, folder, deliverFolder: to, named: 'With Prompt', freeGb: () => 500, when: () => 'now', fileSha256: lies })).toThrow(new RegExp(`^render:local --deliver stops: the copy of the With Prompt cut at .* is not its source ${folder}/with-prompt\\.mp4: the sha256 of the copy is ${'f'.repeat(64)} and its source's ${shaOf(`${folder}/with-prompt.mp4`)}\\. The copy stays where it lies.*it is NOT proven`));
        expect(there(`${to}/${names.withPrompt}`)).toBe(true);
        // The record of the true copies stands as it was.
        expect(json(`${folder}/${DELIVER_RECORD}`).folder).toBe(deliver);
      });
    });

    describe('the clean step and the kept films', () => {
      let cleaned;
      beforeAll(async () => { cleaned = await run('two', { clean: true }); });

      it('removes the drawn frames and the scratch, and keeps both joined films and every record', () => {
        expect(cleaned.code).toBe(0);
        for (const path of ['chunks/prompt.mp4', 'chunks/s01.mp4', 'join.txt', 'join-with-prompt.txt', 'render-log.txt']) expect(cleaned.removed).toContain(path);
        expect(readdirSync(rootPath(folder)).sort()).toEqual(['deliver.json', 'film.json', 'film.mp4', 'render-local.json', 'render-local.log', 'with-prompt.json', 'with-prompt.mp4']);
      });

      it('lays a changed sound anew on the kept films, the picture copied and proven the same: nothing is opened, drawn or encoded', async () => {
        const picture = { body: pictureSha256(`${folder}/film.mp4`), withPrompt: pictureSha256(`${folder}/with-prompt.mp4`) };
        const s = readSettings(); const all = Array.from({ length: 18 }, (_, i) => i);
        const framesBefore = fileFrames(`${folder}/film.mp4`, s, all);
        const was = { body: shaOf(`${folder}/film.mp4`), withPrompt: shaOf(`${folder}/with-prompt.mp4`) };
        const other = soundOf('mix-3', 880);
        const again = await run('two', { ...GO, sound: other });
        expect(again.page.calls).toMatchObject({ load: 0, open: [], shots: [], openings: [] });
        expect(again).toMatchObject({ code: 0, soundAnew: true, drawn: [], reused: [] });
        expect(again.said.join('\n')).toMatch(/the chunks are gone and the kept film stands, of these very chunks.*Nothing is opened, drawn or encoded of the picture/);
        expect(there(`${folder}/chunks`)).toBe(false);
        expect(shaOf(`${folder}/film.mp4`)).not.toBe(was.body);
        expect(shaOf(`${folder}/with-prompt.mp4`)).not.toBe(was.withPrompt);
        expect(pictureSha256(`${folder}/film.mp4`)).toBe(picture.body);
        expect(pictureSha256(`${folder}/with-prompt.mp4`)).toBe(picture.withPrompt);
        const framesAfter = fileFrames(`${folder}/film.mp4`, s, all);
        for (const i of all) expect(Buffer.compare(framesBefore[i], framesAfter[i]), `frame ${i}`).toBe(0);
        const body = json(`${folder}/film.json`); const withPrompt = json(`${folder}/with-prompt.json`);
        expect(body).toMatchObject({ sha256: shaOf(`${folder}/film.mp4`), frames: 18, soundLaidAnew: { pictureSha256: picture.body, before: { sha256: was.body } }, sound: { movedOnSamples: 0, from: { sha256: shaOf(other) } } });
        expect(withPrompt).toMatchObject({ sha256: shaOf(`${folder}/with-prompt.mp4`), frames: 23, soundLaidAnew: { pictureSha256: picture.withPrompt }, sound: { movedOnSamples: 8000, from: { sha256: shaOf(other) } } });
        for (const film of ['film.mp4', 'with-prompt.mp4']) expect(streamKinds(`${folder}/${film}`)).toEqual([{ kind: 'video', codec: 'h264' }, { kind: 'audio', codec: 'aac' }]);
        // No file is left beside the films.
        expect(readdirSync(rootPath(folder)).filter((name) => name.includes('resound'))).toEqual([]);
      });

      it('keeps the step of the proof and proof.chunks in both records after a sound laid anew: both films still stand at the step of today (the lead\'s ruling FC-33, point 6d)', () => {
        const step = configOf().tools.film.proof.everyFrames;
        const counts = [{ id: 's01', frames: 6 }, { id: 's02', frames: 4 }, { id: 's03', frames: 8 }];
        const body = json(`${folder}/film.json`); const withPrompt = json(`${folder}/with-prompt.json`);
        // These are the records written by the laying of the sound, not the join's.
        expect([typeof body.soundLaidAnew?.pictureSha256, typeof withPrompt.soundLaidAnew?.pictureSha256]).toEqual(['string', 'string']);
        expect(body.proof).toMatchObject({ pass: true, every: step, chunks: counts });
        expect(withPrompt.proof).toMatchObject({ pass: true, every: step, chunks: [{ id: 'prompt', frames: 5 }, ...counts] });
        expect([body.proof.frames, withPrompt.proof.frames]).toEqual([counts, [{ frames: 5 }, ...counts]].map((rows) => rows.reduce((sum, row) => sum + proofFrames(row.frames, step).length, 0)));
        for (const record of [body, withPrompt]) expect(joinedCovers({ record, every: step })).toEqual({ covers: true, why: null });
        for (const name of ['film', 'with-prompt']) expect(standingFilm({ file: `${folder}/${name}.mp4`, record: `${folder}/${name}.json`, every: step }).why).toBeUndefined();
      });

      it('removes no kept film by --clean-films where the copies under deliver/ are not the films: none goes, and the code is not 0', async () => {
        // The films carry a new sound now; the copies under the delivery folder are of the sound before.
        const kept = await run('two', { 'clean-films': true });
        expect(kept).toMatchObject({ code: 1, removed: [], kept: [`${folder}/film.mp4`, `${folder}/with-prompt.mp4`] });
        expect(kept.said.join('\n')).toMatch(/NOT proven: .*film\.mp4: its copy at .* is not the film: the (copy is \d+ bytes long and its source \d+|sha256 of the copy is [0-9a-f]{64} and its source's [0-9a-f]{64})/);
        expect(kept.said.join('\n')).toMatch(/nothing is removed: a kept joined film goes only where the copies under .*-deliver\/ stand proven by length and sha256, every one of them/);
        expect(there(`${folder}/film.mp4`) && there(`${folder}/with-prompt.mp4`)).toBe(true);
      });

      it('removes no kept film where no copy was ever made, or one copy is gone', () => {
        const lone = folderOf('lone');
        mkdirSync(rootPath(lone), { recursive: true });
        writeFileSync(rootPath(lone, 'film.mp4'), 'a film');
        const said = [];
        expect(cleanFilmsStep({ say: (line) => said.push(line), folder: lone, deliverFolder: `${lone}-deliver` })).toMatchObject({ code: 1, removed: [] });
        expect(said.join('\n')).toMatch(/NOT proven: .*lone\/film\.mp4: no copy of it is written in .*deliver\.json: npm run render:local -- --deliver copies and proves it first/);
        writeFileSync(rootPath(lone, DELIVER_RECORD), JSON.stringify({ copies: [{ source: `${lone}/film.mp4`, to: `${lone}-deliver/A.mp4` }] }));
        expect(cleanFilmsStep({ say: (line) => said.push(line), folder: lone, deliverFolder: `${lone}-deliver` })).toMatchObject({ code: 1, removed: [] });
        expect(said.join('\n')).toMatch(/its copy is not there: .*lone-deliver\/A\.mp4/);
        writeFileSync(rootPath(lone, DELIVER_RECORD), JSON.stringify({ copies: [{ source: `${lone}/film.mp4`, to: 'out/work/elsewhere/A.mp4' }] }));
        expect(cleanFilmsStep({ say: (line) => said.push(line), folder: lone, deliverFolder: `${lone}-deliver` })).toMatchObject({ code: 1, removed: [] });
        expect(said.join('\n')).toMatch(/which does not lie under .*lone-deliver\//);
        expect(readFileSync(rootPath(lone, 'film.mp4'), 'utf8')).toBe('a film');
        // And with no film at all there is nothing to remove.
        expect(cleanFilmsStep({ say: () => {}, folder: folderOf('none-at-all'), deliverFolder: `${lone}-deliver` })).toMatchObject({ code: 0, removed: [] });
      });

      it('removes the kept films by --clean-films where their copies stand proven, read anew; the records and the copies stay', async () => {
        // The films with the new sound are delivered: the copies of the sound before lie under their names, so the step refuses first.
        await expect(run('two', { deliver: true })).rejects.toThrow(/a file lies at .* that is not the With Prompt cut.*never writes over anything/);
        // The one who runs it moves the old copies away (the test does); then the copy, then the films go.
        const names = readdirSync(rootPath(deliver)).filter((name) => name.endsWith('.mp4'));
        for (const name of names) rmSync(rootPath(deliver, name));
        await run('two', { deliver: true });
        const copies = Object.fromEntries(names.map((name) => [name, shaOf(`${deliver}/${name}`)]));
        const gone = await run('two', { 'clean-films': true });
        expect(gone).toMatchObject({ code: 0, removed: [`${folder}/film.mp4`, `${folder}/with-prompt.mp4`], kept: [] });
        // What stays: the records, and the list of the run that laid the sound anew (its rows name files that are gone; --clean takes the list away).
        expect(readdirSync(rootPath(folder)).sort()).toEqual(['deliver.json', 'film.json', 'render-local.json', 'render-local.log', 'with-prompt.json', 'written.list']);
        expect(await run('two', { clean: true })).toMatchObject({ code: 0, removed: [LIST_NAME] });
        expect(readdirSync(rootPath(folder)).sort()).toEqual(['deliver.json', 'film.json', 'render-local.json', 'render-local.log', 'with-prompt.json']);
        expect(Object.fromEntries(names.map((name) => [name, shaOf(`${deliver}/${name}`)]))).toEqual(copies);
        expect(readFileSync(rootPath(deliver, 'notes.txt'), 'utf8')).toBe('not the run\'s');
        expect(gone.said.join('\n')).toMatch(/2 film\(s\) removed\. Their records stay in .*, and nothing under .*-deliver\/ was touched\./);
        // A second time there is nothing to remove.
        expect(await run('two', { 'clean-films': true })).toMatchObject({ code: 0, removed: [] });
      });
    });
  });

  describe('a film whose chunks were proven at a wider step than today\'s (the lead\'s ruling FC-28, point 2: render:local\'s four calls, held by what they do)', () => {
    const folder = folderOf('wider');
    const at = (everyFrames) => configOf((config) => { config.tools.film.proof.everyFrames = everyFrames; });
    const record = (chunk) => json(`${folder}/chunks/${chunk}.json`);
    const proofs = () => CHUNKS.map((chunk) => [record(chunk).proof.frames, record(chunk).proof.every]);
    const reckoned = (done) => done.said.filter((line) => /reckoned to fill/.test(line));
    /** What the run's own row says stands and what is drawn (the plan of render:local itself, planNow). */
    const counted = (done) => done.said.map((line) => /; (\d+ stand and are reused, \d+ are drawn)$/.exec(line)).filter(Boolean).map((found) => found[1]);
    const widen = (chunk) => { const value = record(chunk); value.proof.every = 30; value.proof.frames = 2; writeFileSync(rootPath(folder, 'chunks', `${chunk}.json`), JSON.stringify(value)); };
    let sound;
    beforeAll(async () => { sound = soundOf('wider', 330); await run('wider', { ...GO, sound }, { config: at(30) }); });

    it('made at a step of 30, every chunk\'s record holds two frames and its step, the opening\'s too; at that step they all stand, nothing is drawn and the space is reckoned from them', async () => {
      expect(proofs()).toEqual([[2, 30], [2, 30], [2, 30], [2, 30]]);
      const same = await run('wider', { ...GO, sound }, { config: at(30) });
      expect(same.code).toBe(0);
      expect([same.page.calls.shots, same.page.calls.openings]).toEqual([[], []]);
      expect(reckoned(same)).toHaveLength(1);
      expect(reckoned(same)[0]).toMatch(/the encoded bytes are reckoned from the 4 chunk\(s\) that stand, 23 frames, at their own bytes a frame\./);
    });

    it('at a step of 1 the run\'s own plan counts no shot as standing (planNow) and every shot is drawn again, the opening is drawn again (openingStands), and none of them is counted as standing where the space is reckoned (stood)', async () => {
      const fine = await run('wider', { ...GO, sound }, { config: at(1) });
      expect(fine.code).toBe(0);
      expect(fine.page.calls.shots).toEqual(['s01', 's02', 's03']);
      expect(fine.page.calls.openings).toEqual([{ id: 'prompt', frames: 5, text: TEXT }]);
      // The run's own row of what stands is planNow's: none of the three shots stands.
      expect(counted(fine)).toEqual(['0 stand and are reused, 3 are drawn']);
      expect(reckoned(fine)).toHaveLength(1);
      expect(reckoned(fine)[0]).toMatch(/The sum holds the drawn frames alone: no chunk stands yet/);
      // Their new records hold every frame, and at today's step they stand again.
      expect(proofs()).toEqual([[5, 1], [6, 1], [4, 1], [8, 1]]);
      const again = await run('wider', { ...GO, sound }, { config: at(1) });
      expect([again.page.calls.shots, again.page.calls.openings]).toEqual([[], []]);
      expect(counted(again)).toEqual(['3 stand and are reused, 0 are drawn']);
      expect(reckoned(again)[0]).toMatch(/reckoned from the 4 chunk\(s\) that stand, 23 frames/);
    });

    it('at the join of the With Prompt cut the opening is asked again: its record came to hold a wider step while a shot was drawn, and the cut is not joined (joinWithPrompt)', async () => {
      // The last shot's record says a step of 30: it is drawn again. While it is drawn, the opening's record comes to say 30 too.
      widen('s03');
      const page = standIn();
      const draw = async (given) => { await page.draw(given); widen('prompt'); };
      await expect(run('wider', { ...GO, sound }, { config: at(1), page, draw })).rejects.toThrow(/The With Prompt cut is not joined: chunk prompt: its record's proof named 2 of the chunk's 5 frame\(s\) at a step of 30; the step of today \(1\) asks 5, and frame 1 is among them and was not named: it is drawn again\./);
      // The opening stood when the run began and was not drawn; the one shot was.
      expect([page.calls.shots, page.calls.openings]).toEqual([['s03'], []]);
      expect(proofs()).toEqual([[2, 30], [6, 1], [4, 1], [8, 1]]);
    });
  });

  describe('the kept films where the chunks are gone and a proof does not cover the step of today (the lead\'s ruling FC-33, point 6a)', () => {
    const folder = folderOf('kept-wider');
    const at = (everyFrames) => configOf((config) => { config.tools.film.proof.everyFrames = everyFrames; });
    const unused = (done) => done.said.filter((line) => /the kept film is NOT used/.test(line));
    beforeAll(async () => { await run('kept-wider', { ...GO, sound: soundOf('kept-wider-1', 550) }, { config: at(30) }); await run('kept-wider', { clean: true }); });

    it('at the step the kept film was joined at, a new sound is laid on it and no word of an unused film is said', async () => {
      expect(there(`${folder}/chunks`)).toBe(false);
      expect(json(`${folder}/film.json`).proof).toMatchObject({ every: 30, frames: 6 });
      const same = await run('kept-wider', { ...GO, sound: soundOf('kept-wider-2', 660) }, { config: at(30) });
      expect(same).toMatchObject({ code: 0, soundAnew: true, drawn: [] });
      expect([same.page.calls.shots, same.page.calls.openings]).toEqual([[], []]);
      expect(unused(same)).toEqual([]);
    });

    it('at a step of 1 says why the kept film is not used, before anything is drawn, and draws the whole film again', async () => {
      const said = []; const page = standIn(); const order = [];
      const draw = async (given) => { order.push(said.length); return page.draw(given); };
      const done = await run('kept-wider', { ...GO, sound: soundOf('kept-wider-3', 770) }, { config: at(1), page, said, draw });
      expect(done.code).toBe(0);
      expect(done.soundAnew).toBeUndefined();
      expect(unused(done)).toEqual([`render:local --go: the chunks of the body are gone and the kept film is NOT used: ${folder}/film.mp4 is the film its record names, and the proof of that record does not cover what today's step asks: its record's proof named 2 of the 6 frame(s) of chunk s01 at a step of 30; the step of today (1) asks 6, and frame 1 of that chunk is among them and was not named. No sound is laid on it: all the chunks of the body are drawn again; the chunk of the opening, where the run has one, is asked by its own rule and is reused where it stands.`]);
      // The row was said before the first shot was drawn.
      expect(order).toHaveLength(3);
      expect(said.findIndex((line) => /the kept film is NOT used/.test(line))).toBeLessThan(order[0]);
      expect(page.calls.shots).toEqual(['s01', 's02', 's03']);
      expect(page.calls.openings).toEqual([{ id: 'prompt', frames: 5, text: TEXT }]);
      // The film joined now holds every frame in its proof, and stands at a step of 1.
      expect(json(`${folder}/film.json`).proof).toMatchObject({ every: 1, frames: 18 });
      expect(standingFilm({ file: `${folder}/film.mp4`, record: `${folder}/film.json`, every: 1 }).why).toBeUndefined();
    });

    it('where the proof of the With Prompt cut\'s record alone does not cover, the sound is laid on the body, that cut is not made, the run says why and ends with code 1', async () => {
      await run('kept-wider', { clean: true });
      // The With Prompt cut's record comes to say a step of 30: two frames of each of its four chunks.
      const record = json(`${folder}/with-prompt.json`);
      expect(record.proof).toMatchObject({ every: 1, frames: 23 });
      writeFileSync(rootPath(folder, 'with-prompt.json'), JSON.stringify({ ...record, proof: { ...record.proof, every: 30, frames: 8 } }));
      const was = shaOf(`${folder}/with-prompt.mp4`);
      const done = await run('kept-wider', { ...GO, sound: soundOf('kept-wider-4', 880) }, { config: at(1) });
      expect(done).toMatchObject({ code: 1, soundAnew: true, drawn: [], withPrompt: null });
      expect([done.page.calls.shots, done.page.calls.openings]).toEqual([[], []]);
      expect(unused(done)).toEqual([]);
      expect(done.said.join('\n')).toContain(`render:local --go: The With Prompt cut is NOT made: it does not stand in ${folder}/ as a film of the opening and these chunks (${folder}/with-prompt.mp4 is the film its record names, and the proof of that record does not cover what today's step asks: its record's proof named 2 of the 5 frame(s) of chunk prompt at a step of 30; the step of today (1) asks 5, and frame 1 of that chunk is among them and was not named), and the chunks it is joined from are gone. It is joined by a --go that draws.`);
      // The With Prompt cut's file is untouched.
      expect(shaOf(`${folder}/with-prompt.mp4`)).toBe(was);
    });
  });

  // The lead's ruling FC-37 of Dec 14, 2026, point 3: the row stays wide, and each reason it can speak is held.
  describe('the kept film that lies there with its chunks gone and is not used, for each other reason (the lead\'s rulings FC-37, point 3, and FC-38, points 3 and 4a)', () => {
    const folder = folderOf('kept-unused');
    const film = `${folder}/film.mp4`; const record = `${folder}/film.json`;
    const unused = (done) => done.said.filter((line) => /the kept film is NOT used/.test(line));
    let sound;
    beforeAll(async () => { sound = soundOf('kept-unused', 610); await run('kept-unused', { ...GO, sound }); });
    /** The chunks removed and the films kept; then `bend()`; then a run, with the count of rows said before each drawing. */
    const after = async (bend) => {
      await run('kept-unused', { clean: true });
      expect([there(`${folder}/chunks`), there(film), there(record)]).toEqual([false, true, true]);
      bend();
      const said = []; const page = standIn(); const before = [];
      const draw = async (given) => { before.push(said.length); return page.draw(given); };
      const drawOpening = async (given) => { before.push(said.length); return page.drawOpening(given); };
      const done = await run('kept-unused', { ...GO, sound }, { page, said, draw, drawOpening });
      return { done, before };
    };
    /** The row is said once, with `reason`, before anything is drawn; the body and the opening are drawn again, and the film stands. */
    const saidOnce = ({ done, before }, reason) => {
      expect(unused(done)).toEqual([`render:local --go: the chunks of the body are gone and the kept film is NOT used: ${reason}. No sound is laid on it: all the chunks of the body are drawn again; the chunk of the opening, where the run has one, is asked by its own rule and is reused where it stands.`]);
      drawnAgain({ done, before });
      expect(done.said.findIndex((line) => /the kept film is NOT used/.test(line))).toBeLessThan(Math.min(...before));
    };
    const drawnAgain = ({ done, before }) => {
      expect(done.code).toBe(0);
      expect(done.soundAnew).toBeUndefined();
      expect(before).toHaveLength(4);
      expect(done.page.calls.shots).toEqual(['s01', 's02', 's03']);
      expect(done.page.calls.openings).toEqual([{ id: 'prompt', frames: 5, text: TEXT }]);
      expect(standingFilm({ file: film, record, every: configOf().tools.film.proof.everyFrames }).why).toBeUndefined();
    };

    it('says that the film has no record that can be read, where its record is gone', async () => {
      saidOnce(await after(() => rmSync(rootPath(record))), `${film} has no record that can be read (${record})`);
    });

    it('says that the film is not the film its record names, where its bytes are others', async () => {
      let words;
      const got = await after(() => {
        const named = json(record);
        writeFileSync(rootPath(film), Buffer.concat([readFileSync(rootPath(film)), Buffer.from('one byte more')]));
        words = `${film} is not the film its record names: the file is ${named.bytes + 13} bytes with the sha256 ${shaOf(film)}, and the record (${record}) names ${named.bytes} bytes with the sha256 ${named.sha256}`;
      });
      saidOnce(got, words);
    });

    it('says that the film stands and is not the film of these chunks at this commit, where its record is of another commit', async () => {
      const got = await after(() => writeFileSync(rootPath(record), JSON.stringify({ ...json(record), commit: '2'.repeat(40) })));
      saidOnce(got, `${film} stands as its record names it, and it is not the film of these very chunks at this commit (${COMMIT})`);
    });

    it('says the same where its record is of other chunks: one chunk of it has another key', async () => {
      const got = await after(() => {
        const named = json(record);
        writeFileSync(rootPath(record), JSON.stringify({ ...named, chunks: named.chunks.map((row, at) => (at === 1 ? { ...row, key: 'the key of another chunk' } : row)) }));
      });
      saidOnce(got, `${film} stands as its record names it, and it is not the film of these very chunks at this commit (${COMMIT})`);
    });

    // The lead's ruling FC-41 of Dec 14, 2026, row 4c: the two other askings of samePicture, through the row.
    it('says the same where its record holds another count of chunks: one chunk more than the run has', async () => {
      const got = await after(() => {
        const named = json(record);
        // The record agrees with itself: its proof holds the fourth chunk as well, and its counts are those of four.
        const last = named.proof.chunks.at(-1);
        writeFileSync(rootPath(record), JSON.stringify({
          ...named, frames: named.frames + last.frames, chunks: [...named.chunks, { ...named.chunks[2], id: 's04' }],
          proof: { ...named.proof, frames: named.proof.frames + proofFrames(last.frames, named.proof.every).length, chunks: [...named.proof.chunks, { ...last, id: 's04' }] },
        }));
        expect(joinedCovers({ record: json(record), every: named.proof.every })).toEqual({ covers: true, why: null });
      });
      saidOnce(got, `${film} stands as its record names it, and it is not the film of these very chunks at this commit (${COMMIT})`);
    });

    it('says the same where a chunk of its record has another id, its key the same', async () => {
      const got = await after(() => {
        const named = json(record);
        // The record agrees with itself: its proof names the chunk by the same other id.
        const other = (rows) => rows.map((row, at) => (at === 1 ? { ...row, id: 's09' } : row));
        writeFileSync(rootPath(record), JSON.stringify({ ...named, chunks: other(named.chunks), proof: { ...named.proof, chunks: other(named.proof.chunks) } }));
        expect(joinedCovers({ record: json(record), every: named.proof.every })).toEqual({ covers: true, why: null });
      });
      saidOnce(got, `${film} stands as its record names it, and it is not the film of these very chunks at this commit (${COMMIT})`);
    });

    it('is silent where no film lies there: the whole film is drawn, and no word of a kept film is said', async () => {
      const got = await after(() => rmSync(rootPath(film)));
      expect(unused(got.done)).toEqual([]);
      expect(got.done.said.filter((line) => /kept film/.test(line))).toEqual([]);
      drawnAgain(got);
    });

    // The lead's ruling FC-38 of Dec 14, 2026, point 4a: the row's last words are true of the opening's chunk as well.
    it('draws the body\'s chunks again and reuses the opening\'s chunk where that one stands: the row says so, and the opening is not drawn', async () => {
      await run('kept-unused', { ...GO, sound });
      // The body's chunks are taken away by hand; the opening's chunk stays; the film's record is gone.
      for (const chunk of ['s01', 's02', 's03']) rmSync(rootPath(`${folder}/chunks/${chunk}.mp4`));
      expect(there(`${folder}/chunks/prompt.mp4`)).toBe(true);
      rmSync(rootPath(record));
      const said = []; const page = standIn(); const before = [];
      const draw = async (given) => { before.push(said.length); return page.draw(given); };
      const done = await run('kept-unused', { ...GO, sound }, { page, said, draw });
      expect(done.code).toBe(0);
      expect(unused(done)).toEqual([`render:local --go: the chunks of the body are gone and the kept film is NOT used: ${film} has no record that can be read (${record}). No sound is laid on it: all the chunks of the body are drawn again; the chunk of the opening, where the run has one, is asked by its own rule and is reused where it stands.`]);
      expect(before).toHaveLength(3);
      expect(said.findIndex((line) => /the kept film is NOT used/.test(line))).toBeLessThan(Math.min(...before));
      expect([page.calls.shots, page.calls.openings]).toEqual([['s01', 's02', 's03'], []]);
      expect(said.join('\n')).toContain('its chunk stood');
      expect(standingFilm({ file: film, record, every: configOf().tools.film.proof.everyFrames }).why).toBeUndefined();
    });
  });

  describe('an opening that cannot be drawn yet', () => {
    it('makes the body, says what the With Prompt cut waits for, joins no second film and ends with a code other than 0', async () => {
      const folder = folderOf('waits');
      const done = await run('waits', { ...GO, sound: soundOf('waits', 440) }, { cutList: listOf(null) });
      expect(done.code).toBe(1);
      expect(done.page.calls.shots).toEqual(['s01', 's02', 's03']);
      expect(done.page.calls.openings).toEqual([]);
      expect(done.film).toMatchObject({ file: `${folder}/film.mp4`, frames: 18 });
      expect(there(`${folder}/with-prompt.mp4`)).toBe(false);
      expect(done.record.cuts.withPrompt).toMatchObject({ cut: 'With Prompt', made: false });
      expect(done.record.cuts.withPrompt.waits).toHaveLength(1);
      expect(done.said.join('\n')).toMatch(/The With Prompt cut is NOT made: \(1\) the cut list gives the prompt opening no count of frames \(byFrame\.promptOpening\.frames reads null\)/);
      // The copy refuses: both cuts stand before either is copied.
      await expect(run('waits', { deliver: true }, { cutList: listOf(null) })).rejects.toThrow(/both cuts stand, each as its record names it, before either is copied, and the With Prompt cut does not: .*with-prompt\.mp4 is not there\. Nothing was copied\.$/);
      expect(there(`${folder}-deliver`)).toBe(false);
      // Once the opening can be drawn, a later run draws it alone and joins the second cut from the chunks that stand.
      const later = await run('waits', { ...GO, sound: `${folderOf('sounds')}/waits.wav` });
      expect(later.code).toBe(0);
      expect(later.page.calls.shots).toEqual([]);
      expect(later.page.calls.openings).toHaveLength(1);
      expect(there(`${folder}/with-prompt.mp4`)).toBe(true);
    });

    it('is not asked for where the cut list names no opening: one film, code 0, no word of a second cut', async () => {
      const done = await run('body-only', { ...GO, sound: soundOf('body-only', 440) }, { cutList: BODY_ONLY });
      expect(done.code).toBe(0);
      expect(done.record.cuts).toBeNull();
      expect(done.withPrompt).toBeNull();
      expect(there(`${folderOf('body-only')}/with-prompt.mp4`)).toBe(false);
      expect(done.said.join('\n')).not.toMatch(/With Prompt|--deliver/);
    });
  });

  describe('npm run render:reference, on stand-ins', () => {
    const outOf = (name) => `${folderOf('references')}/${name}`;
    const write = (flags, { page = standIn({ graphics: SWIFT }), said = [], config = configOf(), ...more } = {}) => runReference({
      flags, config, load: page.load, code: { commit: COMMIT, changed: false }, machine: MACHINE, when: () => 'Dec 14, 2026, 3:30 PM MT', say: (line) => said.push(line),
      readTake: async () => ({ take: { preset: 'start', seed: 7, inputs: [{ tick: 0 }], frames: 60 }, entries: [], sha256: sha('a take'), bytes: 1234 }), ...more,
    }).then((done) => ({ ...done, page, said }));

    it('draws the still as the test step draws it and writes the PNG with its record beside it', async () => {
      const done = await write({ out: outOf('reference.png') });
      expect(done.code).toBe(0);
      // The page opened at the rough tier, frame 0, the tier set to film, then frame 45, at formats.film.
      expect(done.page.calls.open).toEqual([{ width: W, height: H, tier: 'rough', query: {} }]);
      expect(done.page.calls.frames).toEqual([0, 45]);
      expect(done.page.calls.evaluated).toContain('film');
      expect(done.page.calls.closed).toBe(1);
      const png = readFileSync(rootPath(outOf('reference.png')));
      expect(Buffer.compare(png, stillOf(45))).toBe(0);
      const record = json(outOf('reference.json'));
      expect(record).toEqual(JSON.parse(JSON.stringify(done.record)));
      expect(record).toMatchObject({
        kind: REFERENCE_KIND, commit: COMMIT, format: 'film', tier: 'film', frame: 45, width: W, height: H, take: null,
        png: { file: outOf('reference.png'), bytes: png.length, sha256: sha(png) },
        renderer: { renderer: SWIFT.renderer, vendor: SWIFT.vendor, version: SWIFT.version, of: 'the page\'s own words of what drew' },
        software: { drawnInSoftware: true, words: SOFTWARE_REFERENCE_WORDS },
        machine: { host: 'a machine' }, when: 'Dec 14, 2026, 3:30 PM MT',
      });
      expect(record.software.pageWords).toContain(SWIFT.renderer);
      expect(SOFTWARE_REFERENCE_WORDS).toMatch(/the one step that may draw in software, because the cloud has no graphics card/);
      expect(done.said.join('\n')).toMatch(/drawn by: ANGLE \(Google, Vulkan.*This still was drawn in software/);
    });

    it('says a row of words before each call into the page, in the order of the calls, and changes no call by it', async () => {
      const done = await write({ out: outOf('rows.png') });
      const rows = done.said.filter((line) => /next|the page is open/.test(line));
      expect(rows).toEqual([
        `render:reference: next: the opening of the page, ${W} by ${H}, tier rough`,
        'render:reference: the page is open after 3.5 s',
        'render:reference: next call into the page: the load of the take',
        'render:reference: next call into the page: the drawing of frame 0',
        'render:reference: next call into the page: the page\'s own, with the word film (the change of the tier)',
        'render:reference: next call into the page: the drawing of frame 45',
        'render:reference: the still is drawn; next: the writing of the still and its record',
        'render:reference: next: the closing of the page',
      ]);
      expect(done.page.calls.frames).toEqual([0, 45]);
      expect(done.page.calls.evaluated).toEqual(['film']);
      // With a take of the walk: the load, the page's state read where the take may be recorded, the one frame, the state again before it is kept.
      const walked = await write({ out: outOf('rows-take.png'), take: 'a-take.json', frame: '7' }, { page: standIn({ graphics: SWIFT, world: { reachedBy: { world: 'scene=world' }, state: true, drawn: true } }) });
      expect(walked.said.filter((line) => /next call/.test(line)).map((line) => line.split('page: ')[1])).toEqual(['the load of the take', 'the page\'s own, the reading of its state', 'the drawing of frame 7', 'the page\'s own, the reading of its state']);
    });

    it('leaves the call that never came back as its last row before the closing, where the page falls under a call', async () => {
      const page = standIn({ graphics: SWIFT });
      const load = async () => { const side = await page.load(); return { ...side, capture: { ...side.capture, drawFrame: async (_s, index) => { if (index === 45) throw new Error('page.evaluate: Target page, context or browser has been closed'); return side.capture.drawFrame(_s, index); } } }; };
      const said = [];
      await expect(write({ out: outOf('fallen.png') }, { page, said, load })).rejects.toThrow(/Target page, context or browser has been closed/);
      expect(said.slice(-2)).toEqual(['render:reference: next call into the page: the drawing of frame 45', 'render:reference: next: the closing of the page']);
      expect(page.calls.closed).toBe(1);
      expect(existsSync(rootPath(outOf('fallen.png')))).toBe(false);
      expect(existsSync(rootPath(outOf('fallen.json')))).toBe(false);
    });

    it('says in its record what drew, by the page\'s own words, where a graphics card did', async () => {
      const done = await write({ out: outOf('card.png') }, { page: standIn({ graphics: APPLE }) });
      expect(done.record).toMatchObject({ renderer: { renderer: APPLE.renderer }, software: { drawnInSoftware: false, pageWords: null } });
    });

    it('names a take of the walk by its length and sha256, and plays it in the world at the film tier', async () => {
      const done = await write({ out: outOf('take.png'), take: 'a.take.json', frame: '31' }, { page: standIn({ graphics: SWIFT, world: { reachedBy: { world: 'scene=world' }, state: true, drawn: true }, loaded: { inputs: 1, inputsHandled: 1, frames: 60 } }) });
      expect(done.page.calls.open).toEqual([{ width: W, height: H, tier: 'film', query: { scene: 'world' } }]);
      expect(done.page.calls.frames).toEqual([31]);
      expect(done.record).toMatchObject({ frame: 31, take: { file: 'a.take.json', bytes: 1234, sha256: sha('a take'), frames: 60 } });
    });

    it('draws through the same function as the test step: the same calls, and a reference it wrote is the still the test step draws', async () => {
      const writer = standIn({ graphics: SWIFT });
      await write({ out: outOf('same.png') }, { page: writer });
      const tester = standIn({ graphics: APPLE });
      const said = [];
      const tested = await runLocal({ flags: { test: true, reference: rootPath(outOf('same.png')) }, config: configOf(), folder: folderOf('tested'), load: tester.load, code: { commit: COMMIT, changed: false }, machine: MACHINE, say: (line) => said.push(line), readTake: async () => { throw new Error('no take'); } });
      expect(tester.calls.open).toEqual(writer.calls.open);
      expect(tester.calls.frames).toEqual(writer.calls.frames);
      expect(tester.calls.evaluated).toEqual(writer.calls.evaluated);
      expect(tested.record.psnr).toMatchObject({ same: true, psnrDb: null });
      expect(tested.record.reference.record).toMatchObject({ commit: COMMIT, software: { drawnInSoftware: true } });
      // In the text: one function draws the still, and the two commands call it; neither draws a frame of its own.
      const still = readFileSync(rootPath('tools', 'lib', 'render-local-still.mjs'), 'utf8');
      expect(still).toMatch(/^export async function drawStill\(/m);
      for (const file of ['tools/render-local.mjs', 'tools/lib/render-local-reference.mjs']) {
        const text = readFileSync(rootPath(file), 'utf8');
        expect(text, file).toMatch(/import \{[^}]*\bdrawStill\b[^}]*\} from '\.\/(lib\/)?render-local-still\.mjs';/);
        expect(text, file).toMatch(/await drawStill\(\{ session, capture, config, read, frame, format \}\)/);
        expect(text, file).not.toMatch(/drawFrame\(|setTier\(/);
      }
    });

    it('writes over nothing that is there unless --over says so, and removes nothing', async () => {
      const page = standIn({ graphics: SWIFT });
      await write({ out: outOf('once.png') });
      const before = { png: shaOf(outOf('once.png')), record: shaOf(outOf('once.json')) };
      await expect(write({ out: outOf('once.png') }, { page })).rejects.toThrow(/once\.png and .*once\.json lie there already: a reference is written over only with --over\. Nothing was opened or drawn\.$/);
      // The record alone lying there is enough to refuse.
      writeFileSync(rootPath(outOf('lone.json')), '{}');
      await expect(write({ out: outOf('lone.png') }, { page })).rejects.toThrow(/lone\.json lies there already/);
      expect(page.calls).toMatchObject({ load: 0, open: [], frames: [] });
      expect({ png: shaOf(outOf('once.png')), record: shaOf(outOf('once.json')) }).toEqual(before);
      const over = await write({ out: outOf('once.png'), over: true, frame: '7' });
      expect(over.record.frame).toBe(7);
      expect(shaOf(outOf('once.png'))).not.toBe(before.png);
      // No call of the writer removes: its text holds none.
      for (const file of ['tools/render-reference.mjs', 'tools/lib/render-local-reference.mjs']) expect(readFileSync(rootPath(file), 'utf8'), file).not.toMatch(/unlinkSync|rmSync|rmdirSync|renameSync/);
    });

    it('writes only where a flag names or under out/work/, and never under deliver/', async () => {
      expect(REFERENCE_STILL).toBe('out/work/render-local/reference/reference.png');
      expect(referenceRecordPath(REFERENCE_STILL)).toBe('out/work/render-local/reference/reference.json');
      expect(placeFault(REFERENCE_STILL, { named: false })).toBeNull();
      expect(placeFault('deliver/reference.png', { named: true })).toMatch(/never written under deliver\//);
      expect(placeFault(rootPath('deliver', 'a', 'reference.png'), { named: true })).toMatch(/never written under deliver\//);
      expect(placeFault('cut/reference.png', { named: true })).toMatch(/inside the tree the reference is written under out\/work\/ alone/);
      expect(placeFault('reference.png', { named: true })).toMatch(/under out\/work\/ alone/);
      expect(placeFault('out/work/x/reference.jpg', { named: true })).toMatch(/its place ends in \.png/);
      expect(placeFault('/somewhere/else/reference.png', { named: true })).toBeNull();
      expect(placeFault('/somewhere/else/reference.png', { named: false })).toMatch(/only where --out names the place/);
      const page = standIn({ graphics: SWIFT });
      await expect(write({ out: 'deliver/reference.png' }, { page })).rejects.toThrow(/^render:reference writes nothing at deliver\/reference\.png: the reference is never written under deliver\/.*Nothing was opened or drawn\.$/);
      expect(page.calls.load).toBe(0);
      expect(there('deliver/reference.png')).toBe(false);
    });

    it('refuses a working copy that differs from its commit, a flag it does not know, and a page that says nothing of its renderer', async () => {
      const page = standIn({ graphics: SWIFT });
      await expect(write({ out: outOf('dirty.png') }, { page, code: { commit: COMMIT, changed: true } })).rejects.toThrow(/tracked files differ from the commit.*drawn from a clean working copy alone\. Nothing was opened or drawn\./);
      await expect(write({ out: outOf('dirty.png') }, { page, code: { commit: null, changed: false } })).rejects.toThrow(/git names no commit here/);
      await expect(write({ out: outOf('dirty.png'), chrome: '/a/chrome' }, { page })).rejects.toThrow(/render:reference knows no flag --chrome: its flags are --take, --frame, --out, --over/);
      expect(page.calls.load).toBe(0);
      const silent = standIn({ graphics: null });
      await expect(write({ out: outOf('dirty.png') }, { page: silent })).rejects.toThrow(/the page gave no words on its renderer.*nothing was drawn or written/);
      expect(silent.calls).toMatchObject({ frames: [], closed: 1 });
      expect(there(outOf('dirty.png'))).toBe(false);
    });

    it('makes the record in one form, which says no less than the ruling asks, and refuses to make less', () => {
      const whole = { commit: COMMIT, still: { of: 'a still', frame: 45, format: 'film', tier: 'film', width: W, height: H, take: null }, png: { file: 'a.png', bytes: 10, sha256: 'a'.repeat(64) }, graphics: SWIFT, software: 'the page says it draws in software' };
      expect(Object.keys(referenceRecord(whole))).toEqual(['kind', 'what', 'commit', 'still', 'format', 'tier', 'frame', 'width', 'height', 'take', 'png', 'renderer', 'software', 'seconds', 'drawn', 'machine', 'browser', 'when']);
      expect(() => referenceRecord({ ...whole, commit: 'abc' })).toThrow(/names the commit the still was drawn from, whole/);
      expect(() => referenceRecord({ ...whole, png: { bytes: 10 } })).toThrow(/names the PNG by its length and its sha256/);
      expect(() => referenceRecord({ ...whole, graphics: null })).toThrow(/holds the page's own words on its renderer, and the page gave none/);
      expect(() => referenceRecord({ ...whole, still: { ...whole.still, tier: undefined } })).toThrow(/names the still: its format, its tier, its frame and its size/);
      expect(() => referenceRecord({ ...whole, still: { ...whole.still, take: { file: 'a.json' } } })).toThrow(/names the take of the walk by its sha256/);
      // A take's length is held to as well, where both sides carry it.
      const record = referenceRecord({ ...whole, still: { ...whole.still, take: { file: 'a.json', bytes: 100, sha256: 'c'.repeat(64), frames: 60 } } });
      const still = { format: 'film', tier: 'film', frame: 45, width: W, height: H, take: { sha256: 'c'.repeat(64), bytes: 101 } };
      expect(referenceFault({ record, recordPath: 'a.json', bytes: 10, sha256: 'a'.repeat(64), commit: COMMIT, still })).toMatch(/the take: the record names the take of the walk with the sha256 c{64}, 100 bytes long and this step draws the take of the walk with the sha256 c{64}, 101 bytes long/);
      expect(referenceFault({ record, recordPath: 'a.json', bytes: 10, sha256: 'a'.repeat(64), commit: COMMIT, still: { ...still, take: { sha256: 'c'.repeat(64), bytes: 100 } } })).toBeNull();
      expect(referenceFault({ record, recordPath: 'a.json', bytes: 11, sha256: 'a'.repeat(64), commit: COMMIT, still })).toMatch(/the file is 11 bytes long and the record names 10/);
    });

    it('is a command of package.json, beside render:local, and opens the page as the cloud\'s commands do', () => {
      const scripts = JSON.parse(readFileSync(rootPath('package.json'), 'utf8')).scripts;
      expect(scripts['render:reference']).toBe('node tools/render-reference.mjs');
      const tool = readFileSync(rootPath('tools', 'render-reference.mjs'), 'utf8');
      expect(tool).toMatch(/open: ofHead\(\(options\) => capture\.openShowcase\(\{ mode: 'capture', \.\.\.options \}\)\)/);
      expect(tool).not.toMatch(/openLocal|softwareWords/);
      // The record names the software by the same reading that makes the other steps refuse.
      expect(readFileSync(rootPath('tools', 'lib', 'render-local-reference.mjs'), 'utf8')).toMatch(/software: softwareWords\(graphics\)/);
      const readme = readFileSync(rootPath('README.md'), 'utf8');
      expect(readme).toContain('`out/work/render-local/reference/reference.png`');
      expect(readme).toContain('`out/work/render-local/reference/reference.json`');
      expect(readme).toContain('npm run render:local -- --test --reference out/work/render-local/reference/reference.png');
    });
  });
});

// The lead's rulings FC-24 of Dec 14, 2026, point 6 (the builder's F1), and FC-26 (way B): render:local read a joined
// film as standing by its bytes and its sha256 alone, so a film joined and proven at a step of 30 stood at a step of 1.
// The proof of its record holds the step and each chunk's id and count of frames now, and the film is asked what a
// chunk is asked.
describe('a joined film that stands for render:local, by the step of today\'s proof', () => {
  mkdirSync(rootPath('out', 'work', 'tests'), { recursive: true });
  const scratch = mkdtempSync(rootPath('out', 'work', 'tests', 'render-local-standing-'));
  afterAll(() => rmSync(scratch, { recursive: true, force: true }));
  const folder = `out/work/tests/${basename(scratch)}`;
  // The film's bytes are not read as a film here: the question is asked of the record, once the bytes are the record's.
  const lay = (name, value) => {
    const file = `${folder}/${name}.mp4`; const record = `${folder}/${name}.json`;
    const bytes = Buffer.from(`the bytes of ${name}`);
    writeFileSync(rootPath(file), bytes);
    writeFileSync(rootPath(record), JSON.stringify({ file, sha256: sha(bytes), bytes: bytes.length, frames: 18, commit: COMMIT, ...value }));
    return { file, record, bytes: bytes.length, sha256: sha(bytes) };
  };
  const rows = [{ id: 's01', key: 'ka' }, { id: 's02', key: 'kb' }, { id: 's03', key: 'kc' }];
  const counts = [{ id: 's01', frames: 6 }, { id: 's02', frames: 4 }, { id: 's03', frames: 8 }];
  const not = (film, words) => ({ why: `${film.file} is the film its record names, and the proof of that record does not cover what today's step asks: ${words}` });

  it('with the step and proof.chunks in its record: stands where its proof covers today\'s step, and does not where it was made at a wider one, though the bytes are the record\'s', () => {
    const fine = lay('with-both-fine', { proof: { pass: true, frames: 18, every: 1, chunks: counts }, chunks: rows });
    expect(standingFilm({ ...fine, every: 1 })).toMatchObject({ bytes: fine.bytes, sha256: fine.sha256, record: { proof: { frames: 18, every: 1 } } });
    const coarse = lay('with-both-coarse', { proof: { pass: true, frames: 6, every: 30, chunks: counts }, chunks: rows });
    expect(standingFilm({ ...coarse, every: 30 })).toMatchObject({ bytes: coarse.bytes, sha256: coarse.sha256 });
    expect(standingFilm({ ...coarse, every: 1 })).toEqual(not(coarse, 'its record\'s proof named 2 of the 6 frame(s) of chunk s01 at a step of 30; the step of today (1) asks 6, and frame 1 of that chunk is among them and was not named'));
    // proof.chunks that names other chunks than the record's own rows: refused, the first chunk that differs named.
    const other = lay('with-both-other', { proof: { pass: true, frames: 18, every: 1, chunks: [counts[0], counts[2], counts[1]] }, chunks: rows });
    expect(standingFilm({ ...other, every: 1 })).toEqual(not(other, 'its record\'s proof names other chunks than the record\'s own rows do: at place 2 of the film the proof holds chunk s03 and the record holds chunk s02'));
  });

  it('without the step in its record: stands only where its proof\'s count is the film\'s whole count of frames', () => {
    const whole = lay('no-step-whole', { proof: { pass: true, frames: 18, chunks: counts }, chunks: rows });
    expect(standingFilm({ ...whole, every: 1 })).toMatchObject({ bytes: whole.bytes, sha256: whole.sha256 });
    const some = lay('no-step-some', { proof: { pass: true, frames: 6, chunks: counts }, chunks: rows });
    for (const every of [1, 30]) expect(standingFilm({ ...some, every })).toEqual(not(some, `its record's proof named 6 of the film's 18 frame(s) and does not say at which step; the step of today is ${every}, and such a record covers only where its count is the film's whole count`));
  });

  it('without proof.chunks in its record, as the records before this ruling are: stands only where its proof\'s count is the film\'s whole count of frames', () => {
    const whole = lay('no-counts-whole', { proof: { pass: true, frames: 18, every: 1 }, chunks: rows });
    expect(standingFilm({ ...whole, every: 1 })).toMatchObject({ bytes: whole.bytes, sha256: whole.sha256 });
    // A record as render:local wrote it until now: a count, no step, no proof.chunks. Whole it stands; of a step of 30 it does not.
    const oldWhole = lay('no-counts-old-whole', { proof: { pass: true, frames: 18 }, chunks: rows });
    expect(standingFilm({ ...oldWhole, every: 1 })).toMatchObject({ bytes: oldWhole.bytes, sha256: oldWhole.sha256 });
    const old = lay('no-counts-old', { proof: { pass: true, frames: 6 }, chunks: rows });
    expect(standingFilm({ ...old, every: 1 })).toEqual(not(old, 'its record\'s proof named 6 of the film\'s 18 frame(s) and does not say at which step; the step of today is 1, and such a record covers only where its count is the film\'s whole count'));
    const some = lay('no-counts-some', { proof: { pass: true, frames: 6, every: 30 }, chunks: rows });
    expect(standingFilm({ ...some, every: 30 })).toEqual(not(some, 'its record\'s proof named 6 of the film\'s 18 frame(s) and does not say how many frames each of its chunks holds (proof.chunks); the step of today is 30, and such a record covers only where its count is the film\'s whole count'));
  });

  it('is still asked for its bytes and its sha256 first, and a record with neither a count nor a step does not stand', () => {
    const none = lay('neither', { proof: { pass: true }, chunks: rows });
    expect(standingFilm({ ...none, every: 1 })).toEqual(not(none, 'its record\'s proof holds neither the count of the frames it named nor the step it was made by; the step of today is 1'));
    const fine = lay('other-bytes', { proof: { pass: true, frames: 18, every: 1, chunks: counts }, chunks: rows });
    writeFileSync(rootPath(fine.file), 'other bytes');
    expect(standingFilm({ ...fine, every: 1 }).why).toMatch(/is not the film its record names: the file is 11 bytes/);
    expect(standingFilm({ file: `${folder}/not-there.mp4`, record: `${folder}/not-there.json`, every: 1 })).toEqual({ why: `${folder}/not-there.mp4 is not there` });
  });

  it('stops --deliver where a cut was joined and proven at a wider step than today\'s, before anything is copied', () => {
    const config = configOf();
    expect(config.tools.film.proof.everyFrames).toBe(1);
    const run = `${folder}/deliver-run`; const to = `${folder}/deliver-run-deliver`;
    mkdirSync(rootPath(run), { recursive: true });
    const cut = (name, value) => {
      const bytes = Buffer.from(`the bytes of ${name}`);
      writeFileSync(rootPath(run, `${name}.mp4`), bytes);
      writeFileSync(rootPath(run, `${name}.json`), JSON.stringify({ file: `${run}/${name}.mp4`, sha256: sha(bytes), bytes: bytes.length, commit: COMMIT, ...value }));
    };
    // The body proven at every frame; the With Prompt cut, of the opening and the same chunks, at a step of 30.
    cut('film', { frames: 18, proof: { pass: true, frames: 18, every: 1, chunks: counts }, chunks: rows });
    cut('with-prompt', { frames: 23, proof: { pass: true, frames: 8, every: 30, chunks: [{ id: 'prompt', frames: 5 }, ...counts] }, chunks: [{ id: 'prompt', key: 'kp' }, ...rows] });
    const go = () => deliverStep({ config, say: () => {}, folder: run, deliverFolder: to, named: 'With Prompt', freeGb: () => 500, when: () => 'now' });
    expect(go).toThrow(new RegExp(`^render:local --deliver stops: both cuts stand, each as its record names it, before either is copied, and the With Prompt cut does not: ${run}/with-prompt\\.mp4 is the film its record names, and the proof of that record does not cover what today's step asks: its record's proof named 2 of the 5 frame\\(s\\) of chunk prompt at a step of 30; the step of today \\(1\\) asks 5, and frame 1 of that chunk is among them and was not named\\. Nothing was copied\\.$`));
    expect(existsSync(rootPath(to))).toBe(false);
  });

  it('stops --deliver in the words of its other stops where the config names no step of the proof, before anything is copied (the lead\'s ruling FC-33, point 6c)', () => {
    const run = `${folder}/deliver-no-step`; const to = `${folder}/deliver-no-step-deliver`;
    mkdirSync(rootPath(run), { recursive: true });
    const cut = (name, value) => {
      const bytes = Buffer.from(`the bytes of ${name}, with a step`);
      writeFileSync(rootPath(run, `${name}.mp4`), bytes);
      writeFileSync(rootPath(run, `${name}.json`), JSON.stringify({ file: `${run}/${name}.mp4`, sha256: sha(bytes), bytes: bytes.length, commit: COMMIT, ...value }));
    };
    // Both cuts stand, each proven at every frame: nothing but the config's step is amiss.
    cut('film', { frames: 18, proof: { pass: true, frames: 18, every: 1, chunks: counts }, chunks: rows });
    cut('with-prompt', { frames: 23, proof: { pass: true, frames: 23, every: 1, chunks: [{ id: 'prompt', frames: 5 }, ...counts] }, chunks: [{ id: 'prompt', key: 'kp' }, ...rows] });
    const go = (config) => () => deliverStep({ config, say: () => {}, folder: run, deliverFolder: to, named: 'With Prompt', freeGb: () => 500, when: () => 'now' });
    const lost = configOf((config) => { delete config.tools.film.proof.everyFrames; });
    expect(go(lost)).toThrow(/^render:local --deliver stops: the config names no step of the proof: tools\.film\.proof\.everyFrames reads null, and it is a whole number above 0\. Whether a cut stands is asked of the proof in its record by that step\. Nothing was copied\.$/);
    for (const [value, read] of [[null, 'null'], [0, '0'], [-1, '-1'], [1.5, '1\\.5'], ['1', '"1"']]) {
      expect(go(configOf((config) => { config.tools.film.proof.everyFrames = value; })), read).toThrow(new RegExp(`^render:local --deliver stops: the config names no step of the proof: tools\\.film\\.proof\\.everyFrames reads ${read}, .*\\. Nothing was copied\\.$`));
    }
    expect(existsSync(rootPath(to))).toBe(false);
    // With the step named the same two cuts pass this stop: the step goes on to its next question, the size of the films.
    expect(go(configOf())).toThrow(/^render:local --deliver stops: the films are .* and the delivery is at formats\.film, .*\. Nothing was copied\.$/);
    expect(existsSync(rootPath(to))).toBe(false);
  });
});
