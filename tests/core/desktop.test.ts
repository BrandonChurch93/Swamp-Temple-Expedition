// The desktop as a device (src/capture/desktop.ts): what the mouse and the keys did, as the inputs of a tick.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { HINTS, HintWatch } from '../../src/core/hint-line.ts';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { desktopKeyAllowed } from '../../src/capture/desktop.ts';
import { attachDesktop, DESKTOP_KEYS, DesktopDevice, keyLines, type DesktopNumbers } from '../../src/capture/desktop.ts';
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
const device = () => new DesktopDevice(numbers);

describe('the desktop as a device', () => {
  it('stands still until it is used, with the head at the eye height and the hands at rest before the walker', () => {
    const d = device();
    expect(d.touched).toBe(false);
    const still = d.take();
    expect(still.head).toEqual({ p: [0, numbers.eyeHeightM, 0], q: [0, 0, 0, 1] });
    expect(still.move).toEqual({ forward: 0, right: 0, run: false });
    expect(still.grip).toEqual({ main: false, other: false });
    expect(still.turnDeg).toBe(0);
    // The main hand is the right one: to the right of the head, below it and ahead of it.
    expect(still.hands.main.p[0]).toBeCloseTo(numbers.handSideM, 12);
    expect(still.hands.other.p[0]).toBeCloseTo(-numbers.handSideM, 12);
    expect(still.hands.main.p[1]).toBeCloseTo(numbers.eyeHeightM - numbers.handDownM, 12);
    expect(still.hands.main.p[2]).toBeCloseTo(-numbers.handNearM, 12);
  });

  it('walks by the keys: each way, both ways at once, running with Shift, and not at all with two that cancel', () => {
    const d = device();
    expect(d.key('KeyW', true)).toBe(true);
    expect(d.touched).toBe(true);
    expect(d.take().move).toEqual({ forward: 1, right: 0, run: false });
    d.key('KeyD', true);
    d.key('ShiftLeft', true);
    expect(d.take().move).toEqual({ forward: 1, right: 1, run: true });
    d.key('KeyS', true);
    expect(d.take().move.forward).toBe(0);
    d.key('ArrowUp', true);
    expect(d.take().move.forward).toBe(1);
    d.letGoOfKeys();
    expect(d.take().move).toEqual({ forward: 0, right: 0, run: false });
    expect(d.key('KeyZ', true)).toBe(false);
  });

  it('turns by the mouse: the turn gathered between two ticks goes into one tick and is gone, and the head tilts and stops at its limit', () => {
    const d = device();
    d.mouseMove(30, 0);
    d.mouseMove(20, -10);
    const first = d.take();
    // To the right is a turn to the right: less than nothing to the left.
    expect(first.turnDeg).toBeCloseTo(-50 * numbers.mouseDegreesPerPixel, 12);
    const up = 10 * numbers.mouseDegreesPerPixel;
    expect(first.head.q[0]).toBeCloseTo(Math.sin((up * Math.PI) / 360), 12);
    expect(d.take().turnDeg).toBe(0);
    d.mouseMove(0, -1e6);
    const top = d.take().head.q;
    expect(2 * Math.atan2(top[0], top[3]) * (180 / Math.PI)).toBeCloseTo(numbers.pitchLimitDegrees, 9);
  });

  it('lowers the head while its key is held', () => {
    const d = device();
    d.key('KeyC', true);
    const low = d.take();
    expect(low.head.p[1]).toBe(numbers.loweredHeadM);
    expect(low.hands.main.p[1]).toBeCloseTo(numbers.loweredHeadM - numbers.handDownM, 12);
    d.key('KeyC', false);
    expect(d.take().head.p[1]).toBe(numbers.eyeHeightM);
  });

  it('closes a hand at a press and opens it at the next, each button its own hand', () => {
    const d = device();
    expect(d.press(0)).toBe(true);
    expect(d.take().grip).toEqual({ main: true, other: false });
    expect(d.take().grip.main).toBe(true);
    d.press(2);
    expect(d.take().grip).toEqual({ main: true, other: true });
    d.press(0);
    expect(d.take().grip).toEqual({ main: false, other: true });
    expect(d.press(1)).toBe(false);
  });

  it('aims a hand with its key held: the mouse then moves the hand and not the view, the wheel reaches it out, and R brings it back', () => {
    const d = device();
    const rest = d.take().hands.main;
    d.key('KeyE', true);
    d.mouseMove(-100, 0);
    const aimed = d.take();
    expect(aimed.turnDeg).toBe(0);
    expect(aimed.head.q).toEqual([0, 0, 0, 1]);
    // The mouse went left: the hand is farther left than at rest, and no longer straight ahead.
    expect(aimed.hands.main.p[0]).toBeLessThan(rest.p[0]);
    expect(aimed.hands.other).toEqual(d.take().hands.other);
    d.key('KeyE', false);
    d.wheel(-100);
    d.wheel(-100);
    const reached = d.take().hands.main.p;
    const from = [numbers.handSideM, numbers.eyeHeightM - numbers.handDownM, 0];
    expect(Math.hypot(reached[0] - from[0], reached[1] - from[1], reached[2] - from[2])).toBeCloseTo(numbers.handNearM + 2 * numbers.handWheelStepM, 9);
    for (let i = 0; i < 100; i += 1) d.wheel(-100);
    const far = d.take().hands.main.p;
    expect(Math.hypot(far[0] - from[0], far[1] - from[1], far[2] - from[2])).toBeCloseTo(numbers.handFarM, 9);
    d.key('KeyR', true);
    expect(d.take().hands.main).toEqual(rest);
  });

  it('gives the same inputs for the same keys and mouse, and names every key once for the page and the README', () => {
    const play = () => {
      const d = device();
      d.key('KeyW', true);
      d.mouseMove(12, 7);
      d.press(0);
      d.wheel(-3);
      return JSON.stringify([d.take(), d.take()]);
    };
    expect(play()).toBe(play());
    expect(keyLines().length).toBe(DESKTOP_KEYS.length);
    expect(new Set(DESKTOP_KEYS.map((k) => k.with)).size).toBe(DESKTOP_KEYS.length);
    for (const line of keyLines()) expect(line).not.toMatch(/game|level|player/i);
  });
});

// The mouse on the page (src/capture/mouse-held.ts and src/capture/mouse-free.ts; the lead's note n2420 of
// 7:06 AM MT, Dec 4, 2026): the build for the live address asks the browser to hold it, the build for the
// working address asks for nothing. A page of the test's own: what hears, and what the canvas is asked.
function pageOfTheTest() {
  const heard = new Map<string, ((e: unknown) => void)[]>();
  const hears = { addEventListener: (name: string, f: (e: unknown) => void) => { heard.set(name, [...(heard.get(name) ?? []), f]); }, removeEventListener: (name: string, f: (e: unknown) => void) => { heard.set(name, (heard.get(name) ?? []).filter((g) => g !== f)); } };
  const asked = { times: 0, answer: undefined as Promise<void> | undefined };
  const doc = { ...hears, pointerLockElement: null as unknown, defaultView: { ...hears } };
  const canvas = { ...hears, ownerDocument: doc, requestPointerLock: () => { asked.times += 1; return asked.answer; } };
  const send = (name: string, e: Record<string, unknown> = {}) => { for (const f of heard.get(name) ?? []) f({ preventDefault: () => undefined, ...e }); };
  return { canvas: canvas as unknown as HTMLCanvasElement, doc, asked, send, listening: () => [...heard.entries()].filter(([, list]) => list.length > 0).map(([name]) => name).sort() };
}

describe('keyboard ownership at the desktop listeners', () => {
  const physical = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
    'KeyI', 'KeyK', 'ShiftLeft', 'ShiftRight', 'KeyC', 'KeyE', 'KeyQ', 'KeyR', 'KeyF', 'KeyG', 'KeyN', 'KeyM'];
  const untouched = () => { throw new Error('the page must not consume this event'); };
  const contexts = [
    { defaultPrevented: true }, { isComposing: true }, { keyCode: 229 }, { key: 'Process' },
    { target: { isContentEditable: true } }, { target: { parentElement: { isContentEditable: true } } },
    ...['input', 'textarea', 'select', '[role="textbox"]', 'button', 'a[href]', '[role="button"]', '[role="link"]'].flatMap(selector => {
      const matches = (s: string) => s.split(',').some(part => part.trim() === selector);
      return [{ target: { matches } }, { target: { closest: (s: string) => matches(s) ? {} : null } }];
    }),
  ];
  const blocked = [...contexts.map(extra => ({ extra, focus: true, cover: false })),
    { extra: {}, focus: false, cover: false }, { extra: {}, focus: true, cover: true }];

  it('leaves typing, controls, composition, loss of focus and loading to the page without waking the device', () => {
    for (const { extra, focus, cover } of blocked) {
      const page = pageOfTheTest(), d = device();
      Object.assign(page.doc, { hasFocus: () => focus,
        getElementById: (id: string) => id === 'stage' ? { classList: { contains: (c: string) => cover && c === 'covered' } } : null });
      attachDesktop(d, page.canvas, { free: true, onList: untouched });
      for (const code of [...physical, 'KeyH', 'KeyP', 'Enter']) {
        const event = { code, ...extra, preventDefault: untouched };
        expect(desktopKeyAllowed(event as unknown as KeyboardEvent, page.canvas.ownerDocument), code).toBe(false);
        page.send('keydown', event);
        page.send('keyup', event);
        expect(d.touched, code).toBe(false);
        expect(d.take(), code).toStrictEqual(device().take());
      }
    }
  });

  it.each(physical)('forgets just %s on a guarded release even while paused, without consuming it', code => {
    for (const { extra, focus, cover } of blocked) {
      const page = pageOfTheTest();
      const settings = { ...numbers, keyTurnDegreesPerTick: 1 };
      const d = new DesktopDevice(settings), control = new DesktopDevice(settings);
      attachDesktop(d, page.canvas, { free: false, onList: untouched });
      for (const key of [code === 'KeyC' ? 'KeyW' : 'KeyC', code]) {
        page.send('keydown', { code: key });
        expect(control.key(key, true)).toBe(true);
      }
      expect(d.take()).toStrictEqual(control.take());
      Object.assign(page.doc, { hasFocus: () => focus,
        getElementById: () => ({ classList: { contains: () => cover } }) });
      d.held = true;
      page.send('keyup', { code, ...extra, preventDefault: untouched });
      d.held = false;
      expect(control.key(code, false)).toBe(true);
      expect(d.key(code, false)).toBe(false);
      d.mouseMove(10, -5);
      control.mouseMove(10, -5);
      expect(d.take()).toStrictEqual(control.take());
      expect(d.take()).toStrictEqual(control.take());
    }
  });

  it('allows only fresh unmodified pause and restart presses, with Shift still available', () => {
    const doc = pageOfTheTest().canvas.ownerDocument;
    for (const code of ['KeyP', 'Enter']) {
      const allowed = (extra: Partial<KeyboardEvent>) => desktopKeyAllowed({ code, ...extra } as KeyboardEvent, doc);
      expect(allowed({})).toBe(true);
      expect(allowed({ shiftKey: true })).toBe(true);
      for (const flags of [{ ctrlKey: true }, { metaKey: true }, { altKey: true }, { repeat: true }]) {
        expect(allowed(flags)).toBe(false);
        expect(allowed({ ...flags, shiftKey: true })).toBe(false);
      }
    }
  });

  it('leaves browser H alone but keeps Alt-H and held Shift with repeated movement and arrows', () => {
    const page = pageOfTheTest(), d = new DesktopDevice({ ...numbers, keyTurnDegreesPerTick: 1 });
    let toggles = 0, consumed = 0;
    attachDesktop(d, page.canvas, { free: true, onList: () => { toggles++; } });
    const preventDefault = () => { consumed++; };
    for (const flags of [{ ctrlKey: true }, { metaKey: true }, { ctrlKey: true, altKey: true }]) {
      for (const name of ['keydown', 'keyup']) page.send(name, { code: 'KeyH', ...flags, preventDefault: untouched });
    }
    expect([toggles, consumed, d.touched]).toStrictEqual([0, 0, false]);
    for (const name of ['keydown', 'keyup']) page.send(name, { code: 'KeyH', altKey: true, preventDefault });
    expect([toggles, consumed, d.touched]).toStrictEqual([1, 2, false]);
    for (const code of ['ShiftRight', 'KeyW', 'ArrowRight']) {
      for (const repeat of [false, true]) page.send('keydown', { code, repeat, shiftKey: true, preventDefault });
    }
    expect(consumed).toBe(8);
    expect(d.take().move).toStrictEqual({ forward: 1, right: 0, run: true });
    expect(d.take().turnDeg).toBe(-1);
    page.send('blur');
    expect(d.take()).toStrictEqual(new DesktopDevice({ ...numbers, keyTurnDegreesPerTick: 1 }).take());
  });
});

