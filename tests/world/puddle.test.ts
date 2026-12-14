// Shallow water that stands on a room's floor (the heart's puddle before its altar) and the look file's block for
// it (`water.puddle`): what the reader takes and refuses, which water of the world wears the block and which does
// not, and what the pool hands its sheets either way. Added Dec 13, 2026 (the lead's order of the heart's pool in
// the deputy's note n4821; the deputy's yes to the block in note n4824). No picture is drawn here.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { drawAll, gatherDrawings } from '../../src/capture/world.ts';
import { readRawConfig } from '../../src/core/config-facts.ts';
import type { WorldPicture } from '../../src/core/standins.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeState, makeWorld } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { areasOf } from '../../src/world/index.ts';
import { readLook } from '../../src/world/look.ts';
import { RoomWater, puddleOf, puddlePlanOf, risenOf, roomSheetsOf, wetRoomOf, type WetRoom } from '../../src/world/pool.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; engine: { standInRoundSidesCount: number }; views: Record<string, { state?: { preset?: string; tick?: number } }> };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number; solids?: { name: string; kind: string; centre: number[]; size: number[] }[] }[] };
const lookFile = read(config.look.file) as { water: Record<string, unknown> & { puddle: Record<string, unknown> } };
const lookOf = (file: unknown) => readLook(file, config.look.lightGroups, layout.areas.map((a) => String(a.id)));
const look = lookOf(lookFile);
const withPuddle = (puddle: Record<string, unknown>) => ({ ...lookFile, water: { ...lookFile.water, puddle } });
const { puddle: _left, ...waterWithout } = lookFile.water;
const lookWithout = lookOf({ ...lookFile, water: waterWithout });
const areas = areasOf(layout);
const sides = config.engine.standInRoundSidesCount;
const nearM = look.water.mirrorKeepUnderM;
const sources = readWalkSources(root);
const world = makeWorld(sources, gatherSystems());
const drawings = gatherDrawings();
const heart = areas.find((a) => a.id === '8')!;
const KEYS = ['mostDepthM', 'mirrorFloor01', 'mirrorPower', 'bedTint', 'silt01', 'siltColour', 'dampM', 'damp01', 'rippleSlope', 'sunShine01', 'sunSharp', 'rimM', 'rimEveryM', 'rimSoftM', 'leafCellM', 'leafSeed', 'leafShare01', 'leafLengthM', 'leafSmall01', 'leafWidth01', 'leafColour', 'leafShade01'] as const;

/** The world's whole picture at a preset's first tick. */
function worldAt(preset: string): WorldPicture {
  const state = makeState(world, sources.config.seed, preset);
  return { things: drawAll(drawings, state.slots, state.tick, world), eyes: { p: [0, 0, 0], q: [0, 0, 0, 1] } } as unknown as WorldPicture;
}

/** Every number a sheet of the pool is handed, by its uniform's name: textures and the picture's own facts left out. */
function numbersOf(water: RoomWater): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [name, u] of Object.entries(water.over.uniforms)) {
    const v = (u as { value: unknown }).value;
    const flat = (x: unknown): unknown => (typeof x === 'number' ? x : x instanceof THREE.Vector2 || x instanceof THREE.Vector3 || x instanceof THREE.Vector4 ? x.toArray() : Array.isArray(x) ? x.map(flat) : undefined);
    const got = flat(v);
    if (got !== undefined && !(Array.isArray(got) && got.some((g) => g === undefined))) out[name] = got;
  }
  return out;
}

/** The uniforms of the pool that the block alone sets. */
const PUDDLE_ONLY = ['uPuddle', 'uPuddleSun', 'uPuddleBed', 'uPuddleSilt', 'uPuddleDamp', 'uPuddlePlan', 'uPuddleRim', 'uPuddleLeaf', 'uPuddleLeafSize', 'uPuddleLeafTone'];

