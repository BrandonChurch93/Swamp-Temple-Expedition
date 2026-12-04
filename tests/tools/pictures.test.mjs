// Tests of `crops`, `compare`, `sheet`, `measure`, `pack`, `keep` and `probe`: the cutting, fitting and setting side
// by side of pictures, and the rules of what stands beside what. The pictures are made up by code and small; no
// test opens a picture of the repo, and none draws anything. The run tests write under out/work/, which git ignores.
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { coveringCrops, cropOf, fittedSize, holdsUnmarked, nameInBand, patchMean, patchPlaces, patchRect, patchesAgainst, pictureOf, placeInWords, plain, pngOf, scaled, sideBySide } from '../../tools/lib/picture-core.mjs';
import { picturesSettings } from '../../tools/lib/picture-run.mjs';
import { compareFileName, compareNames, comparePlan, keepPlan, keptNameFault, recordsBeside, stillViewOf, tickWord, packFolder, packNames, probeAddress, probeLabel, stillSays } from '../../tools/lib/judge-core.mjs';
import { rectsOf, runCrops } from '../../tools/crops.mjs';
import { runCompare } from '../../tools/compare.mjs';
import { sha256OfFile } from '../../tools/lib/record.mjs';
import { runSheet } from '../../tools/sheet.mjs';
import { measuresTable, runPatches } from '../../tools/measure.mjs';
import { runPack } from '../../tools/pack.mjs';
import { runKeep } from '../../tools/keep.mjs';

const config = readConfig();
const settings = picturesSettings(config);
const views = Object.entries(config.views);
const none = (v) => !v.beside || v.beside === 'none';
const [withPicture] = views.find(([, v]) => config.units[v.unit] && !none(v));
const [lookTargetView] = views.find(([id, v]) => config.units[v.unit] && none(v) && !views.some(([other, o]) => other !== id && o.unit === v.unit && !none(o)));
const [walkersStill] = views.find(([id, v]) => config.units[v.unit] && none(v) && views.some(([other, o]) => other !== id && o.unit === v.unit && !none(o)));
const [wholeView] = views.find(([, v]) => !config.units[v.unit]);

/** A made-up picture: every pixel its own colour, so that a moved or changed pixel shows. */
function madeUp(width, height, salt = 0) {
  const p = plain(width, height, [0, 0, 0]);
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) { const i = (y * width + x) * 4; p.data[i] = (x * 7 + salt) % 256; p.data[i + 1] = (y * 5 + salt * 3) % 256; p.data[i + 2] = (x + y + salt * 11) % 256; }
  return p;
}
const ground = [10, 20, 30];
const insideAny = (x, y, rects) => rects.some((r) => x >= r.x && x < r.x + r.width && y >= r.y && y < r.y + r.height);

describe('cutting and fitting', () => {
  it('a crop is the still\'s own pixels, and a crop that leaves the still is refused', () => {
    const still = madeUp(40, 30);
    const crop = cropOf(still, { x: 5, y: 7, width: 12, height: 9 });
    for (let y = 0; y < 9; y += 1) for (let x = 0; x < 12; x += 1) for (let k = 0; k < 4; k += 1) expect(crop.data[(y * 12 + x) * 4 + k]).toBe(still.data[((y + 7) * 40 + x + 5) * 4 + k]);
    expect(() => cropOf(still, { x: 30, y: 0, width: 12, height: 9 })).toThrow(/does not lie inside/);
  });

  it('the covering crops cover every pixel of a still, and none is larger than the largest side', () => {
    for (const [w, h, max] of [[config.formats.sceneStill.width, config.formats.sceneStill.height, settings.largestUnscaledPx], [50, 31, 16], [16, 16, 16], [10, 40, 16]]) {
      const crops = coveringCrops({ width: w, height: h }, max);
      expect(crops.every((c) => c.width <= max && c.height <= max && c.x + c.width <= w && c.y + c.height <= h)).toBe(true);
      const covered = new Uint8Array(w * h);
      for (const c of crops) for (let y = c.y; y < c.y + c.height; y += 1) covered.fill(1, y * w + c.x, y * w + c.x + c.width);
      expect(covered.every((v) => v === 1)).toBe(true);
      expect(crops).toHaveLength(Math.ceil(w / max) * Math.ceil(h / max));
    }
  });

  it('a picture is fitted with its shape kept and is never made larger', () => {
    expect(fittedSize({ width: 2720, height: 1530 }, { width: 680, height: 9999 })).toEqual({ width: 680, height: 383 });
    expect(fittedSize({ width: 100, height: 50 }, { width: 400, height: 400 })).toEqual({ width: 100, height: 50 });
    expect(() => scaled(madeUp(10, 10), { width: 20, height: 10 })).toThrow(/never made larger/);
    const flat = scaled(plain(64, 48, [200, 100, 50]), { width: 16, height: 12 });
    expect([...flat.data.subarray(0, 4)]).toEqual([200, 100, 50, 255]);
    expect(scaled(madeUp(9, 9), { width: 9, height: 9 }).data.equals(madeUp(9, 9).data)).toBe(true);
  });

  it('says in words where a crop lies', () => {
    expect(placeInWords({ x: 0, y: 0, width: 10, height: 10 }, { width: 90, height: 90 })).toMatch(/^the upper left of the picture: 10 by 10 pixels from 0 across and 0 down, of 90 by 90$/);
    expect(placeInWords({ x: 40, y: 40, width: 10, height: 10 }, { width: 90, height: 90 })).toMatch(/^the middle of the picture/);
    expect(placeInWords({ x: 80, y: 40, width: 10, height: 10 }, { width: 90, height: 90 })).toMatch(/^the middle right/);
  });

  it('reads and writes a PNG without changing a pixel', () => {
    const p = madeUp(13, 7, 4);
    expect(pictureOf(pngOf(p)).data.equals(p.data)).toBe(true);
  });
});

