// The one still of render:local's test step, and how it is drawn: held here once, so that the step that writes the
// reference in the cloud (npm run render:reference) and the test step on the machine with the graphics card
// (npm run render:local -- --test) draw the very same still by the very same calls.
//
// With no take it is the heavy test scene's frame as `npm run budget` draws it: the page opened at the rough tier, a
// first frame (frame 0), then the tier set to film, then the frame asked for (45 where none is named), at formats.film.
// With a take of the walk it is a frame of that take, played in the world as `npm run seq` plays it, at the film tier.
import { WORLD_ADDRESS, mayKeep, mayRecord } from './preset-core.mjs';
import { BUDGET_FRAME } from './render-local-core.mjs';
import { worldFaults } from './seq-core.mjs';

/** The tier the still is drawn at. */
export const STILL_TIER = 'film';

/** The size the still is drawn at: formats.film. Throws where the config names none. */
export function stillFormat(config) {
  const format = config?.formats?.film;
  if (!Number.isInteger(format?.width) || !Number.isInteger(format?.height)) throw new Error('formats.film holds no width and height: the still of the test is drawn at the film\'s size, read there');
  return format;
}

/** The frame of the still, from --frame: a whole frame, 0 or more; the heavy test scene's own where none is named. */
export function stillFrame(flag) {
  const frame = flag === undefined ? BUDGET_FRAME : Number(flag);
  if (flag === true || !Number.isInteger(frame) || frame < 0) throw new Error(`--frame takes a whole frame, 0 or more (${JSON.stringify(flag)} was given)`);
  return frame;
}

/** The take of the still, from --take, or null: the walk's own take file, read by `readTake`; the frame must lie in it. */
export async function stillTake({ flag, frame, readTake }) {
  if (flag === undefined) return null;
  if (typeof flag !== 'string') throw new Error('--take takes the path of a take of the walk');
  const read = await readTake(flag);
  if (frame >= read.take.frames) throw new Error(`the take holds ${read.take.frames} frames, and frame ${frame} was asked for`);
  return read;
}

/** What the page is opened with for the still. As budget draws its frame, the page is opened at rough; a take of the walk is played in the world, at the film tier from the start. */
export function stillOpening({ format, read, chrome }) {
  return { width: format.width, height: format.height, tier: read ? STILL_TIER : 'rough', query: read ? WORLD_ADDRESS : {}, ...(chrome !== undefined ? { chrome } : {}) };
}

/** In words, which still it is. */
export const stillWords = (read) => (read ? 'the world, a frame of a take of the walk' : 'the heavy test scene, as npm run budget draws it: the page opened at rough, a first frame, then the tier set');

/**
 * Draws the still on an open page. `capture` is the capture module; `read` the take as stillTake gave it, or null.
 * Gives `drawn` (the frame as the capture module hands it back) and `first` (the first frame after the load, drawn and
 * timed apart, where the heavy test scene is drawn; else null). Throws where the still is not of the format's size.
 * Where the session carries a writer of rows (`session.step`, tools/lib/page-rows.mjs: the step that writes the
 * reference), each load and each frame is handed to it as a step, and it says a row of words before the call.
 */
export async function drawStill({ session, capture, config, read, frame, format }) {
  let drawn; let first = null;
  const step = session.step ?? ((_words, run) => run());
  if (read) {
    const query = WORLD_ADDRESS;
    const before = worldFaults({ world: session.info?.world ?? null, query });
    if (before.length) throw new Error(`the page cannot play the take: ${before.join('; ')}`);
    const loaded = await step('the load of the take', () => capture.loadTake(session, read.take));
    await mayRecord(session, loaded, { given: true });
    const after = worldFaults({ world: session.info.world, query, loaded, take: read.take });
    if (after.length) throw new Error(`the page did not play the take: ${after.join('; ')}`);
    drawn = await step(`the drawing of frame ${frame}`, () => capture.drawFrame(session, frame));
    await mayKeep(session, loaded, frame, { given: true });
  } else {
    const loaded = await mayRecord(session, await step('the load of the take', () => capture.loadTake(session, capture.standInTake(config))), { given: false });
    // The first frame after a load pays for compiling the programs: it is drawn and timed apart, as budget does.
    first = await step('the drawing of frame 0', () => capture.drawFrame(session, 0));
    await mayKeep(session, loaded, 0, { given: false });
    await session.page.evaluate((t) => window.showcase.setTier(t), STILL_TIER);
    drawn = await step(`the drawing of frame ${frame}`, () => capture.drawFrame(session, frame));
    await mayKeep(session, loaded, frame, { given: false });
  }
  if (drawn.width !== format.width || drawn.height !== format.height) throw new Error(`the still came out ${drawn.width}x${drawn.height}, not ${format.width}x${format.height}`);
  return { drawn, first };
}
