// The outside's air and sky by place (`fog.byArea`, `sky.byArea` of the look file; the lead's note n2610 of
// Dec 4, 2026, point (h): a key by place, LOOK and S01 are not moved together).
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { readLook } from '../../src/world/look.ts';
import { outsideAtOf, placeShare } from '../../src/world/outside.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; views: Record<string, { beside: string; unit: string }> };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
interface Area { id: string | number; unit?: string; fog_end_m?: number; bounds: { min: number[]; max: number[] }; cameras?: { scene: string; p: number[] }[]; path?: { p: number[] }[] }
const layout = read(config.world.layout.path) as { areas: Area[] };
const areaIds = layout.areas.map((a) => String(a.id));
const raw = () => read(config.look.file);
const look = readLook(raw(), config.look.lightGroups, areaIds);
const areas = layout.areas.map((a) => ({ id: String(a.id), bounds: a.bounds }));
/** The camera of a judged view, from the layout: of its unit's area, the one whose scene opens with the picture's key. */
const cameraOf = (view: string): number[] => {
  const { beside, unit } = config.views[view];
  const area = layout.areas.find((a) => a.unit === unit);
  const key = beside.replace(/^S(?=\d)/, '');
  const camera = area?.cameras?.find((c) => c.scene.startsWith(key));
  if (!camera) throw new Error(`world/layout.json has no camera of ${beside} in the unit ${unit}.`);
  return camera.p;
};
const own = { densityPerM: look.fog.densityPerM, skyScatter: look.fog.skyScatter, sunScatter: look.fog.sunScatter, sunPale01: look.fog.sunPale01, ambientTint: [1, 1, 1], horizonColour: look.skySeen.horizonColour, skyStrength: look.skySeen.strength, sunGlow01: 1 };

