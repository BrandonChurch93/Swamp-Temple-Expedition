// What `npm run render:local` works out (tools/render-local.mjs). Plain functions on data: nothing here opens a page,
// reads a disk or starts a program.
//
// THE KIT (kit/05-ARCHITECTURE.md, Recording and rendering): "`render:local` runs from a fresh clone on the machine he
// picks, with Chrome and its graphics card: `--test` (one still with its PSNR against the same still drawn here, the
// seconds it took, stop), then `--go` (the whole film, resumable). `README.md` carries the steps for the MacBook Pro.
// Sound is added at the join, and the mixed soundtrack and his music file are in the private sound repo: before `--go` it
// is cloned at `audio/private/` on that machine, and `README.md` gives the step. The render files are deleted afterwards
// [HOUSE-RULES 9]."
//
// THE LEAD'S RULING (Dec 14, 2026, FC-2, point 3), each held below where it is named:
// - Sound stays out of every key that decides whether a frame is drawn again or a chunk is encoded again: the chunks
//   are the film's own (film-core's chunkPlan and keyParts, which hold no sound), and sound enters at the join alone.
// - The test step: the still is named by flags (a take and a frame); with none it is the heavy test scene's frame as
//   `npm run budget` draws it, at formats.film and tiers.film. The reference comes by a flag naming a file; with none the
//   step refuses at once, before anything is drawn. PSNR on drawn pixels only, never on an encoded file. It prints the
//   PSNR, the seconds and the machine, prints work.sharePsnrDb beside the PSNR marked as not a bound of this test, and
//   judges nothing.
// - Both steps refuse a software renderer by the page's own words (tools/lib/local-browser.mjs, softwareWords).
// - The go step: the space is a flag in GB that must be given; the code holds no number of its own for it. It reads the
//   machine's free disk as well and refuses where the reckoned sum passes that less work.freeDiskGb. On today's tree it
//   stops in words naming what is not there yet (holesOf).
// - The clean step removes only paths the run itself wrote into a list of its own as it made them, all inside the one
//   folder of its own under out/work/, and prints each (cleanPlan).
// - Built and tested only. No builder runs it on the film.
import { posix } from 'node:path';
import { FILM_QUALITY_AT, qualityFault } from './film-command.mjs';

const isCount = (n) => Number.isInteger(n) && n > 0;
const isWord = (s) => typeof s === 'string' && s.trim() !== '';
const isBlock = (o) => o !== null && typeof o === 'object' && !Array.isArray(o);

/** The one folder of render:local, under out/work/. */
export const LOCAL_FOLDER = 'out/work/render-local';
/** The list the run writes of the paths it makes, as it makes them: one row a path, `file <path>` or `folder <path>`, each inside the folder. */
export const LIST_NAME = 'written.list';
/** What the clean step never removes, though it lies in the folder: the film, and the records of what was measured. They are never written into the list. */
export const KEPT = Object.freeze(['film.mp4', 'film.json', 'render-local.json', 'test.json', 'render-local.log']);
/** The With Prompt cut in the folder: its film and its record, beside the body's (film.mp4 and film.json, which is the Without Prompt cut: cut/CUTLIST.json, `what`). */
export const WITH_PROMPT = Object.freeze({ film: 'with-prompt.mp4', record: 'with-prompt.json' });
/** The folder of the films for Brandon (kit/05-ARCHITECTURE.md, the tree: "deliver/ files for Brandon; large films ignored by git"; the config names it among tools.keep.folders and nowhere as a key of its own). */
export const DELIVER_FOLDER = 'deliver';
/** The record of the copies under deliver/, written by the deliver step. */
export const DELIVER_RECORD = 'deliver.json';
/** What stays beside KEPT, as surely: the With Prompt cut and its record, the record of the copies, and the reference still with its record where they lie here. Never written into the list, never removed by the clean step. */
export const KEPT_TOO = Object.freeze([WITH_PROMPT.film, WITH_PROMPT.record, DELIVER_RECORD, 'reference', 'reference/reference.png', 'reference/reference.json']);
/** The joined films the folder keeps: removed only by --clean-films, and only where their copies under deliver/ stand proven. */
export const KEPT_FILMS = Object.freeze(['film.mp4', WITH_PROMPT.film]);
/** The frame of the heavy test scene `npm run budget` measures where none is named (tools/budget.mjs: `flags.frame ?? 45`). */
export const BUDGET_FRAME = 45;
/** A drawn frame as a file in a chunk's folder of frames. */
export const FRAME_NAME = /^frame-\d{6}\.png$/;
/** Said beside the PSNR of the test step. */
export const sharePsnrWords = (db) => `work.sharePsnrDb of the config reads ${db} dB. It stands beside the PSNR to be read with it; it is not a bound of this test, and this test judges nothing.`;

