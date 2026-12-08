// A roof's share of a room's soft light (src/world/surfaces.ts, `inside.bounceRoofByArea` of the look file): the
// room's soft light comes from below `inside.bounceBelowTimes` as strong as from above (src/world/inside.ts), so a
// face that looks down is the lightest stone of a room. Inside the box of a room's bounds a face that looks straight
// down keeps the room's own share of the soft light, a face that looks along the ground or up keeps it whole, eased
// out beyond the box as the room's own times are. A room without a row lights its roof as before the table stood.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { readLook } from '../../src/world/look.ts';
import { roomLines, roomRoofAt, roomRoofLines, roomSoftOf, roomTintLines, surfaceMaterial, surfaceNames, thrownUniforms } from '../../src/world/surfaces.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as { seed: number; views: Record<string, { unit: string }>; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number; unit: string }[] };
const areaIds = layout.areas.map((a) => String(a.id));
const look = readLook(read(config.look.file), config.look.lightGroups, areaIds);
const table = read(config.look.file).inside.bounceRoofByArea as Record<string, unknown>;
const ids = Object.keys(look.inside.bounceRoofByArea);
const rooms = roomSoftOf(layout, look.inside.bounceTimesByArea, {}, {}, look.inside.bounceRoofByArea);
const plain = roomSoftOf(layout, look.inside.bounceTimesByArea);
const pass = { uLookWaterY: { value: 0 }, uLookSee: { value: 1 }, uLookOn: { value: 1 }, uLookPlain: { value: 0 } };
const DOWN = -1;
const ALONG = 0;
const UP = 1;

