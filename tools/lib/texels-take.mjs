// The texture detail over a whole take (the lead's ruling TX-2 of Dec 14, 2026, point 9: stage B). For each part
// that the take shows: its lowest number, and the frame of it. A part's number in a frame is the value under which
// 1 in 100 of its measured pixels lie (TX-2, point 4), as the reader of a judged view gives it
// (./texels-core.mjs); its lowest is the least of that over the frames read.
//
// Two passes over the frames of the take, each frame drawn twice by the built page (the `texels` view and the `ids`
// view) at a small size, at the film tier, and both read by code as the page hands them on:
//   pass 1   every Nth frame of the take (quality.measures.texelsTakeEveryFrames);
//   pass 2   every frame of the R round each part's lowest frame of pass 1 (quality.measures.texelsTakeRoundFrames),
//            runs that overlap joined, the frames pass 1 has read left out.
// A held thing (HELD_PARTS of ./texels-core.mjs) is given at arm's length as well (TX-2, point 7): its lowest frame
// is drawn once more with every surface reckoned straight on at quality.measures.texelsHeldAtM.
// It is no gate and gives no pass line: its output is text. No picture is made or opened. It keeps one record, what
// each frame read, under out/work (which git ignores): a run that is stopped goes on from it.
//
// Beside each part's lowest over all the frames read stands, and never in its place, its lowest over the frames
// alone where it holds quality.measures.texelsTakeLeastPx pixels as drawn or more (the lead's ruling TX-6 of
// Dec 14, 2026, point 8): the lowest over all frames is often of a few small pixels seen at a grazing angle.
// Beside them the sum (the lead's ruling TX-7 of Dec 14, 2026, point 6): over pass 1 alone, the part pixels under
// the bar of all part pixels, and the parts that hold half of them, the most first.
// That second lowest has no pass of its own (the lead's ruling TX-8 of Dec 14, 2026, point 3 b): pass 2 is chosen
// round each part's lowest over all frames of pass 1, so its true lowest may lie in a frame that was never read.
// `--record` prints the whole text from the kept record alone: no page is opened, nothing is drawn, and the take
// file is not read: the take's sha256 in that print is the record's own (the same ruling, point 3 a).
//
// The site is drawn only where dist/ was built from the tree's head (./site-head.mjs).
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { rootPath } from './config.mjs';
import { ofHead } from './site-head.mjs';
import { AT_LEAST_WORDS, HELD_PARTS, readTexels, shown } from './texels-core.mjs';
import { heldWordOf } from './texels-run.mjs';
import { NO_PATTERN, NO_PATTERN_NAMED, focalPx, formatTimes, numberOfStep } from '../../src/world/texel-code.mjs';

/** Every flag the command takes beside --texels and --take. */
export const TAKE_FLAGS = ['texels', 'take', 'tier', 'fresh', 'record'];

/**
 * The count of pixels at the format under which a part may be missed by the small frames (TX-2, point 9: "a part of
 * fewer than 20 pixels at the format may be missed"). Measured for the first hand-in on 10 frames of the whole take:
 * of 178 parts seen at the format, frames of 544x306 missed 9, each of 19 pixels or fewer at the format.
 */
export const MISSED_UNDER_PX = 20;

/** The row of NO_PATTERN that is the plain tone of a sheet of water (src/world/pool.ts, wearPlain). */
export const PLAIN_WATER_ROW = NO_PATTERN.findIndex((name) => name.startsWith('the plain tone of a sheet of water'));

/** Where the record of a take's run is kept: under out/work, which git ignores. */
export const recordPathOf = (take) => rootPath('out', 'work', 'texels-take', `${take}.json`);

/** The frames of pass 1: every `every`th from the first. */
export function framesOfPassOne(frames, every) {
  const out = [];
  for (let index = 0; index < frames; index += every) out.push(index);
  return out;
}

/**
 * The frames of pass 2: every frame within `round` of a part's lowest frame, inside the take, in order and once
 * each (runs that overlap are joined by that), without those `read` holds already.
 */
export function framesOfPassTwo(lowestFrames, round, frames, read = new Set()) {
  const all = new Set();
  for (const at of lowestFrames) for (let index = Math.max(0, at - round); index <= Math.min(frames - 1, at + round); index += 1) all.add(index);
  return [...all].filter((index) => !read.has(index)).sort((a, b) => a - b);
}

/** The runs of a sorted list of frames: each `[first, last]` of frames that follow one another. */
export function runsOf(sorted) {
  const runs = [];
  for (const index of sorted) {
    const last = runs.at(-1);
    if (last && index === last[1] + 1) last[1] = index;
    else runs.push([index, index]);
  }
  return runs;
}

