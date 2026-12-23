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

describe('desktop mouse events belong to the uncovered, focused game', () => {
  function wired(focus: boolean | null, hold: typeof mouseFree) {
    const p = pageOfTheTest(focus);
    const d = new DesktopDevice(numbers);
    const stage = { covered: false };
    Object.assign(p.doc, {
      documentElement: p.canvas,
      getElementById: (id: string) => id === 'stage'
        ? { classList: { contains: (name: string) => name === 'covered' && stage.covered } }
        : null,
    });
    attachDesktop(d, p.canvas, { free: false, onList: () => undefined, hold });
    return { ...p, d, stage };
  }

  it('ignores motion and reach without focus, before and after blur, even with a lock; a closed hand stays closed', () => {
    for (const hold of [mouseFree, mouseHeld]) {
      const { d, page, send, doc, canvas } = wired(false, hold);
      if (hold.holds) doc.pointerLockElement = canvas;
      const idle = d.take();
      send('mousemove', { movementX: 125, movementY: -8 });
      send('wheel', { deltaY: -100 });
      expect(d.take()).toEqual(idle);
      expect(d.touched).toBe(false);
      expect(page.prevented).toBe(0);
      send('mousedown', { button: 0 });
      expect(page.focused).toBe(1);
      expect(page.prevented).toBe(0);
      expect(d.take()).toEqual(idle);
      page.has = true;
      send('mousedown', { button: 0 });
      const carrying = d.take();
      expect(carrying.grip.main).toBe(true);
      page.has = false;
      send('blur');
      send('mousemove', { movementX: 125, movementY: 7 });
      send('wheel', { deltaY: -100 });
      expect(d.take()).toEqual(carrying);
      expect(page.prevented).toBe(1);
      page.has = true;
      send('mousemove', { movementX: 125, movementY: 0 });
      send('wheel', { deltaY: -100 });
      const resumed = d.take();
      expect(resumed.turnDeg).toBe(-125 * numbers.mouseDegreesPerPixel);
      expect(resumed.hands.main.p).not.toEqual(carrying.hands.main.p);
      expect(resumed.grip.main).toBe(true);
      expect(page.prevented).toBe(2);
    }
  });

  it('neither takes focus nor asks for a lock on a covered or previously handled first press', () => {
    for (const covered of [false, true]) {
      const { d, page, send, doc, canvas, stage } = wired(false, mouseHeld);
      stage.covered = covered;
      send('mousedown', { button: 0, defaultPrevented: !covered });
      expect(page).toEqual({ has: false, focused: 0, asked: 0, prevented: 0 });
      expect(d.touched).toBe(false);
      stage.covered = false;
      send('mousedown', { button: 0 });
      expect(page).toEqual({ has: false, focused: 1, asked: 1, prevented: 0 });
      expect(d.take().grip.main).toBe(false);
      doc.pointerLockElement = canvas;
      page.has = true;
      send('mousedown', { button: 0 });
      expect(d.take().grip.main).toBe(true);
      expect(page.prevented).toBe(1);
    }
  });

  it('leaves the entire tick alone under the initial cover or on handled events, with free or locked mouse', () => {
    for (const hold of [mouseFree, mouseHeld]) {
      for (const covered of [true, false]) {
        const { d, page, send, stage, doc, canvas } = wired(true, hold);
        if (hold.holds) doc.pointerLockElement = canvas;
        stage.covered = covered;
        expect(d.held).toBe(false);
        const idle = d.take();
        const defaultPrevented = !covered;
        send('mousemove', { movementX: 125, movementY: -10, defaultPrevented });
        send('wheel', { deltaY: -100, defaultPrevented });
        send('mousedown', { button: 2, defaultPrevented });
        expect(d.take()).toEqual(idle);
        expect(d.touched).toBe(false);
        expect(page).toEqual({ has: true, focused: 0, asked: 0, prevented: 0 });
        stage.covered = false;
        send('mousedown', { button: 2 });
        expect(d.take().grip.other).toBe(true);
        expect(d.touched).toBe(true);
        expect(page.prevented).toBe(1);
      }
    }
  });

  it('leaves modified wheel defaults and hand depth alone, and still accepts ordinary reach without hasFocus', () => {
    for (const focus of [true, null]) {
      for (const hold of [mouseFree, mouseHeld]) {
        const { d, doc, canvas, page, send } = wired(focus, hold);
        if (hold.holds) doc.pointerLockElement = canvas;
        const idle = d.take();
        for (const modifier of ['ctrlKey', 'metaKey', 'altKey']) {
          send('wheel', { deltaY: -100, [modifier]: true });
          expect(d.take()).toEqual(idle);
          expect(d.touched).toBe(false);
          expect(page.prevented).toBe(0);
        }
        send('wheel', { deltaY: -100 });
        expect(d.take().hands.main.p).not.toEqual(idle.hands.main.p);
        expect(d.touched).toBe(true);
        expect(page.prevented).toBe(1);
      }
    }
  });

  it('keeps the leave guard in free fallback and accepts the next real turn', () => {
    const { d, send, page } = wired(null, mouseHeld);
    send('mousedown', { button: 0 });
    expect(page.asked).toBe(1);
    send('pointerlockerror');
    send('mouseleave');
    send('mousemove', { movementX: 200, movementY: 30 });
    expect(d.take()).toEqual(new DesktopDevice(numbers).take());
    expect(d.touched).toBe(false);
    send('mousemove', { movementX: 20, movementY: 0 });
    send('mousedown', { button: 0 });
    const tick = d.take();
    expect(tick.turnDeg).toBe(-20 * numbers.mouseDegreesPerPixel);
    expect(tick.grip.main).toBe(true);
    expect(page.prevented).toBe(1);
  });
});

