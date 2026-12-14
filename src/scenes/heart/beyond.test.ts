// The misty jungle beyond the heart's wall, as the bake made it and as the page draws it (./beyond.ts; the deputy's
// note n4818 of Dec 13, 2026). The made file is the one the table names, byte for byte; it wears surfaces the look
// has and carries the maker's tone; every point of it stands outside the round wall, clear of the giant tree's
// crown, in no room of the temple, and out of the lines of the openings for the light; its trunks stand with
// their feet under the water's line; trunks and leaves are paler the farther they stand; trunks of every ring rise
// into the sight of the unit's judged view over the wall's top; and the page draws it once, where its row hands
// it in, at the layout's origin, also where the temple is down, in every state that stands in the heart's own
// room and in no other; it carries the flag of a stand-in while its row reads so. Each check fails on a broken copy
// of what it guards. Nothing here judges how it looks: his eye judges.
import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readGlb, type Glb } from '../../../tests/scenes/glb.ts';
import { readLook } from '../../world/look.ts';
import { surfaceNames } from '../../world/surfaces.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeWorld } from '../../walk/state.ts';
import { slotAt, statesOf } from '../logrun/blockout.ts';
import { FAR_UNITS } from '../logrun/checks.ts';
import { allStates } from '../../walk/table.ts';
import { bake, beyondOf, FOLDER, handedInBy, PART, readsStandIn, standsInTheHeart, type Stood } from './beyond.ts';
import { drawing } from './draw.ts';
import rows from './parts.json';
import { mechanism, system, UNIT } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, [system]);
const read = (path: string) => JSON.parse(readFileSync(resolve(ROOT, path), 'utf8'));
const config = read('config/showcase.json') as { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; units: Record<string, { area: string; build: { models: string } }>; views: Record<string, { unit: string; beside: string }> };
interface Solid { name: string; centre: number[]; size: number[] }
interface Area { id: string | number; bounds: { min: number[]; max: number[] }; solids: Solid[]; cameras: { scene: string; p: number[]; look_at: number[]; vfov_deg: number; picture_size: number[] }[] }
const layout = read(config.world.layout.path) as { water_level_y: number; areas: Area[] };
const area = layout.areas.find((a) => String(a.id) === config.units[UNIT].area)!;
/** The folder of the part's file and table: the folder of its own under the folder of the unit's table, which the config names. */
const folder = resolve(ROOT, config.units[UNIT].build.models, '..', FOLDER);
const made = bake.parts[0];
const glb = readGlb(resolve(folder, made.file));

/** The floats of one accessor of the file, `width` to a point. */
const floats = (file: Glb, index: number, width: number): number[][] => {
  const acc = file.json.accessors[index]; const view = file.json.bufferViews[acc.bufferView];
  const stride = view.byteStride ?? 4 * width; const start = (view.byteOffset ?? 0) + (acc.byteOffset ?? 0);
  return Array.from({ length: acc.count }, (_, n) => Array.from({ length: width }, (_, k) => file.bin.readFloatLE(start + n * stride + 4 * k)));
};
/** Each mesh of the file: the surface it wears, its points and the maker's tone at each. */
const meshes = glb.json.meshes.map((mesh) => {
  const prim = mesh.primitives[0];
  return { surface: glb.json.materials![prim.material!].name, points: floats(glb, prim.attributes.POSITION, 3), tones: prim.attributes._TONE === undefined ? [] : floats(glb, prim.attributes._TONE, 1).map((t) => t[0]), triangles: glb.json.accessors[prim.indices!].count / 3 };
});
const points = meshes.flatMap((m) => m.points);

// The round wall as the layout has it, read here and not from the bake: its runs, the middle they stand round, its outer radius and its top.
const runs = area.solids.filter((s) => /^Chamber wall, run \d+$/.test(s.name));
const middle = ((): number[] => {
  // The point all runs are equally far from, by least squares: x^2 + z^2 = 2ax + 2bz + c.
  const m = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; const v = [0, 0, 0];
  for (const s of runs) { const row = [2 * s.centre[0], 2 * s.centre[2], 1]; const b = s.centre[0] ** 2 + s.centre[2] ** 2; for (let i = 0; i < 3; i += 1) { v[i] += row[i] * b; for (let j = 0; j < 3; j += 1) m[i][j] += row[i] * row[j]; } }
  const det = (a: number[][]) => a[0][0] * (a[1][1] * a[2][2] - a[1][2] * a[2][1]) - a[0][1] * (a[1][0] * a[2][2] - a[1][2] * a[2][0]) + a[0][2] * (a[1][0] * a[2][1] - a[1][1] * a[2][0]);
  const withColumn = (k: number) => m.map((row, i) => row.map((c, j) => (j === k ? v[i] : c)));
  return [det(withColumn(0)) / det(m), det(withColumn(1)) / det(m)];
})();
const fromMiddle = (p: number[]): number => Math.hypot(p[0] - middle[0], (p.length === 2 ? p[1] : p[2]) - middle[1]);
const wallOuterM = Math.max(...runs.map((s) => fromMiddle(s.centre) + s.size[2] / 2));
const wallTopM = Math.max(...runs.map((s) => s.centre[1] + s.size[1] / 2));

