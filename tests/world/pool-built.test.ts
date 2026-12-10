// A built sheet of water (src/core/draw.ts, `BuiltWater`) in a room that holds water: the room's readers in
// src/world/pool.ts read it where they read a stand-in sheet of the same shape and place, and give the same.
// These are the cases of ./pool.test.ts for a room's sheets, for a room's water and for a sample of the room,
// each again with a built sheet. Nothing here draws, and nothing here says how the water looks.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { builtWaterOf, faultsOf, standInsOf, waterSheetsOf, type StandIn } from '../../src/core/draw.ts';
import type { SampleContext } from '../../src/core/renderer.ts';
import type { WorldPicture } from '../../src/core/standins.ts';
import { areaAt, areasOf, makeLook } from '../../src/world/index.ts';
import { LIGHT_VIEW } from '../../src/world/outside.ts';
import { readLook } from '../../src/world/look.ts';
import { RoomWater, roomSheetsOf, wetRoomOf } from '../../src/world/pool.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; engine: { standInRoundSidesCount: number }; units: Record<string, unknown> };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number; fog_end_m?: number; water_level_y?: number; bed_y?: number; bounds: { min: number[]; max: number[] } }[] };
const lookFile = read(config.look.file);
const look = readLook(lookFile, config.look.lightGroups, layout.areas.map((a) => String(a.id)));
const sides = config.engine.standInRoundSidesCount;
const w = look.water;
const near = w.mirrorKeepUnderM;
const areas = areasOf(layout);
const middle = (a: { bounds: { min: readonly number[]; max: readonly number[] } }) => [0, 1, 2].map((i) => (a.bounds.min[i] + a.bounds.max[i]) / 2);
// The rooms of the layout that hold water, found here apart from the code under test: no fog, a water line and a bed.
const wetRooms = layout.areas.filter((a) => typeof a.fog_end_m !== 'number' && typeof a.water_level_y === 'number' && typeof a.bed_y === 'number');
const wet = wetRooms[0];
const room = { bounds: wet.bounds, waterY: wet.water_level_y!, bedY: wet.bed_y! };
const wetArea = areas.find((a) => a.id === String(wet.id))!;
const dryRoom = areas.find((a) => !a.outside && a.waterY === null && areaAt(areas, middle(a))?.id === a.id)!;
const NO_TURN: [number, number, number, number] = [0, 0, 0, 1];
const unit = Object.keys(config.units)[0];
const mid = middle(wet);
const half = Math.min(wet.bounds.max[0] - wet.bounds.min[0], wet.bounds.max[2] - wet.bounds.min[2]) / 4;
/** A sheet of water as a folder hands it while its part is a stand-in: an outline about a place, at a height. */
const sheetAt = (part: string, x: number, y: number, z: number, depthM: number | null = null, span = half): StandIn => ({ is: 'standin', part, unit, standIn: true, shape: { kind: 'water', outline: [[-span, -span], [span, -span], [span, span], [-span, span]], depthM }, pose: { p: [x, y, z], q: NO_TURN } });
/** The same sheet as a folder hands it once it is built: the engine's own kind, made by the engine's own function. */
const builtAt = (part: string, x: number, y: number, z: number, depthM: number | null = null, span = half) => builtWaterOf(sheetAt(part, x, y, z, depthM, span));
const boxAt = (part: string): StandIn => ({ is: 'standin', part, unit, standIn: true, shape: { kind: 'box', size: [1, 1, 1] }, pose: { p: [mid[0], mid[1], mid[2]], q: NO_TURN } });
const pictureOf = (things: unknown[], eyes: number[]): WorldPicture => ({ things, eyes: { p: eyes, q: NO_TURN } }) as unknown as WorldPicture;
const overWater = [mid[0], room.waterY + 1, mid[2]];
const underWater = [mid[0], (room.waterY + room.bedY) / 2, mid[2]];

