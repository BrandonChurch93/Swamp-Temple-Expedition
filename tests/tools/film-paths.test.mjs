// Tests of tools/lib/film-paths.mjs: the one place that says where the joined film of a tier and its record lie. The
// run at the end is on frames made by code, 96 by 54, in a folder of its own under out/work/tests/, made by the run and
// removed by it: no test here opens a page, draws the world or makes a film.
import { afterAll, describe, expect, it } from 'vitest';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { filmRunSettings } from '../../tools/lib/film-command.mjs';
import { filmSettings } from '../../tools/lib/film-core.mjs';
import { FILM_FILE, FILM_RECORD, filmFileIn, filmFilePath, filmRecordIn, filmRecordPath, filmTierFolder } from '../../tools/lib/film-paths.mjs';
import { runFilm } from '../../tools/lib/film-run.mjs';
import { encodePng } from '../../tools/lib/png.mjs';

const source = (...path) => readFileSync(rootPath(...path), 'utf8');
// The rows of a source file that are code: no row that is a comment alone.
const codeOf = (text) => text.split('\n').filter((row) => !/^\s*(\/\/|\/\*|\*)/.test(row)).join('\n');

mkdirSync(rootPath('out', 'work', 'tests'), { recursive: true });
const scratch = `out/work/tests/${basename(mkdtempSync(rootPath('out', 'work', 'tests', 'film-paths-')))}`;
afterAll(() => rmSync(rootPath(scratch), { recursive: true, force: true }));

describe('the paths of the film', () => {
  it('names the joined film and its record once', () => {
    expect(FILM_FILE).toBe('film.mp4');
    expect(FILM_RECORD).toBe('film.json');
  });

  it('gives the folder of a tier from tools.film.folder and the tier, closing strokes taken off', () => {
    expect(filmTierFolder('out/work/film', 'preview')).toBe('out/work/film/preview');
    expect(filmTierFolder('out/work/film/', 'film')).toBe('out/work/film/film');
    expect(filmTierFolder('out/work/film///', 'rough')).toBe('out/work/film/rough');
    const folder = readConfig().tools.film.folder;
    for (const tier of ['rough', 'preview', 'film']) expect(filmTierFolder(folder, tier)).toBe(`${folder.replace(/\/+$/, '')}/${tier}`);
  });

  it('refuses a folder that is no word and a tier that is not one plain name, in words', () => {
    for (const folder of [undefined, null, '', '  ', 7, {}]) expect(() => filmTierFolder(folder, 'preview'), JSON.stringify(folder)).toThrow(/tools\.film\.folder is not named/);
    for (const tier of [undefined, null, '', ' ', 3, 'a/b', 'a\\b', '.', '..']) expect(() => filmTierFolder('out/work/film', tier), JSON.stringify(tier)).toThrow(/the tier of the film is one plain name; .* was given/);
  });

  it('gives the path of the film and of its record, in a tier\'s folder and from the folder and the tier', () => {
    expect(filmFileIn('out/work/film/preview')).toBe('out/work/film/preview/film.mp4');
    expect(filmRecordIn('out/work/film/preview')).toBe('out/work/film/preview/film.json');
    expect(filmFilePath('out/work/film/', 'preview')).toBe('out/work/film/preview/film.mp4');
    expect(filmRecordPath('out/work/film/', 'preview')).toBe('out/work/film/preview/film.json');
    expect(filmRecordPath('out/work/film', 'film')).toBe('out/work/film/film/film.json');
    for (const none of [undefined, null, '', ' ']) {
      expect(() => filmFileIn(none)).toThrow(/the folder of a tier of the film is not named/);
      expect(() => filmRecordIn(none)).toThrow(/the folder of a tier of the film is not named/);
    }
    expect(() => filmRecordPath('', 'preview')).toThrow(/tools\.film\.folder is not named/);
    expect(() => filmFilePath('out/work/film', 'a/b')).toThrow(/one plain name/);
  });

  it('imports nothing, so that a reader of a path loads this one file alone', () => {
    const code = codeOf(source('tools', 'lib', 'film-paths.mjs'));
    expect(code).not.toMatch(/\bimport\b/);
    expect(code).not.toMatch(/\brequire\s*\(/);
    expect(code).not.toMatch(/\bfrom\s+['"]/);
  });
});

describe('the writer and the paths', () => {
  it('reads the folder of a run from the paths, for every tier', () => {
    const config = readConfig();
    config.tools.film.quality = 12;
    for (const tier of ['rough', 'preview', 'film']) expect(filmRunSettings({ config, tier }).folder).toBe(filmTierFolder(config.tools.film.folder, tier));
    config.tools.film.folder = 'out/work/elsewhere//';
    expect(filmRunSettings({ config, tier: 'preview' }).folder).toBe('out/work/elsewhere/preview');
  });

  it('types neither name a second time: the command and the run take both from the paths', () => {
    for (const file of ['film-command.mjs', 'film-run.mjs']) {
      const code = codeOf(source('tools', 'lib', file));
      expect(code, file).toMatch(/from '\.\/film-paths\.mjs'/);
      expect(code, file).not.toMatch(/film\.json/);
      expect(code, file).not.toMatch(/film\.mp4/);
    }
  });

  it('writes the joined film and its record where the paths say, and nowhere else', async () => {
    const config = readConfig();
    const { threads, aqMode, preset } = config.film.roughCut.encoder;
    const { encoder, codec, pixelFormat, colour, plain, start } = config.tools.animatic.file;
    const settings = filmSettings({
      folder: filmTierFolder(scratch, 'rough'), fps: 30, width: 96, height: 54, tier: 'rough', quality: 12, processes: 2, freeDiskGb: config.work.freeDiskGb,
      encoder: { threads, aqMode, preset, filter: 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p' },
      file: { encoder, codec, pixelFormat, colour, plain, start }, proof: { maxMeanDifference: 0.5, everyFrames: 1 },
    });
    // Frames made by code: upright bands of plain colour, the brightness stepping with the frame and rising down it.
    const colours = [[200, 40, 30], [220, 120, 30], [60, 160, 40], [150, 170, 40], [120, 70, 30], [40, 120, 60]];
    const draw = (chunk) => {
      mkdirSync(rootPath(chunk.framesFolder), { recursive: true });
      for (let i = 0; i < chunk.frames; i += 1) writeFileSync(rootPath(chunk.framesFolder, `frame-${String(i).padStart(6, '0')}.png`), encodePng(96, 54, (x, y) => [...colours[Math.floor(x / 16) % colours.length].map((v) => Math.max(0, v - i * 3 + Math.floor(y / 2))), 255]));
    };
    const cutList = { byFrame: { shots: [{ id: 's01', bar: 1, first: 0, last: 5, frames: 6 }] } };
    const done = await runFilm({ settings, cutList, takes: { s01: { sha256: 'a'.repeat(64) } }, commit: '1'.repeat(40), draw, freeGb: () => 50, when: () => 'a time' });
    expect(done.film.file).toBe(filmFilePath(scratch, 'rough'));
    expect(done.film.file).toBe(`${scratch}/rough/film.mp4`);
    expect(existsSync(rootPath(filmFilePath(scratch, 'rough')))).toBe(true);
    expect(JSON.parse(source(filmRecordPath(scratch, 'rough')))).toEqual(done.film);
    expect(readdirSync(rootPath(scratch, 'rough')).filter((name) => name.startsWith('film.')).sort()).toEqual([FILM_RECORD, FILM_FILE]);
    expect(readdirSync(rootPath(scratch))).toEqual(['rough']);
  });
});
