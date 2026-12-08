// The small fish of the flooded room (kit/02-SUBJECT.md, the creatures' table, Small fish; picture 10; the
// deputy's note n3061 of Dec 7, 2026): the one fish as a shape and the school's list by seed, held as data. The
// count and the length are held to the kit's own line as it stands on the disk; the school is held to its numbers
// for every seed tried; the shape is held closed, looking out and toned; the file is read back as binary glTF.
// Each check is shown failing on a broken copy. Nothing is drawn and no picture is opened.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { SMALL_FISH, fishRow, lengthsM, schoolDrawn, schoolNumbers, schoolOf, schoolThings, type FishOf, type SchoolNumbers } from '../../src/creatures/fish.ts';
import { fishFile, fishMesh, nodeOf, shapeNumbers, type FishMesh, type ShapeNumbers } from '../../src/creatures/fish-shape.ts';
import data from '../../src/creatures/fish.json';
import { configPaths } from '../../src/creatures/config-paths.ts';
import { cutToPaths } from '../../src/build/page-cut.ts';
import type { WalkConfig } from '../../src/walk/sources.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { rowsOf, unpack } from './model.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const sources = readWalkSources(root);
const numbers = schoolNumbers();
const shape = shapeNumbers();
const SEEDS = Array.from({ length: 40 }, (_, i) => i * 7919 + 1);
/** Where the file is written when a look at it is wanted: a path of a scratch folder, by the environment; not written otherwise. */
const FILE_ENV = 'CREATURES_FISH_FILE';
const TINY = 1e-9;

/** The kit's row of the fish, as cells of text: the row of the creatures' table whose first cell is the fish's name. */
function kitRow(): string[] {
  const lines = readFileSync(resolve(root, 'kit', '02-SUBJECT.md'), 'utf8').split('\n');
  const rows = lines.filter((line) => line.startsWith('|')).map((line) => line.split('|').map((cell) => cell.trim())).filter((cells) => cells[1]?.toLowerCase() === SMALL_FISH);
  if (rows.length !== 1) throw new Error(`kit/02-SUBJECT.md holds ${rows.length} rows of the ${SMALL_FISH}.`);
  return rows[0];
}
const pairOf = (text: string): number[] => (/([0-9.]+) to ([0-9.]+)/.exec(text) ?? []).slice(1).map(Number);
/** Whether a school's numbers are the kit's: the count and the length of its row. */
const asTheKit = (of: SchoolNumbers, row: readonly string[]): boolean =>
  JSON.stringify([of.countLeast, of.countMost]) === JSON.stringify(pairOf(row[2])) && JSON.stringify([of.lengthLeastM, of.lengthMostM]) === JSON.stringify(pairOf(row[3]));

/** What is wrong with a school against its numbers. */
function schoolFaults(school: readonly FishOf[], of: SchoolNumbers): string[] {
  const faults: string[] = [];
  if (school.length < of.countLeast || school.length > of.countMost) faults.push(`${school.length} fish.`);
  const lengths = lengthsM(of);
  school.forEach((fish, i) => {
    if (fish.index !== i) faults.push(`fish ${i} is numbered ${fish.index}.`);
    if (!Number.isInteger(fish.size) || fish.size < 0 || fish.size >= of.sizes || fish.lengthM !== lengths[fish.size]) faults.push(`fish ${i} has no length of the file's.`);
    if (fish.lengthM < of.lengthLeastM - TINY || fish.lengthM > of.lengthMostM + TINY) faults.push(`fish ${i} is ${fish.lengthM} m long.`);
    const inRoom = (fish.at[0] / (of.wideM / 2)) ** 2 + (fish.at[1] / (of.highM / 2)) ** 2 + (fish.at[2] / (of.longM / 2)) ** 2;
    if (inRoom > 1 + TINY) faults.push(`fish ${i} lies outside the school's room.`);
    if (Math.abs(fish.yawDegrees) > of.yawSpreadDegrees || Math.abs(fish.riseDegrees) > of.pitchSpreadDegrees) faults.push(`fish ${i} heads further off the school's way than the spread.`);
    if (fish.phase01 < 0 || fish.phase01 >= 1) faults.push(`fish ${i} has no phase.`);
    for (let j = 0; j < i; j += 1) {
      // Clear of one another: the three distances of the middles, across, up and along, each in its own least.
      const [across, up, along] = [fish.at[0] - school[j].at[0], fish.at[1] - school[j].at[1], fish.at[2] - school[j].at[2]];
      const clear = Math.hypot(across / (of.apartAcrossLengths * of.lengthMostM), up / (of.apartAcrossLengths * of.lengthMostM), along / (of.apartLengths * of.lengthMostM));
      if (clear < 1 - TINY) faults.push(`fish ${i} lies ${Math.hypot(across, up, along).toFixed(3)} m from fish ${j}.`);
    }
  });
  return faults;
}

