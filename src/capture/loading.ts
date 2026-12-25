// The loading line of the visitor's page (kit/05-ARCHITECTURE.md, Modes: live). The world is many files, and
// until they are in the page drew nothing. One sentence stands in index.html itself, so that it is painted before
// any script of the site has run, and the page's start (../main.ts) takes it away with the first frame after the
// world is ready is drawn through (`firstFrameAfter` below), or at once when the world has failed. It is a person's page alone: under capture, a take or a probe the start hides it at once, long before a
// frame is made (a frame is read from the canvas, which the line is never part of). This file holds only the
// words and that rule: it reads no device and no state, so it runs in node as it runs on the page. The drawing
// side is handed in by the page's start, and read for one thing: whether it has caught up.
import { DRAWING_FIRST_VIEW_WORDS, FILES_LOADED_WORDS, FILES_NOT_LOADED_WORDS, PREPARING_SCENE_WORDS } from '../copy.ts';

/** The id of the line's element in index.html. */
export const LOADING_ID = 'loading';

/**
 * The cover of the scene while the line stands (the deputy's note n4212 of Dec 11, 2026: "While the loading line
 * stands on the visitor's page, nothing of the scene shows: the window is the line on black."). Before the world
 * is ready the page draws what it has, and what it has is part of a world (MEASURED by the deputy on the built
 * page of f4be589b9: whole rows of the canvas pale behind the line in its first frames). So the canvas's box in
 * index.html carries this class from the first paint, and the style there lays the page's ground over the whole box
 * for it; the page's start takes the class away in the same breath as it hides the line (../main.ts, `loaded`),
 * so the two stand and go together. The cover takes no click and never blocks a requested draw or read.
 * The page's own words (the list of the keys, a tell, a fault's notice)
 * lie over the box and are not covered.
 */
export const STAGE_ID = 'stage';
export const COVERED = 'covered';

/** What the page says from its first paint until the world is ready: the page's words stand in ../copy.ts, and this name hands them on. */
export { LOADING_WORDS } from '../copy.ts';

/** The id of the element beside the line that counts the world's files (index.html): an element of its own, and no live region. */
export const LOADING_FILES_ID = 'loadingFiles';

/** How often the page reads the count while the line stands, in milliseconds: a timer of the page, not the display's frames, which a loading page may be handed seldom. */
export const FILES_EVERY_MS = 250;

/** On the first view, a silent model must not keep Begin waiting forever. This is not a total time limit. */
export const MODEL_SILENCE_MS = 60_000;

/** The page supplies both the request and its timer. A stall is an ordinary failed read for ModelsDrawer. */
export async function firstModelBytes(
  address: string,
  ask: (address: string, options: { signal: AbortSignal }) => Promise<Response>,
  later: (run: () => void, ms: number) => () => void,
): Promise<ArrayBuffer> {
  const controller = new AbortController();
  const chunks: Uint8Array[] = [];
  let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
  let disarm: (() => void) | undefined;
  let generation = 0;

  // Neither a rejected cancellation nor one that never answers may keep the next group of files waiting.
  function discard(part: { cancel(): Promise<void> } | null | undefined): void {
    try { void part?.cancel().catch(() => undefined); } catch { /* Already closed or locked. */ }
  }

  return new Promise<ArrayBuffer>((resolve, reject) => {
    function clear(): void {
      generation++;
      disarm?.();
      disarm = undefined;
    }

    function renew(): void {
      clear();
      const mine = generation;
      disarm = later(() => {
        if (mine !== generation) return;
        clear();
        reject(new Error('model download stalled'));
        chunks.length = 0;
        controller.abort();
        discard(reader);
      }, MODEL_SILENCE_MS);
    }

    async function read(): Promise<void> {
      try {
        renew();
        const answer = await ask(address, { signal: controller.signal });
        if (controller.signal.aborted) { discard(answer.body); return; }
        if (!answer.ok) {
          discard(answer.body);
          throw new Error(`the site answered ${answer.status}`);
        }
        renew();
        if (!answer.body) {
          const bytes = await answer.arrayBuffer();
          if (!controller.signal.aborted) resolve(bytes);
          return;
        }
        reader = answer.body.getReader();
        let total = 0;
        for (;;) {
          const part = await reader.read();
          if (controller.signal.aborted) return;
          if (part.done) break;
          if (!part.value.byteLength) continue;
          chunks.push(part.value);
          total += part.value.byteLength;
          renew();
        }
        const bytes = new Uint8Array(total);
        let at = 0;
        for (const chunk of chunks) {
          bytes.set(chunk, at);
          at += chunk.byteLength;
        }
        resolve(bytes.buffer);
      } finally {
        clear();
        reader?.releaseLock();
      }
    }
    void read().catch(reject);
  });
}

