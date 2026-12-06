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
import { InsideAir, airFrag, beamOf, beamShareAt, floorsOf, openAirOf } from '../../src/world/air.ts';
import { areaAt, areasOf, makeLook, openSkiesOf } from '../../src/world/index.ts';
import { InsideLook, cutOf, shaftsOf, splitShareAt } from '../../src/world/inside.ts';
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
    const plain = shaftsOf(layout, { ...look.inside, openSkyByArea: {}, shaftSplitByFire: Object.fromEntries(Object.entries(look.inside.shaftSplitByFire).filter(([name]) => !mine.some((m) => m.name === name))) }).filter((s) => s.area === open.id && !s.opening);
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

  it('cuts its light into rays by gaps that follow one another across the light\'s own way, on the surfaces and in the air alike, and keeps one round cone where no row stands (`inside.shaftSplitByFire`; beside S12: gold rays cut by the tree\'s crown)', () => {
    const n = look.inside;
    const dot = (a: readonly number[], b: readonly number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const mine = shaftsOf(layout, n).filter((s) => s.area === open.id && !s.opening);
    const beam = mine.find((s) => s.split)!;
    expect(beam, 'a shaft of the open room with a row of gaps').toBeDefined();
    const row = n.shaftSplitByFire[beam.name];
    const split = beam.split!;
    // The gaps lie across the light: the way across has length 1 and no part along the light; it is the row's own
    // way with the part along the light left out.
    expect(Math.hypot(...split.across)).toBeCloseTo(1, 12);
    expect(dot(split.across, beam.along)).toBeCloseTo(0, 12);
    const rowAcross = row.across.map((c) => c / Math.hypot(...row.across));
    const part = dot(rowAcross, beam.along);
    const lying = rowAcross.map((c, i) => c - beam.along[i] * part);
    for (let i = 0; i < 3; i += 1) expect(split.across[i]).toBeCloseTo(lying[i] / Math.hypot(...lying), 12);
    expect([split.everyM, split.passM, split.softM, split.wanderM, split.wanderEveryM]).toEqual([row.everyM, row.passM, row.softM, row.wanderM, row.wanderEveryM]);
    // Several rays stand side by side in the shaft's width with dark between them, the middle of the light in a gap,
    // and less of the light passes than is held back or as much.
    const steps = 4000;
    let passed = 0;
    let rays = 0;
    let inGap = false;
    for (let k = 0; k <= steps; k += 1) {
      const share = splitShareAt(split, (k / steps - 0.5) * 2 * beam.halfWidthM);
      passed += share / (steps + 1);
      if (share >= 0.5 && !inGap) rays += 1;
      inGap = share >= 0.5;
    }
    expect(rays).toBeGreaterThanOrEqual(4);
    expect(rays).toBeLessThanOrEqual(12);
    expect(passed).toBeGreaterThan(0.15);
    expect(passed).toBeLessThanOrEqual(0.5);
    expect(splitShareAt(split, 0)).toBe(1);
    expect(split.wanderM).toBeLessThan(split.everyM / 2);
    // On the surfaces: the cone's lamp is laid through a sheet of those gaps; the cone is as wide as with no row.
    const cut = cutOf(beam, n.shaftEdgeSoftM, n.shaftSoft01, n.shaftCutCells)!;
    expect(cut).not.toBeNull();
    expect(cut.angle).toBe(Math.atan2(beam.halfWidthM, beam.fromM));
    expect(cut.cells).toBe(n.shaftCutCells);
    expect(cut.share.length).toBe(cut.cells * cut.cells);
    const from = beam.through.map((c, i) => c - beam.along[i] * beam.fromM);
    const frame = new THREE.Matrix4().lookAt(new THREE.Vector3(from[0], from[1], from[2]), new THREE.Vector3(from[0] + beam.along[0], from[1] + beam.along[1], from[2] + beam.along[2]), new THREE.Vector3(0, 1, 0));
    const right = new THREE.Vector3().setFromMatrixColumn(frame, 0).toArray();
    const up = new THREE.Vector3().setFromMatrixColumn(frame, 1).toArray();
    const ahead = new THREE.Vector3().setFromMatrixColumn(frame, 2).negate().toArray();
    const spread = Math.tan(cut.angle);
    // Each cell holds the gaps' share where its ray passes the light's own place in the layout.
    for (const [fi, fj] of [[0.01, 0.02], [0.07, 0.8], [0.5, 0.5], [0.99, 0.02], [0.35, 0.16], [0.79, 0.52], [0.21, 0.93]]) {
      const i = Math.floor(fi * cut.cells);
      const j = Math.floor(fj * cut.cells);
      const u = ((i + 0.5) / cut.cells * 2 - 1) * spread;
      const v = ((j + 0.5) / cut.cells * 2 - 1) * spread;
      const ray = [0, 1, 2].map((k) => ahead[k] + right[k] * u + up[k] * v);
      expect(cut.share[j * cut.cells + i], `cell ${i}, ${j}`).toBe(Math.round(splitShareAt(split, dot(ray, split.across) * beam.fromM / dot(ray, beam.along)) * 255));
    }
    let lit = 0;
    let dark = 0;
    for (const b of cut.share) {
      if (b === 255) lit += 1;
      if (b === 0) dark += 1;
    }
    // A ray's whole-lit middle is the gap less its soft rim: narrow, and there.
    expect(lit).toBeGreaterThan(cut.share.length * 0.03);
    expect(dark).toBeGreaterThan(cut.share.length * 0.2);
    // The lamp of that shaft wears the sheet; with an empty table the shaft has no gaps, no cut and no sheet.
    const whole = shaftsOf(layout, { ...n, shaftSplitByFire: {} }).find((s) => s.name === beam.name)!;
    expect(whole.split).toBeUndefined();
    expect(cutOf(whole, n.shaftEdgeSoftM, n.shaftSoft01, n.shaftCutCells)).toBeNull();
    const lampOf = (l: typeof look) => new InsideLook({ look: l, layout, openings }).cones.find((c) => c.name === beam.name)!;
    const sheet = lampOf(look).map as THREE.DataTexture;
    expect(sheet).not.toBeNull();
    expect(sheet.image.width).toBe(cut.cells);
    expect(Array.from(sheet.image.data as Uint8Array).filter((_, k) => k % 4 === 0)).toEqual(Array.from(cut.share));
    expect(lampOf(look).angle).toBe(cut.angle);
    expect(lampOf({ ...look, inside: { ...n, shaftSplitByFire: {} } }).map).toBeNull();
    // In the air: the same gaps at every depth of the light, spreading with it from its place.
    const b = beamOf(beam, n.shaftSoft01);
    expect(b.face).toBeNull();
    expect(b.throughM).toBe(beam.fromM);
    expect(b.split).toEqual(split);
    expect(beamOf(whole, n.shaftSoft01).split).toBeNull();
    const at = (aheadM: number, acrossM: number) => [0, 1, 2].map((i) => b.from[i] + beam.along[i] * aheadM + split.across[i] * acrossM) as [number, number, number];
    const softM = n.shaftEdgeSoftM;
    expect(beamShareAt(b, at(beam.fromM, 0), softM)).toBe(1);
    let shutAt: number | null = null;
    for (let a = 0; a < split.everyM && shutAt === null; a += split.everyM / 200) if (splitShareAt(split, a) === 0) shutAt = a;
    expect(shutAt, 'a place between two gaps').not.toBeNull();
    expect(beamShareAt(b, at(beam.fromM, shutAt!), softM)).toBe(0);
    expect(beamShareAt(beamOf(whole, n.shaftSoft01), at(beam.fromM, shutAt!), softM)).toBe(1);
    for (const a of [-0.45, -0.21, 0.07, 0.3, 0.52].map((f) => f * beam.halfWidthM)) {
      for (const aheadM of [beam.fromM - 2, beam.fromM, beam.fromM + 3]) {
        expect(beamShareAt(b, at(aheadM, a * aheadM / beam.fromM), softM), `${a} m across, ${aheadM} m ahead`).toBeCloseTo(splitShareAt(split, a), 9);
      }
    }
    // The card works the same lines out, and is handed the length to the light's place as the second number of the
    // cone's two (the first, under 0, says it is a cone).
    const text = airFrag(24, 1);
    expect(text).toContain('float rim = t * t * (3.0 - 2.0 * t);');
    expect(text).toContain('if (split.w <= 0.0 || rim <= 0.0) return rim;');
    expect(text).toContain('float over = dot(ray, split.xyz) * halfSize.y / dot(ray, along);');
    expect(text).toContain('float so = (over + gap.z * sin(6.283185307179586 * over / gap.w)) / split.w;');
    expect(text).toContain('float go = clamp((gap.x * 0.5 - abs(fract(so + 0.5) - 0.5) * split.w) / gap.y + 0.5, 0.0, 1.0);');
    expect(text).toContain('return rim * go * go * (3.0 - 2.0 * go);');
    const air = new InsideAir({ look, seed: config.seed, shafts: mine, floors: floorsOf(layout), noise: new THREE.Data3DTexture(new Uint8Array(1), 1, 1, 1), openings, steps: marchStepsOf(look.fog) });
    const camera = new THREE.PerspectiveCamera();
    const ctx = { camera, sceneTarget: { texture: null, depthTexture: null }, sample: { dither: 0 }, time: 0, width: 4, height: 2 } as unknown as SampleContext;
    const box = { min: [open.bounds.min[0], open.bounds.min[1], open.bounds.min[2]] as [number, number, number], max: [open.bounds.max[0], open.bounds.max[1], open.bounds.max[2]] as [number, number, number] };
    const u = air.passOf(open.id, box, ctx).uniforms;
    const k = mine.indexOf(beam);
    expect(u.uHalf.value[k].toArray()).toEqual([-1, beam.fromM]);
    expect(u.uSplit.value[k].toArray()).toEqual([...split.across, split.everyM]);
    expect(u.uGap.value[k].toArray()).toEqual([split.passM, split.softM, split.wanderM, split.wanderEveryM]);
    // The specks that drift in that light take the same gaps.
    const clouds = air.dustOf(open.id, box, { ...ctx, diagnostic: null } as unknown as SampleContext).children as THREE.Points[];
    const own = clouds.map((c) => (c.material as THREE.ShaderMaterial).uniforms).filter((m) => m.uSplit.value.w === split.everyM);
    expect(own.length).toBeGreaterThan(0);
    for (const m of own) {
      expect(m.uHalf.value.toArray()).toEqual([-1, beam.fromM]);
      expect(m.uSplit.value.toArray()).toEqual([...split.across, split.everyM]);
      expect(m.uGap.value.toArray()).toEqual([split.passM, split.softM, split.wanderM, split.wanderEveryM]);
    }
    // A room that is not open to the sky has no light to cut where its shaft lies in no opening: refused aloud.
    expect(() => shaftsOf(layout, { ...n, openSkyByArea: {} })).toThrow(/lies in no opening/);
    expect(() => shaftsOf(layout, { ...n, shaftSplitByFire: { ...n.shaftSplitByFire, [beam.name]: { ...row, across: [beam.along[0], beam.along[1], beam.along[2]] } } })).toThrow(/runs along the light/);
  });
});
