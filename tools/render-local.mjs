// npm run render:local: the final render on Brandon's own machine, with its Chrome and its graphics card
// (kit/05-ARCHITECTURE.md, The helper commands; Recording and rendering). Five steps, one at a time:
//
//   npm run render:local -- --test --reference <file>
//       One still, drawn on this machine at formats.film and tiers.film; its PSNR against the reference, on drawn
//       pixels; the seconds it took; the machine. Then it stops. It judges nothing.
//       --reference   the same still as the cloud drew it, a PNG, with its record beside it under the same name ending
//                     .json (npm run render:reference writes the two together). Not given: the step refuses at once.
//                     Refused as well, before anything is opened or drawn, each in words that name both sides: a
//                     reference with no record; one whose sha256 is not the record's; one whose record names another
//                     commit than the tree's; one whose record names another format, tier, frame or take than the
//                     step is about to draw.
//       --take, --frame   the still: a take of the walk (the file `npm run walk` writes beside its report) and a frame
//                     of it. With no take it is the heavy test scene's frame as `npm run budget` draws it (frame 45
//                     where none is named).
//
//   npm run render:local -- --go --space <GB> --takes <list> --sound <file>
//       The whole film at the film tier, in its two cuts. Every frame is drawn once and encoded once: the film's own
//       chunks, one a shot, and the prompt opening as a chunk of its own, drawn here, encoded with the final settings
//       and proven (tools/lib/film-run.mjs). Then two joins of the same chunks, the picture copied:
//         film.mp4          the body: the Without Prompt cut (cut/CUTLIST.json: "the list of the body, which is the
//                           Without Prompt cut; the prompt opening is an entry of its own, outside the body").
//         with-prompt.mp4   the With Prompt cut: the opening's chunk and then the same chunks of the body.
//       Each cut gets its sound at the join; the body's sound is the same in both and starts on frame 0 of the body
//       (in the With Prompt cut it is moved on by the opening's length; the opening is silent).
//       Resumable: a chunk that stands is not drawn again, and a changed sound draws and encodes nothing. Where the
//       chunks are gone (after --clean) and the kept films are of these very chunks, the sound is laid anew on the
//       kept films, the picture copied and proven the same.
//       Where the cut list names an opening that cannot be drawn yet, the body is made, the words say what the With
//       Prompt cut waits for, and the run ends with a code other than 0.
//       --space       the GB this render may fill on this machine. It must be given: the code holds no number for it.
//       --takes       as `npm run film` takes it: for each shot id { "take": path, "from": frame }.
//       --sound       the mixed sound, from the private sound repo cloned at audio/private/ before this step.
//       --from, --to  a short range: two shot ids. Those shots are drawn, encoded and joined in a folder of their own,
//                     without sound and without the opening; the space the whole film needs is reckoned from their
//                     measured bytes.
//
//   npm run render:local -- --clean
//       Removes the render files: only paths the run itself wrote into its list as it made them, each printed, all
//       inside out/work/render-local/: the drawn frames and the scratch. The joined films (film.mp4, with-prompt.mp4)
//       and the records stay, so that a later change of sound never asks for a new drawing.
//
//   npm run render:local -- --deliver
//       A step of its own, after the join: copies both cuts into deliver/ under the delivery names of the config
//       (export.files; <Res> is the film's size) and proves each copy by length and sha256 against its source. Where
//       a name cannot be read from the config, or a cut does not stand, it refuses in words and copies nothing. It
//       never removes and never writes over anything under deliver/.
//
//   npm run render:local -- --clean-films
//       Removes the kept joined films, and only where their copies under deliver/ stand proven by length and sha256,
//       read anew; where one is not, none is removed. The records stay.
//
//   --chrome <path>   the machine's Chrome, where it does not lie in its usual place (--test and --go).
//
// BOTH STEPS THAT DRAW REFUSE A SOFTWARE RENDERER, by the page's own words of what drew (tools/lib/local-browser.mjs).
// The one step that may draw in software is not here: npm run render:reference, which writes the reference in the cloud.
//
// TODAY --go STOPS BEFORE ANYTHING IS OPENED: the film of the page is not built (src/film/), so nothing draws a shot's
// frames (LOCAL_DRAW below reads null); tools.film.quality reads null; tools.film.sound names no encoder and bitrate.
// When the page's film stands, its drawer is named in LOCAL_DRAW and nowhere else; the opening's in LOCAL_OPENING_DRAW.
//
// NEVER YET RUN ON A MACHINE WITH A GRAPHICS CARD (Dec 14, 2026): built and tested on stand-in frames alone. No builder
// runs it on the film: the final render is Brandon's own word.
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
import { contextWords } from './lib/page-context.mjs';
import { decodePng, pngSize } from './lib/png.mjs';
import { WORLD_ADDRESS } from './lib/preset-core.mjs';
import { freeDiskGb, readCommit, readMachine, sha256OfFile, writeJson } from './lib/record.mjs';
import { DELIVER_FOLDER, FRAME_NAME, LIST_NAME, LOCAL_FOLDER, WITH_PROMPT, cleanPlan, folderFault, holesOf, holesWords, listRow, listRows, localSettings, psnrOfStills, rangeOf, reckon, openingOf, referenceFault, referenceRecordPath, samePicture, sharePsnrWords, soundDelaySamples, spaceFault, spaceOf, stepOf, waitsWords } from './lib/render-local-core.mjs';
import { cleanFilmsStep, deliverStep, finishOpening, joinWithPrompt, openingChunk, openingStands, relaySound, standingFilm } from './lib/render-local-cuts.mjs';
import { readReference } from './lib/render-local-reference.mjs';
import { STILL_TIER, drawStill, stillFormat, stillFrame, stillOpening, stillTake, stillWords } from './lib/render-local-still.mjs';

