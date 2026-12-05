// A room of the inside that stands open to the sky (`inside.openSkyByArea` of the look file; src/world/look.ts,
// index.ts, air.ts, inside.ts): the row is read with its ranges, the sky's dome stands over that room and over
// no other and is in the clean picture alone, the room's air holds the row's mist and the sky's share, and its
// shaft has the row's width. Nothing here draws: the pictures are held by the stills beside the heart's picture.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import type { SampleContext } from '../../src/core/renderer.ts';
import { InsideAir, floorsOf, openAirOf } from '../../src/world/air.ts';
import { areaAt, areasOf, makeLook, openSkiesOf } from '../../src/world/index.ts';
import { shaftsOf } from '../../src/world/inside.ts';
import { marchStepsOf, readLook } from '../../src/world/look.ts';
import { LIGHT_VIEW } from '../../src/world/outside.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { seed: number; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { sun: { on_arrival: { direction_to_sun: [number, number, number] } }; areas: { id: string | number }[] };
const areaIds = layout.areas.map((a) => String(a.id));
const groups = config.look.lightGroups;
const [sun, , openings] = groups;
type Raw = { inside: { openSkyByArea: Record<string, Record<string, unknown>> } } & Record<string, unknown>;
const raw = () => read(config.look.file) as Raw;
const look = readLook(raw(), groups, areaIds);
const areas = areasOf(layout);
const rows = look.inside.openSkyByArea;
const openIds = Object.keys(rows);
const open = areas.find((a) => a.id === openIds[0])!;
const closed = areas.find((a) => !a.outside && !openIds.includes(a.id) && areaAt(areas, [0, 1, 2].map((i) => (a.bounds.min[i] + a.bounds.max[i]) / 2))?.id === a.id)!;
const toSun = layout.sun.on_arrival.direction_to_sun;
/** A place inside the open room that is in no other area: found by code from the layout. */
const within = (() => {
  for (let i = 1; i < 40; i += 1) for (let j = 1; j < 40; j += 1) {
    const p = [open.bounds.min[0] + (open.bounds.max[0] - open.bounds.min[0]) * i / 40, (open.bounds.min[1] + open.bounds.max[1]) / 2, open.bounds.min[2] + (open.bounds.max[2] - open.bounds.min[2]) * j / 40];
    if (areaAt(areas, p)?.id === open.id) return p;
  }
  throw new Error('no place of the open room is its own');
})();
const eyesAt = (p: number[]) => ({ things: [], eyes: { p: p as [number, number, number], q: [0, 0, 0, 1] as [number, number, number, number] } });

