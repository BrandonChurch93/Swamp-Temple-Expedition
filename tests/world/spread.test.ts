// The spread of a shaft's glow in the mist (src/world/air.ts; `spread01` in a row of `inside.shaftSplitByFire` of
// the look file): beside S06, whose rays are brightest at the hole in the roof and fade toward the floor. The glow
// thins beyond the opening as the light of a point does, by a power of the way; the light on the surfaces is not
// changed. Nothing here draws: the pictures are held by the stills beside S06.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import type { SampleContext } from '../../src/core/renderer.ts';
import { InsideAir, airFrag, beamOf, floorsOf, glowBeamsOf, mistShareAt, spreadMeanOf, spreadOf, spreadShareAt } from '../../src/world/air.ts';
import { areasOf } from '../../src/world/index.ts';
import { InsideLook, shaftsOf } from '../../src/world/inside.ts';
import { marchStepsOf, readLook, type Triple } from '../../src/world/look.ts';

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
const spread = shafts.filter((s) => s.split && s.split.spread01 !== undefined && s.split.spread01 > 0);
const at = (b: { from: Triple; along: Triple }, wayM: number): Triple => [b.from[0] + b.along[0] * wayM, b.from[1] + b.along[1] * wayM, b.from[2] + b.along[2] * wayM];
const withRow = (name: string, row: Record<string, unknown>) => readLook({ ...lookFile, inside: { ...lookFile.inside, shaftSplitByFire: { ...lookFile.inside.shaftSplitByFire, [name]: row } } }, config.look.lightGroups, ids);

