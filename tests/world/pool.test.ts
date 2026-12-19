// The water that stands in a room (src/world/pool.ts): the room's own sheets are found in the tick's picture,
// the room is turned over at the water's line and drawn once into a mirror, the look's two sheets lie where the
// drawer's sheet lay for the sample, and afterwards the group stands as it stood. An eye under the surface, a
// room without water and the view of the light are drawn as before. Nothing here draws.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import type { SampleContext } from '../../src/core/renderer.ts';
import type { WorldPicture } from '../../src/core/standins.ts';
import { BEAM_SHARE, beamOf, beamShareAt } from '../../src/world/air.ts';
import { areaAt, areasOf, makeLook } from '../../src/world/index.ts';
import { InsideLook } from '../../src/world/inside.ts';
import { LIGHT_VIEW, standInTriangles, wakeSlots, type Wake } from '../../src/world/outside.ts';
import { readLook } from '../../src/world/look.ts';
import { RoomWater, beamOffAt, poolHue, poolThrough, roomSheetsOf, sheetInPlan, sheetReachesPlan, wetRoomOf } from '../../src/world/pool.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; engine: { standInRoundSidesCount: number } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number; fog_end_m?: number; water_level_y?: number; bed_y?: number; bounds: { min: number[]; max: number[] } }[] };
const lookFile = read(config.look.file);
const look = readLook(lookFile, config.look.lightGroups, layout.areas.map((a) => String(a.id)));
const sides = config.engine.standInRoundSidesCount;
const w = look.water;
const areas = areasOf(layout);
const middle = (a: { bounds: { min: readonly number[]; max: readonly number[] } }) => [0, 1, 2].map((i) => (a.bounds.min[i] + a.bounds.max[i]) / 2);
// The rooms of the layout that hold water, found here apart from the code under test: no fog, a water line and a bed.
const wetRooms = layout.areas.filter((a) => typeof a.fog_end_m !== 'number' && typeof a.water_level_y === 'number' && typeof a.bed_y === 'number');
const wet = wetRooms[0];
const room = { bounds: wet.bounds, waterY: wet.water_level_y!, bedY: wet.bed_y! };
const dryRoom = areas.find((a) => !a.outside && a.waterY === null && areaAt(areas, middle(a))?.id === a.id)!;
const NO_TURN: [number, number, number, number] = [0, 0, 0, 1];
const unit = 'a unit';
const mid = middle(wet);
const half = Math.min(wet.bounds.max[0] - wet.bounds.min[0], wet.bounds.max[2] - wet.bounds.min[2]) / 4;
/** A sheet of water as a folder hands it: an outline about a place, at a height. */
const sheetAt = (part: string, x: number, y: number, z: number) => ({ is: 'standin' as const, part, unit, standIn: true as const, shape: { kind: 'water' as const, outline: [[-half, -half], [half, -half], [half, half], [-half, half]] as [number, number][], depthM: null }, pose: { p: [x, y, z] as [number, number, number], q: NO_TURN } });
const boxAt = (part: string) => ({ is: 'standin' as const, part, unit, standIn: true as const, shape: { kind: 'box' as const, size: [1, 1, 1] as [number, number, number] }, pose: { p: [mid[0], mid[1], mid[2]] as [number, number, number], q: NO_TURN } });
const pictureOf = (things: unknown[], eyes: number[]): WorldPicture => ({ things, eyes: { p: eyes, q: NO_TURN } }) as unknown as WorldPicture;
const overWater = [mid[0], room.waterY + 1, mid[2]];
const underWater = [mid[0], (room.waterY + room.bedY) / 2, mid[2]];

describe('the sheets of a room\'s water', () => {
  it('the layout has a room that holds water, with its bed under its water', () => {
    expect(wetRooms.length).toBeGreaterThan(0);
    expect(room.bedY).toBeLessThan(room.waterY);
  });

  it('are the picture\'s sheets that lie in the room\'s box at the height of its water, and no other', () => {
    const inRoom = sheetAt('room.water', mid[0], room.waterY, mid[2]);
    const got = roomSheetsOf(pictureOf([inRoom], overWater), sides, room, w.mirrorKeepUnderM);
    expect(got.parts).toEqual(['room.water']);
    expect(got.triangles.length).toBeGreaterThanOrEqual(18);
    for (let i = 0; i < got.triangles.length; i += 3) {
      expect(got.triangles[i + 1]).toBeCloseTo(room.waterY, 5);
      expect(Math.abs(got.triangles[i] - mid[0])).toBeLessThanOrEqual(half + 1e-5);
      expect(Math.abs(got.triangles[i + 2] - mid[2])).toBeLessThanOrEqual(half + 1e-5);
    }
    // A sheet at another height, and one that lies outside the room's box, are not the room's.
    const high = sheetAt('high.water', mid[0], room.waterY + 2 * w.mirrorKeepUnderM, mid[2]);
    const away = sheetAt('away.water', wet.bounds.max[0] + 4 * half, room.waterY, mid[2]);
    expect(roomSheetsOf(pictureOf([high, away], overWater), sides, room, w.mirrorKeepUnderM)).toEqual({ triangles: new Float32Array(0), parts: [] });
    const both = roomSheetsOf(pictureOf([high, inRoom, away], overWater), sides, room, w.mirrorKeepUnderM);
    expect(both.parts).toEqual(['room.water']);
    expect(both.triangles).toEqual(got.triangles);
  });

  it('name no part that holds anything else: a part with a box beside its sheet keeps the drawer\'s own drawing', () => {
    const got = roomSheetsOf(pictureOf([sheetAt('mixed', mid[0], room.waterY, mid[2]), boxAt('mixed'), sheetAt('room.water', mid[0], room.waterY, mid[2])], overWater), sides, room, w.mirrorKeepUnderM);
    expect(got.parts).toEqual(['room.water']);
  });

  it('takes a room\'s water from the tick\'s picture: the room\'s own line and bed where its sheet stands there; where water rises in a room the highest sheet at its own height, with its bed the sheet\'s own depth under it and never under the room\'s floor; one sheet over many rooms is each room\'s; none where no sheet is the room\'s or the water has not come over its floor', () => {
    const near = w.mirrorKeepUnderM;
    const wetArea = areas.find((a) => a.id === String(wet.id))!;
    const inRoom = sheetAt('room.water', mid[0], room.waterY, mid[2]);
    expect(wetRoomOf(pictureOf([inRoom], overWater), sides, wetArea, near)).toEqual({ bounds: wetArea.bounds, waterY: room.waterY, bedY: room.bedY });
    // Water that has risen over the room's own: the higher sheet holds, whichever comes first in the picture.
    const riseM = 8 * near;
    const deepM = riseM + (room.waterY - room.bedY);
    const risen = { ...sheetAt('rising.water', mid[0], room.waterY + riseM, mid[2]), shape: { ...inRoom.shape, depthM: deepM } };
    for (const things of [[inRoom, risen], [risen, inRoom]]) {
      const got = wetRoomOf(pictureOf(things, overWater), sides, wetArea, near)!;
      expect(got.bounds).toEqual(wetArea.bounds);
      expect(got.waterY).toBeCloseTo(room.waterY + riseM, 6);
      expect(got.bedY).toBeCloseTo(room.bedY, 6);
      // The sheets the look draws are then the risen ones alone.
      expect(roomSheetsOf(pictureOf(things, overWater), sides, got, near).parts).toEqual(['rising.water']);
    }
    // A room the layout gives no water: the sheet that stands in it now is its water, its bed the sheet's own depth under it.
    const dryMid = middle(dryRoom);
    const span = Math.min(dryRoom.bounds.max[0] - dryRoom.bounds.min[0], dryRoom.bounds.max[2] - dryRoom.bounds.min[2]) / 4;
    const sized = (part: string, x: number, y: number, z: number, depthM: number | null, half = span) => ({ ...sheetAt(part, x, y, z), shape: { kind: 'water' as const, outline: [[-half, -half], [half, -half], [half, half], [-half, half]] as [number, number][], depthM } });
    const floor = dryRoom.floorY as number;
    expect(typeof floor).toBe('number');
    expect(floor).toBeGreaterThan(dryRoom.bounds.min[1]);
    const y = floor + (dryRoom.bounds.max[1] - floor) / 4;
    const shallow = (y - floor) / 2;
    expect(dryRoom.waterY).toBeNull();
    const flood = wetRoomOf(pictureOf([sized('rising.water', dryMid[0], y, dryMid[2], shallow)], dryMid), sides, dryRoom, near)!;
    expect(flood.waterY).toBeCloseTo(y, 6);
    expect(flood.bedY).toBeCloseTo(y - shallow, 6);
    // Never under the room's floor: water deeper than the room (it has risen through deeper rooms too), and water whose depth no folder knows, lie on the floor.
    expect(wetRoomOf(pictureOf([sized('rising.water', dryMid[0], y, dryMid[2], 4 * (y - floor))], dryMid), sides, dryRoom, near)!.bedY).toBe(floor);
    expect(wetRoomOf(pictureOf([sized('rising.water', dryMid[0], y, dryMid[2], null)], dryMid), sides, dryRoom, near)!.bedY).toBe(floor);
    expect(wetRoomOf(pictureOf([sized('rising.water', dryMid[0], y, dryMid[2], null)], dryMid), sides, { ...dryRoom, floorY: null }, near)!.bedY).toBeNull();
    // Water that has not come over the floor yet is no water of the room.
    const below = (floor + dryRoom.bounds.min[1]) / 2;
    expect(wetRoomOf(pictureOf([sized('rising.water', dryMid[0], below, dryMid[2], 1)], dryMid), sides, dryRoom, near)).toBeNull();
    expect(wetRoomOf(pictureOf([sized('rising.water', dryMid[0], floor, dryMid[2], 1)], dryMid), sides, dryRoom, near)).toBeNull();
    // One sheet over the whole room and more (water that has risen through many rooms): the room's, and the look draws it.
    const long = Math.max(dryRoom.bounds.max[0] - dryRoom.bounds.min[0], dryRoom.bounds.max[2] - dryRoom.bounds.min[2]);
    const over = sized('rising.water', dryMid[0] + long / 4, y, dryMid[2] - long / 4, 4 * (y - floor), long);
    const whole = wetRoomOf(pictureOf([over], dryMid), sides, dryRoom, near)!;
    expect(whole.waterY).toBeCloseTo(y, 6);
    expect(whole.bedY).toBe(floor);
    expect(sheetInPlan(standInTriangles(pictureOf([over], dryMid), sides).water, dryRoom.bounds, near)).toBe(true);
    const drawn = roomSheetsOf(pictureOf([over], dryMid), sides, whole, near);
    expect(drawn.parts).toEqual(['rising.water']);
    expect(drawn.triangles).toEqual(standInTriangles(pictureOf([over], dryMid), sides).water);
    // A sheet that lies over a part of the room alone (another room's water at a doorway) is not the room's: over one corner of the plan, and over two.
    const wide = dryRoom.bounds.max[0] - dryRoom.bounds.min[0];
    const deep = dryRoom.bounds.max[2] - dryRoom.bounds.min[2];
    for (const [dx, dz] of [[long + wide / 4, long + deep / 4], [long + wide / 4, 0], [0, long + deep / 4]]) {
      const part = sized('next.water', dryMid[0] + dx, y, dryMid[2] + dz, shallow, long);
      expect(sheetInPlan(standInTriangles(pictureOf([part], dryMid), sides).water, dryRoom.bounds, near), `${dx}, ${dz}`).toBe(false);
      expect(wetRoomOf(pictureOf([part], dryMid), sides, dryRoom, near), `${dx}, ${dz}`).toBeNull();
      // It makes no room wet; but in a room that holds water at that very height it is one water with the room's (the
      // water of a passage at the room's doorway) and wears the room's look, whole; at another height it does not.
      const tris = standInTriangles(pictureOf([part], dryMid), sides).water;
      expect(sheetReachesPlan(tris, dryRoom.bounds, near), `${dx}, ${dz}`).toBe(true);
      const reached = roomSheetsOf(pictureOf([part], dryMid), sides, { bounds: dryRoom.bounds, waterY: y, bedY: floor }, near);
      expect(reached.parts, `${dx}, ${dz}`).toEqual(['next.water']);
      expect(reached.triangles).toEqual(tris);
      expect(roomSheetsOf(pictureOf([part], dryMid), sides, { bounds: dryRoom.bounds, waterY: y + 2 * near, bedY: floor }, near).parts, `${dx}, ${dz}`).toEqual([]);
    }
    // A sheet that lies beside the room and only meets its wall (edge to edge, or within the small length of it) reaches into no plan.
    for (const gap of [0, -near / 2, near]) {
      const beside = sized('beside.water', dryRoom.bounds.max[0] + long + gap, y, dryMid[2], shallow, long);
      const tris = standInTriangles(pictureOf([beside], dryMid), sides).water;
      expect(sheetReachesPlan(tris, dryRoom.bounds, near), `${gap}`).toBe(false);
      expect(roomSheetsOf(pictureOf([beside], dryMid), sides, { bounds: dryRoom.bounds, waterY: y, bedY: floor }, near).parts, `${gap}`).toEqual([]);
    }
    // A triangle that passes a corner of the plan slantwise: the box round it holds ground of the plan, the triangle none.
    const [cx, cz] = [dryRoom.bounds.max[0], dryRoom.bounds.max[2]];
    expect(sheetReachesPlan([cx + wide, y, cz - deep / 4, cx - wide / 4, y, cz + deep, cx + wide, y, cz + deep], dryRoom.bounds, near)).toBe(false);
    expect(sheetReachesPlan([cx + wide, y, cz - deep, cx - wide, y, cz + deep, cx + wide, y, cz + deep], dryRoom.bounds, near)).toBe(false);
    expect(sheetReachesPlan([cx + wide, y, cz - deep, cx - wide, y, cz + deep, cx - wide / 4, y, cz - deep / 4], dryRoom.bounds, near)).toBe(true);
    // A sheet of two triangles whose second alone reaches in: every triangle is tried, not the first alone.
    expect(sheetReachesPlan([cx + 3 * wide, y, cz + 3 * deep, cx + 4 * wide, y, cz + 3 * deep, cx + 4 * wide, y, cz + 4 * deep, cx + wide, y, cz - deep, cx - wide, y, cz + deep, cx - wide / 4, y, cz - deep / 4], dryRoom.bounds, near)).toBe(true);
    expect(sheetReachesPlan([], dryRoom.bounds, near)).toBe(false);
    expect(sheetInPlan([], dryRoom.bounds, near)).toBe(false);
    // No sheet, a box alone, a sheet beside the room, one over its roof and one under its floor: no water.
    expect(wetRoomOf(pictureOf([], dryMid), sides, dryRoom, near)).toBeNull();
    expect(wetRoomOf(pictureOf([boxAt('a box')], dryMid), sides, dryRoom, near)).toBeNull();
    expect(wetRoomOf(pictureOf([sized('away.water', dryRoom.bounds.max[0] + wide, y, dryMid[2], shallow)], dryMid), sides, dryRoom, near)).toBeNull();
    expect(wetRoomOf(pictureOf([sized('high.water', dryMid[0], dryRoom.bounds.max[1] + 4 * near, dryMid[2], shallow)], dryMid), sides, dryRoom, near)).toBeNull();
    expect(wetRoomOf(pictureOf([sized('low.water', dryMid[0], dryRoom.bounds.min[1] - 4 * near, dryMid[2], shallow)], dryMid), sides, dryRoom, near)).toBeNull();
  });
});

