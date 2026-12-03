// The headset as a device (src/capture/headset.ts), on poses written by the test: no session is entered here.
// The run in the emulator is in tests/core/page.test.mjs.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { MAIN_HAND_SIDE, OTHER_HAND_SIDE } from '../../src/capture/hand-side.ts';
import { HeadsetDevice, PAD_OF_SOURCE, readTracked, TURNS, type FrameLike, type HeadsetNumbers, type Tracked, type TrackedHand } from '../../src/capture/headset.ts';
import type { Pose, TickInputs } from '../../src/walk/contract.ts';

const ROOT = resolve(__dirname, '..', '..');
const config = readRawConfig(ROOT) as { clock: { tickHz: number }; walk: { eyeHeightM: number; turn: { headset: string; snapDegrees: number; smoothDegreesPerSecond: number } }; engine: Record<string, number> };
const numbers = (turn = config.walk.turn.headset): HeadsetNumbers => ({
  turn,
  snapDegrees: config.walk.turn.snapDegrees,
  smoothDegreesPerSecond: config.walk.turn.smoothDegreesPerSecond,
  tickHz: config.clock.tickHz,
  stickDeadZone01: config.engine.headsetStickDeadZone01,
  snapStick01: config.engine.headsetSnapStick01,
  gripClosed01: config.engine.headsetGripClosed01,
});

const at = (x: number, y: number, z: number): Pose => ({ p: [x, y, z], q: [0, 0, 0, 1] });
const STILL: TickInputs = { head: at(0, config.walk.eyeHeightM, 0), hands: { main: at(0, config.walk.eyeHeightM, 0), other: at(0, config.walk.eyeHeightM, 0) }, grip: { main: false, other: false }, move: { forward: 0, right: 0, run: false }, turnDeg: 0 };
const controller = (pose: Pose, closed01 = 0, stick: [number, number] = [0, 0]): TrackedHand => ({ pose, kind: 'controller', closed01, stick });
/** What a session tracks, written by the test: the head, and the hands by the walker's main and other hand. */
const tracked = (head: Pose, main?: TrackedHand, other?: TrackedHand): Tracked => ({ head, hands: { ...(main ? { [MAIN_HAND_SIDE]: main } : {}), ...(other ? { [OTHER_HAND_SIDE]: other } : {}) } });