const KNOWN = ['test', 'go', 'clean', 'deliver', 'clean-films', 'reference', 'take', 'frame', 'chrome', 'space', 'takes', 'sound', 'from', 'to'];
const OF_STEP = { test: ['reference', 'take', 'frame', 'chrome'], go: ['space', 'takes', 'sound', 'from', 'to', 'chrome'], clean: [], deliver: [], 'clean-films': [] };
const STEPS = Object.keys(OF_STEP);

/** The step of a run: exactly one of --test, --go, --clean, --deliver, --clean-films, with the flags of that step alone. Throws in words. */
export function stepOf(flags) {
  const strange = Object.keys(flags ?? {}).filter((name) => !KNOWN.includes(name));
  if (strange.length) throw new Error(`render:local knows no flag --${strange.join(', --')}: its flags are --${KNOWN.join(', --')}`);
  const steps = STEPS.filter((name) => flags[name] !== undefined);
  if (steps.length !== 1) throw new Error(`render:local takes one step at a time: --test (one still, its PSNR against the reference, the seconds; then it stops), --go (the film in its two cuts, resumable), --clean (removes the render files the run wrote), --deliver (copies the two cuts into deliver/ under their delivery names, each copy proven) or --clean-films (removes the kept joined films, only where their copies under deliver/ stand proven). ${steps.length === 0 ? 'None was given' : `Given: --${steps.join(', --')}`}`);
  const [step] = steps;
  if (flags[step] !== true) throw new Error(`--${step} takes no value; ${JSON.stringify(flags[step])} was given`);
  const others = Object.keys(flags).filter((name) => name !== step && !OF_STEP[step].includes(name));
  if (others.length) throw new Error(`--${step} does not take --${others.join(', --')}${OF_STEP[step].length ? `: its flags are --${OF_STEP[step].join(', --')}` : ': it takes no flag'}`);
  return step;
}

/**
 * What is not there yet for the go step, each in words. `draw` is what draws a shot's frames (LOCAL_DRAW of the
 * command); `sound` is true where the run joins the sound (the whole film; a short range carries none).
 */
export function holesOf({ config, draw, sound = true }) {
  const holes = [];
  if (typeof draw !== 'function') holes.push('nothing draws the frames of a shot yet: the film of the page is not built (src/film/), so there is no drawer to name in LOCAL_DRAW of tools/render-local.mjs');
  const quality = config?.tools?.film?.quality;
  if (typeof quality !== 'number') holes.push('tools.film.quality is not named (it reads null): no chunk of the film tier is drawn or encoded until the lead names it');
  // A number that is no quality is a hole as well, in the words the run itself is refused with, letter for letter: the
  // list asks the function the run asks (film-command's qualityFault), so that a list that names nothing and a run that
  // refuses cannot disagree (the lead's ruling FC-43 of Dec 14, 2026, point 3).
  else if (qualityFault(FILM_QUALITY_AT, quality)) holes.push(qualityFault(FILM_QUALITY_AT, quality));
  if (sound && (!isWord(config?.tools?.film?.sound?.encoder) || !isWord(config?.tools?.film?.sound?.bitrate))) holes.push('tools.film.sound.encoder and tools.film.sound.bitrate are not named (they read null): the sound is added at the join, and a join with sound is refused until the lead names them');
  return holes;
}

/** The words the go step stops with where something is not there yet. */
export function holesWords(holes) {
  const count = holes.length === 1 ? 'one thing is' : `${['no', 'one', 'two', 'three'][holes.length] ?? holes.length} things are`;
  return `render:local --go stops here: ${count} not there yet. ${holes.map((hole, i) => `(${i + 1}) ${hole}`).join('; ')}. Nothing was opened, drawn or written.`;
}

/** The space the render may fill, in GB (1 GB is 1,000,000,000 bytes, as the free disk is read in this tree). It must be given: the code holds no number of its own for it. */
export function spaceOf(flag) {
  const gb = typeof flag === 'string' || typeof flag === 'number' ? Number(flag) : NaN;
  if (flag === undefined || flag === true || !Number.isFinite(gb) || !(gb > 0)) throw new Error('give the space this render may fill on this machine with --space <GB>, as in --space 150: the code holds no number of its own for it, and the one who runs the render names it');
  return gb;
}

/**
 * The PSNR of one drawn still against another, on drawn pixels: R, G and B of every pixel, of 255 (the alpha is not
 * counted). `drawn` and `reference` are pictures as decoded: { width, height, channels, data }. Two stills that are the
 * same in every pixel have no PSNR: `same` is true and `psnrDb` null. Throws where the sizes differ.
 */
