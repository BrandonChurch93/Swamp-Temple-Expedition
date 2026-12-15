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

// The rings of a room's water (the lead's ruling LR-12 of Dec 14, 2026, point 6). The rows of this ruling stand
// together from here to the end of the file.
import { ringLines, ringNumbers, ringSlots, swampWaterLines, type Ring } from '../../src/world/outside.ts';
import { poolRingLines, sheetGapM } from '../../src/world/pool.ts';

describe('the rings of a room\'s water', () => {
  const count = Math.max(1, w.ringMax);
  const sheetsOf = (water: RoomWater) => [water.under, water.over, water.below];
  const rowsOf = (text: string) => text.split('\n').filter((row) => row.trim() !== '');

  it('takes the rings by the look file\'s own numbers for the water, the same on its three sheets, and before a ring is handed in every slot is noughts', () => {
    const water = new RoomWater(look, sides, 1);
    const [under, over, below] = sheetsOf(water);
    for (const m of [under, below]) for (const name of ['uTime', 'uRings', 'uRing', 'uRingSlope']) expect(m.uniforms[name]).toBe(over.uniforms[name]);
    const u = over.uniforms;
    const at = u.uRings.value as THREE.Vector4[];
    expect(at).toHaveLength(count);
    for (const slot of at) expect(slot.toArray()).toEqual([0, 0, 0, 0]);
    expect((u.uRing.value as THREE.Vector4).toArray()).toEqual([w.ringSpeedMps, w.ringLengthM, w.ringWidthM, w.ringLifeSeconds]);
    expect((u.uRingSlope.value as THREE.Vector2).toArray()).toEqual([w.ringSlope, 0]);
    expect(ringNumbers(w)).toEqual({ ring: [w.ringSpeedMps, w.ringLengthM, w.ringWidthM, w.ringLifeSeconds], slope: [w.ringSlope, 0] });
    expect(u.uTime.value).toBe(0);
  });

  it('fills a slot for each standing mark that has started by the time of the drawing, the newest first, sets the rings\' clock to that time, and empties the slots again when none is handed in', () => {
    const water = new RoomWater(look, sides, 1);
    const u = water.over.uniforms;
    const at = u.uRings.value as THREE.Vector4[];
    const rings: Ring[] = [
      { x: 1, z: 2, bornSeconds: 3, strength: 0.5 },
      { x: 4, z: 5, bornSeconds: 6, strength: 0.75 },
      { x: 7, z: 8, bornSeconds: 9.5, strength: 1 },
    ];
    water.setRings(rings, 9);
    // The newest of those that have started stands first; the one born after the time is not drawn yet.
    expect(at.map((slot) => slot.toArray())).toEqual([[4, 5, 6, 0.75], [1, 2, 3, 0.5], ...Array.from({ length: count - 2 }, () => [0, 0, 0, 0])]);
    expect(at.map((slot) => slot.toArray())).toEqual(ringSlots(rings, count, 9));
    expect(u.uTime.value).toBe(9);
    // Each ring is as old on the sheets as its mark is at the time: the clock less its birth.
    expect((u.uTime.value as number) - at[0].z).toBe(3);
    expect((u.uTime.value as number) - at[1].z).toBe(6);
    // The same list in another order gives the same slots: the order never rests on the order of the list.
    water.setRings([...rings].reverse(), 9);
    expect(at.map((slot) => slot.toArray())).toEqual(ringSlots(rings, count, 9));
    // More rings than the sheets can take: the newest stay.
    const many: Ring[] = Array.from({ length: count + 3 }, (_, i) => ({ x: i, z: -i, bornSeconds: i, strength: 1 }));
    water.setRings(many, count + 10);
    expect(at.map((slot) => slot.z)).toEqual(Array.from({ length: count }, (_, i) => count + 2 - i));
    // No mark in the water: every slot is noughts again, and only the clock has moved.
    water.setRings([], 11);
    for (const slot of at) expect(slot.toArray()).toEqual([0, 0, 0, 0]);
    expect(u.uTime.value).toBe(11);
  });

  it('places the rings by the rule of the swamp\'s water: the newest first, then by place, of those that have started the first that fit, and an empty slot is noughts', () => {
    const a = { x: 2, z: 1, bornSeconds: 4, strength: 0.25 };
    const b = { x: 1, z: 9, bornSeconds: 4, strength: 0.5 };
    const c = { x: 1, z: 3, bornSeconds: 4, strength: 0.75 };
    const d = { x: 0, z: 0, bornSeconds: 8, strength: 1 };
    expect(ringSlots([a, b, c, d], 3, 5)).toEqual([[1, 3, 4, 0.75], [1, 9, 4, 0.5], [2, 1, 4, 0.25]]);
    expect(ringSlots([a, b, c, d], 3, 8)).toEqual([[0, 0, 8, 1], [1, 3, 4, 0.75], [1, 9, 4, 0.5]]);
    expect(ringSlots([a, d], 3, 3.9)).toEqual([[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]);
    expect(ringSlots([], 2, 100)).toEqual([[0, 0, 0, 0], [0, 0, 0, 0]]);
    // The list handed in stands as it stood.
    const list = [a, b, c, d];
    ringSlots(list, 3, 8);
    expect(list).toEqual([a, b, c, d]);
    // The swamp's water places its own by the same words (outside.ts, `setRings` and `placeRings`).
    const source = readFileSync(resolve(root, 'src/world/outside.ts'), 'utf8');
    expect(source).toContain('this.rings = [...rings].sort((x, y) => y.bornSeconds - x.bornSeconds || x.x - y.x || x.z - y.z);');
    expect(source).toContain('const started = this.rings.filter((ring) => ring.bornSeconds <= this.seconds);');
    expect(source).toContain('if (ring) slot.set(ring.x, ring.z, ring.bornSeconds, ring.strength); else slot.set(0, 0, 0, 0);');
  });

  it('draws them by the lines of the swamp\'s water: every line of the rings stands in the swamp\'s lines, in the swamp\'s order, and the swamp\'s loop holds nothing more than the parting of what rides its water', () => {
    const swamp = swampWaterLines(w);
    const pars = rowsOf(ringLines.pars(count));
    const sum = rowsOf(ringLines.sum(count));
    expect(pars).toEqual(['uniform float uTime;', `uniform vec4 uRings[${count}];`, 'uniform vec4 uRing;', 'uniform vec2 uRingSlope;']);
    const swampRows = swamp.split('\n');
    for (const row of [...pars, ...sum]) expect(swampRows.filter((r) => r === row).length, row).toBeGreaterThanOrEqual(1);
    // The swamp's loop of the rings, from its first row to the row that closes it.
    const from = swampRows.indexOf(sum[0]);
    expect(from).toBeGreaterThan(0);
    const to = swampRows.indexOf('  }', from);
    const loop = swampRows.slice(from, to + 1);
    const more = loop.filter((row) => !sum.includes(row));
    expect(loop.filter((row) => sum.includes(row))).toEqual(sum);
    // What the swamp's loop holds beside: the opening under a ring of what rides the water, and the row that says so.
    expect(more).toHaveLength(2);
    expect(more[0].trim().startsWith('//')).toBe(true);
    expect(more[1].trim().startsWith('open = max(open, uPart')).toBe(true);
    // A room's water has nothing that rides it: no word of the parting in the rings' lines.
    for (const word of ['open', 'uPart', 'glint']) expect(ringLines.pars(count) + ringLines.sum(count)).not.toContain(word);
  });

  it('lays the lines once into each of the three sheets and changes no other letter of a room\'s water; a line that is gone or doubled is an error', () => {
    const water = new RoomWater(look, sides, 1);
    const pars = ringLines.pars(count);
    const sum = ringLines.sum(count);
    const texts = sheetsOf(water).map((m) => m.fragmentShader);
    for (const text of texts) {
      expect(text.split(pars).length).toBe(2);
      expect(text.split(sum).length).toBe(2);
      // The slots and the numbers stand before the sheets' own fade; the loop after the wakes' loop and before the top's own ripples.
      expect(text).toContain(`${pars}uniform vec2 uFade;\n`);
      expect(text).toContain(`${sum}  // The top's own small ripples:`);
      expect(text.indexOf('vec4 wake = uWakes[i];')).toBeGreaterThan(0);
      expect(text.indexOf(sum)).toBeGreaterThan(text.indexOf('vec4 wake = uWakes[i];'));
      expect(text.indexOf(sum)).toBeGreaterThan(text.indexOf('vec2 dy = dFdy(vWorld.xz);'));
      expect(text.indexOf('vec2 dy = dFdy(vWorld.xz);')).toBeGreaterThan(text.indexOf('  vec2 g = '));
      expect(text).not.toContain('glint');
      // Less the two pieces the text names no ring, and with them laid again it is the same text, letter for letter.
      const bare = text.replace(pars, '').replace(sum, '');
      for (const word of ['uRings', 'uRing', 'uRingSlope', 'uTime']) expect(bare).not.toContain(word);
      expect(poolRingLines(bare, count)).toBe(text);
      expect(() => poolRingLines(text.replace('uniform vec2 uFade;\n', ''), count)).toThrow(/uniform vec2 uFade;.* 0 times/);
      expect(() => poolRingLines(bare.replace('uniform vec2 uFade;\n', 'uniform vec2 uFade;\nuniform vec2 uFade;\n'), count)).toThrow(/uniform vec2 uFade;.* 2 times/);
      expect(() => poolRingLines(bare.replace('  // The top\'s own small ripples:', '  // The top\'s small ripples:'), count)).toThrow(/small ripples.* 0 times/);
    }
    // The three sheets hold the same lines of the rings; the eye's side of the sheet changes nothing of them.
    expect(new Set(texts.map((text) => text.slice(text.indexOf(sum), text.indexOf(sum) + sum.length))).size).toBe(1);
  });

  it('is handed the rings and their time while a sample is drawn, and the sample\'s own time stays the sheets\' time for their ripples', () => {
    const water = new RoomWater(look, sides, 2);
    const picture = pictureOf([sheetAt('room.water', mid[0], room.waterY, mid[2])], overWater);
    expect(water.set(picture, room)).toBe(true);
    water.setRings([{ x: mid[0], z: mid[2], bornSeconds: 1, strength: 1 }], 2.5);
    const renderer = { clippingPlanes: [], setRenderTarget: () => undefined, setClearColor: () => undefined, clear: () => undefined, render: () => undefined };
    const ctx = { frame: { renderer }, camera: new THREE.PerspectiveCamera(), time: 2.5, width: 64, height: 36 } as unknown as SampleContext;
    const group = new THREE.Group();
    const dry = water.begin(ctx, group, room, { cones: [], soft: new THREE.HemisphereLight(0xffffff, 0x000000, 0.5) }, { uLookSee: { value: w.seeIntoM } });
    const u = water.under.uniforms;
    expect((u.uRipple.value as THREE.Vector4).w).toBe(2.5);
    expect(u.uTime.value).toBe(2.5);
    expect((u.uRings.value as THREE.Vector4[])[0].toArray()).toEqual([mid[0], mid[2], 1, 1]);
    dry();
    // After the sample the rings stand as they were handed in: the next sample of the same frame draws the same.
    expect((u.uRings.value as THREE.Vector4[])[0].toArray()).toEqual([mid[0], mid[2], 1, 1]);
  });

  // The lead's rulings LR-15 of Dec 14, 2026, point 2, and LR-21, point 7: a ring belongs to the water it began on.
  // The look gives the rings a count of slots, and rings stand wherever a thing met water; on a room's sheets the
  // slots go to the rings begun on that room's own water alone, and the slots left over go to nobody.
  const noughts = (n: number) => Array.from({ length: n }, () => [0, 0, 0, 0]);

  it('draws the ring that stands in the room\'s water though as many newer rings as the sheets can take stand far off, and gives those not one slot: the slots left over stay noughts', () => {
    const water = new RoomWater(look, sides, 1);
    const at = water.over.uniforms.uRings.value as THREE.Vector4[];
    expect(water.set(pictureOf([sheetAt('room.water', mid[0], room.waterY, mid[2])], overWater), room)).toBe(true);
    const own: Ring = { x: mid[0], z: mid[2], bornSeconds: 1, strength: 0.5 };
    // As many newer rings as there are slots, each born after the room's and tens of metres off.
    const far: Ring[] = Array.from({ length: count }, (_, i) => ({ x: mid[0] + 60 + i, z: mid[2] + 60, bornSeconds: 2 + i / 10, strength: 1 }));
    water.setRings([...far, own], 5);
    const drawn = at.map((slot) => slot.toArray());
    expect(drawn).toContainEqual([own.x, own.z, own.bornSeconds, own.strength]);
    expect(drawn[0]).toEqual([own.x, own.z, own.bornSeconds, own.strength]);
    // The slots left over go to nobody: every one is noughts, and no ring begun off the room's water is among the slots.
    expect(drawn.slice(1)).toEqual(noughts(count - 1));
    for (const ring of far) expect(drawn).not.toContainEqual([ring.x, ring.z, ring.bornSeconds, ring.strength]);
    // The same list in another order gives the same slots.
    water.setRings([own, ...[...far].reverse()], 5);
    expect(at.map((slot) => slot.toArray())).toEqual(drawn);
    // The far rings alone: the room's water draws none of them.
    water.setRings(far, 5);
    expect(at.map((slot) => slot.toArray())).toEqual(noughts(count));
  });

  it('counts a ring as the room\'s own by the look\'s own number: begun on the room\'s sheets in the ground plan, no farther from them than the look\'s measure of at-the-water; among those the newest first, none before it has started, and no ring for being within a ring\'s run of the water', () => {
    const nearM = w.mirrorKeepUnderM;
    const reachM = w.ringSpeedMps * w.ringLifeSeconds;
    expect(nearM).toBeGreaterThan(0);
    // A ring runs farther in its life than the measure of at-the-water: a place between the two is off the water and within a ring's run of it.
    expect(reachM).toBeGreaterThan(nearM);
    const water = new RoomWater(look, sides, 1);
    const at = water.over.uniforms.uRings.value as THREE.Vector4[];
    expect(water.set(pictureOf([sheetAt('room.water', mid[0], room.waterY, mid[2])], overWater), room)).toBe(true);
    // The sheet lies `half` each way about the room's middle: its edge toward +x stands at mid + half.
    const edge = mid[0] + half;
    const inside: Ring = { x: mid[0], z: mid[2], bornSeconds: 1, strength: 0.25 };
    const within: Ring = { x: edge + nearM - 0.01, z: mid[2], bornSeconds: 2, strength: 0.5 };
    const beyond: Ring = { x: edge + nearM + 0.01, z: mid[2], bornSeconds: 3, strength: 0.75 };
    // Off the water, and nearer it than a ring runs in its life: a ring the reach of LR-14 would have placed first.
    const inReach: Ring = { x: edge + (nearM + reachM) / 2, z: mid[2], bornSeconds: 3.5, strength: 0.9 };
    const unborn: Ring = { x: mid[0], z: mid[2] + 0.1, bornSeconds: 9, strength: 1 };
    const far: Ring[] = Array.from({ length: count }, (_, i) => ({ x: mid[0] - 80, z: mid[2] - 80 - i, bornSeconds: 4 + i / 10, strength: 1 }));
    water.setRings([...far, beyond, inReach, inside, within, unborn], 6);
    const drawn = at.map((slot) => slot.toArray());
    // The two begun on the water stand first, the newer of them before the older, and every other slot is noughts:
    // the one a hair too far, the one within a ring's run, the far ones and the one not born yet are nowhere.
    expect(drawn[0]).toEqual([within.x, within.z, 2, 0.5]);
    expect(drawn[1]).toEqual([inside.x, inside.z, 1, 0.25]);
    expect(drawn.slice(2)).toEqual(noughts(count - 2));
    expect(drawn).not.toContainEqual([beyond.x, beyond.z, 3, 0.75]);
    expect(drawn).not.toContainEqual([inReach.x, inReach.z, 3.5, 0.9]);
    expect(drawn).not.toContainEqual([unborn.x, unborn.z, 9, 1]);
    for (const ring of far) expect(drawn).not.toContainEqual([ring.x, ring.z, ring.bornSeconds, ring.strength]);
    // With slots to spare the rings begun off the water are still not drawn: a spare slot goes to nobody.
    water.setRings([beyond, inside, within, inReach], 6);
    expect(at.map((slot) => slot.toArray())).toEqual([[within.x, within.z, 2, 0.5], [inside.x, inside.z, 1, 0.25], ...noughts(count - 2)]);
    // Once it has started, the ring born later on the water stands first.
    water.setRings([inside, within, unborn], 9);
    expect(at.map((slot) => slot.toArray()).slice(0, 3)).toEqual([[unborn.x, unborn.z, 9, 1], [within.x, within.z, 2, 0.5], [inside.x, inside.z, 1, 0.25]]);
    // The way to the sheets is the way in the ground plan: nought on a sheet, the way to an edge beside it, the way to a corner off it.
    const sheet = water.lid.geometry.getAttribute('position').array;
    // (The sheets' own numbers are single floats: the ways are held to a hundredth of a millimetre.)
    expect(sheetGapM(sheet, mid[0], mid[2])).toBe(0);
    expect(sheetGapM(sheet, edge - 0.01, mid[2] + half - 0.01)).toBe(0);
    expect(sheetGapM(sheet, edge + 2, mid[2])).toBeCloseTo(2, 5);
    expect(sheetGapM(sheet, edge + 3, mid[2] + half + 4)).toBeCloseTo(5, 5);
    expect(sheetGapM(sheet, mid[0], mid[2] - half - 1.5)).toBeCloseTo(1.5, 5);
    expect(sheetGapM([], 0, 0)).toBe(Infinity);
    // A triangle with no ground is a line: the way to it is the way to that line's piece, never nought beside it.
    expect(sheetGapM([0, 0, 0, 1, 0, 0, 2, 0, 0], 5, 0)).toBeCloseTo(3, 9);
  });

  it('asks again which rings began on the water when the room\'s sheets change, and before any sheet is taken places the rings as the swamp\'s water does', () => {
    const water = new RoomWater(look, sides, 1);
    const at = water.over.uniforms.uRings.value as THREE.Vector4[];
    const own: Ring = { x: mid[0], z: mid[2], bornSeconds: 1, strength: 0.5 };
    // As many newer rings as there are slots, tens of metres off, all within a quarter of a sheet's width of one place.
    const there = [mid[0] + 60 + half, mid[2] + 60];
    const far: Ring[] = Array.from({ length: count }, (_, i) => ({ x: there[0] + (i / count - 0.5) * half, z: there[1], bornSeconds: 2 + i / 10, strength: 1 }));
    // No sheet yet: there is no water to begin on, the newest fill the slots, and the room's ring, the oldest, is not among them.
    water.setRings([...far, own], 5);
    expect(at.map((slot) => slot.toArray())).toEqual(ringSlots([...far, own], count, 5));
    expect(at.map((slot) => slot.toArray())).not.toContainEqual([own.x, own.z, 1, 0.5]);
    // The room's sheets are taken after the rings were handed in (as a frame does: src/world/index.ts): the same rings
    // are placed anew, and now the room's ring alone is drawn.
    expect(water.set(pictureOf([sheetAt('room.water', mid[0], room.waterY, mid[2])], overWater), room)).toBe(true);
    expect(at.map((slot) => slot.toArray())).toEqual([[own.x, own.z, 1, 0.5], ...noughts(count - 1)]);
    expect(water.over.uniforms.uTime.value).toBe(5);
    // Sheets that lie where the far rings stand: now those began on the water, each is drawn, the newest first, and
    // the ring of the sheets that were is drawn no more.
    const other = { bounds: { min: [there[0] - 3 * half, room.bounds.min[1], there[1] - 3 * half], max: [there[0] + 3 * half, room.bounds.max[1], there[1] + 3 * half] }, waterY: room.waterY, bedY: room.bedY } as typeof room;
    expect(water.set(pictureOf([sheetAt('room.water', there[0], room.waterY, there[1])], overWater), other)).toBe(true);
    expect(at.map((slot) => slot.toArray())).toEqual(ringSlots(far, count, 5));
    expect(at.map((slot) => slot.toArray())).toEqual(ringSlots([...far, own], count, 5));
    expect(at.map((slot) => slot.toArray())).not.toContainEqual([own.x, own.z, 1, 0.5]);
    // One ring fewer on those sheets: its slot stays noughts, and the room's old ring does not take it.
    water.setRings([...far.slice(1), own], 5);
    expect(at.map((slot) => slot.toArray())).toEqual([...ringSlots(far.slice(1), count, 5).slice(0, count - 1), [0, 0, 0, 0]]);
  });

  it('leaves the swamp\'s own choice as it stands: the placing takes three words and no word of what is near, the newest first; a room that hands in its own rings alone changes which rings are placed, never their order', () => {
    const rings: Ring[] = Array.from({ length: 5 }, (_, i) => ({ x: i, z: 10 * i, bornSeconds: i, strength: (i + 1) / 5 }));
    expect(ringSlots(rings, 3, 10)).toEqual([[4, 40, 4, 1], [3, 30, 3, 0.8], [2, 20, 2, 0.6]]);
    // The fourth word is gone (the lead's ruling LR-21, point 7: a word nobody reads does not stay).
    expect(ringSlots.length).toBe(3);
    // All of them handed in, or none: the swamp's own order, or noughts.
    expect(ringSlots(rings.filter(() => true), 3, 10)).toEqual(ringSlots(rings, 3, 10));
    expect(ringSlots(rings.filter(() => false), 3, 10)).toEqual([[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]);
    // A water's own rings alone: those are placed, the newest first, and the slots left over are noughts, not other rings.
    expect(ringSlots(rings.filter((ring) => ring.x === 0), 3, 10)).toEqual([[0, 0, 0, 0.2], [0, 0, 0, 0], [0, 0, 0, 0]]);
    expect(ringSlots(rings.filter((ring) => ring.x <= 1), 3, 10)).toEqual([[1, 10, 1, 0.4], [0, 0, 0, 0.2], [0, 0, 0, 0]]);
    // An own ring that has not started is not drawn, and no other ring takes its slot.
    expect(ringSlots(rings.filter((ring) => ring.x === 4), 3, 3.5)).toEqual([[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]);
    // The swamp's water places its own by the rows it was (outside.ts, `setRings`, `placeRings`), and does not call the placing of the rooms.
    const source = readFileSync(resolve(root, 'src/world/outside.ts'), 'utf8');
    expect(source).toContain('this.rings = [...rings].sort((x, y) => y.bornSeconds - x.bornSeconds || x.x - y.x || x.z - y.z);');
    expect(source.split('ringSlots(').length).toBe(2);
    // A room's water hands the placing its own rings and three words.
    const pool = readFileSync(resolve(root, 'src/world/pool.ts'), 'utf8');
    expect(pool.split('ringSlots(').length).toBe(2);
    expect(pool).toContain('ringSlots(own, at.length, this.ringSeconds)');
  });

  // The layout's own two waters of the heart (the lead's ruling LR-21, point 7): every place and height below is read
  // from world/layout.json; no number of the layout is typed here.
  it('never places a ring begun on one water of the heart on the other: the water at the foot of the steps and the puddle in front of the altar, each taken as the room\'s water in turn', () => {
    type Solid = { name: string; kind?: string; shape?: string; centre: number[]; size: number[]; turn_y_deg?: number };
    const heart = (layout.areas as unknown as { bounds: { min: number[]; max: number[] }; solids?: Solid[] }[]).find((a) => (a.solids ?? []).some((s) => s.name === 'Puddle in front of the altar'))!;
    const waters = (heart.solids ?? []).filter((s) => s.kind === 'water');
    expect(waters.map((s) => s.name).sort()).toEqual(['Puddle in front of the altar', 'Water at the foot of the steps']);
    const nearM = w.mirrorKeepUnderM;
    const topOf = (s: Solid) => s.centre[1] + s.size[1] / 2;
    const cornersOf = (s: Solid) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, k]) => [s.centre[0] + i * s.size[0] / 2, s.centre[2] + k * s.size[2] / 2]);
    // Each as a folder hands a sheet of water: its outline about its middle, at the height of its top; neither is turned.
    const things = waters.map((s, i) => {
      expect(s.shape).toBe('box');
      expect(s.turn_y_deg ?? 0).toBe(0);
      return { is: 'standin' as const, part: `heart.water.${i}`, unit, standIn: true as const, shape: { kind: 'water' as const, outline: cornersOf(s).map(([x, z]) => [x - s.centre[0], z - s.centre[2]]) as [number, number][], depthM: null }, pose: { p: [s.centre[0], topOf(s), s.centre[2]] as [number, number, number], q: NO_TURN } };
    });
    // The two stand at two heights, farther apart than the look's measure of at-the-water: they are two waters.
    expect(Math.abs(topOf(waters[0]) - topOf(waters[1]))).toBeGreaterThan(nearM);
    const eyes = [(heart.bounds.min[0] + heart.bounds.max[0]) / 2, heart.bounds.max[1], (heart.bounds.min[2] + heart.bounds.max[2]) / 2];
    waters.forEach((mine, k) => {
      const theirs = waters[1 - k];
      const water = new RoomWater(look, sides, 1);
      const at = water.over.uniforms.uRings.value as THREE.Vector4[];
      // The picture holds both, as the heart's does; the room's water is this one, by its height.
      expect(water.set(pictureOf(things, eyes), { bounds: heart.bounds, waterY: topOf(mine), bedY: heart.bounds.min[1] }), mine.name).toBe(true);
      const sheet = water.lid.geometry.getAttribute('position').array;
      // The sheets taken are this water's own, and the other lies off them in the ground plan by more than the measure, at its middle and at every corner.
      expect(sheetGapM(sheet, mine.centre[0], mine.centre[2]), mine.name).toBe(0);
      for (const [x, z] of [[theirs.centre[0], theirs.centre[2]], ...cornersOf(theirs)]) expect(sheetGapM(sheet, x, z), mine.name).toBeGreaterThan(nearM);
      // Rings begun on the other water, at its middle and at its corners, each newer than this water's own ring.
      const own: Ring = { x: mine.centre[0], z: mine.centre[2], bornSeconds: 1, strength: 0.5 };
      const begunThere: Ring[] = [[theirs.centre[0], theirs.centre[2]], ...cornersOf(theirs)].map(([x, z], i) => ({ x, z, bornSeconds: 2 + i / 10, strength: 1 }));
      water.setRings(begunThere, 5);
      expect(at.map((slot) => slot.toArray()), mine.name).toEqual(noughts(count));
      water.setRings([...begunThere, own], 5);
      expect(at.map((slot) => slot.toArray()), mine.name).toEqual([[own.x, own.z, 1, 0.5], ...noughts(count - 1)]);
      for (const ring of begunThere) expect(at.map((slot) => slot.toArray()), mine.name).not.toContainEqual([ring.x, ring.z, ring.bornSeconds, ring.strength]);
    });
  });
});
