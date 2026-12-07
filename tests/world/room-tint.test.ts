// The colour of a room's thrown-back daylight (src/world/surfaces.ts, `inside.bounceTintByArea` of the look file):
// inside the box of a room's bounds the soft light from all round is taken times the room's own three shares, eased
// out beyond the box as the room's own times are. A room under the open sky throws back the sky's cool light, not
// the sun's warm one; a room without a row keeps the light's own colour.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { readLook } from '../../src/world/look.ts';
import { roomLines, roomSoftOf, roomTintAt, roomTintLines, surfaceMaterial, surfaceNames } from '../../src/world/surfaces.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as { seed: number; views: Record<string, { unit: string }>; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number; unit: string }[] };
const areaIds = layout.areas.map((a) => String(a.id));
const look = readLook(read(config.look.file), config.look.lightGroups, areaIds);
const table = read(config.look.file).inside.bounceTintByArea as Record<string, unknown>;
const ids = Object.keys(look.inside.bounceTintByArea);
const rooms = roomSoftOf(layout, look.inside.bounceTimesByArea, {}, look.inside.bounceTintByArea);
const plain = roomSoftOf(layout, look.inside.bounceTimesByArea);
const pass = { uLookWaterY: { value: 0 }, uLookSee: { value: 1 }, uLookOn: { value: 1 }, uLookPlain: { value: 0 } };

