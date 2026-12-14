// A folder that hands in a list of raised things beside its own (src/core/draw.ts, FolderDrawing.raised): the capture
// joins it after the folder's `draw` list, from the same part of the state, the same tick and the same world, and the
// joined list goes through the same check of the drawing contract (src/capture/world.ts, drawEach; the lead's rulings
// AAA3 and DDD1, point (e), second test, and point (f): one folder gives it, the causeway's; the deputy's notes n4876
// and n4882 of Dec 13, 2026). No picture is drawn here.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { START_PRESET } from '../../src/capture/presets.ts';
import { drawAll, drawEach, DrawingRefused, gatherDrawings } from '../../src/capture/world.ts';
import { faultsOf, type DrawThing, type FolderDrawing } from '../../src/core/draw.ts';
import { UNIT as CAUSEWAY } from '../../src/scenes/causeway/system.ts';
import type { World } from '../../src/walk/contract.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeState, makeWorld } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { smallWorld, UNREAD_WORLD, type SmallPart } from './small-world/small-world.ts';
import { smallSources } from './small-world/system.ts';

const ROOT = resolve(__dirname, '..', '..');
const real = readWalkSources(ROOT);
const units = Object.keys(smallSources(real).config.units);
const NO_TURN = [0, 0, 0, 1] as const;
/** A thing of the test's own, in the small world's unit: no part of the small world's list. */
const stone = (part: string, unit = units[0], piece?: string): DrawThing => ({ is: 'standin', part, unit, standIn: true, ...(piece === undefined ? {} : { piece }), shape: { kind: 'box', size: [1, 0.2, 1] }, pose: { p: [0, 2, -5], q: [...NO_TURN] } }) as DrawThing;
const part: SmallPart = { swingTicks: 240, taken: false };

