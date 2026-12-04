// Tests of `npm run look`. The engine is a stand-in kept beside these tests (capture-standin.mjs):
// it starts no browser and draws a ramp of colour by code. Every look goes into a folder of the
// test's own under out/work/, never into the real look log.
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, utimesSync, existsSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { runLook, lookOfPart, LOOK_LOG } from '../../tools/lib/look-run.mjs';
import { parseLooks, looksDrawn, lookAllowed, unitOfPart, roundOfUnit, lookFile, csvLine, LOOK_COLUMNS } from '../../tools/lib/look-core.mjs';
import { pngSize, decodePng, encodePng } from '../../tools/lib/png.mjs';
import { siteAge, siteFilesOfConfig, newerWords, SITE_PAGE, SITE_FOLDERS, SITE_FILES } from '../../tools/lib/site-age.mjs';
import { mountainTime } from '../../tools/lib/config.mjs';
import { PUBLIC_DIR } from '../../src/core/public-dir.ts';
import * as standIn from './capture-standin.mjs';

const config = readConfig();
const limit = config.work.tuningLooksPerPartPerRound;
const progress = '| Unit | State | Rounds run |\n| --- | --- | --- |\n| `boardwalk` (the look sample) | in progress | 2 | | | | |\n| `gate` | not started | 0 | | | | |\n';
let root;
const capture = { module: standIn, path: 'tests/tools/capture-standin.mjs', standIn: true };
const run = (flags, extra = {}) => runLook({ flags, config, root, capture, read: (p) => (p === 'kit/PROGRESS.md' ? progress : null), ...extra });

beforeEach(() => {
  mkdirSync(rootPath('out', 'work', 'tests'), { recursive: true });
  root = mkdtempSync(rootPath('out', 'work', 'tests', 'look-'));
  standIn.calls.length = 0;
});
afterEach(() => { rmSync(root, { recursive: true, force: true }); });

describe('look: one look', () => {
  it('draws the part at the rough tier and the preview size, keeps the still and its row', async () => {
    const got = await run({ part: 'plank', unit: 'boardwalk' });
    expect(got.code).toBe(0);
    expect(got.record.drawn).toBe(true);
    expect(got.record.judged).toBe(false);
    expect(got.record.round).toBe(3);
    expect(got.record.view).toBe('boardwalk.test');
    const png = readFileSync(join(root, got.record.file));
    expect(pngSize(png)).toMatchObject({ width: config.formats.preview.width, height: config.formats.preview.height });
    const rows = parseLooks(readFileSync(join(root, LOOK_LOG), 'utf8'));
    expect(rows.length).toBe(1);
    expect(rows[0]).toMatchObject({ part: 'plank', unit: 'boardwalk', round: '3', look: '1', of: String(limit), tier: 'rough', sha256: got.record.sha256 });
    expect(Object.keys(rows[0])).toEqual(LOOK_COLUMNS);
    const draw = standIn.calls.find((c) => c.call === 'drawStill');
    expect(draw).toMatchObject({ view: 'boardwalk.test', tier: 'rough', width: 1280, height: 720, diagnostic: null });
    expect(standIn.calls.find((c) => c.call === 'openShowcase')).toMatchObject({ mode: 'capture', tier: 'rough', query: { part: 'plank' } });
    expect(existsSync(join(root, got.record.file.replace(/\.png$/, '.json')))).toBe(true);
  });

  it('gives the same bytes for the same look', async () => {
    const a = await run({ part: 'plank', unit: 'boardwalk', round: '1' });
    const b = await run({ part: 'plank', unit: 'boardwalk', round: '1' });
    expect(a.record.sha256).toBe(b.record.sha256);
    expect(b.record.look).toBe(2);
  });

  it('names a diagnostic view and keeps it apart', async () => {
    const got = await run({ part: 'plank', unit: 'boardwalk', round: '1', diagnostic: 'standins', size: '320x180' });
    expect(got.record.file).toMatch(/look-01-standins\.png$/);
    expect(got.lines.join(' ')).toContain('do not open it');
    expect(pngSize(readFileSync(join(root, got.record.file)))).toMatchObject({ width: 320, height: 180 });
  });
});

