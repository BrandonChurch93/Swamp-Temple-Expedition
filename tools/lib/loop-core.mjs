// What `npm run loop` (tools/loop.mjs) works out before and after it touches the disk: its steps and flags, the length
// of the loop, the two names, the centred cuts, the source and its take, what is not there yet at the film tier, the
// numbers of the join and the form of the two records. Nothing here reads a file, opens a page or draws.
//
// WHAT THE PLAN ASKS (kit/01-BRIEF.md, The card; kit/05-ARCHITECTURE.md, The helper commands; kit/09-QA-GAUNTLET.md):
// the portfolio loop, `film.loop.minSeconds` to `film.loop.maxSeconds` seconds at `film.fps`, no interface, no text, no
// sound, the unit boardwalk seen at its view `boardwalk.look`; "the frame after the last matches frame 0"; the portfolio
// screenshot "is frame 0 of the loop, drawn at the film tier"; both named from `export.files`.
//
// THE LEAD'S RULINGS (FC-46 of Dec 14, 2026), each held below:
// - F1: the page's side makes the moving layers close; this tool only measures the join. The source is `view` or `walk`
//   by a flag, and the tool never falls from one to the other by itself. The walk's first frame is named by the lead or
//   the reader and is never chosen here.
// - F2: one key `film.loop.seconds`, read by this tool and by the page alike, put in by the lead's deputy. The flag
//   --seconds stands below the film tier alone; at the film tier the key alone names the length.
// - F3: the record holds the numbers of the join and gives no verdict until a key names the limit; while none is named
//   the field `join` says so in plain words (JOIN_WORDS), and nothing here reads as a pass of the join.
// - F4: the centred cuts are working copies alone, each recorded in loop.json, none delivered.
// - F6: the quality is the film's own (`tools.film.quality` at the film tier, `tools.film.previewQuality` below it), by
//   the film command's own settings and its one function (qualityFault); the loop has no key of its own.
// - Point 11: at the film tier the tool refuses while the film's quality is not set and while nothing is named that
//   draws; --deliver takes the film tier alone.
import { FILM_QUALITY_AT, filmRunSettings, qualityFault } from './film-command.mjs';
import { fileArgs } from './animatic-core.mjs';
import { frameDifference, partDifference } from './film-core.mjs';

const isCount = (n) => Number.isInteger(n) && n > 0;
const isWord = (s) => typeof s === 'string' && s.trim() !== '';
const isBlock = (o) => o !== null && typeof o === 'object' && !Array.isArray(o);

/** The folder of the loop under out/work (kit/05-ARCHITECTURE.md, The helper commands: `loop` writes in `out/work/loop/`); each tier keeps a folder of its own in it. */
export const LOOP_FOLDER = 'out/work/loop';
/** The two records a run writes into its tier's folder, one for each file. */
export const LOOP_RECORD = 'loop.json';
export const SCREENSHOT_RECORD = 'screenshot.json';
/** The record of the copy step, written beside the two. */
export const LOOP_DELIVER_RECORD = 'deliver.json';
/** Where the config holds the length of the loop once the lead's deputy has put it in (FC-46, point 3). */
export const LOOP_SECONDS_AT = 'film.loop.seconds';
/** The view the loop is seen at (kit/01-BRIEF.md, The card: the unit boardwalk "seen in first person at its view `boardwalk.look`"). */
export const LOOP_VIEW = 'boardwalk.look';
/** The two shots of the loop's made-up cut list: the loop itself, and the one frame after its last, which is measured and never encoded. */
export const LOOP_SHOT = 'loop';
export const AFTER_SHOT = 'after';
/** The two sources (kit/01-BRIEF.md, The card: the view held; the named fallback, the film's own frames of that unit). */
export const SOURCES = Object.freeze(['view', 'walk']);
/** What the field `join` of the record opens with while no key names a limit (FC-46, point 4). */
export const JOIN_WORDS = 'not judged: no key of the config names a limit for the join yet, so this record holds the numbers alone and gives no verdict on the join';