/**
 * After Begin, only the display that owns the picture can count a model's silence. A held walk
 * can still see new models. A hidden tab or a missing view supplies no interval, not a new minute.
 * The first view keeps its own wall timer: it need not be getting display frames at all.
 */
export class WalkModelReads {
  private readonly alarms = new Set<{ run: () => void; leftMs: number; started: boolean }>();

  read(address: string, ask: Parameters<typeof firstModelBytes>[1]): Promise<ArrayBuffer> {
    return firstModelBytes(address, ask, (run, ms) => {
      const alarm = { run, leftMs: ms, started: false };
      this.alarms.add(alarm);
      return () => { this.alarms.delete(alarm); };
    });
  }

  /** The real interval of a usable flat or tracked frame, before any pause or tick limit. */
  frame(seconds: number): void {
    if (!this.alarms.size || !Number.isFinite(seconds) || seconds < 0) return;
    // An abort may cancel another alarm or add a new one. Neither is due in this batch.
    for (const alarm of [...this.alarms]) {
      // A request, headers or a new chunk may have arrived between callbacks. Begin at the
      // first owned frame, even a zero on return, never at the start of a possibly long interval.
      if (!alarm.started) { alarm.started = true; continue; }
      alarm.leftMs -= seconds * 1000;
      if (alarm.leftMs <= 0 && this.alarms.delete(alarm)) alarm.run();
    }
  }
}

/** The files of the world's models, counted: how many the world names, how many are still on their way, how many failed. */
export interface FileCounts { files: number; loading: number; failed: number }

/**
 * What the count beside the line says (the lead's word SP-6 of Dec 14, 2026, point 2): how many of the world's
 * files are loaded, and, where a file failed, how many did not load. Nothing where the count is not known or
 * names no file: the element then stays hidden. The words are src/copy.ts's, with the numbers put in.
 */
export function filesLine(counts: FileCounts | null): string {
  if (counts === null || !(counts.files > 0)) return '';
  const loaded = FILES_LOADED_WORDS.replace('{loaded}', String(counts.files - counts.loading - counts.failed)).replace('{files}', String(counts.files));
  return counts.failed > 0 ? `${loaded} ${FILES_NOT_LOADED_WORDS.replace('{failed}', String(counts.failed))}` : loaded;
}

/** Only the visitor waiting under the loading line needs to know what follows a complete model count. */
export function loadingFilesLine(counts: FileCounts | null, view: { first: boolean; waiting: boolean; worldCame: boolean }): string {
  const plain = filesLine(counts);
  if (!view.first || !view.waiting || !counts || plain === '' || counts.loading !== 0 || counts.failed !== 0) return plain;
  return `${plain} ${view.worldCame ? DRAWING_FIRST_VIEW_WORDS : PREPARING_SCENE_WORDS}`;
}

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

/**
 * The walk's start under the cover (the lead's word of Dec 11, 2026, 8:37 PM MT: "the walk holding its start until
 * the loading line is gone"). The fault, MEASURED Dec 11, 2026 on a local page of the working build with its load
 * held by code: the page's clock followed real time from the display's first frame, so the walker's rig went by
 * itself from z 75.611 at tick 0 to z 67.611 at tick 604 while the line stood and nothing of the scene showed.
 * `frame()` is asked once at each frame of the display, before its ticks, and says whether that frame runs no
 * tick: every frame at which the cover still stood when the frame before it was asked, and so the frame at which
 * the cover is first found gone as well. The first picture a visitor sees is then the walk at its start, and the
 * ticks follow real time from the frame after it, by that frame's own time alone. Once the start is let go it is
 * never held again, whatever `covered` answers later. Where the page gives no `covered` (or it answers false at
 * the first frame, as on every page without a line) only the display's first frame runs no tick, and that frame
 * has no time behind it: such a page begins as it did.
 */