describe('the look file\'s block for shallow water on a room\'s floor', () => {
  it('is read whole, each number with its note, and each note names itself a starting number and an ESTIMATE; without the block the look reads null and every other number of the water the same', () => {
    const p = look.water.puddle!;
    const raw = lookFile.water.puddle;
    expect(p).not.toBeNull();
    for (const key of KEYS) {
      expect(p[key], key).toEqual(raw[key]);
      const note = raw[`${key}Note`];
      expect(typeof note, `${key}Note`).toBe('string');
      expect(String(note).toLowerCase(), `${key}Note`).toContain('the build\'s starting number');
      expect(String(note), `${key}Note`).toContain('ESTIMATE');
    }
    // The block holds no number the reader does not take.
    expect(Object.keys(raw).filter((k) => k !== 'note' && !k.endsWith('Note')).sort()).toEqual([...KEYS].sort());
    expect(lookWithout.water.puddle).toBeNull();
    const { puddle: _a, ...withIt } = look.water;
    const { puddle: _b, ...withoutIt } = lookWithout.water;
    expect(withoutIt).toEqual(withIt);
  });

  it('is refused by the reader where a number of it cannot be drawn: no depth, a share over the whole or under nothing, a seed that is no whole number, a leaf longer than its cell, no length to a wander or a rim, a number without its note', () => {
    const raw = lookFile.water.puddle;
    for (const bad of [{ mostDepthM: 0 }, { mirrorFloor01: 1.5 }, { mirrorPower: 0 }, { silt01: -0.1 }, { silt01: 1.1 }, { damp01: 2 }, { dampM: -0.1 }, { leafSeed: 1.5 }, { leafSeed: -1 }, { leafLengthM: (raw.leafCellM as number) * 1.01 }, { leafCellM: 0 }, { leafWidth01: 0 }, { leafShare01: 1.2 }, { rimEveryM: 0 }, { rimSoftM: 0 }, { rimM: -0.01 }, { sunSharp: 0 }, { sunShine01: -1 }]) {
      expect(() => lookOf(withPuddle({ ...raw, ...bad })), JSON.stringify(bad)).toThrow();
    }
    const { siltColourNote: _note, ...noNote } = raw;
    expect(() => lookOf(withPuddle(noNote))).toThrow();
  });
});

