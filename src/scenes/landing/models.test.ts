// The landing's first built pass (the lead's note n2500, Dec 4, 2026, 2:38 PM MT, point 2): the dock's platform and
// the first run, the posts, the trunks, the sunken plank and the bed as files of the bake, each in the place of
// its grey stand-in. The boat (it moves) is no file of this table: it is the escape's one made file (./boat.test.ts).
// The bow step is a file of the table since take 73 (the lead's note n2610, Dec 4, 2026, 6:51 PM MT, point 2): short
// boards under the step's footing. The water stays as it was. Each check here finds a broken copy of what it holds.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { builtWaterOf, standInsOf } from '../../core/draw.ts';
import { makeState } from '../../walk/state.ts';
import { builtSheetsOf, drawn, ROOT, SEED, sources, world } from '../../../tests/scenes/checks.ts';
import { type Glb, readGlb, trianglesOf } from '../../../tests/scenes/glb.ts';
import { areaOf, buildOf, grown, partOf, stairsOf, thingOf, within, type UnitBuild } from '../area.ts';
import { modelsFolder, type ModelTable } from '../boardwalk/models.ts';
import { ownParts, stairPart, stillStandIns } from '../standins.ts';
import { UNIT } from './system.ts';
import live from '../../../public/models/boardwalk/landing.models.json';
import { builtModels } from '../boardwalk/models.ts';
import { shapeStandIn, standInOf } from '../standins.ts';
import { drawingOf } from '../../../tests/scenes/checks.ts';

const config = sources.config as unknown as { repo: { hostedFileMaxMb: number }; look: { file: string }; units: Record<string, { build?: { models?: string } }> };
const json = <T>(path: string): T => JSON.parse(readFileSync(resolve(ROOT, path), 'utf8')) as T;
const tablePath = buildOf<UnitBuild & { models: string }>(sources, UNIT).models;
const table = json<ModelTable>(tablePath);
/** The part of the area that no file of this table may stand for: the boat, which moves (the escape's one made file is drawn for it, ./boat.test.ts). */
const moving = [partOf(UNIT, thingOf(sources, UNIT, 'boat').name)];
/** What lies in the boat and moves with it (a piece of the boat's part: its thwart and its coil of rope, ./boat.test.ts holds it): no still thing. */
const lying = table.parts.filter((row) => moving.includes(row.part) && row.piece !== undefined);
/** The still things of the table: every row but those. A row that is the boat itself (its part with no piece) stays among them, and is found as a fault. */
const things = table.parts.filter((row) => !lying.includes(row)).map((row) => ({ part: row.part, file: `${modelsFolder(tablePath)}/${row.file}` }));
/** The unit's ways of steps: no things of the layout; a file of the table stands for one as boards under its footing. */
const ways = ownParts(sources, UNIT);

/** What is wrong with the parts of the table: a part it names twice, one the layout does not lay in this area, one that moves. */
function tableFaults(parts: string[], laid: string[], kept: string[]): string[] {
  return [
    ...parts.filter((part, i) => parts.indexOf(part) !== i).map((part) => `${part}: twice`),
    ...parts.filter((part) => !laid.includes(part)).map((part) => `${part}: no thing of this area`),
    ...parts.filter((part) => kept.includes(part)).map((part) => `${part}: it moves`),
  ];
}

/**
 * The foot of a built thing against its solid of the layout, between the solid's own foot and the walker's eyes
 * over it: how many corners of its triangles lie there, and how far the middle of them lies off the solid seen
 * from above (0: on it).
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

/**
 * How much of a thing's skin faces the wrong way: the length of the sum of its triangles' faces (each its normal,
 * long as its area) over the sum of their areas. A whole thing whose every side faces out sums to nothing; a side
 * wound inward is not drawn from outside, and leaves twice its own area in the sum.
 */