/** The size of a closed shape by its faces: over 0 where every face looks out, under 0 where every face looks in. */
function volumeOf(mesh: FishMesh, corners: number): number {
  let six = 0;
  const p = (i: number): number[] => mesh.positions.slice(i * 3, i * 3 + 3);
  for (let f = 0; f < corners; f += 3) {
    const [a, b, c] = [p(mesh.indices[f]), p(mesh.indices[f + 1]), p(mesh.indices[f + 2])];
    six += a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
  }
  return six / 6;
}
/** How many edges of the body's faces are not shared by two faces, once each way: none on a closed shape. */
function openEdges(mesh: FishMesh, corners: number): number {
  const edges = new Map<string, number>();
  for (let f = 0; f < corners; f += 3) for (let e = 0; e < 3; e += 1) {
    const key = `${mesh.indices[f + e]}>${mesh.indices[f + ((e + 1) % 3)]}`;
    edges.set(key, (edges.get(key) ?? 0) + 1);
  }
  return [...edges.entries()].filter(([key, count]) => count !== 1 || edges.get(key.split('>').reverse().join('>')) !== 1).length;
}
/** What is wrong with a fish's shape against its numbers and its length. */
function meshFaults(mesh: FishMesh, lengthM: number, of: ShapeNumbers): string[] {
  const faults: string[] = [];
  const count = mesh.tones.length;
  if (mesh.positions.length !== count * 3 || mesh.normals.length !== count * 3 || mesh.indices.length % 3 !== 0) faults.push('the arrays do not fit one another.');
  if (mesh.indices.some((i) => !Number.isInteger(i) || i < 0 || i >= count)) faults.push('a corner names no point.');
  const axis = (c: number): number[] => mesh.positions.filter((_, i) => i % 3 === c);
  const span = (c: number): number => Math.max(...axis(c)) - Math.min(...axis(c));
  if (Math.abs(span(2) - lengthM) > TINY || Math.abs(Math.max(...axis(2)) - lengthM / 2) > TINY) faults.push(`the fish is ${span(2)} m long about its middle, not ${lengthM} m.`);
  if (!(span(1) < span(2) / 3) || !(span(0) < span(1))) faults.push(`the fish is not slim: ${span(0).toFixed(4)} m wide, ${span(1).toFixed(4)} m high.`);
  if (Math.abs(Math.max(...axis(0)) + Math.min(...axis(0))) > TINY) faults.push('the fish is not the same on both sides.');
  for (let i = 0; i < count; i += 1) if (Math.abs(Math.hypot(mesh.normals[i * 3], mesh.normals[i * 3 + 1], mesh.normals[i * 3 + 2]) - 1) > 1e-6) { faults.push(`the normal of point ${i} is no unit.`); break; }
  if (!(volumeOf(mesh, mesh.bodyCorners) > 0)) faults.push('the body\'s faces look in.');
  if (openEdges(mesh, mesh.bodyCorners) !== 0) faults.push(`the body is open at ${openEdges(mesh, mesh.bodyCorners)} edges.`);
  // Every face looks the way its corners' normals do.
  for (let f = 0; f < mesh.indices.length; f += 3) {
    const [a, b, c] = [mesh.indices[f], mesh.indices[f + 1], mesh.indices[f + 2]];
    const at = (i: number, k: number): number => mesh.positions[i * 3 + k];
    const u = [at(b, 0) - at(a, 0), at(b, 1) - at(a, 1), at(b, 2) - at(a, 2)];
    const v = [at(c, 0) - at(a, 0), at(c, 1) - at(a, 1), at(c, 2) - at(a, 2)];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    if (Math.hypot(n[0], n[1], n[2]) === 0) { faults.push(`face ${f / 3} has no size.`); break; }
    if ([a, b, c].some((i) => n[0] * mesh.normals[i * 3] + n[1] * mesh.normals[i * 3 + 1] + n[2] * mesh.normals[i * 3 + 2] <= 0)) { faults.push(`face ${f / 3} looks away from its corners' normals.`); break; }
  }
  const least = Math.min(of.backTone, of.bellyTone, of.finTone);
  const most = Math.max(of.backTone, of.bellyTone, of.finTone);
  if (mesh.tones.some((tone) => tone < least || tone > most)) faults.push('a tone lies outside the shape\'s tones.');
  // The body's highest point wears the back's tone, its lowest the belly's.
  const body = [...new Set(mesh.indices.slice(0, mesh.bodyCorners))];
  const top = body.reduce((best, i) => (mesh.positions[i * 3 + 1] > mesh.positions[best * 3 + 1] ? i : best));
  const low = body.reduce((best, i) => (mesh.positions[i * 3 + 1] < mesh.positions[best * 3 + 1] ? i : best));
  if (Math.abs(mesh.tones[top] - of.backTone) > TINY || Math.abs(mesh.tones[low] - of.bellyTone) > TINY) faults.push('the back is not the back\'s tone over a belly of the belly\'s.');
  return faults;
}