const KNOWN = ['plan', 'go', 'deliver', 'tier', 'source', 'seconds', 'from'];
const OF_STEP = { plan: ['tier', 'source', 'seconds', 'from'], go: ['tier', 'source', 'seconds', 'from'], deliver: ['tier'] };
const STEPS = Object.keys(OF_STEP);

/** The step of a run: exactly one of --plan, --go, --deliver, with the flags of that step alone. Throws in words. */
export function stepOf(flags) {
  const strange = Object.keys(flags ?? {}).filter((name) => !KNOWN.includes(name));
  if (strange.length) throw new Error(`the loop knows no flag --${strange.join(', --')}: its flags are --${KNOWN.join(', --')}`);
  const steps = STEPS.filter((name) => flags[name] !== undefined);
  if (steps.length !== 1) throw new Error(`the loop takes one step at a time: --plan (says what it would draw and writes nothing), --go (draws, encodes, proves, and writes the loop, the screenshot and the two records under ${LOOP_FOLDER}/TIER/) or --deliver (copies the two files into deliver/ under their delivery names, each copy proven; the film tier alone). ${steps.length === 0 ? 'None was given' : `Given: --${steps.join(', --')}`}`);
  const [step] = steps;
  if (flags[step] !== true) throw new Error(`--${step} takes no value; ${JSON.stringify(flags[step])} was given`);
  const others = Object.keys(flags).filter((name) => name !== step && !OF_STEP[step].includes(name));
  if (others.length) throw new Error(`--${step} does not take --${others.join(', --')}: its flags are --${OF_STEP[step].join(', --')}`);
  if (step === 'deliver' && flags.tier !== 'film') throw new Error(`--deliver takes the film tier alone (--tier film); ${JSON.stringify(flags.tier ?? null)} was given. A loop of another tier is a working loop and is never delivered`);
  return step;
}

/**
 * The settings of a run of the loop at a tier: the film command's own (filmRunSettings: the size from `formats`, the
 * quality from the film's two keys, the encoder, the file's words, both limits of the proof), read from a copy of the
 * config in which only two things differ: the folder is the loop's (`folder`/TIER) and the step of the proof is 1, so
 * that every frame of the loop is held against its frame as drawn whatever the config's step reads. The config handed
 * in is not changed. Throws in the film command's words where the run is refused.
 */
export function loopSettings({ config, tier, folder = LOOP_FOLDER }) {
  const block = config?.tools?.film;
  if (!isBlock(block)) return filmRunSettings({ config, tier });
  const proof = isBlock(block.proof) ? { proof: { ...block.proof, everyFrames: 1 } } : {};
  return filmRunSettings({ config: { ...config, tools: { ...config.tools, film: { ...block, ...proof, folder } } }, tier });
}

/** The words where a number of seconds is no length of the loop, or null: inside the two bounds of the config and a whole count of frames. */
function secondsFault(seconds, { min, max, fps, at }) {
  if (typeof seconds !== 'number' || !Number.isFinite(seconds)) return `${at} names no number of seconds (${JSON.stringify(seconds ?? null)})`;
  if (seconds < min || seconds > max) return `${at} reads ${seconds} s, and the loop is at least film.loop.minSeconds (${min}) and at most film.loop.maxSeconds (${max}) seconds long`;
  const frames = seconds * fps;
  if (Math.abs(frames - Math.round(frames)) > 1e-9 || Math.round(frames) < 1) return `${at} reads ${seconds} s, which at film.fps (${fps}) is ${frames} frames: the loop holds a whole count of frames`;
  return null;
}

/** The two bounds and the frame rate as the config names them. Throws in words where one is missing. */
function boundsOf(config) {
  const loop = config?.film?.loop; const fps = config?.film?.fps;
  if (!isBlock(loop) || typeof loop.minSeconds !== 'number' || typeof loop.maxSeconds !== 'number' || !(loop.minSeconds > 0) || !(loop.maxSeconds >= loop.minSeconds)) throw new Error('the config names no bounds of the loop: film.loop.minSeconds and film.loop.maxSeconds are two numbers above 0, the first no larger than the second');
  if (!isCount(fps)) throw new Error('the config names no frame rate of the film (film.fps)');
  return { min: loop.minSeconds, max: loop.maxSeconds, fps, key: loop.seconds };
}