export function psnrOfStills({ drawn, reference }) {
  for (const [name, p] of [['the still drawn here', drawn], ['the reference', reference]]) if (!p || !isCount(p.width) || !isCount(p.height) || ![3, 4].includes(p.channels) || p.data?.length !== p.width * p.height * p.channels) throw new Error(`${name} is no picture of drawn pixels (a width, a height, 3 or 4 channels and their bytes)`);
  if (drawn.width !== reference.width || drawn.height !== reference.height) throw new Error(`the reference is ${reference.width} by ${reference.height} and the still drawn here is ${drawn.width} by ${drawn.height}: the PSNR is of the same still at the same size, and nothing is scaled`);
  const pixels = drawn.width * drawn.height;
  const sums = [0, 0, 0]; let differing = 0; let most = 0;
  for (let p = 0; p < pixels; p += 1) {
    let any = false;
    for (let c = 0; c < 3; c += 1) {
      const d = drawn.data[p * drawn.channels + c] - reference.data[p * reference.channels + c];
      if (d !== 0) { sums[c] += d * d; any = true; if (Math.abs(d) > most) most = Math.abs(d); }
    }
    if (any) differing += 1;
  }
  const mse = (sums[0] + sums[1] + sums[2]) / (pixels * 3);
  const db = (m) => (m === 0 ? null : 10 * Math.log10((255 * 255) / m));
  return {
    of: 'drawn pixels: R, G and B of every pixel of the still drawn here against the same pixel of the reference, of 255; no encoded file is read',
    width: drawn.width, height: drawn.height, pixels, same: mse === 0, psnrDb: db(mse), meanSquare: mse,
    byChannel: { R: db(sums[0] / pixels), G: db(sums[1] / pixels), B: db(sums[2] / pixels) },
    pixelsThatDiffer: differing, largestDifference: most,
  };
}

/**
 * The shots of a run. With `from` and `to` (two shot ids, both given, in the order of the cut list) the run is a short
 * range: those shots and the ones between, their frames counted anew from 0 so that they join as a film of their own.
 * With neither it is the whole film. Throws and names the id that is no shot.
 */
export function rangeOf({ shots, from, to }) {
  if (from === undefined && to === undefined) return { whole: true, shots, cutList: { byFrame: { shots } } };
  if (!isWord(from) || !isWord(to)) throw new Error('a short range is named by its first and its last shot, both: --from <shot id> --to <shot id>');
  const first = shots.findIndex((shot) => shot.id === from); const last = shots.findIndex((shot) => shot.id === to);
  const none = [first < 0 ? from : null, last < 0 ? to : null].filter(Boolean);
  if (none.length) throw new Error(`${none.join(' and ')} ${none.length === 1 ? 'is no shot' : 'are no shots'} of the cut list`);
  if (last < first) throw new Error(`--to names ${to}, which stands before ${from} in the cut list`);
  const base = shots[first].first;
  const picked = shots.slice(first, last + 1).map((shot) => ({ ...shot, first: shot.first - base, last: shot.last - base }));
  return { whole: first === 0 && last === shots.length - 1, shots: picked, cutList: { byFrame: { shots: picked } }, from, to };
}

/** The most bytes a drawn frame can take as a file: its pixels not compressed at all (four bytes a pixel and one a row), and a thousandth and a kilobyte for the file's own wrapping. No measured number stands in it. */
export const frameBytesAtMost = ({ width, height }) => Math.ceil((width * 4 + 1) * height * 1.001) + 1024;

/**
 * The reckoned sum of what a run fills on the disk at its fullest, in bytes, from what is known when it is asked:
 * - frames: the drawn frames that lie on the disk at once. A chunk's frames are deleted once it is encoded, so these are
 *   the frames of the largest chunks still to draw, one for each lane, each frame at frameBytesAtMost.
 * - chunks: every chunk of the run, encoded. Known only from chunks that stand: their bytes a frame, taken for every
 *   frame of the run. Where none stands yet it is not reckoned, and `encodedKnown` is false: no number is made up for it.
 * - film: the joined film, the chunks once more (the picture is copied), and the sound's file at its own bytes.
 * `chunks` are the chunks of the run ({ frames, reused }); `measured` what stands of this run or of a short range at
 * the same settings ({ frames, bytes } each). `films` is the count of joined films the run makes of its chunks: 1, or 2
 * where the With Prompt cut is joined beside the body.
 */
