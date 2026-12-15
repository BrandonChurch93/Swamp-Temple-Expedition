// npm run budget (kit/05-ARCHITECTURE.md, The helper commands; kit/08-BUILD-ORDER.md, Phase 0, step 14):
// measures on the heavy test scene the seconds one frame takes at each tier at 1280x720, 2720x1530 and
// 3840x2160, and the load time, estimates render times from them, and writes out/work/budget/budget.json.
//
// It works in chunks and can be stopped and run again: each measurement is written as soon as it is taken,
// and a measurement already in the file for the same code, browser and machine is kept, not taken again
// (the same code: tools/lib/budget-core.mjs).
//   --fresh        measure everything again
//   --sizes 1280x720,2720x1530   --tiers rough,preview   a part of the table
//   --frame 45     the frame measured (default 45)
// Its lines also go to out/work/budget/budget.log.
//
// The site is drawn only where dist/ was built from the tree's head: where the page names another commit than git
// does, nothing is drawn and the two commits are named (tools/lib/site-head.mjs).
//
// The page is handed in (`capture`: tools/lib/capture.mjs where it runs as a command), so that a test can stand a
// page of its own behind the tool and see that the door of tools/lib/preset-core.mjs is taken at the load and behind
// every frame: a page that draws the world at a preset that is not built, or with a hand at the head, measures nothing.
import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { hostname } from 'node:os';
import { relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readConfig, readFlags, rootPath } from './lib/config.mjs';
import { contextHolds } from './lib/page-context.mjs';
import { mayKeep, mayRecord } from './lib/preset-core.mjs';
import { readCodeHashes, readToolState } from './lib/record.mjs';
import { budgetKey } from './lib/budget-core.mjs';
import { captureOfHead } from './lib/site-head.mjs';

const SIZES = [[1280, 720], [2720, 1530], [3840, 2160]];
const TIERS = ['rough', 'preview', 'film'];

function median(list) {
  const s = [...list].sort((a, b) => a - b);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
}