/**
 * The length of the loop: { seconds, frames, from, at }. At the film tier the key `film.loop.seconds` alone names it
 * and --seconds is refused; below the film tier --seconds names it where it is given, else the key where it is there,
 * else the run is refused in words (FC-46, point 3). `flag` is --seconds as the flags hold it, or undefined.
 */
export function lengthOf({ config, tier, flag }) {
  const { min, max, fps, key } = boundsOf(config);
  const given = flag === undefined ? undefined : (typeof flag === 'number' ? flag : (typeof flag === 'string' && /^\d+(\.\d+)?$/.test(flag) ? Number(flag) : NaN));
  let seconds; let from; let at;
  if (tier === 'film') {
    if (flag !== undefined) throw new Error(`--seconds is for a run below the film tier alone: at the film tier ${LOOP_SECONDS_AT} of the config names the length and nothing else does`);
    if (key === undefined || key === null) throw new Error(`${LOOP_SECONDS_AT} is not in the config: at the film tier the length of the loop is read there and nowhere else`);
    seconds = key; from = 'the config'; at = LOOP_SECONDS_AT;
  } else if (flag !== undefined) {
    if (Number.isNaN(given)) throw new Error(`--seconds takes a number of seconds; ${JSON.stringify(flag)} was given`);
    seconds = given; from = 'the flag'; at = '--seconds';
  } else {
    if (key === undefined || key === null) throw new Error(`give the length with --seconds: ${LOOP_SECONDS_AT} is not in the config yet, and below the film tier the flag names the length (at least ${min} and at most ${max} seconds, a whole count of frames at ${fps} a second)`);
    seconds = key; from = 'the config'; at = LOOP_SECONDS_AT;
  }
  const fault = secondsFault(seconds, { min, max, fps, at });
  if (fault) throw new Error(fault);
  return { seconds, frames: Math.round(seconds * fps), from, at };
}

/**
 * What is not there yet for a step at the film tier, each in words; [] where nothing. `draw` is what draws the frames
 * (LOOP_DRAW of the command). The quality is asked of the one function the film command asks (qualityFault), so that
 * the loop and the film cannot disagree on it.
 */
export function holesOf({ config, draw }) {
  const holes = [];
  if (typeof draw !== 'function') holes.push('nothing draws the frames of the loop: no drawer is named in LOOP_DRAW of tools/loop.mjs, and none is named for the film tier while the final render is not allowed');
  const quality = config?.tools?.film?.quality;
  if (typeof quality !== 'number') holes.push(`${FILM_QUALITY_AT} is not named (it reads null): the loop of the film tier is encoded with the film's own quality, and nothing is drawn or encoded until the lead names it`);
  else if (qualityFault(FILM_QUALITY_AT, quality)) holes.push(qualityFault(FILM_QUALITY_AT, quality));
  try { lengthOf({ config, tier: 'film' }); } catch (error) { holes.push(error.message); }
  return holes;
}

/** The words a step at the film tier stops with where something is not there yet. */
export function holesWords(step, holes) {
  const count = holes.length === 1 ? 'one thing is' : `${['no', 'one', 'two', 'three'][holes.length] ?? holes.length} things are`;
  return `loop --${step} at the film tier stops here: ${count} not there yet. ${holes.map((hole, i) => `(${i + 1}) ${hole}`).join('; ')}. Nothing was opened, drawn, written or copied.`;
}

/**
 * The delivery names of the two files, from `export.files` of the config and nowhere else (kit/01-BRIEF.md: "Every file
 * is named from `export` in the config."): the loop by export.files.portfolioLoop, the screenshot by
 * export.files.portfolioScreenshot; `<Res>` in a name is the size, written as 3840x2160. Throws and quotes the row
 * where a key is missing or where its name holds a blank other than one `<Res>`, names a folder or has another ending.
 */
