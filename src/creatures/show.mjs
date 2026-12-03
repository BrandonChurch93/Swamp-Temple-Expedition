// node src/creatures/show.mjs: draws one tick of the world as the page draws it, from a preset, to a PNG under
// out/work/creatures/. It shows a creature on the grey blockout while no other tool asks the page for the
// world with a preset alone. Nothing is drawn on or across the picture.
//
//   npm run build && node src/creatures/show.mjs --preset roots --tick 0
//   --preset <a preset of the page>   --tick <a tick of the walk's clock>   --tier rough|preview|film
//
// The size is formats.preview of the config, the seed is the config's, and the take holds no inputs: the
// walker stands where the preset puts him.
import { readConfig, readFlags, rootPath } from '../../tools/lib/config.mjs';
import { drawFrame, loadTake, openShowcase, writeOut } from '../../tools/lib/capture.mjs';

const { flags } = readFlags();
const config = readConfig();
if (typeof flags.preset !== 'string') throw new Error('Give --preset <a preset of the page>. Example: node src/creatures/show.mjs --preset roots --tick 0');
const tick = Number(flags.tick ?? 0);
if (!Number.isInteger(tick) || tick < 0) throw new Error('--tick is a whole number, 0 or more.');
const tier = typeof flags.tier === 'string' ? flags.tier : 'rough';
const { width, height } = config.formats.preview;
const session = await openShowcase({ mode: 'capture', width, height, tier, query: { scene: 'world' } });
try {
  const loaded = await loadTake(session, { preset: flags.preset, seed: config.seed, inputs: [] });
  const frame = Math.round((tick / config.clock.tickHz) * config.clock.captureFps);
  const drawn = await drawFrame(session, frame);
  const file = rootPath('out', 'work', 'creatures', `${flags.preset}-tick-${drawn.record.tick}.png`);
  writeOut(file, drawn.png);
  console.log(`show: ${file}`);
  console.log(`  preset ${loaded.preset}, scene "${loaded.scene}", tick ${drawn.record.tick}, ${drawn.width}x${drawn.height}, tier ${tier}, ${drawn.record.triangles} triangles, sha256 ${drawn.sha256}`);
} finally {
  await session.close();
}