describe('what the water lets through', () => {
  it('wears the water\'s own hue: its dark colour over its largest share, so that one share is whole', () => {
    const hue = poolHue(w.deepColour);
    expect(Math.max(...hue)).toBe(1);
    const most = Math.max(...w.deepColour);
    expect(hue).toEqual(w.deepColour.map((c) => c / most));
    expect(poolHue([0, 0, 0])).toEqual([1, 1, 1]);
  });

  it('at the room\'s own depth shows the bed through clear amber water: over a third of its red and under four fifths, less of the green, less again of the blue', () => {
    const depth = room.waterY - room.bedY;
    const [r, g, b] = poolThrough(w, depth);
    // Restated on Dec 6, 2026: this line held most of the red through (over a half), and at flooded.test beside S09
    // the bed then stood through the water as an orange tiled floor; the silt (roomSightM) then hid it whole.
    // Restated on Dec 7, 2026 (the deputy's note n3053, line 3: the water was an opaque brown sheet where S09's is
    // clear amber with the floor, roots and a plank seen through it): the bed is seen, in the water's own hue.
    expect(r).toBeGreaterThan(1 / 3);
    expect(r).toBeLessThan(0.8);
    // Restated on Dec 7, 2026 (the lead's word of 9:43 PM MT, by the deputy's mail of 9:46 PM MT): the eye over the water
    // has a sight of its own (`water.roomSightOverM`); the bounds on what comes through stand as they stood.
    expect(r).toBeCloseTo(Math.exp(-depth / w.roomSightOverM) * poolHue(w.deepColour)[0] ** (depth / w.roomSeeIntoM), 12);
    // The red is the hue's whole share, so the green says which length lays the hue: the room's own, not the swamp's.
    expect(g).toBeCloseTo(Math.exp(-depth / w.roomSightOverM) * poolHue(w.deepColour)[1] ** (depth / w.roomSeeIntoM), 12);
    expect(g).toBeLessThan(r);
    expect(b).toBeLessThan(0.7 * g);
    // A room's water is clearer than the swamp's: its hue is laid once over a longer way than the swamp's hand's depth,
    // and the eye sees down through its silt farther than the water is deep here, less far than through the swamp's murk.
    expect(w.roomSeeIntoM).toBeGreaterThan(2 * w.seeIntoM);
    expect(w.roomSeeIntoM).toBeLessThan(2 * depth);
    expect(w.roomSightM).toBeGreaterThan(depth);
    expect(w.roomSightM).toBeLessThan(w.murkSightM);
    // The eye over the water sees down through the silt farther than the water is deep here too, and less far than
    // the eye under the water's top sees along it.
    expect(w.roomSightOverM).toBeGreaterThan(depth);
    expect(w.roomSightOverM).toBeLessThan(w.roomSightM);
    // No water, nothing taken; deeper water, less through.
    expect(poolThrough(w, 0)).toEqual([1, 1, 1]);
    const deeper = poolThrough(w, 2 * depth);
    expect(deeper[0]).toBeLessThan(r);
    expect(deeper[1]).toBeLessThan(g);
    expect(deeper[2]).toBeLessThan(b);
  });

  it('gives the eye over a room\'s water a sight of its own (`water.roomSightOverM`, with its note): what comes through and the sheets\' fade follow it and not the sight of the eye under the water\'s top (`water.roomSightM`); the look file\'s reader refuses it at nought or without its note; and no file of the build but the pool\'s and the reader\'s names it, so no other water can move by it', () => {
    const depth = room.waterY - room.bedY;
    expect(typeof lookFile.water.roomSightOverM).toBe('number');
    expect(w.roomSightOverM).toBe(lookFile.water.roomSightOverM);
    expect(w.roomSightM).toBe(lookFile.water.roomSightM);
    expect(w.roomSightOverM).not.toBe(w.roomSightM);
    // Another sight for the eye under the water's top changes nothing for an eye over it.
    const otherUnder = { ...w, roomSightM: 2 * w.roomSightM };
    expect(poolThrough(otherUnder, depth)).toEqual(poolThrough(w, depth));
    // Another sight for the eye over it does: twice as far, and more of the bed comes through, by the sum itself.
    const otherOver = { ...w, roomSightOverM: 2 * w.roomSightOverM };
    expect(poolThrough(otherOver, depth)[0]).toBeCloseTo(Math.exp(-depth / (2 * w.roomSightOverM)), 12);
    expect(poolThrough(otherOver, depth)[0]).toBeGreaterThan(poolThrough(w, depth)[0]);
    // The sheets read the same number.
    const fadeOf = (water: typeof w) => (new RoomWater({ ...look, water }, sides, 2).over.uniforms.uSee.value as THREE.Vector4).y;
    expect(fadeOf(w)).toBeCloseTo(1 / w.roomSightOverM, 9);
    expect(fadeOf(otherUnder)).toBe(fadeOf(w));
    expect(fadeOf(otherOver)).toBeCloseTo(1 / (2 * w.roomSightOverM), 9);
    // The reader: a size over nought, with its note.
    const broken = (change: (water: Record<string, unknown>) => void) => {
      const o = read(config.look.file);
      change(o.water);
      return () => readLook(o, config.look.lightGroups, layout.areas.map((a) => String(a.id)));
    };
    expect(broken((water) => { water.roomSightOverM = 0; })).toThrow(/roomSightOverM/);
    expect(broken((water) => { water.roomSightOverM = -1; })).toThrow(/roomSightOverM/);
    expect(broken((water) => { delete water.roomSightOverM; })).toThrow(/roomSightOverM/);
    expect(broken((water) => { delete water.roomSightOverMNote; })).toThrow(/roomSightOverMNote/);
    expect(broken(() => {})).not.toThrow();
    // Read by the pool's code alone: of every file of the build under src/ that is no test, the reader and the pool
    // name the key and no other does: not the air (the eye under the water), not the swamp's water.
    const named: string[] = [];
    const walk = (folder: string) => {
      for (const e of readdirSync(resolve(root, folder), { withFileTypes: true })) {
        const path = `${folder}/${e.name}`;
        if (e.isDirectory()) walk(path);
        else if (/\.(ts|tsx|mjs|js|json)$/.test(e.name) && !/\.test\./.test(e.name) && readFileSync(resolve(root, path), 'utf8').includes('roomSightOverM')) named.push(path);
      }
    };
    walk('src');
    expect(named.sort()).toEqual(['src/world/look.ts', 'src/world/pool.ts']);
    const pool = readFileSync(resolve(root, 'src/world/pool.ts'), 'utf8');
    expect(pool.includes('water.roomSightM)')).toBe(false);
    expect(pool.includes('w.roomSightM,')).toBe(false);
  });

  it('is laid by two sheets with the look file\'s numbers: the first multiplies what stands under it and writes no depth, the second adds the mirror and writes it; both before every other thing that lets light through', () => {
    const water = new RoomWater(look, sides, 2);
    const [first, second] = water.sheets.children as THREE.Mesh[];
    expect(first.material).toBe(water.under);
    expect(second.material).toBe(water.over);
    expect([water.under.blending, water.under.blendSrc, water.under.blendDst, water.under.depthWrite]).toEqual([THREE.CustomBlending, THREE.ZeroFactor, THREE.SrcColorFactor, false]);
    expect([water.over.blending, water.over.blendSrc, water.over.blendDst, water.over.depthWrite]).toEqual([THREE.CustomBlending, THREE.OneFactor, THREE.OneFactor, true]);
    // Neither changes the picture's fourth share.
    for (const m of [water.under, water.over]) expect([m.blendSrcAlpha, m.blendDstAlpha]).toEqual([THREE.ZeroFactor, THREE.OneFactor]);
    expect(first.renderOrder).toBeLessThan(second.renderOrder);
    expect(second.renderOrder).toBeLessThan(0);
    expect([water.under.uniforms.uAdds.value, water.over.uniforms.uAdds.value]).toEqual([0, 1]);
    const u = water.over.uniforms;
    expect((u.uFresnel.value as THREE.Vector2).toArray()).toEqual([w.fresnelFloor01, w.fresnelPower]);
    expect((u.uHue.value as THREE.Vector3).toArray()).toEqual(poolHue(w.deepColour));
    expect((u.uDeep.value as THREE.Vector3).toArray()).toEqual([...w.roomSiltColour]);
    expect((u.uSee.value as THREE.Vector4).x).toBeCloseTo(1 / w.roomSeeIntoM, 9);
    expect((u.uSee.value as THREE.Vector4).y).toBeCloseTo(1 / w.roomSightOverM, 9);
    expect((u.uSee.value as THREE.Vector4).w).toBeCloseTo(1 - w.underWindowCos ** 2, 9);
    expect((u.uRipple.value as THREE.Vector4).x).toBe(w.rippleSlope);
    // The two sheets read the same numbers: one set of uniforms but for which of the two each is.
    for (const name of Object.keys(u)) if (name !== 'uAdds') expect(water.under.uniforms[name]).toBe(u[name]);
  });

  it('lets the mirror on a room\'s water waver by the top\'s own small ripples for an eye over it, by the look file\'s slope (`water.roomRippleSlope`; beside S09, whose water mirrors and ripples): the ripples an eye under the water sees, with a slope of their own; 0 leaves the long swells alone', () => {
    const water = new RoomWater(look, sides, 2);
    const u = water.over.uniforms;
    expect((u.uTop.value as THREE.Vector2).toArray()).toEqual([w.roomRippleSlope, w.roomRippleShiftM]);
    expect(w.roomRippleSlope).toBe(lookFile.water.roomRippleSlope);
    expect(lookFile.water.roomRippleSlopeNote).toContain('The build\'s starting number');
    // A slope that is seen and that leaves a mirror: steeper than the long swells, far gentler than what an eye under the water sees against the light.
    expect(w.roomRippleSlope).toBeGreaterThan(w.rippleSlope);
    expect(w.roomRippleSlope).toBeLessThan(w.underRippleSlope / 2);
    // The normal of the sheet is the long swells' and these ripples'; the ripples are the ones of the eye under the water (one length, one beat, one wander), and go out where they are finer than the picture can hold.
    const frag = water.over.fragmentShader;
    expect(frag).toContain('vec2 wave = (1.0 - smoothstep(uFade.x, uFade.y, fineLid)) * vec2(cos(q.x + sin(q.y + beat)), cos(q.y + sin(q.x - beat)));');
    expect(frag).toContain('vec2 top = uTop.x * wave;');
    expect(frag).toContain('vec3 n = normalize(vec3(-g.x - top.x, 1.0, -g.y - top.y));');
    expect(frag.indexOf('vec2 top = ')).toBeGreaterThan(frag.indexOf('vec2 q = vWorld.xz * uLid.y'));
    expect(frag.indexOf('vec2 top = ')).toBeLessThan(frag.indexOf('if (uAdds > 1.5) {'));
    // The eye under the water keeps its own lines: its normal is made of the swells and its own ripples, not of these.
    expect(frag).toContain('vec3 nu = normalize(vec3(-g.x - r.x, 1.0, -g.y - r.y));');
    // The number is a share: a look file without it, or with one out of range, fails loudly; 0 is allowed.
    const bent = (value: unknown) => {
      const file = JSON.parse(JSON.stringify(lookFile));
      if (value === undefined) delete file.water.roomRippleSlope;
      else file.water.roomRippleSlope = value;
      return () => readLook(file, config.look.lightGroups, layout.areas.map((a) => String(a.id)));
    };
    expect(bent(undefined)).toThrow(/roomRippleSlope/);
    expect(bent(-0.1)).toThrow(/roomRippleSlope/);
    expect(bent(1.5)).toThrow(/roomRippleSlope/);
    expect(bent(0)).not.toThrow();
    expect((new RoomWater(bent(0)(), sides, 2).over.uniforms.uTop.value as THREE.Vector2).x).toBe(0);
  });

  it('lets the rim of a shaft\'s lit pool on a room\'s water waver with those ripples (`water.roomRippleShiftM`): the shaft\'s share is read at the place the ripples shift, by a length of the look file that stays under half a ripple; 0 leaves the rim as the opening cuts it', () => {
    const water = new RoomWater(look, sides, 2);
    expect((water.over.uniforms.uTop.value as THREE.Vector2).y).toBe(w.roomRippleShiftM);
    expect(w.roomRippleShiftM).toBe(lookFile.water.roomRippleShiftM);
    expect(lookFile.water.roomRippleShiftMNote).toContain('The build\'s starting number');
    // A shift that is seen at the pool's rim and that tears no ripple over its neighbour: over a tenth of a ripple's length, under half of it.
    expect(w.roomRippleShiftM).toBeGreaterThan(w.underRippleEveryM / 10);
    expect(w.roomRippleShiftM).toBeLessThan(w.underRippleEveryM / 2);
    const frag = water.over.fragmentShader;
    expect(frag).toContain('vec3 lit = vWorld + vec3(wave.x, 0.0, wave.y) * uTop.y;');
    // The shaft's cut, its second cut and the glow round the pool are all read at the shifted place; how steeply the light falls, and the lamp's plain cone, are not.
    expect(frag).toContain('float cut = beamShare(lit, uBeamFrom[i]');
    expect(frag).toContain('* secondShare(lit, uBeamFrom[i]');
    expect(frag).toContain('float off = beamOff(lit, uBeamFrom[i]');
    expect(frag).not.toContain('beamShare(vWorld');
    expect(frag).not.toContain('secondShare(vWorld');
    expect(frag).not.toContain('beamOff(vWorld');
    expect(frag).toContain('vec3 d = normalize(vWorld - uConeAt[i].xyz);');
    const bent = (value: unknown) => {
      const file = JSON.parse(JSON.stringify(lookFile));
      if (value === undefined) delete file.water.roomRippleShiftM;
      else file.water.roomRippleShiftM = value;
      return () => readLook(file, config.look.lightGroups, layout.areas.map((a) => String(a.id)));
    };
    expect(bent(undefined)).toThrow(/roomRippleShiftM/);
    expect(bent(-0.1)).toThrow(/roomRippleShiftM/);
    expect(bent(0)).not.toThrow();
    expect((new RoomWater(bent(0)(), sides, 2).over.uniforms.uTop.value as THREE.Vector2).y).toBe(0);
  });

  it('lays a second pattern of those ripples over the first for an eye over a room\'s water (`water.roomRippleSecond`: a length\'s multiple, a turn, a share), so that the ripples stand in no rows and no zigzags (note n3047, line 3, beside S09); a share of 0 leaves the first alone, and the eye under the water keeps the first alone', () => {
    const water = new RoomWater(look, sides, 2);
    const [times, turns, share] = w.roomRippleSecond;
    expect([...w.roomRippleSecond]).toEqual(lookFile.water.roomRippleSecond);
    expect(lookFile.water.roomRippleSecondNote).toContain('The build\'s starting number');
    const u = water.over.uniforms.uTop2.value as THREE.Vector4;
    expect(u.x).toBeCloseTo(1 / times, 12);
    expect(u.y).toBeCloseTo(Math.cos(2 * Math.PI * turns), 12);
    expect(u.z).toBeCloseTo(Math.sin(2 * Math.PI * turns), 12);
    expect(u.w).toBe(share);
    // Another length, truly: no whole multiple or part of the first's, and at least a tenth off it.
    expect(Math.abs(times - 1)).toBeGreaterThan(0.1);
    expect(Math.abs(times - Math.round(times))).toBeGreaterThan(0.1);
    expect(Math.abs(1 / times - Math.round(1 / times))).toBeGreaterThan(0.1);
    // Turned, truly: its rows run along neither the first's rows nor across them nor along their diagonal.
    const eighth = (turns * 8) - Math.round(turns * 8);
    expect(Math.abs(eighth)).toBeGreaterThan(0.2);
    // Both patterns are seen: neither holds under a fifth of the ripples.
    expect(share).toBeGreaterThan(0.2);
    expect(share).toBeLessThan(0.8);
    // The sheet: the second pattern is read at the first's place, scaled and turned, goes out where it is finer than
    // the picture can hold, and is turned back before it is laid over the first; then the mirror and the pool's rim use both.
    const frag = water.over.fragmentShader;
    expect(frag).toContain('uniform vec4 uTop2;');
    expect(frag).toContain('vec2 q2 = uTop2.x * vec2(uTop2.y * q.x - uTop2.z * q.y, uTop2.z * q.x + uTop2.y * q.y);');
    expect(frag).toContain('vec2 wave2 = (1.0 - smoothstep(uFade.x, uFade.y, fineLid * uTop2.x)) * vec2(cos(q2.x + sin(q2.y - beat)), cos(q2.y + sin(q2.x + beat)));');
    expect(frag).toContain('wave = mix(wave, vec2(uTop2.y * wave2.x + uTop2.z * wave2.y, uTop2.y * wave2.y - uTop2.z * wave2.x), uTop2.w);');
    expect(frag.indexOf('wave = mix(wave, ')).toBeGreaterThan(frag.indexOf('vec2 wave = '));
    expect(frag.indexOf('wave = mix(wave, ')).toBeLessThan(frag.indexOf('vec2 top = uTop.x * wave;'));
    expect(frag.indexOf('wave = mix(wave, ')).toBeLessThan(frag.indexOf('vec3 lit = vWorld + vec3(wave.x, 0.0, wave.y) * uTop.y;'));
    // The eye under the water reads the first pattern's own line, not the laid-over one.
    expect(frag).toContain('vec2 r = (uLid.x * (1.0 - smoothstep(uFade.x, uFade.y, fineLid))) * vec2(cos(q.x + sin(q.y + beat)), cos(q.y + sin(q.x - beat)));');
    const bent = (value: unknown) => {
      const file = JSON.parse(JSON.stringify(lookFile));
      if (value === undefined) delete file.water.roomRippleSecond;
      else file.water.roomRippleSecond = value;
      return () => readLook(file, config.look.lightGroups, layout.areas.map((a) => String(a.id)));
    };
    expect(bent(undefined)).toThrow(/roomRippleSecond/);
    expect(bent([0, turns, share])).toThrow(/roomRippleSecond.*multiple/);
    expect(bent([times, turns, -0.1])).toThrow(/roomRippleSecond.*share/);
    expect(bent([times, turns, 1.5])).toThrow(/roomRippleSecond.*share/);
    expect(bent([times, turns, 0])).not.toThrow();
    expect((new RoomWater(bent([times, turns, 0])(), sides, 2).over.uniforms.uTop2.value as THREE.Vector4).w).toBe(0);
  });

  it('draws behind what moves through a room\'s water the same V of crests as the swamp\'s water: the tick\'s wakes by the look file\'s numbers, the strongest first, and none of a mark that stands still (the lead\'s note n2940 of Dec 5, 2026, point 6: rings and wakes)', () => {
    const water = new RoomWater(look, sides, 1);
    const u = water.over.uniforms;
    const count = Math.max(1, w.wakeMax);
    const at = u.uWakes.value as THREE.Vector4[];
    const run = u.uWakeRun.value as THREE.Vector2[];
    expect(at).toHaveLength(count);
    expect(run).toHaveLength(count);
    // The opening's tangent, the crests' slope, the opening's cosine and sine; the crests' width and the half width of their band.
    const half = (w.wakeHalfAngleDeg * Math.PI) / 180;
    const wake = (u.uWake.value as THREE.Vector4).toArray();
    expect(wake[0]).toBeCloseTo(Math.tan(half), 12);
    expect(wake[1]).toBe(w.wakeSlope);
    expect(wake[2]).toBeCloseTo(Math.cos(half), 12);
    expect(wake[3]).toBeCloseTo(Math.sin(half), 12);
    expect((u.uWakeCrest.value as THREE.Vector2).toArray()).toEqual([w.wakeCrestWidthM, (w.wakeCrests * w.wakeCrestWidthM) / 2]);
    expect((u.uFade.value as THREE.Vector2).toArray()).toEqual([...w.rippleFade]);
    // Before a wake is handed in none is drawn: every run is nothing.
    for (const r of run) expect(r.toArray()).toEqual([0, 0]);
    // Two that move and one that stands still: the stronger first, as the swamp's water orders them; the still one draws nothing.
    const wakes: Wake[] = [
      { x: 1, z: 2, heading: [0, -2], speedMps: 0.5, strong01: 0.4 },
      { x: 3, z: 4, heading: [3, 4], speedMps: 0.8, strong01: 0.9 },
      { x: 5, z: 6, heading: [1, 0], speedMps: 0, strong01: 1 },
    ];
    water.setWakes(wakes);
    wakeSlots(wakes, count, w.wakeLifeSeconds).forEach((slot, i) => {
      expect(at[i].toArray()).toEqual(slot.at);
      expect(run[i].toArray()).toEqual(slot.run);
    });
    expect(at[0].x).toBe(3);
    expect(at[0].y).toBe(4);
    expect(at[0].z).toBeCloseTo(3 / 5, 12);
    expect(at[0].w).toBeCloseTo(4 / 5, 12);
    expect(run[0].x).toBeCloseTo(0.8 * w.wakeLifeSeconds, 12);
    expect(run[0].y).toBe(0.9);
    expect(run.filter((r) => r.x > 0 && r.y > 0)).toHaveLength(Math.min(2, count));
    // With none handed in the water lies as it lay.
    water.setWakes([]);
    for (const r of run) expect(r.toArray()).toEqual([0, 0]);
    // Both sheets tilt the surface by the crests (what comes through and what is mirrored move together); no crest has a glint under a roof.
    for (const m of [water.under, water.over]) {
      expect(m.fragmentShader).toContain(`uniform vec4 uWakes[${count}];`);
      expect(m.fragmentShader).toContain(`uniform vec2 uWakeRun[${count}];`);
      expect(m.fragmentShader).toContain('float band = exp(-(u * u) / (uWakeCrest.y * uWakeCrest.y)) * exp(-behind / run.x) * smoothstep(0.0, uWakeCrest.x, behind);');
      expect(m.fragmentShader).toContain('g += out2 * (uWake.y * run.y * band * cos(6.2831853 * u / uWakeCrest.x) * (1.0 - smoothstep(uFade.x, uFade.y, fine)));');
      expect(m.fragmentShader).not.toContain('glint');
    }
  });
});

