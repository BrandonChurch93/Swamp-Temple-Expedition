// n4242: every thing of the page's whole list that carries the flag of a stand-in at the state of the views
// boardwalk.test and boardwalk.look, and whether it stands in the frame of each camera with no still solid of the
// layout between. By code only: the layout, the config, the folders' drawings. No page, no picture, no draw.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';
import { drawAll, gatherDrawings } from '../../../../src/capture/world.ts';
import { flaggedOf, type DrawList } from '../../../../src/core/draw.ts';
import type { World } from '../../../../src/walk/contract.ts';
import { readWalkSources } from '../../../../src/walk/sources-node.ts';
import { makeState, makeWorld, stepState, stillInputs } from '../../../../src/walk/state.ts';
import { gatherSystems } from '../../../../src/walk/systems.ts';

const ROOT = resolve(__dirname, '..', '..', '..', '..');
const sources = readWalkSources(ROOT);
const world: World = makeWorld(sources, gatherSystems());
const config = sources.config as unknown as { seed: number; views: Record<string, { camera?: string; state?: { preset: string; tick: number } }>; keys: Record<string, { file: string; now?: string }> };

it('lists the flagged things of the whole list at the views\' state', () => {
  const out: Record<string, unknown> = {};
  for (const id of ['boardwalk.test', 'boardwalk.look']) {
    const view = config.views[id];
    let state = makeState(world, config.seed, view.state!.preset);
    for (let i = 0; i < view.state!.tick; i += 1) state = stepState(world, state, stillInputs(world)).state;
    const list: DrawList = drawAll(gatherDrawings(), state.slots as Record<string, unknown>, state.tick, world);
    const kinds: Record<string, number> = {};
    for (const t of list) kinds[`${(t as { is: string }).is}${(t as { standIn?: boolean }).standIn ? ' FLAGGED' : ''}`] = (kinds[`${(t as { is: string }).is}${(t as { standIn?: boolean }).standIn ? ' FLAGGED' : ''}`] ?? 0) + 1;
    out[id] = { preset: view.state!.preset, tick: view.state!.tick, stateTick: state.tick, walker: (state as unknown as { walker: { feet: number[] } }).walker.feet, things: list.length, kinds, all: list.map((t) => { const x = t as unknown as { is: string; part?: string; unit?: string; standIn?: boolean; file?: string; pose?: { p: number[]; q: number[] }; piece?: string }; return { is: x.is, part: x.part, unit: x.unit, standIn: x.standIn, file: x.file, piece: x.piece, pose: x.pose }; }), flagged: flaggedOf(list), words: list.filter((t) => (t as { is: string }).is === 'words') };
  }
  writeFileSync(resolve(ROOT, 'out/work/near/sight/flagged.json'), JSON.stringify(out, null, 1));
  expect(Object.keys(out).length).toBe(2);
});