/**
 * What draws a shot's frames on this machine: `draw({ chunk, settings, session, capture, take })`, which writes the
 * chunk's frames into `chunk.framesFolder` as frame-000000.png on. It may name the address of the page it draws
 * through (`draw.address`); the world's where it names none. Nothing, until the film of the page is built.
 */
const LOCAL_DRAW = null;

/**
 * What draws the frames of the prompt opening on this machine: `draw({ chunk, settings, session, capture, text })`,
 * which writes the opening's frames into `chunk.framesFolder` as frame-000000.png on; `text` is film.promptText. It may
 * name the address of the page it draws through (`draw.address`). Nothing, until the opening of the page is built.
 */
const LOCAL_OPENING_DRAW = null;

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
async function testStep({ flags, config, say: tell, folder, load, readTake, machine, code }) {
  // No reference: refused at once, before a take is read, a page opened or anything drawn.
  if (typeof flags.reference !== 'string') throw new Error('render:local --test stops at once: no reference was given. Give the same still as the cloud drew it with --reference <file>, a PNG of drawn pixels: without it there is nothing to hold this machine\'s still against. Nothing was opened or drawn.');
  const referenceAt = resolve(flags.reference);
  if (!existsSync(referenceAt)) throw new Error(`the reference is not there: ${flags.reference}. Nothing was opened or drawn.`);
  const referenceBytes = readFileSync(referenceAt);
  const format = stillFormat(config); const tier = STILL_TIER;
  const size = pngSize(referenceBytes);
  if (!size) throw new Error(`the reference (${flags.reference}) is no PNG. The PSNR of this test is of drawn pixels: a still as it was drawn, never a frame of an encoded file. Nothing was opened or drawn.`);
  if (size.width !== format.width || size.height !== format.height) throw new Error(`the reference is ${size.width} by ${size.height} and the still of the test is drawn at formats.film, ${format.width} by ${format.height}: the PSNR is of the same still at the same size, and nothing is scaled. Nothing was opened or drawn.`);
  const frame = stillFrame(flags.frame);
  const read = await stillTake({ flag: flags.take, frame, readTake });
  // The record beside the reference, before anything is opened: missing, of another file, of another commit or of another still, the step stops in words that name both sides.
  const beside = readReference(referenceAt);
  const refusal = referenceFault({ record: beside.record, recordPath: referenceRecordPath(flags.reference), bytes: beside.bytes, sha256: beside.sha256, commit: code?.commit ?? null, still: { format: 'film', tier, frame, width: format.width, height: format.height, take: read ? { sha256: read.sha256, bytes: read.bytes ?? null } : null } });
  if (refusal) throw new Error(`render:local --test stops: ${refusal}. Nothing was opened or drawn.`);
  const reference = decodePng(referenceBytes);

  const { capture, open } = await load();
  // The still and the way it is drawn are held once, in tools/lib/render-local-still.mjs: the step that writes the reference draws by the same calls.
  const session = await openChecked(open, stillOpening({ format, read, chrome: flags.chrome }));
  try {
    const say = sayer(folder, tell);
    const { drawn, first, context } = await drawStill({ session, capture, config, read, frame, format });
    if (context?.asked) say(`render:local --test: the page's drawing context behind frame ${frame}: ${contextWords(context)}`);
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
        of: stillWords(read),
        take: read ? { file: flags.take, sha256: read.sha256, frames: read.take.frames } : null,
        frame, format: 'film', tier, width: format.width, height: format.height, file: `${folder}/test/still.png`, sha256: drawn.sha256, pixelSha256: drawn.pixelSha256 ?? null,
      },
      reference: { file: flags.reference, sha256: sha256OfFile(referenceAt), bytes: referenceBytes.length, record: { file: referenceRecordPath(flags.reference), commit: beside.record.commit, renderer: beside.record.renderer ?? null, software: beside.record.software ?? null, machine: beside.record.machine ?? null } },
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
async function goStep({ flags, config, say: tell, folder, load, draw, drawOpening, code, cutList, readJson, sha256OfTake, freeGb, when, machine, run, fileBytes }) {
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

  const list = cutList ?? readJson(LIST_PATH, 'the cut list');
  const all = shotsOf(list);
  // The prompt opening, where the cut list names one: an entry of its own outside the body, a chunk of its own, and the With Prompt cut beside the body. A short range has none.
  const opening = ranged ? null : openingOf({ cutList: list, config, draw: drawOpening, shots: all });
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
  const planNow = () => reuse({ chunks, ...readStanding(chunks), second, every: settings.proof.everyFrames });
  const openChunk = opening?.ready ? openingChunk({ opening, settings, commit: code.commit }) : null;
  const films = openChunk ? 2 : 1;
  // What is measured of the encode at these settings: the chunks of this run that stand, and the same chunks where they stand in the other folder (the short range's beside the film's).
  const otherFolder = ranged ? folder : `${folder}/range`;
  const beside = chunks.map((chunk) => ({ ...chunk, file: `${otherFolder}/chunks/${chunk.id}.mp4`, record: `${otherFolder}/chunks/${chunk.id}.json` }));
  const stood = (list) => { const there = readStanding(list); return reuse({ chunks: list, ...there, second, every: settings.proof.everyFrames }).filter((chunk) => chunk.reused).map((chunk) => ({ id: chunk.id, frames: chunk.frames, bytes: there.records[chunk.id].bytes })); };
  const soundBytes = ranged ? 0 : fileBytes(rootPath(flags.sound));
  const check = () => {
    const plan = planNow();
    const mine = stood(openChunk ? [openChunk, ...chunks] : chunks);
    const others = stood(beside).filter((m) => !mine.some((own) => own.id === m.id));
    const reckoned = openChunk
      ? reckon({ chunks: [openingStands({ chunk: openChunk, settings }), ...plan], settings, measured: [...mine, ...others], soundBytes, films })
      : reckon({ chunks: plan, settings, measured: [...mine, ...others], soundBytes });
    const film = rootPath(runFolder, 'film.mp4'); const withPromptFilm = rootPath(runFolder, WITH_PROMPT.film);
    const standingBytes = mine.reduce((sum, m) => sum + m.bytes, 0) + (existsSync(film) ? fileBytes(film) : 0) + (openChunk && existsSync(withPromptFilm) ? fileBytes(withPromptFilm) : 0);
    const free = freeGb();
    const fault = spaceFault({ reckoned, spaceGb, freeGb: free, keepFreeGb: config.work?.freeDiskGb, standingBytes });
    if (fault) throw new Error(`${capital(fault)}`);
    return { plan, reckoned, free };
  };
  // The chunks gone (after --clean) and the kept film of these very chunks standing: the sound is laid anew on the kept film, the picture copied. Nothing is drawn.
  let keptUnused = null;
  if (!ranged && chunks.every((chunk) => !existsSync(rootPath(chunk.file)))) {
    const kept = standingFilm({ file: `${folder}/film.mp4`, record: `${folder}/film.json`, every: settings.proof.everyFrames });
    if (!kept.why && samePicture({ record: kept.record, plan: chunks, commit: code.commit })) return soundAnew({ flags, config, tell, folder, settings, chunks, kept, opening, openChunk, freeGb, fileBytes, spaceGb, code });
    // The kept film lies there and is not used: the run says why before it draws (the lead's ruling FC-33 of Dec 14, 2026, point 6a).
    if (existsSync(rootPath(`${folder}/film.mp4`))) keptUnused = kept.why ?? `${folder}/film.mp4 stands as its record names it, and it is not the film of these very chunks at this commit (${code.commit})`;
  }
  const before = check();

  const say = sayer(folder, tell);
  if (keptUnused) say(`render:local --go: the chunks of the body are gone and the kept film is NOT used: ${keptUnused}. No sound is laid on it: all the chunks of the body are drawn again; the chunk of the opening, where the run has one, is asked by its own rule and is reused where it stands.`);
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
  if (opening) say(`render:local --go: two cuts: the body is the ${opening.cuts.withoutPrompt} cut (${runFolder}/film.mp4); the ${opening.cuts.withPrompt} cut is the prompt opening (${opening.frames ?? 'no count of'} frames) and then the body, joined from the same chunks (${runFolder}/${WITH_PROMPT.film}). ${opening.ready ? 'No frame is drawn or encoded twice.' : waitsWords(opening)}`);
  const started = process.hrtime.bigint();
  // The opening first, in a page of its own, where it does not stand: one page at a time, as ever.
  let openingDrawn = false;
  if (openChunk && !openingStands({ chunk: openChunk, settings }).reused) {
    check();
    note('folder', openChunk.framesFolder); note('file', openChunk.file); note('file', openChunk.record);
    const side = await load();
    const opened = await openChecked(side.open, { width: settings.width, height: settings.height, tier: settings.tier, query: drawOpening.address ?? {}, ...(flags.chrome !== undefined ? { chrome: flags.chrome } : {}) });
    try {
      mkdirSync(rootPath(openChunk.framesFolder), { recursive: true });
      const at = process.hrtime.bigint();
      await drawOpening({ chunk: openChunk, settings, session: opened, capture: side.capture, text: opening.text });
      say(`render:local --go: ${openChunk.id}, the prompt opening: ${openChunk.frames} frames drawn in ${round(Number(process.hrtime.bigint() - at) / 1e9)} s`);
    } finally { await opened.close(); }
    finishOpening({ settings, chunk: openChunk });
    openingDrawn = true;
  }
  let done; let browser = null; let graphics = null;
  try {
    done = await run({ settings, cutList: range.cutList, takes, commit: code.commit, draw: drawOne, freeGb, when, ...(ranged ? {} : { sound: flags.sound }) });
  } finally {
    if (session) { browser = session.browser ?? null; graphics = session.info?.graphics ?? null; await session.close(); }
  }
  // The With Prompt cut: joined from the opening's chunk and the body's own chunks, the picture copied, the body's sound moved on to frame 0 of the body.
  let withPrompt = null;
  if (openChunk) {
    check();
    note('file', `${runFolder}/join-with-prompt.txt`);
    withPrompt = joinWithPrompt({ settings, opening: openChunk, body: chunks, sound: flags.sound, commit: code.commit, cuts: opening.cuts });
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
    cuts: opening ? {
      withoutPrompt: { cut: opening.cuts.withoutPrompt, file: done.film.file, sha256: done.film.sha256, bytes: done.film.bytes, frames: done.film.frames },
      withPrompt: withPrompt
        ? { cut: opening.cuts.withPrompt, made: true, file: withPrompt.file, sha256: withPrompt.sha256, bytes: withPrompt.bytes, frames: withPrompt.frames, opening: { ...withPrompt.opening, drawn: openingDrawn }, soundMovedOnSamples: withPrompt.sound.movedOnSamples }
        : { cut: opening.cuts.withPrompt, made: false, waits: opening.waits, words: waitsWords(opening) },
      words: 'Every frame is drawn once and encoded once. The two cuts are joined from the same chunks, the picture copied; each gets its sound at the join.',
    } : null,
    sound: ranged ? null : { file: flags.sound, bytes: soundBytes, sha256: sha256OfFile(rootPath(flags.sound)) },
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
  if (withPrompt) say(`render:local --go: the ${opening.cuts.withPrompt} cut: ${withPrompt.file}, ${withPrompt.bytes} bytes, ${withPrompt.frames} frames (${openChunk.frames} of the opening, ${openingDrawn ? 'drawn in this run' : 'its chunk stood'}), sha256 ${withPrompt.sha256}; the body's sound moved on by ${withPrompt.sound.movedOnSamples} samples`);
  if (opening && !withPrompt) say(`render:local --go: ${waitsWords(opening)}`);
  say(`render:local --go: written: ${folder}/render-local.json. The render files are removed with: npm run render:local -- --clean${opening ? `. The two cuts are copied into ${DELIVER_FOLDER}/ under their delivery names with: npm run render:local -- --deliver` : ''}`);
  // A run that leaves one of the two cuts unmade does not end with code 0: the film is not whole until both stand.
  return { step: 'go', record: entry, drawn: done.drawn, reused: done.reused, film: done.film, withPrompt, code: opening && !withPrompt ? 1 : 0 };
}

/**
 * The sound laid anew on the kept films, where the chunks are gone and the kept film is of these very chunks: the
 * picture is copied, nothing is opened, drawn or encoded of it. The With Prompt cut gets the same sound, moved on by its
 * opening, where it stands as a film of the opening and these chunks.
 */
function soundAnew({ flags, config, tell, folder, settings, chunks, kept, opening, openChunk, freeGb, fileBytes, spaceGb, code }) {
  const frames = chunks.reduce((sum, chunk) => sum + chunk.frames, 0);
  const second = openChunk ? standingFilm({ file: `${folder}/${WITH_PROMPT.film}`, record: `${folder}/${WITH_PROMPT.record}`, every: settings.proof.everyFrames }) : null;
  const secondStands = Boolean(second) && !second.why && samePicture({ record: second.record, plan: [openChunk, ...chunks], commit: code.commit });
  // A film is written once more beside itself before it takes its own place: that much room is asked for.
  const need = kept.bytes + (secondStands ? second.bytes : 0) + fileBytes(rootPath(flags.sound));
  const free = freeGb(); const keep = config.work?.freeDiskGb;
  if (typeof keep !== 'number' || !(keep > 0)) throw new Error('The config holds no free disk that a render leaves (work.freeDiskGb)');
  if (need > spaceGb * 1e9) throw new Error(`Laying the sound anew writes ${gb(need)} GB beside the kept films, and --space gives it ${spaceGb} GB: nothing is written.`);
  if (typeof free !== 'number' || !Number.isFinite(free) || need > (free - keep) * 1e9) throw new Error(`Laying the sound anew writes ${gb(need)} GB beside the kept films, and this machine has ${typeof free === 'number' ? free.toFixed(1) : 'an unread count of'} GB free, of which ${keep} GB stay free (work.freeDiskGb): nothing is written.`);
  const say = sayer(folder, tell);
  const note = listOf(folder);
  say(`render:local --go: the chunks are gone and the kept film stands, of these very chunks (${chunks.length} chunks, ${frames} frames, commit ${code.commit}): the sound is laid anew on it, the picture copied. Nothing is opened, drawn or encoded of the picture.`);
  note('file', 'film.resound.mp4');
  const film = relaySound({ settings, file: `${folder}/film.mp4`, record: `${folder}/film.json`, was: kept.record, sound: flags.sound, frames });
  say(`render:local --go: the film: ${film.file}, ${film.bytes} bytes, ${film.frames} frames, sha256 ${film.sha256}; its picture is the kept film's, proven by the sha256 of its packets (${film.soundLaidAnew.pictureSha256})`);
  let withPrompt = null; let left = null;
  if (secondStands) {
    note('file', 'with-prompt.resound.mp4');
    const samples = soundDelaySamples({ frames: openChunk.frames, fps: settings.fps, rate: film.sound.from.rate });
    withPrompt = relaySound({ settings, file: `${folder}/${WITH_PROMPT.film}`, record: `${folder}/${WITH_PROMPT.record}`, was: second.record, sound: flags.sound, samples, frames: frames + openChunk.frames });
    say(`render:local --go: the ${opening.cuts.withPrompt} cut: ${withPrompt.file}, ${withPrompt.bytes} bytes, ${withPrompt.frames} frames, sha256 ${withPrompt.sha256}; the same sound, moved on by ${samples} samples`);
  } else if (opening) {
    left = opening.ready ? `The ${opening.cuts.withPrompt} cut is NOT made: it does not stand in ${folder}/ as a film of the opening and these chunks${second?.why ? ` (${second.why})` : ''}, and the chunks it is joined from are gone. It is joined by a --go that draws.` : waitsWords(opening);
    say(`render:local --go: ${left}`);
  }
  const file = rootPath(folder, 'render-local.json');
  let was = {};
  if (existsSync(file)) { try { was = JSON.parse(readFileSync(file, 'utf8')); } catch { was = {}; } }
  const entry = { what: 'npm run render:local --go: the sound laid anew on the kept films; nothing drawn, nothing encoded of the picture.', folder, commit: code.commit, film: { file: film.file, sha256: film.sha256, bytes: film.bytes, pictureSha256: film.soundLaidAnew.pictureSha256 }, withPrompt: withPrompt ? { file: withPrompt.file, sha256: withPrompt.sha256, bytes: withPrompt.bytes, pictureSha256: withPrompt.soundLaidAnew.pictureSha256, soundMovedOnSamples: withPrompt.sound.movedOnSamples } : null, notMade: left, sound: film.sound.from };
  writeJson(file, { ...was, soundAnew: entry });
  say(`render:local --go: written: ${folder}/render-local.json. 0 chunks drawn, 0 encoded.`);
  return { step: 'go', record: entry, drawn: [], reused: [], film, withPrompt, soundAnew: true, code: opening && !withPrompt ? 1 : 0 };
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
  flags, config = readConfig(), say = console.log, folder = LOCAL_FOLDER, load, draw = LOCAL_DRAW, drawOpening = LOCAL_OPENING_DRAW, deliverFolder = DELIVER_FOLDER, code, cutList, readTake,
  readJson = (path, what) => { if (!existsSync(rootPath(path))) throw new Error(`${what} is not there: ${path}`); try { return JSON.parse(readFileSync(rootPath(path), 'utf8')); } catch (error) { throw new Error(`${what} (${path}) is not read: ${error.message}`); } },
  sha256OfTake = (path) => (existsSync(rootPath(path)) ? sha256OfFile(rootPath(path)) : null),
  freeGb = () => freeDiskGb(), when = () => mountainTime(), machine = machineOf, run = runFilm, fileBytes = (path) => statSync(path).size,
}) {
  const step = stepOf(flags ?? {});
  const why = folderFault(folder);
  if (why) throw new Error(why);
  if (step === 'test') return testStep({ flags, config, say, folder, load, readTake, machine, code: code ?? readCommit() });
  if (step === 'go') return goStep({ flags, config, say, folder, load, draw, drawOpening, code: code ?? readCommit(), cutList, readJson, sha256OfTake, freeGb, when, machine, run, fileBytes });
  if (step === 'deliver') return deliverStep({ config, say: sayer(folder, say), folder, deliverFolder, named: (cutList ?? readJson(LIST_PATH, 'the cut list'))?.promptOpening?.cut, freeGb, when });
  if (step === 'clean-films') return cleanFilmsStep({ say: sayer(folder, say), folder, deliverFolder });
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