/** What is wrong with the fish's file, read back as binary glTF, against the lengths it is to hold. */
function fileFaults(bytes: Uint8Array, lengths: readonly number[], of: ShapeNumbers): string[] {
  const faults: string[] = [];
  const { json, bin } = unpack(bytes);
  const file = json as unknown as {
    scenes: { nodes: number[] }[]; nodes: { name: string; mesh?: number; scale?: unknown; translation?: unknown; rotation?: unknown; children?: unknown }[];
    meshes: { primitives: { attributes: Record<string, number>; indices: number; material: number }[] }[]; materials: { name: string }[]; accessors: { count: number; min?: number[]; max?: number[] }[];
  };
  if (new DataView(bytes.buffer, bytes.byteOffset).getUint32(8, true) !== bytes.byteLength) faults.push('the file\'s own length is not its length.');
  if (file.materials.length !== 1 || file.materials[0].name !== of.material) faults.push(`the file's materials are ${file.materials.map((m) => m.name).join(', ')}.`);
  if (file.nodes.map((node) => node.name).join() !== lengths.map((_, size) => nodeOf(size, of)).join()) faults.push(`the file's nodes are ${file.nodes.map((node) => node.name).join(', ')}.`);
  if (file.scenes[0].nodes.join() !== file.nodes.map((_, i) => i).join()) faults.push('a node lies outside the scene.');
  file.nodes.forEach((node, size) => {
    if (node.scale !== undefined || node.translation !== undefined || node.rotation !== undefined || node.children !== undefined) faults.push(`${node.name} is turned, placed, scaled or has a child.`);
    const made = fishMesh(lengths[size], of);
    const primitive = file.meshes[node.mesh ?? -1]?.primitives[0];
    if (!primitive || file.meshes[node.mesh ?? -1].primitives.length !== 1 || primitive.material !== 0) { faults.push(`${node.name} has no one shape of the one material.`); return; }
    if (Object.keys(primitive.attributes).sort().join() !== ['NORMAL', 'POSITION', of.tone].sort().join()) faults.push(`${node.name} carries ${Object.keys(primitive.attributes).join(', ')}.`);
    // The rows of the file as one run of numbers, held to the shape's own as the file keeps them (single floats).
    const near = (rows: number[][], values: readonly number[]): boolean => {
      const run = ([] as number[]).concat(...rows);
      return run.length === values.length && run.every((value, i) => value === Math.fround(values[i]));
    };
    if (!near(rowsOf(json, bin, primitive.attributes.POSITION), made.positions)) faults.push(`${node.name}'s points are not the shape's.`);
    if (!near(rowsOf(json, bin, primitive.attributes.NORMAL), made.normals)) faults.push(`${node.name}'s normals are not the shape's.`);
    if (!near(rowsOf(json, bin, primitive.attributes[of.tone]), made.tones)) faults.push(`${node.name}'s tones are not the shape's.`);
    const span = file.accessors[primitive.attributes.POSITION];
    if (!span.min || !span.max || Math.abs(span.max[2] - span.min[2] - lengths[size]) > 1e-6) faults.push(`${node.name} says a span that is not its length.`);
    if (file.accessors[primitive.indices].count !== made.indices.length) faults.push(`${node.name} has ${file.accessors[primitive.indices].count} corners.`);
  });
  return faults;
}