describe('a room that stands open to the sky', () => {
  it('is read from the look file by its area\'s id, each number in its range', () => {
    expect(openIds.length).toBeGreaterThan(0);
    for (const id of openIds) {
      expect(areaIds).toContain(id);
      expect(areas.find((a) => a.id === id)!.outside).toBe(false);
      const row = rows[id];
      const file = raw().inside.openSkyByArea[id];
      expect(row.horizonColour).toEqual(file.horizonColour);
      expect(row.zenithColour).toEqual(file.zenithColour);
      for (const key of ['zenithAtUp01', 'strength', 'sunGlow01', 'mistTimes', 'mistSky01', 'shaftHalfWidthM'] as const) expect(row[key]).toBe(file[key]);
    }
  });

  it('fails loudly on a row for an area the layout does not have, on a number out of its range and on a number without its note', () => {
    const none = raw();
    none.inside.openSkyByArea['no such area'] = none.inside.openSkyByArea[openIds[0]];
    expect(() => readLook(none, groups, areaIds)).toThrow(/openSkyByArea.*no such area/);
    for (const [key, bad] of [['zenithAtUp01', 0], ['strength', -1], ['sunGlow01', 1.5], ['mistTimes', -1], ['mistSky01', 1.5], ['shaftHalfWidthM', 0]] as const) {
      const out = raw();
      out.inside.openSkyByArea[openIds[0]][key] = bad;
      expect(() => readLook(out, groups, areaIds), key).toThrow(/out of its range/);
    }
    const bare = raw();
    delete bare.inside.openSkyByArea[openIds[0]].mistTimesNote;
    expect(() => readLook(bare, groups, areaIds)).toThrow(/mistTimesNote/);
  });

  it('has the sky\'s dome over it and over no other room: the row\'s colours at its strength, the outside\'s sun and its glow at the row\'s share', () => {
    const domes = openSkiesOf(look, areas, toSun, sun);
    expect([...domes.keys()].sort()).toEqual([...openIds].sort());
    const row = rows[open.id];
    const dome = domes.get(open.id) as THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>;
    const u = dome.material.uniforms;
    expect(u.uHorizon.value.toArray()).toEqual(row.horizonColour.map((c) => c * row.strength));
    expect(u.uZenith.value.toArray()).toEqual(row.zenithColour.map((c) => c * row.strength));
    expect(u.uZenithAt.value).toBe(row.zenithAtUp01);
    expect(u.uSunColor.value.toArray()).toEqual([...look.lightGroups[sun].colour]);
    const length = Math.hypot(...toSun);
    u.uSunDir.value.toArray().forEach((c: number, i: number) => expect(c).toBeCloseTo(toSun[i] / length, 6));
    (u.uGlow.value as THREE.Vector3[]).forEach((lobe, i) => {
      expect(lobe.x).toBeCloseTo(look.skySeen.sunGlow[2 * i] * row.sunGlow01, 9);
      expect(lobe.y).toBe(look.skySeen.sunGlow[2 * i + 1]);
    });
    // It stands at the middle of its area, from the area's lowest height up, is seen from within and writes no depth.
    expect(dome.position.toArray()).toEqual([(open.bounds.min[0] + open.bounds.max[0]) / 2, open.bounds.min[1], (open.bounds.min[2] + open.bounds.max[2]) / 2]);
    expect(dome.geometry.parameters.radius).toBe(look.skySeen.domeRadiusM);
    expect(dome.material.side).toBe(THREE.BackSide);
    expect(dome.material.depthWrite).toBe(false);
  });

  it('fails loudly on a row for an area of the outside', () => {
    const outsideArea = areas.find((a) => a.outside)!;
    const wrong = { ...look, inside: { ...look.inside, openSkyByArea: { [outsideArea.id]: rows[open.id] } } };
    expect(() => openSkiesOf(wrong, areas, toSun, sun)).toThrow(/of the outside/);
  });

  it('lays the dome into the clean picture of that room alone, and takes it out again', () => {
    const drawn = (at: number[], diagnostic: string | null) => {
      const hook = makeLook({ config, layout, inventory: null, lookFile: raw() }, null);
      hook.setPicture(eyesAt(at));
      const group = new THREE.Scene();
      const seen: string[] = [];
      const renderer = { setRenderTarget: () => undefined, setClearColor: () => undefined, clear: () => undefined, render: (g: THREE.Object3D) => seen.push(...g.children.map((c) => c.name)) };
      const camera = new THREE.PerspectiveCamera();
      const ctx = { frame: { renderer }, camera, sceneTarget: { texture: null, depthTexture: null }, sample: { dither: 0 }, time: 0, width: 4, height: 2, diagnostic, lightGroup: null, accumulate: () => undefined } as unknown as SampleContext;
      hook.drawSample(ctx, { group, camera, picture: eyesAt(at) });
      return { seen, left: group.children.length };
    };
    const name = `the sky over the area ${open.id}`;
    const inTheRoom = drawn(within, null);
    expect(inTheRoom.seen).toContain(name);
    expect(inTheRoom.left).toBe(0);
    expect(drawn(within, LIGHT_VIEW).seen).not.toContain(name);
    const middle = [0, 1, 2].map((i) => (closed.bounds.min[i] + closed.bounds.max[i]) / 2);
    expect(drawn(middle, null).seen.some((n) => n.startsWith('the sky over'))).toBe(false);
  });

  it('holds the row\'s mist in its air and sends on the row\'s share of the sky\'s light; a room without a row keeps the common mist and takes none', () => {
    const row = rows[open.id];
    const by = row.strength * row.mistSky01;
    expect(openAirOf(look, open.id)).toEqual({ mistTimes: row.mistTimes, sky: row.horizonColour.map((c) => c * by) });
    expect(openAirOf(look, closed.id)).toEqual({ mistTimes: 1, sky: [0, 0, 0] });
    const air = (l: typeof look) => new InsideAir({ look: l, seed: config.seed, shafts: [], floors: floorsOf(layout), noise: new THREE.Data3DTexture(new Uint8Array(1), 1, 1, 1), openings, steps: marchStepsOf(l.fog) });
    const camera = new THREE.PerspectiveCamera();
    const ctx = { camera, sceneTarget: { texture: null, depthTexture: null }, sample: { dither: 0 }, time: 0, width: 4, height: 2 } as unknown as SampleContext;
    const uniforms = (l: typeof look, id: string, box: { min: readonly number[]; max: readonly number[] }) => air(l).passOf(id, { min: [box.min[0], box.min[1], box.min[2]], max: [box.max[0], box.max[1], box.max[2]] }, ctx).uniforms;
    const plain = { ...look, inside: { ...look.inside, openSkyByArea: {} } };
    const withRow = uniforms(look, open.id, open.bounds);
    const without = uniforms(plain, open.id, open.bounds);
    expect(withRow.uMist.value.x).toBeCloseTo(look.inside.mistPerM * row.mistTimes, 12);
    expect(withRow.uMist.value.y).toBeCloseTo(look.inside.lowMistPerM * row.mistTimes, 12);
    expect(without.uMist.value.x).toBe(look.inside.mistPerM);
    const more = withRow.uAmbient.value.clone().sub(without.uAmbient.value).toArray() as number[];
    more.forEach((c, i) => expect(c).toBeCloseTo(row.horizonColour[i] * by, 9));
    // The common room is not touched by the row.
    expect(uniforms(look, closed.id, closed.bounds).uMist.value.x).toBe(look.inside.mistPerM);
  });

  it('gives its shaft the row\'s width, and the common width where no row stands', () => {
    const row = rows[open.id];
    const mine = shaftsOf(layout, look.inside).filter((s) => s.area === open.id && !s.opening);
    expect(mine.length).toBeGreaterThan(0);
    for (const s of mine) expect(s.halfWidthM).toBe(row.shaftHalfWidthM);
    const plain = shaftsOf(layout, { ...look.inside, openSkyByArea: {} }).filter((s) => s.area === open.id && !s.opening);
    for (const s of plain) expect(s.halfWidthM).toBe(look.inside.shaftHalfWidthM);
    expect(row.shaftHalfWidthM).not.toBe(look.inside.shaftHalfWidthM);
  });

  it('lays its shaft on the middle of its own floor, so that the room\'s own light carries the view when the carried light is at rest', () => {
    // The lead's note n2650 of Dec 4, 2026, 8:52 PM MT: at the heart's first sight the walker's lantern stays at rest.
    const floors = floorsOf(layout);
    for (const id of openIds) {
      const room = areas.find((a) => a.id === id)!;
      const middle = [(room.bounds.min[0] + room.bounds.max[0]) / 2, floors[id], (room.bounds.min[2] + room.bounds.max[2]) / 2];
      expect(typeof middle[1]).toBe('number');
      const mine = shaftsOf(layout, look.inside).filter((s) => s.area === id && !s.opening);
      expect(mine.length).toBeGreaterThan(0);
      for (const s of mine) {
        expect(s.along[1]).toBeLessThan(0);
        const to = middle.map((c, i) => c - s.through[i]);
        const run = to[0] * s.along[0] + to[1] * s.along[1] + to[2] * s.along[2];
        const off = Math.hypot(...to.map((c, i) => c - s.along[i] * run));
        expect(run).toBeGreaterThan(0);
        expect(off).toBeLessThanOrEqual(s.halfWidthM);
      }
    }
  });
});