export function loopNames({ config, width, height }) {
  const files = config?.export?.files;
  if (!isBlock(files)) throw new Error('the config holds no delivery names (export.files)');
  if (!isCount(width) || !isCount(height)) throw new Error(`the size of the loop is not known (${width} by ${height}): <Res> of a delivery name is the size`);
  const nameOf = (key, ending, what) => {
    const name = files[key];
    if (!isWord(name)) throw new Error(`the config names no file for ${what}: export.files.${key} reads ${JSON.stringify(name ?? null)}`);
    const blanks = name.match(/<[^>]*>/g) ?? [];
    if (blanks.length !== 1 || blanks[0] !== '<Res>' || !name.endsWith(ending) || /[\\/]/.test(name)) throw new Error(`export.files.${key} reads ${JSON.stringify(name)}: the delivery name of ${what} holds one blank, <Res>, names no folder and ends in ${ending}`);
    return { key, pattern: name, name: name.replace('<Res>', `${width}x${height}`) };
  };
  const names = { loop: nameOf('portfolioLoop', '.mp4', 'the portfolio loop'), screenshot: nameOf('portfolioScreenshot', '.png', 'the portfolio screenshot') };
  if (names.loop.name.slice(0, -4) === names.screenshot.name.slice(0, -4)) throw new Error(`the loop and the screenshot would carry one name, ${JSON.stringify(names.loop.name.slice(0, -4))}`);
  return names;
}

/**
 * The centred cuts of the loop, one for each shape of `film.loop.crops` ("4:3", "1:1"): the largest cut of that shape
 * that lies in the frame, in its middle: { shape, width, height, x, y, file }. The picture's form halves the colour
 * across and down, so a cut whose size or whose first pixel is odd cannot be cut exactly: it is refused in words, and
 * so is a shape that gives no whole size. `file` is the working copy's name inside the tier's folder (FC-46, point 5:
 * working copies alone, none delivered).
 */
export function cropsOf({ config, width, height }) {
  const shapes = config?.film?.loop?.crops;
  if (!Array.isArray(shapes)) throw new Error('the config names no shapes to cut the loop to (film.loop.crops is a list such as "4:3", "1:1")');
  if (!isCount(width) || !isCount(height)) throw new Error(`the size of the loop is not known (${width} by ${height})`);
  const seen = new Set();
  return shapes.map((shape) => {
    const m = typeof shape === 'string' ? /^([1-9]\d*):([1-9]\d*)$/.exec(shape) : null;
    if (!m) throw new Error(`film.loop.crops holds ${JSON.stringify(shape)}: a shape is two whole numbers above 0 with a colon between them, as "4:3"`);
    if (seen.has(shape)) throw new Error(`film.loop.crops holds the shape ${shape} twice`);
    seen.add(shape);
    const across = Number(m[1]); const down = Number(m[2]);
    // The frame is wider than the shape: the cut is as high as the frame. Else it is as wide.
    const wide = width * down >= height * across;
    const w = wide ? (height * across) / down : width;
    const h = wide ? height : (width * down) / across;
    const x = (width - w) / 2; const y = (height - h) / 2;
    const odd = [['width', w], ['height', h], ['first pixel across', x], ['first pixel down', y]].filter(([, v]) => !Number.isInteger(v) || v % 2 !== 0);
    if (odd.length) throw new Error(`the shape ${shape} cut from the middle of ${width} by ${height} is ${w} by ${h} from ${x} across and ${y} down: its ${odd.map(([name]) => name).join(' and its ')} ${odd.length === 1 ? 'is' : 'are'} no whole even number, and such a cut is not made exactly; nothing is cut`);
    return { shape, width: w, height: h, x, y, file: `loop.crop-${across}x${down}.mp4` };
  });
}

/**
 * What ffmpeg is started with to cut one working copy from the loop's own file (`from`) into `to`: the cut, then the
 * four tags set on the frame, then the film's one encoder with the settings of the run, the picture alone. The loop's
 * file is in the film's matrix and range already, so no word here changes either.
 */
