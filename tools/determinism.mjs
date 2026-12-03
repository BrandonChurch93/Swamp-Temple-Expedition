// npm run determinism (kit/05-ARCHITECTURE.md, Determinism; The helper commands): makes the same take
// twice, draws the same frames alone, in a run and out of order, in fresh browser processes, compares
// them byte for byte as PNG, and prints one hash for the take. Writes out/work/determinism/.
//
//   npm run determinism                      frames 0, 45, 90 at the preview tier, 1280x720
//   --frames 0,45,90  --tier preview  --width 1280 --height 720  --take <file>
//
// Process 1 draws the frames in a run, in order, then again out of order. Then every frame is drawn
// alone, each in a fresh browser process of its own, first thing after the load. All must be the same bytes.
import { readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { readConfig, readFlags, rootPath } from './lib/config.mjs';
import { drawFrame, loadTake, openShowcase, recordOf, sha256, standInTake, writeOut } from './lib/capture.mjs';
import { mayKeep, mayRecord } from './lib/preset-core.mjs';
import { readToolState } from './lib/record.mjs';

async function main() {
  const { flags } = readFlags();
  const config = readConfig();
  const tier = flags.tier ?? 'preview';
  if (!config.tiers[tier] || typeof config.tiers[tier] !== 'object') throw new Error(`--tier ${tier} is not a tier. The tiers are: rough, preview, film.`);
  const width = Number(flags.width ?? config.formats.preview.width);
  const height = Number(flags.height ?? config.formats.preview.height);
  const frames = String(flags.frames ?? '0,45,90').split(',').map((s) => Number(s.trim()));
  if (frames.length < 2 || frames.some((f) => !Number.isInteger(f) || f < 0)) throw new Error('--frames is a list of two or more whole numbers, such as 0,45,90.');
  const take = typeof flags.take === 'string' ? JSON.parse(readFileSync(resolve(flags.take), 'utf8')) : standInTake(config);
  // A take that was given asks for a place: its frames are drawn only where the page says its preset is built.
  const given = typeof flags.take === 'string';
  const outDir = rootPath('out', 'work', 'determinism');
  const draws = [];
  const problems = [];
  let record = null;
  const takeIds = [];

  const say = (line) => console.log(line);
  say(`determinism: frames ${frames.join(', ')} at ${width}x${height}, tier ${tier}`);

  // Process 1: the take made, the frames in a run, then out of order.
  const reversed = [...frames].reverse();
  const outOfOrder = reversed.every((f, i) => f === frames[i]) ? [...frames.slice(1), frames[0]] : reversed;
  {
    const session = await openShowcase({ mode: 'capture', width, height, tier });
    try {
      record = recordOf(session, { drawnBy: readToolState() });
      const loaded = await mayRecord(session, await loadTake(session, take), { given });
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
    const session = await openShowcase({ mode: 'capture', width, height, tier });
    try {
      const loaded = await mayRecord(session, await loadTake(session, take), { given });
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
    take: { ...take, id: takeIds[0] },
    takeMade: takeIds.length,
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