/**
 * What a frame's reading keeps: for each part seen measured, its row of the reader as whole numbers (the step of
 * the value under which 1 in 100 of its pixels lie, or null where none carries a number; its pixels; of them under
 * the bar; of them at the least the code carries), and the frame's counts by class.
 */
export function keptOfFrame(got) {
  return {
    counts: [got.counts.measured, got.counts.noSurface, got.counts.standIn, got.counts.noPattern, got.counts.edge],
    noPattern: got.noPattern.map((row) => [row.row, row.pixels]),
    parts: got.parts.map((row) => [row.part, row.lowStep, row.pixels, row.under, row.atLeast]),
  };
}

/**
 * Over the frames read: for each part its lowest value and the frame of it (the first frame where two are equal),
 * with its pixels and its count under the bar there; and, apart from it, the most pixels it has at the least the
 * code carries in one frame, with that frame. `frames` is the record's: frame index to keptOfFrame.
 */
export function lowestOf(frames) {
  const parts = new Map();
  for (const index of Object.keys(frames).map(Number).sort((a, b) => a - b)) {
    for (const [part, lowStep, pixels, under, atLeast] of frames[index].parts) {
      let row = parts.get(part);
      if (!row) parts.set(part, (row = { part, lowStep: null, frame: null, pixels: 0, under: 0, framesSeen: 0, atLeastMost: 0, atLeastFrame: null, atLeastFrames: 0 }));
      row.framesSeen += 1;
      if (lowStep !== null && (row.lowStep === null || lowStep < row.lowStep)) Object.assign(row, { lowStep, frame: index, pixels, under });
      if (atLeast > 0) {
        row.atLeastFrames += 1;
        if (atLeast > row.atLeastMost) Object.assign(row, { atLeastMost: atLeast, atLeastFrame: index });
      }
    }
  }
  // A part with no pixel that carries a number in any frame stands first; then by the lowest value, then by name.
  return [...parts.values()].sort((a, b) => (a.lowStep ?? 0) - (b.lowStep ?? 0) || (a.part < b.part ? -1 : 1));
}

/**
 * Beside lowestOf, and never in its place (TX-6, point 8): for each part that holds `leastPx` pixels as drawn or
 * more in some frame, its lowest value over those frames alone and the frame of it (the first where two are equal),
 * with its pixels and its count under the bar there, and the count of such frames. A frame where it holds so many
 * and none carries a number moves no lowest; a part with such frames alone has `lowStep` null. A part that holds so
 * many in no frame has no row. `frames` is the record's, as for lowestOf.
 */
export function lowestHoldingOf(frames, leastPx) {
  const parts = new Map();
  for (const index of Object.keys(frames).map(Number).sort((a, b) => a - b)) {
    for (const [part, lowStep, pixels, under] of frames[index].parts) {
      if (pixels < leastPx) continue;
      let row = parts.get(part);
      if (!row) parts.set(part, (row = { part, lowStep: null, frame: null, pixels: 0, under: 0, frames: 0 }));
      row.frames += 1;
      if (lowStep !== null && (row.lowStep === null || lowStep < row.lowStep)) Object.assign(row, { lowStep, frame: index, pixels, under });
    }
  }
  return parts;
}

/**
 * The sum (the lead's ruling TX-7 of Dec 14, 2026, point 6): over the frames handed in, each part's pixels as drawn
 * and those of them under the bar, summed; the parts in order, the most pixels under the bar first (by name where
 * two are equal); and `half`, the count of the first of them that together hold half or more of all the pixels under
 * the bar (0 where none is under it). `frames` is the record's, as for lowestOf. Only what a part's row holds is in
 * the sum: a pixel that is no measured pixel of a part (a stand-in, a surface with no pattern, no surface, an edge)
 * is in no row.
 */
export function underSumOf(frames) {
  const parts = new Map();
  let pixels = 0;
  let under = 0;
  const indexes = Object.keys(frames);
  for (const index of indexes) {
    for (const [part, , partPixels, partUnder] of frames[index].parts) {
      let row = parts.get(part);
      if (!row) parts.set(part, (row = { part, under: 0, pixels: 0, frames: 0 }));
      row.under += partUnder;
      row.pixels += partPixels;
      row.frames += 1;
      pixels += partPixels;
      under += partUnder;
    }
  }
  const rows = [...parts.values()].sort((x, y) => y.under - x.under || (x.part < y.part ? -1 : 1));
  let half = 0;
  for (let held = 0; under > 0 && 2 * held < under; half += 1) held += rows[half].under;
  return { frames: indexes.length, pixels, under, parts: rows, half };
}

