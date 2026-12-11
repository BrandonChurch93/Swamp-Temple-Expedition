// npm run seq: draws a run of frames of a take to PNGs in out/work/seq/, with its record.
//
//   npm run seq -- --from 0 --count 60                    frames 0 to 59 of the take (the stand-in take until takes exist)
//   npm run seq -- --take <file> --from 300 --seconds 4   a take: { preset, seed, inputs: [{ tick, ... }], frames }
//   --tier rough|preview|film    --name <folder under out/work/seq/>
//   npm run seq -- --scene world --take <file> --from 0 --count 60   the same run where the page draws the world: the take is
//                                                         played through the walk's state, and the run is refused where the page
//                                                         does not handle its inputs, its preset is not built or a hand stands at the head
//
//   npm run seq -- --blockout --number 03                 the preview of the blockout walk (kit/08-BUILD-ORDER.md, Phase 2, step 7):
//   npm run seq -- --blockout --number 03 --walk <file>   a few seconds in each area, drawn in capture at the rough tier and
//                                                         encoded with the encoder of the rough cut (film.roughCut)
//   --walk <file>   the take `npm run walk` writes beside its report (out/work/walk/<list>.take.json):
//                   { format, list, take: { preset, seed, inputs, frames }, areas: [{ unit, tick }] }, where tick is the
//                   first tick whose state of the walk's table is one of the area's. A file of another format name is
//                   refused in words. With it the page is opened where it draws the world, and the take is played
//                   through the walk's state; a page that handles none of its inputs fails the run.
//                   Without it the runs follow one another from frame 0 of the stand-in take, and the record says so.
//   npm run seq -- --blockout --walk <file> --check       reads the file, opens that address, loads the take and draws
//                   the first frame of each area it enters. It writes no frame and no preview: only its record.
//   npm run seq -- --blockout --walk <file> --trial       tries the whole way on a take that walks a part of the route: the areas
//                   it enters are drawn and encoded as the preview would be, into out/work/seq/blockout-trial/, under the name
//                   tools.seq.blockout.trialFile. It is no preview: it takes no number, and its record says what it lacks.
//   --seconds-per-area <s>   for a trial; the number of the build is tools.seq.blockout.secondsPerArea
//                   A part ends where the next area's part begins in the take, and the last part where the take ends: no
//                   frame is drawn twice, nothing is padded, and a part that comes out shorter than the seconds asked is
//                   written so in the record. A part with no frame is no run.
//
//   npm run seq -- --motion --walk <file> --number 03     a motion clip: every frame of a take of the performer
//                   (`npm run perform` writes it), from its first to its last, drawn where the page draws the world at
//                   the rough tier and encoded as the preview of the blockout walk is; named by tools.seq.motion.file
//                   (kit/08-BUILD-ORDER.md, Phase 2, step 6: the first motion test clip), into out/work/seq/motion/
//   npm run seq -- --motion --walk <file> --trial         the same way, under the name tools.seq.motion.trialFile, into
//                   out/work/seq/motion-trial/: no preview, no number
//   --name <folder>   with --trial: another folder under out/work/seq/ for the trial
//   --free-disk-gb <GB>      for a test: the figure the disk rule (work.freeDiskGb) is given in the place of the machine's own,
//                   so that no test rests on the disk of the machine it runs on. The rule and its number stay; a preview
//                   never takes it, nor a run of frames at a tier other than tools.seq.tier, and the record says where
//                   the figure came from.
//
// The site is drawn only where dist/ was built from the tree's head: where the page names another commit than git
// does, nothing is drawn and the two commits are named (tools/lib/site-head.mjs).
// The folder of a run is cleared once the page is open and let through, never ahead of a refusal.
//
// A frame is written as the drawing buffer gave it. Nothing is drawn on or across a frame: no label, no mark.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { runnerImport } from 'vite';
import { readConfig, readFlags, rootPath } from './lib/config.mjs';
import { checkFreeDisk, drawFrame, freeDiskGb, loadTake, openShowcase as openSite, recordOf, standInTake, writeOut } from './lib/capture.mjs';
import { HandsAtHead, WORLD_ADDRESS, mayKeep, mayRecord } from './lib/preset-core.mjs';
import { roughCutNumbers } from './lib/animatic-core.mjs';
import { measureFilm } from './lib/animatic-page.mjs';
import { previewName } from './lib/cut-core.mjs';
import { readToolState, sha256OfFile } from './lib/record.mjs';
import { ofHead } from './lib/site-head.mjs';
import { blockoutPlan, diskFigure, encodeArgs, frameName, motionPlan, motionSettings, routeAreas, runOf, seqSettings, takeFaults, takeFormatOf, walkTakeOf, worldFaults } from './lib/seq-core.mjs';

