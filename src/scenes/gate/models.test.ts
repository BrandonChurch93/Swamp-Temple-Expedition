// The built dressing of the temple front (the lead's ruling of Dec 3, 2026, 4:52 PM MT): what the bake's table names
// lies in the repo as the drawer reads it and wears the names the look keys its surfaces on; the roots lie on the
// stone; nothing of it comes where the walker's head can come, into a room behind the door, or in the way of the
// door; and every part of it shows from where the pictures look at the temple.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { BuiltModel, DrawList } from '../../core/draw.ts';
import { areaOf, buildOf, roleOf, thingOf } from '../area.ts';
import { builtModels, modelsFolder, type ModelTable } from '../boardwalk/models.ts';
import { ROOT, drawn, sources, stateIn, wayStates } from '../../../tests/scenes/checks.ts';
import { pointsOf, readGlb, type Glb } from '../../../tests/scenes/glb.ts';
import { UNIT } from './system.ts';

interface Solid { name: string; kind: string; centre: number[]; size?: number[]; travel?: number[] }
interface Camera { picture: string; picture_size: number[]; p: number[]; look_at: number[]; vfov_deg: number }
interface Area { unit?: string; floor_y: number | null; fog_end_m?: number; bounds: { min: number[]; max: number[] }; solids: Solid[]; cameras?: Camera[] }

const json = <T>(...path: string[]): T => JSON.parse(readFileSync(resolve(ROOT, ...path), 'utf8')) as T;
const config = json<{ repo: { hostedFileMaxMb: number }; walk: { bodyWidthM: number; eyeHeightM: number }; world: { layout: { path: string } }; units: Record<string, { build?: { models?: string } }>; views: Record<string, { unit?: string; beside?: string }>; keys: Record<string, { now: string }> }>('config', 'showcase.json');
const layout = json<{ areas: Area[] }>(config.world.layout.path);
const area = layout.areas.filter((a) => a.unit === UNIT)[0];
const tablePath = config.units[UNIT].build?.models as string;
const folder = modelsFolder(tablePath);
const table = json<ModelTable>(tablePath);
const things = builtModels(table, tablePath);
const slug = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const body = config.walk.bodyWidthM;
const eyes = config.walk.eyeHeightM;

/** Every point of a file as it stands there. */
const allPoints = (glb: Glb): number[][] => {
  const nodes = glb.json.nodes ?? [];
  const children = new Set(nodes.flatMap((node) => node.children ?? []));
  return nodes.flatMap((node, i) => (children.has(i) ? [] : pointsOf(glb, node.name ?? '')));
};
const points = new Map(things.map((thing) => [thing.part, allPoints(readGlb(resolve(ROOT, thing.file)))]));
/** How far a point lies from a box of the layout: 0 on it, less than 0 inside it. */
const farFromBox = (p: number[], solid: Solid): number => {
  const q = [0, 1, 2].map((i) => Math.abs(p[i] - solid.centre[i]) - (solid.size as number[])[i] / 2);
  return Math.hypot(...q.map((v) => Math.max(v, 0))) + Math.min(Math.max(...q), 0);
};
/** What a kind of the layout is to a unit (`units.<unit>.build.kinds`); a thing the unit names as its own and moves (its vines, its door) has no role among the still things. */
const roleIn = (unit: string, solid: Solid): string => (Object.values(buildOf(sources, unit).things).includes(solid.name) ? '' : roleOf(sources, unit, solid.kind));
const door = thingOf(sources, UNIT, 'door') as Solid;
/** The stone a root lies on: the walls of the temple front. And the trunk the roots come from: the tree that stands on the stone, its foot the highest. */
const walls = area.solids.filter((solid) => roleIn(UNIT, solid) === 'solids' && solid.kind !== 'tree' && solid.size !== undefined);
const trees = area.solids.filter((solid) => solid.kind === 'tree');
const roofTree = [...trees].sort((a, b) => (b.centre[1] - (b.size as number[])[1] / 2) - (a.centre[1] - (a.size as number[])[1] / 2))[0];
const rootsOf = [...points.keys()].filter((part) => table.parts.filter((row) => row.part === part)[0].materials.every((name) => name.includes('root')));
/** The areas under the sky, where the fog stands, and the rooms: an area with a floor of its own and no fog. */
const outside = layout.areas.filter((a) => a.fog_end_m !== undefined && a.unit !== undefined);
const rooms = layout.areas.filter((a) => a.fog_end_m === undefined && a.floor_y !== null);
/** Where the walker walks or wades under the sky: the floors and the waters of the outside units, each a box of the layout. */
const ground = outside.flatMap((a) => a.solids.filter((solid) => solid.size !== undefined && ['floors', 'waters'].includes(roleIn(a.unit as string, solid))));
const highestFloor = Math.max(...ground.map((solid) => solid.centre[1] + (solid.size as number[])[1] / 2));

