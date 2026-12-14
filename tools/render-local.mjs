// npm run render:local: the final render on Brandon's own machine, with its Chrome and its graphics card
// (kit/05-ARCHITECTURE.md, The helper commands; Recording and rendering). Three steps, one at a time:
//
//   npm run render:local -- --test --reference <file>
//       One still, drawn on this machine at formats.film and tiers.film; its PSNR against the reference, on drawn
//       pixels; the seconds it took; the machine. Then it stops. It judges nothing.
//       --reference   the same still as the cloud drew it, a PNG. Not given: the step refuses at once, before anything
//                     is opened or drawn.
//       --take, --frame   the still: a take of the walk (the file `npm run walk` writes beside its report) and a frame
//                     of it. With no take it is the heavy test scene's frame as `npm run budget` draws it (frame 45
//                     where none is named).
//
//   npm run render:local -- --go --space <GB> --takes <list> --sound <file>
//       The whole film at the film tier: the film's own chunks, one a shot, drawn here, encoded with the final
//       settings, proven and joined (tools/lib/film-run.mjs), the sound added at the join. Resumable: a chunk that
//       stands is not drawn again, and a changed sound draws and encodes nothing.
//       --space       the GB this render may fill on this machine. It must be given: the code holds no number for it.
//       --takes       as `npm run film` takes it: for each shot id { "take": path, "from": frame }.
//       --sound       the mixed sound, from the private sound repo cloned at audio/private/ before this step.
//       --from, --to  a short range: two shot ids. Those shots are drawn, encoded and joined in a folder of their own,
//                     without sound; the space the whole film needs is reckoned from their measured bytes.
//
//   npm run render:local -- --clean
//       Removes the render files: only paths the run itself wrote into its list as it made them, each printed, all
//       inside out/work/render-local/. The film (film.mp4, film.json) and the records of what was measured stay.
//
//   --chrome <path>   the machine's Chrome, where it does not lie in its usual place (--test and --go).
//
// BOTH STEPS THAT DRAW REFUSE A SOFTWARE RENDERER, by the page's own words of what drew (tools/lib/local-browser.mjs).
//
// TODAY --go STOPS BEFORE ANYTHING IS OPENED: the film of the page is not built (src/film/), so nothing draws a shot's
// frames (LOCAL_DRAW below reads null); tools.film.quality reads null; tools.film.sound names no encoder and bitrate.
// When the page's film stands, its drawer is named in LOCAL_DRAW and nowhere else.
//
// NEVER YET RUN ON A MACHINE WITH A GRAPHICS CARD (Dec 14, 2026): built and tested on stand-in frames alone. No builder
// runs it on the film: the final render is Brandon's own word.
//
// NOT BUILT HERE: the copy of the joined film into deliver/ under the export names. Which of the two cuts the joined film
// is, and how the other is made of the same frames, is not this command's to rule.
import { appendFileSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmdirSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { hostname } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readConfig, readFlags, rootPath, mountainTime } from './lib/config.mjs';
import { LIST_PATH } from './lib/cut-run.mjs';
import { filmRunSettings, takesOfShots } from './lib/film-command.mjs';
import { chunkPlan, reuse, secondProof, shotsOf } from './lib/film-core.mjs';
import { readStanding, runFilm } from './lib/film-run.mjs';
import { softwareWords } from './lib/local-browser.mjs';
import { decodePng, pngSize } from './lib/png.mjs';
import { WORLD_ADDRESS, mayKeep, mayRecord } from './lib/preset-core.mjs';
import { freeDiskGb, readCommit, readMachine, sha256OfFile, writeJson } from './lib/record.mjs';
import { BUDGET_FRAME, FRAME_NAME, LIST_NAME, LOCAL_FOLDER, cleanPlan, folderFault, holesOf, holesWords, listRow, listRows, localSettings, psnrOfStills, rangeOf, reckon, sharePsnrWords, spaceFault, spaceOf, stepOf } from './lib/render-local-core.mjs';
import { worldFaults } from './lib/seq-core.mjs';