describe('a built sheet of a room\'s water, as the room\'s readers find it', () => {
  it('is the engine\'s kind: no stand-in, no fault of the contract, a sheet of water of its list', () => {
    const built = builtAt('room.water', mid[0], room.waterY, mid[2]);
    expect(built.is).toBe('water');
    expect(built.standIn).toBe(false);
    expect(faultsOf([built], Object.keys(config.units))).toEqual([]);
    expect(standInsOf([built])).toEqual([]);
    expect(waterSheetsOf([built])).toEqual([built]);
    expect(wetRooms.length).toBeGreaterThan(0);
    expect(room.bedY).toBeLessThan(room.waterY);
  });

  it('is the room\'s where a stand-in sheet of the same shape and place is: the same triangles, the same part, and no other sheet', () => {
    const asStandIn = roomSheetsOf(pictureOf([sheetAt('room.water', mid[0], room.waterY, mid[2])], overWater), sides, room, near);
    expect(asStandIn.parts).toEqual(['room.water']);
    expect(asStandIn.triangles.length).toBeGreaterThanOrEqual(18);
    const got = roomSheetsOf(pictureOf([builtAt('room.water', mid[0], room.waterY, mid[2])], overWater), sides, room, near);
    expect(got.parts).toEqual(['room.water']);
    expect(got.triangles).toEqual(asStandIn.triangles);
    for (let i = 0; i < got.triangles.length; i += 3) {
      expect(got.triangles[i + 1]).toBeCloseTo(room.waterY, 5);
      expect(Math.abs(got.triangles[i] - mid[0])).toBeLessThanOrEqual(half + 1e-5);
      expect(Math.abs(got.triangles[i + 2] - mid[2])).toBeLessThanOrEqual(half + 1e-5);
    }
    // A built sheet at another height, and one that lies outside the room's box, are not the room's.
    const high = builtAt('high.water', mid[0], room.waterY + 2 * near, mid[2]);
    const away = builtAt('away.water', wet.bounds.max[0] + 4 * half, room.waterY, mid[2]);
    expect(roomSheetsOf(pictureOf([high, away], overWater), sides, room, near)).toEqual({ triangles: new Float32Array(0), parts: [] });
    const both = roomSheetsOf(pictureOf([high, builtAt('room.water', mid[0], room.waterY, mid[2]), away], overWater), sides, room, near);
    expect(both.parts).toEqual(['room.water']);
    expect(both.triangles).toEqual(asStandIn.triangles);
    // A built sheet of one part beside a stand-in sheet of another: both are the room's, in the order of the list.
    const two = roomSheetsOf(pictureOf([builtAt('built.water', mid[0], room.waterY, mid[2]), sheetAt('grey.water', mid[0], room.waterY, mid[2])], overWater), sides, room, near);
    expect(two.parts).toEqual(['built.water', 'grey.water']);
    expect(two.triangles.length).toBe(2 * asStandIn.triangles.length);
  });

  it('names no part that holds anything else: a part with a box beside its built sheet keeps the drawer\'s own drawing', () => {
    const got = roomSheetsOf(pictureOf([builtAt('mixed', mid[0], room.waterY, mid[2]), boxAt('mixed'), builtAt('room.water', mid[0], room.waterY, mid[2])], overWater), sides, room, near);
    expect(got.parts).toEqual(['room.water']);
    // And a part whose one sheet is the room's and whose other, built too, lies away: the drawer's own drawing is kept.
    const split = roomSheetsOf(pictureOf([builtAt('split', mid[0], room.waterY, mid[2]), builtAt('split', wet.bounds.max[0] + 4 * half, room.waterY, mid[2])], overWater), sides, room, near);
    expect(split.parts).toEqual([]);
  });

  it('makes the room wet as a stand-in sheet does: the room\'s own line and bed where it stands there; risen water by the highest sheet; a dry room by the sheet that stands in it; none where it only reaches in', () => {
    const want = { bounds: wetArea.bounds, waterY: room.waterY, bedY: room.bedY };
    expect(wetRoomOf(pictureOf([sheetAt('room.water', mid[0], room.waterY, mid[2])], overWater), sides, wetArea, near)).toEqual(want);
    const inRoom = builtAt('room.water', mid[0], room.waterY, mid[2]);
    expect(wetRoomOf(pictureOf([inRoom], overWater), sides, wetArea, near)).toEqual(want);
    // Water that has risen over the room's own, built: the higher sheet holds, whichever comes first, over a built sheet and over a stand-in.
    const riseM = 8 * near;
    const deepM = riseM + (room.waterY - room.bedY);
    const risen = builtAt('rising.water', mid[0], room.waterY + riseM, mid[2], deepM);
    for (const things of [[inRoom, risen], [risen, inRoom], [sheetAt('room.water', mid[0], room.waterY, mid[2]), risen]]) {
      const got = wetRoomOf(pictureOf(things, overWater), sides, wetArea, near)!;
      expect(got).not.toBeNull();
      expect(got.bounds).toEqual(wetArea.bounds);
      expect(got.waterY).toBeCloseTo(room.waterY + riseM, 6);
      expect(got.bedY).toBeCloseTo(room.bedY, 6);
      expect(roomSheetsOf(pictureOf(things, overWater), sides, got, near).parts).toEqual(['rising.water']);
    }
    // A room the layout gives no water: the built sheet that stands in it now is its water, its bed the sheet's own depth under it.
    const dryMid = middle(dryRoom);
    const span = Math.min(dryRoom.bounds.max[0] - dryRoom.bounds.min[0], dryRoom.bounds.max[2] - dryRoom.bounds.min[2]) / 4;
    const floor = dryRoom.floorY as number;
    expect(typeof floor).toBe('number');
    const y = floor + (dryRoom.bounds.max[1] - floor) / 4;
    const shallow = (y - floor) / 2;
    expect(dryRoom.waterY).toBeNull();
    const flood = wetRoomOf(pictureOf([builtAt('rising.water', dryMid[0], y, dryMid[2], shallow, span)], dryMid), sides, dryRoom, near)!;
    expect(flood).not.toBeNull();
    expect(flood.waterY).toBeCloseTo(y, 6);
    expect(flood.bedY).toBeCloseTo(y - shallow, 6);
    expect(flood).toEqual(wetRoomOf(pictureOf([sheetAt('rising.water', dryMid[0], y, dryMid[2], shallow, span)], dryMid), sides, dryRoom, near));
    // A built sheet that lies over a part of the room alone makes no room wet, as a stand-in sheet makes none; one beside the room, none.
    const long = Math.max(dryRoom.bounds.max[0] - dryRoom.bounds.min[0], dryRoom.bounds.max[2] - dryRoom.bounds.min[2]);
    const wide = dryRoom.bounds.max[0] - dryRoom.bounds.min[0];
    const part = builtAt('next.water', dryMid[0] + long + wide / 4, y, dryMid[2], shallow, long);
    expect(wetRoomOf(pictureOf([part], dryMid), sides, dryRoom, near)).toBeNull();
    // But in a room that holds water at that very height it is one water with the room's, as a stand-in sheet is; at another height it is not.
    expect(roomSheetsOf(pictureOf([part], dryMid), sides, { bounds: dryRoom.bounds, waterY: y, bedY: floor }, near).parts).toEqual(['next.water']);
    expect(roomSheetsOf(pictureOf([part], dryMid), sides, { bounds: dryRoom.bounds, waterY: y + 2 * near, bedY: floor }, near).parts).toEqual([]);
    expect(wetRoomOf(pictureOf([builtAt('away.water', dryRoom.bounds.max[0] + wide, y, dryMid[2], shallow, span)], dryMid), sides, dryRoom, near)).toBeNull();
    // Water that has not come over the floor is no water of the room, built or not.
    expect(wetRoomOf(pictureOf([builtAt('rising.water', dryMid[0], floor, dryMid[2], 1, span)], dryMid), sides, dryRoom, near)).toBeNull();
  });

  it('is taken anew when the built sheet of a tick\'s picture is another: a sheet that has gone from the room leaves no water to draw', () => {
    const water = new RoomWater(look, sides, 2);
    expect(water.set(pictureOf([builtAt('room.water', mid[0], room.waterY, mid[2])], overWater), room)).toBe(true);
    // The next tick's built sheet lies outside the room: the room's sheets are read again and are none.
    expect(water.set(pictureOf([builtAt('room.water', wet.bounds.max[0] + 4 * half, room.waterY, mid[2])], overWater), room)).toBe(false);
    // And back, and then a picture with no sheet at all.
    expect(water.set(pictureOf([builtAt('room.water', mid[0], room.waterY, mid[2])], overWater), room)).toBe(true);
    expect(water.set(pictureOf([], overWater), room)).toBe(false);
  });
});

