// Where a shaft's glow in the mist stands (src/world/air.ts; `airNearM`, `airFarM`, `airLowM`, `airHighM` and
// `airLow01` in a row of `inside.shaftSplitByFire` of the look file): beside S12, whose shafts stand in the air
// behind the tree, lie over nothing near the eyes and thin out before the ground. The glow alone is moved; the
// light on the surfaces is not changed. Nothing here draws: the pictures are held by the stills beside S12.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import type { SampleContext } from '../../src/core/renderer.ts';
import { InsideAir, airEyeOf, airFrag, airRiseOf, airShareAt, beamOf, floorsOf } from '../../src/world/air.ts';
import { areasOf } from '../../src/world/index.ts';
import { InsideLook, cutOf, shaftsOf } from '../../src/world/inside.ts';
import { marchStepsOf, readLook } from '../../src/world/look.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { seed: number; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number; bounds: { min: number[]; max: number[] } }[] };
const lookFile = read(config.look.file);
const ids = layout.areas.map((a) => String(a.id));
const look = readLook(lookFile, config.look.lightGroups, ids);
const openings = config.look.lightGroups[2];
const n = look.inside;
const shafts = shaftsOf(layout, n);
const floors = floorsOf(layout);
const file = lookFile.inside.shaftSplitByFire as Record<string, Record<string, unknown>>;
const KEYS = ['airNearM', 'airFarM', 'airLowM', 'airHighM', 'airLow01'] as const;
const stood = shafts.filter((s) => s.split && s.split.airNearM !== undefined);
const withRow = (name: string, row: Record<string, unknown>) => readLook({ ...lookFile, inside: { ...lookFile.inside, shaftSplitByFire: { ...lookFile.inside.shaftSplitByFire, [name]: row } } }, config.look.lightGroups, ids);

