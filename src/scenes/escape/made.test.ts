// The made things of the escape, the falling block and the flat boat (./made.ts; the lead's note n2500 of Dec 4, 2026, 2:38 PM MT, a first built pass):
// the table the config names is the one the code reads; every row of it is a file the drawer reads as it stands,
// its bytes the table's, its surfaces the look's; every file lies in its own thing's box of world/layout.json,
// within the share the config lets a stone stand proud or fall short; the page draws each handed-in file at every
// state of the table wherever the escape has its thing's grey box, moved as that box is moved from its place in
// the layout (into the roof's hole, along its fall, down with the room), and never both; the smaller set names
// the same things; and a made file whose row of parts.json does not name it is not handed in. The dressing (the
// torrents through the side walls of the hall: the table names it under `dressing`) is no thing of the layout and
// has no box there: it is held to its own rule, inside the area it names, off the walker's way out, drawn only
// once the escape has begun and lower with the temple. Nothing here judges how the stone or the water looks.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, relative, resolve, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { standInsOf, type BuiltModel, type DrawList } from '../../core/draw.ts';
import { areaOf, partOf } from '../area.ts';
import { boundsOf, slotAt, withSink } from '../logrun/blockout.ts';
import { goesDown, sinkingOf } from './sinking.ts';
import { drawing, greyDrawing } from './draw.ts';
import { ROOT, SEED, sources, world } from '../../../tests/scenes/checks.ts';
import { pointsOf, readGlb, type Glb } from '../../../tests/scenes/glb.ts';
import { bake, dressingOf, handedIn, handedInBy, madeOf, readsStandIn, type Made } from './made.ts';
import { begun, mechanism, UNIT, type EscapeSlot } from './system.ts';
import rows from './parts.json';
import { buildOf as performBuildOf } from '../../perform/numbers.ts';
import { perform } from '../../perform/take.ts';
import { makeWorld } from '../../walk/state.ts';
import { gatherSystems } from '../../walk/systems.ts';
import { SLOW_TEST_MS } from '../../walk/testworld.ts';
import { travellers } from './system.ts';
import { poseOf, thingsOf } from '../logrun/blockout.ts'; // where a thing's stand-in stands at rest: its solid's centre, or for water the middle of its surface (the deputy's note n3581 of Dec 9, 2026, 3:49 PM MT)
import { boatOf, lengthOf } from './system.ts'; // the boat's line and its length: the places of the boat at which the wave's hold is tried (the deputy's note n3605 of Dec 9, 2026, 4:56 PM MT)
import { boatFloor } from './system.ts';

interface Solid { name: string; kind: string; centre: number[]; size?: number[]; turn_y_deg?: number }
const json = <T>(...path: string[]): T => JSON.parse(readFileSync(resolve(ROOT, ...path), 'utf8')) as T;
const config = json<{ repo: { hostedFileMaxMb: number }; look: { file: string }; units: Record<string, { build: { stone: { models: string; files: Record<string, string>; proudM: number } } }> }>('config', 'showcase.json');
const stone = config.units[UNIT].build.stone;
const surfaces = json<{ surfaces: { byName: Record<string, unknown> } }>(config.look.file).surfaces.byName;
const solids = areaOf(sources, UNIT).solids as Solid[];
const solidOfPart = (part: string): Solid | undefined => solids.filter((solid) => partOf(UNIT, solid.name) === part)[0];
const modelsOf = (list: DrawList): BuiltModel[] => list.filter((t): t is BuiltModel => t.is === 'model');
/** What a file of code imports as its table, as a path from the root of the repo. */
const importedTable = (code: string): string[] => [...code.matchAll(/^import table from '([^']+)';$/gm)].map((m) => relative(ROOT, resolve(__dirname, m[1])).split(sep).join('/'));

/** Every point of a file as it stands there. */
const allPoints = (glb: Glb): number[][] => {
  const nodes = glb.json.nodes ?? [];
  const children = new Set(nodes.flatMap((node) => node.children ?? []));
  return nodes.flatMap((node, i) => (children.has(i) ? [] : pointsOf(glb, node.name ?? '')));
};
/**
 * The lowest and highest corner of a file's points in its thing's own square frame: each point turned back about
 * the thing's upright by what the layout turns the thing (src/core/draw.ts, turnAboutY), so that a turned box of
 * the layout is measured as the box it is.
 */
function squareBounds(points: number[][], solid: Solid | undefined): { min: number[]; max: number[] } {
  const t = -((solid?.turn_y_deg ?? 0) * Math.PI) / 180;
  const c = solid?.centre ?? [0, 0, 0];
  const min = [Infinity, Infinity, Infinity]; const max = [-Infinity, -Infinity, -Infinity];
  for (const p of points) {
    const [x, z] = [p[0] - c[0], p[2] - c[2]];
    const q = [c[0] + x * Math.cos(t) + z * Math.sin(t), p[1], c[2] - x * Math.sin(t) + z * Math.cos(t)];
    q.forEach((v, i) => { min[i] = Math.min(min[i], v); max[i] = Math.max(max[i], v); });
  }
  return { min, max };
}