/**
 * What draws a shot's frames on this machine: `draw({ chunk, settings, session, capture, take })`, which writes the
 * chunk's frames into `chunk.framesFolder` as frame-000000.png on. It may name the address of the page it draws
 * through (`draw.address`); the world's where it names none. Nothing, until the film of the page is built.
 */
const LOCAL_DRAW = null;

const round = (n, places = 3) => (typeof n === 'number' && Number.isFinite(n) ? +n.toFixed(places) : null);
const gb = (bytes) => (bytes / 1e9).toFixed(2);
const capital = (text) => `${text[0].toUpperCase()}${text.slice(1)}`;
const machineOf = () => ({ host: hostname(), ...readMachine() });

/** The bytes of every file under a folder, now. */
export function folderBytes(folder) {
  if (!existsSync(folder)) return 0;
  let sum = 0;
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    const at = join(folder, entry.name);
    if (entry.isDirectory()) sum += folderBytes(at);
    else if (entry.isFile()) sum += statSync(at).size;
  }
  return sum;
}

/** The writer of the list: a row for a path inside the folder, written before the path is made. A path given whole (from the tree's root) is brought to its place inside the folder; one that lies outside it is refused. */
function listOf(folder) {
  return (kind, path) => {
    const inside = path.startsWith(`${folder}/`) ? path.slice(folder.length + 1) : path;
    mkdirSync(rootPath(folder), { recursive: true });
    appendFileSync(rootPath(folder, LIST_NAME), `${listRow(kind, inside)}\n`);
  };
}

/** The log of the folder: each line said is written there as well. */
function sayer(folder, tell) {
  return (line) => {
    tell(line);
    mkdirSync(rootPath(folder), { recursive: true });
    appendFileSync(rootPath(folder, 'render-local.log'), `${new Date().toISOString()} ${line}\n`);
  };
}

/** The page of a step, opened in the machine's Chrome; a software renderer is refused by the page's own words, whatever opened it. */
async function openChecked(open, options) {
  const session = await open(options);
  const software = softwareWords(session?.info?.graphics);
  if (software) {
    await session.close();
    throw new Error(`${capital(software)}.`);
  }
  return session;
}

/**
 * The test step. One still at formats.film and tiers.film, its PSNR against the reference on drawn pixels, the
 * seconds, the machine. It judges nothing and stops.
 */
