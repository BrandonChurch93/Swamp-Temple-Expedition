// A room's soft light at one place in the room (src/world/surfaces.ts, `inside.bounceTimesByPlace` of the look
// file): inside a row's box the room's thrown-back daylight is taken times the row's number, over the room's own
// number of `inside.bounceTimesByArea`, eased back beyond the box. A row is one more box in the list the lines of
// the rooms already loop over, laid by the world on the built models of its room's unit alone: no line of the
// shader is its own, and every other thing is drawn by the program it had. The file's one row lowers that light in
// the strip of air the two carved heads of the flooded room's right wall stand in, and leaves the wall behind them,
// the back wall's heads and every water as they were. A stand-in: these cases say what the numbers do, not how the
// room reads.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { readLook } from '../../src/world/look.ts';
import { makeLook } from '../../src/world/index.ts';
import { floorWetAt, placeSoftByUnit, placeSoftOf, roomLines, roomRoofAt, roomSoftAt, roomSoftOf, roomTintAt, surfaceMaterial, surfaceNames } from '../../src/world/surfaces.ts';

type Triple = readonly [number, number, number];
interface Solid { name: string; centre: number[]; size: number[] }
interface Area { id: string | number; unit: string; bounds: { min: number[]; max: number[] }; fog_end_m?: number; water_level_y?: number; solids?: Solid[] }
interface Row { area: string; areaNote?: string; min: number[]; minNote?: string; max: number[]; maxNote?: string; times: number; timesNote?: string; easeM: number; easeMNote?: string }

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as { seed: number; views: Record<string, { unit: string }>; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: Area[] };
const areaIds = layout.areas.map((a) => String(a.id));
const look = readLook(read(config.look.file), config.look.lightGroups, areaIds);
const table = read(config.look.file).inside.bounceTimesByPlace as Record<string, unknown>;
const names = Object.keys(look.inside.bounceTimesByPlace);
// As the world itself lays them on a model of the place's room (src/world/index.ts): the rooms' own boxes, then the places'.
const rooms = roomSoftOf(layout, look.inside.bounceTimesByArea, look.inside.wetFloorByArea, look.inside.bounceTintByArea, look.inside.bounceRoofByArea);
const places = placeSoftOf(layout, look.inside.bounceTimesByPlace);
const all = [...rooms, ...places];
const flooded = layout.areas.find((a) => a.unit === config.views['flooded.test'].unit)!;
const solid = (name: string) => {
  const s = (flooded.solids ?? []).find((q) => q.name === name);
  if (!s) throw new Error(`world/layout.json has no solid "${name}" in the flooded room.`);
  return s;
};
const RIGHT_HEADS = ['Carved head on the right wall, far (ring half in the water)', 'Carved head on the right wall, near (no ring)'];
const BACK_HEADS = ['Carved head on the back wall, left (ring)', 'Carved head on the back wall, middle (no ring)', 'Carved head on the back wall, right (ring)'];
const HEADS_ROW = 'Right wall heads of the flooded room';
/**
 * The box a built model of the flooded room fills, read from the file itself: the least and the greatest of its
 * meshes' points. A node that moves, turns or sizes its mesh is a loud failure here, for then the points are not
 * the world's.
 */
