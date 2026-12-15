// node tools/film-trial.mjs --cut <a made-up cut list> --takes <a list of takes> --tier rough --lanes 1 [--plan]
//
// THE TRIAL OF THE FILM'S DRAWER (the lead's ruling FC-7 of Dec 14, 2026, point 7, stage A). IT MAKES NO FILM: it
// runs the film command (tools/lib/film-command.mjs, film-run.mjs) with the drawer of tools/lib/film-draw.mjs handed
// in, over a made-up cut list, to show that the drawer and the command fit: chunks drawn from a take of the walk
// through the walker's own eyes, encoded, proven, joined, their frames deleted by the command as always.
// Nothing it writes is a preview, and nothing of it is shown, copied out or delivered. All of it lies under
// `<tools.film.folder>/trial/<tier>/`, a folder whose name says trial, under out/work.
//
// It is no command of package.json. `npm run film` (tools/film.mjs) hands in nothing that draws, as before.
//
//   --cut     the made-up cut list, a JSON file in the form of cut/CUTLIST.json's `byFrame.shots`. cut/CUTLIST.json
//             itself is refused: the trial never draws the film's own cut.
//   --takes   a JSON file: for each shot id { "take": the path of the take's file, "sha256": the file's sha256 (held
//             to the file where named), "from": the frame of the take the shot starts on, "view": "walker" or left out }.
//   --tier    rough or preview: a preview-size run. The tier `film` is refused here.
//             The quality is the trial's own, `tools.film.trial.quality` (the lead's ruling FC-15, point 3), measured
//             so that every frame holds tools.film.proof.maxMeanDifference: not the rough cut's and not the film's.
//
// THE TRIAL PROVES EVERY FRAME (the lead's ruling FC-17, point 2a): the command's own proof is run with a step of 1,
// so every frame of every chunk is held against its frame as drawn, by the limits as they stand. A chunk with one
// frame beyond a limit does not enter the join; the words name the frame, the channel and the number.
//   --lanes   how many chunks are drawn at once: a whole number, at most work.renderProcessesPerMachine.
//             The trial draws in fewer where fewer pages fit in memory (tools/lib/page-memory.mjs,
//             `tools.film.trial.pageMemoryGb`): a lane waits where a second page does not fit, and the trial refuses
//             in words where not even one does.
//   --plan    says what stands, what would be drawn and why, and in which lanes. Draws and writes nothing.
//
// WHAT IS DRAWN AND WHAT IS NOT stands in tools/lib/film-draw.mjs and is said by every run in words: the walker's
// eyes alone; no other view, no opening with the prompt, no words over the picture. The site drawn is the one built
// from the tree's head (tools/lib/site-head.mjs), as for seq and stress.
import { existsSync, readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { readConfig, readFlags, rootPath, mountainTime } from './lib/config.mjs';
import { freeDiskGb, readCommit, sha256OfFile } from './lib/record.mjs';
import { LIST_PATH } from './lib/cut-run.mjs';
import { filmCommand, filmRunSettings, qualityFault } from './lib/film-command.mjs';
import { diskFault } from './lib/film-core.mjs';
import { filmDrawer, undrawnWords } from './lib/film-draw.mjs';
import { PAGE_MEMORY_AT, availableMemory, lanesThatFit, pageGate, pageMemoryGb } from './lib/page-memory.mjs';
import { readStanding, runFilm } from './lib/film-run.mjs';
import { readWalkTake } from './lib/stress-run.mjs';

/** The folder of the trial below the film's own: its name says what it is. */
export const TRIAL_FOLDER = 'trial';
export const TRIAL_WORDS = 'THIS IS A TRIAL OF THE DRAWER, NOT A FILM: a made-up cut list; nothing of it is a preview, and nothing of it is shown, copied out or delivered';

/** Where the config holds the quality of the trial: a key of the trial's own (the lead's ruling FC-15 of Dec 14, 2026, point 3). */
export const TRIAL_QUALITY_AT = 'tools.film.trial.quality';
/** Where the config holds the most seconds the drawing of one frame may take in the trial. */
export const TRIAL_FRAME_SECONDS_AT = 'tools.film.trial.frameSeconds';
/** Where the config holds the most seconds the opening of one page may take in the trial. */
export const TRIAL_OPEN_SECONDS_AT = 'tools.film.trial.openSeconds';

/**
 * The most seconds the drawing of one frame may take in the trial's drawer, as the config names it (the lead's ruling
 * FC-23 of Dec 14, 2026, point 3). A frame that passes it fails its chunk in words, the page is closed and the gate of
 * the memory is given back, so no lane waits without end; while a lane waits, a row says so each time this many
 * seconds have gone by. Throws where the config names none. npm run film and npm run render:local do not read it.
 */
export function trialFrameSeconds(config) {
  const value = config?.tools?.film?.trial?.frameSeconds;
  if (typeof value !== 'number' || !Number.isFinite(value) || !(value > 0)) throw new Error(`${TRIAL_FRAME_SECONDS_AT} holds no number above 0: the most seconds the drawing of one frame may take in the trial is read there and nowhere else`);
  return value;
}

/**
 * The most seconds the opening of one page may take in the trial's drawer, from the gate's grant until the page stands
 * open with the take loaded, as the config names it (the lead's ruling FC-30 of Dec 14, 2026, point 3). An opening
 * that passes it fails its chunk in words, what is open of the page is closed and the gate of the memory is given
 * back. Throws where the config names none. npm run film and npm run render:local do not read it.
 */
export function trialOpenSeconds(config) {
  const value = config?.tools?.film?.trial?.openSeconds;
  if (typeof value !== 'number' || !Number.isFinite(value) || !(value > 0)) throw new Error(`${TRIAL_OPEN_SECONDS_AT} holds no number above 0: the most seconds the opening of one page may take in the trial is read there and nowhere else`);
  return value;
}

/**
 * The quality the trial encodes with, as the config names it for the trial alone. Throws in words where it names none,
 * and where the number it names is no quality: above 0 and at most 51, a fraction taken (the lead's rulings FC-39 of
 * Dec 14, 2026, row 6, and FC-41, row 3), in words that name this key.
 */
export function trialQuality(config) {
  const quality = config?.tools?.film?.trial?.quality;
  if (typeof quality !== 'number' || !Number.isFinite(quality)) throw new Error(`${TRIAL_QUALITY_AT} holds no number: the trial encodes with a quality of its own, read there and nowhere else (the rough cut's and the film's are not the trial's)`);
  const fault = qualityFault(TRIAL_QUALITY_AT, quality);
  if (fault) throw new Error(fault);
  return quality;
}

/** The step of the trial's proof: every frame of every chunk is held against its drawn frame (the lead's ruling FC-17 of Dec 14, 2026, point 2a). */
export const TRIAL_PROOF_EVERY = 1;

/**
 * The config as the trial hands it to the film command, in this copy alone:
 * - the film's folder moved into its folder named trial;
 * - the quality a preview-size run reads (tools.film.previewQuality) standing at the trial's own (tools.film.trial.quality);
 * - the step of the proof (tools.film.proof.everyFrames) standing at 1: the command's own proof then reads EVERY
 *   frame of every chunk against its frame as drawn, by the limits as they stand (tools.film.proof.maxMeanDifference
 *   over the whole frame, tools.film.proof.maxPartDifference over each of the parts), and a chunk with one frame
 *   beyond a limit does not enter the join, in the command's words, which name the frame, the channel and the number.
 *   WHY (MEASURED Dec 14, 2026, the note of tools.film.trial): the frames of a chunk do not lie alike; a proof that
 *   reads the first and the last frame reads frames of the nearest kind alone. The limits are not changed here.
 * The config handed in is not changed, nothing else of it differs, and no file is written: the preview-size run's own
 * number and the film's (tools.film.quality) stay in the config file as they are. The rough cut's number
 * (film.roughCut.quality) is the animatic's and seq's alone and is neither read nor laid here.
 */
export function trialConfig(config) {
  const block = config?.tools?.film;
  if (block === null || typeof block !== 'object' || typeof block.folder !== 'string' || block.folder.trim() === '') return config;
  const quality = block.trial?.quality;
  const own = typeof quality === 'number' && Number.isFinite(quality);
  const proof = block.proof !== null && typeof block.proof === 'object' ? { proof: { ...block.proof, everyFrames: TRIAL_PROOF_EVERY } } : {};
  return {
    ...config,
    tools: { ...config.tools, film: { ...block, ...(own ? { previewQuality: quality } : {}), ...proof, folder: `${block.folder.replace(/\/+$/, '')}/${TRIAL_FOLDER}` } },
  };
}

/**
 * The lanes of a trial, by what fits in memory (the lead's ruling FC-15 of Dec 14, 2026, point 4): the least of
 * --lanes, of `processes` (work.renderProcessesPerMachine) and of the pages of `pageGb` that fit in `availableGb`.
 * Returns { flags, lanes, words }: the flags as the film command gets them (--lanes lowered where fewer fit, else as
 * they came), the count, and the row of words. A --lanes the command refuses is left to the command, in its words
 * (`words` is then null). Where not even one page fits it throws in words; with `plan` it says so and goes on, for
 * a plan opens no page. `source` is where the free memory was read (tools/lib/page-memory.mjs, availableMemory):
 * handed in, the words say which number was read and from which of the two sources.
 */
export function trialLanes({ flags, processes, availableGb, pageGb, plan = false, source }) {
  const given = flags.lanes;
  const asked = given === undefined ? undefined : (typeof given === 'number' ? given : (typeof given === 'string' && /^\d+$/.test(given) ? Number(given) : NaN));
  if (asked !== undefined && (!Number.isInteger(asked) || asked < 1 || asked > processes)) return { flags, lanes: null, words: null };
  const fit = lanesThatFit({ asked, processes, availableGb, pageGb, source });
  if (fit.lanes === 0) {
    if (!plan) throw new Error(fit.words);
    return { flags, lanes: 0, words: `${fit.words}. A run would refuse here; --plan opens no page and goes on` };
  }
  return { flags: fit.lanes < (asked ?? processes) ? { ...flags, lanes: fit.lanes } : flags, lanes: fit.lanes, words: fit.words };
}

/**
 * What the trial refuses of its flags, before anything is drawn: [] where nothing. `root` is the tree's root.
 * The film's own cut list is refused by its path and, under any name, by its bytes (the lead's ruling FC-16 of Dec 14,
 * 2026, point 3c): a file whose sha256 is that of cut/CUTLIST.json is the film's cut list, whatever it is called.
 * `sumOf(path)` gives the sha256 of the file at a path, null where none lies there.
 */
export function trialFaults({ flags, root = rootPath(), sumOf = (path) => (existsSync(path) ? sha256OfFile(path) : null) }) {
  const faults = [];
  if (typeof flags.tier !== 'string') faults.push('give the tier of the trial with --tier: rough or preview');
  else if (flags.tier === 'film') faults.push('the tier film is refused here: the trial is a preview-size run (rough or preview), and no chunk of the film tier is drawn by it');
  if (typeof flags.cut !== 'string') faults.push('give the made-up cut list with --cut: the trial never draws cut/CUTLIST.json');
  else if (relative(resolve(root, LIST_PATH), resolve(root, flags.cut)) === '') faults.push(`--cut names ${LIST_PATH}: the trial draws a made-up cut list alone, never the film's own`);
  else {
    const own = sumOf(resolve(root, LIST_PATH));
    const given = sumOf(resolve(root, flags.cut));
    if (own !== null && given !== null && own === given) faults.push(`--cut names ${flags.cut}, whose bytes are those of ${LIST_PATH} (sha256 ${own}): the trial draws a made-up cut list alone, never the film's own, under any name`);
  }
  if (typeof flags.takes !== 'string') faults.push('give the list of the takes of the shots with --takes: a JSON file, for each shot id { "take": path, "sha256": sum, "from": frame }');
  if (flags.sound !== undefined) faults.push('--sound is refused here: the trial joins no sound');
  return faults;
}

// Run as a command (not where a test imports it).
if (process.argv[1] && import.meta.url === new URL(`file://${resolve(process.argv[1])}`).href) {
  const fail = (text) => { console.error(`film-trial: ${text}`); process.exit(1); };
  const readJson = (path, what) => {
    if (!existsSync(rootPath(path))) return fail(`${what} is not there: ${path}`);
    try { return JSON.parse(readFileSync(rootPath(path), 'utf8')); } catch (error) { return fail(`${what} (${path}) is not read: ${error.message}`); }
  };
  const { flags, rest } = readFlags();
  if (rest.length) fail(`the trial takes flags alone; ${JSON.stringify(rest.join(' '))} was given`);
  const faults = trialFaults({ flags });
  if (faults.length) fail(faults.join('; '));
  try {
    const read = readConfig();
    const quality = trialQuality(read);
    const config = trialConfig(read);
    // The settings first: a run the config refuses reads no list and no take.
    const settings = filmRunSettings({ config, tier: flags.tier });
    const say = (line) => console.log(line);
    say(`film-trial: ${TRIAL_WORDS}. It lies under ${settings.folder}/.`);
    say(`film-trial: every frame of every chunk is held against its frame as drawn (the step of the proof is ${settings.proof.everyFrames}): ${settings.proof.maxMeanDifference} of 255 over the whole frame, ${settings.proof.maxPartDifference} over each of the ${settings.proof.parts.across} by ${settings.proof.parts.down} parts. A chunk with one frame beyond a limit does not enter the join.`);
    say(`film-trial: the quality of this trial is ${quality}, the trial's own (${TRIAL_QUALITY_AT}), laid for this run alone where the film command reads the quality of a preview-size run (tools.film.previewQuality, ${JSON.stringify(read.tools?.film?.previewQuality ?? null)} in the config); that number and the film's (tools.film.quality, ${JSON.stringify(read.tools?.film?.quality ?? null)}) are not the trial's and stay as they are.`);
    const room = () => { const fault = diskFault({ freeGb: freeDiskGb(), needGb: settings.freeDiskGb }); if (fault) throw new Error(`${fault[0].toUpperCase()}${fault.slice(1)}.`); };
    // The page's side is asked for only once a chunk has a frame to draw, and stands behind the door of the head.
    // The memory of a page (tools/lib/page-memory.mjs): the lanes are the least of the flag, the config and what fits;
    // a lane waits where a second page does not fit, and the trial refuses where not even one does.
    const pageGb = pageMemoryGb(read);
    const memory = availableMemory();
    const lanes = trialLanes({ flags, processes: settings.processes, availableGb: memory.gb, source: memory.source, pageGb, plan: flags.plan === true });
    if (lanes.words) say(`film-trial: ${lanes.words}.`);
    const frameSeconds = trialFrameSeconds(read);
    say(`film-trial: the drawing of one frame is given at most ${frameSeconds} s (${TRIAL_FRAME_SECONDS_AT}): a frame that passes it fails its chunk in words, the page is closed and the gate of the memory is given back; a lane that waits at the gate says so again every ${frameSeconds} s.`);
    const openSeconds = trialOpenSeconds(read);
    say(`film-trial: the opening of one page, from the gate's grant until it stands open with the take loaded, is given at most ${openSeconds} s (${TRIAL_OPEN_SECONDS_AT}): an opening that passes it fails its chunk in words, what is open of the page is closed and the gate of the memory is given back.`);
    const gate = pageGate({ pageGb, available: availableMemory, say: (line) => say(`film-trial: ${line}`), waitRowSeconds: frameSeconds, waitRowAt: TRIAL_FRAME_SECONDS_AT });
    const load = async () => { const [capture, { captureOfHead }] = await Promise.all([import('./lib/capture.mjs'), import('./lib/site-head.mjs')]); return captureOfHead(capture); };
    const started = process.hrtime.bigint();
    const done = await filmCommand({
      flags: lanes.flags,
      config,
      cutList: readJson(flags.cut, 'the made-up cut list'),
      takesList: readJson(flags.takes, 'the list of takes'),
      code: readCommit(),
      sha256OfTake: (path) => (existsSync(rootPath(path)) ? sha256OfFile(rootPath(path)) : null),
      standing: readStanding,
      run: runFilm,
      draw: filmDrawer({ load, readTake: (path) => readWalkTake(rootPath(path)), room, say, openSeconds, openSecondsAt: TRIAL_OPEN_SECONDS_AT, gate, frameSeconds, frameSecondsAt: TRIAL_FRAME_SECONDS_AT }),
      undrawn: [undrawnWords()],
      freeGb: () => freeDiskGb(),
      when: () => mountainTime(),
    });
    for (const line of done.lines) say(line);
    say(`film-trial: ${((Number(process.hrtime.bigint() - started)) / 1e9).toFixed(1)} s by the command's own clock. ${TRIAL_WORDS}.`);
  } catch (error) {
    fail(error.message);
  }
}