describe('look: the limit', () => {
  it(`draws ${limit} looks of a part in a round and then nothing, and says so`, async () => {
    for (let n = 1; n <= limit; n += 1) {
      const got = await run({ part: 'post', unit: 'gate', size: '32x18' });
      expect(got.record.look).toBe(n);
    }
    const draws = standIn.calls.filter((c) => c.call === 'drawStill').length;
    const past = await run({ part: 'post', unit: 'gate', size: '32x18' });
    expect(past.code).toBe(0);
    expect(past.record.drawn).toBe(false);
    expect(past.lines[0]).toContain('nothing drawn');
    expect(past.lines[0]).toContain('review as it stands');
    expect(standIn.calls.filter((c) => c.call === 'drawStill').length).toBe(draws);
    expect(parseLooks(readFileSync(join(root, LOOK_LOG), 'utf8')).length).toBe(limit);
    expect(existsSync(join(root, lookFile('post', 1, limit + 1, null)))).toBe(false);
  });

  it('counts each part and each round by itself', async () => {
    for (let n = 0; n < limit; n += 1) await run({ part: 'post', unit: 'gate', size: '32x18' });
    expect((await run({ part: 'door', unit: 'gate', size: '32x18' })).record.drawn).toBe(true);
    expect((await run({ part: 'post', unit: 'gate', round: '2', size: '32x18' })).record.look).toBe(1);
    expect((await run({ part: 'post', unit: 'gate', size: '32x18' })).record.drawn).toBe(false);
  });
});

describe('look: what stops it', () => {
  it('draws nothing and counts nothing when the engine is not there', async () => {
    const got = await run({ part: 'plank', unit: 'boardwalk' }, { capture: { module: null, path: 'tools/lib/capture.mjs', why: 'tools/lib/capture.mjs does not exist yet' } });
    expect(got.code).toBe(1);
    expect(got.lines[0]).toContain('is not there');
    expect(existsSync(join(root, LOOK_LOG))).toBe(false);
  });

  it('says so when the engine drew a stand-in scene in place of the view, and counts the look', async () => {
    const flagged = { ...standIn, drawStill: async (session, what) => ({ ...(await standIn.drawStill(session, what)), seconds: 2.4818157, record: { standIn: true, standsInFor: what.view, note: null } }) };
    const got = await run({ part: 'plank', unit: 'boardwalk' }, { capture: { module: flagged, path: 'tools/lib/capture.mjs', standIn: false } });
    expect(got.code).toBe(0);
    expect(got.lines.join('\n')).toContain('STAND-IN');
    expect(got.lines.join('\n')).toContain('in place of the view boardwalk.test');
    expect(got.lines[0]).toContain(', 2.482 s.');
    expect(got.record.sceneStandIn).toBe(true);
    expect(got.record.seconds).toBe(2.482);
    const rows = parseLooks(readFileSync(join(root, LOOK_LOG), 'utf8'));
    expect(rows).toHaveLength(1);
    expect(rows[0].drawnBy).toContain('a stand-in scene');
    const plain = await run({ part: 'plank', unit: 'boardwalk' });
    expect(plain.lines.join('\n')).not.toContain('STAND-IN');
    expect(plain.record.sceneStandIn).toBe(false);
  });

  it('counts nothing when the engine gives the wrong size or no PNG', async () => {
    const wrong = { ...standIn, drawStill: async () => ({ png: encodePng(8, 8, () => [0, 0, 0, 255]), sha256: null, seconds: 0 }) };
    const none = { ...standIn, drawStill: async () => ({ png: Buffer.from('no picture'), sha256: null, seconds: 0 }) };
    const broke = { ...standIn, drawStill: async () => { throw new Error('the page did not answer'); } };
    for (const module of [wrong, none, broke]) {
      const got = await run({ part: 'plank', unit: 'boardwalk' }, { capture: { module, path: 'x', standIn: true } });
      expect(got.code).toBe(1);
      expect(got.lines[0]).toContain('nothing counted');
    }
    expect(existsSync(join(root, LOOK_LOG))).toBe(false);
  });

  it('asks for the part, a known unit, a known view and a round', async () => {
    expect((await run({})).code).toBe(1);
    expect((await run({ part: 'plank' })).lines[0]).toContain('--unit');
    expect((await run({ part: 'plank', unit: 'nowhere' })).code).toBe(1);
    expect((await run({ part: 'plank', unit: 'gate', view: 'gate.nothing' })).code).toBe(1);
    expect((await run({ part: 'plank', unit: 'gate', round: '0' })).code).toBe(1);
    expect((await run({ part: 'plank', unit: 'gate', size: '4000x2000' })).lines[0]).toContain('low-tier');
    expect((await run({ part: 'plank', unit: 'heart' })).lines[0]).toContain('--round');
  });
});

