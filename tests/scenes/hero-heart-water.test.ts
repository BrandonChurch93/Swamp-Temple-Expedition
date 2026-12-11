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
      // It lies as the stand-in sheet of the same state lies: the same shape and the same pose.
      const under = greySheetOf(part, state);
      expect(under.length, `${id}: the stand-in sheet of the state`).toBe(1);
      expect(built[0], id).toEqual(builtWaterOf(under[0]));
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