/** The two draws of one frame, as the page hands them on, with the list of parts asked of the page after each draw. */
async function frameOf(session, { index, width, height, tier, word = null }) {
  const got = await session.page.evaluate(async ({ index, width, height, tier, word }) => {
    const s = window.showcase;
    s.setFormat({ width, height });
    s.setTier(tier);
    s.setDiagnostic('texels', null);
    await s.frame(index);
    const coded = s.pixels();
    const partsCoded = s.testscene.parts().map((row) => row.part);
    s.setDiagnostic('ids', null);
    await s.frame(index);
    const named = s.pixels();
    const partsNamed = s.testscene.parts().map((row) => row.part);
    const out = { coded: { base64: coded.base64, width: coded.width, height: coded.height }, named: { base64: named.base64, width: named.width, height: named.height }, partsCoded, partsNamed, held: null, word: null };
    if (word !== null) {
      // The second word is the look's to know: the page hands it on as it was given, and says so.
      const set = s.setDiagnostic('texels', word);
      await s.frame(index);
      const at = s.pixels();
      out.held = { base64: at.base64, width: at.width, height: at.height };
      out.word = set?.lightGroup ?? null;
      s.setDiagnostic('texels', null);
    }
    return out;
  }, { index, width, height, tier, word });
  if (got.coded.width !== got.named.width || got.coded.height !== got.named.height) throw new Error(`The texels view and the ids view of frame ${index} are not of one size. Nothing was read of it.`);
  if (JSON.stringify(got.partsCoded) !== JSON.stringify(got.partsNamed)) throw new Error(`The page's list of parts after the texels draw of frame ${index} is not its list after the ids draw. Nothing was read of it.`);
  if (word !== null && (got.word !== word || got.held === null || got.held.width !== got.coded.width || got.held.height !== got.coded.height)) throw new Error(`The page was asked for the \`texels\` view of frame ${index} with the word "${word}" and took ${got.word === null || got.word === undefined ? 'none' : `"${got.word}"`}, or drew it at another size. Nothing was read of it.`);
  return { texels: Buffer.from(got.coded.base64, 'base64'), ids: Buffer.from(got.named.base64, 'base64'), held: got.held === null ? null : Buffer.from(got.held.base64, 'base64'), width: got.coded.width, height: got.coded.height, parts: got.partsCoded };
}

const wholeAbove0 = (v) => Number.isInteger(v) && v > 0;

/**
 * One run. `capture` is the engine's capture module (tools/lib/capture.mjs); a test hands in its own, with its own
 * take (`readTake`: the take's file as bytes, or null), its own record (`recordPath`) and its own clock.
 * Resolves to { lines, record }: the text and what was kept. `say` is handed a line of progress now and then.
 */
