// The buttons of a headset's session (src/capture/headset.ts; src/capture/session-controls.ts; the words in
// src/capture/ending.ts; the lead's rulings SS-10, SS-12 and SS-13 of Dec 14, 2026), on poses and buttons written
// by the test: no session is entered here. The runs in the emulator are in tests/core/controls-emulator.test.mjs
// and tests/core/lift-emulator.test.mjs. Nothing here says how any of it feels in a real headset: that is UNKNOWN.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { MAIN_HAND_SIDE, OTHER_HAND_SIDE, type Side } from '../../src/capture/hand-side.ts';
import { FACE_BUTTONS, HeadsetDevice, liftFor, PAD_OF_SOURCE, readTracked, readTriggers, sidesFor, TURNS, type FaceButtons, type FrameLike, type HeadsetNumbers, type Tracked, type TrackedHand } from '../../src/capture/headset.ts';
import { restPressed, TurnLine } from '../../src/capture/session-controls.ts';
import { SESSION_RESTING_FIRST, SESSION_SNAP_TURNING_WORDS, sessionRestingWords, sessionTurnWords } from '../../src/capture/ending.ts';
import { PAUSED_WORDS, PAUSE_KEY, Pause } from '../../src/capture/pause.ts';
import { SMOOTH_TURNING_WORDS } from '../../src/copy.ts';
import { onRig, poseOnRig, SESSION_SAYS, sessionSaysOf, ticksOfSeconds } from '../../src/core/ending-session.ts';
import type { Pose, TickInputs } from '../../src/walk/contract.ts';

const ROOT = resolve(__dirname, '..', '..');
const read = (path: string): string => readFileSync(resolve(ROOT, path), 'utf8');
const config = readRawConfig(ROOT) as { clock: { tickHz: number }; walk: { eyeHeightM: number; turn: { headset: string; snapDegrees: number; smoothDegreesPerSecond: number } }; engine: Record<string, number> };
const HZ = config.clock.tickHz;
const EYES = config.walk.eyeHeightM;
const plain = (turn = config.walk.turn.headset): HeadsetNumbers => ({
  turn,
  snapDegrees: config.walk.turn.snapDegrees,
  smoothDegreesPerSecond: config.walk.turn.smoothDegreesPerSecond,
  tickHz: HZ,
  stickDeadZone01: config.engine.headsetStickDeadZone01,
  snapStick01: config.engine.headsetSnapStick01,
  gripClosed01: config.engine.headsetGripClosed01,
});
const LOWER = { mps: config.engine.headsetLowerMps, toHeadM: config.engine.desktopLoweredHeadM };
const LIFT = { seconds: config.engine.headsetLiftSeconds, marginM: config.engine.headsetLiftMarginM, eyeHeightM: EYES, mps: config.engine.headsetLowerMps, backSeconds: config.engine.headsetLiftBackSeconds };
/** The numbers as the page hands them (src/capture/interface.ts): with the lowering and the lift. */
const whole = (turn = config.walk.turn.headset): HeadsetNumbers => ({ ...plain(turn), lower: LOWER, lift: LIFT });
const SHARE = LOWER.mps / HZ;
const LIFT_TICKS = Math.round(LIFT.seconds * HZ);
const BACK_TICKS = Math.round(LIFT.backSeconds * HZ);

const at = (x: number, y: number, z: number): Pose => ({ p: [x, y, z], q: [0, 0, 0, 1] });
const STILL: TickInputs = { head: at(0, EYES, 0), hands: { main: at(0, EYES, 0), other: at(0, EYES, 0) }, grip: { main: false, other: false }, move: { forward: 0, right: 0, run: false }, turnDeg: 0 };
const controller = (pose: Pose, face?: Partial<FaceButtons>, stick: [number, number] = [0, 0], closed01 = 0): TrackedHand => ({ pose, kind: 'controller', closed01, stick, ...(face && (face.lower || face.upper) ? { face: { lower: face.lower === true, upper: face.upper === true } } : {}) });
const MAIN_AT = at(0.25, 1.1, -0.4);
const OTHER_AT = at(-0.25, 1.05, -0.35);
/** What a session tracks: the head at a height, and a controller on each side with the face buttons the test names, by the side. */
const frame = (headM: number, faces: Partial<Record<Side, Partial<FaceButtons>>> = {}, main: Side = MAIN_HAND_SIDE): Tracked => {
  const other: Side = main === 'right' ? 'left' : 'right';
  return { head: at(0.1, headM, -0.05), hands: { [main]: controller(MAIN_AT, faces[main]), [other]: controller(OTHER_AT, faces[other]) } as Partial<Record<Side, TrackedHand>> };
};
/** One tick: a frame is read and the tick's inputs are taken. */
const tick = (d: HeadsetDevice, tracked: Tracked): TickInputs => {
  d.read(tracked);
  return d.take(STILL);
};
/** A device whose read for the lift is over: a head of `headM` stood through it. */
const readOver = (headM: number, numbers = whole()): HeadsetDevice => {
  const d = new HeadsetDevice(numbers);
  d.enter();
  for (let i = 0; i < LIFT_TICKS; i += 1) tick(d, frame(headM));
  return d;
};

/** A frame of WebXR as the emulator gives it: a controller on each side with the buttons the test presses, by their numbers. */
const webFrame = (pressed: Partial<Record<Side, number[]>>, values: Partial<Record<Side, Record<number, number>>> = {}): FrameLike => {
  const source = (side: Side) => ({
    handedness: side,
    gripSpace: side,
    [PAD_OF_SOURCE]: { buttons: [0, 1, 2, 3, 4, 5].map((i) => ({ value: values[side]?.[i] ?? ((pressed[side] ?? []).includes(i) ? 1 : 0), pressed: (pressed[side] ?? []).includes(i) })), axes: [0, 0, 0, 0] },
  });
  return {
    session: { inputSources: [source('left'), source('right')] },
    getViewerPose: () => ({ transform: { position: { x: 0, y: 1.6, z: 0 }, orientation: { x: 0, y: 0, z: 0, w: 1 } } }),
    getPose: (space: unknown) => ({ transform: { position: { x: space === 'left' ? -0.2 : 0.2, y: 1, z: -0.3 }, orientation: { x: 0, y: 0, z: 0, w: 1 } } }),
  } as unknown as FrameLike;
};

describe('the face buttons by their numbers (xr-standard)', () => {
  it('the lower face button is button 4 and the upper is button 5, on either controller; no other button is a face button', () => {
    expect(FACE_BUTTONS).toEqual({ lower: 4, upper: 5 });
    expect(readTracked(webFrame({ right: [4] }), 'floor')!.hands.right!.face).toEqual({ lower: true, upper: false });
    expect(readTracked(webFrame({ left: [5] }), 'floor')!.hands.left!.face).toEqual({ lower: false, upper: true });
    expect(readTracked(webFrame({ left: [4, 5] }), 'floor')!.hands.left!.face).toEqual({ lower: true, upper: true });
    for (const other of [0, 1, 2, 3]) expect('face' in readTracked(webFrame({ right: [other], left: [other] }), 'floor')!.hands.right!, String(other)).toBe(false);
  });

  it('with no face button pressed a frame names none: it reads key for key as it did before they were read (SS-13, point 1)', () => {
    const got = readTracked(webFrame({}), 'floor')!;
    for (const side of ['left', 'right'] as const) expect(Object.keys(got.hands[side]!).sort()).toEqual(['closed01', 'kind', 'pose', 'stick']);
  });
});

