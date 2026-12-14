// The weirs of the causeway's own water (./pond.json `weirs`, ./draw.ts weirs): what holds that water at its front,
// beyond the wings of the head platform. Held here by node, with no picture: each is the wing's own made file drawn
// once more, a piece of the wing's own part, moved outward by the wing's own width and by nothing else; it joins the
// wing face to face, has the wing's top, dry over the water's top, and lies inside the water's reach; it stands in the
// drawing once in every state of the way, beside the wing itself; and the walk knows nothing of it.
//
// Since the lead's words of Dec 12, 2026, 3:32 PM MT (the deputy's note n4661) `weirs` hands in more than the two
// weirs, in this order: the weirs; the rims (./pond.json `rims`, ./draw.ts rims: lengths of the flight's side walls'
// own stone that close the water's sides and its back and the two slots the weirs leave at the front); the falls
// (./falls.json, ./draw.ts falls: the water over the risers and beside the flight, as made files). The cases of the
// weirs read the first two of that list, as they read the whole list before; the rims and the falls have cases of
// their own below.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { BuiltModel, DrawList } from '../../core/draw.ts';
import { makeState } from '../../walk/state.ts';
import { inside, topOf } from '../../walk/geometry.ts';
import { drawingOf, ROOT, SEED, sources, wayStates, stateIn, world } from '../../../tests/scenes/checks.ts';
import { areaOf, partOf } from '../area.ts';
import { falls, rims, upperWaters, weirs, type Pond } from './draw.ts';
import fallsRecord from './falls.json';
import pond from './pond.json';
import { stone } from './sample/head.ts';
import { UNIT } from './system.ts';
import { drawEach } from '../../capture/world.ts';
import type { WorldState } from '../../walk/contract.ts';

/** What the engine draws of a unit as a state stands: the unit's own list and, joined after it, its list of the raised things (src/capture/world.ts, drawEach; the lead's ruling AAA3, the deputy's note n4876 of Dec 13, 2026). */
const whole = (unit: string, state: WorldState): DrawList => drawEach([drawingOf(unit)], state.slots, state.tick, world)[0].list;

const file = pond as Pond;
const solidOf = (name: string) => {
  const solid = areaOf(sources, UNIT).solids.find((s) => s.name === name);
  if (!solid) throw new Error(`world/layout.json has no thing "${name}" in ${UNIT}`);
  return solid as typeof solid & { size: number[] };
};
const modelsOf = (list: DrawList): BuiltModel[] => list.filter((thing): thing is BuiltModel => thing.is === 'model');
/** The two weirs: the first things `weirs` hands in, one for each row of the file's `weirs`. */
const fronts = (): BuiltModel[] => weirs(sources).slice(0, file.weirs.length);
/** The plan a rim stands on: its least and greatest x and z, the wall's own plan turned by the row's turn (a quarter turn swaps its thickness and its length). */
const planOf = (rim: Pond['rims'][number]) => {
  const solid = solidOf(rim.of);
  const quarter = Math.abs(Math.round(((solid.turn_y_deg ?? 0) + rim.turnDeg) / 90)) % 2 === 1;
  const [hx, hz] = quarter ? [solid.size[2] / 2, solid.size[0] / 2] : [solid.size[0] / 2, solid.size[2] / 2];
  return { x0: rim.x - hx, x1: rim.x + hx, z0: rim.z - hz, z1: rim.z + hz };
};

