// A water of the outside that stands higher than the open water (src/world/outside.ts, upperOf): which sheets of a
// picture the look lays by themselves with a mirror of their own, by node and with no picture. The causeway's own
// water is one; no other sheet any unit hands in as it stands still is; a stand-in sheet, a sheet in a room, a sheet
// at the open water's height and a sheet that leaves the outside are none.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import type { BuiltWater } from '../../src/core/draw.ts';
import { upperWaters } from '../../src/scenes/causeway/draw.ts';
import { makeState } from '../../src/walk/state.ts';
import { areasOf, waterFactsOf } from '../../src/world/index.ts';
import { readLook } from '../../src/world/look.ts';
import * as THREE from 'three';
import { NO_UPPER, UPPER_SIDES, standInTriangles, upperOf, upperPartOf } from '../../src/world/outside.ts';
import { waterDrawnOf } from '../../src/world/water-drawn.ts';
import type { WorldPicture } from '../../src/core/standins.ts';
import { drawingOf, SEED, world } from '../scenes/checks.ts';
import { drawEach } from '../../src/capture/world.ts';
import type { DrawList } from '../../src/core/draw.ts';
import type { WorldState } from '../../src/walk/contract.ts';

/** What the engine draws of a unit as a state stands: the unit's own list and, joined after it, its list of the raised things (src/capture/world.ts, drawEach; the lead's ruling AAA3, the deputy's note n4876 of Dec 13, 2026). */
const whole = (unit: string, state: WorldState): DrawList => drawEach([drawingOf(unit)], state.slots, state.tick, world)[0].list;

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { units: Record<string, unknown>; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; engine: { standInRoundSidesCount: number } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number; unit?: string; bounds: { min: number[]; max: number[] } }[] };
const look = readLook(read(config.look.file), config.look.lightGroups, layout.areas.map((a) => String(a.id)));
const water = waterFactsOf(areasOf(layout), look);
const near = look.water.mirrorKeepUnderM;
const upper = upperWaters();
const moved = (sheet: BuiltWater, by: [number, number, number]): BuiltWater => ({ ...sheet, pose: { ...sheet.pose, p: [sheet.pose.p[0] + by[0], sheet.pose.p[1] + by[1], sheet.pose.p[2] + by[2]] } });

