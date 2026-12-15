// The drawer of a chunk of the film from a take of the walk (the lead's ruling FC-7 of Dec 14, 2026, point 7, stage A).
// The film command (tools/lib/film-command.mjs, film-run.mjs) calls `draw(chunk, settings)` and wants files alone:
// exactly `chunk.frames` PNGs named frame-000000.png on, in `chunk.framesFolder`, at the settings' size. It then
// encodes, proves and records the chunk and deletes its frames. This file is that `draw`.
//
// WHAT IT DRAWS: the frames of the take the chunk names (`chunk.take`: the file's path, beside the sha256 the chunk is
// keyed by, and the frame of the take the shot starts on), through the walker's own eyes, by the one shared function
// of every tool that draws a take (tools/lib/take-frames.mjs): the page opened in the world behind the door of the
// head, the take loaded, the door of the preset and the hands passed, and behind every frame the hands read again and
// the page asked whether its drawing context fell.
//
// WHAT IT DOES NOT DRAW, AND NEVER FAKES (UNDRAWN, below): a shot seen from any other view, the opening with the
// prompt, and words laid over the picture. The film of the page (src/film/) is not built: the page has one camera, the
// walker's eyes, and its frame call draws no words. A chunk that asks for another view is refused in words before a
// page is opened.
//
// A CONTEXT THAT FELL UNDER A FRAME FAILS THE CHUNK, AND NOTHING OF IT IS KEPT: every frame of the chunk that lies in
// its folder is removed with the list beside it, and the chunk's error names the frame the question stood behind.
//
// A CONTEXT FOUND FALLEN AT THE QUESTION BEFORE THE FIRST FRAME fails the chunk too, and no frame of this start is
// drawn. What an earlier start kept STAYS, the frames and their list (the lead's ruling FC-16 of Dec 14, 2026, point
// 3b): each of those frames passed the question in the start that drew it (a start whose context fell under a frame
// keeps none, above), and its sha256 is held against its row at the next start. The chunk's error says so, with the
// count of the frames that stay.
//
// STOPPED AND STARTED AGAIN INSIDE A CHUNK: beside the frames folder lies a small list (`<framesFolder>.drawn.json`):
// the chunk's key, and for each frame written its sha256. Started again, the drawer keeps the frames whose rows fit
// (the list is of this chunk's key, the file lies there and its bytes are the row's) and draws the rest alone; every
// other frame file in the folder is removed first, so that no frame of another key enters the encode. Where every
// frame is kept no page is opened. A frame is written before its row is: a frame cut short has no row and is drawn again.
//
// It opens one page for a chunk and closes it behind the chunk. The lanes of a run are the command's (film-run.mjs).
// Where a gate of the memory is handed in (the trial's: tools/lib/page-memory.mjs), no page is opened before it is passed.
// Where a bound of one frame's drawing is handed in (the trial's: `tools.film.trial.frameSeconds`; the lead's ruling
// FC-23 of Dec 14, 2026, point 3), a frame that is not drawn within it fails its chunk in words, the page is closed and
// the gate is given back: so every open page ends, and with it every wait at the gate. The frames drawn before it stay
// with their list, as after any stop that is not a fallen context.
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { rootPath } from './config.mjs';
import { drawnListPath } from './film-core.mjs';
import { ContextFell } from './page-context.mjs';
import { sha256Of, sha256OfFile } from './record.mjs';
import { openTake, watchOpening } from './take-frames.mjs';

const FRAME = /^frame-\d{6}\.png$/;
/** A frame that was not drawn within the bound handed to the drawer. */
export class FrameTooLong extends Error {}
/** A page that did not stand open, with the take loaded, within the bound handed to the drawer. */
export class OpeningTooLong extends Error {}
/** Calls `fn` once `seconds` have gone by; gives the function that calls it off. */
const afterSeconds = (seconds, fn) => { const timer = setTimeout(fn, seconds * 1000); return () => clearTimeout(timer); };
/**
 * What `start()` asks for, as it settles, or the error of `late()` once `seconds` have gone by first; with no bound
 * (null), what `start()` asks for and nothing else. `start` is the step that begins the ask: it is called here, once,
 * so the row that asks reads as one (the lead's ruling FC-27 of Dec 14, 2026, point 2). An ask that comes after its
 * bound is no one's any more: its end, whatever it is, is taken and dropped; where `behind` is handed in, what an ask
 * gives after its bound is handed to it first (the opening of a page: the page that came late is closed).
 */