describe('the colour of a room\'s thrown-back daylight', () => {
  it('is a table of the look file with its note; each row is a room with a box of its own and three shares that leave a light; the room under the open sky is cool', () => {
    expect(typeof table.note).toBe('string');
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) {
      const row = table[id] as { tint: number[]; tintNote: string };
      expect(typeof row.tintNote, id).toBe('string');
      expect(row.tintNote.length, id).toBeGreaterThan(0);
      expect(look.inside.bounceTintByArea[id], id).toEqual({ tint: row.tint });
      expect(Object.keys(look.inside.bounceTimesByArea), id).toContain(id);
      expect(row.tint.length, id).toBe(3);
      // A colour, not a second strength: no share is over 1.5 and the largest is no less than 0.5 (the strength is the room's times).
      for (const t of row.tint) { expect(t, id).toBeGreaterThan(0); expect(t, id).toBeLessThanOrEqual(1.5); }
      expect(Math.max(...row.tint), id).toBeGreaterThanOrEqual(0.5);
    }
    // The heart stands open to the sky: its shade is lit by the sky, cooler than the sun's light (blue over green over red).
    const heart = layout.areas.find((a) => a.unit === config.views['heart.test'].unit)!;
    const own = look.inside.bounceTintByArea[String(heart.id)];
    expect(own, 'the heart').toBeDefined();
    expect(look.inside.openSkyByArea[String(heart.id)], 'the heart').toBeDefined();
    expect(own.tint[2]).toBeGreaterThan(own.tint[1]);
    expect(own.tint[1]).toBeGreaterThan(own.tint[0]);
  });

  it('is refused by the reader where a row names an area the layout lacks, a share under 0, no light at all, or has no note', () => {
    const first = ids[0];
    const broken = (change: (t: Record<string, { tint: number[]; tintNote?: string }>) => void) => {
      const o = read(config.look.file);
      change(o.inside.bounceTintByArea);
      return () => readLook(o, config.look.lightGroups, areaIds);
    };
    expect(broken((t) => { t['an area the layout lacks'] = { tint: [0.5, 0.5, 0.5], tintNote: 'a trial' }; })).toThrow(/bounceTintByArea.*names the area/);
    expect(broken((t) => { t[first].tint = [0.5, -0.1, 0.5]; })).toThrow(/bounceTintByArea.*tint/);
    expect(broken((t) => { t[first].tint = [0, 0, 0]; })).toThrow(/bounceTintByArea.*tint/);
    expect(broken((t) => { t[first].tint = [0.5, 0.5]; })).toThrow();
    expect(broken((t) => { delete t[first].tintNote; })).toThrow(/tintNote/);
    expect(broken(() => {})).not.toThrow();
  });

  it('goes with the room\'s box: the row\'s colour on its room, none on a room without a row, and a loud failure for a room without a box or a colour that is no light', () => {
    for (const r of rooms) {
      if (ids.includes(r.id)) expect(r.tint, r.id).toEqual(look.inside.bounceTintByArea[r.id].tint);
      else expect('tint' in r, r.id).toBe(false);
    }
    expect(rooms.filter((r) => r.tint !== undefined).length).toBe(ids.length);
    // Without the table the rooms are as they were before it stood.
    for (const r of plain) expect('tint' in r, r.id).toBe(false);
    const without = areaIds.find((id) => !(id in look.inside.bounceTimesByArea)) as string;
    expect(() => roomSoftOf(layout, look.inside.bounceTimesByArea, {}, { [without]: { tint: [0.5, 0.5, 0.5] } })).toThrow(/bounceTintByArea/);
    expect(() => roomSoftOf(layout, look.inside.bounceTimesByArea, {}, { [ids[0]]: { tint: [0.5, -0.5, 0.5] } })).toThrow(/bounceTintByArea/);
    expect(() => roomSoftOf(layout, look.inside.bounceTimesByArea, {}, { [ids[0]]: { tint: [0, 0, 0] } })).toThrow(/bounceTintByArea/);
  });

  it('colours the soft light inside the room and none beyond the room\'s ease', () => {
    for (const r of rooms) {
      const own = r.tint ?? [1, 1, 1];
      const alone = [r];
      const middle = roomTintAt(alone, r.at);
      const edge: [number, number, number] = [r.at[0] + r.half[0], r.at[1], r.at[2]];
      const half = roomTintAt(alone, [edge[0] + r.easeM / 2, edge[1], edge[2]]);
      for (const i of [0, 1, 2]) {
        expect(middle[i], r.id).toBeCloseTo(own[i], 12);
        expect(roomTintAt(alone, edge)[i], r.id).toBeCloseTo(own[i], 12);
        // Half-way over the ease: half-way between the room's colour and the light's own.
        expect(half[i], r.id).toBeCloseTo((own[i] + 1) / 2, 12);
        expect(roomTintAt(alone, [edge[0] + r.easeM, edge[1], edge[2]])[i], r.id).toBe(1);
        expect(roomTintAt(alone, [edge[0] + 3 * r.easeM, edge[1], edge[2]])[i], r.id).toBe(1);
      }
    }
    // A room of the file without a row keeps the light's own colour in its middle, and so does a place with no room.
    const white = rooms.filter((r) => r.tint === undefined);
    expect(white.length).toBeGreaterThan(0);
    for (const r of white) expect(roomTintAt([r], r.at)).toEqual([1, 1, 1]);
    expect(roomTintAt([], [0, 0, 0])).toEqual([1, 1, 1]);
    // The file's coloured room is coloured in its middle among all the rooms.
    for (const r of rooms.filter((q) => q.tint !== undefined)) expect(roomTintAt(rooms, r.at)).not.toEqual([1, 1, 1]);
  });

  it('reaches the shader: one colour for each room, white for a room without a row, laid on the soft light after the room\'s own times and before the lights end', () => {
    expect(roomTintLines).toContain('sfRoomTint *= mix(uSfRoomTint[i], vec3(1.0), smoothstep(0.0, uSfRoomTimes[i].y, sfOff));');
    expect(roomTintLines).toContain('float sfOff = length(max(abs(vLookWorld - uSfRoomAt[i]) - uSfRoomHalf[i], 0.0));');
    expect(roomTintLines).toContain('irradiance *= sfRoomTint;');
    expect(roomTintLines).toMatch(/^\s*#if defined\(LOOK_ROOMS\) && defined\(LOOK_ROOM_TINT\)\n/);
    expect(roomTintLines.trimEnd().endsWith('#endif')).toBe(true);
    // The soft light alone: the lines touch nothing but the light from all round.
    expect(roomTintLines).toContain('#if defined( RE_IndirectDiffuse )');
    expect(roomTintLines).not.toContain('reflectedLight.directDiffuse');
    expect(roomTintLines).not.toContain('Specular');
    const compile = (m: THREE.MeshStandardMaterial) => {
      const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
      m.onBeforeCompile(shader as never, null as never);
      return shader;
    };
    const name = surfaceNames(look)[0];
    const tinted = surfaceMaterial(name, look, { seed: config.seed, waterY: 0, pass, rooms }, 'attribute');
    const withTint = compile(tinted);
    const handed = (withTint.uniforms.uSfRoomTint.value as THREE.Vector3[]).map((v) => [v.x, v.y, v.z]);
    expect(handed).toEqual(rooms.map((r) => r.tint ?? [1, 1, 1]));
    expect(handed.filter((t) => t.some((n) => n !== 1)).length).toBe(ids.length);
    const f = withTint.fragmentShader;
    const pars = '#define LOOK_ROOM_TINT\nuniform vec3 uSfRoomTint[LOOK_ROOMS];\n';
    expect(f).toContain(pars);
    expect(f.indexOf(pars)).toBeGreaterThan(f.indexOf('#define LOOK_ROOMS'));
    const at = f.indexOf('irradiance *= sfRoomTint;');
    expect(at).toBeGreaterThan(f.indexOf('irradiance *= sfRoom;'));
    expect(f.indexOf(roomTintLines)).toBe(f.indexOf(roomLines) + roomLines.length);
    expect(f.split(roomTintLines).length).toBe(2);
    // Rooms of which none has a colour: the daylight's lines alone, as before the table stood; the program's key says which is which.
    const white = surfaceMaterial(name, look, { seed: config.seed, waterY: 0, pass, rooms: plain }, 'attribute');
    const whiteShader = compile(white);
    expect(whiteShader.uniforms.uSfRoomTint).toBeUndefined();
    expect(whiteShader.fragmentShader).toContain('#define LOOK_ROOMS');
    expect(whiteShader.fragmentShader).not.toContain('LOOK_ROOM_TINT');
    expect(whiteShader.fragmentShader).not.toContain('sfRoomTint');
    expect(f.replace(roomTintLines, '').replace(pars, '')).toBe(whiteShader.fragmentShader);
    expect(tinted.customProgramCacheKey()).toBe(`${white.customProgramCacheKey()}-roomtint`);
    // Without rooms nothing of it is laid.
    const without = compile(surfaceMaterial(name, look, { seed: config.seed, waterY: 0, pass }, 'attribute'));
    expect(without.uniforms.uSfRoomTint).toBeUndefined();
    expect(without.fragmentShader).not.toContain('LOOK_ROOM');
    expect(without.fragmentShader).not.toContain('sfRoomTint');
  });
});
