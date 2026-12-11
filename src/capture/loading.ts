// The loading line of the visitor's page (kit/05-ARCHITECTURE.md, Modes: live). The world is many files, and
// until they are in the page drew nothing. One sentence stands in index.html itself, so that it is painted before
// any script of the site has run, and the page's start (../main.ts) takes it away with the first frame after the
// world is ready is drawn through (`firstFrameAfter` below), or at once when the world has failed. It is a person's page alone: under capture, a take or a probe the start hides it at once, long before a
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
 * The line stays until the first frame after the world is ready is drawn through.
 * `ready` is told when the world can be walked. The display hands the page its next frame at once, and in that
 * one the world is drawn for the first time: its programs are made and its buffers and pictures handed over,
 * and the drawing side works that off long after the page's own turn is done (measured in software drawing: the
 * frame after it came 23 s later, and the drawing was through 34 s after that, the page standing still). So the
 * line waits on the display's frames, and on `mark`: it is laid at the second frame after `ready`, behind
 * everything the first one asked whichever of the page's callbacks ran first in it, and it is asked at each
 * frame from the third on whether what was asked before it is drawn through. What comes back fails as `ready`
 * fails, at once, and holds with the first frame at which the mark says yes. `nextFrame` is the display's own
 * asking (requestAnimationFrame on the page), asked only when the world is ready; no clock is read here. Where
 * no mark is given the third frame after `ready` takes the line away.
 */
export function firstFrameAfter(ready: Promise<unknown>, nextFrame: (then: () => void) => void, mark: () => () => boolean = () => () => true): Promise<void> {
  return ready.then(() => new Promise<void>((come) => {
    let through: () => boolean = () => false;
    const look = (): void => { if (through()) come(); else nextFrame(look); };
    const second = (): void => { through = mark(); nextFrame(look); };
    const first = (): void => { nextFrame(second); };
    nextFrame(first);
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