/** The faults of a set of points against where the jungle may stand: outside the wall and clear of the tree's crown, in no room of the temple or of the walk before it. */
const placeFaults = (list: number[][]): string[] => {
  const faults: string[] = [];
  const near = list.find((p) => fromMiddle(p) < wallOuterM + CLEAR_M);
  if (near) faults.push(`a point at ${near} stands ${fromMiddle(near)} m from the wall's middle, and the wall's outer face stands at ${wallOuterM} m`);
  for (const other of layout.areas) {
    // The escape's box holds the whole site (it runs back the way in): it is no room.
    if (config.units.escape && String(other.id) === config.units.escape.area) continue;
    const inside = list.find((p) => [0, 1, 2].every((i) => p[i] >= other.bounds.min[i] && p[i] <= other.bounds.max[i]));
    if (inside) faults.push(`a point at ${inside} stands in the box of area ${other.id}`);
  }
  return faults;
};
/** How far outside the wall's outer face the nearest point must stand, in metres: the reach of the giant tree's crown over the wall (public/models/heart/models.json: its leaves reach 7.57 m from the trunk's axis). */
const CLEAR_M = 2.5;

describe('the misty jungle beyond the heart\'s wall, as the bake made it', () => {
  it('lies in a folder of its own under the folder of the unit\'s table, and the file is the table\'s byte for byte; a table that names another length or another sum is caught', () => {
    const imported = [...readFileSync(resolve(__dirname, 'beyond.ts'), 'utf8').matchAll(/^import table from '([^']+)';$/gm)].map((m) => relative(ROOT, resolve(__dirname, m[1])).split(sep).join('/'));
    expect(imported).toEqual([`${relative(ROOT, folder).split(sep).join('/')}/models.json`]);
    expect(bake.unit).toBe(UNIT);
    expect(bake.parts.length).toBe(1);
    expect(made.part).toBe(PART);
    const fileFaults = (row: { file: string; bytes: number; sha256: string }): string[] => {
      const path = resolve(folder, row.file); const faults: string[] = [];
      if (statSync(path).size !== row.bytes) faults.push(`${row.file}: ${statSync(path).size} bytes, and the table says ${row.bytes}`);
      if (createHash('sha256').update(readFileSync(path)).digest('hex') !== row.sha256) faults.push(`${row.file}: its sum is not the table's`);
      return faults;
    };
    expect(fileFaults(made)).toEqual([]);
    expect(fileFaults({ ...made, bytes: made.bytes + 1 })).not.toEqual([]);
    expect(fileFaults({ ...made, sha256: made.sha256.replace(/^./, (c) => (c === '0' ? '1' : '0')) })).not.toEqual([]);
  });
  it('wears surfaces the look has, the ones its table names, and carries the maker\'s tone at every point; its triangles are the table\'s', () => {
    const look = readLook(read(config.look.file), config.look.lightGroups, layout.areas.map((a) => String(a.id)));
    const have = new Set(surfaceNames(look));
    expect(meshes.map((m) => m.surface)).toEqual(made.materials);
    for (const mesh of meshes) {
      expect(have.has(mesh.surface), mesh.surface).toBe(true);
      expect(mesh.tones.length, mesh.surface).toBe(mesh.points.length);
      const row = made.meshes.find((r) => r.surface === mesh.surface)!;
      expect(mesh.points.length).toBe(row.points);
      expect(mesh.triangles).toBe(row.triangles);
      expect(Math.min(...mesh.tones)).toBeCloseTo(row.toneLeast, 3);
      expect(mesh.tones.reduce((a, b) => Math.max(a, b), 0)).toBeCloseTo(row.toneMost, 3);
    }
    expect(meshes.reduce((n, m) => n + m.triangles, 0)).toBe(made.triangles);
    // The table lists no sheet: the surfaces are the look's own by name.
    expect(bake.maps).toEqual({});
  });
  it('stands outside the round wall, clear of the giant tree\'s crown, in no room of the temple and of the walk before it; a point on the wall, one in the chamber and one in the flooded room are caught', () => {
    expect(runs.length).toBeGreaterThan(0);
    expect(middle[0]).toBeCloseTo(bake.beyond.wallMiddle[0], 2);
    expect(middle[1]).toBeCloseTo(bake.beyond.wallMiddle[1], 2);
    expect(wallOuterM).toBeCloseTo(bake.beyond.wallOuterM, 2);
    expect(wallTopM).toBeCloseTo(bake.beyond.wallTopM, 3);
    expect(placeFaults(points)).toEqual([]);
    expect(points.reduce((least, p) => Math.min(least, fromMiddle(p)), Infinity)).toBeCloseTo(bake.beyond.nearestM, 2);
    expect(placeFaults([...points, [middle[0] + wallOuterM, wallTopM, middle[1]]])).not.toEqual([]);
    expect(placeFaults([...points, [middle[0], 0, middle[1]]])).not.toEqual([]);
    const flooded = layout.areas.find((a) => String(a.id) === config.units.flooded.area)!;
    expect(placeFaults([...points, flooded.bounds.min.map((v, i) => (v + flooded.bounds.max[i]) / 2)])).not.toEqual([]);
  });
  it('keeps the openings for the light clear, as the giant tree\'s own leaves do: no point of it stands in the line of an opening on the side the light comes from; a point put on a line is caught', () => {
    const gaps = (read(config.units[UNIT].build.models) as { lightGaps: { openings: { through: number[]; acrossM: number }[]; along: number[] } }).lightGaps;
    expect(gaps.openings.length).toBeGreaterThan(0);
    const long = Math.hypot(...gaps.along); const d = gaps.along.map((v) => v / long);
    const shut = (list: number[][]): string[] => gaps.openings.flatMap((o, i) => list.filter((p) => { const q = p.map((v, k) => v - o.through[k]); const t = q[0] * d[0] + q[1] * d[1] + q[2] * d[2]; return t < 0 && Math.hypot(...q.map((v, k) => v - t * d[k])) < o.acrossM / 2; }).slice(0, 1).map((p) => `a point at ${p} stands in the line of opening ${i}`));
    expect(shut(points)).toEqual([]);
    const o = gaps.openings[0];
    expect(shut([...points, o.through.map((v, k) => v - 20 * d[k])])).not.toEqual([]);
  });
  it('stands every trunk with its foot under the water\'s line, and each trunk the table names stands in the file; a trunk the file does not hold is caught', () => {
    const bark = meshes[0];
    expect(bake.beyond.stood.length).toBe(Object.values(bake.beyond.trunks).reduce((a, b) => a + b, 0) + bake.beyond.smallTrees);
    const low = bark.points.filter((p) => p[1] < layout.water_level_y);
    const missing = (list: Stood[]): string[] => list.filter((s) => !low.some((p) => Math.hypot(p[0] - s.at[0], p[2] - s.at[1]) < 4 * s.radiusM + 0.5)).map((s) => `${s.layer} at ${s.at}`);
    expect(missing(bake.beyond.stood)).toEqual([]);
    expect(missing([...bake.beyond.stood, { ...bake.beyond.stood[0], at: [middle[0], middle[1]] }])).not.toEqual([]);
    expect(Math.min(...bake.beyond.min)).toBeLessThan(layout.water_level_y);
  });
  it('is paler the farther it stands: the mean tone of the bark and of the leaves rises from the near third to the middle and to the far third of its reach', () => {
    const far = points.reduce((most, p) => Math.max(most, fromMiddle(p)), 0);
    const thirds = (mesh: typeof meshes[number]): number[] => [0, 1, 2].map((k) => {
      const own = mesh.tones.filter((_, i) => { const t = (fromMiddle(mesh.points[i]) - bake.beyond.nearestM) / (far - bake.beyond.nearestM); return t >= k / 3 && (k === 2 || t < (k + 1) / 3); });
      return own.reduce((a, b) => a + b, 0) / own.length;
    });
    for (const mesh of meshes) {
      const [near, mid, farthest] = thirds(mesh);
      expect(mid, mesh.surface).toBeGreaterThan(near);
      expect(farthest, mesh.surface).toBeGreaterThan(mid);
      // The broken copy: one tone everywhere.
      const [a, b] = thirds({ ...mesh, tones: mesh.tones.map(() => 1) });
      expect(b > a).toBe(false);
    }
  });
  it('rises into the sight of the unit\'s judged view over the wall\'s top: trunks of every ring and small trees stand in the frame of the picture\'s camera above the sight line over the wall; a jungle no higher than the wall does not', () => {
    // The camera of the unit's picture, as the layout has it (config/showcase.json, views: the camera of the unit's first key).
    const view = Object.values(config.views).find((v) => v.unit === UNIT)!;
    expect(view.beside).toBe('S12');
    const camera = area.cameras[0];
    const to = camera.look_at.map((v, i) => v - camera.p[i]); const long = Math.hypot(...to); const f = to.map((v) => v / long);
    const r = [-f[2], 0, f[0]].map((v) => v / Math.hypot(f[0], f[2])); const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    const half = Math.tan((camera.vfov_deg * Math.PI) / 360); const wide = camera.picture_size[0] / camera.picture_size[1];
    /** Whether a point is in the frame and its sight line leaves the round wall over the wall's top. What hangs in the chamber before it (the giant tree, its boughs) is not asked here. */
    const seen = (p: number[], top = wallTopM): boolean => {
      const q = p.map((v, i) => v - camera.p[i]); const z = q[0] * f[0] + q[1] * f[1] + q[2] * f[2];
      if (z <= 0) return false;
      const x = (q[0] * r[0] + q[1] * r[1] + q[2] * r[2]) / z; const y = (q[0] * u[0] + q[1] * u[1] + q[2] * u[2]) / z;
      if (Math.abs(x) > half * wide || Math.abs(y) > half) return false;
      // Where the line from the eye to the point leaves the wall's outer ring: the farther root of the ring's equation.
      const ex = camera.p[0] - middle[0]; const ez = camera.p[2] - middle[1];
      const a = q[0] * q[0] + q[2] * q[2]; const b = 2 * (ex * q[0] + ez * q[2]); const c = ex * ex + ez * ez - wallOuterM * wallOuterM;
      const disc = b * b - 4 * a * c;
      if (disc < 0) return false;
      const t = (-b + Math.sqrt(disc)) / (2 * a);
      return t > 0 && t < 1 && camera.p[1] + t * q[1] > top;
    };
    /** A trunk's axis, a point each half metre from the wall's top up to its top. */
    const axis = (s: Stood, topM = s.topM): number[][] => Array.from({ length: Math.max(0, Math.floor((topM - wallTopM) / 0.5)) }, (_, k) => [s.at[0], wallTopM + 0.5 * k, s.at[1]]);
    const rings = [...Object.keys(bake.beyond.trunks), 'small'];
    const seenOf = (topOf: (s: Stood) => number): Record<string, number> => Object.fromEntries(rings.map((ring) => [ring, bake.beyond.stood.filter((s) => s.layer === ring && axis(s, topOf(s)).some((p) => seen(p))).length]));
    const counts = seenOf((s) => s.topM);
    for (const ring of rings) expect(counts[ring], ring).toBeGreaterThanOrEqual(SEEN_AT_LEAST);
    expect(Object.values(seenOf(() => wallTopM)).reduce((a, b) => a + b, 0)).toBe(0);
    // And points of the file itself stand there, of bark and of leaf.
    for (const mesh of meshes) expect(mesh.points.filter((p) => seen(p)).length, mesh.surface).toBeGreaterThan(100);
  });
});

