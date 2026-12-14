// A folder that hands in no list of raised things (src/core/draw.ts, FolderDrawing.raised, left out): what the capture
// gathers of it is its `draw` list, thing for thing and in its order, as it was before the member stood (the lead's
// rulings AAA3 and DDD1, point (e), first test; the deputy's notes n4876 and n4882 of Dec 13, 2026). No picture is
// drawn here.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { START_PRESET } from '../../src/capture/presets.ts';
import { drawAll, drawEach, gatherDrawings } from '../../src/capture/world.ts';
import type { FolderDrawing } from '../../src/core/draw.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeState, makeWorld } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { smallWorld, UNREAD_WORLD } from './small-world/small-world.ts';
import { smallSources } from './small-world/system.ts';

const ROOT = resolve(__dirname, '..', '..');
const real = readWalkSources(ROOT);
const units = Object.keys(smallSources(real).config.units);

describe('a folder that hands in no list of raised things', () => {
  it('is gathered as its draw list alone, at every tick, checked or not: the small world of the engine\'s own tests', () => {
    const folder = smallWorld(units[0]) as FolderDrawing;
    expect('raised' in folder).toBe(false);
    const part = { swingTicks: 240, taken: false };
    for (const tick of [0, 4, 12, 239, 240]) {
      const own = folder.draw(part, tick, UNREAD_WORLD);
      expect(own.length).toBe(9);
      for (const checked of [units, undefined]) {
        expect(drawEach([folder], { small: part }, tick, UNREAD_WORLD, checked)).toEqual([{ slot: 'small', list: own }]);
        expect(drawAll([folder], { small: part }, tick, UNREAD_WORLD, checked)).toEqual(own);
      }
    }
  });

  it('is gathered as its draw list alone in the repo as it stands: every folder\'s drawing that names no such list, and any that names one with that member left out, at the start of the walk', () => {
    const world = makeWorld(real, gatherSystems());
    const state = makeState(world, real.config.seed, START_PRESET);
    const drawings = gatherDrawings();
    expect(drawings.length).toBeGreaterThan(0);
    const worldUnits = Object.keys(real.config.units);
    for (const found of drawings) {
      // The same drawing with nothing but its slot and its `draw`: a folder as every folder was before the member stood.
      const plain: FolderDrawing = { slot: found.slot, draw: (part, tick, w) => found.draw(part, tick, w) };
      const own = found.draw(state.slots[found.slot], state.tick, world);
      expect(drawEach([plain], state.slots, state.tick, world, worldUnits), found.slot).toEqual([{ slot: found.slot, list: own }]);
      if (typeof found.raised !== 'function') expect(drawEach([found], state.slots, state.tick, world, worldUnits), found.slot).toEqual([{ slot: found.slot, list: own }]);
    }
    // The whole list of such folders is their lists one after another, in the order of the drawings.
    const plainOnes = drawings.filter((found) => typeof found.raised !== 'function');
    expect(drawAll(plainOnes, state.slots, state.tick, world, worldUnits)).toEqual(plainOnes.flatMap((found) => [...found.draw(state.slots[found.slot], state.tick, world)]));
  });
});
