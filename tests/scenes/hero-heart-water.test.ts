// The heart's two sheets of water, handed in by the contract's built form (src/core/draw.ts, `builtWaterOf`; the
// lead's ruling of Dec 10, 2026, 11:50 PM MT, on ruling W3): in every state of the heart on the way each is drawn
// once, as a built sheet of water that carries the flag false, at the place and in the shape the stand-in sheet of
// the same state has, and nowhere as a stand-in; and its row reads built, by code, as ruling W3 asks of a water
// drawn so. A first pass, unjudged: the unit's number is not touched and nothing here says the water is done.
// By node alone: no page, no picture.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { builtWaterOf, faultsOf, standInsOf, waterSheetsOf, type StandIn } from '../../src/core/draw.ts';
import { makeState } from '../../src/walk/state.ts';
import { areaOf, partOf } from '../../src/scenes/area.ts';
import { goneDrawing } from '../../src/scenes/logrun/takes.ts';
import { BETWEEN, PUDDLE, RIM, puddleOf, rimIn } from '../../src/scenes/heart/puddle.ts';
import { readRawConfig } from '../../src/core/config-facts.ts';
import type { WorldPicture } from '../../src/core/standins.ts';
import { areasOf } from '../../src/world/index.ts';
import { readLook } from '../../src/world/look.ts';
import { roomSheetsOf, wetRoomOf } from '../../src/world/pool.ts';
import { builtByCode, builtSheetsOf, drawn, partsFaults, partsFileOf, ROOT, SEED, sources, stateIn, statesOnTheWay, world } from './checks.ts';

const UNIT = 'heart';
const NAMES = ['Water at the foot of the steps', 'Puddle in front of the altar'];
const parts = NAMES.map((name) => partOf(UNIT, name));
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
/** The heart as it starts, and as it stands in each state on the way. */
const states = [['as it starts', makeState(world, SEED, UNIT)] as const, ...statesOnTheWay(UNIT).map((id) => [id, stateIn(UNIT, id)] as const)];
/** The stand-in sheet the heart's grey drawing gives for a part in a state: where and how a sheet of it lies. */
const grey = goneDrawing(UNIT);
const greySheetOf = (part: string, state: (typeof states)[number][1]): StandIn[] =>
  standInsOf(grey.draw(state.slots[UNIT] as never, state.tick, world)).filter((t) => t.part === part && t.shape.kind === 'water');

describe('the heart: its two waters are handed in as built sheets', () => {
  it('the layout gives the heart these two waters and no third', () => {
    const waters = standInsOf(grey.draw(undefined, 0, world)).filter((t) => t.shape.kind === 'water').map((t) => t.part);
    expect([...waters].sort()).toEqual([...parts].sort());
  });

  it.each(NAMES)('%s: once, a built sheet at its place, nowhere a stand-in, in every state on the way', (name) => {
    const part = partOf(UNIT, name);
    expect(states.length).toBeGreaterThan(1);
    for (const [id, state] of states) {
      const list = drawn(UNIT, state);
      const mine = (list as unknown as { is: string; part: string }[]).filter((t) => t.part === part);
      expect(mine.length, `${id}: times drawn`).toBe(1);
      expect(standInsOf(list).filter((t) => t.part === part), `${id}: as a stand-in`).toEqual([]);
      const built = builtSheetsOf(list).filter((t) => t.part === part);
      expect(built.length, `${id}: as a built sheet`).toBe(1);
      expect([built[0].is, built[0].standIn, built[0].unit, built[0].shape.kind], id).toEqual(['water', false, UNIT, 'water']);
      // It lies as the stand-in sheet of the same state lies: the same pose and the same depth; and the same shape, but the
      // puddle, whose rim is its own inside the sheet's rectangle (the cases of the rim, below).
      const under = greySheetOf(part, state);
      expect(under.length, `${id}: the stand-in sheet of the state`).toBe(1);
      const same = builtWaterOf(under[0]);
      expect(built[0], id).toEqual(part === PUDDLE ? { ...same, shape: { ...same.shape, outline: built[0].shape.outline } } : same);
    }
  });

  it.each(NAMES)('%s: as the heart starts it lies at the top of the layout sheet', (name) => {
    const solid = areaOf(sources, UNIT).solids.find((s) => s.name === name)!;
    const [sheet] = builtSheetsOf(drawn(UNIT, makeState(world, SEED, UNIT))).filter((t) => t.part === partOf(UNIT, name));
    expect(sheet).toBeDefined();
    const top = solid.centre[1] + solid.size![1] / 2;
    expect(near(sheet.pose.p[0], solid.centre[0]) && near(sheet.pose.p[1], top) && near(sheet.pose.p[2], solid.centre[2])).toBe(true);
  });

  it('the whole list keeps the contract, and its only waters are the two built sheets', () => {
    for (const [id, state] of states) {
      const list = drawn(UNIT, state);
      expect(faultsOf(list, Object.keys(sources.config.units)), id).toEqual([]);
      expect(waterSheetsOf(list).map((t) => `${t.is} ${t.part}`).sort(), id).toEqual(parts.map((p) => `water ${p}`).sort());
    }
  });

  it('each row reads built, by code, as ruling W3 asks of a water drawn as a built sheet; the check names neither', () => {
    const made = builtByCode();
    const file = partsFileOf(UNIT);
    const lists = states.map(([, state]) => drawn(UNIT, state));
    for (const part of parts) {
      const row = file.parts.find((p) => p.id === part)!;
      expect([row.method, row.state, row.madeOf.by], part).toEqual(['Water', made.state, made.by]);
      expect(row.madeOf.files, part).toEqual(['src/core/draw.ts', 'src/scenes/heart/draw.ts']);
      // The row's note (the format has no key for one): its name is the layout's name, then that it is a first pass, unjudged, and how it is handed in.
      expect(row.name, part).toBe(`${NAMES[parts.indexOf(part)]} (first pass, unjudged: handed in as a built sheet of water by builtWaterOf)`);
      expect(partsFaults(UNIT, lists, file).filter((fault) => fault.startsWith(`${part} `) || fault.startsWith(`${part}:`)), part).toEqual([]);
    }
    // The broken copy: the same two rows read as stand-ins, as they did, and the check names both.
    const old = { ...file, parts: file.parts.map((p) => (parts.includes(p.id) ? { ...p, state: 'stand-in', madeOf: { ...p.madeOf, by: 'stand-in' } } : p)) };
    for (const part of parts) expect(partsFaults(UNIT, lists, old).filter((fault) => fault.startsWith(`${part} is drawn as a built sheet of water`)).length, part).toBe(1);
  });
});