describe('pictures side by side, unmarked', () => {
  const pictures = [madeUp(30, 20, 1), madeUp(24, 20, 2), madeUp(30, 12, 3), madeUp(8, 8, 4), madeUp(30, 20, 5)];
  const sheet = sideBySide(pictures, { columns: 3, gap: 4, band: 6, ground, bandColour: ground });

  it('holds every picture whole and byte for byte in a place of its own', () => {
    expect(sheet.places).toHaveLength(5);
    sheet.places.forEach((place, i) => expect(holdsUnmarked(sheet, place, pictures[i])).toBe(true));
    for (let a = 0; a < 5; a += 1) for (let b = a + 1; b < 5; b += 1) {
      const p = sheet.places[a].picture; const q = sheet.places[b].picture;
      expect(p.x + p.width <= q.x || q.x + q.width <= p.x || p.y + p.height <= q.y || q.y + q.height <= p.y).toBe(true);
    }
  });

  it('holds nothing else: every pixel outside the pictures is the one plain ground', () => {
    const rects = sheet.places.map((p) => p.picture);
    for (let y = 0; y < sheet.height; y += 1) for (let x = 0; x < sheet.width; x += 1) {
      if (insideAny(x, y, rects)) continue;
      const i = (y * sheet.width + x) * 4;
      if (sheet.data[i] !== ground[0] || sheet.data[i + 1] !== ground[1] || sheet.data[i + 2] !== ground[2]) throw new Error(`a pixel that is not ground at ${x},${y}`);
    }
  });

  it('keeps each band under its own picture, clear of every picture', () => {
    for (const place of sheet.places) {
      expect(place.band.y).toBeGreaterThanOrEqual(place.picture.y + place.picture.height);
      for (const other of sheet.places) { const p = other.picture; const b = place.band; expect(b.x + b.width <= p.x || p.x + p.width <= b.x || b.y + b.height <= p.y || p.y + p.height <= b.y).toBe(true); }
    }
  });

  it('lays a name into its band only: no pixel of a picture and none outside the band changes', () => {
    const named = sideBySide(pictures, { columns: 3, gap: 4, band: 6, ground, bandColour: ground });
    const before = Buffer.from(named.data);
    const place = named.places[1];
    nameInBand(named, place, new Uint8Array(place.band.width * place.band.height).fill(255), [250, 250, 250]);
    named.places.forEach((p, i) => expect(holdsUnmarked(named, p, pictures[i])).toBe(true));
    let changedOutside = 0; let changedInside = 0;
    for (let y = 0; y < named.height; y += 1) for (let x = 0; x < named.width; x += 1) {
      const i = (y * named.width + x) * 4;
      if (named.data[i] === before[i] && named.data[i + 1] === before[i + 1] && named.data[i + 2] === before[i + 2]) continue;
      if (insideAny(x, y, [place.band])) changedInside += 1; else changedOutside += 1;
    }
    expect(changedOutside).toBe(0);
    expect(changedInside).toBe(place.band.width * place.band.height);
  });

  it('refuses to lay a name anywhere but into a band of the sheet', () => {
    const named = sideBySide(pictures.slice(0, 2), { gap: 4, band: 6, ground, bandColour: ground });
    const onPicture = { band: { ...named.places[0].picture } };
    expect(() => nameInBand(named, onPicture, new Uint8Array(onPicture.band.width * onPicture.band.height), [255, 255, 255])).toThrow(/only into a band/);
  });
});