describe('the headset as a device, on written poses', () => {
  it('gives what the walk gives a still walker until a frame of a session is read', () => {
    const d = new HeadsetDevice(numbers());
    expect(d.touched).toBe(false);
    expect(d.take(STILL)).toBe(STILL);
  });

  it('hands the tracked head and hands on as they are, in the floor space, and keeps an untracked hand where the still walker has it', () => {
    const d = new HeadsetDevice(numbers());
    const head: Pose = { p: [0.1, 1.58, -0.05], q: [0, 0.3826834323650898, 0, 0.9238795325112867] };
    d.read(tracked(head, controller(at(0.25, 1.1, -0.4))));
    expect(d.touched).toBe(true);
    const got = d.take(STILL);
    expect(got.head).toEqual(head);
    expect(got.hands.main).toEqual(at(0.25, 1.1, -0.4));
    expect(got.hands.other).toEqual(STILL.hands.other);
    expect(got.move).toEqual({ forward: 0, right: 0, run: false });
    expect(got.turnDeg).toBe(0);
  });

  it('closes a hand at the squeeze of its controller or the pinch of the bare hand, past the share the config gives', () => {
    const d = new HeadsetDevice(numbers());
    const g = config.engine.headsetGripClosed01;
    d.read(tracked(at(0, 1.6, 0), controller(at(0.2, 1, -0.3), g - 0.01), { pose: at(-0.2, 1, -0.3), kind: 'hand', closed01: 1, stick: null }));
    expect(d.take(STILL).grip).toEqual({ main: false, other: true });
    d.read(tracked(at(0, 1.6, 0), controller(at(0.2, 1, -0.3), g)));
    expect(d.take(STILL).grip).toEqual({ main: true, other: false });
  });

  it('walks by the stick of the other hand: away from the walker is forward, and nothing inside the dead zone', () => {
    const d = new HeadsetDevice(numbers());
    d.read(tracked(at(0, 1.6, 0), undefined, controller(at(-0.2, 1, -0.3), 0, [0.5, -1])));
    expect(d.take(STILL).move).toEqual({ forward: 1, right: 0.5, run: false });
    d.read(tracked(at(0, 1.6, 0), undefined, controller(at(-0.2, 1, -0.3), 0, [config.engine.headsetStickDeadZone01 / 2, 0.01])));
    expect(d.take(STILL).move).toEqual({ forward: 0, right: 0, run: false });
  });

  it('turns by a snap as walk.turn has it: one turn of snapDegrees a flick of the main hand\'s stick, and none until the stick has come back', () => {
    expect(config.walk.turn.headset).toBe('snap');
    const d = new HeadsetDevice(numbers());
    const flick = (x: number) => d.read(tracked(at(0, 1.6, 0), controller(at(0.2, 1, -0.3), 0, [x, 0])));
    flick(1);
    expect(d.take(STILL).turnDeg).toBe(-config.walk.turn.snapDegrees);
    expect(d.take(STILL).turnDeg).toBe(0);
    flick(0.9);
    expect(d.take(STILL).turnDeg).toBe(0);
    flick(0);
    expect(d.take(STILL).turnDeg).toBe(0);
    flick(-1);
    expect(d.take(STILL).turnDeg).toBe(config.walk.turn.snapDegrees);
    // A lean short of a flick turns nothing.
    flick(0);
    d.take(STILL);
    flick(config.engine.headsetSnapStick01 - 0.05);
    expect(d.take(STILL).turnDeg).toBe(0);
  });

  it('turns smoothly where the walker switched that on: smoothDegreesPerSecond at a full push, a tick\'s share each tick', () => {
    const d = new HeadsetDevice(numbers('smooth'));
    d.read(tracked(at(0, 1.6, 0), controller(at(0.2, 1, -0.3), 0, [1, 0])));
    let turned = 0;
    for (let i = 0; i < config.clock.tickHz; i += 1) turned += d.take(STILL).turnDeg;
    expect(turned).toBeCloseTo(-config.walk.turn.smoothDegreesPerSecond, 9);
    expect(() => new HeadsetDevice(numbers('glide'))).toThrow(/turns by "snap" or "smooth"/);
    // The two ways have their names in one place, and the config's own way is one of them.
    expect([...TURNS]).toContain(config.walk.turn.headset);
    expect(TURNS.length).toBe(2);
    for (const way of TURNS) expect(() => new HeadsetDevice(numbers(way))).not.toThrow();
  });

  it('lets the walker switch the way the stick turns him while he walks: smooth on, and back to the snap; a word that is no way to turn is refused', () => {
    const d = new HeadsetDevice(numbers(TURNS[0]));
    const pushed = tracked(at(0, 1.6, 0), controller(at(0.2, 1, -0.3), 0, [1, 0]));
    const rest = tracked(at(0, 1.6, 0), controller(at(0.2, 1, -0.3), 0, [0, 0]));
    const share = config.walk.turn.smoothDegreesPerSecond / config.clock.tickHz;
    d.read(pushed);
    expect(d.take(STILL).turnDeg).toBeCloseTo(0 - config.walk.turn.snapDegrees, 9);
    d.setTurn(TURNS[1]);
    expect(d.turn).toBe(TURNS[1]);
    expect(d.take(STILL).turnDeg).toBeCloseTo(0 - share, 9);
    expect(d.take(STILL).turnDeg).toBeCloseTo(0 - share, 9);
    // Back to the snap with the stick at rest: the next flick is one snap.
    d.read(rest);
    d.setTurn(TURNS[0]);
    expect(d.take(STILL).turnDeg).toBeCloseTo(0, 9);
    d.read(pushed);
    expect(d.take(STILL).turnDeg).toBeCloseTo(0 - config.walk.turn.snapDegrees, 9);
    expect(d.take(STILL).turnDeg).toBeCloseTo(0, 9);
    expect(() => d.setTurn('sideways')).toThrow(/is not a way to turn/);
  });

  it('reads a frame of a session by the layout WebXR gives a controller and a bare hand', () => {
    const space = { name: 'floor' };
    const grip = { right: { name: 'right grip' }, left: { name: 'left grip' } };
    const transform = (p: number[]) => ({ transform: { position: { x: p[0], y: p[1], z: p[2] }, orientation: { x: 0, y: 0, z: 0, w: 1 } } });
    const frame: FrameLike = {
      session: {
        inputSources: [
          { handedness: 'right', gripSpace: grip.right, [PAD_OF_SOURCE]: { buttons: [{ value: 0.2 }, { value: 0.9 }], axes: [0, 0, 0.7, -0.4] } },
          { handedness: 'left', gripSpace: grip.left, hand: {}, [PAD_OF_SOURCE]: { buttons: [{ value: 1 }], axes: [] } },
          { handedness: 'none', gripSpace: {}, [PAD_OF_SOURCE]: null },
        ],
      },
      getViewerPose: (s) => (s === space ? transform([0, 1.6, 0]) : null),
      getPose: (s, base) => (base !== space ? null : s === grip.right ? transform([0.2, 1, -0.3]) : s === grip.left ? transform([-0.2, 1.1, -0.3]) : null),
    };
    expect(readTracked(frame, space)).toEqual({
      head: at(0, 1.6, 0),
      hands: {
        right: { pose: at(0.2, 1, -0.3), kind: 'controller', closed01: 0.9, stick: [0.7, -0.4] },
        left: { pose: at(-0.2, 1.1, -0.3), kind: 'hand', closed01: 1, stick: null },
      },
    });
    expect(readTracked(frame, {})).toBeNull();
  });
});