describe('a sample of a room that holds water', () => {
  const part = 'room.water';
  /** The drawer's group for a tick: its own sheet of the room's water as a stand-in, a box, and a light. */
  const scene = (byHand: boolean) => {
    const group = new THREE.Scene();
    // A group whose place the drawer lays by hand keeps it only if it is put back as it was.
    group.matrixAutoUpdate = !byHand;
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial());
    sheet.userData = { standIn: true, part, unit, piece: null };
    const box = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
    box.userData = { standIn: true, part: 'a box', unit, piece: null };
    group.add(sheet, box);
    return { group, sheet, box };
  };
  interface Seen { turned: number; lift: number; planes: number; keeps: number | null; sheet: boolean; box: boolean; water: boolean; lid: boolean; target: unknown }
  const draw = (eyes: number[], diagnostic: string | null, things: unknown[], fail = false, byHand = false) => {
    const hook = makeLook({ config, layout, inventory: null, lookFile }, null);
    const picture = pictureOf(things, eyes);
    hook.setPicture(picture);
    const { group, sheet, box } = scene(byHand);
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
        seen.push({ turned: s.matrixWorld.elements[5], lift: s.matrixWorld.elements[13], planes: planes.length, keeps: planes.length ? planes[0].constant : null, sheet: sheet.visible, box: box.visible, water, lid, target });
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
    const after = { children: group.children.length === before.length && group.children.every((c, i) => c === before[i]), matrix: group.matrix.equals(new THREE.Matrix4()), world: group.matrixWorld.equals(new THREE.Matrix4()), auto: group.matrixAutoUpdate, sheet: sheet.visible, box: box.visible, planes: renderer.clippingPlanes === own };
    return { seen, sceneTarget, after, threw };
  };
  const asItStood = { children: true, matrix: true, world: true, auto: true, sheet: true, box: true, planes: true };
  const things = [sheetAt(part, mid[0], room.waterY, mid[2])];

  it('the eyes of these cases stand in the room that holds the water, and in a dry room', () => {
    expect(areaAt(areas, overWater)?.id).toBe(String(wet.id));
    expect(areaAt(areas, underWater)?.id).toBe(String(wet.id));
    expect(areaAt(areas, middle(dryRoom))?.id).toBe(dryRoom.id);
  });

  it('is drawn twice for an eye over the water: first the room turned over at the water\'s line into the mirror, cut a little under that line, then the room with the look\'s sheets where the drawer\'s sheet lay; afterwards the group stands as it stood', () => {
    const { seen, sceneTarget, after } = draw(overWater, null, things);
    expect(seen).toHaveLength(2);
    // The mirror: y is turned over about the water's line, the cut keeps what lies over the water, the drawer's sheet and the look's own are out of it.
    expect(seen[0].turned).toBe(-1);
    expect(seen[0].lift).toBeCloseTo(2 * room.waterY, 9);
    expect(seen[0].planes).toBe(1);
    expect(seen[0].keeps).toBeCloseTo(room.waterY + w.mirrorKeepUnderM, 9);
    expect([seen[0].sheet, seen[0].box, seen[0].water, seen[0].lid]).toEqual([false, true, false, false]);
    expect(seen[0].target).not.toBe(sceneTarget);
    const mirror = seen[0].target as THREE.WebGLRenderTarget;
    expect([mirror.width, mirror.height]).toEqual([Math.max(8, Math.round(64 * w.mirrorScale01)), Math.max(8, Math.round(36 * w.mirrorScale01))]);
    // The picture: the room as it stands, uncut, the look's sheets in it and the drawer's sheet out of it.
    expect(seen[1]).toEqual({ turned: 1, lift: 0, planes: 0, keeps: null, sheet: false, box: true, water: true, lid: false, target: sceneTarget });
    expect(after).toEqual(asItStood);
  });

  it('stands as it stood also where the draw breaks', () => {
    const { after, threw } = draw(overWater, null, things, true);
    expect(threw).toBe(true);
    expect(after).toEqual(asItStood);
    // And a group laid by hand: its place is put back, and it stays laid by hand.
    const laid = draw(overWater, null, things, true, true);
    expect(laid.threw).toBe(true);
    expect(laid.after).toEqual({ ...asItStood, auto: false });
    expect(draw(overWater, null, things, false, true).after).toEqual({ ...asItStood, auto: false });
  });

  it('is drawn once for an eye under the surface, with no mirror: the water\'s top seen from below lies where the drawer\'s sheet lay, and afterwards the group stands as it stood; in the view of the light the drawer\'s sheet stays', () => {
    const got = draw(underWater, null, things);
    expect(got.seen.map(({ target: _target, ...rest }) => rest)).toEqual([{ turned: 1, lift: 0, planes: 0, keeps: null, sheet: false, box: true, water: false, lid: true }]);
    expect(got.seen[0].target).toBe(got.sceneTarget);
    expect(got.after).toEqual(asItStood);
    // Water that has risen in a room the layout gives none: an eye under it sees its top from below too.
    const dry = middle(dryRoom);
    const y = dryRoom.bounds.min[1] + (dryRoom.bounds.max[1] - dryRoom.bounds.min[1]) / 2;
    const span = Math.min(dryRoom.bounds.max[0] - dryRoom.bounds.min[0], dryRoom.bounds.max[2] - dryRoom.bounds.min[2]) / 4;
    const risen = { ...sheetAt(part, dry[0], y, dry[2]), shape: { kind: 'water' as const, outline: [[-span, -span], [span, -span], [span, span], [-span, span]] as [number, number][], depthM: y - dryRoom.bounds.min[1] } };
    const low = draw([dry[0], (y + dryRoom.bounds.min[1]) / 2, dry[2]], null, [risen]);
    expect(low.seen.map((s) => [s.sheet, s.water, s.lid, s.planes])).toEqual([[false, false, true, 0]]);
    expect(low.after).toEqual(asItStood);
    // And an eye over it sees it as water: the mirror first, then the look's sheets.
    const high = draw([dry[0], (y + dryRoom.bounds.max[1]) / 2, dry[2]], null, [risen]);
    expect(high.seen.map((s) => [s.sheet, s.water, s.lid, s.planes])).toEqual([[false, false, false, 1], [false, true, false, 0]]);
    expect(high.seen[0].keeps).toBeCloseTo(y + w.mirrorKeepUnderM, 6);
    expect(high.after).toEqual(asItStood);
    const light = draw(underWater, LIGHT_VIEW, things);
    expect(light.seen.map((s) => [s.sheet, s.water, s.lid])).toEqual([[true, false, false]]);
  });

  it('is drawn once, as before, in the view of the light, in a room whose picture has no sheet of its water, and in a dry room', () => {
    const plain = [{ turned: 1, lift: 0, planes: 0, keeps: null, sheet: true, box: true, water: false, lid: false }];
    const bare = (s: Seen[]) => s.map(({ target: _target, ...rest }) => rest);
    for (const got of [draw(overWater, LIGHT_VIEW, things), draw(overWater, null, []), draw(overWater, null, [sheetAt(part, mid[0], room.waterY, mid[2]), boxAt(part)]), draw(middle(dryRoom), null, [sheetAt(part, middle(dryRoom)[0], room.waterY, middle(dryRoom)[2])])]) {
      expect(bare(got.seen)).toEqual(plain);
      expect(got.after).toEqual(asItStood);
    }
  });

  it('shows an eye under the surface the water\'s top by the look file\'s numbers: a window overhead with the light that falls on the water, the murk mirrored round it; a sheet that hides what stands over it', () => {
    const water = new RoomWater(look, sides, 2);
    expect(water.set(pictureOf(things, underWater), room)).toBe(true);
    const m = water.below;
    expect(m.uniforms.uAdds.value).toBe(2);
    expect(m.transparent).toBe(false);
    expect(m.depthWrite).toBe(true);
    expect(m.side).toBe(THREE.DoubleSide);
    expect(water.lid.material).toBe(m);
    expect(water.lid.geometry).toBe((water.sheets.children[0] as THREE.Mesh).geometry);
    expect((m.uniforms.uUnder.value as THREE.Vector4).toArray()).toEqual([w.underWindowCos, w.underWindowSoft, w.underWindowLight, w.underMirror01]);
    expect(m.fragmentShader).toContain('if (uAdds > 1.5) {');
    // The top's own small ripples by the look file's three numbers (the line once asked the swell's normal alone: restated at 9:40 PM MT, Dec 5, 2026 with the ripples).
    expect((m.uniforms.uLid.value as THREE.Vector4).toArray()).toEqual([w.underRippleSlope, 2 * Math.PI / w.underRippleEveryM, 2 * Math.PI * w.underRippleTurnsPerS, 2 * Math.PI * w.underRippleWanderTurns]);
    expect(m.fragmentShader).toContain('vec2 q = vWorld.xz * uLid.y + uLid.w * vec2(sin(uRipple.y * vWorld.z + turn), sin(uRipple.y * vWorld.x - turn));');
    expect(w.underRippleWanderTurns).toBeGreaterThan(0);
    expect(w.underRippleWanderTurns).toBeLessThanOrEqual(2);
    // Steep enough that a ripple opens into the window for an eye that looks along the top: the tilt of the slope and a look of a tenth of a turn's quarter under the top reach the window's edge.
    expect(Math.sin(Math.atan(w.underRippleSlope * Math.SQRT2) + Math.PI / 20)).toBeGreaterThan(w.underWindowCos);
    expect(m.fragmentShader).toContain('vec2 r = (uLid.x * (1.0 - smoothstep(uFade.x, uFade.y, fineLid))) * vec2(cos(q.x + sin(q.y + beat)), cos(q.y + sin(q.x - beat)));');
    expect(m.fragmentShader).toContain('vec3 nu = normalize(vec3(-g.x - r.x, 1.0, -g.y - r.y));');
    expect(m.fragmentShader).toContain('float up = max(-dot(nu, V), 0.0);');
    expect(w.underRippleSlope).toBeGreaterThan(0);
    expect(w.underRippleSlope).toBeLessThanOrEqual(1);
    expect(w.underRippleEveryM).toBeGreaterThan(0.05);
    expect(w.underRippleEveryM).toBeLessThanOrEqual(1);
    expect(w.underRippleTurnsPerS).toBeGreaterThan(0);
    expect(w.underRippleTurnsPerS).toBeLessThanOrEqual(1);
    expect(m.fragmentShader).toContain('float window = smoothstep(uUnder.x - uUnder.y, uUnder.x + uUnder.y, up);');
    expect(m.fragmentShader).toContain('above += uConeLight[i] * (smoothstep(uConeAt[i].w, uConeTo[i].w, dot(d, uConeTo[i].xyz)) * max(-d.y, 0.0));');
    expect(m.fragmentShader).toContain('gl_FragColor = vec4(mix(uMurk * uUnder.w, above * uUnder.z, window), 1.0);');
    // The two sheets of an eye over the water are as they were: neither is the one from below.
    expect(water.under.uniforms.uAdds.value).toBe(0);
    expect(water.over.uniforms.uAdds.value).toBe(1);
    const { group, sheet } = scene(false);
    const camera = new THREE.PerspectiveCamera();
    const ctx = { frame: { renderer: {} }, camera, time: 3.5, width: 64, height: 36 } as unknown as SampleContext;
    const soft = new THREE.HemisphereLight(new THREE.Color().setRGB(0.2, 0.4, 0.6, THREE.LinearSRGBColorSpace), new THREE.Color(0, 0, 0), 0.5);
    const before = [...group.children];
    const dry = water.beginUnder(ctx, group, { cones: [], soft }, [0.01, 0.02, 0.03]);
    expect(group.children).toContain(water.lid);
    expect(group.children).not.toContain(water.sheets);
    expect(sheet.visible).toBe(false);
    expect((m.uniforms.uMurk.value as THREE.Vector3).toArray()).toEqual([0.01, 0.02, 0.03]);
    expect((m.uniforms.uRipple.value as THREE.Vector4).w).toBe(3.5);
    const got = (m.uniforms.uSoft.value as THREE.Vector3).toArray();
    [0.1, 0.2, 0.3].forEach((v, k) => expect(got[k]).toBeCloseTo(v, 6));
    dry();
    expect(group.children).toEqual(before);
    expect(sheet.visible).toBe(true);
  });

  it('lays a shaft\'s light on a room\'s water by the shaft\'s own cut, as the air and the walls have it: the outline of its opening with its soft rim and its gaps, not the lamp\'s round disc', () => {
    const inside = new InsideLook({ look, layout, openings: config.look.lightGroups[2] });
    const water = new RoomWater(look, sides, inside.cones.length, inside.shafts);
    const u = water.over.uniforms;
    const threes = (name: string) => (u[name].value as THREE.Vector3[]).map((v) => v.toArray());
    const twos = (name: string) => (u[name].value as THREE.Vector2[]).map((v) => v.toArray());
    const fours = (name: string) => (u[name].value as THREE.Vector4[]).map((v) => v.toArray());
    expect(inside.shafts.length).toBeGreaterThan(0);
    expect(inside.cones).toHaveLength(inside.shafts.length);
    // Every cone has its shaft, in the lamps' own order; the rim of an opening's edge is the look file's.
    expect(u.uBeamOn.value).toEqual(inside.shafts.map(() => 1));
    expect(u.uBeamSoftM.value).toBe(look.inside.shaftEdgeSoftM);
    const beams = inside.shafts.map((shaft) => beamOf(shaft, look.inside.shaftSoft01));
    expect(threes('uBeamFrom')).toEqual(beams.map((b) => [...b.from]));
    expect(threes('uBeamAlong')).toEqual(beams.map((b) => [...b.along]));
    expect(threes('uBeamFaceAt')).toEqual(beams.map((b) => (b.face ? [...b.face.at] : [0, 0, 0])));
    expect(threes('uBeamFaceOut')).toEqual(beams.map((b) => (b.face ? [...b.face.out] : [0, 0, 0])));
    expect(threes('uBeamSideA')).toEqual(beams.map((b) => (b.face ? [...b.face.sideA] : [0, 0, 0])));
    expect(threes('uBeamSideB')).toEqual(beams.map((b) => (b.face ? [...b.face.sideB] : [0, 0, 0])));
    expect(twos('uBeamHalf')).toEqual(beams.map((b) => (b.face ? [...b.face.half] : [-1, b.throughM])));
    expect(twos('uBeamCone')).toEqual(beams.map((b) => [...b.cone]));
    expect(fours('uBeamSplit')).toEqual(beams.map((b) => (b.split ? [...b.split.across, b.split.everyM] : [0, 0, 0, 0])));
    expect(fours('uBeamGap')).toEqual(beams.map((b) => (b.split ? [b.split.passM, b.split.softM, b.split.wanderM, b.split.wanderEveryM] : [0, 1, 0, 1])));
    expect(twos('uBeamSecond')).toEqual(beams.map((b) => (b.split && !b.face && b.split.crossEveryM !== undefined && b.split.crossPassM !== undefined ? [b.split.crossEveryM, b.split.crossPassM] : [0, 1])));
    // The three sheets share the lists, and the card works the share out by the air's own lines.
    for (const m of [water.under, water.over]) {
      expect(m.uniforms.uBeamFrom).toBe(u.uBeamFrom);
      expect(m.fragmentShader).toContain(BEAM_SHARE);
      expect(m.fragmentShader).toContain('float plain = smoothstep(uConeAt[i].w, uConeTo[i].w, dot(d, uConeTo[i].xyz));');
      expect(m.fragmentShader).toContain('float cut = beamShare(lit, uBeamFrom[i], uBeamAlong[i], uBeamFaceAt[i], uBeamFaceOut[i], uBeamSideA[i], uBeamSideB[i], uBeamHalf[i], uBeamCone[i], uBeamSoftM, uBeamSplit[i], uBeamGap[i]) * secondShare(lit, uBeamFrom[i], uBeamAlong[i], uBeamHalf[i], uBeamSplit[i], uBeamGap[i], uBeamSecond[i]);');
      expect(m.fragmentShader).toContain('light += uConeLight[i] * (uDeepSun * mix(plain, cut, uBeamOn[i]) * max(-d.y, 0.0));');
    }
    // A lamp handed in with no shaft keeps its plain round cone; a list shorter than the lamps leaves the rest round.
    expect(new RoomWater(look, sides, 2).over.uniforms.uBeamOn.value).toEqual([0, 0]);
    expect(new RoomWater(look, sides, 3, inside.shafts.slice(0, 1)).over.uniforms.uBeamOn.value).toEqual([1, 0, 0]);
    // The world's own drawer hands the room's water the room lights' shafts.
    expect(readFileSync(resolve(root, 'src/world/index.ts'), 'utf8')).toContain('new RoomWater(look, roundSides, inside.cones.length, inside.shafts)');
    // In the room that holds water: where the middle of its shaft meets the water the light stands whole; the pool
    // the cut lights is smaller than the lamp's round disc, and there are places the disc lit whole that the cut
    // leaves dark (the corners outside the opening's outline) and places it only half lights (the gaps).
    const at = inside.shafts.findIndex((s) => [0, 1, 2].every((k) => s.through[k] >= wet.bounds.min[k] && s.through[k] <= wet.bounds.max[k]));
    expect(at).toBeGreaterThanOrEqual(0);
    const beam = beams[at];
    const lamp = inside.cones[at];
    expect(beam.face).not.toBeNull();
    expect(beam.split).not.toBeNull();
    const reach = (room.waterY - beam.from[1]) / beam.along[1];
    const hit = [beam.from[0] + beam.along[0] * reach, room.waterY, beam.from[2] + beam.along[2] * reach] as [number, number, number];
    expect(beamShareAt(beam, hit, look.inside.shaftEdgeSoftM)).toBeGreaterThan(0.9);
    const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const plainAt = (p: readonly number[]) => {
      const d = [p[0] - beam.from[0], p[1] - beam.from[1], p[2] - beam.from[2]];
      const l = Math.hypot(d[0], d[1], d[2]);
      return smooth(Math.cos(lamp.angle), Math.cos(lamp.angle * (1 - lamp.penumbra)), (d[0] * beam.along[0] + d[1] * beam.along[1] + d[2] * beam.along[2]) / l);
    };
    let disc = 0;
    let pool = 0;
    let dark = 0;
    let half = 0;
    const span = 2.5;
    const cells = 100;
    for (let i = 0; i <= cells; i += 1) {
      for (let j = 0; j <= cells; j += 1) {
        const p: [number, number, number] = [hit[0] + span * (2 * i / cells - 1), room.waterY, hit[2] + span * (2 * j / cells - 1)];
        const plain = plainAt(p);
        const cut = beamShareAt(beam, p, look.inside.shaftEdgeSoftM);
        if (plain >= 0.5) disc += 1;
        if (cut >= 0.5) pool += 1;
        if (plain >= 0.99 && cut <= 0.01) dark += 1;
        if (plain >= 0.99 && cut > 0.2 && cut < 0.8) half += 1;
      }
    }
    expect(pool).toBeGreaterThan(0);
    expect(pool).toBeLessThan(0.75 * disc);
    expect(dark).toBeGreaterThan(0);
    expect(half).toBeGreaterThan(0);
  });

  it('carries a shaft\'s light on through the silt round its lit pool: a glow that stands at the beam\'s rim and between its streaks and dies away from the rim over the look file\'s length', () => {
    const inside = new InsideLook({ look, layout, openings: config.look.lightGroups[2] });
    const water = new RoomWater(look, sides, inside.cones.length, inside.shafts);
    const w = look.water;
    // The share at the rim and the length are the look file's; each sheet's card works the glow out by the same lines.
    for (const m of [water.under, water.over]) {
      expect((m.uniforms.uSpread.value as THREE.Vector2).toArray()).toEqual([w.roomSiltSpread01, 1 / w.roomSiltSpreadM]);
      expect(m.fragmentShader).toContain('float off = beamOff(lit, uBeamFrom[i], uBeamAlong[i], uBeamFaceAt[i], uBeamFaceOut[i], uBeamSideA[i], uBeamSideB[i], uBeamHalf[i], uBeamCone[i]);');
      expect(m.fragmentShader).toContain('light += uConeLight[i] * (uDeepSun * uBeamOn[i] * uSpread.x * (1.0 - cut) * exp(-off * uSpread.y) * max(-d.y, 0.0));');
      expect(m.fragmentShader).toContain('return far * max(sqrt(max(1.0 - c * c, 0.0)) - sqrt(max(1.0 - cone.y * cone.y, 0.0)), 0.0);');
      expect(m.fragmentShader).toContain('float reach = dot(faceAt - from, faceOut) / dot(ray, faceOut);\n  vec3 hit = from + ray * reach - faceAt;\n  return length(max(vec2(abs(dot(hit, sideA)), abs(dot(hit, sideB))) - halfSize, 0.0)) / reach;');
    }
    // The glow is a part of the pool's own light, never the whole of it, and its length is longer than the soft rim
    // of the opening's edge (else it were that rim) and shorter than the room's half width (else the whole sheet
    // stood lit: a flat orange floor, as a rough trial at 1.2 m showed).
    // Each of the two is the look file's own number under its own name.
    expect(w.roomSiltSpread01).toBe(lookFile.water.roomSiltSpread01);
    expect(w.roomSiltSpreadM).toBe(lookFile.water.roomSiltSpreadM);
    expect(lookFile.water.roomSiltSpreadM).not.toBe(lookFile.water.roomSiltSpread01);
    expect(w.roomSiltSpread01).toBeGreaterThan(0.1);
    expect(w.roomSiltSpread01).toBeLessThan(0.6);
    expect(w.roomSiltSpreadM).toBeGreaterThan(2 * look.inside.shaftEdgeSoftM);
    expect(w.roomSiltSpreadM).toBeLessThan((wet.bounds.max[0] - wet.bounds.min[0]) / 4);
    // In the room that holds water: how far a place lies outside its shaft's light.
    const beams = inside.shafts.map((shaft) => beamOf(shaft, look.inside.shaftSoft01));
    const at = inside.shafts.findIndex((s) => [0, 1, 2].every((k) => s.through[k] >= wet.bounds.min[k] && s.through[k] <= wet.bounds.max[k]));
    const beam = beams[at];
    const reach = (room.waterY - beam.from[1]) / beam.along[1];
    const hit: [number, number, number] = [beam.from[0] + beam.along[0] * reach, room.waterY, beam.from[2] + beam.along[2] * reach];
    // Nothing in the middle of the pool; more the farther out; nearly the same to both sides of the middle (the light
    // slants a little along the room).
    expect(beamOffAt(beam, hit)).toBe(0);
    const out = (m: number) => beamOffAt(beam, [hit[0], room.waterY, hit[2] + m]);
    expect(out(1.5)).toBeGreaterThan(0.5);
    expect(out(2.5)).toBeGreaterThan(out(1.5) + 0.8);
    expect(out(2.5)).toBeLessThan(2.5);
    // Measured at the water, not at the opening: a metre farther out across the light is all but a metre more.
    expect(out(2.5) - out(1.5)).toBeGreaterThan(0.95);
    expect(out(2.5) - out(1.5)).toBeLessThan(1.05);
    expect(Math.abs(out(-2.5) - out(2.5))).toBeLessThan(0.2 * out(2.5));
    // Where the cut's light stands whole a place lies in the light; a place well outside it has none of the cut.
    const soft = look.inside.shaftEdgeSoftM;
    let inLight = 0;
    let outside = 0;
    for (let i = 0; i <= 60; i += 1) {
      for (let j = 0; j <= 60; j += 1) {
        const p: [number, number, number] = [hit[0] + 2.5 * (i / 30 - 1), room.waterY, hit[2] + 2.5 * (j / 30 - 1)];
        const cut = beamShareAt(beam, p, soft);
        const off = beamOffAt(beam, p);
        if (cut > 0.99) { expect(off).toBe(0); inLight += 1; }
        if (off > 2 * soft) { expect(cut).toBe(0); outside += 1; }
      }
    }
    expect(inLight).toBeGreaterThan(0);
    expect(outside).toBeGreaterThan(inLight);
    // So the glow at the room's side walls is under a third of the glow at the rim, and under a fifth of the pool.
    const wall = Math.min(beamOffAt(beam, [wet.bounds.min[0], room.waterY, hit[2]]), beamOffAt(beam, [wet.bounds.max[0], room.waterY, hit[2]]));
    expect(Math.exp(-wall / w.roomSiltSpreadM)).toBeLessThan(1 / 3);
    expect(w.roomSiltSpread01 * Math.exp(-wall / w.roomSiltSpreadM)).toBeLessThan(0.2);
    // A round cone (a light through no opening): nothing on its line, more the farther outside its edge.
    const round = { ...beam, face: null };
    expect(beamOffAt(round, hit)).toBe(0);
    const side = (m: number) => beamOffAt(round, [hit[0], room.waterY, hit[2] + m]);
    expect(side(40)).toBeGreaterThan(side(20));
    expect(side(20)).toBeGreaterThan(0);
  });

  it('hands the sheets the depth of the room\'s bed, the size of the picture and the time of the sample', () => {
    const water = new RoomWater(look, sides, 2);
    const picture = pictureOf(things, overWater);
    expect(water.set(picture, room)).toBe(true);
    expect(water.set(pictureOf([], overWater), room)).toBe(false);
    expect(water.set(picture, room)).toBe(true);
    const { group } = scene(false);
    const renderer = { clippingPlanes: [], setRenderTarget: () => undefined, setClearColor: () => undefined, clear: () => undefined, render: () => undefined };
    const camera = new THREE.PerspectiveCamera();
    const ctx = { frame: { renderer }, camera, time: 2.5, width: 64, height: 36 } as unknown as SampleContext;
    // The room's light at the sample: one shaft that falls straight down from over the water, one that is dark, and the daylight the room throws back.
    const lit = new THREE.SpotLight(new THREE.Color().setRGB(0.5, 0.25, 0.125, THREE.LinearSRGBColorSpace), 4, 0, 0.3, 0.5, 0);
    lit.position.set(mid[0], room.waterY + 3, mid[2]);
    lit.target.position.set(mid[0], room.waterY, mid[2]);
    const dark = new THREE.SpotLight(0xffffff, 0, 0, 0.3, 0.5, 0);
    const soft = new THREE.HemisphereLight(new THREE.Color().setRGB(0.25, 0.5, 1, THREE.LinearSRGBColorSpace), 0x000000, 0.5);
    for (const o of [lit, lit.target, dark, dark.target]) o.updateMatrixWorld(true);
    const pass = { uLookSee: { value: w.seeIntoM } };
    const dry = water.begin(ctx, group, room, { cones: [lit, dark], soft }, pass);
    // For the picture the surfaces lose no light of their own under the water's line: the first sheet lays the loss.
    expect(pass.uLookSee.value).toBeGreaterThan(1e6 * w.seeIntoM);
    const u = water.under.uniforms;
    const coneAt = u.uConeAt.value as THREE.Vector4[];
    const coneTo = u.uConeTo.value as THREE.Vector4[];
    const coneLight = u.uConeLight.value as THREE.Vector3[];
    expect(coneAt).toHaveLength(2);
    expect(coneAt[0].toArray().slice(0, 3)).toEqual([mid[0], room.waterY + 3, mid[2]]);
    expect(coneAt[0].w).toBeCloseTo(Math.cos(0.3), 9);
    expect(coneTo[0].x).toBeCloseTo(0, 9);
    expect(coneTo[0].y).toBeCloseTo(-1, 9);
    expect(coneTo[0].z).toBeCloseTo(0, 9);
    expect(coneTo[0].w).toBeCloseTo(Math.cos(0.15), 9);
    // Its light is its colour times its strength; a shaft at nothing gives none; the soft light likewise.
    expect(coneLight[0].toArray()).toEqual([2, 1, 0.5]);
    expect(coneLight[1].toArray()).toEqual([0, 0, 0]);
    expect((u.uSoft.value as THREE.Vector3).toArray()).toEqual([0.125, 0.25, 0.5]);
    // Of a shaft's light a room's water gives back the share the look file gives it (its silt lights up under a beam),
    // more than the swamp's black water gives back of the sun, and never the whole of it.
    expect(u.uDeepSun.value).toBe(look.water.roomSiltSun01);
    expect(look.water.roomSiltSun01).toBeLessThan(0.6);
    expect(look.water.roomSiltSun01).toBeGreaterThan(look.water.deepSun01);
    // The silt's colour: an amber brown (red over green over blue), lighter than the swamp's black water in each
    // number, and dark still: it gives back under a fifth of the light on it.
    // The bound moved from a tenth with the silt 0.19/0.135/0.08 (the lead's word, 2:56 PM MT, Dec 8), measured in the water's window of the flooded room's view: mean 54.3 against the picture's 70.1 (before: 50.3), dark share 50.1% against 20.3% (before: 54.9%).
    const silt = look.water.roomSiltColour;
    expect(silt[0]).toBeGreaterThan(silt[1]);
    expect(silt[1]).toBeGreaterThan(silt[2]);
    for (let k = 0; k < 3; k += 1) expect(silt[k]).toBeGreaterThan(look.water.deepColour[k]);
    expect(Math.max(...silt)).toBeLessThan(0.2);
    expect(silt[2] / silt[0]).toBeGreaterThan(0.25);
    expect((u.uSee.value as THREE.Vector4).z).toBeCloseTo(room.waterY - room.bedY, 9);
    expect((u.uResolution.value as THREE.Vector2).toArray()).toEqual([64, 36]);
    expect((u.uRipple.value as THREE.Vector4).w).toBe(2.5);
    expect(u.tMirror.value).not.toBeNull();
    expect(group.children).toContain(water.sheets);
    dry();
    // Afterwards the surfaces see into water as deep as before.
    expect(pass.uLookSee.value).toBe(w.seeIntoM);
    expect(group.children).not.toContain(water.sheets);
  });
});

