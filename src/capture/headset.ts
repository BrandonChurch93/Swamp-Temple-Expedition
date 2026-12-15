// The inputs of a headset (kit/05-ARCHITECTURE.md, Modes; kit/08-BUILD-ORDER.md, Phase 2, step 2): what a
// WebXR session tracks becomes the inputs of a tick as the contract of src/walk/ has them, and nothing else of
// the session reaches the state. The tracked head and hands are poses in the session's floor space, which is
// the rig's frame of the contract; the stick of the other hand is the move asked for, the stick of the main
// hand is the turn asked for, after `walk.turn`; a controller's squeeze or a tracked hand's pinch closes the
// hand. The tick of src/walk/ moves the walker: no movement, grabbing or physics of any toolkit does.
//
// The entry (the lead's ruling of Dec 3, 2026, way C): the session is asked of WebXR itself, and the page's own
// renderer enters it through three's `renderer.xr`, on the page's one context: one drawer, the same list of
// things as the flat view. The SDK (@iwsdk/core) is installed and is not in the page: the page imports nothing
// of it. The emulator of the tests (iwer) is a dev dependency of its own. A run in the emulator is an emulator run.
import type { HandName, Pose, TickInputs } from '../walk/contract.ts';
import { MAIN_HAND_SIDE, OTHER_HAND_SIDE, type Side } from './hand-side.ts';

/**
 * The two ways the main hand's stick turns the walker (walk.turn): by a snap, the default, or smoothly, the
 * option the walker can switch on (walk.turn.smoothNote). The word of the page's address that switches is TURN_WORD.
 */
export const TURNS = ['snap', 'smooth'] as const;
export const TURN_WORD = 'turn';

/** The numbers of the headset, from `walk.turn`, `clock` and `engine` in config/showcase.json. */
export interface HeadsetNumbers {
  /** One of TURNS: walk.turn.headset, or the way the walker switched on by the page's address. */
  turn: string;
  snapDegrees: number;
  smoothDegreesPerSecond: number;
  tickHz: number;
  /** engine.headsetStickDeadZone01 */
  stickDeadZone01: number;
  /** engine.headsetSnapStick01 */
  snapStick01: number;
  /** engine.headsetGripClosed01 */
  gripClosed01: number;
}

/** One tracked hand: a controller in it, or the bare hand. */
export interface TrackedHand {
  pose: Pose;
  kind: 'controller' | 'hand';
  /** How far it is closed, 0 to 1: a controller's squeeze, a bare hand's pinch. */
  closed01: number;
  /** A controller's stick: to the right, and towards the walker (as WebXR gives it); null for a bare hand. */
  stick: [x: number, y: number] | null;
}

/** What a session tracks at one frame, in its floor space: +y up, -z ahead, metres. */
export interface Tracked {
  head: Pose;
  hands: Partial<Record<Side, TrackedHand>>;
}

const SIDE_OF: Record<HandName, Side> = { main: MAIN_HAND_SIDE, other: OTHER_HAND_SIDE };

/** The headset as a device: `read` takes what a frame of the session tracked, `take` gives the inputs of the tick made now. It reads no clock. */
export class HeadsetDevice {
  private n: HeadsetNumbers;
  private tracked: Tracked | null = null;
  /** How far each controller's trigger was pulled at the newest frame, by its side (readTriggers); none before the first. */
  private triggers: Partial<Record<Side, number>> = {};
  /** A snap turn is one turn a flick: the stick must come back to rest before the next. */
  private snapArmed = true;
  /** True once a frame of a session was read: from then on the device makes the ticks. */
  touched = false;
  /** How many frames of a session were read so far. */
  frames = 0;

  constructor(numbers: HeadsetNumbers) {
    if (!(TURNS as readonly string[]).includes(numbers.turn)) throw new Error(`walk.turn.headset is "${numbers.turn}": the headset turns by "snap" or "smooth".`);
    this.n = numbers;
  }

  /** The way the stick turns the walker now: one of TURNS. */
  get turn(): string {
    return this.n.turn;
  }

  /** The walker switches the way the stick turns him (walk.turn.smoothNote). */
  setTurn(turn: string): void {
    if (!(TURNS as readonly string[]).includes(turn)) throw new Error(`"${turn}" is not a way to turn (${TURNS.join(', ')}).`);
    this.n = { ...this.n, turn };
    this.snapArmed = true;
  }

  read(tracked: Tracked): void {
    this.tracked = tracked;
    this.touched = true;
    this.frames += 1;
  }

  /**
   * Where the device has each hand it tracks at the newest frame that was read, in the rig's frame, by the walk's
   * names of the hands: the poses `take` would lay into a tick made now. A hand the session does not track is
   * left out; null before the first frame. It reads, and changes nothing: the ticks are made by `take` alone.
   */
  hands(): Partial<Record<HandName, Pose>> | null {
    const t = this.tracked;
    if (!t) return null;
    const out: Partial<Record<HandName, Pose>> = {};
    for (const name of Object.keys(SIDE_OF) as HandName[]) {
      const pose = t.hands[SIDE_OF[name]]?.pose;
      if (pose) out[name] = { p: [pose.p[0], pose.p[1], pose.p[2]], q: [pose.q[0], pose.q[1], pose.q[2], pose.q[3]] };
    }
    return out;
  }

