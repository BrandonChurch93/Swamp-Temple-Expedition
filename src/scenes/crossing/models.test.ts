// The built way down off the broken end (the lead's note n2260, Dec 4, 2026, 2:11 AM MT, point 2): broken boards
// that slant into the water, drawn in the place of the plain steps. The walk's footing stays the steps the config
// gives (`units.crossing.build.stairs`, ../area.ts): no point of a board stands over it, and none lies beside it.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { standInsOf } from '../../core/draw.ts';
import { makeState } from '../../walk/state.ts';
import { drawn, ROOT, SEED, sources, world } from '../../../tests/scenes/checks.ts';
import { type Glb, readGlb, trianglesOf } from '../../../tests/scenes/glb.ts';
import { areaOf, buildOf, partOf, pointAt, stairsOf, type UnitBuild } from '../area.ts';
import { builtModels, modelsFolder, type ModelTable } from '../boardwalk/models.ts';
import { ownParts, stairPart, stillStandIns } from '../standins.ts';
import { UNIT } from './system.ts';
import { MAPS_BY_FILE, sheetsOf } from '../../world/maps.ts';
import { builtBefore } from '../causeway/sample/head.ts';
// @ts-expect-error a plain module of the tools' kind, with no types of its own
import { decodePng } from '../../../tools/lib/png.mjs';

/** The table of the folder as this file reads it: the sheets of the folder by material, and the rows for one file alone. */
type SheetRow = { colour?: string | null; normal?: string | null; height?: string | null };
type FolderTable = ModelTable & { [MAPS_BY_FILE]?: Record<string, Record<string, SheetRow>> };

/**
 * What is wrong with the rows a folder's table holds for the files of this unit alone: a row for a file that neither
 * this unit's table nor another table of the folder (`others`) names, or for a material that file does not wear or the folder has no sheets for; a colour sheet
 * that is not in the folder or is the folder's own; a relief that is not the folder's own for that material; and a
 * file of this unit that wears a material some row names and has no row for it.
 */
function ownSheetFaults(folder: FolderTable, parts: ModelTable['parts'], there: (name: string) => boolean, others: string[] = []): string[] {
  const out: string[] = []; const byFile = folder[MAPS_BY_FILE] ?? {}; const named = new Set<string>();
  for (const [file, row] of Object.entries(byFile)) {
    const part = parts.find((p) => p.file === file);
    // A row for a file of another unit's table of the same folder is that unit's to hold (the log run's logs: ../logrun/logs.test.ts).
    if (part === undefined) { if (!others.includes(file)) out.push(`${file}: no file of a table of this folder`); continue; }
    for (const [material, sheets] of Object.entries(row)) {
      named.add(material);
      const common = folder.maps[material];
      if (!part.materials.includes(material)) out.push(`${file}: does not wear ${material}`);
      if (common === undefined) { out.push(`${file}: the folder has no sheets for ${material}`); continue; }
      if (typeof sheets.colour !== 'string' || !there(sheets.colour)) out.push(`${file}: the colour sheet ${String(sheets.colour)} of ${material} is not in the folder`);
      if (sheets.colour === common.colour) out.push(`${file}: the colour sheet of ${material} is the folder's own`);
      if (sheets.normal !== common.normal || sheets.height !== common.height) out.push(`${file}: the relief of ${material} is not the folder's own`);
    }
  }
  for (const part of parts) {
    for (const material of part.materials) {
      if (named.has(material) && byFile[part.file]?.[material] === undefined) out.push(`${part.file}: wears ${material} and has no row for it`);
    }
  }
  return out;
}

/**
 * How far the top of a thing that the layout sinks stands over the water, in metres, the least and the most: the lead's
 * note n2620 (Dec 4, 2026, 7:54 PM MT), point 1: "The plank's top and the crowns of the pale roots break the water by
 * 0.03 to 0.06 m, their sides under it, dark and wet at the waterline." The config holds no key for it.
 */
const OVER_WATER_M = [0.03, 0.06];

/** A corner of a made file: its height, and how open the look reads its skin there (the third value of `COLOR_0`: 1 open, 0 deep). */
interface Marked { y: number; open: number }
function markedPoints(glb: Glb): Marked[] {
  const out: Marked[] = [];
  for (const mesh of glb.json.meshes) for (const prim of mesh.primitives) {
    const at = (key: string): { p0: number; stride: number; kind: number; count: number } => {
      const acc = glb.json.accessors[prim.attributes[key]]; const view = glb.json.bufferViews[acc.bufferView];
      return { p0: (view.byteOffset ?? 0) + (acc.byteOffset ?? 0), stride: view.byteStride ?? 0, kind: acc.componentType, count: acc.count };
    };
    const pos = at('POSITION'); const col = at('COLOR_0');
    for (let i = 0; i < pos.count; i += 1) {
      const open = col.kind === 5126 ? glb.bin.readFloatLE(col.p0 + i * (col.stride || 16) + 8)
        : col.kind === 5123 ? glb.bin.readUInt16LE(col.p0 + i * (col.stride || 8) + 4) / 65535 : glb.bin.readUInt8(col.p0 + i * (col.stride || 4) + 2) / 255;
      out.push({ y: glb.bin.readFloatLE(pos.p0 + i * (pos.stride || 12) + 4), open });
    }
  }
  return out;
}

/**
 * What is wrong with a thing drawn raised out of the water's bed: its top does not stand over the water by what the
 * lead's note gives; no point of it lies under the water; its skin is read deeper under the water than over it; or its
 * deepest mark lies farther from the waterline than its top does.
 */
function waterlineFaults(points: Marked[], water: number): string[] {
  const out: string[] = []; const slack = 1e-4;
  const high = Math.max(...points.map((p) => p.y)); const low = Math.min(...points.map((p) => p.y));
  if (high - water < OVER_WATER_M[0] - slack || high - water > OVER_WATER_M[1] + slack) out.push(`its top stands ${(high - water).toFixed(4)} m over the water`);
  if (low >= water) out.push('no point of it lies under the water');
  const mean = (list: Marked[]): number => list.reduce((sum, p) => sum + p.open, 0) / Math.max(list.length, 1);
  const over = points.filter((p) => p.y >= water); const under = points.filter((p) => p.y < water);
  if (over.length > 0 && under.length > 0 && mean(under) <= mean(over)) out.push(`its skin is read deeper under the water (${mean(under).toFixed(3)} open) than over it (${mean(over).toFixed(3)})`);
  const darkest = points.reduce((a, b) => (b.open < a.open ? b : a));
  if (Math.abs(darkest.y - water) > Math.max(high - water, 0)) out.push(`its deepest mark lies ${Math.abs(darkest.y - water).toFixed(4)} m from the waterline`);
  return out;
}

const json = <T>(...path: string[]): T => JSON.parse(readFileSync(resolve(ROOT, ...path), 'utf8')) as T;
const config = json<{ repo: { hostedFileMaxMb: number }; look: { file: string }; units: Record<string, { build?: { models?: string } } | string> }>('config', 'showcase.json');
const build = buildOf<UnitBuild & { models: string }>(sources, UNIT);
const tablePath = build.models;
const table = json<ModelTable>(tablePath);
const things = builtModels(table, tablePath);

/** A way of steps as the walk reads it: where it starts seen from above, its direction, the depth and the tops of its steps, its width, and the floors at its two ends. */
interface Way { start: number[]; d: number[]; depth: number; width: number; tops: number[]; upper: number; lower: number }
function wayOf(key: string): Way {
  const boxes = stairsOf(sources, UNIT).filter((s) => s.key === key).sort((a, b) => a.index - b.index).map((s) => {
    if (s.shape.kind !== 'box') throw new Error('a step is no box');
    return s.shape;
  });
  const first = boxes[0]; const last = boxes[boxes.length - 1];
  const run = [last.centre[0] - first.centre[0], last.centre[2] - first.centre[2]]; const n = Math.hypot(run[0], run[1]);
  const d = [run[0] / n, run[1] / n]; const depth = first.size[2]; const spec = build.stairs[key];
  return {
    start: [first.centre[0] - (d[0] * depth) / 2, first.centre[2] - (d[1] * depth) / 2], d, depth, width: first.size[0],
    tops: boxes.map((box) => box.centre[1] + box.size[1] / 2), upper: pointAt(sources, UNIT, spec.path[0])[1], lower: pointAt(sources, UNIT, spec.path[1])[1],
  };
}

