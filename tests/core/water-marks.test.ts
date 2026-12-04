// The marks on the water (kit/03-METHOD.md, Water; the lead's note n2410, Dec 4, 2026, 6:11 AM MT, point 2): whoever
// moves through the water gives a mark by its folder's drawing (`marks`, src/core/draw.ts) and draws nothing of it; the
// engine lays the marks into the picture of the tick (`waterMarks`), and the look draws them in the water's surface.
// Held here: the picture carries what the folders hand in, in the folders' order; the same tick gives the same marks
// alone and after any other ticks; a world where no folder has the member gives the picture it gave before the
// field, byte for byte; and a mark the contract finds fault in stops the picture, in words.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { START_PRESET } from '../../src/capture/presets.ts';
import { walkSeam } from '../../src/capture/walked.ts';
import { gatherDrawings, gatherHandsSlots, WorldRun } from '../../src/capture/world.ts';
import { markFaultsOf, type FolderDrawing, type WaterMark } from '../../src/core/draw.ts';
import type { TickInputs, World, WorldState } from '../../src/walk/contract.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeWorld } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';

const ROOT = resolve(__dirname, '..', '..');
const CONFIG = JSON.parse(readFileSync(resolve(ROOT, 'config', 'showcase.json'), 'utf8'));
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, gatherSystems());
const UNITS = Object.keys(sources.config.units);
/** The folders' drawings with no mark of their own, whatever the folders hand in by now: the test lays its own. */
const plain: FolderDrawing[] = gatherDrawings().map((d) => { const { marks: _marks, ...rest } = d; return rest as FolderDrawing; });
const options = { roundSides: CONFIG.engine.standInRoundSidesCount, handsSlots: gatherHandsSlots() };

/** The test's own marks: a body that moves, by the tick alone, and a ring born at tick 3 that stays where it began. */
const moving = (unit: string) => (_part: unknown, tick: number, _world: World): WaterMark[] => [{ part: `${unit}.mover`, unit, at: [tick * 0.25, -1, 40], bornTick: tick, strength: 0.75, headingDeg: 90, speedMps: 2.5 }];
const ring = (unit: string) => (_part: unknown, tick: number, _world: World): WaterMark[] => (tick < 3 ? [] : [{ part: `${unit}.stone`, unit, at: [2, -1, 50], bornTick: 3, strength: 1 }]);
const withMarks = (how: Record<number, (part: unknown, tick: number, world: World) => readonly WaterMark[]>): FolderDrawing[] => plain.map((d, i) => (how[i] ? { ...d, marks: how[i] } : d));

const pictureAt = (drawings: FolderDrawing[], ticks: number[]) => {
  const seam = walkSeam(world, drawings, options);
  const run = new WorldRun<WorldState, TickInputs>(seam, sources.config.seed, START_PRESET, sources.config.clock.tickHz);
  for (const tick of ticks) run.goTo(tick);
  return seam.picture(run.state);
};

describe('the marks on the water', () => {
  it('are in the picture of the tick as the folders hand them in, one folder after the other in the folders\' order', () => {
    expect(plain.length).toBeGreaterThan(1);
    const picture = pictureAt(withMarks({ 0: moving(UNITS[0]), 1: ring(UNITS[1]) }), [12]);
    expect(picture.tick).toBe(12);
    expect(picture.waterMarks).toEqual([
      { part: `${UNITS[0]}.mover`, unit: UNITS[0], at: [3, -1, 40], bornTick: 12, strength: 0.75, headingDeg: 90, speedMps: 2.5 },
      { part: `${UNITS[1]}.stone`, unit: UNITS[1], at: [2, -1, 50], bornTick: 3, strength: 1 },
    ]);
    // Before the ring is born the folder hands none, and the field is there with the other folder's mark alone.
    expect(pictureAt(withMarks({ 0: moving(UNITS[0]), 1: ring(UNITS[1]) }), [2]).waterMarks).toEqual([{ part: `${UNITS[0]}.mover`, unit: UNITS[0], at: [0.5, -1, 40], bornTick: 2, strength: 0.75, headingDeg: 90, speedMps: 2.5 }]);
    // A folder that has the member and hands nothing: the field is there, and empty.
    expect(pictureAt(withMarks({ 1: ring(UNITS[1]) }), [1]).waterMarks).toEqual([]);
  });

  it('are the same at a tick alone, after the ticks before it, and after a tick behind it: the engine keeps none between pictures', () => {
    const drawings = withMarks({ 0: moving(UNITS[0]), 1: ring(UNITS[1]) });
    const alone = JSON.stringify(pictureAt(drawings, [20]));
    expect(JSON.stringify(pictureAt(drawings, [1, 2, 3, 7, 19, 20]))).toBe(alone);
    expect(JSON.stringify(pictureAt(drawings, [45, 20]))).toBe(alone);
    expect(JSON.parse(alone).waterMarks.length).toBe(2);
  });

  it('leave the picture byte for byte as it is where no folder has the member, and add one field alone where one has', () => {
    const before = pictureAt(plain, [12]);
    expect(Object.hasOwn(before, 'waterMarks')).toBe(false);
    const after = pictureAt(withMarks({ 0: moving(UNITS[0]) }), [12]);
    const { waterMarks, ...rest } = after;
    expect(waterMarks).toHaveLength(1);
    expect(JSON.stringify(rest)).toBe(JSON.stringify(before));
  });

  it('stop the picture, in words, where a mark is not one of the contract', () => {
    const good: WaterMark = { part: 'a.b', unit: UNITS[0], at: [0, 0, 0], bornTick: 5, strength: 0.5 };
    expect(markFaultsOf([good], 5, UNITS)).toEqual([]);
    expect(markFaultsOf([{ ...good, bornTick: 6 }], 5, UNITS).join(' ')).toMatch(/born at tick 6/);
    expect(markFaultsOf([{ ...good, bornTick: 1.5 }], 5, UNITS).join(' ')).toMatch(/born at tick 1.5/);
    expect(markFaultsOf([{ ...good, strength: 2 }], 5, UNITS).join(' ')).toMatch(/strength 2/);
    expect(markFaultsOf([{ ...good, unit: 'no-such-unit' }], 5, UNITS).join(' ')).toMatch(/no key of `units`/);
    expect(markFaultsOf([{ ...good, at: [0, Number.NaN, 0] }], 5, UNITS).join(' ')).toMatch(/no place of three numbers/);
    expect(markFaultsOf([{ ...good, speedMps: -1 }], 5, UNITS).join(' ')).toMatch(/speed -1/);
    expect(markFaultsOf([{ ...good, colour: 'white' }], 5, UNITS).join(' ')).toMatch(/`colour`/);
    expect(markFaultsOf('none', 5, UNITS)).toEqual(['The marks on the water are not a list.']);
    const bad = withMarks({ 0: () => [{ ...good, bornTick: 99 }] });
    expect(() => pictureAt(bad, [5])).toThrow(/hands over marks on the water the drawing contract finds fault in at tick 5/);
  });
});