const builtBox = (file: string): { lo: Triple; hi: Triple } => {
  const bytes = readFileSync(resolve(root, 'public', 'models', flooded.unit, file));
  const json = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString('utf8')) as {
    nodes: Record<string, unknown>[]; meshes: { primitives: { attributes: { POSITION: number } }[] }[]; accessors: { min: number[]; max: number[] }[];
  };
  for (const node of json.nodes) for (const key of ['translation', 'rotation', 'scale', 'matrix']) if (key in node) throw new Error(`${file}: a node has a ${key}; its points are not the world's.`);
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (const mesh of json.meshes) for (const part of mesh.primitives) {
    const { min, max } = json.accessors[part.attributes.POSITION];
    for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], min[i]); hi[i] = Math.max(hi[i], max[i]); }
  }
  return { lo: lo as unknown as Triple, hi: hi as unknown as Triple };
};
const RIGHT_WALL_FILE = 'right-wall.glb';
const RIGHT_HEAD_FILES = ['carved-head-on-the-right-wall-far-ring-half-in-the-water.glb', 'carved-head-on-the-right-wall-near-no-ring.glb'];
const BACK_HEAD_FILES = ['carved-head-on-the-back-wall-left-ring.glb', 'carved-head-on-the-back-wall-middle-no-ring.glb', 'carved-head-on-the-back-wall-right-ring.glb'];
const pass = { uLookWaterY: { value: 0 }, uLookSee: { value: 1 }, uLookOn: { value: 1 }, uLookPlain: { value: 0 } };
const broken = (change: (t: Record<string, Row>) => void) => {
  const o = read(config.look.file);
  change(o.inside.bounceTimesByPlace);
  return () => readLook(o, config.look.lightGroups, areaIds);
};
const copyOf = (name: string): Row => JSON.parse(JSON.stringify(table[name])) as Row;

