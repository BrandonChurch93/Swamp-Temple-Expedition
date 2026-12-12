// The open water by place (`water.byArea` of the look file; the lead's word of Dec 12, 2026, 2:56 PM MT: a row by
// place for area 1 alone, read like fog.byArea; 0 pixels outside area 1; no line where its water meets its
// neighbour's; no other water row touched; the reading of the new row has a test of its own: this one).
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { readLook } from '../../src/world/look.ts';
import { placeRipples, placeShare, ripples, swampWaterLines, waterAtOf } from '../../src/world/outside.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as { seed: number; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; views: Record<string, { beside?: string; unit: string }> };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
interface Area { id: string | number; unit?: string; bounds: { min: number[]; max: number[] }; cameras?: { scene: string; p: number[] }[]; path?: { p: number[] }[] }
const layout = read(config.world.layout.path) as { areas: Area[] };
const areaIds = layout.areas.map((a) => String(a.id));
const raw = () => read(config.look.file);
const lookOf = (file: unknown) => readLook(file, config.look.lightGroups, areaIds);
const look = lookOf(raw());
const areas = layout.areas.map((a) => ({ id: String(a.id), bounds: a.bounds }));
const SEED = config.seed;
const landingArea = layout.areas.find((a) => a.unit === config.views['landing.test'].unit) as Area;
const LANDING = String(landingArea.id);
/** The camera of the landing's judged view, from the layout: the one whose scene opens with the picture's key. */
const landingCamera = (): number[] => {
  const key = String(config.views['landing.test'].beside).replace(/^S(?=\d)/, '');
  const camera = landingArea.cameras?.find((c) => c.scene.startsWith(key));
  if (!camera) throw new Error('world/layout.json has no camera of the landing\'s picture.');
  return camera.p;
};
/** A row's numbers as the file holds them: its keys but for the notes. */
const numbersOf = (row: Record<string, unknown>) => Object.fromEntries(Object.entries(row).filter(([k]) => !k.endsWith('Note')));
/** The file with one change made to the landing's row. */
const withRow = (change: (row: Record<string, unknown>) => void) => {
  const file = raw();
  change(file.water.byArea[LANDING]);
  return file;
};
/** What stands in the water's lines for a place with no row: nothing of the place. */
const none = (w: { rippleBend: number }) => ({ share: 0, waves: [], bend: w.rippleBend, glint01: 0, glintColour: [0, 0, 0], glintLean: [0, 1], glintGraze: 0, glintFarTurnsPerM: 0, glintFar01: 0, glintMirror: [0, 1], glintMirrorFloor01: 1 });