describe("the weirs of the causeway's own water", () => {
  it('are two, one beyond each wing: the wing\'s own made file, files by tier and turn, a piece of the wing\'s own part, moved along x alone by the wing\'s own width, away from the paved way', () => {
    const made = fronts();
    expect(file.weirs.map((weir) => weir.of)).toEqual(['Head platform, left wing', 'Head platform, right wing']);
    expect(made.length).toBe(2);
    expect(weirs(sources)).toEqual([...made, ...rims(sources), ...falls()]);
    made.forEach((weir, i) => {
      const wing = stone(sources, file.weirs[i].of);
      const solid = solidOf(file.weirs[i].of);
      expect(weir.part).toBe(partOf(UNIT, solid.name));
      expect(weir.piece).toBe(file.weirPiece);
      expect(wing.piece).toBeUndefined();
      expect({ ...weir, piece: undefined, pose: undefined }).toEqual({ ...wing, piece: undefined, pose: undefined });
      expect(weir.pose.q).toEqual(wing.pose.q);
      expect(weir.pose.p[1]).toBe(wing.pose.p[1]);
      expect(weir.pose.p[2]).toBe(wing.pose.p[2]);
      expect(weir.pose.p[0] - wing.pose.p[0]).toBeCloseTo(Math.sign(solid.centre[0]) * solid.size[0], 9);
    });
  });

  it('join the wings face to face, have the wings\' top, dry over the water\'s top, and lie inside the water\'s own reach: no further out than its side, and to its front', () => {
    const sheets = upperWaters();
    const area = areaOf(sources, UNIT);
    fronts().forEach((weir, i) => {
      const solid = solidOf(file.weirs[i].of);
      const half = solid.size[0] / 2;
      const inner = Math.abs(weir.pose.p[0]) - half;
      const outer = Math.abs(weir.pose.p[0]) + half;
      expect(inner).toBeCloseTo(Math.abs(solid.centre[0]) + half, 9);
      expect(outer).toBeLessThanOrEqual(area.bounds!.max[0]);
      const top = weir.pose.p[1] + solid.size[1];
      expect(top).toBeCloseTo(solid.centre[1] + solid.size[1] / 2, 9);
      expect(top).toBeGreaterThan(file.topY);
      const sheet = sheets[i];
      const xs = sheet.shape.outline.map((p) => Math.abs(p[0] + sheet.pose.p[0]));
      const front = Math.max(...sheet.shape.outline.map((p) => p[1] + sheet.pose.p[2]));
      expect(Math.sign(sheet.pose.p[0])).toBe(Math.sign(weir.pose.p[0]));
      expect(outer).toBeLessThanOrEqual(Math.max(...xs));
      expect(weir.pose.p[2] + solid.size[2] / 2).toBeCloseTo(front, 9);
    });
  });

  it('stand in the drawing once each in every state of the way, last with the rims and the falls after them, and each wing stands there once as before', () => {
    const made = fronts();
    const all = weirs(sources);
    for (const list of [whole(UNIT, makeState(world, SEED, UNIT)), ...wayStates().map((s) => whole(UNIT, stateIn(UNIT, s)))]) {
      const models = modelsOf(list);
      expect(models.filter((model) => model.piece === file.weirPiece)).toEqual(made);
      expect(models.slice(-all.length)).toEqual(all);
      for (const weir of made) expect(models.filter((model) => model.part === weir.part && model.piece === undefined)).toEqual([stone(sources, file.weirs[made.indexOf(weir)].of)]);
    }
  });

  it('are drawn and never walked: the walk has no floor at their height where they lie, and no solid of this unit there (a trunk of the crossing stands in the left one\'s outer corner, as the layout has it)', () => {
    fronts().forEach((weir, i) => {
      const solid = solidOf(file.weirs[i].of);
      const top = weir.pose.p[1] + solid.size[1];
      for (const dx of [-0.4, 0, 0.4]) for (const dz of [-0.4, 0, 0.4]) {
        const [x, z] = [weir.pose.p[0] + dx * solid.size[0], weir.pose.p[2] + dz * solid.size[2]];
        expect(world.ground.floors.filter((f) => inside(f.shape, x, z) && Math.abs(topOf(f.shape) - top) < 0.5)).toEqual([]);
        expect(world.ground.solids.filter((s) => s.id.startsWith(`${UNIT}.`) && inside(s.shape, x, z) && topOf(s.shape) > top - 0.5)).toEqual([]);
      }
    });
  });
});

