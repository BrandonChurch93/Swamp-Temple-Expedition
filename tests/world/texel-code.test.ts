// The code in a pixel of the `texels` view (src/world/texel-code.mjs; the lead's ruling TX-1 of Dec 14, 2026, rule 6):
// a round trip of the number and of the class, the pixels that are no code (an edge that was smoothed, a picture
// that light or tone touched), and what the look's own code says of each surface for the view (src/world/texels.ts).
// The pixel's own program is held to hand numbers in the browser by tests/world/texels-truth.test.mjs.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { readLook } from '../../src/world/look.ts';
import { tileOf } from '../../src/world/maps.ts';
import { WordsDrawer, wordsNumbers } from '../../src/core/words.ts';
import { SECOND_SHEETS, surfaceMaterial, surfaceNames } from '../../src/world/surfaces.ts';
import { NO_PATTERN, NO_PATTERN_NAMED, TEXEL_CLASSES, TEXEL_CODE_GLSL, TEXEL_KINDS, TEXEL_KIND_FINE, TEXEL_KIND_GRAIN, TEXEL_KIND_SHEET_MAPPED, TEXEL_KIND_SHEET_TILED, TEXEL_KIND_UNNAMED, TEXEL_KIND_WATER, TEXEL_LEAST, TEXEL_MEASURED, TEXEL_MOST, TEXEL_NO_PATTERN, TEXEL_NO_SURFACE, TEXEL_STAND_IN, TEXEL_STEPS, TEXEL_WATER_SHARE, bytesOf, checkOf, decode, encodeNumber, focalPx, focalPxOfHeight, formatTimes, numberOfStep, stepOf } from '../../src/world/texel-code.mjs';
import { TEXELS_HELD, TEXELS_KEY, TEXELS_KINDS, TEXELS_KINDS_ASKED, TEXELS_SKY, TEXELS_STAND_IN, TEXELS_SUMS_SHARE, TEXELS_WORDS, TILE_KEY, heldAtOf, isWordsSheet, heldWord, noPatternMark, recipeMark, roomWaterMarks, sheetsDrawn, swampWaterMark, tileOfRow, waterMark, wayOf, type TexelsMark } from '../../src/world/texels.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));

