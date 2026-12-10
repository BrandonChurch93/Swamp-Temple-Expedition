import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from './config-facts.ts';
import { finalSize } from './page-config.ts';
import { facing, fill, letterPicture, lineSize, lineWidth, type LetterFont, type LetterNumbers, type PathStep } from './letters.ts';
import { fadeOf, LEAST_REACH_RING, leastReachShortPx, lightOf, sheetRead, strongerShareAt, wordsFragments, widestShadowAt, wordsNumbers } from './words.ts';
import { wordsFont } from './words-font.ts';

const ROOT = resolve(__dirname, '..', '..');
const CONFIG = readRawConfig(ROOT) as Record<string, any>;

/** A font of one letter, a square as high as a capital, for the sums that can be done by hand. */
const SQUARE: readonly PathStep[] = [{ type: 'M', x: 0, y: 0 }, { type: 'L', x: 100, y: 0 }, { type: 'L', x: 100, y: 100 }, { type: 'L', x: 0, y: 100 }, { type: 'Z' }];
const squares: LetterFont = {
  capHeight: 100,
  glyph: (letter) => {
    if (letter === ' ') return { advance: 50, path: [] };
    if (letter !== 'o') throw new Error(`no letter ${letter}`);
    return { advance: 120, path: SQUARE };
  },
};

/** Numbers of the tests' own: they are what is filled here, and no setting of the look. */
const PLAIN: LetterNumbers = { pixelsPerLetterHeight: 48, maxWidthPx: 4096, shadowReachLetterHeights: 0.2, shadowDropLetterHeights: 0.05 };

/** Every text of a message that the config holds. */
function messageTexts(): string[] {
  const m = CONFIG.messages;
  const out: string[] = [];
  for (const item of m.items) for (const key of ['take', 'dropped', 'leftBehind']) if (typeof item[key] === 'string') out.push(item[key]);
  for (const item of m.neededLater) if (typeof item.dropped === 'string') out.push(item.dropped);
  return out;
}

