// The outside's air by the side looked to (`fog.bySide` of the look file; the lead's word of Dec 12, 2026 on the
// landing's sky, the deputy's notes n4659 and n4684 of that day: the gold glow kept toward the sun, the mist cool
// grey away from it; a table of its own with a reader of its own; 0 pixels where no row holds; `fog.byArea` and
// what `outsideAtOf` gives stay as they are).
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { readLook } from '../../src/world/look.ts';
import { airAwayShare, airSideAtOf, airSideNumbers, fogFrag, outsideAtOf, placeShare } from '../../src/world/outside.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; views: Record<string, { beside?: string; unit: string }> };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
interface Area { id: string | number; unit?: string; bounds: { min: number[]; max: number[] }; cameras?: { scene: string; p: number[]; look_at?: number[]; vfov_deg?: number; picture_size?: number[] }[]; path?: { p: number[] }[] }
const layout = read(config.world.layout.path) as { areas: Area[]; sun: { on_arrival: { direction_to_sun: number[] } } };
const areaIds = layout.areas.map((a) => String(a.id));
const raw = () => read(config.look.file);
const lookOf = (file: unknown) => readLook(file, config.look.lightGroups, areaIds);
const look = lookOf(raw());
const areas = layout.areas.map((a) => ({ id: String(a.id), bounds: a.bounds }));
const landingArea = layout.areas.find((a) => a.unit === config.views['landing.test'].unit) as Area;
const LANDING = String(landingArea.id);
/** The camera of the landing's judged view, from the layout: the one whose scene opens with the picture's key. */
const landingCamera = () => {
  const key = String(config.views['landing.test'].beside).replace(/^S(?=\d)/, '');
  const camera = landingArea.cameras?.find((c) => c.scene.startsWith(key));
  if (!camera?.look_at || !camera.vfov_deg || !camera.picture_size) throw new Error('world/layout.json has no camera of the landing\'s picture.');
  return camera as { p: number[]; look_at: number[]; vfov_deg: number; picture_size: number[] };
};
/** A row's numbers as the file holds them: its keys but for the notes. */
const numbersOf = (row: Record<string, unknown>) => Object.fromEntries(Object.entries(row).filter(([k]) => !k.endsWith('Note')));
/** The file with one change made to the landing's row. */
const withRow = (change: (row: Record<string, unknown>) => void) => {
  const file = raw();
  change(file.fog.bySide[LANDING]);
  return file;
};
const cosDeg = (deg: number) => Math.cos((deg * Math.PI) / 180);
const SKY: [number, number, number] = [0.49, 0.545, 0.63];