describe('the patch measure', () => {
  const places = patchPlaces(settings.patchesPerView, settings.patchColumns, settings.patchSideOfHeight);

  it('has quality.measures.patchesPerView fixed patches, inside the picture, no two at one place', () => {
    expect(places).toHaveLength(config.quality.measures.patchesPerView);
    const size = { width: 272, height: 153 };
    const rects = places.map((p) => patchRect(p, size));
    expect(rects.every((r) => r.x >= 0 && r.y >= 0 && r.x + r.width <= size.width && r.y + r.height <= size.height && r.width === r.height)).toBe(true);
    expect(new Set(rects.map((r) => `${r.x},${r.y}`)).size).toBe(places.length);
    expect(patchPlaces(settings.patchesPerView, settings.patchColumns, settings.patchSideOfHeight)).toEqual(places);
  });

  it('reads a still against itself as no difference, at any size of the same picture', () => {
    const still = plain(200, 100, [90, 120, 60]);
    const got = patchesAgainst(still, plain(400, 200, [90, 120, 60]), places);
    expect(got.light.meanAbsDifference).toBe(0);
    expect(got.colour.largestDistance).toBe(0);
  });

  it('reads a still that is brighter than its picture as a rise of light, and a tinted one as a distance of colour', () => {
    const got = patchesAgainst(plain(200, 100, [200, 200, 200]), plain(200, 100, [100, 100, 100]), places);
    expect(got.light.meanDifference).toBeGreaterThan(0.3);
    expect(got.patches.every((p) => p.lightDifference > 0)).toBe(true);
    expect(patchesAgainst(plain(200, 100, [100, 100, 160]), plain(200, 100, [100, 100, 100]), places).colour.meanDistance).toBe(60);
    expect(patchMean(plain(4, 4, [255, 255, 255]), { x: 0, y: 0, width: 4, height: 4 }).light).toBe(1);
  });

  it('names for every row of the kit\'s table of measures the command that takes it, or what it waits for', () => {
    const rows = measuresTable(readFileSync(rootPath('kit/07-QUALITY-BAR.md'), 'utf8'));
    expect(rows.length).toBeGreaterThan(8);
    expect(rows.every((r) => Boolean(r.takenBy) !== Boolean(r.waitsFor))).toBe(true);
    expect(rows.find((r) => /^Patches of each test still/.test(r.measure)).takenBy).toMatch(/npm run measure/);
  });
});