describe('when an accepted picture press can give the keys back to the walk', () => {
  function observe(hold: typeof mouseFree) {
    const p = pageOfTheTest(true);
    const device = new DesktopDevice(numbers);
    const stage = { covered: false };
    const presses: number[] = [];
    const doc = Object.assign(p.doc, {
      hidden: false,
      getElementById: (id: string) => id === 'stage'
        ? { classList: { contains: (name: string) => name === 'covered' && stage.covered } }
        : null,
    });
    const off = attachDesktop(device, p.canvas, {
      free: false, hold, onList: () => undefined,
      onHandPress: () => { presses.push(p.page.prevented); },
    });
    const press = (button: number, extra = {}) => p.send('mousedown', { isTrusted: true, button, ...extra });
    return { ...p, device, doc, stage, presses, off, press };
  }

  it('reports each accepted mouse press once, after cancellation, never the request for the mouse', () => {
    for (const way of ['free', 'locked', 'refused']) {
      const { device, doc, canvas, presses, press, send, page, off } = observe(way === 'free' ? mouseFree : mouseHeld);
      if (way !== 'free') {
        press(0);
        expect([page.asked, page.prevented, device.touched, presses.length]).toEqual([1, 0, false, 0]);
        if (way === 'locked') doc.pointerLockElement = canvas;
        else send('pointerlockerror');
      }
      press(0);
      expect(device.take().grip).toEqual({ main: true, other: false });
      press(2);
      expect(device.take().grip).toEqual({ main: true, other: true });
      press(0);
      expect(device.take().grip).toEqual({ main: false, other: true });
      expect(presses).toEqual([1, 2, 3]);
      off();
      press(2);
      expect(device.take().grip).toEqual({ main: false, other: true });
      expect(presses).toEqual([1, 2, 3]);
    }
  });

  it('does not claim a blocked, unfocused, paused or unused press', () => {
    const { device, stage, presses, press, page } = observe(mouseFree);
    stage.covered = true;
    press(0);
    stage.covered = false;
    press(2, { defaultPrevented: true });
    page.has = false;
    press(0);
    page.has = true;
    device.held = true;
    press(2);
    device.held = false;
    press(1);
    expect(presses).toEqual([]);
    expect([page.prevented, page.focused, device.touched]).toEqual([0, 1, false]);
    expect(device.take().grip).toEqual({ main: false, other: false });
    press(2);
    expect(presses).toEqual([1]);
  });

  it('never moves focus for a key, wheel, synthetic press or hidden page', () => {
    const { doc, send, presses, press } = observe(mouseFree);
    send('keydown', { isTrusted: true, code: 'KeyF' });
    send('keyup', { isTrusted: true, code: 'KeyF' });
    send('wheel', { isTrusted: true, deltaY: -100 });
    press(0, { isTrusted: false });
    doc.hidden = true;
    press(2);
    expect(presses).toEqual([]);
    doc.hidden = false;
    press(0);
    expect(presses).toHaveLength(1);
  });

  it('does not turn a repeated W into a new step when a hand press returns focus', () => {
    const { device, send, press, presses, off } = observe(mouseFree);
    const key = { code: 'KeyW', isTrusted: true };
    const button = { matches: (selector: string) => selector.split(', ').includes('button') };
    try {
      send('keydown', key);
      expect(device.take().move.forward).toBe(1);
      send('focusin', { target: button });
      expect(device.take().move.forward).toBe(0);
      send('keydown', { ...key, target: button, repeat: true });
      press(0);
      expect(presses).toHaveLength(1);
      send('keydown', { ...key, repeat: true });
      const still = device.take();
      expect([still.move.forward, still.grip.main]).toEqual([0, true]);
      send('keyup', key);
      expect(device.take().move.forward).toBe(0);
      send('keydown', key);
      expect(device.take().move.forward).toBe(1);
      send('keyup', key);
      const stopped = device.take();
      expect([stopped.move.forward, stopped.grip.main]).toEqual([0, true]);
    } finally { off(); }
  });
});
