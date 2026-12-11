// The loading line of the visitor's page (kit/05-ARCHITECTURE.md, Modes: live). The world is many files, and
// until they are in the page drew nothing. One sentence stands in index.html itself, so that it is painted before
// any script of the site has run, and the page's start (../main.ts) takes it away with the first frame after the
// world is ready that the drawing side has caught up for (`firstFrameAfter` below), or at once when the world has failed. It is a person's page alone: under capture, a take or a probe the start hides it at once, long before a
// frame is made (a frame is read from the canvas, which the line is never part of). This file holds only the
// words and that rule: it reads no device and no state, so it runs in node as it runs on the page. The drawing
// side is handed in by the page's start, and read for one thing: whether it has caught up.

/** The id of the line's element in index.html. */
export const LOADING_ID = 'loading';

/** What the page says from its first paint until the world is ready. A stand-in sentence; index.html holds the same words. */
export const LOADING_WORDS = 'The swamp is loading: about 170 MB, a minute or more. The walk starts by itself when it is ready.';

/** Whether the line stays for the address the page was opened at (location.search): the plain address and mode=live alone. */
export function loadingShown(search: string): boolean {
  const mode = new URLSearchParams(search).get('mode');
  return mode === null || mode === 'live';
}

/**
 * The line stays until the first frame after the world is ready that the drawing side has caught up for.
 * `ready` is told when the world can be walked. The display hands the page its next frame within a second of
 * that (measured), but the drawing side may still be working off what it was asked while the world loaded
 * (measured in software drawing: 25 s and more in which the page stands still). So the line waits on both: on
 * the display's frames, and at each of them on `mark`, laid when the world is ready, which says whether what
 * was asked up to then is drawn through. What comes back fails as `ready` fails, at once, and holds with the
 * first frame after `ready` at which the mark says yes. `nextFrame` is the display's own asking
 * (requestAnimationFrame on the page), asked only when the world is ready; no clock is read here. Where no
 * mark is given the first frame after `ready` takes the line away.
 */
export function firstFrameAfter(ready: Promise<unknown>, nextFrame: (then: () => void) => void, mark: () => () => boolean = () => () => true): Promise<void> {
  return ready.then(() => new Promise<void>((come) => {
    const through = mark();
    const look = (): void => { if (through()) come(); else nextFrame(look); };
    nextFrame(look);
  }));
}

/** The part of the page's drawing side (its WebGL2 context) that a mark reads. */
export type DrawingSide = Pick<WebGL2RenderingContext, 'SYNC_GPU_COMMANDS_COMPLETE' | 'SYNC_STATUS' | 'SIGNALED' | 'fenceSync' | 'getSyncParameter' | 'deleteSync' | 'flush' | 'isContextLost'>;

/**
 * A mark on the drawing side, laid now: what comes back says whether everything asked of it before the mark
 * is drawn through (the context's own fence; asking never waits). It says yes at once where there is no
 * drawing side or it gives no fence, and where the context is lost: the line never waits on what cannot answer.
 * Once it has said yes it asks the drawing side nothing more.
 */
export function drawnThroughMark(gl: DrawingSide | null): () => boolean {
  const fence = gl && !gl.isContextLost() ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
  if (!gl || !fence) return () => true;
  gl.flush();
  let through = false;
  return () => {
    if (through) return true;
    if (gl.isContextLost()) { through = true; return true; }
    if (gl.getSyncParameter(fence, gl.SYNC_STATUS) !== gl.SIGNALED) return false;
    gl.deleteSync(fence);
    through = true;
    return true;
  };
}