async function testStep({ flags, config, say: tell, folder, load, readTake, machine }) {
  // No reference: refused at once, before a take is read, a page opened or anything drawn.
  if (typeof flags.reference !== 'string') throw new Error('render:local --test stops at once: no reference was given. Give the same still as the cloud drew it with --reference <file>, a PNG of drawn pixels: without it there is nothing to hold this machine\'s still against. Nothing was opened or drawn.');
  const referenceAt = resolve(flags.reference);
  if (!existsSync(referenceAt)) throw new Error(`the reference is not there: ${flags.reference}. Nothing was opened or drawn.`);
  const referenceBytes = readFileSync(referenceAt);
  const format = config.formats?.film; const tier = 'film';
  if (!Number.isInteger(format?.width) || !Number.isInteger(format?.height)) throw new Error('formats.film holds no width and height: the still of the test is drawn at the film\'s size, read there');
  const size = pngSize(referenceBytes);
  if (!size) throw new Error(`the reference (${flags.reference}) is no PNG. The PSNR of this test is of drawn pixels: a still as it was drawn, never a frame of an encoded file. Nothing was opened or drawn.`);
  if (size.width !== format.width || size.height !== format.height) throw new Error(`the reference is ${size.width} by ${size.height} and the still of the test is drawn at formats.film, ${format.width} by ${format.height}: the PSNR is of the same still at the same size, and nothing is scaled. Nothing was opened or drawn.`);
  const frame = flags.frame === undefined ? BUDGET_FRAME : Number(flags.frame);
  if (!Number.isInteger(frame) || frame < 0) throw new Error(`--frame takes a whole frame, 0 or more (${JSON.stringify(flags.frame)} was given)`);
  if (flags.take !== undefined && typeof flags.take !== 'string') throw new Error('--take takes the path of a take of the walk');
  const read = flags.take !== undefined ? await readTake(flags.take) : null;
  if (read && frame >= read.take.frames) throw new Error(`the take holds ${read.take.frames} frames, and frame ${frame} was asked for`);
  const reference = decodePng(referenceBytes);

  const { capture, open } = await load();
  // As budget draws its frame: the page opened at rough, a first frame, then the tier set. A take of the walk is played in the world, as seq plays it.
  const query = read ? WORLD_ADDRESS : {};
  const session = await openChecked(open, { width: format.width, height: format.height, tier: read ? tier : 'rough', query, ...(flags.chrome !== undefined ? { chrome: flags.chrome } : {}) });
  try {
    const say = sayer(folder, tell);
    let drawn; let first = null;
    if (read) {
      const before = worldFaults({ world: session.info?.world ?? null, query });
      if (before.length) throw new Error(`the page cannot play the take: ${before.join('; ')}`);
      const loaded = await capture.loadTake(session, read.take);
      await mayRecord(session, loaded, { given: true });
      const after = worldFaults({ world: session.info.world, query, loaded, take: read.take });
      if (after.length) throw new Error(`the page did not play the take: ${after.join('; ')}`);
      drawn = await capture.drawFrame(session, frame);
      await mayKeep(session, loaded, frame, { given: true });
    } else {
      const loaded = await mayRecord(session, await capture.loadTake(session, capture.standInTake(config)), { given: false });
      // The first frame after a load pays for compiling the programs: it is drawn and timed apart, as budget does.
      first = await capture.drawFrame(session, 0);
      await mayKeep(session, loaded, 0, { given: false });
      await session.page.evaluate((t) => window.showcase.setTier(t), tier);
      drawn = await capture.drawFrame(session, frame);
      await mayKeep(session, loaded, frame, { given: false });
    }
    if (drawn.width !== format.width || drawn.height !== format.height) throw new Error(`the still came out ${drawn.width}x${drawn.height}, not ${format.width}x${format.height}`);
    const psnr = psnrOfStills({ drawn: decodePng(drawn.png), reference });
    const note = listOf(folder);
    note('folder', 'test'); note('file', 'test/still.png');
    mkdirSync(rootPath(folder, 'test'), { recursive: true });
    writeFileSync(rootPath(folder, 'test', 'still.png'), drawn.png);
    const share = config.work?.sharePsnrDb ?? null;
    const record = {
      what: 'npm run render:local --test: one still drawn on this machine, its PSNR against the reference on drawn pixels, the seconds it took. It judges nothing.',
      step: 'test',
      still: {
        of: read ? 'the world, a frame of a take of the walk' : 'the heavy test scene, as npm run budget draws it: the page opened at rough, a first frame, then the tier set',
        take: read ? { file: flags.take, sha256: read.sha256, frames: read.take.frames } : null,
        frame, format: 'film', tier, width: format.width, height: format.height, file: `${folder}/test/still.png`, sha256: drawn.sha256, pixelSha256: drawn.pixelSha256 ?? null,
      },
      reference: { file: flags.reference, sha256: sha256OfFile(referenceAt), bytes: referenceBytes.length },
      psnr,
      sharePsnrDb: { value: share, words: sharePsnrWords(share), isABoundOfThisTest: false },
      judged: 'nothing',
      seconds: {
        of: 'drawing the frame and reading its pixels back, by the tool\'s clock; pageDraw is the page\'s own call whole, handBack the rest. firstFrame is the first frame after the load, drawn apart; pageReady from starting the browser to the page\'s own word that it is ready.',
        frame: round(drawn.seconds), pageDraw: round(drawn.pageDrawSeconds), handBack: round(drawn.handBackSeconds), firstFrame: round(first?.seconds), pageReady: round(session.loadSeconds),
      },
      machine: machine(),
      browser: session.browser ?? null,
      graphics: { renderer: session.info.graphics.renderer, vendor: session.info.graphics.vendor ?? null, version: session.info.graphics.version ?? null, of: 'the page\'s own words of what drew' },
      drawn: drawn.record ?? null,
    };
    writeJson(rootPath(folder, 'test.json'), record);
    say(`render:local --test: the still: ${record.still.of}; frame ${frame}, ${format.width} by ${format.height}, tier ${tier}`);
    say(`render:local --test: PSNR against the reference: ${psnr.same ? 'none, the two stills are the same in every pixel' : `${round(psnr.psnrDb, 2)} dB (R ${round(psnr.byChannel.R, 2) ?? 'same'}, G ${round(psnr.byChannel.G, 2) ?? 'same'}, B ${round(psnr.byChannel.B, 2) ?? 'same'}); ${psnr.pixelsThatDiffer} of ${psnr.pixels} pixels differ, the largest difference ${psnr.largestDifference} of 255`}. On drawn pixels; no encoded file was read.`);
    say(`render:local --test: ${sharePsnrWords(share)}`);
    say(`render:local --test: seconds: ${record.seconds.frame} s the frame (${record.seconds.pageDraw ?? 'not said'} s the page's own call)${first ? `, ${record.seconds.firstFrame} s the first frame after the load` : ''}, ${record.seconds.pageReady ?? 'not said'} s to the page's ready`);
    say(`render:local --test: the machine: ${record.machine.host}, ${record.machine.platform}, ${record.machine.cpus} x ${record.machine.cpuModel}; drawn by: ${record.graphics.renderer}; ${session.browser?.version ?? 'the browser names no version'}`);
    say(`render:local --test: written: ${folder}/test.json and ${folder}/test/still.png. The test stops here; nothing is judged, and nothing of the film was drawn.`);
    return { step: 'test', record, code: 0 };
  } finally {
    await session.close();
  }
}