describe('the small fish: the numbers', () => {
  it('the count and the length are the kit\'s own, read from its row as it stands on the disk, and the notes quote it', () => {
    const row = kitRow();
    expect(pairOf(row[2]).length).toBe(2);
    expect(pairOf(row[3]).length).toBe(2);
    expect(asTheKit(numbers, row)).toBe(true);
    expect(data.school.countNote).toContain(row[2]);
    expect(data.school.lengthNote).toContain(row[3]);
    // Broken: one fish more than the kit's most, and a fish a centimetre longer, are each not the kit's.
    expect(asTheKit({ ...numbers, countMost: numbers.countMost + 1 }, row)).toBe(false);
    expect(asTheKit({ ...numbers, lengthMostM: numbers.lengthMostM + 0.01 }, row)).toBe(false);
  });

  it('every number has its note, and the builder\'s own are named starting numbers that are free to tune', () => {
    for (const [name, group] of Object.entries({ school: data.school, shape: data.shape }) as [string, Record<string, unknown>][]) {
      const notes = Object.keys(group).filter((key) => key.endsWith('Note'));
      expect(notes.length, name).toBeGreaterThan(0);
      for (const key of notes) expect(String(group[key]).length, `${name}.${key}`).toBeGreaterThan(40);
    }
    // Each number of the school is spoken of by a note of its group, by its own name or by its group's.
    const noteOf: Record<keyof SchoolNumbers, string> = {
      countLeast: 'countNote', countMost: 'countNote', lengthLeastM: 'lengthNote', lengthMostM: 'lengthNote', sizes: 'sizesNote', longM: 'roomNote', wideM: 'roomNote', highM: 'roomNote',
      apartLengths: 'apartNote', apartAcrossLengths: 'apartNote', tries: 'triesNote', yawSpreadDegrees: 'spreadNote', pitchSpreadDegrees: 'spreadNote', swayDegrees: 'swayNote', swayHz: 'swayNote',
    };
    const school = data.school as unknown as Record<string, unknown>;
    expect(Object.keys(school).filter((key) => !key.endsWith('Note')).sort()).toEqual(Object.keys(noteOf).sort());
    for (const [key, note] of Object.entries(noteOf)) {
      expect(typeof school[note], `school.${note}`).toBe('string');
      if (!['countNote', 'lengthNote'].includes(note)) expect(school[note], `school.${key}`).toMatch(/starting number/);
    }
    // Broken: a number no school can be laid from stops by its name.
    expect(() => schoolNumbers({ ...numbers, countMost: numbers.countLeast - 1 })).toThrow(/countMost/);
    expect(() => schoolNumbers({ ...numbers, sizes: 2.5 })).toThrow(/sizes/);
    expect(() => shapeNumbers({ ...shape, rings: shape.rings.slice(0, -1) })).toThrow(/rings/);
    expect(() => shapeNumbers({ ...shape, tone: 'TONE' })).toThrow(/tone/);
  });

  it('the fish\'s row is found in the config by its name, and its area is the one whose pool the layout gives the shoal', () => {
    const row = fishRow({ sources });
    expect(row.name).toBe(SMALL_FISH);
    const areas = sources.layout.areas as unknown as { id: string; pool?: { note?: string } }[];
    const area = areas.find((one) => String(one.id) === row.area);
    expect(area?.pool?.note ?? '').toMatch(/fish/);
    // Broken: a config whose list of small creatures lacks the row stops by the row's name.
    const without = { ...sources, config: { ...sources.config, creatures: { ...sources.config.creatures, small: sources.config.creatures.small.filter((small) => small.name !== SMALL_FISH) } } };
    expect(() => fishRow({ sources: without })).toThrow(new RegExp(SMALL_FISH));
    // The page carries a cut of the config: the row is read the same from the cut to the creatures' own list of keys.
    const cut = (paths: readonly string[]): WalkConfig => cutToPaths(sources.config, [...paths]) as unknown as WalkConfig;
    expect(fishRow({ sources: { ...sources, config: cut(configPaths) } })).toEqual(row);
    // Broken: the list without the key of the small creatures gives a config the row cannot be read from.
    expect(() => fishRow({ sources: { ...sources, config: cut(configPaths.filter((path) => !path.endsWith('.small'))) } })).toThrow();
  });
});