export async function runTexelsTake({ flags, config, capture, readHead, readTake, recordPath, say = () => undefined, now = () => Date.now() }) {
  const unknown = Object.keys(flags).filter((name) => !TAKE_FLAGS.includes(name));
  if (unknown.length > 0) throw new Error(`measure --texels --take does not know ${unknown.map((name) => `--${name}`).join(', ')}. Its flags are: ${TAKE_FLAGS.map((name) => `--${name}`).join(', ')}. Nothing was drawn.`);
  const name = flags.take;
  if (typeof name !== 'string' || !/^[a-z0-9][a-z0-9.-]*$/i.test(name)) throw new Error('Give --texels --take <name>, a take of the performer\'s (npm run perform -- --take whole). Example: npm run measure -- --texels --take whole. Nothing was drawn.');
  const tier = typeof flags.tier === 'string' ? flags.tier : 'film';
  if (!config.tiers[tier] || typeof config.tiers[tier] !== 'object') throw new Error(`--tier ${tier} is not a tier. The tiers are: rough, preview, film.`);
  const m = config.quality?.measures ?? {};
  const bar = m.texelsPerPixelMin;
  const every = m.texelsTakeEveryFrames;
  const round = m.texelsTakeRoundFrames;
  const size = m.texelsTakeSizePx;
  if (!wholeAbove0(every) || !Number.isInteger(round) || round < 0 || !Array.isArray(size) || size.length !== 2 || !size.every(wholeAbove0)) throw new Error('config/showcase.json does not hold quality.measures.texelsTakeEveryFrames, texelsTakeRoundFrames and texelsTakeSizePx as whole numbers. Nothing was drawn.');
  const [width, height] = size;
  const heldAtM = m.texelsHeldAtM;
  if (!(typeof heldAtM === 'number' && heldAtM > 0 && Number.isFinite(heldAtM))) throw new Error('config/showcase.json does not hold quality.measures.texelsHeldAtM, a length above 0 in metres. Nothing was drawn.');
  const leastPx = m.texelsTakeLeastPx;
  if (!wholeAbove0(leastPx)) throw new Error('config/showcase.json does not hold quality.measures.texelsTakeLeastPx, a whole count of pixels above 0. Nothing was drawn.');
  if (flags.record !== undefined) return fromRecord({ flags, config, name, path: recordPath ?? recordPathOf(name), numbers: { every, round, width, height, bar, heldAtM, leastPx } });
  const folder = config.performer?.build?.takesFolder;
  if (typeof folder !== 'string') throw new Error('config/showcase.json does not hold performer.build.takesFolder. Nothing was drawn.');
  const takePath = `${folder}/${name}.take.json`;
  const bytes = readTake ? readTake(takePath) : existsSync(rootPath(takePath)) ? readFileSync(rootPath(takePath)) : null;
  if (bytes === null) throw new Error(`There is no take at ${takePath}. Make it first: npm run perform -- --take ${name}. Nothing was drawn.`);
  const take = JSON.parse(bytes.toString('utf8')).take;
  if (!take || !wholeAbove0(take.frames)) throw new Error(`${takePath} holds no take with a count of frames. Nothing was drawn.`);
  const takeSha = createHash('sha256').update(bytes).digest('hex');
  const format = { name: 'formats.sceneStill', width: config.formats.sceneStill.width, height: config.formats.sceneStill.height, fovWidthDegrees: config.formats.captureFovDegrees };
  format.focalPx = focalPx(format.width, format.fovWidthDegrees);
  // STATED (TX-2, point 9): a frame's record names no camera; the page draws a frame formats.captureFovDegrees wide.
  const times = formatTimes(focalPx(width, config.formats.captureFovDegrees), format.focalPx);
  const path = recordPath ?? recordPathOf(name);
  const open = ofHead(capture.openShowcase, readHead);
  const session = await open({ mode: 'capture', width, height, tier, query: { scene: 'world' } });
  const started = now();
  try {
    if (!(session.info?.world && session.info.world.drawn === true)) throw new Error('The page does not draw the world: the texels view is the world\'s. Nothing was read.');
    const views = session.info?.diagnostics?.built;
    if (!Array.isArray(views) || !views.includes('texels') || !views.includes('ids')) throw new Error(`The page's build draws no \`texels\` view of the world (its diagnostic views: ${Array.isArray(views) ? views.join(', ') : 'none named'}). Nothing was read.`);
    const commit = session.info?.hashes?.commit ?? null;
    // What a kept record must be of, to be gone on from: the same site, take, tier, size and numbers.
    const key = { commit, take: { name, sha256: takeSha, frames: take.frames }, tier, width, height, every, round, bar, times, heldAtM };
    let record = { what: 'the texture detail over a take, frame by frame (tools/lib/texels-take.mjs): what each frame read', key, frames: {}, heldAt: {}, passOne: null, passTwo: null };
    let kept = 0;
    if (flags.fresh !== true && existsSync(path)) {
      try {
        const had = JSON.parse(readFileSync(path, 'utf8'));
        if (JSON.stringify(had.key) === JSON.stringify(key) && had.frames && typeof had.frames === 'object') {
          record = { ...record, frames: had.frames, heldAt: had.heldAt && typeof had.heldAt === 'object' ? had.heldAt : {} };
          kept = Object.keys(had.frames).length;
        }
      } catch { /* A record that cannot be read is not gone on from. */ }
    }
    const keep = () => {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(`${path}.part`, JSON.stringify(record));
      renameSync(`${path}.part`, path);
    };
    const loaded = await capture.loadTake(session, take);
    if (loaded?.frames !== take.frames) throw new Error(`The page loaded the take with ${String(loaded?.frames)} frames, and ${takePath} names ${take.frames}. Nothing was read.`);
    const readFrames = async (frames, pass) => {
      let drawn = 0;
      const from = now();
      for (const index of frames) {
        if (record.frames[index]) continue;
        const got = await frameOf(session, { index, width, height, tier });
        record.frames[index] = keptOfFrame(readTexels({ texels: got.texels, ids: got.ids, width: got.width, height: got.height, parts: got.parts, times, bar }));
        drawn += 1;
        if (drawn % 100 === 0) {
          keep();
          say(`texels take: pass ${pass}: ${drawn} frames drawn of ${frames.length} asked, ${((now() - from) / 1000 / drawn).toFixed(2)} s a frame.`);
        }
      }
      keep();
      return { asked: frames.length, drawn, seconds: (now() - from) / 1000 };
    };
    const one = framesOfPassOne(take.frames, every);
    const passOne = await readFrames(one, 1);
    // Pass 2 goes round each part's lowest frame of pass 1 alone: what pass 2 itself finds moves no run of it.
    const ofOne = lowestOf(Object.fromEntries(one.map((index) => [index, record.frames[index]])));
    const lowestFrames = ofOne.filter((row) => row.frame !== null).map((row) => row.frame);
    const two = framesOfPassTwo(lowestFrames, round, take.frames, new Set(one));
    const passTwo = await readFrames(two, 2);
    record.passOne = { ...passOne, every };
    // The runs are counted as joined, before the frames of pass 1 are left out of them (a frame of pass 1 cuts no run).
    record.passTwo = { ...passTwo, round, runs: runsOf(framesOfPassTwo(lowestFrames, round, take.frames)).length };
    const used = Object.fromEntries([...one, ...two].map((index) => [index, record.frames[index]]));
    const rows = lowestOf(used);
    record.parts = rows;
    // The held things, at arm's length as well (TX-2, point 7): each one's lowest frame once more, at the set distance.
    const held = [];
    for (const row of rows) {
      if (!HELD_PARTS.includes(row.part) || row.frame === null) continue;
      const at = `${row.part} ${row.frame}`;
      if (!record.heldAt[at]) {
        const got = await frameOf(session, { index: row.frame, width, height, tier, word: heldWordOf(heldAtM) });
        const read = readTexels({ texels: got.texels, ids: got.ids, held: got.held, width: got.width, height: got.height, parts: got.parts, times, bar });
        const of = read.parts.find((r) => r.part === row.part)?.held ?? null;
        record.heldAt[at] = of === null ? { seen: false } : { seen: true, low: of.low, middle: of.middle, pixels: of.pixels, under: of.under, atLeast: of.atLeast };
      }
      held.push({ part: row.part, frame: row.frame, lowStep: row.lowStep, ...record.heldAt[at] });
    }
    record.held = held;
    keep();
    return { lines: linesOfTake({ name, takePath, takeSha, take, tier, width, height, format, times, bar, every, round, passOne, passTwo: record.passTwo, rows, ofOne, used, kept, path, commit, held, heldAtM, leastPx, seconds: (now() - started) / 1000 }), record };
  } finally {
    await session.close();
  }
}