describe('the built dressing of the gate', () => {
  it('names for every row of the bake a binary glTF 2 under public/ that the drawer reads as it stands, under the hosted size, and hands every one of them in at every state, where the file has it', () => {
    expect(table.unit).toBe(UNIT);
    expect(things.length).toBe(table.parts.length);
    expect(things.length).toBeGreaterThan(0);
    // The drawing imports the table by the path the config names.
    const source = readFileSync(resolve(ROOT, 'src', 'scenes', UNIT, 'draw.ts'), 'utf8');
    const imported = [...source.matchAll(/^import table from '([^']+)';$/gm)].map((m) => resolve(ROOT, 'src', 'scenes', UNIT, m[1]));
    expect(imported).toEqual([resolve(ROOT, tablePath)]);
    const seen = new Set<string>();
    things.forEach((thing, i) => {
      const row = table.parts[i];
      expect(thing.file).toMatch(/^public\/([A-Za-z0-9._-]+\/)*[A-Za-z0-9._-]+\.glb$/);
      expect(thing.file).not.toContain('..');
      expect(thing.part.startsWith(`${UNIT}.`), thing.part).toBe(true);
      expect(seen.has(thing.part), `${thing.part} twice`).toBe(false);
      seen.add(thing.part);
      const path = resolve(ROOT, thing.file);
      expect(existsSync(path), thing.file).toBe(true);
      const bytes = statSync(path).size;
      expect(bytes, thing.file).toBe(row.bytes);
      expect(bytes, thing.file).toBeLessThanOrEqual(config.repo.hostedFileMaxMb * 1024 * 1024);
      const glb = readGlb(path);
      expect(glb.magic, thing.file).toBe('glTF');
      expect(glb.version, thing.file).toBe(2);
      expect(glb.json.extensionsRequired ?? [], thing.file).toEqual([]);
      expect((glb.json.extensionsUsed ?? []).filter((name) => /meshopt|draco|basisu/i.test(name)), thing.file).toEqual([]);
      // Nothing in the file sizes, moves or turns what it holds.
      for (const node of glb.json.nodes ?? []) {
        expect(node.scale ?? [1, 1, 1], thing.file).toEqual([1, 1, 1]);
        (node.translation ?? [0, 0, 0]).forEach((v) => expect(Math.abs(v), `${thing.file}: ${node.name} is moved`).toBeLessThan(1e-5));
        expect(Math.abs((node.rotation ?? [0, 0, 0, 1])[3]), `${thing.file}: ${node.name} is turned`).toBeGreaterThan(1 - 1e-9);
      }
      expect(thing.pose).toEqual({ p: [0, 0, 0], q: [0, 0, 0, 1] });
    });
    // No part of the dressing is a thing of the layout: a model of it stands in for no stand-in.
    for (const solid of area.solids) expect(seen.has(`${UNIT}.${slug(solid.name)}`), solid.name).toBe(false);
    // The same models at every state the route stands in: the dressing moves with nothing.
    const modelsOf = (list: DrawList): BuiltModel[] => list.filter((t): t is BuiltModel => t.is === 'model');
    const states = wayStates();
    expect(states.length).toBeGreaterThan(1);
    for (const state of states) expect(modelsOf(drawn(UNIT, stateIn(UNIT, state))), state).toEqual(things);
  });

  it('puts on every mesh a material name of kit/02-SUBJECT.md, Materials, in lower case with hyphens, or the one name the kit lacks, and gives each sheet the table names', () => {
    const kit = readFileSync(resolve(ROOT, 'kit', '02-SUBJECT.md'), 'utf8');
    const section = kit.slice(kit.indexOf('\n## Materials'));
    const list = section.slice(0, section.indexOf('\n## ', 4)).split('\n').filter((line) => line.startsWith('- '));
    const names = new Set(list.flatMap((line) => line.slice(line.indexOf('):') + 2).split(';').map((name) => slug(name))));
    expect(names.size).toBeGreaterThan(30);
    // The kit names no leaf of the crowns (named to the lead and to look_builder, Dec 3): the far canopy wears the name the boardwalk's canopy wears.
    names.add('canopy-leaf');
    things.forEach((thing, i) => {
      const glb = readGlb(resolve(ROOT, thing.file));
      const inFile = [...new Set((glb.json.materials ?? []).map((m) => m.name))].sort();
      expect(inFile, thing.file).toEqual([...table.parts[i].materials].sort());
      for (const name of inFile) expect(names.has(name), `${thing.file}: ${name}`).toBe(true);
      for (const mesh of glb.json.meshes) for (const prim of mesh.primitives) {
        expect(prim.material, thing.file).not.toBeUndefined();
        for (const key of ['POSITION', 'NORMAL', 'TEXCOORD_0', 'TANGENT', 'COLOR_0']) expect(prim.attributes[key], `${thing.file}: ${key}`).not.toBeUndefined();
      }
    });
    const generated = resolve(ROOT, 'pipeline', 'generated');
    for (const [name, row] of Object.entries(table.maps)) {
      expect(names.has(name), name).toBe(true);
      expect(table.parts.some((part) => part.materials.includes(name)), name).toBe(true);
      const kinds = (['colour', 'normal', 'height'] as const).filter((kind) => row[kind] !== undefined);
      expect(kinds.length, name).toBeGreaterThan(0);
      expect(Object.keys(row.bytes).sort(), name).toEqual([...kinds].sort());
      for (const kind of kinds) {
        const file = row[kind] as string;
        const path = resolve(ROOT, folder, file);
        expect(existsSync(path), file).toBe(true);
        const data = readFileSync(path);
        expect(data.subarray(1, 4).toString('latin1'), file).toBe('PNG');
        const side = kind === 'colour' ? row.sizePx : row.reliefSizePx ?? row.sizePx;
        expect([data.readUInt32BE(16), data.readUInt32BE(20)], file).toEqual(Array.isArray(side) ? side : [side, side]);
        // The colour type of a PNG: 6 holds an alpha. Only a card's colour sheet is cut by one.
        expect(data[25] === 6, file).toBe(kind === 'colour' && row.alpha === true);
        expect(data.length, file).toBe(row.bytes[kind]);
        expect(data.length, file).toBeLessThanOrEqual(config.repo.hostedFileMaxMb * 1024 * 1024);
      }
      // A sheet made out of a generated picture names it, and the picture lies untouched in the folder of the unit it was made for.
      if (row.from !== undefined) expect(readdirSync(generated).filter((unit) => existsSync(resolve(generated, unit, row.from as string))).length, row.from).toBe(1);
      if (row.alpha === true) expect(row.cards?.length ?? 0, name).toBeGreaterThan(0);
    }
  });

  it('cuts every triangle that wears a sheet of cards out of one box of that sheet, so that a card shows one tress and nothing of its neighbours', () => {
    let seen = 0;
    const worn = new Set<string>();
    things.forEach((thing) => {
      const glb = readGlb(resolve(ROOT, thing.file));
      for (const mesh of glb.json.meshes) for (const prim of mesh.primitives) {
        const name = (glb.json.materials ?? [])[prim.material ?? -1]?.name ?? '';
        const boxes = table.maps[name]?.alpha === true ? table.maps[name].cards ?? [] : [];
        if (boxes.length === 0) continue;
        worn.add(name);
        const ua = glb.json.accessors[prim.attributes.TEXCOORD_0]; const uv = glb.json.bufferViews[ua.bufferView];
        const stride = uv.byteStride ?? 8; const u0 = (uv.byteOffset ?? 0) + (ua.byteOffset ?? 0);
        // A glTF file counts v from the top of the picture; the table's boxes count it from the bottom.
        const at = (i: number): number[] => [glb.bin.readFloatLE(u0 + i * stride), 1 - glb.bin.readFloatLE(u0 + i * stride + 4)];
        const ia = glb.json.accessors[prim.indices as number]; const iv = glb.json.bufferViews[ia.bufferView]; const i0 = (iv.byteOffset ?? 0) + (ia.byteOffset ?? 0);
        const index = (i: number): number => (ia.componentType === 5125 ? glb.bin.readUInt32LE(i0 + i * 4) : ia.componentType === 5123 ? glb.bin.readUInt16LE(i0 + i * 2) : glb.bin.readUInt8(i0 + i));
        const slack = 1 / Math.max(...[table.maps[name].sizePx].flat());
        let out = 0;
        for (let t = 0; t < ia.count; t += 3) {
          const corners = [0, 1, 2].map((c) => at(index(t + c)));
          if (!boxes.some(({ uv: [a, b, c, d] }) => corners.every(([u, v]) => u >= a - slack && u <= c + slack && v >= b - slack && v <= d + slack))) out += 1;
          seen += 1;
        }
        expect(out, `${thing.file}: ${name}`).toBe(0);
      }
    });
    expect([...worn].sort()).toEqual(Object.entries(table.maps).filter(([, row]) => row.alpha === true).map(([name]) => name).sort());
    expect(seen).toBeGreaterThan(0);
  });

  it('lays every root on the stone of the temple front or on the trunk of the roof tree: no point of a root lies farther from them than half that trunk is wide, and the roots reach from the trunk down to the tier below the top', () => {
    expect(rootsOf.length).toBeGreaterThan(1);
    const reach = (roofTree.size as number[])[0] / 2;
    const foot = roofTree.centre[1] - (roofTree.size as number[])[1] / 2;
    for (const part of rootsOf) {
      const list = points.get(part) as number[][];
      const far = list.map((p) => Math.min(...[...walls, roofTree].map((solid) => farFromBox(p, solid))));
      expect(Math.max(...far), part).toBeLessThan(reach);
      // It comes from the trunk, above its foot, and comes down lower than the foot: over the top and down a side or beside the door.
      expect(list.some((p) => farFromBox(p, roofTree) <= 0 && p[1] > foot), part).toBe(true);
      expect(Math.min(...list.map((p) => p[1])), part).toBeLessThan(foot - (walls.reduce((least, wall) => Math.min(least, (wall.size as number[])[1]), Infinity)));
      // Both sides of the door wear it.
      for (const side of [-1, 1]) expect(list.some((p) => Math.sign(p[0] - door.centre[0]) === side && p[1] < foot), `${part}: side ${side}`).toBe(true);
    }
  });

  it('keeps the dressing off the walker: where he walks or wades under the sky no point of it lower than his eyes and his body\'s width above the highest floor stands out of the stone by more than half his body, and none lies where the round door stands or rolls', () => {
    const low = highestFloor + eyes + body;
    const over = (p: number[], solid: Solid): boolean => Math.abs(p[0] - solid.centre[0]) <= (solid.size as number[])[0] / 2 + body / 2 && Math.abs(p[2] - solid.centre[2]) <= (solid.size as number[])[2] / 2 + body / 2;
    const stone = outside.flatMap((a) => a.solids.filter((solid) => solid.size !== undefined && roleIn(a.unit as string, solid) === 'solids'));
    const travel = door.travel ?? [0, 0, 0];
    const rolled: Solid = { ...door, centre: door.centre.map((c, i) => c + travel[i] / 2), size: (door.size as number[]).map((s, i) => s + Math.abs(travel[i])) };
    expect(ground.length).toBeGreaterThan(0);
    for (const [part, list] of points) {
      const inHisWay = list.filter((p) => p[1] < low && ground.some((solid) => over(p, solid)) && Math.min(...stone.map((solid) => farFromBox(p, solid))) > body / 2);
      expect(inHisWay.length, `${part}: ${inHisWay.length} points, the first at ${inHisWay[0]}`).toBe(0);
      const inTheDoor = list.filter((p) => farFromBox(p, rolled) < 0);
      expect(inTheDoor.length, `${part}: ${inTheDoor.length} points where the door stands or rolls`).toBe(0);
    }
  });

  it('keeps the dressing out of every room: no point of it lies inside the bounds of an area that has a floor of its own and no fog', () => {
    expect(rooms.length).toBeGreaterThan(1);
    for (const [part, list] of points) for (const room of rooms) {
      const inside = list.filter((p) => [0, 1, 2].every((i) => p[i] > room.bounds.min[i] && p[i] < room.bounds.max[i]));
      expect(inside.length, `${part} in ${room.unit}`).toBe(0);
    }
  });

  it('shows every part of the dressing from where the pictures look at the temple from afar: in the frame of each camera of another outside area that holds the round door, of a picture a view is judged beside, points of each part lie', () => {
    const pictures = new Set(Object.values(config.views).filter((view) => view.beside !== undefined && config.keys[view.beside] !== undefined).map((view) => config.keys[view.beside as string].now));
    const sub = (a: number[], b: number[]): number[] => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const dot = (a: number[], b: number[]): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const unit = (a: number[]): number[] => a.map((v) => v / Math.hypot(...a));
    const cross = (a: number[], b: number[]): number[] => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const holds = (camera: Camera, p: number[]): boolean => {
      const ahead = unit(sub(camera.look_at, camera.p)); const right = unit(cross(ahead, [0, 1, 0])); const up = cross(right, ahead);
      const half = Math.tan((camera.vfov_deg / 2) * Math.PI / 180); const wide = half * camera.picture_size[0] / camera.picture_size[1];
      const d = sub(p, camera.p); const z = dot(d, ahead);
      return z > 0 && Math.abs(dot(d, up)) <= z * half && Math.abs(dot(d, right)) <= z * wide;
    };
    const cameras = outside.filter((a) => a.unit !== UNIT).flatMap((a) => a.cameras ?? []).filter((camera) => pictures.has(camera.picture) && holds(camera, door.centre));
    expect(cameras.length).toBeGreaterThan(1);
    for (const far of cameras) for (const [part, list] of points) {
      const inFrame = list.filter((p) => holds(far, p)).length;
      expect(inFrame / list.length, `${part}: ${inFrame} of ${list.length} points in the frame of ${far.picture}`).toBeGreaterThan(0.1);
    }
  });
});