export function reckon({ chunks, settings, measured = [], soundBytes = 0, films = 1 }) {
  const frames = chunks.reduce((sum, chunk) => sum + chunk.frames, 0);
  const toDraw = chunks.filter((chunk) => !chunk.reused).map((chunk) => chunk.frames).sort((a, b) => b - a);
  const framesAtOnce = toDraw.slice(0, settings.processes).reduce((sum, n) => sum + n, 0);
  const frameBytes = frameBytesAtMost(settings);
  const stood = measured.filter((m) => isCount(m?.frames) && isCount(m?.bytes));
  const behind = stood.reduce((sum, m) => sum + m.frames, 0);
  const bytesAFrame = behind ? stood.reduce((sum, m) => sum + m.bytes, 0) / behind : null;
  const chunkBytes = bytesAFrame === null ? null : Math.ceil(bytesAFrame * frames);
  const filmBytes = chunkBytes === null ? null : chunkBytes + soundBytes;
  return {
    frames, framesAtOnce, frameBytesAtMost: frameBytes, framesBytes: framesAtOnce * frameBytes,
    encodedKnown: bytesAFrame !== null, encodedBytesAFrame: bytesAFrame, encodedFrom: { chunks: stood.length, frames: behind },
    chunkBytes, filmBytes, films, sumBytes: framesAtOnce * frameBytes + (chunkBytes ?? 0) + (filmBytes ?? 0) * films,
    words: bytesAFrame === null
      ? 'The sum holds the drawn frames alone: no chunk stands yet, so the bytes of the encoded chunks and of the joined film are not known and no number is made up for them. They are reckoned anew before every chunk from the chunks that stand.'
      : `The sum holds the drawn frames, every chunk and the joined film${films === 2 ? ' in its two cuts (each cut reckoned at every chunk and the sound, the opening too: the Without Prompt cut is no larger)' : ''}: the encoded bytes are reckoned from the ${stood.length} chunk(s) that stand, ${behind} frames, at their own bytes a frame.`,
  };
}

const gb = (bytes) => (bytes / 1e9).toFixed(2);

/**
 * Null where the reckoned sum has room; else the words of the refusal. `spaceGb` is what --space gave; `freeGb` the
 * machine's free disk now; `keepFreeGb` work.freeDiskGb, which stays free; `standingBytes` what of the sum lies on the
 * disk already (the chunks that stand, the film where it stands). The sum whole is held to the space; what of it is
 * still to be written is held to the free disk less work.freeDiskGb. A free disk that cannot be read is no room.
 */
export function spaceFault({ reckoned, spaceGb, freeGb, keepFreeGb, standingBytes = 0 }) {
  if (typeof keepFreeGb !== 'number' || !(keepFreeGb > 0)) return 'the config holds no free disk that a render leaves (work.freeDiskGb)';
  if (reckoned.sumBytes > spaceGb * 1e9) return `the render is reckoned to fill ${gb(reckoned.sumBytes)} GB at its fullest, and --space gives it ${spaceGb} GB: nothing more is drawn. ${reckoned.words}`;
  if (typeof freeGb !== 'number' || !Number.isFinite(freeGb)) return 'the free disk of this machine could not be read: nothing is drawn';
  const still = Math.max(0, reckoned.sumBytes - standingBytes);
  if (still > (freeGb - keepFreeGb) * 1e9) return `the render is reckoned to write ${gb(still)} GB more, and this machine has ${freeGb.toFixed(1)} GB free, of which ${keepFreeGb} GB stay free (work.freeDiskGb): nothing more is drawn. ${reckoned.words}`;
  return null;
}

/** The rows of the list, as { kind, path }: `file <path>` or `folder <path>`; each path once, in the order written. A row of another form is kept as it stands, so that the clean step can name it. */
export function listRows(text) {
  const seen = new Set(); const rows = [];
  for (const line of String(text ?? '').split('\n')) {
    if (line.trim() === '' || seen.has(line)) continue;
    seen.add(line);
    const at = line.indexOf(' ');
    rows.push(at < 0 ? { kind: null, path: line } : { kind: line.slice(0, at), path: line.slice(at + 1) });
  }
  return rows;
}

/** One row of the list, as the run writes it. Throws where the path could not be removed later: a row is written only for a path inside the folder. */
export function listRow(kind, path) {
  const why = pathFault(path);
  if (!['file', 'folder'].includes(kind) || why) throw new Error(`no row is written into the list for ${JSON.stringify(path)}: ${why ?? `${JSON.stringify(kind)} is no kind of row`}`);
  return `${kind} ${path}`;
}

/** Null where a path of the list lies inside the folder and may be removed; else why not. Read on the path's own letters: the disk is asked by the command. */
export function pathFault(path) {
  if (!isWord(path)) return 'it names no path';
  if (path.includes('\\') || path.includes('\0')) return 'it holds a letter no path of the run holds';
  if (posix.isAbsolute(path) || /^[A-Za-z]:/.test(path)) return 'it is a whole path, not one inside the folder';
  const parts = path.split('/');
  if (parts.some((part) => part === '' || part === '.' || part === '..')) return 'it steps out of the folder, or is not written plainly';
  if (KEPT.includes(path)) return 'it is the film or a record of what was measured, which the clean step never removes';
  if (KEPT_TOO.includes(path) || path.startsWith('reference/')) return 'it is a joined film, a record or the reference still, which the clean step never removes';
  if (path === LIST_NAME) return 'it is the list itself, which goes last and by itself';
  return null;
}