describe('a room\'s soft light at one place in the room', () => {
  it('is a table of the look file with its note; each row has its area, its box, its times and its ease, each with a note, and the reader hands them on as written', () => {
    expect(typeof table.note).toBe('string');
    expect((table.note as string).length).toBeGreaterThan(0);
    expect(names).toContain(HEADS_ROW);
    for (const name of names) {
      const row = table[name] as Row;
      for (const key of ['areaNote', 'minNote', 'maxNote', 'timesNote', 'easeMNote'] as const) {
        expect(typeof row[key], `${name}: ${key}`).toBe('string');
        expect((row[key] as string).length, `${name}: ${key}`).toBeGreaterThan(0);
      }
      expect(look.inside.bounceTimesByPlace[name], name).toEqual({ area: row.area, min: row.min, max: row.max, times: row.times, easeM: row.easeM });
    }
    // The file's row is there to lower the light at the heads: a share under the whole, and the place is not put out.
    const heads = look.inside.bounceTimesByPlace[HEADS_ROW];
    expect(heads.area).toBe(String(flooded.id));
    expect(heads.times).toBeGreaterThan(0);
    expect(heads.times).toBeLessThan(1);
  });

  it('is refused by the reader where a row names an area the layout lacks, a number under 0, an ease that is none, a box that is no box, or has no note', () => {
    const first = names[0];
    expect(broken((t) => { t[first].area = 'an area the layout lacks'; })).toThrow(/bounceTimesByPlace.*the area/);
    expect(broken((t) => { t[first].times = -0.1; })).toThrow(/bounceTimesByPlace.*under 0/);
    expect(broken((t) => { t[first].easeM = 0; })).toThrow(/bounceTimesByPlace.*easeM/);
    expect(broken((t) => { t[first].min = [...t[first].max]; })).toThrow(/bounceTimesByPlace.*min/);
    expect(broken((t) => { t[first].max = [t[first].max[0], t[first].min[1] - 1, t[first].max[2]]; })).toThrow(/bounceTimesByPlace.*min/);
    expect(broken((t) => { t[first].min = [0, 0] as number[]; })).toThrow(/min/);
    for (const key of ['areaNote', 'minNote', 'maxNote', 'timesNote', 'easeMNote'] as const) expect(broken((t) => { delete t[first][key]; }), key).toThrow(new RegExp(key));
    expect(broken((t) => { t['a second place'] = { ...copyOf(first), times: 1.2 }; })).not.toThrow();
    expect(broken(() => {})).not.toThrow();
    // Without the table the reader refuses the file, as it does for every table of the rooms.
    const none = read(config.look.file);
    delete none.inside.bounceTimesByPlace;
    expect(() => readLook(none, config.look.lightGroups, areaIds)).toThrow(/bounceTimesByPlace/);
    // Without a row the table reads as an empty one.
    const o = read(config.look.file);
    o.inside.bounceTimesByPlace = { note: 'a copy of the test' };
    expect(readLook(o, config.look.lightGroups, areaIds).inside.bounceTimesByPlace).toEqual({});
  });

  it('becomes one box for each row, laid after the rooms\' own: the box as written, no wet floor, no colour and no roof\'s share of its own', () => {
    expect(places.length).toBe(names.length);
    expect(all.slice(0, rooms.length)).toEqual(rooms);
    for (const p of places) {
      const row = look.inside.bounceTimesByPlace[p.id];
      for (const i of [0, 1, 2]) {
        expect(p.at[i] - p.half[i], `${p.id}: axis ${i}`).toBeCloseTo(row.min[i], 12);
        expect(p.at[i] + p.half[i], `${p.id}: axis ${i}`).toBeCloseTo(row.max[i], 12);
      }
      expect(p.times, p.id).toBe(row.times);
      expect(p.easeM, p.id).toBe(row.easeM);
      expect(Object.keys(p).sort(), p.id).toEqual(['at', 'easeM', 'half', 'id', 'times']);
    }
    // The floors' wet, the rooms' colour and the roofs' share are the rooms' alone: the same with the places and without.
    for (const p of places) {
      for (const q of [p.at, [p.at[0], p.at[1] - p.half[1], p.at[2]] as Triple, [p.at[0], p.at[1] + p.half[1], p.at[2]] as Triple]) {
        expect(floorWetAt(q, 1, all), p.id).toBe(floorWetAt(q, 1, rooms));
        expect(roomTintAt(all, q), p.id).toEqual(roomTintAt(rooms, q));
        expect(roomRoofAt(all, q, -1), p.id).toBe(roomRoofAt(rooms, q, -1));
      }
    }
  });

  it('is refused where the table meets the layout: an area without bounds, an area of the outside, a box that leaves its room, a number under 0 or an ease that is none', () => {
    const row = look.inside.bounceTimesByPlace[HEADS_ROW];
    const outside = layout.areas.find((a) => typeof a.fog_end_m === 'number')!;
    expect(() => placeSoftOf(layout, { 'a trial': { ...row, area: 'an area the layout lacks' } })).toThrow(/bounceTimesByPlace.*"a trial".*no area/);
    expect(() => placeSoftOf(layout, { 'a trial': { ...row, area: String(outside.id), min: outside.bounds.min as unknown as Triple, max: outside.bounds.max as unknown as Triple } })).toThrow(/bounceTimesByPlace.*"a trial".*outside/);
    const lo = flooded.bounds.min;
    const hi = flooded.bounds.max;
    expect(() => placeSoftOf(layout, { 'a trial': { ...row, max: [hi[0] + 0.01, row.max[1], row.max[2]] } })).toThrow(/bounceTimesByPlace.*"a trial".*lies in its room/);
    expect(() => placeSoftOf(layout, { 'a trial': { ...row, min: [row.min[0], lo[1] - 0.01, row.min[2]] } })).toThrow(/bounceTimesByPlace.*"a trial".*lies in its room/);
    expect(() => placeSoftOf(layout, { 'a trial': { ...row, min: row.max } })).toThrow(/bounceTimesByPlace.*"a trial".*min/);
    expect(() => placeSoftOf(layout, { 'a trial': { ...row, times: -0.5 } })).toThrow(/bounceTimesByPlace.*"a trial".*-0\.5/);
    expect(() => placeSoftOf(layout, { 'a trial': { ...row, easeM: 0 } })).toThrow(/bounceTimesByPlace.*"a trial".*length/);
    // The room's whole box is a place too, and so is a number over 1: the table lowers or raises.
    expect(placeSoftOf(layout, { 'a trial': { ...row, min: lo as unknown as Triple, max: hi as unknown as Triple, times: 1.4 } })[0].times).toBe(1.4);
    // No row, no box: the list is the rooms' own.
    expect(placeSoftOf(layout, {})).toEqual([]);
    expect([...rooms, ...placeSoftOf(layout, {})]).toEqual(rooms);
  });

  it('takes the room\'s soft light times the row\'s number inside the box, by the shader\'s own line, half-way at half the ease and not at all beyond it', () => {
    for (const p of places) {
      const room = rooms.find((r) => r.id === look.inside.bounceTimesByPlace[p.id].area);
      const own = room ? room.times : 1;
      const edge: Triple = [p.at[0] - p.half[0], p.at[1], p.at[2]];
      expect(roomSoftAt(all, p.at), p.id).toBeCloseTo(own * p.times, 12);
      expect(roomSoftAt(all, edge), p.id).toBeCloseTo(own * p.times, 12);
      expect(roomSoftAt(all, [edge[0] - p.easeM / 2, edge[1], edge[2]]), p.id).toBeCloseTo(own * (p.times + 1) / 2, 12);
      expect(roomSoftAt(all, [edge[0] - p.easeM, edge[1], edge[2]]), p.id).toBeCloseTo(roomSoftAt(rooms, [edge[0] - p.easeM, edge[1], edge[2]]), 12);
      expect(roomSoftAt(all, [edge[0] - 3 * p.easeM, edge[1], edge[2]]), p.id).toBeCloseTo(roomSoftAt(rooms, [edge[0] - 3 * p.easeM, edge[1], edge[2]]), 12);
    }
    // The middle of every room keeps its own number: no place of the file lies there.
    for (const r of rooms) expect(roomSoftAt(all, r.at), r.id).toBeCloseTo(roomSoftAt(rooms, r.at), 12);
  });

  it('holds the faces of the right wall\'s two heads in the flooded room, and leaves the wall behind them, the back wall\'s heads, the water and the other rooms their light', () => {
    const row = look.inside.bounceTimesByPlace[HEADS_ROW];
    const room = rooms.find((r) => r.id === String(flooded.id))!;
    const wall = solid('Right wall');
    const wallFace = wall.centre[0] - wall.size[0] / 2;
    for (const name of RIGHT_HEADS) {
      const s = solid(name);
      const face = s.centre[0] - s.size[0] / 2;
      const [yLo, yHi] = [Math.max(s.centre[1] - s.size[1] / 2, flooded.water_level_y as number), s.centre[1] + s.size[1] / 2];
      const [zLo, zHi] = [s.centre[2] - s.size[2] / 2, s.centre[2] + s.size[2] / 2];
      // The head stands on the wall's face, and its own face, its top and its two ends over the water lie in the box.
      expect(s.centre[0] + s.size[0] / 2, name).toBeCloseTo(wallFace, 9);
      for (const q of [[face, s.centre[1], s.centre[2]], [face, yLo, zLo], [face, yHi, zHi], [s.centre[0], yHi, s.centre[2]], [s.centre[0], s.centre[1], zLo], [s.centre[0], s.centre[1], zHi]] as Triple[]) {
        expect(roomSoftAt(all, q), `${name} at ${q.join(', ')}`).toBeCloseTo(room.times * row.times, 12);
      }
      // The wall's own face behind the head, and the wall beside it at the head's height, keep the room's light whole.
      expect(roomSoftAt(all, [wallFace, s.centre[1], s.centre[2]]), name).toBeCloseTo(room.times, 12);
      expect(roomSoftAt(all, [wallFace, yHi + 0.5, s.centre[2]]), name).toBeCloseTo(room.times, 12);
    }
    // The wall's face between its two heads, where the stills measure it.
    expect(roomSoftAt(all, [wallFace, -0.3, -36.9])).toBeCloseTo(room.times, 12);
    // The back wall's three heads, whole: each corner of each head's box.
    for (const name of BACK_HEADS) {
      const s = solid(name);
      for (const dx of [-1, 1]) for (const dy of [-1, 1]) for (const dz of [-1, 1]) {
        const q: Triple = [s.centre[0] + (dx * s.size[0]) / 2, s.centre[1] + (dy * s.size[1]) / 2, s.centre[2] + (dz * s.size[2]) / 2];
        expect(roomSoftAt(all, q), `${name} at ${q.join(', ')}`).toBeCloseTo(room.times, 12);
      }
    }
    // Nothing under the water's line lies in the box, and the water's own sheet a step before the heads keeps the room's light.
    expect(row.min[1]).toBeGreaterThanOrEqual(flooded.water_level_y as number);
    expect(roomSoftAt(all, [row.min[0], (flooded.water_level_y as number) - row.easeM, row.min[2] + 1])).toBeCloseTo(room.times, 12);
    expect(roomSoftAt(all, [row.min[0] - 0.5, flooded.water_level_y as number, row.min[2] + 1])).toBeCloseTo(room.times, 12);
    // The room's middle, where the walker wades in, and the other rooms.
    expect(roomSoftAt(all, room.at)).toBeCloseTo(room.times, 12);
    for (const r of rooms.filter((q) => q !== room)) expect(roomSoftAt(all, r.at), r.id).toBeCloseTo(roomSoftAt(rooms, r.at), 12);
  });

  it('goes by the built models, not the layout\'s boxes alone: no point of the right wall\'s model is darkened, each right head\'s model is held from its foremost point over the water\'s line, and no point of a back wall\'s head is', () => {
    const row = look.inside.bounceTimesByPlace[HEADS_ROW];
    const room = rooms.find((r) => r.id === String(flooded.id))!;
    const water = flooded.water_level_y as number;
    const wall = builtBox(RIGHT_WALL_FILE);
    // The wall's carving stands nearer than its face in the layout, and the place has eased out before it.
    expect(wall.lo[0]).toBeLessThan(solid('Right wall').centre[0] - solid('Right wall').size[0] / 2);
    expect(row.max[0] + row.easeM).toBeLessThanOrEqual(wall.lo[0]);
    for (const y of [water, row.min[1], -0.3, 0, row.max[1], wall.hi[1]]) for (const z of [row.min[2], -37.8, -36.9, -35.95, row.max[2], wall.hi[2]]) {
      expect(roomSoftAt(all, [wall.lo[0], y, z]), `the wall's nearest point at ${y}, ${z}`).toBeCloseTo(room.times, 12);
    }
    for (const file of RIGHT_HEAD_FILES) {
      const { lo, hi } = builtBox(file);
      // The model lies in the box from its foremost point, between its two ends and up to its top; under the water's line it is not the place's.
      expect(row.min[0], file).toBeLessThanOrEqual(lo[0]);
      expect(row.min[2], file).toBeLessThanOrEqual(lo[2]);
      expect(row.max[2], file).toBeGreaterThanOrEqual(hi[2]);
      expect(row.max[1], file).toBeGreaterThanOrEqual(hi[1]);
      const yLo = Math.max(lo[1], water);
      for (const y of [yLo, (yLo + hi[1]) / 2, hi[1]]) for (const z of [lo[2], (lo[2] + hi[2]) / 2, hi[2]]) for (const x of [lo[0], (lo[0] + row.max[0]) / 2, row.max[0]]) {
        expect(roomSoftAt(all, [x, y, z]), `${file} at ${x}, ${y}, ${z}`).toBeCloseTo(room.times * row.times, 12);
      }
      // Its back, at the wall, has the room's light whole again: the ease lies in the head's last stretch, not in the wall.
      expect(roomSoftAt(all, [hi[0], (yLo + hi[1]) / 2, (lo[2] + hi[2]) / 2]), file).toBeCloseTo(room.times, 12);
      expect(hi[0] - row.max[0], file).toBeLessThan(0.1);
    }
    for (const file of BACK_HEAD_FILES) {
      const { lo, hi } = builtBox(file);
      for (const x of [lo[0], hi[0]]) for (const y of [lo[1], hi[1]]) for (const z of [lo[2], hi[2]]) {
        expect(roomSoftAt(all, [x, y, z]), `${file} at ${x}, ${y}, ${z}`).toBeCloseTo(room.times, 12);
      }
    }
    // A broken copy fails: the box as it first stood, to 2.02, reaches the wall's carving.
    const first = placeSoftOf(layout, { [HEADS_ROW]: { ...row, max: [2.02, row.max[1], row.max[2]] } });
    expect(roomSoftAt([...rooms, ...first], [wall.lo[0], -0.3, -36.9])).toBeLessThan(room.times * 0.99);
  });

  it('moves no number of any water, of any other table of the rooms or of any surface: the file read without its rows is the same but for the table', () => {
    const o = read(config.look.file);
    o.inside.bounceTimesByPlace = { note: 'a copy of the test' };
    const bare = readLook(o, config.look.lightGroups, areaIds);
    expect(bare.water).toEqual(look.water);
    expect(bare.surfaces).toEqual(look.surfaces);
    expect({ ...bare.inside, bounceTimesByPlace: 0 }).toEqual({ ...look.inside, bounceTimesByPlace: 0 });
    expect(roomSoftOf(layout, bare.inside.bounceTimesByArea, bare.inside.wetFloorByArea, bare.inside.bounceTintByArea, bare.inside.bounceRoofByArea)).toEqual(rooms);
  });

  it('reaches the shader as one more box of the rooms\' loop: the same lines, the count one higher for each row, the row\'s numbers handed on, and the text of today without a row', () => {
    const compile = (m: THREE.MeshStandardMaterial) => {
      const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
      m.onBeforeCompile(shader as never, null as never);
      return shader;
    };
    const name = surfaceNames(look)[0];
    const facts = { seed: config.seed, waterY: 0, pass };
    const today = compile(surfaceMaterial(name, look, { ...facts, rooms }, 'attribute'));
    const none = compile(surfaceMaterial(name, look, { ...facts, rooms: [...rooms, ...placeSoftOf(layout, {})] }, 'attribute'));
    const withPlaces = compile(surfaceMaterial(name, look, { ...facts, rooms: all }, 'attribute'));
    // No row: the program's text of today, letter for letter.
    expect(none.fragmentShader).toBe(today.fragmentShader);
    expect(none.vertexShader).toBe(today.vertexShader);
    // With the rows: the same text but for the count of the boxes.
    expect(today.fragmentShader).toContain(`#define LOOK_ROOMS ${rooms.length}\n`);
    expect(withPlaces.fragmentShader).toContain(`#define LOOK_ROOMS ${all.length}\n`);
    expect(withPlaces.fragmentShader.replace(`#define LOOK_ROOMS ${all.length}\n`, `#define LOOK_ROOMS ${rooms.length}\n`)).toBe(today.fragmentShader);
    expect(withPlaces.vertexShader).toBe(today.vertexShader);
    expect(withPlaces.fragmentShader).toContain(roomLines);
    // The numbers handed on: the rooms' first, then each row's box, times and ease; the whole colour and roof, a dry floor.
    const at = withPlaces.uniforms.uSfRoomAt.value as THREE.Vector3[];
    const half = withPlaces.uniforms.uSfRoomHalf.value as THREE.Vector3[];
    const times = withPlaces.uniforms.uSfRoomTimes.value as THREE.Vector2[];
    expect(at.length).toBe(all.length);
    expect(half.length).toBe(all.length);
    expect(times.length).toBe(all.length);
    all.forEach((r, i) => {
      expect(at[i].toArray(), r.id).toEqual([...r.at]);
      expect(half[i].toArray(), r.id).toEqual([...r.half]);
      expect(times[i].toArray(), r.id).toEqual([r.times, r.easeM]);
    });
    const tail = (key: string) => (withPlaces.uniforms[key]?.value as unknown[] | undefined)?.slice(rooms.length);
    if (withPlaces.uniforms.uSfRoomWet) expect(tail('uSfRoomWet')).toEqual(places.map(() => 0));
    if (withPlaces.uniforms.uSfRoomRoof) expect(tail('uSfRoomRoof')).toEqual(places.map(() => 1));
    if (withPlaces.uniforms.uSfRoomTint) expect((tail('uSfRoomTint') as THREE.Vector3[]).map((v) => v.toArray())).toEqual(places.map(() => [1, 1, 1]));
    // The two programs are told apart by their count, so that three.js makes each its own.
    const key = (m: THREE.MeshStandardMaterial) => (m.customProgramCacheKey as () => string)();
    expect(key(surfaceMaterial(name, look, { ...facts, rooms: all }, 'attribute'))).not.toBe(key(surfaceMaterial(name, look, { ...facts, rooms }, 'attribute')));
    expect(key(surfaceMaterial(name, look, { ...facts, rooms: [...rooms, ...placeSoftOf(layout, {})] }, 'attribute'))).toBe(key(surfaceMaterial(name, look, { ...facts, rooms }, 'attribute')));
  });

  it('is laid by the world on the built models of the place\'s room\'s unit alone: a model of the flooded room takes the box after the rooms\' own; a model of another unit, a thing of no unit and the hands are drawn by the program they had', () => {
    const byUnit = placeSoftByUnit(layout, look.inside.bounceTimesByPlace);
    expect(Object.keys(byUnit)).toEqual([flooded.unit]);
    expect(byUnit[flooded.unit]).toEqual(places.filter((p) => look.inside.bounceTimesByPlace[p.id].area === String(flooded.id)));
    expect(placeSoftByUnit(layout, {})).toEqual({});
    // An area that names no unit has no models to lay a box on: a loud failure.
    const noUnit = { areas: layout.areas.map((a) => (a === flooded ? { ...a, unit: undefined } : a)) };
    expect(() => placeSoftByUnit(noUnit, look.inside.bounceTimesByPlace)).toThrow(/bounceTimesByPlace.*names no unit/);
    const compile = (m: THREE.Material) => {
      const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
      (m as THREE.MeshStandardMaterial).onBeforeCompile(shader as never, null as never);
      return shader;
    };
    const hook = makeLook({ config, layout, inventory: null, lookFile: read(config.look.file) } as never);
    const name = surfaceNames(look)[0];
    const dressedAs = (thing: unknown) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ name }));
      hook.dressModel(thing as never, new THREE.Group().add(mesh));
      return compile(mesh.material as THREE.Material);
    };
    const other = layout.areas.find((a) => typeof a.fog_end_m !== 'number' && a.unit !== flooded.unit && rooms.some((r) => r.id === String(a.id)))!;
    const inRoom = dressedAs({ unit: flooded.unit });
    const elsewhere = dressedAs({ unit: other.unit });
    const noThing = dressedAs(null);
    const hands = dressedAs({ unit: 'hands' });
    // The flooded room's models: the rooms' boxes and the place's, the place's last.
    expect(inRoom.fragmentShader).toContain(`#define LOOK_ROOMS ${rooms.length + byUnit[flooded.unit].length}\n`);
    const times = inRoom.uniforms.uSfRoomTimes.value as THREE.Vector2[];
    expect(times.map((t) => t.toArray())).toEqual([...rooms, ...byUnit[flooded.unit]].map((r) => [r.times, r.easeM]));
    const at = inRoom.uniforms.uSfRoomAt.value as THREE.Vector3[];
    expect(at[at.length - 1].toArray()).toEqual([...places[places.length - 1].at]);
    // Every other thing: the rooms' own list, and one text for all of them.
    for (const shader of [elsewhere, noThing, hands]) {
      expect(shader.fragmentShader).toContain(`#define LOOK_ROOMS ${rooms.length}\n`);
      expect((shader.uniforms.uSfRoomTimes.value as THREE.Vector2[]).map((t) => t.toArray())).toEqual(rooms.map((r) => [r.times, r.easeM]));
      expect(shader.fragmentShader).toBe(noThing.fragmentShader);
      expect(shader.vertexShader).toBe(noThing.vertexShader);
    }
    // The room's own text is the others' but for the count.
    expect(inRoom.fragmentShader.replace(`#define LOOK_ROOMS ${rooms.length + byUnit[flooded.unit].length}\n`, `#define LOOK_ROOMS ${rooms.length}\n`)).toBe(noThing.fragmentShader);
    expect(inRoom.vertexShader).toBe(noThing.vertexShader);
  });
});
