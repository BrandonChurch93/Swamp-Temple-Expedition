// The ends of the site's own walls (the lead's order of 1:44 AM MT, Dec 12, 2026: "he slides past a wall end as
// along a wall's face; no solid moved; the scan's cases in the quick list"). The scan is walk's (agent/walk-pairs
// 3c875b240, lists/n3784/n4385-route-scan.md and .txt): from the place of each preset, 72 headings 5 degrees apart,
// W held for 12 s, hands still, no run: 720 walks. In 61 of them he came to stand at the end of a wall, at 30
// solids or pairs of solids, and W moved him no further: a turn of 41 degrees or a step back freed him. Each of
// the 61 is a case here, by its preset, its heading, the tick the scan read him standing at and the place he
// stood. The case: one second after that tick he is no longer there. No solid is named or moved by this file: the
// walls are the site's as they stand.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import type { TickInputs, WorldState } from './contract.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, stepState, stillInputs } from './state.ts';
import { gatherSystems } from './systems.ts';

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const world = makeWorld(sources, gatherSystems());
const hz = Math.round(1 / world.tickSeconds);
/** He has left the place where he is further from it than his own body is wide. */
const LEFT_M = sources.config.walk.bodyWidthM;

/** The scan's stands at the ends of walls, by preset: the heading in degrees, the tick, and where he stood (x, z). */
const STOOD: Readonly<Record<string, readonly (readonly [number, number, number, number])[]>> = {
  landing: [
    [320, 655, 3.514, 64.579],
    [325, 656, 3.493, 64.523],
  ],
  boardwalk: [
    [165, 470, 3.403, 58.319],
  ],
  crossing: [
    [205, 78, 0.307, 39.943],
    [210, 77, 0.334, 39.871],
    [215, 78, 0.365, 39.844],
  ],
  causeway: [
    [30, 118, -0.932, 20.118],
    [50, 181, -2.207, 19.661],
    [55, 197, -2.219, 19.687],
    [60, 217, -2.252, 19.735],
    [65, 248, -2.297, 19.772],
    [145, 532, -3.467, 26.702],
    [150, 719, -4.103, 28.866],
    [210, 505, 2.860, 26.704],
    [220, 279, 2.001, 24.126],
    [295, 248, 2.297, 19.772],
    [300, 217, 2.252, 19.735],
    [305, 197, 2.219, 19.687],
    [310, 181, 2.207, 19.661],
    [330, 118, 0.932, 20.118],
  ],
  gate: [
    [70, 99, -1.323, 0.696],
    [290, 99, 1.323, 0.696],
  ],
  roots: [
    [5, 255, 2.022, -19.008],
    [170, 116, -1.164, -13.184],
    [175, 117, -1.062, -13.069],
    [200, 345, -1.049, -7.895],
    [245, 117, 1.063, -13.078],
    [250, 116, 1.190, -13.194],
  ],
  flooded: [
    [10, 668, 1.520, -35.409],
    [120, 124, -1.062, -32.045],
    [125, 120, -1.011, -31.966],
    [280, 123, 1.016, -31.980],
    [285, 127, 1.089, -32.067],
  ],
  sideroom: [
    [15, 110, -6.404, -36.537],
    [40, 55, -5.148, -36.447],
    [45, 53, -5.088, -36.423],
    [50, 53, -5.062, -36.404],
    [55, 55, -5.064, -36.406],
    [60, 59, -5.086, -36.416],
    [145, 300, -2.182, -36.305],
    [150, 280, -2.179, -36.307],
    [155, 263, -2.188, -36.300],
    [160, 251, -2.187, -36.304],
    [165, 241, -2.188, -36.301],
    [170, 234, -2.184, -36.301],
    [175, 229, -2.182, -36.301],
    [180, 229, -2.158, -36.319],
    [210, 576, 0.683, -38.426],
    [225, 549, 0.502, -38.868],
    [325, 55, -5.071, -36.988],
    [330, 53, -5.068, -36.989],
    [335, 54, -5.111, -36.970],
  ],
  heart: [
    [115, 709, -5.051, -36.400],
    [120, 655, -5.062, -36.402],
    [125, 624, -5.060, -36.401],
    [130, 610, -5.064, -36.404],
    [135, 611, -5.069, -36.403],
    [205, 318, 1.546, -36.533],
    [315, 348, 2.134, -43.324],
    [320, 337, 2.065, -43.547],
    [335, 463, 2.970, -46.930],
  ],
};

const walking = (): TickInputs => ({ ...stillInputs(world), move: { forward: 1, right: 0, run: false } });
/** From the preset's place, turned to the heading as the scan turned him, W held until the tick asked for. */
function walkTo(preset: string, headingDeg: number, tick: number): WorldState {
  let state = stepState(world, makeState(world, sources.config.seed, preset), { ...stillInputs(world), turnDeg: headingDeg }).state;
  const held = walking();
  while (state.tick < tick) state = stepState(world, state, held).state;
  return state;
}

describe('the ends of the site\'s walls that the scan found him standing at', () => {
  it('are the scan\'s 61', () => {
    expect(Object.values(STOOD).reduce((sum, list) => sum + list.length, 0)).toBe(61);
  });

  for (const [preset, list] of Object.entries(STOOD)) {
    for (const [headingDeg, tick, x, z] of list) {
      it(`${preset}, heading ${headingDeg}: one second after tick ${tick} he has left the end of the wall`, () => {
        const state = walkTo(preset, headingDeg, tick + hz);
        expect(Math.hypot(state.walker.feet[0] - x, state.walker.feet[2] - z)).toBeGreaterThan(LEFT_M);
      });
    }
  }

  it('from the start, heading 320, he comes past the near mooring post and up onto the landing', () => {
    // The first end of a wall a visitor meets (the scan's item 3): he stood in the boat at the post, 0.9 m under
    // the datum, at tick 655. The scan's 12 s of W take him on to the landing's floor above it.
    const [, tick, x, z] = STOOD.landing[0];
    const state = walkTo('start', 320, 12 * hz);
    expect(tick).toBeLessThan(12 * hz);
    expect(Math.hypot(state.walker.feet[0] - x, state.walker.feet[2] - z)).toBeGreaterThan(1);
    expect(state.walker.table.at).not.toBe('landing.boat');
  });
});