function inwardShare(points: ArrayLike<number>): number {
  const sum = [0, 0, 0]; let area = 0;
  for (let i = 0; i < points.length; i += 9) {
    const u = [points[i + 3] - points[i], points[i + 4] - points[i + 1], points[i + 5] - points[i + 2]];
    const v = [points[i + 6] - points[i], points[i + 7] - points[i + 1], points[i + 8] - points[i + 2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    sum[0] += n[0]; sum[1] += n[1]; sum[2] += n[2]; area += Math.hypot(n[0], n[1], n[2]);
  }
  return area === 0 ? 1 : Math.hypot(sum[0], sum[1], sum[2]) / area;
}

describe('the landing\'s first built pass', () => {
  it('hands to the page the table the config names, each part of it a still thing of its area once, and no stand-in of them; the boat is no part of it', () => {
    const drawTs = resolve(ROOT, 'src', 'scenes', UNIT, 'draw.ts');
    const tables = [...readFileSync(drawTs, 'utf8').matchAll(/from '([^']+\.json)'/g)].map((m) => resolve(drawTs, '..', m[1]));
    expect(tables).toEqual([resolve(ROOT, tablePath)]);
    expect(table.unit).toBe(UNIT);
    const parts = things.map((thing) => thing.part).sort();
    const laid = stillStandIns(sources, UNIT).map((thing) => thing.part);
    expect(parts.length).toBeGreaterThan(0);
    expect(tableFaults(parts, laid, moving)).toEqual([]);
    // The broken copies: a table with a part twice, one with a part this area does not lay, one with the boat in it.
    expect(tableFaults([...parts, parts[0]], laid, moving)).not.toEqual([]);
    expect(tableFaults([...parts, `${UNIT}.no-thing-of-the-layout`], laid, moving)).not.toEqual([]);
    expect(tableFaults([...parts, moving[0]], laid, moving)).not.toEqual([]);
    const list = drawn(UNIT, makeState(world, SEED, UNIT));
    // The boat is drawn as the escape's one made file, which this table does not name (./boat.test.ts holds it).
    const models = list.filter((thing) => thing.is === 'model').filter((thing) => thing.part !== moving[0]);
    expect(models.map((thing) => thing.part).sort()).toEqual(parts);
    expect(models.every((thing) => thing.unit === UNIT && thing.standIn === false)).toBe(true);
    expect(standInsOf(list).filter((thing) => parts.includes(thing.part))).toEqual([]);
    // Every other still thing of the area is drawn as its stand-in, as before; but the water, which is handed in as a built sheet (the lead's ruling of
    // Dec 10, 2026, 11:50 PM MT, on ruling W3): once, in the shape and at the place of the stand-in sheet it is made from, nowhere as a stand-in.
    const sheets = builtSheetsOf(list);
    expect(sheets).toEqual(stillStandIns(sources, UNIT).filter((thing) => thing.shape.kind === 'water').map(builtWaterOf));
    expect(sheets).toHaveLength(1);
    expect(standInsOf(list).filter((thing) => thing.shape.kind === 'water' || sheets.some((sheet) => sheet.part === thing.part))).toEqual([]);
    expect(laid.filter((part) => !parts.includes(part) && !sheets.some((sheet) => sheet.part === part) && !standInsOf(list).some((thing) => thing.part === part))).toEqual([]);
  });

  it('backs the whole step and post without numbering the file or changing the shared table', () => {
    const steps = stairsOf(sources, UNIT).filter((s) => s.key === 'step-off');
    expect(steps).toHaveLength(1);
    const [step] = steps;
    expect(step.index).toBe(1);
    const tread = shapeStandIn(UNIT, stairPart(UNIT, step.key), step.shape);
    const post = standInOf(UNIT, thingOf(sources, UNIT, 'post'));
    const numbered = { ...tread, piece: String(step.index) };
    const still = stillStandIns(sources, UNIT);
    expect(still.filter((s) => s.part === tread.part)).toEqual([numbered]);
    const cached = builtModels(live as ModelTable, tablePath);
    const original = builtModels(table, tablePath);
    expect(cached).toStrictEqual(original);
    const state = makeState(world, SEED, UNIT);
    const read = () => {
      const list = drawn(UNIT, state);
      expect(standInsOf(list).filter((s) => things.some((t) => t.part === s.part))).toEqual([]);
      return list.filter((m) => m.is === 'model').filter((m) => !moving.includes(m.part));
    };
    const check = (models: ReturnType<typeof read>) => {
      for (const expected of [tread, post]) {
        const found = models.filter((m) => m.part === expected.part);
        expect(found, expected.part).toHaveLength(1);
        const [{ failedStandIn, ...whole }] = found;
        expect(whole).toStrictEqual(original.find((m) => m.part === expected.part));
        expect(whole).toMatchObject({ unit: UNIT, standIn: false });
        expect(whole.node).toBeUndefined();
        expect(whole.piece).toBeUndefined();
        expect(failedStandIn).toStrictEqual(expected);
        expect(failedStandIn?.piece).toBeUndefined();
      }
      const platforms = models.filter((m) => m.part !== post.part && m.part !== tread.part && m.failedStandIn !== undefined);
      const dock = [thingOf(sources, UNIT, 'platform'), thingOf(sources, UNIT, 'run')];
      expect(platforms.map((m) => m.part).sort()).toEqual(dock.map((s) => partOf(UNIT, s.name)).sort());
      for (const m of platforms) expect(m.failedStandIn).toEqual(still.find((s) => s.part === m.part));
    };
    const first = read();
    expect(first.map((m) => m.part)).toEqual(things.map((row) => row.part));
    check(first);
    const again = read();
    check(again);
    expect(again).toStrictEqual(first);
    for (let i = 0; i < again.length; i++) expect(again[i]).toBe(first[i]);
    expect(cached).toStrictEqual(original);
    expect(builtModels(live as ModelTable, tablePath)).toEqual(original);
    expect(stillStandIns(sources, UNIT).filter((s) => s.part === tread.part)).toEqual([numbered]);
    expect(() => check(first.map((m) => m.part === tread.part ? { ...m, failedStandIn: numbered } : m))).toThrow();
    expect(() => check(first.filter((m) => m.part !== post.part))).toThrow();
    expect(() => check([...first, first.find((m) => m.part === post.part)!])).toThrow();
  });

  it('uses the current layout and never chooses one tread to stand for a longer stair', () => {
    const state = makeState(world, SEED, UNIT);
    const tread = stairPart(UNIT, 'step-off');
    const post = partOf(UNIT, thingOf(sources, UNIT, 'post').name);
    const read = (input: typeof sources) => {
      const list = drawingOf(UNIT).draw(state.slots[UNIT], state.tick, { ...world, sources: input });
      const rows = list.filter((m) => m.is === 'model');
      const row = (part: string) => {
        const found = rows.filter((m) => m.part === part);
        expect(found, part).toHaveLength(1);
        return found[0].failedStandIn;
      };
      return { step: row(tread), post: row(post) };
    };
    const first = read(sources);
    expect(first.step).toBeDefined();
    for (const multiple of [false, true]) {
      const copy = structuredClone(sources);
      const build = buildOf(copy, UNIT);
      if (multiple) build.stairs['step-off'].rises += 1;
      else build.stairs = {};
      const moved = thingOf(copy, UNIT, 'post');
      moved.centre[0] += 1;
      const other = read(copy);
      expect(other.step).toBeUndefined();
      expect(other.post).toEqual(standInOf(UNIT, moved));
      expect(other.post).not.toEqual(first.post);
    }
    expect(read(sources).step).toBe(first.step);
    expect(read(sources).post).toBe(first.post);
  });

  it('holds each file to its row of the table and to the sheets of the folder it lies in, and a material of no table is found', () => {
    // The sheets of a file are those of the table a unit names for the file's own folder (src/world/maps.ts).
    const beside = Object.values(config.units).flatMap((unit) => (typeof unit === 'object' && unit.build?.models && unit.build.models !== tablePath && modelsFolder(unit.build.models) === modelsFolder(tablePath) && Object.keys(json<ModelTable>(unit.build.models).maps ?? {}).length > 0 ? [unit.build.models] : []));
    expect(beside.length).toBe(1);
    const sheets = Object.keys(json<ModelTable>(beside[0]).maps);
    // A material that wears no sheet is one a part of that table wears too.
    const bare = json<ModelTable>(beside[0]).parts.flatMap((part) => part.materials).filter((name) => !sheets.includes(name));
    // Or it is a surface of the look by its own name, drawn without a sheet (the pale roots: the lead's note n2550 of Dec 4, 2026, 4:07 PM MT, point 5).
    const surfaces = Object.keys(json<{ surfaces: { byName: Record<string, unknown> } }>(config.look.file).surfaces.byName);
    const unknown = (names: string[]): string[] => names.filter((name) => !sheets.includes(name) && !bare.includes(name) && !surfaces.includes(name));
    expect(unknown([...sheets, ...bare, ...surfaces, 'a material of no table'])).toEqual(['a material of no table']);
    expect(table.parts.flatMap((row) => row.materials).some((name) => !sheets.includes(name) && !bare.includes(name))).toBe(true);
    // Every file of the table, what lies in the boat with the still things.
    table.parts.map((row) => ({ row, thing: { part: row.part, file: `${modelsFolder(tablePath)}/${row.file}` } })).forEach(({ row, thing }) => {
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

  it('stands each built thing on its own solid of the layout where the walker comes up to it, and a copy pushed aside by the solid\'s width is found', () => {
    const area = areaOf(sources, UNIT);
    const placed = things.flatMap((thing) => area.solids.filter((solid) => partOf(UNIT, solid.name) === thing.part).map((solid) => ({ thing, solid })));
    // Every file but a way of steps stands for a solid of the layout (the next check holds the ways of steps).
    expect(placed.map(({ thing }) => thing.part).sort()).toEqual(things.map((thing) => thing.part).filter((part) => !ways.includes(part)).sort());
    expect(placed.length).toBeGreaterThan(0);
    const { eyeHeightM } = sources.config.walk;
    for (const { thing, solid } of placed) {
      const points = trianglesOf(readGlb(resolve(ROOT, thing.file)));
      const found = footOf(points, solid, eyeHeightM);
      expect(found.corners, `${thing.file}: corners between its foot and his eyes`).toBeGreaterThan(0);
      expect(found.middleOff, `${thing.file}: the middle of its foot lies off the solid`).toBe(0);
      // The broken copy: the same thing pushed aside by the width of its solid.
      const pushed = footOf(Float32Array.from(points, (v, i) => (i % 3 === 0 ? v + (solid.size ?? [])[0] : v)), solid, eyeHeightM);
      expect(pushed.middleOff, 'the copy pushed aside').toBeGreaterThan(0);
    }
  });

  it('lays the boards of a way of steps under its footing and no wider than it, and a copy raised by a hand or pushed aside is found', () => {
    /** What is wrong with the points of a way's file: a point that lies over the step it lies on or under the lowest floor, or beside every step. */
    const stepFaults = (key: string, points: ArrayLike<number>): string[] => {
      const steps = stairsOf(sources, UNIT).filter((step) => step.key === key).map((step) => step.shape);
      const faults: string[] = [];
      if (steps.length === 0) faults.push(`${key}: no way of steps of the unit`);
      for (let i = 0; i < points.length && faults.length === 0; i += 3) {
        const point = [points[i], points[i + 1], points[i + 2]];
        if (!steps.some((step) => within(grown(step, 1e-4), point))) faults.push(`${key}: a point at ${point.join(', ')} lies over its step, under it or beside it`);
      }
      return faults;
    };
    const made = things.filter((thing) => ways.includes(thing.part));
    expect(made.map((thing) => thing.part).sort()).toEqual([...ways].sort());
    for (const thing of made) {
      const key = Object.keys(buildOf(sources, UNIT).stairs).find((name) => stairPart(UNIT, name) === thing.part);
      if (key === undefined) throw new Error(`${thing.part} is no way of steps`);
      const points = trianglesOf(readGlb(resolve(ROOT, thing.file)));
      expect(points.length, thing.file).toBeGreaterThan(0);
      expect(stepFaults(key, points), thing.file).toEqual([]);
      // The broken copies: the boards a hand higher, and the boards pushed aside by the step's width.
      const hand = sources.config.walk.eyeHeightM / 16;
      expect(stepFaults(key, Float32Array.from(points, (v, i) => (i % 3 === 1 ? v + hand : v)))).not.toEqual([]);
      expect(stepFaults(key, Float32Array.from(points, (v, i) => (i % 3 === 0 ? v + buildOf(sources, UNIT).stairs[key].widthM : v)))).not.toEqual([]);
      expect(stepFaults(`${key}-of-no-unit`, points)).not.toEqual([]);
    }
  });

  it('names in the mooring post\'s row its four drawn faces, each where the file\'s skin lies and looking out of the wood, and a copy with the faces of the solid is found', () => {
    const solid = thingOf(sources, UNIT, 'post');
    const row = table.parts.find((r) => r.part === partOf(UNIT, solid.name));
    if (row === undefined || row.post === undefined || solid.size === undefined) throw new Error('the mooring post has no row with its faces');
    const points = trianglesOf(readGlb(resolve(ROOT, modelsFolder(tablePath), row.file)));
    const top = solid.centre[1] + solid.size[1] / 2;
    const { eyeHeightM } = sources.config.walk;
    /** How far the file's skin lies from a face's plane, at most, among its points beside the face from the solid's top down to the walker's eyes under it: 0 where the face is the skin's. */
    const offOf = (face: { at: number[]; facing: number[] }): number => {
      let far = -Infinity;
      for (let i = 0; i < points.length; i += 3) {
        if (points[i + 1] > top || points[i + 1] < top - eyeHeightM) continue;
        far = Math.max(far, (points[i] - face.at[0]) * face.facing[0] + (points[i + 1] - face.at[1]) * face.facing[1] + (points[i + 2] - face.at[2]) * face.facing[2]);
      }
      return Math.abs(far);
    };
    const post = row.post;
    expect(post.faces.length).toBe(4);
    // A finger's width: the wander of the timber's edges about its plane (the bake's raggedM and its skin).
    const finger = eyeHeightM / 80;
    for (const face of post.faces) {
      expect(Math.hypot(face.facing[0], face.facing[1], face.facing[2])).toBeCloseTo(1, 4);
      expect(Math.abs(face.facing[0] * post.along[0] + face.facing[1] * post.along[1] + face.facing[2] * post.along[2])).toBeLessThan(1e-4);
      expect(face.at[1]).toBeCloseTo(top, 2);
      // It looks out of the wood: away from the solid's middle line.
      expect((face.at[0] - solid.centre[0]) * face.facing[0] + (face.at[2] - solid.centre[2]) * face.facing[2]).toBeGreaterThan(0);
      expect(offOf(face), JSON.stringify(face)).toBeLessThan(finger);
      // The broken copies: the face of the layout's solid in its place (the drawn timber is thicker), and the face turned about.
      const half = Math.abs(face.facing[0]) > Math.abs(face.facing[2]) ? solid.size[0] / 2 : solid.size[2] / 2;
      const ofSolid = { at: [solid.centre[0] + face.facing[0] * half, face.at[1], solid.centre[2] + face.facing[2] * half], facing: face.facing };
      expect(offOf(ofSolid), 'the face of the solid').toBeGreaterThan(finger);
      expect(offOf({ at: face.at, facing: face.facing.map((v) => -v) }), 'the face turned about').toBeGreaterThan(finger);
    }
    // The four look four ways: each pair is opposite or square.
    const dots = post.faces.flatMap((a, i) => post.faces.slice(i + 1).map((b) => a.facing[0] * b.facing[0] + a.facing[1] * b.facing[1] + a.facing[2] * b.facing[2]));
    expect(dots.filter((d) => d < -0.999).length).toBe(2);
    expect(dots.filter((d) => Math.abs(d) < 1e-3).length).toBe(4);
    expect(post.topM).toBeLessThanOrEqual(top);
  });

  it('shows a face of every post to every side, and a copy with one side wound inward is found', () => {
    // Found in the still of take 68 (Dec 4, 2026, 4:46 PM MT): the posts' side toward the boat was wound inward in
    // takes 66 to 68 and was not drawn, so each post read as a thin board. A post is a solid of the layout that
    // stands taller than the walker's eyes and is narrower than his body.
    const area = areaOf(sources, UNIT);
    const { eyeHeightM, bodyWidthM } = sources.config.walk;
    const posts = things.filter((thing) => area.solids.some((solid) => partOf(UNIT, solid.name) === thing.part
      && solid.size !== undefined && solid.size[1] > eyeHeightM && Math.max(solid.size[0], solid.size[2]) < bodyWidthM));
    expect(posts.length).toBeGreaterThan(0);
    for (const post of posts) {
      const points = trianglesOf(readGlb(resolve(ROOT, post.file)));
      const whole = inwardShare(points);
      expect(whole, `${post.file}: the share of its skin that faces in`).toBeLessThan(0.001);
      // The broken copy: every triangle that faces the boat (+z, most of all) turned about.
      const turned = Float32Array.from(points);
      for (let i = 0; i < turned.length; i += 9) {
        const nz = (turned[i + 3] - turned[i]) * (turned[i + 7] - turned[i + 1]) - (turned[i + 4] - turned[i + 1]) * (turned[i + 6] - turned[i]);
        const nx = (turned[i + 4] - turned[i + 1]) * (turned[i + 8] - turned[i + 2]) - (turned[i + 5] - turned[i + 2]) * (turned[i + 7] - turned[i + 1]);
        const ny = (turned[i + 5] - turned[i + 2]) * (turned[i + 6] - turned[i]) - (turned[i + 3] - turned[i]) * (turned[i + 8] - turned[i + 2]);
        if (nz <= Math.abs(nx) || nz <= Math.abs(ny)) continue;
        for (let k = 0; k < 3; k += 1) { const keep = turned[i + 3 + k]; turned[i + 3 + k] = turned[i + 6 + k]; turned[i + 6 + k] = keep; }
      }
      expect(inwardShare(turned), `${post.file}: the copy with a side turned about`).toBeGreaterThan(0.1);
    }
  });

  it('hangs moss lower than the top fifth of the frame of the landing\'s picture, and a copy whose moss hangs from the frame\'s top alone is found', () => {
    // The deputy's notes n4375 (Dec 12, 2026, 12:12 AM MT) and n4396 (1:11 AM MT), point 4: "the landing's hang". Named in REPORT-near.md (take 146): "ours hangs
    // from the limbs at the frame's top alone", where S01's moss is "draped along side limbs at many heights and down the flank of the great left trunk". The figure:
    // a tress is a piece of triangles of the surface hanging-moss joined by a shared point; its top is its highest point, its foot its lowest; through the layout's
    // camera of the picture the view landing.test is judged beside, of the tresses whose foot lies in the frame at least HUNG_LOWER hang from a top lower than the
    // top fifth of the frame, and the feet's 99th of a hundred lies FEET_REACH of the frame's height down or lower.
    // MEASURED on the files as they lay on main 7913246f1: 0 of 1,531 hung lower, the 99th at 0.277; with take 175 of the bake (hang_moss.py, a row with flank):
    // 102 of 1,980 and 0.318; with take 177 (the bunches at the trunks' edges, flank.facingMost): 138 of 2,049 and 0.328. The config holds no key for it.
    const HUNG_LOWER = 60; const FEET_REACH = 0.3;
    const cfg = json<{ world: { layout: { path: string } }; views: Record<string, { unit: string; beside: string }>; keys: Record<string, { now: string }> }>('config/showcase.json');
    const lay = json<{ areas: { cameras: { picture: string; picture_size: number[]; p: number[]; look_at: number[]; vfov_deg: number }[] }[] }>(cfg.world.layout.path);
    const view = cfg.views[`${UNIT}.test`]; expect(view.unit).toBe(UNIT);
    const cam = lay.areas.flatMap((a) => a.cameras).filter((c) => c.picture === cfg.keys[view.beside].now)[0];
    const sub = (a: number[], b: number[]): number[] => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; const dot = (a: number[], b: number[]): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const unit = (a: number[]): number[] => { const n = Math.hypot(a[0], a[1], a[2]); return [a[0] / n, a[1] / n, a[2] / n]; };
    const cross = (a: number[], b: number[]): number[] => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const ahead = unit(sub(cam.look_at, cam.p)); const right = unit(cross(ahead, [0, 1, 0])); const up = cross(right, ahead);
    const [wide, high] = cam.picture_size; const k = high / 2 / Math.tan((cam.vfov_deg * Math.PI) / 360);
    /** Where the camera sees a point: across and down in parts of the frame, or nothing behind it. */
    const seenAt = (p: number[]): { x: number; y: number } | undefined => { const d = sub(p, cam.p); const depth = dot(d, ahead); return depth > 0.5 ? { x: (wide / 2 + (dot(d, right) / depth) * k) / wide, y: (high / 2 - (dot(d, up) / depth) * k) / high } : undefined; };
    /** The tresses of a file: of each piece of the surface hanging-moss its highest and its lowest point. */
    const tressesOf = (glb: Glb): { top: number[]; foot: number[] }[] => {
      const out: { top: number[]; foot: number[] }[] = [];
      for (const node of glb.json.nodes ?? []) expect((node.translation ?? []).every((v) => Math.abs(v) < 1e-9) && node.scale === undefined && (node.rotation === undefined || Math.abs(Math.abs(node.rotation[3]) - 1) < 1e-6)).toBe(true);
      for (const mesh of glb.json.meshes) for (const prim of mesh.primitives) {
        if (glb.json.materials?.[prim.material ?? -1]?.name !== 'hanging-moss' || prim.indices === undefined) continue;
        const pa = glb.json.accessors[prim.attributes.POSITION]; const pv = glb.json.bufferViews[pa.bufferView]; const p0 = (pv.byteOffset ?? 0) + (pa.byteOffset ?? 0); const stride = pv.byteStride || 12;
        const ia = glb.json.accessors[prim.indices]; const i0 = (glb.json.bufferViews[ia.bufferView].byteOffset ?? 0) + (ia.byteOffset ?? 0);
        const index = (n: number): number => (ia.componentType === 5125 ? glb.bin.readUInt32LE(i0 + 4 * n) : ia.componentType === 5123 ? glb.bin.readUInt16LE(i0 + 2 * n) : glb.bin.readUInt8(i0 + n));
        const parent = Int32Array.from({ length: pa.count }, (_, i) => i);
        const find = (x: number): number => { let at = x; while (parent[at] !== at) { parent[at] = parent[parent[at]]; at = parent[at]; } return at; };
        for (let t = 0; t < ia.count; t += 3) { const a = find(index(t)); parent[find(index(t + 1))] = a; parent[find(index(t + 2))] = a; }
        const pieces = new Map<number, { top: number[]; foot: number[] }>();
        for (let i = 0; i < pa.count; i += 1) {
          const p = [glb.bin.readFloatLE(p0 + i * stride), glb.bin.readFloatLE(p0 + i * stride + 4), glb.bin.readFloatLE(p0 + i * stride + 8)];
          const root = find(i); const piece = pieces.get(root);
          if (piece === undefined) pieces.set(root, { top: p, foot: p }); else { if (p[1] > piece.top[1]) piece.top = p; if (p[1] < piece.foot[1]) piece.foot = p; }
        }
        out.push(...pieces.values());
      }
      return out;
    };
    /** Of the tresses whose foot lies in the frame: how many, how many hang from lower than the top fifth, and how far down the frame the 99th foot of a hundred lies. */
    const hang = (tresses: { top: number[]; foot: number[] }[]): { feet: number; lower: number; reach: number } => {
      const feet: number[] = []; let lower = 0;
      for (const tress of tresses) {
        const foot = seenAt(tress.foot); if (foot === undefined || foot.x < 0 || foot.x >= 1 || foot.y < 0 || foot.y >= 1) continue;
        feet.push(foot.y); const top = seenAt(tress.top); if (top !== undefined && top.y >= 0.2) lower += 1;
      }
      feet.sort((a, b) => a - b); const f = (feet.length - 1) * 0.99; const lo = Math.floor(f);
      return { feet: feet.length, lower, reach: feet.length ? feet[lo] + (feet[Math.min(lo + 1, feet.length - 1)] - feet[lo]) * (f - lo) : 0 };
    };
    const tresses = table.parts.filter((row) => row.materials.includes('hanging-moss')).flatMap((row) => tressesOf(readGlb(resolve(ROOT, modelsFolder(tablePath), row.file))));
    expect(tresses.length).toBeGreaterThan(1000);
    const now = hang(tresses);
    expect(now.feet).toBeGreaterThan(1000); expect(now.lower).toBeGreaterThanOrEqual(HUNG_LOWER); expect(now.reach).toBeGreaterThanOrEqual(FEET_REACH);
    // The broken copy: the same files without the tresses that hang from lower than the top fifth, so that the moss hangs from the frame's top alone.
    const topAlone = hang(tresses.filter((tress) => { const top = seenAt(tress.top); return top === undefined || top.y < 0.2; }));
    expect(topAlone.lower).toBeLessThan(HUNG_LOWER); expect(topAlone.reach).toBeLessThan(FEET_REACH);
  });
});
