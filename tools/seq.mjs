// npm run seq: draws a run of frames of a take to PNGs in out/work/seq/, with its record.
//
//   npm run seq -- --from 0 --count 60                    frames 0 to 59 of the take (the stand-in take until takes exist)
//   npm run seq -- --take <file> --from 300 --seconds 4   a take: { preset, seed, inputs: [{ tick, ... }], frames }, or the file
//                                                         `npm run perform` and `npm run walk` write, which holds that take under
//                                                         `take`: it is read as --walk reads it, held to the walk's format name
//   --tier rough|preview|film    --name <folder under out/work/seq/>
//   npm run seq -- --scene world --take <file> --from 300 --seconds 8 --tier preview --unit <unit> --number NN
//                                                         the clip of one unit under its own name (the lead's ruling of
//                                                         Dec 15, 2026, 9:40 AM MT): the run of frames and, with the number,
//                                                         its video too, encoded as the two previews are, into the folder of
//                                                         the run, named by export.files.unitClip. Held to a judged clip
//                                                         (kit/07-QUALITY-BAR.md, Judged views): quality.clipSeconds long, no
//                                                         shorter and no longer, at a tier of tools.judged.clipTiers. Refused
//                                                         under --disk-floor-mb, whose run writes frames and its record only.
//                                                         Without --number a run writes frames and record, as before.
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
//   --disk-floor-mb <MB> --unit <unit>   THE LOWER FLOOR OF ONE RUN, a departure from the disk rule (the lead, Dec 11, 2026,
//                   8:22 PM MT; tools/lib/seq-core.mjs, LOWER_FLOOR, holds his words). For a clip of one unit at the tier of
//                   a working clip (tools.judged.clipTiers.working), no longer than quality.clipSeconds, this one run is
//                   held to <MB> of free disk in the place of work.freeDiskGb, which stays as it is. Never under 930 MB.
//                   The free disk is the machine's own, read at the start and again before every frame: under 500 MB the
//                   run stops and says so. It removes nothing: a folder that holds anything is refused, never cleared, and
//                   the frames are kept. The record names the departure (diskDeparture). One such run at a time.
//                   THE REAL FREE DISK is the disk the frames go to. The clip is counted first (its share of the largest
//                   clip, 430 MB) and refused unless 500 MB stay free after it. Where the frames go to a memory disk the
//                   stop line is 2,000 MB, before the run and while it draws. Each run records the floor, the count, the
//                   free disk before and after and the sum of the clip: in record.json, or in departure.json of the same
//                   folder where the run ends without its record (the lead, Dec 11, 2026, 8:37 PM MT).
//                   Example: npm run seq -- --tier preview --scene world --take <file> --from 300 --seconds 8 \
//                            --unit alligator --name alligator-clip-r2 --disk-floor-mb 930
//                   THE LINES (the lead, Dec 11, 2026, 9:17 PM MT): under this flag every start of the command adds to
//                   out/work/seq/lower-floor-lines.jsonl: a refusal one line; a run a start line before any work and an
//                   end line after, with the free disk at the start, the lowest seen and at the end. A run that was
//                   killed shows as a start line with no end line.
//                   THE READING EACH SECOND (the deputy's note n4478, Dec 12, 2026): from the start line on, a clock of
//                   the command reads the same free disk once a second as well, between the readings before each frame.
//                   The lowest seen is the least of all of them, and the end line and the record hold their count
//                   (readingsEachSecond). Under the stop line the run stops, and the frame in drawing is not written.
//
// The site is drawn only where dist/ was built from the tree's head: where the page names another commit than git
// does, nothing is drawn and the two commits are named (tools/lib/site-head.mjs).
// The folder of a run is cleared once the page is open and let through, never ahead of a refusal.
//
// A frame is written as the drawing buffer gave it. Nothing is drawn on or across a frame: no label, no mark.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { existsSync, readdirSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { runnerImport } from 'vite';
import { readConfig, readFlags, rootPath } from './lib/config.mjs';
import { checkFreeDisk, drawFrame, freeDiskGb, loadTake, openShowcase as openSite, recordOf, standInTake, writeOut } from './lib/capture.mjs';
import { framesOfStandIns } from './lib/record-list.mjs';
import { contextHolds } from './lib/page-context.mjs';
import { HandsAtHead, WORLD_ADDRESS, mayKeep, mayRecord } from './lib/preset-core.mjs';
import { roughCutNumbers } from './lib/animatic-core.mjs';
import { measureFilm } from './lib/animatic-page.mjs';
import { previewName } from './lib/cut-core.mjs';
import { readToolState, sha256OfFile } from './lib/record.mjs';
import { ofHead } from './lib/site-head.mjs';
import { blockoutPlan, diskFigure, encodeArgs, frameName, holdsWalkTake, motionPlan, motionSettings, routeAreas, runOf, seqSettings, takeFaults, takeFormatOf, takeGiven, walkTakeOf, worldFaults } from './lib/seq-core.mjs';
import { LOWER_FLOOR, floorBusy, floorDeparture, floorFolderFault, floorWatch, lowerFloor } from './lib/seq-core.mjs';
import { clipSum, isMemoryDisk, unitClip } from './lib/seq-core.mjs';
import { statfsSync } from 'node:fs';
import { dirname } from 'node:path';
import { appendFileSync } from 'node:fs';
import { FLOOR_LINES, FLOOR_SECOND, floorKilled, floorLines } from './lib/seq-core.mjs';