describe('the letters of the words in the world', () => {
  it('fills a shape by how much of each pixel it covers, with no sample taken', () => {
    // A square from 1.5 to 5.25 across and 1 to 3 down: a half pixel, three whole ones and a quarter, in each of two rows.
    const box: PathStep[] = [{ type: 'M', x: 1.5, y: 1 }, { type: 'L', x: 5.25, y: 1 }, { type: 'L', x: 5.25, y: 3 }, { type: 'L', x: 1.5, y: 3 }, { type: 'Z' }];
    const got = fill(8, 4, (edges) => edges(box, (x) => x, (y) => y));
    const row = [0, 128, 255, 255, 255, 64, 0, 0];
    expect([...got]).toEqual([...new Array(8).fill(0), ...row, ...row, ...new Array(8).fill(0)]);
    // The same square run the other way round covers the same.
    const back = [box[0], box[3], box[2], box[1], box[4]] as PathStep[];
    expect([...fill(8, 4, (edges) => edges(back, (x) => x, (y) => y))]).toEqual([...got]);
  });

  it('fills a slanted edge to the share of each pixel under it', () => {
    // A triangle over a square of 4 pixels: the half of it. Each row holds what the slope leaves.
    const tri: PathStep[] = [{ type: 'M', x: 0, y: 0 }, { type: 'L', x: 4, y: 4 }, { type: 'L', x: 0, y: 4 }, { type: 'Z' }];
    const got = fill(4, 4, (edges) => edges(tri, (x) => x, (y) => y));
    let sum = 0;
    for (const v of got) sum += v;
    expect(sum / 255).toBeCloseTo(8, 1);
    expect([...got.subarray(12, 16)]).toEqual([255, 255, 255, 128]);
    expect([...got.subarray(0, 4)]).toEqual([128, 0, 0, 0]);
  });

  it('sets a line as wide as its letters, one after another, in heights of a capital', () => {
    expect(lineWidth(squares, 'oo o')).toBeCloseTo((120 + 120 + 50 + 120) / 100, 12);
    expect(() => lineWidth(squares, 'ox')).toThrow(/no letter x/);
    const size = lineSize(squares, 'oo o', PLAIN);
    expect(size.lineLetterHeights).toBeCloseTo(4.1, 12);
    // The sheet is the line and the room its shadow takes, on every side.
    expect(size.widthLetterHeights).toBeGreaterThan(4.1 + 2 * PLAIN.shadowReachLetterHeights - 1e-9);
    expect(size.heightLetterHeights).toBeGreaterThan(1 + 2 * PLAIN.shadowReachLetterHeights - 1e-9);
  });

  it('fills a line into two channels: the letters whole, and their shadow lower and soft', () => {
    const p = letterPicture(squares, 'o', PLAIN);
    expect(p.data.length).toBe(2 * p.widthPx * p.heightPx);
    expect(p.pixelsPerLetterHeight).toBe(PLAIN.pixelsPerLetterHeight);
    const at = (x: number, y: number, c: number) => p.data[2 * (y * p.widthPx + x) + c];
    // The square is a capital high: that many rows are covered whole, and the same count of columns.
    const [cx, cy] = [Math.floor(p.widthPx / 2) - Math.round(0.1 * PLAIN.pixelsPerLetterHeight), Math.floor(p.heightPx / 2)];
    let [tall, wide] = [0, 0];
    for (let y = 0; y < p.heightPx; y += 1) tall += at(cx, y, 0) / 255;
    for (let x = 0; x < p.widthPx; x += 1) wide += at(x, cy, 0) / 255;
    expect(tall).toBeCloseTo(PLAIN.pixelsPerLetterHeight, 1);
    expect(wide).toBeCloseTo(PLAIN.pixelsPerLetterHeight, 1);
    // The picture's border is empty in both channels, so nothing is cut off at the sheet's edge.
    for (let x = 0; x < p.widthPx; x += 1) for (const y of [0, p.heightPx - 1]) expect(at(x, y, 0) + at(x, y, 1)).toBe(0);
    for (let y = 0; y < p.heightPx; y += 1) for (const x of [0, p.widthPx - 1]) expect(at(x, y, 0) + at(x, y, 1)).toBe(0);
    // The shadow reaches past the letter, further below it than above it, and is dark under the letter's middle.
    const reachOf = (step: number): number => {
      let n = 0;
      for (let y = cy; y >= 0 && y < p.heightPx; y += step) if (at(cx, y, 0) === 0 && at(cx, y, 1) > 0) n += 1;
      return n;
    };
    expect(reachOf(1)).toBeGreaterThan(reachOf(-1));
    expect(reachOf(-1)).toBeGreaterThan(0);
    expect(at(cx, cy, 1)).toBe(255);
  });

  it('fills the stronger shadow as a third picture: the same lowered letters softened further, with no step in it, and a line that names no wider reach is filled as before', () => {
    const plain = letterPicture(squares, 'o', PLAIN);
    // No wider reach named, or one that is no wider than the shadow's own: the sheet is the same, and the third picture is the shadow itself.
    for (const n of [PLAIN, { ...PLAIN, strongerReachLetterHeights: PLAIN.shadowReachLetterHeights / 2 }]) {
      const p = letterPicture(squares, 'o', n);
      expect([p.widthPx, p.heightPx]).toEqual([plain.widthPx, plain.heightPx]);
      expect(Buffer.compare(Buffer.from(p.data), Buffer.from(plain.data))).toBe(0);
      expect(p.wide.length).toBe(p.widthPx * p.heightPx);
      let other = 0;
      for (let i = 0; i < p.wide.length; i += 1) if (p.wide[i] !== p.data[2 * i + 1]) other += 1;
      expect(other).toBe(0);
    }
    // A wider reach: the sheet grows by it on every side, and the letters and their own shadow lie in it as before.
    const reach = 0.8;
    const far = letterPicture(squares, 'o', { ...PLAIN, strongerReachLetterHeights: reach });
    const grown = (Math.round((reach * PLAIN.pixelsPerLetterHeight) / 3) - Math.round((PLAIN.shadowReachLetterHeights * PLAIN.pixelsPerLetterHeight) / 3)) * 3;
    expect(grown).toBeGreaterThan(0);
    expect([far.widthPx - plain.widthPx, far.heightPx - plain.heightPx]).toEqual([2 * grown, 2 * grown]);
    let moved = 0;
    for (let y = 0; y < plain.heightPx; y += 1) {
      for (let x = 0; x < plain.widthPx; x += 1) {
        for (const c of [0, 1]) if (plain.data[2 * (y * plain.widthPx + x) + c] !== far.data[2 * ((y + grown) * far.widthPx + x + grown) + c]) moved += 1;
      }
    }
    expect(moved).toBe(0);
    // The third picture holds as much as the shadow (softening moves it and loses none, but for the rounding), lower at its darkest and further out.
    const [shadowAt, wideAt] = [(x: number, y: number) => far.data[2 * (y * far.widthPx + x) + 1], (x: number, y: number) => far.wide[y * far.widthPx + x]];
    let [sumShadow, sumWide, mostShadow, mostWide] = [0, 0, 0, 0];
    for (let y = 0; y < far.heightPx; y += 1) {
      for (let x = 0; x < far.widthPx; x += 1) {
        sumShadow += shadowAt(x, y);
        sumWide += wideAt(x, y);
        mostShadow = Math.max(mostShadow, shadowAt(x, y));
        mostWide = Math.max(mostWide, wideAt(x, y));
      }
    }
    expect(Math.abs(sumWide - sumShadow) / sumShadow).toBeLessThan(0.03);
    expect(mostShadow).toBe(255);
    expect(mostWide).toBeLessThan(255);
    // Along the row through the letter's middle: it is there on more pixels than the shadow, and from one pixel to the next it
    // never changes by more than a sixteenth of the whole, where the letter's own edge goes from nothing to all in one.
    const row = Math.floor(far.heightPx / 2);
    let [shadowPixels, widePixels, step, letterStep] = [0, 0, 0, 0];
    for (let x = 0; x < far.widthPx; x += 1) {
      if (shadowAt(x, row) > 0) shadowPixels += 1;
      if (wideAt(x, row) > 0) widePixels += 1;
      if (x > 0) {
        step = Math.max(step, Math.abs(wideAt(x, row) - wideAt(x - 1, row)));
        letterStep = Math.max(letterStep, Math.abs(far.data[2 * (row * far.widthPx + x)] - far.data[2 * (row * far.widthPx + x - 1)]));
      }
    }
    expect(widePixels).toBeGreaterThan(shadowPixels + grown);
    expect(step).toBeLessThan(16);
    expect(letterStep).toBeGreaterThan(200);
    // Nothing of it touches the sheet's edge.
    for (let x = 0; x < far.widthPx; x += 1) for (const y of [0, far.heightPx - 1]) expect(wideAt(x, y)).toBe(0);
    for (let y = 0; y < far.heightPx; y += 1) for (const x of [0, far.widthPx - 1]) expect(wideAt(x, y)).toBe(0);
  });

  it('moves two letters together or apart where the font says so: the line is shorter, and the second letter stands nearer', () => {
    // The same squares; after an "o" the next "o" is brought 30 units nearer (a square is 100 wide, its step 120).
    const paired: LetterFont = { ...squares, kern: (before, after) => (before === 'o' && after === 'o' ? -30 : 0) };
    expect(lineWidth(squares, 'oo')).toBeCloseTo(2.4, 12);
    expect(lineWidth(paired, 'oo')).toBeCloseTo(2.1, 12);
    // A pair the font does not move, and a letter alone, are as they were.
    expect(lineWidth(paired, 'o o')).toBe(lineWidth(squares, 'o o'));
    expect(lineWidth(paired, 'o')).toBe(lineWidth(squares, 'o'));
    // In the picture: the gap between the two squares along the middle row is 20 units apart and none where they are moved
    // 30 nearer (they then lie 10 units over each other), so the covered pixels of the row are fewer by those 10 units.
    const covered = (font: LetterFont): number => {
      const p = letterPicture(font, 'oo', { ...PLAIN, shadowReachLetterHeights: 0, shadowDropLetterHeights: 0 });
      const row = Math.floor(p.heightPx / 2);
      let [sum, gaps, inside] = [0, 0, false];
      for (let x = 0; x < p.widthPx; x += 1) {
        const v = p.data[2 * (row * p.widthPx + x)];
        sum += Math.min(v, 255) / 255;
        if (v > 0 && !inside) gaps += 1;
        inside = v > 0;
      }
      return gaps * 1000 + sum;
    };
    const perUnit = PLAIN.pixelsPerLetterHeight / squares.capHeight;
    // Apart: two runs of covered pixels, 200 units in all. Paired: one run, 190 units.
    expect(covered(squares)).toBeCloseTo(2000 + 200 * perUnit, 1);
    expect(covered(paired)).toBeCloseTo(1000 + 190 * perUnit, 1);
  });

  it('fills a line that would be too wide smaller, and never wider than allowed', () => {
    const text = 'o'.repeat(40);
    const p = letterPicture(squares, text, { ...PLAIN, maxWidthPx: 512 });
    expect(p.widthPx).toBeLessThanOrEqual(512);
    expect(p.pixelsPerLetterHeight).toBeLessThan(PLAIN.pixelsPerLetterHeight);
    expect(p.lineLetterHeights).toBeCloseTo(48, 9);
  });

  it('turns a line to the eyes about its own place, upright, and never with the head', () => {
    const at: [number, number, number] = [2, 1.5, -3];
    for (const eyes of [[2, 1.5, 0], [5, 1.65, -3], [-1, 0.4, -7], [2.4, 3, -2.2]] as [number, number, number][]) {
      const f = facing(at, eyes);
      const far = Math.hypot(eyes[0] - at[0], eyes[1] - at[1], eyes[2] - at[2]);
      for (let i = 0; i < 3; i += 1) expect(f.out[i]).toBeCloseTo((eyes[i] - at[i]) / far, 12);
      const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      for (const v of [f.right, f.up, f.out]) expect(dot(v, v)).toBeCloseTo(1, 12);
      expect(dot(f.right, f.up)).toBeCloseTo(0, 12);
      expect(dot(f.right, f.out)).toBeCloseTo(0, 12);
      expect(dot(f.up, f.out)).toBeCloseTo(0, 12);
      // The line runs flat, neither end higher, and its top is up.
      expect(f.right[1]).toBe(0);
      expect(f.up[1]).toBeGreaterThan(0);
      // Read from the eyes the line runs from left to right: right crossed with up comes out toward the eyes.
      const cross = [f.right[1] * f.up[2] - f.right[2] * f.up[1], f.right[2] * f.up[0] - f.right[0] * f.up[2], f.right[0] * f.up[1] - f.right[1] * f.up[0]];
      for (let i = 0; i < 3; i += 1) expect(cross[i]).toBeCloseTo(f.out[i], 12);
    }
    // Eyes due south of the words: the line runs east.
    const south = facing([0, 0, 0], [0, 0, 5]);
    expect([south.right, south.up, south.out].map((v) => v.map((n) => n + 0))).toEqual([[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
    // Right above the words, and at the words' own place, the answer still stands.
    for (const eyes of [[2, 9, -3], [2, 1.5, -3]] as [number, number, number][]) {
      const f = facing(at, eyes);
      for (const v of [...f.right, ...f.up, ...f.out]) expect(Number.isFinite(v)).toBe(true);
    }
  });
});

describe('the font of the words', () => {
  const font = wordsFont();

  it('holds every letter of every message of the config', () => {
    const texts = messageTexts();
    expect(texts.length).toBeGreaterThan(0);
    for (const text of texts) expect(lineWidth(font, text)).toBeGreaterThan(0);
    expect(() => font.glyph('\u4e2d')).toThrow(/holds no letter/);
  });

  it('sets the longest message inside the widest picture at the size of the config', () => {
    const n = wordsNumbers(CONFIG.engine, CONFIG.clock.tickHz);
    for (const text of messageTexts()) {
      const p = lineSize(font, text, n);
      expect(Math.ceil(p.widthLetterHeights * n.pixelsPerLetterHeight)).toBeLessThanOrEqual(n.maxWidthPx);
    }
  });

  it('fills the same text into the same bytes, on every machine', () => {
    // A line of the test's own, with capitals, small letters, figures and marks.
    const text = 'Hamburgefonstiv, 0123456789. Quay?';
    const a = letterPicture(font, text, PLAIN);
    const b = letterPicture(font, text, PLAIN);
    expect(Buffer.from(a.data).equals(Buffer.from(b.data))).toBe(true);
    const hash = createHash('sha256').update(`${a.widthPx}x${a.heightPx}:`).update(a.data).digest('hex');
    // The record of the letters: it moves only with the font file or with the way a line is filled. It moved once
    // since it was first written: when the font's own pairs came into the line (the letters stand as the font sets them).
    expect(hash).toBe('efa20682be8bcfff43ce9d2b17b101e945dd1a317d1d6ed427db8e8de8c7b799');
  });
});

describe('a line of words comes and goes softly', () => {
  const look = wordsNumbers(CONFIG.engine, CONFIG.clock.tickHz);
  it('shows whole where the list says neither how long it has stood nor when it goes, as before the fade was built', () => {
    expect(fadeOf({}, look)).toBe(1);
    expect(fadeOf({ shownTicks: 0 }, { fadeInTicks: 0, fadeOutTicks: 0 })).toBe(1);
    expect(fadeOf({ goesInTicks: 0 }, { fadeInTicks: 0, fadeOutTicks: 0 })).toBe(1);
  });
  it('comes from nothing at its first tick to whole after engine.wordsFadeInSeconds, never falling on the way, and stays whole', () => {
    const steps = Array.from({ length: Math.ceil(look.fadeInTicks) + 3 }, (_, ticks) => fadeOf({ shownTicks: ticks }, look));
    expect(steps[0]).toBe(0);
    for (let i = 1; i < steps.length; i += 1) expect(steps[i]).toBeGreaterThanOrEqual(steps[i - 1]);
    expect(steps[Math.floor(look.fadeInTicks / 2)]).toBeGreaterThan(0.2);
    expect(steps[Math.floor(look.fadeInTicks / 2)]).toBeLessThan(0.8);
    expect(steps[Math.ceil(look.fadeInTicks)]).toBe(1);
    expect(steps[steps.length - 1]).toBe(1);
    // Softly: the first step and the last are smaller than the one in the middle.
    const mid = Math.floor(look.fadeInTicks / 2);
    expect(steps[1] - steps[0]).toBeLessThan(steps[mid + 1] - steps[mid]);
  });
  it('goes from whole to nothing over engine.wordsFadeOutSeconds before the tick it is gone, and the two meet as a product', () => {
    expect(fadeOf({ goesInTicks: Math.ceil(look.fadeOutTicks) }, look)).toBe(1);
    expect(fadeOf({ goesInTicks: 0 }, look)).toBe(0);
    const half = fadeOf({ goesInTicks: Math.round(look.fadeOutTicks / 2) }, look);
    expect(half).toBeGreaterThan(0.2);
    expect(half).toBeLessThan(0.8);
    const coming = fadeOf({ shownTicks: Math.round(look.fadeInTicks / 2) }, look);
    expect(fadeOf({ shownTicks: Math.round(look.fadeInTicks / 2), goesInTicks: Math.round(look.fadeOutTicks / 2) }, look)).toBeCloseTo(coming * half, 12);
  });
});


describe('the numbers of the words\' look', () => {
  it('are the keys of engine, and the stronger shadow of the fallback is one key', () => {
    const e = CONFIG.engine;
    const look = wordsNumbers(e, CONFIG.clock.tickHz);
    expect(look.colour).toEqual([e.wordsColourRed01, e.wordsColourGreen01, e.wordsColourBlue01]);
    expect(look.pixelsPerLetterHeight).toBe(e.wordsPictureLetterHeightPx);
    expect(look.maxWidthPx).toBe(e.wordsPictureMaxWidthPx);
    expect(look.shadowReachLetterHeights).toBe(e.wordsShadowReachLetterHeights);
    expect(look.shadowDropLetterHeights).toBe(e.wordsShadowDropLetterHeights);
    // The shadow of the look and the stronger shadow of the fallback stand side by side: which of them a place of a
    // line gets is read from what lies behind it (strongerShareAt), and the key says how far the stronger one may come in.
    const hz = CONFIG.clock.tickHz;
    expect([look.shadowStrength01, look.shadowSpreadTimes]).toEqual([e.wordsShadowStrength01, e.wordsShadowSpreadTimes]);
    expect([look.strongerStrength01, look.strongerSpreadTimes]).toEqual([e.wordsStrongerShadowStrength01, e.wordsStrongerShadowSpreadTimes]);
    expect(look.strongerShare01).toBe(e.wordsStrongerShadow01);
    expect(look.strongerShare01).toBeGreaterThan(0);
    // The fallback is stronger, and a share past its ends is held to them.
    expect(look.strongerStrength01).toBeGreaterThan(look.shadowStrength01);
    expect(look.strongerSpreadTimes).toBeGreaterThanOrEqual(look.shadowSpreadTimes);
    // It is stronger by a wide, soft part of its own: it reaches further than the look's shadow and is laid a number of times over.
    expect([look.strongerReachLetterHeights, look.strongerSoftTimes]).toEqual([e.wordsStrongerShadowReachLetterHeights, e.wordsStrongerShadowSoftTimes]);
    expect(look.strongerReachLetterHeights).toBeGreaterThan(look.shadowReachLetterHeights);
    expect(look.strongerSoftTimes).toBeGreaterThan(0);
    expect(wordsNumbers({ ...e, wordsStrongerShadowSoftTimes: -3 }, hz).strongerSoftTimes).toBe(0);
    expect(wordsNumbers({ ...e, wordsStrongerShadow01: 7 }, hz).strongerShare01).toBe(1);
    expect(wordsNumbers({ ...e, wordsStrongerShadow01: -1 }, hz).strongerShare01).toBe(0);
    // Before the dark there is none of the stronger shadow; it grows with the light behind the line; and where the
    // ground is at the key's own share of the letters' light, or brighter, it is all the key allows.
    const grey = (v: number): [number, number, number] => [v, v, v];
    expect(strongerShareAt(grey(0), look)).toBe(0);
    // The eye's weights add up to one, so a grey's light is its number; the letters' own light is their colour's.
    expect(lightOf(grey(1))).toBeCloseTo(1, 12);
    const lettersLight = lightOf(look.colour);
    // The ground at which the stronger shadow is whole is a key of its own: a share of the letters' light.
    expect(look.strongerWholeAtGround01).toBe(e.wordsStrongerShadowWholeAtGround01);
    expect(look.strongerWholeAtGround01).toBeGreaterThan(0);
    expect(look.strongerWholeAtGround01).toBeLessThanOrEqual(1);
    const edge = lettersLight * look.strongerWholeAtGround01;
    const shares = [0.05, 0.2, 0.5, 0.8].map((share) => strongerShareAt(grey(edge * share), look));
    for (let i = 1; i < shares.length; i += 1) expect(shares[i]).toBeGreaterThan(shares[i - 1]);
    expect(shares[0]).toBeGreaterThan(0);
    // Under the edge it grows evenly: half the ground of the edge, half of what the key allows.
    expect(strongerShareAt(grey(edge / 2), look)).toBeCloseTo(look.strongerShare01 / 2, 12);
    // At the key's edge: a little under that ground the shadow is not yet whole, at it and over it it is.
    const STEP = 1 / 255;
    expect(strongerShareAt(grey(edge - STEP), look)).toBeLessThan(look.strongerShare01);
    expect(strongerShareAt(grey(edge - STEP), look)).toBeGreaterThan(look.strongerShare01 * (1 - 2 * STEP / edge));
    expect(strongerShareAt(grey(edge), look)).toBeCloseTo(look.strongerShare01, 12);
    expect(strongerShareAt(grey(edge + STEP), look)).toBe(look.strongerShare01);
    expect(strongerShareAt(look.colour, look)).toBe(look.strongerShare01);
    expect(strongerShareAt(grey(40), look)).toBe(look.strongerShare01);
    // With the key at 1 the shadow is whole only where the ground is as bright as the letters, as before the key.
    const before = wordsNumbers({ ...e, wordsStrongerShadowWholeAtGround01: 1 }, hz);
    expect(before.strongerWholeAtGround01).toBe(1);
    expect(strongerShareAt(look.colour, before)).toBeCloseTo(before.strongerShare01, 12);
    expect(strongerShareAt(grey(lettersLight / 2), before)).toBeCloseTo(before.strongerShare01 / 2, 12);
    expect(strongerShareAt(grey(edge), before)).toBeCloseTo(before.strongerShare01 * look.strongerWholeAtGround01, 12);
    // A key past its ends is held to them: over 1 is 1; at 0 or under, the least ground that is a light.
    expect(wordsNumbers({ ...e, wordsStrongerShadowWholeAtGround01: 7 }, hz).strongerWholeAtGround01).toBe(1);
    const least = wordsNumbers({ ...e, wordsStrongerShadowWholeAtGround01: -1 }, hz);
    expect(least.strongerWholeAtGround01).toBeGreaterThan(0);
    expect(least.strongerWholeAtGround01).toBe(wordsNumbers({ ...e, wordsStrongerShadowWholeAtGround01: 0 }, hz).strongerWholeAtGround01);
    expect(strongerShareAt(grey(0), least)).toBe(0);
    expect(strongerShareAt(grey(STEP), least)).toBe(least.strongerShare01);
    expect(strongerShareAt(grey(1), { colour: look.colour, strongerShare01: 0, strongerWholeAtGround01: look.strongerWholeAtGround01 })).toBe(0);
    // An arm's length is the one the engine has for the desktop's hand; the fade's lengths are the keys', in ticks.
    expect(look.overM).toBe(e.desktopHandFarM);
    expect([look.fadeInTicks, look.fadeOutTicks]).toEqual([e.wordsFadeInSeconds * hz, e.wordsFadeOutSeconds * hz]);
    expect(look.fadeInTicks).toBeGreaterThan(1);
    expect(look.fadeOutTicks).toBeGreaterThan(1);
    // Sharp at the film tier: at the film's final size a capital at messages.readDistanceM fills no more pixels of the
    // frame than it has in its picture, so the picture is never stretched there.
    const final = finalSize(CONFIG as { film: { finalResolution: string } });
    expect(final).not.toBeNull();
    const perM = final!.width / 2 / Math.tan((CONFIG.formats.captureFovDegrees * Math.PI) / 360);
    const capitalPx = (perM * e.wordsLetterHeightM) / CONFIG.messages.readDistanceM;
    expect(capitalPx).toBeGreaterThan(20);
    expect(capitalPx).toBeLessThanOrEqual(look.pixelsPerLetterHeight);
    // Readable at the rough tier: at formats.preview the small letters of a line are a dozen pixels and more.
    const roughPx = (capitalPx * CONFIG.formats.preview.width) / final!.width;
    expect(roughPx).toBeGreaterThan(18);
    // The look of the config: warm white, the red above the blue, and the letters no card.
    expect(look.colour[0]).toBeGreaterThan(look.colour[2]);
    expect(CONFIG.messages.look).toMatch(/warm white/);
  });
});

describe('how sharp the letters\' sheet is read', () => {
  const e = CONFIG.engine;
  const hz = CONFIG.clock.tickHz;
  /** How often a piece of text stands in a text. */
  const times = (text: string, piece: string): number => text.split(piece).length - 1;

  it('is the key engine.wordsSheetSharperSteps, never under 0', () => {
    expect(wordsNumbers(e, hz).sheetSharperSteps).toBe(e.wordsSheetSharperSteps);
    expect(e.wordsSheetSharperSteps).toBeGreaterThanOrEqual(0);
    expect(wordsNumbers({ ...e, wordsSheetSharperSteps: 0 }, hz).sheetSharperSteps).toBe(0);
    expect(wordsNumbers({ ...e, wordsSheetSharperSteps: -3 }, hz).sheetSharperSteps).toBe(0);
    expect(wordsNumbers({ ...e, wordsSheetSharperSteps: 2 }, hz).sheetSharperSteps).toBe(2);
  });

  it('at 0 reads the sheet as before the key: the drawer\'s own choice of size, and no word of the read changes', () => {
    const plain = sheetRead(0);
    // The read of before the key, word for word: the sheet at the line's own place, and no third number.
    expect(plain.read).toBe('texture(uLetters, vUv)');
    expect(plain.uniform).toBe('');
    expect(sheetRead(-1)).toEqual(plain);
    expect(sheetRead(Number.NaN)).toEqual(plain);
    const shaders = wordsFragments(0);
    for (const text of [shaders.among, shaders.alone]) {
      // One read of the letters' sheet in each shader, and it is the plain one; nothing of the sharper read is compiled.
      expect(times(text, 'texture(uLetters,')).toBe(1);
      expect(times(text, plain.read)).toBe(1);
      expect(text).not.toContain('uSharper');
      expect(text).not.toContain('undefined');
    }
  });

  it('over 0 changes the read alone: the same shader with the sheet read that many sizes sharper', () => {
    const plain = wordsFragments(0);
    const sharper = wordsFragments(Math.max(1, e.wordsSheetSharperSteps));
    const read = sheetRead(1);
    expect(read.read).not.toBe(sheetRead(0).read);
    // The sharper read is a mean of four reads of the sheet, spread over the pixel (one read a pixel flickers on
    // thin strokes as the head turns), each that many sizes nearer to the full sheet: the size goes in as a number.
    expect(read.read).toBe('sheetSharper(vUv)');
    expect(read.uniform).toContain('uniform float uSharper;');
    expect(read.uniform).toContain('exp2(-uSharper)');
    expect(times(read.uniform, 'textureGrad(uLetters,')).toBe(4);
    expect(read.uniform).toContain('0.25 * (');
    // The four places lie about the pixel's middle, two and two across from each other: their mean is the middle.
    expect(times(read.uniform, 'at + ')).toBe(2);
    expect(times(read.uniform, 'at - ')).toBe(2);
    for (const [before, after] of [[plain.among, sharper.among], [plain.alone, sharper.alone]] as const) {
      expect(after).not.toBe(before);
      expect(times(after, read.read)).toBe(1);
      expect(times(after, read.uniform)).toBe(1);
      // Nothing of the plain read is left in it.
      expect(times(after, 'texture(uLetters,')).toBe(0);
      // Taken back to the plain read, it is the shader of 0 to the letter.
      expect(after.replace(read.uniform, '').replace(read.read, sheetRead(0).read)).toBe(before);
    }
    // The number of sizes is a number handed to the shader, not a word of it: 1 and 2 compile the same text.
    expect(wordsFragments(2)).toEqual(wordsFragments(1));
  });
});

describe('the least reach of the stronger shadow for a line drawn small', () => {
  const e = CONFIG.engine;
  const hz = CONFIG.clock.tickHz;
  const look = wordsNumbers(e, hz);
  const font = wordsFont();
  const KEY = 'wordsStrongerLeastPx';
  /** How often a piece of text stands in a text. */
  const times = (text: string, piece: string): number => text.split(piece).length - 1;
  /**
   * The smallest capital of the 26 desktop readings of the words, in pixels of the screen: a dated measure, by
   * hands at a desktop of 1280 by 720, Dec 9, 2026 (agent/hands-report 4c4e7b8e0, records/reading.json and
   * records/places.json: 26 records with capitalPx, the smallest machete.dropped and two more at this number).
   */
  const SMALLEST_DESKTOP_CAPITAL_PX = 19.2144;
  /** The sha256 of the four texts of the words' shaders (among and alone, at 0 and at 1 sharper size) as main 6bb775351 had them before the key, taken there before the change. */
  const BEFORE_THE_KEY_SHA256 = 'ec4a28a6aa0c2bf33be065398cf915e3ea728189f5c7109d72434249e93c9b72';
  /** Every message of the config as the page fills it, filled once. */
  let filled: ReturnType<typeof letterPicture>[] | null = null;
  const pictures = (): ReturnType<typeof letterPicture>[] => (filled ??= messageTexts().map((text) => letterPicture(font, text, look)));
  const reachesOf = (p: ReturnType<typeof letterPicture>): { near: number; wide: number } => ({ near: p.reachLetterHeights, wide: p.wideLetterHeights });
  /** A filled line brought to a number of pixels a capital, each pixel the mean of what it covers: letters, shadow and wide picture, 0 to 1. */
  const broughtTo = (p: ReturnType<typeof letterPicture>, capitalPx: number): { width: number; height: number; letters: Float64Array; shadow: Float64Array; wide: Float64Array } => {
    const scale = p.pixelsPerLetterHeight / capitalPx;
    const [width, height] = [Math.ceil(p.widthPx / scale), Math.ceil(p.heightPx / scale)];
    const [letters, shadow, wide] = [new Float64Array(width * height), new Float64Array(width * height), new Float64Array(width * height)];
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        let [l, s, w] = [0, 0, 0];
        for (let j = Math.floor(y * scale); j < Math.min(p.heightPx, (y + 1) * scale); j += 1) {
          const tall = Math.min(j + 1, (y + 1) * scale) - Math.max(j, y * scale);
          for (let i = Math.floor(x * scale); i < Math.min(p.widthPx, (x + 1) * scale); i += 1) {
            const share = tall * (Math.min(i + 1, (x + 1) * scale) - Math.max(i, x * scale));
            l += share * p.data[2 * (j * p.widthPx + i)];
            s += share * p.data[2 * (j * p.widthPx + i) + 1];
            w += share * p.wide[j * p.widthPx + i];
          }
        }
        const whole = 255 * scale * scale;
        [letters[y * width + x], shadow[y * width + x], wide[y * width + x]] = [l / whole, s / whole, w / whole];
      }
    }
    return { width, height, letters, shadow, wide };
  };

  it('N1: is the key engine.wordsStrongerLeastPx, never under 0', () => {
    expect(look.leastReachPx).toBe(e[KEY]);
    expect(e[KEY]).toBeGreaterThanOrEqual(0);
    expect(typeof e[`${KEY}Note`]).toBe('string');
    expect(wordsNumbers({ ...e, [KEY]: 0 }, hz).leastReachPx).toBe(0);
    expect(wordsNumbers({ ...e, [KEY]: -3 }, hz).leastReachPx).toBe(0);
    expect(wordsNumbers({ ...e, [KEY]: 2.5 }, hz).leastReachPx).toBe(2.5);
  });

  it('N2: at 0 the two shaders are the shaders of before the key, to the word', () => {
    for (const steps of [0, 1]) {
      const before = wordsFragments(steps);
      for (const none of [0, -2, Number.NaN]) expect(wordsFragments(steps, none)).toEqual(before);
      // No word of the least reach is compiled.
      for (const text of [before.among, before.alone]) {
        for (const word of ['uLeastReach', 'uSheet', 'uReaches', 'shortPx', 'capitalPx', 'pxAcross', 'pxDown', 'nearShadow', 'widest']) expect(text, word).not.toContain(word);
      }
    }
    // And they are the texts main had before the key: their sum was taken there, before the change.
    const [f0, f1] = [wordsFragments(0, 0), wordsFragments(1, 0)];
    expect(createHash('sha256').update(JSON.stringify([f0.among, f0.alone, f1.among, f1.alone]), 'utf8').digest('hex')).toBe(BEFORE_THE_KEY_SHA256);
  });

  it('N3: lacks nothing for a line drawn large: none of the desktop readings is touched', () => {
    // The capital the config gives at formats.preview from messages.readDistanceM, as the test of the numbers above has it.
    const final = finalSize(CONFIG as { film: { finalResolution: string } });
    const perM = final!.width / 2 / Math.tan((CONFIG.formats.captureFovDegrees * Math.PI) / 360);
    const previewPx = (((perM * e.wordsLetterHeightM) / CONFIG.messages.readDistanceM) * CONFIG.formats.preview.width) / final!.width;
    expect(previewPx).toBeGreaterThan(SMALLEST_DESKTOP_CAPITAL_PX);
    expect(pictures().length).toBeGreaterThan(0);
    for (const p of pictures()) {
      // Exactly 0, so that the shader's branch is not entered and the near shadow is the sheet's own.
      for (const capitalPx of [SMALLEST_DESKTOP_CAPITAL_PX, previewPx, 2 * previewPx, p.pixelsPerLetterHeight, 400]) {
        expect(leastReachShortPx(capitalPx, reachesOf(p), look.leastReachPx), `${p.text} at ${capitalPx} pixels a capital`).toBe(0);
      }
      // The reach as a picture is filled is whole pixels: it is the key's reach or a little off it, and here not under it.
      expect(p.reachLetterHeights).toBeGreaterThanOrEqual(e.wordsShadowReachLetterHeights);
    }
    // The room that leaves the desktop untouched: the key stays under the pixels the look's shadow reaches at the smallest capital read there.
    expect(e[KEY]).toBeLessThan(e.wordsShadowReachLetterHeights * SMALLEST_DESKTOP_CAPITAL_PX);
  });

  it('N4: for a line drawn small it is the pixels the near shadow lacks, with no step, and never past the wide part', () => {
    const reaches = { near: e.wordsShadowReachLetterHeights, wide: e.wordsStrongerShadowReachLetterHeights };
    const least = 3;
    // The least minus the pixels the near shadow reaches.
    expect(leastReachShortPx(12, reaches, least)).toBeCloseTo(least - reaches.near * 12, 12);
    expect(leastReachShortPx(9, reaches, least)).toBeCloseTo(least - reaches.near * 9, 12);
    // It begins at the size where the near shadow reaches the least, at 0: no step there.
    const begins = least / reaches.near;
    expect(leastReachShortPx(begins, reaches, least)).toBeCloseTo(0, 12);
    expect(leastReachShortPx(begins + 1e-6, reaches, least)).toBe(0);
    expect(leastReachShortPx(begins - 1e-6, reaches, least)).toBeLessThan(1e-6);
    // It grows as the line shrinks, down to the size where the wide part's own reach bounds it.
    const bound = least / reaches.wide;
    for (let c = begins - 0.25; c - 0.25 > bound; c -= 0.25) expect(leastReachShortPx(c - 0.25, reaches, least), `${c}`).toBeGreaterThan(leastReachShortPx(c, reaches, least));
    // The widened near shadow never reaches past the wide part, at any size; and no size steps.
    let last = 0;
    for (let c = 0.05; c <= 40; c += 0.05) {
      const short = leastReachShortPx(c, reaches, least);
      expect(short).toBeGreaterThanOrEqual(0);
      expect(reaches.near * c + short, `${c}`).toBeLessThanOrEqual(reaches.wide * c + 1e-12);
      expect(Math.abs(short - last), `${c}`).toBeLessThanOrEqual(0.05 * reaches.wide + 1e-12);
      last = short;
    }
    // Under the bound's size it is the room the wide part leaves.
    expect(leastReachShortPx(2, reaches, least)).toBeCloseTo((reaches.wide - reaches.near) * 2, 12);
    // No size, no least: nothing.
    for (const none of [0, -1, Number.NaN]) {
      expect(leastReachShortPx(none, reaches, least)).toBe(0);
      expect(leastReachShortPx(9, reaches, none)).toBe(0);
    }
  });

  it('N5: the widened shadow is the darkest of the sheet\'s shadow within the pixels that lack', () => {
    const p = pictures()[0];
    const small = broughtTo(p, 9);
    const read = (x: number, y: number): number => (x >= 0 && y >= 0 && x < small.width && y < small.height ? small.shadow[Math.floor(y) * small.width + Math.floor(x)] : 0);
    const shortPx = leastReachShortPx(9, reachesOf(p), look.leastReachPx);
    expect(shortPx).toBeGreaterThan(1);
    let [beside, wider] = [0, 0];
    for (let y = 0; y < small.height; y += 1) {
      for (let x = 0; x < small.width; x += 1) {
        const [cx, cy] = [x + 0.5, y + 0.5];
        const widest = widestShadowAt(read, cx, cy, shortPx);
        // Never under the shadow at the place itself, nor at any of the twelve places.
        expect(widest).toBeGreaterThanOrEqual(read(cx, cy));
        for (const [across, down] of LEAST_REACH_RING) expect(widest).toBeGreaterThanOrEqual(read(cx + across * shortPx, cy + down * shortPx));
        // With nothing lacking it is the shadow at the place.
        expect(widestShadowAt(read, cx, cy, 0)).toBe(read(cx, cy));
        // Two pixels from a stroke, in its row: no letter in the pixel, next to none in the pixel beside it, half a letter or more in the one after.
        const lettersAt = (dx: number): number => (x + dx >= 0 && x + dx < small.width ? small.letters[y * small.width + x + dx] : 0);
        if (lettersAt(0) === 0 && [-1, 1].some((side) => lettersAt(side) < 0.1 && lettersAt(2 * side) >= 0.5)) {
          beside += 1;
          if (widest > read(cx, cy)) wider += 1;
        }
      }
    }
    // There are such places in the line, and at each the widened shadow is over the shadow there.
    expect(beside).toBeGreaterThan(0);
    expect(wider).toBe(beside);
  });

  it('N6: never a card: beyond the reach from any stroke the widened shadow is nothing, in every message', () => {
    /** Where a picture's pixels lie no more than `reach` pixels, across and down, from a pixel of `from`: the square a softening of that reach can fill. */
    const within = (from: Uint8Array, width: number, height: number, reach: number): Uint8Array => {
      const pass = (src: Uint8Array, lines: number, length: number, step: number, lineStep: number): Uint8Array => {
        const out = new Uint8Array(src.length);
        const sums = new Int32Array(length + 1);
        for (let line = 0; line < lines; line += 1) {
          for (let i = 0; i < length; i += 1) sums[i + 1] = sums[i] + src[line * lineStep + i * step];
          for (let i = 0; i < length; i += 1) out[line * lineStep + i * step] = sums[Math.min(length, i + reach + 1)] - sums[Math.max(0, i - reach)] > 0 ? 1 : 0;
        }
        return out;
      };
      return pass(pass(from, height, width, 1, width), width, height, width, 1);
    };
    expect(pictures().length).toBeGreaterThan(0);
    for (const p of pictures()) {
      const [W, H] = [p.widthPx, p.heightPx];
      // The strokes as the shadows are softened from them: the letters, laid lower by the drop.
      const dropPx = Math.round(look.shadowDropLetterHeights * p.pixelsPerLetterHeight);
      const lowered = new Uint8Array(W * H);
      for (let j = dropPx; j < H; j += 1) for (let i = 0; i < W; i += 1) lowered[j * W + i] = p.data[2 * ((j - dropPx) * W + i)] > 0 ? 1 : 0;
      const inReach = within(lowered, W, H, Math.round(p.wideLetterHeights * p.pixelsPerLetterHeight));
      /** How many places hold a letter or a widened shadow, of those `beyondAt` names; every third pixel of the picture each way. */
      const count = (capitalPx: number, shortPx: number, beyondAt: (at: number) => boolean): { beyond: number; lit: number } => {
        // The shadow of the picture at a place of the screen, in pixels of the screen.
        const scale = p.pixelsPerLetterHeight / capitalPx;
        const read = (x: number, y: number): number => {
          const [i, j] = [Math.floor(x * scale), Math.floor(y * scale)];
          return i >= 0 && j >= 0 && i < W && j < H ? p.data[2 * (j * W + i) + 1] : 0;
        };
        let [beyond, lit] = [0, 0];
        for (let j = 1; j < H; j += 3) {
          for (let i = 1; i < W; i += 3) {
            if (!beyondAt(j * W + i)) continue;
            beyond += 1;
            if (p.data[2 * (j * W + i)] !== 0 || widestShadowAt(read, (i + 0.5) / scale, (j + 0.5) / scale, shortPx) !== 0) lit += 1;
          }
        }
        return { beyond, lit };
      };
      for (const capitalPx of [9, 4]) {
        // The most the bound allows at this size: the least set far over what the wide part leaves.
        const most = leastReachShortPx(capitalPx, reachesOf(p), 1e9);
        expect(most).toBeCloseTo((p.wideLetterHeights - p.reachLetterHeights) * capitalPx, 9);
        // Inside the line's box, beyond the wide part's reach from any stroke: no letter and no widened shadow, so the ground stands unchanged.
        const far = count(capitalPx, most, (at) => inReach[at] === 0);
        expect(far.beyond, `${p.text}: places beyond the reach from any stroke`).toBeGreaterThan(0);
        expect(far.lit, `${p.text} at ${capitalPx} pixels a capital: places beyond the reach that hold a letter or a widened shadow`).toBe(0);
      }
      // At the far words' size (9 pixels a capital), at the key's number and at the top of its room, more holds: wherever the
      // wide picture's own byte is nothing, the widened shadow is nothing, so no pixel is darkened that stood unchanged before.
      // That does NOT hold at the most the bound allows, nor at 4 pixels a capital: the wide picture's bytes round to nothing
      // short of its reach (MEASURED Dec 10, 2026, by a probe on this file's pictures: about 66 of its 81 pixels), and there the
      // widened shadow lies inside the reach where the wide byte is 0. Inside the reach from a stroke; no card.
      for (const least of [look.leastReachPx, 3.4585]) {
        const bare = count(9, leastReachShortPx(9, reachesOf(p), least), (at) => p.wide[at] === 0);
        expect(bare.beyond, `${p.text}: places where the wide picture is nothing`).toBeGreaterThan(0);
        expect(bare.lit, `${p.text} at 9 pixels a capital, least ${least}: places where the wide picture is nothing that hold a letter or a widened shadow`).toBe(0);
      }
    }
    // And where nothing covers a pixel the shader leaves it out, once: the ground stands unchanged there.
    expect(times(wordsFragments(1, look.leastReachPx > 0 ? look.leastReachPx : 3).alone, 'if (cover <= 0.0) discard;')).toBe(1);
  });

  it('N6b: inside the reach, where the wide picture is nothing, a line drawn very small is darkened no more than was measured', () => {
    // NOT held by N6, and taken as what this way is (the lead's word of Dec 10, 2026): inside the wide part's reach from a
    // stroke, where the wide picture's own byte has rounded to nothing, a line drawn very small is darkened by the widened
    // shadow. How much: a dated measure, a probe of Dec 10, 2026 on these pictures (the 8 messages of the config, every third
    // pixel each way; agent/core-state-report, red-green/W-probe-card.txt). Its highest figures stand here as ceilings, so
    // that it grows by no change unseen: the places of one message, and the widened shadow there of 255. At 4 pixels a capital
    // and the key's own number, look.leastReachPx (these were measured at 3, where the key started): 673 to 1,634 places, 17 to 26 of 255. At the most the bound allows, at
    // 9 and at 4 pixels a capital (no number of the key gives more): 2,964 to 6,947 places, 95 to 105 of 255.
    const CEILINGS = [
      { capitalPx: 4, least: look.leastReachPx, places: 1634, shadow: 26 },
      { capitalPx: 9, least: 1e9, places: 6947, shadow: 105 },
      { capitalPx: 4, least: 1e9, places: 6947, shadow: 105 },
    ];
    expect(pictures().length).toBeGreaterThan(0);
    for (const p of pictures()) {
      const [W, H] = [p.widthPx, p.heightPx];
      for (const { capitalPx, least, places, shadow } of CEILINGS) {
        const shortPx = leastReachShortPx(capitalPx, reachesOf(p), least);
        const scale = p.pixelsPerLetterHeight / capitalPx;
        const read = (x: number, y: number): number => {
          const [i, j] = [Math.floor(x * scale), Math.floor(y * scale)];
          return i >= 0 && j >= 0 && i < W && j < H ? p.data[2 * (j * W + i) + 1] : 0;
        };
        let [bare, lit, darkest] = [0, 0, 0];
        for (let j = 1; j < H; j += 3) {
          for (let i = 1; i < W; i += 3) {
            if (p.wide[j * W + i] !== 0) continue;
            bare += 1;
            const widened = widestShadowAt(read, (i + 0.5) / scale, (j + 0.5) / scale, shortPx);
            if (widened !== 0) lit += 1;
            darkest = Math.max(darkest, widened);
          }
        }
        const where = `${p.text} at ${capitalPx} pixels a capital, least ${least}`;
        expect(bare, `${where}: places where the wide picture is nothing`).toBeGreaterThan(0);
        expect(lit, `${where}: places where the wide picture is nothing that the widened shadow darkens`).toBeLessThanOrEqual(places);
        expect(darkest, `${where}: the widened shadow where the wide picture is nothing, of 255`).toBeLessThanOrEqual(shadow);
      }
    }
  });

  it('N7: over 0 the shader of a line alone reads the shadow at the twelve places of the list, and no other shader changes', () => {
    // Eight on a ring of radius 1 and four on a ring of radius one half; no two the same.
    expect(LEAST_REACH_RING.length).toBe(12);
    const far = LEAST_REACH_RING.map(([across, down]) => Math.hypot(across, down));
    expect(far.filter((r) => Math.abs(r - 1) < 1e-12).length).toBe(8);
    expect(far.filter((r) => Math.abs(r - 0.5) < 1e-12).length).toBe(4);
    for (const steps of [0, 1]) {
      const before = wordsFragments(steps);
      const after = wordsFragments(steps, 3);
      expect(after.among).toBe(before.among);
      expect(after.alone).not.toBe(before.alone);
      expect(after.alone).not.toContain('undefined');
      // Each place of the list stands in the text once, as the read of the sheet's shadow at that place.
      expect(times(after.alone, 'widest = max(widest, textureGrad(uLetters, vUv + shortPx * (')).toBe(12);
      const written = LEAST_REACH_RING.map(([across, down]) => `(${(across === 0 ? 0 : across).toFixed(8)} * pxAcross + ${(down === 0 ? 0 : down).toFixed(8)} * pxDown)`);
      expect(new Set(written).size).toBe(12);
      for (const place of written) expect(times(after.alone, place), place).toBe(1);
      // The pixels that lack are the sum of leastReachShortPx, and the widened read comes in by the share of the stronger shadow.
      expect(times(after.alone, 'max(0.0, min(uLeastReach - uReaches.x * capitalPx, (uReaches.y - uReaches.x) * capitalPx))')).toBe(1);
      expect(times(after.alone, 'if (share > 0.0 && shortPx > 0.0) {')).toBe(1);
      expect(times(after.alone, 'nearShadow = mix(t.g, widest, share);')).toBe(1);
      // Every line of the shader of before stands in the new one, in its order, but the one that reads the near shadow: there the widened read stands for the sheet's own.
      const lines = after.alone.split('\n');
      const missing: string[] = [];
      let at = 0;
      for (const line of before.alone.split('\n')) {
        const found = lines.indexOf(line, at);
        if (found < 0) missing.push(line);
        else at = found + 1;
      }
      const near = '  float near = min(1.0, t.g * mix(uSpread, uSpreadStrong, share)) * mix(uShadow, uShadowStrong, share);';
      expect(missing).toEqual([near]);
      expect(times(after.alone, near.replace('t.g * mix', 'nearShadow * mix'))).toBe(1);
      // The least is a number handed to the shader, not a word of it.
      expect(wordsFragments(steps, 2)).toEqual(after);
    }
  });
});