  /**
   * The head as the device has it at the newest frame that was read, in the session's floor space: its height over
   * the floor is the wearer's own. Null before the first frame. It reads, and changes nothing.
   */
  head(): Pose | null {
    const t = this.tracked;
    return t ? { p: [t.head.p[0], t.head.p[1], t.head.p[2]], q: [t.head.q[0], t.head.q[1], t.head.q[2], t.head.q[3]] } : null;
  }

  /**
   * Takes how far the controllers' triggers are pulled at a frame of the session (readTriggers). No tick reads
   * them: `take` gives the walk nothing of a trigger. The page asks of them at the walk's end alone (./ending.ts).
   */
  pull(triggers: Partial<Record<Side, number>>): void {
    this.triggers = { ...triggers };
  }

  /**
   * True where both controllers' triggers are held down at the newest frame: each pulled as far as a hand counts
   * as closed (engine.headsetGripClosed01), or further. One alone is not both; a bare hand has no trigger.
   */
  bothTriggersDown(): boolean {
    return (['left', 'right'] as const).every((side) => (this.triggers[side] ?? 0) >= this.n.gripClosed01);
  }

  /** A stick's push along one way, with nothing inside the dead zone. */
  private pushed(value: number): number {
    return Math.abs(value) < this.n.stickDeadZone01 ? 0 : Math.max(-1, Math.min(1, value));
  }

  /**
   * The inputs of the tick that is made now. `still` is what the walk gives a walker who does nothing: a hand
   * the session does not track stays where `still` has it, and before the first frame everything does.
   */
  take(still: TickInputs): TickInputs {
    const t = this.tracked;
    if (!t) return still;
    const hand = (name: HandName): TrackedHand | undefined => t.hands[SIDE_OF[name]];
    const [main, other] = [hand('main'), hand('other')];
    // The other hand's stick walks: pushed away from the walker is forward.
    const move = other?.stick ? { forward: 0 - this.pushed(other.stick[1]), right: this.pushed(other.stick[0]), run: false } : { forward: 0, right: 0, run: false };
    // The main hand's stick turns: to the right is a turn to the right, less than nothing to the left.
    let turnDeg = 0;
    const x = main?.stick ? main.stick[0] : 0;
    if (this.n.turn === TURNS[0]) {
      if (Math.abs(x) < this.n.stickDeadZone01) this.snapArmed = true;
      else if (this.snapArmed && Math.abs(x) >= this.n.snapStick01) {
        turnDeg = 0 - Math.sign(x) * this.n.snapDegrees;
        this.snapArmed = false;
      }
    } else {
      turnDeg = 0 - (this.pushed(x) * this.n.smoothDegreesPerSecond) / this.n.tickHz;
    }
    return {
      head: t.head,
      hands: { main: main?.pose ?? still.hands.main, other: other?.pose ?? still.hands.other },
      grip: { main: (main?.closed01 ?? 0) >= this.n.gripClosed01, other: (other?.closed01 ?? 0) >= this.n.gripClosed01 },
      move,
      turnDeg,
    };
  }
}

// The parts of WebXR this file reads, by their shape, so that it leans on no typing of a package.
interface RigidTransformLike { position: { x: number; y: number; z: number }; orientation: { x: number; y: number; z: number; w: number } }
/** WebXR's own name for the buttons and sticks of an input source: the one place this folder writes it. */
export const PAD_OF_SOURCE = 'gamepad';
interface InputSourceLike {
  handedness: string;
  gripSpace?: unknown;
  hand?: unknown;
  [PAD_OF_SOURCE]?: { buttons: readonly { value: number }[]; axes: readonly number[] } | null;
}
export interface FrameLike {
  session: { inputSources: Iterable<InputSourceLike> };
  getViewerPose(space: unknown): { transform: RigidTransformLike } | null | undefined;
  getPose(space: unknown, base: unknown): { transform: RigidTransformLike } | null | undefined;
}

const poseOf = (t: RigidTransformLike): Pose => ({ p: [t.position.x, t.position.y, t.position.z], q: [t.orientation.x, t.orientation.y, t.orientation.z, t.orientation.w] });

/**
 * What a frame of a session tracks, in `space` (the floor space). In the layout WebXR calls xr-standard a
 * controller's squeeze is button 1 and its stick is axes 2 and 3; a tracked hand's pinch is button 0.
 * A controller's trigger, button 0, is read beside this (readTriggers): it is no part of what a tick is made of.
 * Null while the session does not know where the head is.
 */