/**
 * What the clean step does with the rows of the list: the files it removes, the folders it then removes where they are
 * left empty (the deepest first; of a folder of frames, the frames in it go first), and the rows it refuses, each with
 * its reason. Nothing that is not a row of the list is ever in `files` or `folders`.
 */
export function cleanPlan({ rows }) {
  const files = []; const folders = []; const refused = [];
  for (const row of rows) {
    const why = row.kind !== 'file' && row.kind !== 'folder' ? 'the row is no row of the list (file <path> or folder <path>)' : pathFault(row.path);
    if (why) refused.push({ row: row.kind ? `${row.kind} ${row.path}` : row.path, why });
    else (row.kind === 'file' ? files : folders).push(row.path);
  }
  folders.sort((a, b) => b.split('/').length - a.split('/').length || a.localeCompare(b));
  return { files, folders, refused };
}

/** Null where a folder may be render:local's own: under out/work/, written plainly, and never the folder of the deploy or one inside it. Else why not. */
export function folderFault(folder) {
  if (!isWord(folder) || !folder.startsWith('out/work/') || folder.split('/').some((part) => part === '..' || part === '.' || part === '') || folder.split('/').length < 3) return 'render:local writes into a folder of its own under out/work/, and removes nothing anywhere else';
  if (folder === 'out/work/deploy' || folder.startsWith('out/work/deploy/')) return 'out/work/deploy is the deploy\'s folder: render:local neither writes there nor removes anything there';
  return null;
}

/** The settings of a local run: the film's own at the film tier, in render:local's folder, in one lane (one Chrome with one page draws one frame at a time). */
export function localSettings({ settings, folder }) {
  if (!isBlock(settings)) throw new Error('the settings of the film were not handed in');
  const why = folderFault(folder);
  if (why) throw new Error(why);
  return { ...settings, folder, processes: 1 };
}

// ---------------------------------------------------------------------------------------------------------------------
// The two cuts, the copies under deliver/ and the kept films (the lead's rulings of Dec 14, 2026, 3:00 PM MT):
// - Every frame is drawn once and encoded once. The With Prompt cut is the prompt opening and then the body; the Without
//   Prompt cut is the same film without the opening, joined from the same chunks, never drawn or encoded again. The
//   opening ends on a chunk's edge: it is a chunk of its own. Each cut gets its sound at the join; the body's sound is
//   the same in both, and it starts on frame 0 of the body (kit/01-BRIEF.md: "the music starts on frame 0 of the body
//   and the prompt opening carries none").
// - The copy into deliver/ is a step of its own after the join: both cuts under the delivery names of the config, each
//   copy proven by length and sha256 against its source. The tool never removes anything under deliver/.
// - The kept joined films are removed only by a flag of their own, and only where those copies stand proven.

/** What film.promptText reads until Brandon's text is in (film.promptNote of the config: "his text is in when promptText no longer reads \"asked at the rough cut\": that is the test a program runs"). */
export const PROMPT_NOT_GIVEN = 'asked at the rough cut';

/**
 * The prompt opening as the cut list names it (cut/CUTLIST.json: "the prompt opening is an entry of its own, outside the
 * body"), or null where the cut list names none. `draw` is what draws its frames (LOCAL_OPENING_DRAW of the command).
 * `ready` is true where it can be drawn; else `waits` says, each in words, what it waits for. Throws where the entry
 * cannot be read at all: no id a file can carry, an id a shot of the body carries, or a cut that film.cuts does not name.
 */
export function openingOf({ cutList, config, draw, shots = [] }) {
  const named = cutList?.promptOpening ?? null; const made = cutList?.byFrame?.promptOpening ?? null;
  if (named === null && made === null) return null;
  if (typeof named?.id !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(named.id)) throw new Error(`the prompt opening of the cut list has no id a file can carry (promptOpening.id reads ${JSON.stringify(named?.id)})`);
  if (shots.some((shot) => shot.id === named.id)) throw new Error(`the prompt opening and a shot of the body carry the same id, ${named.id}: each is a chunk of its own, named by its id`);
  const cuts = cutsOf({ config, withPrompt: named.cut });
  const frames = isCount(made?.frames) ? made.frames : null;
  const text = config?.film?.promptText;
  const waits = [];
  if (frames === null) waits.push(`the cut list gives the prompt opening no count of frames (byFrame.promptOpening.frames reads ${JSON.stringify(made?.frames ?? null)}): npm run cut -- --keep writes it once the opening is timed`);
  if (!isWord(text) || text === PROMPT_NOT_GIVEN) waits.push(`film.promptText reads ${JSON.stringify(text ?? null)}: the text of the opening is Brandon's, and it is not in yet`);
  if (typeof draw !== 'function') waits.push('nothing draws the frames of the prompt opening yet: there is no drawer to name in LOCAL_OPENING_DRAW of tools/render-local.mjs');
  // kit/01-BRIEF.md: "The prompt opening is at most `film.maxSeconds` minus `film.bodySeconds` seconds long."
  const fps = config?.film?.fps; const most = config?.film?.maxSeconds - config?.film?.bodySeconds;
  if (frames !== null && isCount(fps) && Number.isFinite(most) && frames > most * fps) throw new Error(`the prompt opening holds ${frames} frames, ${frames / fps} seconds at ${fps} frames a second, and it is at most film.maxSeconds less film.bodySeconds, ${most} seconds, long: the With Prompt cut is not joined`);
  return { id: named.id, cuts, frames, text: waits.length ? null : text, ready: waits.length === 0, waits };
}

