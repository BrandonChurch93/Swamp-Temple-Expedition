import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Group } from 'three';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { builtWaterOf, faultsOf, NO_TURN, standInsOf, type BuiltModel, type PlanPoint, type StandIn, type StandInShape, type WaterMark } from '../../src/core/draw.ts';
import type { LookHook } from '../../src/core/look-hook.ts';
import type { LookWithout } from '../../src/core/look-hook.ts';
import type { ModelsDrawer } from '../../src/core/models.ts';
import { colourOfName, modelTintOf, STANDIN_VIEWS, StandInWorld, trianglesOf, type StandInNumbers, type WorldPicture } from '../../src/core/standins.ts';
import { SMALL_COLLIDERS, SMALL_FLOOR, SMALL_PATH, smallWorld, UNREAD_WORLD } from './small-world/small-world.ts';
import type { Particles } from '../../src/core/draw.ts';
import { PARTICLE_NUMBERS, countOf, particlesAt } from '../../src/core/particles.ts';
import { PARTICLE_TRIANGLE_NUMBERS, particleTriangles, particlesTintOf, roomOfSource } from '../../src/core/standins.ts';

const ROOT = resolve(__dirname, '..', '..');
// The whole config, read by the test: the numbers of the drawer are the config's.
const config = readRawConfig(ROOT) as {
  units: Record<string, unknown>;
  formats: { captureFovDegrees: number };
  walk: { eyeHeightM: number; bodyWidthM: number };
  messages: { readDistanceM: number };
  engine: Record<string, number>;
};
const unit = Object.keys(config.units)[0];
const e = config.engine;
const numbers: StandInNumbers = {
  fovWidthDegrees: config.formats.captureFovDegrees, nearM: e.cameraNearM, farM: e.cameraFarM,
  greyMiddle01: e.standInGreyMiddle01, greyUp01: e.standInGreyUp01, greyRight01: e.standInGreyRight01, greyBack01: e.standInGreyBack01,
  greyWater01: e.standInGreyWater01, rigGreyShare01: e.standInRigGreyShare01, roundSides: e.standInRoundSidesCount,
};
const SIDES = e.standInRoundSidesCount;