export function cropArgs({ settings, from, to, crop }) {
  const w = fileArgs(settings.file);
  const { space, primaries, transfer, range } = settings.file.colour;
  return [
    '-v', 'error', '-y', '-i', from, '-an', '-vf', `crop=${crop.width}:${crop.height}:${crop.x}:${crop.y}:exact=1,setparams=colorspace=${space}:color_primaries=${primaries}:color_trc=${transfer}:range=${range}`,
    ...w.codec, '-preset', settings.encoder.preset, '-crf', String(settings.quality), '-x264-params', `aq-mode=${settings.encoder.aqMode}`, '-threads', String(settings.encoder.threads),
    ...w.pixels, ...w.colour, ...w.plain, to,
  ];
}

/** The words where a file's streams are not one picture stream and nothing else, or null. `kinds` is streamKinds of film-run.mjs: [{ kind, codec }]. */
export function streamsFault(kinds) {
  if (!Array.isArray(kinds) || kinds.length === 0) return 'the file holds no stream';
  if (kinds.length === 1 && kinds[0].kind === 'video') return null;
  return `the file holds ${kinds.length} stream(s), ${kinds.map((s) => `${s.kind} (${s.codec})`).join(', ')}: the loop is one picture stream and nothing else, no sound`;
}

/**
 * The source of the loop, by the flag --source alone: `view` (the view boardwalk.look held: the world made anew from
 * the view's preset with the config's seed and no inputs, from the view's tick on) or `walk` (the kept take of the
 * walk, its frames of the view's unit from the first frame given with --from). No source is the tool's own choice:
 * with no flag the run is refused, and a run of one source never becomes a run of the other.
 * For `view`: the first frame is the first frame of the take whose tick is the view's tick or after it (a frame lies
 * on every `clock.tickHz / clock.captureFps`-th tick; `firstTick` says which tick it is, beside the view's own).
 */
export function sourceOf({ flags, config }) {
  const kind = flags?.source;
  if (!SOURCES.includes(kind)) throw new Error(`give the source of the loop with --source: view (the view ${LOOP_VIEW} held) or walk (the kept take of the walk, from the frame given with --from); ${JSON.stringify(kind ?? null)} was given. The tool chooses no source by itself`);
  const view = config?.views?.[LOOP_VIEW];
  if (!isBlock(view) || !isWord(view.unit)) throw new Error(`the config holds no view ${LOOP_VIEW} with its unit: the loop is of that view's unit`);
  const { tickHz, captureFps } = config?.clock ?? {};
  const ticksAFrame = tickHz / captureFps;
  if (!isCount(ticksAFrame)) throw new Error(`clock.captureFps (${String(captureFps)}) does not divide clock.tickHz (${String(tickHz)}) evenly: a frame has no tick`);
  if (kind === 'view') {
    if (flags.from !== undefined) throw new Error('--from is for --source walk alone: with --source view the loop starts at the view\'s own tick');
    const state = view.state;
    if (!isBlock(state) || !isWord(state.preset) || !Number.isInteger(state.tick) || state.tick < 0) throw new Error(`the view ${LOOP_VIEW} names no state to hold (views["${LOOP_VIEW}"].state: a preset and a tick)`);
    if (!Number.isInteger(config.seed) || config.seed < 0) throw new Error('the config names no seed (seed)');
    const firstFrame = Math.ceil(state.tick / ticksAFrame);
    return { kind, view: LOOP_VIEW, unit: view.unit, preset: state.preset, seed: config.seed, tick: state.tick, ticksAFrame, firstFrame, firstTick: firstFrame * ticksAFrame };
  }
  const from = typeof flags.from === 'number' ? flags.from : (typeof flags.from === 'string' && /^\d+$/.test(flags.from) ? Number(flags.from) : NaN);
  if (!Number.isInteger(from) || from < 0) throw new Error(`--source walk takes the first frame with --from, a whole number of 0 or more: which frame of the walk matches the view is named by the lead or the reader, and the tool never chooses it; ${JSON.stringify(flags.from ?? null)} was given`);
  return { kind, view: LOOP_VIEW, unit: view.unit, ticksAFrame, firstFrame: from, firstTick: from * ticksAFrame };
}