describe('a shortcut takes a desktop key', () => {
  const controls = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
    'KeyI', 'KeyK', 'ShiftLeft', 'ShiftRight', 'KeyC', 'KeyE', 'KeyQ'];
  const modifiers = [{ ctrlKey: true }, { metaKey: true }, { altKey: true }, { ctrlKey: true, metaKey: true, altKey: true }];
  const preventDefault = () => { throw new Error('the browser owns the shortcut'); };

  it.each(controls)('lets go of just %s, even during a pause, as on a plain release', (code) => {
    for (const flags of modifiers) for (const paused of [false, true]) for (const mode of ['free', 'locked', 'unlocked']) {
      const page = pageOfTheTest();
      if (mode === 'locked') page.doc.pointerLockElement = page.canvas;
      const settings = { ...numbers, keyTurnDegreesPerTick: 1 };
      const d = new DesktopDevice(settings), plain = new DesktopDevice(settings);
      attachDesktop(d, page.canvas, { free: mode === 'free', onList: () => undefined });
      for (const key of [code === 'KeyC' ? 'KeyW' : 'KeyC', code]) {
        page.send('keydown', { code: key });
        plain.key(key, true);
      }
      d.held = paused;
      page.send('keyup', { code, ...flags, preventDefault });
      d.held = false;
      plain.key(code, false);
      // An aim key still held would move a hand rather than turn the view.
      d.mouseMove(10, -5);
      plain.mouseMove(10, -5);
      expect(d.take()).toEqual(plain.take());
      expect(d.take()).toEqual(plain.take());
    }
  });

  it('releases hand latches without another action and keeps H for the list', () => {
    const page = pageOfTheTest(), d = device(), plain = device();
    let lists = 0, consumed = 0;
    attachDesktop(d, page.canvas, { free: true, onList: () => { lists++; } });
    for (const code of ['KeyF', 'KeyG', 'KeyM', 'KeyN']) for (const flags of modifiers) {
      page.send('keydown', { code });
      plain.key(code, true);
      page.send('keyup', { code, ...flags, preventDefault });
      plain.key(code, false);
      expect(d.take()).toEqual(plain.take());
    }
    for (const name of ['keydown', 'keyup']) {
      page.send(name, { code: 'KeyH', altKey: true, preventDefault: () => { consumed++; } });
    }
    expect([lists, consumed]).toEqual([1, 2]);
  });

  it('leaves an unused device asleep and the shortcut to the browser', () => {
    const page = pageOfTheTest(), d = device();
    attachDesktop(d, page.canvas, { free: true, onList: () => undefined });
    for (const code of [...controls, 'KeyR', 'KeyF', 'KeyG', 'KeyN', 'KeyM', 'KeyP']) for (const flags of modifiers) {
      page.send('keydown', { code, ...flags, preventDefault });
      page.send('keyup', { code, ...flags, preventDefault });
    }
    expect(d.touched).toBe(false);
    expect(d.take()).toEqual(device().take());
  });
});

describe('the desktop hand keys', () => {
  it('F and G toggle exactly like the two buttons, once per press, even with a button between presses', () => {
    const keys = device(), mouse = device();
    for (const [code, button] of [['KeyF', 0], ['KeyG', 2], ['KeyF', 0], ['KeyG', 2]] as const) {
      expect(keys.key(code, true)).toBe(true);
      mouse.press(button);
      expect(keys.take()).toEqual(mouse.take());
      keys.key(code, true);
      keys.key(code, false);
      expect(keys.take()).toEqual(mouse.take());
      keys.press(2);
      mouse.press(2);
    }
    expect(keys.touched).toBe(true);
    expect(keys.take().grip).toEqual({ main: false, other: false });
  });

  it('M reaches farther and N nearer by one wheel step, on the last hand aimed, with both stops', () => {
    const keys = device(), mouse = device();
    const step = (code: string, delta: number) => {
      keys.key(code, true);
      keys.key(code, true);
      keys.key(code, false);
      mouse.wheel(delta);
      expect(keys.take()).toEqual(mouse.take());
    };
    step('KeyM', -100);
    const extended = keys.take().hands.main;
    expect(-extended.p[2]).toBeCloseTo(numbers.handNearM + numbers.handWheelStepM, 12);
    for (const d of [keys, mouse]) {
      d.key('KeyQ', true);
      d.key('KeyQ', false);
    }
    const steps = Math.ceil((numbers.handFarM - numbers.handNearM) / numbers.handWheelStepM) + 2;
    for (let i = 0; i < steps; i++) step('KeyM', -1);
    expect(-keys.take().hands.other.p[2]).toBeCloseTo(numbers.handFarM, 12);
    for (let i = 0; i < steps; i++) step('KeyN', 1);
    expect(-keys.take().hands.other.p[2]).toBeCloseTo(numbers.handNearM, 12);
    expect(keys.take().hands.main).toEqual(extended);
    for (const d of [keys, mouse]) {
      d.key('KeyE', true);
      d.mouseMove(20, -30);
      d.key('KeyE', false);
    }
    step('KeyN', 1);
    expect(-keys.take().hands.other.p[2]).toBeCloseTo(numbers.handNearM, 12);
    expect(keys.take().hands.main).not.toEqual(extended);
  });

  it('uses the physical code with Shift and movement, ignores repeats, and lets go on blur or modified release', () => {
    const page = pageOfTheTest(), d = device();
    const off = attachDesktop(d, page.canvas, { free: true, onList: () => undefined });
    page.send('keydown', { code: 'ShiftLeft' });
    page.send('keydown', { code: 'KeyW' });
    let prevented = 0;
    const press = { code: 'KeyF', key: 'x', shiftKey: true, preventDefault: () => { prevented++; } };
    page.send('keydown', press);
    expect(prevented).toBe(1);
    expect(d.take().move).toEqual({ forward: 1, right: 0, run: true });
    page.send('keydown', { ...press, repeat: true });
    page.send('keyup', { code: 'KeyF', ctrlKey: true });
    expect(d.take().grip.main).toBe(true);
    page.send('keydown', press);
    expect(d.take().grip.main).toBe(false);
    page.send('blur');
    page.send('keydown', { ...press, repeat: true });
    expect(d.take().grip.main).toBe(false);
    expect(d.take().move).toEqual({ forward: 0, right: 0, run: false });
    page.send('keydown', press);
    page.send('keydown', { code: 'KeyG' });
    page.send('mousedown', { button: 0 });
    expect(d.take().grip).toEqual({ main: false, other: true });
    page.send('keydown', { code: 'KeyM' });
    page.send('wheel', { deltaY: -1 });
    page.send('keydown', { code: 'KeyN' });
    expect(-d.take().hands.main.p[2]).toBeCloseTo(numbers.handNearM + numbers.handWheelStepM, 12);
    off();
    expect(page.listening()).toEqual([]);
  });

  it('leaves shortcuts, composition, text input and an unfocused page alone', () => {
    const page = pageOfTheTest(), d = device();
    attachDesktop(d, page.canvas, { free: true, onList: () => undefined });
    const preventDefault = () => { throw new Error('the browser owns this press'); };
    for (const code of ['KeyF', 'KeyG', 'KeyM', 'KeyN']) {
      for (const extra of [{ ctrlKey: true }, { metaKey: true }, { altKey: true }, { isComposing: true },
        { keyCode: 229 }, { defaultPrevented: true }, { target: { isContentEditable: true } },
        { target: { matches: (selector: string) => selector.includes('textarea') } }]) {
        page.send('keydown', { code, preventDefault, ...extra });
        page.send('keyup', { code, preventDefault });
      }
    }
    Object.assign(page.doc, { hasFocus: () => false });
    page.send('keydown', { code: 'KeyG', preventDefault });
    expect(d.touched).toBe(false);
    expect(d.take()).toEqual(device().take());
  });

  it('stores no action under the loading cover or a pause, including repeats after release of the hold', () => {
    const page = pageOfTheTest(), d = device();
    let covered = true;
    Object.assign(page.doc, { getElementById: (id: string) => id === 'stage' ? { classList: { contains: (name: string) => covered && name === 'covered' } } : null });
    attachDesktop(d, page.canvas, { free: false, onList: () => undefined });
    const codes = ['KeyF', 'KeyG', 'KeyM', 'KeyN'];
    for (const code of codes) page.send('keydown', { code });
    covered = false;
    expect(d.touched).toBe(false);
    d.held = true;
    for (const code of codes) page.send('keydown', { code });
    d.held = false;
    for (const code of codes) {
      page.send('keydown', { code, repeat: true });
      page.send('keyup', { code });
    }
    expect(d.touched).toBe(false);
    expect(d.take()).toEqual(device().take());
    page.send('keydown', { code: 'KeyG' });
    page.send('keydown', { code: 'KeyM' });
    expect(d.take().grip.other).toBe(true);
    expect(-d.take().hands.main.p[2]).toBeCloseTo(numbers.handNearM + numbers.handWheelStepM, 12);
    expect(page.asked.times).toBe(0);
  });
});