// The lines of a run under the lower floor (tools/lib/seq-core.mjs, FLOOR_LINES): null where --disk-floor-mb is not given.
let floorLog = null;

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
  // Under --disk-floor-mb every start of the command leaves a line in one file of the folder of the runs: a refusal one
  // line; a run a start line before any work and an end line after, so a run that was killed shows as a start with no
  // end. Each line is on the disk before the write returns.
  const linesFile = rootPath(settings.folder, FLOOR_LINES.file);
  if (flags[LOWER_FLOOR.flag] !== undefined) {
    floorLog = floorLines({
      append: (text) => { mkdirSync(dirname(linesFile), { recursive: true }); appendFileSync(linesFile, text); }, pid: process.pid, argv: process.argv.slice(2),
      asked: { figure: flags[LOWER_FLOOR.flag], unit: flags.unit, name: flags.name, tier: flags.tier }, now: () => new Date().toISOString(),
    });
  }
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
    if (typeof flags.take === 'string') {
      // The take itself, or the file the walk and the performer write, which holds the take under `take`. That file was handed
      // to the page whole, and none of its inputs was read (kit/PROGRESS.md, Open items); it is read as --walk reads it.
      const file = JSON.parse(readFileSync(resolve(flags.take), 'utf8'));
      const format = holdsWalkTake(file) ? await walkTakeFormat() : null;
      const given = takeGiven(file, { format, name: flags.take });
      take = given.take;
      if (given.walk) console.log(`seq: read ${flags.take} (${format}), the take under \`take\`: preset ${take.preset}, seed ${take.seed}, ${take.inputs.length} inputs, ${take.frames} frames.`);
    } else take = standInTake(config);
    const from = flags.from !== undefined ? Number(flags.from) : 0;
    const count = flags.seconds !== undefined ? Math.round(Number(flags.seconds) * settings.fps) : Number(flags.count);
    if (flags.count === undefined && flags.seconds === undefined) throw new Error('give --count <frames> or --seconds <s>. Example: npm run seq -- --from 0 --count 60');
    runs = [{ unit: null, ...runOf({ from, count, takeFrames: take.frames ?? null }) }];
  }
  const faults = takeFaults(take);
  if (faults.length) throw new Error(`the take is not one the frame interface reads: ${faults.join('; ')}`);
  // The clip of one unit under its own name (the lead's ruling of Dec 15, 2026, 9:40 AM MT; tools/lib/seq-core.mjs,
  // unitClip): null where no number asks for it. Worked out here, in words, before the lower floor, the disk rule, a
  // folder or a page. The key of export.files that names its file stands in this row.
  const clip = unitClip({ config, key: 'unitClip', number: flags.number, unit: flags.unit, tier, frames: runs.reduce((sum, run) => sum + run.count, 0), settings, blockout: Boolean(flags.blockout), motion, floor: flags[LOWER_FLOOR.flag] });

  // The world is asked for by the walk's file, or by --scene with the page's own word for it.
  if (flags.scene !== undefined && flags.scene !== WORLD.scene) throw new Error(`--scene takes ${WORLD.scene}: the scene a take is played in. Without it the page draws the heavy test scene. Example: npm run seq -- --scene ${WORLD.scene} --take <file> --from 0 --count 60`);

  const own = typeof flags.name === 'string' ? flags.name.replace(/[^\w.-]+/g, '-') : null;
  if (own !== null && (check || ((flags.blockout || motion) && !trial))) throw new Error('--name names the folder of a run of frames or of a trial; a preview and a check have their own');

  // The disk rule (work.freeDiskGb), asked once the flags and the take are read and nothing of them is refused, and
  // before a folder is cleared, a page opened or a frame drawn. The figure is the machine's own unless a test hands one in.
  // The lower floor of one run (--disk-floor-mb), asked first: where it is given, every refusal of it comes before the
  // disk rule, a folder or a page. The free disk it is held to is the machine's own, in MB of 1,048,576 bytes, rounded
  // down; no flag hands it a figure. It is the real free disk: of the disk the frames go to, read at the folder of the
  // run or the nearest folder above it that stands; `memory` says that disk is a memory disk (stop line 2,000 MB).
  const diskAt = (path) => {
    let at = path;
    while (!existsSync(at) && dirname(at) !== at) at = dirname(at);
    try { const s = statfsSync(at); return { dev: statSync(at).dev, freeMb: Math.floor((Number(s.bavail) * Number(s.bsize)) / 1048576), memory: isMemoryDisk(s.type) }; } catch { return { dev: null, freeMb: null, memory: false }; }
  };
  const floorDisk = flags[LOWER_FLOOR.flag] === undefined ? null : diskAt(rootPath(settings.folder, own ?? '.'));
  if (floorLog) floorLog.read(floorDisk.freeMb, floorDisk.memory);
  const floor = lowerFloor({
    flag: flags[LOWER_FLOOR.flag], handed: flags['free-disk-gb'], tier, clipTier: config.tools?.judged?.clipTiers?.working, recordTier: config.tools?.judged?.clipTiers?.record,
    blockout: Boolean(flags.blockout), motion, unit: flags.unit, units: Object.keys(config.units ?? {}),
    frames: runs.reduce((sum, run) => sum + run.count, 0), fps: settings.fps, clipSeconds: config.quality?.clipSeconds, freeMb: () => floorDisk.freeMb, memory: floorDisk?.memory,
  });
  const disk = diskFigure({ flag: flags['free-disk-gb'], need: config.work.freeDiskGb, preview: Boolean(flags.blockout || motion) && !check && !trial, tier, testTier: settings.tier });
  if (disk.handed) console.log(`seq: NOTE: the disk rule was given ${disk.free} GB by --free-disk-gb, in the place of the machine's own figure; it needs ${disk.need} GB (work.freeDiskGb).`);
  else if (floor) {
    disk.free = +freeDiskGb().toFixed(1);
    console.log(`seq: DEPARTURE: this one run is held to ${floor.figureMb} MB of free disk (${floor.flag}) in the place of ${disk.need} GB (work.freeDiskGb, which is not edited): a clip of one unit, ${floor.unit}, ${floor.frames} frames at the ${tier} tier. The machine's own free disk${floor.memory ? ', of the memory disk the frames go to,' : ''} is ${floor.freeMbAtStart} MB. The clip is counted at ${floor.countMb} MB: ${floor.freeMbAtStart - floor.countMb} MB stay free after it. Under ${floor.stopMb} MB the run stops. Nothing is removed. (${LOWER_FLOOR.by}; ${LOWER_FLOOR.again}.)`);
  }
  else { checkFreeDisk(config); disk.free = +freeDiskGb().toFixed(1); }

  const name = check ? 'blockout-check' : trial ? own ?? (motion ? 'motion-trial' : 'blockout-trial') : motion ? 'motion' : flags.blockout ? 'blockout' : typeof flags.name === 'string' ? flags.name.replace(/[^\w.-]+/g, '-') : `frames-${runs[0].from}-${runs[0].from + runs[0].count - 1}`;
  const outDir = rootPath(settings.folder, name);
  const framesDir = `${outDir}/frames`;
  const inWorld = Boolean(walkFile) || flags.scene === WORLD.scene;
  const query = inWorld ? WORLD : {};
  // Under the lower floor nothing is removed and one clip is drawn at a time: a folder that holds anything is refused,
  // and so is a run while another such run is alive. Both before the page is opened.
  let watch = null; let floorEnd = null;
  // Where the run stands, for the reading each second: the frames written and the frame in drawing (null: none is left).
  const floorAt = { place: 0, frame: runs[0]?.from ?? null };
  if (floor) {
    const held = existsSync(outDir) ? readdirSync(outDir, { recursive: true }).map(String).filter((entry) => entry !== 'frames') : [];
    const fault = floorFolderFault({ folder: relative(rootPath(), outDir), entries: held });
    if (fault) throw new Error(fault);
    const noteFile = rootPath(settings.folder, 'lower-floor-run.json');
    let note = null;
    try { note = JSON.parse(readFileSync(noteFile, 'utf8')); } catch { note = null; }
    const busy = floorBusy({ note, self: process.pid, alive: (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } } });
    if (busy) throw new Error(busy);
    const started = new Date().toISOString();
    const sayNote = (ended) => writeOut(noteFile, `${JSON.stringify({ pid: process.pid, unit: floor.unit, folder: relative(rootPath(), outDir), started, ended }, null, 1)}\n`);
    // The disk that was read is the disk this folder stands on, or the run is refused.
    if (diskAt(outDir).dev !== floorDisk.dev) throw new Error(`${floor.flag}: ${relative(rootPath(), outDir)} stands on another disk than the one whose free MB were read. Nothing was drawn.`);
    // A run that was killed before this one shows here: a start line with no end line, of a process that is gone.
    for (const words of floorKilled({ text: existsSync(linesFile) ? readFileSync(linesFile, 'utf8') : '', self: process.pid, alive: (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } } })) console.log(`seq: NOTE: ${words}`);
    // The start line: after the last refusal and before any work of the run (its note, its folder, the page, a frame).
    const begun = floorLog.start({ floor, folder: relative(rootPath(), outDir) });
    // No start line, no run: where it could not be written a kill would not show, so nothing is drawn.
    if (!begun.written) throw new Error(`${floor.flag}: the start line of this run could not be written to ${relative(rootPath(), linesFile)} (${begun.why}). Nothing was drawn.`);
    console.log(`seq: START LINE -> ${relative(rootPath(), linesFile)}`);
    sayNote(null);
    watch = floorWatch({ floor, freeMb: () => diskAt(outDir).freeMb });
    // The reading each second, from the start line to the exit hook: outside the drawing loop, which waits on the page.
    // It never holds the command open.
    const everySecond = setInterval(() => { watch.between(floorAt.place, floorAt.frame); }, FLOOR_SECOND.everyMs);
    everySecond.unref();
    // Each run records the floor, the count, the free disk before and after and the sum of the clip: in record.json where
    // the run reaches it, and in departure.json of the same folder where it ends without one (a fault, a hand that stops it).
    const clipNow = () => clipSum(existsSync(framesDir) ? readdirSync(framesDir).map((name) => ({ name, bytes: statSync(`${framesDir}/${name}`).size, sha256: sha256OfFile(`${framesDir}/${name}`) })) : []);
    const departureNow = (fault) => { const clip = clipNow(); return floorDeparture({ floor, watch, settingGb: disk.need, framesDrawn: clip.frames, folder: relative(rootPath(), framesDir), clip, freeMbAfter: diskAt(outDir).freeMb, fault }); };
    floorEnd = { recorded: false, fault: null, departureNow };
    process.on('exit', (code) => {
      clearInterval(everySecond);
      sayNote(new Date().toISOString());
      // The end line, at every ending the run can speak of: the free disk at the start, the lowest seen and at the end.
      const sizes = existsSync(framesDir) ? readdirSync(framesDir).map((name) => statSync(`${framesDir}/${name}`).size) : [];
      const ended = floorLog.end({ exitCode: code, recorded: floorEnd.recorded, fault: floorEnd.fault ?? `the run ended with exit code ${code} before its record was written`, watch, freeMbAtEnd: diskAt(outDir).freeMb, framesWritten: sizes.length, clipBytes: sizes.reduce((sum, bytes) => sum + bytes, 0) });
      if (ended) console.log(ended.written ? `seq: END LINE: free disk at the start ${ended.line.freeMb.atStart} MB, lowest seen ${ended.line.freeMb.lowest} MB, at the end ${ended.line.freeMb.atEnd} MB; ${ended.line.framesWritten} frames, ${ended.line.clipBytes} bytes -> ${relative(rootPath(), linesFile)}` : `seq: NOTE: the end line could not be written to ${relative(rootPath(), linesFile)}: ${ended.why}`);
      if (floorEnd.recorded) return;
      const fault = floorEnd.fault ?? `the run ended with exit code ${code} before its record was written; what stopped it is in what the run printed`;
      writeOut(`${outDir}/departure.json`, `${JSON.stringify({ is: 'the record of a run under the lower floor that ended without its record.json: it is no clip', ok: false, diskDeparture: departureNow(fault) }, null, 1)}\n`);
      console.log(`seq: DEPARTURE RECORDED, the run ended without its record: -> ${relative(rootPath(), outDir)}/departure.json`);
    });
    for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => { floorEnd.fault = `the run was stopped by ${signal}`; process.exit(1); });
  }
  const session = await openShowcase({ mode: 'capture', width: settings.width, height: settings.height, tier, query });
  const frames = []; let drawSeconds = 0; let loaded; let record; let world = null;
  // What each frame's record tells of the stand-in parts of its own draw (the page's object standInsOfDraw): kept
  // for the record at the frames where its sum changes, never for every frame (tools/lib/record-list.mjs).
  const standInsSeen = framesOfStandIns();
  try {
    // A run under the lower floor clears nothing: its folder was held to hold nothing, above.
    if (!floor) rmSync(framesDir, { recursive: true, force: true });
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
    const given = Boolean(walkFile) || typeof flags.take === 'string';
    await mayRecord(session, loaded, { given });
    if (inWorld) {
      const after = worldFaults({ world, query, loaded, take });
      if (after.length) throw new Error(`the page did not play the take: ${after.join('; ')}`);
      console.log(`seq: the page at ${new URL(session.url).search} took the take: ${loaded.inputsHandled} of ${loaded.inputs} inputs handled, ${loaded.frames} frames, scene "${loaded.scene}", preset ${loaded.preset}, built; the world hands in ${world.drawings?.length ?? 0} drawings.`);
    }
    // The question to the page whether its drawing context fell (tools/lib/page-context.mjs; the lead's ruling FC-16 of
    // Dec 14, 2026, point 3a): once here, behind the door and before the first frame, and behind every frame, behind
    // the reading of the hands. A fallen context throws before the frame is written: nothing of it is kept.
    await contextHolds(session, 'before the first frame');
    let place = 0;
    for (const run of runs) {
      for (let index = run.from; index < run.from + run.count; index += 1) {
        // Under the lower floor the machine's own free disk is read again before every frame: under the stop line the run stops.
        floorAt.place = place; floorAt.frame = index;
        if (watch && watch.before(place, index)) break;
        const drawn = await drawFrame(session, index);
        // The hands are read again at this frame's tick, before the frame is written.
        await mayKeep(session, loaded, index, { given });
        await contextHolds(session, `behind frame ${index}`);
        if (drawn.width !== settings.width || drawn.height !== settings.height) throw new Error(`frame ${index} came out ${drawn.width}x${drawn.height}, not ${settings.width}x${settings.height}`);
        // A stop said by a reading each second while this frame was drawn: the frame is not written.
        if (watch && watch.said().stopped) break;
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
        standInsSeen.see(index, drawn.record);
        drawSeconds += drawn.seconds; place += 1;
      }
      if (watch && watch.said().stopped) break;
    }
    // No frame is left to draw: the reading each second goes on and keeps the least, and stops nothing.
    floorAt.frame = null;
    record = recordOf(session, { tool: 'seq', drawnBy: readToolState(), tier, width: settings.width, height: settings.height, fps: settings.fps });
  } catch (error) {
    // The run of frames is over: a reading each second after this stops nothing, and the fault stands as it is.
    floorAt.frame = null;
    // A take that was refused, by the page or at the door, leaves no folder of frames behind it, not even an empty one.
    // A take that brings a hand to the head at a later frame leaves none of the frames written before it.
    // Under the lower floor this run removes nothing, whatever stopped it: the frames written before are kept and named.
    if (floor) {
      if (frames.length > 0) error.message = `${error.message}. Under ${floor.flag} nothing is removed: the ${frames.length} frames written before it are kept in ${relative(rootPath(), framesDir)}; they are no clip`;
      floorEnd.fault = error.message;
      throw error;
    }
    if (frames.length === 0 || error instanceof HandsAtHead) rmSync(framesDir, { recursive: true, force: true });
    throw error;
  } finally { await session.close(); }

  const out = {
    ...record, take: loaded, takeFile: typeof flags.take === 'string' ? flags.take : walkFile ? flags.walk : null,
    standInTake: !flags.take && !walkFile, worldAsked: inWorld ? { address: query } : null, walk: walkFile ? { list: walkList, address: query, world, notEntered: plan.notEntered } : null,
    check: check ? 'the first frame of each area the take enters was drawn and read back; no frame and no preview was written' : null,
    disk: { neededGb: disk.need, freeGb: disk.free, figure: disk.handed ? 'handed in by --free-disk-gb, in the place of the machine\'s own' : 'the machine\'s own, read before the run' },
    // The departure, named in the record of the run it was taken for: the flag, its figure, the free MB read.
    ...(floor ? { diskDeparture: floorEnd.departureNow() } : {}),
    runs, framesSeenTwice: plan && !check ? plan.shared : null, shorterParts: plan && !check ? plan.short ?? [] : null, framesDrawn: frames.length, drawSeconds: +drawSeconds.toFixed(2),
    nothingDrawnAcross: 'each PNG is the drawing buffer of the page as it was read back; this tool draws nothing on a frame',
    // The frames at which the stand-in parts of the draw change, each with the page's object; null where no frame told one.
    standInsOfFrames: standInsSeen.said(),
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
  } else if (clip) {
    // The clip of one unit: the frames this run drew, encoded as the two previews are, into the folder of the run. Where
    // a frame asked was not drawn there is no clip: no video is written, and the record says why.
    if (frames.length !== clip.frames) {
      ok = false;
      out.clip = { key: clip.key, unit: clip.unit, number: clip.number, file: null, why: `${frames.length} of the ${clip.frames} frames of the clip were drawn: no video was written` };
      console.log(`FAIL  the clip of ${clip.unit}: ${out.clip.why}`);
    } else {
      const numbers = roughCutNumbers(config);
      const file = `${outDir}/${clip.file}`;
      execFileSync('ffmpeg', encodeArgs({ numbers, fps: settings.fps, frames: `${framesDir}/frame-%06d.png`, to: file }), { stdio: ['ignore', 'inherit', 'inherit'] });
      const measured = measureFilm(file);
      ok = measured.frames === frames.length && measured.width === settings.width && measured.height === settings.height;
      out.clip = {
        key: clip.key, unit: clip.unit, number: clip.number, tier, seconds: clip.seconds,
        file: relative(rootPath(), file), bytes: statSync(file).size, sha256: sha256OfFile(file), measured,
        encoder: { quality: numbers.quality, ...numbers.encoder, from: 'film.roughCut', file: numbers.file, fileFrom: 'tools.animatic.file' },
      };
      console.log(`seq: the clip of ${clip.unit}, number ${clip.number}: ${frames.length} frames, ${clip.seconds} s at the ${tier} tier (export.files.${clip.key}).`);
      console.log(`seq: MEASURED with ffprobe: ${measured.frames} frames, ${measured.seconds} s, ${measured.width}x${measured.height} at ${measured.frameRate}; ${out.clip.bytes} bytes -> ${out.clip.file}`);
      if (!ok) console.log(`FAIL  the file does not hold the ${frames.length} frames drawn at ${settings.width}x${settings.height}`);
    }
  }
  if (watch && watch.said().stopped) {
    ok = false;
    console.log(`seq: STOPPED: ${watch.said().stopped.words} in ${relative(rootPath(), framesDir)}/. Nothing was removed. This is no whole clip.`);
  }
  writeOut(`${outDir}/record.json`, `${JSON.stringify(out, null, 1)}\n`);
  if (floorEnd) {
    floorEnd.recorded = true;
    const d = out.diskDeparture;
    console.log(`seq: DEPARTURE RECORDED: floor ${d.floorMb} MB, count ${d.countMb} MB, free before ${d.freeMbBefore} MB and after ${d.freeMbAfter} MB, clip sum ${d.clipSum} (${d.clip.frames} frames, ${d.clip.bytes} bytes).`);
  }
  console.log(`seq: record -> ${relative(rootPath(), outDir)}/record.json`);
  process.exit(ok ? 0 : 1);
}

// A refusal under the lower floor writes its one line: any ending by a fault before the start line of a run.
function floorRefused(error) {
  const refused = floorLog ? floorLog.refusal(error.message) : null;
  if (refused && !refused.written) console.error(`seq: NOTE: the refusal could not be written to the lines of the lower floor: ${refused.why}`);
}

main().catch((error) => { floorRefused(error); console.error(`seq: ${error.message}`); process.exit(1); });
