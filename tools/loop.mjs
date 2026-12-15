// npm run loop -- --plan | --go | --deliver   --tier rough|preview|film   --source view|walk   [--seconds N] [--from F]
//
// THE PORTFOLIO LOOP AND THE PORTFOLIO SCREENSHOT (kit/05-ARCHITECTURE.md, The helper commands: `loop`; kit/01-BRIEF.md,
// The card). The lead's rulings FC-46 of Dec 14, 2026 stand over every row; tools/lib/loop-core.mjs holds what is
// worked out and quotes them. This file is the side that touches the disk and starts ffmpeg.
//
//   --plan     says what a run would draw, encode and write, and writes nothing.
//   --go       draws the frames of the loop and the one frame after its last, measures the join by numbers, encodes and
//              proves the loop as one chunk by the film's own machinery, and writes under out/work/loop/TIER/: the loop
//              and the screenshot under their delivery names, the centred cuts as working copies, and the two records
//              loop.json and screenshot.json.
//   --deliver  the film tier alone: copies the two files into deliver/ under their delivery names, each copy proven by
//              length and sha256 against its source. It never writes over a file under deliver/ and never removes
//              one. One name it does take off there: its own .part name of a copy, once that copy is read under its
//              delivery name (HOW A COPY TAKES ITS NAME, below).
//
//   --tier     rough or preview: a working loop at the preview's size, never delivered. film: the delivery's size.
//   --source   view: the view boardwalk.look held (the world made anew from the view's preset, the config's seed, no
//              inputs). walk: the kept take of the walk, from the frame given with --from. The tool chooses neither.
//   --seconds  the length, below the film tier alone. At the film tier film.loop.seconds of the config names it.
//   --from     the first frame of the walk, with --source walk: named by the lead or the reader, never by the tool.
//
// THE LOOP IS ONE CHUNK OF THE FILM'S MACHINERY, NOTHING NEW: a made-up cut list of two shots (the loop; the one frame
// after its last), chunked by film-core.mjs, drawn by the `draw` handed in exactly as the film command's chunks are
// (files alone: frame-000000.png on, in the chunk's folder), and the loop's chunk encoded, read back and proven on
// every frame by both limits by finishChunk of film-run.mjs. The frame after the last is measured and never encoded.
// THE SCREENSHOT IS NOT DRAWN A SECOND TIME: it is the PNG of frame 0 of the loop, the same bytes, by sha256.
// THE JOIN IS MEASURED AND NOT JUDGED (FC-46, point 4): the record's field `join` says so in words and holds numbers.
//
// NOTHING DRAWS YET. LOOP_DRAW below is null in the committed tool (FC-46, points 11 and 12): --go stops in words at
// every tier, and at the film tier every step stops while the film's quality is not named, while film.loop.seconds is
// not in the config and while no drawer is named. A test hands `runLoop` a `draw` that makes small frames by code.
import { execFileSync } from 'node:child_process';
import { constants, copyFileSync, existsSync, linkSync, mkdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { readConfig, readFlags, rootPath, mountainTime } from './lib/config.mjs';
import { chunkPlan, diskFault, shotsOf, streamFaults } from './lib/film-core.mjs';
import { deleteFrames, drawnFrame, finishChunk, framesThere, probeStream, streamKinds } from './lib/film-run.mjs';
import { KEPT_TAKE_FILE, isWholeTake, readKept, sumOf } from './lib/kept-take-core.mjs';
import { JOIN_WORDS, LOOP_DELIVER_RECORD, LOOP_FOLDER, LOOP_RECORD, SCREENSHOT_RECORD, cropArgs, cropsOf, deliverFaults, holesOf, holesWords, joinOf, lengthOf, loopCutList, loopNames, loopRecord, loopSettings, loopTakes, screenshotRecord, sourceOf, stepBetween, stepOf, streamsFault, viewTakeFile, walkFaults } from './lib/loop-core.mjs';
import { ContextFell, oneValueWords } from './lib/page-context.mjs';
import { decodePng, pngSize } from './lib/png.mjs';
import { freeDiskGb, readCommit, sha256Of, sha256OfFile, writeJson } from './lib/record.mjs';
import { DELIVER_FOLDER, copyFault } from './lib/render-local-core.mjs';

// What draws the frames of a chunk of the loop: `draw(chunk, settings)`, as the film command's drawer is called. It is
// null in the committed tool (the lead's ruling FC-46 of Dec 14, 2026, points 11 and 12), the same pin as DRAW of
// tools/film.mjs. On the lead's word a drawer is named here: below the film tier the drawer of tools/lib/film-draw.mjs
// with the page opened as the film's trial opens it today; at the film tier, on Brandon's word alone, the page opened
// by tools/lib/local-browser.mjs on the machine of the final render (FC-46, point 9).
const LOOP_DRAW = null;

// The tool's own copier: the system's copy, which fails where a file lies at `to`, so that nothing is ever written over.
// A test alone hands runLoop another (`copier`), to see a copy that came out wrong refused (the lead's FC-53 of Dec 14,
// 2026, point 3). The command below hands in none, and no flag, key or setting names one.
const ownCopy = (from, to) => copyFileSync(from, to, constants.COPYFILE_EXCL);

/** The take of the walk the source `walk` reads: the walk's own file of the performer's whole take, held against tools/kept-take.json before a frame is drawn. */
export const WALK_TAKE = 'out/work/walk/whole.inputs.take.json';
/** The take file the tool writes for the source `view`, inside the tier's folder. */
export const VIEW_TAKE = 'view.take.json';

const frameName = (index) => `frame-${String(index).padStart(6, '0')}.png`;
const fileOf = (path) => (existsSync(rootPath(path)) ? { bytes: statSync(rootPath(path)).size, sha256: sha256OfFile(rootPath(path)) } : null);
const readJson = (path) => { try { return JSON.parse(readFileSync(rootPath(path), 'utf8')); } catch { return null; } };

// HOW A COPY TAKES ITS NAME (the lead's FC-56 of Dec 14, 2026). A copy is made under the tool's own name first: the name
// it is to carry with PART behind it, in the same folder. There it is proven, by length and sha256 against its source,
// and only then does it take its name. Where two files are copied, both are proven before either takes its name. The
// step to the name is a hard link, which the system refuses where a file stands under that name, so nothing is ever
// written over; the file under its name is read, by length and sha256; then the tool takes its own PART name off. That
// PART name of a file copied and proven in this run is the one path this tool takes off here. After a proof that failed
// it removes nothing: kit/addenda/004-the-card-second-version.md, Rule 10, names scratch under out/work/ as removed
// without asking, and deliver/ is not that, so both copies go the careful way. The PART file stays, the run says what
// was expected and what was found, and stops. A PART file that lies there before a run is never touched: the run names
// it and stops before it copies anything.
export const PART = '.part';
// The tool's own step to the name: the hard link, and then its own PART name taken off that same file. A test alone hands
// runLoop another (`nameStep`), to see refused a file that is not its source under the name after the step, and a PART
// name that could not be taken off (the lead's FC-60 of Dec 15, 2026, point 5). The command below hands in none, and no
// flag, key or setting names one.
const ownNameStep = { link: (part, to) => linkSync(part, to), takeOff: (part) => unlinkSync(part) };
const partsLying = (paths) => paths.map((path) => `${path}${PART}`).filter((path) => existsSync(rootPath(path)));
const lyingWords = (parts) => `${parts.join(' and ')} ${parts.length === 1 ? 'lies' : 'lie'} there from a run that did not end: this tool writes over none of it and removes none of it. Move ${parts.length === 1 ? 'that file' : 'those files'} away yourself, then run again`;

/** Copies each of `copies` ({ what, source, to, bytes, sha256 }) the way told above. Gives what was read under each name after the step; throws `stop(words)`. */
function placeCopies({ copies, copier, nameStep, stop }) {
  const parts = copies.map((copy) => ({ copy, part: `${copy.to}${PART}` }));
  // The tool's own copier fails where a file lies under that name, so no PART file is ever written over.
  for (const { copy, part } of parts) copier(rootPath(copy.source), rootPath(part));
  const stay = (list) => `${list.join(' and ')} ${list.length === 1 ? 'stays' : 'stay'} where ${list.length === 1 ? 'it lies' : 'they lie'}, for this tool removes nothing after a copy that went wrong: move ${list.length === 1 ? 'it' : 'them'} away yourself, then run again. No record was written`;
  const read = parts.map((row) => ({ ...row, found: fileOf(row.part) }));
  const bad = read.map((row) => ({ ...row, fault: copyFault({ source: row.copy, copy: row.found }) })).filter((row) => row.fault);
  if (bad.length) {
    throw stop(`${bad.map(({ copy, part, found, fault }) => `the copy of ${copy.what} at ${part} is not its source ${copy.source}: ${fault}. Expected: ${copy.bytes} bytes, sha256 ${copy.sha256}. Found: ${found ? `${found.bytes} bytes, sha256 ${found.sha256}` : 'no file'}`).join('; ')}. It is NOT proven, and no file took its name: nothing stands under ${copies.map((copy) => copy.to).join(' or ')} by this run. ${stay(parts.map((row) => row.part))}.`);
  }
  const placed = new Map();
  for (const [index, { copy, part }] of parts.entries()) {
    const rest = (when = '') => { const left = parts.slice(index).map((row) => row.part); const done = [...placed.keys()]; return `${done.length ? `Under ${done.length === 1 ? 'its name' : 'their names'} by this run, proven: ${done.join(' and ')}. ` : ''}Proven${when}, and still under the tool's own name: ${stay(left)}.`; };
    // Where the link is refused for another reason than a file standing there (the lead's FC-63 of Dec 15, 2026, row 3).
    const refused = () => { const left = parts.slice(index).map((row) => row.part); const done = [...placed.keys()]; const folder = copy.to.slice(0, copy.to.lastIndexOf('/')); return `${done.length ? `Under ${done.length === 1 ? 'its name' : 'their names'} by this run, proven: ${done.join(' and ')}. ` : ''}Proven by length and sha256, and still under the tool's own ${left.length === 1 ? 'name' : 'names'}: ${left.join(' and ')}. Move ${left.length === 1 ? 'that file' : 'those files'} away yourself before another run. In a folder that takes no hard links another run ends the same way, so ${folder}/ has to be a folder that takes them. No record was written.`; };
    try { nameStep.link(rootPath(part), rootPath(copy.to)); } catch (error) {
      throw stop(error?.code === 'EEXIST'
        ? `a file came to stand at ${copy.to} after this run looked there: it is not written over and not removed, and ${copy.what} did not take its name. ${rest()}`
        : `${part} could not take its name ${copy.to}: the system refused the hard link with the code ${error?.code ?? error?.message}. No copy went wrong, and none was removed. ${refused()}`);
    }
    // Under its name: there, and by length and sha256 its source still. Read before the tool's own name is taken off and
    // before any record says so (the lead's FC-61 of Dec 15, 2026, row 1): after a read that fails both names stand.
    const there = fileOf(copy.to); const fault = copyFault({ source: copy, copy: there });
    if (fault) throw stop(`${copy.what} at ${copy.to} is not its source ${copy.source} after it took its name: ${fault}. It is NOT proven. The tool's own name was not taken off and no copy is removed: both names stand, ${copy.to} and ${part}. ${rest(' before the link and not read again since')}`);
    try { nameStep.takeOff(rootPath(part)); } catch (error) {
      throw stop(`${copy.what} stands under its name ${copy.to}, but the tool's own name ${part} could not be taken off it (${error?.code ?? error?.message}): the same file stands under both names. Nothing further was done, and no record was written.`);
    }
    placed.set(copy.to, there);
  }
  return placed;
}

/** The copy step: the two files of a finished loop of the film tier into `deliverFolder`, each copy proven under the tool's own name before it takes its own (placeCopies). No file under that folder is written over, and none is removed. */
function deliverStep({ config, code, settings, names, deliverFolder, freeGb, when, say, copier, nameStep }) {
  const stop = (words) => new Error(`loop --deliver stops: ${words}. Nothing was copied.`);
  const loop = readJson(`${settings.folder}/${LOOP_RECORD}`); const screenshot = readJson(`${settings.folder}/${SCREENSHOT_RECORD}`);
  const files = { loop: typeof loop?.file === 'string' ? fileOf(loop.file) : null, screenshot: typeof screenshot?.file === 'string' ? fileOf(screenshot.file) : null };
  const faults = deliverFaults({ loop, screenshot, files, config, names, commit: code.commit });
  if (faults.length) throw stop(faults.join('; '));
  if (typeof deliverFolder !== 'string' || deliverFolder.trim() === '') throw stop('no delivery folder was named');
  const copies = [
    { which: 'loop', what: 'the portfolio loop', record: loop, name: names.loop },
    { which: 'screenshot', what: 'the portfolio screenshot', record: screenshot, name: names.screenshot },
  ].map((copy) => {
    const to = `${deliverFolder}/${copy.name.name}`; const there = fileOf(to);
    return { ...copy, source: copy.record.file, bytes: copy.record.bytes, sha256: copy.record.sha256, to, there, fault: there ? copyFault({ source: copy.record, copy: there }) : null };
  });
  const taken = copies.filter((copy) => copy.fault);
  if (taken.length) throw stop(`${taken.map((copy) => `a file lies at ${copy.to} that is not ${copy.what} (${copy.fault})`).join('; ')}. The loop never writes over and never removes a file under ${deliverFolder}/; of names it takes off its own ${PART} name alone: move that file yourself, then run --deliver again`);
  const lying = partsLying(copies.map((copy) => copy.to));
  if (lying.length) throw stop(lyingWords(lying));
  const toWrite = copies.filter((copy) => !copy.there).reduce((sum, copy) => sum + copy.bytes, 0);
  const keep = config?.work?.freeDiskGb; const free = freeGb();
  if (typeof keep !== 'number' || !(keep > 0)) throw stop('the config holds no free disk that a step leaves (work.freeDiskGb)');
  if (toWrite > 0 && (typeof free !== 'number' || !Number.isFinite(free))) throw stop('the free disk of this machine could not be read');
  if (toWrite > (free - keep) * 1e9) throw stop(`the copies are ${toWrite} bytes, and this machine has ${free.toFixed(1)} GB free, of which ${keep} GB stay free (work.freeDiskGb)`);
  mkdirSync(rootPath(deliverFolder), { recursive: true });
  const placed = placeCopies({ copies: copies.filter((copy) => !copy.there), copier, nameStep, stop: (words) => new Error(`loop --deliver stops: ${words}`) });
  const rows = [];
  for (const copy of copies) {
    const read = placed.get(copy.to) ?? fileOf(copy.to);
    const fault = copyFault({ source: copy, copy: read });
    if (fault) throw new Error(`loop --deliver stops: ${copy.what} at ${copy.to} is not its source ${copy.source}: ${fault}. It stays where it lies, for this tool removes no file there and of names takes off its own ${PART} name alone; it is NOT proven, and no record of it was written.`);
    rows.push({ what: copy.what, name: copy.name.name, from: { config: `export.files.${copy.name.key}`, pattern: copy.name.pattern }, source: copy.source, to: copy.to, bytes: read.bytes, sha256: read.sha256, proven: 'by length and sha256, both read from the disk after the copy, against the source read before it', written: !copy.there });
    say(`loop --deliver: ${copy.what}: ${copy.to}, ${read.bytes} bytes, sha256 ${read.sha256}: ${copy.there ? 'it stood there already and is its source' : 'copied'}, proven by length and sha256 against ${copy.source}`);
  }
  const record = { tool: 'loop', what: 'npm run loop -- --deliver: the portfolio loop and the portfolio screenshot copied under their delivery names, each copy proven by length and sha256 against its source.', when: when(), folder: deliverFolder, commit: code.commit, size: `${settings.width}x${settings.height}`, copies: rows };
  writeJson(rootPath(settings.folder, LOOP_DELIVER_RECORD), record);
  say(`loop --deliver: written: ${settings.folder}/${LOOP_DELIVER_RECORD}. A copy made by this run stood under the tool's own name (its name with ${PART} behind it) until it was proven, and then took its name. No file under ${deliverFolder}/ was removed or written over; of names the tool took off its own ${PART} name alone.`);
  return { step: 'deliver', record, copies: rows, code: 0 };
}

/**
 * A run of the loop. `flags` are the command's; `config` is the config as read; `code` is readCommit() of record.mjs
 * ({ commit, changed }); `draw(chunk, settings)` draws a chunk's frames into `chunk.framesFolder` as frame-000000.png
 * on and may be awaited (null: nothing draws); `freeGb()` gives the free disk in GB; `when()` the time for the
 * records; `say(line)` takes the rows of words. `readTake(path)` gives the walk's take file as read ({ take, entries,
 * list, sha256 }: stress-run.mjs, readWalkTake); `takeFormat()` gives the name the walk gives its take file;
 * `keptText()` gives the text of tools/kept-take.json. `folder` is the loop's folder under out/work and
 * `deliverFolder` the delivery's; `args`, for a test alone, is the line of arguments the chunk is encoded by;
 * `copier(from, to)`, for a test alone, stands in for the tool's own copy (ownCopy), which is the default;
 * `nameStep` ({ link(part, to), takeOff(part) }), for a test alone, for the tool's own step to the name (ownNameStep).
 * Returns { step, lines, ... }; throws in words where the run is refused or a step fails.
 */
export async function runLoop({ flags, config, code, draw = null, freeGb, when, say = () => {}, readTake, takeFormat, keptText, folder = LOOP_FOLDER, deliverFolder = DELIVER_FOLDER, walkTake = WALK_TAKE, nameStep = ownNameStep, args, copier = ownCopy }) {
  const step = stepOf(flags);
  const tier = flags.tier;
  // The film tier: every step stops while something is not there yet, all of it named at once (FC-46, point 11).
  if (tier === 'film') {
    const holes = holesOf({ config, draw });
    if (holes.length) throw new Error(holesWords(step, holes));
  }
  const settings = loopSettings({ config, tier, folder });
  if (!/^[0-9a-f]{40}$/.test(code?.commit ?? '')) throw new Error('git names no commit here: the loop is keyed by the commit of the code that draws it, and its records name that commit');
  if (code.changed !== false) throw new Error('tracked files differ from the commit: the loop is drawn and delivered from a clean working copy alone, so that its records name the commit that made it');
  const names = loopNames({ config, width: settings.width, height: settings.height });
  if (step === 'deliver') return deliverStep({ config, code, settings, names, deliverFolder, freeGb, when, say: (line) => say(line), copier, nameStep });

  const length = lengthOf({ config, tier, flag: flags.seconds });
  const source = sourceOf({ flags, config });
  const crops = cropsOf({ config, width: settings.width, height: settings.height });

  // The take the two chunks are keyed by. For the view the tool writes it itself; for the walk it is the kept take.
  let take; let viewText = null;
  if (source.kind === 'view') {
    viewText = `${JSON.stringify(viewTakeFile({ source, frames: length.frames, format: await takeFormat() }), null, 1)}\n`;
    take = { file: `${settings.folder}/${VIEW_TAKE}`, sha256: sha256Of(viewText), writtenBy: 'this run' };
  } else {
    const read = await readTake(walkTake);
    const kept = readKept(keptText());
    const faults = [...(isWholeTake({ list: read.list }, config) ? [] : [`${walkTake} does not name the performer's whole take as the list it was made from (${JSON.stringify(read.list ?? null)})`]), ...walkFaults({ source, frames: length.frames, read, sum: sumOf(read.take), kept })];
    if (faults.length) throw new Error(`The loop is not drawn from the walk: ${faults.join('; ')}. Nothing was drawn or written.`);
    take = { file: walkTake, sha256: read.sha256, kept: { ticks: kept.ticks, sha256: kept.sha256, at: KEPT_TAKE_FILE.join('/') } };
  }
  const [chunk, after] = chunkPlan({ shots: shotsOf(loopCutList(length.frames)), takes: loopTakes({ file: take.file, sha256: take.sha256, firstFrame: source.firstFrame, frames: length.frames }), settings, commit: code.commit });
  const loopFile = `${settings.folder}/${names.loop.name}`; const shotFile = `${settings.folder}/${names.screenshot.name}`;
  const lines = [
    `loop: the tier ${tier}, ${settings.width} by ${settings.height} at ${settings.fps} frames a second, quality ${settings.quality}; the commit ${code.commit}`,
    `loop: ${length.frames} frames, ${length.seconds} s (${length.at}), and one frame after the last, which is measured against frame 0 and never encoded`,
    source.kind === 'view'
      ? `loop: the source is the view ${source.view} held: the preset ${source.preset}, the seed ${source.seed}, no inputs; the view's tick is ${source.tick}, and the loop starts on frame ${source.firstFrame} of that take, which lies on tick ${source.firstTick} (a frame lies on each tick that ${source.ticksAFrame} divides). The take file is the tool's own: ${take.file}`
      : `loop: the source is the kept take of the walk (${take.file}, held against ${KEPT_TAKE_FILE.join('/')}), from frame ${source.firstFrame}, given with --from; its frames lie in the unit ${source.unit}`,
    `loop: the loop: ${loopFile}; the screenshot, frame 0 of the loop as drawn: ${shotFile}; the records: ${settings.folder}/${LOOP_RECORD} and ${settings.folder}/${SCREENSHOT_RECORD}`,
    `loop: working copies, never delivered: ${crops.map((crop) => `${crop.shape}, ${crop.width} by ${crop.height} from ${crop.x} across and ${crop.y} down (${crop.file})`).join('; ') || 'none'}`,
    `loop: the join is ${JOIN_WORDS}`,
  ];
  if (step === 'plan') return { step, lines: [...lines, ...(typeof draw !== 'function' ? ['loop: a --go would stop here: nothing draws the frames of the loop yet (LOOP_DRAW of tools/loop.mjs names no drawer)'] : []), 'loop: --plan: nothing is drawn, encoded or written'], settings, length, source, crops, names, code: 0 };

  if (typeof draw !== 'function') throw new Error('nothing draws the frames of the loop yet: no drawer is named in LOOP_DRAW of tools/loop.mjs, and one is named only on the lead\'s word. With --plan the loop says what it would draw and writes nothing');
  // A finished loop is never written over: what stands is moved away by hand first.
  const stands = [loopFile, shotFile, `${settings.folder}/${LOOP_RECORD}`, `${settings.folder}/${SCREENSHOT_RECORD}`, ...crops.map((crop) => `${settings.folder}/${crop.file}`)].filter((path) => existsSync(rootPath(path)));
  const lying = partsLying([loopFile]);
  if (lying.length) throw new Error(`${lyingWords(lying)}. Nothing was drawn or written.`);
  if (stands.length) throw new Error(`A loop stands in ${settings.folder}/ already (${stands.join(', ')}): this tool writes over none of it. Move that folder away yourself, then run --go again. Nothing was drawn or written.`);
  const room = () => { const fault = diskFault({ freeGb: freeGb(), needGb: settings.freeDiskGb }); if (fault) throw new Error(`${fault[0].toUpperCase()}${fault.slice(1)}.`); };
  room();
  for (const line of lines) say(line);
  mkdirSync(rootPath(settings.folder), { recursive: true });
  if (viewText !== null) writeFileSync(rootPath(take.file), viewText);

  // The frames: the loop's, then the one after its last. A context that fell under either leaves no frame of either.
  const gave = {};
  try {
    for (const one of [chunk, after]) {
      mkdirSync(rootPath(one.framesFolder), { recursive: true });
      gave[one.id] = (await draw(one, settings)) ?? null;
    }
  } catch (error) {
    if (error instanceof ContextFell) {
      const removed = deleteFrames(chunk) + deleteFrames(after);
      throw new ContextFell(`The loop is not made: ${error.message} Nothing of the loop is kept: ${removed} frame file(s) of its two chunks were removed, and no record was written.`, error.answer);
    }
    throw error;
  }
  const wanted = (one) => Array.from({ length: one.frames }, (_, i) => frameName(i));
  for (const one of [chunk, after]) {
    const there = framesThere(one);
    if (there.length !== one.frames || there.some((name, i) => name !== wanted(one)[i])) throw new Error(`chunk ${one.id}: ${there.length} drawn frame(s) lie in ${one.framesFolder} and the chunk holds ${one.frames} (frame-000000.png on, none missing): nothing was encoded and no record was written`);
  }

  // Frame 0 as drawn: the screenshot is these bytes. A still whose pixels all have one value is no screenshot.
  const frame0 = readFileSync(rootPath(chunk.framesFolder, frameName(0)));
  const size = pngSize(frame0);
  if (!size || size.width !== settings.width || size.height !== settings.height) throw new Error(`frame 0 of the loop is ${size ? `${size.width}x${size.height}` : 'no PNG'} and the loop is ${settings.width}x${settings.height}: nothing was encoded and no record was written`);
  const blank = oneValueWords(decodePng(frame0));
  if (blank) {
    const removed = deleteFrames(chunk) + deleteFrames(after);
    throw new Error(`The loop is not made: frame 0, which is the screenshot, is refused: ${blank}. Nothing of the loop is kept: ${removed} frame file(s) of its two chunks were removed, and no record was written.`);
  }

  // The sums of the frames as drawn and the numbers of the join, read from the drawn frames by code, two at a time.
  const parts = settings.proof.parts ?? null;
  const measure = { width: settings.width, height: settings.height, parts };
  const sums = []; const steps = [];
  let first = null; let before = null;
  for (let i = 0; i < chunk.frames; i += 1) {
    const path = `${chunk.framesFolder}/${frameName(i)}`;
    sums.push(sha256OfFile(rootPath(path)));
    const now = drawnFrame(path, settings);
    if (i === 0) first = now; else steps.push({ from: i - 1, to: i, ...stepBetween(before, now, measure) });
    before = now;
  }
  const afterPath = `${after.framesFolder}/${frameName(0)}`;
  const join = joinOf({ frames: chunk.frames, steps, back: stepBetween(first, drawnFrame(afterPath, settings), measure), parts });
  const drawn = { frames: chunk.frames, listSha256: sha256Of(`${sums.join('\n')}\n`), listSha256Of: 'sha256 over the sha256 of every drawn frame of the loop, in their order, one a line', frame0Sha256: sums[0], frameAfterLastSha256: sha256OfFile(rootPath(afterPath)) };
  const pixelSha256 = sha256Of(first);
  if (sums[0] !== sha256Of(frame0)) throw new Error('frame 0 of the loop changed on the disk while it was read: nothing was encoded and no record was written');

  // The loop's chunk, by the film's machinery: one encode, read back, every frame proven by both limits, its frames deleted.
  room();
  const proven = finishChunk({ settings, chunk, ...(args ? { args } : {}) });
  const streams = streamKinds(chunk.file);
  const streamsWrong = streamsFault(streams);
  if (streamsWrong) {
    for (const path of [chunk.file, chunk.record]) if (existsSync(rootPath(path))) unlinkSync(rootPath(path));
    throw new Error(`The loop gets no record: ${streamsWrong}. The chunk's file and its record were removed; the next --go draws the frames anew.`);
  }
  deleteFrames(after);

  // The loop under its delivery name, a copy of the chunk's file, proven before it takes that name (placeCopies); then
  // the working copies and the screenshot.
  const loopThere = placeCopies({ copies: [{ what: 'the loop', source: chunk.file, to: loopFile, bytes: proven.bytes, sha256: proven.sha256 }], copier, nameStep, stop: (words) => new Error(`The loop gets no record: ${words}`) }).get(loopFile);
  const cuts = crops.map((crop) => {
    const to = `${settings.folder}/${crop.file}`;
    execFileSync('ffmpeg', cropArgs({ settings, from: rootPath(loopFile), to: rootPath(to), crop }), { stdio: ['ignore', 'pipe', 'pipe'] });
    const stream = probeStream(to);
    const wrong = [...streamFaults({ stream, settings: { ...settings, width: crop.width, height: crop.height }, frames: chunk.frames }), ...(streamsFault(streamKinds(to)) ? [streamsFault(streamKinds(to))] : [])];
    if (wrong.length) throw new Error(`The loop gets no record: its working copy of the shape ${crop.shape} (${to}) is not as it is to be: ${wrong.join('; ')}.`);
    return { shape: crop.shape, is: 'a working copy cut from the middle of the loop\'s own file, for the reviewer; it is not delivered', x: crop.x, y: crop.y, width: crop.width, height: crop.height, file: to, ...fileOf(to), frames: Number(stream.nb_read_frames), stream };
  });
  writeFileSync(rootPath(shotFile), frame0, { flag: 'wx' });
  const shotThere = fileOf(shotFile);
  if (shotThere.sha256 !== drawn.frame0Sha256) throw new Error(`The loop gets no record: the screenshot at ${shotFile} is not frame 0 of the loop as drawn (sha256 ${shotThere.sha256} and ${drawn.frame0Sha256}).`);

  const at = when();
  const loop = loopRecord({
    file: loopFile, name: names.loop, ...loopThere, settings, frames: chunk.frames, commit: code.commit, when: at, stream: proven.stream, streams,
    source, take, drawn, proof: proven.proof, chunk: { id: chunk.id, key: chunk.key, file: chunk.file, record: chunk.record }, drawer: gave, join, crops: cuts, length,
  });
  const screenshot = screenshotRecord({
    file: shotFile, name: names.screenshot, ...shotThere, width: size.width, height: size.height, pixelSha256, commit: code.commit, when: at, tier,
    loop: { record: `${settings.folder}/${LOOP_RECORD}`, file: loopFile, sha256: loopThere.sha256, frame: 0, frame0Sha256: drawn.frame0Sha256 },
  });
  writeJson(rootPath(settings.folder, LOOP_RECORD), loop);
  writeJson(rootPath(settings.folder, SCREENSHOT_RECORD), screenshot);
  const done = [
    `loop: the loop: ${loopFile}, ${loop.bytes} bytes, ${loop.frames} frames, ${loop.seconds} s, sha256 ${loop.sha256}; every frame held against its frame as drawn`,
    `loop: the screenshot: ${shotFile}, ${screenshot.bytes} bytes, sha256 ${screenshot.sha256}: frame 0 of the loop as drawn, the same bytes`,
    `loop: the join is ${JOIN_WORDS}. The frame after the last lies ${join.frameAfterLast.meanAbsolute} of 255 from frame 0; the largest step between neighbours inside the loop is ${join.inside.largest ? join.inside.largest.meanAbsolute : 'none (one frame)'}`,
    `loop: written: ${settings.folder}/${LOOP_RECORD} and ${settings.folder}/${SCREENSHOT_RECORD}.${tier === 'film' ? '' : ' This is a working loop: it is never delivered.'}`,
  ];
  for (const line of done) say(line);
  return { step, lines: [...lines, ...done], settings, loop, screenshot, code: 0 };
}

// Run as a command (not where a test imports it).
if (process.argv[1] && import.meta.url === new URL(`file://${resolve(process.argv[1])}`).href) {
  const fail = (text) => { console.error(`loop: ${text}`); process.exit(1); };
  const { flags, rest } = readFlags();
  if (rest.length) fail(`the loop takes flags alone; ${JSON.stringify(rest.join(' '))} was given`);
  try {
    const done = await runLoop({
      flags,
      config: readConfig(),
      code: readCommit(),
      draw: LOOP_DRAW,
      freeGb: () => freeDiskGb(),
      when: () => mountainTime(),
      say: (line) => console.log(line),
      // The walk's take and the name of its format are read only where a run asks for them: a run that is refused reads neither.
      readTake: async (path) => { const { readWalkTake } = await import('./lib/stress-run.mjs'); return readWalkTake(rootPath(path)); },
      takeFormat: async () => {
        const [{ takeFormatOf }, { runnerImport }] = await Promise.all([import('./lib/seq-core.mjs'), import('vite')]);
        const { module } = await runnerImport(rootPath('src', 'walk', 'play.ts'), { root: rootPath(), configFile: false });
        const format = takeFormatOf(module);
        if (format === null) throw new Error('the walk on this branch names no format for its take file (src/walk/play.ts has no TAKE_FORMAT)');
        return format;
      },
      keptText: () => readFileSync(rootPath(...KEPT_TAKE_FILE), 'utf8'),
    });
    if (done.step === 'plan') for (const line of done.lines) console.log(line);
  } catch (error) {
    fail(error.message);
  }
}
