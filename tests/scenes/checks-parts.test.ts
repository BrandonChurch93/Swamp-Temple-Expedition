// The check of a unit's parts.json (tests/scenes/checks.ts, partsFaults) on the boardwalk's real list and its real
// parts.json, for a water that is drawn as a stand-in sheet or as a built sheet (the plan for a built sheet of water,
// agent/core-state-report 271087dba, plan-built-water.md, section 5, view 5, its second half; the lead's ruling W3 of
// Dec 9, 2026): the row's word is held against the kind drawn, both ways. Everything is read by code: the layout, the
// config, the scene's own drawing, the folder's parts.json. No picture is made.
import { afterAll, describe, expect, it } from 'vitest';
import { builtWaterOf, standInsOf, type BuiltModel, type DrawList, type StandIn, type WaterShape } from '../../src/core/draw.ts';
import { areaOf, partOf, roleOf } from '../../src/scenes/area.ts';
import { UNIT } from '../../src/scenes/boardwalk/system.ts';
import { makeState } from '../../src/walk/state.ts';
import { stillStandIns } from '../../src/scenes/standins.ts';
import { builtByCode, builtSheetsOf, drawingOf, drawn, partsFaults as checkParts, partsFileOf, SEED, sources, world, type BuiltSheet, type PartsFile } from './checks.ts';

type Sheet = StandIn & { shape: WaterShape };
const isSheet = (thing: StandIn): thing is Sheet => thing.shape.kind === 'water';
type Row = PartsFile['parts'][number];

// The boardwalk hands its water in as a built sheet now, and its row reads built, by code (the lead's ruling of Dec
// 10, 2026, 11:50 PM MT, on ruling W3). The cases below are of the check, on the scene's list and file with that
// water a stand-in: for this file the scene's drawing is read with its built sheet turned back into the stand-in
// sheet it is made from (the same part, shape and pose), and its parts.json with that water's row read as the
// stand-in row it was, so every expectation stands as it stood. What the scene itself draws, and what its row reads
// on disk, is pinned in the first case.
const scene = drawingOf(UNIT);
const sceneDraw = scene.draw;
scene.draw = (slot, tick, w) => sceneDraw(slot, tick, w).map((t) => (t.is === 'water' ? stillStandIns(sources, UNIT).find((s) => s.part === t.part) ?? t : t));
afterAll(() => { scene.draw = sceneDraw; });
const onDisk = partsFileOf(UNIT);

// The boardwalk as it starts: its own drawing, and its parts.json as it lies in its folder.
const start = makeState(world, SEED, UNIT);
const real: DrawList = drawn(UNIT, start);
const models = real.filter((t): t is BuiltModel => t.is === 'model');
const file: PartsFile = { ...onDisk, parts: onDisk.parts.map((p) => (builtSheetsOf(sceneDraw(start.slots[UNIT] as never, start.tick, world)).some((t) => t.part === p.id) ? { ...p, state: 'stand-in', madeOf: { ...p.madeOf, by: 'stand-in' } } : p)) };
/** The check, reading that file where a case names none. */
const partsFaults = (unit: string, lists: readonly DrawList[], of: PartsFile = file): string[] => checkParts(unit, lists, of);

// The water of the boardwalk's area, by the layout and the config's kinds alone; its sheet in the drawing; its row.
const waters = areaOf(sources, UNIT).solids.filter((solid) => roleOf(sources, UNIT, solid.kind) === 'waters');
const part = partOf(UNIT, waters[0].name);
const sheet = standInsOf(real).filter(isSheet).find((t) => t.part === part) as Sheet;
const row = file.parts.find((p) => p.id === part) as Row;

// The words the config gives a row made by code, a row made by a script, and a stand-in staged in code.
const made = builtByCode();
const partsOf = (sources.config as unknown as { tools: { parts: { madeBy: Record<string, string[]>; scriptMade: string } } }).tools.parts;
const staged = partsOf.madeBy['stand-in'].find((by) => by !== 'stand-in') as string;

/** The same sheet as built: its part, unit, shape and pose unchanged, the kind and the flag turned. */
const builtOf = (s: Sheet): BuiltSheet => ({ is: 'water', part: s.part, unit: s.unit, standIn: false, shape: s.shape, pose: s.pose });
/** The real drawing with the water's sheet taken out, and other things (or none) put in its place. */
const drawnWith = (...things: unknown[]): DrawList => [...real.filter((t) => !(t.is === 'standin' && t.part === part)), ...things] as DrawList;
/** The folder's parts.json with one row changed, or (with `null`) taken out. */
const fileWith = (id: string, change: Partial<Row> | null): PartsFile => ({ ...file, parts: file.parts.flatMap((p) => (p.id !== id ? [p] : change === null ? [] : [{ ...p, ...change }])) });
const turnedBuilt: Partial<Row> = { state: made.state, madeOf: { ...row.madeOf, by: made.by } };