describe("the rims of the causeway's own water", () => {
  it('are lengths of the flight\'s side walls\' own stone: each the wall\'s own made file, files by tier, a piece of the wall\'s own part with a number of its own, never scaled, its foot under the row\'s place and its top at the row\'s height', () => {
    const made = rims(sources);
    expect(made.length).toBe(file.rims.length);
    expect(new Set(file.rims.map((rim) => rim.of))).toEqual(new Set(['Flight side wall, left', 'Flight side wall, right']));
    made.forEach((rim, i) => {
      const row = file.rims[i];
      const wall = stone(sources, row.of);
      const solid = solidOf(row.of);
      expect(rim.part).toBe(partOf(UNIT, solid.name));
      expect(rim.piece).toBe(`${file.rimPiece} ${i + 1}`);
      expect(wall.piece).toBeUndefined();
      expect({ ...rim, piece: undefined, pose: undefined }).toEqual({ ...wall, piece: undefined, pose: undefined });
      expect(rim.pose.p[0]).toBe(row.x);
      expect(rim.pose.p[2]).toBe(row.z);
      expect(rim.pose.p[1] + solid.size[1]).toBeCloseTo(row.topY, 9);
      // Turned about the upright alone, by quarter turns.
      expect(rim.pose.q[0]).toBe(0);
      expect(rim.pose.q[2]).toBe(0);
      expect(Math.abs(row.turnDeg) % 90).toBe(0);
    });
    // No two things of the list have one part and piece.
    const names = modelsOf(whole(UNIT, makeState(world, SEED, UNIT))).map((model) => `${model.part} / ${model.piece ?? ''}`);
    expect(new Set(names).size).toBe(names.length);
  });

  it('stand under the water\'s top along its sides and its back, so that none shows from above, and at the weirs\' height in the two slots at the front; all inside the water\'s own reach, none in the forecourt\'s width', () => {
    const area = areaOf(sources, UNIT);
    const sheets = upperWaters();
    const reach = { x: Math.max(...sheets.flatMap((sheet) => sheet.shape.outline.map((p) => Math.abs(p[0] + sheet.pose.p[0])))), z0: Math.min(...sheets.flatMap((sheet) => sheet.shape.outline.map((p) => p[1] + sheet.pose.p[2]))), z1: Math.max(...sheets.flatMap((sheet) => sheet.shape.outline.map((p) => p[1] + sheet.pose.p[2]))) };
    const weirTop = solidOf(file.weirs[0].of).centre[1] + solidOf(file.weirs[0].of).size[1] / 2;
    for (const row of file.rims) {
      const plan = planOf(row);
      expect(Math.max(Math.abs(plan.x0), Math.abs(plan.x1))).toBeLessThanOrEqual(reach.x + 1e-9);
      expect(Math.max(Math.abs(plan.x0), Math.abs(plan.x1))).toBeLessThanOrEqual(area.bounds!.max[0] + 1e-9);
      expect(plan.z0).toBeGreaterThanOrEqual(reach.z0 - 1e-9);
      expect(plan.z1).toBeLessThanOrEqual(reach.z1 + 1e-9);
      if (row.what === 'front slot') expect(row.topY).toBeCloseTo(weirTop, 9);
      else {
        // Under the skin, by no more than a hand's width: the water lies over it and it holds the whole depth.
        expect(row.topY).toBeLessThan(file.topY);
        expect(row.topY).toBeGreaterThan(file.topY - 0.1);
      }
      // The gate's forecourt reaches to x 5.5 each side (world/layout.json, area 4): the back is closed outside it.
      if (row.what === 'back') expect(Math.min(Math.abs(plan.x0), Math.abs(plan.x1))).toBeGreaterThanOrEqual(5.5 - 1e-9);
    }
  });

  it('close the water: with the weirs, stone stands along the whole of each side from the water\'s back to its front, and across its back from the forecourt\'s side to the water\'s side', () => {
    const plans = file.rims.map(planOf);
    const wing = solidOf(file.weirs[0].of);
    for (const sign of [-1, 1]) {
      const weir = fronts()[sign < 0 ? 0 : 1];
      // The side: a line 0.2 m inside the water's outer edge, every 5 cm from its back (z 4) to its front (z 20).
      for (let z = 4.025; z < 20; z += 0.05) {
        const x = sign * 8.8;
        const held = plans.some((plan) => x >= plan.x0 && x <= plan.x1 && z >= plan.z0 && z <= plan.z1);
        expect(held, `the side at x ${x}, z ${z.toFixed(3)}`).toBe(true);
      }
      // The front: the weir to its outer end, then the slot's stone to the water's side.
      const weirOuter = Math.abs(weir.pose.p[0]) + wing.size[0] / 2;
      for (let x = weirOuter + 0.025; x < 9; x += 0.05) {
        const held = plans.some((plan) => sign * x >= plan.x0 && sign * x <= plan.x1 && plan.z1 >= 20 - 1e-9 && plan.z0 <= weir.pose.p[2] + wing.size[2] / 2);
        expect(held, `the front at x ${(sign * x).toFixed(3)}`).toBe(true);
      }
      // The back: a line 0.2 m inside the water's back edge, every 5 cm from the forecourt's side (x 5.5) to the water's side (x 9).
      for (let x = 5.525; x < 9; x += 0.05) {
        const held = plans.some((plan) => sign * x >= plan.x0 && sign * x <= plan.x1 && 4.2 >= plan.z0 && 4.2 <= plan.z1);
        expect(held, `the back at x ${(sign * x).toFixed(3)}`).toBe(true);
      }
    }
  });

  it('are drawn and never walked: the walk has no floor at their height where they lie, and no solid of this unit there', () => {
    for (const row of file.rims) {
      const plan = planOf(row);
      for (const fx of [0.1, 0.5, 0.9]) for (const fz of [0.1, 0.5, 0.9]) {
        const [x, z] = [plan.x0 + fx * (plan.x1 - plan.x0), plan.z0 + fz * (plan.z1 - plan.z0)];
        expect(world.ground.floors.filter((f) => inside(f.shape, x, z) && Math.abs(topOf(f.shape) - row.topY) < 0.5)).toEqual([]);
        expect(world.ground.solids.filter((s) => s.id.startsWith(`${UNIT}.`) && inside(s.shape, x, z) && topOf(s.shape) > row.topY - 0.5)).toEqual([]);
      }
    }
  });
});