describe('the mouse on the page', () => {
  it('is asked of the browser by the first click where the build holds it: that click closes no hand, and the mouse turns the view only once it is held or refused', async () => {
    const page = pageOfTheTest();
    const d = device();
    const off = attachDesktop(d, page.canvas, { free: false, onList: () => undefined, hold: mouseHeld });
    page.send('mousemove', { movementX: 40, movementY: 0 });
    expect(d.take().turnDeg).toBe(0);
    page.send('mousedown', { button: 0 });
    expect(page.asked.times).toBe(1);
    expect(d.take().grip.main).toBe(false);
    // Held: the mouse turns, and a press closes the hand.
    page.doc.pointerLockElement = page.canvas;
    page.send('mousemove', { movementX: 40, movementY: 0 });
    expect(d.take().turnDeg).toBeCloseTo(-40 * numbers.mouseDegreesPerPixel, 12);
    page.send('mousedown', { button: 0 });
    expect(d.take().grip.main).toBe(true);
    expect(page.asked.times).toBe(1);
    off();
    expect(page.listening()).toEqual([]);
    // Refused, as a frame refuses it: from then on the mouse counts without being held.
    const framed = pageOfTheTest();
    framed.asked.answer = Promise.reject(new Error('the frame gives the mouse to no page'));
    const e = device();
    attachDesktop(e, framed.canvas, { free: false, onList: () => undefined, hold: mouseHeld });
    framed.send('mousedown', { button: 0 });
    await Promise.resolve();
    await Promise.resolve();
    framed.send('mousemove', { movementX: 40, movementY: 0 });
    expect(e.take().turnDeg).toBeCloseTo(-40 * numbers.mouseDegreesPerPixel, 12);
    expect(mouseHeld.holds).toBe(true);
  });

  for (const failure of ['missing', 'throws'] as const) {
    it(`spends only the first click asking when the request ${failure === 'missing' ? 'is missing' : 'throws'}`, () => {
      const page = pageOfTheTest(), d = device();
      if (failure === 'missing') expect(Reflect.deleteProperty(page.canvas, 'requestPointerLock')).toBe(true);
      else page.canvas.requestPointerLock = () => { page.asked.times++; throw new Error('refused'); };
      let presses = 0, prevented = 0;
      const off = attachDesktop(d, page.canvas, {
        free: false, hold: mouseHeld, onList: () => undefined, onHandPress: () => { presses++; },
      });
      const press = () => page.send('mousedown', { button: 0, isTrusted: true, preventDefault: () => { prevented++; } });
      press();
      expect(d.touched).toBe(false);
      expect(d.take().grip).toEqual({ main: false, other: false });
      expect([presses, prevented]).toEqual([0, 0]);

      page.send('mousemove', { movementX: 40, movementY: 0 });
      expect(d.take().turnDeg).toBeCloseTo(-40 * numbers.mouseDegreesPerPixel, 12);
      page.send('wheel', { deltaY: -1 });
      expect(-d.take().hands.main.p[2]).toBeCloseTo(numbers.handNearM + numbers.handWheelStepM, 12);
      page.send('keydown', { code: 'KeyE' });
      page.send('mousemove', { movementX: -40, movementY: 0 });
      const aimed = d.take();
      expect(aimed.turnDeg).toBe(0);
      expect(aimed.hands.main.p[0]).toBeLessThan(numbers.handSideM);
      page.send('keyup', { code: 'KeyE' });
      press();
      expect(d.take().grip).toEqual({ main: true, other: false });
      expect([presses, prevented]).toEqual([1, 1]);
      expect(page.asked.times).toBe(failure === 'missing' ? 0 : 1);
      off();
      expect(page.listening()).toEqual([]);
    });
  }

  for (const outcome of ['event success', 'event refusal', 'promise success'] as const) {
    it(`waits for a held mouse or refusal and respects release: ${outcome}`, async () => {
      const page = pageOfTheTest(), d = device();
      if (outcome === 'promise success') page.asked.answer = Promise.resolve();
      const off = attachDesktop(d, page.canvas, { free: false, hold: mouseHeld, onList: () => undefined });
      const move = () => page.send('mousemove', { movementX: 40, movementY: 0 });
      page.send('mousedown', { button: 0 });
      expect(page.asked.times).toBe(1);
      expect(d.take().grip.main).toBe(false);
      await Promise.resolve();
      move();
      expect(d.take().turnDeg).toBe(0);
      if (outcome === 'event refusal') page.send('pointerlockerror');
      else page.doc.pointerLockElement = page.canvas;
      move();
      expect(d.take().turnDeg).toBeCloseTo(-40 * numbers.mouseDegreesPerPixel, 12);
      if (outcome !== 'event refusal') {
        page.doc.pointerLockElement = null;
        move();
        expect(d.take().turnDeg).toBe(0);
      }
      off();
      expect(page.listening()).toEqual([]);
    });
  }

  it('is asked of nobody where the build does not hold it: the mouse turns the view at once, the first click closes the hand, and the canvas is never asked', () => {
    const page = pageOfTheTest();
    const d = device();
    const off = attachDesktop(d, page.canvas, { free: false, onList: () => undefined, hold: mouseFree });
    page.send('mousemove', { movementX: 40, movementY: 0 });
    expect(d.take().turnDeg).toBeCloseTo(-40 * numbers.mouseDegreesPerPixel, 12);
    page.send('mousedown', { button: 0 });
    expect(d.take().grip.main).toBe(true);
    expect(page.asked.times).toBe(0);
    expect(mouseFree.holds).toBe(false);
    expect(mouseFree.isHeld(page.canvas)).toBe(false);
    // It hears nothing of the browser's refusal, having asked for nothing.
    expect(page.listening()).toEqual(['blur', 'contextmenu', 'keydown', 'keyup', 'mousedown', 'mousemove', 'wheel']);
    off();
    expect(page.listening()).toEqual([]);
    // The list of the keys is the build's own: this test runs on the files as they lie, where the mouse is held.
    expect(keyLines().join('\n')).toContain(mouseHeld.words);
    expect(mouseFree.words).not.toBe(mouseHeld.words);
    for (const words of [mouseFree.words, mouseHeld.words]) expect(words).not.toMatch(/game|level|player/i);
  });
});

describe('aim and rest across a pause', () => {
  const desk = () => {
    const d = new DesktopDevice({ ...numbers, handRestDownM: config.engine.desktopHandRestDownM,
      handRestNearM: config.engine.desktopHandRestNearM });
    const { canvas, send } = pageOfTheTest();
    attachDesktop(d, canvas, { free: true, onList: () => undefined });
    const tap = (code: string) => {
      send('keydown', { code });
      send('keyup', { code });
    };
    const move = () => send('mousemove', { movementX: 18, movementY: -11 });
    const reach = (code: string) => {
      send('keydown', { code });
      move();
      tap('KeyM');
      send('keyup', { code });
    };
    return { d, send, tap, move, reach };
  };

  it('does not wake an unused device on a paused tap, a repeat across resume or its release', () => {
    for (const code of ['KeyR', 'KeyE', 'KeyQ']) {
      const { d, send, tap } = desk();
      d.held = true;
      tap(code);
      send('keydown', { code });
      d.held = false;
      send('keydown', { code, repeat: true });
      send('keyup', { code });
      expect(d.touched, code).toBe(false);
      expect(d.take()).toEqual(desk().d.take());
      tap(code);
      expect(d.touched, code).toBe(true);
    }
  });

  for (const [aim, opposite, hand, other] of [
    ['KeyE', 'KeyQ', 'main', 'other'], ['KeyQ', 'KeyE', 'other', 'main'],
  ] as const) {
    it('keeps both reaches and the last aim on ' + hand + ' until a fresh press', () => {
      const play = desk(), control = desk();
      const rest = play.d.take();
      for (const side of [play, control]) {
        side.reach(opposite);
        side.reach(aim);
      }
      const before = control.d.take();
      expect(before.hands.main).not.toEqual(rest.hands.main);
      expect(before.hands.other).not.toEqual(rest.hands.other);
      expect(play.d.take()).toEqual(before);
      play.d.held = true;
      play.tap('KeyR');
      play.tap(opposite);
      play.d.held = false;
      expect(play.d.take()).toEqual(before);
      play.tap('KeyM');
      control.tap('KeyM');
      const farther = control.d.take();
      expect(farther.hands[hand]).not.toEqual(before.hands[hand]);
      expect(farther.hands[other]).toEqual(before.hands[other]);
      expect(play.d.take()).toEqual(farther);

      play.d.held = true;
      for (const code of ['KeyR', opposite]) play.send('keydown', { code });
      play.d.held = false;
      for (const code of ['KeyR', opposite]) play.send('keydown', { code, repeat: true });
      play.move();
      control.move();
      const resumed = play.d.take();
      expect(resumed).toEqual(control.d.take());
      expect(resumed.turnDeg).not.toBe(0);
      for (const code of ['KeyR', opposite]) play.send('keyup', { code });
      play.reach(opposite);
      control.reach(opposite);
      const fresh = play.d.take();
      expect(fresh).toEqual(control.d.take());
      expect(fresh.hands[other]).not.toEqual(resumed.hands[other]);
      expect(fresh.hands[hand]).toEqual(resumed.hands[hand]);
      play.tap('KeyR');
      control.tap('KeyR');
      expect(play.d.take()).toEqual(control.d.take());
      const resting = desk();
      resting.move();
      expect(play.d.take().hands).toEqual(resting.d.take().hands);
    });

    it('keeps a held ' + aim + ' and follows movement, release, shortcut and blur during pause', () => {
      for (const release of ['none', 'plain', 'modified', 'blur']) {
        const play = desk(), control = desk();
        for (const side of [play, control]) side.send('keydown', { code: aim });
        play.d.held = true;
        play.tap(opposite);
        play.send('keydown', { code: 'KeyW' });
        if (release === 'blur') play.send('blur');
        else if (release !== 'none') play.send('keyup', { code: aim, ctrlKey: release === 'modified' });
        play.d.held = false;
        if (release !== 'none') control.send('keyup', { code: aim });
        if (release !== 'blur') control.send('keydown', { code: 'KeyW' });
        play.move();
        control.move();
        const after = play.d.take();
        expect(after, release).toEqual(control.d.take());
        expect(after.move.forward).toBe(release === 'blur' ? 0 : 1);
        expect(after.turnDeg === 0).toBe(release === 'none');
        play.d.held = true;
        play.send('keyup', { code: 'KeyW' });
        play.d.held = false;
        expect(play.d.take().move.forward).toBe(0);
      }
    });
  }
});

