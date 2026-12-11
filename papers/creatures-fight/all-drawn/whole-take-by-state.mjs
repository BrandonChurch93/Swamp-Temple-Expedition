// Scratch: how long the whole take is in node with both creatures' drawings asked at every tick, and what they hand by state.
import { resolve } from 'node:path';
import { runnerImport } from 'vite';
const root = '/home/user/workspace/ste';
const imp = async (f) => (await runnerImport(resolve(root, f), { root, configFile: false })).module;
const { readWalkSources } = await imp('src/walk/sources-node.ts');
const { makeWorld } = await imp('src/walk/state.ts');
const { gatherSystems } = await imp('src/walk/systems.ts');
const { allStates } = await imp('src/walk/table.ts');
const { buildOf } = await imp('src/perform/numbers.ts');
const { perform } = await imp('src/perform/take.ts');
const A = await imp('src/creatures/alligator/draw.ts');
const S = await imp('src/creatures/spider/draw.ts');
const sources = readWalkSources(root);
const world = makeWorld(sources, gatherSystems());
const t0 = Date.now();
const by = new Map();
let drawMs = 0, flagged = 0, kinds = new Set();
const p = perform(world, buildOf(world).wholeTake, sources.config.seed, (was, inputs, state) => {
  const d0 = performance.now();
  const things = [...A.drawing.draw(state.slots[A.drawing.slot], state.tick, world), ...S.drawing.draw(state.slots[S.drawing.slot], state.tick, world)];
  drawMs += performance.now() - d0;
  const at = state.walker.table.at;
  const row = by.get(at) ?? { ticks: 0, parts: {} };
  row.ticks += 1;
  for (const t of things) { kinds.add(`${t.is ?? 'mark'}`); if (t.standIn === true) flagged += 1; const k = `${t.part}:${t.is ?? 'mark'}`; row.parts[k] = (row.parts[k] ?? 0) + 1; }
  by.set(at, row);
});
console.log('TAKE ms', Date.now() - t0, 'of it the draws ms', Math.round(drawMs), 'ticks', p.played.ticks, 'flagged', flagged, 'kinds', [...kinds].join(','));
const all = allStates(world.table).map((s) => s.id);
console.log('STATES OF THE TABLE', all.length, 'STOOD IN BY THE TAKE', by.size, 'NOT STOOD IN', all.filter((id) => !by.has(id)).join(','));
for (const [at, row] of by) console.log(' ', at, row.ticks, JSON.stringify(row.parts));