describe('look: whether it is of the part asked for', () => {
  const withLook = (look) => ({ ...standIn, drawStill: async (session, what) => ({ ...(await standIn.drawStill(session, what)), record: look === undefined ? { standIn: false } : { standIn: false, look } }) });
  const lineOf = (got) => got.lines.filter((line) => /the part asked for|NOT a look of the part|UNKNOWN whether/.test(line));
  const ask = (look) => run({ part: 'plank', unit: 'boardwalk' }, { capture: { module: withLook(look), path: 'tools/lib/capture.mjs', standIn: false } });

  it('says yes in one line where the engine drew the part and turned the camera to it', async () => {
    const got = await ask({ part: 'plank', drawn: true, from: "the walker's eyes", lookAt: [1, 0.5, 40], awayM: 2.25 });
    expect(got.code).toBe(0);
    expect(lineOf(got)).toEqual(["look: of the part asked for, plank: the camera is turned to it, from the walker's eyes, 2.25 m away."]);
    expect(got.record.ofPart).toBe(true);
  });

  it('says no, with the reason the engine gives, where nothing of the part is drawn or the camera is not turned', async () => {
    const none = await ask({ part: 'plank', drawn: false, why: 'The list draws nothing of this part at this tick: the view is drawn whole.' });
    expect(lineOf(none)).toHaveLength(1);
    expect(lineOf(none)[0]).toContain('NOT a look of the part plank');
    expect(lineOf(none)[0]).toContain('The list draws nothing of this part at this tick');
    expect(none.record.ofPart).toBe(false);
    const inside = await ask({ part: 'plank', drawn: true, lookAt: null, why: "The camera stands inside the part's ball." });
    expect(lineOf(inside)[0]).toContain("NOT a look of the part plank, the view is drawn as it is: The camera stands inside the part's ball.");
    expect(inside.record.ofPart).toBe(false);
    const other = await ask({ part: 'post', drawn: true, lookAt: [0, 0, 0] });
    expect(lineOf(other)[0]).toBe('look: NOT a look of the part plank: the engine\'s record names the part "post".');
    expect(other.record.ofPart).toBe(false);
  });

  it('never reads silence as a yes: a record with no word of the part is UNKNOWN', async () => {
    const got = await ask(undefined);
    expect(lineOf(got)).toHaveLength(1);
    expect(lineOf(got)[0]).toContain('UNKNOWN whether this is a look of the part plank');
    expect(got.record.ofPart).toBe(null);
    expect(lookOfPart('plank', null)).toMatchObject({ ofPart: null });
    expect(lookOfPart('plank', { look: { part: 'plank', drawn: true } })).toMatchObject({ ofPart: false });
    // A look drawn by the stand-in of these tests names no part either, and its line says so.
    expect(lineOf(await run({ part: 'plank', unit: 'boardwalk' }))[0]).toContain('UNKNOWN');
  });
});