import { VisitorEnding } from '../../src/capture/interface.ts';
import { keyTurnPerTick } from '../../src/capture/desktop.ts';

describe('another walk on the same desktop', () => {
  const rates = readRawConfig(ROOT) as { walk: { turn: { smoothDegreesPerSecond: number } }; clock: { tickHz: number } };
  const settings = {
    ...numbers,
    handRestDownM: config.engine.desktopHandRestDownM,
    handRestNearM: config.engine.desktopHandRestNearM,
    keyTurnDegreesPerTick: keyTurnPerTick(rates.walk.turn.smoothDegreesPerSecond, rates.clock.tickHz),
  };
  const desk = () => {
    const d = new DesktopDevice(settings);
    const page = pageOfTheTest();
    page.doc.pointerLockElement = page.canvas;
    const off = attachDesktop(d, page.canvas, { free: false, hold: mouseHeld, onList: () => undefined });
    const down = (code: string, repeat = false) => page.send('keydown', { code, repeat });
    const up = (code: string) => page.send('keyup', { code });
    const move = () => page.send('mousemove', { movementX: 15, movementY: -12 });
    return { d, page, off, down, up, move };
  };

  it('only clears for the accepted end key on the flat page', () => {
    const play = desk();
    let active: DesktopDevice | null = play.d;
    const ending = new VisitorEnding(() => active);
    play.down('KeyG');
    play.down('KeyW');
    const walking = play.d.take();
    expect(ending.again('Enter', false)).toBe(false);
    expect(ending.again('Space', true)).toBe(false);
    expect(play.d.take()).toEqual(walking);
    active = null;
    expect(ending.again('Enter', true)).toBe(true);
    expect(play.d.take()).toEqual(walking);
    active = play.d;
    expect(ending.again('Enter', true)).toBe(true);
    expect(play.d.touched).toBe(false);
    expect(play.d.take()).toEqual(new DesktopDevice(settings).take());
    play.off();
  });

  it('still ignores an old repeat after a different fresh press, until the key is pressed anew', () => {
    const play = desk();
    const ending = new VisitorEnding(() => play.d);
    play.down('KeyW');
    play.down('KeyE');
    expect(ending.again('Enter', true)).toBe(true);
    play.down('KeyG');
    play.down('KeyW', true);
    play.down('KeyE', true);
    play.move();
    const now = play.d.take();
    expect(now.grip.other).toBe(true);
    expect(now.move.forward).toBe(0);
    expect(now.turnDeg).not.toBe(0);
    play.up('KeyW');
    play.up('KeyE');
    play.down('KeyW');
    play.down('KeyE');
    play.move();
    const walking = play.d.take();
    expect(walking.move.forward).toBe(1);
    expect(walking.turnDeg).toBe(0);
    play.off();
  });

  it('matches a new device twice, down to the first reach, pending turn and keys held across the end', () => {
    const play = desk();
    const ending = new VisitorEnding(() => play.d);
    const held = ['KeyW', 'KeyD', 'ShiftLeft', 'KeyC', 'ArrowLeft', 'KeyI', 'KeyF', 'KeyG', 'KeyQ', 'KeyM'];
    for (let trip = 0; trip < 2; trip++) {
      const fresh = desk();
      play.move();
      play.down('KeyE');
      play.move();
      play.down('KeyM');
      play.up('KeyM');
      play.up('KeyE');
      for (const code of held) play.down(code);
      play.move();
      const dirty = play.d.take(), still = fresh.d.take();
      expect(dirty.grip).toEqual({ main: true, other: true });
      expect(dirty.hands.main).not.toEqual(still.hands.main);
      expect(dirty.hands.other).not.toEqual(still.hands.other);
      expect(dirty.head.q).not.toEqual(still.head.q);
      expect(dirty.move).toEqual({ forward: 1, right: 1, run: true });
      play.up('KeyQ');
      play.move(); // Leave a turn pending, then leave the other hand aimed.
      play.down('KeyQ');
      expect(ending.after(true)).not.toBeNull();
      expect(ending.again('Enter', true)).toBe(true);
      expect(play.d.touched).toBe(false);
      expect(play.d.take()).toEqual(still);
      for (const code of held) play.down(code, true);
      expect(play.d.take()).toEqual(still);
      for (const code of held) play.up(code);
      expect(play.d.touched).toBe(false);
      for (const side of [play, fresh]) {
        side.down('KeyM');
        side.up('KeyM');
        side.move();
      }
      const first = fresh.d.take();
      expect(first.turnDeg).not.toBe(0);
      expect(play.d.take()).toEqual(first);
      for (const side of [play, fresh]) {
        for (const code of held) side.down(code);
        side.move();
      }
      expect(play.d.take()).toEqual(fresh.d.take());
      for (const code of held) play.up(code);
      for (const code of ['KeyF', 'KeyG']) {
        play.down(code);
        play.up(code);
      }
      fresh.off();
    }
    expect(play.page.asked.times).toBe(0);
    play.off();
    expect(play.page.listening()).toEqual([]);
  });
});

describe('returning from a live headset session', () => {
  const tracked = (main: boolean, other: boolean) => {
    const input = device().take();
    input.head.p = [0.1, 1.25, -0.15];
    input.head.q = [0, 0.6, 0, 0.8];
    input.hands.main.p = [0.22, 1.03, -0.7];
    input.hands.other.p = [-0.18, 0.96, -0.65];
    input.hands.other.q = [0.6, 0, 0, 0.8];
    input.grip = { main, other };
    input.move = { forward: 1, right: -1, run: true };
    input.turnDeg = 30;
    return input;
  };
  const noPoll = (): never => { throw new Error('The flat page sampled the old stick.'); };
  const still = (input: ReturnType<typeof tracked>) => ({ ...input, move: { forward: 0, right: 0, run: false }, turnDeg: 0 });

  for (const main of [false, true]) for (const other of [false, true]) {
    it(`keeps the consumed pose and grips (${main}, ${other}) until fresh desktop use`, () => {
      const d = device();
      const live = new LiveHands(d);
      const page = pageOfTheTest();
      const off = attachDesktop(d, page.canvas, { free: true, onList: () => undefined });
      const down = (code: string, repeat = false) => page.send('keydown', { code, repeat });
      const up = (code: string) => page.send('keyup', { code });
      const flat = () => live.take(false, false, noPoll);
      const before = tracked(main, other);
      let queued = before;
      const read = () => queued;
      down('KeyW');
      down('ShiftLeft');
      expect(flat()?.move.forward).toBe(1);
      expect(live.take(true, false, read)).toEqual(before);
      queued = tracked(!main, !other);
      queued.head.p[0] += 1;
      page.send('mousemove', { movementX: 90, movementY: -60 });
      down('KeyE');
      page.send('mousemove', { movementX: 15, movementY: 20 });
      for (const code of ['KeyM', 'KeyF', 'KeyG', 'KeyC', 'KeyD']) down(code);
      live.left();
      for (const code of ['KeyW', 'ShiftLeft', 'KeyE', 'KeyM', 'KeyF', 'KeyG', 'KeyC', 'KeyD']) {
        down(code, true);
        up(code);
      }
      expect(d.touched).toBe(false);
      expect(flat()).toEqual(still(before));
      expect(flat()).toEqual(still(before));
      expect(before.turnDeg).toBe(30);
      expect(before.move.forward).toBe(1);
      // A second entry and exit with no tick cannot replace the last grip with a queued press.
      down('KeyG');
      live.left();
      expect(flat()).toEqual(still(before));
      up('KeyG');
      down('KeyF');
      down('KeyF', true);
      down('KeyW', true);
      const fresh = device().take();
      expect(flat()).toEqual({ ...fresh, grip: { main: !main, other } });
      up('KeyF');
      down('KeyG');
      down('KeyG', true);
      expect(flat()).toEqual({ ...fresh, grip: { main: !main, other: !other } });
      up('KeyG');
      down('KeyW');
      expect(flat()?.move).toEqual({ forward: 1, right: 0, run: false });
      off();
    });
  }

  it('does not poll a headset-only stick outside its session, and a real open replaces the grip', () => {
    const live = new LiveHands(null);
    expect(live.take(false, false, noPoll)).toBeNull();
    const closed = tracked(true, true);
    live.take(true, false, () => closed);
    live.left();
    expect(live.take(false, false, noPoll)).toEqual(still(closed));
    live.left();
    expect(live.take(false, false, noPoll)).toEqual(still(closed));
    const open = tracked(false, false);
    expect(live.take(true, false, () => open)).toEqual(open);
    live.left();
    expect(live.take(false, false, noPoll)).toEqual(still(open));
    expect(live.take(false, true, noPoll)).toBeNull();
    live.again();
    expect(live.take(false, false, noPoll)).toBeNull();
  });

  it('uses the last desktop tick if no XR tick ran and leaves pause ownership alone', () => {
    const d = device();
    const live = new LiveHands(d);
    const flat = () => live.take(false, false, noPoll);
    expect(flat()).toBeNull();
    d.mouseMove(13, 7);
    d.press(0);
    const consumed = flat()!;
    d.press(0);
    d.held = true;
    live.left();
    expect(d.held).toBe(true);
    expect(d.press(2)).toBe(false);
    expect(flat()).toEqual(still(consumed));
    d.held = false;
    expect(d.press(0)).toBe(true);
    expect(flat()?.grip).toEqual({ main: false, other: false });
    live.take(true, false, () => tracked(true, true));
    live.left();
    live.again();
    expect(flat()).toBeNull();
    d.key('KeyW', true);
    expect(flat()?.grip).toEqual({ main: false, other: false });
    live.take(true, false, () => tracked(true, true));
    live.again();
    live.left();
    expect(flat()).toBeNull();
    expect(d.take()).toEqual(device().take());
  });
});