describe('the open water by place', () => {
  it('reads one row, the landing\'s, as the file holds it, each number with its note', () => {
    expect(Object.keys(look.water.byArea)).toEqual([LANDING]);
    const row = raw().water.byArea[LANDING] as Record<string, unknown>;
    expect(look.water.byArea[LANDING]).toEqual(numbersOf(row));
    // Every number of the row says what it is and that it is the build's starting number.
    for (const key of Object.keys(numbersOf(row))) expect(String(row[`${key}Note`]), key).toMatch(/the build's starting number/i);
    // A number of the row without its note is refused, as everywhere in the look file.
    expect(() => lookOf(withRow((r) => { delete r.glint01Note; }))).toThrow(/glint01/);
    expect(() => lookOf(withRow((r) => { delete r.rippleSlope; }))).toThrow(/rippleSlope/);
  });

  it('refuses a row for an area the layout has not, and a row whose numbers cannot be drawn', () => {
    const stray = raw();
    stray.water.byArea['no such area'] = stray.water.byArea[LANDING];
    expect(() => lookOf(stray)).toThrow(/no such area/);
    expect(() => lookOf(withRow((r) => { r.glint01 = 1.2; }))).toThrow(/glint01/);
    expect(() => lookOf(withRow((r) => { r.rippleSlope = -0.1; }))).toThrow(/under 0/);
    expect(() => lookOf(withRow((r) => { r.rippleLengthM = [0.4, 0.1]; }))).toThrow(/length/);
    expect(() => lookOf(withRow((r) => { r.fromEdgeM = [20, 12]; }))).toThrow(/fromEdgeM/);
    expect(() => lookOf(withRow((r) => { r.glintLean = [0.2, 0.2]; }))).toThrow(/glintLean/);
    expect(() => lookOf(withRow((r) => { r.rippleHeadingDeg = [90, 200]; }))).toThrow(/rippleHeadingDeg/);
  });

  it('leaves every other water row of the file as it reads without the table, and a file without the table has no water by place', () => {
    const bare = raw();
    delete bare.water.byArea;
    const without = lookOf(bare);
    expect(without.water.byArea).toEqual({});
    expect({ ...look.water, byArea: {} }).toEqual(without.water);
    expect(waterAtOf(without, areas, landingCamera(), SEED)).toEqual(none(without.water));
  });

  it('holds whole at the landing\'s camera and not at all at any other camera of the layout, nor where the walker of another judged view stands', () => {
    const row = look.water.byArea[LANDING];
    const at = waterAtOf(look, areas, landingCamera(), SEED);
    expect(at.share).toBe(1);
    expect(at.bend).toBe(row.rippleBend);
    expect(at.waves).toEqual(placeRipples(SEED, look.water.rippleCount, row));
    expect(at.waves.length).toBe(look.water.rippleCount);
    expect({ glint01: at.glint01, glintColour: at.glintColour, glintLean: at.glintLean, glintGraze: at.glintGraze, glintFar01: at.glintFar01, glintMirror: at.glintMirror, glintMirrorFloor01: at.glintMirrorFloor01 })
      .toEqual({ glint01: row.glint01, glintColour: row.glintColour, glintLean: row.glintLean, glintGraze: row.glintGraze, glintFar01: row.glintFar01, glintMirror: row.glintMirror, glintMirrorFloor01: row.glintMirrorFloor01 });
    expect(at.glintFarTurnsPerM).toBeCloseTo((2 * Math.PI) / row.glintFarLengthM, 12);
    // The row is a row: it ripples and it glints.
    expect(row.rippleSlope).toBeGreaterThan(0);
    expect(row.glint01).toBeGreaterThan(0);
    // Every camera of every other area, and the first place of every other area's path (where a preset stands its walker).
    let seen = 0;
    for (const area of layout.areas) {
      if (String(area.id) === LANDING) continue;
      for (const p of [...(area.cameras ?? []).map((c) => c.p), ...(area.path?.length ? [area.path[0].p] : [])]) {
        expect(waterAtOf(look, areas, p, SEED), `area ${area.id} at ${p}`).toEqual(none(look.water));
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(12);
    // Nowhere, and with no areas, the file's own water.
    expect(waterAtOf(look, areas, [0, 1e6, 1e6], SEED)).toEqual(none(look.water));
    expect(waterAtOf(look, [], landingCamera(), SEED)).toEqual(none(look.water));
  });

  it('comes in over the stretch of the way the row names, as the landing\'s air does: the ripples only grow in height, and none of them turns or slides', () => {
    const row = look.water.byArea[LANDING];
    expect(row.fromEdgeM).toEqual(look.fog.byArea[LANDING].fromEdgeM);
    const { min } = landingArea.bounds;
    const camera = landingCamera();
    const whole = placeRipples(SEED, look.water.rippleCount, row);
    let last = 0;
    for (let depth = row.fromEdgeM[0]; depth <= row.fromEdgeM[1]; depth += 0.5) {
      const p = [camera[0], camera[1], min[2] + depth];
      const share = placeShare(landingArea.bounds, row.fromEdgeM, p);
      const at = waterAtOf(look, areas, p, SEED);
      expect(at.share).toBe(share);
      expect(share).toBeGreaterThanOrEqual(last);
      last = share;
      if (share === 0) { expect(at).toEqual(none(look.water)); continue; }
      at.waves.forEach((wave, i) => {
        // The same direction, length and turning at every depth; the height alone is the share's.
        expect(wave.slice(0, 3)).toEqual(whole[i].slice(0, 3));
        expect(wave[3]).toBeCloseTo(whole[i][3] * share, 14);
      });
      expect(at.bend).toBeGreaterThanOrEqual(Math.min(look.water.rippleBend, row.rippleBend));
      expect(at.bend).toBeLessThanOrEqual(Math.max(look.water.rippleBend, row.rippleBend));
    }
    expect(last).toBe(1);
    const mid = waterAtOf(look, areas, [camera[0], camera[1], min[2] + (row.fromEdgeM[0] + row.fromEdgeM[1]) / 2], SEED);
    expect(mid.share).toBeCloseTo(0.5, 12);
    expect(mid.bend).toBeCloseTo((look.water.rippleBend + row.rippleBend) / 2, 12);
  });

  it('makes the place\'s ripples from a stream of their own, by the row\'s numbers: the water\'s own ripples stay as they were', () => {
    const row = look.water.byArea[LANDING];
    const before = ripples(SEED, look.water);
    const place = placeRipples(SEED, look.water.rippleCount, row);
    expect(ripples(SEED, look.water)).toEqual(before);
    expect(placeRipples(SEED, look.water.rippleCount, row)).toEqual(place);
    expect(place).not.toEqual(before);
    const [heading, spread] = row.rippleHeadingDeg;
    place.forEach(([x, z, turning, height], i) => {
      const k = Math.hypot(x, z);
      const length = (2 * Math.PI) / k;
      expect(length).toBeGreaterThanOrEqual(row.rippleLengthM[0] - 1e-9);
      expect(length).toBeLessThanOrEqual(row.rippleLengthM[1] + 1e-9);
      // Each ripple is as steep as the row says, runs no faster than the row's fastest, and within the spread of the heading.
      expect(height * k).toBeCloseTo(row.rippleSlope, 12);
      expect(Math.abs(turning) / k).toBeGreaterThanOrEqual(row.rippleSpeedMps[0] - 1e-9);
      expect(Math.abs(turning) / k).toBeLessThanOrEqual(row.rippleSpeedMps[1] + 1e-9);
      const off = Math.abs((((Math.atan2(z, x) * 180) / Math.PI - heading + 540) % 360) - 180);
      expect(off, `ripple ${i}`).toBeLessThanOrEqual(spread + 1e-9);
    });
    expect((2 * Math.PI) / Math.hypot(place[0][0], place[0][1])).toBeCloseTo(row.rippleLengthM[0], 12);
    expect((2 * Math.PI) / Math.hypot(place[place.length - 1][0], place[place.length - 1][1])).toBeCloseTo(row.rippleLengthM[1], 12);
  });

  it('draws nothing of a place where the share is 0: both pieces stand behind the one number that the share sets, and the glint is a mix, never a sum', () => {
    const lines = swampWaterLines(look.water);
    const guard = '  if (uPlaceGlint.w > 0.0) {\n';
    expect(lines.split(guard).length).toBe(3);
    // Each guarded piece runs to the first line that closes it at the guard's own depth.
    const cut = (text: string): string => {
      const from = text.indexOf(guard);
      const to = text.indexOf('\n  }\n', from);
      expect(from).toBeGreaterThan(-1);
      expect(to).toBeGreaterThan(from);
      return text.slice(0, from) + text.slice(to + '\n  }\n'.length);
    };
    const pieces = lines.slice(lines.indexOf(guard));
    expect(pieces).toContain('col = mix(col, uPlaceGlint.rgb, min(placeGlint, 1.0));');
    expect(lines).not.toMatch(/col\s*\+=[^;]*[Gg]lint/);
    // Without the two pieces and the four lines that name their numbers, the water's lines name nothing of a place.
    const bare = cut(cut(lines)).split('\n').filter((line) => !/^uniform vec4 uPlace(Waves\[\d+\]|Glint|Lean|Mirror);$/.test(line)).join('\n');
    expect(bare).not.toContain('uPlace');
    expect(lines.split('\n').length - bare.split('\n').length).toBeGreaterThan(10);
    // The guard's number is the share times the row's glint, and the bend is the place's own: the look's source says so.
    const source = readFileSync(resolve(root, 'src/world/outside.ts'), 'utf8');
    expect(source).toContain('(u.uPlaceGlint.value as THREE.Vector4).set(at.glintColour[0], at.glintColour[1], at.glintColour[2], at.share * at.glint01);');
    expect(source).toContain('(u.uBend.value as THREE.Vector2).x = at.bend;');
    expect(readFileSync(resolve(root, 'src/world/index.ts'), 'utf8')).toContain('outside.setWaterPlace(waterAtOf(look, areas, picture.eyes.p, seed));');
  });
});
