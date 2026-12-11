// A press on the picture gives the page the keyboard (the deputy's note n3823 of Dec 10, 2026). The working
// address is shown inside a frame, and a frame gets the keyboard by the default of a press inside it. The build
// for that address does not hold the mouse (src/capture/mouse-free.ts), so its first press went straight to the
// hand and its default was prevented: the frame never got the keyboard, and W moved the walker nowhere
// (MEASURED by room waters in a frame with sandbox="allow-scripts", 6:51 PM MT).
//
// What is read here, by name: the engine's `attachDesktop` and `DesktopDevice` of src/capture/desktop.ts, with
// the two ways a build has the mouse (src/capture/mouse-held.ts, src/capture/mouse-free.ts). The page is the
// test's own: a document that says whether it has the focus (`hasFocus()`), a window that counts `focus()`, and
// events that count `preventDefault()`. No browser, nothing drawn; the frame itself is proved on a built site.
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

/** A page of the test's own. `focus`: whether its document has the focus; null for a document that cannot say (it has no hasFocus). */
function pageOfTheTest(focus: boolean | null) {
  const heard = new Map<string, ((e: unknown) => void)[]>();
  const hears = {
    addEventListener: (name: string, f: (e: unknown) => void) => { heard.set(name, [...(heard.get(name) ?? []), f]); },
    removeEventListener: (name: string, f: (e: unknown) => void) => { heard.set(name, (heard.get(name) ?? []).filter((g) => g !== f)); },
  };
  const page = { has: focus, focused: 0, prevented: 0, asked: 0 };
  const win = { ...hears, focus: () => { page.focused += 1; } };
  const doc = { ...hears, pointerLockElement: null as unknown, defaultView: win, ...(focus === null ? {} : { hasFocus: () => page.has === true }) };
  const canvas = { ...hears, ownerDocument: doc, requestPointerLock: () => { page.asked += 1; return undefined; } };
  const send = (name: string, e: Record<string, unknown> = {}) => { for (const f of heard.get(name) ?? []) f({ preventDefault: () => { page.prevented += 1; }, ...e }); };
  return { canvas: canvas as unknown as HTMLCanvasElement, doc, page, send };
}

/** One short play by events: a turn of the mouse, two presses, a key, the wheel; the inputs of the ticks it makes, as text. */
function play(focus: boolean | null, hold: typeof mouseFree): { inputs: string; page: ReturnType<typeof pageOfTheTest>['page'] } {
  const p = pageOfTheTest(focus);
  const d = new DesktopDevice(numbers);
  attachDesktop(d, p.canvas, { free: false, onList: () => undefined, hold });
  if (hold.holds) {
    p.send('mousedown', { button: 0 });
    p.doc.pointerLockElement = p.canvas;
  }
  const takes = [d.take()];
  p.send('mousemove', { movementX: 40, movementY: -10 });
  p.send('mousedown', { button: 0 });
  takes.push(d.take());
  p.send('keydown', { code: 'KeyW' });
  p.send('mousedown', { button: 2 });
  p.send('wheel', { deltaY: -100 });
  takes.push(d.take());
  p.send('keyup', { code: 'KeyW' });
  p.send('mousedown', { button: 0 });
  takes.push(d.take());
  return { inputs: JSON.stringify(takes), page: p.page };
}

describe('a press on the picture gives the page the keyboard', () => {
  it('where the page does not hold the mouse and has no focus: the press takes the focus, its default is left alone, and it closes no hand', () => {
    const p = pageOfTheTest(false);
    const d = new DesktopDevice(numbers);
    attachDesktop(d, p.canvas, { free: false, onList: () => undefined, hold: mouseFree });
    p.send('mousedown', { button: 0 });
    expect(p.page.focused).toBe(1);
    expect(p.page.prevented).toBe(0);
    expect(d.take().grip).toEqual({ main: false, other: false });
    expect(p.page.asked).toBe(0);
    // The browser gives the frame the keyboard by that press; from then on W walks and a press closes the hand.
    p.page.has = true;
    p.send('keydown', { code: 'KeyW' });
    expect(d.take().move.forward).toBe(1);
    p.send('mousedown', { button: 0 });
    expect(d.take().grip.main).toBe(true);
    expect(p.page.prevented).toBe(2);
    expect(p.page.focused).toBe(1);
  });

  it('the same in a page that was handed the free mouse by its address, and for the other button', () => {
    const p = pageOfTheTest(false);
    const d = new DesktopDevice(numbers);
    attachDesktop(d, p.canvas, { free: true, onList: () => undefined, hold: mouseHeld });
    p.send('mousedown', { button: 2 });
    expect(p.page.focused).toBe(1);
    expect(p.page.prevented).toBe(0);
    expect(d.take().grip).toEqual({ main: false, other: false });
    expect(p.page.asked).toBe(0);
  });

  it('every press of a page that stays without the focus asks for it again, and closes no hand', () => {
    const p = pageOfTheTest(false);
    const d = new DesktopDevice(numbers);
    attachDesktop(d, p.canvas, { free: false, onList: () => undefined, hold: mouseFree });
    for (let i = 0; i < 3; i += 1) p.send('mousedown', { button: 0 });
    expect(p.page.focused).toBe(3);
    expect(p.page.prevented).toBe(0);
    expect(d.take().grip.main).toBe(false);
  });

  it('where the page holds the mouse: the first press asks for the mouse as before, and takes the focus too where the page has none', () => {
    const p = pageOfTheTest(false);
    const d = new DesktopDevice(numbers);
    attachDesktop(d, p.canvas, { free: false, onList: () => undefined, hold: mouseHeld });
    p.send('mousedown', { button: 0 });
    expect(p.page.asked).toBe(1);
    expect(p.page.focused).toBe(1);
    expect(p.page.prevented).toBe(0);
    expect(d.take().grip.main).toBe(false);
  });

  it('changes no input of a tick for a page that has the focus, in either build: the same play gives the same inputs as on a page that cannot say, and the window is never focused', () => {
    for (const hold of [mouseFree, mouseHeld]) {
      const focused = play(true, hold);
      const silent = play(null, hold);
      expect(focused.inputs).toBe(silent.inputs);
      expect(focused.page.focused).toBe(0);
      expect(silent.page.focused).toBe(0);
      expect(focused.page.prevented).toBe(silent.page.prevented);
      expect(focused.page.asked).toBe(silent.page.asked);
      // The play closed hands: it is a play, not an empty one.
      expect(focused.inputs).toContain('"main":true');
    }
  });
});
