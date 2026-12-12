// n4260: where in the whole take the boardwalk's curtain is cut and the walker reaches the broken end. By code only; no page, no draw.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';
import { drawAll, gatherDrawings } from '../../../../src/capture/world.ts';
import type { World } from '../../../../src/walk/contract.ts';
import { readWalkSources } from '../../../../src/walk/sources-node.ts';
import { makeState, makeWorld, stepState } from '../../../../src/walk/state.ts';
import { gatherSystems } from '../../../../src/walk/systems.ts';

const ROOT = resolve(__dirname, '..', '..', '..', '..');
const sources = readWalkSources(ROOT);
const world: World = makeWorld(sources, gatherSystems());

it('finds the cut of the first curtain in the whole take', () => {
  const take = JSON.parse(readFileSync(resolve(ROOT, 'out/work/takes/whole.take.json'), 'utf8')).take;
  let state = makeState(world, take.seed, take.preset);
  const rows: string[] = []; let last = '';
  for (let i = 0; i < 5700; i += 1) {
    state = stepState(world, state, take.inputs[i] as never).state;
    if (i % 20 !== 0 || i < 2800) continue;
    const list = drawAll(gatherDrawings(), state.slots as Record<string, unknown>, state.tick, world) as { part: string; file?: string; piece?: string }[];
    const c = list.find((t) => t.part === 'boardwalk.vine-curtain-across-the-boardwalk');
    const feet = (state as unknown as { walker: { feet: number[] } }).walker.feet;
    const now = `${c?.piece ?? '-'} ${(c?.file ?? '').split('/').pop()}`;
    if (now !== last || i % 240 === 0) rows.push(`tick ${state.tick}: curtain ${now}; feet ${feet.map((v) => v.toFixed(2)).join(', ')}; ${list.length} things`);
    last = now;
  }
  writeFileSync(resolve(ROOT, 'out/work/near/sight/cut.txt'), rows.join('\n') + '\n');
  expect(rows.length).toBeGreaterThan(0);
});