describe('a water of the outside that stands higher than the open water', () => {
  it("is the causeway's own water: its two sheets, at their height, each side's reach in plan", () => {
    const found = upperOf(upper, water.areas, water.waterY, near);
    expect(found).not.toBeNull();
    expect(found!.things).toEqual(upper);
    expect(found!.y).toBe(upper[0].pose.p[1]);
    expect(found!.y).toBeGreaterThan(water.waterY + near);
    expect(found!.sides.length).toBe(2);
    expect(found!.sides.length).toBeLessThanOrEqual(UPPER_SIDES);
    found!.sides.forEach((side, i) => {
      const xs = upper[i].shape.outline.map((p) => p[0] + upper[i].pose.p[0]);
      const zs = upper[i].shape.outline.map((p) => p[1] + upper[i].pose.p[2]);
      expect(side).toEqual([Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)]);
    });
    // The record of the waters says the same of each: it stands at a height of its own and is drawn as it stands.
    for (const sheet of upper) expect(waterDrawnOf([sheet], sheet.pose.p, water)[0].by).toBe('its own triangles');
    expect(NO_UPPER).toBeLessThan(water.waterY);
  });

  it('is no other sheet that any unit hands in as it stands at the start: taken out of the whole list, the causeway sheets leave none', () => {
    const units = Object.keys(config.units);
    const all = units.flatMap((unit) => { try { return whole(unit, makeState(world, SEED, unit)) as unknown[]; } catch { return []; } });
    const sheets = all.filter((thing) => (thing as { is?: string }).is === 'water' || ((thing as { is?: string; shape?: { kind?: string } }).is === 'standin' && (thing as { shape?: { kind?: string } }).shape?.kind === 'water'));
    expect(sheets.length).toBeGreaterThanOrEqual(9);
    const found = upperOf(all, water.areas, water.waterY, near);
    expect(found).not.toBeNull();
    expect(found!.things).toEqual(upper);
    expect(upperOf(all.filter((thing) => !upper.some((sheet) => JSON.stringify(sheet) === JSON.stringify(thing))), water.areas, water.waterY, near)).toBeNull();
  });

  it('is none where the look was handed no areas, for a stand-in sheet, at the open water, under it, in a room, and where a corner leaves the outside', () => {
    expect(upperOf(upper, [], water.waterY, near)).toBeNull();
    expect(upperOf(upper.map((sheet) => ({ ...sheet, is: 'standin', standIn: true })), water.areas, water.waterY, near)).toBeNull();
    const down = water.waterY - upper[0].pose.p[1];
    expect(upperOf(upper.map((sheet) => moved(sheet, [0, down, 0])), water.areas, water.waterY, near)).toBeNull();
    expect(upperOf(upper.map((sheet) => moved(sheet, [0, down + near / 2, 0])), water.areas, water.waterY, near)).toBeNull();
    expect(upperOf(upper.map((sheet) => moved(sheet, [0, down - 0.5, 0])), water.areas, water.waterY, near)).toBeNull();
    // A room: every area of the layout that is not outside. A sheet of the size of a hand in the middle of each is none.
    const small = (p: number[]): BuiltWater => ({ ...upper[0], shape: { kind: 'water', outline: [[-0.1, -0.1], [0.1, -0.1], [0.1, 0.1], [-0.1, 0.1]], depthM: null }, pose: { p: [p[0], p[1], p[2]], q: [0, 0, 0, 1] } });
    const rooms = water.areas.filter((a) => !a.outside);
    expect(rooms.length).toBeGreaterThan(0);
    for (const room of rooms) {
      const mid = [0, 1, 2].map((i) => (room.bounds.min[i] + room.bounds.max[i]) / 2);
      // Only where the middle of the room's box lies in no smaller box of the outside: the smallest box decides.
      const size = (b: { min: readonly number[]; max: readonly number[] }) => (b.max[0] - b.min[0]) * (b.max[1] - b.min[1]) * (b.max[2] - b.min[2]);
      const smaller = water.areas.some((a) => a.outside && size(a.bounds) < size(room.bounds) && [0, 1, 2].every((i) => mid[i] >= a.bounds.min[i] && mid[i] <= a.bounds.max[i]));
      if (!smaller) expect(upperOf([small(mid)], water.areas, water.waterY, near)).toBeNull();
    }
    // Beyond every area: a corner in no box.
    const far = Math.max(...water.areas.map((a) => a.bounds.max[0])) + 100;
    expect(upperOf([moved(upper[1], [far, 0, 0])], water.areas, water.waterY, near)).toBeNull();
  });

  it('takes the first height found: a built sheet of the outside at another height over the open water is none of it', () => {
    const other = moved(upper[1], [0, 0.5, 0]);
    const found = upperOf([upper[0], other], water.areas, water.waterY, near);
    expect(found!.things).toEqual([upper[0]]);
    expect(found!.sides.length).toBe(1);
  });

  it('is laid by itself: the triangles of the other sheets of a picture are the same with it and without it', () => {
    const units = Object.keys(config.units);
    const all = units.flatMap((unit) => { try { return whole(unit, makeState(world, SEED, unit)) as unknown[]; } catch { return []; } });
    const without = all.filter((thing) => !upper.some((sheet) => JSON.stringify(sheet) === JSON.stringify(thing)));
    const found = upperOf(all, water.areas, water.waterY, near)!;
    const rest = all.filter((thing) => !found.things.includes(thing));
    const sides = config.engine.standInRoundSidesCount;
    const a = standInTriangles({ things: rest } as unknown as WorldPicture, sides);
    const b = standInTriangles({ things: without } as unknown as WorldPicture, sides);
    expect(Array.from(a.water)).toEqual(Array.from(b.water));
    expect(Array.from(a.solid)).toEqual(Array.from(b.solid));
    expect(standInTriangles({ things: found.things } as unknown as WorldPicture, sides).water.length).toBe(2 * 2 * 9);
  });
});