/**
 * `--record` (TX-6, point 8): the text of a run from its kept record alone. No page is opened, nothing is drawn and
 * the record is not written. The record must be of a run that ended, and of the numbers the config and the flags
 * give now (the tier, which is the film tier where none is typed; the size, the two passes, the bar, arm's length);
 * the commit of its site is told, not asked of the tree.
 */
function fromRecord({ flags, config, name, path, numbers }) {
  if (flags.record !== true) throw new Error('--record takes no word: npm run measure -- --texels --take whole --record. Nothing was read.');
  if (flags.fresh !== undefined) throw new Error('--record draws nothing and --fresh draws every frame again: give one of them. Nothing was read.');
  const shownPath = path.startsWith(rootPath()) ? path.slice(rootPath().length + 1) : path;
  if (!existsSync(path)) throw new Error(`There is no record at ${shownPath}. Make it first: npm run measure -- --texels --take ${name}. Nothing was read.`);
  let record;
  try { record = JSON.parse(readFileSync(path, 'utf8')); } catch { throw new Error(`The record at ${shownPath} cannot be read. Nothing was printed of it.`); }
  const key = record?.key;
  if (!key || !key.take || !record.frames || typeof record.frames !== 'object') throw new Error(`The record at ${shownPath} holds no key or no frames. Nothing was printed of it.`);
  const format = { name: 'formats.sceneStill', width: config.formats.sceneStill.width, height: config.formats.sceneStill.height, fovWidthDegrees: config.formats.captureFovDegrees };
  format.focalPx = focalPx(format.width, format.fovWidthDegrees);
  // The film tier where no tier is typed, as the run takes it (the lead's ruling TX-8 of Dec 14, 2026, point 2): a
  // record of another tier is printed only with that tier typed.
  const now = { tier: typeof flags.tier === 'string' ? flags.tier : 'film', width: numbers.width, height: numbers.height, every: numbers.every, round: numbers.round, bar: numbers.bar, times: formatTimes(focalPx(numbers.width, config.formats.captureFovDegrees), format.focalPx), heldAtM: numbers.heldAtM };
  const other = Object.keys(now).filter((k) => key[k] !== now[k]);
  if (key.take.name !== name) other.push('take');
  if (other.length > 0) throw new Error(`The record at ${shownPath} is of other numbers than the config and the flags give now (${other.join(', ')}). Nothing was printed of it. Run it again: npm run measure -- --texels --take ${name}.`);
  // The frames of the two passes, found again from the record as the run found them.
  const one = framesOfPassOne(key.take.frames, key.every);
  const ended = record.passOne && record.passTwo && one.every((index) => record.frames[index]);
  const ofOne = ended ? lowestOf(Object.fromEntries(one.map((index) => [index, record.frames[index]]))) : [];
  const two = framesOfPassTwo(ofOne.filter((row) => row.frame !== null).map((row) => row.frame), key.round, key.take.frames, new Set(one));
  if (!ended || !two.every((index) => record.frames[index])) throw new Error(`The record at ${shownPath} is of a run that did not end. Nothing was printed of it. Let it end: npm run measure -- --texels --take ${name}.`);
  const used = Object.fromEntries([...one, ...two].map((index) => [index, record.frames[index]]));
  const takePath = `${config.performer?.build?.takesFolder}/${name}.take.json`;
  return { lines: linesOfTake({ name, takePath, takeSha: key.take.sha256, take: key.take, tier: key.tier, width: key.width, height: key.height, format, times: key.times, bar: key.bar, every: key.every, round: key.round, passOne: record.passOne, passTwo: record.passTwo, rows: lowestOf(used), ofOne, used, kept: 0, path, commit: key.commit, held: Array.isArray(record.held) ? record.held : [], heldAtM: key.heldAtM, leastPx: numbers.leastPx, seconds: null }), record };
}