describe('what a view is put beside', () => {
  it('a view with a picture: beside that picture, named by export.files.unitStill', () => {
    const plan = comparePlan(config, withPicture);
    expect(plan.beside).toEqual([{ key: config.views[withPicture].beside, file: config.keys[config.views[withPicture].beside].file }]);
    expect(plan.pattern).toBe(config.export.files.unitStill);
    expect(compareNames(plan)).toEqual([`the build: ${withPicture}`, `the picture: ${config.views[withPicture].beside}`]);
  });

  it('a view that stands beside none: beside its look targets, said to be what it was made from', () => {
    const plan = comparePlan(config, lookTargetView);
    expect(plan.lookTargets).toBe(true);
    expect(plan.beside.map((b) => b.key)).toEqual(config.views[lookTargetView].lookTargets);
    expect(plan.pattern).toBe(config.export.files.unitStillLookTargets);
    expect(compareNames(plan)[1]).toMatch(/^look target .*: what this was made from$/);
  });

  it('a walker\'s still is put beside nothing, and the whole film and an unknown view are refused', () => {
    expect(() => comparePlan(config, walkersStill)).toThrow(/walker's still: it is put beside nothing/);
    expect(() => comparePlan(config, wholeView)).toThrow(/belongs to no unit/);
    expect(() => comparePlan(config, 'no.such.view')).toThrow(/is no view of views/);
  });

  it('names a still beside its picture by the pattern of the config', () => {
    const name = compareFileName(config.export.files.unitStill, { unitName: config.units[config.views[withPicture].unit].name, number: '03', width: 1568, height: 520 });
    expect(name.startsWith(config.export.pattern.split(' - ')[0])).toBe(true);
    expect(name).toMatch(/ Beside Its Picture 03 - 1568x520\.png$/);
    expect(name).not.toMatch(/[<>]/);
    expect(() => compareFileName(config.export.files.unitStill, { unitName: 'x', number: '3', width: 1, height: 1 })).toThrow(/two digits/);
  });
});

describe('packs, kept files and the probe', () => {
  it('gives a pack\'s files neutral names in the order given', () => {
    expect(packNames(['out/work/compare/compare-a.png', 'x/clip of the unit.mp4', 'b.PNG', 'notes.txt']).map((f) => f.name)).toEqual(['picture-01.png', 'clip-01.mp4', 'picture-02.png', 'file-01.txt']);
    const unit = Object.keys(config.units)[0];
    expect(packFolder(config, unit, 2)).toBe(`${unit}-round-02`);
    expect(() => packFolder(config, 'no-such-unit', 1)).toThrow(/is no unit of units/);
    expect(() => packFolder(config, unit, 0)).toThrow(/whole number from 1/);
  });

  it('keeps a file only in a folder of tools.keep.folders, never in one git ignores, never over repo.maxFileMb', () => {
    const [first] = config.tools.keep.folders;
    expect(keepPlan(config, { file: 'out/work/stills/a.png', to: `${first}/keep/`, bytes: 10 })).toEqual({ to: `${first}/keep/a.png`, record: `${first}/keep/a.png.record.json` });
    expect(keepPlan(config, { file: 'a.png', to: first, name: 'b.png', bytes: 10 }).to).toBe(`${first}/b.png`);
    expect(() => keepPlan(config, { file: 'a.png', to: 'src/core', bytes: 10 })).toThrow(/lies in none of the folders/);
    expect(() => keepPlan(config, { file: 'a.png', to: `${first}/../src`, bytes: 10 })).toThrow(/from its root/);
    expect(() => keepPlan(config, { file: 'a.png', to: `${first}/work/x`, bytes: 10, ignored: [`${first}/work/`] })).toThrow(/which git ignores/);
    expect(() => keepPlan(config, { file: 'a.mp4', to: first, bytes: config.repo.maxFileMb * 1024 * 1024 + 1 })).toThrow(/over repo\.maxFileMb/);
  });

  it('gives the probe\'s address, and labels a cloud run as software whatever the page says', () => {
    expect(probeAddress('http://127.0.0.1:4173/', { tier: 'rough' })).toBe('http://127.0.0.1:4173/?mode=probe&tier=rough');
    expect(probeLabel('x\ndrawn by: SwiftShader (software: not a graphics card)\ny', { cloudRun: false })).toMatchObject({ software: true, label: expect.stringMatching(/^SOFTWARE: /) });
    expect(probeLabel('drawn by: A real card', { cloudRun: true }).software).toBe(true);
    expect(probeLabel('drawn by: A real card', { cloudRun: false })).toEqual({ software: false, label: 'drawn by A real card' });
    expect(probeLabel('no such line', { cloudRun: false }).label).toMatch(/^UNKNOWN/);
  });
});

describe('the commands, run on made-up pictures', () => {
  const scratch = 'out/work/test-pictures';
  const at = (name) => `${scratch}/${name}`;
  const besideKey = config.views[withPicture].beside;
  const small = 64;
  // The config as it stands, with the scratch folders, a small largest side and a made-up picture in the place of one key.
  const made = {
    ...config,
    keys: { ...config.keys, [besideKey]: { ...config.keys[besideKey], file: at('picture.png') } },
    tools: { ...config.tools, pictures: { ...config.tools.pictures, largestUnscaledPx: 400, sheetCellPx: 40, folders: Object.fromEntries(Object.keys(config.tools.pictures.folders).map((k) => [k, at(k)])) } },
  };
  const stillPicture = madeUp(120, 68, 9);
  beforeAll(() => {
    rmSync(rootPath(scratch), { recursive: true, force: true });
    mkdirSync(rootPath(scratch), { recursive: true });
    writeFileSync(rootPath(at('still.png')), pngOf(stillPicture));
    writeFileSync(rootPath(at('picture.png')), pngOf(madeUp(240, 136, 2)));
    writeFileSync(rootPath(at('large.png')), pngOf(madeUp(500, 90, 6)));
    for (let i = 0; i < 5; i += 1) writeFileSync(rootPath(at(`s${i}.png`)), pngOf(madeUp(80 + i * 8, 60, i)));
  });
  afterAll(() => rmSync(rootPath(scratch), { recursive: true, force: true }));
  const read = (file) => pictureOf(readFileSync(rootPath(file)));

  it('crops: full-size crops that cover the still, each the still\'s own pixels, with where each lies in the record', () => {
    const got = runCrops(made, { still: at('still.png'), max: small });
    expect(got.crops).toHaveLength(4);
    for (const c of got.crops) expect(read(c.file).data.equals(cropOf(stillPicture, c).data)).toBe(true);
    const record = JSON.parse(readFileSync(rootPath(got.folder, 'record.json'), 'utf8'));
    expect(record.scaled).toBe(false);
    expect(record.crops[0].where).toMatch(/left of the picture: 64 by 64 pixels from 0 across and 0 down, of 120 by 68$/);
    expect(rectsOf(['--still', 'x', '--at', '1,2,3,4', '--at=5,6,7,8'])).toEqual([{ x: 1, y: 2, width: 3, height: 4 }, { x: 5, y: 6, width: 7, height: 8 }]);
    expect(() => rectsOf(['--at', '1,2,3'])).toThrow(/four whole numbers/);
  });

  it('compare: the still beside its picture, each found again in the file byte for byte, the names under them', () => {
    const got = runCompare(made, { view: withPicture, still: at('still.png'), number: '01' });
    const out = read(got.file);
    expect(got.file.split('/').pop()).toBe(compareFileName(config.export.files.unitStill, { unitName: config.units[config.views[withPicture].unit].name, number: '01', width: out.width, height: out.height }));
    expect(out.width).toBeLessThanOrEqual(made.tools.pictures.largestUnscaledPx);
    const record = JSON.parse(readFileSync(rootPath(`${got.file}.json`), 'utf8'));
    expect(record.pictures.map((p) => p.what)).toEqual(['still', besideKey]);
    expect(holdsUnmarked({ ...out, places: [] }, { picture: record.pictures[0].place }, stillPicture)).toBe(true);
    expect(holdsUnmarked({ ...out, places: [] }, { picture: record.pictures[1].place }, scaled(read(at('picture.png')), record.pictures[1].place))).toBe(true);
    // The names are there, and only in the bands: some pixel of each band is no longer ground.
    for (const p of record.pictures) {
      let lit = 0;
      for (let y = p.nameIn.y; y < p.nameIn.y + p.nameIn.height; y += 1) for (let x = p.nameIn.x; x < p.nameIn.x + p.nameIn.width; x += 1) if (out.data[(y * out.width + x) * 4] !== settings.ground[0]) lit += 1;
      expect(lit).toBeGreaterThan(0);
      expect(p.nameIn.y).toBeGreaterThanOrEqual(p.place.y + p.place.height);
    }
    expect(record.standIn).toBeNull();
    // A still whose own record says it is a stand-in is named as one in its band.
    writeFileSync(rootPath(at('still.json')), JSON.stringify({ drawn: { standIn: true } }));
    const flagged = JSON.parse(readFileSync(rootPath(`${runCompare(made, { view: withPicture, still: at('still.png') }).file}.json`), 'utf8'));
    expect(flagged.standIn).toBe(true);
    expect(flagged.pictures[0].name).toMatch(/, a stand-in$/);
    // That record says nothing of a view or a state, and the record of the comparison says so.
    expect(flagged.still).toEqual({ view: null, state: null, tick: null, tickAsked: null, ofState: null });
    // The still's own record names its view and the state of the world it was drawn in (npm run still, a view of
    // the world): the record of the comparison carries both, for the gate of Phase 3 to hold against views.<view>.state.
    const state = { preset: 'a.preset.of.the.test', tick: 12 };
    const own = { sha256: sha256OfFile(rootPath(at('still.png'))), drawn: { standIn: false, view: withPicture, tick: state.tick, state }, view: { id: withPicture, state, camera: null, note: null, tick: state.tick, tickAsked: null, ofState: true } };
    writeFileSync(rootPath(at('still.json')), JSON.stringify(own));
    const judged = JSON.parse(readFileSync(rootPath(`${runCompare(made, { view: withPicture, still: at('still.png') }).file}.json`), 'utf8'));
    expect(judged.standIn).toBe(false);
    expect(judged.still).toEqual({ view: withPicture, state, tick: state.tick, tickAsked: null, ofState: true });
    // A record that names another file's sha256 is not this still's record: nothing is taken from it.
    writeFileSync(rootPath(at('still.json')), JSON.stringify({ ...own, sha256: 'f'.repeat(64) }));
    const stale = JSON.parse(readFileSync(rootPath(`${runCompare(made, { view: withPicture, still: at('still.png') }).file}.json`), 'utf8'));
    expect(stale.standIn).toBeNull();
    expect(stale.still).toBeNull();
    expect(stale.standInSays).toMatch(/^UNKNOWN.*another file/);
    // A record that is the still's own and holds no word on a stand-in says UNKNOWN, never "no stand-in".
    const { standIn: _word, ...drawnWithout } = own.drawn;
    writeFileSync(rootPath(at('still.json')), JSON.stringify({ ...own, drawn: drawnWithout }));
    const silent = JSON.parse(readFileSync(rootPath(`${runCompare(made, { view: withPicture, still: at('still.png') }).file}.json`), 'utf8'));
    expect(silent.standIn).toBeNull();
    expect(silent.standInSays).toMatch(/^UNKNOWN.*does not say/);
    expect(silent.still).toEqual({ view: withPicture, state, tick: state.tick, tickAsked: null, ofState: true });
    // A working still (npm run still -- --tick <n>: not the state its view names) is put beside no picture, and one
    // whose record of a view does not say `ofState` is not either: nothing is written of them.
    const compared = () => readdirSync(rootPath(made.tools.pictures.folders.compare)).filter((name) => /\.png(\.json)?$/.test(name)).map((name) => `${name} ${sha256OfFile(rootPath(made.tools.pictures.folders.compare, name))}`).sort();
    const stood = compared();
    const asked = state.tick + 467;
    const working = { ...own, drawn: { ...own.drawn, tick: asked, tickAsked: asked, ofState: false }, view: { ...own.view, tick: asked, tickAsked: asked, ofState: false } };
    writeFileSync(rootPath(at('still.json')), JSON.stringify(working));
    expect(() => runCompare(made, { view: withPicture, still: at('still.png') })).toThrow(new RegExp(`still\\.png: the still is a working one, by its own record: it was drawn at tick ${asked}, the tick asked for, and the state its view names is the preset ${state.preset} at tick ${state.tick}\\. A working still is never the judged one and is put beside no picture\\. Draw the view without --tick\\. Nothing is written\\.`));
    expect(stillSays(working, working.sha256)).toMatchObject({ refuse: expect.stringMatching(/working one/), still: { tickAsked: asked, ofState: false } });
    const { ofState: _was, ...viewBefore } = own.view;
    writeFileSync(rootPath(at('still.json')), JSON.stringify({ ...own, view: viewBefore }));
    expect(() => runCompare(made, { view: withPicture, still: at('still.png') })).toThrow(/does not say that it was drawn in the state its view names \(no view\.ofState\).*Draw the still again.*Nothing is written\./);
    for (const word of ['true', 1, null]) expect(stillSays({ ...own, view: { ...own.view, ofState: word } }, own.sha256).refuse).toMatch(/does not say/);
    expect(compared()).toEqual(stood);
    // The still's own record in the state its view names is taken as before; one with no record, another file's
    // record, or a record that is no view of the world is not refused here.
    expect(stillSays(own, own.sha256).refuse).toBeNull();
    expect(stillSays({ drawn: { standIn: true } }, 'a').refuse).toBeNull();
    expect(stillSays({ ...working, sha256: 'f'.repeat(64) }, own.sha256).refuse).toBeNull();
    for (const word of ['yes', 1, null]) expect(stillSays({ drawn: { standIn: word } }, 'a').standIn).toBeNull();
    expect(stillSays(null, 'a')).toEqual({ standIn: null, says: expect.stringMatching(/^UNKNOWN: no record/), still: null, refuse: null });
    rmSync(rootPath(at('still.json')));
    expect(() => runCompare(made, { view: walkersStill, still: at('still.png') })).toThrow(/walker's still/);
    expect(() => runCompare(made, { view: withPicture, still: at('no-such.png') })).toThrow(/no such file/);
  });

  it('sheet: the stills in rows, each fitted whole and found again byte for byte, with no name when none is asked for', () => {
    const stills = [0, 1, 2, 3, 4].map((i) => at(`s${i}.png`));
    const got = runSheet(made, { stills, columns: 3, name: 'trial', names: null });
    const out = read(got.file);
    const record = JSON.parse(readFileSync(rootPath(`${got.file}.json`), 'utf8'));
    expect(record.columns).toBe(3);
    const rects = record.stills.map((s) => s.place);
    record.stills.forEach((s, i) => expect(holdsUnmarked({ ...out, places: [] }, { picture: s.place }, scaled(read(stills[i]), s.place))).toBe(true));
    for (let y = 0; y < out.height; y += 1) for (let x = 0; x < out.width; x += 1) {
      if (insideAny(x, y, rects)) continue;
      const i = (y * out.width + x) * 4;
      if (out.data[i] !== settings.ground[0] || out.data[i + 1] !== settings.ground[1] || out.data[i + 2] !== settings.ground[2]) throw new Error(`a pixel that is not ground at ${x},${y}`);
    }
    expect(new Set(rects.map((r) => r.y + r.height)).size).toBe(2);
  });

  it('measure: writes the patches of the still against its picture, and reads the last record on the next run', () => {
    const first = runPatches(made, { view: withPicture, still: at('still.png') });
    expect(first.record.patches).toHaveLength(config.quality.measures.patchesPerView);
    expect(first.record.before).toBeNull();
    expect(first.record.passLine).toMatch(/^none/);
    expect(runPatches(made, { view: withPicture, still: at('still.png') }).record.before.light).toEqual(first.record.light);
    expect(() => runPatches(made, { view: lookTargetView, still: at('still.png') })).toThrow(/stands beside no picture/);
  });

  it('pack: neutral names, a still larger than a reviewer sees unscaled as full-size crops, the key outside the pack', () => {
    const unit = config.views[withPicture].unit;
    const got = runPack(made, { unit, round: 1, files: [at('still.png'), at('large.png')] });
    const inPack = readdirSync(rootPath(got.folder)).sort();
    expect(inPack).toEqual(['picture-01.png', 'picture-02-crop-01.png', 'picture-02-crop-02.png']);
    expect(got.keyFile.startsWith(`${got.folder}/`)).toBe(false);
    expect(inPack.some((f) => /key|json/.test(f))).toBe(false);
    for (const f of inPack) { const p = read(`${got.folder}/${f}`); expect(Math.max(p.width, p.height)).toBeLessThanOrEqual(made.tools.pictures.largestUnscaledPx); }
    const large = read(at('large.png'));
    for (const f of got.files.filter((k) => k.crop)) expect(read(`${got.folder}/${f.name}`).data.equals(cropOf(large, f.crop).data)).toBe(true);
    expect(readFileSync(rootPath(got.folder, 'picture-01.png')).equals(readFileSync(rootPath(at('still.png'))))).toBe(true);
    expect(existsSync(rootPath(got.keyFile))).toBe(true);
  });

  it('keep: copies a working still as what it is, with the tick in its name and in its record, and refuses a name that drops the tick', () => {
    // The lead's ruling of Dec 3, 2026, 7:19 PM MT. The still's record lies beside it as `npm run still` writes it: the same name with .json.
    const to = `${scratch}/kept`;
    const free = { ignores: () => false };
    const tick = 479;
    const recordOf = (view) => JSON.stringify({ tool: 'still', made: '2026-12-03T19:00:00.000Z', drawn: { kind: 'still', standIn: true }, standIns: [], view });
    const working = `view-${withPicture}${tickWord(tick)}-rough.png`;
    writeFileSync(rootPath(at(working)), pngOf(stillPicture));
    writeFileSync(rootPath(at(working.replace(/\.png$/, '.json'))), recordOf({ id: withPicture, state: { preset: 'a.preset', tick: 12 }, tick, tickAsked: tick, ofState: false }));
    expect(recordsBeside(at(working))).toContain(at(working.replace(/\.png$/, '.json')));
    const got = runKeep(config, { file: at(working), to }, free);
    expect(got.to).toBe(`${to}/${working}`);
    const record = JSON.parse(readFileSync(rootPath(got.record), 'utf8'));
    expect(record.view).toEqual({ id: withPicture, tick, tickAsked: tick, ofState: false });
    expect(record.working).toMatch(new RegExp(`a working still: the view ${withPicture.replace('.', '\\.')} at tick ${tick}, the tick asked for, NOT the state the view names`));
    expect(record.madeWith.record.view).toMatchObject({ tick, tickAsked: tick, ofState: false });
    // A name that drops the tick is refused, and nothing is written; one that holds it is taken.
    expect(() => runKeep(config, { file: at(working), to, name: `view-${withPicture}.png` }, free)).toThrow(/drops the tick: the still is of the view .* at tick 479, the tick asked for.*view\.ofState is false.*Nothing was kept/);
    expect(existsSync(rootPath(to, `view-${withPicture}.png`))).toBe(false);
    expect(runKeep(config, { file: at(working), to, name: `chosen${tickWord(tick)}.png` }, free).to).toBe(`${to}/chosen${tickWord(tick)}.png`);
    // The record itself, kept as a file, is held to the same rule.
    expect(() => runKeep(config, { file: at(working.replace(/\.png$/, '.json')), to, name: 'judged.json' }, free)).toThrow(/drops the tick/);
    // A still in the state its view names takes any name, and its kept record says so; a file with no record beside it is kept as before.
    writeFileSync(rootPath(at('judged.png')), pngOf(stillPicture));
    writeFileSync(rootPath(at('judged.json')), recordOf({ id: withPicture, state: { preset: 'a.preset', tick: 12 }, tick: 12, tickAsked: null, ofState: true }));
    const judged = runKeep(config, { file: at('judged.png'), to, name: 'any-name.png' }, free);
    const judgedRecord = JSON.parse(readFileSync(rootPath(judged.record), 'utf8'));
    expect(judgedRecord.view).toEqual({ id: withPicture, tick: 12, tickAsked: null, ofState: true });
    expect(judgedRecord.working).toBeUndefined();
    const bare = JSON.parse(readFileSync(rootPath(runKeep(config, { file: at('s0.png'), to }, free).record), 'utf8'));
    expect(bare.view).toBeUndefined();
    expect(bare.madeWith).toMatch(/no record lay beside/);
    // The words of the record alone decide: a tick asked for with no word of the state is held too; no tick asked, nothing to drop.
    expect(keptNameFault(stillViewOf({ view: { id: 'a.view', tick: 5, tickAsked: 5 } }), 'a.png')).toMatch(/view\.ofState is not there/);
    expect(keptNameFault(stillViewOf({ view: { id: 'a.view', tick: 5, tickAsked: 5, ofState: true } }), 'a.png')).toBeNull();
    expect(keptNameFault(stillViewOf({ view: { id: 'a.view' } }), 'a.png')).toBeNull();
    expect(keptNameFault(stillViewOf({ drawn: {} }), 'a.png')).toBeNull();
    // Only a record that says so itself makes a working still: one with no word of the state is not called one.
    expect(stillViewOf({ view: { id: 'a.view', tick: 5 } })).toEqual({ id: 'a.view', tick: 5, tickAsked: null, ofState: null, working: false });
  });

  it('pack: takes a working still, and the private key alone says beside its source that it is one and at which tick', () => {
    const unit = config.views[withPicture].unit;
    const tick = 479;
    const working = `view-${withPicture}${tickWord(tick)}-rough.png`;
    const got = runPack(made, { unit, round: 2, files: [at(working), at('judged.png'), at('still.png')] });
    const key = JSON.parse(readFileSync(rootPath(got.keyFile), 'utf8'));
    expect(key.files.map((f) => [f.source, f.working])).toEqual([[at(working), `a working still, at tick ${tick}`], [at('judged.png'), undefined], [at('still.png'), undefined]]);
    expect(got.keyFile.startsWith(`${got.folder}/`)).toBe(false);
    expect(readdirSync(rootPath(got.folder)).sort()).toEqual(['picture-01.png', 'picture-02.png', 'picture-03.png']);
  });

  it('keep: refuses a place git ignores and a folder that is none of its own, and writes nothing there', () => {
    expect(() => runKeep(config, { file: at('still.png'), to: scratch })).toThrow(/git ignores/);
    expect(() => runKeep(config, { file: at('still.png'), to: 'src/core' })).toThrow(/lies in none of the folders/);
    expect(() => runKeep(config, { file: at('no-such.png'), to: config.tools.keep.folders[0] })).toThrow(/no such file/);
    expect(existsSync(rootPath(scratch, 'still.png.record.json'))).toBe(false);
  });
});