const within = (start, seconds, after, late, behind = null) => {
  const asked = (async () => start())();
  if (seconds === null) return asked;
  asked.catch(() => {});
  return new Promise((resolve, reject) => {
    let out = false;
    const stop = after(seconds, () => { out = true; reject(late()); });
    asked.then((value) => { stop(); if (out && behind) behind(value); resolve(value); }, (error) => { stop(); reject(error); });
  });
};
/** The name the film command wants for the frame at `index` of a chunk. */
export const frameName = (index) => `frame-${String(index).padStart(6, '0')}.png`;
/** The one view the page draws. */
export const VIEW = 'walker';
/** In words, how the drawer draws. */
export const EYES_WORDS = 'through the walker\'s own eyes, from a take of the walk, one chunk a shot';
/** What the page cannot draw, and so stays undrawn: said by the command in words, never faked. */
export const UNDRAWN = Object.freeze([
  'a shot seen from any other view than the walker\'s eyes (the film of the page, src/film/, is not built: the page has no other camera)',
  'the opening with the prompt (no frame of it is drawn by the page)',
  'words laid over the picture (the page\'s frame call draws none)',
]);
/** The same, as one row of words. */
export const undrawnWords = () => `Drawn ${EYES_WORDS}. NOT DRAWN, and never faked: ${UNDRAWN.map((row, i) => `(${i + 1}) ${row}`).join('; ')}.`;

// Where the list of the frames drawn of a chunk lies: beside its frames folder, never in it (film-core.mjs, drawnListPath).
const LIST_KIND = 'film-draw/1';

/** The list as it lies there: { key, frames: { name: sha256 } }, or null where none lies or it cannot be read. */
function readList(chunk) {
  const path = rootPath(drawnListPath(chunk));
  if (!existsSync(path)) return null;
  try {
    const list = JSON.parse(readFileSync(path, 'utf8'));
    return list && list.kind === LIST_KIND && typeof list.key === 'string' && list.frames && typeof list.frames === 'object' ? list : null;
  } catch { return null; }
}

/**
 * What stands of a chunk from an earlier start: the places (0 on) of the frames that are kept. A frame is kept only
 * where the list is of this chunk's key, names the frame, the file lies there and its sha256 is the row's.
 */
export function framesKept(chunk) {
  const list = readList(chunk);
  if (!list || list.key !== chunk.key) return [];
  const kept = [];
  for (let i = 0; i < chunk.frames; i += 1) {
    const file = rootPath(chunk.framesFolder, frameName(i));
    const row = list.frames[frameName(i)];
    if (typeof row === 'string' && existsSync(file) && sha256OfFile(file) === row) kept.push(i);
  }
  return kept;
}

/** Removes the frame files of the chunk's folder, all or all but the places in `but`. Returns the count removed. */
function removeFrames(chunk, but = []) {
  const folder = rootPath(chunk.framesFolder);
  if (!existsSync(folder)) return 0;
  const keep = new Set(but.map((i) => frameName(i)));
  const names = readdirSync(folder).filter((name) => FRAME.test(name) && !keep.has(name));
  for (const name of names) unlinkSync(join(folder, name));
  return names.length;
}

/**
 * What stands in the way of drawing a chunk, before a page is opened: [] where nothing does. `read` is the take as
 * read ({ take, sha256 }), or null where it was not read yet (then only what the chunk itself says is held).
 */