/**
 * The take file of the source `view`, as this tool writes it so that the loop's chunk is keyed by a take like every
 * other chunk: the form the walk writes ({ format, take, areas }), with the view's preset, the config's seed, one
 * input at tick 0 that presses nothing, and as many frames as the loop reads (to the frame after its last). `format`
 * is the name the walk gives its take file, handed in by the caller, who reads it from the walk itself.
 */
export function viewTakeFile({ source, frames, format }) {
  if (source?.kind !== 'view') throw new Error('the take of the view is written for --source view alone');
  if (!isWord(format)) throw new Error('the name of the format of the walk\'s take file was not handed in');
  if (!isCount(frames)) throw new Error('the loop holds a whole count of frames');
  return {
    format,
    is: `written by npm run loop: the view ${source.view} held, the world made anew from its preset with the config's seed and no inputs`,
    take: { preset: source.preset, seed: source.seed, inputs: [{ tick: 0 }], frames: source.firstFrame + frames + 1 },
    areas: [{ unit: source.unit, tick: 0 }],
  };
}

/**
 * What stands in the way of the source `walk`, before a frame is drawn: [] where nothing. `read` is the take as read
 * ({ take, entries }); `sum` its count of ticks and sum, `kept` the kept take's ({ ticks, sha256 }: kept-take-core.mjs).
 * Held: the take is the kept one; it holds every frame the loop reads, to the frame after its last; and all of them
 * lie in the view's unit, between its first tick and the first tick of the area after it.
 */
export function walkFaults({ source, frames, read, sum, kept }) {
  const faults = [];
  if (sum?.ticks !== kept?.ticks || sum?.sha256 !== kept?.sha256) faults.push(`the take is not the kept take of the walk (tools/kept-take.json): ${sum?.ticks} ticks with the sum ${sum?.sha256}, and the kept one holds ${kept?.ticks} ticks with the sum ${kept?.sha256}`);
  const last = source.firstFrame + frames;
  const held = read?.take?.frames;
  if (!Number.isInteger(held)) faults.push('the take does not say how many frames it holds');
  else if (last > held - 1) faults.push(`the loop reads frames ${source.firstFrame} to ${last} of the take (its ${frames} frames and the one after), and the take holds ${held} (0 to ${held - 1})`);
  const entries = Array.isArray(read?.entries) ? read.entries : [];
  const at = entries.findIndex((entry) => entry.unit === source.unit);
  if (at < 0) faults.push(`the take never enters the unit ${source.unit}, which the view ${source.view} is of`);
  else {
    const enters = entries[at].tick; const leaves = at + 1 < entries.length ? entries[at + 1].tick : Infinity;
    const firstTick = source.firstFrame * source.ticksAFrame; const lastTick = last * source.ticksAFrame;
    if (firstTick < enters || lastTick >= leaves) faults.push(`frames ${source.firstFrame} to ${last} lie on the ticks ${firstTick} to ${lastTick}, and the walker stands in ${source.unit} from tick ${enters}${Number.isFinite(leaves) ? ` until tick ${leaves}` : ' on'}: the loop is of that unit alone`);
  }
  return faults;
}

/** The made-up cut list of the loop, in the form of cut/CUTLIST.json's `byFrame.shots`: the loop, then the one frame after its last. */
export function loopCutList(frames) {
  if (!isCount(frames)) throw new Error('the loop holds a whole count of frames');
  return { byFrame: { shots: [{ id: LOOP_SHOT, first: 0, last: frames - 1, frames }, { id: AFTER_SHOT, first: frames, last: frames, frames: 1 }] } };
}

/** The take of each of the two shots, as chunkPlan of film-core.mjs takes them: the same file, the loop from `firstFrame`, the frame after from the loop's end. */
export function loopTakes({ file, sha256, firstFrame, frames }) {
  return { [LOOP_SHOT]: { file, sha256, from: firstFrame }, [AFTER_SHOT]: { file, sha256, from: firstFrame + frames } };
}

