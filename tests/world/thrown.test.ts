// The light that the lit pool of a room's water throws up on the roof and the walls over it (src/world/surfaces.ts,
// src/world/pool.ts, src/world/index.ts; `water.roomThrow01`, `roomThrowM`, `roomThrowEveryM` of the look file):
// a net of bright lines that drifts, beside S09's ripples of light on the roof; a wall takes the share
// `water.roomThrowWall01` of what a roof takes. Nothing glows by itself: with no
// shaft's light on the water there is none. Nothing here draws.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import type { SampleContext } from '../../src/core/renderer.ts';
import type { WorldPicture } from '../../src/core/standins.ts';
import { areaAt, areasOf, makeLook } from '../../src/world/index.ts';
import { readLook } from '../../src/world/look.ts';
import { RoomWater, coneFactsOf, thrownPoolsOf, type ConeFact } from '../../src/world/pool.ts';
import { THROWN_POOLS, setThrown, surfaceMaterial, surfaceNames, thrownLines, thrownNetAt, thrownParsLines, thrownRippleAt, thrownFaceShareAt, thrownShareAt, thrownUniforms } from '../../src/world/surfaces.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { seed: number; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; engine: { standInRoundSidesCount: number } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number; fog_end_m?: number; water_level_y?: number; bed_y?: number; bounds: { min: number[]; max: number[] } }[] };
const lookFile = read(config.look.file);
const ids = layout.areas.map((a) => String(a.id));
const look = readLook(lookFile, config.look.lightGroups, ids);
const sides = config.engine.standInRoundSidesCount;
const w = look.water;
const areas = areasOf(layout);
const middle = (a: { bounds: { min: readonly number[]; max: readonly number[] } }) => [0, 1, 2].map((i) => (a.bounds.min[i] + a.bounds.max[i]) / 2);
// The rooms of the layout that hold water, found here apart from the code under test: no fog, a water line and a bed.
const wet = layout.areas.filter((a) => typeof a.fog_end_m !== 'number' && typeof a.water_level_y === 'number' && typeof a.bed_y === 'number')[0];
const room = { bounds: wet.bounds, waterY: wet.water_level_y!, bedY: wet.bed_y! };
const dryRoom = areas.find((a) => !a.outside && a.waterY === null && areaAt(areas, middle(a))?.id === a.id)!;
const mid = middle(wet);
const roofY = wet.bounds.max[1];
const NO_TURN: [number, number, number, number] = [0, 0, 0, 1];
const half = Math.min(wet.bounds.max[0] - wet.bounds.min[0], wet.bounds.max[2] - wet.bounds.min[2]) / 4;
const sheetAt = (part: string, x: number, y: number, z: number) => ({ is: 'standin' as const, part, unit: 'a unit', standIn: true as const, shape: { kind: 'water' as const, outline: [[-half, -half], [half, -half], [half, half], [-half, half]] as [number, number][], depthM: null }, pose: { p: [x, y, z] as [number, number, number], q: NO_TURN } });
const pictureOf = (things: unknown[], eyes: number[]): WorldPicture => ({ things, eyes: { p: eyes, q: NO_TURN } }) as unknown as WorldPicture;
const sum = (v: readonly number[] | THREE.Vector3): number => (v instanceof THREE.Vector3 ? v.x + v.y + v.z : v[0] + v[1] + v[2]);
const down: ConeFact = { at: [mid[0], room.waterY + 3, mid[2]], to: [0, -1, 0], light: [4, 2, 1] };