describe('the triggers do nothing else anywhere in the walk (SS-10, A2)', () => {
  it('a tick is the same with both triggers pulled whole as with none: head, hands, grip, move and turn', () => {
    const [a, b] = [new HeadsetDevice(whole()), new HeadsetDevice(whole())];
    for (const d of [a, b]) d.enter();
    for (let i = 0; i < 200; i += 1) {
      const pulled = webFrame({ left: [0], right: [0] });
      const none = webFrame({});
      a.read(readTracked(pulled, 'floor')!);
      a.pull(readTriggers(pulled));
      b.read(readTracked(none, 'floor')!);
      b.pull(readTriggers(none));
      expect(a.take(STILL), String(i)).toEqual(b.take(STILL));
    }
    expect(a.bothTriggersDown()).toBe(true);
    expect(b.bothTriggersDown()).toBe(false);
    expect([a.presses(), a.turn, a.raisedM]).toEqual([b.presses(), b.turn, b.raisedM]);
  });

  it('what a frame tracks holds nothing of a trigger: a pulled trigger changes no key of it', () => {
    expect(readTracked(webFrame({ left: [0], right: [0] }), 'floor')).toEqual(readTracked(webFrame({}), 'floor'));
  });

  it('the page asks of the triggers in one place alone, at the walk\'s end (read as text)', () => {
    const src = ['src/capture/interface.ts', 'src/capture/headset.ts', 'src/capture/session-controls.ts', 'src/capture/ending.ts'].map(read).join('\n');
    expect(src.match(/\.bothTriggersDown\(\)/g)?.length).toBe(1);
    expect(read('src/capture/interface.ts')).toContain('held.after(true, headset.bothTriggersDown())');
    // No other file of the page's sources reads a controller's button 0 as a trigger.
    expect(src.match(/readTriggers\(/g)?.length).toBe(2);
  });
});

describe('the main hand\'s lower face button, held, lowers the head (SS-10, A3)', () => {
  it('goes down at engine.headsetLowerMps, a tick\'s share a tick, to engine.desktopLoweredHeadM and no lower; the hands go down with the head', () => {
    expect(LOWER).toEqual({ mps: 0.7, toHeadM: 0.6 });
    const d = readOver(1.7);
    expect(d.lift).toEqual({ toM: 0, nowM: 0, rests: true });
    const held = frame(1.7, { [MAIN_HAND_SIDE]: { lower: true } });
    for (let i = 1; i <= 200; i += 1) {
      const got = tick(d, held);
      const lowered = Math.min(1.7 - LOWER.toHeadM, i * SHARE);
      expect(got.head.p[1], String(i)).toBeCloseTo(1.7 - lowered, 9);
      expect(got.hands.main.p[1], String(i)).toBeCloseTo(MAIN_AT.p[1] - lowered, 9);
      expect(got.hands.other.p[1], String(i)).toBeCloseTo(OTHER_AT.p[1] - lowered, 9);
      // Nothing but the height is moved.
      expect([got.head.p[0], got.head.p[2], got.head.q]).toEqual([0.1, -0.05, [0, 0, 0, 1]]);
      expect(d.raisedM).toBeCloseTo(0 - lowered, 9);
    }
    // 1.1 m at 0.7 m a second: down after 95 ticks, and it stands there.
    expect(Math.ceil((1.7 - LOWER.toHeadM) / SHARE)).toBe(95);
    expect(tick(d, held).head.p[1]).toBeCloseTo(LOWER.toHeadM, 9);
  });

  it('let go, it comes up at the same speed, and stands at the wearer\'s own height again, exactly', () => {
    const d = readOver(1.7);
    const held = frame(1.7, { [MAIN_HAND_SIDE]: { lower: true } });
    for (let i = 0; i < 30; i += 1) tick(d, held);
    const low = tick(d, held).head.p[1];
    expect(low).toBeCloseTo(1.7 - 31 * SHARE, 9);
    for (let i = 1; i <= 31; i += 1) expect(tick(d, frame(1.7)).head.p[1], String(i)).toBeCloseTo(low + i * SHARE, 9);
    const up = tick(d, frame(1.7));
    expect(up.head).toEqual(at(0.1, 1.7, -0.05));
    expect(up.hands).toEqual({ main: MAIN_AT, other: OTHER_AT });
    expect(d.raisedM).toBe(0);
  });

  it('follows the head the wearer moves while it is held: a head that he bends lower is laid no lower than the desktop\'s lowered head', () => {
    const d = readOver(1.7);
    for (let i = 0; i < 200; i += 1) tick(d, frame(1.7, { [MAIN_HAND_SIDE]: { lower: true } }));
    // He bends to 1.2 m: the button holds 0.6 m of head over the floor, so the lowering goes back, a share a tick.
    let got = tick(d, frame(1.2, { [MAIN_HAND_SIDE]: { lower: true } }));
    for (let i = 0; i < 200; i += 1) got = tick(d, frame(1.2, { [MAIN_HAND_SIDE]: { lower: true } }));
    expect(got.head.p[1]).toBeCloseTo(LOWER.toHeadM, 9);
    // A head that is under that height already goes no lower by the button.
    const low = readOver(1.7);
    for (let i = 0; i < 50; i += 1) expect(tick(low, frame(0.5, { [MAIN_HAND_SIDE]: { lower: true } })).head.p[1]).toBe(0.5);
  });

  it('nothing changes while the button is not pressed: every tick is what the device gave before the button was read, key for key', () => {
    // The same frames through a device with the lowering and one without it (as the device stood before SS-10).
    const [withIt, without] = [new HeadsetDevice({ ...plain(), lower: LOWER }), new HeadsetDevice(plain())];
    withIt.enter();
    for (let i = 0; i < 300; i += 1) {
      const t = frame(1.2 + (i % 50) * 0.01, i % 7 === 0 ? { [OTHER_HAND_SIDE]: { lower: true, upper: true }, [MAIN_HAND_SIDE]: { upper: true } } : {});
      withIt.read(t);
      without.read(t);
      const got = withIt.take(STILL);
      expect(got, String(i)).toEqual(without.take(STILL));
      // The very poses that were tracked are handed on, not copies moved by nothing.
      expect(got.head).toBe(t.head);
      expect(withIt.raisedM).toBe(0);
    }
  });

  it('is the MAIN hand\'s button: the other hand\'s lower face button lowers nothing, and a bare hand lowers nothing', () => {
    const d = readOver(1.7);
    for (let i = 0; i < 60; i += 1) expect(tick(d, frame(1.7, { [OTHER_HAND_SIDE]: { lower: true } })).head.p[1]).toBe(1.7);
    const bare: Tracked = { head: at(0, 1.7, 0), hands: { [MAIN_HAND_SIDE]: { pose: MAIN_AT, kind: 'hand', closed01: 1, stick: null } } as Partial<Record<Side, TrackedHand>> };
    for (let i = 0; i < 60; i += 1) expect(tick(d, bare).head.p[1]).toBe(1.7);
  });

  it('the device\'s own head, by which a line of words is laid, does not go down with the button: the lowering lasts only while it is held', () => {
    const d = readOver(1.7);
    for (let i = 0; i < 60; i += 1) tick(d, frame(1.7, { [MAIN_HAND_SIDE]: { lower: true } }));
    expect(d.head()!.p[1]).toBe(1.7);
    expect(d.hands()!.main!.p[1]).toBeCloseTo(MAIN_AT.p[1] - 60 * SHARE, 9);
  });
});

describe('the upper face buttons, pressed once (SS-10, A4 and A5)', () => {
  it('the main hand\'s changes the turn at each press, to the other way, and a button held down is one press', () => {
    const d = new HeadsetDevice(whole('snap'));
    d.enter();
    d.read(frame(1.7));
    expect(d.turn).toBe('snap');
    for (let i = 0; i < 20; i += 1) d.read(frame(1.7, { [MAIN_HAND_SIDE]: { upper: true } }));
    expect(d.turn).toBe('smooth');
    expect(d.presses()).toEqual({ rest: 0, turn: 1 });
    d.read(frame(1.7));
    d.read(frame(1.7, { [MAIN_HAND_SIDE]: { upper: true } }));
    expect(d.turn).toBe('snap');
    expect(d.presses()).toEqual({ rest: 0, turn: 1 });
    expect(d.presses()).toEqual({ rest: 0, turn: 0 });
    expect(TURNS).toEqual(['snap', 'smooth']);
  });

  it('after the change the stick turns by the new way from the next tick', () => {
    const d = new HeadsetDevice(whole('snap'));
    d.enter();
    const pushed = (face?: Partial<FaceButtons>): Tracked => ({ head: at(0, 1.7, 0), hands: { [MAIN_HAND_SIDE]: controller(MAIN_AT, face, [1, 0]) } as Partial<Record<Side, TrackedHand>> });
    expect(tick(d, pushed()).turnDeg).toBe(0 - config.walk.turn.snapDegrees);
    expect(tick(d, pushed({ upper: true })).turnDeg).toBeCloseTo(0 - config.walk.turn.smoothDegreesPerSecond / HZ, 12);
  });

  it('the other hand\'s is counted as a press of the rest and changes nothing in the device: no tick, no turn', () => {
    const d = new HeadsetDevice(whole('snap'));
    d.enter();
    d.read(frame(1.7));
    const before = d.take(STILL);
    d.read(frame(1.7, { [OTHER_HAND_SIDE]: { upper: true } }));
    d.read(frame(1.7, { [OTHER_HAND_SIDE]: { upper: true } }));
    expect(d.take(STILL)).toEqual(before);
    expect(d.turn).toBe('snap');
    d.read(frame(1.7));
    d.read(frame(1.7, { [OTHER_HAND_SIDE]: { upper: true } }));
    expect(d.presses()).toEqual({ rest: 2, turn: 0 });
  });

  it('the presses are read at a frame, not at a tick: a walk that rests, and makes no tick, still hears the button', () => {
    const d = new HeadsetDevice(whole());
    d.enter();
    d.read(frame(1.7));
    d.read(frame(1.7, { [OTHER_HAND_SIDE]: { upper: true } }));
    expect(d.presses().rest).toBe(1);
    d.read(frame(1.7));
    d.read(frame(1.7, { [OTHER_HAND_SIDE]: { upper: true } }));
    expect(d.presses().rest).toBe(1);
  });

  it('a button that is down at the first frame of a session presses nothing until it was let go', () => {
    const d = new HeadsetDevice(whole('snap'));
    d.enter();
    for (let i = 0; i < 5; i += 1) d.read(frame(1.7, { left: { upper: true }, right: { upper: true } }));
    expect([d.presses(), d.turn]).toEqual([{ rest: 0, turn: 0 }, 'snap']);
    d.read(frame(1.7));
    d.read(frame(1.7, { left: { upper: true }, right: { upper: true } }));
    expect([d.presses(), d.turn]).toEqual([{ rest: 1, turn: 1 }, 'smooth']);
  });

  it('a bare hand presses nothing', () => {
    const d = new HeadsetDevice(whole('snap'));
    d.enter();
    const bare = (closed01: number): Tracked => ({ head: at(0, 1.7, 0), hands: { left: { pose: OTHER_AT, kind: 'hand', closed01, stick: null }, right: { pose: MAIN_AT, kind: 'hand', closed01, stick: null } } });
    for (let i = 0; i < 20; i += 1) d.read(bare(i % 2));
    expect([d.presses(), d.turn]).toEqual([{ rest: 0, turn: 0 }, 'snap']);
  });

  for (const main of ['left', 'right'] as const) {
    for (const side of ['left', 'right'] as const) {
      for (const gap of ['no pad', 'lower only', 'value only'] as const) {
        it(`requires a fresh upper release after ${gap} on the located ${side} controller, main ${main}`, () => {
          const d = new HeadsetDevice(whole('snap'));
          d.enter(main);
          const f = webFrame({ [side]: [0, 1, 4] });
          const sources = Array.from(f.session.inputSources);
          const source = sources.find(s => s.handedness === side)!;
          const peer = sources.find(s => s.handedness !== side)!;
          const pad = source[PAD_OF_SOURCE]!;
          const upper = pad.buttons[5];
          const other = peer[PAD_OF_SOURCE]!.buttons[5];
          const sample = () => {
            const tracked = readTracked(f, 'floor')!;
            d.read(tracked);
            return tracked;
          };
          const missing = () => {
            const buttons = pad.buttons.slice(0, 5);
            if (gap === 'value only') buttons.push({ value: 1 });
            source[PAD_OF_SOURCE] = gap === 'no pad' ? null : { ...pad, buttons };
            const tracked = sample();
            source[PAD_OF_SOURCE] = pad;
            const hand = tracked.hands[side]!;
            expect(Object.keys(tracked).sort()).toEqual(['hands', 'head']);
            expect(hand.kind).toBe('controller');
            const keys = ['closed01', 'kind', 'pose', 'stick'];
            if (gap !== 'no pad') {
              keys.push('face');
              expect(hand.face).toStrictEqual({ lower: true, upper: false });
              expect([hand.closed01, hand.stick]).toEqual([1, [0, 0]]);
            }
            expect(Object.keys(hand).sort()).toEqual(keys.sort());
          };

          sample();
          Object.assign(upper, { pressed: true, value: 1 });
          sample(); // Keep this confirmed edge unread through the gap.
          Object.assign(other, { pressed: true, value: 1 });
          missing(); // The peer still has a real edge on this very frame.
          Object.assign(other, { pressed: false, value: 0 });
          sample();
          sample();
          expect([d.presses(), d.turn]).toEqual([{ rest: 1, turn: 1 }, 'smooth']);

          // Even a known up before a gap cannot arm a button held on return.
          Object.assign(upper, { pressed: false, value: 0 });
          sample();
          missing();
          Object.assign(upper, { pressed: true, value: 1 });
          sample();
          expect([d.presses(), d.turn]).toEqual([{ rest: 0, turn: 0 }, 'smooth']);

          Object.assign(upper, { pressed: false, value: 0 });
          sample();
          Object.assign(upper, { pressed: true, value: 1 });
          sample();
          sample();
          expect(d.presses()).toEqual(side === main ? { rest: 0, turn: 1 } : { rest: 1, turn: 0 });
          expect(d.turn).toBe(side === main ? 'snap' : 'smooth');
        });
      }
    }
  }
});

describe('the rest, by the rule of the page\'s own key (src/capture/pause.ts)', () => {
  const live = { live: true, underTake: false, hasRun: true, held: false, ended: false };

  it('a press holds the visitor\'s own walk and the next lets it go; never under a take, never outside live, never before a walk stands', () => {
    expect(restPressed(live)).toBe(true);
    expect(restPressed({ ...live, held: true })).toBe(true);
    expect(restPressed({ ...live, live: false })).toBe(false);
    expect(restPressed({ ...live, underTake: true })).toBe(false);
    expect(restPressed({ ...live, hasRun: false })).toBe(false);
  });

  it('at the walk\'s end it holds nothing, as the key holds nothing there; a walk that is held is let go even so', () => {
    expect(restPressed({ ...live, ended: true })).toBe(false);
    expect(restPressed({ ...live, ended: true, held: true })).toBe(true);
  });

  it('holds by the page\'s own Pause and its own key: the clock stops following at the press and follows again at the next, from its tick', () => {
    const calls: string[] = [];
    const clock = { step: (n: number) => (calls.push(`step ${n}`), 0), resume: () => void calls.push('resume') };
    const pause = new Pause();
    expect(pause.press(PAUSE_KEY, clock)).toBe(PAUSED_WORDS);
    expect(pause.held).toBe(true);
    expect(pause.press(PAUSE_KEY, clock)).toBeNull();
    expect(pause.held).toBe(false);
    expect(calls).toEqual(['step 0', 'resume']);
    const page = read('src/capture/interface.ts');
    // One Pause for the key and for the button; the button presses the key's own code.
    expect(page.match(/new Pause\(\)/g)?.length).toBe(1);
    expect(page).toContain('if (pause.press(PAUSE_KEY, clock, desktop) === null) o.tell?.(null);');
    // The key itself still does nothing in a session.
    expect(page).toContain('if (e.repeat || handed.loaded || run === null || session !== null) return;');
  });
});

describe('the words of a session\'s buttons (src/capture/ending.ts; SS-12, points 7 and 8)', () => {
  it('the rest\'s line is the first sentence of the page\'s own words as it stands, and one sentence that names the control which ends the rest', () => {
    expect(SESSION_RESTING_FIRST).toBe('The walk is held still.');
    expect(PAUSED_WORDS.startsWith(`${SESSION_RESTING_FIRST} `)).toBe(true);
    expect(sessionRestingWords('left')).toBe('The walk is held still. Press the upper button on the left controller to go on.');
    expect(sessionRestingWords('right')).toBe('The walk is held still. Press the upper button on the right controller to go on.');
    // Two sentences, and the control is the OTHER hand's: for the main hand of the constant, the other side.
    expect(sessionRestingWords(OTHER_HAND_SIDE).split('. ').length).toBe(2);
    expect(sessionRestingWords(sidesFor(MAIN_HAND_SIDE).other)).toContain(`the ${OTHER_HAND_SIDE} controller`);
  });

  it('it names no key of a keyboard, and the page\'s own words stand as they stood', () => {
    for (const side of ['left', 'right'] as const) {
      const words = sessionRestingWords(side);
      expect(words).not.toMatch(/\bP\b|\bkey\b|Enter|Space|Shift|Esc/);
      expect(words).not.toContain(PAUSED_WORDS.slice(SESSION_RESTING_FIRST.length).trim());
    }
    expect(PAUSED_WORDS).toBe('The walk is held still. Press P to go on.');
  });

  it('the turn\'s line says \'Smooth turning\', the start panel\'s own words, when the turn becomes smooth, and \'Snap turning\' when it becomes the snap', () => {
    expect(SMOOTH_TURNING_WORDS).toBe('Smooth turning');
    expect(sessionTurnWords(true)).toBe(SMOOTH_TURNING_WORDS);
    expect(SESSION_SNAP_TURNING_WORDS).toBe('Snap turning');
    expect(sessionTurnWords(false)).toBe('Snap turning');
    // The new words are the session's: src/copy.ts does not hold them.
    expect(read('src/copy.ts')).not.toContain('Snap turning');
  });

  it('the turn\'s line stands for engine.headsetTurnLineSeconds of the walk\'s ticks, and a new change starts the count again', () => {
    const ticks = ticksOfSeconds(config.engine.headsetTurnLineSeconds, HZ);
    expect(ticks).toBe(120);
    const line = new TurnLine(ticks);
    expect(line.shown).toBeNull();
    line.changed(true);
    for (let i = 0; i < ticks - 1; i += 1) {
      line.after();
      expect(line.shown, String(i)).toBe('Smooth turning');
    }
    line.changed(false);
    for (let i = 0; i < ticks - 1; i += 1) {
      line.after();
      expect(line.shown, String(i)).toBe('Snap turning');
    }
    line.after();
    expect(line.shown).toBeNull();
    line.after();
    expect(line.shown).toBeNull();
    line.changed(true);
    line.clear();
    expect(line.shown).toBeNull();
    expect(() => new TurnLine(0)).toThrow(/headsetTurnLineSeconds/);
  });

  it('each is one more line of words in the world, with an id of its own, of the unit the walker stands in', () => {
    expect(sessionSaysOf('rest', 'words', 'walk.start', [1, 2, 3], 0.05)).toEqual({ is: 'words', id: 'rest', unit: 'walk', text: 'words', at: [1, 2, 3], letterHeightM: 0.05, why: SESSION_SAYS.rest.why });
    expect(sessionSaysOf('turn', 'Snap turning', 'walk', [1, 2, 3], 0.05)!.id).toBe('turn');
    for (const none of [sessionSaysOf('rest', null, 'walk', [1, 2, 3], 0.05), sessionSaysOf('rest', '', 'walk', [1, 2, 3], 0.05), sessionSaysOf('rest', 'w', null, [1, 2, 3], 0.05), sessionSaysOf('rest', 'w', 'walk', null, 0.05)]) expect(none).toBeNull();
  });
});

describe('the side of the main hand, read once when the session is entered (SS-10, A6)', () => {
  const pushes = (side: Side): { walk: TrackedHand; turnAndLower: TrackedHand } => ({
    walk: controller(at(side === 'right' ? -0.25 : 0.25, 1.05, -0.35), undefined, [0, -1], 1),
    turnAndLower: controller(at(side === 'right' ? 0.25 : -0.25, 1.1, -0.4), { lower: true }, [1, 0], 0),
  });

  it('until a control gives it, it is the constant\'s', () => {
    expect(new HeadsetDevice(whole()).mainSide).toBe(MAIN_HAND_SIDE);
    const d = new HeadsetDevice(whole());
    d.enter();
    expect(d.mainSide).toBe(MAIN_HAND_SIDE);
    expect(sidesFor('right')).toEqual({ main: 'right', other: 'left' });
    expect(sidesFor('left')).toEqual({ main: 'left', other: 'right' });
    expect(read('src/capture/interface.ts')).toContain('const mainSideAsked = (): Side => MAIN_HAND_SIDE;');
  });

  for (const side of ['right', 'left'] as const) {
    const other: Side = side === 'right' ? 'left' : 'right';
    it(`with the main hand on the ${side} the whole map lies so: the ${side} stick turns, its lower button lowers, its upper changes the turn; the ${other} stick walks and its upper button rests`, () => {
      const d = new HeadsetDevice(whole('smooth'));
      d.enter(side);
      expect(d.mainSide).toBe(side);
      for (let i = 0; i < LIFT_TICKS; i += 1) tick(d, frame(1.7, {}, side));
      const p = pushes(side);
      d.read({ head: at(0, 1.7, 0), hands: { [side]: p.turnAndLower, [other]: p.walk } as Partial<Record<Side, TrackedHand>> });
      const got = d.take(STILL);
      // The main hand's stick turns and its lower button lowers; the other's stick walks; each hand's squeeze is its own.
      expect(got.turnDeg).toBeCloseTo(0 - config.walk.turn.smoothDegreesPerSecond / HZ, 12);
      expect(got.move).toEqual({ forward: 1, right: 0, run: false });
      expect(got.grip).toEqual({ main: false, other: true });
      expect(got.head.p[1]).toBeCloseTo(1.7 - SHARE, 9);
      expect(got.hands.main.p).toEqual([p.turnAndLower.pose.p[0], expect.closeTo(1.1 - SHARE, 9), -0.4]);
      expect(got.hands.other.p).toEqual([p.walk.pose.p[0], expect.closeTo(1.05 - SHARE, 9), -0.35]);
      expect(Object.keys(d.hands()!).sort()).toEqual(['main', 'other']);
      expect(d.hands()!.main!.p[0]).toBe(p.turnAndLower.pose.p[0]);
      // The upper buttons: the main side's changes the turn, the other side's rests.
      d.read(frame(1.7, { [side]: { upper: true } }, side));
      expect([d.turn, d.presses()]).toEqual(['snap', { rest: 0, turn: 1 }]);
      d.read(frame(1.7, {}, side));
      d.read(frame(1.7, { [other]: { upper: true } }, side));
      expect([d.turn, d.presses()]).toEqual(['snap', { rest: 1, turn: 0 }]);
    });
  }

  it('the same frames give swapped ticks for the two sides: what one side\'s device does by a controller, the other side\'s does by the other controller', () => {
    const [r, l] = [new HeadsetDevice(whole('smooth')), new HeadsetDevice(whole('smooth'))];
    r.enter('right');
    l.enter('left');
    const t: Tracked = { head: at(0, 1.7, 0), hands: { right: controller(at(0.25, 1.1, -0.4), undefined, [1, 0], 1), left: controller(at(-0.25, 1.05, -0.35), undefined, [0, -1], 0) } };
    const [gr, gl] = [tick(r, t), tick(l, t)];
    expect(gr.hands.main).toEqual(gl.hands.other);
    expect(gr.hands.other).toEqual(gl.hands.main);
    expect([gr.grip.main, gr.grip.other]).toEqual([gl.grip.other, gl.grip.main]);
    // Right-handed: the right stick turns, the left walks forward. Left-handed: the left stick (pushed away) turns nothing, the right (pushed right) walks to the right.
    expect([gr.move, gr.turnDeg]).toEqual([{ forward: 1, right: 0, run: false }, expect.closeTo(0 - config.walk.turn.smoothDegreesPerSecond / HZ, 12)]);
    expect([gl.move, gl.turnDeg]).toEqual([{ forward: 0, right: 1, run: false }, 0]);
  });

  it('the side holds for the whole session and is read anew at the next entry, where what a button held before is gone', () => {
    const d = new HeadsetDevice(whole('snap'));
    d.enter('left');
    for (let i = 0; i < LIFT_TICKS + 40; i += 1) tick(d, frame(1.2, { left: { lower: true } }, 'left'));
    expect(d.mainSide).toBe('left');
    expect(d.raisedM).not.toBe(0);
    expect(d.lift.toM).toBeGreaterThan(0);
    d.read(frame(1.2, { right: { upper: true } }, 'left'));
    d.enter('right');
    expect([d.mainSide, d.raisedM, d.lift, d.presses()]).toEqual(['right', 0, { toM: null, nowM: 0, rests: false }, { rest: 0, turn: 0 }]);
  });
});

describe('the lift of a wearer whose head stands low (SS-10, point 8, a trial)', () => {
  it('the keys: read over 2 seconds of the walk\'s ticks, a margin of 0.15 m under walk.eyeHeightM', () => {
    expect([LIFT.seconds, LIFT.marginM, EYES, LIFT_TICKS]).toEqual([2, 0.15, 1.65, 120]);
    expect(liftFor(1.2, EYES, LIFT.marginM)).toBeCloseTo(0.45, 12);
    // The margin: lower by 0.15 m or less, no lift; by more, the lift to the walk's eyes.
    expect(liftFor(1.5, EYES, LIFT.marginM)).toBe(0);
    expect(liftFor(1.51, EYES, LIFT.marginM)).toBe(0);
    expect(liftFor(1.49, EYES, LIFT.marginM)).toBeCloseTo(0.16, 12);
    expect(liftFor(1.65, EYES, LIFT.marginM)).toBe(0);
    expect(liftFor(1.8, EYES, LIFT.marginM)).toBe(0);
    expect(liftFor(Number.NEGATIVE_INFINITY, EYES, LIFT.marginM)).toBe(0);
  });

  it('a first head of 1.20 m is lifted by 0.45 m: through the read nothing is lifted, then the lift comes a tick\'s share a tick, and the walk reads his eyes at 1.65 m after', () => {
    const d = new HeadsetDevice(whole());
    d.enter();
    for (let i = 1; i <= LIFT_TICKS; i += 1) {
      expect(tick(d, frame(1.2)).head.p[1], String(i)).toBe(1.2);
      expect(d.lift.toM, String(i)).toEqual(i < LIFT_TICKS ? null : expect.closeTo(0.45, 12));
    }
    expect(d.lift).toEqual({ toM: expect.closeTo(0.45, 12), nowM: 0, rests: false });
    const coming = Math.ceil(0.45 / SHARE);
    expect(coming).toBe(39);
    for (let i = 1; i <= coming; i += 1) {
      const got = tick(d, frame(1.2));
      const lifted = Math.min(0.45, i * SHARE);
      expect(got.head.p[1], String(i)).toBeCloseTo(1.2 + lifted, 9);
      expect(got.hands.main.p[1], String(i)).toBeCloseTo(MAIN_AT.p[1] + lifted, 9);
      expect(got.hands.other.p[1], String(i)).toBeCloseTo(OTHER_AT.p[1] + lifted, 9);
      expect(d.lift.rests, String(i)).toBe(i === coming);
    }
    for (let i = 0; i < 300; i += 1) expect(tick(d, frame(1.2)).head.p[1]).toBeCloseTo(EYES, 12);
    expect(d.raisedM).toBeCloseTo(0.45, 12);
    expect(d.head()!.p[1]).toBeCloseTo(EYES, 12);
    // He bends after: the walk reads the bend, under the lifted height.
    expect(tick(d, frame(1.0)).head.p[1]).toBeCloseTo(1.45, 12);
  });

  it('a head that starts bent at 1.30 m and stands to 1.65 m within the 2 seconds gets no lift: the GREATEST height is what counts', () => {
    const d = new HeadsetDevice(whole());
    d.enter();
    // Bent for the first second, standing up through half a second, standing for the rest.
    for (let i = 0; i < LIFT_TICKS; i += 1) tick(d, frame(i < 60 ? 1.3 : i < 90 ? 1.3 + ((i - 59) / 30) * 0.35 : 1.65));
    expect(d.lift).toEqual({ toM: 0, nowM: 0, rests: true });
    for (let i = 0; i < 200; i += 1) expect(tick(d, frame(1.65)).head).toEqual(at(0.1, 1.65, -0.05));
    // And one that stands only at the last tick of the read: still no lift.
    const late = new HeadsetDevice(whole());
    late.enter();
    for (let i = 0; i < LIFT_TICKS; i += 1) tick(late, frame(i < LIFT_TICKS - 1 ? 1.3 : 1.65));
    expect(late.lift.toM).toBe(0);
    // One that stands a tick after the read is lifted by what the read found.
    const after = new HeadsetDevice(whole());
    after.enter();
    for (let i = 0; i < LIFT_TICKS + 1; i += 1) tick(after, frame(i < LIFT_TICKS ? 1.3 : 1.65));
    expect(after.lift.toM).toBeCloseTo(0.35, 12);
  });

  it('a head of 1.80 m, of 1.65 m and of 1.50 m gets none, and every tick is the wearer\'s own, key for key', () => {
    for (const headM of [1.8, 1.65, 1.5]) {
      const [d, without] = [new HeadsetDevice(whole()), new HeadsetDevice(plain())];
      d.enter();
      for (let i = 0; i < LIFT_TICKS + 100; i += 1) {
        const t = frame(headM);
        d.read(t);
        without.read(t);
        expect(d.take(STILL), `${headM} ${i}`).toEqual(without.take(STILL));
      }
      expect(d.lift, String(headM)).toEqual({ toM: 0, nowM: 0, rests: true });
      expect(d.raisedM).toBe(0);
    }
  });

  it('the keys of the way back down: a higher head held through 1 second of the walk\'s ticks', () => {
    expect([LIFT.backSeconds, BACK_TICKS]).toEqual([1, 60]);
  });

  it('a start-again puts the lift into the start\'s own state, at once, and the read begins anew: a wearer low before it and tall after it is not lifted, and one low after it is lifted again after its 2 seconds (SS-19, point 2 (a))', () => {
    const d = readOver(1.2);
    for (let i = 0; i < 60; i += 1) tick(d, frame(1.2));
    expect(d.lift).toEqual({ toM: expect.closeTo(0.45, 12), nowM: expect.closeTo(0.45, 12), rests: true });
    expect(d.raisedM).toBeCloseTo(0.45, 12);
    // The walk is made anew: no lift, at once and not at the lift's speed, and nothing read.
    d.again();
    expect(d.lift).toEqual({ toM: null, nowM: 0, rests: false });
    expect(d.raisedM).toBe(0);
    expect(d.head()!.p[1], 'the head a line of words is laid by: his own').toBe(1.2);
    // He stands tall in the new walk: his head is his own at every tick, through the read and after it.
    for (let i = 1; i <= LIFT_TICKS + 200; i += 1) {
      expect(tick(d, frame(1.8)).head.p[1], String(i)).toBe(1.8);
      expect(d.lift, String(i)).toEqual(i < LIFT_TICKS ? { toM: null, nowM: 0, rests: false } : { toM: 0, nowM: 0, rests: true });
    }
    // Once more, and the new read finds him low: lifted again after its 2 seconds, a tick's share a tick, in the open.
    d.again();
    for (let i = 1; i <= LIFT_TICKS; i += 1) expect(tick(d, frame(1.2)).head.p[1], String(i)).toBe(1.2);
    expect(d.lift).toEqual({ toM: expect.closeTo(0.45, 12), nowM: 0, rests: false });
    expect(tick(d, frame(1.2)).head.p[1]).toBeCloseTo(1.2 + SHARE, 12);
    for (let i = 0; i < 60; i += 1) tick(d, frame(1.2));
    expect(d.lift).toEqual({ toM: expect.closeTo(0.45, 12), nowM: expect.closeTo(0.45, 12), rests: true });
    // The side of the main hand, the turn and the session stay as they are: a start-again is no new session.
    expect(d.mainSide).toBe(MAIN_HAND_SIDE);
    // Read as text: the page tells the device at the one place a walk is made anew, and enters a session nowhere else.
    expect(read('src/capture/headset.ts').match(/device\.enter\(/g)?.length).toBe(1);
    expect(read('src/capture/interface.ts')).not.toMatch(/headset!?\.enter\(/);
    expect(read('src/capture/interface.ts').match(/headset\.again\(\)/g)?.length).toBe(1);
    expect(read('src/capture/interface.ts')).toMatch(/run = new WorldRun\(seam!, withSeed, withPreset, config\.clock\.tickHz\);\n    grey!\.seed = withSeed;\n    walkMadeAnew\(\);/);
    expect(read('src/capture/interface.ts').match(/new WorldRun\(/g)?.length, 'a walk is made at one place of the page').toBe(1);
  });

  it('a start-again keeps what the button lowered the head by, but lays no head under the height the button lowers it to', () => {
    const d = readOver(1.2);
    for (let i = 0; i < 60; i += 1) tick(d, frame(1.2));
    // Lowered from the lifted height, 1.65 m, as far as it goes: to the desktop's lowered head.
    let got = STILL;
    for (let i = 0; i < 200; i += 1) got = tick(d, frame(1.2, { [MAIN_HAND_SIDE]: { lower: true } }));
    expect(got.head.p[1]).toBeCloseTo(LOWER.toHeadM, 9);
    d.again();
    got = tick(d, frame(1.2, { [MAIN_HAND_SIDE]: { lower: true } }));
    expect(got.head.p[1], 'no lift now: his own 1.20 m is lowered to the same height and no lower').toBeCloseTo(LOWER.toHeadM, 9);
    expect(d.raisedM).toBeCloseTo(LOWER.toHeadM - 1.2, 9);
  });

  it('within one walk the lift has a way back down: a wearer read low who then stands is not left above the height the lift first gave him, and the lift does not rise again when he sits (SS-19, point 2 (b))', () => {
    const d = readOver(1.2);
    for (let i = 0; i < 60; i += 1) tick(d, frame(1.2));
    expect(tick(d, frame(1.2)).head.p[1], 'the height the lift first gave him').toBeCloseTo(EYES, 12);
    // He stands: 1.45 m of his own. Through one tick short of the second the lift is whole, and the walk has his eyes above.
    for (let i = 1; i < BACK_TICKS; i += 1) {
      expect(tick(d, frame(1.45)).head.p[1], String(i)).toBeCloseTo(1.9, 12);
      expect(d.lift, String(i)).toEqual({ toM: expect.closeTo(0.45, 12), nowM: expect.closeTo(0.45, 12), rests: true });
    }
    // The tick that makes the second: the lift's size becomes what keeps that head at walk.eyeHeightM, 0.20 m; it has not moved yet.
    expect(tick(d, frame(1.45)).head.p[1]).toBeCloseTo(1.9, 12);
    expect(d.lift).toEqual({ toM: expect.closeTo(0.2, 12), nowM: expect.closeTo(0.45, 12), rests: false });
    // Down at the speed it came by, a tick's share a tick, to that size, and there it rests: his eyes at walk.eyeHeightM.
    const going = Math.ceil((0.45 - 0.2) / SHARE - 1e-9);
    expect(going).toBe(22);
    for (let i = 1; i <= going; i += 1) {
      const got = tick(d, frame(1.45));
      const lifted = Math.max(0.2, 0.45 - i * SHARE);
      expect(got.head.p[1], String(i)).toBeCloseTo(1.45 + lifted, 9);
      expect(got.hands.main.p[1], 'the hands go with the head').toBeCloseTo(MAIN_AT.p[1] + lifted, 9);
      expect(d.lift.rests, String(i)).toBe(i === going);
    }
    for (let i = 0; i < 300; i += 1) expect(tick(d, frame(1.45)).head.p[1]).toBeCloseTo(EYES, 12);
    // He sits again, for five seconds: the lift does not rise; his eyes are his own head and what is left of the lift.
    for (let i = 0; i < 300; i += 1) {
      expect(tick(d, frame(1.2)).head.p[1], String(i)).toBeCloseTo(1.4, 12);
      expect(d.lift, String(i)).toEqual({ toM: expect.closeTo(0.2, 12), nowM: expect.closeTo(0.2, 12), rests: true });
    }
    // He stands taller than the walk's eyes for a second: the lift goes down to none, and his eyes are his own from then on.
    for (let i = 0; i < BACK_TICKS; i += 1) tick(d, frame(1.8));
    expect(d.lift.toM).toBe(0);
    for (let i = 0; i < 60; i += 1) tick(d, frame(1.8));
    expect(d.lift).toEqual({ toM: 0, nowM: 0, rests: true });
    expect(tick(d, frame(1.8)).head.p[1]).toBe(1.8);
    // And it never comes again in this walk, however low he sits and for however long.
    for (let i = 0; i < 600; i += 1) expect(tick(d, frame(1.0)).head.p[1], String(i)).toBe(1.0);
    expect(d.lift).toEqual({ toM: 0, nowM: 0, rests: true });
    expect(d.raisedM).toBe(0);
  });

  it('the way back down counts a second without a break and sizes the lift for the LOWEST head of it; a head at the height it was read at, or under it, counts nothing', () => {
    // A dip back under within the second starts the count anew.
    const dips = readOver(1.2);
    for (let i = 0; i < 60; i += 1) tick(dips, frame(1.2));
    for (let i = 0; i < BACK_TICKS - 1; i += 1) tick(dips, frame(1.45));
    tick(dips, frame(1.2));
    for (let i = 0; i < BACK_TICKS - 1; i += 1) tick(dips, frame(1.45));
    expect(dips.lift, 'twice one tick short, a dip between').toEqual({ toM: expect.closeTo(0.45, 12), nowM: expect.closeTo(0.45, 12), rests: true });
    tick(dips, frame(1.45));
    expect(dips.lift.toM, 'the tick that makes the second').toBeCloseTo(0.2, 12);
    // The lowest head of the second is what the size is made for: he sways between 1.40 m and 1.50 m.
    const sways = readOver(1.2);
    for (let i = 0; i < 60; i += 1) tick(sways, frame(1.2));
    for (let i = 0; i < BACK_TICKS; i += 1) tick(sways, frame(i % 2 === 0 ? 1.5 : 1.4));
    expect(sways.lift.toM).toBeCloseTo(0.25, 12);
    // He sways on: a head at the lowest of that second counts nothing, so the size stands; the lift comes down to it and rests.
    for (let i = 0; i < 60; i += 1) tick(sways, frame(i % 2 === 0 ? 1.5 : 1.4));
    expect(sways.lift).toEqual({ toM: expect.closeTo(0.25, 12), nowM: expect.closeTo(0.25, 12), rests: true });
    expect(tick(sways, frame(1.4)).head.p[1], 'the lowest head of the second stands at walk.eyeHeightM').toBeCloseTo(EYES, 12);
    // A head at the height it was read at, or bent under it, for a minute: nothing is counted, the lift is whole.
    const still = readOver(1.2);
    for (let i = 0; i < 3600; i += 1) tick(still, frame(i % 3 === 0 ? 1.2 : 1.0));
    expect(still.lift).toEqual({ toM: expect.closeTo(0.45, 12), nowM: expect.closeTo(0.45, 12), rests: true });
    // What is not decided here, for a headset: a small shift upward held for a second wears the lift down by that much.
    const shifts = readOver(1.2);
    for (let i = 0; i < 60; i += 1) tick(shifts, frame(1.2));
    for (let i = 0; i < BACK_TICKS; i += 1) tick(shifts, frame(1.22));
    expect(shifts.lift.toM).toBeCloseTo(0.43, 12);
    // A wearer nobody lifted has nothing to come down: every head is his own.
    const tall = readOver(1.65);
    for (let i = 0; i < 200; i += 1) expect(tick(tall, frame(1.9)).head.p[1]).toBe(1.9);
    expect(tall.lift).toEqual({ toM: 0, nowM: 0, rests: true });
  });

  it('only a new session, or a walk made anew, reads again: while a walk runs no later head makes the lift larger', () => {
    const d = readOver(1.2);
    for (let i = 0; i < 60; i += 1) tick(d, frame(1.2));
    for (const headM of [0.8, 1.2, 1.0]) {
      for (let i = 0; i < 200; i += 1) tick(d, frame(headM));
      expect(d.lift.nowM, String(headM)).toBeCloseTo(0.45, 12);
    }
    d.enter();
    expect(d.lift).toEqual({ toM: null, nowM: 0, rests: false });
  });

  it('the read counts the ticks the walk runs: frames that make no tick (a walk that rests) read nothing', () => {
    const d = new HeadsetDevice(whole());
    d.enter();
    for (let i = 0; i < LIFT_TICKS - 1; i += 1) tick(d, frame(1.2));
    for (let i = 0; i < 500; i += 1) d.read(frame(1.9));
    expect(d.lift.toM).toBeNull();
    tick(d, frame(1.2));
    expect(d.lift.toM).toBeCloseTo(0.45, 12);
  });

  it('the button lowers a lifted head from the lifted height, down to the desktop\'s lowered head and no lower', () => {
    const d = readOver(1.2);
    for (let i = 0; i < 60; i += 1) tick(d, frame(1.2));
    let got = tick(d, frame(1.2, { [MAIN_HAND_SIDE]: { lower: true } }));
    expect(got.head.p[1]).toBeCloseTo(EYES - SHARE, 9);
    for (let i = 0; i < 200; i += 1) got = tick(d, frame(1.2, { [MAIN_HAND_SIDE]: { lower: true } }));
    expect(got.head.p[1]).toBeCloseTo(LOWER.toHeadM, 9);
    expect(d.raisedM).toBeCloseTo(LOWER.toHeadM - 1.2, 9);
    // The line's height reads the lifted head, the lowering not counted.
    expect(d.head()!.p[1]).toBeCloseTo(EYES, 12);
  });
});

describe('a head as a device has it, laid into the world on the walk\'s rig (src/core/ending-session.ts, poseOnRig)', () => {
  it('on a still rig it is the pose itself; on a rig turned and moved, its place is onRig\'s and its turn the rig\'s and then its own', () => {
    const head: Pose = { p: [0.1, 1.6, -0.2], q: [0, 0.3826834323650898, 0, 0.9238795325112867] };
    const still = poseOnRig({ p: [0, 0, 0], yawDeg: 0 }, head);
    expect(still.p).toEqual(head.p);
    for (let i = 0; i < 4; i += 1) expect(still.q[i]).toBeCloseTo(head.q[i], 12);
    const rig = { p: [3, 0.5, -7] as [number, number, number], yawDeg: 90 };
    const on = poseOnRig(rig, head);
    expect(on.p).toEqual(onRig(rig, head.p));
    // 45 degrees of its own on a rig turned 90: 135 about the upright.
    const half = (135 * Math.PI) / 360;
    expect(on.q[1]).toBeCloseTo(Math.sin(half), 12);
    expect(on.q[3]).toBeCloseTo(Math.cos(half), 12);
    expect(on.q[0]).toBeCloseTo(0, 12);
    expect(on.q[2]).toBeCloseTo(0, 12);
  });
});

describe('where the page reads the buttons (src/capture/interface.ts, read as text)', () => {
  const page = read('src/capture/interface.ts');

  it('hands the device the lowering and the lift from the config\'s keys', () => {
    expect(page).toContain('lower: { mps: config.engine.headsetLowerMps, toHeadM: config.engine.desktopLoweredHeadM },');
    expect(page).toContain('lift: { seconds: config.engine.headsetLiftSeconds, marginM: config.engine.headsetLiftMarginM, eyeHeightM: config.walk.eyeHeightM, mps: config.engine.headsetLowerMps, backSeconds: config.engine.headsetLiftBackSeconds },');
  });

  it('reads the presses at each frame of the session before its ticks, and lays a button\'s line after them, before the picture', () => {
    const body = page.slice(page.indexOf('const sessionFrame = (elapsedSeconds: number): void => {'));
    const order = ['buttonsOfFrame();', 'if (visitorMode) clock.follow(elapsedSeconds);', 'saysOfFrame();', 'showWorld();'].map((row) => body.indexOf(row));
    expect(order.every((at) => at > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it('stands a session\'s eyes on a rig moved by what the device raised: what the wearer sees is what the walk reads', () => {
    expect(page).toContain('raisedOfSession = () => (session !== null && headset && headset.touched && !handed.loaded ? headset.raisedM : 0);');
    expect(page).toContain('p: [taken.rig.p[0], taken.rig.p[1] + raisedM, taken.rig.p[2]]');
  });

  it('one line stands at a time: the end\'s, else a button\'s, else the line of the next owed act where the tick laid it before the head', () => {
    expect(page).toContain('const said = ended ?? says ?? (hinted && sessionHintAt ? { ...hinted, at: sessionHintAt } : hinted);');
  });

  it('enters a session with the side of the main hand, and at its end lets a held walk go', () => {
    expect(page).toContain('() => { session = null; sessionLeft(); }, mainSideAsked());');
    expect(page).toContain('if (pause.held && pause.press(PAUSE_KEY, clock, desktop) === null) o.tell?.(null);');
  });
});

import { enterSession, type SessionManagerLike } from '../../src/capture/headset.ts';

describe('the session loop while the viewer pose is missing', () => {
  it('skips untracked frames and starts elapsed time afresh without requiring controllers', async () => {
    const before = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
    let finish: () => void;
    const session = {
      addEventListener(_kind: 'end', listener: () => void) { finish = listener; },
      async end() { finish(); },
    };
    const manager: SessionManagerLike & { loop: ((ms: number, f: FrameLike) => void) | null } = {
      enabled: true, loop: null,
      setReferenceSpaceType() {},
      async setSession(value) { expect(value).toBe(session); },
      getReferenceSpace: () => 'floor',
      setAnimationLoop(each) { this.loop = each; },
    };
    class CountingDevice extends HeadsetDevice {
      pulls = 0;
      override pull(values: Partial<Record<Side, number>>): void {
        this.pulls++;
        super.pull(values);
      }
    }
    const device = new CountingDevice(plain('smooth'));
    const held = webFrame({ left: [0], right: [0] });
    const moving: FrameLike = {
      ...held,
      session: { inputSources: Array.from(held.session.inputSources, source => ({
        ...source,
        [PAD_OF_SOURCE]: {
          buttons: source[PAD_OF_SOURCE]!.buttons,
          axes: source.handedness === MAIN_HAND_SIDE ? [0, 0, 1, 0] : [0, 0, 0, -1],
        },
      })) },
    };
    const absent: FrameLike = {
      getViewerPose: () => null,
      getPose() { throw new Error('A hand was read without a viewer.'); },
      get session(): never { throw new Error('Inputs were read without a viewer.'); },
    };
    const elapsed: number[] = [];
    const ticks: TickInputs[] = [];
    let ended = 0;
    try {
      Object.defineProperty(globalThis, 'navigator', {
        configurable: true, value: { xr: { requestSession: async () => session } },
      });
      const entered = await enterSession(device, manager, seconds => {
        elapsed.push(seconds);
        for (let i = 0; i < Math.round(seconds * HZ); i++) ticks.push(device.take(STILL));
      }, () => { ended++; });
      const send = manager.loop!;
      send(0, absent);
      send(100, absent);
      expect([device.frames, device.pulls, elapsed.length]).toEqual([0, 0, 0]);
      send(200, moving);
      send(300, moving);
      expect(elapsed).toEqual([0, 0.1]);
      expect(device.bothTriggersDown()).toBe(true);
      expect(ticks[0].move.forward).toBeGreaterThan(0);
      expect(ticks[0].turnDeg).toBeLessThan(0);
      const count = ticks.length;
      send(400, absent);
      send(1300, absent);
      expect([device.frames, device.pulls, elapsed.length]).toEqual([2, 2, 2]);
      expect(ticks).toHaveLength(count);
      expect(device.bothTriggersDown()).toBe(true);

      const headOnly = { ...held, session: { inputSources: [] } };
      send(1400, headOnly);
      expect(elapsed).toEqual([0, 0.1, 0]);
      expect(ticks).toHaveLength(count);
      expect(device.bothTriggersDown()).toBe(false);
      send(1500, headOnly);
      expect(ticks).toHaveLength(count * 2);
      expect(ticks[count].move.forward).toBe(0);
      expect(ticks[count].turnDeg).toBe(0);
      send(1550, held);
      expect(elapsed).toEqual([0, 0.1, 0, 0.1, 0.05]);
      expect(device.bothTriggersDown()).toBe(true);
      await entered.leave();
      expect(manager.loop).toBeNull();
      expect(device.bothTriggersDown()).toBe(false);
      send(1600, moving);
      expect([ended, device.frames, device.pulls, elapsed.length]).toEqual([1, 5, 6, 5]);
    } finally {
      if (before) Object.defineProperty(globalThis, 'navigator', before);
      else delete (globalThis as { navigator?: unknown }).navigator;
    }
  });
});

describe('controller gaps are neither button releases nor centered sticks', () => {
  for (const main of ['left', 'right'] as const) {
    for (const side of ['left', 'right'] as const) {
      for (const gap of ['missing', 'bare'] as const) {
        it(`requires an observed release on the ${side} after a ${gap} frame, main ${main}, without ticks`, () => {
          const d = new HeadsetDevice(plain('snap'));
          d.enter(main);
          const peer = side === 'left' ? 'right' : 'left';
          const sample = (button: 'up' | 'down' | 'gap', peerDown = false) => {
            const f = webFrame({ [side]: button === 'down' ? [5] : [], [peer]: peerDown ? [5] : [] });
            if (button === 'gap') {
              const sources = Array.from(f.session.inputSources);
              f.session.inputSources = gap === 'missing'
                ? sources.filter(s => s.handedness !== side)
                : sources.map(s => s.handedness === side ? { ...s, hand: {} } : s);
            }
            d.read(readTracked(f, 'floor')!);
          };
          const none = { rest: 0, turn: 0 };
          const one = (which: Side) => which === main ? { rest: 0, turn: 1 } : { rest: 1, turn: 0 };
          sample('gap');
          sample('down');
          expect(d.presses()).toEqual(none);
          sample('up');
          sample('down');
          expect(d.presses()).toEqual(one(side));
          sample('gap', true);
          sample('gap', true);
          expect(d.presses()).toEqual(one(peer));
          sample('down');
          sample('down');
          expect(d.presses()).toEqual(none);
          // Even a previously observed up is no longer current after a gap.
          sample('up');
          sample('gap');
          sample('down');
          expect(d.presses()).toEqual(none);
          sample('up');
          sample('down');
          expect(d.presses()).toEqual(one(side));
          expect(d.turn).toBe(side === main ? 'snap' : 'smooth');
        });
      }
    }

    it(`re-arms a spent snap only with a sampled center on the ${main} controller`, () => {
      const n = plain('snap');
      const d = new HeadsetDevice(n);
      d.enter(main);
      const turn = (hand?: TrackedHand) => {
        const t = frame(EYES, {}, main);
        if (hand) t.hands[main] = hand;
        else delete t.hands[main];
        return tick(d, t).turnDeg;
      };
      const stick = (x: number) => controller(MAIN_AT, undefined, [x, 0]);
      expect(turn(stick(1))).toBe(-n.snapDegrees);
      expect(turn()).toBe(0);
      expect(turn(stick(1))).toBe(0);
      expect(turn({ ...stick(0), stick: null })).toBe(0);
      expect(turn(stick(-1))).toBe(0);
      expect(turn({ pose: MAIN_AT, kind: 'hand', closed01: 0, stick: null })).toBe(0);
      expect(turn(stick(1))).toBe(0);
      expect(turn(stick(-1))).toBe(0);
      expect(turn(stick(n.stickDeadZone01 / 2))).toBe(0);
      expect(turn(stick(-1))).toBe(n.snapDegrees);
      expect(turn(stick(-1))).toBe(0);
      d.setTurn('snap');
      expect(turn(stick(1))).toBe(-n.snapDegrees);
      d.enter(main);
      expect(turn(stick(1))).toBe(-n.snapDegrees);
    });
  }
});

describe('a live squeeze without a grip pose', () => {
  // Keep the same source objects across frames. The pad can still be read without a located pose.
  const rig = (main: Side, numbers = plain('snap')) => {
    const device = new HeadsetDevice(numbers);
    device.enter(main);
    const f = webFrame({ left: [1], right: [1] });
    const sources = Array.from(f.session.inputSources);
    const source = (side: Side) => sources.find(s => s.handedness === side)!;
    const button = (side: Side, i: number) => source(side)[PAD_OF_SOURCE]!.buttons[i];
    const missing = new Set<unknown>();
    const locate = f.getPose;
    f.getPose = (space, base) => missing.has(space) ? null : locate(space, base);
    const sample = () => readTracked(f, 'floor')!;
    const take = () => tick(device, sample());
    return { device, f, sources, source, button, missing, sample, take };
  };

  for (const main of ['left', 'right'] as const) {
    const other = sidesFor(main).other;
    it(`keeps both grips but no sticks, button edges or visible hands, main ${main}`, () => {
      const { device, source, button, missing, sample, take } = rig(main);
      for (const side of [main, other]) {
        const pad = source(side)[PAD_OF_SOURCE]!;
        source(side)[PAD_OF_SOURCE] = { ...pad, axes: [0, 0, 1, -1] };
      }
      const first = take();
      expect(first.grip).toEqual({ main: true, other: true });
      expect(first.turnDeg).toBe(-plain().snapDegrees);
      expect(first.move.forward).toBe(1);
      missing.add(main);
      button(main, 5).pressed = true;
      const one = take();
      expect(one.hands).toEqual(first.hands);
      expect(one.grip).toEqual(first.grip);
      expect(one.move).toEqual(first.move);
      expect(one.turnDeg).toBe(0);
      expect(device.hands()).toEqual({ other: first.hands.other });
      missing.add(other);
      button(other, 5).pressed = true;
      const gap = sample();
      expect(gap).toStrictEqual({ head: first.head, hands: {} });
      expect(Reflect.ownKeys(gap)).toEqual(['head', 'hands']);
      device.read(gap);
      for (const input of [device.take(STILL), device.take(STILL), take()]) {
        expect(input).toEqual({ ...first, move: STILL.move, turnDeg: 0 });
        expect(device.hands()).toEqual({});
      }
      missing.clear();
      const back = take();
      expect(back.turnDeg).toBe(0);
      expect(back.move).toEqual(first.move);
      expect(device.presses()).toEqual({ rest: 0, turn: 0 });
      expect(device.turn).toBe('snap');
    });

    it(`requires a located tick, not a read, and remembers only its pose, main ${main}`, () => {
      const { device, f, sample, missing, take, button } = rig(main);
      device.read(sample());
      missing.add(main);
      expect(take().grip.main).toBe(false);
      missing.clear();
      const first = take();
      const locate = f.getPose;
      f.getPose = (space, base) => {
        const pose = locate(space, base);
        if (pose && space === main) pose.transform.position.x += 1;
        return pose;
      };
      device.read(sample());
      missing.add(main);
      expect(take().hands.main).toEqual(first.hands.main);
      missing.clear();
      const moved = take();
      expect(moved.hands.main).not.toEqual(first.hands.main);
      missing.add(main);
      expect(take().hands.main).toEqual(moved.hands.main);
      button(main, 1).value = 0;
      expect(take().grip).toEqual({ main: false, other: true });
      button(main, 1).value = 1;
      expect(take().grip.main).toBe(false);
      missing.clear();
      expect(take().grip.main).toBe(true);
      device.read({ head: first.head, hands: {} });
      expect(device.take(STILL).grip).toEqual(STILL.grip);
      missing.add(main);
      expect(take().grip.main).toBe(false);
    });

    for (const loss of ['release', 'removed', 'replacement', 'space', 'bare', 'pad', 'side'] as const) {
      it(`forgets a ${loss} between ticks even if the original returns squeezed, main ${main}`, () => {
        const { device, f, sources, source, button, missing, sample, take } = rig(main);
        expect(take().grip.main).toBe(true);
        missing.add(main);
        const s = source(main);
        const saved = { ...s };
        if (loss === 'release') button(main, 1).value = 0;
        if (loss === 'removed') f.session.inputSources = [source(other)];
        if (loss === 'replacement') f.session.inputSources = [{ ...s }, source(other)];
        if (loss === 'space') { s.gripSpace = {}; missing.add(s.gripSpace); }
        if (loss === 'bare') s.hand = {};
        if (loss === 'pad') s[PAD_OF_SOURCE] = null;
        if (loss === 'side') s.handedness = 'none';
        device.read(sample());
        f.session.inputSources = sources;
        Object.assign(s, saved);
        delete s.hand;
        button(main, 1).value = 1;
        const next = take();
        expect(next.grip).toEqual({ main: false, other: true });
        expect(next.hands.main).toEqual(STILL.hands.main);
      });
    }

    it(`uses the configured threshold and clears both grips on enter and again, main ${main}`, () => {
      const n = { ...plain(), gripClosed01: 0.8 };
      const { device, button, missing, take } = rig(main, n);
      for (const reset of [() => device.enter(main), () => device.again()]) {
        missing.clear();
        expect(take().grip.main).toBe(true);
        missing.add(main);
        missing.add(other);
        button(main, 1).value = n.gripClosed01;
        expect(take().grip.main).toBe(true);
        button(main, 1).value = n.gripClosed01 - 0.1;
        expect(take().grip).toEqual({ main: false, other: true });
        button(main, 1).value = 1;
        expect(take().grip.main).toBe(false);
        reset();
        expect(device.take(STILL).grip).toEqual(STILL.grip);
        expect(take().grip).toEqual(STILL.grip);
      }
    });

    it(`lays the missing ${other} grip at the current lift and lowering, without drift`, () => {
      const { device, f, missing, button, take } = rig(main, whole());
      const low = EYES - LIFT.marginM - 0.2;
      f.getViewerPose = () => ({ transform: { position: { x: 0, y: low, z: 0 }, orientation: { x: 0, y: 0, z: 0, w: 1 } } });
      for (let i = 1; i < LIFT_TICKS; i++) take();
      const raw = take().hands.other;
      missing.add(other);
      for (let i = 0; i < 3; i++) {
        const held = take();
        expect(device.raisedM).toBeGreaterThan(0);
        expect(held.hands.other.p[1]).toBeCloseTo(raw.p[1] + device.raisedM, 9);
      }
      missing.clear();
      device.again();
      f.getViewerPose = webFrame({}).getViewerPose;
      button(main, 4).pressed = true;
      const down = take();
      missing.add(other);
      const lower = take();
      expect(lower.hands.other.p[1]).toBeCloseTo(down.hands.other.p[1] - SHARE, 9);
      expect(lower.grip.other).toBe(true);
      expect(device.hands()?.other).toBeUndefined();
    });
  }
});

describe('session entry and teardown', () => {
  type Loop = Parameters<SessionManagerLike['setAnimationLoop']>[0];
  const makeSession = () => ({
    finish: () => {},
    ends: 0,
    addEventListener(_kind: 'end', listener: () => void) { this.finish = listener; },
    async end() { this.ends++; this.finish(); },
  });
  const held = webFrame({ left: [0], right: [0] });
  const fixture = () => {
    const device = new HeadsetDevice(plain());
    const times: number[] = [];
    const state = { session: makeSession(), ended: 0, bindings: 0, clears: 0, loop: null as Loop };
    const manager: SessionManagerLike = {
      enabled: true,
      setReferenceSpaceType() {},
      async setSession() { state.bindings++; },
      getReferenceSpace: () => 'floor',
      setAnimationLoop(loop) { state.loop = loop; if (!loop) state.clears++; },
    };
    const enter = (side: Side) => enterSession(device, manager, seconds => times.push(seconds), () => { state.ended++; }, side);
    return { device, times, state, manager, enter };
  };
  const withXR = async (requestSession: (() => Promise<ReturnType<typeof makeSession>>) | undefined, run: () => Promise<void>) => {
    const before = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
    try {
      Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { xr: requestSession && { requestSession } } });
      await run();
    } finally {
      if (before) Object.defineProperty(globalThis, 'navigator', before);
      else delete (globalThis as { navigator?: unknown }).navigator;
    }
  };

  for (const main of ['left', 'right'] as const) {
    it('needs a fresh release on each upper button after losing the viewer, main ' + main, async () => {
      const { device, state, times, enter } = fixture();
      await withXR(async () => state.session, async () => {
        const visit = await enter(main);
        const send = state.loop!;
        device.setTurn('snap');
        const other = sidesFor(main).other;
        const f = webFrame({});
        const sources = Array.from(f.session.inputSources);
        const upper = (side: Side, pressed: boolean) => {
          const pad = sources.find(s => s.handedness === side)![PAD_OF_SOURCE]!;
          Object.assign(pad.buttons[5], { pressed, value: pressed ? 1 : 0 });
        };
        const gap: FrameLike = {
          getViewerPose: () => null,
          getPose(): never { throw new Error('Hand read without a viewer'); },
          get session(): never { throw new Error('Buttons read without a viewer'); },
        };
        const none = { rest: 0, turn: 0 };
        send(0, f); // Both buttons are up. Neither observation survives the gap.
        send(5, gap);
        send(500, gap);
        upper(main, true);
        upper(other, true);
        send(505, f);
        expect([times, device.frames]).toEqual([[0, 0], 2]);
        expect([device.presses(), device.turn]).toEqual([none, 'snap']);
        send(506, f);
        expect(device.presses()).toEqual(none);

        // The triggers stay up throughout. Each button re-arms independently, without a tick.
        upper(other, false);
        send(507, f);
        upper(other, true);
        send(508, f);
        send(509, f);
        expect([device.presses(), device.turn]).toEqual([{ rest: 1, turn: 0 }, 'snap']);
        upper(main, false);
        send(510, f);
        upper(main, true);
        send(511, f);
        send(512, f);
        expect([device.presses(), device.turn]).toEqual([{ rest: 0, turn: 1 }, 'smooth']);

        // A release visible on the very first frame back is enough.
        send(513, gap);
        upper(main, false);
        upper(other, false);
        send(514, f);
        expect([device.presses(), device.turn]).toEqual([none, 'smooth']);
        upper(main, true);
        upper(other, true);
        send(515, f);
        expect([device.presses(), device.turn]).toEqual([{ rest: 1, turn: 1 }, 'snap']);
        await visit.leave();
      });
    });
  }

  it('does not center a spent snap or drop a continuing squeeze when the viewer goes missing', async () => {
    const { device, state, enter } = fixture();
    await withXR(async () => state.session, async () => {
      const visit = await enter('right');
      const send = state.loop!;
      device.setTurn('snap');
      const f = webFrame({ right: [1] });
      const source = Array.from(f.session.inputSources).find(s => s.handedness === 'right')!;
      const axes = [0, 0, 1, 0];
      source[PAD_OF_SOURCE] = { ...source[PAD_OF_SOURCE]!, axes };
      send(0, f);
      const first = device.take(STILL);
      expect([first.grip.main, first.turnDeg]).toEqual([true, -plain().snapDegrees]);
      send(20, { ...f, getViewerPose: () => null });
      send(1400, { ...f, getPose: () => null });
      expect(device.hands()).toEqual({});
      const kept = device.take(STILL);
      expect([kept.grip.main, kept.hands.main]).toEqual([true, first.hands.main]);
      send(1420, f);
      expect(device.take(STILL).turnDeg).toBe(0);
      axes[2] = 0;
      send(1440, f);
      expect(device.take(STILL).turnDeg).toBe(0);
      axes[2] = 1;
      send(1460, f);
      expect(device.take(STILL).turnDeg).toBe(-plain().snapDegrees);
      await visit.leave();
    });
  });

  for (const where of ['floor', 'pose', 'device', 'triggers', 'draw'] as const) {
    it(`notifies the page on a failed ${where} read or draw without replacing the frame error`, async () => {
      const { device, manager, state, times } = fixture();
      const fault = Object.freeze({ where });
      let fail = false;
      let notices = 0;
      const pull = device.pull.bind(device);
      device.pull = values => {
        if (fail && where === 'triggers') throw fault;
        pull(values);
      };
      let visit!: Awaited<ReturnType<typeof enterSession>>;
      await withXR(async () => state.session, async () => {
        visit = await enterSession(device, manager, seconds => {
          if (fail && where === 'draw') throw fault;
          times.push(seconds);
        }, () => { state.ended++; }, MAIN_HAND_SIDE, () => {
          notices++;
          throw new Error('Secondary error during cleanup.');
        });
      });

      const send = state.loop!;
      send(50, held);
      send(150, held);
      expect([times, notices]).toEqual([[0, 0.1], 0]);
      const raise = (): never => { throw fault; };
      fail = true;
      if (where === 'floor') manager.getReferenceSpace = raise;
      if (where === 'device') device.read = raise;
      let caught: unknown;
      try { send(250, where === 'pose' ? { ...held, getViewerPose: raise } : held); }
      catch (error) { caught = error; }
      expect(caught).toBe(fault);
      expect([notices, times, state.ended, state.clears]).toEqual([1, [0, 0.1], 0, 0]);
      fail = false;
      await visit.leave();
      send(350, { ...held, getViewerPose: raise });
      expect([notices, state.ended, state.clears, state.session.ends]).toEqual([1, 1, 1, 1]);
    });
  }

  it('does not retire upcoming scenery on refusal, a tracking gap, recovery or normal exit', async () => {
    const { device, manager, state, times } = fixture();
    let notices = 0;
    const start = () => enterSession(device, manager, seconds => times.push(seconds),
      () => { state.ended++; }, MAIN_HAND_SIDE, () => { notices++; });
    const denied = new Error('No session.');
    await withXR(async () => { throw denied; }, async () => {
      await expect(start()).rejects.toBe(denied);
    });
    await withXR(async () => state.session, async () => {
      const visit = await start();
      const send = state.loop!;
      send(0, held);
      send(150, { ...held, getViewerPose: () => null });
      send(2000, held);
      send(2100, held);
      await visit.leave();
      send(2200, held);
    });
    expect([times, notices, state.ended, state.clears]).toEqual([[0, 0, 0.1], 0, 1, 1]);
  });

  it('does not notify for a frame whose session already ended inside the draw', async () => {
    const { device, manager, state } = fixture();
    let notices = 0;
    await withXR(async () => state.session, async () => {
      const visit = await enterSession(device, manager, () => {
        state.session.finish();
        throw new Error('Old frame.');
      }, () => { state.ended++; }, MAIN_HAND_SIDE, () => { notices++; });
      expect(() => state.loop!(0, held)).toThrow('Old frame.');
      await visit.leave();
    });
    expect([notices, state.ended, state.clears, state.session.ends]).toEqual([0, 1, 1, 0]);
  });

  it('connects the frame error to the same queue as the flat draw', () => {
    const page = read('src/capture/interface.ts');
    expect(page).toContain('frame, ended, side, () => grey?.stopAhead(), displayLife.signal);');
  });

  describe('a terminal flat drawing fault retires headset entry', () => {
    it('cancels entry only at the permanent draw stop, not a temporary picture loss', () => {
      const page = read('src/capture/interface.ts');
      expect(page.match(/\bdisplayLife\.abort\(\);/g)).toHaveLength(1);
      expect(page).toMatch(/stop\(\);\s*displayLife\.abort\(\);\s*stoppedBy = faultOf\(e, tickNow\(\)\);/);
    });

    const gate = () => {
      let release!: () => void;
      const waiting = new Promise<void>(resolve => { release = resolve; });
      return { waiting, release };
    };

    const visit = () => {
      const { state, manager, device, times } = fixture();
      const displayLife = new AbortController();
      const changes: boolean[] = [];
      const frames: NonNullable<Loop>[] = [];
      const install = manager.setAnimationLoop;
      manager.setAnimationLoop = loop => {
        if (loop) frames.push(loop);
        install(loop);
      };
      const door = headsetDoor(
        (frame, ended, side) => enterSession(device, manager, frame, () => {
          state.ended++;
          ended();
        }, side, undefined, displayLife.signal),
        elapsed => times.push(elapsed), () => 'right', active => changes.push(active),
      );
      return { state, manager, device, times, displayLife, changes, frames, door };
    };

    it('does not request a session on an already stopped display', async () => {
      const { state, displayLife, changes, door } = visit();
      let asks = 0;
      displayLife.abort();
      await withXR(async () => { asks++; return state.session; }, async () => {
        await expect(door.enter()).rejects.toThrow(/stopped drawing/i);
        expect([asks, state.bindings, state.loop, changes]).toEqual([0, 0, null, []]);
      });
    });

    for (const stage of ['request', 'binding'] as const) {
      it('retires a pending ' + stage + ' without waiting for the renderer or native end', async () => {
        const { state, manager, device, times, displayLife, changes, frames, door } = visit();
        const grant = gate(), binding = gate(), bound = gate(), ending = gate(), acknowledged = gate();
        const session = state.session;
        let asks = 0;
        session.end = async () => {
          session.ends++;
          ending.release();
          await acknowledged.waiting;
          session.finish();
        };
        manager.setSession = () => {
          state.bindings++;
          binding.release();
          return bound.waiting;
        };
        await withXR(async () => {
          asks++;
          await grant.waiting;
          return session;
        }, async () => {
          const entry = door.enter();
          expect(asks).toBe(1);
          if (stage === 'binding') {
            grant.release();
            await binding.waiting;
          }
          displayLife.abort();
          // Neither the pending grant nor a stalled bind or end can settle this assertion.
          await expect(entry).rejects.toThrow(/stopped drawing/i);
          if (stage === 'request') {
            expect(session.ends).toBe(0);
            grant.release();
          }
          await ending.waiting;
          expect([state.bindings, session.ends, changes]).toEqual([stage === 'binding' ? 1 : 0, 1, []]);
          bound.release();
          acknowledged.release();
          await acknowledged.waiting;
          session.finish();
          expect(await door.leave()).toEqual({ inSession: false });
          for (const callback of frames) callback(100, held);
          expect([frames.length, state.loop, state.ended, session.ends]).toEqual([0, null, 0, 1]);
          expect([device.frames, device.bothTriggersDown(), times, changes]).toEqual([0, false, [], []]);
        });
      });
    }

    it('disarms the loop if drawing stops during installation', async () => {
      const { state, manager, device, displayLife, frames, times, changes, door } = visit();
      const install = manager.setAnimationLoop;
      manager.setAnimationLoop = loop => {
        install(loop);
        if (loop) displayLife.abort();
      };
      await withXR(async () => state.session, async () => {
        await expect(door.enter()).rejects.toThrow(/stopped drawing/i);
        expect(frames).toHaveLength(1);
        frames[0](100, held);
        expect([state.bindings, state.clears, state.loop]).toEqual([1, 1, null]);
        expect([state.session.ends, state.ended, device.frames, times, changes]).toEqual([1, 0, 0, [], []]);
      });
    });

    it('publishes a live visit and its genuine exit once and ignores its retired callback', async () => {
      const { state, times, changes, door, displayLife } = visit();
      await withXR(async () => state.session, async () => {
        await expect(door.enter()).resolves.toMatchObject({ inSession: true });
        expect(changes).toEqual([true]);
        const send = state.loop!;
        send(100, held);
        send(120, held);
        expect(await door.leave()).toEqual({ inSession: false });
        displayLife.abort();
        send(140, held);
        expect(times).toEqual([0, 0.02]);
        expect(changes).toEqual([true, false]);
        expect([state.bindings, state.session.ends, state.ended, state.loop]).toEqual([1, 1, 1, null]);
      });
    });
  });

  type RestartInput = FrameLike['session']['inputSources'] extends Iterable<infer Input> ? Input : never;
  const atThreshold = plain().gripClosed01;
  const pad = (handedness: string, value = atThreshold) => ({
    handedness, gripSpace: handedness, [PAD_OF_SOURCE]: { buttons: [{ value }], axes: [] },
  });
  const holdTicks = ticksOfSeconds(config.engine.headsetAgainHoldSeconds, HZ);
  // Deliver actual session callbacks independently of the ending ticks. Between
  // two ticks there may be no report, one report or several.
  const tryHold = async (main: Side, run: (
    send: (...sources: RestartInput[]) => void, ticks: (count: number) => number[], device: HeadsetDevice,
    report: (frame: FrameLike) => void,
  ) => void) => {
    const { state, device, enter } = fixture();
    await withXR(async () => state.session, async () => {
      const session = await enter(main);
      try {
        const ending = new SessionEnding(holdTicks);
        expect(holdTicks).toBe(120);
        expect(atThreshold).toBe(0.5);
        let ms = 0;
        const report = (frame: FrameLike) => state.loop!(ms += 5, frame);
        const send = (...inputSources: RestartInput[]) => report({ ...held, session: { inputSources } });
        const ticks = (count: number) => {
          const starts: number[] = [];
          for (let i = 1; i <= count; ++i) {
            if (device.takeTriggerBreak()) ending.after(true, false);
            if (ending.after(true, device.bothTriggersDown()).again) starts.push(i);
          }
          return starts;
        };
        run(send, ticks, device, report);
      } finally {
        await session.leave();
      }
    });
  };

  for (const sample of ['snapshot', 'numeric pair'] as const) {
    it('does not infer a controller change from a fresh ' + sample + ' at every tick', () => {
      const device = new HeadsetDevice(plain());
      device.enter();
      const ending = new SessionEnding(holdTicks);
      for (let t = 1; t <= holdTicks; ++t) {
        const pair = sample === 'snapshot'
          ? readTriggers(webFrame({ left: [0], right: [0] }))
          : { left: atThreshold, right: atThreshold };
        device.pull(pair);
        expect(device.bothTriggersDown()).toBe(true);
        expect(device.takeTriggerBreak()).toBe(false);
        expect(ending.after(true, device.bothTriggersDown()).again).toBe(t === holdTicks);
      }
    });
  }

  for (const side of ['left', 'right'] as const) {
    const peer = side === 'left' ? 'right' : 'left';
    it('uses the least reported pull on the ' + side + ' without counting a pinch or an unassigned input', () => {
      const a = pad(side, 1), b = pad(side, 0.25);
      const extras = [{ ...pad(side, 0), hand: {} }, pad('none', 0), { handedness: side, [PAD_OF_SOURCE]: null }];
      const readPair = (...inputSources: RestartInput[]) => readTriggers({ session: { inputSources } });
      expect(readPair(...extras)).toEqual({});
      expect(readPair(a, ...extras, b)).toEqual({ [side]: 0.25 });
      expect(readPair(b, ...extras, a)).toEqual({ [side]: 0.25 });
      for (const bad of [pad(side, NaN), pad(side, Infinity), { handedness: side, [PAD_OF_SOURCE]: { buttons: [], axes: [] } }]) {
        expect(readPair(bad, a)).toEqual({ [side]: 0 });
        expect(readPair(a, bad)).toEqual({ [side]: 0 });
      }
    });

    for (const interruption of ['viewer gap', 'controller change'] as const) {
      it('separates a held grip from restart at tick 119 on the ' + side + ': ' + interruption, () =>
        tryHold(side, (_send, ticks, device, report) => {
          // Both the grip and the trigger are down. Lose only the main grip pose on return.
          const f = webFrame({ left: [0, 1], right: [0, 1] });
          report(f);
          const first = device.take(STILL);
          expect(first.grip).toEqual({ main: true, other: true });
          expect(ticks(119)).toEqual([]);
          const same = interruption === 'viewer gap';
          if (same) report({ ...f, getViewerPose: () => null });
          else f.session.inputSources = Array.from(f.session.inputSources, s => s.handedness === side ? { ...s } : s);
          report({ ...f, getPose: (space, base) => space === side ? null : f.getPose(space, base) });
          const back = device.take(STILL);
          expect(device.hands()?.main).toBeUndefined();
          expect(back.grip).toEqual({ main: same, other: true });
          expect(back.hands.main).toEqual(same ? first.hands.main : STILL.hands.main);
          expect(back.hands.other).toEqual(first.hands.other);
          expect(device.bothTriggersDown()).toBe(true);
          // Neither interruption may finish the old count. The next tick counts as the first.
          expect(ticks(120)).toEqual([120]);
          device.again();
          expect(device.take(STILL).grip.main).toBe(false);
        }));
    }

    for (const first of [true, false]) {
      it('keeps a conflicting ' + side + ' report between ticks, released first: ' + first, () =>
        tryHold(peer, (send, ticks, device) => {
          const a = pad(side), b = pad(side, atThreshold - 0.001), other = pad(peer);
          send(a, other);
          expect(ticks(119)).toEqual([]);
          send(first ? b : a, other, first ? a : b);
          expect(device.bothTriggersDown()).toBe(false);
          send(a, other);
          expect(ticks(120)).toEqual([120]);
        }));
    }

    for (const swap of ['direct', 'back before tick', 'overlap'] as const) {
      it('requires a fresh pair after replacement on the ' + side + ': ' + swap, () =>
        tryHold(side, (send, ticks, device) => {
          const a = pad(side), b = pad(side), other = pad(peer);
          send(a, other);
          expect(ticks(60)).toEqual([]);
          if (swap === 'overlap') send(a, b, other);
          expect(ticks(59)).toEqual([]);
          send(b, other);
          if (swap === 'back before tick') send(a, other);
          expect(device.bothTriggersDown()).toBe(true);
          expect(ticks(120)).toEqual([120]);
        }));
    }

    it('keeps an uninterrupted ' + side + ' pull during reordering, an extra controller and a pad refresh', () =>
      tryHold(peer, (send, ticks) => {
        const a = pad(side), b = pad(side, 1), other = pad(peer);
        send(a, other);
        expect(ticks(60)).toEqual([]);
        send(other, a, b);
        send(b, other, a);
        expect(ticks(59)).toEqual([]);
        a[PAD_OF_SOURCE] = pad(side)[PAD_OF_SOURCE];
        send(other, a, { ...pad(side, 0), hand: {} }, { handedness: side }, pad('none', 0));
        expect(ticks(1)).toEqual([1]);
      }));

    it('starts tracking the ' + side + ' controllers at the first counted tick, not during the walk', () =>
      tryHold(side, (send, ticks, device) => {
        const a = pad(side), b = pad(side), other = pad(peer);
        send(a, other);
        send(a, b, other);
        expect(ticks(119)).toEqual([]);
        send(b, other);
        expect(ticks(1)).toEqual([1]);
        device.again();
        send(a, other);
        expect(device.takeTriggerBreak()).toBe(false);
        device.enter(peer);
        send(b, other);
        expect(device.takeTriggerBreak()).toBe(false);
      }));

    it('seeds both sides again when the ' + side + ' controller changes', () =>
      tryHold(peer, (send, ticks) => {
        const a = pad(side), b = pad(side), x = pad(peer), y = pad(peer);
        send(a, x);
        expect(ticks(119)).toEqual([]);
        send(a, x, y);
        send(b, x, y);
        expect(ticks(1)).toEqual([]);
        send(b, y);
        expect(ticks(119)).toEqual([119]);
      }));
  }

  it('does not touch the device or renderer without XR or when the request is denied', async () => {
    const { device, state, enter } = fixture();
    const denial = new Error('denied');
    device.enter('right');
    device.pull({ left: 1, right: 1 });
    await withXR(undefined, async () => {
      await expect(enter('left')).rejects.toThrow('no WebXR');
    });
    await withXR(async () => { throw denial; }, async () => {
      await expect(enter('left')).rejects.toBe(denial);
    });
    expect([device.mainSide, device.bothTriggersDown(), state.bindings, state.clears, state.ended]).toEqual(['right', true, 0, 0, 0]);
  });

  for (const side of ['left', 'right'] as const) {
    for (const where of ['floor', 'binding', 'loop'] as const) {
      it(`rejects an end during ${where}, main ${side}, without a page exit or stale frame`, async () => {
        const { device, state, manager, enter, times } = fixture();
        const session = state.session;
        device.pull({ left: 1, right: 1 });
        let resume!: () => void;
        const pending = new Promise<void>(resolve => { resume = resolve; });
        const saved: NonNullable<Loop>[] = [];
        manager.setReferenceSpaceType = () => { if (where === 'floor') session.finish(); };
        manager.setSession = async () => {
          state.bindings++;
          if (where === 'binding') await pending;
        };
        manager.setAnimationLoop = loop => {
          state.loop = loop;
          if (loop) {
            saved.push(loop);
            if (where === 'loop') session.finish();
            loop(100, held);
          }
        };
        await withXR(async () => session, async () => {
          const entry = enter(side);
          await Promise.resolve();
          if (where === 'binding') session.finish();
          resume();
          await expect(entry).rejects.toThrow();
          session.finish();
          for (const callback of saved) callback(200, held);
          expect(state.bindings).toBe(where === 'floor' ? 0 : 1);
          expect(saved).toHaveLength(where === 'loop' ? 1 : 0);
          expect([state.loop, session.ends, state.ended, device.frames, device.bothTriggersDown(), times]).toEqual([null, 0, 0, 0, false, []]);
        });
      });
    }
  }

  for (const where of ['listener', 'floor', 'binding', 'loop'] as const) {
    it(`preserves the ${where} error through cleanup and isolates a later entry`, async () => {
      const { device, state, manager, enter, times } = fixture();
      const old = state.session;
      const original = new Error(where);
      const secondary = new Error('cleanup');
      const saved: NonNullable<Loop>[] = [];
      const install = manager.setAnimationLoop;
      device.pull({ left: 1, right: 1 });
      if (where === 'listener') old.addEventListener = () => { throw original; };
      if (where === 'floor') manager.setReferenceSpaceType = () => { throw original; };
      if (where === 'binding') manager.setSession = async () => { throw original; };
      if (where === 'loop') manager.setAnimationLoop = loop => {
        install(loop);
        if (!loop) throw secondary;
        saved.push(loop);
        throw original;
      };
      old.end = () => {
        old.ends++;
        if (where === 'floor') throw secondary;
        return Promise.reject(secondary);
      };
      await withXR(async () => state.session, async () => {
        await expect(enter('left')).rejects.toBe(original);
        expect(old.ends).toBe(1);
        expect([state.loop, state.ended, device.bothTriggersDown()]).toEqual([null, 0, false]);
        if (where === 'loop') expect(state.clears).toBe(1);
        state.session = makeSession();
        manager.setReferenceSpaceType = () => {};
        manager.setSession = async () => {};
        manager.setAnimationLoop = install;
        const current = await enter('right');
        const live = state.loop!;
        live(500, held);
        old.finish();
        old.finish();
        for (const callback of saved) callback(600, held);
        expect(state.loop).toBe(live);
        expect([device.mainSide, device.frames, device.bothTriggersDown(), state.ended]).toEqual(['right', 1, true, 0]);
        live(750, held);
        expect(times).toEqual([0, 0.25]);
        const clears = state.clears;
        await current.leave();
        state.session.finish();
        await current.leave();
        live(1000, held);
        expect([state.loop, state.session.ends, state.clears, state.ended]).toEqual([null, 1, clears + 1, 1]);
        expect([device.frames, device.bothTriggersDown(), times]).toEqual([2, false, [0, 0.25]]);
      });
    });
  }

  describe('a system menu interrupts the session even between two reports', () => {
    type Visibility = 'visible' | 'visible-blurred' | 'hidden';
    const menu = () => ({
      ...makeSession(),
      visibilityState: 'visible' as Visibility,
      changed: () => {},
      addEventListener(kind: 'end' | 'visibilitychange', listener: () => void) {
        if (kind === 'end') this.finish = listener;
        else this.changed = listener;
      },
      show(value: Visibility) {
        this.visibilityState = value;
        this.changed();
      },
    });

    for (const gap of ['visible', 'hidden', 'visible-blurred', 'return only'] as const) {
      it('checks the same trigger pair at tick 119 across a five-second frame gap: ' + gap, async () => {
        const { state, device, times, enter } = fixture();
        const xr = menu();
        await withXR(async () => xr, async () => {
          const visit = await enter('right');
          const send = state.loop!;
          const f = webFrame({ left: [0], right: [0] });
          const upper = (pressed: boolean) => {
            for (const source of f.session.inputSources) {
              Object.assign(source[PAD_OF_SOURCE]!.buttons[5], { pressed, value: Number(pressed) });
            }
          };
          const ending = new SessionEnding(holdTicks);
          const ticks = (count: number) => {
            const starts: number[] = [];
            for (let i = 1; i <= count; i++) {
              if (device.takeTriggerBreak()) ending.after(true, false);
              if (ending.after(true, device.bothTriggersDown()).again) starts.push(i);
            }
            return starts;
          };
          device.setTurn('snap');
          send(0, f);
          expect(holdTicks).toBe(120);
          expect(ticks(119)).toEqual([]);
          if (gap !== 'visible') {
            if (gap === 'return only') xr.visibilityState = 'hidden';
            else xr.show(gap);
            xr.show('visible');
          }
          upper(true);
          send(5000, f);
          expect(device.bothTriggersDown()).toBe(true);
          if (gap === 'visible') {
            expect(times).toEqual([0, 5]);
            expect(ticks(1)).toEqual([1]);
            expect(device.presses()).toEqual({ rest: 1, turn: 1 });
          } else {
            expect(times).toEqual([0, 0]);
            expect(device.presses()).toEqual({ rest: 0, turn: 0 });
            expect(device.turn).toBe('snap');
            expect(ticks(119)).toEqual([]);
            expect(ticks(1)).toEqual([1]);
            upper(false);
            send(5020, f);
            expect(times).toEqual([0, 0, 0.02]);
            upper(true);
            send(5040, f);
            expect(device.presses()).toEqual({ rest: 1, turn: 1 });
            expect(device.turn).toBe('smooth');
          }
          await visit.leave();
        });
      });
    }

    it('draws only a posed blur at zero, never samples its inputs or rearms a spent snap', async () => {
      const { state, device, times, enter } = fixture();
      const xr = menu();
      await withXR(async () => xr, async () => {
        const visit = await enter('right');
        const send = state.loop!;
        const f = webFrame({ left: [0], right: [0, 1] });
        const right = Array.from(f.session.inputSources).find(s => s.handedness === 'right')!;
        right[PAD_OF_SOURCE] = { ...right[PAD_OF_SOURCE]!, axes: [0, 0, 1, 0] };
        device.setTurn('snap');
        send(10, f);
        const initial = device.take(STILL);
        expect([initial.grip.main, initial.turnDeg]).toEqual([true, -plain().snapDegrees]);
        const guarded: FrameLike = {
          getViewerPose: f.getViewerPose,
          getPose(): never { throw new Error('Hand pose read behind the menu'); },
          session: { get inputSources(): never { throw new Error('Controllers read behind the menu'); } },
        };
        expect(device.takeTriggerBreak()).toBe(false);
        // A frame may reveal the interruption before its notification.
        xr.visibilityState = 'hidden';
        send(20, { ...guarded, getViewerPose(): never { throw new Error('Viewer read while hidden'); } });
        expect(device.takeTriggerBreak()).toBe(true);
        expect(times).toEqual([0]);
        xr.visibilityState = 'visible-blurred';
        send(30, { ...guarded, getViewerPose: () => null });
        expect(times).toEqual([0]);
        send(40, guarded);
        send(60, guarded);
        expect(times).toEqual([0, 0, 0]);
        expect(device.frames).toBe(1);
        expect(device.takeTriggerBreak()).toBe(true);
        xr.show('visible');
        send(1000, { ...f, getPose: () => null });
        const back = device.take(STILL);
        expect([back.grip.main, back.hands.main]).toEqual([true, initial.hands.main]);
        send(1020, f);
        expect(device.take(STILL).turnDeg).toBe(0);
        expect(times).toEqual([0, 0, 0, 0, 0.02]);
        await visit.leave();
      });
    });

    it('waits for a clear view before reading ahead, not the first posed redraw behind a menu', async () => {
      const { device, state, manager } = fixture();
      const xr = menu();
      const starts: number[] = [];
      const times: number[] = [];
      let lost = false;
      let uncover = (): void => {};
      const shown = walkDrawGate('live', true, null, {
        walkStart: () => ({ ready: true, first: 'begun' }),
        covered: () => false,
        onWalkUncovered: arm => { uncover = arm; },
      }, () => ({ diagnostic: null, stopped: false, lost, viewerReady: device.viewerReady }),
      rows => { starts.push(rows.length); });
      await withXR(async () => xr, async () => {
        xr.show('visible-blurred');
        const visit = await enterSession(device, manager, seconds => {
          times.push(seconds);
          shown();
        }, () => {});
        uncover();
        const send = state.loop!;
        send(0, held);
        expect(times).toEqual([0]);
        expect(starts).toEqual([]);
        expect(device.frames).toBe(0);
        lost = true;
        xr.show('visible');
        send(20, held);
        expect(device.viewerReady).toBe(true);
        expect(starts).toEqual([]);
        lost = false;
        xr.show('visible-blurred');
        expect(device.viewerReady).toBe(false);
        send(40, held);
        expect(starts).toEqual([]);
        xr.show('visible');
        send(5000, { ...held, getViewerPose: () => null });
        expect(device.viewerReady).toBe(false);
        expect(starts).toEqual([]);
        send(5020, held);
        expect(times).toEqual([0, 0, 0, 0]);
        expect(starts).toEqual([7]);
        send(5040, held);
        expect(starts).toEqual([7]);
        await visit.leave();
      });
    });

    it('never lays a previous visit’s head and hands into the first blurred view', async () => {
      const { state, device, enter } = fixture();
      let xr = menu();
      await withXR(async () => xr, async () => {
        const first = await enter('left');
        state.loop!(10, held);
        expect(device.head()).not.toBeNull();
        expect(device.hands()?.main).toBeDefined();
        expect(device.bothTriggersDown()).toBe(true);
        await first.leave();
        xr = menu();
        xr.show('visible-blurred');
        const second = await enter('right');
        state.loop!(100, held);
        expect(device.frames).toBe(1);
        expect(device.viewerReady).toBe(false);
        expect(device.head()).toBeNull();
        expect(device.hands()).toBeNull();
        expect(device.take(STILL)).toEqual(STILL);
        expect(device.bothTriggersDown()).toBe(false);
        xr.show('visible');
        state.loop!(120, held);
        expect(device.frames).toBe(2);
        expect(device.viewerReady).toBe(true);
        expect(device.head()).not.toBeNull();
        expect(device.hands()?.main).toBeDefined();
        await second.leave();
      });
    });

    it('ignores the ended session’s menu on a new visit with the same device', async () => {
      const { state, device, times, enter } = fixture();
      const old = menu();
      let xr = old;
      await withXR(async () => xr, async () => {
        await enter('left');
        old.finish();
        expect([state.loop, state.ended]).toEqual([null, 1]);
        xr = menu();
        const current = await enter('right');
        const send = state.loop!;
        send(100, held);
        expect(device.takeTriggerBreak()).toBe(false);
        old.show('hidden');
        old.show('visible');
        send(120, held);
        expect(device.takeTriggerBreak()).toBe(false);
        expect(times).toEqual([0, 0.02]);
        expect(state.ended).toBe(1);
        await current.leave();
        expect(state.ended).toBe(2);
      });
    });
  });
});

describe('the last frame of a headset session', () => {
  const held = webFrame({ left: [0], right: [0] });
  const released = webFrame({});
  const visit = () => {
    let finish!: () => void;
    let fail!: (error: Error) => void;
    const pending = new Promise<void>((resolve, reject) => { finish = resolve; fail = reject; });
    return {
      event: () => {}, finish, fail, ends: 0,
      addEventListener(_kind: 'end', listener: () => void) { this.event = listener; },
      end() { this.ends++; return pending; },
    };
  };
  type Loop = Parameters<SessionManagerLike['setAnimationLoop']>[0];
  const rig = () => {
    const device = new HeadsetDevice(plain());
    const state = { loop: null as Loop, clears: 0, ended: 0, times: [] as number[] };
    const manager: SessionManagerLike = {
      enabled: true, setReferenceSpaceType() {}, async setSession() {}, getReferenceSpace: () => 'floor',
      setAnimationLoop(loop) { state.loop = loop; if (!loop) state.clears++; },
    };
    const enter = async (session: ReturnType<typeof visit>, side: Side) => {
      const before = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
      try {
        const xr = { requestSession: async () => session };
        Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { xr } });
        return await enterSession(device, manager, elapsed => state.times.push(elapsed), () => { state.ended++; }, side);
      } finally {
        if (before) Object.defineProperty(globalThis, 'navigator', before);
        else delete (globalThis as { navigator?: unknown }).navigator;
      }
    };
    return { state, device, enter };
  };

  for (const side of ['left', 'right'] as const) {
    for (const first of ['promise', 'event'] as const) {
      it(`stops on the ${first} first, without touching the replacement, main ${side}`, async () => {
        const { state, device, enter } = rig();
        const old = visit();
        const session = await enter(old, side);
        const stale = state.loop!;
        stale(500, held);
        expect(device.bothTriggersDown()).toBe(true);
        const leaving = session.leave();
        expect(session.leave()).toBe(leaving);
        expect(old.ends).toBe(1);
        expect(state.loop).toBe(stale);
        if (first === 'promise') {
          old.finish();
          await leaving;
        } else old.event();
        stale(750, held);
        expect([state.loop, state.clears, state.ended, device.frames, device.bothTriggersDown(), state.times])
          .toEqual([null, 1, 1, 1, false, [0]]);

        const next = visit();
        const other = side === 'left' ? 'right' : 'left';
        const current = await enter(next, other);
        const live = state.loop!;
        live(1000, held);
        old.event();
        old.event();
        old.finish();
        await leaving;
        await session.leave();
        stale(1100, released);
        expect(state.loop).toBe(live);
        expect([old.ends, state.clears, state.ended, device.frames, device.mainSide, device.bothTriggersDown()])
          .toEqual([1, 1, 1, 2, other, true]);
        live(1250, held);
        expect(state.times).toEqual([0, 0, 0.25]);
        next.event();
        await current.leave();
        expect([next.ends, state.loop, state.clears, state.ended, device.bothTriggersDown()]).toEqual([0, null, 2, 2, false]);
      });
    }

    for (const how of ['throw', 'reject'] as const) {
      it(`shares a failed leave (${how}) and accepts a fresh leave without an event, main ${side}`, async () => {
        const { state, device, enter } = rig();
        const old = visit();
        const fault = new Error('Cannot end yet.');
        if (how === 'throw') old.end = () => { old.ends++; throw fault; };
        const session = await enter(old, side);
        const live = state.loop!;
        live(0, held);
        const failed = session.leave();
        expect(session.leave()).toBe(failed);
        if (how === 'reject') old.fail(fault);
        await expect(failed).rejects.toBe(fault);
        expect(state.loop).toBe(live);
        expect([old.ends, state.ended, state.clears, device.bothTriggersDown()]).toEqual([1, 0, 0, true]);
        live(250, held);
        expect(state.times).toEqual([0, 0.25]);
        old.end = async () => { old.ends++; };
        await session.leave();
        await session.leave();
        live(500, held);
        expect([old.ends, state.loop, state.ended, state.clears, device.frames, device.bothTriggersDown()])
          .toEqual([2, null, 1, 1, 2, false]);
      });
    }
  }
});

describe('the returning headset wearer waits for the view to settle', () => {
  const words = 'Let your view settle before reaching.';
  const low = 1.25;
  const returning = () => {
    const cue = new ReachCue(EYES, LIFT.marginM);
    cue.entered();
    cue.clear();
    cue.entered();
    return cue;
  };
  const observe = (cue: ReachCue, d: HeadsetDevice) => {
    cue.tracked(d.head()?.p[1], d.lift);
    return cue.shown(d.lift);
  };

  it('counts actual visits, not requests, and gives the next wearer a fresh read', async () => {
    const cue = new ReachCue(EYES, LIFT.marginM);
    const d = new HeadsetDevice(whole());
    let refused = true;
    const door = headsetDoor(async (_frame, ended, side) => {
      if (refused) throw new Error('refused');
      d.enter(side);
      return { leave: async () => ended() };
    }, () => {}, () => MAIN_HAND_SIDE, active => active ? cue.entered() : cue.clear());
    await expect(door.enter()).rejects.toThrow('refused');
    refused = false;
    await door.enter();
    await door.enter();
    d.read(frame(low));
    expect(observe(cue, d)).toBeNull();
    for (let i = 0; i < LIFT_TICKS + HZ; i++) tick(d, frame(low));
    expect(d.lift.rests).toBe(true);
    expect(d.lift.nowM).toBeGreaterThan(0);
    await door.leave();
    await door.enter();
    expect(d.lift).toEqual({ toM: null, nowM: 0, rests: false });
    expect(cue.shown(d.lift)).toBeNull();
    d.read(frame(EYES));
    expect(observe(cue, d)).toBeNull();
    await door.leave();
    await door.enter();
    d.read(frame(low));
    expect(observe(cue, d)).toBe(words);
    await door.leave();
    expect(observe(cue, d)).toBeNull();
  });

  for (const side of ['left', 'right'] as const) {
    it(`shows from the first low frame to actual rest, never on the way down, main ${side}`, () => {
      const cue = returning();
      const d = new HeadsetDevice(whole());
      d.enter(side);
      d.read(frame(low, {}, side));
      expect(observe(cue, d)).toBe(words);
      expect(d.lift.toM).toBeNull();
      let above = false;
      for (let i = 0; i < LIFT_TICKS + HZ && !d.lift.rests; i++) {
        tick(d, frame(low, { [side]: { lower: true } }, side));
        const lift = d.lift;
        if (d.head()!.p[1] >= EYES - LIFT.marginM && !lift.rests) above = true;
        expect(observe(cue, d)).toBe(lift.rests ? null : words);
        expect(d.lift).toEqual(lift);
      }
      expect(above).toBe(true);
      expect(d.lift.rests).toBe(true);
      expect(d.lift.nowM).toBeCloseTo(EYES - low, 10);
      for (let i = 0; i <= BACK_TICKS; i++) tick(d, frame(EYES, {}, side));
      expect(d.lift.toM).toBe(0);
      expect(d.lift.nowM).toBeGreaterThan(0);
      expect(observe(cue, d)).toBeNull();
    });
  }

  it('retires on a high reading even between ticks or under another line, and on start-again', () => {
    const cue = returning();
    const d = new HeadsetDevice(whole());
    expect(observe(cue, d)).toBeNull();
    d.read(frame(low));
    expect(observe(cue, d)).toBe(words);
    d.read(frame(EYES - LIFT.marginM));
    cue.tracked(d.head()!.p[1], d.lift);
    d.read(frame(low));
    expect(observe(cue, d)).toBeNull();
    cue.entered();
    expect(observe(cue, d)).toBe(words);
    cue.clear();
    d.again();
    d.read(frame(low));
    expect(observe(cue, d)).toBeNull();
    const margin = new ReachCue(EYES, EYES - low);
    margin.entered();
    margin.entered();
    expect(observe(margin, d)).toBeNull();
  });

  it('uses the existing world words and the live manual visit only, below rest and turn', () => {
    expect(SESSION_SETTLE_WORDS).toBe(words);
    expect(sessionSaysOf('settle', words, 'walk.start', [1, 2, 3], 0.05)).toEqual({
      is: 'words', id: 'settle', unit: 'walk', text: words, at: [1, 2, 3], letterHeightM: 0.05, why: SESSION_SAYS.settle.why,
    });
    const page = read('src/capture/interface.ts');
    expect(page).toContain("mode === 'live' && headset ? new ReachCue(config.walk.eyeHeightM, config.engine.headsetLiftMarginM) : null");
    expect(page).toMatch(/if \(!active\) return sessionLeft\(\);\s*if \(!handed\.loaded && run\?\.inputCount === 0\) reachCue\?\.entered\(\);/);
    expect(page).toMatch(/walkMadeAnew = \(\) => \{\s*reachCue\?\.clear\(\);/);
    expect(page).toMatch(/sessionLeft = \(\) => \{\s*reachCue\?\.clear\(\);/);
    expect(page).toContain('reachCue.tracked(headset.head()?.p[1], headset.lift)');
    const choice = page.slice(page.indexOf('const saysWhat ='), page.indexOf('// After a tick: the turn'));
    let last = -1;
    for (const part of ['session === null', 'handed.loaded', 'reachCue?.shown', 'pause.held', 'turnLine.shown', 'run.inputCount === 0', '!endedNow()', "kind: 'settle'"]) {
      const here = choice.indexOf(part);
      expect(here, part).toBeGreaterThan(last);
      last = here;
    }
    expect(page).toContain('const said = ended ?? says ?? (hinted && sessionHintAt ? { ...hinted, at: sessionHintAt } : hinted);');
  });
});

import { ReachCue } from '../../src/capture/session-controls.ts';
import { SESSION_SETTLE_WORDS } from '../../src/capture/ending.ts';
import { walkDrawGate } from '../../src/capture/interface.ts';
import { headsetDoor } from '../../src/capture/interface.ts';

import { Ending as WalkEndGate, FirstWalkEnding } from '../../src/capture/ending.ts';
import { SessionEnding, SESSION_HOLDING_WORDS } from '../../src/capture/ending.ts';

describe('a restart needs both triggers without a break between ticks', () => {
  const length = ticksOfSeconds(config.engine.headsetAgainHoldSeconds, HZ);
  const threshold = plain().gripClosed01;
  const down = { left: threshold, right: threshold };
  const tickEnd = (device: HeadsetDevice, held: SessionEnding) => {
    if (device.takeTriggerBreak()) held.after(true, false);
    return held.after(true, device.bothTriggersDown());
  };
  const almost = (device: HeadsetDevice, held: SessionEnding) => {
    expect(length).toBe(120);
    for (let i = 1; i < length; i++) {
      expect(tickEnd(device, held)).toEqual({ words: SESSION_HOLDING_WORDS, again: false });
    }
  };
  const finish = (device: HeadsetDevice, held: SessionEnding) => {
    almost(device, held);
    expect(tickEnd(device, held)).toEqual({ words: null, again: true });
  };

  for (const side of ['left', 'right'] as const) {
    it('counts the repress tick as tick one after a brief release on the ' + side, () => {
      const device = new HeadsetDevice(plain());
      const held = new SessionEnding(length);
      device.pull(down);
      almost(device, held);
      device.pull({ ...down, [side]: threshold - 0.001 });
      expect(device.bothTriggersDown()).toBe(false);
      device.pull(down);
      device.pull(down);
      expect(device.bothTriggersDown()).toBe(true);
      finish(device, held);
    });
  }

  it('an absent source also breaks the pair; even several breaks are consumed just once', () => {
    const device = new HeadsetDevice(plain());
    const both = webFrame({ left: [0], right: [0] });
    const one = { inputSources: Array.from(both.session.inputSources).slice(0, 1) };
    device.pull(readTriggers({ session: one }));
    expect(device.bothTriggersDown()).toBe(false);
    device.pull(readTriggers(both));
    expect(device.bothTriggersDown()).toBe(true);
    expect(device.takeTriggerBreak()).toBe(true);
    expect(device.takeTriggerBreak()).toBe(false);
    device.pull({});
    device.pull({ right: 1 });
    device.pull(down);
    expect(device.takeTriggerBreak()).toBe(true);
    expect(device.takeTriggerBreak()).toBe(false);
  });

  it('starts a session without a pending break and counts an uninterrupted hold exactly', () => {
    const device = new HeadsetDevice(plain());
    device.pull({});
    device.enter();
    expect(device.takeTriggerBreak()).toBe(false);
    const held = new SessionEnding(length);
    for (let t = 1; t <= length; t++) {
      device.pull(down);
      expect(tickEnd(device, held).again).toBe(t === length);
    }
  });

  it('a lost viewer breaks the hold without reading hands, sampling triggers or advancing time', async () => {
    const before = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
    const session = { addEventListener() {}, async end() {} };
    const manager: SessionManagerLike & { loop: ((ms: number, f: FrameLike) => void) | null } = {
      enabled: true, loop: null, setReferenceSpaceType() {}, async setSession() {},
      getReferenceSpace: () => 'floor', setAnimationLoop(each) { this.loop = each; },
    };
    const device = new HeadsetDevice(plain());
    const held = new SessionEnding(length);
    const times: number[] = [];
    const pressed = webFrame({ left: [0], right: [0] });
    const absent: FrameLike = {
      getViewerPose: () => null,
      getPose(): never { throw new Error('Hand read during tracking loss'); },
      get session(): never { throw new Error('Input read during tracking loss'); },
    };
    try {
      Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { xr: { requestSession: async () => session } } });
      const entered = await enterSession(device, manager, seconds => times.push(seconds), () => {});
      const send = manager.loop!;
      send(0, pressed);
      almost(device, held);
      send(5, absent);
      send(2005, absent);
      expect(times).toEqual([0]);
      expect(device.frames).toBe(1);
      expect(device.bothTriggersDown()).toBe(true);
      send(2010, pressed);
      expect(times).toEqual([0, 0]);
      expect(device.bothTriggersDown()).toBe(true);
      finish(device, held);
      await entered.leave();
    } finally {
      if (before) Object.defineProperty(globalThis, 'navigator', before);
      else delete (globalThis as { navigator?: unknown }).navigator;
    }
  });

  it('only the ending tick consumes a break, just before counting the newest sample', () => {
    const page = read('src/capture/interface.ts');
    expect(page.match(/\.takeTriggerBreak\(\)/g)).toHaveLength(1);
    expect(page).toMatch(/if \(stands === null\) \{\s*sessionEnding = clearSessionEnding\(held, line\);\s*return;\s*\}\s*if \(liftRestedNow\) line\.clear\(\);\s*if \(headset\.takeTriggerBreak\(\)\) held\.after\(true, false\);\s*const told = held\.after\(true, headset\.bothTriggersDown\(\)\);/);
  });
});

describe('what the pickup line can read of a grip', () => {
  for (const main of ['left', 'right'] as const) {
    it('reads both current kinds with main on the ' + main + ', never inferring from buttons or sticks', () => {
      const n = { ...plain(), gripClosed01: 0.8 };
      const d = new HeadsetDevice(n);
      d.enter(main);
      expect(d.pickupKind('main')).toBeUndefined();
      const other = main === 'left' ? 'right' : 'left';
      const sample = frame(EYES, {}, main);
      sample.hands[main] = { pose: MAIN_AT, kind: 'controller', closed01: n.gripClosed01, stick: null };
      sample.hands[other] = { ...controller(OTHER_AT, { lower: true }, [1, 0], 1), kind: 'hand' };
      const before = structuredClone(sample);
      d.read(sample);
      expect(d.pickupKind('main')).toBe('controller');
      expect(d.pickupKind('other')).toBe('hand');
      expect(sample).toEqual(before);
      expect(d.frames).toBe(1);
      d.read({ head: sample.head, hands: { [main]: sample.hands[other], [other]: sample.hands[main] } });
      expect(d.pickupKind('main')).toBe('hand');
      expect(d.pickupKind('other')).toBe('controller');
      for (const value of [0.799, 0, NaN, Infinity]) {
        d.read({ head: sample.head, hands: { [main]: controller(MAIN_AT, {}, [0, 0], value) } });
        expect(d.pickupKind('main')).toBeUndefined();
        expect(d.pickupKind('other')).toBeUndefined();
      }
      d.read(sample);
      expect(d.pickupKind('main')).toBe('controller');
      d.enter(other);
      expect(d.pickupKind('main')).toBeUndefined();
      expect(d.pickupKind('other')).toBeUndefined();
    });
  }

  it('does not offer squeeze on an unlocated grip even while the tick keeps holding it', () => {
    const d = new HeadsetDevice(plain()), floor = {};
    d.enter('right');
    const web = webFrame({ right: [1] });
    expect(tick(d, readTracked(web, floor)!).grip.main).toBe(true);
    expect(d.pickupKind('main')).toBe('controller');
    const missing = readTracked({ ...web, getPose: () => null }, floor)!;
    expect(tick(d, missing).grip.main).toBe(true);
    expect(d.pickupKind('main')).toBeUndefined();
    expect(tick(d, readTracked(web, floor)!).grip.main).toBe(true);
    expect(d.pickupKind('main')).toBe('controller');
    expect(tick(d, readTracked(webFrame({}), floor)!).grip.main).toBe(false);
    expect(d.pickupKind('main')).toBeUndefined();
  });

  it('passes the device to the existing live hint only in session', () => {
    const page = read('src/capture/interface.ts');
    expect(page).toContain("if (hint || (headset && mode === 'live'))");
    // Check both readers on the same tick. A hidden keyboard panel must not offer a desktop cue in VR.
    expect(page.match(/\bwatch\s*\.\s*shown\s*\(/g)).toHaveLength(1);
    const wiring = page.replace(/\s+/g, ' ');
    expect(wiring.match(/const discCue = [^;]+; clock\.onTick\(\(\) => \{ const onPage = [^;]+; const words = [^;]+;/g)).toEqual([
      'const discCue = desktop ? () => desktop.discCue() : undefined; ' +
      'clock.onTick(() => { ' +
      "const onPage = session === null && hint !== null && document.getElementById('keys')?.hidden === false; " +
      'const words = handed.loaded || run === null || !(onPage || session !== null) ? null : ' +
      'watch.shown(run.state, run.tick, config.clock.tickHz, session !== null, ' +
      'session !== null ? headset : null, onPage ? discCue : undefined);',
    ]);
  });
});

describe('the first ending of an ordinary walk', () => {
  const run = (at: string, tick = 0) => ({ preset: 'start', tick, inputCount: 0, state: { walker: { table: { at } } } });
  const start = run('landing.boat');
  const away = { ...run('escape.away', 40), inputCount: 12 };
  const ended = { endedAt: 40, restart: null, acceptedAt: null, landingAt: null };
  const entered = { ...ended, restart: 'Enter', acceptedAt: 40 };
  const invalidStarts = [null, { ...start, state: null }, { ...start, state: {} }, { ...start, preset: 'escape' },
    { ...start, inputCount: 1 }, { ...start, tick: 1 }, run('escape.boat')];
  const enter = (record: FirstWalkEnding, at = away) => {
    const gate = new WalkEndGate();
    expect(gate.again('Enter', true)).toBe(true);
    record.accepted(at, 'Enter');
  };

  it('keeps the first terminal notification, accepted Enter and verified landing as distinct frozen reads', () => {
    const record = new FirstWalkEnding(start, true);
    const gate = new WalkEndGate();
    expect(gate.again('Enter', false)).toBe(false);
    for (const bad of [null, run('escape.boat', 39), run('escape.away'), { ...away, tick: 2.5 },
      { ...away, state: { walker: null } }, { ...away, preset: 'escape' }]) record.ended(bad);
    expect(record.read()).toBeNull();
    expect(gate.after(true)).not.toBeNull();
    record.ended(away);
    const first = record.read();
    expect(first).toStrictEqual(ended);
    expect(gate.again('Space', true)).toBe(false);
    expect(record.read()).toStrictEqual(ended);
    expect(gate.again('Enter', true)).toBe(true);
    record.accepted(away, 'Enter');
    const second = record.read();
    expect(second).toStrictEqual(entered);
    record.landed(start);
    const third = record.read();
    expect(third).toStrictEqual({ ...entered, landingAt: 0 });
    record.ended({ ...away, tick: 90 });
    expect(record.read()).toStrictEqual(third);
    expect(first).toStrictEqual(ended);
    expect(second).toStrictEqual(entered);
    for (const value of [first, second, third]) expect(Object.isFrozen(value)).toBe(true);
  });

  it('waits for an uninterrupted pair of triggers and keeps the original end tick', () => {
    const record = new FirstWalkEnding(start, true);
    const ticks = ticksOfSeconds(config.engine.headsetAgainHoldSeconds, HZ);
    expect(ticks).toBe(120);
    const hold = new SessionEnding(ticks);
    expect(hold.after(false, true).again).toBe(false);
    record.ended(away);
    const near = Array<boolean>(ticks - 1).fill(true);
    for (const down of [...near, false, ...near]) {
      expect(hold.after(true, down).again).toBe(false);
      expect(record.read()).toStrictEqual(ended);
    }
    const later = { ...away, tick: away.tick + ticks * 2 - 1 };
    record.ended(later);
    expect(hold.after(true, true).again).toBe(true);
    record.accepted(later, 'triggers');
    record.landed(start);
    expect(record.read()).toStrictEqual({ ...ended, restart: 'triggers', acceptedAt: later.tick, landingAt: 0 });
  });

  it('does not infer an ordinary start, an acceptance or a replacement landing', () => {
    for (const record of [new FirstWalkEnding(start, false), ...invalidStarts.map((s) => new FirstWalkEnding(s, true))]) {
      record.ended(away);
      enter(record);
      record.landed(start);
      expect(record.read()).toBeNull();
    }
    const reset = new FirstWalkEnding(start, true);
    reset.ended(away);
    reset.landed(start);
    enter(reset);
    reset.landed(start);
    expect(reset.read()).toStrictEqual(ended);
    for (const bad of invalidStarts) {
      const record = new FirstWalkEnding(start, true);
      record.ended(away);
      enter(record);
      record.landed(bad);
      record.landed(start);
      expect(record.read()).toStrictEqual(entered);
    }
  });

  it('rejects stale acceptance and never joins evidence across a helper or another run', () => {
    for (const bad of [{ ...away, tick: 39 }, { ...away, tick: 40.5 }, run('escape.boat', 41), { ...away, preset: 'escape' }]) {
      const record = new FirstWalkEnding(start, true);
      record.ended(away);
      enter(record, bad);
      enter(record);
      record.landed(start);
      expect(record.read()).toStrictEqual(ended);
    }
    const missed = new FirstWalkEnding(start, true);
    enter(missed);
    missed.landed(start);
    missed.ended(away);
    enter(missed);
    missed.landed(start);
    expect(missed.read()).toBeNull();
    for (const phase of ['before', 'ended', 'accepted']) {
      const record = new FirstWalkEnding(start, true);
      if (phase !== 'before') record.ended(away);
      if (phase === 'accepted') enter(record);
      record.exclude();
      record.ended(away);
      enter(record);
      record.landed(start);
      expect(record.read()).toStrictEqual(phase === 'before' ? null : phase === 'ended' ? ended : entered);
    }
  });

  function departure() {
    return {
      ...away, inputCount: 0,
      state: {
        tick: 40, preset: 'start',
        walker: { feet: [-0.45, -1.1, 24.9], table: { at: 'escape.away', tools: { idol: 'hand' } } },
        slots: {
          escape: { boatM: 2.75 },
          hands: {
            things: { idol: { place: 'hand', loose: true, pose: { p: [1, 0, 2], q: [0, 0, 0, 1] } } },
            hands: { main: { holds: 'lantern' as string | null }, other: { holds: 'idol' as string | null } },
          },
        },
      },
    };
  }
  const expected = { tick: 40, at: 'escape.away', feet: [-0.45, -1.1, 24.9], boatM: 2.75,
    tableHand: true, thingHand: true, pose: true, mainIdol: false, otherIdol: true };

  it('keeps only the first desktop departure even when Enter is accepted before any read', () => {
    const record = new FirstWalkEnding(start, true), original = departure();
    expect(record.readDeparture()).toBeNull();
    record.ended(run('escape.boat', 39), true);
    expect(record.readDeparture()).toBeNull();
    record.ended(original, true);
    record.accepted(original, 'Enter');
    record.landed(start);
    original.state.walker.feet[1] = 0;
    original.state.slots.escape.boatM = 0;
    original.state.walker.table.tools.idol = 'down';
    original.state.slots.hands.hands.other.holds = null;
    original.state.slots.hands.things.idol.pose.q[3] = 0;
    record.ended(original, true);
    const result = record.readDeparture();
    expect(result).toStrictEqual(expected);
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result!.feet)).toBe(true);
    expect(Reflect.set(result!, 'tick', 41)).toBe(false);
    expect(Reflect.set(result!.feet!, 0, 9)).toBe(false);
    expect(record.readDeparture()).toBe(result);
    expect(record.read()).toStrictEqual({ ...entered, landingAt: 0 });
  });

  it('retains contrary ownership and actual travel without inferring success from the table or grip', () => {
    for (const main of [true, false]) for (const other of [true, false]) {
      const record = new FirstWalkEnding(start, true), trial = departure();
      const palms = trial.state.slots.hands.hands;
      palms.main.holds = main ? 'idol' : null;
      palms.other.holds = other ? 'idol' : 'lantern';
      trial.state.slots.escape.boatM = 0;
      record.ended(trial, true);
      expect(record.readDeparture()).toStrictEqual({ ...expected, boatM: 0, mainIdol: main, otherIdol: other });
      expect(record.read()).toStrictEqual(ended);
    }
    const record = new FirstWalkEnding(start, true), trial = departure();
    trial.state.walker.table.tools.idol = 'down';
    trial.state.slots.hands.things.idol.place = 'found';
    record.ended(trial, true);
    expect(record.readDeparture()).toStrictEqual({ ...expected, tableHand: false, thingHand: false, pose: false });
  });

  it('does not use the table to complete a missing thing, or use the thing to repair the table', () => {
    const trial = departure(), { walker, slots } = trial.state;
    const { hands } = slots;
    for (const [place, tableHand] of [['down', false], ['unknown', null]] as const) {
      const record = new FirstWalkEnding(start, true);
      const table = { ...walker.table, tools: { idol: place } };
      record.ended({ ...trial, state: { ...trial.state, walker: { ...walker, table } } }, true);
      expect(record.readDeparture()).toStrictEqual({ ...expected, tableHand });
    }
    const missing = new FirstWalkEnding(start, true);
    missing.ended({ ...trial, state: { ...trial.state, slots: { ...slots, hands: { ...hands, things: {} } } } }, true);
    expect(missing.readDeparture()).toStrictEqual({ ...expected, thingHand: null, pose: null });
    const broken = new FirstWalkEnding(start, true);
    hands.things.idol.pose.p = new Array<number>(3);
    broken.ended(trial, true);
    expect(broken.readDeparture()).toStrictEqual({ ...expected, pose: null });
  });

  it('distinguishes missing fields from explicit negatives and never fills a gap at a later tick', () => {
    const trial = departure(), record = new FirstWalkEnding(start, true);
    const state = { ...trial.state, slots: { hands: {
      things: { idol: { place: 'hand', pose: null } }, hands: { main: { holds: null }, other: {} },
    } } };
    record.ended({ ...trial, state }, true);
    record.ended(trial, true);
    expect(record.readDeparture()).toStrictEqual({ ...expected, boatM: null, pose: false, otherIdol: null });
    const other = new FirstWalkEnding(start, true);
    other.ended({ ...trial, state: { ...trial.state, walker: { table: { at: 'escape.away' } }, slots: {} } }, true);
    expect(other.readDeparture()).toStrictEqual({ ...expected, boatM: null, feet: null, tableHand: null,
      thingHand: null, pose: null, mainIdol: null, otherIdol: null });
    expect(other.read()).toStrictEqual(ended);
  });

  it('does not coerce a malformed slot or report an inherited, sparse or invalid sample', () => {
    for (const feet of [[1, 2], [1, 2, 3, 4], [NaN, 0, 1], ['1', 0, 0], [0, -Infinity, 0], new Array(3)]) {
      const trial = departure(), record = new FirstWalkEnding(start, true);
      const { walker, slots } = trial.state;
      const state = { ...trial.state, walker: { ...walker, feet }, slots: { ...slots, escape: { boatM: Infinity },
        hands: { ...slots.hands, hands: { main: Object.create({ holds: 'idol' }), other: { holds: 0 } } } } };
      record.ended({ ...trial, state }, true);
      expect(record.readDeparture()).toStrictEqual({ ...expected, boatM: null, feet: null, mainIdol: null, otherIdol: null });
    }
    for (const q of [[0, 0, 0, 0], [0, 0, 0, 2], [0, 0, 1], [0, NaN, 0, 1], new Array<number>(4)]) {
      const trial = departure(), record = new FirstWalkEnding(start, true);
      trial.state.slots.hands.things.idol.pose.q = q;
      record.ended(trial, true);
      expect(record.readDeparture()).toStrictEqual({ ...expected, pose: null });
    }
  });

  it('never replaces a missed or mismatched sample, including on a later clean walk', () => {
    const trial = departure();
    for (const invalid of [away, { ...trial, inputCount: 1 }, { ...trial, state: { ...trial.state, tick: 39 } },
      { ...trial, state: { ...trial.state, preset: 'escape' } }]) {
      const record = new FirstWalkEnding(start, true);
      record.ended(invalid, true);
      record.ended(trial, true);
      record.accepted(trial, 'Enter');
      record.landed(start);
      record.ended(trial, true);
      expect(record.readDeparture()).toBeNull();
      expect(record.read()).toStrictEqual({ ...entered, landingAt: 0 });
    }
    const failed = new FirstWalkEnding(start, true);
    const bad = new Proxy({}, { getOwnPropertyDescriptor() { throw new Error('bad slot'); } });
    failed.ended({ ...trial, state: { ...trial.state, slots: bad } }, true);
    expect(failed.readDeparture()).toBeNull();
    expect(failed.read()).toStrictEqual(ended);
  });

  it('excludes headset and mixed walks independently of the original restart method', () => {
    const trial = departure();
    for (const by of ['Enter', 'triggers'] as const) {
      const mixed = new FirstWalkEnding(start, true);
      mixed.excludeDeparture();
      mixed.ended(trial, true); // Even a return without a tracked headset frame cannot re-arm it.
      mixed.accepted(trial, by);
      mixed.landed(start);
      expect(mixed.readDeparture()).toBeNull();
      expect(mixed.read()).toStrictEqual({ ...entered, restart: by, landingAt: 0 });
    }
    const vr = new FirstWalkEnding(start, true);
    vr.ended(trial);
    vr.ended(trial, true);
    expect(vr.readDeparture()).toBeNull();
    const flat = new FirstWalkEnding(start, true);
    flat.ended(trial, true);
    flat.excludeDeparture();
    flat.accepted(trial, 'triggers');
    flat.landed(start);
    expect(flat.readDeparture()).toStrictEqual(expected);
    expect(flat.read()).toStrictEqual({ ...entered, restart: 'triggers', landingAt: 0 });
  });

  it('keeps helper and nonordinary starts out and does not erase an earlier observation', () => {
    const trial = departure(), blocked = new FirstWalkEnding(start, true);
    blocked.exclude();
    for (const record of [blocked, new FirstWalkEnding(start, false), ...invalidStarts.map(s => new FirstWalkEnding(s, true))]) {
      record.ended(trial, true);
      expect(record.readDeparture()).toBeNull();
      expect(record.read()).toBeNull();
    }
    const past = new FirstWalkEnding(start, true);
    past.ended(trial, true);
    past.exclude();
    expect(past.readDeparture()).toStrictEqual(expected);
  });

  it('takes the optional sample before notification, not in info, state, the restart or a draw', () => {
    const page = read('src/capture/interface.ts');
    expect(page.match(/firstEnding\?\.ended\(/g)).toHaveLength(1);
    expect(page).toMatch(/firstEnding\?\.ended\(run, session === null && desktop\?\.touched === true &&\s+diagnostic === null && clock\.followsRealTime\);\s+\(o\.tell \?\? note\)\(words\);/);
    expect(page).toMatch(/if \(!active\) return sessionLeft\(\);\s+firstEnding\?\.excludeDeparture\(\);/);
    expect(page).toMatch(/const sessionFrame = [^{]+\{\s+firstEnding\?\.excludeDeparture\(\);/);
    expect(page).toMatch(/setDiagnostic\(name: [^{]+\{\s+firstEnding\?\.excludeDeparture\(\);/);
    expect(page).toMatch(/setTier\(name: string\): Record<string, unknown> \{\s+firstEnding\?\.excludeDeparture\(\);/);
    expect(page.match(/firstEnding\?\.exclude\(\)/g)).toHaveLength(6);
    expect(page.match(/firstEnding\?\.readDeparture\(\)/g)).toHaveLength(1);
    expect(page).toContain('firstDeparture: () => firstEnding?.readDeparture() ?? null,');
    expect(page).toContain('firstEnding: firstEnding?.read() ?? null,');
    expect(page.match(/firstDeparture/g)).toHaveLength(1);
    expect(page.indexOf('    firstDeparture:')).toBeGreaterThan(page.indexOf('  const showcase = {'));
    expect(page.indexOf('    info():')).toBeGreaterThan(page.indexOf('    firstDeparture:'));
  });
});

import { FixedClock } from '../../src/core/clock.ts';
import { walkFrameSeconds } from '../../src/capture/session-controls.ts';

describe('the headset frame that lets a resting walk go', () => {
  const walk = () => {
    const clock = new FixedClock({ tickHz: HZ, physicsSubsteps: 2, captureFps: 30, maxCatchUpTicks: 4 });
    const pause = new Pause();
    const device = new HeadsetDevice(plain(TURNS[0]));
    const inputs: TickInputs[] = [];
    clock.onTick(() => { inputs.push(device.take(STILL)); });
    const track = (upper: boolean, pushed = false, turn = false) => {
      const tracked = frame(EYES);
      tracked.hands[OTHER_HAND_SIDE] = controller(OTHER_AT, { upper }, [0, pushed ? -1 : 0], 1);
      tracked.hands[MAIN_HAND_SIDE] = controller(MAIN_AT, { upper: turn }, [pushed ? 1 : 0, 0], 1);
      device.read(tracked);
    };
    const follow = (ms: number, ended = false) => {
      let resumed = false;
      const { rest } = device.presses();
      for (let i = 0; i < rest; i += 1) {
        if (!restPressed({ live: true, underTake: false, hasRun: true, held: pause.held, ended })) continue;
        if (pause.press(PAUSE_KEY, clock) === null) resumed = true;
      }
      return clock.follow(walkFrameSeconds(ms / 1000, resumed));
    };
    device.enter();
    track(false);
    return { track, follow, inputs, pause };
  };

  it.each([8, 11, 14, 17, 67, 1230])('discards all %i ms of the release, including fractional ticks', (ms) => {
    const { track, follow, inputs, pause } = walk();
    track(true);
    expect(follow(67)).toBe(0);
    expect(pause.held).toBe(true);
    track(false);
    expect(follow(67)).toBe(0);
    track(true, true);
    expect(follow(ms)).toBe(0);
    expect(pause.held).toBe(false);
    expect(inputs).toHaveLength(0);
    track(false);
    expect(follow(10)).toBe(0);
    track(false);
    expect(follow(10)).toBe(1);
    expect(inputs[0]).toMatchObject({ move: STILL.move, turnDeg: 0, grip: { main: true, other: true } });
    track(false, true);
    expect(follow(17)).toBe(1);
    expect(inputs[1]!.move.forward).toBeGreaterThan(0);
    expect(inputs[1]!.turnDeg).toBe(-config.walk.turn.snapDegrees);
  });

  it('counts a queued hold and release even when the final held bit is unchanged', () => {
    const { track, follow, pause } = walk();
    track(true);
    track(false);
    track(true);
    expect(follow(67)).toBe(0);
    expect(pause.held).toBe(false);
    track(true);
    expect(follow(67)).toBe(4);
  });

  it('keeps active time on a turn change, a refused rest and a normal long frame', () => {
    const { track, follow, pause } = walk();
    track(false, false, true);
    expect(follow(10)).toBe(0);
    track(true);
    expect(follow(10, true)).toBe(1);
    expect(pause.held).toBe(false);
    track(false);
    expect(follow(67)).toBe(4);
  });

  it('records raw session time but feeds only walk time to the clock before drawing', () => {
    const page = read('src/capture/interface.ts');
    const buttons = page.slice(page.indexOf('buttonsOfFrame = () => {'), page.indexOf('saysOfFrame = () => {'));
    const changed = ['let resumed = false;', 'press < pressed.rest;', 'if (!restPressed(', 'continue;',
      'pause.press(PAUSE_KEY, clock, desktop)', 'if (!pause.held) resumed = true;', 'return resumed;'];
    let previous = -1;
    for (const step of changed) {
      const at = buttons.indexOf(step, previous + 1);
      expect(at, step).toBeGreaterThan(previous);
      previous = at;
    }
    const start = page.indexOf('const sessionFrame =');
    const body = page.slice(start, page.indexOf('showWorld();', start) + 'showWorld();'.length);
    const order = ['if (seconds !== null) sessionTimes.add(elapsedSeconds);', 'const resumed = buttonsOfFrame();',
      'if (seconds === null) return;', 'elapsedSeconds = walkFrameSeconds(seconds, resumed);',
      'if (visitorMode) clock.follow(elapsedSeconds);', 'saysOfFrame();', 'showWorld();'].map((row) => body.indexOf(row));
    expect(order.every((pos, i) => pos > (order[i - 1] ?? -1))).toBe(true);
  });
});

describe('upper buttons when a controller changes during a live session', () => {
  type Loop = Parameters<SessionManagerLike['setAnimationLoop']>[0];
  for (const main of ['left', 'right'] as const) {
    for (const side of ['left', 'right'] as const) {
      it('needs a release from the same controller on ' + side + ', main ' + main, async () => {
        const before = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
        const session = {
          finish: () => {},
          addEventListener(_kind: 'end', listener: () => void) { this.finish = listener; },
          async end() { this.finish(); },
        };
        const manager: SessionManagerLike & { loop: Loop } = {
          enabled: true, loop: null,
          setReferenceSpaceType() {},
          async setSession() {},
          getReferenceSpace: () => 'floor',
          setAnimationLoop(loop) { this.loop = loop; },
        };
        const device = new HeadsetDevice(plain('snap'));
        try {
          Object.defineProperty(globalThis, 'navigator', {
            configurable: true, value: { xr: { requestSession: async () => session } },
          });
          const visit = await enterSession(device, manager, () => {}, () => {}, main);
          try {
            const f = webFrame({});
            const sources = Array.from(f.session.inputSources);
            const a = sources.find(s => s.handedness === side)!;
            const b = { ...a }; // Different source, same side, grip space and pad.
            const peer = sources.find(s => s.handedness !== side)!;
            const upper = (source: typeof a, pressed: boolean) => {
              Object.assign(source[PAD_OF_SOURCE]!.buttons[FACE_BUTTONS.upper], { pressed, value: pressed ? 1 : 0 });
            };
            let ms = 0;
            const send = (...local: (typeof a)[]) => manager.loop!(ms++, { ...f, session: { inputSources: [...local, peer] } });
            const none = { turn: 0, rest: 0 };
            const turn = { turn: 1, rest: 0 };
            const rest = { turn: 0, rest: 1 };
            const localPress = side === main ? turn : rest;

            send(a);
            upper(b, true);
            peer[PAD_OF_SOURCE] = { ...peer[PAD_OF_SOURCE]! }; // Same source, fresh pad.
            upper(peer, true);
            send(b);
            expect(device.presses()).toEqual(side === main ? rest : turn);
            expect(device.turn).toBe(side === main ? 'snap' : 'smooth');
            send(b);
            send(a); // Returning held cannot reuse the old release either.
            expect(device.presses()).toEqual(none);
            upper(b, false);
            send(b);
            device.again(); // Starting the walk over is not a new session.
            upper(b, true);
            send(b);
            expect([device.presses(), device.turn]).toEqual([localPress, 'smooth']);

            const pad = a[PAD_OF_SOURCE]!;
            a[PAD_OF_SOURCE] = { ...pad, buttons: pad.buttons.map(button => ({ ...button })) };
            for (const pair of [[a, b], [b, a]]) {
              upper(a, false);
              upper(b, false);
              send(b);
              upper(b, true);
              send(...pair); // Neither a press of B nor a release of A, in either order.
              expect(device.presses()).toEqual(none);
              upper(a, true);
              send(a);
              expect(device.presses()).toEqual(none);
              upper(a, false);
              send(a);
              upper(a, true);
              send(a);
              expect(device.presses()).toEqual(localPress);
            }

            upper(b, false);
            send(b, { ...a, gripSpace: undefined }); // An unlocated rival still makes the release uncertain.
            upper(b, true);
            send(b);
            expect(device.presses()).toEqual(none);
          } finally { await visit.leave(); }
        } finally {
          if (before) Object.defineProperty(globalThis, 'navigator', before);
          else delete (globalThis as { navigator?: unknown }).navigator;
        }
      });
    }
  }

  it('keeps live identity private and separate from authored upper button readings', () => {
    const device = new HeadsetDevice(plain('snap'));
    const web = webFrame({});
    const live = () => readTracked(web, 'floor', 'live')!;
    const sample = () => readTracked(web, 'floor')!;
    const upper = Array.from(web.session.inputSources).find(s => s.handedness === MAIN_HAND_SIDE)![PAD_OF_SOURCE]!.buttons[FACE_BUTTONS.upper];
    expect(live()).toStrictEqual(sample());
    device.read(sample());
    upper.pressed = true;
    device.read(live());
    expect(device.presses()).toEqual({ turn: 0, rest: 0 });
    upper.pressed = false;
    device.read(live());
    upper.pressed = true;
    device.read(sample());
    expect(device.presses()).toEqual({ turn: 0, rest: 0 });
    upper.pressed = false;
    device.read(sample());
    upper.pressed = true;
    device.read(sample());
    expect(device.presses()).toEqual({ turn: 1, rest: 0 });
  });
});
