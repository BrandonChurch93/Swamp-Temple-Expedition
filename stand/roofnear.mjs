// A measure, no part of the build: through the whole take, the spans at which his feet stand still, and how far outside
// the plan of every roof lower than his standing eyes they stand. Usage: node roofnear.mjs  (env TREE)
import { resolve } from 'node:path';
import { runnerImport } from 'vite';
const root = resolve(process.env.TREE || '.');
const imp = async (f) => (await runnerImport(resolve(root, f), { root, configFile: false })).module;
const node = await imp('src/perform/perform-node.ts'); const take = await imp('src/perform/take.ts'); const geo = await imp('src/walk/geometry.ts');
const world = node.worldOf(root); const cfg = world.sources.config;
const ceil = world.ground.ceilings ?? [];
console.log(`ceilings ${ceil.length}: ` + ceil.map((c) => `${c.name ?? c.id ?? '?'} under ${geo.bottomOf(c.shape).toFixed(2)}`).join('; '));
const spans = []; let cur = null;
take.perform(world, 'whole', cfg.seed, (was, inputs, state) => {
  const w = state.walker; const still = was.walker.feet.every((v, i) => v === w.feet[i]);
  const eyes = w.feet[1] + cfg.walk.eyeHeightM;
  let least = Infinity; let which = '';
  for (const c of ceil) { const u = geo.bottomOf(c.shape); if (!(u > w.feet[1]) || !(eyes - u + cfg.engine.cameraNearM > 0)) continue; const g = geo.gapTo(c.shape, w.feet[0], w.feet[2]); if (g < least) { least = g; which = c.name ?? c.id ?? '?'; } }
  if (still && least < 1.2) { if (cur && cur.to === state.tick - 1) { cur.to = state.tick; cur.sunk = Math.max(cur.sunk, w.sunkM || 0); } else { cur = { from: state.tick, to: state.tick, at: w.table.at, least, which, feet: w.feet.map((v) => v.toFixed(3)).join(','), sunk: w.sunkM || 0 }; spans.push(cur); } }
});
for (const s of spans) console.log(`${s.from}-${s.to} (${s.to - s.from + 1}) ${s.at} feet ${s.feet} ${s.least.toFixed(3)} m outside ${s.which}; most sunk ${s.sunk.toFixed(4)}`);
process.exit(0);