describe('the light a room\'s lit water throws up', () => {
  it('is four numbers of the look file: a share of 0 to 1, a reach and a mesh in metres over 0, the share under a half and the mesh well under the reach, and the share of it that a wall takes, over 0 and under a quarter of the roof\'s', () => {
    expect(w.roomThrow01).toBe(lookFile.water.roomThrow01);
    expect(w.roomThrowM).toBe(lookFile.water.roomThrowM);
    expect(w.roomThrowEveryM).toBe(lookFile.water.roomThrowEveryM);
    expect(w.roomThrowWall01).toBe(lookFile.water.roomThrowWall01);
    // S09 has the ripples of light faint and on the roof: a wall takes a small share of what the roof takes, and not nothing (the stone beside the pool is not black).
    expect(w.roomThrowWall01).toBeGreaterThan(0);
    expect(w.roomThrowWall01).toBeLessThan(0.25);
    // The pool gives back less than it takes, and by far: nothing in this world glows by itself.
    expect(w.roomThrow01).toBeGreaterThan(0);
    expect(w.roomThrow01).toBeLessThan(0.5);
    // The reach is of the room's own size (the roof stands this high over the water, about), the mesh a hand to a forearm long: S09's ripples are fine beside its blocks.
    expect(w.roomThrowM).toBeGreaterThan(1);
    expect(w.roomThrowM).toBeLessThan(2 * (roofY - room.waterY));
    expect(w.roomThrowEveryM).toBeGreaterThan(0.1);
    expect(w.roomThrowEveryM).toBeLessThan(0.4);
    const bent = (key: string, value: unknown) => {
      const file = JSON.parse(JSON.stringify(lookFile));
      file.water[key] = value;
      return () => readLook(file, config.look.lightGroups, ids);
    };
    expect(bent('roomThrow01', -0.1)).toThrow(/roomThrow01.*share/);
    expect(bent('roomThrow01', 1.1)).toThrow(/roomThrow01.*share/);
    expect(bent('roomThrow01', 0)).not.toThrow();
    expect(bent('roomThrow01', 1)).not.toThrow();
    expect(bent('roomThrowWall01', -0.1)).toThrow(/roomThrowWall01.*share/);
    expect(bent('roomThrowWall01', 1.1)).toThrow(/roomThrowWall01.*share/);
    expect(bent('roomThrowWall01', 0)).not.toThrow();
    expect(bent('roomThrowWall01', 1)).not.toThrow();
    expect(bent('roomThrowM', 0)).toThrow(/roomThrowM.*length/);
    expect(bent('roomThrowM', -1)).toThrow(/roomThrowM.*length/);
    expect(bent('roomThrowEveryM', 0)).toThrow(/roomThrowEveryM.*length/);
    expect(bent('roomThrowEveryM', -0.3)).toThrow(/roomThrowEveryM.*length/);
    for (const key of ['roomThrow01', 'roomThrowM', 'roomThrowEveryM', 'roomThrowWall01']) {
      const file = JSON.parse(JSON.stringify(lookFile));
      delete file.water[key];
      expect(() => readLook(file, config.look.lightGroups, ids), key).toThrow(new RegExp(key));
    }
  });

  it('makes a lit pool where a shaft comes down on the water within the room, at the water\'s top, with the share of the shaft\'s light, and none where no light falls on the water', () => {
    const one = thrownPoolsOf([down], room, 0.25, 2);
    expect(one).toEqual([{ at: [mid[0], room.waterY, mid[2]], light: [1, 0.5, 0.25] }]);
    // A slanting shaft lands where its middle line meets the water's top: a metre aside for each metre down at this slant.
    const s = Math.SQRT1_2;
    const slant = thrownPoolsOf([{ at: [mid[0] - 1, room.waterY + 1, mid[2]], to: [s, -s, 0], light: [4, 2, 1] }], room, 0.5, 2);
    expect(slant).toHaveLength(1);
    expect(slant[0].at[0]).toBeCloseTo(mid[0], 9);
    expect(slant[0].at[1]).toBe(room.waterY);
    expect(slant[0].at[2]).toBeCloseTo(mid[2], 9);
    expect(slant[0].light).toEqual([2, 1, 0.5]);
    // None of these lights the water of this room: a shaft that runs up, one that runs along, one that starts under
    // the water's top, one that lands beyond a wall (each way of the plan), and one whose group is not drawn.
    const none: ConeFact[] = [
      { ...down, to: [0, 1, 0] },
      { ...down, to: [1, 0, 0] },
      { ...down, at: [mid[0], room.waterY - 0.5, mid[2]] },
      { ...down, at: [mid[0], room.waterY, mid[2]] },
      { ...down, at: [wet.bounds.max[0] + 0.5, room.waterY + 3, mid[2]] },
      { ...down, at: [wet.bounds.min[0] - 0.5, room.waterY + 3, mid[2]] },
      { ...down, at: [mid[0], room.waterY + 3, wet.bounds.max[2] + 0.5] },
      { ...down, at: [mid[0], room.waterY + 3, wet.bounds.min[2] - 0.5] },
      { ...down, light: [0, 0, 0] },
    ];
    for (const cone of none) expect(thrownPoolsOf([cone], room, 0.25, 2), JSON.stringify(cone)).toEqual([]);
    // The share is the look file's: none of it, no light; and the pools keep the shafts' own order, the dark ones passed over, no more than asked for.
    expect(thrownPoolsOf([down], room, 0, 2)[0].light).toEqual([0, 0, 0]);
    const aside: ConeFact = { ...down, at: [mid[0] + 1, room.waterY + 2, mid[2] - 1], light: [1, 1, 1] };
    const third: ConeFact = { ...down, at: [mid[0] - 1, room.waterY + 2, mid[2] + 1], light: [2, 2, 2] };
    expect(thrownPoolsOf([none[0], down, none[8], aside, third], room, 1, 2).map((p) => p.light)).toEqual([[4, 2, 1], [1, 1, 1]]);
    expect(thrownPoolsOf([down, aside, third], room, 1, 3)).toHaveLength(3);
    expect(thrownPoolsOf([down, aside, third], room, 1, 1).map((p) => p.at)).toEqual([[mid[0], room.waterY, mid[2]]]);
    expect(thrownPoolsOf([down, aside], room, 1, 0)).toEqual([]);
  });

  it('reads the shafts from the rig as they stand at the sample: where each starts, its way, its colour times its strength, and no light for one that is not shown', () => {
    const lit = new THREE.SpotLight(new THREE.Color().setRGB(0.5, 0.25, 0.125, THREE.LinearSRGBColorSpace), 4, 0, 0.3, 0.5, 0);
    lit.position.set(mid[0], room.waterY + 3, mid[2]);
    lit.target.position.set(mid[0] + 1, room.waterY, mid[2]);
    const hidden = new THREE.SpotLight(0xffffff, 5, 0, 0.3, 0.5, 0);
    hidden.position.set(1, 2, 3);
    hidden.target.position.set(1, 0, 3);
    hidden.visible = false;
    const soft = new THREE.HemisphereLight(0xffffff, 0x000000, 1);
    for (const o of [lit, lit.target, hidden, hidden.target]) o.updateMatrixWorld(true);
    const got = coneFactsOf({ cones: [lit, hidden], soft });
    expect(got).toHaveLength(2);
    expect(got[0].at).toEqual([mid[0], room.waterY + 3, mid[2]]);
    expect(got[0].to[0]).toBeCloseTo(1 / Math.sqrt(10), 6);
    expect(got[0].to[1]).toBeCloseTo(-3 / Math.sqrt(10), 6);
    expect(got[0].to[2]).toBeCloseTo(0, 6);
    expect(Math.hypot(...got[0].to)).toBeCloseTo(1, 9);
    expect(got[0].light).toEqual([2, 1, 0.5]);
    expect(got[1].at).toEqual([1, 2, 3]);
    expect(got[1].light).toEqual([0, 0, 0]);
    // So a hidden shaft lights no pool, and the shown one lights one where it lands.
    const pools = thrownPoolsOf(got, room, 0.5, THROWN_POOLS);
    expect(pools).toHaveLength(1);
    expect(pools[0].at[0]).toBeCloseTo(mid[0] + 1, 5);
    expect(pools[0].at[1]).toBe(room.waterY);
    expect(pools[0].at[2]).toBeCloseTo(mid[2], 5);
    expect(pools[0].light).toEqual([1, 0.5, 0.25]);
    // Shown again, the second lights a pool of its own, if it comes down within the room.
    hidden.visible = true;
    expect(sum(coneFactsOf({ cones: [lit, hidden], soft })[1].light)).toBe(15);
  });

  it('hands the surfaces the pools of the sample: each pool\'s place and light, the reach squared, the net\'s mesh and turn, and puts out every pool that is not named', () => {
    const thrown = thrownUniforms();
    expect(thrown.uSfThrowAt.value).toHaveLength(THROWN_POOLS);
    expect(thrown.uSfThrowLight.value).toHaveLength(THROWN_POOLS);
    for (const l of thrown.uSfThrowLight.value) expect(sum(l)).toBe(0);
    expect(thrown.uSfThrowTurned.value).toBe(0);
    // Until the page says otherwise a wall takes the net as the roof does.
    expect(thrown.uSfThrowWall.value).toBe(1);
    expect(THROWN_POOLS).toBeGreaterThanOrEqual(2);
    setThrown(thrown, [{ at: [1, 2, 3], light: [4, 5, 6] }, { at: [-1, -2, -3], light: [0.5, 0.25, 0.125] }], 3, 0.5, 2.25);
    expect(thrown.uSfThrowAt.value[0].toArray()).toEqual([1, 2, 3, 9]);
    expect(thrown.uSfThrowLight.value[0].toArray()).toEqual([4, 5, 6]);
    expect(thrown.uSfThrowAt.value[1].toArray()).toEqual([-1, -2, -3, 9]);
    expect(thrown.uSfThrowLight.value[1].toArray()).toEqual([0.5, 0.25, 0.125]);
    // One mesh of the net is the length asked for: the place times this number goes round once in it; the turn is the part of a turn, in radians.
    expect(thrown.uSfThrowWave.value.x).toBeCloseTo((2 * Math.PI) / 0.5, 9);
    expect(thrown.uSfThrowWave.value.y).toBeCloseTo(Math.PI / 2, 9);
    // The next sample names one pool: the second is put out, the reach is the new one.
    setThrown(thrown, [{ at: [7, 8, 9], light: [1, 1, 1] }], 2, 0.25, 0.5);
    expect(thrown.uSfThrowAt.value[0].toArray()).toEqual([7, 8, 9, 4]);
    expect(sum(thrown.uSfThrowLight.value[1])).toBe(0);
    expect(thrown.uSfThrowAt.value[1].w).toBe(4);
    expect(thrown.uSfThrowWave.value.x).toBeCloseTo((2 * Math.PI) / 0.25, 9);
    expect(thrown.uSfThrowWave.value.y).toBeCloseTo(Math.PI, 9);
    setThrown(thrown, [], 2, 0.25, 0);
    for (const l of thrown.uSfThrowLight.value) expect(sum(l)).toBe(0);
    // The wall's share is handed on as it is given, and stands at the whole where none is given.
    expect(thrown.uSfThrowWall.value).toBe(1);
    setThrown(thrown, [], 2, 0.25, 0, 0.2);
    expect(thrown.uSfThrowWall.value).toBe(0.2);
    setThrown(thrown, [], 2, 0.25, 0, 0);
    expect(thrown.uSfThrowWall.value).toBe(0);
    // More pools than the surfaces hold: the first ones stand, nothing breaks.
    const many = Array.from({ length: THROWN_POOLS + 2 }, (_, i) => ({ at: [i, 0, 0] as [number, number, number], light: [i + 1, 0, 0] as [number, number, number] }));
    setThrown(thrown, many, 1, 1, 0);
    expect(thrown.uSfThrowLight.value.map((l) => l.x)).toEqual(many.slice(0, THROWN_POOLS).map((p) => p.light[0]));
  });

  it('is a net of thin bright lines with dark between them, whose mean over a wall is about 1 (the pool gives the stone no more light than its share), that drifts with the time and stands in no rows', () => {
    const step = 0.13;
    const n = 240;
    const at = (t: number) => {
      const all: number[] = [];
      for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) all.push(thrownRippleAt(i * step, j * step, t));
      return all;
    };
    for (const t of [0, 1.7, 4]) {
      const all = at(t);
      const mean = all.reduce((a, b) => a + b, 0) / all.length;
      expect(mean, `mean at turn ${t}`).toBeGreaterThan(0.85);
      expect(mean, `mean at turn ${t}`).toBeLessThan(1.15);
      // Dark between the lines, never black (the water's top is never a mirror at rest) and never over the lines' own peak.
      const least = Math.min(...all);
      const most = Math.max(...all);
      expect(least).toBeGreaterThanOrEqual(0.1);
      expect(least).toBeLessThan(0.2);
      expect(most).toBeGreaterThan(3);
      expect(most).toBeLessThanOrEqual(4.6);
      // Thin lines: well under a third of the stone is lit over one and a half times the mean, and over a third lies under a half of it.
      expect(all.filter((v) => v > 1.5).length / all.length).toBeLessThan(0.32);
      expect(all.filter((v) => v > 1.5).length / all.length).toBeGreaterThan(0.1);
      expect(all.filter((v) => v < 0.5).length / all.length).toBeGreaterThan(0.33);
    }
    // It drifts: half a radian on, the same stone is lit otherwise (by near a half of the mean, point for point).
    const a = at(0);
    const b = at(0.5);
    expect(a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length).toBeGreaterThan(0.25);
    // One sheet of the net: 0 to 1, on the lines 1; and the ripples are the two sheets by the shader's own weights.
    for (const [u, v, t] of [[0.3, 1.1, 0.2], [5.2, -3.3, 1.9], [-7.7, 2.4, 3.3]]) {
      const net = thrownNetAt(u, v, t);
      expect(net).toBeGreaterThanOrEqual(0);
      expect(net).toBeLessThanOrEqual(1);
      expect(thrownRippleAt(u, v, t)).toBeCloseTo(0.15 + 4.35 * (0.6 * net + 0.4 * thrownNetAt(0.51 * u + 0.37 * v, 0.51 * v - 0.37 * u, -t)), 12);
    }
    // No rows: along a line of the wall the lit lengths differ from one another (a plain grid of meshes would give one length).
    const runs: number[] = [];
    let run = 0;
    for (let i = 0; i < 4000; i += 1) {
      const on = thrownRippleAt(i * 0.05, 3.3, 0) > 1.5;
      if (on) run += 1;
      else if (run > 0) { runs.push(run); run = 0; }
    }
    expect(runs.length).toBeGreaterThan(20);
    expect(new Set(runs).size).toBeGreaterThan(5);
  });

  it('is thrown up: the roof over the pool takes it, a wall beside the pool next to none, nothing at the water\'s top or under it, and less the farther off', () => {
    const pool: [number, number, number] = [mid[0], room.waterY, mid[2]];
    const reach = w.roomThrowM;
    // Straight over the pool at the reach's own height: a half, by the reach's meaning.
    expect(thrownShareAt([pool[0], pool[1] + reach, pool[2]], pool, reach)).toBeCloseTo(0.5, 12);
    expect(thrownShareAt([pool[0], pool[1] + 2 * reach, pool[2]], pool, reach)).toBeCloseTo(0.2, 12);
    expect(thrownShareAt([pool[0], pool[1], pool[2]], pool, reach)).toBe(0);
    expect(thrownShareAt([pool[0] + 1, pool[1], pool[2]], pool, reach)).toBe(0);
    expect(thrownShareAt([pool[0], pool[1] - 0.5, pool[2]], pool, reach)).toBe(0);
    // The room's own roof over the pool, and its side wall at the pool's side: at its foot, at half its height and at its top.
    const rise = roofY - room.waterY;
    const side = wet.bounds.max[0] - pool[0];
    const roof = thrownShareAt([pool[0], roofY, pool[2]], pool, reach);
    const foot = thrownShareAt([pool[0] + side, room.waterY + 0.3, pool[2]], pool, reach);
    const waist = thrownShareAt([pool[0] + side, room.waterY + rise / 2, pool[2]], pool, reach);
    const top = thrownShareAt([pool[0] + side, roofY, pool[2]], pool, reach);
    expect(roof).toBeGreaterThan(0.2);
    expect(foot).toBeLessThan(roof / 100);
    expect(waist).toBeLessThan(roof / 3);
    expect(waist).toBeGreaterThan(foot);
    expect(top).toBeGreaterThan(waist);
    expect(top).toBeLessThan(roof);
    // By the way's rise over its length to the fourth power: a point as far off but half as steep takes a sixteenth.
    const steep = thrownShareAt([pool[0], pool[1] + 2, pool[2]], pool, reach);
    const flatter = thrownShareAt([pool[0] + Math.sqrt(3), pool[1] + 1, pool[2]], pool, reach);
    expect(flatter / steep).toBeCloseTo(1 / 16, 9);
    // Alike all round the pool, and a longer reach carries more of it to the same stone.
    expect(thrownShareAt([pool[0] - 1, pool[1] + 2, pool[2]], pool, reach)).toBeCloseTo(thrownShareAt([pool[0], pool[1] + 2, pool[2] + 1], pool, reach), 12);
    expect(thrownShareAt([pool[0], roofY, pool[2]], pool, 2 * reach)).toBeGreaterThan(roof);
  });

  it('falls whole on a roof that looks down at the water and by the look\'s share on a wall or a face that looks up, with a smooth rise between them', () => {
    const wall = w.roomThrowWall01;
    expect(thrownFaceShareAt(-1, wall)).toBe(1);
    expect(thrownFaceShareAt(0, wall)).toBe(wall);
    expect(thrownFaceShareAt(1, wall)).toBe(wall);
    expect(thrownFaceShareAt(0.4, wall)).toBe(wall);
    // A face half turned down: the square of its turn of the way between the two.
    expect(thrownFaceShareAt(-0.5, wall)).toBeCloseTo(wall + (1 - wall) * 0.25, 12);
    expect(thrownFaceShareAt(-0.5, 0)).toBeCloseTo(0.25, 12);
    // With the share at the whole a wall takes what the roof takes, as before the number stood.
    for (const y of [-1, -0.5, 0, 0.5, 1]) expect(thrownFaceShareAt(y, 1)).toBe(1);
    // It only rises as the face turns down.
    let before = thrownFaceShareAt(1, wall);
    for (let y = 1; y >= -1; y -= 0.125) {
      const now = thrownFaceShareAt(y, wall);
      expect(now).toBeGreaterThanOrEqual(before);
      before = now;
    }
  });

  it('is laid by the shader as the numbers have it: only on stone over the water\'s top, by the pool\'s light, the ripples, the reach and the fourth power of the rise, as a light of its own that the surface answers', () => {
    expect(thrownLines).toContain('#if defined( LOOK_THROWN ) && defined( RE_Direct )');
    expect(thrownLines).toContain('for (int i = 0; i < LOOK_THROWN; i++) {');
    expect(thrownLines).toContain('if (uSfThrowLight[i].r + uSfThrowLight[i].g + uSfThrowLight[i].b > 0.0) {');
    expect(thrownLines).toContain('vec3 sfTo = uSfThrowAt[i].xyz - sfAt;');
    expect(thrownLines).toContain('if (sfTo.y < 0.0) {');
    expect(thrownLines).toContain('vec3 sfQ = sfAt * uSfThrowWave.x;');
    expect(thrownLines).toContain('float sfRip = sfFace.x * sfRipple(sfQ.zy, uSfThrowWave.y) + sfFace.y * sfRipple(sfQ.xz, uSfThrowWave.y) + sfFace.z * sfRipple(sfQ.xy, uSfThrowWave.y);');
    expect(thrownLines).toContain('float sfFar2 = dot(sfTo, sfTo);');
    expect(thrownLines).toContain('float sfUp2 = sfTo.y * sfTo.y / sfFar2;');
    // A roof takes it whole, a wall the look's share (thrownFaceShareAt); in the room's mirror down is turned over with the world.
    expect(thrownLines).toContain('vec3 sfN = inverseTransformDirection(geometryNormal, viewMatrix);');
    expect(thrownLines).toContain('float sfDown = clamp(uSfThrowTurned > 0.5 ? sfN.y : -sfN.y, 0.0, 1.0);');
    expect(thrownLines).toContain('float sfWall = uSfThrowWall + (1.0 - uSfThrowWall) * sfDown * sfDown;');
    expect(thrownLines).toContain('sfThrown.color = uSfThrowLight[i] * (sfWall * sfRip * uSfThrowAt[i].w / (uSfThrowAt[i].w + sfFar2) * sfUp2 * sfUp2);');
    expect(thrownParsLines).toContain('uniform float uSfThrowWall;');
    expect(thrownLines).toContain('sfThrown.direction = normalize((viewMatrix * vec4(sfTo, 0.0)).xyz);');
    expect(thrownLines).toContain('RE_Direct( sfThrown, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );');
    // In the room's mirror the world is drawn turned over at the water: the point's own place is taken back over the water, and the light's way is turned with the world.
    expect(thrownLines).toContain('if (uSfThrowTurned > 0.5) sfAt.y = 2.0 * uSfThrowAt[i].y - sfAt.y;');
    expect(thrownLines).toContain('if (uSfThrowTurned > 0.5) sfTo.y = -sfTo.y;');
    expect(thrownLines.indexOf('sfAt.y = 2.0 * uSfThrowAt[i].y - sfAt.y;')).toBeLessThan(thrownLines.indexOf('vec3 sfTo = uSfThrowAt[i].xyz - sfAt;'));
    expect(thrownLines.indexOf('sfThrown.color =')).toBeLessThan(thrownLines.indexOf('sfTo.y = -sfTo.y;'));
    // The net's own lines, letter for letter the numbers' (thrownNetAt, thrownRippleAt).
    expect(thrownParsLines).toContain(`#define LOOK_THROWN ${THROWN_POOLS}\n`);
    expect(thrownParsLines).toContain('uniform vec4 uSfThrowAt[LOOK_THROWN];');
    expect(thrownParsLines).toContain('uniform vec3 uSfThrowLight[LOOK_THROWN];');
    expect(thrownParsLines).toContain('vec2 a = q + 0.9 * sin(vec2(0.83 * q.y + t, 0.91 * q.x - 0.8 * t));');
    expect(thrownParsLines).toContain('vec2 b = a + 0.45 * sin(vec2(2.1 * a.y - 1.3 * t, 1.9 * a.x + 1.1 * t));');
    expect(thrownParsLines).toContain('return pow(1.0 - 0.5 * abs(sin(b.x) + sin(b.y)), 8.0);');
    expect(thrownParsLines).toContain('return 0.15 + 4.35 * (0.6 * sfNet(q, t) + 0.4 * sfNet(vec2(0.51 * q.x + 0.37 * q.y, 0.51 * q.y - 0.37 * q.x), -t));');
    // A surface that is handed the pools carries the lines and the very uniforms; one that is handed none is drawn without them.
    const pass = { uLookWaterY: { value: 0 }, uLookSee: { value: 1 }, uLookOn: { value: 1 }, uLookPlain: { value: 0 } };
    const compiled = (m: THREE.MeshStandardMaterial) => {
      const shader = { uniforms: {} as Record<string, unknown>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
      m.onBeforeCompile(shader as never, null as never);
      return shader;
    };
    const name = surfaceNames(look)[0];
    const thrown = thrownUniforms();
    const withIt = compiled(surfaceMaterial(name, look, { seed: config.seed, waterY: 0, pass, thrown }, 'up'));
    const without = compiled(surfaceMaterial(name, look, { seed: config.seed, waterY: 0, pass }, 'up'));
    expect(withIt.fragmentShader).toContain(thrownLines);
    expect(withIt.fragmentShader).toContain(thrownParsLines);
    expect(withIt.fragmentShader.indexOf(thrownLines)).toBeLessThan(withIt.fragmentShader.indexOf('#include <lights_fragment_end>'));
    expect(withIt.uniforms.uSfThrowAt).toBe(thrown.uSfThrowAt);
    expect(withIt.uniforms.uSfThrowLight).toBe(thrown.uSfThrowLight);
    expect(withIt.uniforms.uSfThrowWave).toBe(thrown.uSfThrowWave);
    expect(withIt.uniforms.uSfThrowTurned).toBe(thrown.uSfThrowTurned);
    expect(without.fragmentShader).not.toContain('LOOK_THROWN');
    expect(without.fragmentShader).not.toContain('sfThrown');
    expect(without.uniforms.uSfThrowAt).toBeUndefined();
  });

  it('tells the surfaces while the room\'s mirror is drawn that the world is turned over at the water, and no longer after it, also where that draw breaks', () => {
    const water = new RoomWater(look, sides, 2);
    const part = 'room.water';
    expect(water.set(pictureOf([sheetAt(part, mid[0], room.waterY, mid[2])], [mid[0], room.waterY + 1, mid[2]]), room)).toBe(true);
    const soft = new THREE.HemisphereLight(0xffffff, 0x000000, 0.5);
    const pass = { uLookSee: { value: w.seeIntoM } };
    const camera = new THREE.PerspectiveCamera();
    const turned = { value: 0 };
    const seen: number[] = [];
    const drawer = (fail: boolean) => ({ clippingPlanes: [], setRenderTarget: () => undefined, setClearColor: () => undefined, clear: () => undefined, render: () => { seen.push(turned.value); if (fail) throw new Error('the draw broke'); } });
    const ctxOf = (fail: boolean) => ({ frame: { renderer: drawer(fail) }, camera, time: 0, width: 64, height: 36 }) as unknown as SampleContext;
    const dry = water.begin(ctxOf(false), new THREE.Scene(), room, { cones: [], soft }, pass, turned);
    expect(seen).toEqual([1]);
    expect(turned.value).toBe(0);
    dry();
    expect(turned.value).toBe(0);
    turned.value = 0;
    expect(() => water.begin(ctxOf(true), new THREE.Scene(), room, { cones: [], soft }, pass, turned)).toThrow(/the draw broke/);
    expect(seen).toEqual([1, 1]);
    expect(turned.value).toBe(0);
    // A caller that hands no such number is served as before.
    expect(() => water.begin(ctxOf(false), new THREE.Scene(), room, { cones: [], soft }, pass)()).not.toThrow();
  });

  it('is set by the page each sample: in the room that holds water the pool lies at the water\'s top under the room\'s shaft with the file\'s share, reach and mesh, the mirror alone is drawn turned, and in a dry room nothing is thrown', () => {
    const hook = makeLook({ config, layout, inventory: null, lookFile }, null);
    const name = surfaceNames(look)[0];
    const model = new THREE.Group().add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ name })));
    hook.dressModel(null, model);
    const dressed = (model.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial;
    const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
    dressed.onBeforeCompile(shader as never, null as never);
    expect(shader.fragmentShader).toContain(thrownLines);
    const at = shader.uniforms.uSfThrowAt.value as THREE.Vector4[];
    const light = shader.uniforms.uSfThrowLight.value as THREE.Vector3[];
    const wave = shader.uniforms.uSfThrowWave.value as THREE.Vector2;
    const turned = shader.uniforms.uSfThrowTurned as { value: number };
    const seen: number[] = [];
    const drawAt = (eyes: number[], things: unknown[], time: number) => {
      const picture = pictureOf(things, eyes);
      hook.setPicture(picture);
      const group = new THREE.Scene();
      const sheet = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial());
      sheet.userData = { standIn: true, part: 'room.water', unit: 'a unit', piece: null };
      group.add(sheet);
      const camera = new THREE.PerspectiveCamera();
      camera.position.set(eyes[0], eyes[1], eyes[2]);
      const renderer = { clippingPlanes: [], setRenderTarget: () => undefined, setClearColor: () => undefined, clear: () => undefined, render: () => { seen.push(turned.value); } };
      const ctx = { frame: { renderer }, camera, sceneTarget: { texture: null, depthTexture: null }, sample: { dither: 0 }, time, width: 64, height: 36, diagnostic: null, lightGroup: null, accumulate: () => undefined } as unknown as SampleContext;
      hook.drawSample(ctx, { group, camera, picture });
    };
    const time = 3;
    drawAt([mid[0], room.waterY + 1, mid[2]], [sheetAt('room.water', mid[0], room.waterY, mid[2])], time);
    // The mirror first, turned; then the picture, as it stands.
    expect(seen).toEqual([1, 0]);
    expect(turned.value).toBe(0);
    const lit = light.filter((l) => sum(l) > 0);
    expect(lit.length).toBeGreaterThanOrEqual(1);
    expect(at[0].y).toBe(room.waterY);
    expect(at[0].x).toBeGreaterThan(wet.bounds.min[0]);
    expect(at[0].x).toBeLessThan(wet.bounds.max[0]);
    expect(at[0].z).toBeGreaterThan(wet.bounds.min[2]);
    expect(at[0].z).toBeLessThan(wet.bounds.max[2]);
    expect(at[0].w).toBeCloseTo(w.roomThrowM * w.roomThrowM, 9);
    expect(wave.x).toBeCloseTo((2 * Math.PI) / w.roomThrowEveryM, 9);
    // The walls' share is the file's own.
    expect((shader.uniforms.uSfThrowWall as { value: number }).value).toBe(w.roomThrowWall01);
    const turns = w.underRippleTurnsPerS * time;
    expect(wave.y).toBeCloseTo(2 * Math.PI * (turns - Math.floor(turns)), 9);
    // The pool throws the file's share of what falls on it, and by far less than a shaft's own light.
    const thrownNow = sum(light[0]);
    const doubled = JSON.parse(JSON.stringify(lookFile));
    doubled.water.roomThrow01 = 2 * lookFile.water.roomThrow01;
    const other = makeLook({ config, layout, inventory: null, lookFile: doubled }, null);
    const otherModel = new THREE.Group().add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ name })));
    other.dressModel(null, otherModel);
    const otherShader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
    ((otherModel.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial).onBeforeCompile(otherShader as never, null as never);
    const eyes = [mid[0], room.waterY + 1, mid[2]];
    const picture = pictureOf([sheetAt('room.water', mid[0], room.waterY, mid[2])], eyes);
    other.setPicture(picture);
    const camera = new THREE.PerspectiveCamera();
    camera.position.set(eyes[0], eyes[1], eyes[2]);
    const group = new THREE.Scene();
    const quiet = { clippingPlanes: [], setRenderTarget: () => undefined, setClearColor: () => undefined, clear: () => undefined, render: () => undefined };
    other.drawSample({ frame: { renderer: quiet }, camera, sceneTarget: { texture: null, depthTexture: null }, sample: { dither: 0 }, time, width: 64, height: 36, diagnostic: null, lightGroup: null, accumulate: () => undefined } as unknown as SampleContext, { group, camera, picture });
    expect(sum((otherShader.uniforms.uSfThrowLight.value as THREE.Vector3[])[0])).toBeCloseTo(2 * thrownNow, 6);
    // A dry room: nothing is thrown, and nothing is drawn turned.
    seen.length = 0;
    drawAt(middle(dryRoom), [], time);
    expect(seen).toEqual([0]);
    for (const l of light) expect(sum(l)).toBe(0);
    // And in the room with water once its water is gone from the picture: none either.
    drawAt([mid[0], room.waterY + 1, mid[2]], [sheetAt('room.water', mid[0], room.waterY, mid[2])], time);
    expect(light.some((l) => sum(l) > 0)).toBe(true);
    seen.length = 0;
    drawAt([mid[0], room.waterY + 1, mid[2]], [], time);
    expect(seen).toEqual([0]);
    for (const l of light) expect(sum(l)).toBe(0);
    // Under the open sky no room's water throws its light up: the page puts every pool out before the outside is drawn (its own line, read as text: the outside's own draw wants a drawer this file has none of).
    const page = readFileSync(resolve(root, 'src/world/index.ts'), 'utf8');
    const sky = page.indexOf('// Under the open sky no room\'s water throws its light up.');
    expect(sky).toBeGreaterThan(0);
    expect(page.slice(sky, page.indexOf('outside.drawSample(ctx)', sky))).toContain('setThrown(outside.thrown, [], look.water.roomThrowM, look.water.roomThrowEveryM, 0);');
  });

  it('takes the water\'s colour: three shares of the look file, each from 0 to 1 and one over 0, warm in the file (the water is brown); the pool\'s light is the shaft\'s times the share times the colour, and the page hands the file\'s colour on', () => {
    const tint = w.roomThrowTint;
    expect(tint).toEqual(lookFile.water.roomThrowTint);
    expect(typeof lookFile.water.roomThrowTintNote).toBe('string');
    expect(tint).toHaveLength(3);
    // The light comes up out of brown water: the most of the red is left, less of the green, least of the blue; and it is a colour, not a second share: its largest part is whole.
    expect(tint[0]).toBeGreaterThan(tint[1]);
    expect(tint[1]).toBeGreaterThan(tint[2]);
    expect(tint[2]).toBeGreaterThan(0);
    expect(Math.max(...tint)).toBe(1);
    const bent = (value: unknown) => {
      const file = JSON.parse(JSON.stringify(lookFile));
      file.water.roomThrowTint = value;
      return () => readLook(file, config.look.lightGroups, ids);
    };
    expect(bent([1, -0.1, 0.5])).toThrow(/roomThrowTint/);
    expect(bent([1, 1.1, 0.5])).toThrow(/roomThrowTint/);
    expect(bent([0, 0, 0])).toThrow(/roomThrowTint/);
    expect(bent([1, 0.5])).toThrow();
    expect(bent([1, 1, 1])).not.toThrow();
    expect(bent([0, 0, 1])).not.toThrow();
    const gone = JSON.parse(JSON.stringify(lookFile));
    delete gone.water.roomThrowTint;
    expect(() => readLook(gone, config.look.lightGroups, ids)).toThrow(/roomThrowTint/);
    const noNote = JSON.parse(JSON.stringify(lookFile));
    delete noNote.water.roomThrowTintNote;
    expect(() => readLook(noNote, config.look.lightGroups, ids)).toThrow(/roomThrowTintNote/);
    // The pool: the shaft's light times the share, part by part times the colour; without a colour, the shaft's own.
    expect(thrownPoolsOf([down], room, 0.25, 2, [1, 0.5, 0.2])[0].light).toEqual([1, 0.25, 0.05]);
    expect(thrownPoolsOf([down], room, 0.25, 2, [1, 1, 1])).toEqual(thrownPoolsOf([down], room, 0.25, 2));
    expect(thrownPoolsOf([down], room, 0.25, 2, [0, 0, 1])[0].light).toEqual([0, 0, 0.25]);
    // The page: the same room drawn with the file's colour and with none: each part of the thrown light is the uncoloured one times the file's share of it.
    const thrownBy = (file: unknown): THREE.Vector3 => {
      const hook = makeLook({ config, layout, inventory: null, lookFile: file }, null);
      const model = new THREE.Group().add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ name: surfaceNames(look)[0] })));
      hook.dressModel(null, model);
      const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
      ((model.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial).onBeforeCompile(shader as never, null as never);
      const eyes = [mid[0], room.waterY + 1, mid[2]];
      const picture = pictureOf([sheetAt('room.water', mid[0], room.waterY, mid[2])], eyes);
      hook.setPicture(picture);
      const camera = new THREE.PerspectiveCamera();
      camera.position.set(eyes[0], eyes[1], eyes[2]);
      const group = new THREE.Scene();
      const sheet = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial());
      sheet.userData = { standIn: true, part: 'room.water', unit: 'a unit', piece: null };
      group.add(sheet);
      const quiet = { clippingPlanes: [], setRenderTarget: () => undefined, setClearColor: () => undefined, clear: () => undefined, render: () => undefined };
      hook.drawSample({ frame: { renderer: quiet }, camera, sceneTarget: { texture: null, depthTexture: null }, sample: { dither: 0 }, time: 3, width: 64, height: 36, diagnostic: null, lightGroup: null, accumulate: () => undefined } as unknown as SampleContext, { group, camera, picture });
      return (shader.uniforms.uSfThrowLight.value as THREE.Vector3[])[0].clone();
    };
    const plain = JSON.parse(JSON.stringify(lookFile));
    plain.water.roomThrowTint = [1, 1, 1];
    const white = thrownBy(plain);
    const coloured = thrownBy(lookFile);
    expect(white.x + white.y + white.z).toBeGreaterThan(0);
    expect(coloured.x).toBeCloseTo(white.x * tint[0], 9);
    expect(coloured.y).toBeCloseTo(white.y * tint[1], 9);
    expect(coloured.z).toBeCloseTo(white.z * tint[2], 9);
  });
});