describe('the water that wears the block', () => {
  const p = look.water.puddle!;
  const room = (waterY: number, bedY: number | null): WetRoom => ({ bounds: heart.bounds, waterY, bedY });

  it('is water that has not risen, over a bed that is known, no deeper than the block\'s depth: not risen water, not water without a bed, not water at or under its bed, not deeper water, and no water where the file has no block', () => {
    expect(puddleOf(look.water, false, room(-0.99, -1))).toBe(p);
    expect(puddleOf(look.water, false, room(-1 + p.mostDepthM, -1))).toBe(p);
    expect(puddleOf(look.water, true, room(-0.99, -1))).toBeNull();
    expect(puddleOf(look.water, false, room(-0.99, null))).toBeNull();
    expect(puddleOf(look.water, false, null)).toBeNull();
    expect(puddleOf(look.water, false, room(-1, -1))).toBeNull();
    expect(puddleOf(look.water, false, room(-1.01, -1))).toBeNull();
    expect(puddleOf(look.water, false, room(-1 + p.mostDepthM + 0.001, -1))).toBeNull();
    expect(puddleOf(look.water, false, room(0, -1))).toBeNull();
    expect(puddleOf(lookWithout.water, false, room(-0.99, -1))).toBeNull();
    expect(puddleOf({ puddle: null }, false, room(-0.99, -1))).toBeNull();
  });

  it('in the world as it is built is the heart\'s puddle and no other water: at every view\'s state the heart\'s water wears the block unless it is risen water, and wherever an area\'s water wears it (the heart; the escape\'s area, whose plan holds the heart\'s) that water is the one sheet of the part heart.puddle-in-front-of-the-altar', () => {
    const presets = new Set<string>();
    for (const view of Object.values(config.views)) if (typeof view.state?.preset === 'string') presets.add(view.state.preset);
    expect([...presets]).toEqual(expect.arrayContaining(['heart', 'flooded', 'sideroom', 'roots', 'logrun']));
    let worn = 0;
    for (const preset of presets) {
      const picture = worldAt(preset);
      for (const area of areas) {
        const pool = wetRoomOf(picture, sides, area, nearM);
        if (!pool) continue;
        const name = `${preset}, area ${area.id}`;
        const risen = risenOf(picture, sides, pool, area, areas, nearM);
        const is = puddleOf(look.water, risen, pool) !== null;
        if (area.id === '8') expect(is, name).toBe(!risen);
        if (!is) continue;
        worn += 1;
        expect(roomSheetsOf(picture, sides, pool, nearM).parts, name).toEqual(['heart.puddle-in-front-of-the-altar']);
        expect(pool.waterY, name).toBeCloseTo(-0.99, 6);
      }
    }
    expect(worn).toBeGreaterThan(0);
  });

  it('is the layout\'s own row, unmoved: the puddle before the altar stands a hundredth of a metre over the chamber\'s floor, 2.3 m by 0.6 m at z -43.9, and the pool\'s plan of it is that row\'s', () => {
    const row = layout.areas.find((a) => String(a.id) === '8')!.solids!.find((s) => s.name === 'Puddle in front of the altar')!;
    expect(row.kind).toBe('water');
    expect(row.centre).toEqual([0.05, -1.0, -43.9]);
    expect(row.size).toEqual([2.3, 0.02, 0.6]);
    const picture = worldAt('heart');
    const pool = wetRoomOf(picture, sides, heart, nearM)!;
    expect(pool.waterY).toBeCloseTo(-0.99, 6);
    expect(pool.bedY).toBeCloseTo(-1, 6);
    expect(pool.waterY - pool.bedY!).toBeLessThanOrEqual(p.mostDepthM);
    const { triangles, parts } = roomSheetsOf(picture, sides, pool, nearM);
    expect(parts).toEqual(['heart.puddle-in-front-of-the-altar']);
    const plan = puddlePlanOf(triangles);
    expect(plan[0]).toBeCloseTo(0.05, 4);
    expect(plan[1]).toBeCloseTo(-43.9, 4);
    expect(plan[2]).toBeCloseTo(1.15, 4);
    expect(plan[3]).toBeCloseTo(0.3, 4);
    // The rim and the damp round it are drawn inside that plan: neither reaches further in than the plan's shorter half.
    expect(p.rimM + p.rimSoftM).toBeLessThan(Math.min(plan[2], plan[3]));
  });

  it('has a plan that is the box of its triangles, and no plan where it has none', () => {
    expect(puddlePlanOf([1, 0, 2, 3, 0, 2, 3, 0, 6, 1, 0, 2, 3, 0, 6, 1, 0, 6])).toEqual([2, 4, 1, 2]);
    expect(puddlePlanOf([])).toEqual([0, 0, 0, 0]);
  });
});