import { LiveHands } from '../../src/capture/interface.ts';

import { readFileSync } from 'node:fs';
import { KEY_LIST_WIDTH } from '../../src/capture/key-list.ts';

it('shows how to reach dropped tools as well as go underwater on the same C line', () => {
  const words = 'crouch to go underwater. Look down a bit for dropped tools';
  const row = DESKTOP_KEYS.findIndex(key => key.with === 'C, held');
  expect(DESKTOP_KEYS[row].does).toBe(words);
  expect(keyLines()[row].length).toBeLessThanOrEqual(KEY_LIST_WIDTH);
  expect(readFileSync(resolve(ROOT, 'README.md'), 'utf8')).toContain('| C, held | C' + words.slice(1) + '. |');
});

describe('turning a fitted disc on the flat page', () => {
  const rates = readRawConfig(ROOT) as { walk: { turn: { smoothDegreesPerSecond: number } }; clock: { tickHz: number } };
  const step = keyTurnPerTick(rates.walk.turn.smoothDegreesPerSecond, rates.clock.tickHz);
  const settings = {
    ...numbers,
    handRestDownM: config.engine.desktopHandRestDownM,
    handRestNearM: config.engine.desktopHandRestNearM,
    keyTurnDegreesPerTick: step,
  };
  const tap = (d: DesktopDevice, code: string) => { d.key(code, true); d.key(code, false); };
  const ready = (direction: () => -1 | 0 | 1 = () => 1) => {
    const d = new DesktopDevice(settings, direction);
    tap(d, 'KeyF');
    tap(d, 'KeyG');
    return d;
  };

  it('uses one existing line of help and the same instruction in the desktop guide', () => {
    const words = 'or G: close or open the other hand. Hold T to turn the disc';
    const row = DESKTOP_KEYS.findIndex(k => k.with === 'Right mouse button');
    expect(DESKTOP_KEYS).toHaveLength(13);
    expect(DESKTOP_KEYS[row].does).toBe(words);
    expect(keyLines()[row].length).toBeLessThanOrEqual(KEY_LIST_WIDTH);
    expect(readFileSync(resolve(ROOT, 'README.md'), 'utf8')).toContain('| Right mouse button | O' + words.slice(1) + '. |');
  });

  it('rotates the actual palms one smooth step per tick both ways, without changing their centre, depth, grip or view', () => {
    for (const sign of [-1, 1] as const) {
      const d = ready(() => sign);
      const start = d.take();
      expect(d.key('KeyT', true)).toBe(true);
      for (let i = 1; i * step <= 90; i++) {
        d.key('KeyT', true, true);
        const input = d.take(), angle = sign * i * step * Math.PI / 180;
        expect(input.head).toEqual(start.head);
        expect(input.move).toEqual(start.move);
        expect(input.turnDeg).toBe(0);
        expect(input.grip).toEqual(start.grip);
        for (const name of ['main', 'other'] as const) {
          const [x, y, z] = start.hands[name].p;
          const p = input.hands[name].p;
          expect(p[0]).toBeCloseTo(x * Math.cos(angle), 11);
          expect(p[1]).toBeCloseTo(y + x * Math.sin(angle), 11);
          expect(p[2]).toBeCloseTo(z, 11);
          const reach = Math.hypot(p[0] - x, p[1] - settings.eyeHeightM + settings.handDownM, p[2]);
          expect(reach).toBeGreaterThanOrEqual(settings.handNearM);
          expect(reach).toBeLessThanOrEqual(settings.handFarM);
        }
      }
    }
  });

  it('cannot start on a repeat, a stolen key, an early tap, a single grip, or a world with no contact', () => {
    let contact: 0 | 1 = 0;
    const d = ready(() => contact);
    const start = d.take();
    expect(d.key('KeyT', true)).toBe(false);
    contact = 1;
    expect(d.key('KeyT', true, true)).toBe(false);
    expect(d.take()).toEqual(start);
    tap(d, 'KeyT');
    expect(d.take()).toEqual(start);
    for (const code of ['KeyF', 'KeyG']) {
      tap(d, code);
      expect(d.key('KeyT', true)).toBe(false);
      tap(d, code);
      expect(d.take()).toEqual(start);
    }
    const page = pageOfTheTest();
    const off = attachDesktop(d, page.canvas, { free: true, onList: () => undefined });
    page.send('keydown', { code: 'KeyT', target: { isContentEditable: true } });
    page.send('keydown', { code: 'KeyT', ctrlKey: true });
    expect(d.take()).toEqual(start);
    page.send('keydown', { code: 'KeyT' });
    const partial = d.take();
    expect(partial.hands).not.toEqual(start.hands);
    page.send('blur');
    page.send('keydown', { code: 'KeyT', repeat: true });
    expect(d.take()).toEqual(partial);
    off();
    const without = new DesktopDevice(settings);
    tap(without, 'KeyF');
    tap(without, 'KeyG');
    expect(without.key('KeyT', true)).toBe(false);
    expect(without.take()).toEqual(start);
  });

  it('keeps the angle on release, pause or lost contact, and never resumes without a fresh press', () => {
    let contact: 0 | 1 = 1;
    for (const stop of ['release', 'pause', 'contact', 'grip', 'aim', 'sweep']) {
      const d = ready(() => contact);
      const start = d.take();
      d.key('KeyT', true);
      const before = d.take();
      expect(before.hands).not.toEqual(start.hands);
      if (stop === 'release') d.key('KeyT', false);
      if (stop === 'pause') {
        d.held = true;
        expect(d.key('KeyT', true)).toBe(false);
        d.held = false;
      }
      if (stop === 'contact') { contact = 0; expect(d.take()).toEqual(before); contact = 1; }
      if (stop === 'grip') { d.press(2); d.press(2); }
      if (stop === 'aim') tap(d, 'KeyQ');
      if (stop === 'sweep') tap(d, 'KeyJ');
      expect(d.key('KeyT', true, true)).toBe(false);
      expect(d.take()).toEqual(before);
      expect(d.key('KeyT', true)).toBe(true);
      expect(d.take().hands).not.toEqual(before.hands);
    }
  });

  it('gives manual reach, reset, session return and a new walk priority over a held turn', () => {
    for (const stop of ['wheel', 'reset', 'session', 'restart']) {
      const d = ready();
      const rest = d.take();
      d.key('KeyT', true);
      const partial = d.take();
      if (stop === 'wheel') d.wheel(-1);
      if (stop === 'reset') tap(d, 'KeyR');
      if (stop === 'session') d.returnFromSession(rest.grip);
      if (stop === 'restart') d.restart();
      const final = d.take();
      if (stop === 'wheel') {
        expect(final.hands.main).not.toEqual(partial.hands.main);
        expect(final.hands.other).toEqual(partial.hands.other);
      } else expect(final.hands).toEqual(rest.hands);
      expect(d.key('KeyT', true, true)).toBe(false);
      expect(d.take()).toEqual(final);
    }
  });

  it('leaves both hands untouched if even one would exceed its maximum reach', () => {
    const d = ready();
    for (let i = 0; i < 20; i++) d.wheel(-1);
    const before = d.take();
    expect(before.hands.main.p[2]).toBeCloseTo(-settings.handFarM, 12);
    expect(d.key('KeyT', true)).toBe(true);
    expect(d.take()).toEqual(before);
    expect(d.key('KeyT', true, true)).toBe(false);
  });

  it('waits for the usual hint and two real grips; it never tells a headset to press a key', () => {
    const hz = rates.clock.tickHz, due = hz * HINTS.afterSeconds;
    const watch = new HintWatch(), d = ready();
    const tools = { disc: 'done', machete: 'rides', lantern: 'rides' };
    const gate: { disc: string; turnedDeg: number; handsDeg: number | null; turning: boolean } =
      { disc: 'fitted', turnedDeg: 0, handsDeg: 0, turning: false };
    const state = { walker: { table: { at: 'gate.fitted', tools, lies: {} } }, slots: { gate } };
    let reads = 0;
    const shown = (tick: number, headset = false) => watch.shown(state, tick, hz, headset, null, () => {
      reads++;
      return d.discCue();
    });
    expect(shown(0)).toBeNull();
    expect(shown(due - 1)).toBeNull();
    expect(shown(due, true)).toBe('Turn the disc with both hands.');
    expect(reads).toBe(0);
    expect(shown(due + 1)).toBe('Hold T to turn. If stuck, release T and hold it again.');
    gate.handsDeg = null;
    gate.turnedDeg = -20;
    expect(shown(due + 2)).toBe('Regrip and turn the same way.');
    expect(reads).toBe(1);
    gate.handsDeg = -12;
    expect(shown(due + 3)).toBe('Hold T to turn. If stuck, release T and hold it again.');
    tools.lantern = 'hand';
    expect(shown(due + 4)).toBeNull();
    expect(shown(2 * due + 4)).not.toBe('Hold T to turn. If stuck, release T and hold it again.');
    expect(reads).toBe(2);
  });

  it('keeps the contact hint read-only and respects keyboard ownership', () => {
    let grip: -1 | 0 | 1 = 0;
    const d = ready(() => grip);
    const before = d.take();
    expect(d.discCue()).toBeNull();
    for (const sign of [-1, 1] as const) {
      grip = sign;
      for (const key of ['KeyQ', 'KeyE', 'KeyR', 'KeyJ', 'KeyL']) {
        d.key(key, true);
        expect(d.discCue()).toBeNull();
        d.key(key, false);
      }
      d.held = true;
      expect(d.discCue()).toBeNull();
      d.held = false;
      expect(d.discCue()).toBe('turn');
      expect(d.hasKeysDown).toBe(false);
      expect(d.take()).toEqual(before);
    }
    tap(d, 'KeyF');
    expect(d.discCue()).toBeNull();
  });

  it('offers a reset rather than a stuck turn without moving either palm', () => {
    const d = ready();
    for (let i = 0; i < 20; i++) d.wheel(-1);
    const before = d.take();
    expect(d.discCue()).toBe('reset');
    const watch = new HintWatch(), hz = rates.clock.tickHz, due = hz * HINTS.afterSeconds;
    const tools = { disc: 'done', machete: 'rides', lantern: 'rides' };
    const gate = { disc: 'fitted', turnedDeg: 20, handsDeg: 0, turning: false };
    const state = { walker: { table: { at: 'gate.fitted', tools, lies: {} } }, slots: { gate } };
    const shown = (t: number, vr = false) => watch.shown(state, t, hz, vr, null, () => d.discCue());
    expect(shown(0)).toBeNull();
    expect(shown(due - 1)).toBeNull();
    expect(shown(due)).toBe('Release T. Open both hands, look level, tap R, step closer, then tap F and G.');
    expect(shown(due + 1, true)).toBe('Turn the disc with both hands.');
    expect(d.take()).toEqual(before);
    expect(d.key('KeyT', true)).toBe(true);
    expect(d.take()).toEqual(before);
    expect(d.discCue()).toBe('reset');
    expect(d.key('KeyT', true, true)).toBe(false);
    d.key('KeyT', false);
    tap(d, 'KeyF');
    tap(d, 'KeyG');
    tap(d, 'KeyR');
    tap(d, 'KeyF');
    tap(d, 'KeyG');
    expect(d.discCue()).toBe('turn');
    expect(shown(due + 2)).toBe('Hold T to turn. If stuck, release T and hold it again.');
  });

  it('requires a fresh T after an early hold or a change to manual aim', () => {
    let touching = false;
    const d = ready(() => touching ? 1 : 0);
    const start = d.take();
    expect(d.key('KeyT', true)).toBe(false);
    touching = true;
    expect(d.key('KeyT', true, true)).toBe(false);
    expect(d.discCue()).toBe('turn');
    expect(d.take()).toEqual(start);
    d.key('KeyT', false);
    expect(d.key('KeyT', true)).toBe(true);
    const moved = d.take();
    expect(moved.hands).not.toEqual(start.hands);
    d.key('KeyQ', true);
    expect(d.discCue()).toBeNull();
    d.key('KeyQ', false);
    expect(d.key('KeyT', true, true)).toBe(false);
    expect(d.discCue()).toBe('turn');
    expect(d.take()).toEqual(moved);
    d.key('KeyT', false);
    expect(d.key('KeyT', true)).toBe(true);
    expect(d.take().hands).not.toEqual(moved.hands);
    d.key('KeyT', false);
  });

  function missedSocket() {
    const tools = { disc: 'done', machete: 'rides', lantern: 'rides' };
    const table = { at: 'gate.fitted', tools, lies: {} };
    const gate = { disc: 'fitted', turnedDeg: 0, handsDeg: null, turning: false, closing: 'no', rolledTicks: 0 };
    const main = { closed: true, holds: null }, other = { ...main };
    const things = { disc: { place: 'done', pose: null }, machete: { place: 'rides' }, lantern: { place: 'rides' } };
    const hands = { hands: { main, other }, things, blade: null, light: null };
    return { walker: { table }, slots: { gate, hands } };
  }

  it('keeps the step closer visible through opening, resetting and gripping out of reach', () => {
    const hz = rates.clock.tickHz, due = hz * HINTS.afterSeconds;
    const reset = 'Release T. Open both hands, look level, tap R, step closer, then tap F and G.';
    for (const angle of [0, -20, 20]) {
      const watch = new HintWatch(), state = missedSocket();
      const { gate, hands: { hands: { main, other } } } = state.slots;
      gate.turnedDeg = angle;
      const touching = { ...state, slots: { ...state.slots, gate: { ...gate, handsDeg: 0 } } };
      const show = (tick: number) => watch.shown(state, tick, hz, false, null, () => {
        throw new Error('No contact after opening or gripping too far away');
      });
      expect(show(0)).toBeNull();
      expect(watch.shown(touching, due, hz, false, null, () => 'reset')).toBe(reset);
      main.closed = false;
      expect(show(due + 1)).toBe(reset);
      other.closed = false;
      expect(show(due + 2)).toBe(reset);
      expect(show(due + 3)).toBe(reset);
      main.closed = true;
      expect(show(due + 4)).toBe(reset);
      other.closed = true;
      expect(show(due + 5)).toBe(reset);
      expect(watch.shown(touching, due + 6, hz, false, null, () => 'turn')).toBe('Hold T to turn. If stuck, release T and hold it again.');
      expect(show(due + 7)).toBe(angle === 0 ? 'Open both hands and stand close. Face the disc, look level, tap R, F, G.'
        : 'Regrip and turn the same way.');
    }
  });

  it('forgets a shown reset outside the same visible, empty-handed fitted episode', () => {
    const hz = rates.clock.tickHz, due = hz * HINTS.afterSeconds;
    const partial = 'Regrip and turn the same way.';
    const noTurn = () => { throw new Error('No turn without contact'); };
    for (const stop of ['restart', 'headset', 'absent cue', 'hidden', 'tool', 'leave', 'occupied', 'incomplete']) {
      const watch = new HintWatch(), state = missedSocket();
      const { gate, hands } = state.slots, { table } = state.walker;
      gate.turnedDeg = 20;
      const touching = { ...state, slots: { ...state.slots, gate: { ...gate, handsDeg: 0 } } };
      expect(watch.shown(state, 0, hz, false, null, noTurn)).toBeNull();
      expect(watch.shown(touching, due + 1, hz, false, null, () => 'reset'))
        .toBe('Release T. Open both hands, look level, tap R, step closer, then tap F and G.');
      if (stop === 'restart') expect(watch.shown(state, due, hz, false, null, noTurn)).toBe(partial);
      if (stop === 'headset') expect(watch.shown(state, due + 2, hz, true, null, noTurn)).toBe(partial);
      if (stop === 'absent cue') expect(watch.shown(state, due + 2, hz)).toBe(partial);
      // H hides the keys at due + 2: the page skips shown entirely until due + 3.
      if (stop === 'hidden') expect(watch.shown(state, due + 3, hz, false, null, noTurn)).toBe(partial);
      if (stop === 'tool' || stop === 'leave') {
        if (stop === 'tool') table.tools.lantern = 'hand';
        else table.at = 'gate.socket';
        expect(watch.shown(state, due + 2, hz, false, null, noTurn)).toBeNull();
        table.tools.lantern = 'rides';
        table.at = 'gate.fitted';
        expect(watch.shown(state, due + 3, hz, false, null, noTurn)).toBeNull();
      }
      if (stop === 'occupied' || stop === 'incomplete') {
        const slot = stop === 'occupied' ? { ...hands, spanner: { hand: 'other' } } : { ...hands, things: {} };
        expect(watch.shown({ ...state, slots: { gate, hands: slot } }, due + 2, hz, false, null, noTurn)).toBe(partial);
      }
      expect(watch.shown(state, 2 * due + 3, hz, false, null, noTurn)).toBe(partial);
    }
  });

  it('helps two fists that missed the fitted disc, only after the wait on a visible desktop', () => {
    const state = missedSocket(), { gate, hands } = state.slots;
    const watch = new HintWatch(), hz = rates.clock.tickHz, due = hz * HINTS.afterSeconds;
    const ordinary = 'Turn the disc with both hands.';
    const missed = 'Open both hands and stand close. Face the disc, look level, tap R, F, G.';
    let reads = 0;
    const cue = () => { reads++; return 'turn' as const; };
    const show = (t: number) => watch.shown(state, t, hz, false, null, cue);
    expect(show(0)).toBeNull();
    expect(show(due - 1)).toBeNull();
    expect(watch.shown(state, due, hz, true, null, cue)).toBe(ordinary);
    expect(watch.shown(state, due, hz)).toBe(ordinary);
    expect(show(due)).toBe(missed);
    expect(state).toEqual(missedSocket());
    hands.hands.main.closed = false;
    expect(show(due + 1)).toBe(ordinary);
    hands.hands.main.closed = true;
    expect(show(due + 2)).toBe(missed);
    for (const sign of [-1, 1]) {
      gate.turnedDeg = sign * 20;
      expect(show(due + 3)).toBe('Regrip and turn the same way.');
    }
    expect(reads).toBe(0);
    const touching = { ...state, slots: { ...state.slots, gate: { ...gate, handsDeg: 0 } } };
    expect(watch.shown(touching, due + 4, hz, false, null, cue)).toBe('Hold T to turn. If stuck, release T and hold it again.');
    expect(reads).toBe(1);
    expect(show(0)).toBeNull();
  });

  it('keeps prop, tool and incomplete Gate states out of the empty-fist advice', () => {
    const { walker: { table }, slots: { gate, hands } } = missedSocket();
    const { main, other } = hands.hands;
    const ordinary = 'Turn the disc with both hands.';
    const afterWait = (slot: unknown, door: unknown = gate, facts: unknown = table, hints = HINTS) => {
      const watch = new HintWatch(hints), hz = rates.clock.tickHz;
      const s = { walker: { table: facts }, slots: { gate: door, hands: slot } };
      const noTurn = () => { throw new Error('No turn should be sampled before contact'); };
      expect(watch.shown(s, 0, hz, false, null, noTurn)).toBeNull();
      return watch.shown(s, hz * hints.afterSeconds, hz, false, null, noTurn);
    };
    for (const change of [
      { hands: { main } }, { hands: { main, other: { ...other, closed: false } } },
      { hands: { main: { ...main, holds: 'idol' }, other } }, { things: {} },
      { journal: { hand: 'main' } }, { spanner: { hand: 'other' } },
      { stones: { stones: [{ is: 'held', hand: 'main' }] } }, { stones: {} },
      { light: { hand: 'other' } }, { blade: { hand: 'main' } },
      { things: { ...hands.things, disc: { place: 'done', pose: {} } } },
      { things: { ...hands.things, lantern: { place: 'down' } } },
      { things: { ...hands.things, idol: { place: 'hand' } } },
    ]) expect(afterWait({ ...hands, ...change })).toBe(ordinary);
    for (const change of [{ turning: true }, { closing: 'follows' }, { rolledTicks: 1 }, { disc: 'home' },
      { turnedDeg: NaN }, { handsDeg: undefined }]) expect(afterWait(hands, { ...gate, ...change })).toBe(ordinary);
    expect(afterWait(undefined)).toBe(ordinary);
    expect(afterWait(hands, gate, { ...table, lies: undefined })).toBe(ordinary);
    expect(afterWait(hands, gate, { ...table, lies: { disc: 'gate.socket' } })).toBe(ordinary);
    expect(afterWait(hands, gate, { ...table, tools: { ...table.tools, idol: 'hand' } })).toBe(ordinary);
    const holding = { ...hands, hands: { main: { ...main, holds: 'machete' }, other }, blade: { hand: 'main' },
      things: { ...hands.things, machete: { place: 'hand' } } };
    expect(afterWait(holding, gate, { ...table, tools: { ...table.tools, machete: 'hand' } })).toBe('Stow the machete.');
    const down = { ...hands, things: { ...hands.things, lantern: { place: 'down', pose: { p: [0, 0, 1] } } } };
    expect(afterWait(down, gate, { ...table, tools: { ...table.tools, lantern: 'down' },
      lies: { lantern: 'gate.socket' } })).toBe(HINTS.toolRecovery!.lantern!.down);
    const blank = HINTS.rows.map(r => r.desktopTurn ? { ...r, desktopTurn: { ...r.desktopTurn, missed: '  ' } } : r);
    expect(afterWait(hands, gate, table, { ...HINTS, rows: blank })).toBe(ordinary);
  });

  describe('the first lift before fitting the disc', () => {
    const ordinary = 'Lift the disc with both hands.';
    const generic = 'Move closer and grip again.';
    const retry = 'Open both hands. Tap R, hold C, look level and step close. Tap F then G.';
    const hz = rates.clock.tickHz, due = HINTS.afterSeconds * hz;
    const noTurn = () => { throw new Error('The disc is still in the shallows'); };

    function miss(at: string) {
      const tools = { disc: 'found', machete: 'rides', lantern: 'rides' };
      const table = { at, tools, lies: {} };
      const main = { closed: true, holds: null, pose: { p: [1.52, -0.7, 23.25] } };
      const other = { ...main, pose: { p: [1.08, -0.7, 23.25] } };
      const things = {
        disc: { place: 'found', pose: { p: [1.3, -1.54, 23] } },
        machete: { place: 'rides', pose: { p: [1.54, -1.2, 23.7] } },
        lantern: { place: 'rides', pose: { p: [1.06, -1.3, 23.7] } },
      };
      const hands = { hands: { main, other }, things, blade: null, light: null };
      return { walker: { table }, slots: { hands } };
    }

    for (const at of ['crossing.shallows', 'gate.backShallows']) {
      it('gives the first-lift keys only after the desktop wait and updates on either grip in ' + at, () => {
        const state = miss(at), watch = new HintWatch();
        const show = (tick: number) => watch.shown(state, tick, hz, false, null, noTurn);
        expect(show(0)).toBeNull();
        expect(show(due - 1)).toBeNull();
        expect(watch.shown(state, due, hz, true, null, noTurn)).toBe(generic);
        expect(watch.shown(state, due, hz)).toBe(generic);
        expect(show(due)).toBe(retry);
        expect(state).toEqual(miss(at));
        let t = due;
        for (const palm of Object.values(state.slots.hands.hands)) {
          palm.closed = false;
          expect(show(++t)).toBe(ordinary);
          palm.closed = true;
          expect(show(++t)).toBe(retry);
        }
        state.walker.table.tools.lantern = 'hand';
        expect(show(++t)).toBeNull();
        expect(show(t + due)).toBe('Stow the lantern.');
        expect(show(0)).toBeNull();
      });
    }

    // J, tick 2502: back over the untouched disc, with the first vines already cut.
    function back(at = 'causeway.open', blade = false, light = false) {
      const { walker: { table }, slots: { hands: { things } } } = miss(at);
      const feet = [1.305000000000003, -2, 23.451458333335573];
      const pose = (p: number[]) => ({ p, q: [0, 0, 0, 1] });
      const main = { pose: pose([1.525000000000003, -1.55, 23.001458333335574]), closed: blade, holds: blade ? 'machete' : null };
      const other = { pose: pose([1.085000000000003, -1.55, 23.001458333335574]), closed: light, holds: light ? 'lantern' : null };
      const tools = { ...table.tools, idol: 'found', machete: blade ? 'hand' : 'rides', lantern: light ? 'hand' : 'rides' };
      const lamp = light ? other.pose : pose([1.105000000000003, -1.23, 23.451458333335573]);
      const knife = blade ? main.pose : { p: [1.505000000000003, -0.98, 23.451458333335573],
        q: [-Math.SQRT1_2, 0, 0, Math.SQRT1_2] };
      const hands = {
        hands: { main, other }, body: { feet: [...feet], yawDeg: 0, eyesUpM: 0.6000000000000001 },
        things: {
          disc: { place: tools.disc, pose: pose(things.disc.pose.p), loose: false, lastHand: null },
          idol: { place: tools.idol, pose: pose([-0.1, 0.25, -46.9]), loose: false, lastHand: null },
          machete: { place: tools.machete, pose: knife, loose: false, lastHand: 'main' },
          lantern: { place: tools.lantern, pose: lamp, loose: false, lastHand: 'other' },
        },
        blade: blade ? { hand: 'main', from: main.pose.p, tip: [1.525, -1.55, 22.45], speedMps: 0, swings: false } : null,
        light: light ? { hand: 'other', at: lamp.p, up: false } : null,
        spanner: { hand: null, rest: [-6.45, -0.98, -38.155], pose: pose([-6.45, -0.98, -38.155]) },
        stones: { stones: [{ id: 'boardwalk.1', unit: 'boardwalk', is: 'lies', at: [1.185, -0.65, 47.252] }] },
      };
      return { walker: { table: { ...table, tools, hits: 0, fight: 0 }, feet, waterYM: -1.2 }, slots: { hands } };
    }

    it('uses the same wait on entering and leaving the water, even over silent rows', () => {
      for (const at of ['causeway.flight', 'causeway.vines', 'causeway.open', 'gate.vines']) {
        const state = back(at), watch = new HintWatch(HINTS, 1.5);
        const show = (tick: number) => watch.shown(state, tick, hz, false, null, noTurn);
        const dry = at.endsWith('.vines') ? 'Hold the machete.' : null;
        state.walker.waterYM = -2;
        expect(show(0)).toBeNull();
        state.walker.waterYM = -1.2;
        expect(show(due - 1)).toBeNull();
        expect(show(due)).toBe(ordinary);
        expect(watch.after(state, due, hz)).toBe(dry);
        expect(state).toEqual(back(at));
        state.walker.waterYM = -2;
        expect(show(due + 1)).toBe(dry);
        state.walker.waterYM = -1.2;
        expect(show(due + 2)).toBe(ordinary);
      }
    });

    it('puts tells first, stows blade before light and waits anew on tool and route changes', () => {
      const at = 'causeway.open', both = back(at, true, true);
      const tell = { tell: 'pause', states: [at], words: 'Wait here.', standIn: true };
      const message = new HintWatch({ ...HINTS, tells: [tell] }, 1.5);
      expect(message.shown(both, 0, hz, false, null, noTurn)).toBe(tell.words);
      expect(message.shown(both, due, hz, false, null, noTurn)).toBe(tell.words);
      const watch = new HintWatch(HINTS, 1.5);
      let t = 0;
      function wait(state: ReturnType<typeof back>, words: string) {
        const show = (tick: number) => watch.shown(state, tick, hz, false, null, noTurn);
        expect(show(t)).toBeNull();
        expect(show(t + due - 1)).toBeNull();
        expect(show(t + due)).toBe(words);
        t += due + 1;
      }
      wait(both, 'Stow the machete.');
      expect(watch.after(both, t - 1, hz)).toBe('Keep the machete for the gate.');
      wait(back(at, false, true), 'Stow the lantern.');
      wait(back(at, true), 'Stow the machete.');
      wait(back('gate.vines', true), 'Stow the machete.');
      wait(back('gate.vines'), ordinary);
    });

    it('recovers only two empty misses and retires the advice once the disc is in both hands', () => {
      const state = back('gate.vines'), watch = new HintWatch(HINTS, 1.5);
      const { hands: { main, other }, things } = state.slots.hands;
      const show = (tick: number) => watch.shown(state, tick, hz, false, null, noTurn);
      expect(show(0)).toBeNull();
      main.closed = true;
      expect(show(due)).toBe(ordinary);
      other.closed = true;
      expect(watch.shown(state, due + 1, hz, true, null, noTurn)).toBe(generic);
      expect(watch.shown(state, due + 1, hz)).toBe(generic);
      expect(show(due + 1)).toBe(retry);
      main.closed = false;
      expect(show(due + 2)).toBe(ordinary);
      main.closed = true;
      state.walker.table.tools.disc = things.disc.place = 'hand';
      main.holds = other.holds = 'disc';
      things.disc.pose.p = [1.305, -1.55, 23.001458333335574];
      expect(show(due + 3)).toBeNull();
      expect(show(2 * due + 3)).toBe('Set down the stone disc.');
    });

    it('requires wet feet in horizontal reading distance and an unambiguous inventory', () => {
      const state = back('gate.vines'), { walker, slots: { hands } } = state;
      const { hands: palms, things } = hands;
      const dry = 'Hold the machete.';
      function read(w: unknown, slot: unknown, distance?: number) {
        const watch = new HintWatch(HINTS, distance), sample = { walker: w, slots: { hands: slot } };
        expect(watch.shown(sample, 0, hz, false, null, noTurn)).toBeNull();
        return watch.shown(sample, due, hz, false, null, noTurn);
      }
      const edge = [1.3, -2, 24.5];
      expect(read({ ...walker, feet: edge }, { ...hands, body: { ...hands.body, feet: edge } }, 1.5)).toBe(ordinary);
      for (const distance of [undefined, 0, -1, Infinity, NaN, 0.4]) expect(read(walker, hands, distance)).toBe(dry);
      for (const change of [
        { feet: [1.3, -2, 24.501] }, { feet: [1.3, NaN, 23] }, { feet: [1.3, -1.2, 23] },
        { waterYM: Infinity }, { waterYM: -1.54 }, { table: { ...walker.table, lies: { disc: 'gate.vines' } } },
      ]) expect(read({ ...walker, ...change }, hands, 1.5)).toBe(dry);
      for (const change of [
        { hands: { main: palms.main } }, { hands: { ...palms, other: { ...palms.other, holds: 'idol' } } },
        { things: { ...things, lantern: { ...things.lantern, place: 'down' } } },
        { things: { ...things, disc: { ...things.disc, pose: { p: [NaN, -1.54, 23] } } } },
        { spanner: { ...hands.spanner, hand: 'other' } }, { journal: { hand: 'main' } },
        { stones: { stones: [{ is: 'held', hand: 'main' }] } }, { light: back('gate.vines', false, true).slots.hands.light },
      ]) expect(read(walker, { ...hands, ...change }, 1.5)).toBe(dry);
      const held = back('gate.vines', true);
      expect(read(held.walker, { ...held.slots.hands, blade: null }, 1.5)).toBe('Cut the vines.');
      const lost = { ...walker.table, tools: { ...walker.table.tools, machete: 'lost' } };
      const missing = { ...things.machete, place: 'lost', pose: null };
      expect(read({ ...walker, table: lost }, { ...hands, things: { ...things, machete: missing } }, 1.5)).toBeNull();
      expect(read(back('gate.socket').walker, hands, 1.5)).toBe('Find the disc in the shallows.');
    });

    it('keeps incomplete, contradictory and already dropped states out of the first-lift instructions', () => {
      const { walker: { table }, slots: { hands } } = miss('crossing.shallows');
      const { main, other } = hands.hands, { things } = hands;
      const afterWait = (slot: unknown, facts: unknown = table, hints = HINTS) => {
        const watch = new HintWatch(hints);
        const state = { walker: { table: facts }, slots: { hands: slot } };
        expect(watch.shown(state, 0, hz, false, null, noTurn)).toBeNull();
        return watch.shown(state, due, hz, false, null, noTurn);
      };
      for (const change of [
        { hands: { main } }, { hands: { main, other: { ...other, holds: 'idol' } } },
        { journal: { hand: 'main' } }, { spanner: { hand: 'other' } },
        { stones: { stones: [{ is: 'held', hand: 'main' }] } },
      ]) expect(afterWait({ ...hands, ...change })).toBe(ordinary);
      expect(afterWait(undefined)).toBe(ordinary);
      for (const change of [
        { blade: { hand: 'main' } }, { light: { hand: 'other' } }, { things: undefined },
        { hands: { main: { ...main, pose: null }, other } },
        { hands: { main, other: { ...other, pose: { p: [1, NaN, 2] } } } },
        { things: { ...things, disc: { place: 'found', pose: { p: [0, 1] } } } },
        { things: { ...things, lantern: { place: 'down' } } },
        { things: { ...things, machete: { place: 'rides', pose: null } } },
        { things: { ...things, idol: { place: 'hand' } } },
      ]) expect(afterWait({ ...hands, ...change })).toBe(generic);
      for (const lies of [undefined, [], { disc: table.at }, { lantern: table.at }, { machete: table.at }]) {
        expect(afterWait(hands, { ...table, lies })).toBe(generic);
      }
      const tools = { ...table.tools, disc: 'down' };
      const dropped = { ...hands, things: { ...things, disc: { ...things.disc, place: 'down' } } };
      expect(afterWait(dropped, { ...table, lies: { disc: table.at }, tools })).toBe('Pick up the stone disc.');
      expect(afterWait(hands, { ...table, tools: { ...table.tools, machete: 'hand' } })).toBe('Stow the machete.');
      const rows = HINTS.rows.map(r => r.recovery ? { ...r, recovery: { ...r.recovery, desktop: ' ' } } : r);
      expect(afterWait(hands, table, { ...HINTS, rows })).toBe(generic);
    });
  });
});

