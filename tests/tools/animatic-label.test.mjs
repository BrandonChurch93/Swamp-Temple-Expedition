// Tests of the shot label of `npm run animatic`: it stands in a plain band under the picture and never
// across it (kit/05-ARCHITECTURE.md, Rendering). The pictures are flat colours that the test writes
// itself as PNG files in a folder git ignores; no picture of `keys` is read and none is changed. The
// letters are drawn as the tool draws them, by ffmpeg, in the serif font of the machine. No clock is read.
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { decodePng, encodePng } from '../../tools/lib/png.mjs';
import { boxOf, fileArgs, labelFits, labelLayout, labelText, roughCutNumbers, setOverBand, shotFrame } from '../../tools/lib/animatic-core.mjs';
import { findSerif, lineMask } from '../../tools/lib/animatic-run.mjs';

// A small frame of the preview's shape, and a flat picture larger than it.
const preview = { width: 320, height: 180 };
const BAND_PART = 1 / 10;
const COLOUR = [96, 142, 73];
const GROUND = [16, 14, 12];
const LETTERS = [205, 198, 186];
const size = { width: 640, height: 360 };
const cutShot = { id: 'm1.3', picture: 'S01', bars: 6, pictureSize: size, frames: 30, move: { kind: 'push in', from: { x: 0.5, y: 0.5, w: 1 }, to: { x: 0.5, y: 0.5, w: 0.8 } } };

let root; let picture; let layout; let label;

beforeAll(() => {
  mkdirSync(rootPath('out', 'work', 'tests'), { recursive: true });
  root = mkdtempSync(rootPath('out', 'work', 'tests', 'label-'));
  // The flat test picture: written by the test, read back from its file.
  const file = `${root}/flat.png`;
  writeFileSync(file, encodePng(size.width, size.height, () => [...COLOUR, 255]));
  const png = decodePng(readFileSync(file));
  const data = new Uint8Array(png.width * png.height * 3);
  for (let p = 0; p < png.width * png.height; p += 1) for (let c = 0; c < 3; c += 1) data[p * 3 + c] = png.data[p * png.channels + c];
  picture = { data, width: png.width, height: png.height, channels: 3 };
  layout = labelLayout(preview, BAND_PART);
  const font = findSerif(undefined, roughCutNumbers(readConfig()).fonts);
  const mask = lineMask({ text: labelText(cutShot), fontFile: font.file, letterSize: 8, width: layout.band.width, height: layout.band.height, x: layout.picture.x, baseline: 10, textFile: `${root}/label.txt` });
  label = { layout, ground: GROUND, letters: LETTERS, mask };
});
afterAll(() => { if (root) rmSync(root, { recursive: true, force: true }); });

/**
 * What is wrong with a frame, read pixel by pixel and by nothing of the code under test but the layout:
 * every pixel of the picture's rectangle is the picture's own colour; outside it and outside the band
 * there is plain ground; the band holds letters, and they keep clear of the picture's edge.
 */
function faultsOf(frame, colour = COLOUR) {
  const faults = [];
  const { picture: at, band } = layout;
  const same = (i, c) => frame[i] === c[0] && frame[i + 1] === c[1] && frame[i + 2] === c[2];
  let across = 0; let beside = 0; let inBand = 0; let firstRow = band.height;
  for (let y = 0; y < preview.height; y += 1) {
    for (let x = 0; x < preview.width; x += 1) {
      const i = (y * preview.width + x) * 3;
      const inPicture = x >= at.x && x < at.x + at.width && y >= at.y && y < at.y + at.height;
      const inTheBand = y >= band.y && y < band.y + band.height;
      if (inPicture) { if (!same(i, colour)) across += 1; } else if (inTheBand) { if (!same(i, GROUND)) { inBand += 1; firstRow = Math.min(firstRow, y - band.y); } } else if (!same(i, GROUND)) beside += 1;
    }
  }
  if (across) faults.push(`${across} pixel(s) of the picture's rectangle are not the picture's own colour`);
  if (beside) faults.push(`${beside} pixel(s) beside the picture are not plain ground`);
  if (!inBand) faults.push('the band under the picture holds no label');
  else if (firstRow < 1) faults.push('the label touches the picture\'s lower edge');
  return faults;
}

