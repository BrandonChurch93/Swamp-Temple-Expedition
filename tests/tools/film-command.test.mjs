// Tests of the command `npm run film`: its entry (tools/film.mjs) and what it does with its flags and the config
// (tools/lib/film-command.mjs). The frames are made by code, 96 by 54, a few a chunk: no test here opens a page, draws
// the world, reads a take of the performer or makes a film. The config is the repo's own with a block `tools.film` laid
// over it as the lead ruled it (Dec 9, 2026, 6:10 PM MT): quality null, sound null. The runs with ffmpeg work in a folder
// of their own under out/work/tests/, made by the run and removed by it.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { rootPath } from '../../tools/lib/config.mjs';
import { encodePng } from '../../tools/lib/png.mjs';
import { shotsOf } from '../../tools/lib/film-core.mjs';
import { readStanding, runFilm } from '../../tools/lib/film-run.mjs';
import { PREVIEW_QUALITY_AT, filmCommand, filmRunSettings, planLines, sizeNameOf, takesOfShots } from '../../tools/lib/film-command.mjs';
import { FILM_QUALITY_AT, QUALITY_MOST, qualityFault } from '../../tools/lib/film-command.mjs';

const real = JSON.parse(readFileSync(rootPath('config', 'showcase.json'), 'utf8'));
const FILTER = 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p';
const { threads, aqMode, preset } = real.film.roughCut.encoder;
/** The block as the lead ruled it, in a folder of the test's own. */
// The second proof, as the tests name it: frames this small are read over 2 by 2 equal parts.
const SECOND = { parts: { across: 2, down: 2 }, maxPartDifference: 3 };
const block = (over = {}) => ({ folder: 'out/work/tests/filmcmd-none', proof: { maxMeanDifference: 0.5, everyFrames: 30, ...SECOND }, encoder: { threads, aqMode, preset, filter: FILTER }, quality: null, previewQuality: real.tools.film.previewQuality, sound: { encoder: null, bitrate: null }, ...over });
/** The repo's config with the block laid over it (null: with no block); `over` changes a part of it for one test. */
const { film: _blockOfTheRepo, ...toolsWithoutFilm } = real.tools;
const configWith = (film = block(), over = {}) => ({ ...real, ...over, tools: { ...toolsWithoutFilm, ...(film === null ? {} : { film }) } });
const FILM_SIZE = { width: 3840, height: 2160 };

const COMMIT = '1'.repeat(40);
const cutList = { byFrame: { shots: [{ id: 's01', bar: 1, first: 0, last: 5, frames: 6 }, { id: 's02', bar: 3, first: 6, last: 9, frames: 4 }, { id: 's03', bar: 5, first: 10, last: 17, frames: 8 }] } };
const shots = shotsOf(cutList);
const takesList = { s01: { take: 'out/work/takes/a.take.json' }, s02: { take: 'out/work/takes/b.take.json' }, s03: { take: 'out/work/takes/a.take.json', from: 40 } };
const sums = { 'out/work/takes/a.take.json': 'a'.repeat(64), 'out/work/takes/b.take.json': 'b'.repeat(64) };

