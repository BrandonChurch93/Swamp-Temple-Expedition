// The frames of a take of the walk, drawn through the walker's own eyes: one shared function for every tool that
// draws a run of frames of a take in the world (the lead's ruling FC-7 of Dec 14, 2026, point 7a). It was lifted out
// of npm run stress (tools/stress.mjs), which calls it; the drawer of the film (tools/lib/film-draw.mjs) calls it too.
//
// What it does, in the order every such tool keeps:
// - opens the page at the world's address, in capture, at the size and tier handed in. The page is opened by the
//   capture module handed in (`capture.openShowcase`): a command hands in the module with the door of the head behind
//   it (tools/lib/site-head.mjs, captureOfHead), as seq and stress do, so that the site drawn is the one built from
//   the tree's head; a test hands in a stand-in;
// - refuses a page that cannot play a take in the world, loads the take, and passes the door every tool takes between
//   a load and its first frame (tools/lib/preset-core.mjs, mayRecord): no frame of a preset that is not built, or with
//   a hand at the head;
// - asks the page whether its drawing context fell (tools/lib/page-context.mjs), once here and behind every frame;
// - gives `frame(index)`: the frame of the take drawn, the hands read again at its tick (mayKeep), the question on the
//   context behind that, and the size held to the one asked for. A frame that fails any of these is thrown, not given.
//
// It writes nothing and names no file: what becomes of a frame is its caller's.
import { contextHolds } from './page-context.mjs';
import { WORLD_ADDRESS, mayKeep, mayRecord } from './preset-core.mjs';
import { worldFaults } from './seq-core.mjs';

/**
 * Opens the page and plays the take. `capture` holds the page's side ({ openShowcase, loadTake, drawFrame }:
 * tools/lib/capture.mjs, behind the door of the head where it runs as a command); `take` is the take as read from the
 * walk's take file; `width`, `height` and `tier` are those of the run.
 * Gives { session, loaded, frame(index), close() }. Where the page cannot play the take, or the door refuses, the page
 * is closed here and the refusal thrown; after that its caller closes it, by `close()`.
 */
export async function openTake({ capture, take, width, height, tier }) {
  const query = WORLD_ADDRESS;
  const session = await capture.openShowcase({ mode: 'capture', width, height, tier, query });
  try {
    const before = worldFaults({ world: session.info?.world ?? null, query });
    if (before.length) throw new Error(`the page cannot play the take: ${before.join('; ')}`);
    const loaded = await capture.loadTake(session, take);
    // The door every tool takes between a load and its first frame: no frame is drawn of a preset that is not built, or with a hand at the head.
    await mayRecord(session, loaded, { given: true });
    const after = worldFaults({ world: session.info.world, query, loaded, take });
    if (after.length) throw new Error(`the page did not play the take: ${after.join('; ')}`);
    // The question to the page whether its drawing context fell: here once, and behind every frame.
    await contextHolds(session, 'before the first frame');
    const frame = async (index) => {
      const drawn = await capture.drawFrame(session, index);
      // The hands are read again at this frame's tick, before the frame is handed on.
      await mayKeep(session, loaded, index, { given: true });
      // Behind the reading of the hands: a frame drawn while the drawing context fell is not handed on.
      await contextHolds(session, `behind frame ${index}`);
      if (drawn.width !== width || drawn.height !== height) throw new Error(`frame ${index} came out ${drawn.width}x${drawn.height}, not ${width}x${height}`);
      return drawn;
    };
    return { session, loaded, frame, close: () => session.close() };
  } catch (error) {
    await session.close();
    throw error;
  }
}

/**
 * The page's side with a watch on its opening, for a caller that bounds the opening of a page (the drawer of the film,
 * where a bound is handed in: the lead's ruling FC-30 of Dec 14, 2026, point 3). openTake opens the page and loads the
 * take in one step, so a caller that stops waiting for it holds no page to close; with the watch it does:
 * `capture` is the page's side as handed in but for `openShowcase`, which keeps the session it opened; `session()`
 * gives that session, or null while none is open; after `drop()` a session that comes late is closed at once and its
 * opening fails, so that no take is loaded into a page no one waits for.
 */
export function watchOpening(capture) {
  let session = null; let dropped = false;
  const openShowcase = async (options) => {
    const opened = await capture.openShowcase(options);
    if (dropped) {
      await opened.close();
      throw new Error('the page came open after its opening was given up: it is closed');
    }
    session = opened;
    return opened;
  };
  return { capture: { ...capture, openShowcase }, session: () => session, drop: () => { dropped = true; } };
}