export function readTracked(frame: FrameLike, space: unknown): Tracked | null {
  const viewer = frame.getViewerPose(space);
  if (!viewer) return null;
  const hands: Partial<Record<Side, TrackedHand>> = {};
  for (const source of frame.session.inputSources) {
    if (source.handedness !== 'left' && source.handedness !== 'right') continue;
    const at = source.gripSpace ? frame.getPose(source.gripSpace, space) : null;
    if (!at) continue;
    const bare = Boolean(source.hand);
    const pad = source[PAD_OF_SOURCE] ?? null;
    hands[source.handedness] = {
      pose: poseOf(at.transform),
      kind: bare ? 'hand' : 'controller',
      closed01: pad ? (pad.buttons[bare ? 0 : 1]?.value ?? 0) : 0,
      stick: pad && !bare && pad.axes.length >= 4 ? [pad.axes[2], pad.axes[3]] : null,
    };
  }
  return { head: poseOf(viewer.transform), hands };
}

/**
 * How far the trigger of each controller is pulled at a frame of a session, 0 to 1, by its side: in the layout
 * WebXR calls xr-standard a controller's trigger is button 0. A bare hand has no trigger (its button 0 is its
 * pinch, which closes the hand) and is left out, as is a side with no controller.
 */
export function readTriggers(frame: Pick<FrameLike, 'session'>): Partial<Record<Side, number>> {
  const out: Partial<Record<Side, number>> = {};
  for (const source of frame.session.inputSources) {
    if (source.handedness !== 'left' && source.handedness !== 'right') continue;
    if (source.hand) continue;
    const pad = source[PAD_OF_SOURCE] ?? null;
    if (pad) out[source.handedness] = pad.buttons[0]?.value ?? 0;
  }
  return out;
}

/** The floor space of WebXR: its origin on the floor under the walker, which is the rig of the contract. */
const FLOOR_SPACE = 'local-floor';
/** The kind of session the walker enters. */
export const SESSION_MODE = 'immersive-vr';

interface SessionLike {
  end(): Promise<void>;
  addEventListener(kind: 'end', listener: () => void): void;
}
interface XrLike {
  requestSession(mode: string, init: { requiredFeatures: string[]; optionalFeatures: string[] }): Promise<SessionLike>;
  isSessionSupported?(mode: string): Promise<boolean>;
}
const xrOfBrowser = (): XrLike | undefined => (navigator as unknown as { xr?: XrLike }).xr;

/**
 * The part of three's session manager (`renderer.xr`) the page uses, by its shape: the page's own renderer
 * enters the session through it, on the page's one context.
 */
export interface SessionManagerLike {
  enabled: boolean;
  setReferenceSpaceType(kind: string): void;
  setSession(session: unknown): Promise<void>;
  getReferenceSpace(): unknown;
  setAnimationLoop(each: ((timeMs: number, frame: FrameLike) => void) | null): void;
}

/**
 * True where the browser says it can give the kind of session the walker enters. It asks, and starts nothing.
 * `allowed` is what the page's policy says of the feature a session needs (./host.ts, readHost): where that is
 * false the browser is not asked, because asking there makes it write an error into the console, and the
 * answer is known: no session. Where it is true, or could not be read (null), the browser is asked.
 */
export async function sessionOffered(allowed: boolean | null = null): Promise<boolean> {
  if (allowed === false) return false;
  const xr = xrOfBrowser();
  if (!xr || !xr.isSessionSupported) return false;
  try {
    return (await xr.isSessionSupported(SESSION_MODE)) === true;
  } catch {
    return false;
  }
}

/**
 * Enters an immersive session with the page's own renderer, through three's session manager, and reads every
 * frame of it into the device. `each` is called inside every frame of the session, after the device was read,
 * with the frame's own time and the time since the frame before it: there the page steps and draws.
 * Answers the way to leave. Fails loudly where the browser has no WebXR or gives no session.
 */
export async function enterSession(device: HeadsetDevice, manager: SessionManagerLike, each: (elapsedSeconds: number) => void, ended: () => void): Promise<{ leave(): Promise<void> }> {
  const xr = xrOfBrowser();
  if (!xr) throw new Error('This browser has no WebXR (navigator.xr): no session can be entered.');
  const session = await xr.requestSession(SESSION_MODE, { requiredFeatures: [FLOOR_SPACE], optionalFeatures: ['hand-tracking'] });
  manager.setReferenceSpaceType(FLOOR_SPACE);
  await manager.setSession(session);
  let on = true;
  let last: number | null = null;
  session.addEventListener('end', () => {
    on = false;
    manager.setAnimationLoop(null);
    // No session, no trigger held: a hold does not reach over into the next session.
    device.pull({});
    ended();
  });
  manager.setAnimationLoop((timeMs: number, frame: FrameLike): void => {
    if (!on) return;
    const tracked = readTracked(frame, manager.getReferenceSpace());
    if (tracked) device.read(tracked);
    device.pull(readTriggers(frame));
    const elapsed = last === null ? 0 : (timeMs - last) / 1000;
    last = timeMs;
    each(elapsed);
  });
  return { leave: () => (on ? session.end() : Promise.resolve()) };
}
