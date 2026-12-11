// The loading line stays until the first frame after the world is ready (the deputy's note n3879 of Dec 10,
// 2026, 2). Measured on a top page of main 8d45e1c6f: `ready` was told, and for 25 s and more after it no frame
// came at all, so the line went and the page stood still with nothing said. The line now goes with the first
// frame the display hands the page after `ready`; where the world fails it goes at once, as before.
//
// What is read here, by name:
//   - the engine's `firstFrameAfter(ready, nextFrame)` of src/capture/loading.ts: a promise that fails as `ready`
//     fails, and holds only when the next frame after `ready` has come. `nextFrame` is the display's own asking
//     (requestAnimationFrame on the page); here it is a list the case runs by hand, so no clock is read;
//   - src/main.ts, which lays that under the line at a person's page, with the display's requestAnimationFrame.
// No page, nothing drawn. The page itself is proved on a built site (the hand-in's page run).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { firstFrameAfter } from '../../src/capture/loading.ts';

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

  it('stays when the world is ready until the display hands out the next frame, and goes with that one', async () => {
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
    // However long that takes: nothing but the frame takes the line away.
    await settle();
    await settle();
    expect(gone).toBe(0);
    d.frame();
    await settle();
    expect(gone).toBe(1);
    expect(failed).toBe(0);
    // One frame is asked for, no more: the frames after it are the walk's own.
    d.frame();
    await settle();
    expect(d.asked()).toBe(1);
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

  it('is laid under the line by the page\'s start at a person\'s page, with the display\'s own frames', () => {
    expect(main).toMatch(/import \{[^}]*\bfirstFrameAfter\b[^}]*\} from '\.\/capture\/loading\.ts'/);
    expect(main).toMatch(/if \(ready && loadingShown\(location\.search\)\) firstFrameAfter\(ready, \(then\) => \{ requestAnimationFrame\(\(\) => then\(\)\); \}\)\.then\(loaded, loaded\);/);
  });
});