/** The least trunks of one ring that the unit's judged view must hold over the wall's top. */
const SEEN_AT_LEAST = 2;

describe('the misty jungle beyond the heart\'s wall, as the page draws it', () => {
  const file = `${relative(ROOT, folder).split(sep).join('/')}/${made.file}`;
  const mine = (list: ReturnType<typeof drawing.draw>) => list.filter((t) => 'part' in t && t.part === PART);
  const all = allStates(world.table);
  /** The states that stand in the heart's own room, read here from the table: the heart's, and the escape's whose room is the heart. */
  const within = all.filter((s) => (s.room ?? s.unit) === UNIT);
  const without = all.filter((s) => (s.room ?? s.unit) !== UNIT);
  const showcase = read('config/showcase.json') as { tools: { parts: { madeBy: Record<string, string[]> } } };
  /** The word of a row the lead has not looked at: the first state of the config's list. */
  const waits = Object.keys(showcase.tools.parts.madeBy)[0];

  it('is handed in by the row of the parts list that names its file, and by no list that does not', () => {
    expect(handedInBy()).toBe(made);
    expect(beyondOf(world, within[0].id).length).toBe(1);
    const row = rows.parts.find((r) => r.id === PART)!;
    expect(row).toBeDefined();
    expect(row.madeOf.files).toContain(file);
    expect(beyondOf(world, within[0].id, { parts: rows.parts.filter((r) => r.id !== PART) })).toEqual([]);
    expect(beyondOf(world, within[0].id, { parts: rows.parts.map((r) => (r.id === PART ? { ...r, madeOf: { ...r.madeOf, files: r.madeOf.files.filter((f) => !f.endsWith(made.file)) } } : r)) })).toEqual([]);
  });
  it('is drawn once in every state that stands in the heart\'s own room, as its made file, at the layout\'s origin, also where the temple is down: it stands outside the temple and does not go down with it', () => {
    // The room's states are the heart's own and those of the escape that run through it.
    expect(statesOf(world.table, sources, UNIT).every((s) => within.includes(s))).toBe(true);
    const escape = FAR_UNITS(sources).slice(-1)[0];
    expect(within.filter((s) => s.unit === escape).length).toBeGreaterThan(0);
    expect(within.every((s) => s.unit === UNIT || s.unit === escape)).toBe(true);
    for (const state of within) {
      expect(standsInTheHeart(world, state.id), state.id).toBe(true);
      const slot = slotAt(mechanism, world, sources.config.seed, state.id);
      for (const s of [slot, { ...slot, sink: { fromM: 0, downM: 3 } }]) {
        const drawn = mine(drawing.draw(s, 0, world));
        expect(drawn.length, state.id).toBe(1);
        expect(drawn[0], state.id).toEqual({ is: 'model', part: PART, unit: UNIT, standIn: readsStandIn(PART), file, pose: { p: [0, 0, 0], q: [0, 0, 0, 1] } });
      }
    }
    // No grey box stands for it anywhere.
    for (const state of all) expect(drawing.draw(slotAt(mechanism, world, sources.config.seed, state.id), 0, world).filter((t) => t.is === 'standin' && t.part === PART), state.id).toEqual([]);
    expect(drawing.draw(undefined, 0, world).filter((t) => t.is === 'standin' && t.part === PART)).toEqual([]);
  });
  it('is drawn in no other state, and not where no state is given: no view of another unit holds it (the gate, the flooded room, the side room, the escape\'s way out)', () => {
    expect(without.length).toBeGreaterThan(0);
    for (const unit of ['gate', 'flooded', 'sideroom']) expect(without.some((s) => s.unit === unit), unit).toBe(true);
    const escape = FAR_UNITS(sources).slice(-1)[0];
    expect(without.some((s) => s.unit === escape)).toBe(true);
    for (const state of without) {
      expect(standsInTheHeart(world, state.id), state.id).toBe(false);
      const slot = slotAt(mechanism, world, sources.config.seed, state.id);
      for (const s of [slot, { ...slot, sink: { fromM: 0, downM: 3 } }]) expect(mine(drawing.draw(s, 0, world)), state.id).toEqual([]);
    }
    expect(standsInTheHeart(world, undefined)).toBe(false);
    expect(standsInTheHeart(world, 'no state of the table')).toBe(false);
    expect(mine(drawing.draw(undefined, 0, world))).toEqual([]);
    expect(beyondOf(world, undefined)).toEqual([]);
  });
  it('carries the flag of a stand-in while its row of the parts list reads so, and not once the row reads built: the word is the config\'s first, and the row\'s word is the lead\'s', () => {
    expect(waits).toBe('stand-in');
    const row = rows.parts.find((r) => r.id === PART)!;
    expect(readsStandIn(PART)).toBe(row.state === waits);
    const flagOf = (state: string) => beyondOf(world, within[0].id, { parts: rows.parts.map((r) => (r.id === PART ? { ...r, state } : r)) }).map((t) => t.standIn);
    expect(flagOf(waits)).toEqual([true]);
    expect(flagOf('built')).toEqual([false]);
    expect(Object.keys(showcase.tools.parts.madeBy)).toContain('built');
  });
});