/** A fixed run of numbers from 0 to 1 (mulberry32): the same in every run of the test. */
function runOf(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('the number, there and back', () => {
  it('is read back within 1 part in 100 and never higher, over 0.001 to 1000 and beyond it to the code\'s own ends', () => {
    const next = runOf(7);
    let worst = 0;
    const numbers = [0.001, 1000, 1, 0.5, 2, 0.999999, 1.000001];
    for (let i = 0; i <= 6000; i += 1) numbers.push(0.001 * 10 ** ((6 * i) / 6000));
    for (let i = 0; i < 100000; i += 1) numbers.push(10 ** (-3 + 6 * next()));
    for (const number of numbers) {
      const got = decode(...encodeNumber(number));
      expect(got.edge).toBe(false);
      if (got.edge) continue;
      expect(got.cls).toBe(TEXEL_MEASURED);
      expect(got.end).toBe(0);
      expect(got.number!).toBeLessThanOrEqual(number);
      worst = Math.max(worst, 1 - got.number! / number);
    }
    expect(worst).toBeLessThan(0.01);
    // The code itself reaches further than the rule asks: a factor of ten at each end.
    expect(TEXEL_LEAST).toBeLessThanOrEqual(0.001 / 10);
    expect(TEXEL_MOST).toBeGreaterThanOrEqual(1000 * 10);
    console.log(`texel code: ${numbers.length} numbers from 0.001 to 1000, each read back at or under itself, the lowest ${(100 * worst).toFixed(3)} parts in 100 under`);
  });

  it('holds the bar\'s own number on a step\'s edge: 1 is read back as 1, and a number just under 1 as under 1', () => {
    const one = decode(...encodeNumber(1));
    expect(one.edge === false && one.number).toBeCloseTo(1, 12);
    const under = decode(...encodeNumber(0.9999));
    expect(under.edge === false && under.number! < 1).toBe(true);
  });

  it('says of a number at or beyond an end of the code that it is at the end, and gives it no number of its own', () => {
    for (const n of [TEXEL_LEAST, TEXEL_LEAST / 50, 0, -3, Number.NaN]) {
      const got = decode(...encodeNumber(n));
      expect(got).toMatchObject({ edge: false, cls: TEXEL_MEASURED, bits: 0, end: -1, number: TEXEL_LEAST });
    }
    for (const n of [TEXEL_MOST, TEXEL_MOST * 50, Infinity]) {
      const got = decode(...encodeNumber(n));
      expect(got).toMatchObject({ edge: false, cls: TEXEL_MEASURED, bits: TEXEL_STEPS, end: 1 });
    }
  });

  it('steps evenly: a step is the same factor everywhere, under 1 part in 100, and a step\'s number falls in that step', () => {
    for (let step = 1; step <= TEXEL_STEPS; step += 1) {
      if (step > 1) expect(numberOfStep(step) / numberOfStep(step - 1)).toBeCloseTo(10 ** (8 / TEXEL_STEPS), 9);
      expect(stepOf(numberOfStep(step) * 1.0000001)).toBe(step);
    }
    expect(10 ** (8 / TEXEL_STEPS)).toBeLessThan(1.01);
  });
});

describe('the class, there and back', () => {
  it('is read back exactly, with its 11 bits, for every code there is', () => {
    expect(TEXEL_CLASSES).toEqual(['measured', 'noSurface', 'standIn', 'noPattern']);
    expect([TEXEL_MEASURED, TEXEL_NO_SURFACE, TEXEL_STAND_IN, TEXEL_NO_PATTERN]).toEqual([0, 1, 2, 3]);
    const seen = new Set<number>();
    for (let cls = 0; cls < 4; cls += 1) {
      for (let bits = 0; bits <= TEXEL_STEPS; bits += 1) {
        const [r, g, b] = bytesOf(cls, bits);
        seen.add((r << 16) | (g << 8) | b);
        const got = decode(r, g, b);
        expect(got.edge).toBe(false);
        if (!got.edge) expect([got.cls, got.bits]).toEqual([cls, bits]);
      }
    }
    expect(seen.size).toBe(4 * (TEXEL_STEPS + 1));
  });

  it('refuses a class or bits that the code does not hold', () => {
    expect(() => bytesOf(4, 0)).toThrow(/0 to 3/);
    expect(() => bytesOf(0, TEXEL_STEPS + 1)).toThrow(/11 bits/);
    expect(() => bytesOf(1.5, 0)).toThrow();
  });

  it('names every surface with no pattern by a row, and a name that is not there is refused', () => {
    expect(NO_PATTERN.length).toBeGreaterThan(1);
    expect(NO_PATTERN.length).toBeLessThanOrEqual(TEXEL_STEPS + 1);
    expect(noPatternMark('water that flies')).toEqual({ is: 'noPattern', row: 1 });
    expect(() => noPatternMark('a thing that is not there')).toThrow(/has no row/);
  });
});

describe('a pixel that is no code', () => {
  it('is told apart: a blend of two codes is counted as edge, but for the chance of the check (under 1 in 1000 here; about 1 in 2048 by the count of its bits)', () => {
    const next = runOf(11);
    const all: [number, number, number][] = [];
    for (let cls = 0; cls < 4; cls += 1) for (let bits = 0; bits <= TEXEL_STEPS; bits += 37) all.push(bytesOf(cls, bits));
    let blends = 0;
    let missed = 0;
    for (let i = 0; i < 300000; i += 1) {
      const a = all[Math.floor(next() * all.length)];
      const b = all[Math.floor(next() * all.length)];
      const share = 0.05 + 0.9 * next();
      const mixed = a.map((v, k) => Math.round(v * (1 - share) + b[k] * share)) as [number, number, number];
      // A blend that lands on one of its two ends is no blend.
      if (mixed.every((v, k) => v === a[k]) || mixed.every((v, k) => v === b[k])) continue;
      blends += 1;
      if (!decode(...mixed).edge) missed += 1;
    }
    expect(blends).toBeGreaterThan(250000);
    expect(missed / blends).toBeLessThan(1 / 1000);
    console.log(`texel code: of ${blends} blends of two codes, ${missed} were read as a code (${((1000 * missed) / blends).toFixed(3)} in 1000)`);
  });

  it('is told apart where light, fog or a tone curve touched it', () => {
    const next = runOf(13);
    let touched = 0;
    let missed = 0;
    for (let i = 0; i < 100000; i += 1) {
      const code = bytesOf(Math.floor(next() * 4), Math.floor(next() * (TEXEL_STEPS + 1)));
      const dim = 0.3 + 0.65 * next();
      const fog = [140, 150, 160];
      const kinds: [number, number, number][] = [
        code.map((v) => Math.round(v * dim)) as [number, number, number],
        code.map((v, k) => Math.round(v * dim + fog[k] * (1 - dim))) as [number, number, number],
        code.map((v) => Math.round(255 * (v / 255) ** (1 / 2.2))) as [number, number, number],
      ];
      for (const now of kinds) {
        if (now.every((v, k) => v === code[k])) continue;
        touched += 1;
        if (!decode(...now).edge) missed += 1;
      }
    }
    expect(touched).toBeGreaterThan(250000);
    expect(missed / touched).toBeLessThan(1 / 1000);
  });
});

describe('the code of the pixel\'s own program', () => {
  it('is the same sum and the same steps as the reader\'s', () => {
    // The check: the two multipliers, the two shifts and the mask of checkOf.
    expect(TEXEL_CODE_GLSL).toContain(`${0x9e3779b1}u`);
    expect(TEXEL_CODE_GLSL).toContain(`${0x85ebca77}u`);
    expect(TEXEL_CODE_GLSL).toMatch(/h \^= h >> 15;[\s\S]*h \^= h >> 13;[\s\S]*h & 2047u/);
    expect(checkOf(0)).toBe((() => {
      let h = Math.imul(1, 0x9e3779b1) >>> 0;
      h ^= h >>> 15;
      h = Math.imul(h, 0x85ebca77) >>> 0;
      h ^= h >>> 13;
      return h & 2047;
    })());
    // The steps: the logarithm of the least, the span to the most, the count of steps, and the half that puts a step's edge on 1.
    expect(TEXEL_CODE_GLSL).toContain(`(log2(number) - (${String(Math.log2(TEXEL_LEAST))})) / ${String(Math.log2(TEXEL_MOST) - Math.log2(TEXEL_LEAST))}`);
    expect(TEXEL_CODE_GLSL).toContain(`floor(t * ${TEXEL_STEPS}.0 + 0.5), 0.0, ${TEXEL_STEPS}.0`);
    expect(TEXEL_CODE_GLSL).toContain('(cls << 11) | bits');
    expect(TEXEL_CODE_GLSL).toContain('(data << 11) | texelCheck(data)');
  });
});

describe('the format\'s pixel', () => {
  it('has the focal length of its width and its width of view, the same from its height; and one factor turns a drawn number into the format\'s', () => {
    // 2720 wide with 70 degrees: 1360 over the tangent of 35 degrees.
    expect(focalPx(2720, 70)).toBeCloseTo(1942.26, 1);
    const heightDegrees = (2 * Math.atan((Math.tan((70 * Math.PI) / 360) * 1530) / 2720) * 180) / Math.PI;
    expect(focalPxOfHeight(1530, heightDegrees)).toBeCloseTo(focalPx(2720, 70), 6);
    // A picture drawn at half the size has pixels of twice the angle: its numbers are twice the format's.
    expect(formatTimes(focalPx(1360, 70), focalPx(2720, 70))).toBeCloseTo(0.5, 12);
    expect(formatTimes(focalPx(2720, 70), focalPx(2720, 70))).toBe(1);
  });
});

describe('what the look says of a surface for the view', () => {
  const config = readRawConfig(root) as { seed: number; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; quality: { measures: { texelsHeldAtM: number } } };
  const areaIds = (read(config.world.layout.path).areas as { id: string | number }[]).map((a) => String(a.id));
  const lookFile = read(config.look.file) as { surfaces: { fineM: number; byName: Record<string, { grainM: [number, number] }> } };
  const look = readLook(lookFile, config.look.lightGroups, areaIds);
  const pass = { uLookWaterY: { value: 0 }, uLookSee: { value: 1 }, uLookOn: { value: 1 }, uLookPlain: { value: 0 } };
  const facts = { seed: config.seed, waterY: 0, pass };
  const markOf = (m: THREE.Material) => (m.userData as Record<string, unknown>)[TEXELS_KEY] as TexelsMark;

  it('every named surface of the look file is measured by the least of surfaces.fineM and its own two grain lengths, with the key named', () => {
    const names = surfaceNames(look);
    expect(names.length).toBe(Object.values(lookFile.surfaces.byName).filter((row) => typeof row === 'object' && row !== null).length);
    let byGrain = 0;
    for (const name of names) {
      const mark = markOf(surfaceMaterial(name, look, facts, 'attribute'));
      const row = lookFile.surfaces.byName[name];
      const least = Math.min(lookFile.surfaces.fineM, row.grainM[0], row.grainM[1]);
      expect(mark.is).toBe('measured');
      if (mark.is !== 'measured') continue;
      expect(mark.pointM).toBe(least);
      if (least < lookFile.surfaces.fineM) {
        byGrain += 1;
        expect(mark.from).toContain(`surfaces.byName.${name}.grainM[${row.grainM[0] <= row.grainM[1] ? 0 : 1}]`);
      } else expect(mark.from).toContain('surfaces.fineM');
    }
    console.log(`texel code: ${names.length} named surfaces: ${names.length - byGrain} by surfaces.fineM (${lookFile.surfaces.fineM} m), ${byGrain} by a shorter grain of their own`);
  });

  it('a material the look makes for no named surface is the stand-in drawer\'s; and so is one the look never made', () => {
    expect(markOf(surfaceMaterial(null, look, facts, 'attribute'))).toEqual(TEXELS_STAND_IN);
    expect(wayOf(new THREE.MeshStandardMaterial(), null)).toEqual({ way: 'fixed', cls: TEXEL_STAND_IN, bits: 0 });
    expect(wayOf(new THREE.MeshBasicMaterial(), TEXELS_SKY)).toEqual({ way: 'fixed', cls: TEXEL_NO_SURFACE, bits: 0 });
    expect(wayOf(new THREE.MeshBasicMaterial(), noPatternMark('the plain tone'))).toEqual({ way: 'fixed', cls: TEXEL_NO_PATTERN, bits: 2 });
  });

  it('the words shown to the walker are no stand-in: a line made by the words\' own drawer is of their own row among the surfaces of no pattern, a row the lead has named (TX-7, point 3)', () => {
    expect(NO_PATTERN[3]).toMatch(/^the words shown to the walker/);
    expect(NO_PATTERN[3]).toContain('src/core/words.ts');
    expect(TEXELS_WORDS).toEqual({ is: 'noPattern', row: 3 });
    expect(NO_PATTERN_NAMED).toEqual([1, 3]);
    // A line as the words' own drawer makes it (src/core/words.ts, WordsDrawer), with a font of one square letter.
    const square = { capHeight: 100, glyph: () => ({ advance: 120, path: [{ type: 'M' as const, x: 10, y: 0 }, { type: 'L' as const, x: 110, y: 0 }, { type: 'L' as const, x: 110, y: 100 }, { type: 'L' as const, x: 10, y: 100 }, { type: 'Z' as const }] }) };
    const config = read('config/showcase.json');
    const drawer = new WordsDrawer(wordsNumbers(config.engine, config.world.tickHz), () => square);
    drawer.show([{ is: 'words', id: 'a.line', unit: 'landing', text: 'HH', at: [0, 1.5, -2], letterHeightM: 0.05 }], [0, 1.6, 0]);
    const sheets = drawer.group.children as THREE.Mesh[];
    expect(sheets).toHaveLength(1);
    expect(sheets[0].isMesh).toBe(true);
    const material = sheets[0].material as THREE.Material;
    // The look made no such material and laid no mark on it: the view knows the sheet by what it is.
    expect((material.userData as Record<string, unknown>)[TEXELS_KEY]).toBeUndefined();
    expect(isWordsSheet(material)).toBe(true);
    expect(wayOf(material, null)).toEqual({ way: 'fixed', cls: TEXEL_NO_PATTERN, bits: 3 });
    // A mark on the mesh is still the first word.
    expect(wayOf(material, TEXELS_STAND_IN)).toEqual({ way: 'fixed', cls: TEXEL_STAND_IN, bits: 0 });
    // Any other material the look did not make stays a stand-in: a raw program with no letters, a standard one.
    expect(isWordsSheet(new THREE.RawShaderMaterial())).toBe(false);
    expect(wayOf(new THREE.RawShaderMaterial(), null)).toEqual({ way: 'fixed', cls: TEXEL_STAND_IN, bits: 0 });
    expect(wayOf(new THREE.RawShaderMaterial({ uniforms: { uLetters: { value: null } } }), null)).toEqual({ way: 'fixed', cls: TEXEL_STAND_IN, bits: 0 });
    expect(wayOf(new THREE.ShaderMaterial({ uniforms: { uLetters: { value: new THREE.Texture() } } }), null)).toEqual({ way: 'fixed', cls: TEXEL_STAND_IN, bits: 0 });
    expect(isWordsSheet(new THREE.MeshStandardMaterial())).toBe(false);
  });

  it('holds the six files that name uLetters: the view lets through any raw program that holds a uniform of that name with a texture, so a new holder is seen here (TX-10, point 2)', () => {
    // Read by code alone, over the folders the lead named (TX-9-B, row 3): every file of text under src, tools, tests
    // and pipeline. The words' own drawer (src/core/words.ts) is the one hand that makes such a surface for the
    // world; its case and the small world's look read the name and make none; the other three are the view's own.
    const named: string[] = [];
    const walk = (folder: string) => {
      for (const e of readdirSync(resolve(root, folder), { withFileTypes: true })) {
        const path = `${folder}/${e.name}`;
        if (e.isDirectory()) { if (e.name !== 'node_modules') walk(path); }
        else if (/\.(ts|tsx|mts|cts|mjs|cjs|js|jsx|json|glsl|vert|frag|html|md|txt|py)$/.test(e.name) && readFileSync(resolve(root, path), 'utf8').includes('uLetters')) named.push(path);
      }
    };
    for (const folder of ['src', 'tools', 'tests', 'pipeline']) walk(folder);
    expect(named.sort()).toEqual([
      'src/core/letters.test.ts',
      'src/core/words.ts',
      'src/world/texels.ts',
      'tests/core/small-world/small-look.ts',
      'tests/world/texel-code.test.ts',
      'tests/world/texels-page/main.ts',
    ]);
  });

  it('recipeMark takes the least of the three and names where it stands', () => {
    expect(recipeMark('a', 0.03, [0.4, 0.05])).toMatchObject({ is: 'measured', pointM: 0.03 });
    expect(recipeMark('a', 0.03, [0.4, 0.004])).toMatchObject({ is: 'measured', pointM: 0.004, from: expect.stringContaining('surfaces.byName.a.grainM[1]') });
    expect(recipeMark('a', 0.03, [0.006, 0.006])).toMatchObject({ is: 'measured', pointM: 0.006, from: expect.stringContaining('surfaces.byName.a.grainM[0]') });
  });

  it('a water is measured by the finest wave its recipe draws at a tenth of its strongest or more, with the key and the octave named (TX-2, point 6 e)', () => {
    expect(TEXEL_WATER_SHARE).toBe(0.1);
    const waves = [{ lengthM: 3, strength: 1, from: 'long' }, { lengthM: 0.5, strength: 0.1, from: 'middle' }, { lengthM: 0.1, strength: 0.099, from: 'short' }];
    // The shortest is drawn at under a tenth of the strongest and is not the point; the middle one, at the tenth, is.
    const mark = waterMark(waves, 'a recipe');
    expect(mark).toMatchObject({ is: 'measured', pointM: 0.5 });
    expect(mark.is === 'measured' && mark.from).toBe('middle: octave 2 of 3 of the water\'s recipe (a recipe), the finest it draws over the whole sheet at 0.1 of its strongest or more');
    expect(waterMark([...waves.slice(0, 2), { lengthM: 0.1, strength: 0.1, from: 'short' }], 'a recipe')).toMatchObject({ pointM: 0.1, from: expect.stringContaining('short: octave 3 of 3') });
    expect(() => waterMark([], 'a recipe')).toThrow(/names no wave/);
    expect(() => waterMark([{ lengthM: 0, strength: 1, from: 'none' }], 'a recipe')).toThrow(/names no wave/);
    // The look file's own two waters, as its numbers stand.
    const w = look.water;
    const swamp = swampWaterMark(w);
    expect(swamp).toMatchObject({ is: 'measured', pointM: w.rippleLengthM[0] });
    expect(swamp.is === 'measured' && swamp.from).toContain(`water.rippleLengthM[0] of config/look.json: octave 1 of ${w.rippleCount} of the water's recipe (src/world/outside.ts, ripples and waterFrag`);
    const room = roomWaterMarks(w);
    // Three waves for an eye over the water: the swell, the small ripples, and their second pattern. As the file stands
    // the second pattern is the finest and is drawn as strongly as the first: it is the point.
    const strengths = [w.rippleSlope, w.roomRippleSlope * (1 - w.roomRippleSecond[2]), w.roomRippleSlope * w.roomRippleSecond[2]];
    const lengths = [w.rippleLengthM[1], w.underRippleEveryM, w.underRippleEveryM * w.roomRippleSecond[0]];
    const most = Math.max(...strengths);
    const least = Math.min(...lengths.filter((_, i) => strengths[i] >= TEXEL_WATER_SHARE * most));
    expect(room.over).toMatchObject({ is: 'measured', pointM: least });
    expect(room.over.is === 'measured' && room.over.from).toMatch(/octave [123] of 3 of the water's recipe \(src\/world\/pool\.ts, poolFrag: g, wave and wave2/);
    expect(room.under).toMatchObject({ is: 'measured', pointM: w.underRippleEveryM, from: expect.stringContaining('octave 1 of 1') });
    console.log(`texel code: the waters' marks: the swamp's ${swamp.is === 'measured' ? `${swamp.pointM} m (${swamp.from})` : ''}; a room's from over it ${room.over.is === 'measured' ? `${room.over.pointM} m (${room.over.from})` : ''}; from under it ${room.under.is === 'measured' ? `${room.under.pointM} m` : ''}`);
  });

  it('the word of the view at a set distance: held: and the metres; no word is no set distance; any other word throws (TX-2, point 7)', () => {
    expect(TEXELS_HELD).toBe('held:');
    expect(heldWord(0.6)).toBe('held:0.6');
    expect(heldAtOf(heldWord(0.6))).toBe(0.6);
    expect(heldAtOf(heldWord(config.quality.measures.texelsHeldAtM))).toBe(config.quality.measures.texelsHeldAtM);
    expect(heldAtOf(null)).toBe(null);
    expect(heldAtOf(undefined)).toBe(null);
    expect(heldAtOf('')).toBe(null);
    for (const word of ['held', 'held:', 'held:0', 'held:-1', 'held:1e3', 'held:abc', 'sun', 'Held:0.6', 'held: 0.6']) expect(() => heldAtOf(word), word).toThrow(/none of its own/);
    for (const metres of [0, -1, NaN, Infinity]) expect(() => heldWord(metres)).toThrow(/above 0/);
    // The share the view takes off a number before it writes it is under the width of one step of the code.
    expect(TEXELS_SUMS_SHARE).toBeGreaterThan(0);
    expect(TEXELS_SUMS_SHARE).toBeLessThan(numberOfStep(2) / numberOfStep(1) - 1);
  });

  /** A sheet of this size, as a loaded picture stands on a material. */
  const sheet = (w: number, h: number) => Object.assign(new THREE.Texture(), { image: { width: w, height: h } });
  const measured: TexelsMark = { is: 'measured', pointM: 0.03, from: 'surfaces.fineM' };
  const worn = (maps: Partial<Record<'map' | 'normalMap' | 'bumpMap', THREE.Texture>>, tile?: [number, number]) => {
    const m = new THREE.MeshStandardMaterial(maps);
    m.userData[TEXELS_KEY] = measured;
    if (tile) m.userData[TILE_KEY] = tile;
    return m;
  };

  it('a surface with no sheet is measured by its recipe; with sheets and the table\'s tileM by the finest sheet drawn, the coarser of its two ways', () => {
    expect(wayOf(worn({}), null)).toEqual({ way: 'point', pointM: 0.03, from: 'surfaces.fineM', kind: TEXEL_KIND_UNNAMED });
    // Colour 2048 and height 1024 over 1.5 m by 2 m: the finer is the colour; its coarser way is 2 m over 2048.
    expect(wayOf(worn({ map: sheet(2048, 2048), bumpMap: sheet(1024, 1024) }, [1.5, 2]), null)).toMatchObject({ way: 'point', pointM: 2 / 2048 });
    // A height sheet finer than the colour counts where it is drawn.
    expect(wayOf(worn({ map: sheet(512, 512), normalMap: sheet(2048, 2048) }, [1, 1]), null)).toMatchObject({ way: 'point', pointM: 1 / 2048 });
    // A sheet that is not square: each way by its own count of points.
    expect(wayOf(worn({ map: sheet(1024, 512) }, [1, 1]), null)).toMatchObject({ way: 'point', pointM: 1 / 512 });
  });

  it('the kind of a mark (TX-7, point 5, way 1): a sheet by the table\'s tileM, a sheet by the mesh\'s own mapping, or the pattern of the code its maker names; the word kinds asks for it', () => {
    expect(TEXEL_KINDS).toHaveLength(6);
    expect([TEXEL_KIND_UNNAMED, TEXEL_KIND_SHEET_TILED, TEXEL_KIND_SHEET_MAPPED, TEXEL_KIND_FINE, TEXEL_KIND_GRAIN, TEXEL_KIND_WATER]).toEqual([0, 1, 2, 3, 4, 5]);
    expect(TEXEL_KINDS[TEXEL_KIND_SHEET_TILED]).toContain('tileM');
    expect(TEXEL_KINDS[TEXEL_KIND_SHEET_MAPPED]).toContain('own mapping');
    expect(TEXEL_KINDS[TEXEL_KIND_FINE]).toContain('surfaces.fineM');
    expect(TEXEL_KINDS[TEXEL_KIND_GRAIN]).toContain('grainM');
    expect(TEXEL_KINDS[TEXEL_KIND_WATER]).toContain('water');
    // The makers of a mark name its kind.
    expect(recipeMark('a', 0.03, [0.4, 0.05])).toMatchObject({ kind: TEXEL_KIND_FINE });
    expect(recipeMark('a', 0.03, [0.4, 0.004])).toMatchObject({ kind: TEXEL_KIND_GRAIN });
    expect(waterMark([{ lengthM: 3, strength: 1, from: 'long' }], 'a recipe')).toMatchObject({ kind: TEXEL_KIND_WATER });
    for (const name of surfaceNames(look)) {
      const mark = markOf(surfaceMaterial(name, look, facts, 'attribute'));
      const row = lookFile.surfaces.byName[name];
      expect(mark, name).toMatchObject({ kind: Math.min(row.grainM[0], row.grainM[1]) < lookFile.surfaces.fineM ? TEXEL_KIND_GRAIN : TEXEL_KIND_FINE });
    }
    // The way a material is written carries the kind: a sheet's own where it wears one, else the mark's.
    const marked = (mark: TexelsMark, maps: Partial<Record<'map' | 'normalMap' | 'bumpMap', THREE.Texture>> = {}, tile?: [number, number]) => { const m = worn(maps, tile); m.userData[TEXELS_KEY] = mark; return m; };
    const grain = recipeMark('a', 0.03, [0.4, 0.004]);
    expect(wayOf(marked(grain), null)).toMatchObject({ way: 'point', kind: TEXEL_KIND_GRAIN });
    expect(wayOf(marked(grain, { map: sheet(512, 512) }, [1, 1]), null)).toMatchObject({ way: 'point', kind: TEXEL_KIND_SHEET_TILED });
    expect(wayOf(marked(grain, { map: sheet(512, 512) }), null)).toMatchObject({ way: 'mapped', kind: TEXEL_KIND_SHEET_MAPPED });
    // A sheet that is not read yet is not drawn: the kind is the mark's until it is.
    expect(wayOf(marked(grain, { map: new THREE.Texture() }, [1, 1]), null)).toMatchObject({ way: 'point', kind: TEXEL_KIND_GRAIN });
    // A mark whose maker names no kind, or one the list does not hold, is of the row of no named kind.
    for (const kind of [undefined, 0, 6, -1, 1.5]) expect(wayOf(marked({ is: 'measured', pointM: 0.03, from: 'x', kind }), null), String(kind)).toMatchObject({ way: 'point', kind: TEXEL_KIND_UNNAMED });
    // The word: `kinds`, whole and alone.
    expect(TEXELS_KINDS).toBe('kinds');
    expect(heldAtOf(TEXELS_KINDS)).toBe(TEXELS_KINDS_ASKED);
    for (const word of ['kind', 'Kinds', 'kinds ', 'kinds:1', 'held:0.6 kinds']) expect(() => heldAtOf(word), word).toThrow(/none of its own/);
    expect(() => heldAtOf('sun')).toThrow(/Its words are held: and a distance above 0 in metres.*and kinds/);
  });

  it('a sheet whose row names no tileM is measured from the mesh\'s own mapping, with the size of the finest sheet drawn', () => {
    const got = wayOf(worn({ map: sheet(512, 512), bumpMap: sheet(1024, 2048) }), null);
    expect(got).toMatchObject({ way: 'mapped', sizePx: [1024, 2048] });
    // A sheet that is not read yet is not drawn: the surface is its recipe's until it is.
    expect(wayOf(worn({ map: new THREE.Texture() }), null)).toMatchObject({ way: 'point', pointM: 0.03 });
  });

  it('the second set of sheets is found under the key the surfaces lay it by', () => {
    const m = worn({ map: sheet(256, 256) });
    m.userData[SECOND_SHEETS] = { has: { value: new THREE.Vector3(1, 0, 1) }, colour: { value: sheet(1024, 1024) }, normal: { value: sheet(4096, 4096) }, height: { value: sheet(2048, 2048) } };
    // The normal sheet of the second set is not drawn (its share is 0): it does not count.
    expect(sheetsDrawn(m).map((s) => (s.image as { width: number }).width).sort((a, b) => a - b)).toEqual([256, 1024, 2048]);
  });

  it('the table\'s tileM is read from the row of the material, and a row that names none gives none', () => {
    expect(tileOfRow({ tileM: [1.5, 2] })).toEqual([1.5, 2]);
    for (const row of [{}, null, { tileM: [1] }, { tileM: [0, 1] }, { tileM: ['1', 1] }, { tileM: 2 }]) expect(tileOfRow(row)).toBeNull();
    const table = { maps: { bark: { colour: 'bark.png', tileM: [1.5, 2] }, leaf: { colour: 'leaf.png' } } };
    expect(tileOf(table, 'bark')).toEqual([1.5, 2]);
    expect(tileOf(table, 'leaf')).toBeNull();
    expect(tileOf(table, 'none')).toBeNull();
  });
});