// The secondary path: synthetic sheets, arithmetic and a renderer spy only.
import { vi } from 'vitest';
import { SecondarySheets } from '../../src/world/secondary.ts';
import { risenOf } from '../../src/world/pool.ts';
import { OutsideLook } from '../../src/world/outside.ts';
import { builtWaterOf, type BuiltWater } from '../../src/core/draw.ts';
import { trianglesOf } from '../../src/core/standins.ts';
import { boundedSheet } from '../../src/world/secondary.ts';
import { during } from '../../src/world/restore.ts';
import { TEXELS_KEY, TEXELS_VIEW, roomWaterMarks } from '../../src/world/texels.ts';

describe('built room water beyond the highest pool', () => {
  const top = (name: string, direction: number): BuiltWater => {
    const s = builtWaterOf(sheetAt(name, mid[0] + direction * half / 2, room.waterY, mid[2]));
    return { ...s, shape: { ...s.shape, outline: s.shape.outline.map(([x, z]) => [x / 2, z] as const) } };
  };
  const high = { ...top('two levels', -1), piece: 'upper' };
  const low = { ...builtWaterOf(sheetAt('two levels', mid[0], underWater[1], mid[2])), piece: 'lower' };
  const anchor = top('one level', 1);
  const beside = middle(dryRoom);
  const hookOf = () => makeLook({ config, layout, inventory: null, lookFile }, null);
  const flat = (s: BuiltWater) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(trianglesOf(s.shape, sides), 3));
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial());
    mesh.userData = { standIn: false, water: true, unit: s.unit, part: s.part, piece: s.piece ?? null };
    mesh.position.set(...s.pose.p);
    mesh.quaternion.set(...s.pose.q);
    return mesh;
  };

  it('supports an enclosed horizontal sheet without making its room wet; rejects malformed, uncovered and sunken copies', () => {
    const [x, y, z] = beside;
    const r = Math.min(dryRoom.bounds.max[0] - x, dryRoom.bounds.max[2] - z) / 2;
    const s: BuiltWater = { ...low, pose: { p: [x, y, z], q: NO_TURN },
      shape: { ...low.shape, outline: [[-r, -r], [r, -r], [r, r], [-r, r]] } };
    const floorY = dryRoom.bounds.max[1];
    const fixture = { ...layout, areas: layout.areas.map(a => String(a.id) === dryRoom.id ? { ...a, floor_y: floorY } : a) };
    const hook = makeLook({ config, layout: fixture, inventory: null, lookFile }, null);
    const seen = pictureOf([s], beside);
    expect(wetRoomOf(seen, sides, { ...dryRoom, floorY }, w.mirrorKeepUnderM)).toBeNull();
    expect(hook.surfaceOf(s)).toBe(true);
    hook.setPicture(pictureOf([high], overWater));
    expect(hook.surfaceOf(s)).toBe(true);
    const beyond = Math.max(...areas.map(a => a.bounds.max[2])) - z + 1;
    const bad: BuiltWater[] = [
      { ...s, shape: { ...s.shape, outline: [[0, 0], [r, 0], [0, beyond]] } },
      { ...s, pose: { ...s.pose, p: [x, Math.min(...areas.map(a => a.bounds.min[1])) - 1, z] } },
      { ...s, pose: { ...s.pose, q: [0.6, 0, 0, 0.8] } },
      { ...s, pose: { ...s.pose, q: [0, 0, 0, 0] } },
      { ...s, shape: { ...s.shape, depthM: -1 } },
      { ...s, shape: { ...s.shape, outline: [[0, 0], [0, 1], [0, 2]] } },
      { ...s, shape: { ...s.shape, outline: [[0, 0], [1, 1], [1, 0], [0, 1]] } },
      { ...s, shape: { ...s.shape, outline: [[0, 0], [r, 0], [0, Number.NaN]] } },
      { ...s, shape: { ...s.shape, outline: [[0, 0], [r, 0], [0, Number.MAX_VALUE]] } },
    ];
    for (const t of bad) {
      expect(hook.surfaceOf(t)).toBe(false);
      hook.setPicture(pictureOf([t], beside));
      expect(hook.without).toEqual([{ part: t.part, piece: t.piece, why: expect.any(String) }]);
    }
    hook.setPicture(pictureOf([s, s], beside));
    expect(hook.without).toHaveLength(2);
    expect(hook.surfaceOf(s)).toBe(true);
    hook.setPicture(seen);
    expect(hook.without).toEqual([]);
  });

  const sideWater: BuiltWater = {
    ...low, part: 'boundary', pose: { p: [-3.075, -1.2, -36.7], q: NO_TURN },
    shape: { kind: 'water', depthM: 0.02, outline: [[-1.025, -0.5], [1.025, -0.5], [1.025, 0.5], [-1.025, 0.5]] },
  };

  it('requires complete connected indoor coverage at the sheet height, not corners or a catchall', () => {
    const owner = areaAt(areas, sideWater.pose.p)!;
    const outside = areas.find(a => a.outside && areaAt(areas, middle(a)) === a)!;
    const [x, y, z] = middle(outside);
    const tilted: BuiltWater = { ...sideWater, pose: { p: [x, y, z], q: [Math.sin(0.2), 0, 0, Math.cos(0.2)] } };
    const height = areas.find(a => a.outside && a.waterY !== null)!.waterY!;
    const offset = Math.abs(y - height) + w.mirrorKeepUnderM + 1;
    const wide = offset / Math.sin(0.4);
    const airborne: BuiltWater = { ...tilted, shape: { ...tilted.shape, outline: [[-1, -wide], [1, -wide], [1, wide], [-1, wide]] } };
    expect(hookOf().surfaceOf(airborne)).toBe(true);
    expect(owner.bounds.max[0]).toBeCloseTo(-2.65, 7);
    expect(boundedSheet(sideWater, owner, [owner])).toBe(false);
    expect(boundedSheet(sideWater, owner, areas)).toBe(true);
    expect(hookOf().surfaceOf(sideWater)).toBe(true);
    const box = (x0: number, x1: number, y0 = -2, y1 = 1, z0 = -38, z1 = -36) =>
      ({ ...owner, bounds: { min: [x0, y0, z0], max: [x1, y1, z1] } });
    const left = box(-5, -2.65), right = box(-2.65, -1), cover = box(-6, 0, -3, 2, -39, -35);
    expect(boundedSheet(sideWater, left, [left, right, cover])).toBe(true);
    for (const bad of [box(-2.649, -1), box(-2.65, -1, -1), { ...right, outside: true }])
      expect(boundedSheet(sideWater, left, [left, bad, cover])).toBe(false);
    expect(boundedSheet(sideWater, cover, [left, right, cover])).toBe(false);
    expect(boundedSheet(sideWater, null, [left, right])).toBe(false);
  });

  function fixture(eyes: number[], sheets: BuiltWater[]) {
    const hook = hookOf();
    const picture = pictureOf(sheets, eyes);
    hook.setPicture(picture);
    const group = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera();
    camera.position.set(eyes[0], eyes[1], eyes[2]);
    const originals = sheets.map(flat);
    group.add(...originals);
    const flying = new THREE.Mesh();
    flying.userData = { unit, part: anchor.part, piece: null, particles: true, standIn: true };
    group.add(flying);
    const sun = new THREE.DirectionalLight();
    group.add(sun);
    const planes: THREE.Plane[] = [];
    const seen: { mirror: boolean; hidden: boolean[]; secondary: number; primary: number; lid: boolean }[] = [];
    const controls = { fail: '', inspect: (_mesh: THREE.Mesh | undefined, _mirror: boolean) => {} };
    const areaOf = (mesh?: THREE.Mesh) => {
      if (!mesh) return 0;
      const p = mesh.geometry.getAttribute('position');
      let sum = 0;
      for (let i = 0; i < p.count; i += 3) {
        sum += Math.abs((p.getX(i + 1) - p.getX(i)) * (p.getZ(i + 2) - p.getZ(i)) -
          (p.getZ(i + 1) - p.getZ(i)) * (p.getX(i + 2) - p.getX(i))) / 2;
      }
      return sum;
    };
    const initialTarget = {};
    let currentTarget: unknown = initialTarget;
    const renderer = {
      clippingPlanes: planes, getRenderTarget: () => currentTarget,
      setRenderTarget: (next: unknown) => { currentTarget = next; }, setClearColor: () => {}, clear: () => {},
      render: () => {
        const mirror = renderer.clippingPlanes.length > 0;
        const secondary = group.children.filter(o => o.name === 'secondary room sheets') as THREE.Mesh[];
        const primary = group.getObjectByName('the water of a room')?.children[0] as THREE.Mesh | undefined;
        expect(secondary.length).toBeLessThanOrEqual(1);
        expect(flying.visible).toBe(true);
        seen.push({ mirror, hidden: originals.map(m => !m.visible), secondary: areaOf(secondary[0]),
          primary: areaOf(primary), lid: !!group.getObjectByName("the top of a room's water, from under it") });
        controls.inspect(secondary[0], mirror);
        if (controls.fail === (mirror ? 'mirror' : 'main')) throw new Error(controls.fail);
      },
    };
    const run = (time: number, diagnostic: string | null = null) => {
      const before = [...group.children];
      const materials = originals.map(m => m.material), visible = originals.map(m => m.visible);
      const ctx = { frame: { renderer }, camera, sceneTarget: {}, sample: { dither: 0 }, time, width: 64, height: 36,
        diagnostic, lightGroup: null, accumulate: () => {
          if (controls.fail === 'accumulate') throw new Error('accumulate');
        } } as unknown as SampleContext;
      seen.length = 0;
      try { hook.drawSample(ctx, { group, camera, picture }); }
      finally {
        expect(group.children.length).toBe(before.length);
        expect(group.children.every((o, i) => o === before[i])).toBe(true);
        expect(originals.every((o, i) => o.visible === visible[i] && o.material === materials[i])).toBe(true);
        expect(renderer.clippingPlanes).toBe(planes);
        expect(group.matrix.equals(new THREE.Matrix4())).toBe(true);
        expect(group.matrixWorld.equals(new THREE.Matrix4())).toBe(true);
        expect(group.matrixAutoUpdate && sun.visible && flying.visible).toBe(true);
      }
      return hook.waterSample;
    };
    return { hook, camera, group, controls, originals, run, renderer, seen, initialTarget };
  }

  it('admits the mixed upper triangles once with a pure anchor and creates no primary without it', () => {
    const pieces = [high, low, anchor];
    const above = fixture(overWater, pieces);
    const record = above.run(0);
    expect(record.rows.map(s => s.by)).toEqual(['primary', 'secondary', 'primary']);
    expect(record.rows.every(s => s.submitted)).toBe(true);
    expect(above.seen.map(s => s.mirror)).toEqual([true, false]);
    expect(above.seen.every(s => s.hidden.every(Boolean))).toBe(true);
    expect(above.seen[0].primary).toBe(0);
    expect(above.seen[1].primary).toBeCloseTo(4 * half * half, 4);
    expect(above.seen[1].secondary).toBeCloseTo(4 * half * half, 4);
    const below = fixture(underWater, pieces);
    expect(below.run(1).rows.map(s => s.by)).toEqual(['primary', 'secondary', 'primary']);
    expect(below.seen.map(s => s.lid)).toEqual([true]);
    const alone = fixture(overWater, [high, low]);
    expect(alone.run(0).rows.map(s => s.by)).toEqual(['secondary', 'secondary']);
    expect(alone.seen.map(s => s.mirror)).toEqual([false]);
    const malformed = { ...low, shape: { ...low.shape, depthM: -1 } };
    const broken = fixture(overWater, [high, malformed]);
    expect(broken.run(0).rows.map(s => s.by)).toEqual(['secondary', 'fallback']);
    expect(broken.seen[0].hidden).toEqual([true, false]);
    expect(broken.hook.without).toHaveLength(1);
  });

  it('unions identical and partially overlapping faces, retaining the protruding strip, in either path', () => {
    const shifted = { ...high, part: 'shifted', pose: { ...high.pose, p: [mid[0], room.waterY, mid[2]] as [number, number, number] } };
    const twin = { ...high, part: 'twin' };
    for (const eyes of [overWater, beside]) {
      const f = fixture(eyes, [high, twin, shifted]);
      const rows = f.run(1).rows;
      expect(rows[1]).toMatchObject({ triangles: 0, submitted: false, by: 'covered' });
      expect(rows[1].why).toContain('covered by earlier');
      expect(rows[2].triangles).toBeGreaterThan(0);
      const main = f.seen[f.seen.length - 1];
      expect(main.hidden).toEqual([true, true, true]);
      expect(main.primary + main.secondary).toBeCloseTo(3 * half * half, 4);
      expect(f.seen.filter(s => s.mirror)).toHaveLength(eyes === overWater ? 1 : 0);
    }
  });

  it('moves one reused program on both sides; texels traverses the actual recipe and light restores the flat', () => {
    const f = fixture(beside, [sideWater]);
    let shader: Parameters<THREE.Material['onBeforeCompile']>[0] | undefined;
    let material: THREE.MeshStandardMaterial | undefined;
    let point = 0;
    const turns: number[] = [];
    f.controls.inspect = mesh => {
      const m = mesh!.material as THREE.MeshStandardMaterial;
      expect(m.side).toBe(THREE.DoubleSide);
      expect(m.color.toArray()).toEqual([...w.roomSiltColour]);
      const mark = m.userData[TEXELS_KEY];
      expect(mark.from).toContain('src/world/secondary.ts');
      expect(mark.from).toContain('both faces');
      expect(mark.from).not.toContain('poolFrag');
      expect(mark.pointM).toBe((roomWaterMarks(w).over as { pointM: number }).pointM);
      point = mark.pointM;
      if (!shader) {
        material = m;
        shader = { ...THREE.ShaderLib.standard, uniforms: {} } as unknown as Parameters<typeof m.onBeforeCompile>[0];
        m.onBeforeCompile(shader, f.renderer as unknown as THREE.WebGLRenderer);
        expect(shader.fragmentShader).toContain('gl_FrontFacing');
        expect(shader.fragmentShader).toContain('uSheetLong.w * uSheetLong.y * uSheetLong.z');
        expect(shader.vertexShader).toContain('vSheetXZ = (modelMatrix');
      }
      expect(m).toBe(material);
      turns.push((shader.uniforms.uSheetLong.value as THREE.Vector4).w);
    };
    f.camera.position.y = sideWater.pose.p[1] + 1;
    expect(f.run(0).rows[0].by).toBe('secondary');
    f.camera.position.y = sideWater.pose.p[1] - 1;
    f.run(1);
    f.run(0);
    expect(turns).toEqual([0, 1, 0]);
    f.controls.inspect = mesh => {
      const m = mesh!.material as THREE.ShaderMaterial;
      expect(m.isShaderMaterial).toBe(true);
      expect(m.side).toBe(THREE.DoubleSide);
      expect(m.uniforms.uTxPointM.value).toBe(point);
    };
    expect(f.run(1, TEXELS_VIEW).rows[0].submitted).toBe(true);
    f.controls.inspect = mesh => expect(mesh).toBeUndefined();
    expect(f.run(1, LIGHT_VIEW).rows[0].by).toBe('diagnostic');
    expect(f.seen[0].hidden).toEqual([false]);
    f.controls.inspect = mesh => expect(mesh!.material).toBe(material);
    expect(f.run(2).phase).toBe('returned');
    expect(f.hook.without).toEqual([]);
  });

  it('never hides an unverified drawer on the primary or secondary path; retries a corrected mesh', () => {
    for (const eyes of [overWater, beside]) {
      for (const fault of ['pose', 'user', 'part', 'duplicate', 'normal', 'child', 'range', 'hidden', 'missing', 'particles']) {
        const f = fixture(eyes, [high]);
        const mesh = f.originals[0];
        if (fault === 'pose') mesh.position.x += 1;
        if (fault === 'user') mesh.userData.unit = 'not this unit';
        if (fault === 'part') mesh.userData.piece = 'not this piece';
        if (fault === 'duplicate') f.group.add(flat(high));
        if (fault === 'normal') mesh.geometry.deleteAttribute('normal');
        if (fault === 'child') { const parent = new THREE.Group(); f.group.add(parent); parent.add(mesh); }
        if (fault === 'range') mesh.geometry.setDrawRange(0, 0);
        if (fault === 'hidden') mesh.visible = false;
        if (fault === 'missing') f.group.remove(mesh);
        if (fault === 'particles') mesh.userData.particles = true;
        const row = f.run(1).rows[0];
        expect(row.by).toBe('fallback');
        expect(row.submitted).toBe(false);
        expect(f.seen[0].hidden).toEqual([fault === 'hidden']);
        expect(f.hook.without).toHaveLength(1);
        expect(f.hook.surfaceOf(high)).toBe(true);
        if (fault === 'normal' || fault === 'range') expect(row.matteSubmitted).toBe(false);
        if (fault === 'range') {
          const failure = f.hook.without;
          for (const view of [LIGHT_VIEW, TEXELS_VIEW]) {
            expect(f.run(1, view).rows[0].matteSubmitted).toBe(false);
            expect(f.hook.without).toEqual(failure);
          }
          mesh.geometry.setDrawRange(0, Infinity);
          expect(f.run(1).rows[0].submitted).toBe(true);
          expect(f.hook.without).toEqual([]);
        }
      }
    }
  });

  it('restores and retries the same hook after mirror, main, diagnostic or early setup exceptions', () => {
    const f = fixture(overWater, [high, low, anchor]);
    for (const fail of ['mirror', 'main']) {
      for (const view of [null, TEXELS_VIEW]) {
        f.controls.fail = fail;
        expect(() => f.run(1, view)).toThrow(fail);
        expect(f.hook.waterSample.phase).toContain('failed');
        expect(f.hook.waterSample.rows.every(r => r.submitted === (fail === 'main'))).toBe(true);
        expect(f.hook.without).toEqual([]);
        f.controls.fail = '';
        expect(f.run(2).phase).toBe('returned');
      }
    }
    f.controls.inspect = mesh => {
      const m = mesh!.material as THREE.MeshStandardMaterial;
      m.onBeforeCompile({ vertexShader: '', fragmentShader: '' } as Parameters<typeof m.onBeforeCompile>[0],
        f.renderer as unknown as THREE.WebGLRenderer);
    };
    expect(() => f.run(1)).toThrow('Missing secondary water shader stage');
    expect(f.hook.without).toEqual([{ part: low.part, piece: low.piece, why: 'Missing secondary water shader stage' }]);
    f.controls.inspect = () => {};
    expect(f.run(1).phase).toBe('returned');
    expect(f.hook.without).toEqual([]);
    const stop = () => { throw new Error('attachment failure'); };
    f.group.addEventListener('childadded', stop);
    try { expect(() => f.run(2)).toThrow('attachment failure'); }
    finally { f.group.removeEventListener('childadded', stop); }
    expect(f.run(2).phase).toBe('returned');
    const done: number[] = [];
    expect(() => during(defer => {
      defer(() => { done.push(1); });
      defer(() => { throw new Error('later'); });
      defer(() => { done.push(2); });
      throw new Error('first');
    })).toThrow('first');
    expect(done).toEqual([2, 1]);
  });

  const seed: BuiltWater = {
    ...sideWater, part: 'in-plan', pose: { p: [-5.5, -1.2, -36.7], q: NO_TURN },
    shape: { kind: 'water', depthM: 0.02, outline: [[-0.25, -0.25], [0.25, -0.25], [0.25, 0.25], [-0.25, 0.25]] },
  };

  it('keeps the Side Room dry when both a local seed and the passage are below its floor', () => {
    const eyes = [...seed.pose.p];
    const owner = areaAt(areas, eyes)!;
    expect(owner.id).toBe('7a');
    expect(owner.floorY).toBe(-1);
    expect(seed.pose.p[1]).toBeLessThan(owner.floorY!);
    expect(sideWater.pose.p[1]).toBe(seed.pose.p[1]);
    const pair = [seed, sideWater];
    expect(wetRoomOf(pictureOf(pair, eyes), sides, owner, w.mirrorKeepUnderM)).toBeNull();
    const f = fixture(eyes, pair);
    f.camera.position.y = seed.pose.p[1] + 0.25;
    expect(f.run(0).rows.map(r => r.by)).toEqual(['secondary', 'secondary']);
    expect(f.seen.map(r => [r.mirror, r.lid])).toEqual([[false, false]]);
    expect(f.seen[0].secondary).toBeCloseTo(0.25 + 1.45 + 0.60, 4);
    f.camera.position.y = seed.pose.p[1] - 0.25;
    expect(f.run(1).rows.map(r => r.by)).toEqual(['secondary', 'secondary']);
    expect(f.seen.map(r => [r.mirror, r.lid])).toEqual([[false, false]]);
    expect(f.hook.without).toEqual([]);
  });

  it('only a live seed can promote a reach-only neighbour; retries without resetting the picture', () => {
    const owner = areaAt(areas, seed.pose.p)!;
    expect(owner.id).toBe('7a');
    expect(owner.floorY).toBe(-1);
    // Rise above the dry floor without changing either footprint or the layout.
    const y = owner.floorY! + 0.5;
    const lift = (s: BuiltWater): BuiltWater => ({
      ...s, pose: { p: [s.pose.p[0], y, s.pose.p[2]], q: s.pose.q },
    });
    const risenSeed = lift(seed), passage = lift(sideWater);
    const eyes = [...risenSeed.pose.p];
    expect(areaAt(areas, eyes)).toBe(owner);
    expect(owner.bounds.max[0]).toBeCloseTo(-2.65, 7);
    expect(wetRoomOf(pictureOf([passage], eyes), sides, owner, w.mirrorKeepUnderM)).toBeNull();
    expect(wetRoomOf(pictureOf([risenSeed], eyes), sides, owner, w.mirrorKeepUnderM)?.waterY).toBe(y);
    const f = fixture(eyes, [risenSeed, passage]);
    f.camera.position.y = y + 0.25;
    expect(f.run(0).rows.map(r => r.by)).toEqual(['primary', 'primary']);
    expect(f.seen.map(r => r.mirror)).toEqual([true, false]);
    const a = f.originals[0];
    f.group.remove(a);
    expect(f.run(1).rows.map(r => r.by)).toEqual(['fallback', 'secondary']);
    expect(f.seen.map(r => [r.mirror, r.lid])).toEqual([[false, false]]);
    expect(f.seen[0].secondary).toBeCloseTo(1.45 + 0.60, 4);
    f.group.add(a);
    expect(f.run(2).rows.map(r => r.by)).toEqual(['primary', 'primary']);
    expect(f.hook.without).toEqual([]);
    const extra = flat(risenSeed);
    f.group.add(extra);
    f.camera.position.y = y - 0.25;
    expect(f.run(3).rows.map(r => r.by)).toEqual(['fallback', 'secondary']);
    expect(f.seen[0].lid).toBe(false);
    f.group.remove(extra);
    expect(f.run(4).rows.map(r => r.by)).toEqual(['primary', 'primary']);
    expect(f.seen[0].lid).toBe(true);
  });

  it('does not promote an admitted lower level, even with a rejected pure top, or lose a valid tied mixed seed', () => {
    const f = fixture(overWater, [anchor, low]);
    expect(f.run(0).rows.map(r => r.by)).toEqual(['primary', 'secondary']);
    f.group.remove(f.originals[0]);
    expect(f.run(1).rows.map(r => r.by)).toEqual(['fallback', 'secondary']);
    expect(f.seen.map(r => r.mirror)).toEqual([false]);
    f.group.add(f.originals[0]);
    expect(f.run(2).rows.map(r => r.by)).toEqual(['primary', 'secondary']);
    const dead = { ...anchor, part: 'dead tie' };
    const tie = fixture(overWater, [dead, high, low, anchor]);
    tie.group.remove(tie.originals[0]);
    expect(tie.run(0).rows.map(r => r.by)).toEqual(['fallback', 'primary', 'secondary', 'primary']);
  });

  it('a rejected spanning sheet cannot give an admitted small pool the risen treatment', () => {
    const eyes = [...seed.pose.p];
    const owner = { ...areaAt(areas, eyes)!, waterY: null, floorY: seed.pose.p[1] - 0.1 };
    const d = Math.max(...[0, 2].map(k => owner.bounds.max[k] - owner.bounds.min[k])) + 1;
    const span: BuiltWater = { ...seed, part: 'missing span', shape: { ...seed.shape, outline: [[-d, -d], [d, -d], [d, d], [-d, d]] } };
    const picture = pictureOf([span, seed], eyes);
    const group = new THREE.Scene();
    group.add(flat(seed));
    const hook = hookOf();
    const assembly = new SecondarySheets(look, sides, areas).assemble(picture, group, new THREE.PerspectiveCamera(),
      owner, 0, s => areaAt(areas, s.pose.p), s => hook.surfaceOf(s) ? null : 'no surface');
    expect(assembly.pool).not.toBeNull();
    expect(assembly.admitted.things).toEqual([seed]);
    expect(risenOf(picture, sides, assembly.pool!, owner, areas, w.mirrorKeepUnderM)).toBe(true);
    expect(risenOf(assembly.admitted, sides, assembly.pool!, owner, areas, w.mirrorKeepUnderM)).toBe(false);
  });

  // The four solid boxes of water in the rooms that sink whole. The part,
  // centre, depth and ordered local corners here are independent layout facts.
  const travelling = (part: string, x: number, y: number, z: number, hx: number, hz: number, depthM = 0.02): BuiltWater => ({
    is: 'water', standIn: false, unit: part.split('.')[0], part, pose: { p: [x, y, z], q: NO_TURN },
    shape: { kind: 'water', depthM, outline: [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]] },
  });
  const down = (m: number) => [
    travelling('flooded.water-of-the-flooded-room', 0, -1.2 - m, -34.5, 2.05, 4.4),
    travelling('sideroom.water-in-the-side-passage', -3.075, -1.2 - m, -36.7, 1.025, 0.5),
    travelling('heart.water-at-the-foot-of-the-steps', 0, -1.2 - m, -40.25, 0.7, 0.75),
    travelling('heart.puddle-in-front-of-the-altar', 0.05, -0.99 - m, -43.9, 1.15, 0.3),
  ];
  const rising = (y: number) => travelling('escape.the-rising-water',
    (-8.3 + 5.6) / 2, y, (-52.2 - 1) / 2, (5.6 + 8.3) / 2, (52.2 - 1) / 2, y + 2.5);
  const roots = [0, 1.6, -27.94];

  it('keeps the spanning flood at its true height before it clears the Hall floor, then uses the pool', () => {
    const s = rising(-0.125);
    const f = fixture(roots, [s]);
    const owner = areaAt(areas, roots)!;
    expect(owner.id).toBe('6');
    expect(boundedSheet(s, owner, areas)).toBe(false);
    expect(wetRoomOf(pictureOf([s], roots), sides, owner, w.mirrorKeepUnderM)).toBeNull();
    const expected = standInTriangles(pictureOf([s], roots), sides).water;
    expect(expected.length).toBe(18);
    f.controls.inspect = mesh => {
      expect(mesh!.visible).toBe(true);
      expect(mesh!.geometry.getAttribute('position').array).toEqual(expected);
    };
    expect(f.hook.surfaceOf(s)).toBe(true);
    expect(f.run(1).rows[0]).toMatchObject({ by: 'secondary', triangles: 2, submitted: true });
    expect(f.seen.map(r => [r.mirror, r.lid, r.hidden])).toEqual([[false, false, [true]]]);
    expect(f.hook.without).toEqual([]);
    const g = fixture(roots, [rising(0.5)]);
    // Risen water has two room draws and an intervening full-target air pass.
    // Observe the actual inputs during each render, before the uniforms unwind.
    const room: boolean[] = [];
    const draw = g.renderer.render;
    let reflected: THREE.WebGLRenderTarget | undefined;
    let misted: THREE.WebGLRenderTarget | undefined;
    Object.assign(g.renderer, { render: (scene: THREE.Object3D, camera: THREE.Camera) => {
      draw();
      room.push(scene === g.group);
      const target = g.renderer.getRenderTarget() as THREE.WebGLRenderTarget;
      if (scene !== g.group) {
        expect(camera).toBeInstanceOf(THREE.OrthographicCamera);
        expect(scene.children).toHaveLength(1);
        const plane = scene.children[0] as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
        expect(plane.material.uniforms.tColor.value).toBe(reflected!.texture);
        expect(plane.material.uniforms.tDepth.value).toBe(reflected!.depthTexture);
        expect(target).not.toBe(reflected);
        misted = target;
      } else if (g.renderer.clippingPlanes.length) {
        expect(camera).toBe(g.camera);
        expect(target.depthTexture).toBeInstanceOf(THREE.DepthTexture);
        expect(scene.getObjectByName('the water of a room')).toBeUndefined();
        reflected = target;
      } else {
        expect(camera).toBe(g.camera);
        const layers = scene.getObjectByName('the water of a room')!.children;
        expect(layers).toHaveLength(2);
        for (const layer of layers) {
          const material = (layer as THREE.Mesh).material as THREE.ShaderMaterial;
          expect(material.uniforms.tMirror.value).toBe(misted!.texture);
        }
      }
    } });
    expect(g.run(2).rows[0]).toMatchObject({ by: 'primary', submitted: true });
    expect(room).toEqual([true, false, true]);
    expect(g.seen.map(r => r.mirror)).toEqual([true, false, false]);
    expect(g.seen.filter((_, i) => room[i]).map(r => r.mirror)).toEqual([true, false]);
    expect(g.seen.map(r => r.hidden)).toEqual([[true], [true], [true]]);
    expect(g.seen.map(r => r.secondary)).toEqual([0, 0, 0]);
    expect(g.seen[2].primary).toBeCloseTo(13.9 * 51.2, 3);
    expect(g.hook.without).toEqual([]);
  });

  it('proves the original room coverage and exact drop, never a general extension of the boxes', () => {
    const hook = hookOf();
    for (const m of [1.299, 1.3, 1.301, 1.51, 1.511, 4.2, 10]) {
      const sheets = down(m);
      hook.setPicture(pictureOf(sheets, roots));
      expect(sheets.every(s => hook.surfaceOf(s))).toBe(true);
      expect(hook.without).toEqual([]);
    }
    const bad = down(10.00001);
    for (const s of [...down(10), rising(-0.125)]) {
      const [x, y, z] = s.pose.p;
      bad.push({ ...s, unit: 'other' }, { ...s, part: s.part + '-copy' }, { ...s, piece: 'extra' },
        { ...s, pose: { ...s.pose, p: [x + 0.001, y, z] } },
        { ...s, pose: { ...s.pose, p: [x, y, z + 0.001] } },
        { ...s, pose: { ...s.pose, q: [0, 1, 0, 0] } },
        { ...s, shape: { ...s.shape, depthM: s.shape.depthM! + 0.001 } },
        { ...s, shape: { ...s.shape, outline: s.shape.outline.map(([a, b]) => [a * 1.01, b] as const) } });
    }
    for (const s of bad) {
      expect(hook.surfaceOf(s), s.part).toBe(false);
      hook.setPicture(pictureOf([s], roots));
      expect(hook.without).toHaveLength(1);
    }
    const [first] = down(10);
    hook.setPicture(pictureOf([first, { ...first }], roots));
    expect(hook.without).toHaveLength(2);
    expect(hook.surfaceOf(first)).toBe(true);
  });

  it('submits a lowered passage below every area, retaining a real clean miss until its drawer recovers', () => {
    const s = down(10)[1];
    expect(areaAt(areas, s.pose.p)).toBeNull();
    const f = fixture(roots, [s]);
    const original = f.originals[0];
    const expected = standInTriangles(pictureOf([s], roots), sides).water;
    f.controls.inspect = mesh => expect(mesh!.geometry.getAttribute('position').array).toEqual(expected);
    expect(f.run(0).rows[0]).toMatchObject({ by: 'secondary', submitted: true, triangles: 2 });
    expect(f.seen[0].hidden).toEqual([true]);
    expect(f.seen[0].secondary).toBeCloseTo(2.05, 4);
    f.controls.inspect = mesh => expect(mesh).toBeUndefined();
    original.position.y += 0.001;
    expect(f.run(1).rows[0]).toMatchObject({ by: 'fallback', submitted: false });
    expect(f.seen[0].hidden).toEqual([false]);
    expect(f.hook.without).toHaveLength(1);
    f.run(1, LIGHT_VIEW);
    expect(f.hook.without).toHaveLength(1);
    expect(f.hook.surfaceOf(s)).toBe(true);
    original.position.set(...s.pose.p);
    f.controls.inspect = mesh => expect(mesh!.geometry.getAttribute('position').array).toEqual(expected);
    expect(f.run(2).rows[0].submitted).toBe(true);
    expect(f.hook.without).toEqual([]);
  });

  it('passes the four lowered sheets to the outdoor water mesh and hides only their guest flats', () => {
    const eyes = middle(areas.find(a => a.outside && areaAt(areas, middle(a)) === a)!);
    const sheets = down(10);
    const bad = { ...sheets[0], part: 'unrelated' };
    const picture = pictureOf([...sheets, bad], eyes);
    const hook = hookOf();
    const group = new THREE.Scene(), camera = new THREE.PerspectiveCamera();
    camera.position.set(eyes[0], eyes[1], eyes[2]);
    const originals = [...sheets, bad].map(flat);
    group.add(...originals);
    const spy = vi.spyOn(OutsideLook.prototype, 'setPicture');
    const sceneTarget = new THREE.WebGLRenderTarget(64, 36);
    try {
      hook.setPicture(picture);
      expect(spy.mock.calls[0][0].things).toEqual(sheets);
      const outside = spy.mock.contexts[0] as unknown as { water: THREE.Mesh; surround: THREE.WebGLRenderTarget };
      // Supply the environment target; no PMREM calculation or GL context in this test.
      outside.surround = sceneTarget;
      const expected = standInTriangles(pictureOf(sheets, eyes), sides).water;
      expect(expected.length).toBe(72);
      let target: unknown, calls = 0;
      const renderer = {
        shadowMap: {}, clippingPlanes: [], setClearColor: () => {}, clear: () => {},
        setRenderTarget: (t: unknown) => { target = t; },
        render: (scene: THREE.Scene) => {
          if (target !== sceneTarget) return;
          calls++;
          expect(scene.children).toContain(outside.water);
          expect(outside.water.visible).toBe(true);
          expect(group.parent).not.toBeNull();
          expect(originals.map(m => m.visible)).toEqual([false, false, false, false, true]);
          const data = outside.water.geometry.getAttribute('position').array;
          expect(data.length).toBe(18 + expected.length);
          expect(Array.from(data).slice(18)).toEqual(Array.from(expected));
        },
      };
      const ctx = { frame: { renderer, width: 64, height: 36 }, camera, sceneTarget, sample: { index: 0, count: 1, dither: 0 },
        time: 1, width: 64, height: 36, diagnostic: null, accumulate: () => {} } as unknown as SampleContext;
      hook.beginFrame(ctx.frame, 1, 1);
      hook.drawSample(ctx, { group, picture, camera });
      expect(calls).toBe(1);
      expect(group.parent).toBeNull();
      expect(originals.every(m => m.visible)).toBe(true);
      expect(hook.without.map(row => row.part)).toEqual([bad.part]);
    } finally { spy.mockRestore(); sceneTarget.dispose(); }
  });

  it('uses one outdoor list for distinct-height duplicate rejection, cache and acceptance', () => {
    const a = areas.find(b => b.outside && areaAt(areas, middle(b)) === b)!;
    const eyes = middle(a);
    const y = areas.find(b => b.outside && b.waterY !== null)!.waterY!;
    const [x, , z] = eyes;
    const height = [eyes[1], (eyes[1] + a.bounds.max[1]) / 2, (eyes[1] + a.bounds.min[1]) / 2]
      .find(h => Math.abs(h - y) > w.mirrorKeepUnderM && areaAt(areas, [x, h, z]) === a)!;
    const first: BuiltWater = { ...seed, pose: { p: [x, height, z], q: NO_TURN } };
    const other = { ...first, part: 'distinct' };
    const hook = hookOf();
    expect(hook.surfaceOf(first)).toBe(true);
    const spy = vi.spyOn(OutsideLook.prototype, 'setPicture');
    try {
      hook.setPicture(pictureOf([first, { ...first }, other], eyes));
      expect(hook.without).toHaveLength(2);
      expect(spy.mock.calls[0][0].things).toEqual([other]);
      hook.setPicture(pictureOf([other], eyes));
      expect(spy).toHaveBeenCalledTimes(1);
      hook.setPicture(pictureOf([first, other], eyes));
      expect(spy.mock.calls[1][0].things).toEqual([first, other]);
      expect(hook.without).toEqual([]);
      hook.setPicture(pictureOf([first, first, other], eyes));
      expect(spy.mock.calls[2][0].things).toEqual([other]);
    } finally { spy.mockRestore(); }
  });

  it('restores the entry target on late errors and never certifies coverage on a failed sample', () => {
    const f = fixture(overWater, [high, { ...high, part: 'under cover' }]);
    f.controls.fail = 'accumulate';
    expect(() => f.run(0)).toThrow('accumulate');
    expect(f.renderer.getRenderTarget()).toBe(f.initialTarget);
    expect(f.hook.waterSample.phase).toBe('accumulation failed');
    expect(f.hook.waterSample.rows[1].why).toContain('unconfirmed');
    f.controls.fail = '';
    const stop = () => { throw new Error('cleanup error'); };
    f.group.addEventListener('childremoved', stop);
    try {
      expect(() => f.run(1)).toThrow('cleanup error');
      expect(f.renderer.getRenderTarget()).toBe(f.initialTarget);
      expect(f.hook.waterSample.phase).toBe('cleanup failed');
      f.controls.fail = 'main';
      expect(() => f.run(2)).toThrow('main');
      expect(f.renderer.getRenderTarget()).toBe(f.initialTarget);
    } finally { f.group.removeEventListener('childremoved', stop); }
    f.controls.fail = '';
    expect(f.run(3).phase).toBe('returned');
  });

  it('legacy RoomWater callers still hide and restore a built drawer for both passes without a selection', () => {
    const water = new RoomWater(look, sides, 2);
    const picture = pictureOf([anchor], overWater);
    expect(water.set(picture, room)).toBe(true);
    const group = new THREE.Scene();
    const sheet = flat(anchor);
    group.add(sheet);
    const camera = new THREE.PerspectiveCamera();
    camera.position.set(overWater[0], overWater[1], overWater[2]);
    const renderer = { clippingPlanes: [], setRenderTarget: () => {}, setClearColor: () => {}, clear: () => {},
      render: () => expect(sheet.visible).toBe(false) };
    const ctx = { frame: { renderer }, camera, time: 0, width: 64, height: 36 } as unknown as SampleContext;
    const lights = { cones: [], soft: new THREE.HemisphereLight() };
    const dry = water.begin(ctx, group, room, lights, { uLookSee: { value: 1 } });
    expect(sheet.visible).toBe(false);
    dry();
    expect(sheet.visible).toBe(true);
    const up = water.beginUnder(ctx, group, lights, [0.1, 0.2, 0.3]);
    expect(sheet.visible).toBe(false);
    up();
    expect(sheet.visible).toBe(true);
  });

  it('builds the pool from an unrepresented stand-in, not from a rejected drawer or a missing built sheet', () => {
    const s = sheetAt('declared pool', mid[0], room.waterY, mid[2]);
    const owner = areaAt(areas, overWater)!;
    const choose = new SecondarySheets(look, sides, areas);
    const group = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera();
    const pick = (...things: unknown[]) => choose.assemble(pictureOf(things, overWater), group, camera,
      owner, 1, b => areaAt(areas, b.pose.p), () => null);
    const declared = pick(s);
    expect(declared.pool?.waterY).toBe(room.waterY);
    expect(declared.primary.triangles).toEqual(standInTriangles(pictureOf([s], overWater), sides).water);
    expect(declared.primary.hide.size).toBe(0);
    expect(declared.rows).toEqual([]);
    expect(pick(s, s).pool).toBeNull();
    const built = builtWaterOf(s);
    const lost = pick(built);
    expect(lost.pool).toBeNull();
    expect(lost.rows[0]).toMatchObject({ by: 'fallback', submitted: false, matteSubmitted: false });
    expect(pick(s, low).pool).toBeNull();
    const raw = flat(built);
    raw.userData = { unit, part: s.part, piece: null, standIn: true };
    group.add(raw);
    raw.visible = false;
    expect(pick(s).pool).toBeNull();
    raw.visible = true;
    expect(pick(s).primary.hide.has(raw)).toBe(true);
    const nest = new THREE.Group();
    group.add(nest);
    nest.add(raw);
    expect(pick(s).pool).toBeNull();
    group.remove(nest);
    expect(pick(s).pool?.waterY).toBe(room.waterY);
  });

  it('does not make a second mirror over an orphan or a missing high stand-in above live water', () => {
    const s = sheetAt('pool', mid[0], room.waterY, mid[2]);
    const more = sheetAt('raised', mid[0], room.waterY + 2 * w.mirrorKeepUnderM, mid[2]);
    const group = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera();
    const choose = new SecondarySheets(look, sides, areas);
    const pick = (things: unknown[]) => choose.assemble(pictureOf(things, overWater), group, camera,
      areaAt(areas, overWater)!, 1, b => areaAt(areas, b.pose.p), () => null);
    group.add(new THREE.PointLight());
    expect(pick([s]).pool?.waterY).toBe(room.waterY);
    const raw = flat(builtWaterOf(s));
    group.add(raw);
    raw.userData = { unit, part: 'orphan', piece: null, standIn: true };
    expect(pick([s]).pool).toBeNull();
    delete raw.userData.part;
    expect(pick([s]).primary.triangles.length).toBe(0);
    raw.userData.part = s.part;
    expect(pick([s]).primary.hide.has(raw)).toBe(true);
    const missing = pick([s, more]);
    expect(missing.pool).toBeNull();
    expect(missing.primary.hide.size).toBe(0);
    expect(raw.visible).toBe(true);
    expect(pick([s]).pool?.waterY).toBe(room.waterY);
  });

  it('keeps the carried point light through mirror and main, restoring sun and prior darkness even on error', () => {
    const f = fixture(overWater, [anchor]);
    const sun = f.group.children.find(o => o instanceof THREE.DirectionalLight)!;
    const lamp = new THREE.PointLight(), off = new THREE.AmbientLight();
    off.visible = false;
    f.group.add(lamp, off);
    const states: boolean[][] = [];
    f.controls.inspect = () => { states.push([sun.visible, lamp.visible, off.visible]); };
    f.controls.fail = 'main';
    expect(() => f.run(0)).toThrow('main');
    expect([sun.visible, lamp.visible, off.visible]).toEqual([true, true, false]);
    f.controls.fail = '';
    f.run(1);
    expect(states).toEqual(Array(4).fill([false, true, false]));
    expect([sun.visible, lamp.visible, off.visible]).toEqual([true, true, false]);
  });
});
