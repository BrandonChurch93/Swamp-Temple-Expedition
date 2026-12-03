// node src/creatures/show.mjs: draws one tick of the world as the page draws it, from a preset, to a PNG under
// out/work/creatures/. It shows a creature on the grey blockout while no other tool asks the page for the
// world with a preset alone. Nothing is drawn on or across the picture.
//
//   npm run build && node src/creatures/show.mjs --preset roots --tick 0
//   --preset <a preset of the page>   --tick <a tick of the walk's clock>   --tier rough|preview|film
//   --take <a file that holds a take: { preset, seed, inputs }>, in the place of --preset: the tick is drawn as
//   the take's inputs leave it. The fight of tests/creatures/world.test.ts is written as one where it is asked for:
//   CREATURES_FIGHT_TAKE=out/work/creatures/fight-take.json npx vitest run tests/creatures/world.test.ts -t fight
//
// The size is formats.preview of the config, the seed is the config's, and the take holds no inputs: the
// walker stands where the preset puts him. This file has no sum of its own for the hands (the lead's ruling 4,
// Dec 3, 2026): for a tick with no inputs the walk gives its own (`stillInputs` of src/walk/state.ts), which
// holds each hand at rest by the one function of the rest place. The take goes through the door of the tools
// (tools/lib/preset-core.mjs): where the preset is not built, or a hand stands at the head and hides the place,
// nothing is drawn, one line is printed and the exit is 1. Where the head and the hands are is printed as the
// page's state says it.
import { readFileSync } from 'node:fs';
import { basename, extname, resolve } from 'node:path';
import { readConfig, readFlags, rootPath } from '../../tools/lib/config.mjs';
import { drawFrame, loadTake, openShowcase, writeOut } from '../../tools/lib/capture.mjs';
import { HandsAtHead, mayRecord, pageState, PresetNotBuilt } from '../../tools/lib/preset-core.mjs';

const { flags } = readFlags();
const config = readConfig();
const fromFile = typeof flags.take === 'string';
if (fromFile === (typeof flags.preset === 'string')) throw new Error('Give --preset <a preset of the page> or --take <a file that holds a take>, one of the two. Example: node src/creatures/show.mjs --preset roots --tick 0');
/** The take that is loaded: the file's preset, seed and inputs, or the preset alone with the config's seed and no inputs. */
const written = fromFile ? JSON.parse(readFileSync(resolve(rootPath(), flags.take), 'utf8')) : null;
const take = written ? { preset: written.preset, seed: written.seed, inputs: written.inputs } : { preset: flags.preset, seed: config.seed, inputs: [] };
const name = fromFile ? basename(flags.take, extname(flags.take)) : flags.preset;
const tick = Number(flags.tick ?? 0);
if (!Number.isInteger(tick) || tick < 0) throw new Error('--tick is a whole number, 0 or more.');
const tier = typeof flags.tier === 'string' ? flags.tier : 'rough';
const { width, height } = config.formats.preview;
const session = await openShowcase({ mode: 'capture', width, height, tier, query: { scene: 'world' } });
try {
  const loaded = await mayRecord(session, await loadTake(session, take), { given: true });
  const walker = (await pageState(session)).walker;
  const frame = Math.round((tick / config.clock.tickHz) * config.clock.captureFps);
  const drawn = await drawFrame(session, frame);
  const file = rootPath('out', 'work', 'creatures', `${name}-tick-${drawn.record.tick}.png`);
  writeOut(file, drawn.png);
  console.log(`show: ${file}`);
  console.log(`  preset ${loaded.preset}, ${take.inputs.length} inputs, scene "${loaded.scene}", tick ${drawn.record.tick}, ${drawn.width}x${drawn.height}, tier ${tier}, ${drawn.record.triangles} triangles, sha256 ${drawn.sha256}`);
  const at = (p) => `(${p.map((v) => v.toFixed(3)).join(', ')})`;
  console.log(`  at the load: head ${at(walker.head.p)}${Object.entries(walker.hands).map(([name, hand]) => `, hand "${name}" ${at(hand.p)}`).join('')}`);
} catch (error) {
  if (!(error instanceof PresetNotBuilt) && !(error instanceof HandsAtHead)) throw error;
  console.log(`show: ${error.message}`);
  process.exitCode = 1;
} finally {
  await session.close();
}
