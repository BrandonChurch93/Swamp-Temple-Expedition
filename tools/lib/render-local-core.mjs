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

const isCount = (n) => Number.isInteger(n) && n > 0;
const isWord = (s) => typeof s === 'string' && s.trim() !== '';
const isBlock = (o) => o !== null && typeof o === 'object' && !Array.isArray(o);

/** The one folder of render:local, under out/work/. */
export const LOCAL_FOLDER = 'out/work/render-local';
/** The list the run writes of the paths it makes, as it makes them: one row a path, `file <path>` or `folder <path>`, each inside the folder. */
export const LIST_NAME = 'written.list';
/** What the clean step never removes, though it lies in the folder: the film, and the records of what was measured. They are never written into the list. */
export const KEPT = Object.freeze(['film.mp4', 'film.json', 'render-local.json', 'test.json', 'render-local.log']);
/** The frame of the heavy test scene `npm run budget` measures where none is named (tools/budget.mjs: `flags.frame ?? 45`). */
export const BUDGET_FRAME = 45;
/** A drawn frame as a file in a chunk's folder of frames. */
export const FRAME_NAME = /^frame-\d{6}\.png$/;
/** Said beside the PSNR of the test step. */
export const sharePsnrWords = (db) => `work.sharePsnrDb of the config reads ${db} dB. It stands beside the PSNR to be read with it; it is not a bound of this test, and this test judges nothing.`;

const KNOWN = ['test', 'go', 'clean', 'reference', 'take', 'frame', 'chrome', 'space', 'takes', 'sound', 'from', 'to'];
const OF_STEP = { test: ['reference', 'take', 'frame', 'chrome'], go: ['space', 'takes', 'sound', 'from', 'to', 'chrome'], clean: [] };

/** The step of a run: exactly one of --test, --go, --clean, with the flags of that step alone. Throws in words. */
export function stepOf(flags) {
  const strange = Object.keys(flags ?? {}).filter((name) => !KNOWN.includes(name));
  if (strange.length) throw new Error(`render:local knows no flag --${strange.join(', --')}: its flags are --${KNOWN.join(', --')}`);
  const steps = ['test', 'go', 'clean'].filter((name) => flags[name] !== undefined);
  if (steps.length !== 1) throw new Error(`render:local takes one step at a time: --test (one still, its PSNR against the reference, the seconds; then it stops), --go (the film, resumable) or --clean (removes the render files the run wrote). ${steps.length === 0 ? 'None was given' : `Given: --${steps.join(', --')}`}`);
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
  if (typeof config?.tools?.film?.quality !== 'number') holes.push('tools.film.quality is not named (it reads null): no chunk of the film tier is drawn or encoded until the lead names it');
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
 * the same settings ({ frames, bytes } each).
 */
export function reckon({ chunks, settings, measured = [], soundBytes = 0 }) {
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
    chunkBytes, filmBytes, sumBytes: framesAtOnce * frameBytes + (chunkBytes ?? 0) + (filmBytes ?? 0),
    words: bytesAFrame === null
      ? 'The sum holds the drawn frames alone: no chunk stands yet, so the bytes of the encoded chunks and of the joined film are not known and no number is made up for them. They are reckoned anew before every chunk from the chunks that stand.'
      : `The sum holds the drawn frames, every chunk and the joined film: the encoded bytes are reckoned from the ${stood.length} chunk(s) that stand, ${behind} frames, at their own bytes a frame.`,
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