describe('the outside\'s air and sky by place', () => {
  it('reads a row of the fog and a row of the sky for the landing, an area of the layout that lies outside', () => {
    const ids = Object.keys(look.fog.byArea);
    expect(ids.length).toBeGreaterThan(0);
    expect(Object.keys(look.skySeen.byArea)).toEqual(ids);
    const landing = layout.areas.find((a) => a.unit === config.views['landing.test'].unit);
    expect(ids).toContain(String(landing?.id));
    for (const id of ids) {
      expect(typeof layout.areas.find((a) => String(a.id) === id)?.fog_end_m).toBe('number');
      expect(look.fog.byArea[id]).toEqual({ densityPerM: raw().fog.byArea[id].densityPerM, skyScatter: raw().fog.byArea[id].skyScatter, sunScatter: raw().fog.byArea[id].sunScatter ?? raw().fog.sunScatter, sunPale01: raw().fog.byArea[id].sunPale01 ?? raw().fog.sunPale01, ambientTint: raw().fog.byArea[id].ambientTint, fromEdgeM: raw().fog.byArea[id].fromEdgeM });
      expect(look.skySeen.byArea[id]).toEqual({ horizonColour: raw().sky.byArea[id].horizonColour, strength: raw().sky.byArea[id].strength, sunGlow01: raw().sky.byArea[id].sunGlow01 ?? 1 });
    }
  });

  it('leaves the look picture\'s camera with the file\'s own air and sky, and gives the landing\'s camera the landing\'s row whole', () => {
    // LOOK and S01 are not moved together: LOOK's camera stands at the boardwalk, just inside the landing's box.
    expect(outsideAtOf(look, areas, cameraOf('boardwalk.look'))).toEqual(own);
    expect(outsideAtOf(look, areas, cameraOf('boardwalk.test'))).toEqual(own);
    const landing = String(layout.areas.find((a) => a.unit === config.views['landing.test'].unit)?.id);
    const fog = look.fog.byArea[landing];
    const sky = look.skySeen.byArea[landing];
    expect(outsideAtOf(look, areas, cameraOf('landing.test'))).toEqual({ densityPerM: fog.densityPerM, skyScatter: fog.skyScatter, sunScatter: fog.sunScatter, sunPale01: fog.sunPale01, ambientTint: fog.ambientTint, horizonColour: sky.horizonColour, skyStrength: sky.strength, sunGlow01: sky.sunGlow01 });
    // The row differs from the file's own, or it would be no row: the landing's mist is lit more, and gold.
    expect(fog.skyScatter).toBeGreaterThan(look.fog.skyScatter);
    expect(fog.ambientTint[0]).toBeGreaterThan(fog.ambientTint[2]);
    expect(sky.horizonColour[0]).toBeGreaterThan(sky.horizonColour[2]);
    // Nowhere, and with no areas, the file's own.
    expect(outsideAtOf(look, areas, [0, 1e6, 1e6])).toEqual(own);
    expect(outsideAtOf(look, [], cameraOf('landing.test'))).toEqual(own);
  });

  it('brings a row in over a stretch of the way, a smooth function of the place on the ground alone', () => {
    const box = { min: [-10, 0, -20], max: [10, 5, 20] };
    const edge: [number, number] = [4, 14];
    expect(placeShare(box, edge, [0, 1, 30])).toBe(0);
    expect(placeShare(box, edge, [0, 1, 20])).toBe(0);
    expect(placeShare(box, edge, [0, 1, 16])).toBe(0);
    expect(placeShare(box, edge, [-4, 1, 0])).toBeGreaterThan(0);
    expect(placeShare(box, edge, [-4, 1, 0])).toBeLessThan(0.2);
    expect(placeShare({ min: [-30, 0, -30], max: [30, 5, 30] }, edge, [0, 1, 21])).toBeCloseTo(0.5, 12);
    expect(placeShare({ min: [-30, 0, -30], max: [30, 5, 30] }, edge, [0, 1, 16])).toBe(1);
    expect(placeShare({ min: [-30, 0, -30], max: [30, 5, 30] }, edge, [0, 1, 0])).toBe(1);
    // The height of the eyes changes nothing; the nearest side wall counts, whichever it is.
    expect(placeShare(box, edge, [3, -40, 0])).toBe(placeShare(box, edge, [3, 40, 0]));
    expect(placeShare(box, edge, [3, 1, 0])).toBe(placeShare(box, edge, [-3, 1, 0]));
    let last = 0;
    for (let z = 30; z >= 0; z -= 0.25) {
      const w = placeShare({ min: [-30, 0, -30], max: [30, 5, 30] }, edge, [0, 1, z]);
      expect(w).toBeGreaterThanOrEqual(last);
      expect(w - last).toBeLessThan(0.05);
      last = w;
    }
    // Halfway in, the numbers stand halfway between the file's own and the row's.
    const id = Object.keys(look.fog.byArea)[0];
    const b = areas.find((a) => a.id === id)!.bounds;
    const from = look.fog.byArea[id].fromEdgeM;
    const mid = [(b.min[0] + b.max[0]) / 2, 0, b.min[2] + (from[0] + from[1]) / 2];
    expect(placeShare(b, from, mid)).toBeCloseTo(0.5, 12);
    expect(outsideAtOf(look, areas, mid).skyScatter).toBeCloseTo((look.fog.skyScatter + look.fog.byArea[id].skyScatter) / 2, 12);
    expect(outsideAtOf(look, areas, mid).skyStrength).toBeCloseTo((look.skySeen.strength + look.skySeen.byArea[id].strength) / 2, 12);
  });

  it('fails loudly on a row for an area the layout has not, on a row of the one table without the other\'s, and on depths that do not rise', () => {
    const id = Object.keys(look.fog.byArea)[0];
    const unknown = raw();
    unknown.fog.byArea['no such area'] = unknown.fog.byArea[id];
    unknown.sky.byArea['no such area'] = unknown.sky.byArea[id];
    expect(() => readLook(unknown, config.look.lightGroups, areaIds)).toThrow(/no such area/);
    const lone = raw();
    delete lone.sky.byArea[id];
    expect(() => readLook(lone, config.look.lightGroups, areaIds)).toThrow(/a place has a row in both/);
    const back = raw();
    back.fog.byArea[id].fromEdgeM = [14, 4];
    expect(() => readLook(back, config.look.lightGroups, areaIds)).toThrow(/fromEdgeM/);
    const under = raw();
    under.fog.byArea[id].skyScatter = -0.1;
    expect(() => readLook(under, config.look.lightGroups, areaIds)).toThrow(/under 0/);
  });

  it('keeps the landing\'s mist where the walker arrives, whole at the boat and the platform, thinning over the boardwalk\'s first steps and gone on the way on (the lead\'s notes n2730 and n2770 of Dec 4, 2026)', () => {
    // The mist of the landing's picture is bright, and a line of the words that float needs a dark ground round it:
    // the row stands whole at the arrival and thins toward the file's own air as the walker goes on, so that words
    // read back over the open water from the boardwalk stand before a darker air than the picture's.
    const area = layout.areas.find((a) => a.unit === config.views['landing.test'].unit);
    const path = area?.path ?? [];
    expect(path.length).toBeGreaterThan(3);
    const fog = look.fog.byArea[String(area?.id)];
    const share = (p: readonly number[]): number => placeShare(area!.bounds, fog.fromEdgeM, p);
    // Whole at the picture's camera, in the boat and on the platform: the path's first two points.
    expect(share(cameraOf('landing.test'))).toBe(1);
    expect(share(path[0].p)).toBe(1);
    expect(share(path[1].p)).toBe(1);
    // Less of it at the path's third point, where the boardwalk begins.
    expect(share(path[2].p)).toBeLessThan(1);
    // None of it from the path's fourth point on, to the way on.
    for (const point of path.slice(3)) {
      expect(share(point.p)).toBe(0);
      expect(outsideAtOf(look, areas, point.p)).toEqual(own);
    }
    // And between the two the row comes in over a walk of some steps, not at one step.
    expect(fog.fromEdgeM[1] - fog.fromEdgeM[0]).toBeGreaterThanOrEqual(2);
  });

  it('gives the crossing a row of its own, gold and lit, that holds at the cameras of both its pictures and leaves the look picture and the landing as they stand (the lead\'s note n2940 of Dec 5, 2026, point 5)', () => {
    const crossing = layout.areas.find((a) => a.unit === config.views['crossing.test'].unit);
    const id = String(crossing?.id);
    const fog = look.fog.byArea[id];
    const sky = look.skySeen.byArea[id];
    expect(fog).toBeDefined();
    expect(sky).toBeDefined();
    // The row differs from the file's own: more of the sky's and of the sun's light in the air, and gold.
    expect(fog.skyScatter).toBeGreaterThan(look.fog.skyScatter);
    expect(fog.sunScatter).toBeGreaterThan(look.fog.sunScatter);
    // Thinner air than the file's own, so that the fallen head and the temple behind the heads keep their darks as
    // S03 has them, and still a mist; what the thin air takes from the mist the sun's own share gives back in the
    // rays, well over the file's own (the lead's note n3040 of Dec 5, 2026, point 3).
    expect(fog.densityPerM).toBeLessThan(look.fog.densityPerM * 0.8);
    expect(fog.densityPerM).toBeGreaterThan(look.fog.densityPerM * 0.3);
    // Restated at 9:54 AM MT, Dec 8, 2026 (the lead's words of Dec 8, 7:38 AM, by the helper's note n3092, step 1: the
    // far white air). It stood as: over one and a half times the file's own. MEASURED: at 0.6 the upper half of
    // the crossing's judged view was blown white over 11.9 percent of its points against 3.9 in S03, and the
    // causeway's, whose eye stands in this row's ground, over 9.3 against 5.1 in S04. So: still over the file's
    // own (the rays stay in the mist), and under one and a half times it (no white wall behind the heads).
    expect(fog.sunScatter).toBeGreaterThan(look.fog.sunScatter * 1.1);
    expect(fog.sunScatter).toBeLessThan(look.fog.sunScatter * 1.5);
    // The causeway's judged view stands in the crossing's ground: this row holds there nearly whole, the causeway's
    // own row not at all (MEASURED by bytes on Dec 8, 2026: the causeway's row moved, the view drew the same).
    expect(placeShare(areas.find((a) => a.id === id)!.bounds, raw().fog.byArea[id].fromEdgeM, cameraOf('causeway.test'))).toBeGreaterThan(0.95);
    expect(placeShare(areas.find((a) => a.id === '3')!.bounds, raw().fog.byArea['3'].fromEdgeM, cameraOf('causeway.test'))).toBe(0);
    expect(fog.ambientTint[0]).toBeGreaterThan(fog.ambientTint[1]);
    expect(fog.ambientTint[1]).toBeGreaterThan(fog.ambientTint[2]);
    expect(sky.horizonColour[0]).toBeGreaterThan(sky.horizonColour[1]);
    expect(sky.horizonColour[1]).toBeGreaterThan(sky.horizonColour[2]);
    expect(sky.strength).toBeGreaterThan(look.skySeen.strength);
    // Both pictures of the pair are taken from inside the crossing's box (S04's camera stands before the causeway's
    // steps), and the row holds at both, nearly whole: the pair is tuned together.
    const share = (p: readonly number[]): number => placeShare(crossing!.bounds, fog.fromEdgeM, p);
    for (const view of ['crossing.test', 'causeway.test']) {
      const camera = cameraOf(view);
      expect(share(camera), view).toBeGreaterThan(0.9);
      const at = outsideAtOf(look, areas, camera);
      expect(at.skyScatter, view).toBeGreaterThan(look.fog.skyScatter + 0.9 * (fog.skyScatter - look.fog.skyScatter));
      expect(at.skyStrength, view).toBeGreaterThan(look.skySeen.strength + 0.9 * (sky.strength - look.skySeen.strength));
      expect(at.ambientTint[0], view).toBeGreaterThan(at.ambientTint[2]);
    }
    // In the middle of the crossing it is whole.
    const mid = [0, 1, 2].map((i) => (crossing!.bounds.min[i] + crossing!.bounds.max[i]) / 2);
    expect(share(mid)).toBe(1);
    const whole = outsideAtOf(look, areas, mid);
    expect(whole.densityPerM).toBeCloseTo(fog.densityPerM, 12);
    expect(whole.skyScatter).toBeCloseTo(fog.skyScatter, 12);
    expect(whole.sunScatter).toBeCloseTo(fog.sunScatter, 12);
    expect(whole.skyStrength).toBeCloseTo(sky.strength, 12);
    for (let k = 0; k < 3; k += 1) {
      expect(whole.ambientTint[k]).toBeCloseTo(fog.ambientTint[k], 12);
      expect(whole.horizonColour[k]).toBeCloseTo(sky.horizonColour[k], 12);
    }
    // LOOK and the landing are not moved by it: at their cameras the air is what it is with no such row.
    const bare = raw();
    delete bare.fog.byArea[id];
    delete bare.sky.byArea[id];
    const without = readLook(bare, config.look.lightGroups, areaIds);
    for (const view of ['boardwalk.look', 'boardwalk.test', 'landing.test']) expect(outsideAtOf(look, areas, cameraOf(view)), view).toEqual(outsideAtOf(without, areas, cameraOf(view)));
    // And with no such row the crossing's cameras have the file's own air.
    for (const view of ['crossing.test', 'causeway.test']) expect(outsideAtOf(without, areas, cameraOf(view)), view).toEqual(own);
    // The row comes in over a stretch of the way, not at one step.
    expect(fog.fromEdgeM[1] - fog.fromEdgeM[0]).toBeGreaterThanOrEqual(2);
  });

  it('takes the sun\'s share in the mist from the place\'s row where the row names it, and the file\'s own where it does not (the lead\'s note n2810, point 4, of Dec 5, 2026)', () => {
    const id = String(layout.areas.find((a) => a.unit === config.views['landing.test'].unit)?.id);
    const camera = cameraOf('landing.test');
    // A row without the key has the file's own number, and so has the air at its place: nothing moves there.
    const without = raw();
    delete without.fog.byArea[id].sunScatter;
    delete without.fog.byArea[id].sunScatterNote;
    const plain = readLook(without, config.look.lightGroups, areaIds);
    expect(plain.fog.byArea[id].sunScatter).toBe(plain.fog.sunScatter);
    expect(outsideAtOf(plain, areas, camera).sunScatter).toBe(plain.fog.sunScatter);
    // A row with the key has its own: whole where the row is whole, halfway where the row is half in, and the
    // file's own outside the area.
    const withKey = raw();
    withKey.fog.byArea[id].sunScatter = withKey.fog.sunScatter * 3;
    withKey.fog.byArea[id].sunScatterNote = 'A number of this test.';
    const moved = readLook(withKey, config.look.lightGroups, areaIds);
    expect(moved.fog.byArea[id].sunScatter).toBe(moved.fog.sunScatter * 3);
    expect(outsideAtOf(moved, areas, camera).sunScatter).toBe(moved.fog.sunScatter * 3);
    const b = areas.find((a) => a.id === id)!.bounds;
    const from = moved.fog.byArea[id].fromEdgeM;
    const mid = [(b.min[0] + b.max[0]) / 2, 0, b.min[2] + (from[0] + from[1]) / 2];
    expect(outsideAtOf(moved, areas, mid).sunScatter).toBeCloseTo(moved.fog.sunScatter * 2, 12);
    expect(outsideAtOf(moved, areas, [0, 1e6, 1e6]).sunScatter).toBe(moved.fog.sunScatter);
    expect(outsideAtOf(moved, areas, cameraOf('boardwalk.look')).sunScatter).toBe(moved.fog.sunScatter);
    // The key says what it is, and holds no number under 0.
    const mute = raw();
    mute.fog.byArea[id].sunScatter = mute.fog.sunScatter;
    delete mute.fog.byArea[id].sunScatterNote;
    expect(() => readLook(mute, config.look.lightGroups, areaIds)).toThrow(/sunScatterNote/);
    const under = raw();
    under.fog.byArea[id].sunScatter = -0.1;
    under.fog.byArea[id].sunScatterNote = 'A number of this test.';
    expect(() => readLook(under, config.look.lightGroups, areaIds)).toThrow(/under 0/);
    // The fog's pass takes the place's number, and the file's own object untouched where the place has the file's.
    const source = readFileSync(resolve(root, 'src/world/outside.ts'), 'utf8');
    expect(source).toContain('fu.uSunColor.value.copy(vec(fogSunLight(s, at.sunScatter === look.fog.sunScatter && at.sunPale01 === look.fog.sunPale01 ? look.fog : { ...look.fog, sunScatter: at.sunScatter, sunPale01: at.sunPale01 }), on(sun)));');
    // The landing's row names it, over the file's own: the low sun stands in its mist.
    expect(look.fog.byArea[id].sunScatter).toBeGreaterThan(look.fog.sunScatter);
  });

  it('takes the paleness of the sun\'s light in the mist from the place\'s row where the row names it, and the file\'s own where it does not (the lead\'s note n3047, line 4, of Dec 6, 2026)', () => {
    const id = String(layout.areas.find((a) => a.unit === config.views['landing.test'].unit)?.id);
    const camera = cameraOf('landing.test');
    // A row without the key has the file's own number, and so has the air at its place: nothing moves there.
    const without = raw();
    delete without.fog.byArea[id].sunPale01;
    delete without.fog.byArea[id].sunPale01Note;
    const plain = readLook(without, config.look.lightGroups, areaIds);
    expect(plain.fog.byArea[id].sunPale01).toBe(plain.fog.sunPale01);
    expect(outsideAtOf(plain, areas, camera).sunPale01).toBe(plain.fog.sunPale01);
    // A row with the key has its own: whole where the row is whole, halfway where the row is half in, and the
    // file's own outside the area.
    const withKey = raw();
    withKey.fog.byArea[id].sunPale01 = withKey.fog.sunPale01 / 4;
    withKey.fog.byArea[id].sunPale01Note = 'A number of this test.';
    const moved = readLook(withKey, config.look.lightGroups, areaIds);
    expect(moved.fog.byArea[id].sunPale01).toBe(moved.fog.sunPale01 / 4);
    // (The mix toward a row rounds in its last bit where the row is whole: near, to twelve places.)
    expect(outsideAtOf(moved, areas, camera).sunPale01).toBeCloseTo(moved.fog.sunPale01 / 4, 12);
    const b = areas.find((a) => a.id === id)!.bounds;
    const from = moved.fog.byArea[id].fromEdgeM;
    const mid = [(b.min[0] + b.max[0]) / 2, 0, b.min[2] + (from[0] + from[1]) / 2];
    expect(outsideAtOf(moved, areas, mid).sunPale01).toBeCloseTo(moved.fog.sunPale01 * 0.625, 12);
    expect(outsideAtOf(moved, areas, [0, 1e6, 1e6]).sunPale01).toBe(moved.fog.sunPale01);
    expect(outsideAtOf(moved, areas, cameraOf('boardwalk.look')).sunPale01).toBe(moved.fog.sunPale01);
    // The key says what it is, and is a share: none under 0, none over 1.
    const mute = raw();
    mute.fog.byArea[id].sunPale01 = mute.fog.sunPale01;
    delete mute.fog.byArea[id].sunPale01Note;
    expect(() => readLook(mute, config.look.lightGroups, areaIds)).toThrow(/sunPale01Note/);
    for (const bad of [-0.1, 1.1]) {
      const off = raw();
      off.fog.byArea[id].sunPale01 = bad;
      off.fog.byArea[id].sunPale01Note = 'A number of this test.';
      expect(() => readLook(off, config.look.lightGroups, areaIds)).toThrow(/share from 0 to 1/);
    }
    // The rows of the file that name it stand under the file's own: their mist keeps more of the low sun's colour,
    // and the air deep in their box has the row's number whole.
    const named = Object.keys(look.fog.byArea).filter((k) => 'sunPale01' in raw().fog.byArea[k]);
    expect(named.length).toBeGreaterThan(0);
    for (const k of named) {
      expect(look.fog.byArea[k].sunPale01).toBe(raw().fog.byArea[k].sunPale01);
      expect(look.fog.byArea[k].sunPale01).toBeLessThan(look.fog.sunPale01);
      const box = areas.find((a) => a.id === k)!.bounds;
      const deep = [(box.min[0] + box.max[0]) / 2, 0, (box.min[2] + box.max[2]) / 2];
      expect(placeShare(box, look.fog.byArea[k].fromEdgeM, deep)).toBe(1);
      expect(outsideAtOf(look, areas, deep).sunPale01).toBeCloseTo(look.fog.byArea[k].sunPale01, 12);
    }
    // The fog's pass takes the place's number, and the file's own object untouched where the place has the file's.
    const source = readFileSync(resolve(root, 'src/world/outside.ts'), 'utf8');
    expect(source).toContain('fu.uSunColor.value.copy(vec(fogSunLight(s, at.sunScatter === look.fog.sunScatter && at.sunPale01 === look.fog.sunPale01 ? look.fog : { ...look.fog, sunScatter: at.sunScatter, sunPale01: at.sunPale01 }), on(sun)));');
  });

  it('takes the share of the glow round the sun from the place\'s row of the sky where the row names it, and the whole glow where it does not (the lead\'s note n3047, line 4, of Dec 6, 2026)', () => {
    const id = String(layout.areas.find((a) => a.unit === config.views['landing.test'].unit)?.id);
    const camera = cameraOf('landing.test');
    // A row without the key has the whole glow, and so has the sky at its place: nothing moves there.
    const without = raw();
    delete without.sky.byArea[id].sunGlow01;
    delete without.sky.byArea[id].sunGlow01Note;
    const plain = readLook(without, config.look.lightGroups, areaIds);
    expect(plain.skySeen.byArea[id].sunGlow01).toBe(1);
    expect(outsideAtOf(plain, areas, camera).sunGlow01).toBe(1);
    // A row with the key has its own: whole where the row is whole, halfway where the row is half in, and the
    // whole glow outside the area.
    const share = 1 / 4;
    const withKey = raw();
    withKey.sky.byArea[id].sunGlow01 = share;
    withKey.sky.byArea[id].sunGlow01Note = 'A number of this test.';
    const moved = readLook(withKey, config.look.lightGroups, areaIds);
    expect(moved.skySeen.byArea[id].sunGlow01).toBe(share);
    expect(outsideAtOf(moved, areas, camera).sunGlow01).toBeCloseTo(share, 12);
    const b = areas.find((a) => a.id === id)!.bounds;
    const from = moved.fog.byArea[id].fromEdgeM;
    const mid = [(b.min[0] + b.max[0]) / 2, 0, b.min[2] + (from[0] + from[1]) / 2];
    expect(outsideAtOf(moved, areas, mid).sunGlow01).toBeCloseTo((1 + share) / 2, 12);
    expect(outsideAtOf(moved, areas, [0, 1e6, 1e6]).sunGlow01).toBe(1);
    expect(outsideAtOf(moved, areas, cameraOf('boardwalk.look')).sunGlow01).toBe(1);
    // The key says what it is, and is a share: none under 0, none over 1; none of the glow is a share too.
    const mute = raw();
    mute.sky.byArea[id].sunGlow01 = share;
    delete mute.sky.byArea[id].sunGlow01Note;
    expect(() => readLook(mute, config.look.lightGroups, areaIds)).toThrow(/sunGlow01Note/);
    for (const bad of [-0.1, 1.1]) {
      const off = raw();
      off.sky.byArea[id].sunGlow01 = bad;
      off.sky.byArea[id].sunGlow01Note = 'A number of this test.';
      expect(() => readLook(off, config.look.lightGroups, areaIds)).toThrow(/`sunGlow01` of a row of `sky.byArea` of the look file is not a share from 0 to 1/);
    }
    const none = raw();
    none.sky.byArea[id].sunGlow01 = 0;
    none.sky.byArea[id].sunGlow01Note = 'A number of this test.';
    expect(readLook(none, config.look.lightGroups, areaIds).skySeen.byArea[id].sunGlow01).toBe(0);
    // The rows of the file that name it keep less than the whole glow, and the sky deep in their box has the
    // row's number whole.
    const named = Object.keys(look.skySeen.byArea).filter((k) => 'sunGlow01' in raw().sky.byArea[k]);
    expect(named.length).toBeGreaterThan(0);
    for (const k of named) {
      expect(look.skySeen.byArea[k].sunGlow01).toBe(raw().sky.byArea[k].sunGlow01);
      expect(look.skySeen.byArea[k].sunGlow01).toBeLessThan(1);
      const box = areas.find((a) => a.id === k)!.bounds;
      const deep = [(box.min[0] + box.max[0]) / 2, 0, (box.min[2] + box.max[2]) / 2];
      expect(placeShare(box, look.fog.byArea[k].fromEdgeM, deep)).toBe(1);
      expect(outsideAtOf(look, areas, deep).sunGlow01).toBeCloseTo(look.skySeen.byArea[k].sunGlow01, 12);
    }
    // The dome takes the place's share of the file's own glow, each of its three parts alike, at every picture.
    const source = readFileSync(resolve(root, 'src/world/outside.ts'), 'utf8');
    expect(source).toContain('(du.uGlow.value as THREE.Vector3[]).forEach((glow, i) => { glow.x = look.skySeen.sunGlow[2 * i] * at.sunGlow01; });');
    expect(source).toContain('sunGlow01: mix(at.sunGlow01, sky.sunGlow01) };');
    expect(source).toContain('for (int i = 0; i < 3; i++) c += uSunColor * (uGlow[i].x * pow(s, uGlow[i].y));');
  });

  it('hands the place to the outside at every picture and lays its numbers into the fog and the dome, no number of the code', () => {
    const index = readFileSync(resolve(root, 'src/world/index.ts'), 'utf8');
    expect(index).toContain('outside.setPlace(outsideAtOf(look, areas, picture.eyes.p));');
    const source = readFileSync(resolve(root, 'src/world/outside.ts'), 'utf8');
    expect(source).toContain('fu.uAmbient.value.copy(vec(k.colour, k.strength * at.skyScatter * on(sky))).multiply(vec(at.ambientTint));');
    expect(source).toContain('fu.uDensity.value = at.densityPerM;');
    expect(source).toContain('du.uHorizon.value.copy(vec(at.horizonColour, at.skyStrength));');
    expect(source).toContain('du.uZenith.value.copy(vec(look.skySeen.zenithColour, at.skyStrength));');
    expect(source).not.toContain('k.strength * look.fog.skyScatter * on(sky)');
  });
});