/** The two cuts by name, from film.cuts: the one the cut list gives the opening to, and the other, which is the body alone. Throws where film.cuts does not hold exactly those two. */
export function cutsOf({ config, withPrompt }) {
  const cuts = config?.film?.cuts;
  if (!Array.isArray(cuts) || cuts.length !== 2 || !cuts.every(isWord) || cuts[0] === cuts[1]) throw new Error(`film.cuts of the config does not name two cuts (it reads ${JSON.stringify(cuts ?? null)}): the film is delivered in two, one with the prompt opening and one without`);
  if (!cuts.includes(withPrompt)) throw new Error(`the cut list gives the prompt opening to the cut ${JSON.stringify(withPrompt ?? null)}, and film.cuts names ${cuts.map((c) => JSON.stringify(c)).join(' and ')}: the cut with the opening must be one of the two`);
  return { withPrompt, withoutPrompt: cuts.find((cut) => cut !== withPrompt) };
}

/** What the With Prompt cut waits for, in the words the go step says and writes. */
export const waitsWords = (opening) => `The ${opening.cuts.withPrompt} cut is NOT made: ${opening.waits.map((wait, i) => `(${i + 1}) ${wait}`).join('; ')}. The body, which is the ${opening.cuts.withoutPrompt} cut, does not wait for it: every chunk of it that stands is kept, and a later run draws the opening alone and joins the ${opening.cuts.withPrompt} cut from the same chunks.`;

/** The chunks of the With Prompt cut in the order of the film: the opening from frame 0, then the body's own chunks, each moved on by the opening's frames. The files are the same files: nothing is drawn or encoded for it. */
export function withPromptPlan({ opening, body }) {
  return [{ ...opening, index: 0, first: 0, last: opening.frames - 1 }, ...body.map((chunk, i) => ({ ...chunk, index: i + 1, first: chunk.first + opening.frames, last: chunk.last + opening.frames }))];
}

/**
 * How far the body's sound is moved on in the With Prompt cut, in samples of the sound's own rate: the opening's frames
 * at the film's frames a second. The opening carries silence. Throws where that is no whole count of samples: the body's
 * sound starts on frame 0 of the body exactly, or the join is refused.
 */
export function soundDelaySamples({ frames, fps, rate }) {
  if (!isCount(frames) || !isCount(fps) || !isCount(rate)) throw new Error(`the delay of the body's sound is not reckoned: ${frames} frames of the opening, ${fps} frames a second, ${rate} samples a second`);
  const samples = (frames * rate) / fps;
  if (!Number.isInteger(samples)) throw new Error(`${frames} frames at ${fps} frames a second are ${samples} samples of a sound at ${rate} a second, no whole count: the body's sound would not start on frame 0 of the body exactly, and the With Prompt cut is not joined`);
  return samples;
}

/** The join's own arguments with the sound moved on by `samples` of silence before it (ffmpeg's adelay, counted in samples). The picture is copied as ever. */
export function delayedSoundArgs(args, samples) {
  const at = args.indexOf('-c:a');
  if (at < 0) throw new Error('the join carries no sound to move on');
  if (!Number.isInteger(samples) || samples < 0) throw new Error(`the sound is moved on by a whole count of samples, 0 or more (${samples} was given)`);
  return [...args.slice(0, at), '-af', `adelay=delays=${samples}S:all=1`, ...args.slice(at)];
}

/** True where the record of a joined film names the very chunks of a plan, by id and key, in order, at the same commit: the film's picture is the plan's, whatever its sound. */
export function samePicture({ record, plan, commit }) {
  return isBlock(record) && record.commit === commit && Array.isArray(record.chunks) && record.chunks.length === plan.length && plan.every((chunk, i) => record.chunks[i]?.id === chunk.id && record.chunks[i]?.key === chunk.key);
}