describe('the spread of a shaft\'s glow in the mist', () => {
  it('is read from the shaft\'s own row of the look file, with or without the number, and a number that is no share is refused', () => {
    expect(spread.length).toBeGreaterThan(0);
    for (const s of spread) {
      const row = file[s.name];
      expect(s.split!.spread01).toBe(row.spread01);
      expect(typeof row.spread01Note).toBe('string');
      expect(withRow(s.name, { ...row, spread01: 0 }).inside.shaftSplitByFire[s.name].spread01).toBe(0);
      expect(withRow(s.name, { ...row, spread01: 1 }).inside.shaftSplitByFire[s.name].spread01).toBe(1);
      expect(() => withRow(s.name, { ...row, spread01: -0.1 })).toThrow(/a spread of -0\.1.*share/);
      expect(() => withRow(s.name, { ...row, spread01: 1.5 })).toThrow(/a spread of 1\.5.*share/);
      const { spread01: _gone, spread01Note: _note, ...rest } = row;
      expect(withRow(s.name, rest).inside.shaftSplitByFire[s.name].spread01).toBeUndefined();
    }
    // The log run's rays fade toward the floor (S06): its row holds the number, and holds it over a half.
    const logRun = spread.find((s) => /log run/.test(s.name));
    expect(logRun, 'the log run\'s shaft').toBeDefined();
    expect(logRun!.split!.spread01).toBeGreaterThan(0.5);
  });

  it('leaves a beam whole where its row names none, and thins it beyond its opening by the power of the way', () => {
    for (const s of shafts) {
      const b = beamOf(s, n.shaftSoft01);
      if (!spread.includes(s)) {
        expect(spreadOf(b), s.name).toEqual([1, 0]);
        expect(spreadShareAt(b, at(b, 50)), s.name).toBe(1);
        expect(spreadMeanOf(b, 0, 50), s.name).toBe(1);
      }
    }
    for (const s of spread) {
      const b = beamOf(s, n.shaftSoft01);
      const [toM, power] = spreadOf(b);
      expect(power).toBeCloseTo(2 * s.split!.spread01!, 12);
      // The way to the opening: where the middle line passes the face the light leaves by (its place in the layout where it lies in none).
      const through = at(b, toM);
      if (b.face) {
        const off = [0, 1, 2].map((k) => through[k] - b.face!.at[k]);
        expect(off[0] * b.face.out[0] + off[1] * b.face.out[1] + off[2] * b.face.out[2]).toBeCloseTo(0, 9);
      } else {
        expect(toM).toBe(b.throughM);
      }
      expect(toM).toBeGreaterThan(0);
      // The whole glow up to the opening; beyond it less and less, by the power: at twice the way, one over two to the power.
      expect(spreadShareAt(b, at(b, toM * 0.5))).toBe(1);
      expect(spreadShareAt(b, at(b, toM))).toBeCloseTo(1, 12);
      expect(spreadShareAt(b, at(b, toM * 2))).toBeCloseTo(0.5 ** power, 12);
      expect(spreadShareAt(b, at(b, toM * 3))).toBeCloseTo((1 / 3) ** power, 12);
      expect(spreadShareAt(b, at(b, toM * 3))).toBeLessThan(spreadShareAt(b, at(b, toM * 2)));
      // The way is the straight way from where the light starts, not the height: a point beside the middle line counts by its own distance.
      const side: Triple = [through[0] + 2 * toM, through[1], through[2] + toM];
      expect(spreadShareAt(b, side)).toBeCloseTo((toM / Math.hypot(side[0] - b.from[0], side[1] - b.from[1], side[2] - b.from[2])) ** power, 12);
      // The row's number is the share of the square: at half of it the power is half, at none the beam is whole.
      const half = { ...b, split: { ...b.split!, spread01: s.split!.spread01! / 2 } };
      expect(spreadOf(half)).toEqual([toM, power / 2]);
      expect(spreadShareAt(half, at(b, toM * 2))).toBeCloseTo(0.5 ** (power / 2), 12);
      expect(spreadOf({ ...b, split: { ...b.split!, spread01: 0 } })).toEqual([1, 0]);
      expect(spreadOf({ ...b, split: null })).toEqual([1, 0]);
      // The rays and the haze between them are not changed by it: the spread is a factor of its own.
      const whole = { ...b, split: { ...b.split!, spread01: undefined } };
      expect(mistShareAt(b, at(b, toM * 2), n.shaftEdgeSoftM)).toBe(mistShareAt(whole, at(b, toM * 2), n.shaftEdgeSoftM));
    }
  });

  it('gives the mean along the lit way that a wet surface mirrors, and the mirrored glow takes it', () => {
    const mean = (b: ReturnType<typeof beamOf>, a: number, e: number) => {
      let sum = 0;
      const steps = 20000;
      for (let i = 0; i < steps; i += 1) sum += spreadShareAt(b, at(b, a + (e - a) * (i + 0.5) / steps));
      return sum / steps;
    };
    for (const s of spread) {
      const b = beamOf(s, n.shaftSoft01);
      const [toM] = spreadOf(b);
      for (const sp of [s.split!.spread01!, 0.5, 0.25, 1]) {
        const bent = { ...b, split: { ...b.split!, spread01: sp } };
        for (const [a, e] of [[toM, toM * 2.3], [toM * 0.4, toM * 3], [toM * 1.5, toM * 1.6], [0, toM * 0.9]]) {
          expect(spreadMeanOf(bent, a, e), `${sp} ${a} ${e}`).toBeCloseTo(mean(bent, a, e), 6);
        }
        expect(spreadMeanOf(bent, toM, toM * 2)).toBeLessThan(1);
        expect(spreadMeanOf(bent, toM, toM * 2)).toBeGreaterThan(spreadShareAt(bent, at(b, toM * 2)));
        expect(spreadMeanOf(bent, 0, toM)).toBe(1);
        expect(spreadMeanOf(bent, toM * 2, toM * 2)).toBe(1);
      }
      // The mirrored glow of the room's beams: the same beam without the number, times the mean along its lit way.
      const own = shafts.filter((x) => x.area === s.area);
      const i = own.filter((x) => x.along[1] < 0).indexOf(s);
      if (i < 0) continue;
      const plain = own.map((x) => (x === s ? { ...x, split: { ...x.split!, spread01: undefined } } : x));
      const beams = glowBeamsOf(look, own, openings, floors[s.area], own.length);
      const whole = glowBeamsOf(look, plain, openings, floors[s.area], own.length);
      expect(beams).toHaveLength(whole.length);
      const k = spreadMeanOf(b, beams[i].startM, beams[i].endM);
      expect(k).toBeLessThan(1);
      expect(k).toBeGreaterThan(0);
      for (let c = 0; c < 3; c += 1) expect(beams[i].light[c]).toBeCloseTo(whole[i].light[c] * k, 12);
      expect(beams[i].endM).toBe(whole[i].endM);
    }
  });

  it('is laid by the mist\'s pass on the rays and on the haze alike, by one line of its own, and handed in a shaft', () => {
    const text = airFrag(24, 3);
    expect(text).toContain('uniform vec2 uSpread[3];');
    expect(text.split('float spreadShare(vec3 p, vec3 from, vec2 spread) {\n  if (spread.y <= 0.0) return 1.0;\n  return pow(spread.x / max(length(p - from), spread.x), spread.y);\n}')).toHaveLength(2);
    expect(text.split('for (int k = 0; k < SHAFTS; k++) S += uLight[k] * spreadShare(p, uFrom[k], uSpread[k]) * beamShare(')).toHaveLength(2);
    expect(text.split('for (int k = 0; k < SHAFTS; k++) if (uHaze[k] > 0.0) S += uLight[k] * spreadShare(p, uFrom[k], uSpread[k]) * (uHaze[k] * beamShare(')).toHaveLength(2);
    expect(text.split('spreadShare(p, uFrom[k], uSpread[k])').length - 1).toBe(2);
    const areas = areasOf(layout as never);
    const camera = new THREE.PerspectiveCamera(50, 2, 0.1, 100);
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
    const ctx = { camera, sceneTarget: { texture: new THREE.Texture(), depthTexture: new THREE.Texture() }, sample: { dither: 0.25 }, time: 7, width: 640, height: 360, diagnostic: null } as unknown as SampleContext;
    const noise = new THREE.Data3DTexture(new Uint8Array(8), 2, 2, 2);
    const all = new InsideLook({ look, layout: layout as never, openings }).shafts;
    for (const s of spread) {
      const room = areas.find((a) => a.id === s.area)!;
      const roomShafts = all.filter((x) => x.area === room.id);
      const pass = new InsideAir({ look, seed: config.seed, shafts: all, floors, noise, openings, steps: marchStepsOf(look.fog) }).passOf(room.id, room.bounds, ctx);
      const handed = pass.uniforms.uSpread.value as THREE.Vector2[];
      expect(handed.slice(0, roomShafts.length).map((v) => [v.x, v.y])).toEqual(roomShafts.map((x) => spreadOf(beamOf(x, n.shaftSoft01))));
      const mine = handed[roomShafts.findIndex((x) => x.name === s.name)];
      expect(mine.y).toBeCloseTo(2 * s.split!.spread01!, 12);
      expect(mine.x).toBeGreaterThan(0);
    }
    // A room whose shafts name no spread is handed the whole for each: nothing changes there.
    const other = areas.find((a) => all.some((x) => x.area === a.id) && !spread.some((x) => x.area === a.id));
    expect(other, 'a room with shafts and no spread').toBeDefined();
    const pass = new InsideAir({ look, seed: config.seed, shafts: all, floors, noise, openings, steps: marchStepsOf(look.fog) }).passOf(other!.id, other!.bounds, ctx);
    for (const v of (pass.uniforms.uSpread.value as THREE.Vector2[])) expect([v.x, v.y]).toEqual([1, 0]);
    // A room with no shaft at all has one slot that stands for none: it too is handed the whole.
    const bare = areas.find((a) => !all.some((x) => x.area === a.id));
    expect(bare, 'a room with no shaft').toBeDefined();
    const none = new InsideAir({ look, seed: config.seed, shafts: all, floors, noise, openings, steps: marchStepsOf(look.fog) }).passOf(bare!.id, bare!.bounds, ctx);
    const slots = none.uniforms.uSpread.value as THREE.Vector2[];
    expect(slots).toHaveLength(1);
    expect([slots[0].x, slots[0].y]).toEqual([1, 0]);
  });
});