/** The faults of one made file against its thing's box: how far its lowest and highest corner stand out of the box, over what the config lets a block stand proud. */
function boxFaults(row: Made, min: number[], max: number[], proudM: number): string[] {
  const solid = solidOfPart(row.part);
  if (!solid || !solid.size) return [`${row.part}: no box of the layout under this part id`];
  const out = [0, 1, 2].map((i) => Math.max((solid.centre[i] - solid.size![i] / 2) - min[i], max[i] - (solid.centre[i] + solid.size![i] / 2)));
  const faults = out.flatMap((v, i) => (v > proudM ? [`${row.part}: stands ${v} m out of its box on axis ${i}`] : []));
  // And it fills its box: no side of the box is left bare by more than the same share.
  const short = [0, 1, 2].map((i) => Math.max(min[i] - (solid.centre[i] - solid.size![i] / 2), (solid.centre[i] + solid.size![i] / 2) - max[i]));
  return [...faults, ...short.flatMap((v, i) => (v > proudM ? [`${row.part}: falls ${v} m short of its box on axis ${i}`] : []))];
}

/** True for a part of the dressing: a made file that is no thing of the layout. */
const isDressing = (part: string): boolean => bake.dressing.some((d) => d.part === part);

/**
 * The faults of the dressing's points: a point farther out of the area it names than the config lets a stone stand
 * proud, or one nearer the walker's way out, seen from above, than half his body is wide.
 */
function dressingFaults(points: number[][], room: { min: readonly number[]; max: readonly number[] }, way: number[][], bodyWidthM: number, proudM: number): string[] {
  const faults: string[] = [];
  const off = (p: number[]): number => Math.min(...way.slice(1).map((b, i) => {
    const a = way[i];
    const l2 = (b[0] - a[0]) ** 2 + (b[2] - a[2]) ** 2;
    const u = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[2] - a[2]) * (b[2] - a[2])) / l2));
    return Math.hypot(p[0] - (a[0] + u * (b[0] - a[0])), p[2] - (a[2] + u * (b[2] - a[2])));
  }));
  for (const p of points) {
    if ([0, 1, 2].some((i) => p[i] < room.min[i] - proudM || p[i] > room.max[i] + proudM)) { faults.push(`a point at ${p.join(', ')} lies outside its area`); break; }
  }
  for (const p of points) {
    if (off(p) < bodyWidthM / 2) { faults.push(`a point at ${p.join(', ')} lies ${off(p)} m from the walker's way out, inside his body's width`); break; }
  }
  return faults;
}

