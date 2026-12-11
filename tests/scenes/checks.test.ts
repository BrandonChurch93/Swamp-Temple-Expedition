// The check of the layout (tests/scenes/checks.ts, layoutFaults) on the boardwalk's real list, for a water that is
// drawn as a stand-in sheet or as a built sheet (the plan for a built sheet of water, agent/core-state-report
// 271087dba, plan-built-water.md, section 5, view 5): it reads the built sheets of the drawing itself, holds the same
// sums on both kinds, and a drawing that hands no sheet of a water fails as it did. Everything is read by code: the
// layout, the config, the scene's own drawing. No picture is made.
import { afterAll, describe, expect, it } from 'vitest';
import { builtWaterOf, standInsOf, type BuiltModel, type DrawList, type StandIn, type WaterShape } from '../../src/core/draw.ts';
import { areaOf, partOf, roleOf } from '../../src/scenes/area.ts';
import { UNIT, type BoardwalkSlot } from '../../src/scenes/boardwalk/system.ts';
import { cutStandIns, stillStandIns } from '../../src/scenes/standins.ts';
import { makeState } from '../../src/walk/state.ts';
import { builtSheetsOf, drawingOf, drawn, layoutFaults, SEED, sources, world, type BuiltSheet } from './checks.ts';

type Sheet = StandIn & { shape: WaterShape };
const isSheet = (thing: StandIn): thing is Sheet => thing.shape.kind === 'water';

// The boardwalk hands its water in as a built sheet now (the lead's ruling of Dec 10, 2026, 11:50 PM MT, on ruling
// W3). The cases below are of the check, on the scene's list with that water a stand-in: for this file the scene's
// drawing is read with its built sheet turned back into the stand-in sheet it is made from (the same part, shape and
// pose), so every expectation stands as it stood. What the scene itself draws is pinned in the first case.
const scene = drawingOf(UNIT);
const sceneDraw = scene.draw;
scene.draw = (slot, tick, w) => sceneDraw(slot, tick, w).map((t) => (t.is === 'water' ? stillStandIns(sources, UNIT).find((s) => s.part === t.part) ?? t : t));
afterAll(() => { scene.draw = sceneDraw; });

// The boardwalk as it starts, and the list its own test hands the check (src/scenes/boardwalk/boardwalk.test.ts 29 to
// 37): its stand-ins, and the layout's own stand-in of every part a model stands for.
const state = makeState(world, SEED, UNIT);
const real: DrawList = drawn(UNIT, state);
const models = real.filter((t): t is BuiltModel => t.is === 'model');
const replaced = [...stillStandIns(sources, UNIT), ...cutStandIns((state.slots[UNIT] as BoardwalkSlot).curtain, world, UNIT)].filter((t) => models.some((m) => m.part === t.part));
const handed: StandIn[] = [...standInsOf(real), ...replaced];

// The waters of the boardwalk's area, by the layout and the config's kinds alone.
const waters = areaOf(sources, UNIT).solids.filter((solid) => roleOf(sources, UNIT, solid.kind) === 'waters');
const water = waters[0];
const part = partOf(UNIT, water.name);
const sheet = standInsOf(real).filter(isSheet).find((t) => t.part === part) as Sheet;

/** The same sheet as built: its part, unit, shape and pose unchanged, the kind and the flag turned. */
const builtOf = (s: Sheet): BuiltSheet => ({ is: 'water', part: s.part, unit: s.unit, standIn: false, shape: s.shape, pose: s.pose });
/** The list handed in without the water's stand-in sheet, as a scene hands it once its water is built. */
const without = handed.filter((t) => t.part !== part);
/** The real drawing with the water's sheet taken out, and another thing (or none) put in its place. */
const drawnWith = (...things: unknown[]): unknown[] => [...real.filter((t) => !(t.is === 'standin' && t.part === part)), ...things];
const moved = (s: BuiltSheet, by: readonly [number, number, number]): BuiltSheet => ({ ...s, pose: { ...s.pose, p: [s.pose.p[0] + by[0], s.pose.p[1] + by[1], s.pose.p[2] + by[2]] } });

