// npm run determinism (kit/05-ARCHITECTURE.md, Determinism; The helper commands): makes the same take
// twice, draws the same frames alone, in a run and out of order, in fresh browser processes, compares
// them byte for byte as PNG, and prints one hash for the take. Writes out/work/determinism/.
//
//   npm run determinism                      frames 0, 45, 90 at the preview tier, 1280x720
//   --frames 0,45,90  --tier preview  --width 1280 --height 720  --take <file>
//   npm run determinism -- --scene world --take <file> --frames 0,45,90   the same proof where the page draws the world:
//                     the take (the one a walk-take file holds under `take`, or a take file) is played through the walk's
//                     state in every process, and the run is refused where the page does not handle its inputs, its preset
//                     is not built or a hand stands at the head at a frame. It writes out/work/determinism/world/, or
//                     out/work/determinism/<--name>/, and leaves the record of the plain run where it is.
//
// Process 1 draws the frames in a run, in order, then again out of order. Then every frame is drawn
// alone, each in a fresh browser process of its own, first thing after the load. All must be the same bytes.
import { readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { readConfig, readFlags, rootPath } from './lib/config.mjs';
import { drawFrame, loadTake, openShowcase, recordOf, sha256, standInTake, writeOut } from './lib/capture.mjs';
import { mayKeep, mayRecord } from './lib/preset-core.mjs';
import { readToolState } from './lib/record.mjs';
import { worldFaults } from './lib/seq-core.mjs';

// The address that asks the page for the world: the frame interface's own words (src/capture/interface.ts). The page
// names them itself in info().world.reachedBy, and the run is refused where they differ.
const WORLD = { scene: 'world' };

async function main() {
  const { flags } = readFlags();
  const config = readConfig();
  const tier = flags.tier ?? 'preview';
  if (!config.tiers[tier] || typeof config.tiers[tier] !== 'object') throw new Error(`--tier ${tier} is not a tier. The tiers are: rough, preview, film.`);
  const width = Number(flags.width ?? config.formats.preview.width);
  const height = Number(flags.height ?? config.formats.preview.height);
  const frames = String(flags.frames ?? '0,45,90').split(',').map((s) => Number(s.trim()));
  if (frames.length < 2 || frames.some((f) => !Number.isInteger(f) || f < 0)) throw new Error('--frames is a list of two or more whole numbers, such as 0,45,90.');
  const read = typeof flags.take === 'string' ? JSON.parse(readFileSync(resolve(flags.take), 'utf8')) : null;
  // A file as the walk and the performer write it holds its take under `take`; a plain take file is the take.
  const take = read === null ? standInTake(config) : read.take && typeof read.take === 'object' && Array.isArray(read.take.inputs) ? read.take : read;
  // A take that was given asks for a place: its frames are drawn only where the page says its preset is built.
  const given = typeof flags.take === 'string';
  if (flags.scene !== undefined && flags.scene !== WORLD.scene) throw new Error(`--scene takes ${WORLD.scene}: the scene a take is played in. Without it the page draws the heavy test scene. Example: npm run determinism -- --scene ${WORLD.scene} --take <file> --frames 0,45,90`);
  const inWorld = flags.scene === WORLD.scene;
  if (inWorld && !given) throw new Error(`--scene ${WORLD.scene} goes with --take <file>: the take that is played in the world`);
  if (flags.name !== undefined && !(inWorld && typeof flags.name === 'string')) throw new Error(`--name names the folder of a run in the world, under out/work/determinism/; it goes with --scene ${WORLD.scene}`);
  const query = inWorld ? WORLD : {};
  const outDir = inWorld ? rootPath('out', 'work', 'determinism', typeof flags.name === 'string' ? flags.name.replace(/[^\w.-]+/g, '-') : WORLD.scene) : rootPath('out', 'work', 'determinism');
  let world = null;
  // The take, loaded into a page that was just opened. In the world the page is also held to play it through the walk's state.
  const load = async (session) => {
    if (inWorld) {
      world = session.info.world ?? null;
      const before = worldFaults({ world, query });
      if (before.length) throw new Error(`the page was opened at ${new URL(session.url).search} and cannot play the take: ${before.join('; ')}`);
    }
    const loaded = await mayRecord(session, await loadTake(session, take), { given });
    if (inWorld) {
      const after = worldFaults({ world, query, loaded, take });
      if (after.length) throw new Error(`the page did not play the take: ${after.join('; ')}`);
    }
    return loaded;
  };
  const draws = [];
  const problems = [];
  let record = null;
  const takeIds = [];

  const say = (line) => console.log(line);
  say(`determinism: frames ${frames.join(', ')} at ${width}x${height}, tier ${tier}${inWorld ? `, in the world, the take of ${flags.take}` : ''}`);

  // Process 1: the take made, the frames in a run, then out of order.
  const reversed = [...frames].reverse();
  const outOfOrder = reversed.every((f, i) => f === frames[i]) ? [...frames.slice(1), frames[0]] : reversed;
  {
    const session = await openShowcase({ mode: 'capture', width, height, tier, query });
    try {
      record = recordOf(session, { drawnBy: readToolState() });
      const loaded = await load(session);
      takeIds.push(loaded.id);
      for (const index of frames) {
        const d = await drawFrame(session, index);
        await mayKeep(session, loaded, index, { given });
        draws.push({ how: 'in a run', process: 1, index, sha256: d.sha256, pixelSha256: d.pixelSha256, seconds: +d.seconds.toFixed(3), png: d.png });
        say(`  process 1, in a run:      frame ${index}  ${d.sha256}  ${d.seconds.toFixed(2)} s`);
      }
      for (const index of outOfOrder) {
        const d = await drawFrame(session, index);
        await mayKeep(session, loaded, index, { given });
        draws.push({ how: 'out of order', process: 1, index, sha256: d.sha256, pixelSha256: d.pixelSha256, seconds: +d.seconds.toFixed(3), png: d.png });
        say(`  process 1, out of order:  frame ${index}  ${d.sha256}  ${d.seconds.toFixed(2)} s`);
      }
    } finally {
      await session.close();
    }
  }
  // Fresh processes: the take made again, each frame alone, first thing after a fresh load.
  let processNumber = 1;
  for (const index of frames) {
    processNumber += 1;
    const session = await openShowcase({ mode: 'capture', width, height, tier, query });
    try {
      const loaded = await load(session);
      takeIds.push(loaded.id);
      const d = await drawFrame(session, index);
      await mayKeep(session, loaded, index, { given });
      draws.push({ how: 'alone', process: processNumber, index, sha256: d.sha256, pixelSha256: d.pixelSha256, seconds: +d.seconds.toFixed(3), png: d.png });
      say(`  process ${processNumber}, alone:         frame ${index}  ${d.sha256}  ${d.seconds.toFixed(2)} s`);
    } finally {
      await session.close();
    }
  }

  if (new Set(takeIds).size !== 1) problems.push(`The take made ${takeIds.length} times has ${new Set(takeIds).size} different ids.`);
  const perFrame = [];
  for (const index of frames) {
    const mine = draws.filter((d) => d.index === index);
    const first = mine[0];
    const same = mine.every((d) => d.png.equals(first.png));
    perFrame.push({ index, sha256: first.sha256, pixelSha256: first.pixelSha256, same, draws: mine.map((d) => ({ how: d.how, process: d.process, sha256: d.sha256, seconds: d.seconds })) });
    if (!same) {
      problems.push(`Frame ${index} is not the same bytes in every draw: ${[...new Set(mine.map((d) => d.sha256))].join(' / ')}.`);
      // Keep what differed, unmarked, for a side-by-side look.
      mine.forEach((d) => writeOut(resolve(outDir, 'differing', `frame-${String(index).padStart(5, '0')}-process${d.process}-${d.how.replace(/ /g, '-')}.png`), d.png));
    }
  }
  const takeHash = sha256(Buffer.from(perFrame.map((f) => `${f.index}:${f.sha256}`).join('\n') + '\n', 'utf8'));
  const pass = problems.length === 0;
  const result = {
    what: 'npm run determinism: the same take made in fresh browser processes; the same frames alone, in a run and out of order; compared byte for byte as PNG.',
    pass,
    takeHash,
    takeHashOf: 'sha256 of the lines "<frame index>:<sha256 of the frame\'s PNG>", one a frame, in the order asked',
    // A take of a walk may hold thousands of inputs: the record of a run in the world names their count and the file.
    take: inWorld ? { preset: take.preset, seed: take.seed, frames: take.frames ?? null, inputs: take.inputs.length, id: takeIds[0] } : { ...take, id: takeIds[0] },
    takeMade: takeIds.length,
    takeFile: given ? flags.take : null,
    worldAsked: inWorld ? { address: query, world } : null,
    frames: perFrame,
    width,
    height,
    tier,
    processes: processNumber,
    problems,
    record,
  };
  const file = writeOut(resolve(outDir, 'determinism.json'), JSON.stringify(result, null, 1) + '\n');
  for (const f of perFrame) say(`  frame ${f.index}: ${f.same ? 'the same bytes in all ' + f.draws.length + ' draws' : 'DIFFERS'}`);
  say(`determinism: ${pass ? 'PASS' : 'FAIL'}: ${draws.length} draws in ${processNumber} fresh browser processes${pass ? ', every frame the same bytes alone, in a run and out of order' : ''}`);
  for (const p of problems) say(`  ${p}`);
  say(`take hash ${takeHash}`);
  say(`written: ${relative(rootPath(), file)}`);
  if (!pass) process.exit(1);
}

main().catch((e) => {
  console.error(`determinism: ${e.message}`);
  process.exit(1);
});
