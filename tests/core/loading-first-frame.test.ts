// The loading line stays until the first frame after the world is ready is drawn through (the deputy's note
// n3879 of Dec 10, 2026, 2). Measured on a top page of main 8d45e1c6f: `ready` was told, and for 25 s and more
// after it no frame came at all, so the line went and the page stood still with nothing said. Measured then on
// this branch, frame by frame: the display hands the page a frame at once after `ready`, and in that one the
// world is drawn for the first time (77 programs, 2,614 buffers, 204 pictures); the frame after it came 23 s
// later, and the drawing side was through with the first one 34 s after that. So the line waits two frames, lays
// a mark behind what the first one asked, and goes with the first frame after that at which the drawing side
// says the mark is passed; where the world fails it goes at once, as before.
//
// What is read here, by name:
//   - the engine's `firstFrameAfter(ready, nextFrame, mark)` of src/capture/loading.ts: a promise that fails as
//     `ready` fails, and holds only with a frame after `ready` at which the mark, laid at the second frame
//     after `ready`, says yes. `nextFrame` is the
//     display's own asking (requestAnimationFrame on the page); here it is a list the case runs by hand, so no
//     clock is read;
//   - the engine's `drawnThroughMark(gl)` there: the mark, one fence of the page's own WebGL2 context. Here the
//     context is a stand-in that counts what it is asked;
//   - src/main.ts, which lays both under the line at a person's page, with the display's requestAnimationFrame
//     and the context of the page's one canvas.
// No page, nothing drawn. The page itself is proved on a built site (the hand-in's page run).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { drawnThroughMark, firstFrameAfter, type DrawingSide } from '../../src/capture/loading.ts';

const ROOT = resolve(__dirname, '..', '..');
const main = readFileSync(resolve(ROOT, 'src/main.ts'), 'utf8');

/** Everything promised so far has run: the turns a promise takes, with no clock. */
async function settle(): Promise<void> {
  for (let i = 0; i < 8; i += 1) await Promise.resolve();
}

/** A display the case runs by hand: what was asked of it waits in a list until the case hands a frame out. */
function display(): { nextFrame: (then: () => void) => void; asked: () => number; frame: () => void } {
  let waiting: (() => void)[] = [];
  let asked = 0;
  return {
    nextFrame: (then) => { asked += 1; waiting.push(then); },
    asked: () => asked,
    frame: () => { const now = waiting; waiting = []; for (const f of now) f(); },
  };
}