// The address that asks the page for the world stands once, in tools/lib/preset-core.mjs.
const WORLD = WORLD_ADDRESS;
// The page is opened through the door of the head (tools/lib/site-head.mjs): a site built from another commit is closed,
// nothing is drawn and the two commits are named.
const openShowcase = ofHead(openSite);

/** The name of the format of the walk's take file, from the walk's own module (TypeScript, so through Vite's runner). */
async function walkTakeFormat() {
  const { module } = await runnerImport(rootPath('src', 'walk', 'play.ts'), { root: rootPath(), configFile: false });
  return takeFormatOf(module);
}

async function main() {
  const { flags } = readFlags();
  const config = readConfig();
  const settings = seqSettings(config);
  // SCRATCH (n3472, the preview recording; never on main): a size of the frame other than formats.preview, set on the page by its own setFormat.
  const scratchSize = flags['scratch-size'] !== undefined ? /^(\d+)x(\d+)$/.exec(String(flags['scratch-size'])) : null;
  if (flags['scratch-size'] !== undefined && !scratchSize) throw new Error('--scratch-size takes WIDTHxHEIGHT');
  if (scratchSize) { settings.width = Number(scratchSize[1]); settings.height = Number(scratchSize[2]); }
  const tier = typeof flags.tier === 'string' ? flags.tier : settings.tier;
  if (typeof config.tiers[tier] !== 'object') throw new Error(`--tier ${tier} is not a tier of tiers`);
  if (flags.blockout && tier !== settings.tier) throw new Error(`the preview of the blockout walk is drawn at the ${settings.tier} tier (tools.seq.tier)`);

  // The take, and the runs of frames to draw.
  let take; let runs; let plan = null; let walkFile = null; let walkList = null;
  const check = Boolean(flags.check);
  const trial = Boolean(flags.trial);
  const motion = Boolean(flags.motion);
  if (motion && flags.blockout) throw new Error('--motion and --blockout are two clips: give one of them');
  if (motion && (check || typeof flags.walk !== 'string')) throw new Error('--motion goes with --walk <file> and without --check: the take file `npm run perform` writes. Example: npm run seq -- --motion --walk out/work/takes/landing.take.json --number 03');
  if (motion && tier !== settings.tier) throw new Error(`a motion clip is drawn at the ${settings.tier} tier (tools.seq.tier)`);
  if (trial && (check || !((flags.blockout || motion) && typeof flags.walk === 'string'))) throw new Error('--trial goes with --blockout --walk <file> or --motion --walk <file>, and without --check: it tries the way from a take file to the encoder');
  if (trial && flags.number !== undefined) throw new Error(`a trial takes no number: it is no preview (its file is named by tools.seq.${motion ? 'motion' : 'blockout'}.trialFile)`);
  const secondsPerArea = flags['seconds-per-area'] !== undefined ? Number(flags['seconds-per-area']) : settings.secondsPerArea;
  // The take file of a walk or of the performer, read whole and held to the walk's own format name.
  const readWalk = async () => {
    walkFile = resolve(flags.walk);
    const format = await walkTakeFormat();
    if (format === null) throw new Error('the walk on this branch names no format for its take file (src/walk/play.ts has no TAKE_FORMAT): --walk waits for the walk that writes <list>.take.json');
    let file;
    try { file = JSON.parse(readFileSync(walkFile, 'utf8')); } catch (error) { throw new Error(`${flags.walk} cannot be read as JSON: ${error.message}`); }
    const read = walkTakeOf(file, { format, name: flags.walk });
    take = read.take; walkList = read.list;
    console.log(`seq: read ${flags.walk} (${format}): preset ${take.preset}, seed ${take.seed}, ${take.inputs.length} inputs, ${take.frames} frames; first ticks: ${read.entries.map((e) => `${e.unit} ${e.tick}`).join(', ')}.`);
    return read;
  };
  if (check && !(flags.blockout && typeof flags.walk === 'string')) throw new Error('--check goes with --blockout --walk <file>: it proves that the file is read and that the page plays its take');
  if (flags.blockout) {
    if (!check && !trial && typeof flags.number !== 'string') throw new Error('give the number of the preview, as in: npm run seq -- --blockout --number 03');
    const areas = routeAreas(config);
    if (typeof flags.walk === 'string') {
      const read = await readWalk();
      plan = blockoutPlan({ settings, areas, entries: read.entries, takeFrames: take.frames, secondsPerArea, whole: !check && !trial });
      if (plan.shared.length) throw new Error(`the plan holds frames of the take twice (${plan.shared.map((s) => `${s.frames} of ${s.unit} and ${s.next}`).join('; ')}): a frame of the preview is drawn once`);
      for (const s of plan.short) console.log(`seq: NOTE: ${s.unit} is given ${s.seconds} s, not ${s.askedSeconds}: ${s.takeEnds ? 'the take ends then, and nothing is padded' : `the walker enters ${s.next} then, and no frame of the take is drawn twice`}${s.frames === 0 ? '; no frame of it is left to draw' : ''}.`);
      if (plan.notEntered.length) console.log(`seq: the take enters ${plan.runs.length} of the ${areas.length} areas of the route. Not entered: ${plan.notEntered.join(', ')}.`);
    } else {
      plan = blockoutPlan({ settings, areas, secondsPerArea });
      take = standInTake(config, plan.frames);
    }
    // A check draws the first frame of each area and no more.
    runs = check ? plan.runs.map((run) => ({ ...run, count: 1 })) : plan.runs;
  } else if (motion) {
    if (!trial && typeof flags.number !== 'string') throw new Error('give the number of the preview, as in: npm run seq -- --motion --walk <file> --number 03');
    const read = await readWalk();
    plan = motionPlan({ settings, entries: read.entries, takeFrames: take.frames });
    runs = plan.runs;
  } else {
    take = typeof flags.take === 'string' ? JSON.parse(readFileSync(resolve(flags.take), 'utf8')) : standInTake(config);
    // SCRATCH (n3468): the file `npm run perform` writes holds the take under `take` (beside format, list, areas); --take reads the take itself out of it.
    if (typeof flags.take === 'string' && typeof take.format === 'string' && take.take && Array.isArray(take.take.inputs)) take = take.take;
    const from = flags.from !== undefined ? Number(flags.from) : 0;
    const count = flags.seconds !== undefined ? Math.round(Number(flags.seconds) * settings.fps) : Number(flags.count);
    if (flags.count === undefined && flags.seconds === undefined) throw new Error('give --count <frames> or --seconds <s>. Example: npm run seq -- --from 0 --count 60');
    runs = [{ unit: null, ...runOf({ from, count, takeFrames: take.frames ?? null }) }];
  }
  const faults = takeFaults(take);
  if (faults.length) throw new Error(`the take is not one the frame interface reads: ${faults.join('; ')}`);

  // The world is asked for by the walk's file, or by --scene with the page's own word for it.
  if (flags.scene !== undefined && flags.scene !== WORLD.scene) throw new Error(`--scene takes ${WORLD.scene}: the scene a take is played in. Without it the page draws the heavy test scene. Example: npm run seq -- --scene ${WORLD.scene} --take <file> --from 0 --count 60`);

  const own = typeof flags.name === 'string' ? flags.name.replace(/[^\w.-]+/g, '-') : null;
  if (own !== null && (check || ((flags.blockout || motion) && !trial))) throw new Error('--name names the folder of a run of frames or of a trial; a preview and a check have their own');

  // The disk rule (work.freeDiskGb), asked once the flags and the take are read and nothing of them is refused, and
  // before a folder is cleared, a page opened or a frame drawn. The figure is the machine's own unless a test hands one in.
  const disk = diskFigure({ flag: flags['free-disk-gb'], need: config.work.freeDiskGb, preview: Boolean(flags.blockout || motion) && !check && !trial, tier, testTier: settings.tier });
  if (disk.handed) console.log(`seq: NOTE: the disk rule was given ${disk.free} GB by --free-disk-gb, in the place of the machine's own figure; it needs ${disk.need} GB (work.freeDiskGb).`);
  else if (flags['scratch-min-free-mb'] !== undefined) {
    // SCRATCH (n3468, the preview recording; never on main): the lead's disk line for this recording in the place of work.freeDiskGb.
    const minMb = Number(flags['scratch-min-free-mb']); const freeMb = (freeDiskGb() * 1e9) / 1048576;
    disk.free = +freeDiskGb().toFixed(1); disk.scratchMinFreeMb = minMb; disk.need = null;
    if (!(minMb >= 600) || freeMb < minMb) throw new Error(`Free disk is ${freeMb.toFixed(0)} MB and this recording needs ${minMb} MB (n3468; at least 600). Nothing was drawn.`);
  }
  else { checkFreeDisk(config); disk.free = +freeDiskGb().toFixed(1); }

  const name = check ? 'blockout-check' : trial ? own ?? (motion ? 'motion-trial' : 'blockout-trial') : motion ? 'motion' : flags.blockout ? 'blockout' : typeof flags.name === 'string' ? flags.name.replace(/[^\w.-]+/g, '-') : `frames-${runs[0].from}-${runs[0].from + runs[0].count - 1}`;
  const outDir = rootPath(settings.folder, name);
  const framesDir = `${outDir}/frames`;
  const inWorld = Boolean(walkFile) || flags.scene === WORLD.scene;
  const query = inWorld ? WORLD : {};
  const scratchStep = flags['scratch-step'] !== undefined ? Number(flags['scratch-step']) : 1; // SCRATCH (n3468): every n-th frame of the take is drawn
  if (!Number.isInteger(scratchStep) || scratchStep < 1) throw new Error('--scratch-step takes a whole number of 1 or more');
  const scratchT0 = Date.now();
  const session = await openShowcase({ mode: 'capture', width: settings.width, height: settings.height, tier, query });
  if (scratchSize) await session.page.evaluate(({ width, height }) => window.showcase.setFormat({ width, height }), { width: settings.width, height: settings.height });
  const scratchT1 = Date.now(); let scratchT2 = null; let scratchFirst = null;
  const frames = []; let drawSeconds = 0; let loaded; let record; let world = null;
  try {
    rmSync(framesDir, { recursive: true, force: true });
    mkdirSync(framesDir, { recursive: true });
    if (inWorld) {
      // The take of a walk is played only where the page draws the world. What the page says of itself is read first.
      world = session.info.world ?? null;
      const before = worldFaults({ world, query });
      if (before.length) throw new Error(`the page was opened at ${new URL(session.url).search} and cannot play the take: ${before.join('; ')}${session.messages.length ? `. The page said: ${session.messages.join(' / ')}` : ''}`);
    }
    try { loaded = await loadTake(session, take); } catch (error) {
      if (!inWorld) throw error;
      // The page's own words, without the lines of where in its code it stood.
      const said = String(error.message).split('\n')[0].replace(/^page\.evaluate:\s*(Error:\s*)?/, '');
      throw new Error(`the page at ${new URL(session.url).search} refused the take: ${said}`);
    }
    // A take that was given asks for a place, and so does a page that draws the world: no frame is drawn of a preset that is not built, or with a hand standing at the head.
    scratchT2 = Date.now();
    const given = Boolean(walkFile) || typeof flags.take === 'string';
    await mayRecord(session, loaded, { given });
    if (inWorld) {
      const after = worldFaults({ world, query, loaded, take });
      if (after.length) throw new Error(`the page did not play the take: ${after.join('; ')}`);
      console.log(`seq: the page at ${new URL(session.url).search} took the take: ${loaded.inputsHandled} of ${loaded.inputs} inputs handled, ${loaded.frames} frames, scene "${loaded.scene}", preset ${loaded.preset}, built; the world hands in ${world.drawings?.length ?? 0} drawings.`);
    }
    let place = 0;
    for (const run of runs) {
      for (let index = run.from; index < run.from + run.count; index += scratchStep) {
        const drawn = await drawFrame(session, index);
        if (scratchFirst === null) scratchFirst = drawn.seconds;
        // The hands are read again at this frame's tick, before the frame is written.
        await mayKeep(session, loaded, index, { given });
        if (drawn.width !== settings.width || drawn.height !== settings.height) throw new Error(`frame ${index} came out ${drawn.width}x${drawn.height}, not ${settings.width}x${settings.height}`);
        if (!check) writeOut(`${framesDir}/${frameName(place)}`, drawn.png);
        const row = { place, frame: index, unit: run.unit, sha256: drawn.sha256, pixelSha256: drawn.pixelSha256, scratchSeconds: +drawn.seconds.toFixed(3), scratchAt: new Date().toISOString() };
        if (check) {
          // What the page says of its own state once the frame is drawn: the tick it stands at and the inputs its run holds.
          const state = await session.page.evaluate(() => window.showcase.state());
          // `tableAt` is the row of the walk's table the page's own walker stands in at that tick (state().walker.table.at), written down beside the area the file names; this tool does not judge it.
          row.page = { tick: state.tick ?? null, inputsHeld: state.inputsRun ?? null, scene: state.scene ?? null, tableAt: state.walker?.table?.at ?? null };
          if (state.tick !== index * settings.ticksPerFrame) throw new Error(`frame ${index} of the take is tick ${index * settings.ticksPerFrame}; the page stands at tick ${state.tick}`);
        }
        frames.push(row);
        drawSeconds += drawn.seconds; place += 1;
      }
    }
    record = recordOf(session, { tool: 'seq', drawnBy: readToolState(), tier, width: settings.width, height: settings.height, fps: settings.fps });
  } catch (error) {
    // A take that was refused, by the page or at the door, leaves no folder of frames behind it, not even an empty one.
    // A take that brings a hand to the head at a later frame leaves none of the frames written before it.
    if (frames.length === 0 || error instanceof HandsAtHead) rmSync(framesDir, { recursive: true, force: true });
    throw error;
  } finally { await session.close(); }

  const out = {
    ...record, take: loaded, takeFile: typeof flags.take === 'string' ? flags.take : walkFile ? flags.walk : null,
    standInTake: !flags.take && !walkFile, worldAsked: inWorld ? { address: query } : null, walk: walkFile ? { list: walkList, address: query, world, notEntered: plan.notEntered } : null,
    check: check ? 'the first frame of each area the take enters was drawn and read back; no frame and no preview was written' : null,
    disk: { neededGb: disk.need, freeGb: disk.free, figure: disk.handed ? 'handed in by --free-disk-gb, in the place of the machine\'s own' : 'the machine\'s own, read before the run' },
    runs, framesSeenTwice: plan && !check ? plan.shared : null, shorterParts: plan && !check ? plan.short ?? [] : null, framesDrawn: frames.length, drawSeconds: +drawSeconds.toFixed(2),
scratch: { note: 'SCRATCH timing and step of the preview recording (n3468)', step: scratchStep, openPageSeconds: (scratchT1 - scratchT0) / 1000, loadTakeSeconds: (scratchT2 - scratchT1) / 1000, firstFrameSeconds: scratchFirst, wallSeconds: (Date.now() - scratchT0) / 1000 },
    nothingDrawnAcross: 'each PNG is the drawing buffer of the page as it was read back; this tool draws nothing on a frame',
    frames,
  };
  console.log(`seq: ${frames.length} frames at the ${tier} tier, ${settings.width}x${settings.height}, drawn in ${out.drawSeconds} s${check ? '' : ` -> ${relative(rootPath(), framesDir)}/`}`);
  if (loaded?.standIn) console.log(`seq: the take was drawn on the stand-in scene (${loaded.scene}); of its ${loaded.inputs} inputs the page handled ${loaded.inputsHandled}.`);

  let ok = true;
  if (check) {
    rmSync(framesDir, { recursive: true, force: true });
    console.log(`seq: CHECK: the file is read and the page plays its take; the first frame of ${frames.length} areas was drawn (${frames.map((f) => `${f.unit} at frame ${f.frame}: the page at tick ${f.page.tick}, its walker in the table's row ${f.page.tableAt ?? 'that the page does not name'}`).join(', ')}). No frame and no preview is written.`);
  } else if (flags.blockout || motion) {
    const numbers = roughCutNumbers(config);
    const names = motion ? motionSettings(config) : settings;
    const file = `${outDir}/${trial ? names.trialFile : previewName(names.pattern, flags.number)}`;
    execFileSync('ffmpeg', encodeArgs({ numbers, fps: settings.fps, frames: `${framesDir}/frame-%06d.png`, to: file }), { stdio: ['ignore', 'inherit', 'inherit'] });
    const measured = measureFilm(file);
    ok = measured.frames === frames.length && measured.width === settings.width && measured.height === settings.height;
    out.preview = {
      file: relative(rootPath(), file), bytes: statSync(file).size, sha256: sha256OfFile(file), measured,
      plan: motion
        ? { seconds: plan.seconds, whole: 'every frame of the take, from its first to its last, each drawn once', areasEntered: plan.runs[0].areas }
        : { seconds: plan.seconds, secondsPerArea: plan.askedSeconds, areas: plan.runs.map((r) => r.unit), parts: plan.runs.map((r) => ({ unit: r.unit, frames: r.count, seconds: r.count / settings.fps })), shorter: plan.short, standIn: plan.standIn },
      encoder: { quality: numbers.quality, ...numbers.encoder, from: 'film.roughCut', file: numbers.file, fileFrom: 'tools.animatic.file' },
    };
    if (motion) {
      if (trial) out.trial = { is: 'a trial of the way from a take of the performer to the encoder; it is no preview and takes no number' };
      console.log(`seq: ${trial ? 'TRIAL, no preview' : 'the motion clip'}: the whole take, ${plan.frames} frames, ${plan.seconds} s; it enters ${plan.runs[0].areas.join(', ')}.`);
    } else if (trial) {
      out.trial = { is: 'a trial of the way from a take file to the encoder; it is no preview of the blockout walk and takes no number', areasDrawn: plan.runs.map((r) => r.unit), areasNotEntered: plan.notEntered };
      console.log(`seq: TRIAL, no preview: the take enters ${plan.runs.length} areas of the route (${plan.runs.map((r) => r.unit).join(', ')})${plan.notEntered.length ? `; not entered: ${plan.notEntered.join(', ')}` : ''}.`);
    }
    if (!motion) console.log(`seq: ${trial ? 'the trial' : 'the preview of the blockout walk'}: ${plan.runs.length} areas, ${plan.askedSeconds} s each${plan.short.length ? ` but ${plan.short.map((s) => `${s.unit} (${s.seconds} s)`).join(', ')}` : ''}, ${plan.seconds} s in all${plan.standIn ? ', from the stand-in take: no walk and no area is in it yet' : ''}.`);
    console.log(`seq: MEASURED with ffprobe: ${measured.frames} frames, ${measured.seconds} s, ${measured.width}x${measured.height} at ${measured.frameRate}; ${out.preview.bytes} bytes -> ${out.preview.file}`);
    if (!ok) console.log(`FAIL  the file does not hold the ${frames.length} frames drawn at ${settings.width}x${settings.height}`);
  }
  writeOut(`${outDir}/record.json`, `${JSON.stringify(out, null, 1)}\n`);
  console.log(`seq: record -> ${relative(rootPath(), outDir)}/record.json`);
  process.exit(ok ? 0 : 1);
}

main().catch((error) => { console.error(`seq: ${error.message}`); process.exit(1); });