describe('the check of the layout on the boardwalk\'s real list (view 5 of the plan for a built sheet of water)', () => {
  it('the scene itself hands its water in as a built sheet: once, in the shape and at the place of the stand-in sheet it is made from, nowhere as a stand-in, and the check names nothing; the cases below read it turned back', () => {
    const itself = sceneDraw(state.slots[UNIT] as never, state.tick, world);
    expect(builtSheetsOf(itself)).toEqual([builtWaterOf(sheet)]);
    expect(standInsOf(itself).filter((t) => t.part === part || isSheet(t))).toEqual([]);
    expect((itself as unknown as { part?: string }[]).filter((t) => t.part === part)).toHaveLength(1);
    expect(layoutFaults(UNIT, without, itself)).toEqual([]);
  });

  it('reads the real list whole: the area has one water, the scene (read so) draws it as one stand-in sheet and no built sheet, and the check names nothing', () => {
    expect(waters.map((w) => w.name)).toEqual([water.name]);
    expect(standInsOf(real).filter(isSheet).map((t) => t.part)).toEqual([part]);
    expect(builtSheetsOf(real)).toEqual([]);
    expect(handed.filter((t) => t.part === part)).toEqual([sheet]);
    expect(layoutFaults(UNIT, handed)).toEqual([]);
    expect(layoutFaults(UNIT, handed, real)).toEqual([]);
  });

  it('takes a built sheet of the water from the drawing itself: the same list with the water\'s sheet turned built, and no stand-in of it handed in, names nothing', () => {
    expect(layoutFaults(UNIT, without, drawnWith(builtOf(sheet)))).toEqual([]);
  });

  it('still fails a drawing that hands no sheet of the water, in either kind', () => {
    expect(layoutFaults(UNIT, without, drawnWith())).toEqual([`"${water.name}" is drawn 0 times`]);
    expect(layoutFaults(UNIT, without, [])).toEqual([`"${water.name}" is drawn 0 times`]);
    // The real drawing, read by default, holds no built sheet: a caller that hands no stand-in of the water fails.
    expect(layoutFaults(UNIT, without)).toEqual([`"${water.name}" is drawn 0 times`]);
  });

  it('names a water that is drawn in both kinds, and one whose built sheet stands twice', () => {
    expect(layoutFaults(UNIT, handed, drawnWith(sheet, builtOf(sheet)))).toEqual([`"${water.name}" is drawn 2 times`]);
    expect(layoutFaults(UNIT, without, drawnWith(builtOf(sheet), builtOf(sheet)))).toEqual([`"${water.name}" is drawn 2 times`]);
  });

  it('holds a built sheet to the layout\'s place, height, size and turn, by the sums a stand-in sheet is held to', () => {
    const built = builtOf(sheet);
    for (const by of [[0.01, 0, 0], [0, 0.01, 0], [0, -0.01, 0], [0, 0, 0.01]] as const) {
      expect(layoutFaults(UNIT, without, drawnWith(moved(built, by))), by.join(' ')).toEqual([`"${water.name}" is not at the layout's place`]);
    }
    const wider: BuiltSheet = { ...built, shape: { ...built.shape, outline: built.shape.outline.map(([x, z]) => [x * 1.01, z] as [number, number]) } };
    const shifted: BuiltSheet = { ...built, shape: { ...built.shape, outline: built.shape.outline.map(([x, z]) => [x, z + 0.01] as [number, number]) } };
    expect(layoutFaults(UNIT, without, drawnWith(wider))).toEqual([`"${water.name}" has not the layout's size`]);
    expect(layoutFaults(UNIT, without, drawnWith(shifted))).toEqual([`"${water.name}" has not the layout's size`]);
    const half = ((water.turn_y_deg ?? 0) + 10) * Math.PI / 360;
    const turned: BuiltSheet = { ...built, pose: { ...built.pose, q: [0, Math.sin(half), 0, Math.cos(half)] } };
    expect(layoutFaults(UNIT, without, drawnWith(turned))).toEqual([`"${water.name}" is not turned as the layout turns it`]);
    // The same four on the stand-in sheet, as the check read them before: the two kinds are named alike.
    const grey = (s: Sheet): StandIn[] => [...without, s];
    expect(layoutFaults(UNIT, grey({ ...sheet, pose: { ...sheet.pose, p: [sheet.pose.p[0], sheet.pose.p[1] + 0.01, sheet.pose.p[2]] } }), drawnWith())).toEqual([`"${water.name}" is not at the layout's place`]);
    expect(layoutFaults(UNIT, grey({ ...sheet, shape: wider.shape }), drawnWith())).toEqual([`"${water.name}" has not the layout's size`]);
  });

  it('names a built sheet that lies where the layout has no water, and a thing that says it is one and is not', () => {
    // A still thing of the area that is no water and that the scene draws as a grey stand-in today.
    const dry = areaOf(sources, UNIT).solids.find((solid) => roleOf(sources, UNIT, solid.kind) === 'solids' && !solid.moves && handed.filter((t) => t.part === partOf(UNIT, solid.name) && t.piece === undefined).length === 1);
    if (!dry) throw new Error('tests/scenes/checks.test.ts: the boardwalk has no still thing drawn once that is no water.');
    const dryPart = partOf(UNIT, dry.name);
    const over: BuiltSheet = { ...builtOf(sheet), part: dryPart };
    expect(layoutFaults(UNIT, handed.filter((t) => t.part !== dryPart), [...real, over])).toContain(`"${dry.name}" is drawn as water and is none`);
    // A thing that says `is: 'water'` and carries the stand-in's flag, another unit, or no water's shape, is named
    // and does not count as the water's sheet.
    const built = builtOf(sheet);
    const flagged = { ...built, standIn: true };
    const strange = { ...built, unit: 'landing' };
    const box = { ...built, shape: { kind: 'box', size: [1, 1, 1] } };
    expect(layoutFaults(UNIT, without, drawnWith(flagged))).toEqual([`a built sheet of water of the drawing ("${part}") is not one of ${UNIT} that carries the flag false`]);
    expect(layoutFaults(UNIT, without, drawnWith(strange))).toEqual([`a built sheet of water of the drawing ("${part}") is not one of ${UNIT} that carries the flag false`]);
    expect(layoutFaults(UNIT, without, drawnWith(box))).toEqual([`a built sheet of water of the drawing ("${part}") has not a water's shape and a pose`, `"${water.name}" is drawn 0 times`]);
  });

  it('reads, where a test names no drawing, what the unit itself draws as it starts: with the scene handing its water built, the list the boardwalk\'s test hands in today names the water twice, and the same list without the water\'s stand-in names nothing', () => {
    const drawing = drawingOf(UNIT);
    const was = drawing.draw;
    drawing.draw = (slot, tick, w) => was(slot, tick, w).map((t) => (t.is === 'standin' && t.part === part && isSheet(t) ? builtOf(t) as unknown as StandIn : t));
    try {
      expect(builtSheetsOf(drawn(UNIT, state)).map((t) => t.part)).toEqual([part]);
      expect(layoutFaults(UNIT, without)).toEqual([]);
      expect(layoutFaults(UNIT, handed)).toEqual([`"${water.name}" is drawn 2 times`]);
    } finally {
      drawing.draw = was;
    }
    expect(builtSheetsOf(drawn(UNIT, state))).toEqual([]);
    expect(layoutFaults(UNIT, handed)).toEqual([]);
  });

  it('takes no thing that is not a stand-in in the list handed in: a built sheet put among the stand-ins is named there, as a model is', () => {
    const faults = layoutFaults(UNIT, [...without, builtOf(sheet) as unknown as StandIn], drawnWith());
    expect(faults).toContain(`a thing of the list is no stand-in of ${UNIT}`);
    expect(faults).toContain(`"${water.name}" is drawn 0 times`);
    expect(layoutFaults(UNIT, [...handed, models[0] as unknown as StandIn])).toContain(`a thing of the list is no stand-in of ${UNIT}`);
  });
});