describe('the shot label of the rough cut', () => {
  it('the picture keeps its shape and the band lies under it, across the whole width', () => {
    const { picture: at, band } = layout;
    expect(at.width * preview.height).toBe(at.height * preview.width);
    expect(at.y + at.height).toBe(band.y);
    expect(band.y + band.height).toBe(preview.height);
    expect([band.x, band.width]).toEqual([0, preview.width]);
    expect(at.x * 2 + at.width).toBe(preview.width);
    // A band that would bend the picture's shape is refused.
    expect(() => labelLayout(preview, 1 / 7)).toThrow(/whole number|shape/);
    // The same holds at the size of the preview for the band the config gives (film.roughCut.label.bandPart).
    const config = readConfig();
    const full = config.formats.preview;
    const part = roughCutNumbers(config).label.bandPart;
    const real = labelLayout(full, part);
    expect(real.picture.width * full.height).toBe(real.picture.height * full.width);
    expect(real.band.height).toBe(full.height * part);
    expect(real.picture.height + real.band.height).toBe(full.height);
    expect(real.picture.x * 2 + real.picture.width).toBe(full.width);
  });

  it('in every frame of a shot every pixel of the picture\'s rectangle is the picture\'s own colour, and the band under it holds the label', () => {
    for (let i = 0; i < cutShot.frames; i += 1) {
      const frame = shotFrame(cutShot, picture, preview, i, 15, null, label);
      expect(frame.length).toBe(preview.width * preview.height * 3);
      expect(faultsOf(frame)).toEqual([]);
    }
    // The letters lie wholly inside the band, with ground above and below them.
    const box = boxOf(label.mask, layout.band.width, layout.band.height);
    expect(box).not.toBeNull();
    expect(labelFits(box, layout, 1)).toBe(true);
    expect(box.y0).toBeGreaterThanOrEqual(1);
    expect(box.y1).toBeLessThanOrEqual(layout.band.height - 2);
  });

  it('the same check fails on a frame where a mark lies across the picture', () => {
    const frame = shotFrame(cutShot, picture, preview, 0, 15, null, label);
    expect(faultsOf(frame)).toEqual([]);
    // A mark of the label's own colour across the picture, as a label drawn over it would leave.
    const marked = Uint8Array.from(frame);
    const row = layout.picture.y + layout.picture.height - 6;
    for (let x = layout.picture.x + 4; x < layout.picture.x + 60; x += 1) marked.set(LETTERS, (row * preview.width + x) * 3);
    expect(faultsOf(marked)).toEqual(['56 pixel(s) of the picture\'s rectangle are not the picture\'s own colour']);
    // One pixel is enough.
    const one = Uint8Array.from(frame);
    one[(10 * preview.width + layout.picture.x + 10) * 3] += 1;
    expect(faultsOf(one)).toEqual(['1 pixel(s) of the picture\'s rectangle are not the picture\'s own colour']);
    // And a band with no letters in it is told as well.
    const flat = new Uint8Array(layout.picture.width * layout.picture.height * 3);
    for (let k = 0; k < flat.length; k += 1) flat[k] = COLOUR[k % 3];
    const bare = setOverBand(flat, preview, { ...label, mask: new Uint8Array(label.mask.length) });
    expect(faultsOf(bare)).toEqual(['the band under the picture holds no label']);
  });

  it('a label whose mask is not the band\'s size is refused, so that no letter can reach the picture', () => {
    const inner = new Uint8Array(layout.picture.width * layout.picture.height * 3);
    expect(() => setOverBand(inner, preview, { ...label, mask: new Uint8Array(preview.width * preview.height) })).toThrow(/mask of the label/);
    expect(labelFits({ x0: layout.picture.x, y0: 0, x1: 50, y1: 9 }, layout, 1)).toBe(false);
    expect(labelFits({ x0: layout.picture.x, y0: 2, x1: preview.width - 1, y1: 9 }, layout, 1)).toBe(false);
    expect(labelFits(null, layout, 1)).toBe(false);
  });

  it('the label\'s text is the shot\'s id from the cut list, and its picture and bars may follow', () => {
    const config = readConfig();
    const list = JSON.parse(readFileSync(rootPath('cut', 'CUTLIST.json'), 'utf8'));
    expect(list.shots.length).toBeGreaterThan(0);
    for (const s of list.shots) {
      expect(labelText(s, true)).toBe(s.id);
      const text = labelText(s);
      expect(text.split(/\s+/)[0]).toBe(s.id);
      expect(text).toBe(`${s.id}   ${s.picture}   ${s.bars} ${s.bars === 1 ? 'bar' : 'bars'}`);
      expect(Object.keys(config.keys)).toContain(s.picture);
    }
    expect(() => labelText({ picture: 'S01', bars: 2 })).toThrow(/no id/);
  });

  it('the numbers of the rough cut are read from film.roughCut of the config, and a missing one is named', () => {
    const config = readConfig();
    const from = config.film.roughCut;
    const numbers = roughCutNumbers(config);
    expect(numbers.quality).toBe(from.quality);
    expect(numbers.encoder).toEqual({ threads: from.encoder.threads, aqMode: from.encoder.aqMode, preset: from.encoder.preset, filter: from.encoder.filter });
    expect(numbers.fonts).toEqual(from.fonts);
    expect(from.fontsNote).toMatch(/starting list/);
    for (const group of ['encoder', 'pageCopy']) expect(from[group].namesNote).toMatch(/starting names/);
    for (const group of ['words', 'label', 'pageCopy']) {
      const { note, namesNote, ...plain } = from[group];
      expect(typeof note).toBe('string');
      expect(note).toMatch(/starting numbers/);
      expect(numbers[group]).toEqual(plain);
    }
    expect(from.note).toMatch(/starting number/);
    expect(from.encoder.note).toMatch(/starting numbers/);
    // The tool holds none of them itself: its text names no key's number where it builds its constants.
    const tool = readFileSync(rootPath('tools', 'animatic.mjs'), 'utf8');
    expect(tool).toMatch(/const QUALITY = numbers\.quality;/);
    expect(tool).toMatch(/const LABEL = numbers\.label;/);
    expect(tool).toMatch(/const LOOK = numbers\.words;/);
    expect(tool).toMatch(/const FILTER = numbers\.encoder\.filter;/);
    // None of the config's own words stands in it: the preset of the page copy, the filter, a font, a number of aq-mode.
    const own = [from.pageCopy.preset, from.encoder.filter, `${from.encoder.filter.split('=')[0]}=`, ...from.fonts];
    expect(own.every((word) => typeof word === 'string' && word.length > 3)).toBe(true);
    for (const word of own) expect(tool).not.toContain(word);
    expect(tool).not.toMatch(/aq-mode=\d/);
    // A config without one of them, or with a word in its place, is refused by name.
    const broken = JSON.parse(JSON.stringify(config));
    delete broken.film.roughCut.label.bandPart;
    broken.film.roughCut.quality = 'fine';
    broken.film.roughCut.words.letters = [255, 243];
    expect(() => roughCutNumbers(broken)).toThrow(/film\.roughCut\.quality, film\.roughCut\.words\.letters, film\.roughCut\.label\.bandPart/);
    const noNames = structuredClone(config);
    delete noNames.film.roughCut.encoder.preset; noNames.film.roughCut.encoder.filter = ''; delete noNames.film.roughCut.pageCopy.mark; noNames.film.roughCut.fonts = [];
    expect(() => roughCutNumbers(noNames)).toThrow(/film\.roughCut\.fonts, film\.roughCut\.encoder\.preset, film\.roughCut\.encoder\.filter, film\.roughCut\.pageCopy\.mark/);
    expect(() => roughCutNumbers({ film: {} })).toThrow(/film\.roughCut\.quality/);
  });

  it('the folder and the words of the file are read from tools.animatic of the config, each with its note, and the tool holds none of them', () => {
    const config = readConfig();
    const from = config.tools.animatic;
    const numbers = roughCutNumbers(config);
    expect(numbers.folder).toBe(from.folder);
    const { encoder, codec, pixelFormat, colour, plain, start } = from.file;
    expect(numbers.file).toEqual({ encoder, codec, pixelFormat, colour, plain, start });
    // Each key has a note of its own beside it, and the object has one.
    expect(from.folderNote).toMatch(/starting name/);
    for (const key of ['encoder', 'codec', 'pixelFormat', 'colour', 'plain', 'start']) expect(typeof from.file[`${key}Note`]).toBe('string');
    expect(Object.keys(from.file).filter((key) => !key.endsWith('Note')).sort()).toEqual(['codec', 'colour', 'encoder', 'pixelFormat', 'plain', 'start']);
    expect(typeof from.note).toBe('string');
    // The words as ffmpeg takes them: ffmpeg's own flags in the order the cut on record was made with, and after
    // each flag the word of the config. The bytes of a cut rest on the words and on their order; the words stand
    // in tools.animatic.file and nowhere else, this test included.
    expect(fileArgs(numbers.file)).toEqual({
      codec: ['-c:v', encoder],
      pixels: ['-pix_fmt', pixelFormat],
      colour: ['-colorspace', colour.space, '-color_primaries', colour.primaries, '-color_trc', colour.transfer, '-color_range', colour.range],
      plain,
      start: ['-movflags', start],
    });
    expect(fileArgs(numbers.file).plain).not.toBe(numbers.file.plain);
    // They come from the config and from nowhere else: another word in the config is another word for ffmpeg, in
    // the same place of the same line, and no other word moves.
    const another = (word) => `another-${word}`;
    const other = structuredClone(config);
    const file = other.tools.animatic.file;
    file.encoder = another(encoder); file.pixelFormat = another(pixelFormat); file.start = another(start); file.plain = [...plain].reverse();
    for (const key of Object.keys(colour)) file.colour[key] = another(`${key}-${colour[key]}`);
    other.tools.animatic.folder = another(from.folder);
    const changed = roughCutNumbers(other);
    expect(fileArgs(changed.file)).toEqual({
      codec: ['-c:v', another(encoder)],
      pixels: ['-pix_fmt', another(pixelFormat)],
      colour: ['-colorspace', another(`space-${colour.space}`), '-color_primaries', another(`primaries-${colour.primaries}`), '-color_trc', another(`transfer-${colour.transfer}`), '-color_range', another(`range-${colour.range}`)],
      plain: [...plain].reverse(),
      start: ['-movflags', another(start)],
    });
    expect(changed.folder).toBe(another(from.folder));
    // The code of the tool and of its parts names none of them (their comments may).
    const code = (file) => readFileSync(rootPath(...file), 'utf8').split('\n').filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line)).join('\n');
    for (const file of [['tools', 'animatic.mjs'], ['tools', 'lib', 'animatic-page.mjs'], ['tools', 'lib', 'seq-core.mjs'], ['tools', 'seq.mjs']]) {
      const words = [encoder, pixelFormat, ...Object.values(colour).filter((word) => word.length > 3), start.replace(/^\W+/, ''), ...plain.map((word) => word.replace(/^\W+/, '')).filter((word) => word.length > 3), `'${codec}'`, from.folder, from.folder.split('/').map((part) => `'${part}'`).join(', ')];
      expect(words.length).toBeGreaterThan(6);
      for (const word of words) expect(code(file)).not.toContain(word);
    }
    // A config without one of them is refused by name.
    const broken = structuredClone(config);
    delete broken.tools.animatic.folder; broken.tools.animatic.file.encoder = ''; broken.tools.animatic.file.plain = []; delete broken.tools.animatic.file.colour.range;
    expect(() => roughCutNumbers(broken)).toThrow(/tools\.animatic\.file\.plain, tools\.animatic\.folder, tools\.animatic\.file\.encoder, tools\.animatic\.file\.colour\.range/);
    const none = structuredClone(config);
    delete none.tools.animatic;
    expect(() => roughCutNumbers(none)).toThrow(/tools\.animatic\.folder/);
  });

  it('the floating words stay over the picture, and the label under it, in a shot that carries the message', () => {
    const message = { fromBeat: 0, toBeat: 1, fadeBeats: 0 };
    const shot = { ...cutShot, message };
    const letters = new Uint8Array(size.width * size.height); const shadow = new Uint8Array(size.width * size.height);
    for (let y = 150; y < 170; y += 1) for (let x = 280; x < 360; x += 1) letters[y * size.width + x] = 255;
    const words = { letters, shadow, look: { letters: [255, 243, 222], shadow: [14, 10, 6], shadowStrength: 0.85 } };
    const withWords = shotFrame(shot, picture, preview, 0, 15, words, label);
    const without = shotFrame(shot, picture, preview, 29, 15, words, label);
    expect(faultsOf(without)).toEqual([]);
    // With the words there are pixels of the picture that are not its colour, all inside its rectangle; the band is the same.
    expect(faultsOf(withWords).length).toBe(1);
    const band = (f) => Array.from(f.subarray(layout.band.y * preview.width * 3));
    expect(band(withWords)).toEqual(band(without));
  });
});
