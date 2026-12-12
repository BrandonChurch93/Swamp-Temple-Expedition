// The heart's two sheets of water, handed in by the contract's built form (src/core/draw.ts, `builtWaterOf`; the
// lead's ruling of Dec 10, 2026, 11:50 PM MT, on ruling W3): in every state of the heart on the way each is drawn
// once, as a built sheet of water that carries the flag false, at the place and in the shape the stand-in sheet of
// the same state has, and nowhere as a stand-in; and its row reads built, by code, as ruling W3 asks of a water
// drawn so. A first pass, unjudged: the unit's number is not touched and nothing here says the water is done.
// By node alone: no page, no picture.
import { describe, expect, it } from 'vitest';
import { builtWaterOf, faultsOf, standInsOf, waterSheetsOf, type StandIn } from '../../src/core/draw.ts';
import { makeState } from '../../src/walk/state.ts';
import { areaOf, partOf } from '../../src/scenes/area.ts';
import { goneDrawing } from '../../src/scenes/logrun/takes.ts';
import { BETWEEN, PUDDLE, RIM, puddleOf, rimIn } from '../../src/scenes/heart/puddle.ts';
import { builtByCode, builtSheetsOf, drawn, partsFaults, partsFileOf, SEED, sources, stateIn, statesOnTheWay, world } from './checks.ts';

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