/**
 * Where a board would stand in the walker's way or lie under his feet higher than the footing: `over` is how far
 * the highest point stands over the footing at its own place (the top of the step it is over, the upper floor
 * before the first step, the lower floor past the last; below zero: under the footing everywhere), `aside` how
 * far the widest point lies from the middle line of the steps.
 */
function against(way: Way, points: ArrayLike<number>): { over: number; aside: number } {
  let over = -Infinity; let aside = 0;
  for (let i = 0; i < points.length; i += 3) {
    const x = points[i] - way.start[0]; const z = points[i + 2] - way.start[1];
    const step = Math.floor((x * way.d[0] + z * way.d[1]) / way.depth);
    const footing = step < 0 ? way.upper : step >= way.tops.length ? way.lower : way.tops[step];
    over = Math.max(over, points[i + 1] - footing);
    aside = Math.max(aside, Math.abs(x * way.d[1] - z * way.d[0]));
  }
  return { over, aside };
}

/** What is wrong with the parts of a table: a way of steps it lacks, a part it names twice, a part that is neither a way of steps nor a thing the layout lays here. */
function tableFaults(parts: string[], own: string[], laid: string[]): string[] {
  return [
    ...own.filter((part) => !parts.includes(part)).map((part) => `${part}: not in the table`),
    ...parts.filter((part, i) => parts.indexOf(part) !== i).map((part) => `${part}: twice`),
    ...parts.filter((part) => !own.includes(part) && !laid.includes(part)).map((part) => `${part}: no thing of this area`),
  ];
}

/**
 * The foot of a built thing against its solid of the layout, between the solid's own foot and the walker's eyes
 * over it: how many corners of its triangles lie there, how far the middle of them lies off the solid seen from
 * above (0: on it). The knees stand round the foot beside the solid, drawn only, and count with it: the middle is what is held.
 */
function footOf(points: ArrayLike<number>, solid: { name: string; centre: number[]; size?: number[]; turn_y_deg?: number }, eyeHeightM: number): { corners: number; middleOff: number } {
  const size = solid.size; if (size === undefined) throw new Error(`"${solid.name}" has no size in the layout.`);
  const foot = solid.centre[1] - size[1] / 2;
  const turn = ((solid.turn_y_deg ?? 0) * Math.PI) / 180;
  const off = (x: number, z: number): number => {
    const dx = x - solid.centre[0]; const dz = z - solid.centre[2];
    const along = dx * Math.cos(turn) - dz * Math.sin(turn); const across = dx * Math.sin(turn) + dz * Math.cos(turn);
    return Math.hypot(Math.max(Math.abs(along) - size[0] / 2, 0), Math.max(Math.abs(across) - size[2] / 2, 0));
  };
  let corners = 0; let sumX = 0; let sumZ = 0;
  for (let i = 0; i < points.length; i += 3) {
    if (points[i + 1] < foot || points[i + 1] > foot + eyeHeightM) continue;
    corners += 1; sumX += points[i]; sumZ += points[i + 2];
  }
  return { corners, middleOff: corners === 0 ? Infinity : off(sumX / corners, sumZ / corners) };
}