/**
 * The step from one drawn frame to another, both as R, G, B bytes: `meanAbsolute`, the mean of the differences without
 * their sign over all three channels, of 255; `mean`, the signed mean of each channel, the second less the first; and,
 * where `parts` is given ({ across, down }), `part`, the equal part whose channel lies furthest (film-core.mjs,
 * partDifference). The parts are counted; nothing is drawn on a frame.
 */
export function stepBetween(a, b, { width, height, parts = null }) {
  const whole = frameDifference(b, a);
  return { meanAbsolute: whole.meanAbsolute, mean: whole.mean, ...(parts ? { part: partDifference(b, a, { width, height, across: parts.across, down: parts.down }).worst } : {}) };
}

/**
 * The field `join` of the loop's record. `steps` holds the step from each frame of the loop to the next inside it
 * ([{ from, to, meanAbsolute, mean, part }], stepBetween), and `back` the difference of the frame after the last, as
 * it was drawn, from frame 0 (stepBetween of the two). While no key names a limit the field opens with JOIN_WORDS and
 * holds numbers alone (FC-46, point 4): no word of it is a verdict.
 */
export function joinOf({ frames, steps, back, parts = null }) {
  if (!Array.isArray(steps) || steps.length !== Math.max(0, frames - 1)) throw new Error(`the join is measured over every step inside the loop: ${frames - 1} steps for ${frames} frames, and ${steps?.length ?? 0} were handed in`);
  if (!back || typeof back.meanAbsolute !== 'number') throw new Error('the join is measured by the frame after the last against frame 0, and no such measure was handed in');
  const largest = steps.reduce((most, step) => (most === null || step.meanAbsolute > most.meanAbsolute ? step : most), null);
  const largestPart = parts ? steps.reduce((most, step) => (most === null || Math.abs(step.part.value) > Math.abs(most.part.value) ? step : most), null) : null;
  const sum = steps.reduce((total, step) => total + step.meanAbsolute, 0);
  return {
    is: `${JOIN_WORDS}. The numbers: the frame after the last (frame ${frames}, drawn and never encoded) against frame 0, beside the steps between neighbouring frames inside the loop. All are of 255, read from the frames as drawn`,
    limit: null,
    frameAfterLast: { frame: frames, against: 0, meanAbsolute: back.meanAbsolute, mean: back.mean, ...(parts ? { part: back.part } : {}) },
    inside: {
      steps: steps.length,
      meanOfSteps: steps.length ? sum / steps.length : null,
      largest: largest ? { from: largest.from, to: largest.to, meanAbsolute: largest.meanAbsolute } : null,
      ...(parts ? { largestPart: largestPart ? { from: largestPart.from, to: largestPart.to, ...largestPart.part } : null } : {}),
    },
    ...(parts ? { parts: { across: parts.across, down: parts.down } } : {}),
  };
}

/**
 * The loop's record (loop.json). The fields the lead names (FC-48, point 3) stand first among it: file, commit, sha256,
 * bytes, frames, seconds, and `stream` as ffprobe reads it (width, height, r_frame_rate, nb_read_frames among its
 * words). `file` is the path of the loop under its delivery name.
 */
export function loopRecord({ file, name, bytes, sha256, settings, frames, commit, when, stream, streams, source, take, drawn, proof, chunk, drawer, join, crops, length }) {
  return {
    tool: 'loop', what: 'the portfolio loop', when,
    file, name: { config: `export.files.${name.key}`, pattern: name.pattern, name: name.name },
    commit, dirty: false, sha256, bytes, frames, seconds: frames / settings.fps, rate: settings.fps, width: settings.width, height: settings.height,
    length: { seconds: length.seconds, from: length.from, at: length.at },
    tier: settings.tier, quality: settings.quality, stream, streams,
    source: { ...source, take },
    drawn, proof, chunk,
    context: 'neither call of the drawer ended with a fallen context; the drawer handed to the run is what asks the page, and what it gave back stands under drawer. A context that fell would have left no frame and no record',
    drawer, join, crops,
  };
}

/**
 * The screenshot's record (screenshot.json). The fields the lead names (FC-48, point 3): file, commit, sha256, bytes,
 * width, height. The screenshot is frame 0 of the loop as it was drawn, the same bytes: `ofLoop.frame0Sha256` is this
 * file's own sha256.
 */