/**
 * The text of a run. `seconds` null: the text is printed from the kept record alone (`--record`), and says so.
 *   leastPx  quality.measures.texelsTakeLeastPx: where it is given, each part's lowest over the frames where it holds
 *            so many pixels as drawn stands beside its lowest over all frames, with both totals (TX-6, point 8)
 */
export function linesOfTake({ name, takePath, takeSha, take, tier, width, height, format, times, bar, every, round, passOne, passTwo, rows, ofOne, used, kept, path, commit, held = [], heldAtM = null, leastPx = null, seconds }) {
  const lines = [];
  const shownPath = path.startsWith(rootPath()) ? path.slice(rootPath().length + 1) : path;
  const drawnWords = seconds === null ? 'drawn by the run that made the record' : 'drawn in this run';
  const number = (step) => (step === null ? 'none' : shown(numberOfStep(step) * times));
  const read = Object.keys(used).length;
  if (seconds === null) lines.push(`texels take: printed from the kept record alone (${shownPath}): no page is opened and nothing is drawn in this run. The record is of the site of commit ${commit ?? 'unnamed'}, which is not asked of the tree's head: the counts of frames drawn and their seconds are of the run that made it. The take's sha256 in this print (${takeSha}) is the record's own: the take file is not read.`);
  lines.push(`texels take: the take ${name} (${takePath}, ${take.frames} frames, sha256 ${takeSha}) on the site of commit ${commit ?? 'unnamed'}, at the ${tier} tier. Each frame read is drawn twice (texels, ids) at ${width}x${height} and read for the format ${format.name}: ${format.width}x${format.height}, ${shown(format.fovWidthDegrees)} degrees wide: each number is the drawn picture's times ${Number(times.toFixed(6))}.`);
  lines.push('texels take: STATED (the lead\'s ruling TX-2 of Dec 14, 2026, point 9): the width of view of a frame is formats.captureFovDegrees of the config; a frame\'s record names no camera.');
  lines.push('texels take: STATED (the same ruling): the list of parts is asked of the page after each draw (window.showcase.testscene.parts()); a frame\'s record holds no list.');
  lines.push(`texels take: a part of fewer than ${MISSED_UNDER_PX} pixels at the format may be missed: one pixel of a frame as drawn covers ${shown((format.width / width) * (format.height / height))} pixels of the format, and the views are read at one sample in each pixel's middle.`);
  lines.push(`texels take: pass 1: every ${every}th frame (quality.measures.texelsTakeEveryFrames): ${passOne.asked} frames, ${passOne.drawn} ${drawnWords} in ${passOne.seconds.toFixed(0)} s${passOne.drawn > 0 ? ` (${(passOne.seconds / passOne.drawn).toFixed(2)} s a frame)` : ''}; ${ofOne.length} parts seen.`);
  lines.push(`texels take: pass 2: every frame of the ${round} round each part's lowest frame of pass 1 (quality.measures.texelsTakeRoundFrames), ${passTwo.runs} runs after joining, without the frames of pass 1: ${passTwo.asked} frames, ${passTwo.drawn} ${drawnWords} in ${passTwo.seconds.toFixed(0)} s${passTwo.drawn > 0 ? ` (${(passTwo.seconds / passTwo.drawn).toFixed(2)} s a frame)` : ''}.`);
  if (kept > 0) lines.push(`texels take: the record held ${kept} frames of an earlier run of the same site, take, tier and size: they were not drawn again.`);
  // Over the frames read: the classes that fail the measure, and the edge pixels.
  let standInFrames = 0; let standInMost = 0; let standInFrame = null; let edge = 0; let unmeasured = 0;
  const plain = new Map();
  for (const index of Object.keys(used).map(Number).sort((a, b) => a - b)) {
    const [measured, , standIn, , edges] = used[index].counts;
    edge += edges;
    if (measured === 0) unmeasured += 1;
    if (standIn > 0) { standInFrames += 1; if (standIn > standInMost) { standInMost = standIn; standInFrame = index; } }
    for (const [row, pixels] of used[index].noPattern) {
      const have = plain.get(row) ?? { frames: 0, most: 0, frame: null };
      have.frames += 1;
      if (pixels > have.most) { have.most = pixels; have.frame = index; }
      plain.set(row, have);
    }
  }
  lines.push(`texels take: over the ${read} frames read: stand-in pixels in ${standInFrames} frames${standInFrames > 0 ? ` (the most ${standInMost}, in frame ${standInFrame})` : ''}; edge pixels ${edge} in all; frames with no measured pixel ${unmeasured}.`);
  for (const [row, have] of [...plain.entries()].sort((a, b) => a[0] - b[0])) {
    lines.push(`texels take: no pattern${NO_PATTERN_NAMED.includes(row) ? ', named by the lead\'s ruling and let through' : ', which no ruling names: it fails where a judged view shows it'}: ${NO_PATTERN[row] ?? `row ${row}, which the list does not hold`}: in ${have.frames} frames (the most ${have.most} pixels, in frame ${have.frame}).`);
    // The plain tone of a sheet of water: which sheet it lies on, no frame's record says (TX-7, point 4).
    if (row === PLAIN_WATER_ROW) lines.push('texels take: STATED (the lead\'s ruling TX-7 of Dec 14, 2026, point 4): a frame\'s record does not say which sheet of water is plain in that frame. The draw lays the plain tone from the room the eyes stand in (src/world/index.ts, drawSample; src/world/pool.ts, wearPlain); the record\'s list lookLeftOut asks each sheet at its own place and reads the same whatever room the eyes stand in. This print counts the pixels of the plain tone and names no sheet.');
  }
  const underBar = rows.filter((row) => row.lowStep === null || numberOfStep(row.lowStep) * times < bar).length;
  const atLeast = rows.filter((row) => row.atLeastMost > 0).length;
  lines.push(`texels take: ${rows.length} parts seen; the lowest of ${underBar} of them is under the bar of ${bar} (quality.measures.texelsPerPixelMin); ${atLeast} have pixels at the least the code carries (a mapping that gives a texture point no area) in some frame. This is no gate and gives no pass line.`);
  // Beside the lowest over all frames, never in its place (TX-6, point 8): over the frames where a part holds enough pixels.
  const holding = leastPx === null ? null : lowestHoldingOf(used, leastPx);
  if (holding !== null) {
    const held100 = [...holding.values()];
    const underHolding = held100.filter((row) => row.lowStep === null || numberOfStep(row.lowStep) * times < bar).length;
    lines.push(`texels take: beside it and never in its place (the lead's ruling TX-6 of Dec 14, 2026, point 8), over the frames alone where a part holds ${leastPx} pixels as drawn or more (quality.measures.texelsTakeLeastPx; ${Number((leastPx * (format.width / width) * (format.height / height)).toFixed(1))} at the format): ${held100.length} parts hold so many in some frame; the lowest of ${underHolding} of them is under the bar of ${bar}. This too is no gate and gives no pass line. The second lowest has no pass of its own: it is read over the frames of pass 1 and those pass 2 read round each part's lowest of pass 1, so its true lowest may lie in a frame that was never read.`);
  }
  // The sum over pass 1 alone (TX-7, point 6): where the pixels under the bar lie, part by part. From the record alone.
  const sum = underSumOf(Object.fromEntries(framesOfPassOne(take.frames, every).filter((index) => used[index]).map((index) => [index, used[index]])));
  const in100 = (part, whole) => `${(Math.floor((10000 * part) / whole + 1e-9) / 100).toFixed(2)} in 100`;
  lines.push(`texels take: the sum (the lead's ruling TX-7 of Dec 14, 2026, point 6), from the record alone, over the ${sum.frames} frames of pass 1 alone: ${sum.under} of ${sum.pixels} part pixels as drawn lie under the bar of ${bar}${sum.pixels > 0 ? ` (${in100(sum.under, sum.pixels)})` : ''}; ${sum.half} of ${sum.parts.length} parts hold half of them. Pass 1 is every ${every}th frame, ${every === 10 ? 'an even tenth of the take' : `an even part of the take, 1 frame in ${every}`}; pass 2 crowds round the lowest frames and is not in the sum. Pixels in no part's row (a stand-in, a surface with no pattern, no surface, an edge) are not in the sum. This is no gate and gives no pass line.`);
  if (sum.half > 0) {
    lines.push('texels take: the parts that hold half of the pixels under the bar, the most first (the part; its pixels under the bar, summed over the frames of pass 1; of its pixels; the frames of pass 1 it is seen in; its share of all the pixels under the bar, cut off and not rounded up):');
    sum.parts.slice(0, sum.half).forEach((row, i) => lines.push(`texels take:   sum ${i + 1}. ${row.part}: ${row.under}; ${row.pixels}; ${row.frames}; ${in100(row.under, sum.under)}`));
  }
  lines.push(`texels take: STATED (the lead's ruling TX-6 of Dec 14, 2026, point 3): a part's value in a frame, the value under which 1 in 100 lie, is reckoned over its pixels that carry a number; its pixels at the least the code carries (${AT_LEAST_WORDS}) are in no value, are counted apart, and still count under the bar.`);
  lines.push('texels take: STATED (the same ruling, point 4): the number of a water is of its ripple mark alone, and the mark takes no account of water.rippleFade (config/look.json), by which a recipe lets a ripple go out where the picture cannot hold it.');
  lines.push(`texels take: each part, lowest first (the part named by the ids view; its lowest: the least over the frames of the value under which 1 in 100 of its measured pixels lie; the frame of it; its pixels there; of them under the bar; then the frames it is seen in; then, apart, the most pixels at the least the code carries in one frame, with that frame and the count of such frames${holding === null ? '' : `; then, beside it, holding ${leastPx} pixels or more: its lowest over those frames alone; the frame of it; its pixels there; of them under the bar; the count of such frames`}):`);
  const besideOf = (part) => {
    if (holding === null) return '';
    const row = holding.get(part);
    if (!row) return `; holding ${leastPx} pixels or more: in no frame`;
    return `; holding ${leastPx} pixels or more: ${number(row.lowStep)}; frame ${row.frame ?? 'none'}; ${row.pixels}; ${row.under}; in ${row.frames} frames`;
  };
  rows.forEach((row, i) => lines.push(`texels take:   ${i + 1}. ${row.part}: ${number(row.lowStep)}; frame ${row.frame ?? 'none'}; ${row.pixels}; ${row.under}; seen in ${row.framesSeen}; at the least ${row.atLeastMost}${row.atLeastMost > 0 ? ` (frame ${row.atLeastFrame}, ${row.atLeastFrames} frames)` : ''}${besideOf(row.part)}`));
  if (held.length === 0) lines.push(`texels take: held things (${HELD_PARTS.join(', ')}): none is seen measured in a frame read.`);
  else {
    lines.push(`texels take: the held things seen, each at its lowest frame, where the take has it and at arm's length (quality.measures.texelsHeldAtM: ${heldAtM} m from the eye, straight on): the value under which 1 in 100 of its measured pixels lie, both ways; then its pixels there and those under the bar at arm's length:`);
    for (const row of held) lines.push(`texels take:   ${row.part}: frame ${row.frame}; where the take has it ${number(row.lowStep)}; at arm's length ${row.seen ? (row.low === null ? 'none' : shown(row.low)) : 'not read'}; ${row.seen ? `${row.pixels}; ${row.under}` : 'none; none'}`);
  }
  lines.push(`texels take: the record of what each frame read is kept at ${shownPath} (git ignores out/work); ${seconds === null ? 'nothing was drawn and the record was not written' : `the whole run took ${seconds.toFixed(0)} s`}.`);
  return lines;
}