describe('a folder that hands in a list of raised things', () => {
  it('is gathered as its draw list with the raised list after it, both in their own order, from the same part of the state, tick and world', () => {
    const base = smallWorld(units[0]);
    const asked: unknown[][] = [];
    const more = [stone('small.raised', units[0], 'one'), stone('small.raised', units[0], 'two')];
    const folder = { slot: base.slot, draw: (p: SmallPart, tick: number, world: World) => base.draw(p, tick, world), raised: (p: SmallPart, tick: number, world: World) => { asked.push([p, tick, world]); return more; } } as FolderDrawing;
    for (const tick of [0, 12]) {
      const own = base.draw(part, tick, UNREAD_WORLD);
      for (const checked of [units, undefined]) {
        asked.length = 0;
        const each = drawEach([folder], { small: part }, tick, UNREAD_WORLD, checked);
        expect(each).toEqual([{ slot: 'small', list: [...own, ...more] }]);
        expect(each[0].list.length).toBe(own.length + 2);
        expect(each[0].list.slice(0, own.length)).toEqual(own);
        expect(each[0].list.slice(own.length)).toEqual(more);
        // Asked once, with the folder's own part of the state, the tick and the world, as `draw` is.
        expect(asked.length).toBe(1);
        expect(asked[0][0]).toBe(part);
        expect(asked[0][1]).toBe(tick);
        expect(asked[0][2]).toBe(UNREAD_WORLD);
        expect(drawAll([folder], { small: part }, tick, UNREAD_WORLD, checked)).toEqual([...own, ...more]);
      }
    }
    // An empty raised list leaves the folder's list as its draw list.
    const empty = { slot: base.slot, draw: (p: SmallPart, tick: number, world: World) => base.draw(p, tick, world), raised: () => [] } as FolderDrawing;
    expect(drawEach([empty], { small: part }, 12, UNREAD_WORLD, units)).toEqual([{ slot: 'small', list: base.draw(part, 12, UNREAD_WORLD) }]);
    // Each folder's raised list follows its own draw list, before the next folder's.
    const second: FolderDrawing = { slot: 'second', draw: () => [stone('second.floor')] };
    expect(drawEach([folder, second], { small: part }, 0, UNREAD_WORLD, units).map((one) => [one.slot, one.list.length])).toEqual([['small', 11], ['second', 1]]);
  });

  it('passes the same check of the drawing contract as the draw list, as one list: a fault in the raised list is refused by the folder\'s slot, and so is a thing the two lists hold twice', () => {
    const base = smallWorld(units[0]);
    const withRaised = (raised: (p: SmallPart, tick: number, world: World) => DrawThing[]) => ({ slot: base.slot, draw: (p: SmallPart, tick: number, world: World) => base.draw(p, tick, world), raised }) as FolderDrawing;
    const refusalOf = (folder: FolderDrawing, tick: number): unknown => { try { drawEach([folder], { small: part }, tick, UNREAD_WORLD, units); return null; } catch (e) { return e; } };
    // A sound raised list passes.
    expect(refusalOf(withRaised(() => [stone('small.raised')]), 3)).toBeNull();
    // A raised thing of no unit of the config: the fault the contract finds in a draw list (tests/core/world-run.test.ts).
    const nowhere = refusalOf(withRaised(() => [stone('x', 'nowhere')]), 5);
    expect(nowhere).toBeInstanceOf(DrawingRefused);
    expect([(nowhere as DrawingRefused).slot, (nowhere as DrawingRefused).tick, (nowhere as DrawingRefused).parts]).toEqual(['small', 5, ['x']]);
    expect((nowhere as DrawingRefused).message).toMatch(/slot "small"[\s\S]*not a unit of the config/);
    // A thing of the draw list handed in once more by the raised list: the joined list is the one that is checked.
    const own = base.draw(part, 7, UNREAD_WORLD);
    const box = own.filter((thing) => thing.is === 'standin' && thing.part === 'small.box');
    expect(box.length).toBe(1);
    expect(faultsOf(own, units)).toEqual([]);
    expect(faultsOf(box, units)).toEqual([]);
    expect(faultsOf([...own, ...box], units).length).toBeGreaterThan(0);
    const twice = refusalOf(withRaised(() => box), 7);
    expect(twice).toBeInstanceOf(DrawingRefused);
    expect([(twice as DrawingRefused).slot, (twice as DrawingRefused).tick, (twice as DrawingRefused).parts]).toEqual(['small', 7, ['small.box']]);
    // Unchecked, as a draw list is where no units are handed in: nothing is refused.
    expect(drawEach([withRaised(() => box)], { small: part }, 7, UNREAD_WORLD)[0].list.length).toBe(own.length + 1);
  });

  it('is given by one folder of the repo as it stands, the causeway\'s, whose joined list passes the contract at the start of the walk', () => {
    const world = makeWorld(real, gatherSystems());
    const state = makeState(world, real.config.seed, START_PRESET);
    const drawings = gatherDrawings();
    const giving = drawings.filter((found) => typeof found.raised === 'function');
    expect(giving.map((found) => found.slot)).toEqual([CAUSEWAY]);
    const [causeway] = giving;
    const own = causeway.draw(state.slots[CAUSEWAY], state.tick, world);
    const raised = causeway.raised!(state.slots[CAUSEWAY], state.tick, world);
    expect(raised.length).toBeGreaterThan(0);
    const worldUnits = Object.keys(real.config.units);
    expect(drawEach([causeway], state.slots, state.tick, world, worldUnits)).toEqual([{ slot: CAUSEWAY, list: [...own, ...raised] }]);
    expect(faultsOf([...own, ...raised], worldUnits)).toEqual([]);
    // In the whole list the causeway's raised things stand right after its own, where its list stands among the folders'.
    const all = drawAll(drawings, state.slots, state.tick, world, worldUnits);
    expect(all).toEqual(drawings.flatMap((found) => [...found.draw(state.slots[found.slot], state.tick, world), ...(found.raised?.(state.slots[found.slot], state.tick, world) ?? [])]));
  });
});
