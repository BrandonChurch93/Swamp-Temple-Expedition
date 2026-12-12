// The built models of the boardwalk: what the bake's table names lies in the repo as the drawer reads it,
// wears the names the look keys its surfaces on, stands where the layout has each thing, and the canopy is open where each shaft passes.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from '../../../tests/scenes/checks.ts';
import { farEndOf } from '../../../tests/scenes/far-end.ts';
import { boundsOf, pointsOf, rayMeets, readGlb, trianglesOf } from '../../../tests/scenes/glb.ts';
import { builtModels, fallingModels, modelsFolder, PIECES, standingModels, type ModelTable } from './models.ts';
import { poseOfNode } from './moves.ts';
import { UNIT } from './system.ts';

interface Solid { name: string; kind: string; centre: number[]; size: number[]; turn_y_deg?: number }
interface Camera { picture: string; picture_size: number[]; p: number[]; look_at: number[]; vfov_deg: number }
interface Area { unit?: string; floor_y: number; water_level_y: number; solids: Solid[]; path: { p: number[] }[]; cameras: Camera[] }
interface Shaft { name: string; lands: number[]; radiusM: number; gap: number[]; in: string }
interface Gaps { part: string; sun: number[]; bounds: { x: number[]; z: number[]; roofY: number }; shafts: Shaft[] }

const json = <T>(...path: string[]): T => JSON.parse(readFileSync(resolve(ROOT, ...path), 'utf8')) as T;
const config = json<{ repo: { hostedFileMaxMb: number }; walk: { bodyWidthM: number; eyeHeightM: number }; world: { layout: { path: string } }; units: Record<string, { build: { models: string; noStop?: string[] } }>; views: Record<string, { unit: string; beside: string }>; keys: Record<string, { now: string }> }>('config', 'showcase.json');
const layout = json<{ areas: Area[]; sun: { on_arrival: { direction_to_sun: number[] } } }>(config.world.layout.path);
const area = layout.areas.filter((a) => a.unit === UNIT)[0];
const tablePath = config.units[UNIT].build.models;
const folder = modelsFolder(tablePath);
const table = json<ModelTable>(tablePath);
const gaps = json<Gaps>(folder, 'canopy-gaps.json');
const things = builtModels(table, tablePath);
const slug = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const sun = layout.sun.on_arrival.direction_to_sun;
const unitSun = sun.map((v) => v / Math.hypot(...sun));
const farEnd = farEndOf(UNIT);