/**
 * The go step. The film's own chunks at the film tier, drawn in this machine's Chrome, in render:local's folder; the
 * reckoned sum held to --space and to the free disk before anything is opened and again before every chunk; the sound
 * at the join alone; the peak of the folder measured.
 */
async function goStep({ flags, config, say: tell, folder, load, draw, code, cutList, readJson, sha256OfTake, freeGb, when, machine, run, fileBytes }) {
  const ranged = flags.from !== undefined || flags.to !== undefined;
  // What is not there yet, all of it at once, before a flag is weighed or anything opened.
  const holes = holesOf({ config, draw, sound: !ranged });
  if (holes.length) throw new Error(holesWords(holes));
  const spaceGb = spaceOf(flags.space);
  if (typeof flags.takes !== 'string') throw new Error('give the list of the takes of the shots with --takes: a JSON file, for each shot id { "take": path, "from": frame }, as npm run film takes it');
  if (ranged && flags.sound !== undefined) throw new Error('a short range is joined without sound: the sound is the whole film\'s. --sound is not taken with --from and --to');
  if (!ranged && typeof flags.sound !== 'string') throw new Error('give the mixed sound of the film with --sound <file>: it is added at the join. It lies in the private sound repo, cloned at audio/private/ on this machine before --go (README.md, Rendering on the MacBook Pro)');
  if (!ranged && !existsSync(rootPath(flags.sound))) throw new Error(`the sound is not there: ${flags.sound}. The private sound repo is cloned at audio/private/ on this machine before --go (README.md, Rendering on the MacBook Pro)`);
  if (!/^[0-9a-f]{40}$/.test(code?.commit ?? '')) throw new Error('git names no commit here: a chunk is keyed by the commit of the code that draws it');
  if (code.changed !== false) throw new Error('tracked files differ from the commit: a chunk is keyed by the commit of the code that draws it, so the film is drawn from a clean working copy alone');

  const all = shotsOf(cutList ?? readJson(LIST_PATH, 'the cut list'));
  const range = rangeOf({ shots: all, from: flags.from, to: flags.to });
  const runFolder = ranged ? `${folder}/range` : folder;
  const settings = localSettings({ settings: filmRunSettings({ config, tier: 'film', sound: !ranged }), folder: runFolder });
  const takesList = readJson(flags.takes, 'the list of takes');
  // Of a short range, the takes of the shots outside it are not asked for; a name that is no shot of the cut list is refused as ever.
  const inRange = new Set(range.shots.map((shot) => shot.id)); const known = new Set(all.map((shot) => shot.id));
  const listed = takesList && typeof takesList === 'object' && !Array.isArray(takesList) ? Object.fromEntries(Object.entries(takesList).filter(([id]) => inRange.has(id) || !known.has(id))) : takesList;
  const takes = takesOfShots({ list: listed, shots: range.shots, sha256OfTake });
  const chunks = chunkPlan({ shots: range.shots, takes, settings, commit: code.commit });
  const second = secondProof(settings);
  const planNow = () => reuse({ chunks, ...readStanding(chunks), second });
  // What is measured of the encode at these settings: the chunks of this run that stand, and the same chunks where they stand in the other folder (the short range's beside the film's).
  const otherFolder = ranged ? folder : `${folder}/range`;
  const beside = chunks.map((chunk) => ({ ...chunk, file: `${otherFolder}/chunks/${chunk.id}.mp4`, record: `${otherFolder}/chunks/${chunk.id}.json` }));
  const stood = (list) => { const there = readStanding(list); return reuse({ chunks: list, ...there, second }).filter((chunk) => chunk.reused).map((chunk) => ({ id: chunk.id, frames: chunk.frames, bytes: there.records[chunk.id].bytes })); };
  const soundBytes = ranged ? 0 : fileBytes(rootPath(flags.sound));
  const check = () => {
    const plan = planNow();
    const mine = stood(chunks);
    const others = stood(beside).filter((m) => !mine.some((own) => own.id === m.id));
    const reckoned = reckon({ chunks: plan, settings, measured: [...mine, ...others], soundBytes });
    const film = rootPath(runFolder, 'film.mp4');
    const standingBytes = mine.reduce((sum, m) => sum + m.bytes, 0) + (existsSync(film) ? fileBytes(film) : 0);
    const free = freeGb();
    const fault = spaceFault({ reckoned, spaceGb, freeGb: free, keepFreeGb: config.work?.freeDiskGb, standingBytes });
    if (fault) throw new Error(`${capital(fault)}`);
    return { plan, reckoned, free };
  };
  const before = check();

  const say = sayer(folder, tell);
  const note = listOf(folder);
  const toDraw = before.plan.filter((chunk) => !chunk.reused);
  say(`render:local --go: ${ranged ? `a short range, ${range.from} to ${range.to}, joined without sound` : 'the whole film'}: ${chunks.length} chunks, ${before.reckoned.frames} frames at ${settings.width} by ${settings.height}, tier ${settings.tier}, quality ${settings.quality}, in ${runFolder}/; ${chunks.length - toDraw.length} stand and are reused, ${toDraw.length} are drawn`);
  say(`render:local --go: reckoned to fill ${gb(before.reckoned.sumBytes)} GB at its fullest; --space gives ${spaceGb} GB; ${before.free} GB are free, of which ${config.work.freeDiskGb} GB stay free (work.freeDiskGb). ${before.reckoned.words}`);
  if (ranged) note('folder', 'range');
  for (const row of [['folder', `${runFolder}/chunks`], ['folder', `${runFolder}/frames`], ['file', `${runFolder}/join.txt`], ['file', `${runFolder}/render-log.txt`]]) note(...row);
  if (ranged) { note('file', `${runFolder}/film.mp4`); note('file', `${runFolder}/film.json`); }

  let session = null; let page = null;
  const afterDraw = {}; const seconds = {};
  const drawOne = async (chunk) => {
    check();
    note('folder', chunk.framesFolder); note('file', chunk.file); note('file', chunk.record);
    if (!session) {
      page = await load();
      session = await openChecked(page.open, { width: settings.width, height: settings.height, tier: settings.tier, query: draw.address ?? WORLD_ADDRESS, ...(flags.chrome !== undefined ? { chrome: flags.chrome } : {}) });
    }
    const started = process.hrtime.bigint();
    await draw({ chunk, settings, session, capture: page.capture, take: takes[chunk.id] });
    seconds[chunk.id] = Number(process.hrtime.bigint() - started) / 1e9;
    afterDraw[chunk.id] = folderBytes(rootPath(folder));
    say(`render:local --go: ${chunk.id}: ${chunk.frames} frames drawn in ${round(seconds[chunk.id])} s`);
  };
  const started = process.hrtime.bigint();
  let done; let browser = null; let graphics = null;
  try {
    done = await run({ settings, cutList: range.cutList, takes, commit: code.commit, draw: drawOne, freeGb, when, ...(ranged ? {} : { sound: flags.sound }) });
  } finally {
    if (session) { browser = session.browser ?? null; graphics = session.info?.graphics ?? null; await session.close(); }
  }
  const wholeSeconds = Number(process.hrtime.bigint() - started) / 1e9;

  const records = readStanding(chunks).records;
  const measured = chunks.map((chunk) => ({ id: chunk.id, frames: chunk.frames, bytes: records[chunk.id]?.bytes ?? 0 }));
  const atEnd = folderBytes(rootPath(folder));
  // A chunk's file is written before its frames go: the fullest moment of a chunk is its frames and its file together.
  const peaks = done.drawn.map((id) => ({ at: `the frames and the file of ${id}`, bytes: afterDraw[id] + (records[id]?.bytes ?? 0) }));
  const peak = [...peaks, { at: 'the end, after the join', bytes: atEnd }].reduce((most, p) => (p.bytes > most.bytes ? p : most));
  const framesDrawn = done.drawn.reduce((sum, id) => sum + chunks.find((chunk) => chunk.id === id).frames, 0);
  const secondsDrawn = done.drawn.reduce((sum, id) => sum + seconds[id], 0);
  const whole = reckon({ chunks: all.map((shot) => ({ frames: shot.frames, reused: false })), settings, measured, soundBytes });
  const entry = {
    what: `npm run render:local --go: ${ranged ? 'a short range of the film, joined without sound' : 'the whole film'}, drawn on this machine.`,
    range: ranged ? { from: range.from, to: range.to, shots: range.shots.map((shot) => shot.id) } : null,
    folder: runFolder, commit: code.commit, tier: settings.tier, width: settings.width, height: settings.height, quality: settings.quality,
    chunks: { all: chunks.length, drawn: done.drawn, reused: done.reused },
    frames: { all: before.reckoned.frames, drawn: framesDrawn },
    seconds: { whole: round(wholeSeconds), drawing: round(secondsDrawn), aFrameDrawn: framesDrawn ? round(secondsDrawn / framesDrawn) : null, of: 'drawing is the drawer\'s own time over the frames drawn in this run; whole is this run from its first chunk to its record, the encodes, the proofs and the join in it' },
    film: done.film,
    space: {
      givenGb: spaceGb, freeGbBefore: before.free, keepFreeGb: config.work.freeDiskGb,
      reckonedBefore: before.reckoned,
      measured: {
        chunkBytes: measured.reduce((sum, m) => sum + m.bytes, 0), filmBytes: done.film.bytes, bytesAtEnd: atEnd,
        peakBytes: peak.bytes, peakAt: peak.at,
        of: 'the bytes of every file under render:local\'s folder, read after each chunk\'s frames were drawn, with that chunk\'s own file added (it is written before its frames go), and read once more after the join. A run that drew nothing has no frames in its peak.',
      },
      wholeFilm: { ...whole, words: `The whole film, ${whole.frames} frames, reckoned from the bytes a frame of the ${measured.length} chunk(s) of this run: ${gb(whole.sumBytes)} GB at its fullest, beside the ${spaceGb} GB of --space. The frames are reckoned at their most, not compressed at all.` },
    },
    machine: machine(), browser, graphics: graphics ? { renderer: graphics.renderer, vendor: graphics.vendor ?? null, version: graphics.version ?? null, of: 'the page\'s own words of what drew' } : null,
  };
  const file = rootPath(folder, 'render-local.json');
  let kept = {};
  if (existsSync(file)) { try { kept = JSON.parse(readFileSync(file, 'utf8')); } catch { kept = {}; } }
  writeJson(file, { ...kept, [ranged ? 'range' : 'film']: entry });
  say(`render:local --go: ${done.drawn.length} chunks drawn, ${done.reused.length} reused; ${ranged ? 'the range' : 'the film'}: ${done.film.file}, ${done.film.bytes} bytes, ${done.film.frames} frames, sha256 ${done.film.sha256}`);
  say(`render:local --go: the folder held ${gb(peak.bytes)} GB at its fullest (${peak.at}) and holds ${gb(atEnd)} GB now. ${entry.space.wholeFilm.words}`);
  say(`render:local --go: written: ${folder}/render-local.json. The render files are removed with: npm run render:local -- --clean`);
  return { step: 'go', record: entry, drawn: done.drawn, reused: done.reused, film: done.film, code: 0 };
}