describe('where a shaft\'s glow in the mist stands', () => {
  it('is read from the shaft\'s own row of the look file, all five numbers or none, and numbers that are no such lengths or share are refused', () => {
    expect(stood.length).toBeGreaterThan(0);
    for (const s of stood) {
      const row = file[s.name];
      for (const k of KEYS) {
        expect(s.split![k], k).toBe(row[k]);
        expect(typeof row[`${k}Note`], k).toBe('string');
        expect((row[`${k}Note`] as string).startsWith('The build\'s starting number'), k).toBe(true);
        // One of the five alone is no row: the reader says which is missing.
        const { [k]: _gone, ...rest } = row;
        expect(() => withRow(s.name, rest), k).toThrow(new RegExp(k));
      }
      const bare = Object.fromEntries(Object.entries(row).filter(([k]) => !KEYS.some((x) => k === x || k === `${x}Note`)));
      const none = withRow(s.name, bare).inside.shaftSplitByFire[s.name];
      for (const k of KEYS) expect(none[k], k).toBeUndefined();
      expect(() => withRow(s.name, { ...row, airNearM: -0.5 })).toThrow(/glow in the mist from -0\.5 m/);
      expect(() => withRow(s.name, { ...row, airFarM: row.airNearM })).toThrow(/the second lies beyond it/);
      expect(() => withRow(s.name, { ...row, airLowM: -1 })).toThrow(/heights are 0 or more/);
      expect(() => withRow(s.name, { ...row, airHighM: row.airLowM })).toThrow(/the second over the first/);
      expect(() => withRow(s.name, { ...row, airLow01: 1.2 })).toThrow(/a share, 0 to 1/);
      expect(() => withRow(s.name, { ...row, airLow01: -0.1 })).toThrow(/a share, 0 to 1/);
      expect(withRow(s.name, { ...row, airNearM: 0, airLowM: 0, airLow01: 0 }).inside.shaftSplitByFire[s.name].airLow01).toBe(0);
    }
  });

  it('holds the heart\'s shafts off the air before the eyes and thins them toward the ground, inside the room\'s own sizes', () => {
    // S12: the shafts stand behind the tree and thin out before the ground; the deputy's notes n3065 and n3072.
    const heart = stood.find((s) => /heart/.test(s.name));
    expect(heart, 'the heart\'s shaft').toBeDefined();
    const room = layout.areas.find((a) => String(a.id) === String(heart!.area))!;
    const size = room.bounds.max.map((v, i) => v - room.bounds.min[i]);
    const sp = heart!.split!;
    // No glow nearer than the eye's own height over the ground, and the whole of it before the room ends.
    expect(sp.airNearM!).toBeGreaterThan((config as unknown as { walk: { eyeHeightM: number } }).walk.eyeHeightM);
    expect(sp.airFarM!).toBeLessThan(Math.max(size[0], size[2]));
    expect(sp.airFarM! - sp.airNearM!).toBeGreaterThan(sp.softM);
    // Thin at the ground: under a third is left there; whole well under the roof.
    expect(sp.airLow01!).toBeLessThan(1 / 3);
    expect(sp.airHighM!).toBeLessThan(size[1] / 2);
    expect(sp.airHighM! - sp.airLowM!).toBeGreaterThan(sp.softM);
  });

  it('leaves a beam whole where its row names none, takes all of the glow off before the first length, and rises smoothly by the way and by the height', () => {
    for (const s of shafts) {
      const b = beamOf(s, n.shaftSoft01);
      if (!stood.includes(s)) {
        expect(airEyeOf(b)).toEqual([0, 0]);
        expect(airRiseOf(b)).toEqual([0, 0, 1]);
        for (const [way, up] of [[0, 0], [0.3, -2], [5, 1], [40, 30]]) expect(airShareAt(b, way, up)).toBe(1);
        continue;
      }
      const sp = s.split!;
      expect(airEyeOf(b)).toEqual([sp.airNearM, sp.airFarM]);
      expect(airRiseOf(b)).toEqual([sp.airLowM, sp.airHighM, sp.airLow01]);
      const top = sp.airHighM! + 1;
      // By the way from the eyes: nothing up to the first length, the whole from the second, half way between at the middle.
      expect(airShareAt(b, 0, top)).toBe(0);
      expect(airShareAt(b, sp.airNearM!, top)).toBe(0);
      expect(airShareAt(b, (sp.airNearM! + sp.airFarM!) / 2, top)).toBeCloseTo(0.5, 12);
      expect(airShareAt(b, sp.airFarM!, top)).toBe(1);
      expect(airShareAt(b, sp.airFarM! * 3, top)).toBe(1);
      // By the height over the floor: the low share at the lower height and under it, the whole from the upper one.
      const far = sp.airFarM! + 1;
      expect(airShareAt(b, far, -3)).toBeCloseTo(sp.airLow01!, 12);
      expect(airShareAt(b, far, sp.airLowM!)).toBeCloseTo(sp.airLow01!, 12);
      expect(airShareAt(b, far, (sp.airLowM! + sp.airHighM!) / 2)).toBeCloseTo((1 + sp.airLow01!) / 2, 12);
      expect(airShareAt(b, far, sp.airHighM!)).toBe(1);
      // The two are factors of one another, and neither ever falls as the way or the height grows.
      const mid = airShareAt(b, (sp.airNearM! + sp.airFarM!) / 2, (sp.airLowM! + sp.airHighM!) / 2);
      expect(mid).toBeCloseTo(0.5 * (1 + sp.airLow01!) / 2, 12);
      let last = 0;
      for (let i = 0; i <= 200; i += 1) {
        const v = airShareAt(b, sp.airFarM! * 1.2 * i / 200, top);
        expect(v).toBeGreaterThanOrEqual(last);
        last = v;
      }
      last = 0;
      for (let i = 0; i <= 200; i += 1) {
        const v = airShareAt(b, far, top * i / 200);
        expect(v).toBeGreaterThanOrEqual(last);
        last = v;
      }
      // The light on the surfaces is not changed by it: the cut the lamp takes is the same with and without the five.
      const { airNearM: _a, airFarM: _b, airLowM: _c, airHighM: _d, airLow01: _e, ...plainSplit } = sp;
      const plain = { ...s, split: plainSplit };
      expect(Array.from(cutOf(s, n.shaftEdgeSoftM, n.shaftSoft01, n.shaftCutCells)!.share)).toEqual(Array.from(cutOf(plain, n.shaftEdgeSoftM, n.shaftSoft01, n.shaftCutCells)!.share));
      // A row with no length between its two ways or heights leaves that factor whole: nothing is divided by 0.
      expect(airShareAt({ ...b, split: { ...sp, airNearM: 0, airFarM: 0 } } as never, 0, top)).toBe(1);
    }
  });

  it('is laid by the mist\'s pass on the rays and on the haze alike, by one function of its own, and handed in a shaft', () => {
    const text = airFrag(24, 3);
    expect(text).toContain('uniform vec2 uAirEye[3];');
    expect(text).toContain('uniform vec3 uAirRise[3];');
    expect(text.split('float airShare(float wayM, float upM, vec2 eye, vec3 rise) {\n  float e = 1.0;\n  if (eye.y > eye.x) { float t = clamp((wayM - eye.x) / (eye.y - eye.x), 0.0, 1.0); e = t * t * (3.0 - 2.0 * t); }\n  float r = 1.0;\n  if (rise.y > rise.x) { float t = clamp((upM - rise.x) / (rise.y - rise.x), 0.0, 1.0); r = rise.z + (1.0 - rise.z) * t * t * (3.0 - 2.0 * t); }\n  return e * r;\n}')).toHaveLength(2);
    const laid = ' * airShare(distance(p, uCamPos), p.y - uMist.w, uAirEye[k], uAirRise[k]);';
    expect(text.split(laid).length - 1).toBe(2);
    const rays = text.split('\n').find((l) => l.includes('S += uLight[k] * spreadShare(p, uFrom[k], uSpread[k]) * beamShare('))!;
    const haze = text.split('\n').find((l) => l.includes('if (uHaze[k] > 0.0) S += uLight[k]'))!;
    expect(rays.endsWith(laid)).toBe(true);
    expect(haze.endsWith(laid)).toBe(true);
    const areas = areasOf(layout as never);
    const camera = new THREE.PerspectiveCamera(50, 2, 0.1, 100);
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
    const ctx = { camera, sceneTarget: { texture: new THREE.Texture(), depthTexture: new THREE.Texture() }, sample: { dither: 0.25 }, time: 7, width: 640, height: 360, diagnostic: null } as unknown as SampleContext;
    const noise = new THREE.Data3DTexture(new Uint8Array(8), 2, 2, 2);
    const all = new InsideLook({ look, layout: layout as never, openings }).shafts;
    const air = () => new InsideAir({ look, seed: config.seed, shafts: all, floors, noise, openings, steps: marchStepsOf(look.fog) });
    for (const s of stood) {
      const room = areas.find((a) => a.id === s.area)!;
      const roomShafts = all.filter((x) => x.area === room.id);
      const pass = air().passOf(room.id, room.bounds, ctx);
      const eye = pass.uniforms.uAirEye.value as THREE.Vector2[];
      const rise = pass.uniforms.uAirRise.value as THREE.Vector3[];
      expect(eye.slice(0, roomShafts.length).map((v) => [v.x, v.y])).toEqual(roomShafts.map((x) => airEyeOf(beamOf(x, n.shaftSoft01))));
      expect(rise.slice(0, roomShafts.length).map((v) => [v.x, v.y, v.z])).toEqual(roomShafts.map((x) => airRiseOf(beamOf(x, n.shaftSoft01))));
      const i = roomShafts.findIndex((x) => x.name === s.name);
      expect([eye[i].x, eye[i].y]).toEqual([s.split!.airNearM, s.split!.airFarM]);
      expect([rise[i].x, rise[i].y, rise[i].z]).toEqual([s.split!.airLowM, s.split!.airHighM, s.split!.airLow01]);
    }
    // A room whose shafts name none is handed the whole for each, and so is the one slot of a room with no shaft.
    const other = areas.find((a) => all.some((x) => x.area === a.id) && !stood.some((x) => x.area === a.id));
    expect(other, 'a room with shafts and no such numbers').toBeDefined();
    const pass = air().passOf(other!.id, other!.bounds, ctx);
    for (const v of (pass.uniforms.uAirEye.value as THREE.Vector2[])) expect([v.x, v.y]).toEqual([0, 0]);
    for (const v of (pass.uniforms.uAirRise.value as THREE.Vector3[])) expect([v.x, v.y, v.z]).toEqual([0, 0, 1]);
    const bare = areas.find((a) => !all.some((x) => x.area === a.id));
    expect(bare, 'a room with no shaft').toBeDefined();
    const none = air().passOf(bare!.id, bare!.bounds, ctx);
    expect((none.uniforms.uAirEye.value as THREE.Vector2[]).map((v) => [v.x, v.y])).toEqual([[0, 0]]);
    expect((none.uniforms.uAirRise.value as THREE.Vector3[]).map((v) => [v.x, v.y, v.z])).toEqual([[0, 0, 1]]);
  });
});
