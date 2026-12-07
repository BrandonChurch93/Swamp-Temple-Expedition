// A room's wet floor (src/world/surfaces.ts, `inside.wetFloorByArea` of the look file): inside the box of a room's
// bounds every face that looks up stands wet by the room's own share, as the shape's own wet mask would have it:
// darker, and glossy as far as the surface takes a gloss. Walls and roofs keep what they had; a room without a row
// keeps its floor as dry as its shape has it.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { readLook } from '../../src/world/look.ts';
import { floorWetAt, floorWetLines, roomSoftOf, surfaceMaterial, surfaceNames } from '../../src/world/surfaces.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as { seed: number; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number }[] };
const areaIds = layout.areas.map((a) => String(a.id));
const look = readLook(read(config.look.file), config.look.lightGroups, areaIds);
const table = read(config.look.file).inside.wetFloorByArea as Record<string, unknown>;
const ids = Object.keys(look.inside.wetFloorByArea);
const rooms = roomSoftOf(layout, look.inside.bounceTimesByArea, look.inside.wetFloorByArea);
const pass = { uLookWaterY: { value: 0 }, uLookSee: { value: 1 }, uLookOn: { value: 1 }, uLookPlain: { value: 0 } };

describe('a room\'s wet floor', () => {
  it('is a table of the look file with its note; each row is a room with a box of its own and a share that is seen and is no more than the whole', () => {
    expect(typeof table.note).toBe('string');
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) {
      const row = table[id] as { wet01: number; wet01Note: string };
      expect(typeof row.wet01Note, id).toBe('string');
      expect(row.wet01Note.length, id).toBeGreaterThan(0);
      expect(look.inside.wetFloorByArea[id], id).toEqual({ wet01: row.wet01 });
      expect(Object.keys(look.inside.bounceTimesByArea), id).toContain(id);
      // A floor that is wet by a tenth reads as dry, and none is wetter than wet.
      expect(row.wet01, id).toBeGreaterThanOrEqual(0.3);
      expect(row.wet01, id).toBeLessThanOrEqual(1);
    }
    // Not every room of the inside is wet underfoot: a room without a row keeps its floor.
    expect(ids.length).toBeLessThan(Object.keys(look.inside.bounceTimesByArea).length);
  });

  it('is refused by the reader where a row names an area the layout lacks, a share out of 0 to 1, or has no note', () => {
    const first = ids[0];
    const broken = (change: (t: Record<string, { wet01: number; wet01Note?: string }>) => void) => {
      const o = read(config.look.file);
      change(o.inside.wetFloorByArea);
      return () => readLook(o, config.look.lightGroups, areaIds);
    };
    const without = areaIds.find((id) => !(id in look.inside.bounceTimesByArea)) as string;
    // An id the layout lacks fails at the reading; a room without a row of the daylight's table fails where both tables meet the layout (roomSoftOf, below).
    expect(broken((t) => { t['an area the layout lacks'] = { wet01: 0.5, wet01Note: 'a trial' }; })).toThrow(/wetFloorByArea.*names the area/);
    expect(broken((t) => { t[without] = { wet01: 0.5, wet01Note: 'a trial' }; })).not.toThrow();
    expect(broken((t) => { t[first].wet01 = 1.2; })).toThrow(/wet01/);
    expect(broken((t) => { t[first].wet01 = -0.1; })).toThrow(/wet01/);
    expect(broken((t) => { delete t[first].wet01Note; })).toThrow(/wet01Note/);
    expect(broken(() => {})).not.toThrow();
  });

  it('goes with the room\'s box: the row\'s share on its room, none on a room without a row, and a loud failure for a room without a box or a share out of 0 to 1', () => {
    for (const r of rooms) {
      if (ids.includes(r.id)) expect(r.wet01, r.id).toBe(look.inside.wetFloorByArea[r.id].wet01);
      else expect('wet01' in r, r.id).toBe(false);
    }
    // Without the table the rooms are as they were before it stood.
    for (const r of roomSoftOf(layout, look.inside.bounceTimesByArea)) expect('wet01' in r, r.id).toBe(false);
    const without = areaIds.find((id) => !(id in look.inside.bounceTimesByArea)) as string;
    expect(() => roomSoftOf(layout, look.inside.bounceTimesByArea, { [without]: { wet01: 0.5 } })).toThrow(/wetFloorByArea/);
    expect(() => roomSoftOf(layout, look.inside.bounceTimesByArea, { [ids[0]]: { wet01: 1.5 } })).toThrow(/share from 0 to 1/);
    expect(() => roomSoftOf(layout, look.inside.bounceTimesByArea, { [ids[0]]: { wet01: -0.5 } })).toThrow(/share from 0 to 1/);
  });

  it('wets the faces that look up inside the room and no wall, no roof and no floor of another room', () => {
    for (const r of rooms) {
      const own = r.wet01 ?? 0;
      const alone = [r];
      // The floor in the room's middle: the whole share; a wall and a roof there: none.
      expect(floorWetAt(r.at, 1, alone), r.id).toBeCloseTo(own, 12);
      expect(floorWetAt(r.at, 0, alone), r.id).toBe(0);
      expect(floorWetAt(r.at, -1, alone), r.id).toBe(0);
      // A face that leans keeps a part, and the more the nearer its normal stands to straight up.
      expect(floorWetAt(r.at, 0.65, alone), r.id).toBeGreaterThanOrEqual(0);
      expect(floorWetAt(r.at, 0.65, alone), r.id).toBeLessThanOrEqual(own);
      if (own > 0) {
        expect(floorWetAt(r.at, 0.65, alone), r.id).toBeGreaterThan(0);
        expect(floorWetAt(r.at, 0.65, alone), r.id).toBeLessThan(own);
        expect(floorWetAt(r.at, 0.75, alone), r.id).toBeGreaterThan(floorWetAt(r.at, 0.65, alone));
      }
      // Beyond the box it eases out over the room's own length: half-way a half, at its end none.
      const edge: [number, number, number] = [r.at[0] + r.half[0], r.at[1], r.at[2]];
      expect(floorWetAt(edge, 1, alone), r.id).toBeCloseTo(own, 12);
      expect(floorWetAt([edge[0] + r.easeM / 2, edge[1], edge[2]], 1, alone), r.id).toBeCloseTo(own / 2, 12);
      expect(floorWetAt([edge[0] + r.easeM, edge[1], edge[2]], 1, alone), r.id).toBe(0);
      expect(floorWetAt([edge[0] + 3 * r.easeM, edge[1], edge[2]], 1, alone), r.id).toBe(0);
      // Where two rooms meet, the wetter holds: a dry room takes nothing from a wet floor's share inside it.
      expect(floorWetAt(r.at, 1, rooms), r.id).toBeGreaterThanOrEqual(own);
    }
    // The file's wet room is wet, and a room of the file without a row is dry in its middle.
    const wet = rooms.filter((r) => (r.wet01 ?? 0) > 0);
    const dry = rooms.filter((r) => r.wet01 === undefined);
    expect(wet.length).toBe(ids.length);
    expect(dry.length).toBeGreaterThan(0);
    for (const r of dry) expect(floorWetAt(r.at, 1, [r]), r.id).toBe(0);
    expect(floorWetAt([0, 0, 0], 1, [])).toBe(0);
  });

  it('reaches the shader: one share for each room, 0 for a room without a row, laid into the wet of the surface before the wet darkens it and before its gloss', () => {
    expect(floorWetLines).toContain('sfFloorWet = max(sfFloorWet, uSfRoomWet[i] * (1.0 - smoothstep(0.0, uSfRoomTimes[i].y, sfOff)));');
    expect(floorWetLines).toContain('float sfOff = length(max(abs(sfP - uSfRoomAt[i]) - uSfRoomHalf[i], 0.0));');
    expect(floorWetLines).toContain('sfWet = max(sfWet, sfFloorWet * smoothstep(0.5, 0.8, sfN.y));');
    // A shape that moves is no floor: the lines stand behind a switch that a moving shape's own space closes.
    expect(floorWetLines).toMatch(/^\s*#if defined\(LOOK_ROOMS\) && !defined\(LOOK_OWN_SPACE\)\n/);
    expect(floorWetLines.trimEnd().endsWith('#endif')).toBe(true);
    const compile = (m: THREE.MeshStandardMaterial) => {
      const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
      m.onBeforeCompile(shader as never, null as never);
      return shader;
    };
    const name = surfaceNames(look)[0];
    const withRooms = compile(surfaceMaterial(name, look, { seed: config.seed, waterY: 0, pass, rooms }, 'attribute'));
    expect(withRooms.uniforms.uSfRoomWet.value).toEqual(rooms.map((r) => r.wet01 ?? 0));
    expect((withRooms.uniforms.uSfRoomWet.value as number[]).filter((w) => w > 0).length).toBe(ids.length);
    const f = withRooms.fragmentShader;
    expect(f).toContain('uniform float uSfRoomWet[LOOK_ROOMS];');
    expect(f.indexOf('uniform float uSfRoomWet[LOOK_ROOMS];')).toBeGreaterThan(f.indexOf('#define LOOK_ROOMS'));
    const at = f.indexOf('sfWet = max(sfWet, sfFloorWet');
    expect(at).toBeGreaterThan(f.indexOf('float sfWet = clamp('));
    expect(at).toBeLessThan(f.indexOf('sfAlbedo *= (1.0 - uSfWet.y * sfWet)'));
    expect(at).toBeLessThan(f.indexOf('sfWetGloss = sfWet'));
    // A shape that moves has its own space defined before the lines, so the switch closes them for it.
    const moving = compile(surfaceMaterial(name, look, { seed: config.seed, waterY: 0, pass, rooms }, 'attribute', null, true)).fragmentShader;
    expect(moving.indexOf('#define LOOK_OWN_SPACE')).toBeGreaterThan(-1);
    expect(moving.indexOf('#define LOOK_OWN_SPACE')).toBeLessThan(moving.indexOf('#if defined(LOOK_ROOMS) && !defined(LOOK_OWN_SPACE)'));
    expect(f).not.toContain('#define LOOK_OWN_SPACE');
    // Without rooms the lines are not laid at all and no share is handed over: such a look draws letter for letter as before. The place the body keeps for them is in no shader.
    const without = compile(surfaceMaterial(name, look, { seed: config.seed, waterY: 0, pass }, 'attribute'));
    expect(without.uniforms.uSfRoomWet).toBeUndefined();
    expect(without.fragmentShader).not.toContain('uniform float uSfRoomWet');
    expect(without.fragmentShader).not.toContain('#define LOOK_ROOMS');
    expect(without.fragmentShader).not.toContain('LOOK_ROOMS');
    expect(without.fragmentShader).not.toContain('sfFloorWet');
    expect(without.fragmentShader).not.toContain('@FLOOR_WET@');
    expect(f).not.toContain('@FLOOR_WET@');
    expect(f.split(floorWetLines).length).toBe(2);
    // Rooms of which none has a wet floor: the daylight's lines alone, as before the table stood; the program's key says which is which.
    const dry = surfaceMaterial(name, look, { seed: config.seed, waterY: 0, pass, rooms: roomSoftOf(layout, look.inside.bounceTimesByArea) }, 'attribute');
    const dryShader = compile(dry);
    expect(dryShader.uniforms.uSfRoomWet).toBeUndefined();
    expect(dryShader.fragmentShader).toContain('#define LOOK_ROOMS');
    expect(dryShader.fragmentShader).not.toContain('uSfRoomWet');
    expect(dryShader.fragmentShader).not.toContain('sfFloorWet');
    expect(f.replace(floorWetLines, '').replace('uniform float uSfRoomWet[LOOK_ROOMS];\n', '')).toBe(dryShader.fragmentShader);
    expect(surfaceMaterial(name, look, { seed: config.seed, waterY: 0, pass, rooms }, 'attribute').customProgramCacheKey()).toBe(`${dry.customProgramCacheKey()}-wetfloor`);
  });
});