/**
 * The clean step. Removes only what the run wrote into its list, each path printed; of a listed folder, the drawn
 * frames in it and then the folder where it is left empty. A row that does not lie plainly inside the folder, or whose
 * way leads out of it on the disk, is refused and named. The film and the records are never in the list and stay.
 */
async function cleanStep({ say, folder }) {
  const root = rootPath(folder);
  const list = join(root, LIST_NAME);
  if (!existsSync(list)) {
    say(`render:local --clean: no list lies at ${folder}/${LIST_NAME}: the run wrote no render file here, and nothing is removed`);
    return { step: 'clean', removed: [], refused: [], left: [], code: 0 };
  }
  const real = realpathSync(root);
  const plan = cleanPlan({ rows: listRows(readFileSync(list, 'utf8')) });
  const removed = []; const refused = [...plan.refused]; const left = [];
  // The disk is asked as well as the letters: the folder a path lies in must be the folder itself or lie inside it, by its real path.
  const leadsOut = (path) => { const parent = dirname(join(root, path)); if (!existsSync(parent)) return false; const at = realpathSync(parent); return !(at === real || at.startsWith(`${real}${sep}`)); };
  const gone = (path) => { removed.push(path); say(`render:local --clean: removed ${folder}/${path}`); };
  for (const path of plan.files) {
    const at = join(root, path);
    if (leadsOut(path)) { refused.push({ row: `file ${path}`, why: 'a folder on its way leads out of render:local\'s folder' }); continue; }
    const is = lstatSync(at, { throwIfNoEntry: false });
    if (!is) continue;
    if (is.isDirectory()) { refused.push({ row: `file ${path}`, why: 'it was listed as a file and a folder lies there' }); continue; }
    unlinkSync(at);
    gone(path);
  }
  for (const path of plan.folders) {
    const at = join(root, path);
    if (leadsOut(path)) { refused.push({ row: `folder ${path}`, why: 'a folder on its way leads out of render:local\'s folder' }); continue; }
    const is = lstatSync(at, { throwIfNoEntry: false });
    if (!is) continue;
    if (!is.isDirectory()) { refused.push({ row: `folder ${path}`, why: 'it was listed as a folder and none lies there, or a link does' }); continue; }
    for (const name of readdirSync(at).filter((entry) => FRAME_NAME.test(entry)).sort()) { unlinkSync(join(at, name)); gone(`${path}/${name}`); }
    const rest = readdirSync(at);
    if (rest.length === 0) { rmdirSync(at); gone(`${path}/`); } else left.push({ folder: path, holds: rest.length });
  }
  for (const row of refused) say(`render:local --clean: NOT removed: ${row.row}: ${row.why}`);
  for (const row of left) say(`render:local --clean: left: ${folder}/${row.folder}/ still holds ${row.holds} path(s) the run did not list`);
  if (refused.length === 0 && left.length === 0) { unlinkSync(list); gone(LIST_NAME); } else say(`render:local --clean: the list stays (${folder}/${LIST_NAME}): not every row of it was removed`);
  const stay = readdirSync(root).sort();
  say(`render:local --clean: ${removed.length} path(s) removed. ${stay.length ? `What stays in ${folder}/: ${stay.join(', ')}` : `${folder}/ is empty`}. Nothing outside ${folder}/ was touched.`);
  return { step: 'clean', removed, refused, left, code: refused.length ? 1 : 0 };
}