describe('the loading line and the first frame after ready', () => {
  it('stays while the world is not ready, and asks the display for nothing yet', async () => {
    const d = display();
    let gone = 0;
    firstFrameAfter(new Promise<void>(() => undefined), d.nextFrame).then(() => { gone += 1; }, () => { gone += 1; });
    await settle();
    d.frame();
    await settle();
    expect(d.asked()).toBe(0);
    expect(gone).toBe(0);
  });

  it('stays when the world is ready through the frame the world is first drawn in and the one the mark is laid in, and goes with the next where nothing is waited on', async () => {
    const d = display();
    let gone = 0;
    let failed = 0;
    let tell: () => void = () => undefined;
    const ready = new Promise<void>((r) => { tell = r; });
    firstFrameAfter(ready, d.nextFrame).then(() => { gone += 1; }, () => { failed += 1; });
    // A frame before `ready` is no frame after it.
    d.frame();
    await settle();
    expect(gone).toBe(0);
    tell();
    await settle();
    // Ready, and no frame yet: the line stands, and the display was asked once.
    expect(d.asked()).toBe(1);
    expect(gone).toBe(0);
    // However long that takes: nothing but the frames takes the line away.
    await settle();
    await settle();
    expect(gone).toBe(0);
    // The first frame after ready: the world is first drawn in it. The line stands.
    d.frame();
    await settle();
    expect([d.asked(), gone]).toEqual([2, 0]);
    // The second: the mark is laid. The line stands.
    d.frame();
    await settle();
    expect([d.asked(), gone]).toEqual([3, 0]);
    // The third: with no mark given there is nothing to wait on, and the line goes.
    d.frame();
    await settle();
    expect(gone).toBe(1);
    expect(failed).toBe(0);
    // Three frames are asked for, no more: the frames after are the walk's own.
    d.frame();
    await settle();
    expect(d.asked()).toBe(3);
    expect(gone).toBe(1);
  });

  it('goes at once where the world fails: no frame is waited for', async () => {
    const d = display();
    let gone = 0;
    let failed: unknown = null;
    firstFrameAfter(Promise.reject(new Error('the world did not load')), d.nextFrame).then(() => { gone += 1; }, (e: unknown) => { failed = e; });
    await settle();
    expect(d.asked()).toBe(0);
    expect(gone).toBe(0);
    expect(String(failed)).toContain('the world did not load');
  });

  it('lays the mark at the second frame after ready, never before, and stays through the frames at which it is not passed; it goes with the first at which it is', async () => {
    const d = display();
    let gone = 0;
    let marks = 0;
    let asked = 0;
    let caughtUp = false;
    let tell: () => void = () => undefined;
    const ready = new Promise<void>((r) => { tell = r; });
    firstFrameAfter(ready, d.nextFrame, () => { marks += 1; return () => { asked += 1; return caughtUp; }; }).then(() => { gone += 1; }, () => { gone -= 1; });
    await settle();
    d.frame();
    await settle();
    expect(marks).toBe(0);
    tell();
    await settle();
    // Ready alone lays no mark: what the first frame after it asks of the drawing side must lie before the mark.
    expect([marks, asked, gone]).toEqual([0, 0, 0]);
    d.frame();
    await settle();
    expect([marks, asked, gone]).toEqual([0, 0, 0]);
    // The second frame after ready lays it, once, and does not ask it yet.
    d.frame();
    await settle();
    expect([marks, asked, gone]).toEqual([1, 0, 0]);
    for (let i = 1; i <= 3; i += 1) {
      d.frame();
      await settle();
      expect([marks, asked, gone]).toEqual([1, i, 0]);
    }
    caughtUp = true;
    // Not without a frame: the drawing side is asked at the display's frames alone.
    await settle();
    expect(gone).toBe(0);
    d.frame();
    await settle();
    expect(gone).toBe(1);
    expect(marks).toBe(1);
    expect(asked).toBe(4);
    expect(d.asked()).toBe(6);
    d.frame();
    await settle();
    expect(asked).toBe(4);
    expect(d.asked()).toBe(6);
  });

  /** A drawing side that counts what it is asked: one fence, not passed until the case says so. */
  function side(over: Partial<Record<'noFence' | 'lost', boolean>> = {}): { gl: DrawingSide; pass: () => void; lose: () => void; counts: { fences: number; flushes: number; asked: number; deleted: number } } {
    const counts = { fences: 0, flushes: 0, asked: 0, deleted: 0 };
    let passed = false;
    let lost = over.lost === true;
    const fence = { fence: true };
    const gl = {
      SYNC_GPU_COMMANDS_COMPLETE: 0x9117, SYNC_STATUS: 0x9114, SIGNALED: 0x9119,
      fenceSync: (condition: number, flags: number) => { expect([condition, flags]).toEqual([0x9117, 0]); counts.fences += 1; return over.noFence ? null : fence; },
      getSyncParameter: (sync: unknown, name: number) => { expect(sync).toBe(fence); expect(name).toBe(0x9114); counts.asked += 1; return passed ? 0x9119 : 0x9118; },
      deleteSync: (sync: unknown) => { expect(sync).toBe(fence); counts.deleted += 1; },
      flush: () => { counts.flushes += 1; },
      isContextLost: () => lost,
    } as unknown as DrawingSide;
    return { gl, pass: () => { passed = true; }, lose: () => { lost = true; }, counts };
  }

  it('asks the drawing side by one fence laid at the mark: no while it is not passed, yes once it is, and nothing after', () => {
    const s = side();
    const through = drawnThroughMark(s.gl);
    expect(s.counts).toEqual({ fences: 1, flushes: 1, asked: 0, deleted: 0 });
    expect(through()).toBe(false);
    expect(through()).toBe(false);
    expect(s.counts).toEqual({ fences: 1, flushes: 1, asked: 2, deleted: 0 });
    s.pass();
    expect(through()).toBe(true);
    expect(s.counts).toEqual({ fences: 1, flushes: 1, asked: 3, deleted: 1 });
    // Yes stays yes, and the fence that was given back is never asked again.
    expect(through()).toBe(true);
    expect(through()).toBe(true);
    expect(s.counts).toEqual({ fences: 1, flushes: 1, asked: 3, deleted: 1 });
  });

  it('never waits on a drawing side that cannot answer: none, one that gives no fence, one that is lost', () => {
    expect(drawnThroughMark(null)()).toBe(true);
    const none = side({ noFence: true });
    expect(drawnThroughMark(none.gl)()).toBe(true);
    expect(none.counts).toEqual({ fences: 1, flushes: 0, asked: 0, deleted: 0 });
    const lostAtFirst = side({ lost: true });
    expect(drawnThroughMark(lostAtFirst.gl)()).toBe(true);
    expect(lostAtFirst.counts).toEqual({ fences: 0, flushes: 0, asked: 0, deleted: 0 });
    const lostLater = side();
    const through = drawnThroughMark(lostLater.gl);
    expect(through()).toBe(false);
    lostLater.lose();
    expect(through()).toBe(true);
    expect(through()).toBe(true);
    // A lost context is asked nothing: the fence went with it.
    expect(lostLater.counts).toEqual({ fences: 1, flushes: 1, asked: 1, deleted: 0 });
  });

  it('is laid under the line by the page\'s start at a person\'s page, with the display\'s own frames and the canvas\'s own drawing side', () => {
    expect(main).toMatch(/import \{[^}]*\bfirstFrameAfter\b[^}]*\} from '\.\/capture\/loading\.ts'/);
    expect(main).toMatch(/import \{[^}]*\bdrawnThroughMark\b[^}]*\} from '\.\/capture\/loading\.ts'/);
    expect(main).toMatch(/if \(ready && loadingShown\(location\.search\)\) firstFrameAfter\(ready, \(then\) => \{ requestAnimationFrame\(\(\) => then\(\)\); \}, \(\) => drawnThroughMark\(drawingSide\(\)\)\)\.then\(loaded, loaded\);/);
    expect(main).toMatch(/function drawingSide\(\): WebGL2RenderingContext \| null \{\n  const canvas = document\.getElementById\('view'\) as HTMLCanvasElement \| null;\n  return canvas \? canvas\.getContext\('webgl2'\) : null;\n\}/);
  });
});