export function chunkFaults({ chunk, settings, read = null }) {
  const faults = [];
  const take = chunk?.take;
  if (typeof take?.file !== 'string' || take.file.trim() === '') faults.push('it names no file of its take (the take\'s path travels on the chunk beside its sha256: chunk.take.file)');
  if (take?.view !== undefined && take.view !== null && take.view !== VIEW) faults.push(`it asks for the view ${JSON.stringify(take.view)}, and the page draws through the walker's eyes alone ("${VIEW}"): ${UNDRAWN[0]}`);
  if (!Number.isInteger(chunk?.frames) || chunk.frames < 1) faults.push('it holds no count of frames');
  if (chunk?.parts && settings && (chunk.parts.width !== settings.width || chunk.parts.height !== settings.height || chunk.parts.tier !== settings.tier)) faults.push(`it is keyed for ${chunk.parts.width} by ${chunk.parts.height} at the tier ${chunk.parts.tier}, and the run draws ${settings.width} by ${settings.height} at the tier ${settings.tier}`);
  if (read && faults.length === 0) {
    if (read.sha256 !== chunk.parts?.take) faults.push(`the take that lies at ${take.file} has the sha256 ${read.sha256}, and the chunk is keyed by ${chunk.parts?.take}: the file is not the one the plan was made of`);
    const from = chunk.parts?.from ?? 0;
    const frames = read.take?.frames;
    if (!Number.isInteger(frames)) faults.push(`the take at ${take.file} does not say how many frames it holds`);
    else if (from + chunk.frames > frames) faults.push(`it asks for frames ${from} to ${from + chunk.frames - 1} of the take, and the take holds ${frames} (0 to ${frames - 1})`);
  }
  return faults;
}

/**
 * The drawer. `load()` gives the capture module ({ openShowcase, loadTake, drawFrame }), behind the door of the head
 * where it runs as a command, and is asked only once a page is needed; `readTake(path)` gives the walk's take file as
 * read ({ take, sha256 }: tools/lib/stress-run.mjs, readWalkTake) and may be awaited; `room()`, where one is handed
 * in, is asked before every frame and throws where the disk is short; `say(line)` takes the rows of words; `gate`,
 * where one is handed in ({ enter(who) } resolving to a release: tools/lib/page-memory.mjs), is passed before a page
 * is opened and released behind it: it waits where one more page does not fit in memory and refuses where none does.
 * `frameSeconds`, where one is handed in, is the most seconds the drawing of one frame may take (`frameSecondsAt`
 * names the key it was read at, for the words): a frame that passes it fails the chunk with a FrameTooLong, the page
 * is closed and the gate given back, and the frames drawn before it stay with their list. With none (null) a frame
 * is waited for as long as it takes, as before. `openSeconds`, where one is handed in, is the most seconds the opening
 * of the page may take, from the gate's grant until the page stands open with the take loaded (`openSecondsAt` names
 * its key; the lead's ruling FC-30 of Dec 14, 2026, point 3): an opening that passes it fails the chunk with an
 * OpeningTooLong, whatever of the page is open by then is closed under the close's bound, the gate is given back
 * whatever became of that close, and a page that comes open late is closed as well. With none (null) no clock is
 * asked for and the opening is waited for as long as it takes. `after(seconds, fn)` is the clock, for tests.
 * Shown by no case (the lead's ruling FC-39 of Dec 14, 2026, row 7): where no page had come open when the bound ran
 * out, the place at the gate is given back while that opening may still be coming and using memory; the gate's own
 * reading of the machine's free memory before the next page is the guard then, and the cases hand the gate a fixed
 * number, so that path is not shown.
 * Returns `draw(chunk, settings)`, which gives { id, frames, drawn, kept, seconds: [each frame drawn] }.
 */