describe('the built models of the boardwalk', () => {
  it('hands to the page the table the config names, and of a part in pieces the one piece its state says', () => {
    const drawTs = resolve(ROOT, 'src', 'scenes', UNIT, 'draw.ts');
    const tables = [...readFileSync(drawTs, 'utf8').matchAll(/from '([^']+\.json)'/g)].map((m) => resolve(drawTs, '..', m[1]));
    expect(tables).toEqual([resolve(ROOT, tablePath)]);
    const inPieces = table.parts.filter((row) => row.piece !== undefined);
    expect(inPieces.length).toBeGreaterThan(0);
    expect([...new Set(inPieces.map((row) => row.piece))].sort()).toEqual(Object.values(PIECES).sort());
    const parts = new Set(things.map((thing) => thing.part));
    for (const cut of [false, true]) {
      const standing = standingModels(things, cut);
      expect(standing.map((thing) => thing.part).sort()).toEqual([...parts].sort());
      expect([...new Set(standing.filter((thing) => thing.piece !== undefined).map((thing) => thing.piece))]).toEqual([cut ? PIECES.cut : PIECES.whole]);
    }
  });

  it('names for every row of the bake a binary glTF 2 under public/ that the drawer reads as it stands, under the hosted size', () => {
    expect(table.unit).toBe(UNIT);
    expect(things.length).toBe(table.parts.length);
    expect(things.length).toBeGreaterThan(0);
    const seen = new Set<string>();
    things.forEach((thing, i) => {
      const row = table.parts[i];
      expect(thing.file).toMatch(/^public\/([A-Za-z0-9._-]+\/)*[A-Za-z0-9._-]+\.glb$/);
      expect(thing.file).not.toContain('..');
      expect(thing.part.startsWith(`${UNIT}.`), thing.part).toBe(true);
      expect(seen.has(`${thing.part}#${thing.piece ?? ''}`), `${thing.part} twice`).toBe(false);
      seen.add(`${thing.part}#${thing.piece ?? ''}`);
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
      // Nothing in the file sizes what it holds, and nothing in it is moved or turned but a node the table names.
      const named = new Set((row.nodes ?? []).map((node) => node.node));
      for (const node of glb.json.nodes ?? []) {
        expect(node.scale ?? [1, 1, 1], thing.file).toEqual([1, 1, 1]);
        if (named.has(node.name ?? '')) continue;
        // (To the hundredth of a millimetre: the writer of the file leaves that much on a shape under a turned node.)
        (node.translation ?? [0, 0, 0]).forEach((v) => expect(Math.abs(v), `${thing.file}: ${node.name} is moved`).toBeLessThan(1e-5));
        expect(Math.abs((node.rotation ?? [0, 0, 0, 1])[3]), `${thing.file}: ${node.name} is turned`).toBeGreaterThan(1 - 1e-9);
      }
    });
  });

  it('hands in each node of the cut file as a model of its own while the pieces fall, each where the share of the fall has it', () => {
    const row = table.parts.filter((r) => r.nodes !== undefined)[0];
    const nodes = row.nodes ?? [];
    expect(nodes.length).toBeGreaterThan(1);
    const others = standingModels(things, true).filter((thing) => thing.part !== row.part);
    let moved = 0;
    for (const share of [0, 0.37, 0.99]) {
      const falling = fallingModels(things, table, share);
      expect(falling.filter((thing) => thing.part !== row.part)).toEqual(others);
      const pieces = falling.filter((thing) => thing.part === row.part);
      expect(pieces.map((thing) => thing.node)).toEqual(nodes.map((node) => node.node));
      expect(new Set(pieces.map((thing) => thing.piece)).size).toBe(pieces.length);
      pieces.forEach((thing, i) => {
        expect(thing.file, nodes[i].node).toBe(`${folder}/${row.file}`);
        expect(thing.piece?.startsWith(`${PIECES.cut}:`), thing.piece).toBe(true);
        expect(thing.pose, nodes[i].node).toEqual(poseOfNode(nodes[i], share));
        if (JSON.stringify(thing.pose) !== JSON.stringify(poseOfNode(nodes[i], 1))) moved += 1;
      });
    }
    // Some piece stands elsewhere than at its rest while the fall goes on.
    expect(moved).toBeGreaterThan(0);
  });

  it('holds each node of a file in pieces once, at the rest the table gives, and each length that fell lies on the planks or in the water', () => {
    const inPieces = table.parts.filter((row) => row.nodes !== undefined);
    expect(inPieces.length).toBeGreaterThan(0);
    for (const row of inPieces) {
      const glb = readGlb(resolve(ROOT, folder, row.file));
      const inFile = glb.json.nodes ?? [];
      const rows = row.nodes ?? [];
      expect(new Set(rows.map((node) => node.node)).size, row.file).toBe(rows.length);
      // Every shape of the file hangs under a node the table names.
      const under = new Set<number>();
      const reach = (index: number): void => { under.add(index); for (const child of inFile[index].children ?? []) reach(child); };
      inFile.forEach((node, index) => { if (rows.some((r) => r.node === node.name)) reach(index); });
      inFile.forEach((node, index) => { if (node.mesh !== undefined) expect(under.has(index), `${row.file}: ${node.name} under no named node`).toBe(true); });
      let swings = 0; let falls = 0;
      for (const node of rows) {
        const found = inFile.filter((n) => n.name === node.node);
        expect(found.length, `${row.file}: ${node.node}`).toBe(1);
        const p = found[0].translation ?? [0, 0, 0]; const q = found[0].rotation ?? [0, 0, 0, 1];
        for (let i = 0; i < 3; i += 1) expect(Math.abs(p[i] - node.at.p[i]), `${node.node} place ${i}`).toBeLessThan(1e-3);
        // A turn and its negative are one turn.
        expect(Math.abs(q[0] * node.at.q[0] + q[1] * node.at.q[1] + q[2] * node.at.q[2] + q[3] * node.at.q[3]), `${node.node} turn`).toBeGreaterThan(1 - 1e-6);
        if (node.moves?.kind === 'swing') {
          swings += 1;
          expect(Math.hypot(...node.moves.axis), `${node.node} axis`).toBeCloseTo(1, 3);
          expect(node.moves.axis[1], `${node.node}: it swings about an axis that lies flat`).toBeCloseTo(0, 6);
        }
        if (node.moves?.kind === 'fall') {
          falls += 1;
          // It dropped straight down on its foot, and lies with its lowest point on the planks or in the water, never in the air and never under the bed.
          expect([node.moves.drop[0], node.moves.drop[2]], node.node).toEqual([node.moves.from[0], node.moves.from[2]]);
          expect(node.moves.drop[1], node.node).toBeLessThanOrEqual(node.moves.from[1]);
          const { min } = boundsOf(glb, node.node);
          const onPlanks = Math.abs(min[1] - area.floor_y) < 0.08;
          const inWater = min[1] < area.water_level_y && min[1] > area.water_level_y - 0.3;
          expect(onPlanks || inWater, `${node.node}: its lowest point at ${min[1]}`).toBe(true);
        }
        for (const share of node.moves ? [node.moves.startShare, ...(node.moves.kind === 'fall' ? [node.moves.dropShare] : [])] : []) {
          expect(share, node.node).toBeGreaterThanOrEqual(0);
          expect(share, node.node).toBeLessThan(1);
        }
      }
      expect(swings, row.file).toBeGreaterThan(0);
      expect(falls, row.file).toBeGreaterThan(0);
    }
  });

  it('lays the thickest length that fell onto the planks wholly on a floor of the layout and beside the walker, clear of the middle line of the path by more than half his body', () => {
    // LOOK shows one short thick length on the deck (the lead, Dec 3, 2026, 11:35 AM MT). Thin stems may lie across the way; the thick one may not.
    const floors = area.solids.filter((solid) => Math.abs(solid.centre[1] + solid.size[1] / 2 - area.floor_y) < 1e-6);
    const onFloor = (x: number, z: number): boolean => floors.some((solid) => {
      const turn = ((solid.turn_y_deg ?? 0) * Math.PI) / 180; const dx = x - solid.centre[0]; const dz = z - solid.centre[2];
      const along = dx * Math.cos(turn) - dz * Math.sin(turn); const across = dx * Math.sin(turn) + dz * Math.cos(turn);
      return Math.abs(along) <= solid.size[0] / 2 && Math.abs(across) <= solid.size[2] / 2;
    });
    const path = area.path.map((point) => [point.p[0], point.p[2]]);
    const samples = 400;
    const fromPath = (min: number[], max: number[]): number => {
      let least = Infinity;
      for (let i = 0; i + 1 < path.length; i += 1) for (let n = 0; n <= samples; n += 1) {
        const x = path[i][0] + ((path[i + 1][0] - path[i][0]) * n) / samples; const z = path[i][1] + ((path[i + 1][1] - path[i][1]) * n) / samples;
        least = Math.min(least, Math.hypot(Math.max(min[0] - x, 0, x - max[0]), Math.max(min[2] - z, 0, z - max[2])));
      }
      return least;
    };
    let seen = 0;
    for (const row of table.parts.filter((part) => part.nodes !== undefined)) {
      const glb = readGlb(resolve(ROOT, folder, row.file));
      const lying = (row.nodes ?? []).filter((node) => node.moves?.kind === 'fall').map((node) => ({ node: node.node, ...boundsOf(glb, node.node) })).filter((b) => Math.abs(b.min[1] - area.floor_y) < 0.08);
      if (lying.length === 0) continue;
      const thickest = lying.reduce((a, b) => (b.max[1] - b.min[1] > a.max[1] - a.min[1] ? b : a));
      seen += 1;
      for (const x of [thickest.min[0], thickest.max[0]]) for (const z of [thickest.min[2], thickest.max[2]]) expect(onFloor(x, z), `${thickest.node}: a corner of where it lies at ${x}, ${z}`).toBe(true);
      expect(fromPath(thickest.min, thickest.max), `${thickest.node}: from the middle line of the path`).toBeGreaterThan(config.walk.bodyWidthM / 2);
      // It is thick: it rises over the planks more than any other length that lies there.
      for (const other of lying) if (other !== thickest) expect(thickest.max[1] - thickest.min[1], `${thickest.node} over ${other.node}`).toBeGreaterThan(other.max[1] - other.min[1]);
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('lays the wood of every length that fell onto the planks over a floor of the layout: no point of it lies past the planks\' edge', () => {
    // A cut length lies on the walk or in the water beside it, never half on air. Its leaves may reach past the edge; its wood may not.
    const floors = area.solids.filter((solid) => Math.abs(solid.centre[1] + solid.size[1] / 2 - area.floor_y) < 1e-6);
    const onFloor = (x: number, z: number): boolean => floors.some((solid) => {
      const turn = ((solid.turn_y_deg ?? 0) * Math.PI) / 180; const dx = x - solid.centre[0]; const dz = z - solid.centre[2];
      const along = dx * Math.cos(turn) - dz * Math.sin(turn); const across = dx * Math.sin(turn) + dz * Math.cos(turn);
      return Math.abs(along) <= solid.size[0] / 2 && Math.abs(across) <= solid.size[2] / 2;
    });
    const wood = (material: string): boolean => table.maps[material]?.alpha !== true;
    let lying = 0;
    for (const row of table.parts.filter((part) => part.nodes !== undefined)) {
      const glb = readGlb(resolve(ROOT, folder, row.file));
      for (const node of (row.nodes ?? []).filter((n) => n.moves?.kind === 'fall')) {
        if (Math.abs(boundsOf(glb, node.node).min[1] - area.floor_y) >= 0.08) continue;
        lying += 1;
        const off = pointsOf(glb, node.node, wood).filter((p) => !onFloor(p[0], p[2]));
        expect(off.length, `${node.node}: points of its wood past the planks, the first at ${off[0]?.[0]}, ${off[0]?.[2]}`).toBe(0);
      }
    }
    expect(lying).toBeGreaterThan(1);
  });

  it('lays the lengths that fell onto the planks apart: the wood of no two of them meets, and none meets a thing the layout lays across the planks', () => {
    // LOOK has single bent lengths lying apart (the lead, Dec 3, 2026, 3:08 PM MT): none runs through another or through the fallen branch.
    const apartM = 0.02;
    const wood = (material: string): boolean => table.maps[material]?.alpha !== true;
    const lying: { node: string; points: number[][] }[] = [];
    for (const row of table.parts.filter((part) => part.nodes !== undefined)) {
      const glb = readGlb(resolve(ROOT, folder, row.file));
      for (const node of (row.nodes ?? []).filter((n) => n.moves?.kind === 'fall')) {
        if (Math.abs(boundsOf(glb, node.node).min[1] - area.floor_y) >= 0.08) continue;
        // A chip is no length: it does not drop on a foot but flies from the cut to where it lies (its drop is its start), and chips lie as they fell, some on others.
        const moves = node.moves; if (moves?.kind === 'fall' && moves.drop.every((v, i) => v === moves.from[i])) continue;
        lying.push({ node: node.node, points: pointsOf(glb, node.node, wood) });
      }
    }
    expect(lying.length).toBeGreaterThan(2);
    const least = (a: number[][], b: number[][]): number => {
      let d = Infinity;
      for (const p of a) for (const q of b) d = Math.min(d, (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2);
      return Math.sqrt(d);
    };
    for (let i = 0; i < lying.length; i += 1) for (let j = i + 1; j < lying.length; j += 1) {
      expect(least(lying[i].points, lying[j].points), `${lying[i].node} and ${lying[j].node}`).toBeGreaterThan(apartM);
    }
    const laid = area.solids.filter((solid) => solid.kind === 'prop').map((solid) => table.parts.find((row) => row.part === `${UNIT}.${slug(solid.name)}` && row.nodes === undefined)).filter((row) => row !== undefined);
    expect(laid.length).toBeGreaterThan(0);
    for (const row of laid) {
      const glb = readGlb(resolve(ROOT, folder, row.file));
      const points = (glb.json.scenes?.[glb.json.scene ?? 0]?.nodes ?? []).flatMap((index: number) => pointsOf(glb, (glb.json.nodes ?? [])[index]?.name ?? ''));
      expect(points.length, row.file).toBeGreaterThan(0);
      for (const length of lying) expect(least(length.points, points), `${length.node} and ${row.file}`).toBeGreaterThan(apartM);
    }
  });

  it('puts on every mesh a material name of kit/02-SUBJECT.md, Materials, in lower case with hyphens, or the one name the kit lacks, and gives each map it names', () => {
    const kit = readFileSync(resolve(ROOT, 'kit', '02-SUBJECT.md'), 'utf8');
    const section = kit.slice(kit.indexOf('\n## Materials'));
    const list = section.slice(0, section.indexOf('\n## ', 4)).split('\n').filter((line) => line.startsWith('- '));
    const names = new Set(list.flatMap((line) => line.slice(line.indexOf('):') + 2).split(';').map((name) => slug(name))));
    expect(names.size).toBeGreaterThan(30);
    // The kit names no leaf of the crowns: the canopy is a caster of shadow, named to the lead and to look_builder (Dec 3).
    names.add('canopy-leaf');
    // The look's two working names for the curtain's leaf and for the bare wood of a cut end (the lead's note of 10:04 AM MT, Dec 3).
    names.add('vine-leaf');
    names.add('cut-vine-wood');
    // The bare wood of the planks' break faces and cut ends, a second surface of the deck's wood (the lead's note n2100 of Dec 3, 2026, point 3; look_builder took the name at 10:48 PM MT).
    names.add('broken-plank-wood');
    // The reeds' own name, so that the look can tint them apart from the ferns (the lead's ruling of 7:19 PM MT, Dec 3, 2026, point 2).
    names.add('reed');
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
    for (const [name, row] of Object.entries(table.maps)) {
      expect(names.has(name), name).toBe(true);
      // Sheets lie beside the models only for a surface some mesh wears, and a row names at least one.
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
        // The colour type of a PNG: 6 holds an alpha, 2 and 0 do not. Only a card's colour sheet is cut by one.
        expect(data[25] === 6, file).toBe(kind === 'colour' && row.alpha === true);
        expect(data.length, file).toBe(row.bytes[kind]);
        expect(data.length, file).toBeLessThanOrEqual(config.repo.hostedFileMaxMb * 1024 * 1024);
      }
      // A sheet made out of a generated picture names it, and the picture lies untouched where its recipe is.
      if (row.from !== undefined) expect(existsSync(resolve(ROOT, 'pipeline', 'generated', table.unit, row.from)), row.from).toBe(true);
      if (row.alpha === true) {
        expect(row.cards?.length ?? 0, name).toBeGreaterThan(0);
        for (const card of row.cards ?? []) for (const edge of card.uv) { expect(edge, name).toBeGreaterThanOrEqual(0); expect(edge, name).toBeLessThanOrEqual(1); }
      }
    }
  });

  it('lays the bare wood of a break face or a cut end on a surface of its own, which wears the sheets of the wood it belongs to', () => {
    // The lead's note n2100 of Dec 3, 2026, point 3: the planks' break faces and cut ends on a second surface, which the look dresses by its name.
    // A row of the sheets that says whose sheets it wears (`sheetsOf`) is such a second surface.
    const count = (file: string, material: string): number => {
      const glb = readGlb(resolve(ROOT, folder, file));
      let triangles = 0;
      for (const mesh of glb.json.meshes) for (const prim of mesh.primitives) {
        if ((glb.json.materials ?? [])[prim.material ?? -1]?.name !== material) continue;
        triangles += glb.json.accessors[prim.indices ?? prim.attributes.POSITION].count / 3;
      }
      return triangles;
    };
    const faults = (t: ModelTable, tris: (file: string, material: string) => number): string[] => {
      const out: string[] = [];
      for (const [name, row] of Object.entries(t.maps)) {
        if (row.sheetsOf === undefined) continue;
        const of = t.maps[row.sheetsOf];
        if (of === undefined || of.sheetsOf !== undefined) { out.push(`${name}: ${row.sheetsOf} has no sheets of its own`); continue; }
        for (const key of ['colour', 'normal', 'height', 'sizePx', 'reliefSizePx', 'tileM', 'reliefM', 'bytes'] as const) {
          if (JSON.stringify(row[key]) !== JSON.stringify(of[key])) out.push(`${name}: ${key} is not that of ${row.sheetsOf}`);
        }
        // It is the second surface of a thing, never a thing's only one; and a model that is of that wood alone has its ends on it.
        // A thing of another body may wear it on its broken ends beside that body (the fallen branch's, on its bark: the lead's note n2150 of Dec 3, 2026, point 5).
        if (!t.parts.some((part) => part.materials.includes(name))) out.push(`${name}: no model wears it`);
        for (const part of t.parts) {
          const body = part.materials.includes(row.sheetsOf); const ends = part.materials.includes(name);
          const alone = body && part.materials.every((m) => m === row.sheetsOf || m === name);
          if (ends && part.materials.every((m) => m === name)) { out.push(`${part.file}: wears ${name} and nothing else`); continue; }
          if (alone && !ends) { out.push(`${part.file}: is of ${row.sheetsOf} alone and wears no ${name}`); continue; }
          if (!ends) continue;
          const others = part.materials.filter((m) => m !== name);
          const [e, b] = [tris(part.file, name), others.reduce((sum, m) => sum + tris(part.file, m), 0)];
          if (!(e > 0 && b > 0)) out.push(`${part.file}: ${e} triangles of ${name} beside ${b} of ${others.join(', ')}`);
        }
      }
      return out;
    };
    const second = Object.entries(table.maps).filter(([, row]) => row.sheetsOf !== undefined);
    expect(second.length).toBeGreaterThan(0);
    expect(faults(table, count)).toEqual([]);
    // Broken copies, each caught.
    const copy = (): ModelTable => JSON.parse(JSON.stringify(table)) as ModelTable;
    const [name, row] = second[0];
    const owner = row.sheetsOf as string;
    const otherSheet = copy(); otherSheet.maps[name].colour = `${name}.colour.png`;
    expect(faults(otherSheet, count).length).toBeGreaterThan(0);
    const chained = copy(); chained.maps[owner].sheetsOf = name;
    expect(faults(chained, count).length).toBeGreaterThan(0);
    const worn = table.parts.findIndex((part) => part.materials.includes(name) && part.materials.includes(owner));
    expect(worn).toBeGreaterThanOrEqual(0);
    const noEnds = copy(); noEnds.parts[worn].materials = noEnds.parts[worn].materials.filter((m) => m !== name);
    expect(faults(noEnds, count).length).toBeGreaterThan(0);
    // The ends back on the wood's own surface: no triangle wears the second name.
    expect(faults(table, (file, material) => (material === name ? 0 : count(file, material))).length).toBeGreaterThan(0);
    // All of a model on the second surface: nothing is left of the wood's own.
    expect(faults(table, (file, material) => (material === owner ? 0 : count(file, material))).length).toBeGreaterThan(0);
    // The second surface alone on a model.
    const onlyEnds = copy(); onlyEnds.parts[worn].materials = [name];
    expect(faults(onlyEnds, count).length).toBeGreaterThan(0);
  });

  it('hangs the wood of every stub of the cut curtain clear of the walker: no point of it lower than his eyes comes nearer to the middle line of the path than half his body', () => {
    // LOOK shows two thick cut stubs hanging at the top of its frame, one at each side of the way. Leaves may brush him; wood may not.
    const path = area.path.map((point) => [point.p[0], point.p[2]]);
    const fromPath = (x: number, z: number): number => {
      let least = Infinity;
      for (let i = 0; i + 1 < path.length; i += 1) {
        const dx = path[i + 1][0] - path[i][0]; const dz = path[i + 1][1] - path[i][1];
        const t = Math.max(0, Math.min(1, ((x - path[i][0]) * dx + (z - path[i][1]) * dz) / (dx * dx + dz * dz)));
        least = Math.min(least, Math.hypot(x - path[i][0] - t * dx, z - path[i][1] - t * dz));
      }
      return least;
    };
    const wood = (material: string): boolean => table.maps[material]?.alpha !== true;
    const eyes = area.floor_y + config.walk.eyeHeightM;
    let stubs = 0; let low = 0;
    for (const row of table.parts.filter((part) => part.nodes !== undefined)) {
      const glb = readGlb(resolve(ROOT, folder, row.file));
      for (const node of (row.nodes ?? []).filter((n) => n.moves?.kind === 'swing')) {
        stubs += 1;
        const under = pointsOf(glb, node.node, wood).filter((p) => p[1] < eyes);
        if (under.length === 0) continue;
        low += 1;
        expect(Math.min(...under.map((p) => fromPath(p[0], p[2]))), `${node.node}: its wood under his eyes, from the middle line of the path`).toBeGreaterThan(config.walk.bodyWidthM / 2);
      }
    }
    // Some stubs end lower than his eyes, beside his way: those are the ones this test holds.
    expect(stubs).toBeGreaterThan(0);
    expect(low).toBeGreaterThan(0);
  });

  it('keeps the wood of every stub clear of the walker through its whole swing: at no angle up to the one the table gives it does a point lower than his eyes come nearer to the middle line of the path than half his body', () => {
    // A stub swings about its axis through the place it hangs from, never wider than `deg` of its row
    // (`moves.test.ts` holds the code to that). Every angle from one end of the swing to the other is tried here.
    const path = area.path.map((point) => [point.p[0], point.p[2]]);
    const fromPath = (x: number, z: number): number => {
      let least = Infinity;
      for (let i = 0; i + 1 < path.length; i += 1) {
        const dx = path[i + 1][0] - path[i][0]; const dz = path[i + 1][1] - path[i][1];
        const s = Math.max(0, Math.min(1, ((x - path[i][0]) * dx + (z - path[i][1]) * dz) / (dx * dx + dz * dz)));
        least = Math.min(least, Math.hypot(x - path[i][0] - s * dx, z - path[i][1] - s * dz));
      }
      return least;
    };
    const wood = (material: string): boolean => table.maps[material]?.alpha !== true;
    const eyes = area.floor_y + config.walk.eyeHeightM;
    const half = config.walk.bodyWidthM / 2;
    const STEPS = 48; // angles tried from one end of a swing to the other
    let stubs = 0; let low = 0; let nearest = Infinity;
    for (const row of table.parts.filter((part) => part.nodes !== undefined)) {
      const glb = readGlb(resolve(ROOT, folder, row.file));
      for (const node of row.nodes ?? []) {
        if (node.moves?.kind !== 'swing') continue;
        stubs += 1;
        const [ax, ay, az] = node.moves.axis; const o = node.at.p;
        const points = pointsOf(glb, node.node, wood).map((p) => [p[0] - o[0], p[1] - o[1], p[2] - o[2]]);
        let least = Infinity;
        for (let step = 0; step <= STEPS; step += 1) {
          const angle = ((node.moves.deg * Math.PI) / 180) * ((2 * step) / STEPS - 1);
          const c = Math.cos(angle); const s = Math.sin(angle);
          for (const [x, y, z] of points) {
            // The turn of a point about an axis of length one (Rodrigues).
            const d = (ax * x + ay * y + az * z) * (1 - c);
            const py = o[1] + y * c + (az * x - ax * z) * s + ay * d;
            if (py >= eyes) continue;
            const px = o[0] + x * c + (ay * z - az * y) * s + ax * d;
            const pz = o[2] + z * c + (ax * y - ay * x) * s + az * d;
            least = Math.min(least, fromPath(px, pz));
          }
        }
        if (least === Infinity) continue;
        low += 1; nearest = Math.min(nearest, least);
        expect(least, `${node.node}: its wood under his eyes at some angle of its swing of ${node.moves.deg} degrees, from the middle line of the path`).toBeGreaterThan(half);
      }
    }
    expect(stubs).toBeGreaterThan(0);
    expect(low).toBeGreaterThan(0);
    expect(nearest).toBeGreaterThan(half);
  });

  it('ends the stubs that hang lower than his eyes at unlike heights: no row of cuts at one height, and their ends spread over more than half the width of his body', () => {
    // The lead's note n2440 (Dec 4, 2026, 10:24 AM MT), point 3: each strand is cut where the tool's tip crosses it, unlike from strand to strand.
    const wood = (material: string): boolean => table.maps[material]?.alpha !== true;
    const eyes = area.floor_y + config.walk.eyeHeightM;
    const ends: number[] = [];
    for (const row of table.parts.filter((part) => part.nodes !== undefined)) {
      const glb = readGlb(resolve(ROOT, folder, row.file));
      for (const node of (row.nodes ?? []).filter((n) => n.moves?.kind === 'swing')) {
        const heights = pointsOf(glb, node.node, wood).map((p) => p[1]);
        if (heights.length === 0) continue;
        const end = heights.reduce((a, b) => Math.min(a, b), Infinity);
        if (end < eyes) ends.push(end);
      }
    }
    const WINDOW = 0.01; // metres: two ends nearer than this stand at one height
    const SHARE = 0.3; // a row: more than this share of the ends at one height (by chance a quarter of them stand within two centimetres on take 62)
    const faults = (heights: number[]): string[] => {
      const found: string[] = [];
      const most = Math.max(...heights.map((h) => heights.filter((other) => Math.abs(other - h) < WINDOW).length));
      if (most > SHARE * heights.length) found.push('row');
      if (Math.max(...heights) - Math.min(...heights) <= config.walk.bodyWidthM / 2) found.push('spread');
      return found;
    };
    expect(ends.length).toBeGreaterThan(1 / SHARE);
    expect(faults(ends)).toEqual([]);
    // Broken copies: every end at one height; every second end at one height; the ends squeezed together.
    const mean = ends.reduce((a, b) => a + b, 0) / ends.length;
    expect(faults(ends.map(() => mean))).toContain('row');
    expect(faults(ends.map((h, i) => (i % 2 === 0 ? ends[0] : h)))).toContain('row');
    const least = Math.min(...ends); const span = Math.max(...ends) - least;
    expect(faults(ends.map((h) => least + ((h - least) / span) * (config.walk.bodyWidthM / 2)))).toContain('spread');
  });

  it('shows the two thick cut stubs in a view of the unit, one at each side of the way: the bark of both hangs whole inside the frame of the layout\'s camera of one picture the unit is judged beside', () => {
    // LOOK has two short cut log ends hanging from the lianas at the top of its frame (the lead, Dec 3, 2026, 3:08 and 4:21 PM MT).
    // The cameras are the layout's, of the pictures the views of this unit are judged beside. The bark is the surface the trunks wear.
    const cameras = Object.values(config.views).filter((v) => v.unit === UNIT).map((view) => area.cameras.filter((c) => c.picture === config.keys[view.beside].now)[0]);
    expect(cameras.length).toBeGreaterThan(0);
    const tree = area.solids.filter((solid) => solid.kind === 'tree')[0];
    const bark = table.parts.filter((part) => part.part === `${UNIT}.${slug(tree.name)}`)[0].materials[0];
    const sub = (a: number[], b: number[]): number[] => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const dot = (a: number[], b: number[]): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const unit = (a: number[]): number[] => a.map((v) => v / Math.hypot(...a));
    const cross = (a: number[], b: number[]): number[] => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const outside = (camera: Camera, points: number[][]): number => {
      const ahead = unit(sub(camera.look_at, camera.p)); const right = unit(cross(ahead, [0, 1, 0])); const up = cross(right, ahead);
      const half = Math.tan((camera.vfov_deg / 2) * Math.PI / 180); const wide = half * camera.picture_size[0] / camera.picture_size[1];
      return points.filter((p) => { const d = sub(p, camera.p); const z = dot(d, ahead); return !(z > 0 && Math.abs(dot(d, up)) <= z * half && Math.abs(dot(d, right)) <= z * wide); }).length;
    };
    for (const row of table.parts.filter((part) => part.nodes !== undefined)) {
      const glb = readGlb(resolve(ROOT, folder, row.file));
      const curtain = area.solids.filter((solid) => `${UNIT}.${slug(solid.name)}` === row.part)[0];
      const stubs = (row.nodes ?? []).filter((n) => n.moves?.kind === 'swing')
        .map((n) => ({ node: n.node, hangsFrom: n.at.p[1], points: pointsOf(glb, n.node, (material) => material === bark) })).filter((s) => s.points.length > 0)
        .map((s) => ({ ...s, x: s.points.reduce((sum, p) => sum + p[0], 0) / s.points.length - curtain.centre[0] }));
      // The one its liana holds at each side, the stub LOOK shows there: it hangs from the place where it is held, lower than every other stub of its side, which
      // hang from the curtain's top (the thin and the middle stems wear the bark too since the lead's note n2430, so the bark alone no longer tells it).
      const two = [-1, 1].map((side) => stubs.filter((s) => Math.sign(s.x) === side).sort((a, b) => a.hangsFrom - b.hangsFrom)[0]);
      for (const stub of two) expect(stub, `${row.file}: a stub that wears bark at each side`).not.toBeUndefined();
      const left = cameras.map((camera) => two.map((stub) => `${stub.node}: ${outside(camera, stub.points)} of ${stub.points.length} points outside`).join('; '));
      expect(cameras.some((camera) => two.every((stub) => outside(camera, stub.points) === 0)), `${row.file}: no camera holds both stubs whole (${left.join(' | ')})`).toBe(true);
    }
  });

  it('cuts every triangle that wears a sheet of cards out of one box of that sheet, so that a card shows one sprig or one tress and nothing of its neighbours', () => {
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
        let outside = 0;
        for (let t = 0; t < ia.count; t += 3) {
          const corners = [0, 1, 2].map((c) => at(index(t + c)));
          const inOne = boxes.some(({ uv: [a, b, c, d] }) => corners.every(([u, v]) => u >= a - slack && u <= c + slack && v >= b - slack && v <= d + slack));
          if (!inOne) outside += 1;
          seen += 1;
        }
        expect(outside, `${thing.file}: ${name}`).toBe(0);
      }
    });
    // Every sheet of cards beside the models is worn by a mesh that this test read.
    expect([...worn].sort()).toEqual(Object.entries(table.maps).filter(([, row]) => row.alpha === true).map(([name]) => name).sort());
    expect(seen).toBeGreaterThan(0);
  });

  it('lays the masks of the look on the top of the deck: moss in patches on a part of the boards and never evenly, wet over most of them', () => {
    // What look_builder reads from COLOR_0 (its mail of Dec 3, 2026, 3:10 PM MT): red is moss, over MOSSY on about a third of
    // the top and never even; green is wet, MOSSY to 1 over most of the top. The shares are that mail's, kept here as the test's own bounds.
    const MOSSY = 0.6; const share = [0.15, 0.5];
    const decks = area.solids.filter((solid) => solid.kind === 'platform');
    expect(decks.length).toBeGreaterThan(0);
    for (const solid of decks) {
      const thing = things.filter((t) => t.part === `${UNIT}.${slug(solid.name)}`)[0];
      const glb = readGlb(resolve(ROOT, thing.file));
      const top = solid.centre[1] + solid.size[1] / 2;
      let all = 0; let mossy = 0; let bare = 0; let wet = 0;
      for (const mesh of glb.json.meshes) for (const prim of mesh.primitives) {
        const at = (key: string): { p0: number; stride: number; kind: number } => {
          const acc = glb.json.accessors[prim.attributes[key]]; const view = glb.json.bufferViews[acc.bufferView];
          return { p0: (view.byteOffset ?? 0) + (acc.byteOffset ?? 0), stride: view.byteStride ?? 0, kind: acc.componentType };
        };
        const pos = at('POSITION'); const col = at('COLOR_0');
        const point = (i: number): number[] => [0, 4, 8].map((o) => glb.bin.readFloatLE(pos.p0 + i * (pos.stride || 12) + o));
        const colour = (i: number): number[] => [0, 1].map((c) => (col.kind === 5126 ? glb.bin.readFloatLE(col.p0 + i * (col.stride || 16) + c * 4)
          : col.kind === 5123 ? glb.bin.readUInt16LE(col.p0 + i * (col.stride || 8) + c * 2) / 65535 : glb.bin.readUInt8(col.p0 + i * (col.stride || 4) + c) / 255));
        const ia = glb.json.accessors[prim.indices as number]; const iv = glb.json.bufferViews[ia.bufferView]; const i0 = (iv.byteOffset ?? 0) + (ia.byteOffset ?? 0);
        const index = (i: number): number => (ia.componentType === 5125 ? glb.bin.readUInt32LE(i0 + i * 4) : glb.bin.readUInt16LE(i0 + i * 2));
        for (let f = 0; f < ia.count; f += 3) {
          const ids = [index(f), index(f + 1), index(f + 2)]; const [a, b, c] = ids.map(point);
          const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const twice = Math.hypot(...n);
          // The faces that look up, at the height of the layout's deck top: the top of the boards, not their sides, ends or the beams under them.
          if (twice < 1e-12 || n[1] / twice < 0.8 || Math.abs((a[1] + b[1] + c[1]) / 3 - top) > 0.03) continue;
          const colours = ids.map(colour); const red = (colours[0][0] + colours[1][0] + colours[2][0]) / 3; const green = (colours[0][1] + colours[1][1] + colours[2][1]) / 3;
          all += twice; wet += twice * green;
          if (red > MOSSY) mossy += twice;
          if (red < MOSSY / 2) bare += twice;
        }
      }
      // The boards' tops cover most of the layout's deck.
      expect(all / 2, thing.file).toBeGreaterThan(0.5 * solid.size[0] * solid.size[2]);
      expect(mossy / all, `${thing.file}: share of the top that is mossy`).toBeGreaterThan(share[0]);
      expect(mossy / all, `${thing.file}: share of the top that is mossy`).toBeLessThan(share[1]);
      expect(bare / all, `${thing.file}: share of the top that is bare of moss`).toBeGreaterThan(share[0]);
      expect(wet / all, `${thing.file}: wet, the mean over the top`).toBeGreaterThan(MOSSY);
    }
  });

  it('stands each model where world/layout.json has its thing', () => {
    const built = area.solids.filter((solid) => things.some((thing) => thing.part === `${UNIT}.${slug(solid.name)}`));
    expect(built.length).toBeGreaterThanOrEqual(area.solids.filter((solid) => solid.kind !== 'water').length);
    for (const solid of built) {
      for (const thing of things.filter((t) => t.part === `${UNIT}.${slug(solid.name)}`)) {
        const { min, max } = boundsOf(readGlb(resolve(ROOT, thing.file)));
        // The solid's own middle lies inside the model in plan, and the model reaches up to the solid at least.
        for (const i of [0, 2]) {
          expect(min[i], `${thing.file} axis ${i}`).toBeLessThanOrEqual(solid.centre[i] + 0.05);
          expect(max[i], `${thing.file} axis ${i}`).toBeGreaterThanOrEqual(solid.centre[i] - 0.05);
        }
        expect(max[1], thing.file).toBeGreaterThanOrEqual(solid.centre[1] - solid.size[1] / 2);
      }
    }
    // Every model under the canopy lies inside the bounds the canopy's table gives, in plan.
    for (const thing of things.filter((t) => t.part !== gaps.part)) {
      const { min, max } = boundsOf(readGlb(resolve(ROOT, thing.file)));
      expect(min[0], thing.file).toBeGreaterThanOrEqual(gaps.bounds.x[0]);
      expect(max[0], thing.file).toBeLessThanOrEqual(gaps.bounds.x[1]);
      expect(min[2], thing.file).toBeGreaterThanOrEqual(gaps.bounds.z[0]);
      expect(max[2], thing.file).toBeLessThanOrEqual(gaps.bounds.z[1]);
    }
  });

  it('carries the foot of a thing that lies across the planks and stops no body down into the water beside the deck, and none of it under the planks', () => {
    // Addendum 012, rule 1: the model may carry the foot below the deck's edge, outside the layout's box, as the picture of the broken end shows it.
    // The foot comes up out of the water at the deck's side: under the water's level the model lies beside every floor of the layout, never below one.
    const floors = area.solids.filter((solid) => Math.abs(solid.centre[1] + solid.size[1] / 2 - area.floor_y) < 1e-6);
    const onFloor = (x: number, z: number): boolean => floors.some((solid) => {
      const turn = ((solid.turn_y_deg ?? 0) * Math.PI) / 180; const dx = x - solid.centre[0]; const dz = z - solid.centre[2];
      const along = dx * Math.cos(turn) - dz * Math.sin(turn); const across = dx * Math.sin(turn) + dz * Math.cos(turn);
      return Math.abs(along) <= solid.size[0] / 2 && Math.abs(across) <= solid.size[2] / 2;
    });
    const named = config.units[UNIT].build.noStop ?? [];
    const lying = area.solids.filter((solid) => named.includes(solid.name) && onFloor(solid.centre[0], solid.centre[2]));
    expect(lying.length).toBeGreaterThan(0);
    for (const solid of lying) {
      const mine = things.filter((t) => t.part === `${UNIT}.${slug(solid.name)}`);
      expect(mine.length, solid.name).toBeGreaterThan(0);
      for (const thing of mine) {
        const tris = trianglesOf(readGlb(resolve(ROOT, thing.file)));
        let wet = 0; let under = 0; let dry = 0;
        for (let i = 0; i < tris.length; i += 3) {
          if (tris[i + 1] >= area.water_level_y) { dry += 1; continue; }
          wet += 1;
          if (onFloor(tris[i], tris[i + 2])) under += 1;
        }
        expect(wet, `${thing.file}: corners of its triangles under the water`).toBeGreaterThan(0);
        expect(under, `${thing.file}: corners under the water that lie below a floor`).toBe(0);
        // Most of it still lies on the planks, where the layout has it.
        expect(dry, thing.file).toBeGreaterThan(wet);
      }
    }
  });

  it('opens the canopy where the axis of each shaft, followed towards the sun of the layout, leaves it, and nowhere beside it', () => {
    const canopy = things.filter((thing) => thing.part === gaps.part)[0];
    const tris = trianglesOf(readGlb(resolve(ROOT, canopy.file)));
    expect(tris.length).toBeGreaterThan(0);
    expect(gaps.shafts.length).toBeGreaterThan(0);
    expect(gaps.sun.map((v) => Math.round(v * 1000))).toEqual(sun.map((v) => Math.round(v * 1000)));
    const side = [-unitSun[2], 0, unitSun[0]].map((v) => v / Math.hypot(unitSun[2], unitSun[0]));
    let besides = 0;
    for (const shaft of gaps.shafts) {
      const from = [shaft.lands[0], area.water_level_y, shaft.lands[1]];
      expect(rayMeets(tris, from, unitSun), `${shaft.name}: the axis`).toBe(false);
      // The gap the table names lies on that axis.
      const d = shaft.gap.map((v, i) => v - from[i]); const along = d[0] * unitSun[0] + d[1] * unitSun[1] + d[2] * unitSun[2];
      expect(Math.hypot(...d.map((v, i) => v - along * unitSun[i])), `${shaft.name}: the gap`).toBeLessThan(0.05);
      // Beside every shaft the sheet is closed: well out to the side of an axis, clear of the other shafts, a ray meets leaves.
      const out = shaft.radiusM * 4 + 3;
      for (const sign of [-1, 1]) {
        const beside = from.map((v, i) => v + side[i] * out * sign);
        const clear = gaps.shafts.every((other) => {
          const o = [beside[0] - other.lands[0], 0, beside[2] - other.lands[1]]; const a = o[0] * unitSun[0] + o[2] * unitSun[2];
          return Math.hypot(o[0] - a * unitSun[0], -a * unitSun[1], o[2] - a * unitSun[2]) > other.radiusM * 2 + 1;
        });
        // Not where the ray leaves through the window the canopy keeps open to the far end of the look picture (./far-end.test.ts), nor through its ragged rim.
        const reach = (gaps.bounds.z[0] - beside[2]) / unitSun[2];
        const at = reach > 0 ? farEnd.seen(beside.map((v, i) => v + unitSun[i] * reach)) : undefined;
        const open = at !== undefined && farEnd.outside(at) < farEnd.open.ragged01;
        if (clear && !open) { besides += 1; expect(rayMeets(tris, beside, unitSun), `${shaft.name}: beside it`).toBe(true); }
      }
    }
    expect(besides).toBeGreaterThan(0);
  });

  it('stands every reed as a stem with a girth: a ring of three points round an area at its foot, no sheet whose foot is a line (take 169; the deputy\'s note n4263, point 4a)', () => {
    // A blade was one flat sheet (its foot two points) and a spot's blades fanned out of one point: flat cards in a fan to the eye at the broken end.
    const row = table.parts.filter((part) => part.file === 'reeds.glb')[0];
    const tris = trianglesOf(readGlb(resolve(ROOT, folder, row.file)));
    // The pieces of the file: triangles joined through a point they share. A stem is one piece; so was a sheet with its second face.
    const keyAt = (i: number): string => `${tris[i]},${tris[i + 1]},${tris[i + 2]}`;
    const above = new Map<string, string>();
    const top = (key: string): string => { let k = key; while (above.get(k) !== k) k = above.get(k) as string; above.set(key, k); return k; };
    for (let t = 0; t < tris.length; t += 9) {
      const keys = [keyAt(t), keyAt(t + 3), keyAt(t + 6)];
      for (const key of keys) if (!above.has(key)) above.set(key, key);
      above.set(top(keys[1]), top(keys[0])); above.set(top(keys[2]), top(keys[0]));
    }
    const pieces = new Map<string, number[][]>();
    for (const key of above.keys()) { const k = top(key); pieces.set(k, [...(pieces.get(k) ?? []), key.split(',').map(Number)]); }
    expect(pieces.size, 'stems').toBeGreaterThan(400);
    const flat: string[] = [];
    for (const [name, points] of pieces) {
      const low = Math.min(...points.map((point) => point[1]));
      const foot = points.filter((point) => point[1] - low < 1e-4);
      if (foot.length < 3) { flat.push(`${name}: ${foot.length} points at its foot`); continue; }
      const [a, b, c] = foot; const u = b.map((v, i) => v - a[i]); const w = c.map((v, i) => v - a[i]);
      const area = 0.5 * Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]);
      // A square millimetre: a ring a pin's width across is still a line to the eye.
      if (!(area > 1e-6)) flat.push(`${name}: ${area} m2 within its foot`);
    }
    expect(flat.slice(0, 5)).toEqual([]);
  });

  it('holds the curtain\'s still sweep to the bark of the trunk right of the break: of its corners round that trunk the middle one stands under 0.05 m out of the trunk\'s skin and fewer than half stand further out than that (take 170; the deputy\'s notes n4263, point 4b, and n4351, point 1)', () => {
    // MEASURED on the laid files (take 170): the middle corner 0.0075 m out of the skin, 0.199 of them further out than 0.05 m. On take 169's, where the sweep hung in the air
    // as a loop of wire: 0.245 m and 0.888.
    const curtain = things.filter((thing) => thing.part === `${UNIT}.vine-curtain-across-the-boardwalk` && thing.piece === PIECES.whole)[0];
    const trunk = things.filter((thing) => thing.part === `${UNIT}.near-trunk-right-of-the-break`)[0];
    const corners = trianglesOf(readGlb(resolve(ROOT, curtain.file))); const skin = trianglesOf(readGlb(resolve(ROOT, trunk.file)));
    // The band of heights where the sweep winds round the trunk, how far from the trunk's middle line a corner counts, and from how far out the skin is looked for.
    const low = -0.6; const high = 0.6; const within = 2.2; const far = 6;
    // The trunk's upright middle line in that band: the middle of its own corners' reach.
    const reach = { x: [Infinity, -Infinity], z: [Infinity, -Infinity] };
    for (let i = 0; i < skin.length; i += 3) if (skin[i + 1] > low && skin[i + 1] < high) {
      reach.x = [Math.min(reach.x[0], skin[i]), Math.max(reach.x[1], skin[i])]; reach.z = [Math.min(reach.z[0], skin[i + 2]), Math.max(reach.z[1], skin[i + 2])];
    }
    const cx = (reach.x[0] + reach.x[1]) / 2; const cz = (reach.z[0] + reach.z[1]) / 2;
    const near: number[] = [];
    for (let i = 0; i < corners.length; i += 3) if (corners[i + 1] > low && corners[i + 1] < high && Math.hypot(corners[i] - cx, corners[i + 2] - cz) < within) near.push(i);
    expect(near.length, 'corners of the curtain round the trunk').toBeGreaterThan(1000);
    // How far along a ray the nearest triangle of the skin lies (tests/scenes/glb.ts tells only whether one is met).
    const nearest = (from: number[], dir: number[]): number => {
      let best = Infinity;
      for (let t = 0; t < skin.length; t += 9) {
        const e1 = [skin[t + 3] - skin[t], skin[t + 4] - skin[t + 1], skin[t + 5] - skin[t + 2]];
        const e2 = [skin[t + 6] - skin[t], skin[t + 7] - skin[t + 1], skin[t + 8] - skin[t + 2]];
        const h = [dir[1] * e2[2] - dir[2] * e2[1], dir[2] * e2[0] - dir[0] * e2[2], dir[0] * e2[1] - dir[1] * e2[0]];
        const a = e1[0] * h[0] + e1[1] * h[1] + e1[2] * h[2];
        if (Math.abs(a) < 1e-12) continue;
        const s = [from[0] - skin[t], from[1] - skin[t + 1], from[2] - skin[t + 2]];
        const u = (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]) / a;
        if (u < 0 || u > 1) continue;
        const q = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]];
        const v = (dir[0] * q[0] + dir[1] * q[1] + dir[2] * q[2]) / a;
        if (v < 0 || u + v > 1) continue;
        const along = (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) / a;
        if (along > 1e-6 && along < best) best = along;
      }
      return best;
    };
    // About six hundred of them, evenly through the file: each is looked at from far out, level, towards the middle line; how far it stands out of the skin met there.
    const step = Math.max(1, Math.floor(near.length / 600)); const out: number[] = [];
    for (let n = 0; n < near.length; n += step) {
      const i = near[n]; const dx = corners[i] - cx; const dz = corners[i + 2] - cz; const r = Math.hypot(dx, dz);
      const dir = [-dx / r, 0, -dz / r]; const met = nearest([cx - dir[0] * far, corners[i + 1], cz - dir[2] * far], dir);
      if (met < far) out.push(r - (far - met));
    }
    expect(out.length, 'corners with the trunk\'s skin under them').toBeGreaterThan(300);
    out.sort((a, b) => a - b);
    expect(out[Math.floor(out.length / 2)], 'the middle corner, metres out of the skin').toBeLessThan(0.05);
    expect(out.filter((v) => v > 0.05).length / out.length, 'the share of corners further out of the skin than 0.05 m').toBeLessThan(0.5);
  });
});