describe('the outside\'s air by the side looked to', () => {
  it('reads one row, the landing\'s, as the file holds it, each number with its note', () => {
    expect(Object.keys(look.fog.bySide)).toEqual([LANDING]);
    const row = raw().fog.bySide[LANDING] as Record<string, unknown>;
    expect(Object.keys(numbersOf(row)).sort()).toEqual(['ambientTintAway', 'awayFromSunDeg', 'fromEdgeM']);
    expect(look.fog.bySide[LANDING]).toEqual(numbersOf(row));
    // Every number of the row says what it is and that it is the build's starting number.
    for (const key of Object.keys(numbersOf(row))) expect(String(row[`${key}Note`]), key).toMatch(/the build's starting number/i);
    // A number of the row without its note is refused, as everywhere in the look file; so is a row short of a number.
    expect(() => lookOf(withRow((r) => { delete r.ambientTintAwayNote; }))).toThrow(/ambientTintAway/);
    expect(() => lookOf(withRow((r) => { delete r.awayFromSunDeg; }))).toThrow(/awayFromSunDeg/);
    expect(() => lookOf(withRow((r) => { delete r.fromEdgeM; }))).toThrow(/fromEdgeM/);
  });

  it('refuses a row for an area the layout has not, and a row whose numbers cannot be drawn', () => {
    const stray = raw();
    stray.fog.bySide['no such area'] = stray.fog.bySide[LANDING];
    expect(() => lookOf(stray)).toThrow(/no such area/);
    expect(() => lookOf(withRow((r) => { r.ambientTintAway = [1, -0.1, 1]; }))).toThrow(/under 0/);
    expect(() => lookOf(withRow((r) => { r.awayFromSunDeg = [40, 8]; }))).toThrow(/awayFromSunDeg/);
    expect(() => lookOf(withRow((r) => { r.awayFromSunDeg = [20, 20]; }))).toThrow(/awayFromSunDeg/);
    expect(() => lookOf(withRow((r) => { r.awayFromSunDeg = [-5, 40]; }))).toThrow(/awayFromSunDeg/);
    expect(() => lookOf(withRow((r) => { r.awayFromSunDeg = [8, 200]; }))).toThrow(/awayFromSunDeg/);
    expect(() => lookOf(withRow((r) => { r.fromEdgeM = [20, 12]; }))).toThrow(/fromEdgeM/);
    expect(() => lookOf(withRow((r) => { r.fromEdgeM = [-1, 12]; }))).toThrow(/fromEdgeM/);
  });

  it('leaves every other number of the look as it reads without the table, and a file without the table has no side anywhere', () => {
    const bare = raw();
    delete bare.fog.bySide;
    const without = lookOf(bare);
    expect(without.fog.bySide).toEqual({});
    expect({ ...look, fog: { ...look.fog, bySide: {} } }).toEqual(without);
    expect(airSideAtOf(without, areas, landingCamera().p)).toBeNull();
    // What the place's air and sky are is said as before, with the table or without: the table adds nothing to it.
    expect(outsideAtOf(look, areas, landingCamera().p)).toEqual(outsideAtOf(without, areas, landingCamera().p));
    expect(Object.keys(look.fog.byArea[LANDING]).sort()).toEqual(['ambientTint', 'densityPerM', 'fromEdgeM', 'skyScatter', 'sunPale01', 'sunScatter']);
  });

  it('holds whole at the landing\'s camera and not at all at any other camera of the layout, nor where the walker of another judged view stands', () => {
    const row = look.fog.bySide[LANDING];
    expect(airSideAtOf(look, areas, landingCamera().p)).toEqual({ share: 1, ambientTintAway: row.ambientTintAway, awayFromSunDeg: row.awayFromSunDeg });
    // Every camera of every other area, and the first place of every other area's path (where a preset stands its walker).
    let seen = 0;
    for (const area of layout.areas) {
      if (String(area.id) === LANDING) continue;
      for (const p of [...(area.cameras ?? []).map((c) => c.p), ...(area.path?.length ? [area.path[0].p] : [])]) {
        expect(airSideAtOf(look, areas, p), `area ${area.id} at ${p}`).toBeNull();
        expect(airSideNumbers(airSideAtOf(look, areas, p), SKY, 0.4).away, `area ${area.id} at ${p}`).toEqual([0, 0, 0, 0]);
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(12);
    // Nowhere, and with no areas: no side.
    expect(airSideAtOf(look, areas, [0, 1e6, 1e6])).toBeNull();
    expect(airSideAtOf(look, [], landingCamera().p)).toBeNull();
  });

  it('comes in over the stretch the row names, as the landing\'s air does: by the place\'s share and by nothing else', () => {
    const row = look.fog.bySide[LANDING];
    const b = landingArea.bounds;
    const midZ = (b.min[2] + b.max[2]) / 2;
    let last = -1;
    let between = 0;
    for (let d = 0; d <= row.fromEdgeM[1] + 2; d += 0.5) {
      const p = [b.min[0] + d, 0, midZ];
      const share = placeShare(b, row.fromEdgeM, p);
      const at = airSideAtOf(look, areas, p);
      if (share > 0) expect(at?.share, `${d} m in`).toBe(share);
      else expect(at, `${d} m in`).toBeNull();
      expect(share).toBeGreaterThanOrEqual(last);
      if (share > 0 && share < 1) between += 1;
      last = share;
    }
    expect(last).toBe(1);
    expect(between).toBeGreaterThan(3);
    // The tint and the bearings do not move on the way in: the share alone does.
    const half = airSideAtOf(look, areas, [b.min[0] + (row.fromEdgeM[0] + row.fromEdgeM[1]) / 2, 0, midZ]);
    expect(half?.share).toBeGreaterThan(0);
    expect(half?.share).toBeLessThan(1);
    expect(half?.ambientTintAway).toEqual(row.ambientTintAway);
    expect(half?.awayFromSunDeg).toEqual(row.awayFromSunDeg);
  });

  it('gives the pass the sky\'s light under the away tint, the share, and the cosines of the two bearings; nothing where there is no row or no share', () => {
    const at = { share: 0.5, ambientTintAway: [0.5, 1, 2] as [number, number, number], awayFromSunDeg: [10, 60] as const };
    const n = airSideNumbers(at, SKY, 0.4);
    expect(n.away[0]).toBeCloseTo(0.49 * 0.4 * 0.5, 12);
    expect(n.away[1]).toBeCloseTo(0.545 * 0.4 * 1, 12);
    expect(n.away[2]).toBeCloseTo(0.63 * 0.4 * 2, 12);
    expect(n.away[3]).toBe(0.5);
    expect(n.cos[0]).toBeCloseTo(cosDeg(10), 12);
    expect(n.cos[1]).toBeCloseTo(0.5, 12);
    expect(airSideNumbers(null, SKY, 0.4)).toEqual({ away: [0, 0, 0, 0], cos: [1, -1] });
    expect(airSideNumbers({ ...at, share: 0 }, SKY, 0.4)).toEqual({ away: [0, 0, 0, 0], cos: [1, -1] });
    // A tint of one to all sides leaves the sky's light as it is.
    expect(airSideNumbers({ ...at, ambientTintAway: [1, 1, 1] }, SKY, 1).away.slice(0, 3)).toEqual(SKY);
  });

  it('keeps the place\'s own tint toward the sun and goes over to the away tint between the row\'s two bearings, alike to either side', () => {
    const row = look.fog.bySide[LANDING];
    const n = airSideNumbers(airSideAtOf(look, areas, landingCamera().p), SKY, 0.4);
    const [near, far] = row.awayFromSunDeg;
    expect(airAwayShare(1, n)).toBe(0);
    expect(airAwayShare(cosDeg(near), n)).toBeCloseTo(0, 12);
    expect(airAwayShare(cosDeg(near / 2), n)).toBe(0);
    expect(airAwayShare(cosDeg(far), n)).toBeCloseTo(1, 12);
    expect(airAwayShare(cosDeg(Math.min(180, far + 30)), n)).toBe(1);
    expect(airAwayShare(-1, n)).toBe(1);
    // Between the two it only grows with the bearing, and has no step in it.
    let last = 0;
    for (let deg = near; deg <= far; deg += (far - near) / 64) {
      const share = airAwayShare(cosDeg(deg), n);
      expect(share).toBeGreaterThanOrEqual(last);
      expect(share - last).toBeLessThan(0.06);
      last = share;
    }
    // The cosine knows no left or right: the bearing to either side of the sun's has the one share.
    expect(airAwayShare(cosDeg(-(near + far) / 2), n)).toBe(airAwayShare(cosDeg((near + far) / 2), n));
    // A half share where the eyes stand gives half of it at most.
    expect(airAwayShare(-1, { ...n, away: [n.away[0], n.away[1], n.away[2], 0.5] })).toBe(0.5);

    // In the landing's judged view: the sun stands to the right of the middle of the frame, so the frame's left edge
    // lies beyond the second bearing (all of the away tint) and the way toward the sun within the first (none of it).
    const camera = landingCamera();
    const sun = layout.sun.on_arrival.direction_to_sun;
    const bearing = (x: number, z: number) => Math.atan2(x, -z);
    const middle = bearing(camera.look_at[0] - camera.p[0], camera.look_at[2] - camera.p[2]);
    const sunOff = ((bearing(sun[0], sun[2]) - middle) * 180) / Math.PI;
    expect(sunOff).toBeGreaterThan(0);
    const halfWidthDeg = (Math.atan((Math.tan((camera.vfov_deg * Math.PI) / 360) * camera.picture_size[0]) / camera.picture_size[1]) * 180) / Math.PI;
    expect(halfWidthDeg).toBeGreaterThan(sunOff);
    // The left sixth of the frame's width, at the least, has all of the away tint; the sun's own bearing has none.
    const leftSixthDeg = (Math.atan((Math.tan((halfWidthDeg * Math.PI) / 180) * 2) / 3) * 180) / Math.PI;
    expect(sunOff + leftSixthDeg).toBeGreaterThan(far);
    expect(airAwayShare(cosDeg(sunOff + leftSixthDeg), n)).toBe(1);
    expect(sunOff).toBeGreaterThan(near);
    expect(airAwayShare(cosDeg(0), n)).toBe(0);
  });

  it('is cooler away from the sun than toward it: the place\'s own tint leans to red, and the away tint keeps twice its share of blue at the least', () => {
    const away = look.fog.bySide[LANDING].ambientTintAway;
    const toward = look.fog.byArea[LANDING].ambientTint;
    expect(toward[2] / toward[0]).toBeLessThan(1);
    expect(away[2] / away[0]).toBeGreaterThan(2 * (toward[2] / toward[0]));
  });

  it('draws nothing of the side where the share is 0: the mix stands behind the one number that the share sets, outside the march, and the march takes its light from it', () => {
    const lines = fogFrag(8);
    const guard = '  if (uAmbientAway.w > 0.0) {\n';
    expect(lines.split(guard).length).toBe(2);
    const [before, after] = lines.split(guard);
    const block = after.slice(0, after.indexOf('\n  }\n'));
    // Before the guard the air's light is the place's own; within it the one mix, by the bearing on the ground against the sun's.
    expect(before.endsWith('  vec3 ambient = uAmbient;\n')).toBe(true);
    expect(block).toContain('dot(dir.xz, uSunDir.xz)');
    expect(block).toContain('ambient = mix(uAmbient, uAmbientAway.rgb, uAmbientAway.w * (1.0 - smoothstep(uAwayCos.y, uAwayCos.x, cosBearing)));');
    // Outside the guard nothing names the side's numbers but the two lines that declare them.
    const rest = before + after.slice(block.length);
    expect(rest.split('\n').filter((line) => /uAmbientAway|uAwayCos/.test(line))).toEqual(['uniform vec4 uAmbientAway;', 'uniform vec2 uAwayCos;']);
    // The guard stands before the march and not in it, and the march adds the sun's light to this light and to no other.
    expect(before).not.toContain('for (int i = 0; i < STEPS; i++)');
    expect(after).toContain('for (int i = 0; i < STEPS; i++)');
    expect(lines.split('\n').filter((line) => /\+ uAmbient;|\+ ambient;/.test(line))).toEqual(['    vec3 S = uSunColor * (phase * lit) + ambient;']);
  });
});