describe('the small fish: the school by seed', () => {
  it('every seed gives a school of the kit\'s count, each fish of a length of the file\'s, inside the school\'s room, clear of the others, heading nearly as the school', () => {
    const counts = new Set<number>();
    for (const seed of SEEDS) {
      const school = schoolOf(seed);
      expect(schoolFaults(school, numbers), `seed ${seed}`).toEqual([]);
      counts.add(school.length);
    }
    // The seeds do not all give one count, and the lengths of one school are not all one.
    expect(counts.size).toBeGreaterThan(1);
    expect(new Set(schoolOf(SEEDS[0]).map((fish) => fish.size)).size).toBeGreaterThan(1);
    // Broken: the same school with one fish moved onto another, with one fish too long, and with one fish too many.
    const school = schoolOf(SEEDS[0]);
    expect(schoolFaults(school.map((fish, i) => (i === 3 ? { ...fish, at: school[2].at } : fish)), numbers).join(' ')).toMatch(/fish 3 lies 0\.000 m from fish 2/);
    expect(schoolFaults(school.map((fish, i) => (i === 0 ? { ...fish, lengthM: numbers.lengthMostM * 2 } : fish)), numbers).join(' ')).toMatch(/fish 0 has no length of the file's/);
    const many = Array.from({ length: numbers.countMost + 1 }, (_, i) => ({ ...school[i % school.length], index: i }));
    expect(schoolFaults(many, numbers).join(' ')).toMatch(new RegExp(`${numbers.countMost + 1} fish`));
    // Broken: a school laid with one place offered a fish and no word on how near two may lie has fish in one another for some seed.
    const loose = { ...numbers, tries: 1, apartLengths: TINY, apartAcrossLengths: TINY };
    expect(SEEDS.some((seed) => schoolFaults(schoolOf(seed, loose), numbers).some((line) => /lies/.test(line)))).toBe(true);
    // And a room too small for the school stops by the number's name.
    expect(() => schoolOf(SEEDS[0], { ...numbers, longM: 0.1, wideM: 0.1, highM: 0.1 })).toThrow(/apartLengths/);
  });

  it('the same seed gives the same school to the last number, another seed another, and no stream of a world is drawn from', () => {
    for (const seed of SEEDS.slice(0, 5)) expect(JSON.stringify(schoolOf(seed))).toBe(JSON.stringify(schoolOf(seed)));
    expect(new Set(SEEDS.map((seed) => JSON.stringify(schoolOf(seed)))).size).toBe(SEEDS.length);
    // The files of the fish name no state, no system and no stream of the world's: read as text.
    for (const file of ['fish.ts', 'fish-shape.ts']) {
      const text = readFileSync(resolve(root, 'src', 'creatures', file), 'utf8');
      expect(text, file).not.toMatch(/world\.random|\.stream\(|Math\.random|Date\.|performance\./);
    }
    for (const file of ['systems.ts', 'spider/system.ts', 'alligator/system.ts']) expect(readFileSync(resolve(root, 'src', 'creatures', file), 'utf8'), file).not.toMatch(/fish/);
  });

  it('drawn at a tick the school lies where it is placed, each fish at its own place with its small sway about its upright, the same tick the same list', () => {
    const school = schoolOf(SEEDS[1]);
    const tickHz = sources.config.clock.tickHz;
    const still = { p: [0, 0, 0] as [number, number, number], q: [0, 0, 0, 1] as [number, number, number, number] };
    const frontOf = (q: readonly number[]): number[] => {
      // Where a turn carries the fish's front, +z.
      const [x, y, z, w] = q;
      return [2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)];
    };
    const most = { yaw: 0, off: 0 };
    for (const tick of [0, 1, 7, 60, 599, 40000]) {
      const drawn = schoolDrawn(school, still, tick, tickHz);
      expect(JSON.stringify(drawn)).toBe(JSON.stringify(schoolDrawn(school, still, tick, tickHz)));
      expect(drawn.length).toBe(school.length);
      expect(new Set(drawn.map((fish) => fish.piece)).size).toBe(school.length);
      drawn.forEach((fish, i) => {
        expect(fish.pose.p).toEqual(school[i].at);
        expect(fish.node).toBe(nodeOf(school[i].size));
        const front = frontOf(fish.pose.q);
        const yaw = (Math.atan2(front[0], front[2]) * 180) / Math.PI;
        const rise = (Math.asin(front[1]) * 180) / Math.PI;
        expect(Math.abs(rise - school[i].riseDegrees)).toBeLessThan(1e-6);
        expect(Math.abs(yaw - school[i].yawDegrees)).toBeLessThanOrEqual(numbers.swayDegrees + 1e-6);
        most.yaw = Math.max(most.yaw, Math.abs(yaw - school[i].yawDegrees));
        most.off = Math.max(most.off, Math.abs(yaw));
      });
    }
    // The sway is there, and with it no fish heads further off the school's way than the spread and the sway together.
    expect(most.yaw).toBeGreaterThan(numbers.swayDegrees / 2);
    expect(most.off).toBeLessThanOrEqual(numbers.yawSpreadDegrees + numbers.swayDegrees + 1e-6);
    // Placed and turned a quarter to the left about the upright, the school's middle fish-places turn with it: +z goes to +x.
    const quarter = { p: [1, -2, 3] as [number, number, number], q: [0, Math.SQRT1_2, 0, Math.SQRT1_2] as [number, number, number, number] };
    schoolDrawn(school, quarter, 0, tickHz).forEach((fish, i) => {
      const want = [1 + school[i].at[2], -2 + school[i].at[1], 3 - school[i].at[0]];
      fish.pose.p.forEach((value, axis) => expect(Math.abs(value - want[axis])).toBeLessThan(1e-9));
    });
    // As things to draw: one built model a fish, each a piece of the one part, from the one file handed in.
    const as = { file: 'public/models/a-folder/a-file.glb', part: 'a.part', unit: 'a-unit' };
    const things = schoolThings(schoolDrawn(school, still, 0, tickHz), as);
    expect(things.every((thing) => thing.is === 'model' && thing.file === as.file && thing.part === as.part && thing.unit === as.unit && thing.standIn === false && thing.bones === undefined)).toBe(true);
    expect(new Set(things.map((thing) => thing.piece)).size).toBe(school.length);
    // Broken: a sway that reads no phase moves every fish as one; the school's does not.
    const yawAt = (tick: number): number[] => schoolDrawn(school, still, tick, tickHz).map((fish) => Math.atan2(frontOf(fish.pose.q)[0], frontOf(fish.pose.q)[2]));
    const moved = yawAt(7).map((yaw, i) => yaw - yawAt(0)[i]);
    expect(new Set(moved.map((value) => value.toFixed(6))).size).toBeGreaterThan(school.length / 2);
  });
});

describe('the small fish: the shape and its file', () => {
  it('a fish of each length is as long as its length about its middle, slim, the same on both sides, closed, its faces looking out, its back darker than its belly', () => {
    for (const lengthM of lengthsM()) expect(meshFaults(fishMesh(lengthM), lengthM, shape), `${lengthM} m`).toEqual([]);
    const mesh = fishMesh(numbers.lengthMostM);
    expect(shape.backTone).toBeLessThan(shape.bellyTone);
    // Broken: the same fish with its faces turned, with one face of the body left out, with its tones the other way up, and at twice its size.
    const turnedIn = { ...mesh, indices: mesh.indices.map((_, i) => mesh.indices[i - (i % 3) + [0, 2, 1][i % 3]]) };
    expect(meshFaults(turnedIn, numbers.lengthMostM, shape).join(' ')).toMatch(/the body's faces look in/);
    const holed = { ...mesh, indices: mesh.indices.slice(3), bodyCorners: mesh.bodyCorners - 3 };
    expect(meshFaults(holed, numbers.lengthMostM, shape).join(' ')).toMatch(/the body is open at/);
    const upsideDown = fishMesh(numbers.lengthMostM, { ...shape, backTone: shape.bellyTone, bellyTone: shape.backTone });
    expect(meshFaults(upsideDown, numbers.lengthMostM, shape).join(' ')).toMatch(/the back is not the back's tone/);
    expect(meshFaults(fishMesh(numbers.lengthMostM * 2), numbers.lengthMostM, shape).join(' ')).toMatch(/m long about its middle/);
    // Broken: a fish as deep as it is long is not slim.
    const deep = fishMesh(numbers.lengthMostM, { ...shape, rings: shape.rings.map((ring) => ({ ...ring, halfHigh: ring.halfHigh * 4 })) });
    expect(meshFaults(deep, numbers.lengthMostM, shape).join(' ')).toMatch(/not slim/);
  });

  it('the file is binary glTF with one node a length by its name, each fish at its true size with no scale, one material by the shape\'s name, and the same bytes each time', () => {
    const lengths = lengthsM();
    const bytes = fishFile(lengths);
    expect(fileFaults(bytes, lengths, shape)).toEqual([]);
    expect(Buffer.from(fishFile(lengths)).equals(Buffer.from(bytes))).toBe(true);
    // Far under the most a hosted file may weigh (the config's own number).
    expect(bytes.byteLength).toBeLessThan((sources.config as unknown as { repo: { hostedFileMaxMb: number } }).repo.hostedFileMaxMb * 1000 * 1000);
    // Broken: a file of other lengths, a file under another material's name, and a file cut short.
    expect(fileFaults(fishFile(lengths.map((lengthM) => lengthM * 1.5)), lengths, shape).join(' ')).toMatch(/points are not the shape's/);
    expect(fileFaults(fishFile(lengths, { ...shape, material: 'another-name' }), lengths, shape).join(' ')).toMatch(/the file's materials are another-name/);
    expect(fileFaults(fishFile(lengths.slice(1)), lengths, shape).join(' ')).toMatch(/the file's nodes are/);
    const out = process.env[FILE_ENV];
    if (out) {
      mkdirSync(dirname(out), { recursive: true });
      writeFileSync(out, bytes);
    }
  });
});
