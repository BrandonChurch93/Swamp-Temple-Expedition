// A folder's second list (src/core/draw.ts, FolderDrawing, `raised`; src/capture/world.ts, drawEach): left out,
// the folder's list is the very list its `draw` handed over, as it was before the member stood; handed in, it is
// joined after `draw`'s list and the two are checked as one list under the one drawing contract.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { DrawList, FolderDrawing } from '../../src/core/draw.ts';
import { drawAll, drawEach, DrawingRefused } from '../../src/capture/world.ts';
import type { World } from '../../src/walk/contract.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { SMALL_RIG, smallRig, smallWorld, UNREAD_WORLD, type SmallPart } from './small-world/small-world.ts';
import { smallSources } from './small-world/system.ts';

const ROOT = resolve(__dirname, '..', '..');
const units = Object.keys(smallSources(readWalkSources(ROOT)).config.units);
const PART: SmallPart = { swingTicks: 240, taken: false };
const TICK = 12;
const small = smallWorld(units[0]) as FolderDrawing;
const rig = smallRig(units[0]) as FolderDrawing;

/** A drawing that hands over the same list object at every call, and says how it was called. */
function kept(slot: string, list: DrawList, raised?: DrawList): { drawing: FolderDrawing; calls: { which: string; part: unknown; tick: number; world: World }[] } {
  const calls: { which: string; part: unknown; tick: number; world: World }[] = [];
  const drawing: FolderDrawing = { slot, draw: (part, tick, world) => (calls.push({ which: 'draw', part, tick, world }), list) };
  if (raised) drawing.raised = (part, tick, world) => (calls.push({ which: 'raised', part, tick, world }), raised);
  return { drawing, calls };
}

describe('a folder\'s second list', () => {
  const first = small.draw(PART, TICK, UNREAD_WORLD);
  const second = rig.draw(undefined, TICK, UNREAD_WORLD);

  it('left out: the folder\'s list is the very list its draw handed over, checked or not, and draw is called once', () => {
    expect(first.length).toBeGreaterThan(0);
    for (const checked of [units, undefined]) {
      const { drawing, calls } = kept('small', first);
      expect('raised' in drawing).toBe(false);
      const each = drawEach([drawing], { small: PART }, TICK, UNREAD_WORLD, checked);
      expect(each.length).toBe(1);
      expect(each[0].slot).toBe('small');
      // The same object, not a copy: nothing was joined, nothing was made.
      expect(each[0].list).toBe(first);
      expect(calls).toEqual([{ which: 'draw', part: PART, tick: TICK, world: UNREAD_WORLD }]);
      expect(drawAll([drawing], { small: PART }, TICK, UNREAD_WORLD, checked)).toEqual(first);
    }
  });

  it('handed in: joined after draw\'s list, in order, each from the same part of the state, the tick and the world', () => {
    expect(second.length).toBeGreaterThan(0);
    const { drawing, calls } = kept('small', first, second);
    const each = drawEach([drawing], { small: PART }, TICK, UNREAD_WORLD, units);
    expect(each.map((e) => e.slot)).toEqual(['small']);
    expect(each[0].list).toEqual([...first, ...second]);
    expect(each[0].list.slice(0, first.length).every((thing, i) => thing === first[i])).toBe(true);
    expect(each[0].list.slice(first.length).every((thing, i) => thing === second[i])).toBe(true);
    expect(calls).toEqual([
      { which: 'draw', part: PART, tick: TICK, world: UNREAD_WORLD },
      { which: 'raised', part: PART, tick: TICK, world: UNREAD_WORLD },
    ]);
    // Neither list handed over is changed by the joining.
    expect(first).toEqual(small.draw(PART, TICK, UNREAD_WORLD));
    expect(second).toEqual(rig.draw(undefined, TICK, UNREAD_WORLD));
    expect(drawAll([drawing], { small: PART }, TICK, UNREAD_WORLD, units)).toEqual([...first, ...second]);
  });

  it('handed in and empty: the things are draw\'s own', () => {
    const { drawing } = kept('small', first, []);
    expect(drawEach([drawing], { small: PART }, TICK, UNREAD_WORLD, units)[0].list).toEqual(first);
  });

  it('is under the same contract: a fault in the second list is refused by the folder\'s slot, counted in the joined list', () => {
    const bad: DrawList = [{ is: 'standin', part: 'x', unit: 'nowhere', standIn: true, shape: { kind: 'box', size: [1, 1, 1] }, pose: { p: [0, 0, 0], q: [0, 0, 0, 1] } }];
    const { drawing } = kept('small', first, bad);
    let refused: unknown = null;
    try {
      drawEach([drawing], { small: PART }, TICK, UNREAD_WORLD, units);
    } catch (e) {
      refused = e;
    }
    expect(refused).toBeInstanceOf(DrawingRefused);
    const r = refused as DrawingRefused;
    expect([r.slot, r.tick, r.parts]).toEqual(['small', TICK, ['x']]);
    expect(r.message).toMatch(new RegExp(`^The drawing of the slot "small" hands over a list the drawing contract finds fault in at tick ${TICK}:\\n- thing ${first.length} \\(x\\): [\\s\\S]*not a unit of the config`));
    // Unchecked (no units handed in), as before: no refusal, the two lists joined.
    expect(drawEach([drawing], { small: PART }, TICK, UNREAD_WORLD)[0].list).toEqual([...first, ...bad]);
  });

  it('is under the same contract: the two lists are checked as one, so a thing of draw\'s list handed in again is refused', () => {
    // Each list alone is whole.
    expect(() => drawEach([kept('small', first).drawing], { small: PART }, TICK, UNREAD_WORLD, units)).not.toThrow();
    expect(() => drawEach([kept(SMALL_RIG.slot, second).drawing], {}, TICK, UNREAD_WORLD, units)).not.toThrow();
    // The same things twice in one folder's joined list: the contract finds the fault it finds in one list.
    expect(() => drawEach([kept('small', first, first).drawing], { small: PART }, TICK, UNREAD_WORLD, units)).toThrow(DrawingRefused);
  });
});