describe('the desktop after the last root is cut', () => {
  const hz = (readRawConfig(ROOT) as { clock: { tickHz: number } }).clock.tickHz;
  const due = HINTS.afterSeconds * hz;
  const ordinary = 'Take the jade idol.';
  const retry = 'F: open. Stand close, just left of the idol. Look level. Tap R then E. Tap M 12 times. F: grip.';
  const noTurn = () => { throw new Error('No disc turn at the altar'); };

  function miss(carry = false) {
    const tools = { idol: 'found', disc: 'done', machete: 'rides', lantern: carry ? 'hand' : 'rides' };
    const table = { at: 'heart.freed', tools, lies: {} };
    const main = { closed: true, holds: null, pose: { p: [-0.1, 0.5, -46.35] } };
    const other = { closed: carry, holds: carry ? 'lantern' : null, pose: { p: [-0.54, 0.5, -46.35] } };
    const things = {
      idol: { place: 'found', pose: { p: [-0.1, 0.25, -46.9] } },
      machete: { place: 'rides', pose: { p: [-0.12, -0.05, -45.9] } },
      lantern: { place: tools.lantern, pose: { p: [-0.54, 0, -45.9] } },
      disc: { place: 'done', pose: null },
    };
    const hands = { hands: { main, other }, things, blade: null, light: carry ? { hand: 'other' } : null };
    return { walker: { table }, slots: { hands } };
  }

  it('waits for the normal delay and retires the keys on opening, in a session or off the live page', () => {
    expect(HINTS.afterSeconds).toBe(12);
    expect(due).toBe(720);
    expect(retry.length).toBeLessThanOrEqual(KEY_LIST_WIDTH);
    const { handNearM, handFarM, handWheelStepM } = numbers;
    expect(handNearM + 11 * handWheelStepM).toBeLessThan(handFarM);
    expect(handNearM + 12 * handWheelStepM).toBeCloseTo(handFarM, 10);
    for (const carry of [false, true]) {
      const state = miss(carry), watch = new HintWatch();
      const show = (t: number) => watch.shown(state, t, hz, false, null, noTurn);
      expect(show(0)).toBeNull();
      expect(show(due - 1)).toBeNull();
      expect(watch.after(state, due, hz)).toBe(ordinary);
      expect(watch.shown(state, due, hz, true, null, noTurn)).toBe(ordinary);
      expect(watch.shown(state, due, hz)).toBe(ordinary);
      expect(show(due)).toBe(retry);
      expect(state).toEqual(miss(carry));
      state.slots.hands.hands.main.closed = false;
      expect(show(due + 1)).toBe(ordinary);
      state.slots.hands.hands.main.closed = true;
      expect(show(due + 2)).toBe(retry);
      expect(show(0)).toBeNull();
    }
  });

  it('keeps stowing and tells first, resets on tool changes and stops at the start of the escape', () => {
    const state = miss(), table = state.walker.table, watch = new HintWatch();
    const show = (t: number) => watch.shown(state, t, hz, false, null, noTurn);
    table.tools.machete = 'hand';
    expect(show(0)).toBeNull();
    expect(show(due)).toBe('Stow the machete.');
    table.tools.machete = 'rides';
    expect(show(due + 1)).toBeNull();
    expect(show(2 * due)).toBeNull();
    expect(show(2 * due + 1)).toBe(retry);
    const tell = { tell: 'at the altar', states: [table.at], words: 'Wait here.', standIn: true };
    const message = new HintWatch({ ...HINTS, tells: [tell] });
    expect(message.shown(state, 0, hz, false, null, noTurn)).toBe(tell.words);
    expect(message.shown(state, due, hz, false, null, noTurn)).toBe(tell.words);
    table.at = 'escape.altar';
    table.tools.idol = 'hand';
    expect(show(2 * due + 2)).toBeNull();
    expect(show(3 * due + 2)).toBeNull();
    table.at = 'heart.freed';
    table.tools.idol = 'found';
    expect(show(3 * due + 3)).toBeNull();
    expect(show(4 * due + 2)).toBeNull();
    expect(show(4 * due + 3)).toBe(retry);
  });

  it('does not mistake an occupied hand, an incomplete pose or a misplaced tool for a miss', () => {
    const { walker: { table }, slots: { hands } } = miss();
    const { main, other } = hands.hands, { things } = hands;
    const line = (slot: unknown, facts: unknown = table, hints = HINTS) => {
      const w = new HintWatch(hints), state = { walker: { table: facts }, slots: { hands: slot } };
      w.shown(state, 0, hz, false, null, noTurn);
      return w.shown(state, due, hz, false, null, noTurn);
    };
    expect(line(undefined)).toBe(ordinary);
    for (const change of [
      { hands: { main } }, { hands: { main: { ...main, holds: 'machete' }, other } },
      { hands: { main: { ...main, pose: null }, other } }, { hands: { main, other: { ...other, holds: 'lantern' } } },
      { blade: { hand: 'main' } }, { light: { hand: 'other' } }, { journal: { hand: 'main' } },
      { spanner: { hand: 'main' } }, { stones: { stones: [{ is: 'held', hand: 'main' }] } },
      { things: undefined }, { things: { ...things, idol: { ...things.idol, pose: { p: [0, NaN, 2] } } } },
      { things: { ...things, disc: { place: 'hand' } } }, { things: { ...things, machete: { place: 'down' } } },
      { things: { ...things, lantern: { place: 'rides', pose: null } } },
    ]) expect(line({ ...hands, ...change })).toBe(ordinary);
    for (const lies of [undefined, [], { idol: table.at }, { lantern: table.at }, { machete: table.at }]) {
      expect(line(hands, { ...table, lies })).toBe(ordinary);
    }
    for (const change of [{ machete: 'down' }, { lantern: 'hand' }, { lantern: 'lost' }, { disc: 'found' }]) {
      expect(line(hands, { ...table, tools: { ...table.tools, ...change } })).toBe(ordinary);
    }
    const carried = miss(true);
    carried.slots.hands.hands.other.closed = false;
    expect(line(carried.slots.hands, carried.walker.table)).toBe(ordinary);
    expect(line(hands, { ...table, tools: { ...table.tools, idol: 'hand' } })).toBeNull();
    const rows = HINTS.rows.map(r => r.desktopMiss ? { ...r, desktopMiss: { ...r.desktopMiss, words: ' ' } } : r);
    expect(line(hands, table, { ...HINTS, rows })).toBe(ordinary);
    // A "hold" is only owed from the belt: the ordinary rules suppress that row entirely.
    const belt = HINTS.rows.map(r => r.desktopMiss ? { ...r, verb: 'hold' } : r);
    expect(line(hands, table, { ...HINTS, rows: belt })).toBeNull();
    for (const wrong of [{ act: 'take blade' }, { verb: 'cut' }, { thing: 'other' }]) {
      const rows = HINTS.rows.map(r => r.desktopMiss ? { ...r, ...wrong } : r);
      expect(line(hands, table, { ...HINTS, rows })).toBe(ordinary);
    }
  });
});
