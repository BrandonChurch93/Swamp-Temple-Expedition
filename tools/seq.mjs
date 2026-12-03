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
//   --free-disk-gb <GB>      for a test: the figure the disk rule (work.freeDiskGb) is given in the place of the machine's own,
//                   so that no test rests on the disk of the machine it runs on. The rule and its number stay; a preview
//                   never takes it, and the record says where the figure came from.
//
// A frame is written as the drawing buffer gave it. Nothing is drawn on or across a frame: no label, no mark.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { runnerImport } from 'vite';
import { readConfig, readFlags, rootPath } from './lib/config.mjs';
import { checkFreeDisk, drawFrame, freeDiskGb, loadTake, openShowcase, recordOf, standInTake, writeOut } from './lib/capture.mjs';
import { HandsAtHead, mayKeep, mayRecord } from './lib/preset-core.mjs';
import { roughCutNumbers } from './lib/animatic-core.mjs';
import { measureFilm } from './lib/animatic-page.mjs';
import { previewName } from './lib/cut-core.mjs';
import { readToolState, sha256OfFile } from './lib/record.mjs';
import { blockoutPlan, diskFigure, encodeArgs, frameName, routeAreas, runOf, seqSettings, takeFaults, takeFormatOf, walkTakeOf, worldFaults } from './lib/seq-core.mjs';

// The address that asks the page for the world: the frame interface's own words (src/capture/interface.ts),
// as `mode` is. The page names them itself in info().world.reachedBy, and the run is refused where they differ.
const WORLD = { scene: 'world' };

/** The name of the format of the walk's take file, from the walk's own module (TypeScript, so through Vite's runner). */
async function walkTakeFormat() {
  const { module } = await runnerImport(rootPath('src', 'walk', 'play.ts'), { root: rootPath(), configFile: false });
  return takeFormatOf(module);
}