export class StartHold {
  private holds = true;
  private readonly covered: (() => boolean) | undefined;

  constructor(covered?: () => boolean) {
    this.covered = covered;
  }

  /** True until a frame has found the cover gone. */
  get held(): boolean {
    return this.holds;
  }

  /** Asked once at each frame of the display, before its ticks: true where this frame runs no tick. */
  frame(): boolean {
    const was = this.holds;
    if (was) this.holds = this.covered?.() === true;
    return was;
  }
}

/** Only for the flat display loop, after its initial draw. A new buffer always needs its own first picture. */
export function keepLoadingFrame(frame: { mode: string; drawsWorld: boolean; covered: boolean; pending: boolean; buffersNew: boolean; tick: number }): boolean {
  return frame.mode === 'live' && frame.drawsWorld && frame.covered && frame.pending && !frame.buffersNew && frame.tick === 0;
}

/**
 * The covered start has a fixed list. Lay it again once per batch of newly loaded models so their sheets
 * can start while other models load. A real draw already lays it, and settlement lays the last batch even
 * if the display never calls back. Once only sheets remain, stop scanning the list.
 */
export function loadingProgress(read: () => FileCounts | null, prepare: () => void): (keeping: boolean) => void {
  let prepared = 0;
  let finished = false;
  return (keeping) => {
    if (finished) return;
    const counts = read();
    if (!counts || counts.files === 0) return;
    if (counts.loading === 0) {
      finished = true;
      return;
    }
    const loaded = counts.files - counts.loading - counts.failed;
    if (loaded <= prepared) return;
    prepared = loaded;
    if (keeping) prepare();
  };
}

/** The part of the page's drawing side (its WebGL2 context) that a mark reads; `isSync` where it has it, as every browser's context has. */
export type DrawingSide = Pick<WebGL2RenderingContext, 'SYNC_GPU_COMMANDS_COMPLETE' | 'SYNC_STATUS' | 'SIGNALED' | 'fenceSync' | 'getSyncParameter' | 'deleteSync' | 'flush' | 'isContextLost'> & Partial<Pick<WebGL2RenderingContext, 'isSync'>>;

/**
 * A mark on the drawing side, laid now: what comes back says whether everything asked of it before the mark
 * is drawn through (the context's own fence; asking never waits). It says yes at once where there is no
 * drawing side or it gives no fence, and where the context is lost: the line never waits on what cannot answer.
 * A context that was taken and given back between two frames is never met lost by an asking (a tab laid aside
 * draws no frame): the context in hand is a new one then and the fence is a thing of the old one, which the
 * drawing side refuses to be asked about (0x502, at every frame, and the page's check of its first frame back
 * stops the page for it: tests/core/page.test.mjs, "counts a context that was taken and given back between two
 * frames"). So before the fence is asked the context is asked whether the fence is still its own (`isSync`,
 * which raises nothing), and a fence that is not says yes like a lost context: it is neither asked nor dropped.
 * Once the mark has said yes it asks the drawing side nothing more.
 */
export function drawnThroughMark(gl: DrawingSide | null): () => boolean {
  const fence = gl && !gl.isContextLost() ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
  if (!gl || !fence) return () => true;
  gl.flush();
  let through = false;
  return () => {
    if (through) return true;
    if (gl.isContextLost() || (gl.isSync !== undefined && !gl.isSync(fence))) { through = true; return true; }
    if (gl.getSyncParameter(fence, gl.SYNC_STATUS) !== gl.SIGNALED) return false;
    gl.deleteSync(fence);
    through = true;
    return true;
  };
}
