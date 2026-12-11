// The rising water of the escape, handed in by the contract's built form (src/core/draw.ts, `builtWaterOf`; the
// deputy's note n4056 of Dec 11, 2026, 2:31 AM MT, after the heart's waters and the lead's ruling of Dec 10, 2026,
// 11:50 PM MT, on ruling W3): in every state of the escape, and as the water rises, it is drawn once for each water
// the walk is handed, as a built sheet of water that carries the flag false, in the shape and at the place of the
// stand-in sheet of the same slot after that sheet is lowered with its room, and nowhere as a stand-in; and its row
// reads built, by code. A first pass, unjudged: the unit's number is not touched, nothing here says the water is
// done, and its spray is not drawn. The torrents and the swamp over the temple are not held here.
// By node alone: no page, no picture.
//
// Run alone: npx vitest run tests/scenes/escape-waters.test.ts
import { describe, expect, it } from 'vitest';
import { builtWaterOf, faultsOf, standInsOf, waterSheetsOf, type DrawList, type StandIn } from '../../src/core/draw.ts';
import { drawing, greyDrawing, risingOf } from '../../src/scenes/escape/draw.ts';
import { goesDown, sinkingOf } from '../../src/scenes/escape/sinking.ts';
import { mechanism, rising, UNIT, waterOf, type EscapeSlot } from '../../src/scenes/escape/system.ts';
import { slotAt, statesOf, withSink } from '../../src/scenes/logrun/blockout.ts';
import { builtByCode, builtSheetsOf, partsFaults, partsFileOf, SEED, sources, world } from './checks.ts';

const NAME = 'The rising water';
const NOTE = '(first pass, unjudged: handed in as a built sheet of water by builtWaterOf; no spray this pass)';
const UPS = [0, 0.4, 1.1];
const states = statesOf(world.table, sources, UNIT);
const at = (id: string, up = 0): EscapeSlot => { const slot = slotAt(mechanism, world, SEED, id); return { ...slot, surfaceYM: slot.surfaceYM + up }; };
/** Every slot the cases read: each state of the escape, with the water where it stands there and risen. */
const slots = states.flatMap((state) => UPS.map((up) => ({ name: `${state.id}, the water ${up} m up`, slot: at(state.id, up) })));
/** The temple as far down as it goes: the sink of a slot whose rooms have gone down whole. */
const sinking = sinkingOf(world);
const sunk = (slot: EscapeSlot): EscapeSlot => withSink(slot, { fromM: sinking.fromM, downM: sinking.settledM });
/** The stand-in sheets of the rising water as the escape's grey drawing has them at a slot: lowered with their room. */
const greySheets = (slot: EscapeSlot | undefined): StandIn[] => standInsOf(greyDrawing(slot, world)).filter((t) => t.part === rising.part);
const mineOf = (list: DrawList) => (list as unknown as { is: string; part: string }[]).filter((t) => t.part === rising.part);

/**
 * The faults of a list against the rule of this file at a slot: the rising water once for each water the walk is
 * handed, each the built sheet of the grey drawing's sheet (the same shape and pose, the flag false), and no thing
 * of that part in any other kind.
 */
function risingFaults(list: DrawList, slot: EscapeSlot | undefined): string[] {
  const faults: string[] = [];
  const of = slot ?? mechanism.rest(world);
  const handed = waterOf(of, world).length;
  const under = greySheets(slot);
  const built = builtSheetsOf(list).filter((t) => t.part === rising.part);
  if (under.length !== handed) faults.push(`the grey drawing has ${under.length} sheets, and the walk is handed ${handed}`);
  if (mineOf(list).length !== handed) faults.push(`it is drawn ${mineOf(list).length} times, and the walk is handed ${handed}`);
  if (standInsOf(list).some((t) => t.part === rising.part)) faults.push('it is drawn as a stand-in');
  if (built.length !== handed) faults.push(`${built.length} built sheets of it are drawn, and the walk is handed ${handed}`);
  for (const sheet of built) if ((sheet as { standIn?: unknown }).standIn !== false) faults.push('a built sheet of it carries no flag false');
  if (JSON.stringify(built) !== JSON.stringify(under.map((sheet) => builtWaterOf(sheet)))) faults.push('its built sheets are not the stand-in sheets of the slot, turned');
  return faults;
}