describe('look: the built site it draws', () => {
  // The files' own times are set by the test: no clock is read and nothing waits.
  const at = (minute) => new Date(Date.UTC(2026, 0, 5, 12, minute, 0));
  const lay = (path, minute, text = 'x') => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
    utimesSync(join(root, path), at(minute), at(minute));
  };
  const source = `${SITE_FOLDERS[0]}/scenes/gate/draw.ts`;
  const shipped = `${SITE_FOLDERS[1]}/models/gate/door.glb`;

  it('finds no site where none is built, and the look of a stand-in goes on as before', async () => {
    lay(source, 10);
    expect(siteAge(root, config)).toBe(null);
    const got = await run({ part: 'plank', unit: 'boardwalk', size: '32x18' });
    expect(got.code).toBe(0);
    expect(got.record.site).toBe(null);
    expect(got.lines.join('\n')).not.toContain('as built');
  });

  it('draws from a site that is newer than everything it is built from, and says when it was built', async () => {
    lay(source, 10); lay(shipped, 11); lay(SITE_FILES[0], 12);
    for (const path of siteFilesOfConfig(config)) lay(path, 13);
    lay(SITE_PAGE, 20);
    const site = siteAge(root, config);
    expect(site).toMatchObject({ page: SITE_PAGE, builtAt: mountainTime(at(20)), newer: [] });
    expect(site.inputs).toBe(3 + siteFilesOfConfig(config).length);
    const got = await run({ part: 'plank', unit: 'boardwalk', size: '32x18' });
    expect(got.code).toBe(0);
    expect(got.record.site).toEqual({ page: SITE_PAGE, builtAt: mountainTime(at(20)), inputs: site.inputs, newer: 0 });
    expect(got.lines.join('\n')).toContain(`drawn from the site as built ${mountainTime(at(20))}`);
    expect(JSON.parse(readFileSync(join(root, got.record.file.replace(/\.png$/, '.json')), 'utf8')).site.builtAt).toBe(mountainTime(at(20)));
  });

  it('draws nothing and counts nothing where a file the build reads is newer than the site', async () => {
    lay(SITE_PAGE, 20); lay(shipped, 11);
    lay(source, 25);
    const got = await run({ part: 'plank', unit: 'boardwalk', size: '32x18' });
    expect(got.code).toBe(1);
    expect(got.record).toBe(null);
    expect(got.lines[0]).toContain('nothing drawn and nothing counted');
    expect(got.lines[0]).toContain(source);
    expect(got.lines[0]).not.toContain(shipped);
    expect(got.lines[0]).toContain('npm run build');
    expect(got.lines[0]).toContain(mountainTime(at(20)));
    expect(standIn.calls.filter((c) => c.call === 'openShowcase')).toHaveLength(0);
    expect(existsSync(join(root, LOOK_LOG))).toBe(false);
    // The build made again: the same look is drawn, and it is look 1.
    utimesSync(join(root, SITE_PAGE), at(30), at(30));
    const again = await run({ part: 'plank', unit: 'boardwalk', size: '32x18' });
    expect(again.code).toBe(0);
    expect(again.record.look).toBe(1);
  });

  it('holds each kind of file the build reads, the config\'s named files among them, and nothing else', () => {
    lay(SITE_PAGE, 20);
    lay('tests/tools/look.test.mjs', 40); lay('tools/look.mjs', 40); lay('kit/PROGRESS.md', 40); lay('dist/assets/a.js', 40);
    expect(siteAge(root, config).newer).toEqual([]);
    const named = siteFilesOfConfig(config);
    expect(named.length).toBeGreaterThan(0);
    for (const path of named) expect(typeof path).toBe('string');
    const all = [source, shipped, ...SITE_FILES, ...named];
    all.forEach((path, n) => lay(path, 21 + n));
    // The newest first.
    expect(siteAge(root, config).newer).toEqual([...all].reverse());
    expect(siteAge(root, config).inputs).toBe(all.length);
    // A file as old as the site, to the same instant, is not newer than it.
    all.forEach((path) => utimesSync(join(root, path), at(20), at(20)));
    expect(siteAge(root, config).newer).toEqual([]);
    expect(siteFilesOfConfig({})).toEqual([]);
  });

  it('reads the folders and files the build itself reads: the public folder by the engine\'s name for it, the site where the build writes it', () => {
    expect(SITE_FOLDERS).toContain(PUBLIC_DIR);
    expect(new Set(SITE_FOLDERS).size).toBe(SITE_FOLDERS.length);
    for (const path of [...SITE_FOLDERS, ...SITE_FILES, ...siteFilesOfConfig(config)]) expect(existsSync(rootPath(path)), path).toBe(true);
    // The build's own file names where the site goes and reads the source by its folder's name.
    const build = readFileSync(rootPath('vite.config.ts'), 'utf8');
    const out = build.match(/outDir:\s*'([^']+)'/);
    expect(out).not.toBe(null);
    expect(SITE_PAGE).toBe(`${out[1]}/index.html`);
    for (const folder of SITE_FOLDERS.filter((name) => name !== PUBLIC_DIR)) expect(build).toContain(`'./${folder}/`);
    expect(SITE_FILES).toContain('vite.config.ts');
  });

  it('names the first few newer files and counts the rest', () => {
    expect(newerWords(['a', 'b'])).toBe('a, b');
    expect(newerWords(['a', 'b', 'c', 'd', 'e'])).toBe('a, b, c and 2 more');
  });
});

