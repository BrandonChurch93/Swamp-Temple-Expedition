// The low mist of one room (src/world/air.ts, `inside.lowMistTimesByArea` of the look file): the common low mist,
// densest at the floor, is taken times the room's own number, in the mist's pass and in the glow a wet surface
// mirrors. The hall of roots holds less of it than the common share: the light of its high holes glows at the
// holes and does not stand as a pool on the paving (beside S07). A room with no row keeps the common low mist.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import type { SampleContext } from '../../src/core/renderer.ts';
import { InsideAir, floorsOf, openAirOf, roomMistOf } from '../../src/world/air.ts';
import { areasOf } from '../../src/world/index.ts';
import { marchStepsOf, readLook } from '../../src/world/look.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { seed: number; views: Record<string, { unit: string }>; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number; unit: string }[] };
const areaIds = layout.areas.map((a) => String(a.id));
const groups = config.look.lightGroups;
const [, , openings] = groups;
type Raw = { inside: { lowMistTimesByArea: Record<string, unknown> } & Record<string, unknown> } & Record<string, unknown>;
const raw = () => read(config.look.file) as Raw;
const look = readLook(raw(), groups, areaIds);
const table = raw().inside.lowMistTimesByArea;
const ids = Object.keys(look.inside.lowMistTimesByArea);
const hall = String(layout.areas.find((a) => a.unit === config.views['roots.test'].unit)!.id);
const withTable = (rows: Record<string, unknown>) => { const file = raw(); file.inside.lowMistTimesByArea = { note: table.note, ...rows }; return file; };

describe('the low mist of one room', () => {
  it('is a table of the look file with its note; each row is a room of the layout with a number of 0 or more and its own note', () => {
    expect(typeof table.note).toBe('string');
    expect(ids.length).toBeGreaterThan(0);
    expect(ids.sort()).toEqual(Object.keys(table).filter((k) => k !== 'note').sort());
    for (const id of ids) {
      const row = table[id] as { times: number; timesNote: string };
      expect(areaIds, id).toContain(id);
      expect(row.timesNote.startsWith('The build\'s starting number'), id).toBe(true);
      expect(look.inside.lowMistTimesByArea[id], id).toBe(row.times);
      expect(row.times, id).toBeGreaterThanOrEqual(0);
    }
  });

  it('thins the low mist of the hall of roots, whose light falls from high holes, and leaves it some; the thin mist all through stays the common one', () => {
    const n = look.inside;
    const own = n.lowMistTimesByArea[hall];
    expect(own, 'the hall of roots').toBeDefined();
    expect(own).toBeGreaterThan(0);
    expect(own).toBeLessThanOrEqual(0.5);
    const open = openAirOf(look, hall);
    const [thin, low, heightM] = roomMistOf(look, hall);
    expect(thin).toBeCloseTo(n.mistPerM * open.mistTimes, 12);
    expect(low).toBeCloseTo(n.lowMistPerM * open.mistTimes * own, 12);
    expect(low).toBeLessThan(n.lowMistPerM * open.mistTimes);
    expect(heightM).toBe(n.lowMistHeightM);
  });

  it('leaves a room with no row the common low mist, times its open air\'s own number, and an empty table changes nothing', () => {
    const n = look.inside;
    const bare = areaIds.filter((id) => !ids.includes(id));
    expect(bare.length).toBeGreaterThan(0);
    for (const id of bare) {
      const open = openAirOf(look, id);
      expect(roomMistOf(look, id), id).toEqual([n.mistPerM * open.mistTimes, n.lowMistPerM * open.mistTimes, n.lowMistHeightM]);
    }
    const none = readLook(withTable({}), groups, areaIds);
    expect(none.inside.lowMistTimesByArea).toEqual({});
    for (const id of areaIds) {
      const open = openAirOf(none, id);
      expect(roomMistOf(none, id), id).toEqual([n.mistPerM * open.mistTimes, n.lowMistPerM * open.mistTimes, n.lowMistHeightM]);
    }
  });

  it('reaches the mist\'s pass and the glow a wet surface mirrors: both hold the room\'s own low mist', () => {
    const room = areasOf(layout as never).find((a) => String(a.id) === hall)!;
    const air = new InsideAir({ look, seed: config.seed, shafts: [], floors: floorsOf(layout as never), noise: new THREE.Data3DTexture(new Uint8Array(1), 1, 1, 1), openings, steps: marchStepsOf(look.fog) });
    const camera = new THREE.PerspectiveCamera();
    const ctx = { camera, sceneTarget: { texture: null, depthTexture: null }, sample: { dither: 0 }, time: 0, width: 4, height: 2 } as unknown as SampleContext;
    const want = roomMistOf(look, hall);
    const glow = air.glowOf(room.id, room.bounds, 1).mist;
    expect([glow[0], glow[1], glow[2]]).toEqual([...want]);
    const mist = air.passOf(room.id, room.bounds, ctx).uniforms.uMist.value as THREE.Vector4;
    expect(mist.x).toBeCloseTo(want[0], 6);
    expect(mist.y).toBeCloseTo(want[1], 6);
    expect(mist.z).toBeCloseTo(want[2], 6);
    expect(mist.w).toBe(glow[3]);
    expect(mist.y).toBeLessThan(look.inside.lowMistPerM);
  });

  it('refuses a row for an area the layout does not carry, a number under 0 and a row without its number', () => {
    expect(() => readLook(withTable({ 'no such area': { times: 1, timesNote: 'a row of the test' } }), groups, areaIds)).toThrow(/lowMistTimesByArea/);
    expect(() => readLook(withTable({ [hall]: { times: -0.1, timesNote: 'a row of the test' } }), groups, areaIds)).toThrow(/lowMistTimesByArea/);
    expect(() => readLook(withTable({ [hall]: { timesNote: 'a row of the test' } }), groups, areaIds)).toThrow();
    expect(readLook(withTable({ [hall]: { times: 0, timesNote: 'a row of the test' } }), groups, areaIds).inside.lowMistTimesByArea[hall]).toBe(0);
  });
});