describe('the escape: its rising water is handed in as a built sheet', () => {
  it('once for each water the walk is handed, a built sheet in the shape and at the place of the stand-in sheet, nowhere a stand-in, in every state of the escape and as the water rises; none where no water stands', () => {
    expect(states.length).toBeGreaterThan(1);
    expect(risingFaults(drawing.draw(undefined, 0, world), undefined)).toEqual([]);
    expect(mineOf(drawing.draw(undefined, 0, world))).toEqual([]);
    let drawn = 0;
    for (const { name, slot } of slots) {
      const list = drawing.draw(slot, 0, world);
      expect(risingFaults(list, slot), name).toEqual([]);
      for (const sheet of builtSheetsOf(list).filter((t) => t.part === rising.part)) {
        expect([sheet.is, sheet.standIn, sheet.unit, sheet.shape.kind], name).toEqual(['water', false, UNIT, 'water']);
        // Its top is the surface the slot has, as the stand-in sheet's was.
        expect(Math.abs(sheet.pose.p[1] - slot.surfaceYM), name).toBeLessThan(1e-9);
        drawn += 1;
      }
    }
    expect(drawn).toBeGreaterThan(0);
  });

  it('fails on a broken copy: the grey sheet as it was drawn, the grey sheet beside the built one, the sheet left out, a sheet that carries the flag, a sheet left where the water started', () => {
    const wet = slots.find(({ slot }) => waterOf(slot, world).length > 0)!;
    expect(wet).toBeDefined();
    const list = drawing.draw(wet.slot, 0, world);
    expect(risingFaults(list, wet.slot)).toEqual([]);
    const turnedBack = list.map((t) => (t.is === 'water' && t.part === rising.part ? ({ ...t, is: 'standin', standIn: true } as unknown as StandIn) : t));
    expect(risingFaults(turnedBack, wet.slot)).not.toEqual([]);
    expect(risingFaults([...list, ...greySheets(wet.slot)], wet.slot)).not.toEqual([]);
    expect(risingFaults(list.filter((t) => !mineOf([t]).length), wet.slot)).not.toEqual([]);
    expect(risingFaults(list.map((t) => (t.is === 'water' && t.part === rising.part ? ({ ...t, standIn: true } as unknown as typeof t) : t)), wet.slot)).not.toEqual([]);
    expect(risingFaults(list, { ...wet.slot, surfaceYM: wet.slot.surfaceYM + 1 })).not.toEqual([]);
    // And a list with the sheet where no water stands.
    expect(risingFaults(list, undefined)).not.toEqual([]);
  });

  it('goes down with its room: with the temple down the built sheet lies lower than the sheet `risingOf` gives by what its room is down, and a sheet turned before it is lowered is caught', () => {
    const down = goesDown(world);
    expect(sinking.settledM).toBeGreaterThan(0);
    let lowered = 0;
    for (const { name, slot } of slots) {
      const deep = sunk(slot);
      const before = risingOf(deep, world);
      const list = drawing.draw(deep, 0, world);
      expect(risingFaults(list, deep), name).toEqual([]);
      const built = builtSheetsOf(list).filter((t) => t.part === rising.part);
      expect(built.length, name).toBe(before.length);
      before.forEach((sheet, i) => {
        const by = down(sheet.pose.p) ? sinking.settledM : 0;
        expect(built[i].pose.p, name).toEqual([sheet.pose.p[0], sheet.pose.p[1] - by, sheet.pose.p[2]]);
        expect(built[i].shape, name).toEqual(sheet.shape);
        if (by > 0) {
          lowered += 1;
          // The broken copy: the sheet turned as `risingOf` gives it, left up while its room is down.
          const leftUp = list.map((t) => (t === built[i] ? builtWaterOf(sheet) : t));
          expect(risingFaults(leftUp, deep), name).not.toEqual([]);
        }
      });
    }
    expect(lowered).toBeGreaterThan(0);
  });

  it('the whole list keeps the contract, with the temple standing and down, and no sheet of the rising water is a stand-in sheet', () => {
    const units = Object.keys(sources.config.units);
    for (const { name, slot } of slots) {
      for (const of of [slot, sunk(slot)]) {
        const list = drawing.draw(of, 0, world);
        expect(faultsOf(list, units), name).toEqual([]);
        expect(waterSheetsOf(list).filter((t) => t.part === rising.part).map((t) => t.is), name).toEqual(waterOf(of, world).map(() => 'water'));
      }
    }
  });

  it('its row reads built, by code, under the kit\'s own words for it, as ruling W3 asks of a water drawn as a built sheet, and the check names it not; read as the stand-in it was, the check names it', () => {
    const made = builtByCode();
    const file = partsFileOf(UNIT);
    const lists = slots.map(({ slot }) => drawing.draw(slot, 0, world));
    const row = file.parts.find((p) => p.id === rising.part)! as (typeof file.parts)[number] & { madeOf: { planned?: { file: string; heading: string; words: string[] }; script?: unknown } };
    expect(row).toBeDefined();
    expect([row.method, row.state, row.madeOf.by]).toEqual([rising.method, made.state, made.by]);
    expect(row.madeOf.files).toEqual(['src/core/draw.ts', 'src/scenes/escape/draw.ts']);
    expect(row.madeOf.script).toBeUndefined();
    expect(row.madeOf.planned).toEqual({ file: 'kit/03-METHOD.md', heading: rising.method, words: ['The rising water is a moving surface'] });
    // The row's note (the format has no key for one): its name is the part's name, then that it is a first pass, unjudged, how it is handed in, and that no spray is drawn.
    expect(rising.name).toBe(NAME);
    expect(row.name).toBe(`${NAME} ${NOTE}`);
    const ofMine = (faults: string[]): string[] => faults.filter((fault) => fault.startsWith(`${rising.part} `) || fault.startsWith(`${rising.part}:`));
    expect(ofMine(partsFaults(UNIT, lists, file))).toEqual([]);
    // The broken copy: the same row read as a stand-in, as it did, and the check names it.
    const old = { ...file, parts: file.parts.map((p) => (p.id === rising.part ? { ...p, state: 'stand-in', madeOf: { ...p.madeOf, by: 'stand-in' } } : p)) };
    expect(partsFaults(UNIT, lists, old).filter((fault) => fault.startsWith(`${rising.part} is drawn as a built sheet of water`)).length).toBe(1);
    // And the other way: the row as it stands over a drawing that still hands the grey sheet in.
    const greyLists = slots.map(({ slot }) => greyDrawing(slot, world));
    expect(ofMine(partsFaults(UNIT, greyLists, file))).not.toEqual([]);
  });
});