// The puddle's rim (src/scenes/heart/puddle.ts): the pool of the heart's picture inside the rectangle of the stand-in
// sheet. By sums on the outline alone: where it lies, that it is one ring, and that it is no rectangle.
describe('the heart: the rim of the puddle in front of the altar', () => {
  type P = readonly [number, number];
  const boxOf = (ring: readonly P[]) => ({ min: [Math.min(...ring.map((p) => p[0])), Math.min(...ring.map((p) => p[1]))] as P, max: [Math.max(...ring.map((p) => p[0])), Math.max(...ring.map((p) => p[1]))] as P });
  const areaOfRing = (ring: readonly P[]) => Math.abs(ring.reduce((sum, [x, z], i) => sum + x * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * z, 0)) / 2;
  const turn = (a: P, b: P, c: P) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  /** The pairs of sides of a ring that cross each other (sides that share a point are not a pair). */
  const crossings = (ring: readonly P[]) => {
    const n = ring.length;
    const found: [number, number][] = [];
    for (let i = 0; i < n; i += 1) for (let j = i + 2; j < n; j += 1) {
      if (i === 0 && j === n - 1) continue;
      const [a, b, c, d] = [ring[i], ring[(i + 1) % n], ring[j], ring[(j + 1) % n]];
      if (turn(a, b, c) * turn(a, b, d) < 0 && turn(c, d, a) * turn(c, d, b) < 0) found.push([i, j]);
    }
    return found;
  };
  /** What is wrong with a rim laid over a stand-in sheet: nothing, for the rim that stands. */
  const rimFaults = (rim: readonly P[], sheet: readonly P[]): string[] => {
    const [box, own] = [boxOf(sheet), boxOf(rim)];
    const faults: string[] = [];
    if (rim.some(([x, z]) => x < box.min[0] - 1e-9 || x > box.max[0] + 1e-9 || z < box.min[1] - 1e-9 || z > box.max[1] + 1e-9)) faults.push('a point of the rim lies past the stand-in sheet');
    if ([0, 1].some((i) => !near(own.min[i], box.min[i]) || !near(own.max[i], box.max[i]))) faults.push('the rim does not touch each of the four sides of the stand-in sheet');
    if (crossings(rim).length > 0) faults.push('the rim crosses itself');
    if (rim.length < 24) faults.push('the rim has fewer than 24 points');
    const share = areaOfRing(rim) / areaOfRing(sheet);
    if (!(share > 0.4 && share < 0.9)) faults.push(`the rim holds ${share.toFixed(3)} of the stand-in sheet, not between 0.4 and 0.9 of it`);
    // No straight edge: no three points in a row lie on one line along a side of the sheet.
    if (rim.some((p, i) => [0, 1].some((k) => p[k] === rim[(i + 1) % rim.length][k] && p[k] === rim[(i + 2) % rim.length][k] && (near(p[k], box.min[k]) || near(p[k], box.max[k]))))) faults.push('the rim runs straight along a side of the stand-in sheet');
    return faults;
  };
  const under = () => greySheetOf(PUDDLE, makeState(world, SEED, UNIT))[0];

  it('is the puddle of the layout, and the points it is drawn through are the 26 of the record', () => {
    expect(PUDDLE).toBe(partOf(UNIT, 'Puddle in front of the altar'));
    expect(RIM.length).toBe(26);
    expect(RIM.every(([x, z]) => Math.abs(x) <= 1 && Math.abs(z) <= 1)).toBe(true);
    expect(rimIn({ min: [-1, -1], max: [1, 1] }).length).toBe(RIM.length * BETWEEN);
    // The curve goes through the points of the record: each lies within 0.03 of a point of the rim, in the measure of the pool's own box
    // (the curve swings a little past its points and is brought back to its box, so the points are not met to the last place).
    const whole = rimIn({ min: [-1, -1], max: [1, 1] });
    for (const [x, z] of RIM) expect(whole.some((p) => Math.hypot(p[0] - x, p[1] - z) < 0.03), `${x}, ${z}`).toBe(true);
  });

  it('keeps the place, the height and the depth of the stand-in sheet, in every state on the way', () => {
    for (const [id, state] of states) {
      const [sheet] = greySheetOf(PUDDLE, state);
      const [built] = builtSheetsOf(drawn(UNIT, state)).filter((t) => t.part === PUDDLE);
      expect(built.pose, id).toEqual(sheet.pose);
      expect(built.shape.depthM, id).toBe(builtWaterOf(sheet).shape.depthM);
      expect(built.shape.outline, id).toEqual(puddleOf(sheet).shape.outline);
    }
  });

  it('lies inside the stand-in sheet and touches its four sides, crosses itself nowhere, and is no rectangle', () => {
    const sheet = under();
    const rim = puddleOf(sheet).shape.outline;
    expect(rimFaults(rim, builtWaterOf(sheet).shape.outline)).toEqual([]);
    expect(faultsOf([puddleOf(sheet)], Object.keys(sources.config.units))).toEqual([]);
  });

  // The fifth case, on the lead's word of Dec 11, 2026, 7:37 PM MT: the rim's area is no less than a stated share of the
  // rectangle. Measured on the day the rim was laid: 0.9406 m2 of 1.38 m2, a share of 0.6816; the share stated is just under it.
  const SHARE_LEAST = 0.68;
  it('holds no less than 0.68 of the rectangle of the stand-in sheet, and a narrower rim is caught', () => {
    const sheet = under();
    const flat = builtWaterOf(sheet).shape.outline;
    const rim = puddleOf(sheet).shape.outline;
    expect(areaOfRing(flat)).toBeCloseTo(2.3 * 0.6, 6);
    expect(areaOfRing(rim) / areaOfRing(flat)).toBeGreaterThanOrEqual(SHARE_LEAST);
    // The broken copy: the same rim drawn in to nine tenths of its width holds less than the share.
    const mid = (flat[0][1] + flat[2][1]) / 2;
    expect(areaOfRing(rim.map(([x, z]) => [x, mid + (z - mid) * 0.9] as P)) / areaOfRing(flat)).toBeLessThan(SHARE_LEAST);
  });

  // On the same word: rings or steps drawn on the puddle stay inside the rim. The look draws a room's water, its rings
  // and the wakes of steps in it, on the triangles of the room's sheets and on nothing else (src/world/pool.ts: the
  // sheets' one geometry is `roomSheetsOf(...).triangles`, and the rings and wakes are that geometry's own colour). So
  // it is shown from the triangles: for an eye in the heart they are the puddle's alone, every corner a point of the
  // rim at the sheet's height, and together they cover the inside of the rim and nothing past it.
  const raw = readRawConfig(ROOT) as unknown as { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; engine: { standInRoundSidesCount: number } };
  const readJson = (path: string) => JSON.parse(readFileSync(resolve(ROOT, path), 'utf8'));
  const layout = readJson(raw.world.layout.path) as { areas: { id: string | number }[] };
  const look = readLook(readJson(raw.look.file), raw.look.lightGroups, layout.areas.map((a) => String(a.id)));
  const room = areasOf(layout as Parameters<typeof areasOf>[0]).find((a) => a.id === '8')!;
  const EYES = [0, 0.6, -45];
  const pictureOf = (things: unknown[]) => ({ things, eyes: { p: EYES, q: [0, 0, 0, 1] } }) as unknown as WorldPicture;
  /** Whether a point in plan lies inside a ring (a ray along x, the crossings counted). */
  const insideRing = (ring: readonly P[], x: number, z: number) => ring.reduce((odd, [ax, az], i) => {
    const [bx, bz] = ring[(i + 1) % ring.length];
    return az > z !== bz > z && x < ax + ((z - az) * (bx - ax)) / (bz - az) ? !odd : odd;
  }, false);
  /** What is wrong with the triangles the look draws a room's water on, for a rim that lies in the world at `at`. */
  const drawnFaultsOf = (triangles: ArrayLike<number>, rim: readonly P[], at: readonly number[]): string[] => {
    const faults: string[] = [];
    const ring = rim.map(([x, z]) => [x + at[0], z + at[2]] as P);
    let area = 0;
    for (let i = 0; i + 8 < triangles.length; i += 9) {
      const corners = [0, 3, 6].map((k) => [triangles[i + k], triangles[i + k + 1], triangles[i + k + 2]]);
      if (corners.some((c) => Math.abs(c[1] - at[1]) > 1e-4)) faults.push(`triangle ${i / 9} does not lie at the sheet's height`);
      if (corners.some((c) => !ring.some((p) => Math.hypot(p[0] - c[0], p[1] - c[2]) < 1e-4))) faults.push(`triangle ${i / 9} has a corner that is no point of the rim`);
      if (!insideRing(ring, (corners[0][0] + corners[1][0] + corners[2][0]) / 3, (corners[0][2] + corners[1][2] + corners[2][2]) / 3)) faults.push(`triangle ${i / 9} lies past the rim`);
      area += Math.abs((corners[1][0] - corners[0][0]) * (corners[2][2] - corners[0][2]) - (corners[2][0] - corners[0][0]) * (corners[1][2] - corners[0][2])) / 2;
    }
    if (triangles.length / 9 !== rim.length - 2) faults.push(`${triangles.length / 9} triangles, not the ${rim.length - 2} of a ring of ${rim.length} points`);
    if (Math.abs(area - areaOfRing(ring)) > 1e-3) faults.push(`the triangles hold ${area.toFixed(4)} m2 and the rim ${areaOfRing(ring).toFixed(4)} m2`);
    return faults;
  };

  it('is all the look draws its rings and the wakes of steps on: the triangles of the heart\'s water are the rim\'s, in every state on the way', () => {
    const nearM = look.water.mirrorKeepUnderM;
    let shown = 0;
    for (const [id, state] of states) {
      const list = drawn(UNIT, state) as unknown as unknown[];
      const [built] = builtSheetsOf(list as Parameters<typeof builtSheetsOf>[0]).filter((t) => t.part === PUDDLE);
      const wet = wetRoomOf(pictureOf(list), raw.engine.standInRoundSidesCount, room, nearM);
      // The temple's sinking takes the sheet down with it; where the room still holds water, it is the puddle's alone.
      if (wet === null) continue;
      const sheets = roomSheetsOf(pictureOf(list), raw.engine.standInRoundSidesCount, wet, nearM);
      expect(sheets.parts, id).toEqual([PUDDLE]);
      expect(drawnFaultsOf(sheets.triangles, built.shape.outline, built.pose.p), id).toEqual([]);
      shown += 1;
    }
    expect(shown).toBeGreaterThan(0);
    // As the heart starts the room is wet, so the case above is not passed over.
    const first = drawn(UNIT, makeState(world, SEED, UNIT)) as unknown as unknown[];
    const wet = wetRoomOf(pictureOf(first), raw.engine.standInRoundSidesCount, room, nearM);
    expect(wet).not.toBeNull();
    // The broken copy: the triangles of the rectangle, held against the rim, are caught.
    const sheet = under();
    const flat = [...first.filter((t) => (t as { part?: string }).part !== PUDDLE), builtWaterOf(sheet)];
    const old = roomSheetsOf(pictureOf(flat), raw.engine.standInRoundSidesCount, wet!, nearM);
    expect(old.parts).toEqual([PUDDLE]);
    expect(drawnFaultsOf(old.triangles, puddleOf(sheet).shape.outline, sheet.pose.p)).not.toEqual([]);
  });

  it('fails on a broken copy: the rectangle put back, a rim past the sheet, a rim that crosses itself', () => {
    const sheet = under();
    const rim = puddleOf(sheet).shape.outline;
    const flat = builtWaterOf(sheet).shape.outline;
    expect(rimFaults(flat, flat)).not.toEqual([]);
    expect(rimFaults(rim.map(([x, z]) => [x * 1.2, z] as P), flat)).toContain('a point of the rim lies past the stand-in sheet');
    const crossed = rim.map((p, i) => (i === 5 ? rim[40] : i === 40 ? rim[5] : p));
    expect(rimFaults(crossed, flat)).toContain('the rim crosses itself');
  });
});
