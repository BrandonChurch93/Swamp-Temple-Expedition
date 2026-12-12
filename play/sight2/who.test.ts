// n4260: the page's whole list at the state of crossing.test (preset crossing, tick 0), for who.py. By code only; no page, no draw.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';
import { drawAll, gatherDrawings } from '../../../../src/capture/world.ts';
import type { World } from '../../../../src/walk/contract.ts';
import { readWalkSources } from '../../../../src/walk/sources-node.ts';
import { makeState, makeWorld, stepState, stillInputs } from '../../../../src/walk/state.ts';
import { gatherSystems } from '../../../../src/walk/systems.ts';

const ROOT = resolve(__dirname, '..', '..', '..', '..');
const sources = readWalkSources(ROOT);
const world: World = makeWorld(sources, gatherSystems());
const config = sources.config as unknown as { seed: number; views: Record<string, { state?: { preset: string; tick: number } }> };

it('writes the whole list at the state of crossing.test', () => {
  const view = config.views['crossing.test'];
  let state = makeState(world, config.seed, view.state!.preset);
  for (let i = 0; i < view.state!.tick; i += 1) state = stepState(world, state, stillInputs(world)).state;
  const list = drawAll(gatherDrawings(), state.slots as Record<string, unknown>, state.tick, world);
  writeFileSync(resolve(ROOT, 'out/work/near/sight/crossing.json'), JSON.stringify({ preset: view.state!.preset, tick: state.tick, walker: (state as unknown as { walker: { feet: number[] } }).walker.feet, all: list }, null, 1));
  expect(list.length).toBeGreaterThan(0);
});