describe('the made things of the escape', () => {
  it('reads the table the config names (`units.escape.build.stone.models`), and a table read from another place is caught', () => {
    const code = readFileSync(resolve(__dirname, 'made.ts'), 'utf8');
    expect(importedTable(code)).toEqual([stone.models]);
    expect(importedTable(code.replace(/^import table from '[^']+';$/m, "import table from '../../../public/models/heart/stone/models.json';"))).not.toEqual([stone.models]);
    expect(bake.unit).toBe(UNIT);
    expect(bake.parts.length).toBeGreaterThan(0);
  });

  it('names for every row a binary glTF 2 beside the table, its bytes and its hash the table\'s, under the hosted size, wearing only surfaces the look holds; and a changed byte is caught', () => {
    const folder = dirname(stone.models);
    const parts = new Set<string>();
    for (const row of bake.parts) {
      expect(parts.has(row.part), `${row.part} twice`).toBe(false);
      parts.add(row.part);
      const path = resolve(ROOT, folder, row.file);
      expect(existsSync(path), row.file).toBe(true);
      const data = readFileSync(path);
      expect(data.length, row.file).toBe(row.bytes);
      expect(data.length, row.file).toBeLessThanOrEqual(config.repo.hostedFileMaxMb * 1024 * 1024);
      expect(createHash('sha256').update(data).digest('hex'), row.file).toBe(row.sha256);
      const glb = readGlb(path);
      expect(glb.magic, row.file).toBe('glTF');
      expect(glb.version, row.file).toBe(2);
      expect(glb.json.extensionsRequired ?? [], row.file).toEqual([]);
      expect((glb.json.materials ?? []).map((m) => m.name).sort(), row.file).toEqual([...row.materials].sort());
      expect(row.materials.filter((name) => !(name in surfaces)), row.file).toEqual([]);
      expect(row.materials.length, row.file).toBeGreaterThan(0);
    }
    // Red on a broken copy: one byte of a file changed is not the table's hash.
    const first = bake.parts[0];
    const broken = Buffer.from(readFileSync(resolve(ROOT, folder, first.file)));
    broken[broken.length - 1] ^= 1;
    expect(createHash('sha256').update(broken).digest('hex')).not.toBe(first.sha256);
  });

  it('lays every file in its own thing\'s box of the layout, no farther out of it and no shorter of it than the config lets a stone stand proud; a file moved, one that does not fill its box, or one under the id of no thing is caught', () => {
    const folder = dirname(stone.models);
    expect(stone.proudM).toBeGreaterThan(0);
    const bounds = new Map(bake.parts.map((row) => [row.part, squareBounds(allPoints(readGlb(resolve(ROOT, folder, row.file))), solidOfPart(row.part))]));
    // The dressing is no thing of the layout and has no box of its own there: it is held by its own test below.
    const things = bake.parts.filter((row) => !isDressing(row.part));
    expect(things.length).toBe(bake.parts.length - bake.dressing.length);
    for (const row of things) {
      const b = bounds.get(row.part)!;
      expect(boxFaults(row, b.min, b.max, stone.proudM), row.part).toEqual([]);
    }
    // Red on broken copies: the file a metre to one side; a part id of no thing.
    const a = things[0];
    const b = bounds.get(a.part)!;
    expect(boxFaults(a, b.min.map((v, i) => v + (i === 0 ? 1 : 0)), b.max.map((v, i) => v + (i === 0 ? 1 : 0)), stone.proudM)).not.toEqual([]);
    // The file half as high as its box (a stone that does not fill its thing).
    expect(boxFaults(a, b.min, b.max.map((v, i) => (i === 1 ? (v + b.min[i]) / 2 : v)), stone.proudM)).not.toEqual([]);
    expect(boxFaults({ ...a, part: `${a.part}-of-no-thing` }, b.min, b.max, stone.proudM)).not.toEqual([]);
  });

  const sinking = sinkingOf(world);
  /** The slots the drawing is tried at: every state of the table, and in each the blocks before their fall, half way down, down, and down with the temple settled. */
  const slots = (): EscapeSlot[] => world.table.areas.flatMap((area) => area.states).flatMap((state) => {
    const slot = slotAt(mechanism, world, SEED, state.id);
    const down = withSink({ ...slot, fallen: slot.fell.map(() => 1) }, { fromM: sinking.fromM, downM: sinking.settledM });
    return [slot, ...[0, 0.5, 1].map((share) => ({ ...slot, fallen: slot.fell.map(() => share) })), down];
  });
  /**
   * What is wrong with where a drawing of the escape has the made files: wherever the escape as stand-ins has a
   * thing's grey box, the thing's file once, moved by what the box is moved from its place in the layout, and no
   * grey box of it; where it has none, no file.
   */
  function placedFaults(draw: (slot: EscapeSlot) => DrawList): string[] {
    const faults: string[] = [];
    let [moved, held, sunk] = [0, 0, 0];
    for (const slot of slots()) {
      const [grey, list] = [standInsOf(greyDrawing(slot, world)), draw(slot)];
      for (const row of handedIn.filter((r) => !isDressing(r.part))) {
        const centre = poseOf(thingsOf(sources, UNIT).find((thing) => thing.part === row.part)!.solid).p;
        const boxes = grey.filter((s) => s.part === row.part);
        const files = modelsOf(list).filter((m) => m.part === row.part);
        if (standInsOf(list).some((s) => s.part === row.part)) faults.push(`${slot.at}: ${row.part} is drawn as a grey box`);
        if (files.length !== boxes.length) { faults.push(`${slot.at}: ${files.length} files of ${row.part} drawn where the escape has ${boxes.length} of it`); continue; }
        if (boxes.length === 0) held += 1;
        if (boxes.length > 0 && (slot.sink?.downM ?? 0) > 0 && boxes.some((box) => standInsOf(greyDrawing(withSink(slot, undefined), world)).some((u) => u.part === box.part && u.pose.p[1] - box.pose.p[1] === slot.sink!.downM))) sunk += 1;
        boxes.forEach((box, i) => {
          const by = box.pose.p.map((v, k) => v - centre[k]);
          if (by.some((v) => v !== 0)) moved += 1;
          if (files[i].pose.p.some((v, k) => Math.abs(v - by[k]) > 1e-12) || files[i].pose.q.some((v, k) => v !== [0, 0, 0, 1][k])) faults.push(`${slot.at}: ${row.part} is drawn moved by ${files[i].pose.p.join(' ')}, and the escape has it moved by ${by.join(' ')}`);
          if (files[i].file !== madeOf(sources, row.part)!.file || files[i].unit !== UNIT || files[i].standIn !== readsStandIn(row.part)) faults.push(`${slot.at}: ${row.part} is not drawn as its handed-in file`);
        });
      }
    }
    if (moved === 0) faults.push('no state has a made thing moved from its place in the layout: the move is not tried');
    if (sunk === 0) faults.push('no state has a made thing down with its room: the going down is not tried');
    if (held === 0) faults.push('no state has a made thing out of the scene: the holding back is not tried');
    return faults;
  }

  it('is drawn at every state of the table wherever the escape has its thing, once, moved as the thing is moved (in the roof\'s hole, falling, on the floor, down with the room), and no grey box of that thing beside it; a made file whose row of parts.json does not name it is not handed in', () => {
    expect(handedIn.length).toBe(bake.parts.length);
    expect(placedFaults((slot) => drawing.draw(slot, 0, world))).toEqual([]);
    expect(madeOf(sources, `${handedIn[0].part}-of-no-thing`)).toBeUndefined();
    expect(madeOf(sources, handedIn[0].part)?.pose).toEqual({ p: [0, 0, 0], q: [0, 0, 0, 1] });
    expect(madeOf(sources, handedIn[0].part, [1, -2, 3])?.pose.p).toEqual([1, -2, 3]);
    for (const row of handedIn) expect(existsSync(resolve(ROOT, madeOf(sources, row.part)!.file)), row.file).toBe(true);
    // Red on broken copies: the file left at its place in the layout however the thing has moved; the grey box left in its place; the file drawn beside its grey box; the file drawn in every state.
    const atRest = (slot: EscapeSlot): DrawList => drawing.draw(slot, 0, world).map((t) => (t.is === 'model' ? madeOf(sources, t.part) ?? t : t));
    expect(placedFaults(atRest)).not.toEqual([]);
    expect(placedFaults((slot) => greyDrawing(slot, world))).not.toEqual([]);
    expect(placedFaults((slot) => [...drawing.draw(slot, 0, world), ...greyDrawing(slot, world)])).not.toEqual([]);
    const always = (slot: EscapeSlot): DrawList => { const list = drawing.draw(slot, 0, world); return modelsOf(list).length > 0 ? list : [...list, ...handedIn.map((row) => madeOf(sources, row.part)!)]; };
    expect(placedFaults(always)).not.toEqual([]);
    // Red on a broken copy: a row that no longer names the made file hands nothing in for its part, and the others stay.
    const first = handedIn[0];
    const without = { parts: rows.parts.map((row) => (row.id === first.part ? { ...row, madeOf: { ...row.madeOf, files: row.madeOf.files.filter((f) => !f.endsWith(`/${first.file}`)) } } : row)) };
    expect(handedInBy(without).map((row) => row.part)).toEqual(handedIn.filter((row) => row.part !== first.part).map((row) => row.part));
    expect(handedInBy({ parts: [] })).toEqual([]);
  });

  it('holds the dressing (the torrents through the side walls of the hall) to its own rule: no thing of the layout, its box the table\'s and inside the area it names, off the walker\'s way out, drawn only once the escape has begun, once, as its handed-in file, lower by what the temple is down, and never as a grey box; a point on the way or outside the area, a file drawn before the escape, one left out and one left up are caught', () => {
    const folder = dirname(stone.models);
    const walk = json<{ walk: { bodyWidthM: number } }>('config', 'showcase.json').walk;
    const way = (areaOf(sources, UNIT).path as { p: number[] }[]).map((q) => q.p);
    expect(bake.dressing.length).toBeGreaterThan(0);
    for (const d of bake.dressing) {
      expect(solidOfPart(d.part), d.part).toBeUndefined();
      const row = handedIn.find((r) => r.part === d.part);
      expect(row, d.part).toBeDefined();
      const points = allPoints(readGlb(resolve(ROOT, folder, row!.file)));
      const b = squareBounds(points, undefined);
      [0, 1, 2].forEach((i) => { expect(Math.abs(b.min[i] - d.min[i]), `${d.part} min ${i}`).toBeLessThan(1e-3); expect(Math.abs(b.max[i] - d.max[i]), `${d.part} max ${i}`).toBeLessThan(1e-3); });
      const room = boundsOf(sources.layout.areas.find((a) => a.id === d.area)!);
      expect(dressingFaults(points, room, way, walk.bodyWidthM, stone.proudM), d.part).toEqual([]);
      // Red on broken copies: a point on the walker's way through that area; a point a metre outside the area.
      const on = way.find((p) => p[0] >= room.min[0] && p[0] <= room.max[0] && p[2] >= room.min[2] && p[2] <= room.max[2])!;
      expect(dressingFaults([...points, [on[0], on[1] + 1, on[2]]], room, way, walk.bodyWidthM, stone.proudM)).not.toEqual([]);
      expect(dressingFaults([...points, [room.max[0] + stone.proudM + 1, room.min[1] + 1, room.min[2] + 1]], room, way, walk.bodyWidthM, stone.proudM)).not.toEqual([]);
    }
    /** What is wrong with where a drawing has the dressing: in every state of the escape its file once, lower by what the temple is down; in every other state nothing of it; never a grey box. */
    function drawnFaults(draw: (slot: EscapeSlot) => DrawList): string[] {
      const faults: string[] = [];
      let [shown, held, sunk] = [0, 0, 0];
      const down = goesDown(world);
      for (const slot of slots()) {
        const list = draw(slot);
        for (const d of bake.dressing) {
          const files = modelsOf(list).filter((m) => m.part === d.part);
          if (standInsOf(list).some((s) => s.part === d.part)) faults.push(`${slot.at}: ${d.part} is drawn as a grey box`);
          const want = begun(slot, world) ? 1 : 0;
          if (files.length !== want) { faults.push(`${slot.at}: ${files.length} files of ${d.part} drawn where the escape has ${want} of it`); continue; }
          if (want === 0) { held += 1; continue; }
          shown += 1;
          const m = down(d.min.map((v, i) => (v + d.max[i]) / 2)) ? slot.sink?.downM ?? 0 : 0;
          if (m > 0) sunk += 1;
          if (files[0].pose.p.some((v, k) => Math.abs(v - [0, -m, 0][k]) > 1e-12) || files[0].pose.q.some((v, k) => v !== [0, 0, 0, 1][k])) faults.push(`${slot.at}: ${d.part} is drawn moved by ${files[0].pose.p.join(' ')}, and the temple is ${m} m down`);
          if (files[0].file !== madeOf(sources, d.part)!.file || files[0].unit !== UNIT || files[0].standIn !== readsStandIn(d.part)) faults.push(`${slot.at}: ${d.part} is not drawn as its handed-in file`);
        }
      }
      if (shown === 0) faults.push('no state has the dressing in the scene: the drawing is not tried');
      if (held === 0) faults.push('no state has the dressing out of the scene: the holding back is not tried');
      if (sunk === 0) faults.push('no state has the dressing down with its room: the going down is not tried');
      return faults;
    }
    expect(drawnFaults((slot) => drawing.draw(slot, 0, world))).toEqual([]);
    expect(dressingOf(sources, 1).map((m) => m.pose.p)).toEqual(bake.dressing.map(() => [0, -1, 0]));
    // Red on broken copies: the dressing drawn in every state; left out; left up where the temple has gone down.
    const always = (slot: EscapeSlot): DrawList => { const list = drawing.draw(slot, 0, world); return modelsOf(list).some((m) => isDressing(m.part)) ? list : [...list, ...dressingOf(sources)]; };
    expect(drawnFaults(always)).not.toEqual([]);
    expect(drawnFaults((slot) => drawing.draw(slot, 0, world).filter((t) => !(t.is === 'model' && isDressing(t.part))))).not.toEqual([]);
    expect(drawnFaults((slot) => drawing.draw(slot, 0, world).map((t) => (t.is === 'model' && isDressing(t.part) ? madeOf(sources, t.part)! : t)))).not.toEqual([]);
  });

  it('names in each smaller set the same things under the same file names, each a file beside its table and no heavier than the full set\'s; a set that lacks a thing is caught', () => {
    const full = bake.parts.map((row) => `${row.part} ${row.file}`).sort();
    expect(Object.keys(stone.files).length).toBeGreaterThan(0);
    for (const [tier, path] of Object.entries(stone.files)) {
      const small = json<{ unit: string; parts: Made[]; triangles: number }>(path);
      expect(small.unit, tier).toBe(UNIT);
      expect(small.parts.map((row) => `${row.part} ${row.file}`).sort(), tier).toEqual(full);
      expect(small.parts.slice(1).map((row) => `${row.part} ${row.file}`).sort(), tier).not.toEqual(full);
      expect(small.triangles, tier).toBeLessThanOrEqual(bake.triangles);
      for (const row of small.parts) {
        const file = resolve(ROOT, dirname(path), row.file);
        expect(existsSync(file), `${tier}: ${row.file}`).toBe(true);
        expect(statSync(file).size, `${tier}: ${row.file}`).toBe(row.bytes);
      }
      for (const m of handedIn.map((row) => madeOf(sources, row.part)!)) expect(m.files?.[tier], `${tier}: ${m.part}`).toBe(`${dirname(path)}/${m.file.slice(m.file.lastIndexOf('/') + 1)}`);
    }
  });

  // The wave as its made file (the deputy's note n3567 of Dec 9, 2026, 3:17 PM MT, point 3: "A row whose state has no
  // model does not read built: your test holds that the wave's file is handed in and no stand-in of it is drawn at
  // any tick of the kept take where it shows"). The take is the performer's whole take, played here once in the site
  // as built: the take whose count and sum the repo keeps and `npm run determinism` holds. The wave shows at a tick
  // where the escape as stand-ins has the wave's grey box in the scene. Each drawing is asked at the tick itself.
  it('hands in the wave\'s file, in the full set and in each smaller set, and at every tick of the performer\'s whole take where the wave is in the scene draws it once, as that file, and no stand-in of it; a drawing that keeps the grey box, one that draws it beside the file, one that leaves the wave out, a row that does not name the file and a take in which the wave never shows are caught', () => {
    const waves = travellers(world).filter((t) => t.inRoom < 0).map((t) => t.thing.part);
    expect(waves.length).toBe(1);
    const wave = waves[0];
    const row = handedIn.find((r) => r.part === wave);
    expect(row, wave).toBeDefined();
    expect(existsSync(resolve(ROOT, dirname(stone.models), row!.file)), row!.file).toBe(true);
    for (const [tier, path] of Object.entries(stone.files)) expect(existsSync(resolve(ROOT, dirname(path), row!.file)), `${tier}: ${row!.file}`).toBe(true);
    const built = makeWorld(sources, gatherSystems());
    /** What is wrong with how one tick's drawing has the wave: its file once, as the handed-in file, and no stand-in of it. */
    const tickFaults = (list: DrawList, tick: number): string[] => {
      const out: string[] = [];
      const files = modelsOf(list).filter((m) => m.part === wave);
      if (standInsOf(list).some((s) => s.part === wave)) out.push(`tick ${tick}: the wave is drawn as a stand-in`);
      if (files.length !== 1) out.push(`tick ${tick}: ${files.length} files of the wave are drawn`);
      else if (files[0].file !== madeOf(sources, wave)!.file || files[0].unit !== UNIT || files[0].standIn !== false) out.push(`tick ${tick}: the wave is not drawn as its handed-in file`);
      return out;
    };
    // The page's own drawing, and the broken copies: the grey box kept; the grey box beside the file; the wave left out.
    const drawings: Record<string, (slot: EscapeSlot, tick: number) => DrawList> = {
      own: (slot, tick) => drawing.draw(slot, tick, built),
      grey: (slot) => greyDrawing(slot, built),
      beside: (slot, tick) => [...drawing.draw(slot, tick, built), ...greyDrawing(slot, built)],
      leftOut: (slot, tick) => drawing.draw(slot, tick, built).filter((t) => !(t.is === 'model' && t.part === wave)),
    };
    const faults: Record<string, string[]> = Object.fromEntries(Object.keys(drawings).map((name) => [name, []]));
    let [ticks, shown] = [0, 0];
    perform(built, performBuildOf(built).wholeTake, SEED, (_was, _inputs, state) => {
      ticks += 1;
      const slot = state.slots[UNIT] as EscapeSlot | undefined;
      if (!slot || !standInsOf(greyDrawing(slot, built)).some((s) => s.part === wave)) return;
      shown += 1;
      for (const [name, draw] of Object.entries(drawings)) faults[name].push(...tickFaults(draw(slot, state.tick), state.tick));
    });
    // The wave shows in the take, and not at every tick of it: before the boat leaves the flight it is not in the scene.
    expect(shown).toBeGreaterThan(0);
    expect(shown).toBeLessThan(ticks);
    expect(faults.own).toEqual([]);
    expect(faults.grey.length).toBeGreaterThanOrEqual(shown);
    expect(faults.beside.length).toBeGreaterThanOrEqual(shown);
    expect(faults.leftOut.length).toBe(shown);
    // Red on a broken copy: a row that no longer names the wave's file hands nothing in for the wave.
    const without = { parts: rows.parts.map((r) => (r.id === wave ? { ...r, madeOf: { ...r.madeOf, files: r.madeOf.files.filter((f) => !f.endsWith(`/${row!.file}`)) } } : r)) };
    expect(handedInBy(without).some((r) => r.part === wave)).toBe(false);
    expect(handedInBy(rows).some((r) => r.part === wave)).toBe(true);
  }, SLOW_TEST_MS);

  // The wave's file beside the blocks and the boat (the lead's word in the deputy's note n3605 of Dec 9, 2026, 4:56 PM MT:
  // "Far owes, in its next commit, a test that holds (a) for good"; term (a): "with the wave drawn, the blocks and the
  // boat stand equal to the state without it"). The state without it is the drawing as it was before the wave had a
  // file: every made thing moved by what its grey box is moved from its solid's centre in world/layout.json, read here
  // from the layout itself. Since the wave has a file, a made thing's move is reckoned from where its stand-in stands
  // at rest (./draw.ts): for water the middle of its surface, for every other thing its solid's centre. So the wave's
  // file stands lower than the old reckoning had it, by half the wave's height, and no other file moves by anything.
  // Tried at every state of the table, in each the blocks before their fall, half way, down, and down with the temple
  // settled, and in each of those at nine places of the boat on its line, at its metre 10.5 and at a third of its line.
  it('with the wave\'s file drawn the made files of the blocks and the boat stand, at every state, at every stage of the fall and at every place of the boat, exactly where they stood before the wave had a file, and the wave alone stands otherwise; a drawing that moves them as the wave is moved, one that leaves one of them out and a try in which the wave is never drawn beside them are caught', () => {
    const waves = travellers(world).filter((t) => t.inRoom < 0).map((t) => t.thing.part);
    expect(waves.length).toBe(1);
    const wave = waves[0];
    expect(handedIn.some((r) => r.part === wave), wave).toBe(true);
    const others = handedIn.filter((r) => !isDressing(r.part) && r.part !== wave).map((r) => r.part);
    expect(others).toContain(boatOf(sources).part);
    expect(others.some((part) => travellers(world).some((t) => t.inRoom >= 0 && t.thing.part === part))).toBe(true);
    // Where each thing's stand-in stands at rest: for the blocks and the boat the layout's own centre, to the last digit; for the wave straight above its centre.
    const restOf = (part: string): number[] => poseOf(thingsOf(sources, UNIT).find((thing) => thing.part === part)!.solid).p;
    for (const part of others) expect(restOf(part), part).toEqual(solidOfPart(part)!.centre);
    const lift = restOf(wave).map((v, k) => v - solidOfPart(wave)!.centre[k]);
    expect(lift[0]).toBe(0);
    expect(lift[1]).toBeGreaterThan(0);
    expect(lift[2]).toBe(0);
    const length = lengthOf(boatOf(sources).line);
    const places = [...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (length * i) / 8), 10.5, length / 3];
    /** The drawing without the wave's file, as the page drew before the wave had one: each other handed-in thing as its file, moved by what its grey box is moved from its solid's centre in the layout; the wave a grey box. */
    const before = (slot: EscapeSlot): DrawList => greyDrawing(slot, world).map((thing) => {
      if (thing.is !== 'standin' || !others.includes(thing.part)) return thing;
      const centre = solidOfPart(thing.part)!.centre;
      return madeOf(sources, thing.part, thing.pose.p.map((v, k) => v - centre[k]))!;
    });
    let [tried, beside] = [0, 0];
    /** What is wrong with how a drawing has the blocks and the boat, held against the drawing without the wave's file: as many files of each, the same file, at the same place and turn to the last digit. */
    function heldFaults(draw: (slot: EscapeSlot) => DrawList, count = false): string[] {
      const faults: string[] = [];
      for (const each of slots()) for (const boatM of places) {
        const slot: EscapeSlot = { ...each, boatM };
        const [was, now] = [modelsOf(before(slot)), modelsOf(draw(slot))];
        if (count) tried += 1;
        if (count && now.some((m) => m.part === wave) && others.every((part) => now.some((m) => m.part === part))) beside += 1;
        for (const part of others) {
          const [a, b] = [was.filter((m) => m.part === part), now.filter((m) => m.part === part)];
          if (a.length !== b.length) { faults.push(`${slot.at}, the boat at ${boatM} m: ${b.length} files of ${part} are drawn where ${a.length} stood without the wave's file`); continue; }
          a.forEach((m, i) => {
            if (m.file !== b[i].file || m.pose.p.some((v, k) => v !== b[i].pose.p[k]) || m.pose.q.some((v, k) => v !== b[i].pose.q[k])) faults.push(`${slot.at}, the boat at ${boatM} m: ${part} stands at ${b[i].pose.p.join(' ')}, and without the wave's file it stood at ${m.pose.p.join(' ')}`);
          });
        }
      }
      return faults;
    }
    expect(heldFaults((slot) => drawing.draw(slot, 0, world), true)).toEqual([]);
    // The try is not an empty one: every state, stage and place is drawn, and at some of them the wave's file is drawn with every one of the others beside it.
    expect(tried).toBe(slots().length * places.length);
    expect(beside).toBeGreaterThan(0);
    // The wave alone stands otherwise: wherever the escape has its grey box its file is drawn, lower than the box's move from the solid's centre by the lift, and nowhere else.
    let lower = 0;
    for (const each of slots()) for (const boatM of places) {
      const slot: EscapeSlot = { ...each, boatM };
      const box = standInsOf(greyDrawing(slot, world)).find((s) => s.part === wave);
      const file = modelsOf(drawing.draw(slot, 0, world)).find((m) => m.part === wave);
      expect(file === undefined, `${slot.at}, the boat at ${boatM} m`).toBe(box === undefined);
      if (!box || !file) continue;
      const centre = solidOfPart(wave)!.centre;
      expect(file.pose.p.every((v, k) => Math.abs(v - (box.pose.p[k] - centre[k] - lift[k])) <= 1e-12), `${slot.at}, the boat at ${boatM} m: the wave stands at ${file.pose.p.join(' ')}`).toBe(true);
      lower += 1;
    }
    expect(lower).toBe(beside);
    // Red on broken copies: the blocks and the boat moved as the wave is moved (lower by its lift); one of them left out.
    const moved = (slot: EscapeSlot): DrawList => drawing.draw(slot, 0, world).map((t) => (t.is === 'model' && others.includes(t.part) ? { ...t, pose: { ...t.pose, p: [t.pose.p[0] - lift[0], t.pose.p[1] - lift[1], t.pose.p[2] - lift[2]] } } : t));
    expect(heldFaults(moved).length).toBeGreaterThanOrEqual(beside * others.length);
    const leftOut = (slot: EscapeSlot): DrawList => drawing.draw(slot, 0, world).filter((t) => !(t.is === 'model' && t.part === others[0]));
    expect(heldFaults(leftOut).length).toBeGreaterThan(0);
    expect(heldFaults(before)).toEqual([]);
  });
  it('gives a handed-in file the flag of a stand-in exactly where its row reads stand-in (the torrents), and calls a flag that does not match its row a fault, both ways: a file that carries the flag while its row reads built, and one that carries none while its row reads stand-in', () => {
    const parts = json<{ tools: { parts: { madeBy: Record<string, string[]>; scriptMade: string } } }>('config', 'showcase.json').tools.parts;
    const waits = Object.keys(parts.madeBy)[0];
    const built = Object.keys(parts.madeBy).find((state) => parts.madeBy[state].includes(parts.scriptMade))!;
    const stateOf = (part: string): string | undefined => rows.parts.find((row) => row.id === part)?.state;
    const waiting = handedIn.filter((row) => stateOf(row.part) === waits).map((row) => row.part);
    const plain = handedIn.find((row) => stateOf(row.part) === built && !isDressing(row.part))!;
    expect(waiting.length).toBeGreaterThan(0);
    expect(plain).toBeDefined();
    // The word is read from the list handed in, and it is the config's first state. Broken copies: a row that reads
    // stand-in turned to built loses the flag, a built row turned round gains it, and a part with no row has none.
    for (const row of handedIn) {
      expect(madeOf(sources, row.part)!.standIn, row.part).toBe(stateOf(row.part) === waits);
      expect(readsStandIn(row.part), row.part).toBe(stateOf(row.part) === waits);
      expect(readsStandIn(row.part, { parts: rows.parts.map((r) => (r.id === row.part ? { ...r, state: stateOf(row.part) === waits ? built : waits } : r)) }), row.part).toBe(stateOf(row.part) !== waits);
    }
    expect(readsStandIn(`${handedIn[0].part}-never-made`)).toBe(false);
    /** The parts whose drawn file's flag is not its row's word, over every state of the table: the rule that the two checks above hold the drawn files to. */
    const flagFaults = (turn: (m: BuiltModel) => BuiltModel): string[] =>
      [...new Set(slots().flatMap((slot) => modelsOf(drawing.draw(slot, 0, world)).map(turn).filter((m) => m.standIn !== (stateOf(m.part) === waits)).map((m) => m.part)))].sort();
    // As the page draws them each flag is its row's word, at every state.
    expect(flagFaults((m) => m)).toEqual([]);
    // A file of a built row that carries the flag; a file of a row that reads stand-in that carries none.
    expect(flagFaults((m) => (m.part === plain.part ? { ...m, standIn: true } : m))).toEqual([plain.part]);
    expect(flagFaults((m) => (m.part === waiting[0] ? { ...m, standIn: false } : m))).toEqual([waiting[0]]);
    // The check of the placed files itself finds the first of the two.
    expect(placedFaults((slot) => drawing.draw(slot, 0, world).map((t) => (t.is === 'model' && t.part === plain.part ? { ...t, standIn: true } : t))).some((f) => f.endsWith(`${plain.part} is not drawn as its handed-in file`))).toBe(true);
  });

  it('gives only the escape boat a fallback at its current deck, waiting and moving', () => {
    const boat = boatOf(sources);
    const states = slots();
    const before = states.find(slot => !begun(slot, world));
    const after = states.find(slot => begun(slot, world));
    if (!before || !after) throw new Error('Expected both sides of the boat handoff');
    for (const slot of [before, { ...after, boatM: 0 }, { ...after, boatM: lengthOf(boat.line) / 2 }]) {
      const list = drawing.draw(slot, 0, world);
      const models = modelsOf(list);
      expect(standInsOf(list).some(s => s.part === boat.part)).toBe(false);
      expect(models.filter(m => m.part !== boat.part && m.failedStandIn !== undefined)).toEqual([]);
      const boats = models.filter(m => m.part === boat.part);
      expect(boats).toHaveLength(slot === before ? 0 : 1);
      if (slot === before) continue;
      const model = boats[0]!;
      const { shape } = boatFloor(slot, sources);
      if (shape.kind !== 'box') throw new Error('Expected a box for the escape deck');
      expect(shape.turnYDeg).toBe(0);
      expect(model.unit).toBe(UNIT);
      expect(model.piece).toBeUndefined();
      expect(model.failedStandIn).toEqual({
        is: 'standin', standIn: true, unit: model.unit, part: model.part,
        shape: { kind: 'box', size: shape.size },
        pose: { p: shape.centre, q: [0, 0, 0, 1] },
      });
    }
  });
});