/** The look's surface for running water built as made files (config/look.json, surfaces.byName): named by the files' material alone, and here. */
const SURFACE = 'causeway-running-water';

describe("the causeway's running water", () => {
  it('is two made files, one a side, each as the record has it byte for byte, of one surface, the look\'s for running water, with the marks that surface reads', () => {
    const made = falls();
    expect(made.length).toBe(2);
    expect(fallsRecord.files.map((row) => row.side)).toEqual(['left', 'right']);
    const look = JSON.parse(readFileSync(resolve(ROOT, 'config', 'look.json'), 'utf8')) as { surfaces: { byName: Record<string, unknown> } };
    expect(Object.keys(look.surfaces.byName)).toContain(SURFACE);
    made.forEach((model, i) => {
      const row = fallsRecord.files[i];
      expect(model).toEqual({ is: 'model', part: partOf(UNIT, row.of), unit: UNIT, standIn: false, piece: fallsRecord.piece, file: row.file, pose: { p: [0, 0, 0], q: [0, 0, 0, 1] } });
      expect(row.file.startsWith(`public/models/${UNIT}/`)).toBe(true);
      const bytes = readFileSync(resolve(ROOT, row.file));
      expect(bytes.length).toBe(row.bytes);
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(row.sha256);
      const json = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString('utf8')) as { materials: { name: string }[]; meshes: { primitives: { attributes: Record<string, number>; indices: number }[] }[]; accessors: { count: number; min?: number[]; max?: number[] }[]; buffers: { uri?: string }[]; images?: unknown[] };
      expect(json.materials.map((m) => m.name)).toEqual([SURFACE]);
      expect(json.buffers.every((b) => b.uri === undefined)).toBe(true);
      expect(json.images).toBeUndefined();
      const [mesh] = json.meshes;
      expect(json.meshes.length).toBe(1);
      expect(Object.keys(mesh.primitives[0].attributes).sort()).toEqual(['NORMAL', 'POSITION', 'TANGENT', 'TEXCOORD_0', '_FLOW', '_TINT']);
      expect(json.accessors[mesh.primitives[0].indices].count / 3).toBe(row.triangles);
      expect(json.accessors[mesh.primitives[0].attributes.POSITION].count).toBe(row.points);
    });
  });

  it('lies where the water runs and nowhere else: each file on its own side of the middle, between the flight\'s walls or beside them in front of its wing, from the paving\'s height down to the site\'s water, no further out than the wings and no further on than the flight\'s walls', () => {
    const layout = areaOf(sources, UNIT) as unknown as { water_level_y: number };
    const wall = solidOf('Flight side wall, left');
    const wingLeft = solidOf(file.weirs[0].of);
    fallsRecord.files.forEach((row) => {
      const sign = row.side === 'left' ? -1 : 1;
      expect(Math.sign(row.min[0])).toBe(sign);
      expect(Math.sign(row.max[0])).toBe(sign);
      expect(Math.max(Math.abs(row.min[0]), Math.abs(row.max[0]))).toBeLessThanOrEqual(Math.abs(wingLeft.centre[0]) + wingLeft.size[0] / 2);
      expect(row.min[1]).toBeGreaterThan(layout.water_level_y);
      expect(row.max[1]).toBeLessThan(0.05);
      // From a hand's width behind the wing's lip (z 20) to the end of the flight's walls.
      expect(row.min[2]).toBeGreaterThanOrEqual(wingLeft.centre[2] + wingLeft.size[2] / 2 - 0.2);
      expect(row.max[2]).toBeLessThanOrEqual(wall.centre[2] + wall.size[2] / 2);
    });
  });

  it('is the same in every state of the way: nothing of it reads a tick or a state', () => {
    const made = falls();
    for (const list of [whole(UNIT, makeState(world, SEED, UNIT)), ...wayStates().map((s) => whole(UNIT, stateIn(UNIT, s)))]) {
      expect(modelsOf(list).filter((model) => model.piece === fallsRecord.piece)).toEqual(made);
    }
  });

  // The lead's rulings MM2, 2.3 and 2.4 (the deputy's note n4852, Dec 13, 2026).
  it('is made by a script under pipeline/ and by none in the unit\'s folder: each file names its maker, the maker stands there, the record names the same one, and the folder holds no script', () => {
    const makers = fallsRecord.files.map((row) => {
      const bytes = readFileSync(resolve(ROOT, row.file));
      return (JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString('utf8')) as { asset: { generator: string } }).asset.generator;
    });
    expect(new Set(makers).size).toBe(1);
    const [maker] = makers;
    expect(maker.startsWith('pipeline/')).toBe(true);
    expect(maker.endsWith('.py')).toBe(true);
    expect(existsSync(resolve(ROOT, maker))).toBe(true);
    expect(fallsRecord.note.startsWith(`Written by ${maker};`)).toBe(true);
    const scripts = (readdirSync(resolve(ROOT, 'src', 'scenes', UNIT), { recursive: true }) as string[]).filter((name) => name.endsWith('.py'));
    expect(scripts).toEqual([]);
  });

  it('stands in the parts list as a piece of the flight\'s wall of its side: that wall\'s row names the file, once, and no other row of the list names it', () => {
    const rows = (JSON.parse(readFileSync(resolve(ROOT, 'src', 'scenes', UNIT, 'parts.json'), 'utf8')) as { parts: { id: string; name: string; state: string; madeOf: { files?: string[] } }[] }).parts;
    expect(fallsRecord.files.map((row) => row.of)).toEqual(['Flight side wall, left', 'Flight side wall, right']);
    for (const row of fallsRecord.files) {
      const naming = rows.filter((part) => (part.madeOf.files ?? []).includes(row.file));
      expect(naming.map((part) => part.id), row.file).toEqual([partOf(UNIT, row.of)]);
      expect(naming[0].name).toBe(row.of);
      expect(naming[0].state).toBe('built');
      expect((naming[0].madeOf.files ?? []).filter((path) => path === row.file).length).toBe(1);
    }
  });
});
