// node src/hands/show.mjs: draws one tick of the world as the page draws it, from a preset, to a PNG under
// out/work/hands/. It shows the hands' things and their words as grey stand-ins while no other tool asks the
// page for the world with a preset alone. Nothing is drawn on or across the picture.
//
//   npm run build && node src/hands/show.mjs --preset boardwalk --tick 1
//   --preset <a preset of the page>   --tick <a tick of the walk's clock, 1 or more>   --tier rough|preview|film
//   --ahead   the walker walks straight ahead from the first tick on (the picture is then named `-ahead`)
//
// The size is formats.preview of the config and the seed is the config's. The take gives no place for a hand:
// a hand that no input moves rests where the walk puts it (`stillInputs` of src/walk/state.ts, by `handAtRest`
// of src/capture/hand-rest.ts; the lead's ruling 4, Dec 3, 2026), never at the head. At rest a hand lies
// engine.desktopHandDownM below the eyes and engine.desktopHandNearM ahead, which is under the lower edge of
// this view: a hand is in the picture only when the take reaches it out.
import { readConfig, readFlags, rootPath } from '../../tools/lib/config.mjs';
import { drawFrame, loadTake, openShowcase, writeOut } from '../../tools/lib/capture.mjs';

const { flags } = readFlags();
const config = readConfig();
if (typeof flags.preset !== 'string') throw new Error('Give --preset <a preset of the page>. Example: node src/hands/show.mjs --preset boardwalk --tick 1');
const tick = Number(flags.tick ?? 1);
if (!Number.isInteger(tick) || tick < 1) throw new Error('--tick is a whole number, 1 or more: the hands come to their places at the first tick.');
const tier = typeof flags.tier === 'string' ? flags.tier : 'rough';
const { width, height } = config.formats.preview;
const ahead = flags.ahead === true || flags.ahead === 'true';
const inputs = Array.from({ length: tick + 1 }, (_, at) => ({ tick: at, ...(ahead ? { move: { forward: 1 } } : {}) }));
const session = await openShowcase({ mode: 'capture', width, height, tier, query: { scene: 'world' } });
try {
  const loaded = await loadTake(session, { preset: flags.preset, seed: config.seed, inputs });
  const frame = Math.round((tick / config.clock.tickHz) * config.clock.captureFps);
  const drawn = await drawFrame(session, frame);
  const file = rootPath('out', 'work', 'hands', `${flags.preset}-tick-${drawn.record.tick}${ahead ? '-ahead' : ''}.png`);
  writeOut(file, drawn.png);
  console.log(`show: ${file}`);
  console.log(`  preset ${loaded.preset}, scene "${loaded.scene}", tick ${drawn.record.tick}, ${drawn.width}x${drawn.height}, tier ${tier}, ${drawn.record.triangles} triangles, sha256 ${drawn.sha256}`);
} finally {
  await session.close();
}
