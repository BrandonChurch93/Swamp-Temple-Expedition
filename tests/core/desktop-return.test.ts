// The pointer that left the page and came back keeps the walker's turn (the deputy's notes n3887 4 and n3892 of
// Dec 10, 2026). Where the page does not hold the mouse (src/capture/mouse-free.ts: the working address, shown
// inside a frame) the mouse turns the view by every movement the browser tells, and the browser tells the first
// movement after the pointer was away as the whole way between where it left and where it came in: taken out
// below the frame and brought in again 200 px aside, it turned the view 24 degrees (MEASURED by room waters in a
// frame on main 9ebc9653a). A person must keep his turn when the mouse leaves the frame: so the first movement
// after the pointer has left the page is dropped.
//
// What is read here, by name: the engine's `attachDesktop` and `DesktopDevice` of src/capture/desktop.ts, with
// the two ways a build has the mouse (src/capture/mouse-held.ts, src/capture/mouse-free.ts). The page is the
// test's own: a document with a root element (`documentElement`), which is where a browser tells that the
// pointer left the page (`mouseleave`). No browser, nothing drawn; the frame itself is proved on a built site.
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { attachDesktop, DesktopDevice, type DesktopNumbers } from '../../src/capture/desktop.ts';
import { mouseHold as mouseFree } from '../../src/capture/mouse-free.ts';
import { mouseHold as mouseHeld } from '../../src/capture/mouse-held.ts';

const ROOT = resolve(__dirname, '..', '..');
const config = readRawConfig(ROOT) as { walk: { eyeHeightM: number }; engine: Record<string, number> };
const numbers: DesktopNumbers = {
  eyeHeightM: config.walk.eyeHeightM,
  mouseDegreesPerPixel: config.engine.desktopMouseDegreesPerPixel,
  pitchLimitDegrees: config.engine.desktopPitchLimitDegrees,
  loweredHeadM: config.engine.desktopLoweredHeadM,
  handSideM: config.engine.desktopHandSideM,
  handDownM: config.engine.desktopHandDownM,
  handNearM: config.engine.desktopHandNearM,
  handFarM: config.engine.desktopHandFarM,
  handWheelStepM: config.engine.desktopHandWheelStepM,
};
const PX = numbers.mouseDegreesPerPixel;

type Hearing = (e: unknown) => void;
/** Something of the page that hears events, and can be sent one. */
function hearer() {
  const heard = new Map<string, Hearing[]>();
  return {
    addEventListener: (name: string, f: Hearing) => { heard.set(name, [...(heard.get(name) ?? []), f]); },
    removeEventListener: (name: string, f: Hearing) => { heard.set(name, (heard.get(name) ?? []).filter((g) => g !== f)); },
    send: (name: string, e: Record<string, unknown> = {}) => { for (const f of heard.get(name) ?? []) f({ preventDefault: () => undefined, ...e }); },
    listening: () => [...heard.entries()].filter(([, list]) => list.length > 0).map(([name]) => name).sort(),
  };
}

/** A page of the test's own: a window, a document with its root element (none where `rootless`), a canvas. */
function pageOfTheTest(rootless = false) {
  const [win, docHears, root, canvasHears] = [hearer(), hearer(), hearer(), hearer()];
  const doc = { ...docHears, pointerLockElement: null as unknown, defaultView: win, ...(rootless ? {} : { documentElement: root }) };
  const canvas = { ...canvasHears, ownerDocument: doc, requestPointerLock: () => undefined };
  return {
    canvas: canvas as unknown as HTMLCanvasElement,
    doc,
    /** The mouse moved over the page, as the browser tells it. */
    move: (movementX: number, movementY = 0) => docHears.send('mousemove', { movementX, movementY }),
    /** The pointer left the page, as the browser tells it. */
    leave: () => root.send('mouseleave'),
    listening: () => ({ window: win.listening(), document: docHears.listening(), root: root.listening(), canvas: canvasHears.listening() }),
  };
}

const wired = (hold: typeof mouseFree, rootless = false) => {
  const page = pageOfTheTest(rootless);
  const d = new DesktopDevice(numbers);
  const off = attachDesktop(d, page.canvas, { free: false, onList: () => undefined, hold });
  return { page, d, off };
};