describe('the settings of a run, read from the config', () => {
  it('refuse a run while the config holds no block for the film', () => {
    expect(() => filmRunSettings({ config: configWith(null), tier: 'preview' })).toThrow(/holds no block tools\.film/);
    expect(() => filmRunSettings({ config: { ...real, tools: { ...real.tools, film: undefined } }, tier: 'preview' })).toThrow(/holds no block tools\.film/);
    expect(() => filmRunSettings({ config: { ...real, tools: { ...real.tools, film: 'out/work/film' } }, tier: 'preview' })).toThrow(/holds no block tools\.film/);
  });

  it('want a tier, and one of the config\'s', () => {
    expect(() => filmRunSettings({ config: configWith() })).toThrow(/give the tier of the run with --tier: one of rough, preview, film \(null was given\)/);
    expect(() => filmRunSettings({ config: configWith(), tier: 'final' })).toThrow(/one of rough, preview, film \("final" was given\)/);
    expect(() => filmRunSettings({ config: configWith(), tier: 'note' })).toThrow(/one of rough, preview, film/);
  });

  it('give a preview-size run the size of formats.preview and the quality of its own key, read where it stands', () => {
    const s = filmRunSettings({ config: configWith(), tier: 'preview' });
    expect([s.width, s.height, s.fps]).toEqual([real.formats.preview.width, real.formats.preview.height, real.film.fps]);
    expect(PREVIEW_QUALITY_AT).toBe('tools.film.previewQuality');
    expect(s.quality).toBe(real.tools.film.previewQuality);
    expect(s.tier).toBe('preview');
    expect(s.folder).toBe('out/work/tests/filmcmd-none/preview');
    const moved = configWith(block({ previewQuality: 21 }), { formats: { ...real.formats, preview: { width: 640, height: 360, fps: 30 } } });
    const t = filmRunSettings({ config: moved, tier: 'preview' });
    expect([t.width, t.height, t.quality]).toEqual([640, 360, 21]);
    const rough = filmRunSettings({ config: moved, tier: 'rough' });
    expect([rough.width, rough.height, rough.quality, rough.tier, rough.folder]).toEqual([640, 360, 21, 'rough', 'out/work/tests/filmcmd-none/rough']);
  });

  it('never give a preview-size run the film\'s quality, and stop it where its own key names none', () => {
    expect(filmRunSettings({ config: configWith(block({ quality: 14, previewQuality: 21 })), tier: 'preview' }).quality).toBe(21);
    const none = configWith(block({ quality: 14, previewQuality: null }));
    expect(() => filmRunSettings({ config: none, tier: 'preview' })).toThrow(/tools\.film\.previewQuality holds no number/);
  });

  it('read one key at each tier and no other: tools.film.previewQuality at the tiers rough and preview, tools.film.quality at the tier film, and film.roughCut.quality at none (the lead\'s ruling FC-25, point 5c)', () => {
    const sized = { formats: { ...real.formats, film: FILM_SIZE } };
    const rough = (quality) => ({ film: { ...real.film, roughCut: { ...real.film.roughCut, quality } } });
    const at = (config) => ['rough', 'preview', 'film'].map((tier) => { try { return filmRunSettings({ config, tier }).quality; } catch (error) { return error.message.split(' ')[0]; } });
    // Three unlike numbers, one at each key: each tier takes its own key's.
    expect(at(configWith(block({ quality: 17, previewQuality: 21 }), { ...sized, ...rough(33) }))).toEqual([21, 21, 17]);
    // The rough cut's number moves, or is gone: no tier of the film command sees it.
    expect(at(configWith(block({ quality: 17, previewQuality: 21 }), { ...sized, ...rough(5) }))).toEqual([21, 21, 17]);
    expect(at(configWith(block({ quality: 17, previewQuality: 21 }), { ...sized, ...rough(null) }))).toEqual([21, 21, 17]);
    // Its own key empty: each tier stops by the name of its own key, and the other tier's number is not taken for it.
    expect(at(configWith(block({ quality: 17, previewQuality: null }), { ...sized, ...rough(33) }))).toEqual(['tools.film.previewQuality', 'tools.film.previewQuality', 17]);
    expect(at(configWith(block({ quality: null, previewQuality: 21 }), { ...sized, ...rough(33) }))).toEqual([21, 21, 'tools.film.quality']);
    // A block that has lost the key, or holds something there that is no number, stops a preview-size run in the same words.
    const { previewQuality: _gone, ...lost } = block({ quality: 17 });
    for (const film of [lost, block({ quality: 17, previewQuality: '14' }), block({ quality: 17, previewQuality: Number.NaN })]) {
      for (const tier of ['rough', 'preview']) expect(() => filmRunSettings({ config: configWith(film, { ...sized, ...rough(33) }), tier })).toThrow(/^tools\.film\.previewQuality holds no number: a run at the preview's size \(the tiers rough and preview\) reads its quality there and nowhere else, and no other number stands in for it$/);
    }
  });

  // The lead's ruling FC-39 of Dec 14, 2026, row 6: a quality is a finite number above 0 and at most 51, a fraction taken.
  it('take a quality above 0 and at most 51, a fraction among them, and refuse every other number in words that name the key, the value and the range, at each of the two keys', () => {
    const sized = { formats: { ...real.formats, film: FILM_SIZE } };
    expect([FILM_QUALITY_AT, PREVIEW_QUALITY_AT, QUALITY_MOST]).toEqual(['tools.film.quality', 'tools.film.previewQuality', 51]);
    const words = (at, value) => `${at} is ${value}: a quality is a number above 0 and at most 51, a fraction taken, and nothing is drawn or encoded with another`;
    // The film tier reads tools.film.quality; the other key holds a number that is no quality, and is not asked.
    const film = (quality) => () => filmRunSettings({ config: configWith(block({ quality, previewQuality: 60 }), sized), tier: 'film' });
    // The tiers rough and preview read tools.film.previewQuality; the other key is not asked either.
    const preview = (tier) => (previewQuality) => () => filmRunSettings({ config: configWith(block({ quality: -1, previewQuality }), sized), tier });
    const TAKEN = [51, 50.999, 14.5, 1, 0.001, Number.MIN_VALUE];
    const REFUSED = [[0, '0'], [-0.001, '-0.001'], [-1, '-1'], [51.001, '51.001'], [52, '52'], [1000, '1000']];
    for (const value of TAKEN) expect(film(value)().quality, `film ${value}`).toBe(value);
    for (const [value, said] of REFUSED) expect(film(value), `film ${value}`).toThrow(new Error(words('tools.film.quality', said)));
    // A number that is not finite is a number to the kept refusal of this key, and is refused here.
    for (const [value, said] of [[Infinity, 'Infinity'], [-Infinity, '-Infinity'], [NaN, 'NaN']]) expect(film(value), `film ${said}`).toThrow(new Error(words('tools.film.quality', said)));
    for (const tier of ['rough', 'preview']) {
      for (const value of TAKEN) expect(preview(tier)(value)().quality, `${tier} ${value}`).toBe(value);
      for (const [value, said] of REFUSED) expect(preview(tier)(value), `${tier} ${value}`).toThrow(new Error(words('tools.film.previewQuality', said)));
    }
    // Where a key holds no number its kept refusal speaks, letter for letter, and not the new one.
    expect(film(null)).toThrow(new Error('tools.film.quality is not named (it reads null): no chunk of the film tier is drawn or encoded until the lead names it, after a measure on a first real chunk'));
    expect(preview('preview')(null)).toThrow(/^tools\.film\.previewQuality holds no number: /);
    expect(preview('preview')(Infinity)).toThrow(/^tools\.film\.previewQuality holds no number: /);
    // The words alone, for a value no caller hands in.
    expect(qualityFault('a.key', 14.5)).toBeNull();
    expect(qualityFault('a.key', '14')).toBe(words('a.key', '"14"'));
    expect(qualityFault('a.key', undefined)).toBe(words('a.key', 'undefined'));
    // The two numbers of the tree today are qualities, and the ruling's ground stands: the film command hands the encoder 8-bit pictures.
    expect(qualityFault(PREVIEW_QUALITY_AT, real.tools.film.previewQuality)).toBeNull();
    if (real.tools.film.quality !== null) expect(qualityFault(FILM_QUALITY_AT, real.tools.film.quality)).toBeNull();
    expect(real.tools.animatic.file.pixelFormat).toBe('yuv420p');
  });

  it('refuse a chunk of the film tier while its quality is null', () => {
    const sized = { formats: { ...real.formats, film: FILM_SIZE } };
    expect(() => filmRunSettings({ config: configWith(block(), sized), tier: 'film' })).toThrow(/tools\.film\.quality is not named \(it reads null\): no chunk of the film tier is drawn or encoded/);
    expect(() => filmRunSettings({ config: configWith(block({ quality: undefined }), sized), tier: 'film' })).toThrow(/tools\.film\.quality is not named/);
    expect(() => filmRunSettings({ config: configWith(block({ quality: '18' }), sized), tier: 'film' })).toThrow(/tools\.film\.quality is not named/);
  });

  it('read the size of the final from formats.film and from nowhere else', () => {
    expect(sizeNameOf('film')).toBe('film');
    expect([sizeNameOf('preview'), sizeNameOf('rough')]).toEqual(['preview', 'preview']);
    const named = block({ quality: 18, width: 1920, height: 1080 });
    const without = { formats: Object.fromEntries(Object.entries(real.formats).filter(([name]) => name !== 'film')) };
    expect(() => filmRunSettings({ config: configWith(named, without), tier: 'film' })).toThrow(/formats\.film holds no width and height: a run of the tier film reads its size there and nowhere else/);
    const s = filmRunSettings({ config: configWith(named, { formats: { ...real.formats, film: FILM_SIZE } }), tier: 'film' });
    expect([s.width, s.height, s.quality, s.tier, s.folder]).toEqual([3840, 2160, 18, 'film', 'out/work/tests/filmcmd-none/film']);
    // A width and height written into the block, or into the words of film.finalResolution, are read by nobody.
    expect(filmRunSettings({ config: configWith(named), tier: 'preview' }).width).toBe(real.formats.preview.width);
    expect(() => filmRunSettings({ config: configWith(named, { formats: { ...real.formats, film: { width: 3840 } } }), tier: 'film' })).toThrow(/formats\.film holds no width and height/);
  });

  it('hold the film to one frame rate', () => {
    expect(() => filmRunSettings({ config: configWith(block(), { formats: { ...real.formats, preview: { width: 1280, height: 720, fps: 24 } } }), tier: 'preview' })).toThrow(/formats\.preview\.fps is 24 and film\.fps is 30: the film has one frame rate/);
  });

  it('refuse a join with sound while its encoder and bitrate are null, and name no sound where none is asked', () => {
    expect(() => filmRunSettings({ config: configWith(), tier: 'preview', sound: true })).toThrow(/tools\.film\.sound\.encoder and tools\.film\.sound\.bitrate are not named \(they read null\): a join with sound is refused/);
    expect(() => filmRunSettings({ config: configWith(block({ sound: { encoder: 'aac', bitrate: null } })), tier: 'preview', sound: true })).toThrow(/a join with sound is refused/);
    expect(() => filmRunSettings({ config: configWith(block({ sound: undefined })), tier: 'preview', sound: true })).toThrow(/a join with sound is refused/);
    const named = configWith(block({ sound: { encoder: 'aac', bitrate: '256k' } }));
    expect(filmRunSettings({ config: named, tier: 'preview', sound: true }).sound).toEqual({ encoder: 'aac', bitrate: '256k' });
    expect(filmRunSettings({ config: named, tier: 'preview' }).sound).toBeUndefined();
    expect(filmRunSettings({ config: configWith(), tier: 'preview' }).sound).toBeUndefined();
  });

  it('take the lanes, the disk rule, the words of the file, the encoder and the proof from their places in the config', () => {
    const s = filmRunSettings({ config: configWith(), tier: 'preview' });
    expect(s.processes).toBe(real.work.renderProcessesPerMachine);
    expect(s.freeDiskGb).toBe(real.work.freeDiskGb);
    expect(s.file.colour).toEqual(real.tools.animatic.file.colour);
    expect(s.encoder).toEqual({ threads, aqMode, preset, filter: FILTER });
    expect(s.proof).toEqual({ maxMeanDifference: 0.5, everyFrames: 30, ...SECOND });
    expect(() => filmRunSettings({ config: configWith(block({ proof: { everyFrames: 30, ...SECOND } })), tier: 'preview' })).toThrow(/proof\.maxMeanDifference/);
    expect(() => filmRunSettings({ config: configWith(block({ folder: undefined })), tier: 'preview' })).toThrow(/tools\.film\.folder is not named/);
  });
});

describe('the second proof, read from the config', () => {
  it('is wanted whole: a run is refused while its parts or its limit are not named', () => {
    const not = /tools\.film\.proof\.parts \(across, down\) and tools\.film\.proof\.maxPartDifference are not named: no chunk is proven without the second proof/;
    for (const proof of [{ maxMeanDifference: 0.5, everyFrames: 30 }, { maxMeanDifference: 0.5, everyFrames: 30, parts: SECOND.parts, maxPartDifference: null }, { maxMeanDifference: 0.5, everyFrames: 30, maxPartDifference: 3 }, { maxMeanDifference: 0.5, everyFrames: 30, parts: { across: 2 }, maxPartDifference: 3 }, { maxMeanDifference: 0.5, everyFrames: 30, parts: { across: 2, down: 0 }, maxPartDifference: 3 }]) {
      expect(() => filmRunSettings({ config: configWith(block({ proof })), tier: 'preview' })).toThrow(not);
    }
  });

  it('holds the parts to the size of the run: equal parts only', () => {
    const sized = (parts) => configWith(block({ proof: { maxMeanDifference: 0.5, everyFrames: 30, parts, maxPartDifference: 3 } }), { formats: { ...real.formats, film: FILM_SIZE } });
    expect(filmRunSettings({ config: sized({ across: 8, down: 6 }), tier: 'preview' }).proof).toEqual({ maxMeanDifference: 0.5, everyFrames: 30, parts: { across: 8, down: 6 }, maxPartDifference: 3 });
    expect(() => filmRunSettings({ config: sized({ across: 7, down: 6 }), tier: 'preview' })).toThrow(/proof\.parts \(equal parts: across divides the width and down the height\)/);
    expect(() => filmRunSettings({ config: sized({ across: 8, down: 7 }), tier: 'preview' })).toThrow(/proof\.parts \(equal parts/);
  });
});

describe('the take of each shot', () => {
  const sha256OfTake = (path) => sums[path];
  it('is the sha256 of the file the list names, and the frame it starts on', () => {
    const asked = [];
    const takes = takesOfShots({ list: takesList, shots, sha256OfTake: (path) => { asked.push(path); return sums[path]; } });
    expect(takes).toEqual({
      s01: { sha256: 'a'.repeat(64), from: 0, file: 'out/work/takes/a.take.json' },
      s02: { sha256: 'b'.repeat(64), from: 0, file: 'out/work/takes/b.take.json' },
      s03: { sha256: 'a'.repeat(64), from: 40, file: 'out/work/takes/a.take.json' },
    });
    expect(asked).toEqual(['out/work/takes/a.take.json', 'out/work/takes/b.take.json']);
  });

  it('names every shot that has no take, every take whose file is not there, and every name that is no shot', () => {
    expect(() => takesOfShots({ list: null, shots, sha256OfTake })).toThrow(/the list of takes is no list/);
    expect(() => takesOfShots({ list: [takesList], shots, sha256OfTake })).toThrow(/the list of takes is no list/);
    expect(() => takesOfShots({ list: { s01: takesList.s01, s03: { from: 2 } }, shots, sha256OfTake })).toThrow(/2 of the 3 shots have no take in the list: s02, s03/);
    expect(() => takesOfShots({ list: { ...takesList, s04: takesList.s01, end: takesList.s01 }, shots, sha256OfTake })).toThrow(/names 2 that are no shots of the cut list: s04, end/);
    expect(() => takesOfShots({ list: { ...takesList, s02: { take: 'out/work/takes/none.take.json' } }, shots, sha256OfTake })).toThrow(/1 of the 3 shots name a take whose file is not there: s02 \(out\/work\/takes\/none\.take\.json\)/);
    expect(() => takesOfShots({ list: takesList, shots, sha256OfTake: () => 'short' })).toThrow(/3 of the 3 shots name a take whose file is not there/);
    expect(() => takesOfShots({ list: { ...takesList, s03: { take: takesList.s03.take, from: -1 } }, shots, sha256OfTake })).toThrow(/a whole number, 0 or more: s03 \(-1\)/);
    expect(() => takesOfShots({ list: { ...takesList, s01: { take: takesList.s01.take, from: 1.5 } }, shots, sha256OfTake })).toThrow(/a whole number, 0 or more: s01 \(1\.5\)/);
  });
});

// A frame made by code, as tests/tools/film.test.mjs makes it: six upright bands of colours that lean one way, the
// brightness stepping with the frame and rising down the frame.
const COLOURS = [[200, 40, 30], [220, 120, 30], [60, 160, 40], [150, 170, 40], [120, 70, 30], [40, 120, 60]];
const frameBytes = (shot, frame) => encodePng(96, 54, (x, y) => [...COLOURS[(Math.floor(x / 16) + shot) % COLOURS.length].map((v) => Math.max(0, v - frame * 3 + Math.floor(y / 2))), 255]);
function drawer() {
  const calls = [];
  const draw = (chunk, settings) => {
    calls.push({ id: chunk.id, tier: settings?.tier, width: settings?.width });
    mkdirSync(rootPath(chunk.framesFolder), { recursive: true });
    for (let i = 0; i < chunk.frames; i += 1) writeFileSync(rootPath(chunk.framesFolder, `frame-${String(i).padStart(6, '0')}.png`), frameBytes(chunk.index, i));
  };
  return { draw, calls };
}

describe('the command, on frames made by code', () => {
  mkdirSync(rootPath('out', 'work', 'tests'), { recursive: true });
  const scratch = mkdtempSync(rootPath('out', 'work', 'tests', 'filmcmd-'));
  afterAll(() => rmSync(scratch, { recursive: true, force: true }));
  const folder = `out/work/tests/${basename(scratch)}/film`;
  // The quality of a preview-size run is read at its own key (tools.film.previewQuality): here a finer one stands there,
  // because frames this small do not hold the proof at a coarse one (MEASURED: +0.74 in red on a frame of 96 by 54 at quality 29).
  const QUALITY = 12;
  const small = { formats: { ...real.formats, preview: { width: 96, height: 54, fps: 30 }, film: { width: 192, height: 108 } } };
  const config = configWith(block({ folder, previewQuality: QUALITY, proof: { maxMeanDifference: 0.5, everyFrames: 1, ...SECOND } }), small);
  const command = (over = {}) => filmCommand({
    flags: { tier: 'preview', takes: 'takes.json' }, config, cutList, takesList, code: { commit: COMMIT, changed: false },
    sha256OfTake: (path) => sums[path], standing: readStanding, run: runFilm, freeGb: () => 50, when: () => 'Dec 9, 2026, 6:30 PM MT', ...over,
  });
  const written = () => existsSync(rootPath(folder));

  it('with --plan says what it would draw, and why, and writes nothing', async () => {
    const d = drawer();
    const got = await command({ flags: { tier: 'preview', takes: 'takes.json', plan: true }, draw: d.draw });
    expect(got.lines).toEqual([
      `film: tier preview, 96 by 54, 30 frames a second, quality ${QUALITY}, in ${folder}/preview/`,
      'film: 3 chunks, one a shot; 18 frames, 0.6 s; 0 stand and are reused, 3 are drawn',
      'film: s01, frames 0 to 5 (6): drawn (it has no record: it was never encoded and proven)',
      'film: s02, frames 6 to 9 (4): drawn (it has no record: it was never encoded and proven)',
      'film: s03, frames 10 to 17 (8): drawn (it has no record: it was never encoded and proven)',
      'film: lane 1 of at most 2: s03 (8 frames)',
      'film: lane 2 of at most 2: s01, s02 (10 frames)',
      'film: --plan: nothing is drawn, encoded, joined or written',
    ]);
    expect(d.calls).toEqual([]);
    expect([got.drawn, got.reused, got.film]).toEqual([[], [], null]);
    expect(written()).toBe(false);
  });

  it('with --plan draws again a chunk whose record holds no second proof, and reuses the one whose record holds it', async () => {
    const d = drawer();
    const sha = 'f'.repeat(64);
    const within = { pass: true, limit: 3, across: 2, down: 2, worst: { frame: 0, across: 1, down: 1, channel: 'R', value: -1.2 } };
    const standing = (chunks) => ({
      records: Object.fromEntries(chunks.map((c) => [c.id, { id: c.id, key: c.key, parts: c.parts, file: c.file, sha256: sha, frames: c.frames, proof: { pass: true, ...(c.id === 's02' ? { frames: c.frames, parts: within } : {}) } }])),
      files: Object.fromEntries(chunks.map((c) => [c.file, sha])),
    });
    const got = await command({ flags: { tier: 'preview', takes: 'takes.json', plan: true }, draw: d.draw, standing });
    const why = 'its record holds no second proof that passes by 2 by 2 equal parts and the limit 3';
    expect(got.lines.slice(1, 5)).toEqual([
      'film: 3 chunks, one a shot; 18 frames, 0.6 s; 1 stand and are reused, 2 are drawn',
      `film: s01, frames 0 to 5 (6): drawn (${why})`,
      'film: s02, frames 6 to 9 (4): reused',
      `film: s03, frames 10 to 17 (8): drawn (${why})`,
    ]);
    expect(d.calls).toEqual([]);
    expect(written()).toBe(false);
  });

  it('with --plan draws again a chunk whose record\'s proof holds neither a count nor a step, with its reason in words (the lead\'s ruling FC-22 of Dec 14, 2026, point 5)', async () => {
    const d = drawer();
    const sha = 'f'.repeat(64);
    const within = { pass: true, limit: 3, across: 2, down: 2, worst: { frame: 0, across: 1, down: 1, channel: 'R', value: -1.2 } };
    // Each record holds the second proof; s01 holds the count a real record holds, s02 neither a count nor a step,
    // s03 a count made at a step of 30 (its first and last frame of 8).
    const proofs = { s01: { frames: 6 }, s02: {}, s03: { frames: 2, every: 30 } };
    const standing = (chunks) => ({
      records: Object.fromEntries(chunks.map((c) => [c.id, { id: c.id, key: c.key, parts: c.parts, file: c.file, sha256: sha, frames: c.frames, proof: { pass: true, parts: within, ...proofs[c.id] } }])),
      files: Object.fromEntries(chunks.map((c) => [c.file, sha])),
    });
    const got = await command({ flags: { tier: 'preview', takes: 'takes.json', plan: true }, draw: d.draw, standing });
    expect(got.lines.slice(1, 5)).toEqual([
      'film: 3 chunks, one a shot; 18 frames, 0.6 s; 1 stand and are reused, 2 are drawn',
      'film: s01, frames 0 to 5 (6): reused',
      'film: s02, frames 6 to 9 (4): drawn (its record\'s proof holds neither the count of the frames it named nor the step it was made by; the step of today (1) asks 4 of the chunk\'s 4 frame(s): it is drawn again)',
      'film: s03, frames 10 to 17 (8): drawn (its record\'s proof named 2 of the chunk\'s 8 frame(s) at a step of 30; the step of today (1) asks 8, and frame 1 is among them and was not named: it is drawn again)',
    ]);
    expect(d.calls).toEqual([]);
    expect(written()).toBe(false);
  });

  it('refuses, before anything is written, what the lead\'s rulings refuse', async () => {
    const d = drawer();
    await expect(command({ flags: { tier: 'film', takes: 'takes.json' }, draw: d.draw })).rejects.toThrow(/tools\.film\.quality is not named/);
    await expect(command({ flags: { tier: 'preview', takes: 'takes.json', sound: 'out/work/sound.wav' }, draw: d.draw })).rejects.toThrow(/a join with sound is refused/);
    await expect(command({ flags: { tier: 'preview', takes: 'takes.json', sound: true }, draw: d.draw })).rejects.toThrow(/--sound takes the path/);
    await expect(command({ flags: { takes: 'takes.json' }, draw: d.draw })).rejects.toThrow(/give the tier of the run with --tier/);
    await expect(command({ flags: { tier: 'preview', takes: 'takes.json', size: '1920x1080' }, draw: d.draw })).rejects.toThrow(/the film knows no flag --size/);
    await expect(command({ flags: { tier: 'preview', takes: 'takes.json', plan: 'yes' }, draw: d.draw })).rejects.toThrow(/--plan takes no value/);
    await expect(command({ config: configWith(null, small), draw: d.draw })).rejects.toThrow(/holds no block tools\.film/);
    expect(d.calls).toEqual([]);
    expect(written()).toBe(false);
  });

  it('refuses code that no commit holds, a shot without a take, and a run with nothing to draw its frames', async () => {
    const d = drawer();
    await expect(command({ code: { commit: COMMIT, changed: true }, draw: d.draw })).rejects.toThrow(/tracked files differ from the commit/);
    await expect(command({ code: { commit: COMMIT, changed: null }, draw: d.draw })).rejects.toThrow(/tracked files differ from the commit/);
    await expect(command({ code: { commit: null, changed: false }, draw: d.draw })).rejects.toThrow(/git names no commit here/);
    await expect(command({ takesList: { s01: takesList.s01 }, draw: d.draw })).rejects.toThrow(/2 of the 3 shots have no take in the list: s02, s03/);
    await expect(command({ sha256OfTake: () => null, draw: d.draw })).rejects.toThrow(/3 of the 3 shots name a take whose file is not there/);
    await expect(command({ cutList: { byFrame: { shots: [] } }, draw: d.draw })).rejects.toThrow(/the cut list holds no shots by frame/);
    await expect(command({ draw: null })).rejects.toThrow(/nothing draws the frames of a chunk yet: the film of the page is not built/);
    await expect(command({})).rejects.toThrow(/nothing draws the frames of a chunk yet/);
    expect(d.calls).toEqual([]);
    expect(written()).toBe(false);
  });

  it('hands the file of the sound to the join only where --sound is given and its encoder is named', async () => {
    const seen = [];
    const run = async (args) => { seen.push(args); return { drawn: [], reused: ['s01', 's02', 's03'], film: { file: 'f', bytes: 1, frames: 18, seconds: 0.6, sha256: 'x' } }; };
    const named = configWith(block({ folder, previewQuality: QUALITY, proof: { maxMeanDifference: 0.5, everyFrames: 1, ...SECOND }, sound: { encoder: 'aac', bitrate: '256k' } }), small);
    const d = drawer();
    await command({ config: named, flags: { tier: 'preview', takes: 'takes.json', sound: 'out/work/sound/mix.wav' }, draw: d.draw, run });
    await command({ config: named, draw: d.draw, run });
    expect([seen[0].sound, seen[0].settings.sound]).toEqual(['out/work/sound/mix.wav', { encoder: 'aac', bitrate: '256k' }]);
    expect(['sound' in seen[1], seen[1].settings.sound]).toEqual([false, undefined]);
    expect([seen[0].commit, Object.keys(seen[0].takes), seen[0].cutList]).toEqual([COMMIT, ['s01', 's02', 's03'], cutList]);
    expect(written()).toBe(false);
  });

  describe('a run', () => {
    const first = drawer();
    let got;
    beforeAll(async () => { got = await command({ draw: first.draw }); });

    it('draws every chunk at the run\'s tier and size, joins them, and says what it made', () => {
      expect([...first.calls].sort((a, b) => a.id.localeCompare(b.id))).toEqual([{ id: 's01', tier: 'preview', width: 96 }, { id: 's02', tier: 'preview', width: 96 }, { id: 's03', tier: 'preview', width: 96 }]);
      expect([...got.drawn].sort()).toEqual(['s01', 's02', 's03']);
      expect(got.reused).toEqual([]);
      expect(got.film.file).toBe(`${folder}/preview/film.mp4`);
      expect([got.film.frames, got.film.seconds, got.film.commit]).toEqual([18, 0.6, COMMIT]);
      expect(existsSync(rootPath(got.film.file))).toBe(true);
      expect(got.lines.at(-1)).toBe(`film: 3 chunks drawn, 0 reused; the film: ${folder}/preview/film.mp4, ${got.film.bytes} bytes, 18 frames, 0.6 s, sha256 ${got.film.sha256}`);
    });

    it('draws nothing again where nothing changed, and one chunk where its take\'s file changed', async () => {
      const again = drawer();
      const second = await command({ draw: again.draw });
      expect(again.calls).toEqual([]);
      expect(second.reused).toEqual(['s01', 's02', 's03']);
      expect(second.film.sha256).toBe(got.film.sha256);
      expect(second.lines).toContain('film: s01, frames 0 to 5 (6): reused');
      expect(second.lines.filter((line) => /: drawn \(/.test(line))).toEqual([]);
      const third = drawer();
      const moved = await command({ draw: third.draw, sha256OfTake: (path) => (path.endsWith('b.take.json') ? 'd'.repeat(64) : sums[path]) });
      expect(third.calls.map((c) => c.id)).toEqual(['s02']);
      expect(moved.reused).toEqual(['s01', 's03']);
      expect(moved.lines).toContain('film: s02, frames 6 to 9 (4): drawn (its key has changed: its take)');
    });

    it('keeps the chunks of another tier in a folder of their own', async () => {
      const rough = drawer();
      const other = await command({ flags: { tier: 'rough', takes: 'takes.json' }, draw: rough.draw });
      expect(rough.calls.map((c) => c.tier).sort()).toEqual(['rough', 'rough', 'rough']);
      expect(other.film.file).toBe(`${folder}/rough/film.mp4`);
      const again = drawer();
      const back = await command({ draw: again.draw, sha256OfTake: (path) => (path.endsWith('b.take.json') ? 'd'.repeat(64) : sums[path]) });
      expect(again.calls).toEqual([]);
      expect(back.reused).toEqual(['s01', 's02', 's03']);
    });
  });
});

describe('the entry, tools/film.mjs', () => {
  const entry = (...args) => spawnSync('node', [rootPath('tools', 'film.mjs'), ...args], { cwd: rootPath(), encoding: 'utf8' });

  it('hands in nothing that draws: the film of the page is not built', () => {
    const text = readFileSync(rootPath('tools', 'film.mjs'), 'utf8');
    expect(text).toMatch(/^const DRAW = null;$/m);
    expect(text).toMatch(/^ {4}draw: DRAW,$/m);
    expect(text).not.toMatch(/puppeteer|playwright|chromium|launch\(|capture\.mjs|seq-run|still-run/);
  });

  it('stops with one plain line where a flag is missing or is no flag of its own', () => {
    const none = entry();
    expect(none.status).toBe(1);
    expect(none.stderr).toMatch(/^film: give the tier of the run, as in: npm run film -- --tier preview --takes <list> --plan\n$/);
    const noTakes = entry('--tier', 'preview');
    expect([noTakes.status, noTakes.stdout]).toEqual([1, '']);
    expect(noTakes.stderr).toMatch(/^film: give the list of the takes of the shots with --takes/);
    const word = entry('preview');
    expect(word.status).toBe(1);
    expect(word.stderr).toMatch(/^film: the film takes flags alone; "preview" was given\n$/);
  });

  it('refuses the film tier in the repo as it stands, before a list or a take is read', () => {
    const got = entry('--tier', 'film', '--takes', 'out/work/tests/no-such-list.json');
    expect(got.status).toBe(1);
    expect(got.stdout).toBe('');
    // While the quality of the film tier is null (the lead's ruling of Dec 9, 6:10 PM MT) the tier is refused at its
    // settings; once it is named the entry goes on to the list, which is not there.
    if (real.tools.film.quality === null) {
      expect(got.stderr).toMatch(/^film: tools\.film\.quality is not named/);
      expect(got.stderr).not.toMatch(/list of takes/);
    } else expect(got.stderr).toMatch(/^film: the list of takes/);
  });

  it('reads, in the repo as it stands, the preview\'s size and the quality of its own key, and no sound while its encoder is null', () => {
    // Until the second proof's parts and limit stand in the config (the lead names the limit), every run is refused.
    if (typeof real.tools.film.proof.maxPartDifference !== 'number') {
      expect(() => filmRunSettings({ config: real, tier: 'preview' })).toThrow(/tools\.film\.proof\.parts \(across, down\) and tools\.film\.proof\.maxPartDifference are not named/);
      return;
    }
    const settings = filmRunSettings({ config: real, tier: 'preview' });
    expect([settings.width, settings.height, settings.fps]).toEqual([real.formats.preview.width, real.formats.preview.height, real.film.fps]);
    expect(settings.quality).toBe(real.tools.film.previewQuality);
    expect(settings.folder).toBe(`${real.tools.film.folder}/preview`);
    expect(settings.proof).toEqual(real.tools.film.proof);
    expect([settings.processes, settings.freeDiskGb]).toEqual([real.work.renderProcessesPerMachine, real.work.freeDiskGb]);
    expect(sizeNameOf('film')).toBe('film');
    expect([real.formats.film.width, real.formats.film.height]).toEqual([FILM_SIZE.width, FILM_SIZE.height]);
    if (real.tools.film.sound.encoder === null) expect(() => filmRunSettings({ config: real, tier: 'preview', sound: true })).toThrow(/sound/);
  });
});