/** The faults that name the water's part, and the rest. */
const ofWater = (faults: string[]): string[] => faults.filter((f) => f.startsWith(`${part} `) || f.startsWith(`${part}:`));
const rest = (faults: string[]): string[] => faults.filter((f) => !ofWater([f]).length);
// What the check says of the boardwalk as it stands: the rows of the parts a model stands for, which the units'
// tests take out by the same rule (src/scenes/crossing/crossing.test.ts 42) and hold by their own lines.
const today = partsFaults(UNIT, [real]);

const builtWord = `${part} is drawn as a built sheet of water and its row reads`;
const greyWord = `${part} is drawn as a stand-in sheet of water and its row reads`;

describe('the check of parts.json on the boardwalk\'s real list: the row\'s word against the kind drawn, for water (view 5 of the plan for a built sheet of water, its second half)', () => {
  it('the scene itself hands its water in as a built sheet: once, in the shape and at the place of the stand-in sheet it is made from, nowhere as a stand-in; its row on disk reads built, by code, and the check names nothing of it; the cases below read both turned back', () => {
    const itself = sceneDraw(start.slots[UNIT] as never, start.tick, world);
    expect(builtSheetsOf(itself)).toEqual([builtWaterOf(sheet)]);
    expect(standInsOf(itself).filter((t) => t.part === part || isSheet(t))).toEqual([]);
    expect((itself as unknown as { part?: string }[]).filter((t) => t.part === part)).toHaveLength(1);
    const disk = onDisk.parts.find((p) => p.id === part) as Row;
    expect([disk.method, disk.state, disk.madeOf.by]).toEqual(['Water', made.state, made.by]);
    expect(ofWater(checkParts(UNIT, [itself]))).toEqual([]);
    expect(rest(checkParts(UNIT, [itself]))).toEqual(rest(today));
  });

  it('reads the real list and the real file whole, both read so: one water, drawn as one stand-in sheet and no built sheet, its row a stand-in made by stand-in under the heading Water; the check names nothing of it, and every other fault is of a part a model stands for', () => {
    expect(waters.length).toBe(1);
    expect(standInsOf(real).filter(isSheet).map((t) => t.part)).toEqual([part]);
    expect(builtSheetsOf(real)).toEqual([]);
    expect([row.method, row.state, row.madeOf.by]).toEqual(['Water', 'stand-in', 'stand-in']);
    expect([made.state, made.by, staged]).toEqual(['built', 'code', 'staging in code']);
    expect(ofWater(today)).toEqual([]);
    expect(today.filter((fault) => !models.some((m) => fault.startsWith(`${m.part} `) || fault.startsWith(`${m.part}:`)))).toEqual([]);
    // Named with no file, the check reads the folder's own parts.json, as its three callers have it.
    expect(partsFaults(UNIT, [real], file)).toEqual(today);
  });

  it('one way: a water the scene draws as a built sheet, whose row still reads stand-in, is named', () => {
    const faults = partsFaults(UNIT, [drawnWith(builtOf(sheet))]);
    expect(ofWater(faults)).toEqual([`${builtWord} "stand-in", made by "stand-in", not "${made.state}", made by "${made.by}"`]);
    expect(rest(faults)).toEqual(today);
  });

  it('the other way: a water the scene draws as a stand-in sheet, whose row reads built, is named: as no stand-in, as every such row was, and by the kind it is drawn in', () => {
    const faults = partsFaults(UNIT, [real], fileWith(part, turnedBuilt));
    expect(ofWater(faults)).toEqual([`${part} is not a stand-in`, `${greyWord} "${made.state}", made by "${made.by}"`]);
    expect(rest(faults)).toEqual(today);
    // A row that keeps the state and names another maker is no stand-in row either.
    expect(ofWater(partsFaults(UNIT, [real], fileWith(part, { madeOf: { ...row.madeOf, by: staged } })))).toEqual([`${part} is not a stand-in`, `${greyWord} "stand-in", made by "${staged}"`]);
  });

  it('names nothing where the two agree: the sheet drawn built and the row reading built, by code; the faults of the other rows stand as they stood', () => {
    const faults = partsFaults(UNIT, [drawnWith(builtOf(sheet))], fileWith(part, turnedBuilt));
    expect(ofWater(faults)).toEqual([]);
    expect(faults).toEqual(today);
  });

  it('wants both words of a row whose water is drawn built: built by a script, a stand-in staged in code, and a fallback are each named', () => {
    const lists = [drawnWith(builtOf(sheet))];
    expect(ofWater(partsFaults(UNIT, lists, fileWith(part, { state: made.state, madeOf: { ...row.madeOf, by: partsOf.scriptMade } })))).toEqual([`${builtWord} "${made.state}", made by "${partsOf.scriptMade}", not "${made.state}", made by "${made.by}"`]);
    expect(ofWater(partsFaults(UNIT, lists, fileWith(part, { madeOf: { ...row.madeOf, by: staged } })))).toEqual([`${builtWord} "stand-in", made by "${staged}", not "${made.state}", made by "${made.by}"`]);
    expect(ofWater(partsFaults(UNIT, lists, fileWith(part, { state: 'fallback', madeOf: { ...row.madeOf, by: 'fallback' } })))).toEqual([`${builtWord} "fallback", made by "fallback", not "${made.state}", made by "${made.by}"`]);
  });

  it('still names a row that nothing draws, whatever it reads, and a built sheet whose part has no row', () => {
    expect(ofWater(partsFaults(UNIT, [drawnWith()]))).toEqual([`${part} is in parts.json and is never drawn`]);
    expect(ofWater(partsFaults(UNIT, [drawnWith()], fileWith(part, turnedBuilt)))).toEqual([`${part} is not a stand-in`, `${part} is in parts.json and is never drawn`]);
    expect(ofWater(partsFaults(UNIT, [drawnWith(builtOf(sheet))], fileWith(part, null)))).toEqual([`${part} is drawn and is not in parts.json`]);
  });

  it('names a water that is drawn in both kinds, in one list or in two, whatever its row reads', () => {
    const both = `${part} is drawn as a built sheet of water and as a stand-in`;
    const stillStandIn = [both, `${builtWord} "stand-in", made by "stand-in", not "${made.state}", made by "${made.by}"`];
    const readsBuilt = [both, `${part} is not a stand-in`, `${greyWord} "${made.state}", made by "${made.by}"`];
    for (const lists of [[drawnWith(sheet, builtOf(sheet))], [real, drawnWith(builtOf(sheet))]]) {
      expect(ofWater(partsFaults(UNIT, lists))).toEqual(stillStandIn);
      expect(ofWater(partsFaults(UNIT, lists, fileWith(part, turnedBuilt)))).toEqual(readsBuilt);
    }
  });

  it('names a sheet that says it is built and carries the flag of a stand-in, whatever its row reads', () => {
    const flagged = { ...builtOf(sheet), standIn: true };
    const word = `${part} is drawn as a sheet of water that says it is built and carries no flag false`;
    expect(ofWater(partsFaults(UNIT, [drawnWith(flagged)]))).toEqual([word, `${builtWord} "stand-in", made by "stand-in", not "${made.state}", made by "${made.by}"`]);
    expect(ofWater(partsFaults(UNIT, [drawnWith(flagged)], fileWith(part, turnedBuilt)))).toEqual([word]);
  });

  it('asks every other row to be a stand-in as it did: a row of no water that reads built, by code, and is drawn as a grey stand-in is named, and no word of water is said of it', () => {
    // The boardwalk's one stand-in row today is its water, so the row and the grey box are the test's own.
    const id = `${UNIT}.a-block-of-the-test`;
    const block: Row = { id, name: 'A block of the test', method: 'The places', state: 'stand-in', madeOf: { by: 'stand-in', files: row.madeOf.files } };
    const box: StandIn = { ...sheet, part: id, shape: { kind: 'box', size: [1, 1, 1] } };
    const withBlock = (change: Partial<Row>): PartsFile => ({ ...file, parts: [...file.parts, { ...block, ...change }] });
    expect(partsFaults(UNIT, [[...real, box]], withBlock({}))).toEqual(today);
    const faults = partsFaults(UNIT, [[...real, box]], withBlock({ state: made.state, madeOf: { ...block.madeOf, by: made.by } }));
    expect(faults.filter((f) => f.startsWith(`${id} `))).toEqual([`${id} is not a stand-in`]);
    expect(faults.filter((f) => !f.startsWith(`${id} `))).toEqual(today);
  });

  it('names an ended row whose part is drawn as a built sheet, as it names one drawn as a stand-in', () => {
    const ended: Partial<Row> = { ended: { addendum: '012', rule: 7, commit: '0000000' } };
    expect(ofWater(partsFaults(UNIT, [drawnWith(builtOf(sheet))], fileWith(part, ended)))).toEqual([`${part} is ended in parts.json and is drawn`]);
    expect(ofWater(partsFaults(UNIT, [real], fileWith(part, ended)))).toEqual([`${part} is ended in parts.json and is drawn`]);
    expect(ofWater(partsFaults(UNIT, [drawnWith()], fileWith(part, ended)))).toEqual([]);
  });
});