describe('a roof\'s share of a room\'s soft light', () => {
  it('is a table of the look file with its note; each row is a room with a box of its own and a share under the whole; the flooded room has one', () => {
    expect(typeof table.note).toBe('string');
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) {
      const row = table[id] as { roof01: number; roof01Note: string };
      expect(typeof row.roof01Note, id).toBe('string');
      expect(row.roof01Note.length, id).toBeGreaterThan(0);
      expect(look.inside.bounceRoofByArea[id], id).toEqual({ roof01: row.roof01 });
      expect(Object.keys(look.inside.bounceTimesByArea), id).toContain(id);
      // A row is there to darken a roof: a share under the whole, and no roof is put out.
      expect(row.roof01, id).toBeGreaterThan(0);
      expect(row.roof01, id).toBeLessThan(1);
    }
    // The flooded room's roof stands dark over its lit water: the room has a row.
    const flooded = layout.areas.find((a) => a.unit === config.views['flooded.test'].unit)!;
    expect(look.inside.bounceRoofByArea[String(flooded.id)], 'the flooded room').toBeDefined();
    // The table is no second strength for a whole room: some room with daylight of its own has no row.
    expect(ids.length).toBeLessThan(Object.keys(look.inside.bounceTimesByArea).length);
  });

  it('is refused by the reader where a row names an area the layout lacks, a share under 0 or over 1, or has no note', () => {
    const first = ids[0];
    const broken = (change: (t: Record<string, { roof01: number; roof01Note?: string }>) => void) => {
      const o = read(config.look.file);
      change(o.inside.bounceRoofByArea);
      return () => readLook(o, config.look.lightGroups, areaIds);
    };
    expect(broken((t) => { t['an area the layout lacks'] = { roof01: 0.5, roof01Note: 'a trial' }; })).toThrow(/bounceRoofByArea.*names the area/);
    expect(broken((t) => { t[first].roof01 = -0.1; })).toThrow(/bounceRoofByArea.*roof01/);
    expect(broken((t) => { t[first].roof01 = 1.1; })).toThrow(/bounceRoofByArea.*roof01/);
    expect(broken((t) => { delete t[first].roof01Note; })).toThrow(/roof01Note/);
    expect(broken(() => {})).not.toThrow();
    // Without a row the table reads as an empty one.
    const o = read(config.look.file);
    o.inside.bounceRoofByArea = { note: 'a copy of the test' };
    expect(readLook(o, config.look.lightGroups, areaIds).inside.bounceRoofByArea).toEqual({});
  });

  it('goes with the room\'s box: the row\'s share on its room, none on a room without a row, and a loud failure for a room without a box or a share that is none', () => {
    for (const r of rooms) {
      if (ids.includes(r.id)) expect(r.roof01, r.id).toBe(look.inside.bounceRoofByArea[r.id].roof01);
      else expect('roof01' in r, r.id).toBe(false);
    }
    expect(rooms.filter((r) => r.roof01 !== undefined).length).toBe(ids.length);
    // Without the table the rooms are as they were before it stood.
    for (const r of plain) expect('roof01' in r, r.id).toBe(false);
    const without = areaIds.find((id) => !(id in look.inside.bounceTimesByArea)) as string;
    expect(() => roomSoftOf(layout, look.inside.bounceTimesByArea, {}, {}, { [without]: { roof01: 0.5 } })).toThrow(/bounceRoofByArea/);
    expect(() => roomSoftOf(layout, look.inside.bounceTimesByArea, {}, {}, { [ids[0]]: { roof01: -0.5 } })).toThrow(/bounceRoofByArea/);
    expect(() => roomSoftOf(layout, look.inside.bounceTimesByArea, {}, {}, { [ids[0]]: { roof01: 1.5 } })).toThrow(/bounceRoofByArea/);
  });

  it('darkens the face that looks down inside the room, by the square of how far it looks down, leaves a wall and a floor whole, and nothing beyond the room\'s ease', () => {
    for (const r of rooms) {
      const own = r.roof01 ?? 1;
      const alone = [r];
      const top: [number, number, number] = [r.at[0], r.at[1] + r.half[1], r.at[2]];
      const edge: [number, number, number] = [r.at[0] + r.half[0], r.at[1], r.at[2]];
      // The roof: the room's own share, in the room's middle, at its top and at its edge.
      expect(roomRoofAt(alone, r.at, DOWN), r.id).toBeCloseTo(own, 12);
      expect(roomRoofAt(alone, top, DOWN), r.id).toBeCloseTo(own, 12);
      expect(roomRoofAt(alone, edge, DOWN), r.id).toBeCloseTo(own, 12);
      // A wall and a floor: the whole light, whatever the row says.
      expect(roomRoofAt(alone, r.at, ALONG), r.id).toBe(1);
      expect(roomRoofAt(alone, top, ALONG), r.id).toBe(1);
      expect(roomRoofAt(alone, r.at, UP), r.id).toBe(1);
      // A face half-way between a wall and a roof: a quarter of the way from the whole to the room's share.
      expect(roomRoofAt(alone, r.at, -0.5), r.id).toBeCloseTo(1 + (own - 1) * 0.25, 12);
      // Half-way over the ease: half-way between the room's share and the whole; beyond the ease the whole.
      expect(roomRoofAt(alone, [edge[0] + r.easeM / 2, edge[1], edge[2]], DOWN), r.id).toBeCloseTo((own + 1) / 2, 12);
      expect(roomRoofAt(alone, [edge[0] + r.easeM, edge[1], edge[2]], DOWN), r.id).toBe(1);
      expect(roomRoofAt(alone, [edge[0] + 3 * r.easeM, edge[1], edge[2]], DOWN), r.id).toBe(1);
    }
    // A room of the file without a row keeps its roof's light whole, and so does a place with no room.
    const whole = rooms.filter((r) => r.roof01 === undefined);
    expect(whole.length).toBeGreaterThan(0);
    for (const r of whole) expect(roomRoofAt([r], r.at, DOWN)).toBe(1);
    expect(roomRoofAt([], [0, 0, 0], DOWN)).toBe(1);
    // The file's room with a row has a darker roof in its middle among all the rooms, and walls as light as before.
    for (const r of rooms.filter((q) => q.roof01 !== undefined)) {
      expect(roomRoofAt(rooms, r.at, DOWN)).toBeLessThan(1);
      expect(roomRoofAt(rooms, r.at, ALONG)).toBe(1);
    }
  });

  it('reaches the shader: one share for each room, the whole for a room without a row, laid on the soft light after the room\'s own times and before the lights end', () => {
    expect(roomRoofLines).toContain('sfRoomRoof *= mix(mix(1.0, uSfRoomRoof[i], sfRoofDown * sfRoofDown), 1.0, smoothstep(0.0, uSfRoomTimes[i].y, sfOff));');
    expect(roomRoofLines).toContain('float sfOff = length(max(abs(vLookWorld - uSfRoomAt[i]) - uSfRoomHalf[i], 0.0));');
    expect(roomRoofLines).toContain('vec3 sfRoofN = inverseTransformDirection(geometryNormal, viewMatrix);');
    expect(roomRoofLines).toContain('float sfRoofDown = clamp(-sfRoofN.y, 0.0, 1.0);');
    // In the room's mirror the world is drawn turned over, and so is down.
    expect(roomRoofLines).toContain('if (uSfThrowTurned > 0.5) sfRoofDown = clamp(sfRoofN.y, 0.0, 1.0);');
    expect(roomRoofLines).toContain('irradiance *= sfRoomRoof;');
    expect(roomRoofLines).toMatch(/^\s*#if defined\(LOOK_ROOMS\) && defined\(LOOK_ROOM_ROOF\)\n/);
    expect(roomRoofLines.trimEnd().endsWith('#endif')).toBe(true);
    // The soft light alone: the lines touch nothing but the light from all round.
    expect(roomRoofLines).toContain('#if defined( RE_IndirectDiffuse )');
    expect(roomRoofLines).not.toContain('reflectedLight');
    expect(roomRoofLines).not.toContain('Specular');
    const compile = (m: THREE.MeshStandardMaterial) => {
      const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
      m.onBeforeCompile(shader as never, null as never);
      return shader;
    };
    const name = surfaceNames(look)[0];
    const roofed = surfaceMaterial(name, look, { seed: config.seed, waterY: 0, pass, rooms }, 'attribute');
    const withRoof = compile(roofed);
    const handed = withRoof.uniforms.uSfRoomRoof.value as number[];
    expect(handed).toEqual(rooms.map((r) => r.roof01 ?? 1));
    expect(handed.filter((n) => n !== 1).length).toBe(ids.length);
    const f = withRoof.fragmentShader;
    const pars = '#define LOOK_ROOM_ROOF\nuniform float uSfRoomRoof[LOOK_ROOMS];\n';
    expect(f).toContain(pars);
    expect(f.indexOf(pars)).toBeGreaterThan(f.indexOf('#define LOOK_ROOMS'));
    const at = f.indexOf('irradiance *= sfRoomRoof;');
    expect(at).toBeGreaterThan(f.indexOf('irradiance *= sfRoom;'));
    expect(at).toBeLessThan(f.indexOf('#include <lights_fragment_end>'));
    expect(f.indexOf(roomRoofLines)).toBe(f.indexOf(roomLines) + roomLines.length);
    expect(f.split(roomRoofLines).length).toBe(2);
    // Rooms of which none has a row: the daylight's lines alone, as before the table stood; the program's key says which is which.
    const whole = surfaceMaterial(name, look, { seed: config.seed, waterY: 0, pass, rooms: plain }, 'attribute');
    const wholeShader = compile(whole);
    expect(wholeShader.uniforms.uSfRoomRoof).toBeUndefined();
    expect(wholeShader.fragmentShader).toContain('#define LOOK_ROOMS');
    expect(wholeShader.fragmentShader).not.toContain('LOOK_ROOM_ROOF');
    expect(wholeShader.fragmentShader).not.toContain('sfRoomRoof');
    expect(f.replace(roomRoofLines, '').replace(pars, '')).toBe(wholeShader.fragmentShader);
    expect(roofed.customProgramCacheKey()).toBe(`${whole.customProgramCacheKey()}-roomroof`);
    // With the room's colour beside it the roof's lines come after the colour's.
    const both = compile(surfaceMaterial(name, look, { seed: config.seed, waterY: 0, pass, rooms: roomSoftOf(layout, look.inside.bounceTimesByArea, {}, look.inside.bounceTintByArea, look.inside.bounceRoofByArea) }, 'attribute'));
    if (Object.keys(look.inside.bounceTintByArea).length > 0) expect(both.fragmentShader.indexOf(roomRoofLines)).toBe(both.fragmentShader.indexOf(roomTintLines) + roomTintLines.length);
    // With the light a room's water throws up, the word of the room's mirror is declared before the roof's lines read it.
    const thrown = compile(surfaceMaterial(name, look, { seed: config.seed, waterY: 0, pass, rooms, thrown: thrownUniforms() }, 'attribute'));
    expect(thrown.fragmentShader).toContain('#define LOOK_THROWN');
    expect(thrown.fragmentShader.indexOf('uniform float uSfThrowTurned;')).toBeGreaterThan(-1);
    expect(thrown.fragmentShader.indexOf('uniform float uSfThrowTurned;')).toBeLessThan(thrown.fragmentShader.indexOf(roomRoofLines));
    // Without rooms nothing of it is laid.
    const without = compile(surfaceMaterial(name, look, { seed: config.seed, waterY: 0, pass }, 'attribute'));
    expect(without.uniforms.uSfRoomRoof).toBeUndefined();
    expect(without.fragmentShader).not.toContain('LOOK_ROOM');
    expect(without.fragmentShader).not.toContain('sfRoomRoof');
  });
});