/**
 * A run of one step. `load()` gives the page's side when a page is first needed, and not before: { capture, open },
 * `capture` as tools/lib/capture.mjs and `open` the opening of the page in the machine's Chrome
 * (tools/lib/local-browser.mjs); a test hands in stand-ins and starts no browser. `draw` draws a shot's frames
 * (LOCAL_DRAW). `readJson(path, what)` reads a JSON file of the tree; `readTake(path)` the walk's take file;
 * `sha256OfTake(path)`, `freeGb()`, `when()`, `machine()`, `fileBytes(path)` are the disk's and the machine's side;
 * `run` is film-run's runFilm.
 */
export async function runLocal({
  flags, config = readConfig(), say = console.log, folder = LOCAL_FOLDER, load, draw = LOCAL_DRAW, code, cutList, readTake,
  readJson = (path, what) => { if (!existsSync(rootPath(path))) throw new Error(`${what} is not there: ${path}`); try { return JSON.parse(readFileSync(rootPath(path), 'utf8')); } catch (error) { throw new Error(`${what} (${path}) is not read: ${error.message}`); } },
  sha256OfTake = (path) => (existsSync(rootPath(path)) ? sha256OfFile(rootPath(path)) : null),
  freeGb = () => freeDiskGb(), when = () => mountainTime(), machine = machineOf, run = runFilm, fileBytes = (path) => statSync(path).size,
}) {
  const step = stepOf(flags ?? {});
  const why = folderFault(folder);
  if (why) throw new Error(why);
  if (step === 'test') return testStep({ flags, config, say, folder, load, readTake, machine });
  if (step === 'go') return goStep({ flags, config, say, folder, load, draw, code: code ?? readCommit(), cutList, readJson, sha256OfTake, freeGb, when, machine, run, fileBytes });
  return cleanStep({ say, folder });
}

// Run as a command (not where a test imports it).
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  (async () => {
    const { flags, rest } = readFlags();
    if (rest.length) throw new Error(`render:local takes flags alone; ${JSON.stringify(rest.join(' '))} was given`);
    // The page's side is read only when a page is first needed: a step that is refused starts nothing.
    const load = async () => {
      const [capture, { openLocal }, { ofHead }] = await Promise.all([import('./lib/capture.mjs'), import('./lib/local-browser.mjs'), import('./lib/site-head.mjs')]);
      return { capture, open: ofHead(openLocal) };
    };
    const readTake = async (path) => (await import('./lib/stress-run.mjs')).readWalkTake(path);
    const done = await runLocal({ flags, load, readTake });
    process.exitCode = done.code;
  })().catch((error) => {
    console.error(`render:local: ${error.message}`);
    process.exit(1);
  });
}