export function screenshotRecord({ file, name, bytes, sha256, width, height, pixelSha256, commit, when, tier, loop }) {
  return {
    tool: 'loop', what: 'the portfolio screenshot', when,
    file, name: { config: `export.files.${name.key}`, pattern: name.pattern, name: name.name },
    commit, dirty: false, sha256, bytes, width, height,
    size: 'read from the PNG\'s own header by code', pixelSha256, pixelSha256Of: 'sha256 over the R, G, B bytes of the picture as decoded by code, row by row', allOneValue: false,
    tier, ofLoop: loop,
  };
}

/**
 * What stands in the way of copying a finished loop out, read from its two records and the files as they lie now: []
 * where nothing. `loop` and `screenshot` are the records as read (or null), `files` what lies at each record's `file`
 * ({ loop, screenshot }: { bytes, sha256 } or null), `config` the config as it reads today, `commit` the tree's.
 */
export function deliverFaults({ loop, screenshot, files, config, names, commit }) {
  const faults = [];
  if (!isBlock(loop) || loop.tool !== 'loop' || !isBlock(screenshot) || screenshot.tool !== 'loop') return ['the two records of a finished loop of the film tier do not both lie there: npm run loop -- --go --tier film writes them'];
  if (loop.tier !== 'film' || screenshot.tier !== 'film') faults.push(`the records are of the tier ${JSON.stringify(loop.tier)} and ${JSON.stringify(screenshot.tier)}: the film tier alone is delivered`);
  if (loop.commit !== commit || screenshot.commit !== commit) faults.push(`the loop was drawn at the commit ${loop.commit} and the screenshot at ${screenshot.commit}, and the tree stands at ${commit}: the two are delivered from the commit that drew them`);
  if (loop.dirty !== false || screenshot.dirty !== false) faults.push('a record does not say that the working copy was clean');
  const film = config?.formats?.film;
  if (loop.width !== film?.width || loop.height !== film?.height || screenshot.width !== film?.width || screenshot.height !== film?.height) faults.push(`the loop is ${loop.width}x${loop.height} and the screenshot ${screenshot.width}x${screenshot.height}, and the delivery is at formats.film, ${film?.width}x${film?.height}`);
  if (loop.quality !== config?.tools?.film?.quality) faults.push(`the loop was encoded with the quality ${JSON.stringify(loop.quality)} and ${FILM_QUALITY_AT} reads ${JSON.stringify(config?.tools?.film?.quality ?? null)} today`);
  if (loop.seconds !== config?.film?.loop?.seconds) faults.push(`the loop is ${loop.seconds} s long and ${LOOP_SECONDS_AT} reads ${JSON.stringify(config?.film?.loop?.seconds ?? null)} today`);
  if (loop.name?.name !== names.loop.name || screenshot.name?.name !== names.screenshot.name) faults.push(`the records name ${JSON.stringify(loop.name?.name ?? null)} and ${JSON.stringify(screenshot.name?.name ?? null)}, and export.files names ${JSON.stringify(names.loop.name)} and ${JSON.stringify(names.screenshot.name)} today`);
  for (const [which, record] of [['loop', loop], ['screenshot', screenshot]]) {
    const there = files?.[which];
    if (!there) faults.push(`the ${which}'s file is not there (${record.file})`);
    else if (there.bytes !== record.bytes || there.sha256 !== record.sha256) faults.push(`the ${which}'s file (${record.file}) is not the one its record names: ${there.bytes} bytes with the sha256 ${there.sha256}, and the record holds ${record.bytes} bytes with ${record.sha256}`);
  }
  if (screenshot.ofLoop?.sha256 !== loop.sha256 || screenshot.ofLoop?.frame0Sha256 !== screenshot.sha256 || loop.drawn?.frame0Sha256 !== screenshot.sha256) faults.push('the screenshot is not frame 0 of this loop by the two records: the loop\'s sha256 and the sha256 of its frame 0 as drawn do not both fit');
  return faults;
}
