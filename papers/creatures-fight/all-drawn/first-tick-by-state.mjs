// Scratch: what both creatures' drawings hand at the first tick of every state of the table, the slots made to fit it.
import { resolve } from 'node:path';
import { runnerImport } from 'vite';
const root = '/home/user/workspace/ste';
const imp = async (f) => (await runnerImport(resolve(root, f), { root, configFile: false })).module;
globalThis.__dirname = `${root}/tests/scenes`;
const C = await imp('tests/scenes/checks.ts');
const { readWalkSources } = await imp('src/walk/sources-node.ts');
const { makeWorld, setBackPresets } = await imp('src/walk/state.ts');
const { gatherSystems } = await imp('src/walk/systems.ts');
const { allStates } = await imp('src/walk/table.ts');
const A = await imp('src/creatures/alligator/draw.ts');
const S = await imp('src/creatures/spider/draw.ts');
const sources = readWalkSources(root);
const world = makeWorld(sources, gatherSystems());
console.log('PRESETS', setBackPresets(world).map((x) => x.name).join(' '));
console.log('WORLD PRESETS', Object.keys(sources.config.presets ?? {}).join(' '));
const t0 = Date.now();
for (const s of allStates(world.table)) {
  let line;
  try {
    const st = C.stateIn(s.unit, s.id, world);
    const things = [...A.drawing.draw(st.slots[A.drawing.slot], st.tick, world), ...S.drawing.draw(st.slots[S.drawing.slot], st.tick, world)];
    line = things.map((t) => `${t.part}:${t.is}${t.standIn ? ':FLAGGED' : ''}:${Object.keys(t.bones ?? {}).length}`).join(' ');
  } catch (e) { line = 'REFUSED ' + String(e.message).split('\n')[0].slice(0, 160); }
  console.log(' ', s.unit, s.id, '|', line);
}
console.log('ms', Date.now() - t0);
