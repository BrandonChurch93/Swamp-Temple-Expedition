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
//                     Where the take is the performer's whole take, its count of ticks and its sum are first held
//                     against the kept take (tools/kept-take.json; tools/lib/kept-take-core.mjs): where they differ
//                     nothing is drawn and the line fails. `npm run take -- --file <file> --write` writes the kept file.
//
//   --alone <n>     how often each frame is drawn alone, each time in a fresh browser process of its own: 1 where
//                     the page draws the heavy test scene, 2 in the world. A larger number is a probe for a race
//                     between the loads of a page: n fresh draws of each frame, and which bytes came how often.
//   --one-by-one    with --scene world: a probe, no proof. The page's model files are held back and let through one
//                     after another in every process, so that no two loads overlap. Frames that are the same bytes so
//                     and differ with the loads left free hang on how the loads overlap. It writes beside the run's
//                     folder, into <folder>-one-by-one/.
//
// The site is drawn only where dist/ was built from the tree's head: where the page names another commit than git
// does, nothing is drawn and the two commits are named (tools/lib/site-head.mjs).
//
// Process 1 draws the frames in a run, in order, then again out of order. Then every frame is drawn
// alone, each in a fresh browser process of its own, first thing after the load: once, and in the world
// twice, each time in a process of its own. All must be the same bytes.
//
// A lost graphics context (the lead's note n2590, Dec 4, 2026, point 1; tools/lib/redraw-core.mjs): where the page
// says that the graphics context was lost while a frame was drawn, the process is closed, a fresh one is opened, the
// take is loaded again and that one draw is made once more. One redraw a draw: each is printed, counted in the last
// line and written into determinism.json under `redraws`. A second loss on the same draw is red.
import { readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { readConfig, readFlags, rootPath } from './lib/config.mjs';
import { drawFrame, loadTake, openShowcase as openSite, recordOf, sha256, standInTake, writeOut } from './lib/capture.mjs';
import { contextHolds } from './lib/page-context.mjs';
import { WORLD_ADDRESS, mayKeep, mayRecord } from './lib/preset-core.mjs';
import { readToolState } from './lib/record.mjs';
import { ofHead } from './lib/site-head.mjs';
import { worldFaults } from './lib/seq-core.mjs';
import { ALONE_PLAIN, MODEL_FILES, ONE_BY_ONE_GAP_MS, ONE_BY_ONE_SETTLE_MS, oneByOne, planOf, readAlone, verdictOf } from './lib/determinism-core.mjs';
import { KEPT_TAKE_FILE, compareKept, isWholeTake, readKept, sumOf } from './lib/kept-take-core.mjs';
import { drawOnceMore, isLoss, lostWordsOf, redrawLine, redrawTail } from './lib/redraw-core.mjs';

// The address that asks the page for the world stands once, in tools/lib/preset-core.mjs.
const WORLD = WORLD_ADDRESS;
// The page is opened through the door of the head (tools/lib/site-head.mjs): a site built from another commit is closed,
// nothing is drawn and the two commits are named.
const openShowcase = ofHead(openSite);
// What the probe's folder adds to the name of the run's.
const ONE_BY_ONE_FOLDER = '-one-by-one';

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
  const alone = readAlone(flags.alone, { inWorld });
  // The probe: the model files let through one after another (tools/lib/determinism-core.mjs). It is no proof of the
  // run, so it goes with the world, writes into a folder of its own and says in its last line what it is.
  const probe = flags['one-by-one'] !== undefined;
  if (probe && !(inWorld && flags['one-by-one'] === true)) throw new Error(`--one-by-one takes no word and goes with --scene ${WORLD.scene}: a probe that lets the page's model files through one after another. Example: npm run determinism -- --scene ${WORLD.scene} --take <file> --frames 0,45 --alone 4 --one-by-one`);
  const query = inWorld ? WORLD : {};
  // The kept take (the lead's note n2410, Dec 4, 2026, point 2; tools/lib/kept-take-core.mjs): where the take given
  // in the world is the performer's whole take, its count of ticks and its sum are held against the file the repo
  // keeps, before a page is opened. Where they differ nothing is drawn and the line fails: a take that moved is
  // either a fault or meant, and a head that means it writes the kept file again in its own commit.
  let keptTake = null;
  if (inWorld && isWholeTake(read, config)) {
    const sum = sumOf(take);
    const kept = readKept(readFileSync(rootPath(...KEPT_TAKE_FILE), 'utf8'));
    const { same, lines } = compareKept({ sum, kept, file: flags.take });
    for (const line of lines) console.log(line);
    if (!same) {
      console.log('determinism: FAIL: the take differs from the kept one; nothing was drawn');
      process.exit(1);
    }
    keptTake = { file: KEPT_TAKE_FILE.join('/'), ...sum, same };
  } else if (inWorld) {
    console.log('kept take: not compared: the take given is not the performer\'s whole take');
  }
  const outDir = inWorld ? rootPath('out', 'work', 'determinism', `${typeof flags.name === 'string' ? flags.name.replace(/[^\w.-]+/g, '-') : WORLD.scene}${probe ? ONE_BY_ONE_FOLDER : ''}`) : rootPath('out', 'work', 'determinism');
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
  let record = null;
  let opened = null;
  let loadedNow = null;
  const takeIds = [];
  const letThrough = [];

  const say = (line) => console.log(line);
  say(`determinism: frames ${frames.join(', ')} at ${width}x${height}, tier ${tier}${inWorld ? `, in the world, the take of ${flags.take}` : ''}${alone === ALONE_PLAIN ? '' : `, each frame alone in ${alone} fresh processes`}`);

  // The draws in their order (tools/lib/determinism-core.mjs): process 1 makes the take and draws the frames in a run,
  // then out of order; then the take is made again in fresh processes, each frame alone, first thing after a fresh load.
  const plan = planOf({ frames, alone });
  // The process of the plan that is open now, which ends as the count the plan asks; and how many were opened in fact: one more a redraw.
  let processNumber = 0;
  let processesOpened = 0;
  const redraws = [];
  // The page's words for a lost graphics context, read once from the file that throws them.
  const lostWords = lostWordsOf();
  // A fresh browser process for a step of the plan, with the take loaded.
  const openFor = async (step) => {
    // In the probe every process holds its model files back and lets them through one after another.
    const held = probe ? oneByOne() : null;
    const before = held ? (page) => page.route(MODEL_FILES, (route) => held.take({ address: new URL(route.request().url()).pathname, go: () => route.continue() })) : null;
    const session = await openShowcase({ mode: 'capture', width, height, tier, query, before });
    processesOpened += 1;
    opened = session;
    if (held) { await held.idle(); letThrough.push({ process: step.process, files: [...held.went], stillHeld: held.waiting() }); }
    if (record === null) record = recordOf(session, { drawnBy: readToolState() });
    loadedNow = await load(session);
    // The question to the page whether its drawing context fell (tools/lib/page-context.mjs; the lead's ruling FC-16 of
    // Dec 14, 2026, point 3a): once for every process, behind the door and before its first frame, and behind every
    // frame, behind the reading of the hands. A fallen context ends the run in words before anything is written: its
    // frame is compared with none. (The page's own error of a lost context is another thing: that draw is made once
    // more in a fresh process, as before; tools/lib/redraw-core.mjs.)
    await contextHolds(session, 'before the first frame');
    takeIds.push(loadedNow.id);
  };
  for (const [n, step] of plan.entries()) {
    try {
      if (step.process !== processNumber) { processNumber = step.process; await openFor(step); }
      for (const index of step.frames) {
        const { drawn: d, redrawn } = await drawOnceMore({
          draw: () => drawFrame(opened, index),
          lost: (fault) => isLoss(fault, lostWords),
          what: `frame ${index}, ${step.how}, of process ${step.process}`,
          afresh: async () => {
            say(redrawLine({ process: step.process, how: step.how, index }));
            const was = opened;
            opened = null;
            await was.close();
            await openFor(step);
          },
        });
        if (redrawn) redraws.push({ process: step.process, how: step.how, index });
        await mayKeep(opened, loadedNow, index, { given });
        await contextHolds(opened, `behind frame ${index}`);
        draws.push({ how: step.how, process: step.process, index, sha256: d.sha256, pixelSha256: d.pixelSha256, seconds: +d.seconds.toFixed(3), png: d.png });
        say(`  ${`process ${step.process}, ${step.how}:`.padEnd(25)} frame ${index}  ${d.sha256}  ${d.seconds.toFixed(2)} s`);
      }
    } catch (e) {
      // Where a load or a draw failed the process is closed at once, and the run ends with the fault's words.
      if (opened) await opened.close();
      throw e;
    }
    // A process is closed when its last stretch of draws has ended.
    if (plan[n + 1]?.process !== step.process) { await opened.close(); opened = null; }
  }

  const { perFrame, problems, takeHash, differing } = verdictOf({ frames, draws, takeIds });
  // Keep what differed, unmarked, for a side-by-side look.
  for (const d of differing) writeOut(resolve(outDir, 'differing', `frame-${String(d.index).padStart(5, '0')}-process${d.process}-${d.how.replace(/ /g, '-')}.png`), d.png);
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
    // The performer's whole take held against the kept one, or null where another take was given.
    keptTake,
    worldAsked: inWorld ? { address: query, world } : null,
    frames: perFrame,
    width,
    height,
    tier,
    processes: processNumber,
    // The processes opened in fact: those of the plan, and one more a redraw.
    processesOpened,
    // The draws that were made once more after a lost graphics context, each in a fresh process with the take loaded again.
    redraws,
    redrawsOf: 'the draws under which the page said that the graphics context was lost: the process was closed, a fresh one opened, the take loaded again and the frame drawn once more; one redraw a draw, a second loss is red',
    alone,
    oneByOne: probe ? { what: 'a probe, no proof of the run: the model files of every process were held back and let through one after another, in the order of their addresses', files: MODEL_FILES, settleMs: ONE_BY_ONE_SETTLE_MS, gapMs: ONE_BY_ONE_GAP_MS, letThrough } : null,
    aloneOf: 'how often each frame is drawn alone, each time first thing in a fresh browser process of its own',
    problems,
    record,
  };
  const file = writeOut(resolve(outDir, 'determinism.json'), JSON.stringify(result, null, 1) + '\n');
  for (const f of perFrame) say(`  frame ${f.index}: ${f.same ? 'the same bytes in all ' + f.draws.length + ' draws' : 'DIFFERS'}`);
  if (probe) for (const p of letThrough) say(`  process ${p.process}: ${p.files.length} model file(s) let through one by one${p.stillHeld ? `, ${p.stillHeld} still held` : ''}`);
  say(`determinism${probe ? ' (a probe, the model files let through one by one; no proof of the run)' : ''}: ${pass ? 'PASS' : 'FAIL'}: ${draws.length} draws in ${processNumber} fresh browser processes${pass ? ', every frame the same bytes alone, in a run and out of order' : ''}${redrawTail(redraws, processesOpened)}`);
  for (const p of problems) say(`  ${p}`);
  say(`take hash ${takeHash}`);
  say(`written: ${relative(rootPath(), file)}`);
  if (!pass) process.exit(1);
}

main().catch((e) => {
  console.error(`determinism: ${e.message}`);
  process.exit(1);
});