export function filmDrawer({ load, readTake, room = () => {}, say = () => {}, gate = null, frameSeconds = null, frameSecondsAt = null, openSeconds = null, openSecondsAt = null, after = afterSeconds }) {
  if (typeof load !== 'function' || typeof readTake !== 'function') throw new Error('the drawer of the film is handed the page\'s side (load) and the reader of a take (readTake)');
  if (frameSeconds !== null && (typeof frameSeconds !== 'number' || !Number.isFinite(frameSeconds) || !(frameSeconds > 0))) throw new Error(`the bound of one frame's drawing is a number of seconds above 0${frameSecondsAt ? ` (${frameSecondsAt})` : ''}; ${JSON.stringify(frameSeconds)} was given`);
  if (openSeconds !== null && (typeof openSeconds !== 'number' || !Number.isFinite(openSeconds) || !(openSeconds > 0))) throw new Error(`the bound of a page's opening is a number of seconds above 0${openSecondsAt ? ` (${openSecondsAt})` : ''}; ${JSON.stringify(openSeconds)} was given`);
  const bound = `${frameSeconds} s${frameSecondsAt ? ` (${frameSecondsAt})` : ''}`;
  const openBound = `${openSeconds} s${openSecondsAt ? ` (${openSecondsAt})` : ''}`;
  // The close of a page that did not come open in time stands under the close's bound: the frame's, as the close of a
  // page that did not draw in time does; where no bound of a frame is handed in, under the opening's own.
  const closeSeconds = frameSeconds ?? openSeconds;
  const closeBound = frameSeconds !== null ? bound : openBound;
  return async function draw(chunk, settings) {
    const refuse = (faults) => { throw new Error(`chunk ${chunk?.id}: nothing of it is drawn: ${faults.join('; ')}`); };
    const first = chunkFaults({ chunk, settings });
    if (first.length) refuse(first);
    const read = await readTake(chunk.take.file);
    const second = chunkFaults({ chunk, settings, read });
    if (second.length) refuse(second);

    const from = chunk.parts.from ?? 0;
    const folder = rootPath(chunk.framesFolder);
    mkdirSync(folder, { recursive: true });
    const kept = framesKept(chunk);
    // Every frame file that is not kept goes first: no frame of another key, and no frame without a row, enters the encode.
    const stale = removeFrames(chunk, kept);
    const list = { kind: LIST_KIND, is: 'the frames of this chunk as the drawer wrote them, each with its sha256: started again, the drawer keeps the frames whose rows fit and draws the rest', id: chunk.id, key: chunk.key, frames: Object.fromEntries(kept.map((i) => [frameName(i), sha256OfFile(join(folder, frameName(i)))])) };
    const writeList = () => writeFileSync(rootPath(drawnListPath(chunk)), `${JSON.stringify(list, null, 1)}\n`);
    writeList();
    const todo = Array.from({ length: chunk.frames }, (_, i) => i).filter((i) => !kept.includes(i));
    say(`film: chunk ${chunk.id}: ${chunk.frames} frame(s), ${from} to ${from + chunk.frames - 1} of the take ${chunk.take.file}; ${kept.length} kept from an earlier start, ${todo.length} to draw${stale ? `; ${stale} frame file(s) with no fitting row removed` : ''}`);
    const seconds = [];
    if (todo.length === 0) return { id: chunk.id, frames: chunk.frames, drawn: 0, kept: kept.length, seconds };

    const side = await load();
    // With a bound on the opening the page's side is watched (take-frames.mjs, watchOpening), so that what is open of
    // the page when the bound runs out can be closed here; with none the page's side is the one handed in.
    const watch = openSeconds === null ? null : watchOpening(side);
    const capture = watch ? watch.capture : side;
    // The gate of the memory, where one is handed in (tools/lib/page-memory.mjs; the trial hands one in): passed before
    // the page is opened, and given back once the page is closed, whatever became of the chunk.
    const release = gate ? await gate.enter(`chunk ${chunk.id}`) : () => {};
    let page; let shut = false;
    try {
      // The bound of the opening stands round the whole of it, from the gate's grant to its end. A page that comes
      // open after it is no one's: it is closed, whatever becomes of that close, unless it was closed here already.
      page = await within(async () => await openTake({ capture, take: read.take, width: settings.width, height: settings.height, tier: settings.tier }), openSeconds, after, () => {
        watch.drop();
        return new OpeningTooLong(`chunk ${chunk.id} failed: its page did not stand open, with the take loaded, within ${openBound}. ${watch.session() ? 'The page, which was open and not ready, is closed' : 'No page had come open yet, and one that comes open late is closed at once'}, and its place at the gate of the memory is given back. No frame of this start was drawn. ${kept.length === 0 ? 'No frame of the chunk was kept from an earlier start, and none lies in its folder.' : `The ${kept.length} frame(s) kept from an earlier start stay, with the list of them, and the next start draws the rest alone.`}`);
      }, (late) => { if (!shut) Promise.resolve().then(() => late.close()).catch(() => {}); });
    } catch (error) {
      if (error instanceof OpeningTooLong) {
        // Whatever of the page is open by now is closed under the close's bound; the gate is given back whatever
        // became of that close, and the error that stands is the opening's.
        const open = watch.session();
        try {
          if (open) { await within(() => open.close(), closeSeconds, after, () => new Error(`it did not close within ${closeBound} either`)); shut = true; }
        } catch (closing) {
          say(`film: chunk ${chunk.id}: the page that did not come open in time was not closed (${closing.message}); the gate is given back all the same, and it reads the memory the machine can give before the next page`);
        } finally { release(); }
        throw error;
      }
      release();
      // The context found fallen at the question before the first frame (openTake closed the page itself): no frame of
      // this start was drawn, and what an earlier start kept stays as the head of this file says.
      if (error instanceof ContextFell) throw new ContextFell(`chunk ${chunk.id} failed: ${error.message} No frame of this start was drawn. ${kept.length === 0 ? 'No frame of the chunk was kept from an earlier start, and none lies in its folder.' : `The ${kept.length} frame(s) kept from an earlier start stay, with the list of them: each passed the question in the start that drew it, and its sha256 is held against its row at the next start.`}`, error.answer);
      throw error;
    }
    let tooLong = false;
    try {
      for (const i of todo) {
        room();
        const index = from + i;
        // Once a frame's bound has run out, the row below throws and the loop is left: no further frame is asked of
        // this page; what follows is its close (the lead's ruling FC-27, point 3).
        const drawn = await within(async () => await page.frame(index), frameSeconds, after, () => {
          tooLong = true;
          const there = Object.keys(list.frames).length;
          return new FrameTooLong(`chunk ${chunk.id} failed: frame ${index} of the take (${i + 1} of ${chunk.frames}) was not drawn within ${bound}. The page is closed and its place at the gate of the memory is given back. ${there === 0 ? 'No frame of the chunk is kept.' : `The ${there} frame(s) of the chunk drawn before it stay in ${chunk.framesFolder} with their list, and the next start draws the rest alone.`}`);
        });
        writeFileSync(join(folder, frameName(i)), drawn.png);
        list.frames[frameName(i)] = sha256Of(drawn.png);
        writeList();
        seconds.push(drawn.seconds ?? null);
        say(`film: chunk ${chunk.id}: frame ${index} of the take (${i + 1} of ${chunk.frames}) drawn${typeof drawn.seconds === 'number' ? ` in ${+drawn.seconds.toFixed(3)} s` : ''}`);
      }
    } catch (error) {
      if (error instanceof ContextFell) {
        // The page's drawing context fell: the chunk fails and nothing of it is kept, neither a frame nor the list.
        const removed = removeFrames(chunk);
        if (existsSync(rootPath(drawnListPath(chunk)))) unlinkSync(rootPath(drawnListPath(chunk)));
        throw new ContextFell(`chunk ${chunk.id} failed: ${error.message} Nothing of the chunk is kept: its ${removed} frame file(s) and the list of them are removed.`, error.answer);
      }
      throw error;
    } finally {
      if (!tooLong) {
        try { await page.close(); } finally { release(); }
      } else {
        // The page that did not draw in time may not close in time either: its closing gets the same bound, the gate
        // is given back whatever became of it, and the error that stands is the frame's.
        try {
          await within(() => page.close(), frameSeconds, after, () => new Error(`it did not close within ${bound} either`));
        } catch (error) {
          say(`film: chunk ${chunk.id}: the page that did not draw in time was not closed (${error.message}); the gate is given back all the same, and it reads the memory the machine can give before the next page`);
        } finally { release(); }
      }
    }
    return { id: chunk.id, frames: chunk.frames, drawn: todo.length, kept: kept.length, seconds };
  };
}