describe('the pool\'s sheets, by shallow water', () => {
  const p = look.water.puddle!;
  const shallow: WetRoom = { bounds: heart.bounds, waterY: -0.99, bedY: -1 };
  const deep: WetRoom = { bounds: heart.bounds, waterY: 0, bedY: -1 };
  const fresh = numbersOf(new RoomWater(look, sides, 2));

  it('hand every water that is not such water the numbers it had: a pool that was never told, one told of deeper water, one of risen water over the same bed, and one whose look file has no block', () => {
    expect((fresh.uPuddle as number[])[0]).toBe(0);
    const told = new RoomWater(look, sides, 2);
    told.wear(false, deep);
    expect(numbersOf(told)).toEqual(fresh);
    const without = new RoomWater(lookWithout, sides, 2);
    expect(numbersOf(without)).toEqual(fresh);
    without.wear(false, shallow);
    expect(numbersOf(without)).toEqual(fresh);
    const risen = new RoomWater(look, sides, 2);
    risen.wear(true, shallow);
    expect((numbersOf(risen).uPuddle as number[])[0]).toBe(0);
    // A pool that wore the block and took it off: the block's own numbers are read by no line while its first is 0, and every other number stands as it stood.
    const worn = new RoomWater(look, sides, 2);
    worn.wear(false, shallow);
    expect((numbersOf(worn).uPuddle as number[])[0]).toBe(1);
    worn.wear(false, deep);
    const after = numbersOf(worn);
    expect((after.uPuddle as number[])[0]).toBe(0);
    for (const [name, value] of Object.entries(fresh)) if (!PUDDLE_ONLY.includes(name)) expect(after[name], name).toEqual(value);
  });

  it('hand shallow water the block: its mirror, its bed and silt, its damp, its sun, its rim and its leaves, and the block\'s ripple in place of the room\'s; every number the block does not name stands as it stood, and all three sheets read the same numbers', () => {
    const water = new RoomWater(look, sides, 2);
    water.wear(false, shallow);
    const n = numbersOf(water);
    expect(n.uPuddle).toEqual([1, p.mirrorFloor01, p.mirrorPower, p.silt01]);
    expect(n.uPuddleSun).toEqual([p.sunShine01, p.sunSharp]);
    for (const [got, want] of [[n.uPuddleBed, p.bedTint], [n.uPuddleSilt, p.siltColour], [n.uPuddleLeafTone, p.leafColour]] as const) (got as number[]).forEach((v, i) => expect(v).toBeCloseTo(want[i], 6));
    expect(n.uPuddleDamp).toEqual([p.dampM, p.damp01]);
    expect((n.uPuddleRim as number[])[0]).toBe(p.rimM);
    expect((n.uPuddleRim as number[])[1]).toBeCloseTo((2 * Math.PI) / p.rimEveryM, 9);
    expect((n.uPuddleRim as number[])[2]).toBe(p.rimSoftM);
    expect(n.uPuddleLeaf).toEqual([1 / p.leafCellM, p.leafCellM, p.leafShare01, p.leafSeed]);
    expect(n.uPuddleLeafSize).toEqual([p.leafLengthM, p.leafWidth01, p.leafSmall01, p.leafShade01]);
    expect((n.uTop as number[])[0]).toBe(p.rippleSlope);
    expect((n.uTop as number[])[1]).toBe((fresh.uTop as number[])[1]);
    for (const [name, value] of Object.entries(fresh)) if (!PUDDLE_ONLY.includes(name) && name !== 'uTop') expect(n[name], name).toEqual(value);
    for (const name of PUDDLE_ONLY) {
      expect(water.under.uniforms[name], name).toBe(water.over.uniforms[name]);
      expect(water.below.uniforms[name], name).toBe(water.over.uniforms[name]);
    }
  });

  it('read the block in no line that other water reaches: every line of the sheets that names a number of the block but declares it stands under the test of shallow water', () => {
    const water = new RoomWater(look, sides, 2);
    for (const material of [water.over, water.under, water.below]) {
      const lines = material.fragmentShader.split('\n');
      let depth = 0;
      let gate = -1;
      let named = 0;
      for (const line of lines) {
        const code = line.split('//')[0];
        const opens = (code.match(/\{/g) ?? []).length;
        const closes = (code.match(/\}/g) ?? []).length;
        const tests = /if \(uPuddle\.x > 0\.5\)/.test(code);
        const names = /uPuddle|puddleHash\(/.test(code) && !/^\s*uniform /.test(code) && !/^uvec3 puddleHash/.test(code);
        if (names) {
          named += 1;
          expect(tests || gate >= 0, line.trim()).toBe(true);
        }
        if (tests && opens > closes && gate < 0) gate = depth;
        depth += opens - closes;
        if (gate >= 0 && depth <= gate) gate = -1;
      }
      if (material === water.over) expect(named).toBeGreaterThan(8);
    }
  });
});