/** The triangles of a shape with, for each, its middle, its normal and its area. */
function faces(shape: StandInShape) {
  const t = trianglesOf(shape, SIDES);
  const out: { mid: number[]; n: number[]; area: number }[] = [];
  for (let i = 0; i < t.length; i += 9) {
    const [a, b, c] = [t.subarray(i, i + 3), t.subarray(i + 3, i + 6), t.subarray(i + 6, i + 9)];
    const [u, v] = [[b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const length = Math.hypot(n[0], n[1], n[2]);
    out.push({ mid: [0, 1, 2].map((k) => (a[k] + b[k] + c[k]) / 3), n: n.map((x) => x / length), area: length / 2 });
  }
  return out;
}
function bounds(shape: StandInShape) {
  const t = trianglesOf(shape, SIDES);
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < t.length; i += 1) {
    min[i % 3] = Math.min(min[i % 3], t[i]);
    max[i % 3] = Math.max(max[i % 3], t[i]);
  }
  return { min, max };
}
const close = (got: number[], want: number[]) => got.forEach((g, i) => expect(g).toBeCloseTo(want[i], 5));
const picture = (tick: number, taken = false): WorldPicture => ({
  things: smallWorld(unit).draw({ swingTicks: 240, taken }, tick, UNREAD_WORLD),
  eyes: { p: [0, config.walk.eyeHeightM, 0], q: NO_TURN },
  colliders: SMALL_COLLIDERS,
  walker: { feet: [0, 0, 0], headY: config.walk.eyeHeightM, widthM: config.walk.bodyWidthM },
  path: [SMALL_PATH],
  floor: [{ outline: SMALL_FLOOR, y: 0 }],
  readDistanceM: config.messages.readDistanceM,
});

describe('the shapes of a stand-in, as triangles in metres', () => {
  it('a box has its sizes, twelve triangles, and every face looks out', () => {
    const shape: StandInShape = { kind: 'box', size: [2, 0.5, 3] };
    const b = bounds(shape);
    close(b.min, [-1, -0.25, -1.5]);
    close(b.max, [1, 0.25, 1.5]);
    const f = faces(shape);
    expect(f.length).toBe(12);
    for (const face of f) expect(face.n[0] * face.mid[0] + face.n[1] * face.mid[1] + face.n[2] * face.mid[2]).toBeGreaterThan(0);
    expect(f.reduce((s, x) => s + x.area, 0)).toBeCloseTo(2 * (2 * 0.5 + 2 * 3 + 0.5 * 3), 5);
  });

  it('a cylinder has its sizes about each of the three axes, and every face looks out', () => {
    for (const axis of ['x', 'y', 'z'] as const) {
      const shape: StandInShape = { kind: 'cylinder', size: [3, 18.2, 2.5], axis };
      const b = bounds(shape);
      // The extent along the axis is exact; across it a round of flat sides reaches the full width where a corner lies on the axis.
      const k = 'xyz'.indexOf(axis);
      expect(b.max[k]).toBeCloseTo([3, 18.2, 2.5][k] / 2, 5);
      expect(b.min[k]).toBeCloseTo(-[3, 18.2, 2.5][k] / 2, 5);
      [0, 1, 2].filter((i) => i !== k).forEach((i) => {
        expect(b.max[i]).toBeLessThanOrEqual([3, 18.2, 2.5][i] / 2 + 1e-6);
        expect(b.max[i]).toBeGreaterThan(([3, 18.2, 2.5][i] / 2) * 0.99);
      });
      const f = faces(shape);
      expect(f.length).toBe(4 * SIDES);
      for (const face of f) expect(face.n[0] * face.mid[0] + face.n[1] * face.mid[1] + face.n[2] * face.mid[2]).toBeGreaterThan(0);
    }
  });

  it('a floor from an outline has its top at its height, its body below, and the area of its outline, whichever way the outline runs', () => {
    const ell: PlanPoint[] = [[0, 0], [4, 0], [4, 2], [2, 2], [2, 6], [0, 6]];
    for (const outline of [ell, [...ell].reverse()]) {
      const shape: StandInShape = { kind: 'floor', outline, thicknessM: 0.3 };
      const b = bounds(shape);
      close(b.min, [0, -0.3, 0]);
      close(b.max, [4, 0, 6]);
      const f = faces(shape);
      const top = f.filter((x) => x.n[1] > 0.99);
      const bottom = f.filter((x) => x.n[1] < -0.99);
      expect(top.every((x) => Math.abs(x.mid[1]) < 1e-6)).toBe(true);
      expect(bottom.every((x) => Math.abs(x.mid[1] + 0.3) < 1e-6)).toBe(true);
      expect(top.reduce((s, x) => s + x.area, 0)).toBeCloseTo(16, 5);
      expect(bottom.reduce((s, x) => s + x.area, 0)).toBeCloseTo(16, 5);
      expect(f.length - top.length - bottom.length).toBe(2 * outline.length);
    }
  });

  it('a wall from an outline stands from its height up, as thick as it says, and fills its corner', () => {
    const shape: StandInShape = { kind: 'wall', outline: [[-4, 2], [-4, -10], [4, -10]], heightM: 3, thicknessM: 0.4, closed: false };
    const b = bounds(shape);
    close(b.min, [-4.2, 0, -10.2]);
    close(b.max, [4.2, 3, 2.2]);
    expect(faces(shape).length).toBe(2 * 12);
    expect(faces({ ...shape, closed: true } as StandInShape).length).toBe(3 * 12);
  });

  it('a sheet of water is flat at its height and has the area of its outline', () => {
    const shape: StandInShape = { kind: 'water', outline: [[2, -3], [6, -3], [6, 3], [2, 3]], depthM: 1 };
    const f = faces(shape);
    expect(f.every((x) => Math.abs(x.mid[1]) < 1e-9 && x.n[1] > 0.99)).toBe(true);
    expect(f.reduce((s, x) => s + x.area, 0)).toBeCloseTo(24, 5);
  });
});

describe('the drawer of stand-ins, on the small world', () => {
  it('is handed a list the contract finds no fault in', () => {
    expect(faultsOf(picture(0).things, Object.keys(config.units))).toEqual([]);
  });

  it('builds one shape a stand-in, and only moves it at the next tick', () => {
    const world = new StandInWorld(numbers);
    world.show(picture(0));
    const first = world.describe();
    expect(first.standIns).toBe(8);
    expect(first.shapesBuilt).toBe(8);
    expect(first.standIn).toBe(true);
    expect(first.words).toBe(1);
    world.show(picture(60));
    expect(world.describe().shapesBuilt).toBe(8);
    // A thing that leaves the list is gone, and one that comes back is built again.
    world.show({ ...picture(61), things: picture(61).things.slice(1) });
    expect(world.describe().standIns).toBe(7);
    world.show(picture(62));
    expect(world.describe().shapesBuilt).toBe(9);
    world.show({ ...picture(63), things: [] });
    expect(world.describe().standIn).toBe(false);
  });

  it('puts the camera at the walker\'s eyes', () => {
    const world = new StandInWorld(numbers);
    world.show({ ...picture(0), eyes: { p: [1, 1.5, -2], q: [0, Math.SQRT1_2, 0, Math.SQRT1_2] } });
    expect(world.camera.position.toArray()).toEqual([1, 1.5, -2]);
    expect(world.camera.quaternion.toArray()).toEqual([0, Math.SQRT1_2, 0, Math.SQRT1_2]);
    expect(world.camera.near).toBe(e.cameraNearM);
    expect(world.camera.far).toBe(e.cameraFarM);
  });

  it('finds every stand-in for the `standins` view in the list the picture is drawn from, and colours a part by its id in `ids`', () => {
    const world = new StandInWorld(numbers);
    const p = picture(0);
    world.show(p);
    const flagged = standInsOf(p.things);
    const marks = flagged.map((s) => world.tintOf(s, 'standins').tint);
    expect(new Set(marks.map((m) => m.join())).size).toBe(1);
    expect(marks[0]).not.toEqual([1, 1, 1]);
    const built = { ...flagged[0], standIn: false } as unknown as StandIn;
    expect(world.tintOf(built, 'standins').tint).toEqual([1, 1, 1]);
    const trunk = flagged.find((s) => s.piece === 'trunk')!;
    const spike = flagged.find((s) => s.piece === 'spike')!;
    expect(world.tintOf(trunk, 'ids').tint).toEqual(world.tintOf(spike, 'ids').tint);
    expect(world.tintOf(trunk, 'ids').tint).toEqual(colourOfName('small.log'));
    expect(new Set(flagged.map((s) => world.tintOf(s, 'ids').tint.join())).size).toBe(new Set(flagged.map((s) => s.part)).size);
  });

  it('shows a built sheet of water wherever a stand-in sheet is shown: by its depth in water, by its part in ids, dim in path and messages, grey in the plain picture; and in standins without the mark', () => {
    const p = picture(0);
    const pool = standInsOf(p.things).find((s) => s.shape.kind === 'water')!;
    const built = builtWaterOf(pool);
    const world = new StandInWorld(numbers);
    world.show({ ...p, things: p.things.map((t) => (t === pool ? built : t)) });
    // Every view but `standins`: the answer a stand-in sheet of that part and depth gets, and shown wherever that one is.
    for (const view of [null, 'water', 'ids', 'path', 'messages', 'colliders']) expect(world.tintOf(built, view)).toEqual(world.tintOf(pool, view));
    for (const view of [null, 'water', 'ids', 'path', 'messages', 'standins']) expect(world.tintOf(built, view).shown).toBe(true);
    expect(world.tintOf(built, 'water').flat).toBe(true);
    expect(world.tintOf(built, 'water').tint).not.toEqual(world.tintOf(builtWaterOf({ ...pool, shape: { ...pool.shape, depthM: 3 } } as StandIn), 'water').tint);
    expect(world.tintOf(built, 'water').tint).not.toEqual(world.tintOf(standInsOf(p.things).find((s) => s.shape.kind === 'floor')!, 'water').tint);
    expect(world.tintOf(built, 'ids').tint).toEqual(colourOfName(pool.part));
    expect(world.tintOf(built, null).tint).toEqual([e.standInGreyWater01, e.standInGreyWater01, e.standInGreyWater01]);
    // `standins`: there, flat and dim as in `path`, and never in the mark of a stand-in.
    expect(world.tintOf(built, 'standins')).toEqual(world.tintOf(pool, 'path'));
    expect(world.tintOf(built, 'standins').tint).not.toEqual(world.tintOf(pool, 'standins').tint);
    // The shape the drawer keeps for it: the triangles of the stand-in sheet, told as built water, and dressed by the view.
    type KeptShape = { mesh: { userData: unknown; visible: boolean; geometry: { getAttribute(name: string): { array: ArrayLike<number> } }; material: { uniforms: { uTint: { value: { toArray(): number[] } } } } } };
    const keptOf = (of: StandInWorld) => (of as unknown as { kept: Map<string, KeptShape> }).kept.get(`${pool.part}\u0000`)!;
    const grey = new StandInWorld(numbers);
    grey.show(p);
    expect(keptOf(world).mesh.userData).toEqual({ part: pool.part, unit: pool.unit, piece: null, standIn: false, water: true });
    expect(keptOf(grey).mesh.userData).toEqual({ part: pool.part, unit: pool.unit, piece: null, standIn: true });
    expect(Array.from(keptOf(world).mesh.geometry.getAttribute('position').array)).toEqual(Array.from(keptOf(grey).mesh.geometry.getAttribute('position').array));
    for (const view of ['water', 'ids', 'standins', 'path', null]) {
      (world as unknown as { dress(view: string | null): void }).dress(view);
      expect(keptOf(world).mesh.visible).toBe(true);
      keptOf(world).mesh.material.uniforms.uTint.value.toArray().forEach((got, i) => expect(got).toBeCloseTo(world.tintOf(built, view).tint[i], 6));
    }
  });

  it('names a built sheet\'s part among the parts of the list with its ball and among the water parts, never among the stand-in parts', () => {
    const p = picture(0);
    const pool = standInsOf(p.things).find((s) => s.shape.kind === 'water')!;
    const built = builtWaterOf(pool);
    const flipped = { ...p, things: p.things.map((t) => (t === pool ? built : t)) };
    const before = new StandInWorld(numbers);
    before.show(p);
    const world = new StandInWorld(numbers);
    world.show(flipped);
    const was = before.partsOfList().find((part) => part.part === pool.part)!;
    expect(was.ball).not.toBeNull();
    expect(was).toEqual({ part: pool.part, unit: pool.unit, pieces: 1, models: 0, flaggedModels: 0, sheets: 0, ball: was.ball });
    expect(world.partsOfList().find((part) => part.part === pool.part)).toEqual({ ...was, pieces: 0, sheets: 1 });
    expect(world.partsOfList().map((part) => part.part)).toEqual(before.partsOfList().map((part) => part.part));
    expect(before.describe().waterParts).toEqual([]);
    expect(world.describe().waterParts).toEqual([pool.part]);
    expect(before.describe().standInParts).toContain(pool.part);
    expect(world.describe().standInParts).not.toContain(pool.part);
    expect(world.standInParts().map((s) => s.part)).not.toContain(pool.part);
    expect(world.describe().standIns).toBe((before.describe().standIns as number) - 1);
    expect(world.describe().things).toBe(before.describe().things);
    // The flag of the picture falls only when no stand-in is left; the list's document names the sheet as it is.
    expect(world.standIn).toBe(true);
    world.show({ ...p, things: [built] });
    expect(world.standIn).toBe(false);
    expect(world.ballOfPart(pool.part)).toEqual(was.ball);
    expect(world.piecesDocument().things).toEqual([built]);
    // Whether a surface is drawn for it is the look's to say: null with no look or a look that leaves it out, and a sheet the look draws none for is named.
    expect(world.describe().waterWithout).toBeNull();
    const asked: unknown[] = [];
    const says = (answer: boolean) => {
      const hooked = new StandInWorld(numbers, null, { surfaceOf: (sheet) => (asked.push(sheet), answer) } as LookHook);
      hooked.show({ ...p, things: [built] });
      return hooked.describe().waterWithout;
    };
    expect(says(true)).toEqual([]);
    expect(says(false)).toEqual([{ part: pool.part, piece: null }]);
    expect(asked).toEqual([built, built]);
    const silent = new StandInWorld(numbers, null, {} as LookHook);
    silent.show(flipped);
    expect(silent.describe().waterWithout).toBeNull();
  });

  it('marks a built model that carries the flag in the `standins` view as it marks a stand-in, leaves a built one dim, and counts the flagged one in the picture\'s flag and its stand-in parts', () => {
    const model = { is: 'model' as const, unit, file: 'public/models/small/idol.glb', pose: { p: [0, 0, 0] as [number, number, number], q: NO_TURN } };
    const flagged: BuiltModel = { ...model, part: 'small.idol', standIn: true };
    const built: BuiltModel = { ...model, part: 'small.urn', standIn: false };
    const p = picture(0);
    const plain = new StandInWorld(numbers);
    plain.show(p);
    const mark = plain.tintOf(standInsOf(p.things)[0], 'standins').tint;
    const dim = modelTintOf(built, 'standins');
    // The view: the stand-in's own mark on the flagged model, and only there; every other view reads both alike.
    expect(modelTintOf(flagged, 'standins')).toEqual(mark);
    expect(dim).not.toEqual(mark);
    for (const view of STANDIN_VIEWS.filter((v) => v !== 'standins')) expect(modelTintOf({ ...flagged, part: built.part }, view)).toEqual(modelTintOf(built, view));
    expect(modelTintOf(flagged, 'ids')).toEqual(colourOfName('small.idol'));
    expect(modelTintOf(flagged, 'colliders')).toBeNull();
    // The drawer hands that colour to the drawer of the models in the view, and the files' own materials in the picture.
    const handed: (((thing: BuiltModel) => unknown) | null)[] = [];
    const models = { group: new Group(), show: () => undefined, describe: () => ({}), rootsOf: () => [], dress: (flat: ((thing: BuiltModel) => unknown) | null) => handed.push(flat) } as unknown as ModelsDrawer;
    const world = new StandInWorld(numbers, models);
    world.show({ ...p, things: [flagged, built] });
    const dress = (view: string | null) => (world as unknown as { dress(view: string | null): void }).dress(view);
    dress('standins');
    expect(handed[0]!(flagged)).toEqual(mark);
    expect(handed[0]!(built)).toEqual(dim);
    dress(null);
    expect(handed[1]).toBeNull();
    // The counts: a list of files alone carries the flag while one of them does, and names the part as a stand-in.
    expect(world.standIn).toBe(true);
    expect(world.describe().standIn).toBe(true);
    expect(world.describe().standIns).toBe(1);
    expect(world.describe().standInParts).toEqual(['small.idol']);
    expect(world.standInParts()).toEqual([{ part: 'small.idol', unit, pieces: 1 }]);
    expect(world.partsOfList().map((part) => [part.part, part.pieces, part.models, part.flaggedModels])).toEqual([['small.idol', 0, 1, 1], ['small.urn', 0, 1, 0]]);
    world.show({ ...p, things: [built] });
    expect(world.standIn).toBe(false);
    expect(world.standInParts()).toEqual([]);
    // Beside the stand-ins of the small world the flagged model is one more, and the built one none.
    plain.show({ ...p, things: [...p.things, flagged, built] });
    expect(plain.describe().standIns).toBe(standInsOf(p.things).length + 1);
  });

  it('copies the rows of the look\'s without into `modelsDrawn.lookWithout` as they are: a row with a part, and one with a part and its piece, hold no field named file', async () => {
    // The rows as a look gives them: a file it could not load, a built sheet of water it draws no surface for (a part in one sheet), and one sheet of a water in several.
    const file: LookWithout = { file: 'small/idol.png', why: 'the sheet is not there' };
    const part: LookWithout = { part: 'small.pool', why: 'no surface is drawn for this sheet' };
    const piece: LookWithout = { part: 'small.pool', piece: 'east', why: 'no surface is drawn for this sheet' };
    const rows: readonly LookWithout[] = [file, part, piece];
    // A row names a file or a part, never both, and a piece stands on a row with a part alone: the type refuses the others (held by tsc, which reads this file; vitest does not).
    // @ts-expect-error a row with a file names no part
    const both: LookWithout = { file: 'small/idol.png', part: 'small.pool', why: 'a file and a part' };
    // @ts-expect-error a piece stands on a row with a part alone
    const loose: LookWithout = { file: 'small/idol.png', piece: 'east', why: 'a piece of no part' };
    expect([both, loose]).toHaveLength(2);
    // The drawer of the models is the page's own (src/core/models.ts), no double: it is handed one built model of the list, whose file is on its way and never comes (node reads no file).
    const { ModelsDrawer: Drawer } = await import('../../src/core/models.ts');
    const asked: string[] = [];
    const never = (address: string) => new Promise<ArrayBuffer>(() => asked.push(address));
    const idol: BuiltModel = { is: 'model', part: 'small.idol', unit, standIn: false, file: 'public/models/small/idol.glb', pose: { p: [0, 0, -2], q: NO_TURN } };
    const p = { ...picture(0), things: [...picture(0).things, idol] };
    const models = new Drawer('http://site.test/', never);
    const world = new StandInWorld(numbers, models, { without: rows } as LookHook);
    world.show(p);
    // What the drawer says of itself (one model named, none drawn, its one file asked for and on its way) stands beside the rows.
    const own = models.describe();
    expect([own.named, own.drawn, own.loading, own.failed, asked]).toEqual([1, 0, 1, [], ['http://site.test/models/small/idol.glb']]);
    const drawn = world.describe().modelsDrawn as ReturnType<typeof models.describe> & { lookWithout: LookWithout[] };
    expect(drawn).toEqual({ ...own, lookWithout: [file, part, piece] });
    // As they are: the same fields in the same order and nothing added. A row with a part holds no field named file, and only the sheet of several a piece.
    expect(drawn.lookWithout.map((row) => Object.keys(row))).toEqual([['file', 'why'], ['part', 'why'], ['part', 'piece', 'why']]);
    expect(drawn.lookWithout.filter((row) => 'file' in row)).toEqual([file]);
    expect(JSON.stringify(drawn.lookWithout)).toBe(JSON.stringify(rows));
    // A list of its own, not the look's: what reads the page's record cannot change the look's list.
    expect(drawn.lookWithout).not.toBe(rows);
    // With no look, or a look that names no without, the list is empty; with no drawer of models there is no record of them at all.
    const shown = (world: StandInWorld): StandInWorld => (world.show(p), world);
    expect(shown(new StandInWorld(numbers, models)).describe().modelsDrawn).toEqual({ ...own, lookWithout: [] });
    expect(shown(new StandInWorld(numbers, models, {} as LookHook)).describe().modelsDrawn).toEqual({ ...own, lookWithout: [] });
    expect(shown(new StandInWorld(numbers, null, { without: rows } as LookHook)).describe().modelsDrawn).toBeNull();
  });

  it('shows in `colliders` the shapes that stop and the walker\'s round shape, walk.bodyWidthM across, from the floor to the head', () => {
    const world = new StandInWorld(numbers);
    const p = picture(0);
    world.show(p);
    const marks = world.marksFor('colliders');
    expect(marks.filter((m) => m.what === 'collider').length).toBe(SMALL_COLLIDERS.length);
    const walker = marks.find((m) => m.what === 'walker')!;
    expect(walker.shape).toEqual({ kind: 'cylinder', size: [config.walk.bodyWidthM, config.walk.eyeHeightM, config.walk.bodyWidthM], axis: 'y' });
    expect(walker.pose.p).toEqual([0, config.walk.eyeHeightM / 2, 0]);
    expect(standInsOf(p.things).every((s) => world.tintOf(s, 'colliders').shown === false)).toBe(true);
    expect(world.marksFor(null)).toEqual([]);
  });

  it('shows the water alone in `water`, by its depth, the path and the allowed floor in `path`, and where each message floats in `messages`', () => {
    const world = new StandInWorld(numbers);
    const p = picture(0);
    world.show(p);
    const flagged = standInsOf(p.things);
    const pool = flagged.find((s) => s.shape.kind === 'water')!;
    const floor = flagged.find((s) => s.shape.kind === 'floor')!;
    expect(world.tintOf(pool, 'water').flat).toBe(true);
    expect(world.tintOf(pool, 'water').tint).not.toEqual(world.tintOf({ ...pool, shape: { ...pool.shape, depthM: 3 } } as StandIn, 'water').tint);
    expect(world.tintOf(floor, 'water').tint[0]).toBeLessThan(1);
    expect(world.tintOf(pool, null).tint).toEqual([e.standInGreyWater01, e.standInGreyWater01, e.standInGreyWater01]);
    const path = world.marksFor('path');
    expect(path.filter((m) => m.what === 'path').length).toBe(SMALL_PATH.length - 1);
    expect(path.filter((m) => m.what === 'floor').length).toBe(1);
    const ribbon = path.find((m) => m.what === 'path')!;
    expect((ribbon.shape as unknown as { size: number[] }).size[2]).toBeCloseTo(6, 9);
    const words = world.marksFor('messages');
    expect(words.map((m) => m.what)).toEqual(['words small.take', 'reading distance small.take']);
    expect((words[0].shape as unknown as { size: number[] }).size[1]).toBe(0.06);
    expect((words[1].shape as unknown as { size: number[] }).size[0]).toBe(2 * config.messages.readDistanceM);
    world.show(picture(0, true));
    expect(world.marksFor('messages')).toEqual([]);
  });

  it('gives a rig that moves by itself a set of greys of its own, in the plain picture alone, and names its parts', () => {
    const share = e.standInRigGreyShare01;
    const world = new StandInWorld(numbers);
    const things = standInsOf(picture(0).things);
    const [log, box] = [things.find((t) => t.part === 'small.log')!, things.find((t) => t.part === 'small.box')!];
    // Nothing is a rig until the picture names one.
    world.show(picture(0));
    expect(world.describe().rigParts).toEqual([]);
    expect(world.tintOf(log, null)).toEqual({ tint: [1, 1, 1], flat: false, shown: true });
    // The picture names the log's part: both of its pieces take the share, each face still by its direction (not flat).
    world.show({ ...picture(0), rigParts: ['small.log'] });
    expect(world.describe().rigParts).toEqual(['small.log']);
    for (const piece of things.filter((t) => t.part === 'small.log')) expect(world.tintOf(piece, null)).toEqual({ tint: [share, share, share], flat: false, shown: true });
    expect(world.tintOf(box, null)).toEqual({ tint: [1, 1, 1], flat: false, shown: true });
    // Water stays water, whatever the picture names.
    const pool = things.find((t) => t.shape.kind === 'water')!;
    world.show({ ...picture(0), rigParts: [pool.part] });
    expect(world.tintOf(pool, null).tint).toEqual([e.standInGreyWater01, e.standInGreyWater01, e.standInGreyWater01]);
    // The diagnostic views mark a rig as they mark any thing.
    world.show({ ...picture(0), rigParts: ['small.log'] });
    const plainWorld = new StandInWorld(numbers);
    plainWorld.show(picture(0));
    for (const view of STANDIN_VIEWS) expect(world.tintOf(log, view), view).toEqual(plainWorld.tintOf(log, view));
    // The next picture names none: the log is a thing like any other again.
    world.show(picture(1));
    expect(world.tintOf(log, null).tint).toEqual([1, 1, 1]);
  });

  it('keeps the rig\'s greys apart from the room\'s: its lightest face is darker than the darkest face of a room and than the water', () => {
    const share = e.standInRigGreyShare01;
    expect(share).toBeGreaterThan(0);
    expect(share).toBeLessThan(1);
    // The grey of a face by its direction: the middle, and what is added or taken for up, +x and +z.
    const steps = [e.standInGreyUp01, e.standInGreyRight01, e.standInGreyBack01].map(Math.abs);
    const faces = steps.flatMap((step) => [e.standInGreyMiddle01 + step, e.standInGreyMiddle01 - step]);
    const roomDarkest = Math.min(...faces, e.standInGreyWater01);
    const rigLightest = share * Math.max(...faces);
    const rigDarkest = share * Math.min(...faces);
    // The test's own bar, in words: the rig's lightest face has at most two thirds of the light of the room's darkest,
    // and its darkest face is still a grey, above black.
    expect(rigLightest).toBeLessThanOrEqual((2 / 3) * roomDarkest);
    expect(rigDarkest).toBeGreaterThan(0);
    // Each face keeps its own grey by its direction: the six are six different greys, as a stand-in's are.
    expect(new Set(faces.map((f) => share * f)).size).toBe(6);
  });

  it('draws the six views a blockout can show and refuses a view it cannot', () => {
    expect([...STANDIN_VIEWS]).toEqual(['standins', 'ids', 'colliders', 'water', 'path', 'messages']);
    const world = new StandInWorld(numbers);
    world.show(picture(0));
    expect(() => world.tintOf(standInsOf(picture(0).things)[0], 'albedo')).toThrow(/cannot draw the view "albedo"/);
  });

  it('is plain and unlit: no light, shadow, mirror, fog or surface in its code, and no clock or random number', () => {
    const text = readFileSync(resolve(ROOT, 'src/core/standins.ts'), 'utf8').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
    expect(text).not.toMatch(/Light\b|Shadow|shadowMap|Fog\b|Texture|envMap|MeshStandardMaterial|MeshPhysicalMaterial|WebGLRenderTarget/);
    expect(text).not.toMatch(/Math\.random|Date\.now|performance\.now/);
  });
});

// What the drawer tells the gathering of frames (`takeMoved`, src/core/renderer.ts) of the marks on the water. A
// mark is drawn by the look, in the water's own surface, and no ball tells it: while one draws, the drawer cannot
// tell what moved. But a mark draws only where it moves (a wake) or was born before the picture's own tick (a ring
// that spreads): the mark a walker who stands in water hands anew at every tick draws nothing (src/world/index.ts,
// wakesOf and ringMarksOf), and a page whose walker stands in water is at rest like any other.
describe('the drawer of stand-ins and the marks on the water, as the gathering of frames is told them', () => {
  const mark = (bornTick: number, more: Partial<WaterMark> = {}): WaterMark => ({ part: 'small.wader', unit, at: [0, 0, 1], bornTick, strength: 1, ...more });
  /** The same things at every tick (nothing of the list moves): only the picture's tick and its marks differ. */
  const told = (world: StandInWorld, tick: number | undefined, marks?: readonly WaterMark[]) => {
    world.show({ ...picture(0), ...(tick === undefined ? {} : { tick }), ...(marks === undefined ? {} : { waterMarks: marks }) });
    return world.takeMoved();
  };
  const atRest = () => {
    const world = new StandInWorld(numbers);
    // The first picture is one nothing was told of; from the second, a picture in which nothing moves tells an empty list.
    expect(told(world, 0)).toBeNull();
    expect(told(world, 1)).toEqual([]);
    return world;
  };

  it('a mark that stands, born at the picture\'s own tick, draws nothing: the drawer still tells what moved', () => {
    const world = atRest();
    for (const tick of [2, 3, 4]) expect(told(world, tick, [mark(tick)])).toEqual([]);
    // A heading with no speed, or a speed with no heading, does not move either.
    expect(told(world, 5, [mark(5, { headingDeg: 90 }), mark(5, { headingDeg: 90, speedMps: 0 }), mark(5, { speedMps: 1.2 })])).toEqual([]);
  });

  it('a ring that spreads (a mark born before the picture\'s tick) and a wake (a mark that moves) are changes no ball tells', () => {
    const world = atRest();
    expect(told(world, 2, [mark(2)])).toEqual([]);
    expect(told(world, 3, [mark(3), mark(1)])).toBeNull();
    expect(told(world, 4, [mark(4), mark(1)])).toBeNull();
    // The ring has left the list: the water where it stood is another water than a frame before, once more.
    expect(told(world, 5, [mark(5)])).toBeNull();
    expect(told(world, 6, [mark(6)])).toEqual([]);
    expect(told(world, 7, [mark(7, { headingDeg: 90, speedMps: 1.2 })])).toBeNull();
    expect(told(world, 8)).toBeNull();
    expect(told(world, 9)).toEqual([]);
  });

  it('a picture that names no tick cannot say how old its marks are: any mark is a change no ball tells', () => {
    const world = atRest();
    expect(told(world, undefined, [mark(0)])).toBeNull();
    expect(told(world, undefined)).toBeNull();
    expect(told(world, undefined)).toEqual([]);
  });

  // Where the look says what it draws for the marks (the hook's `marksMoved`, src/core/look-hook.ts), a ring is
  // told by its ball like any other thing that moved, and the frame outside it is kept.
  const hooked = (balls: (picture: WorldPicture) => readonly (readonly number[])[] | null) => {
    const asked: (number | undefined)[] = [];
    const hook = { marksMoved: (picture: WorldPicture) => (asked.push(picture.tick), balls(picture)) } as unknown as LookHook;
    const world = new StandInWorld(numbers, null, hook);
    expect(told(world, 0)).toBeNull();
    expect(told(world, 1)).toEqual([]);
    return { world, asked };
  };
  /** A look whose ring grows by a metre a tick about its mark and has left after `life` ticks; a wake is a ball of one metre where it is. */
  const rings = (life: number) => (picture: WorldPicture) => (picture.waterMarks ?? []).flatMap((m) => {
    const age = (picture.tick ?? 0) - m.bornTick;
    if (m.headingDeg !== undefined) return [[m.at[0] + age * (m.speedMps ?? 0), m.at[1], m.at[2], 1]];
    return age > 0 && age <= life ? [[m.at[0], m.at[1], m.at[2], age]] : [];
  });

  it('where the look tells what it draws for the marks, a ring is told by its ball, and once more after it has left', () => {
    const { world, asked } = hooked(rings(9));
    // A mark that only stands draws nothing: the look is not asked.
    expect(told(world, 2, [mark(2)])).toEqual([]);
    expect(asked).toEqual([]);
    expect(told(world, 3, [mark(3), mark(1)])).toEqual([[0, 0, 1, 2]]);
    // The ball of the picture before lies within the ball of this one: it is told once.
    expect(told(world, 4, [mark(4), mark(1)])).toEqual([[0, 0, 1, 3]]);
    // The mark has left the list: the water where its ring lay is told once more, and then the page is at rest.
    expect(told(world, 5, [mark(5)])).toEqual([[0, 0, 1, 3]]);
    expect(told(world, 6, [mark(6)])).toEqual([]);
    expect(asked).toEqual([3, 4]);
    // A wake moves away from where it was: the ball before is told beside the ball now.
    expect(told(world, 7, [mark(4, { headingDeg: 90, speedMps: 3 })])).toEqual([[9, 0, 1, 1]]);
    expect(told(world, 8, [mark(4, { headingDeg: 90, speedMps: 3 })])).toEqual([[12, 0, 1, 1], [9, 0, 1, 1]]);
    expect(told(world, 9)).toEqual([[12, 0, 1, 1]]);
    expect(told(world, 10)).toEqual([]);
  });

  it('a ring past the life the look gives it draws nothing, though the walk still keeps its mark: the page is at rest', () => {
    const { world, asked } = hooked(rings(2));
    expect(told(world, 2, [mark(1)])).toEqual([[0, 0, 1, 1]]);
    expect(told(world, 3, [mark(1)])).toEqual([[0, 0, 1, 2]]);
    expect(told(world, 4, [mark(1)])).toEqual([[0, 0, 1, 2]]);
    for (const tick of [5, 6, 7]) expect(told(world, tick, [mark(1)])).toEqual([]);
    expect(asked).toEqual([2, 3, 4, 5, 6, 7]);
  });

  it('where the look cannot say, or hands what is no ball, the marks are a change no ball tells, as without the hook', () => {
    const answers: (readonly (readonly number[])[] | null)[] = [null, [[0, 0, 1, Number.NaN]], [[0, 0, 1]], [[0, 0, 1, -1]], [[0, 0, 1, 2]]];
    const { world } = hooked(() => answers.shift() ?? null);
    for (const tick of [2, 3, 4, 5]) expect(told(world, tick, [mark(1)])).toBeNull();
    // The picture after one no ball told is not told either; the one after that is.
    expect(told(world, 6, [mark(1)])).toBeNull();
    expect(told(world, 7)).toEqual([[0, 0, 1, 2]]);
    expect(told(world, 8)).toEqual([]);
  });

  it('a sheet of water that rises is told as boxes, from its face down as deep as it is: where it lay and where it lies', () => {
    const world = new StandInWorld(numbers);
    const rising = (y: number): WorldPicture => {
      const base = picture(0);
      const sheet: StandIn = { is: 'standin', part: 'small.rising', unit, standIn: true, shape: { kind: 'water', outline: [[-4, -6], [4, -6], [4, 6], [-4, 6]], depthM: 2 }, pose: { p: [10, y, -20], q: NO_TURN } };
      return { ...base, things: [...base.things, sheet] };
    };
    world.show(rising(0));
    expect(world.takeMoved()).toBeNull();
    world.show(rising(0));
    expect(world.takeMoved()).toEqual([]);
    world.show(rising(0.25));
    expect(world.takeMoved()).toEqual([[6, -2, -26, 14, 0, -14], [6, -1.75, -26, 14, 0.25, -14]]);
    // Gone from the list: the box where it lay.
    world.show(picture(0));
    expect(world.takeMoved()).toEqual([[6, -1.75, -26, 14, 0.25, -14]]);
  });

  it('a ring over a built sheet of water is told by the sheet\'s box, and a built sheet that rises is told as boxes, as a stand-in sheet is', () => {
    const sheet = (part: string, y: number, at: [number, number]) => builtWaterOf({ is: 'standin', part, unit, standIn: true, shape: { kind: 'water', outline: [[-4, -6], [4, -6], [4, 6], [-4, 6]], depthM: 2 }, pose: { p: [at[0], y, at[1]], q: NO_TURN } });
    // The small world with its own pool handed in as built, and one more built sheet.
    const withSheet = (more: ReturnType<typeof sheet>, tick?: number, marks?: readonly WaterMark[]): WorldPicture => {
      const base = picture(0);
      return { ...base, things: [...base.things.map((t) => (t.is === 'standin' && t.shape.kind === 'water' ? builtWaterOf(t) : t)), more], ...(tick === undefined ? {} : { tick, waterMarks: marks ?? [] }) };
    };
    expect(standInsOf(withSheet(sheet('small.basin', 0, [0, 0])).things).some((s) => s.shape.kind === 'water')).toBe(false);
    // A ring that spreads over the built basin: the boxes of the two built sheets, as with two stand-in sheets.
    const pools = [[-4, -1.4, -16, 4, -0.4, -10], [-4, -2, -6, 4, 0, 6]];
    const ringed = new StandInWorld(numbers);
    const shown = (tick: number, marks: readonly WaterMark[]) => {
      ringed.show(withSheet(sheet('small.basin', 0, [0, 0]), tick, marks));
      return ringed.takeMoved();
    };
    expect(shown(0, [])).toBeNull();
    expect(shown(1, [])).toEqual([]);
    expect(shown(2, [mark(1)])).toEqual(pools);
    expect(shown(3, [mark(1)])).toEqual(pools);
    expect(shown(4, [])).toEqual(pools);
    expect(shown(5, [])).toEqual([]);
    // A built sheet that rises: the box where it lay and the box where it lies; gone from the list, the box where it lay.
    const rising = new StandInWorld(numbers);
    rising.show(withSheet(sheet('small.rising', 0, [10, -20])));
    expect(rising.takeMoved()).toBeNull();
    rising.show(withSheet(sheet('small.rising', 0, [10, -20])));
    expect(rising.takeMoved()).toEqual([]);
    rising.show(withSheet(sheet('small.rising', 0.25, [10, -20])));
    expect(rising.takeMoved()).toEqual([[6, -2, -26, 14, 0, -14], [6, -1.75, -26, 14, 0.25, -14]]);
    rising.show(withSheet(sheet('small.rising', 0.25, [10, -20])));
    expect(rising.takeMoved()).toEqual([]);
    rising.show({ ...withSheet(sheet('small.rising', 0.25, [10, -20])), things: withSheet(sheet('small.rising', 0.25, [10, -20])).things.slice(0, -1) });
    expect(rising.takeMoved()).toEqual([[6, -1.75, -26, 14, 0.25, -14]]);
  });

  it('with no look that says where a mark draws, the water of the picture is told whole, a box round each sheet', () => {
    const sheet = (depthM: number | null): StandIn => ({ is: 'standin', part: 'small.basin', unit, standIn: true, shape: { kind: 'water', outline: [[-4, -6], [4, -6], [4, 6], [-4, 6]], depthM }, pose: { p: [0, 0, 0], q: NO_TURN } });
    const shown = (world: StandInWorld, tick: number, depthM: number | null, marks: readonly WaterMark[]) => {
      const base = picture(0);
      world.show({ ...base, things: [...base.things, sheet(depthM)], tick, waterMarks: marks });
      return world.takeMoved();
    };
    // The small world's own pool, which the mark does not lie over, and the basin it lies over: every sheet is told.
    const water = picture(0).things.filter((t): t is StandIn => t.is === 'standin' && t.shape.kind === 'water');
    expect(water).toHaveLength(1);
    const pools = [[-4, -1.4, -16, 4, -0.4, -10], [-4, -2, -6, 4, 0, 6]];
    const world = new StandInWorld(numbers);
    expect(shown(world, 0, 2, [])).toBeNull();
    expect(shown(world, 1, 2, [])).toEqual([]);
    // A ring that spreads over the basin: the sheets' boxes at every picture, and once more at the picture after the last.
    expect(shown(world, 2, 2, [mark(1)])).toEqual(pools);
    expect(shown(world, 3, 2, [mark(1)])).toEqual(pools);
    expect(shown(world, 4, 2, [])).toEqual(pools);
    expect(shown(world, 5, 2, [])).toEqual([]);
    // The same picture laid three times before the gathering asks: each box once.
    for (let k = 0; k < 2; k += 1) world.show({ ...picture(0), things: [...picture(0).things, sheet(2)], tick: 5, waterMarks: [mark(1)] });
    expect(shown(world, 5, 2, [mark(1)])).toEqual(pools);
    expect(shown(world, 5, 2, [])).toEqual(pools);
    expect(shown(world, 5, 2, [])).toEqual([]);
    // A mark that draws over no sheet: no box tells where, and the picture after it is a change too.
    expect(shown(world, 6, 2, [mark(1, { at: [30, 0, 1] })])).toBeNull();
    expect(shown(world, 7, 2, [])).toBeNull();
    expect(shown(world, 8, 2, [])).toEqual([]);
    // A sheet that names no depth is told by its face alone, where the eyes stand over it.
    const other = new StandInWorld(numbers);
    expect(shown(other, 0, null, [])).toBeNull();
    expect(shown(other, 1, null, [])).toEqual([]);
    expect(shown(other, 2, null, [mark(1)])).toEqual([pools[0], [-4, 0, -6, 4, 0, 6]]);
    // Eyes under such a face (the small world's eyes stand at the middle of the plan): nothing tells what they see in the water.
    const under = new StandInWorld(numbers);
    const lifted = (tick: number, marks: readonly WaterMark[]) => {
      const base = picture(0);
      under.show({ ...base, things: [...base.things, { ...sheet(null), pose: { p: [0, base.eyes.p[1] + 1, 0], q: NO_TURN } }], tick, waterMarks: marks });
      return under.takeMoved();
    };
    expect(lifted(0, [])).toBeNull();
    expect(lifted(1, [])).toEqual([]);
    expect(lifted(2, [mark(1)])).toBeNull();
  });
});

// The sources of particles (src/core/draw.ts, Particles): water that flies. The drawer keeps one mesh a source and
// fills it whole for each picture from the source and the picture's tick (src/core/particles.ts), so the same tick
// is the same triangles, alone or after any other tick.
describe('the drawer of stand-ins and the sources of particles', () => {
  const HZ = 60;
  const torrent: Particles = {
    is: 'particles', part: 'small.torrent', unit, standIn: false,
    pose: { p: [0, 0, 0], q: NO_TURN },
    box: { min: [0, 2.5, -1], max: [0.1, 3, 0.5] },
    speed: [2, 0, 0], scatter: 0.2, pull: 9.81, perSecond: 240, lifeS: 0.75, sizeM: 0.05,
    surface: 'torrent-water', seed: 12345, bornTick: 100,
  };
  const withSource = (tick: number | undefined, source: Particles = torrent): WorldPicture => ({ ...picture(0), things: [...picture(0).things, source], ...(tick === undefined ? {} : { tick }) });
  const timed = () => new StandInWorld({ ...numbers, tickHz: HZ });
  const bytesOf = (numbers32: Float32Array) => Array.from(new Uint8Array(numbers32.buffer, numbers32.byteOffset, numbers32.byteLength));
  // A look's word on a source, as the hook types it: one that draws none, one that draws every one.
  const drawsNone: LookHook['sourceDrawn'] = () => false;
  const drawsAll: LookHook['sourceDrawn'] = () => true;

  it('is handed a list with a source the contract finds no fault in, and names its part beside the other kinds', () => {
    expect(faultsOf(withSource(400).things, Object.keys(config.units))).toEqual([]);
    const world = timed();
    world.show(picture(0));
    expect(world.describe().particleParts).toEqual([]);
    expect(world.describe().particlesInTheAir).toBe(0);
    world.show(withSource(400));
    const said = world.describe();
    expect(said.particleParts).toEqual([torrent.part]);
    expect(said.particlesInTheAir).toBe(countOf(particlesAt(torrent, 400, HZ)));
    expect(said.particlesInTheAir).toBeGreaterThan(0);
    // A source is built by code and carries no flag: it is no model and no sheet of water. While no look line draws it
    // (here no look is handed in), its part reads a stand-in's all the same (the lead's ruling of Dec 11, 2026, 4:54 AM MT).
    expect(said.standInParts).toContain(torrent.part);
    expect(said.modelParts).not.toContain(torrent.part);
    expect(said.waterParts).not.toContain(torrent.part);
    expect(said.standIns).toBe(world.describe().standIns);
    // The part's row counts its one source, and no piece, model or sheet; a row of a part with no source carries no such field.
    expect(world.countsOfList().find((row) => row.part === torrent.part)).toEqual({ part: torrent.part, unit, pieces: 0, models: 0, flaggedModels: 0, sheets: 0, sources: 1, undrawnSources: 1 });
    expect(world.countsOfList().filter((row) => row.part !== torrent.part).every((row) => !('sources' in row))).toBe(true);
    expect(world.partsOfList().find((row) => row.part === torrent.part)?.ball).not.toBeNull();
    const without = timed();
    without.show(picture(0));
    expect(world.countsOfList().filter((row) => row.part !== torrent.part)).toEqual(without.countsOfList());
  });

  it('builds one mesh a source and fills it again at the next tick without building another', () => {
    const world = timed();
    world.show(picture(0));
    const before = world.describe().shapesBuilt as number;
    world.show(withSource(400));
    expect(world.describe().shapesBuilt).toBe(before + 1);
    world.show(withSource(401));
    world.show(withSource(460));
    expect(world.describe().shapesBuilt).toBe(before + 1);
    // A source that leaves the list is gone with its particles, and one that comes back is built again.
    world.show({ ...picture(0), tick: 461 });
    expect(world.describe().particlesInTheAir).toBe(0);
    world.show(withSource(462));
    expect(world.describe().shapesBuilt).toBe(before + 2);
  });

  it('draws none of a source where the picture names no tick or the drawer was handed no ticks of a second, and still counts it', () => {
    const untimed = new StandInWorld(numbers);
    untimed.show(withSource(400));
    expect(untimed.describe().particleParts).toEqual([torrent.part]);
    expect(untimed.describe().particlesInTheAir).toBe(0);
    expect(untimed.ballOfPart(torrent.part)).toBeNull();
    const world = timed();
    world.show(withSource(undefined));
    expect(world.describe().particlesInTheAir).toBe(0);
    // Before the source's own tick nothing is in the air.
    world.show(withSource(torrent.bornTick - 1));
    expect(world.describe().particlesInTheAir).toBe(0);
  });

  it('fills the same tick the same: the ball of the part is the same alone and after any other tick, and holds every particle', () => {
    const alone = timed();
    alone.show(withSource(400));
    const first = alone.ballOfPart(torrent.part)!;
    expect(first).not.toBeNull();
    const after = timed();
    for (const tick of [100, 399, 1000, 7]) after.show(withSource(tick));
    after.show(withSource(400));
    expect(after.ballOfPart(torrent.part)).toEqual(first);
    const places = particlesAt(torrent, 400, HZ);
    for (let i = 0; i < countOf(places); i += 1) {
      const far = Math.hypot(places[i * PARTICLE_NUMBERS] - first.middle[0], places[i * PARTICLE_NUMBERS + 1] - first.middle[1], places[i * PARTICLE_NUMBERS + 2] - first.middle[2]);
      expect(far).toBeLessThanOrEqual(first.radiusM + 1e-6);
    }
    // Another tick is another picture.
    after.show(withSource(401));
    expect(after.ballOfPart(torrent.part)).not.toEqual(first);
  });

  it('lays each particle as a square of its size about its place, turned to the eyes, the same bytes for the same numbers', () => {
    const places = Float32Array.from([1, 2, 3, 0.5, -4, 0.5, 6, 0.25]);
    const out = new Float32Array(2 * PARTICLE_TRIANGLE_NUMBERS);
    expect(particleTriangles(places, 0.2, NO_TURN, out)).toBe(2);
    // Eyes that are not turned look along -z: the square lies across x and y, at the particle's own z.
    const cornersOf = (from: Float32Array, i: number) => Array.from({ length: 6 }, (_, c) => Array.from(from.subarray(i * PARTICLE_TRIANGLE_NUMBERS + c * 3, i * PARTICLE_TRIANGLE_NUMBERS + c * 3 + 3)));
    for (const [i, at] of [[0, [1, 2, 3]], [1, [-4, 0.5, 6]]] as [number, number[]][]) {
      for (const corner of cornersOf(out, i)) {
        expect(Math.abs(corner[0] - at[0])).toBeCloseTo(0.1, 6);
        expect(Math.abs(corner[1] - at[1])).toBeCloseTo(0.1, 6);
        expect(corner[2]).toBeCloseTo(at[2], 6);
      }
    }
    // Eyes turned a quarter about the height look along -x: the square lies across z and y, at the particle's own x.
    const quarter: [number, number, number, number] = [0, Math.SQRT1_2, 0, Math.SQRT1_2];
    const turned = new Float32Array(2 * PARTICLE_TRIANGLE_NUMBERS);
    expect(particleTriangles(places, 0.2, quarter, turned)).toBe(2);
    for (const corner of cornersOf(turned, 0)) {
      expect(corner[0]).toBeCloseTo(1, 6);
      expect(Math.abs(corner[1] - 2)).toBeCloseTo(0.1, 6);
      expect(Math.abs(corner[2] - 3)).toBeCloseTo(0.1, 6);
    }
    const again = new Float32Array(2 * PARTICLE_TRIANGLE_NUMBERS);
    particleTriangles(places, 0.2, NO_TURN, again);
    expect(bytesOf(again)).toEqual(bytesOf(out));
    // A mesh with room for one is filled with one, and nothing is written past it.
    const small = new Float32Array(PARTICLE_TRIANGLE_NUMBERS);
    expect(particleTriangles(places, 0.2, NO_TURN, small)).toBe(1);
    expect(bytesOf(small)).toEqual(bytesOf(out.subarray(0, PARTICLE_TRIANGLE_NUMBERS)));
  });

  it('keeps room for what a source can have in the air at once, and never for more than one source may have', () => {
    expect(roomOfSource(torrent)).toBeGreaterThanOrEqual(countOf(particlesAt(torrent, 400, HZ)));
    expect(roomOfSource(torrent)).toBe(Math.ceil(torrent.perSecond * torrent.lifeS) + 2);
    expect(roomOfSource({ perSecond: 100000, lifeS: 10 })).toBe(512);
    expect(roomOfSource({ perSecond: Number.NaN, lifeS: 1 })).toBe(1);
  });

  it('colours the particles flat in every view: lighter than the water in the plain picture, by the part in ids, away in colliders, dim elsewhere', () => {
    const water = numbers.greyWater01;
    const plainTint = particlesTintOf(torrent.part, null, water)!;
    expect(plainTint[0]).toBeGreaterThan(water);
    expect(plainTint[0]).toBeLessThanOrEqual(1);
    expect(plainTint[1]).toBe(plainTint[0]);
    expect(plainTint[2]).toBe(plainTint[0]);
    expect(particlesTintOf(torrent.part, 'ids', water)).toEqual(colourOfName(torrent.part));
    expect(particlesTintOf(torrent.part, 'colliders', water)).toBeNull();
    const dim = particlesTintOf(torrent.part, 'standins', water)!;
    expect(dim[0]).toBeLessThan(water);
    expect(particlesTintOf(torrent.part, 'path', water)).toEqual(dim);
    expect(particlesTintOf(torrent.part, 'messages', water)).toEqual(dim);
    const inWater = particlesTintOf(torrent.part, 'water', water)!;
    expect(inWater).not.toEqual(dim);
    expect(inWater[2]).toBeGreaterThan(inWater[0]);
  });

  it('reads a part with a source as a stand-in while no look line draws the source, by the count alone: with no look, with a look that says nothing of sources, and with one that answers false', () => {
    const foam: Particles = { ...torrent, piece: 'foam', surface: 'foam' };
    const things = [...picture(0).things, torrent, foam];
    const shownWith = (look: LookHook | null) => {
      const world = new StandInWorld({ ...numbers, tickHz: HZ }, null, look);
      world.show({ ...picture(0), things, tick: 400 });
      return world;
    };
    const bare = new StandInWorld({ ...numbers, tickHz: HZ });
    bare.show({ ...picture(0), tick: 400 });
    const rowOf = (world: StandInWorld) => world.countsOfList().find((row) => row.part === torrent.part);
    const listed = (world: StandInWorld) => world.standInParts().find((row) => row.part === torrent.part);
    for (const look of [null, {} as LookHook, { sourceDrawn: drawsNone } as LookHook]) {
      const world = shownWith(look);
      // The row counts both sources and says that none is drawn by a look line; the list of stand-in parts names the part with one thing a source.
      expect(rowOf(world)).toEqual({ part: torrent.part, unit, pieces: 0, models: 0, flaggedModels: 0, sheets: 0, sources: 2, undrawnSources: 2 });
      expect(listed(world)).toEqual({ part: torrent.part, unit, pieces: 2 });
      const said = world.describe();
      expect(said.standIn).toBe(true);
      expect(said.standInParts).toContain(torrent.part);
      expect(said.standIns).toBe((bare.describe().standIns as number) + 2);
      expect(said.sourcesWithout).toEqual([{ part: torrent.part, piece: null }, { part: torrent.part, piece: 'foam' }]);
      // Every other row and every other stand-in part is what it is without the sources.
      expect(world.countsOfList().filter((row) => row.part !== torrent.part)).toEqual(bare.countsOfList());
      expect(world.standInParts().filter((row) => row.part !== torrent.part)).toEqual(bare.standInParts());
    }
    expect(bare.describe().sourcesWithout).toEqual([]);
  });

  it('reads the part as no stand-in once a look line draws its sources, asks the look of each source as it is handed, and counts the ones it answers false for', () => {
    const foam: Particles = { ...torrent, piece: 'foam', surface: 'foam' };
    const things = [...picture(0).things, torrent, foam];
    const bare = new StandInWorld({ ...numbers, tickHz: HZ });
    bare.show({ ...picture(0), tick: 400 });
    const asked: Particles[] = [];
    const all = new StandInWorld({ ...numbers, tickHz: HZ }, null, { sourceDrawn: (source) => (asked.push(source), true) } as LookHook);
    all.show({ ...picture(0), things, tick: 400 });
    // Both drawn by a look line: the row is the row of 4e475c6fc, with no word of an undrawn source, and the part is in no list of stand-ins.
    expect(all.countsOfList().find((row) => row.part === torrent.part)).toEqual({ part: torrent.part, unit, pieces: 0, models: 0, flaggedModels: 0, sheets: 0, sources: 2 });
    expect(all.standInParts()).toEqual(bare.standInParts());
    const said = all.describe();
    expect(said.standInParts).toEqual(bare.describe().standInParts);
    expect(said.standIns).toBe(bare.describe().standIns);
    expect(said.standIn).toBe(bare.describe().standIn);
    expect(said.sourcesWithout).toEqual([]);
    expect(asked.length).toBeGreaterThan(0);
    expect(asked.every((source) => source === torrent || source === foam)).toBe(true);
    // One of the two drawn: the part is a stand-in still, by the one that is not.
    const one = new StandInWorld({ ...numbers, tickHz: HZ }, null, { sourceDrawn: (source) => source.surface === 'foam' } as LookHook);
    one.show({ ...picture(0), things, tick: 400 });
    expect(one.countsOfList().find((row) => row.part === torrent.part)).toEqual({ part: torrent.part, unit, pieces: 0, models: 0, flaggedModels: 0, sheets: 0, sources: 2, undrawnSources: 1 });
    expect(one.standInParts().find((row) => row.part === torrent.part)).toEqual({ part: torrent.part, unit, pieces: 1 });
    expect(one.describe().sourcesWithout).toEqual([{ part: torrent.part, piece: null }]);
    // A list whose only flagged thing would be an undrawn source is a stand-in's list; with the source drawn it is none.
    const alone = (look: LookHook | null) => { const world = new StandInWorld({ ...numbers, tickHz: HZ }, null, look); world.show({ ...picture(0), things: [torrent], tick: 400 }); return world.standIn; };
    expect(alone(null)).toBe(true);
    expect(alone({ sourceDrawn: drawsAll } as LookHook)).toBe(false);
  });

  it('marks the particles of a source no look line draws as a stand-in in the standins view, and leaves a drawn source dim there', () => {
    const water = numbers.greyWater01;
    const dim = particlesTintOf(torrent.part, 'standins', water)!;
    expect(particlesTintOf(torrent.part, 'standins', water, false)).toEqual(dim);
    const world = new StandInWorld(numbers);
    world.show(picture(0));
    const mark = world.tintOf(standInsOf(picture(0).things)[0], 'standins').tint;
    expect(particlesTintOf(torrent.part, 'standins', water, true)).toEqual(mark);
    expect(mark).not.toEqual(dim);
    // Every other view is what it is for a drawn source.
    for (const view of [null, 'ids', 'colliders', 'water', 'path', 'messages']) expect(particlesTintOf(torrent.part, view, water, true)).toEqual(particlesTintOf(torrent.part, view, water));
  });

  it('tells the gathering of frames that particles in the air are a change no ball tells, and that a picture laid again as it was is none', () => {
    const world = timed();
    world.show({ ...picture(0), tick: 0 });
    expect(world.takeMoved()).toBeNull();
    world.show({ ...picture(0), tick: 1 });
    expect(world.takeMoved()).toEqual([]);
    // A source with nothing in the air yet is at rest.
    world.show(withSource(torrent.bornTick - 1));
    expect(world.takeMoved()).toEqual([]);
    world.show(withSource(400));
    expect(world.takeMoved()).toBeNull();
    // The same tick, source and eyes once more: nothing is filled and nothing is told.
    world.show(withSource(400));
    expect(world.takeMoved()).toEqual([]);
    world.show(withSource(401));
    expect(world.takeMoved()).toBeNull();
    // The picture after the source has left is a change too; the one after that is at rest.
    world.show({ ...picture(0), tick: 402 });
    expect(world.takeMoved()).toBeNull();
    world.show({ ...picture(0), tick: 403 });
    expect(world.takeMoved()).toEqual([]);
  });
});

import { vi } from 'vitest';
import { WordsDrawer, wordsNumbers, type WordsKeys } from '../../src/core/words.ts';

describe('preparing only the models of the covered picture', () => {
  it('uses the latest models in list order, lights and eyes, leaving words and the look to full shows', async () => {
    const calls: Parameters<ModelsDrawer['show']>[] = [];
    const order: string[] = [];
    const models = {
      group: new Group(),
      show: (...args: Parameters<ModelsDrawer['show']>) => { calls.push(args); order.push('models'); },
      settled: async () => { order.push('models settled'); },
    } as unknown as ModelsDrawer;
    const look = {
      setPicture: () => { order.push('look'); },
      settled: async () => { order.push('look settled'); },
    } as unknown as LookHook;
    const settings = readRawConfig(ROOT) as { engine: WordsKeys; clock: { tickHz: number } };
    const world = new StandInWorld({ ...numbers, words: wordsNumbers(settings.engine, settings.clock.tickHz) }, models, look);
    const urn: BuiltModel = { is: 'model', unit, part: 'small.urn', standIn: false, file: 'public/models/small/urn.glb', pose: { p: [1, 0, 0], q: NO_TURN } };
    const idol: BuiltModel = { ...urn, part: 'small.idol', standIn: true, file: 'public/models/small/idol.glb' };
    const latest: WorldPicture = {
      things: [urn, ...picture(1).things.filter((t) => t.is !== 'model'), idol],
      eyes: { p: [2, 1, 3], q: NO_TURN },
      lights: { sun: { kind: 'far', to: [0, 1, 0], colour: [1, 1, 1], strength: 1 } },
    };
    const words = vi.spyOn(WordsDrawer.prototype, 'show').mockImplementation(() => { order.push('words'); });
    try {
      world.show(picture(0));
      world.show(latest);
      world.prepareModels();
      expect(order).toEqual(['models', 'words', 'look', 'models', 'words', 'look', 'models']);
      expect(words.mock.calls[1][0].length).toBeGreaterThan(0);
      for (const [list, lights, eyes] of calls.slice(1)) {
        expect(list).toHaveLength(2);
        expect(list[0]).toBe(urn);
        expect(list[1]).toBe(idol);
        expect(lights).toBe(latest.lights);
        expect(eyes).toBe(latest.eyes.p);
      }
      await world.settled();
      expect(order.slice(7)).toEqual(['models settled', 'models', 'words', 'look', 'look settled']);
    } finally {
      words.mockRestore();
    }
  });

  it('is harmless without a model drawer', () => {
    const world = new StandInWorld(numbers);
    world.show(picture(0));
    expect(() => world.prepareModels()).not.toThrow();
  });
});