export async function runBudget({ flags, config = readConfig(), capture, say: tell = console.log, outDir = rootPath('out', 'work', 'budget'), code = readCodeHashes(), host = hostname() }) {
  const { drawFrame, loadTake, openShowcase, recordOf, standInTake, writeOut } = capture;
  mkdirSync(outDir, { recursive: true });
  const file = resolve(outDir, 'budget.json');
  const log = resolve(outDir, 'budget.log');
  const say = (line) => {
    tell(line);
    appendFileSync(log, `${new Date().toISOString()} ${line}\n`);
  };
  const sizes = flags.sizes ? String(flags.sizes).split(',').map((s) => s.split('x').map(Number)) : SIZES;
  const tiers = flags.tiers ? String(flags.tiers).split(',') : TIERS;
  for (const t of tiers) if (!TIERS.includes(t)) throw new Error(`--tiers: "${t}" is not a tier.`);
  for (const s of sizes) if (s.length !== 2 || !s.every((n) => Number.isInteger(n) && n > 0)) throw new Error('--sizes is a list such as 1280x720,3840x2160.');
  const frame = Number(flags.frame ?? 45);

  let kept = null;
  if (!flags.fresh && existsSync(file)) {
    try {
      kept = JSON.parse(readFileSync(file, 'utf8'));
    } catch {
      kept = null;
    }
  }
  const result = { what: 'npm run budget: seconds a frame on the heavy test scene, by tier and size, and the load time. Measured here; software drawing unless graphics says otherwise.', key: null, load: null, scene: null, measurements: {}, estimates: null, record: null };

  for (const [width, height] of sizes) {
    const session = await openShowcase({ mode: 'capture', width, height, tier: 'rough' });
    try {
      const info = session.info;
      // A kept measurement stands only for the same code: the page's build, and tools/ and src/ as they lie in the working copy.
      const key = budgetKey({ hashes: info.hashes, code, browser: session.browser.version, host, frame });
      if (result.key === null) {
        result.key = key;
        result.record = recordOf(session, { drawnBy: readToolState() });
        result.scene = info.scene;
        if (kept && kept.key === key) {
          result.measurements = kept.measurements ?? {};
          result.load = kept.load ?? null;
        } else if (kept) say('budget: the code, the browser or the machine changed since the last run: measuring everything again.');
      }
      // The budget is measured on the heavy test scene. Were the page to draw the world, its preset would have to be built.
      const loaded = await mayRecord(session, await loadTake(session, standInTake(config)), { given: false });
      // The first frame after a load pays for compiling the programs and sending the scene to the graphics side.
      // The question to the page whether its drawing context fell (tools/lib/page-context.mjs): once here, and behind every frame.
      await contextHolds(session, 'before the first frame');
      const first = await drawFrame(session, 0);
      await mayKeep(session, loaded, 0, { given: false });
      await contextHolds(session, 'behind frame 0');
      if (!result.load || width === SIZES[0][0]) {
        result.load = {
          pageReadySeconds: +session.loadSeconds.toFixed(3),
          firstFrameSeconds: +first.seconds.toFixed(3),
          toFirstFrameSeconds: +(session.loadSeconds + first.seconds).toFixed(3),
          firstFrameAt: `${width}x${height}, rough`,
          note: 'pageReadySeconds: from starting the browser to window.showcase.ready. firstFrameSeconds: the first frame after it, which compiles every program.',
        };
        say(`budget: load ${result.load.pageReadySeconds} s to ready, ${result.load.firstFrameSeconds} s the first frame (${width}x${height}, rough)`);
      }
      for (const tier of tiers) {
        const name = `${tier}@${width}x${height}`;
        if (result.measurements[name]) {
          say(`budget: ${name}: ${result.measurements[name].secondsAFrame} s a frame (kept from the last run)`);
          continue;
        }
        await session.page.evaluate((t) => window.showcase.setTier(t), tier);
        const repeats = tier === 'film' ? 1 : tier === 'preview' ? 2 : 3;
        const times = [];
        let drawn = null;
        for (let i = 0; i < repeats; i += 1) {
          drawn = await drawFrame(session, frame + i);
          await mayKeep(session, loaded, frame + i, { given: false });
          await contextHolds(session, `behind frame ${frame + i}`);
          times.push(drawn.seconds);
        }
        result.measurements[name] = {
          tier, width, height, samples: drawn.record.samples, secondsAFrame: +median(times).toFixed(3), framesMeasured: repeats,
          each: times.map((t) => +t.toFixed(3)), drawCalls: drawn.record.drawCalls, triangles: drawn.record.triangles,
          includes: 'drawing and reading the pixels back; not the PNG',
        };
        say(`budget: ${name}: ${result.measurements[name].secondsAFrame} s a frame (${drawn.record.samples} sample${drawn.record.samples === 1 ? '' : 's'}, ${drawn.record.drawCalls} draws, ${drawn.record.triangles} triangles)`);
        writeOut(file, JSON.stringify(result, null, 1) + '\n');
      }
    } finally {
      await session.close();
    }
  }

  // The estimates: the whole film is film.maxSeconds at film.fps (kit/08-BUILD-ORDER.md, Phase 0, step 14).
  const frames = config.film.maxSeconds * config.film.fps;
  const hours = (name) => (result.measurements[name] ? +((result.measurements[name].secondsAFrame * frames) / 3600).toFixed(1) : null);
  const per = config.work.renderProcessesPerMachine;
  result.estimates = {
    frames,
    framesFrom: `film.maxSeconds (${config.film.maxSeconds}) x film.fps (${config.film.fps})`,
    wholeFilmPreviewHours: hours('preview@1280x720'),
    wholeFilmPreviewOf: 'the preview tier at 1280x720, one process',
    finalRenderHours: hours('film@3840x2160'),
    finalRenderOf: 'the film tier at 3840x2160, one process',
    note: `One process on this machine, on the heavy test scene, which is a stand-in: the world's own cost is UNKNOWN until it stands. ${per} processes a machine (work.renderProcessesPerMachine) do not halve the time on a machine whose cores one process already fills.`,
  };
  writeOut(file, JSON.stringify(result, null, 1) + '\n');
  say(`budget: the whole film is ${frames} frames: a preview (preview tier, 1280x720) about ${result.estimates.wholeFilmPreviewHours ?? 'UNKNOWN'} hours, the final render (film tier, 3840x2160) about ${result.estimates.finalRenderHours ?? 'UNKNOWN'} hours, one process, this machine, this stand-in scene`);
  say(`written: ${relative(rootPath(), file)}`);
  return result;
}

// Run as a command (not where a test imports it).
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  import('./lib/capture.mjs')
    .then((capture) => runBudget({ flags: readFlags().flags, capture: captureOfHead(capture) }))
    .catch((e) => {
      console.error(`budget: ${e.message}`);
      process.exit(1);
    });
}