describe('the pointer that left the page and came back', () => {
  it('keeps the turn made before leaving: brought in again 200 px aside, it turns the walker by nothing', () => {
    const { page, d } = wired(mouseFree);
    page.move(-100);
    expect(d.take().turnDeg).toBeCloseTo(100 * PX, 12);
    page.leave();
    // The browser tells the way between as the first movement: 200 px aside, and the way down and up again.
    page.move(200, -30);
    const back = d.take();
    expect(back.turnDeg).toBe(0);
    // Without the dropping this is the jump that was measured: 24 degrees.
    expect(200 * PX).toBeCloseTo(24, 12);
  });

  it('drops that one movement whole, and no more: every input of the ticks is as if the pointer had never left', () => {
    const play = (leaves: boolean): string => {
      const { page, d } = wired(mouseFree);
      const takes = [];
      page.move(-100, 12);
      takes.push(d.take());
      if (leaves) {
        page.leave();
        page.move(200, -30);
      }
      takes.push(d.take());
      page.move(50, -8);
      takes.push(d.take());
      page.move(-7, 3);
      takes.push(d.take());
      return JSON.stringify(takes);
    };
    expect(play(true)).toBe(play(false));
    // And the movements after the return do count: the play is not one of ticks that take nothing.
    const { page, d } = wired(mouseFree);
    page.leave();
    page.move(200);
    page.move(50);
    expect(d.take().turnDeg).toBeCloseTo(-50 * PX, 12);
  });

  it('is dropped once for each leaving, however often the leaving was told', () => {
    const { page, d } = wired(mouseFree);
    page.leave();
    page.leave();
    page.move(200);
    page.move(10);
    expect(d.take().turnDeg).toBeCloseTo(-10 * PX, 12);
    page.leave();
    page.move(-300);
    page.move(-10);
    expect(d.take().turnDeg).toBeCloseTo(10 * PX, 12);
  });

  it('is unwired with the rest: after the unwiring the root element hears nothing', () => {
    const { page, off } = wired(mouseFree);
    expect(page.listening().root).toEqual(['mouseleave']);
    off();
    expect(page.listening()).toEqual({ window: [], document: [], root: [], canvas: [] });
  });

  it('where the build holds the mouse and it is not held yet, a leaving changes nothing: no movement counts before, none after', () => {
    const { page, d } = wired(mouseHeld);
    page.move(40);
    page.leave();
    page.move(200);
    page.move(40);
    expect(d.take().turnDeg).toBe(0);
  });

  it('a document that has no root element is wired as before: every movement counts', () => {
    const { page, d } = wired(mouseFree, true);
    page.move(-100);
    page.move(200);
    expect(d.take().turnDeg).toBeCloseTo(-100 * PX, 12);
    expect(page.listening().root).toEqual([]);
  });

  // The guard has no threshold (the lead's terms of Dec 10, 2026, 9:36 PM, the deputy's note n3905 A): it goes by
  // what the browser tells, the leaving, and never by how far a movement went. So no turn is too fast for it.
  it('has no threshold: a fast real turn is unchanged where the pointer did not leave, whatever its size', () => {
    for (const hold of [mouseFree]) {
      for (const px of [200, 201, 2000, 20000, -200, -2000, -20000]) {
        const { page, d } = wired(hold);
        // The very first movement of the page, and one after slow ones: neither is dropped.
        page.move(px);
        expect(d.take().turnDeg, String(px)).toBeCloseTo(-px * PX, 9);
        page.move(1);
        page.move(px, -30);
        page.move(px);
        expect(d.take().turnDeg, String(px)).toBeCloseTo(-(1 + 2 * px) * PX, 9);
      }
    }
    // 200 px in one movement is the size of the jump that was measured: here it is a turn a person made.
    const { page, d } = wired(mouseFree);
    page.move(200);
    expect(d.take().turnDeg).toBeCloseTo(-24, 9);
  });

  it('a run of mouse inputs in which the pointer never leaves gives the inputs it gave before the guard, by sha256', () => {
    // The run is the case's own, made by whole-number sums alone: 600 ticks, in each none to three movements of
    // up to 400 px aside and 60 up or down, every 97th tick a fast turn of 2,000 px, every 41st a notch of the
    // wheel. What the device hands each tick is written down whole and hashed.
    const { page, d } = wired(mouseFree);
    const canvas = page.canvas as unknown as { send(name: string, e: Record<string, unknown>): void };
    let seed = 20261210;
    const next = (span: number): number => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % span; };
    const ticks: unknown[] = [];
    for (let tick = 0; tick < 600; tick += 1) {
      const moves = next(4);
      for (let i = 0; i < moves; i += 1) page.move(next(801) - 400, next(121) - 60);
      if (tick % 97 === 96) page.move(tick % 2 === 0 ? 2000 : -2000, 0);
      if (tick % 41 === 40) canvas.send('wheel', { deltaY: tick % 2 === 0 ? 100 : -100 });
      ticks.push(d.take());
    }
    const sum = createHash('sha256').update(JSON.stringify(ticks)).digest('hex');
    // Made on main 1055f5aa5's src/capture/desktop.ts, before the guard (the raw log beside the hand-in).
    expect(sum).toBe('e98d32a7075bf4a10b0c9bab51b4fcb0a06436416c27729383f6c5081e136c44');
  });
});