describe('the part of the higher water\'s mirror that is drawn', () => {
  const sides = config.engine.standInRoundSidesCount;
  const sheets = standInTriangles({ things: upper } as unknown as WorldPicture, sides).water;
  const clipOf = (p: [number, number, number], at: [number, number, number], vfov: number): number[] => {
    const camera = new THREE.PerspectiveCamera(vfov, 16 / 9, 0.05, 400);
    camera.position.set(...p);
    camera.lookAt(...at);
    camera.updateMatrixWorld();
    return new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).toArray();
  };
  const MW = 640, MH = 360;

  it('holds every point of the sheets the camera sees, the bend and the filter\'s two pixels round it, and is less than the whole', () => {
    const clip = clipOf([-0.066, 0.947, 24.553], [-0.03, 0.91, 19.554], 45.03);
    const bend = 0.05;
    const [x, y, w, h] = upperPartOf(sheets, clip, bend, MW, MH);
    const m = new THREE.Matrix4().fromArray(clip);
    for (let i = 0; i < sheets.length; i += 9) {
      const [a, b, c] = [0, 3, 6].map((j) => new THREE.Vector3(sheets[i + j], sheets[i + j + 1], sheets[i + j + 2]));
      for (let s = 0; s <= 20; s += 1) for (let t = 0; s + t <= 20; t += 1) {
        const q = new THREE.Vector4().copy(new THREE.Vector4(...a.clone().multiplyScalar(1 - (s + t) / 20).addScaledVector(b, s / 20).addScaledVector(c, t / 20).toArray(), 1)).applyMatrix4(m);
        if (q.w <= 0.05 || Math.abs(q.x) > q.w || Math.abs(q.y) > q.w) continue;
        for (const [du, dv] of [[-bend, -bend], [bend, bend], [-bend, bend], [bend, -bend]]) {
          const px = Math.min(MW - 1, Math.max(0, ((q.x / q.w + 1) / 2 + du) * MW));
          const py = Math.min(MH - 1, Math.max(0, ((q.y / q.w + 1) / 2 + dv) * MH));
          expect(px).toBeGreaterThanOrEqual(x === 0 ? 0 : x + 1);
          expect(px).toBeLessThanOrEqual(x + w === MW ? MW : x + w - 1);
          expect(py).toBeGreaterThanOrEqual(y === 0 ? 0 : y + 1);
          expect(py).toBeLessThanOrEqual(y + h === MH ? MH : y + h - 1);
        }
      }
    }
    expect(w).toBe(MW);
    expect(h).toBeLessThan(MH / 2);
  });

  it('is nothing where every sheet lies behind the camera, and reaches the picture\'s edge where a sheet runs under it', () => {
    expect(upperPartOf(sheets, clipOf([0, 1, 30], [0, 1, 40], 45), 0.05, MW, MH)).toEqual([0, 0, 0, 0]);
    const [, y, , h] = upperPartOf(sheets, clipOf([-4, 1, 12], [-4, 0.9, 6], 45), 0.05, MW, MH);
    expect(y).toBe(0);
    expect(h).toBeGreaterThan(MH / 4);
  });

  it('is the whole mirror for a bend as wide as the picture', () => {
    expect(upperPartOf(sheets, clipOf([-0.066, 0.947, 24.553], [-0.03, 0.91, 19.554], 45.03), 1, MW, MH)).toEqual([0, 0, MW, MH]);
  });
});