describe('look: the small parts', () => {
  it('reads and writes the look log, commas and quotes included', () => {
    const text = `${csvLine(LOOK_COLUMNS)}\n${csvLine(['Dec 2, 2026, 6:25 PM MT', 'a "b", c', 'gate', 1, 1, 12, 'gate.test', 'rough', 1280, 720, '', 0.5, 'ff', 'out/x.png', 'abc', 'e'])}\n`;
    const rows = parseLooks(text);
    expect(rows.length).toBe(1);
    expect(rows[0].part).toBe('a "b", c');
    expect(rows[0].when).toBe('Dec 2, 2026, 6:25 PM MT');
    expect(looksDrawn(rows, 'a "b", c', 1)).toBe(1);
    expect(lookAllowed(rows, 'other', 1, 12)).toMatchObject({ drawn: 0, allowed: true, next: 1 });
    expect(parseLooks('')).toEqual([]);
  });

  it('finds the unit of a part whatever the shape of the parts list', () => {
    expect(unitOfPart({ units: { gate: { parts: [{ id: 'door' }] }, heart: { parts: [] } } }, 'door')).toBe('gate');
    expect(unitOfPart({ parts: [{ id: 'idol', unit: 'heart' }] }, 'idol')).toBe('heart');
    expect(unitOfPart({ gate: { parts: { door: {} } } }, 'door')).toBe('gate');
    expect(unitOfPart({ units: { gate: { parts: [] } } }, 'door')).toBe(null);
  });

  it('reads the round of a unit from the Units table', () => {
    expect(roundOfUnit(progress, 'boardwalk')).toBe(3);
    expect(roundOfUnit(progress, 'gate')).toBe(1);
    expect(roundOfUnit(progress, 'heart')).toBe(null);
    expect(roundOfUnit(readFileSync(rootPath('kit', 'PROGRESS.md'), 'utf8'), 'spider')).not.toBe(null);
  });

  it('writes a PNG that reads back pixel for pixel', () => {
    const png = encodePng(5, 3, (x, y) => [x * 40, y * 80, 7, 255]);
    const back = decodePng(png);
    expect([back.width, back.height, back.channels]).toEqual([5, 3, 4]);
    expect([...back.data.subarray(4 * (2 * 5 + 3), 4 * (2 * 5 + 3) + 4)]).toEqual([120, 160, 7, 255]);
    expect(pngSize(Buffer.from('nothing'))).toBe(null);
  });
});