async function main() {
  const { flags } = readFlags();
  const config = readConfig();
  const settings = seqSettings(config);
  const tier = typeof flags.tier === 'string' ? flags.tier : settings.tier;
  if (typeof config.tiers[tier] !== 'object') throw new Error(`--tier ${tier} is not a tier of tiers`);
  if (flags.blockout && tier !== settings.tier) throw new Error(`the preview of the blockout walk is drawn at the ${settings.tier} tier (tools.seq.tier)`);

  // The take, and the runs of frames to draw.
  let take; let runs; let plan = null; let walkFile = null; let walkList = null;
  const check = Boolean(flags.check);
  const trial = Boolean(flags.trial);
  if (trial && (check || !(flags.blockout && typeof flags.walk === 'string'))) throw new Error('--trial goes with --blockout --walk <file> and without --check: it tries the way from a take file to the encoder on the areas the take enters');
  if (trial && flags.number !== undefined) throw new Error('a trial takes no number: it is no preview (its file is named by tools.seq.blockout.trialFile)');
  if (check && !(flags.blockout && typeof flags.walk === 'string')) throw new Error('--check goes with --blockout --walk <file>: it proves that the file is read and that the page plays its take');
  if (flags.blockout) {
    if (!check && !trial && typeof flags.number !== 'string') throw new Error('give the number of the preview, as in: npm run seq -- --blockout --number 03');
    const areas = routeAreas(config);
    const secondsPerArea = flags['seconds-per-area'] !== undefined ? Number(flags['seconds-per-area']) : settings.secondsPerArea;
    if (typeof flags.walk === 'string') {
      walkFile = resolve(flags.walk);
      const format = await walkTakeFormat();
      if (format === null) throw new Error('the walk on this branch names no format for its take file (src/walk/play.ts has no TAKE_FORMAT): --walk waits for the walk that writes <list>.take.json');
      let file;
      try { file = JSON.parse(readFileSync(walkFile, 'utf8')); } catch (error) { throw new Error(`${flags.walk} cannot be read as JSON: ${error.message}`); }
      const read = walkTakeOf(file, { format, name: flags.walk });
      take = read.take; walkList = read.list;
      plan = blockoutPlan({ settings, areas, entries: read.entries, takeFrames: take.frames, secondsPerArea, whole: !check && !trial });
      console.log(`seq: read ${flags.walk} (${format}): preset ${take.preset}, seed ${take.seed}, ${take.inputs.length} inputs, ${take.frames} frames; first ticks: ${read.entries.map((e) => `${e.unit} ${e.tick}`).join(', ')}.`);
      for (const s of plan.shared) console.log(`seq: NOTE: the walker enters ${s.next} sooner than ${secondsPerArea} s after ${s.unit}: ${s.frames} frames of the take stand in both runs and are seen twice.`);
      if (plan.notEntered.length) console.log(`seq: the take enters ${plan.runs.length} of the ${areas.length} areas of the route. Not entered: ${plan.notEntered.join(', ')}.`);
    } else {
      plan = blockoutPlan({ settings, areas, secondsPerArea });
      take = standInTake(config, plan.frames);
    }
    // A check draws the first frame of each area and no more.
    runs = check ? plan.runs.map((run) => ({ ...run, count: 1 })) : plan.runs;
  } else {
    take = typeof flags.take === 'string' ? JSON.parse(readFileSync(resolve(flags.take), 'utf8')) : standInTake(config);
    const from = flags.from !== undefined ? Number(flags.from) : 0;
    const count = flags.seconds !== undefined ? Math.round(Number(flags.seconds) * settings.fps) : Number(flags.count);
    if (flags.count === undefined && flags.seconds === undefined) throw new Error('give --count <frames> or --seconds <s>. Example: npm run seq -- --from 0 --count 60');
    runs = [{ unit: null, ...runOf({ from, count, takeFrames: take.frames ?? null }) }];
  }
  const faults = takeFaults(take);
  if (faults.length) throw new Error(`the take is not one the frame interface reads: ${faults.join('; ')}`);

  // The world is asked for by the walk's file, or by --scene with the page's own word for it.
  if (flags.scene !== undefined && flags.scene !== WORLD.scene) throw new Error(`--scene takes ${WORLD.scene}: the scene a take is played in. Without it the page draws the heavy test scene. Example: npm run seq -- --scene ${WORLD.scene} --take <file> --from 0 --count 60`);

  // The disk rule (work.freeDiskGb), asked once the flags and the take are read and nothing of them is refused, and
  // before a folder is cleared, a page opened or a frame drawn. The figure is the machine's own unless a test hands one in.
  const disk = diskFigure({ flag: flags['free-disk-gb'], need: config.work.freeDiskGb, preview: Boolean(flags.blockout) && !check && !trial });
  if (disk.handed) console.log(`seq: NOTE: the disk rule was given ${disk.free} GB by --free-disk-gb, in the place of the machine's own figure; it needs ${disk.need} GB (work.freeDiskGb).`);
  else { checkFreeDisk(config); disk.free = +freeDiskGb().toFixed(1); }

  const name = check ? 'blockout-check' : trial ? 'blockout-trial' : flags.blockout ? 'blockout' : typeof flags.name === 'string' ? flags.name.replace(/[^\w.-]+/g, '-') : `frames-${runs[0].from}-${runs[0].from + runs[0].count - 1}`;
  const outDir = rootPath(settings.folder, name);
  const framesDir = `${outDir}/frames`;
  rmSync(framesDir, { recursive: true, force: true });
  mkdirSync(framesDir, { recursive: true });

  const inWorld = Boolean(walkFile) || flags.scene === WORLD.scene;
  const query = inWorld ? WORLD : {};
  const session = await openShowcase({ mode: 'capture', width: settings.width, height: settings.height, tier, query });
  const frames = []; let drawSeconds = 0; let loaded; let record; let world = null;
  try {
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
    const given = Boolean(walkFile) || typeof flags.take === 'string';
    await mayRecord(session, loaded, { given });
    if (inWorld) {
      const after = worldFaults({ world, query, loaded, take });
      if (after.length) throw new Error(`the page did not play the take: ${after.join('; ')}`);
      console.log(`seq: the page at ${new URL(session.url).search} took the take: ${loaded.inputsHandled} of ${loaded.inputs} inputs handled, ${loaded.frames} frames, scene "${loaded.scene}", preset ${loaded.preset}, built; the world hands in ${world.drawings?.length ?? 0} drawings.`);
    }
    let place = 0;
    for (const run of runs) {
      for (let index = run.from; index < run.from + run.count; index += 1) {
        const drawn = await drawFrame(session, index);
        // The hands are read again at this frame's tick, before the frame is written.
        await mayKeep(session, loaded, index, { given });
        if (drawn.width !== settings.width || drawn.height !== settings.height) throw new Error(`frame ${index} came out ${drawn.width}x${drawn.height}, not ${settings.width}x${settings.height}`);
        if (!check) writeOut(`${framesDir}/${frameName(place)}`, drawn.png);
        const row = { place, frame: index, unit: run.unit, sha256: drawn.sha256, pixelSha256: drawn.pixelSha256 };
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
    runs, framesSeenTwice: plan && !check ? plan.shared : null, framesDrawn: frames.length, drawSeconds: +drawSeconds.toFixed(2),
    nothingDrawnAcross: 'each PNG is the drawing buffer of the page as it was read back; this tool draws nothing on a frame',
    frames,
  };
  console.log(`seq: ${frames.length} frames at the ${tier} tier, ${settings.width}x${settings.height}, drawn in ${out.drawSeconds} s${check ? '' : ` -> ${relative(rootPath(), framesDir)}/`}`);
  if (loaded?.standIn) console.log(`seq: the take was drawn on the stand-in scene (${loaded.scene}); of its ${loaded.inputs} inputs the page handled ${loaded.inputsHandled}.`);

  let ok = true;
  if (check) {
    rmSync(framesDir, { recursive: true, force: true });
    console.log(`seq: CHECK: the file is read and the page plays its take; the first frame of ${frames.length} areas was drawn (${frames.map((f) => `${f.unit} at frame ${f.frame}: the page at tick ${f.page.tick}, its walker in the table's row ${f.page.tableAt ?? 'that the page does not name'}`).join(', ')}). No frame and no preview is written.`);
  } else if (flags.blockout) {
    const numbers = roughCutNumbers(config);
    const file = `${outDir}/${trial ? settings.trialFile : previewName(settings.pattern, flags.number)}`;
    execFileSync('ffmpeg', encodeArgs({ numbers, fps: settings.fps, frames: `${framesDir}/frame-%06d.png`, to: file }), { stdio: ['ignore', 'inherit', 'inherit'] });
    const measured = measureFilm(file);
    ok = measured.frames === frames.length && measured.width === settings.width && measured.height === settings.height;
    out.preview = {
      file: relative(rootPath(), file), bytes: statSync(file).size, sha256: sha256OfFile(file), measured,
      plan: { seconds: plan.seconds, secondsPerArea: plan.runs[0].count / settings.fps, areas: plan.runs.map((r) => r.unit), standIn: plan.standIn },
      encoder: { quality: numbers.quality, ...numbers.encoder, from: 'film.roughCut', file: numbers.file, fileFrom: 'tools.animatic.file' },
    };
    if (trial) {
      out.trial = { is: 'a trial of the way from a take file to the encoder; it is no preview of the blockout walk and takes no number', areasDrawn: plan.runs.map((r) => r.unit), areasNotEntered: plan.notEntered };
      console.log(`seq: TRIAL, no preview: the take enters ${plan.runs.length} areas of the route (${plan.runs.map((r) => r.unit).join(', ')})${plan.notEntered.length ? `; not entered: ${plan.notEntered.join(', ')}` : ''}.`);
    }
    console.log(`seq: ${trial ? 'the trial' : 'the preview of the blockout walk'}: ${plan.runs.length} areas, ${plan.runs[0].count / settings.fps} s each${plan.standIn ? ', from the stand-in take: no walk and no area is in it yet' : ''}.`);
    console.log(`seq: MEASURED with ffprobe: ${measured.frames} frames, ${measured.seconds} s, ${measured.width}x${measured.height} at ${measured.frameRate}; ${out.preview.bytes} bytes -> ${out.preview.file}`);
    if (!ok) console.log(`FAIL  the file does not hold the ${frames.length} frames drawn at ${settings.width}x${settings.height}`);
  }
  writeOut(`${outDir}/record.json`, `${JSON.stringify(out, null, 1)}\n`);
  console.log(`seq: record -> ${relative(rootPath(), outDir)}/record.json`);
  process.exit(ok ? 0 : 1);
}

main().catch((error) => { console.error(`seq: ${error.message}`); process.exit(1); });