/**
 * The delivery names of the two cuts, from `export.files` of the config and nowhere else (kit/01-BRIEF.md: "Every file
 * is named from `export` in the config."; export.note: "withPrompt and withoutPrompt are fixed by house rule 13"). The
 * cut with the opening is named by export.files.withPrompt, the other by export.files.withoutPrompt; `<Res>` in a name
 * is the size, written as 3840x2160 (export.note). Throws and quotes the row where a key is missing, where its name
 * does not hold the cut's own name as film.cuts writes it, or where it holds a blank other than one `<Res>`.
 */
export function deliveryNames({ config, cuts, width, height }) {
  const files = config?.export?.files;
  if (!isBlock(files)) throw new Error('the config holds no delivery names (export.files)');
  if (!isCount(width) || !isCount(height)) throw new Error(`the size of the film is not known (${width} by ${height}): <Res> of the delivery name is the size`);
  const nameOf = (key, cut) => {
    const name = files[key];
    if (!isWord(name)) throw new Error(`the config names no file for the ${cut} cut: export.files.${key} reads ${JSON.stringify(name ?? null)}`);
    if (!name.includes(` - ${cut} - `)) throw new Error(`export.files.${key} reads ${JSON.stringify(name)}, and the cut is named ${JSON.stringify(cut)} (film.cuts; the cut list gives the prompt opening to ${JSON.stringify(cuts.withPrompt)}): the name does not hold the cut's own name, and which row is right is not the code's to say`);
    const blanks = name.match(/<[^>]*>/g) ?? [];
    if (blanks.length !== 1 || blanks[0] !== '<Res>' || !name.endsWith('.mp4') || /[\\/]/.test(name)) throw new Error(`export.files.${key} reads ${JSON.stringify(name)}: the delivery name of a cut holds one blank, <Res>, names no folder and ends in .mp4`);
    return { key, pattern: name, name: name.replace('<Res>', `${width}x${height}`) };
  };
  const names = { withPrompt: nameOf('withPrompt', cuts.withPrompt), withoutPrompt: nameOf('withoutPrompt', cuts.withoutPrompt) };
  if (names.withPrompt.name === names.withoutPrompt.name) throw new Error(`the two cuts would carry one name, ${JSON.stringify(names.withPrompt.name)}`);
  return names;
}

/** Null where a copy is its source, by length and sha256; else the words, naming both. `source` and `copy` are { bytes, sha256 } as read from the disk now. */
export function copyFault({ source, copy }) {
  if (!copy) return 'no copy lies there';
  if (copy.bytes !== source.bytes) return `the copy is ${copy.bytes} bytes long and its source ${source.bytes}`;
  if (copy.sha256 !== source.sha256) return `the sha256 of the copy is ${copy.sha256} and its source's ${source.sha256}`;
  return null;
}

// ---------------------------------------------------------------------------------------------------------------------
// The reference still and its record (the lead's ruling of Dec 14, 2026, 3:00 PM MT): `npm run render:reference` draws
// the still exactly as the test step draws it and writes the PNG with a record beside it. The two travel together with
// the hand-off; neither is committed. The test step refuses a reference whose record is missing, whose sha256 is not the
// record's, or whose commit is not the tree's.

/** Where the reference still and its record lie inside render:local's folder, on the machine that wrote them and on the machine that tests against them. */
export const REFERENCE = Object.freeze({ folder: 'reference', still: 'reference/reference.png', record: 'reference/reference.json' });
/** What the record of a reference says it is. */
export const REFERENCE_KIND = 'render-reference/1';
/** Said in the record of a reference that was drawn in software. */
export const SOFTWARE_REFERENCE_WORDS = 'This still was drawn in software. npm run render:reference is the one step that may draw in software, because the cloud has no graphics card (the lead\'s ruling, Dec 14, 2026); every other step that draws for render:local refuses a software renderer.';
/** Said in the record of a reference that the page says was not drawn in software. */
export const CARD_REFERENCE_WORDS = 'By the page\'s own words this still was not drawn in software.';

/** The record of a reference lies beside it under the same name, ending .json where the still ends .png. */
export function referenceRecordPath(still) {
  return /\.png$/i.test(still) ? still.replace(/\.png$/i, '.json') : `${still}.json`;
}

/**
 * The record written beside a reference still: the one form of it, made here and nowhere else. `still` is which still
 * was drawn ({ of, frame, format, tier, width, height, take }; `take` is null for the heavy test scene, else the take
 * of the walk by { file, bytes, sha256, frames }); `png` the file as written ({ file, bytes, sha256, pixelSha256 });
 * `graphics` the page's own words of what drew; `software` softwareWords of them (null where a graphics card drew).
 * Throws where a part is missing: a record that says less is not written.
 */
