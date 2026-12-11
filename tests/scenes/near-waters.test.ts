// The seven sheets of water out of doors (the landing, the boardwalk, the crossing, the causeway's two, the gate's
// two), handed in by the contract's built form (src/core/draw.ts, `builtWaterOf`; the lead's ruling of Dec 10, 2026,
// 11:50 PM MT, on ruling W3; the deputy's notes n3984 and n4001): in every state of its unit on the way each is drawn
// once, as a built sheet of water that carries the flag false, in the shape and at the place the layout's own
// stand-in sheet has (src/scenes/standins.ts, `stillStandIns`), and nowhere as a stand-in; and its row reads built,
// by code, as ruling W3 asks of a water drawn so. A first pass, unjudged: no unit's number is touched and nothing
// here says a water is done. By node alone: no page, no picture.
import { describe, expect, it } from 'vitest';
import { builtWaterOf, faultsOf, standInsOf, waterSheetsOf, type StandIn } from '../../src/core/draw.ts';
import { areaOf, partOf } from '../../src/scenes/area.ts';
import { stillStandIns } from '../../src/scenes/standins.ts';
import { makeState } from '../../src/walk/state.ts';
import { builtByCode, builtSheetsOf, drawn, partsFaults, partsFileOf, SEED, sources, stateIn, statesOnTheWay, world } from './checks.ts';

/** The units out of doors, in the walk's order, and the parts of their waters as the rows name them. */
const WATERS: Record<string, string[]> = {
  landing: ['landing.swamp-water-landing'],
  boardwalk: ['boardwalk.swamp-water-boardwalk'],
  crossing: ['crossing.swamp-water-crossing'],
  causeway: ['causeway.swamp-water-causeway-left', 'causeway.swamp-water-causeway-right'],
  gate: ['gate.water-round-the-forecourt-left', 'gate.water-round-the-forecourt-right'],
};
const UNITS = Object.keys(WATERS);
/** The row's note (the format has no key for one): the row's name is the layout's name, then this. */
const NOTE = ' (first pass, unjudged: handed in as a built sheet of water by builtWaterOf)';
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;

/** The layout's own stand-in sheets of a unit, by the layout and the config's kinds alone: what each built sheet is made from. */
const greyOf = (unit: string): StandIn[] => stillStandIns(sources, unit).filter((t) => t.shape.kind === 'water');
/** The waters of a unit's area: the things of the layout those sheets are of. */
const watersOf = (unit: string) => areaOf(sources, unit).solids.filter((solid) => greyOf(unit).some((t) => t.part === partOf(unit, solid.name)));
/** A unit as it starts, and as it stands in each state on the way. */
const statesOf = (unit: string) => [['as it starts', makeState(world, SEED, unit)] as const, ...statesOnTheWay(unit).map((id) => [id, stateIn(unit, id)] as const)];
const ofPart = (part: string) => (fault: string): boolean => fault.startsWith(`${part} `) || fault.startsWith(`${part}:`);

describe('the waters out of doors are handed in as built sheets', () => {
  it('the layout gives these five units these seven waters and no other, each with one stand-in sheet to be made from', () => {
    for (const unit of UNITS) {
      expect(greyOf(unit).map((t) => t.part).sort(), unit).toEqual([...WATERS[unit]].sort());
      expect(watersOf(unit).map((solid) => partOf(unit, solid.name)).sort(), unit).toEqual([...WATERS[unit]].sort());
    }
    expect(UNITS.flatMap((unit) => WATERS[unit])).toHaveLength(7);
  });

  it.each(UNITS)('%s: each water once, a built sheet in the stand-in sheet\'s shape and at its place, nowhere a stand-in, in every state on the way', (unit) => {
    const states = statesOf(unit);
    expect(states.length).toBeGreaterThan(1);
    for (const [id, state] of states) {
      const list = drawn(unit, state);
      expect(faultsOf(list, Object.keys(sources.config.units)), `${unit}, ${id}`).toEqual([]);
      // The unit's only waters are its built sheets.
      expect(waterSheetsOf(list).map((t) => `${t.is} ${t.part}`).sort(), `${unit}, ${id}`).toEqual(WATERS[unit].map((p) => `water ${p}`).sort());
      for (const part of WATERS[unit]) {
        const mine = (list as unknown as { part: string }[]).filter((t) => t.part === part);
        expect(mine.length, `${part}, ${id}: times drawn`).toBe(1);
        expect(standInsOf(list).filter((t) => t.part === part), `${part}, ${id}: as a stand-in`).toEqual([]);
        const built = builtSheetsOf(list).filter((t) => t.part === part);
        expect(built.length, `${part}, ${id}: as a built sheet`).toBe(1);
        expect([built[0].is, built[0].standIn, built[0].unit, built[0].shape.kind], `${part}, ${id}`).toEqual(['water', false, unit, 'water']);
        const under = greyOf(unit).filter((t) => t.part === part);
        expect(under.length, part).toBe(1);
        expect(built[0], `${part}, ${id}`).toEqual(builtWaterOf(under[0]));
      }
    }
  });

  it.each(UNITS)('%s: each sheet lies at the top of its sheet of the layout, and its depth is none or above zero', (unit) => {
    const sheets = builtSheetsOf(drawn(unit, makeState(world, SEED, unit)));
    const solids = watersOf(unit);
    expect(sheets.length).toBe(solids.length);
    for (const solid of solids) {
      const top = solid.centre[1] + (solid.size?.[1] ?? 0) / 2;
      const at = sheets.filter((t) => near(t.pose.p[0], solid.centre[0]) && near(t.pose.p[1], top) && near(t.pose.p[2], solid.centre[2]));
      expect(at.length, `${unit}: ${solid.name} at ${solid.centre.join(', ')}`).toBe(1);
      expect(at[0].part, solid.name).toBe(partOf(unit, solid.name));
      expect(at[0].shape.depthM === null || at[0].shape.depthM > 0, `${at[0].part}: depth ${String(at[0].shape.depthM)}`).toBe(true);
    }
  });

  it.each(UNITS)('%s: each water\'s row reads built, by code, as ruling W3 asks of a water drawn as a built sheet, and carries its note; the check names none', (unit) => {
    const made = builtByCode();
    const file = partsFileOf(unit);
    const lists = statesOf(unit).map(([, state]) => drawn(unit, state));
    const solids = watersOf(unit);
    for (const part of WATERS[unit]) {
      const row = file.parts.find((p) => p.id === part)!;
      expect(row, part).toBeDefined();
      expect([row.method, row.state, row.madeOf.by], part).toEqual(['Water', made.state, made.by]);
      expect(row.madeOf.files, part).toEqual(['src/core/draw.ts', `src/scenes/${unit}/draw.ts`]);
      expect(row.name, part).toBe(`${solids.find((s) => partOf(unit, s.name) === part)?.name}${NOTE}`);
      expect(partsFaults(unit, lists, file).filter(ofPart(part)), part).toEqual([]);
    }
    // The broken copy: the same rows read as stand-ins, as they did, and the check names each.
    const old = { ...file, parts: file.parts.map((p) => (WATERS[unit].includes(p.id) ? { ...p, state: 'stand-in', madeOf: { ...p.madeOf, by: 'stand-in' } } : p)) };
    for (const part of WATERS[unit]) expect(partsFaults(unit, lists, old).filter((fault) => fault.startsWith(`${part} is drawn as a built sheet of water`)).length, part).toBe(1);
  });
});