describe('a sample of a room whose water is a built sheet', () => {
  const part = 'room.water';
  /**
   * The drawer's group for a tick: its flat shape of the built sheet, marked as the drawer marks it (no stand-in,
   * water: src/core/standins.ts), a box, and a thing of the same part that is built and is no water (a model's mesh).
   */
  const scene = (byHand: boolean) => {
    const group = new THREE.Scene();
    group.matrixAutoUpdate = !byHand;
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial());
    sheet.userData = { standIn: false, water: true, part, unit, piece: null };
    const box = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
    box.userData = { standIn: true, part: 'a box', unit, piece: null };
    const model = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
    model.userData = { standIn: false, part, unit, piece: null };
    group.add(sheet, box, model);
    return { group, sheet, box, model };
  };
  interface Seen { turned: number; lift: number; planes: number; keeps: number | null; sheet: boolean; box: boolean; model: boolean; water: boolean; lid: boolean; target: unknown }
  const draw = (eyes: number[], diagnostic: string | null, things: unknown[], fail = false, byHand = false) => {
    const hook = makeLook({ config, layout, inventory: null, lookFile }, null);
    const picture = pictureOf(things, eyes);
    hook.setPicture(picture);
    const { group, sheet, box, model } = scene(byHand);
    const before = [...group.children];
    const camera = new THREE.PerspectiveCamera();
    camera.position.set(eyes[0], eyes[1], eyes[2]);
    const seen: Seen[] = [];
    let target: unknown = 'none';
    const own: THREE.Plane[] = [];
    const renderer = {
      clippingPlanes: own,
      setRenderTarget: (t: unknown) => { target = t; }, setClearColor: () => undefined, clear: () => undefined,
      render: (s: THREE.Object3D) => {
        let water = false;
        let lid = false;
        s.traverse((o) => { if (o.name === 'the water of a room') water = true; if (o.name === 'the top of a room\'s water, from under it') lid = true; });
        const planes = renderer.clippingPlanes as THREE.Plane[];
        seen.push({ turned: s.matrixWorld.elements[5], lift: s.matrixWorld.elements[13], planes: planes.length, keeps: planes.length ? planes[0].constant : null, sheet: sheet.visible, box: box.visible, model: model.visible, water, lid, target });
        if (fail) throw new Error('the draw broke');
      },
    };
    const sceneTarget = { texture: null, depthTexture: null };
    const ctx = { frame: { renderer }, camera, sceneTarget, sample: { dither: 0 }, time: 0, width: 64, height: 36, diagnostic, lightGroup: null, accumulate: () => undefined } as unknown as SampleContext;
    let threw = false;
    try {
      hook.drawSample(ctx, { group, camera, picture });
    } catch (e) {
      if (!fail) throw e;
      threw = true;
    }
    const after = { children: group.children.length === before.length && group.children.every((c, i) => c === before[i]), matrix: group.matrix.equals(new THREE.Matrix4()), world: group.matrixWorld.equals(new THREE.Matrix4()), auto: group.matrixAutoUpdate, sheet: sheet.visible, box: box.visible, model: model.visible, planes: renderer.clippingPlanes === own };
    return { seen, sceneTarget, after, threw };
  };
  const asItStood = { children: true, matrix: true, world: true, auto: true, sheet: true, box: true, model: true, planes: true };
  const things = [builtAt(part, mid[0], room.waterY, mid[2])];

  it('the eyes of these cases stand in the room that holds the water', () => {
    expect(areaAt(areas, overWater)?.id).toBe(String(wet.id));
    expect(areaAt(areas, underWater)?.id).toBe(String(wet.id));
  });

  it('is drawn twice for an eye over the water, as with a stand-in sheet: the room turned over into the mirror, then the room with the look\'s sheets where the drawer\'s flat shape lay; what else is built of the part stays; afterwards the group stands as it stood', () => {
    const { seen, sceneTarget, after } = draw(overWater, null, things);
    expect(seen).toHaveLength(2);
    expect(seen[0].turned).toBe(-1);
    expect(seen[0].lift).toBeCloseTo(2 * room.waterY, 9);
    expect(seen[0].planes).toBe(1);
    expect(seen[0].keeps).toBeCloseTo(room.waterY + w.mirrorKeepUnderM, 9);
    expect([seen[0].sheet, seen[0].box, seen[0].model, seen[0].water, seen[0].lid]).toEqual([false, true, true, false, false]);
    expect(seen[0].target).not.toBe(sceneTarget);
    const mirror = seen[0].target as THREE.WebGLRenderTarget;
    expect([mirror.width, mirror.height]).toEqual([Math.max(8, Math.round(64 * w.mirrorScale01)), Math.max(8, Math.round(36 * w.mirrorScale01))]);
    expect(seen[1]).toEqual({ turned: 1, lift: 0, planes: 0, keeps: null, sheet: false, box: true, model: true, water: true, lid: false, target: sceneTarget });
    expect(after).toEqual(asItStood);
  });

  it('stands as it stood also where the draw breaks', () => {
    const { after, threw } = draw(overWater, null, things, true);
    expect(threw).toBe(true);
    expect(after).toEqual(asItStood);
    const laid = draw(overWater, null, things, true, true);
    expect(laid.threw).toBe(true);
    expect(laid.after).toEqual({ ...asItStood, auto: false });
  });

  it('is drawn once for an eye under the surface, with no mirror: the water\'s top seen from below lies where the drawer\'s flat shape lay; in the view of the light the drawer\'s flat shape stays', () => {
    const got = draw(underWater, null, things);
    expect(got.seen.map(({ target: _target, ...rest }) => rest)).toEqual([{ turned: 1, lift: 0, planes: 0, keeps: null, sheet: false, box: true, model: true, water: false, lid: true }]);
    expect(got.seen[0].target).toBe(got.sceneTarget);
    expect(got.after).toEqual(asItStood);
    const light = draw(underWater, LIGHT_VIEW, things);
    expect(light.seen.map((s) => [s.sheet, s.water, s.lid])).toEqual([[true, false, false]]);
    expect(light.after).toEqual(asItStood);
  });

  it('is drawn once, with the drawer\'s flat shape as it stands, where the room has no built sheet to draw: no sheet in the picture, a part with a box beside its sheet, a dry room', () => {
    const plain = [{ turned: 1, lift: 0, planes: 0, keeps: null, sheet: true, box: true, model: true, water: false, lid: false }];
    const bare = (s: Seen[]) => s.map(({ target: _target, ...rest }) => rest);
    for (const got of [draw(overWater, null, []), draw(overWater, null, [builtAt(part, mid[0], room.waterY, mid[2]), boxAt(part)]), draw(middle(dryRoom), null, [builtAt(part, middle(dryRoom)[0], room.waterY, middle(dryRoom)[2])])]) {
      expect(bare(got.seen)).toEqual(plain);
      expect(got.after).toEqual(asItStood);
    }
  });
});