export function referenceRecord({ commit, still, png, graphics, software, machine = null, browser = null, when = null, seconds = null, drawn = null }) {
  if (typeof commit !== 'string' || !/^[0-9a-f]{40}$/.test(commit)) throw new Error('the record of a reference names the commit the still was drawn from, whole: 40 characters');
  if (!isBlock(still) || !isWord(still.format) || !isWord(still.tier) || !Number.isInteger(still.frame) || still.frame < 0 || !isCount(still.width) || !isCount(still.height)) throw new Error('the record of a reference names the still: its format, its tier, its frame and its size');
  if (still.take !== null && still.take !== undefined && !/^[0-9a-f]{64}$/.test(still.take.sha256 ?? '')) throw new Error('the record of a reference names the take of the walk by its sha256, and by its length where the file was read');
  if (!isBlock(png) || !isCount(png.bytes) || !/^[0-9a-f]{64}$/.test(png.sha256 ?? '')) throw new Error('the record of a reference names the PNG by its length and its sha256');
  if (!isWord(graphics?.renderer)) throw new Error('the record of a reference holds the page\'s own words on its renderer, and the page gave none');
  const take = still.take ? { file: still.take.file ?? null, bytes: still.take.bytes ?? null, sha256: still.take.sha256, frames: still.take.frames ?? null } : null;
  return {
    kind: REFERENCE_KIND,
    what: 'npm run render:reference: the reference still of npm run render:local -- --test, drawn by the same calls as that step draws its own. The still and this record travel together with the hand-off; neither is committed.',
    commit,
    still: still.of ?? null, format: still.format, tier: still.tier, frame: still.frame, width: still.width, height: still.height, take,
    png: { file: png.file ?? null, bytes: png.bytes, sha256: png.sha256, pixelSha256: png.pixelSha256 ?? null },
    renderer: { renderer: graphics.renderer, vendor: graphics.vendor ?? null, version: graphics.version ?? null, of: 'the page\'s own words of what drew' },
    software: { drawnInSoftware: software !== null && software !== undefined, pageWords: software ?? null, words: software ? SOFTWARE_REFERENCE_WORDS : CARD_REFERENCE_WORDS },
    seconds, drawn, machine, browser, when,
  };
}

/**
 * Null where a reference may be tested against; else the words of the refusal, naming both sides. `record` is the
 * record as read from beside the still (null where none lies there or it cannot be read); `bytes` and `sha256` are the
 * still's own, read now; `commit` is the tree's; `still` is what the test step is about to draw ({ format, tier, frame,
 * width, height, take }, `take` null or { sha256, bytes }).
 */
export function referenceFault({ record, recordPath, bytes, sha256, commit, still }) {
  if (!isBlock(record)) return `the reference has no record beside it (${recordPath} is not there, or is not read): a reference is tested against only with the record npm run render:reference wrote for it, and the two travel together`;
  if (record.kind !== REFERENCE_KIND) return `the record beside the reference (${recordPath}) says it is ${JSON.stringify(record.kind ?? null)}, not ${JSON.stringify(REFERENCE_KIND)}: it is no record of npm run render:reference`;
  if (record.png?.sha256 !== sha256) return `the reference is not the still its record names: the sha256 of the file is ${sha256} and the record's is ${record.png?.sha256 ?? '(none)'}`;
  if (record.png?.bytes !== bytes) return `the reference is not the still its record names: the file is ${bytes} bytes long and the record names ${record.png?.bytes ?? '(none)'}`;
  if (record.commit !== commit) return `the reference was drawn from another commit: its record names ${record.commit ?? '(none)'} and the tree here is at ${commit ?? '(no commit)'}. The same still is drawn from the same code on both machines`;
  const wrong = [];
  if (record.format !== still.format) wrong.push(`the format: the record names ${record.format ?? '(none)'} and this step draws at ${still.format}`);
  if (record.width !== still.width || record.height !== still.height) wrong.push(`the size: the record names ${record.width} by ${record.height} and this step draws ${still.width} by ${still.height}`);
  if (record.tier !== still.tier) wrong.push(`the tier: the record names ${record.tier ?? '(none)'} and this step draws at ${still.tier}`);
  if (record.frame !== still.frame) wrong.push(`the frame: the record names frame ${record.frame ?? '(none)'} and this step draws frame ${still.frame}`);
  const theirs = record.take ?? null; const mine = still.take ?? null;
  const takeWords = (take) => (take ? `the take of the walk with the sha256 ${take.sha256}${Number.isInteger(take.bytes) ? `, ${take.bytes} bytes long` : ''}` : 'no take (the heavy test scene)');
  if ((theirs?.sha256 ?? null) !== (mine?.sha256 ?? null) || (Number.isInteger(theirs?.bytes) && Number.isInteger(mine?.bytes) && theirs.bytes !== mine.bytes)) wrong.push(`the take: the record names ${takeWords(theirs)} and this step draws ${takeWords(mine)}`);
  if (wrong.length) return `the reference is another still than the one this step is about to draw: ${wrong.join('; ')}. A PSNR of two unlike stills would mislead whoever reads it`;
  return null;
}