describe('the built way down off the broken end', () => {
  it('hands to the page the table the config names: every way of steps of the unit and the built things of its area as files, and no stand-in of them', () => {
    const drawTs = resolve(ROOT, 'src', 'scenes', UNIT, 'draw.ts');
    const tables = [...readFileSync(drawTs, 'utf8').matchAll(/from '([^']+\.json)'/g)].map((m) => resolve(drawTs, '..', m[1]));
    expect(tables).toEqual([resolve(ROOT, tablePath)]);
    expect(table.unit).toBe(UNIT);
    // The table holds every way of steps, and beside them only things the layout lays in this area (the lead's note
    // n2430, Dec 4, 2026, 7:35 AM MT, point 5: the grey stand-ins become built files one by one), each part once.
    const parts = things.map((thing) => thing.part).sort();
    const laid = stillStandIns(sources, UNIT).map((thing) => thing.part);
    expect(tableFaults(parts, ownParts(sources, UNIT), laid)).toEqual([]);
    // The broken copies: a table without a way of steps, one with a part twice, one with a part this area does not lay.
    expect(tableFaults(parts.filter((part) => !ownParts(sources, UNIT).includes(part)), ownParts(sources, UNIT), laid)).not.toEqual([]);
    expect(tableFaults([...parts, parts[0]], ownParts(sources, UNIT), laid)).not.toEqual([]);
    expect(tableFaults([...parts, `${UNIT}.no-thing-of-the-layout`], ownParts(sources, UNIT), laid)).not.toEqual([]);
    const list = drawn(UNIT, makeState(world, SEED, UNIT));
    const models = list.filter((thing) => thing.is === 'model');
    // Beside the table's things the unit draws the fallen head left of the steps, which the causeway's sample folder hands in
    // (the lead's note n2990, Dec 5, 2026, point 5): a thing the layout lays in this area, and not one of the table's.
    const before = builtBefore(sources).map((model) => model.part);
    expect(before).not.toEqual([]);
    expect(before.filter((part) => !laid.includes(part) || parts.includes(part))).toEqual([]);
    expect(models.map((thing) => thing.part).sort()).toEqual([...parts, ...before].sort());
    // A broken copy, the drawing without the head: the table's things alone are not what is drawn.
    expect(models.map((thing) => thing.part).sort()).not.toEqual(parts);
    expect(models.every((thing) => thing.unit === UNIT && thing.standIn === false)).toBe(true);
    expect(standInsOf(list).filter((thing) => models.some((model) => model.part === thing.part))).toEqual([]);
    // The sheets of a file are those of the table a unit names for the file's folder (src/world/maps.ts): the other table beside this one.
    const beside = Object.values(config.units).flatMap((unit) => (typeof unit === 'object' && unit.build?.models && unit.build.models !== tablePath && modelsFolder(unit.build.models) === modelsFolder(tablePath) && Object.keys(json<ModelTable>(unit.build.models).maps ?? {}).length > 0 ? [unit.build.models] : []));
    expect(beside.length).toBe(1);
    const sheets = Object.keys(json<ModelTable>(beside[0]).maps);
    // A material that wears no sheet (the bracket fungus: its colour is in its points) is one a part of that table wears too.
    const bare = json<ModelTable>(beside[0]).parts.flatMap((part) => part.materials).filter((name) => !sheets.includes(name));
    // Or it is a surface of the look by its own name, drawn without a sheet (the pale roots under the surface, as at the landing).
    const surfaces = Object.keys(json<{ surfaces: { byName: Record<string, unknown> } }>(config.look.file).surfaces.byName);
    const unknown = (names: string[]): string[] => names.filter((name) => !sheets.includes(name) && !bare.includes(name) && !surfaces.includes(name));
    expect(unknown([...sheets, ...bare, ...surfaces, 'a material of no table'])).toEqual(['a material of no table']);
    things.forEach((thing, i) => {
      const row = table.parts[i];
      expect(thing.file).toMatch(/^public\/([A-Za-z0-9._-]+\/)*[A-Za-z0-9._-]+\.glb$/);
      const path = resolve(ROOT, thing.file);
      expect(existsSync(path), thing.file).toBe(true);
      expect(statSync(path).size, thing.file).toBe(row.bytes);
      expect(row.bytes, thing.file).toBeLessThanOrEqual(config.repo.hostedFileMaxMb * 1024 * 1024);
      const glb = readGlb(path);
      expect(glb.magic, thing.file).toBe('glTF');
      expect(glb.version, thing.file).toBe(2);
      expect((glb.json.extensionsUsed ?? []).filter((name) => /meshopt|draco|basisu/i.test(name)), thing.file).toEqual([]);
      for (const node of glb.json.nodes ?? []) {
        expect(node.scale ?? [1, 1, 1], thing.file).toEqual([1, 1, 1]);
        (node.translation ?? [0, 0, 0]).forEach((v) => expect(Math.abs(v), `${thing.file}: ${node.name} is moved`).toBeLessThan(1e-5));
        expect(Math.abs((node.rotation ?? [0, 0, 0, 1])[3]), `${thing.file}: ${node.name} is turned`).toBeGreaterThan(1 - 1e-9);
      }
      const materials = (glb.json.materials ?? []).map((material) => material.name);
      expect(materials.sort(), thing.file).toEqual([...row.materials].sort());
      expect(unknown(materials), thing.file).toEqual([]);
      expect(trianglesOf(glb).length / 9, thing.file).toBe(row.triangles);
    });
  });

  it('lays no point of a board over the walk\'s footing and none beside the steps, and a copy that is lifted by one rise or pushed aside is found', () => {
    for (const [key, spec] of Object.entries(build.stairs)) {
      const way = wayOf(key);
      const rise = Math.abs(way.upper - way.lower) / spec.rises;
      for (const thing of things.filter((model) => model.part === stairPart(UNIT, key))) {
        const points = trianglesOf(readGlb(resolve(ROOT, thing.file)));
        expect(points.length, thing.file).toBeGreaterThan(0);
        const found = against(way, points);
        expect(found.over, `${thing.file}: a point stands over the footing`).toBeLessThan(0);
        expect(found.aside, `${thing.file}: a point lies beside the steps`).toBeLessThanOrEqual(way.width / 2);
        // The broken copies: the same boards one rise higher, and the same boards pushed aside by the width of the steps.
        const lifted = Float32Array.from(points, (v, i) => (i % 3 === 1 ? v + rise : v));
        expect(against(way, lifted).over, 'the lifted copy').toBeGreaterThan(0);
        const pushed = Float32Array.from(points, (v, i) => (i % 3 === 0 ? v + way.d[1] * way.width : i % 3 === 2 ? v - way.d[0] * way.width : v));
        expect(against(way, pushed).aside, 'the copy pushed aside').toBeGreaterThan(way.width / 2);
      }
    }
  });

  it('slants the boards from under the upper floor into the water and down to the bed', () => {
    const area = areaOf(sources, UNIT) as unknown as { water_level_y: number };
    for (const [key, spec] of Object.entries(build.stairs)) {
      const way = wayOf(key);
      for (const thing of things.filter((model) => model.part === stairPart(UNIT, key))) {
        const points = trianglesOf(readGlb(resolve(ROOT, thing.file)));
        let low = Infinity; let high = -Infinity; let lowAt = 0; let highAt = 0;
        for (let i = 0; i < points.length; i += 3) {
          const along = (points[i] - way.start[0]) * way.d[0] + (points[i + 2] - way.start[1]) * way.d[1];
          if (points[i + 1] < low) { low = points[i + 1]; lowAt = along; }
          if (points[i + 1] > high) { high = points[i + 1]; highAt = along; }
        }
        expect(high, thing.file).toBeGreaterThan(area.water_level_y);
        expect(high, thing.file).toBeLessThan(way.upper);
        expect(low, thing.file).toBeLessThanOrEqual(way.lower);
        // Down the way: the highest point lies nearer the upper floor than the lowest, by more than half the run of the steps.
        expect(lowAt - highAt, thing.file).toBeGreaterThan((way.depth * (spec.rises - 1)) / 2);
      }
    }
  });

  it('stands each built thing of the layout on its own solid where the walker comes up to it, and a copy pushed aside by the solid\'s width is found', () => {
    const area = areaOf(sources, UNIT);
    const placed = things.flatMap((thing) => area.solids.filter((solid) => partOf(UNIT, solid.name) === thing.part).map((solid) => ({ thing, solid })));
    // Every thing of the table that is no way of steps is one solid of the layout.
    expect(placed.map(({ thing }) => thing.part).sort()).toEqual(things.map((thing) => thing.part).filter((part) => !ownParts(sources, UNIT).includes(part)).sort());
    expect(placed.length).toBeGreaterThan(0);
    const { eyeHeightM } = sources.config.walk;
    for (const { thing, solid } of placed) {
      const points = trianglesOf(readGlb(resolve(ROOT, thing.file)));
      const found = footOf(points, solid, eyeHeightM);
      expect(found.corners, `${thing.file}: corners between his feet and his eyes`).toBeGreaterThan(0);
      expect(found.middleOff, `${thing.file}: the middle of its foot lies off the solid`).toBe(0);
      // The broken copy: the same thing pushed aside by the width of its solid.
      const pushed = footOf(Float32Array.from(points, (v, i) => (i % 3 === 0 ? v + (solid.size ?? [])[0] : v)), solid, eyeHeightM);
      expect(pushed.middleOff, 'the copy pushed aside').toBeGreaterThan(0);
    }
  });

  it('lets the top of each thing the layout sinks break the water, its sides under it, dark at the waterline and not all the way down, and a copy left on the bed, raised a hand or marked dark to its foot is found', () => {
    const area = areaOf(sources, UNIT) as unknown as { water_level_y: number; solids: { name: string; kind: string; centre: number[]; size?: number[] }[] };
    const water = area.water_level_y;
    // The things of the table whose solid of the layout lies whole under the water: the bake draws them raised, the solid stays.
    // The bed is no such thing (the deputy's note n3311, Dec 8, 2026, 10:06 PM MT: the crossing's bed as a built file): it is the
    // floor they sank to, a kind the unit's `floors` name, and it lies where the layout has it; the test below this one holds it there.
    const floors = buildOf(sources, UNIT).kinds.floors;
    const sunk = things.flatMap((thing) => area.solids
      .filter((solid) => partOf(UNIT, solid.name) === thing.part && !floors.includes(solid.kind) && solid.size !== undefined && solid.centre[1] + solid.size[1] / 2 < water)
      .map((solid) => ({ thing, top: solid.centre[1] + (solid.size as number[])[1] / 2 })));
    expect(sunk.length).toBeGreaterThan(0);
    for (const { thing, top } of sunk) {
      const points = markedPoints(readGlb(resolve(ROOT, thing.file)));
      expect(waterlineFaults(points, water), thing.file).toEqual([]);
      const high = Math.max(...points.map((p) => p.y));
      // The broken copies: the thing left where the layout's solid lies; the thing raised by the most it may stand over the water; the mark of a deep skin on every point under the water.
      expect(waterlineFaults(points.map((p) => ({ ...p, y: p.y - (high - top) })), water), `${thing.file}: the copy left on the bed`).not.toEqual([]);
      expect(waterlineFaults(points.map((p) => ({ ...p, y: p.y + OVER_WATER_M[1] })), water), `${thing.file}: the copy raised`).not.toEqual([]);
      expect(waterlineFaults(points.map((p) => (p.y < water ? { ...p, open: 0 } : p)), water), `${thing.file}: the copy dark to its foot`).not.toEqual([]);
    }
  });

  it('lays the built bed where the layout has its floor: over the whole of the floor\'s box and nowhere beside it, its rim at the box\'s top, no point of it under the box or out of the water, and a copy raised, sunk, shrunk or shifted is found', () => {
    // The deputy's note n3311 (Dec 8, 2026, 10:06 PM MT): the crossing's bed as a built file. The walk's floor stays the layout's
    // box; the file is what is drawn of it: uneven within the box's plan, with mounds at the feet of the trunks, all of it under the water.
    const area = areaOf(sources, UNIT) as unknown as { water_level_y: number; solids: { name: string; kind: string; centre: number[]; size?: number[] }[] };
    const water = area.water_level_y;
    const floors = buildOf(sources, UNIT).kinds.floors;
    const beds = things.flatMap((thing) => area.solids
      .filter((solid) => partOf(UNIT, solid.name) === thing.part && floors.includes(solid.kind) && solid.size !== undefined)
      .map((solid) => ({ thing, centre: solid.centre, size: solid.size as number[] })));
    expect(beds.length).toBe(1);
    const SLACK = 1e-3;
    const bedFaults = (tris: Float32Array, centre: number[], size: number[]): string[] => {
      const out: string[] = [];
      const lo = [0, 1, 2].map((i) => centre[i] - size[i] / 2); const hi = [0, 1, 2].map((i) => centre[i] + size[i] / 2);
      const min = [Infinity, Infinity, Infinity]; const max = [-Infinity, -Infinity, -Infinity];
      let rimOff = 0; let dry = 0;
      for (let i = 0; i < tris.length; i += 3) {
        const p = [tris[i], tris[i + 1], tris[i + 2]];
        for (const k of [0, 1, 2]) { min[k] = Math.min(min[k], p[k]); max[k] = Math.max(max[k], p[k]); }
        const onRim = [0, 2].some((k) => Math.abs(p[k] - lo[k]) < SLACK || Math.abs(p[k] - hi[k]) < SLACK);
        if (onRim && Math.abs(p[1] - hi[1]) > SLACK) rimOff += 1;
        if (p[1] >= water) dry += 1;
      }
      if (tris.length === 0) out.push('it has no triangle');
      for (const k of [0, 2]) if (Math.abs(min[k] - lo[k]) > SLACK || Math.abs(max[k] - hi[k]) > SLACK) out.push(`along ${'xyz'[k]} it runs from ${min[k].toFixed(3)} to ${max[k].toFixed(3)}, and the floor's box from ${lo[k]} to ${hi[k]}`);
      if (rimOff) out.push(`${rimOff} corners of its rim do not lie at the top of the floor's box`);
      if (min[1] < lo[1] - SLACK) out.push(`its lowest point lies ${(lo[1] - min[1]).toFixed(3)} m under the floor's box`);
      if (dry) out.push(`${dry} corners of it lie at the water's height or over it`);
      return out;
    };
    for (const { thing, centre, size } of beds) {
      const tris = trianglesOf(readGlb(resolve(ROOT, thing.file)));
      expect(bedFaults(tris, centre, size), thing.file).toEqual([]);
      // The broken copies: the bed raised by the water's depth over it, sunk by the box's height, shrunk about the box's middle, shifted along the way.
      const moved = (f: (p: number[]) => number[]): Float32Array => { const out = new Float32Array(tris.length); for (let i = 0; i < tris.length; i += 3) out.set(f([tris[i], tris[i + 1], tris[i + 2]]), i); return out; };
      const depth = water - (centre[1] + size[1] / 2);
      expect(depth).toBeGreaterThan(0);
      expect(bedFaults(moved((p) => [p[0], p[1] + depth, p[2]]), centre, size), `${thing.file}: the copy raised`).not.toEqual([]);
      expect(bedFaults(moved((p) => [p[0], p[1] - size[1], p[2]]), centre, size), `${thing.file}: the copy sunk`).not.toEqual([]);
      expect(bedFaults(moved((p) => [centre[0] + (p[0] - centre[0]) * 0.9, p[1], p[2]]), centre, size), `${thing.file}: the copy shrunk`).not.toEqual([]);
      expect(bedFaults(moved((p) => [p[0], p[1], p[2] + size[1]]), centre, size), `${thing.file}: the copy shifted`).not.toEqual([]);
      expect(bedFaults(new Float32Array(0), centre, size), `${thing.file}: the copy with no triangle`).not.toEqual([]);
    }
  });

  it('names for its own files a colour sheet in the place of the folder\'s, with the folder\'s own relief, and a copy with a row lost, a sheet that is not there or another relief is found', () => {
    // The lead's note n2480 (Dec 4, 2026, 1:21 PM MT), point 4: the bark of the crossing's trunks read orange in the frame. Their files wear a colour
    // sheet of their own, named in the table of the folder under each file's name (`mapsByFile`, src/world/maps.ts); the material keeps its name.
    const beside = Object.values(config.units).flatMap((unit) => (typeof unit === 'object' && unit.build?.models && unit.build.models !== tablePath && modelsFolder(unit.build.models) === modelsFolder(tablePath) && Object.keys(json<ModelTable>(unit.build.models).maps ?? {}).length > 0 ? [unit.build.models] : []));
    const folder = json<FolderTable>(beside[0]);
    const there = (name: string): boolean => existsSync(resolve(ROOT, modelsFolder(tablePath), name));
    // The files of the other units' tables of this folder: a row for one of them is no fault of this unit's.
    const others = Object.values(config.units).flatMap((unit) => (typeof unit === 'object' && unit.build?.models && unit.build.models !== tablePath && modelsFolder(unit.build.models) === modelsFolder(tablePath) ? json<ModelTable>(unit.build.models).parts.map((part) => part.file) : []));
    expect(ownSheetFaults(folder, table.parts, there, others)).toEqual([]);
    const rows = Object.entries(folder[MAPS_BY_FILE] ?? {}).filter(([file]) => table.parts.some((part) => part.file === file));
    expect(rows.length).toBeGreaterThan(0);
    for (const [file, row] of rows) {
      for (const material of Object.keys(row)) {
        const own = sheetsOf(folder, material, file); const common = sheetsOf(folder, material);
        expect(own?.colour, file).not.toBe(common?.colour);
        expect([own?.normal, own?.height], file).toEqual([common?.normal, common?.height]);
        expect(statSync(resolve(ROOT, modelsFolder(tablePath), own?.colour ?? '')).size, file).toBeLessThanOrEqual(config.repo.hostedFileMaxMb * 1024 * 1024);
      }
    }
    // The broken copies: one file's row lost, a colour sheet that is not in the folder, the folder's own colour again, a relief of another name.
    const copy = (): FolderTable => JSON.parse(JSON.stringify(folder)) as FolderTable;
    const [file, row] = rows[0]; const material = Object.keys(row)[0];
    const lost = copy(); delete lost[MAPS_BY_FILE]![file];
    expect(ownSheetFaults(lost, table.parts, there, others)).not.toEqual([]);
    const missing = copy(); missing[MAPS_BY_FILE]![file][material].colour = `no-sheet-of-${material}.colour.png`;
    expect(ownSheetFaults(missing, table.parts, there, others)).not.toEqual([]);
    const same = copy(); same[MAPS_BY_FILE]![file][material].colour = folder.maps[material].colour;
    expect(ownSheetFaults(same, table.parts, there, others)).not.toEqual([]);
    const relief = copy(); relief[MAPS_BY_FILE]![file][material].normal = missing[MAPS_BY_FILE]![file][material].colour;
    expect(ownSheetFaults(relief, table.parts, there, others)).not.toEqual([]);
    const stray = copy(); stray[MAPS_BY_FILE]!['no-file-of-the-table.glb'] = row;
    expect(ownSheetFaults(stray, table.parts, there, others)).not.toEqual([]);
  });

  it('ends the hung moss at uneven heights in the frame of the crossing\'s picture, and a copy whose tresses all end at one height is found', () => {
    // The deputy's note n4375 (Dec 12, 2026, 12:12 AM MT), point 4: "the crossing's level feet". SEEN in a frame of crossing.test at film beside S03, unmarked:
    // the moss left of the left head hung as a comb whose feet ended on one level line, where the picture's moss ends at many heights. The figure: a tress is a
    // piece of triangles of the surface hanging-moss joined by a shared point; its foot is its lowest point; through the layout's camera of the picture the view
    // crossing.test is judged beside, of the feet that lie in the left half of the frame the middle half spread over at least FEET_SPREAD of the frame's height.
    // MEASURED on the files as they lay on main 8f8401fca: 0.0707 (108.1 px of 1530); with take 174 of the bake (uneven_feet.py): 0.1140 (174.5 px); with take 176 (the near tresses of the left limb kept as on main): 0.1138 (174.2 px). The right
    // half stood at 0.1475 before and is held to the same least share. The config holds no key for it.
    const FEET_SPREAD = 0.095;
    const cfg = json<{ world: { layout: { path: string } }; views: Record<string, { unit: string; beside: string }>; keys: Record<string, { now: string }> }>('config', 'showcase.json');
    const lay = json<{ areas: { cameras: { picture: string; picture_size: number[]; p: number[]; look_at: number[]; vfov_deg: number }[] }[] }>(cfg.world.layout.path);
    const view = cfg.views[`${UNIT}.test`]; expect(view.unit).toBe(UNIT);
    const cam = lay.areas.flatMap((a) => a.cameras).filter((c) => c.picture === cfg.keys[view.beside].now)[0];
    const sub = (a: number[], b: number[]): number[] => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; const dot = (a: number[], b: number[]): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const unit = (a: number[]): number[] => { const n = Math.hypot(a[0], a[1], a[2]); return [a[0] / n, a[1] / n, a[2] / n]; };
    const cross = (a: number[], b: number[]): number[] => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const ahead = unit(sub(cam.look_at, cam.p)); const right = unit(cross(ahead, [0, 1, 0])); const up = cross(right, ahead);
    const [wide, high] = cam.picture_size; const k = high / 2 / Math.tan((cam.vfov_deg * Math.PI) / 360);
    /** The tresses of a file: each the points of one piece of the surface hanging-moss. */
    const tressesOf = (glb: Glb): number[][][] => {
      const out: number[][][] = [];
      for (const node of glb.json.nodes ?? []) expect((node.translation ?? []).every((v) => Math.abs(v) < 1e-9) && node.scale === undefined && (node.rotation === undefined || Math.abs(Math.abs(node.rotation[3]) - 1) < 1e-6)).toBe(true);
      for (const mesh of glb.json.meshes) for (const prim of mesh.primitives) {
        if (glb.json.materials?.[prim.material ?? -1]?.name !== 'hanging-moss' || prim.indices === undefined) continue;
        const pa = glb.json.accessors[prim.attributes.POSITION]; const pv = glb.json.bufferViews[pa.bufferView]; const p0 = (pv.byteOffset ?? 0) + (pa.byteOffset ?? 0); const stride = pv.byteStride || 12;
        const ia = glb.json.accessors[prim.indices]; const i0 = (glb.json.bufferViews[ia.bufferView].byteOffset ?? 0) + (ia.byteOffset ?? 0);
        const index = (n: number): number => (ia.componentType === 5125 ? glb.bin.readUInt32LE(i0 + 4 * n) : ia.componentType === 5123 ? glb.bin.readUInt16LE(i0 + 2 * n) : glb.bin.readUInt8(i0 + n));
        const parent = Int32Array.from({ length: pa.count }, (_, i) => i);
        const find = (x: number): number => { let at = x; while (parent[at] !== at) { parent[at] = parent[parent[at]]; at = parent[at]; } return at; };
        for (let t = 0; t < ia.count; t += 3) { const a = find(index(t)); parent[find(index(t + 1))] = a; parent[find(index(t + 2))] = a; }
        const pieces = new Map<number, number[][]>();
        for (let i = 0; i < pa.count; i += 1) {
          const root = find(i); const list = pieces.get(root) ?? []; if (list.length === 0) pieces.set(root, list);
          list.push([glb.bin.readFloatLE(p0 + i * stride), glb.bin.readFloatLE(p0 + i * stride + 4), glb.bin.readFloatLE(p0 + i * stride + 8)]);
        }
        out.push(...pieces.values());
      }
      return out;
    };
    /** Of the tresses' feet in each half of the frame: how many, and the share of the frame's height over which the middle half spread. */
    const spread = (tresses: number[][][]): { feet: number; share: number }[] => {
      const halves: number[][] = [[], []];
      for (const tress of tresses) {
        const foot = tress.reduce((a, b) => (b[1] < a[1] ? b : a)); const d = sub(foot, cam.p); const depth = dot(d, ahead);
        const x = wide / 2 + (dot(d, right) / depth) * k; const y = high / 2 - (dot(d, up) / depth) * k;
        if (depth > 0.5 && x >= 0 && x < wide && y >= 0 && y < high) halves[x < wide / 2 ? 0 : 1].push(y);
      }
      return halves.map((ys) => {
        const s = [...ys].sort((a, b) => a - b); const at = (q: number): number => { const f = (s.length - 1) * q; const lo = Math.floor(f); return s[lo] + (s[Math.min(lo + 1, s.length - 1)] - s[lo]) * (f - lo); };
        return { feet: s.length, share: s.length > 3 ? (at(0.75) - at(0.25)) / high : 0 };
      });
    };
    const tresses = table.parts.filter((row) => row.materials.includes('hanging-moss')).flatMap((row) => tressesOf(readGlb(resolve(ROOT, modelsFolder(tablePath), row.file))));
    expect(tresses.length).toBeGreaterThan(1000);
    const now = spread(tresses);
    for (const half of now) { expect(half.feet).toBeGreaterThan(100); expect(half.share).toBeGreaterThanOrEqual(FEET_SPREAD); }
    // The broken copy: every tress cut or drawn out to end at the height of the middle foot. Its tops stay; its feet lie on one level.
    const feetY = tresses.map((tress) => Math.min(...tress.map((p) => p[1]))).sort((a, b) => a - b); const level = feetY[Math.floor(feetY.length / 2)];
    const levelled = tresses.map((tress) => { const top = Math.max(...tress.map((p) => p[1])); const foot = Math.min(...tress.map((p) => p[1])); const f = top - foot > 1e-6 && top > level ? (top - level) / (top - foot) : 1; return tress.map((p) => [p[0], top - (top - p[1]) * f, p[2]]); });
    expect(spread(levelled)[0].share).toBeLessThan(FEET_SPREAD);
  });

  it('narrows each tress of the hung moss to a point at its foot in the frame of the crossing\'s picture, and a copy whose tresses keep one width down to the foot is found', () => {
    // The deputy's notes n4431 (Dec 12, 2026, 3:02 AM MT), point 1: "Against S03 the tresses are still denser and straighter than its wisps", and n4477
    // (5:17 AM MT), point 2: "take 179, your pick and mine: the tresses end in points and stand apart." The figure: a tress is a piece of triangles of the
    // surface hanging-moss joined by a shared point; its rows are its points of one height; a row's width is the greatest distance in plan between two of its
    // points. Of the tresses whose foot lies in the frame of the layout's camera of the picture crossing.test is judged beside, the middle one's lowest row is
    // at most FOOT_OVER_WIDEST of its widest row. MEASURED on the files as they lay on main 71d40e9cc (take 176): 0.20 for every tress (1,919 tresses);
    // with take 179 of the bake (wisp_moss.py, the row wispMoss179): 0.07 (1,920 tresses). The config holds no key for it.
    const FOOT_OVER_WIDEST = 0.12;
    const cfg = json<{ world: { layout: { path: string } }; views: Record<string, { unit: string; beside: string }>; keys: Record<string, { now: string }> }>('config', 'showcase.json');
    const lay = json<{ areas: { cameras: { picture: string; picture_size: number[]; p: number[]; look_at: number[]; vfov_deg: number }[] }[] }>(cfg.world.layout.path);
    const view = cfg.views[`${UNIT}.test`]; expect(view.unit).toBe(UNIT);
    const cam = lay.areas.flatMap((a) => a.cameras).filter((c) => c.picture === cfg.keys[view.beside].now)[0];
    const sub = (a: number[], b: number[]): number[] => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; const dot = (a: number[], b: number[]): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const unit = (a: number[]): number[] => { const n = Math.hypot(a[0], a[1], a[2]); return [a[0] / n, a[1] / n, a[2] / n]; };
    const cross = (a: number[], b: number[]): number[] => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const ahead = unit(sub(cam.look_at, cam.p)); const right = unit(cross(ahead, [0, 1, 0])); const up = cross(right, ahead);
    const [wide, high] = cam.picture_size; const k = high / 2 / Math.tan((cam.vfov_deg * Math.PI) / 360);
    /** The tresses of a file: each the points of one piece of the surface hanging-moss. */
    const tressesOf = (glb: Glb): number[][][] => {
      const out: number[][][] = [];
      for (const node of glb.json.nodes ?? []) expect((node.translation ?? []).every((v) => Math.abs(v) < 1e-9) && node.scale === undefined && (node.rotation === undefined || Math.abs(Math.abs(node.rotation[3]) - 1) < 1e-6)).toBe(true);
      for (const mesh of glb.json.meshes) for (const prim of mesh.primitives) {
        if (glb.json.materials?.[prim.material ?? -1]?.name !== 'hanging-moss' || prim.indices === undefined) continue;
        const pa = glb.json.accessors[prim.attributes.POSITION]; const pv = glb.json.bufferViews[pa.bufferView]; const p0 = (pv.byteOffset ?? 0) + (pa.byteOffset ?? 0); const stride = pv.byteStride || 12;
        const ia = glb.json.accessors[prim.indices]; const i0 = (glb.json.bufferViews[ia.bufferView].byteOffset ?? 0) + (ia.byteOffset ?? 0);
        const index = (n: number): number => (ia.componentType === 5125 ? glb.bin.readUInt32LE(i0 + 4 * n) : ia.componentType === 5123 ? glb.bin.readUInt16LE(i0 + 2 * n) : glb.bin.readUInt8(i0 + n));
        const parent = Int32Array.from({ length: pa.count }, (_, i) => i);
        const find = (x: number): number => { let at = x; while (parent[at] !== at) { parent[at] = parent[parent[at]]; at = parent[at]; } return at; };
        for (let t = 0; t < ia.count; t += 3) { const a = find(index(t)); parent[find(index(t + 1))] = a; parent[find(index(t + 2))] = a; }
        const pieces = new Map<number, number[][]>();
        for (let i = 0; i < pa.count; i += 1) {
          const root = find(i); const list = pieces.get(root) ?? []; if (list.length === 0) pieces.set(root, list);
          list.push([glb.bin.readFloatLE(p0 + i * stride), glb.bin.readFloatLE(p0 + i * stride + 4), glb.bin.readFloatLE(p0 + i * stride + 8)]);
        }
        out.push(...pieces.values());
      }
      return out;
    };
    const footInFrame = (tress: number[][]): boolean => {
      const foot = tress.reduce((a, b) => (b[1] < a[1] ? b : a)); const d = sub(foot, cam.p); const depth = dot(d, ahead);
      const x = wide / 2 + (dot(d, right) / depth) * k; const y = high / 2 - (dot(d, up) / depth) * k;
      return depth > 0.5 && x >= 0 && x < wide && y >= 0 && y < high;
    };
    /** The rows of a tress from its foot up: the points of one height (to a millimetre). */
    const rowsOf = (tress: number[][]): number[][][] => {
      const rows = new Map<number, number[][]>();
      for (const p of tress) { const key = Math.round(p[1] * 1000); const row = rows.get(key) ?? []; if (row.length === 0) rows.set(key, row); row.push(p); }
      return [...rows.entries()].sort((a, b) => a[0] - b[0]).map(([, row]) => row);
    };
    const widthOf = (row: number[][]): number => Math.max(0, ...row.flatMap((a) => row.map((b) => Math.hypot(a[0] - b[0], a[2] - b[2]))));
    /** The middle, over the tresses of three rows or more, of the lowest row's width over the widest row's; and how many they are. */
    const footOverWidest = (tresses: number[][][]): { tresses: number; middle: number } => {
      const shares = tresses.map((tress) => rowsOf(tress).filter((row) => row.length >= 2).map(widthOf)).filter((ws) => ws.length >= 3 && Math.max(...ws) > 1e-6).map((ws) => ws[0] / Math.max(...ws)).sort((a, b) => a - b);
      return { tresses: shares.length, middle: shares[Math.floor(shares.length / 2)] };
    };
    const seen = table.parts.filter((row) => row.materials.includes('hanging-moss')).flatMap((row) => tressesOf(readGlb(resolve(ROOT, modelsFolder(tablePath), row.file)))).filter(footInFrame);
    const now = footOverWidest(seen);
    expect(now.tresses).toBeGreaterThan(1000);
    expect(now.middle).toBeLessThanOrEqual(FOOT_OVER_WIDEST);
    // The broken copy: every row of two points drawn out about its own middle to the width of the tress's widest row. Heights stay; the tress is a strip of one width.
    const strips = seen.map((tress) => {
      const rows = rowsOf(tress); const widest = Math.max(...rows.map(widthOf));
      return rows.flatMap((row) => {
        if (row.length !== 2) return row;
        const [a, b] = row; const w = Math.hypot(a[0] - b[0], a[2] - b[2]); const dir = w > 1e-9 ? [(b[0] - a[0]) / w, (b[2] - a[2]) / w] : [1, 0]; const mid = [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2];
        return [[mid[0] - (dir[0] * widest) / 2, a[1], mid[1] - (dir[1] * widest) / 2], [mid[0] + (dir[0] * widest) / 2, b[1], mid[1] + (dir[1] * widest) / 2]];
      });
    });
    const broken = footOverWidest(strips);
    expect(broken.tresses).toBe(now.tresses);
    expect(broken.middle).toBeGreaterThan(FOOT_OVER_WIDEST);
  });

  it('hangs the moss of the crossing\'s and the landing\'s trunks in a sheet of its own, of lighter strands than the folder\'s that run no wider than S03\'s moss through each trunk\'s measured view, and a copy that wears the folder\'s sheet is found', () => {
    // The deputy's note n4485 (Dec 12, 2026, 6:16 AM MT), point 2: "an own moss sheet for your trunk files, colour times 1.6, the cut-out thinned from 7 to 4 texels,
    // no look number". The fault it mends (n4477, point 4): "the moss darker and thicker than S01's and S03's grey threads". MEASURED before it on stills of
    // crossing.test at film beside S03, unmarked, in a box of moss before bright fog: our strand's middle colour 117, 98, 71 against the picture's 186, 155, 104;
    // level runs of strand with a middle of 4 px against 2. The figure: a texel of a sheet is strand where its alpha is at or over the look's cut; the sheet
    // these files name under their own names is as large as the folder's, has strand only where the folder's has it (the cards of the meshes fit it as they
    // fit the first), its strand's middle light is at least STRAND_LIGHTER times the folder's, and (take 180 alone; not asked since take 181, below) the middle of its level runs of
    // strand was at most 4 texels. MEASURED: the folder's sheet (hanging-moss.colour.png) against itself 1.0 and 7 texels; the made sheet (take 180,
    // pipeline/generated/boardwalk/thread_sheet.py) 1.59 and 4 texels.
    // Take 181 (the deputy's notes n4540, n4555 and n4565, Dec 12, 2026): the row keeps five of every seven strand texels in wider threads, and the made
    // sheet's middle level run is 6 texels, over the order's 4. THE RUN IS ASKED IN THE PICTURE'S UNIT, THROUGH A VIEW MEASURED HERE. The lead's
    // words: "The number comes from S03 alone, measured by code, middle and spread written in the line; never from the take's own reading" and "the view must
    // be measured, not chosen." THE NUMBER: STRAND_RUN_PX = 2, the middle level run of S03's moss, MEASURED by code in its box 1820, 10, 2180, 290 where the
    // moss hangs before bright fog (quarter 1, middle 2, three quarters 6, ninth of ten 16 px; share 0.248; 4,037 runs). Set once.
    // THE VIEW, per trunk, by code from the scene (`viewOf`): every triangle of the file's hung moss, as it stands in the .glb, is laid into the picture of
    // the unit's judged view by the camera world/layout.json gives for it (S03 for the crossing's trunks, S01 for the landing's; 2,720 by 1,530), and for each
    // it is reckoned how many texels of the sheet one pixel covers ACROSS (one level step of a pixel) and DOWN. The trunk's view is the middle of each, every
    // triangle weighted by the pixels it covers, in whole texels. MEASURED Dec 12, 2026: 5 to 12 across and 2 to 6 down (not the 4 by 4 I had picked before;
    // that is gone). NOT in it: what hides what (no depth is drawn), and the look's own sampling. A trunk with no moss in its picture has no view and is asked
    // no run; the case's line names it.
    // THE READING: the sheet's alpha averaged over that many texels across and down and cut at the look's cut is the strand as that view's pixels hold it;
    // the middle of its level runs, in pixels, is at most STRAND_RUN_PX. MEASURED through every trunk's view: the folder's sheet 3 or 4 px, take 180's 1 or 2,
    // take 181's 2 (at the number's edge). A model of the picture, not a draw of it: the unmarked reading of the stills still decides.
    // What stays beside it: an own sheet, the folder's size, strand only where the folder's has it, and STRAND_LIGHTER. Told plainly: 1.5 is the order's "colour times
    // 1.6" (n4485) less a margin of mine, not a number of S03; the made sheets of takes 180 and 181 both measure 1.59 (a texel's colour stops at 255).
    const STRAND_LIGHTER = 1.5; const STRAND_RUN_PX = 2; const MOSS = 'hanging-moss';
    const beside = Object.values(config.units).flatMap((unit) => (typeof unit === 'object' && unit.build?.models && unit.build.models !== tablePath && modelsFolder(unit.build.models) === modelsFolder(tablePath) && Object.keys(json<ModelTable>(unit.build.models).maps ?? {}).length > 0 ? [unit.build.models] : []));
    const folder = json<FolderTable>(beside[0]);
    const landing = config.units.landing; if (typeof landing !== 'object' || !landing.build?.models) throw new Error('the landing names no table of models');
    const files = [...table.parts, ...json<ModelTable>(landing.build.models).parts].filter((part) => part.materials.includes(MOSS)).map((part) => part.file);
    expect(files.length).toBe(13);
    const landingFiles = new Set(json<ModelTable>(landing.build.models).parts.map((part) => part.file));
    const cut = Math.ceil(json<{ surfaces: { sheets: { alphaCut01: number } } }>(config.look.file).surfaces.sheets.alphaCut01 * 255);
    type Strand = { width: number; height: number; is: Uint8Array; alpha: Uint8Array; light: number; run: number };
    const read = new Map<string, Strand>();
    const strandOf = (name: string): Strand => {
      const had = read.get(name); if (had) return had;
      const png = decodePng(readFileSync(resolve(ROOT, modelsFolder(tablePath), name))) as { width: number; height: number; channels: number; data: Uint8Array };
      if (png.channels !== 4) throw new Error(`${name} has no alpha`);
      const is = new Uint8Array(png.width * png.height); const alpha = new Uint8Array(png.width * png.height); const lights = new Uint32Array(256); const runs = new Uint32Array(png.width + 1); let texels = 0; let count = 0;
      for (let y = 0; y < png.height; y += 1) {
        let run = 0;
        for (let x = 0; x <= png.width; x += 1) {
          const at = (y * png.width + x) * 4;
          if (x < png.width) alpha[y * png.width + x] = png.data[at + 3];
          if (x < png.width && png.data[at + 3] >= cut) {
            is[y * png.width + x] = 1; run += 1; texels += 1;
            lights[Math.round(0.2126 * png.data[at] + 0.7152 * png.data[at + 1] + 0.0722 * png.data[at + 2])] += 1;
          } else if (run > 0) { runs[run] += 1; count += 1; run = 0; }
        }
      }
      const middle = (bins: Uint32Array, of: number): number => { let seen = 0; for (let i = 0; i < bins.length; i += 1) { seen += bins[i]; if (seen * 2 >= of) return i; } return bins.length; };
      // `run`, the middle level run in texels of the sheet itself, is measured and told in a fault's line; what is asked is the run through a view (`seen`).
      const got = { width: png.width, height: png.height, is, alpha, light: middle(lights, texels), run: middle(runs, count) };
      read.set(name, got); return got;
    };
    /** The middle level run, in pixels, of a sheet's strand where one pixel covers `across` by `down` texels of it: the alpha averaged over each such block and cut at the look's cut. */
    const seenRuns = new Map<string, number>();
    const seen = (name: string, across: number, down: number): number => {
      const key = `${name} ${across} ${down}`; const had = seenRuns.get(key); if (had !== undefined) return had;
      const sheet = strandOf(name); const wide = Math.floor(sheet.width / across); const high = Math.floor(sheet.height / down);
      const runs = new Uint32Array(wide + 1); let count = 0;
      for (let y = 0; y < high; y += 1) {
        let run = 0;
        for (let x = 0; x <= wide; x += 1) {
          let sum = 0;
          if (x < wide) for (let dy = 0; dy < down; dy += 1) for (let dx = 0; dx < across; dx += 1) sum += sheet.alpha[(y * down + dy) * sheet.width + x * across + dx];
          if (x < wide && sum >= cut * across * down) run += 1;
          else if (run > 0) { runs[run] += 1; count += 1; run = 0; }
        }
      }
      let got = 0; for (let i = 0, met = 0; i < runs.length; i += 1) { met += runs[i]; if (met * 2 >= count) { got = i; break; } }
      seenRuns.set(key, got); return got;
    };
    /**
     * The view of a trunk's hung moss, measured from the scene: how many texels of its sheet (of `size` texels a side each way) one pixel of the
     * unit's judged picture covers across and down, the middle over the moss's triangles weighted by the pixels each covers. Null where none lies
     * whole before the camera with its middle in the picture.
     */
    type View = { picture: string; across: number; down: number; triangles: number };
    const views = new Map<string, View | null>();
    const viewOf = (file: string, size: { width: number; height: number }): View | null => {
      const had = views.get(file); if (had !== undefined) return had;
      const area = areaOf(sources, landingFiles.has(file) ? 'landing' : UNIT) as unknown as { cameras?: { scene: string; picture_size: number[]; p: number[]; look_at: number[]; vfov_deg: number }[] };
      const cam = area.cameras?.[0]; if (!cam) throw new Error(`world/layout.json has no camera for the unit of ${file}`);
      const [W, H] = cam.picture_size; const f = H / 2 / Math.tan((cam.vfov_deg * Math.PI) / 360);
      const sub = (a: number[], b: number[]): number[] => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
      const dot = (a: number[], b: number[]): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const cross = (a: number[], b: number[]): number[] => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const unit = (a: number[]): number[] => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; };
      const ahead = unit(sub(cam.look_at, cam.p)); const right = unit(cross(ahead, [0, 1, 0])); const up = cross(right, ahead);
      const glb = readGlb(resolve(ROOT, modelsFolder(tablePath), file));
      // The files of this folder stand at their places with no pose (the table's `frame`); a node that has one would be laid wrongly here.
      for (const node of glb.json.nodes ?? []) if (node.translation || node.rotation || node.scale) throw new Error(`${file}: a node has a pose; the view is measured from points as they stand in the file`);
      const got: { across: number; down: number; pixels: number }[] = [];
      for (const mesh of glb.json.meshes) for (const prim of mesh.primitives) {
        if ((glb.json.materials ?? [])[prim.material ?? -1]?.name !== MOSS || prim.indices === undefined) continue;
        const at = (which: number): { from: number; stride: number; count: number } => { const acc = glb.json.accessors[which]; const view = glb.json.bufferViews[acc.bufferView]; return { from: (view.byteOffset ?? 0) + (acc.byteOffset ?? 0), stride: view.byteStride ?? 0, count: acc.count }; };
        const places = at(prim.attributes.POSITION); const sheetPlaces = at(prim.attributes.TEXCOORD_0); const order = at(prim.indices);
        const kind = glb.json.accessors[prim.indices].componentType;
        if (glb.json.accessors[prim.attributes.TEXCOORD_0].componentType !== 5126) throw new Error(`${file}: the sheet places of the hung moss are no floats`);
        const index = (i: number): number => (kind === 5125 ? glb.bin.readUInt32LE(order.from + i * 4) : kind === 5123 ? glb.bin.readUInt16LE(order.from + i * 2) : glb.bin.readUInt8(order.from + i));
        for (let t = 0; t + 2 < order.count; t += 3) {
          const px: number[][] = []; const tx: number[][] = []; let before = true;
          for (const corner of [index(t), index(t + 1), index(t + 2)]) {
            const o = places.from + corner * (places.stride || 12); const u = sheetPlaces.from + corner * (sheetPlaces.stride || 8);
            const rel = sub([glb.bin.readFloatLE(o), glb.bin.readFloatLE(o + 4), glb.bin.readFloatLE(o + 8)], cam.p);
            const deep = dot(rel, ahead); if (deep <= 0.05) { before = false; break; }
            px.push([W / 2 + (f * dot(rel, right)) / deep, H / 2 - (f * dot(rel, up)) / deep]);
            tx.push([glb.bin.readFloatLE(u) * size.width, glb.bin.readFloatLE(u + 4) * size.height]);
          }
          if (!before) continue;
          const mx = (px[0][0] + px[1][0] + px[2][0]) / 3; const my = (px[0][1] + px[1][1] + px[2][1]) / 3;
          if (mx < 0 || mx >= W || my < 0 || my >= H) continue;
          // Pixel edges e1, e2 and texel edges t1, t2 of the triangle: the texels of one pixel's step across are |J (1, 0)|, down |J (0, 1)|, J = T E^-1.
          const e1 = [px[1][0] - px[0][0], px[1][1] - px[0][1]]; const e2 = [px[2][0] - px[0][0], px[2][1] - px[0][1]];
          const t1 = [tx[1][0] - tx[0][0], tx[1][1] - tx[0][1]]; const t2 = [tx[2][0] - tx[0][0], tx[2][1] - tx[0][1]];
          const det = e1[0] * e2[1] - e2[0] * e1[1]; if (Math.abs(det) < 1e-9) continue;
          const j00 = (t1[0] * e2[1] - t2[0] * e1[1]) / det; const j10 = (t1[1] * e2[1] - t2[1] * e1[1]) / det;
          const j01 = (t2[0] * e1[0] - t1[0] * e2[0]) / det; const j11 = (t2[1] * e1[0] - t1[1] * e2[0]) / det;
          got.push({ across: Math.hypot(j00, j10), down: Math.hypot(j01, j11), pixels: Math.abs(det) / 2 });
        }
      }
      const whole = got.reduce((sum, each) => sum + each.pixels, 0);
      const middleOf = (key: 'across' | 'down'): number => { const sorted = [...got].sort((a, b) => a[key] - b[key]); let met = 0; for (const each of sorted) { met += each.pixels; if (met * 2 >= whole) return each[key]; } return 0; };
      const view = got.length === 0 ? null : { picture: cam.scene, across: Math.max(1, Math.round(middleOf('across'))), down: Math.max(1, Math.round(middleOf('down'))), triangles: got.length };
      views.set(file, view); return view;
    };
    const faults = (of: FolderTable): string[] => {
      const out: string[] = []; const common = sheetsOf(of, MOSS);
      if (common === null || common.colour === null) return ['the folder names no sheet for the hung moss'];
      const first = strandOf(common.colour);
      for (const file of files) {
        const own = sheetsOf(of, MOSS, file);
        if (own === null || own.colour === null || !own.alpha) { out.push(`${file}: names no cut-out sheet for the hung moss`); continue; }
        if (!existsSync(resolve(ROOT, modelsFolder(tablePath), own.colour))) { out.push(`${file}: the sheet ${own.colour} is not in the folder`); continue; }
        const sheet = strandOf(own.colour);
        if (sheet.width !== first.width || sheet.height !== first.height) { out.push(`${file}: ${own.colour} is not of the size of the folder's sheet`); continue; }
        if (sheet.is.some((strand, i) => strand === 1 && first.is[i] === 0)) out.push(`${file}: ${own.colour} has strand where the folder's sheet has none`);
        if (sheet.light < STRAND_LIGHTER * first.light) out.push(`${file}: the strand of ${own.colour} is ${(sheet.light / first.light).toFixed(2)} times as light as the folder's (its middle level run: ${sheet.run} texels)`);
        const view = viewOf(file, sheet);
        if (view !== null && seen(own.colour, view.across, view.down) > STRAND_RUN_PX) out.push(`${file}: the strand of ${own.colour} runs ${seen(own.colour, view.across, view.down)} px across at the middle where a pixel of the picture of ${view.picture} covers ${view.across} by ${view.down} texels of it; S03's moss runs ${STRAND_RUN_PX}`);
      }
      return out;
    };
    expect(faults(folder)).toEqual([]);
    // The views as measured, told in the case's own line: per trunk the texels a pixel covers and the run the file's sheet reads through it.
    const first = strandOf(folder.maps[MOSS].colour as string);
    const told = files.map((file) => { const view = viewOf(file, first); const own = sheetsOf(folder, MOSS, file); return view === null || !own?.colour ? `${file}: no moss in its picture, no run asked` : `${file}: ${view.across} by ${view.down} texels a pixel of ${view.picture} (${view.triangles} triangles), run ${seen(own.colour, view.across, view.down)} px`; });
    console.log(`the hung moss through each trunk's measured view (S03's middle run: ${STRAND_RUN_PX} px):\n${told.join('\n')}`);
    const viewed = files.filter((file) => viewOf(file, first) !== null);
    expect(viewed.some((file) => landingFiles.has(file)) && viewed.some((file) => !landingFiles.has(file)), 'a trunk of each unit has moss in its picture').toBe(true);
    // The broken copies: one file's row for the moss lost (it wears the folder's sheet again), and a row that names the folder's own sheet.
    const copy = (): FolderTable => JSON.parse(JSON.stringify(folder)) as FolderTable;
    const lost = copy(); delete (lost[MAPS_BY_FILE]?.[files[0]] as Record<string, unknown> | undefined)?.[MOSS];
    expect(faults(lost).length).toBe(viewed.includes(files[0]) ? 2 : 1);
    const same = copy(); for (const file of files) { const rows = (same[MAPS_BY_FILE] ??= {}); (rows[file] ??= {})[MOSS] = { colour: folder.maps[MOSS].colour, alpha: true } as SheetRow; }
    // Every file wears the folder's sheet again: each is too dark, and each that has a view runs too wide through it.
    expect(faults(same).length).toBe(files.length + viewed.length);
  });
});
