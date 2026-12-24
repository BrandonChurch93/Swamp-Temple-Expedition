// The inputs of a headset (kit/05-ARCHITECTURE.md, Modes; kit/08-BUILD-ORDER.md, Phase 2, step 2): what a
// WebXR session tracks becomes the inputs of a tick as the contract of src/walk/ has them, and nothing else of
// the session reaches the state. The tracked head and hands are poses in the session's floor space, which is
// the rig's frame of the contract; the stick of the other hand is the move asked for, the stick of the main
// hand is the turn asked for, after `walk.turn`; a controller's squeeze or a tracked hand's pinch closes the
// hand. The tick of src/walk/ moves the walker: no movement, grabbing or physics of any toolkit does.
//
// The face buttons of a controller (the lead's ruling SS-10 of Dec 14, 2026; the places are those of the layout
// WebXR calls xr-standard), named by the main hand and the other hand and never by left and right:
//   - the main hand's lower face button (button 4), HELD, lowers the head and both hands with it, smoothly
//     (engine.headsetLowerMps) down to the height the desktop's key lowers the head to (engine.desktopLoweredHeadM);
//     let go, they come up at the same speed. The walk reads the lowered head as it reads the desktop's;
//   - the main hand's upper face button (button 5), pressed once, changes the way the stick turns the walker;
//   - the other hand's upper face button (button 5), pressed once, asks the walk to rest, and once more to go on:
//     the device counts the press, and the page holds the walk by its own rule (./pause.ts).
// The triggers (button 0) of a controller do one thing and nothing else anywhere in the walk: both held at the
// walk's end start it again (./ending.ts). No tick reads them: `take` gives the walk nothing of a trigger.
// A bare hand has its pinch alone: it walks, turns, lowers, rests and changes nothing.
// Which side the main hand is on is a value read once, when a session is entered (`enter`): the whole map swaps
// with it. Until a control of the start page gives it, it is the constant of ./hand-side.ts.
//
// The lift (the lead's ruling SS-10 of Dec 14, 2026, point 8, a trial): a wearer whose head stands lower than
// walk.eyeHeightM by more than a margin is lifted, head and hands, so that the walk reads his eyes at
// walk.eyeHeightM. What is read is the greatest height of his head over the first seconds the walk runs in the
// session (engine.headsetLiftSeconds): a head that starts bent and stands up within them gets no lift. It comes
// at the speed the button lowers the head by.
// The lift is one walk's, and has a way back down (the lead's ruling SS-19 of Dec 14, 2026, point 2; SS-20):
//   - a walk that is started again begins with no lift, at once, and with a new read (`again`): the page calls it
//     at the tick of the start-again, where a session's eyes are in the page's own dark;
//   - within one walk the lift never leaves him higher than it first laid him, which is walk.eyeHeightM: once he
//     has held a higher head of his own than the lift was sized for, through engine.headsetLiftBackSeconds
//     without a break, the lift's size becomes what keeps the LOWEST head of that time at walk.eyeHeightM, or
//     none, and the lift comes down to it at its own speed. A head that dips back under within the time starts
//     the count anew. The size never grows again in that walk: sitting down again raises nobody.
// How any of it feels in a real headset is UNKNOWN.
//
// The entry (the lead's ruling of Dec 3, 2026, way C): the session is asked of WebXR itself, and the page's own
// renderer enters it through three's `renderer.xr`, on the page's one context: one drawer, the same list of
// things as the flat view. The SDK (@iwsdk/core) is installed and is not in the page: the page imports nothing
// of it. The emulator of the tests (iwer) is a dev dependency of its own. A run in the emulator is an emulator run.
import type { HandName, Pose, TickInputs } from '../walk/contract.ts';
import { MAIN_HAND_SIDE, type Side } from './hand-side.ts';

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
  /**
   * The lowering of the head by the main hand's lower face button: how fast (engine.headsetLowerMps, metres a
   * second) and down to which height of the head over the floor (engine.desktopLoweredHeadM). Left out: no button
   * lowers the head.
   */
  lower?: { mps: number; toHeadM: number };
  /**
   * The lift of a wearer whose head stands low: over how many seconds of the walk's ticks in a session the
   * greatest height of his head is read (engine.headsetLiftSeconds), how much lower than `eyeHeightM`
   * (walk.eyeHeightM) that height must be for a lift (engine.headsetLiftMarginM; no lower, no lift), and how fast
   * the lift comes and goes (engine.headsetLowerMps, metres a second). `backSeconds` is for how long, without a
   * break, a head higher than the lift was sized for must be held before the lift comes down to fit it
   * (engine.headsetLiftBackSeconds). Left out: nobody is lifted.
   */
  lift?: { seconds: number; marginM: number; eyeHeightM: number; mps: number; backSeconds: number };
}

/**
 * The lift a head gets whose greatest height over the read was `highestM`: up to `eyeHeightM` where it stands
 * lower than that by more than the margin, and none otherwise. Never less than none.
 */
export function liftFor(highestM: number, eyeHeightM: number, marginM: number): number {
  return Number.isFinite(highestM) && highestM < eyeHeightM - marginM ? eyeHeightM - highestM : 0;
}

/** A controller's two face buttons, pressed or not: in xr-standard the lower is button 4 (A, X), the upper button 5 (B, Y). */
export interface FaceButtons {
  lower: boolean;
  upper: boolean;
}

/** One tracked hand: a controller in it, or the bare hand. */
export interface TrackedHand {
  pose: Pose;
  kind: 'controller' | 'hand';
  /** How far it is closed, 0 to 1: a controller's squeeze, a bare hand's pinch. */
  closed01: number;
  /** A controller's stick: to the right, and towards the walker (as WebXR gives it); null for a bare hand. */
  stick: [x: number, y: number] | null;
  /** A controller's face buttons, named only where one of them is pressed; left out for a bare hand, which has none, and wherever none is pressed. */
  face?: FaceButtons;
}

/** What a session tracks at one frame, in its floor space: +y up, -z ahead, metres. */
export interface Tracked {
  head: Pose;
  hands: Partial<Record<Side, TrackedHand>>;
}

// A squeeze can still be sampled when the grip pose cannot. Keep that evidence off the
// public frame: an unlocated controller is not a tracked hand. Ambiguous sides count as none.
interface Squeeze { source: InputSourceLike; gripSpace: unknown; floor: unknown; value: number }
type Squeezes = Partial<Record<Side, Squeeze | null>>;
const squeezesOf = new WeakMap<Tracked, Squeezes>();
// Authored controllers omit face for released buttons. Only a missing live reading is unknown.
const upperUnknown = new WeakSet<TrackedHand>();
// Keep live identity off the public frame. Two distinct controllers on one side make it ambiguous.
type UpperSources = Partial<Record<Side, InputSourceLike | null>>;
const upperSourcesOf = new WeakMap<Tracked, UpperSources>();

/** The side of each hand of the walk, for a main hand on that side: the whole map of the device follows it. */
export const sidesFor = (main: Side): Record<HandName, Side> => ({ main, other: main === 'right' ? 'left' : 'right' });

/** What the device counted of the buttons that are pressed once, since it was last asked: how often each was pressed. */
export interface Presses {
  /** The other hand's upper face button: the walk is asked to rest, or to go on. */
  rest: number;
  /** The main hand's upper face button: the way the stick turns the walker was changed, each time to the other of TURNS. */
  turn: number;
}

/** The headset as a device: `read` takes what a frame of the session tracked, `take` gives the inputs of the tick made now. It reads no clock. */
export class HeadsetDevice {
  private n: HeadsetNumbers;
  private tracked: Tracked | null = null;
  private currentView = false;
  private framesAtEntry = 0;
  private squeezes?: Squeezes;
  private held: Partial<Record<Side, { squeeze: Squeeze; pose: Pose }>> = {};
  /** How far each controller's trigger was pulled at the newest frame, by its side (readTriggers); none before the first. */
  private triggers: Partial<Record<Side, number>> = {};
  /** A release or tracking gap must survive a new pull before the next ending tick. */
  private triggerBreak = false;
  /** Newest live sources, and the ones present since the first counted ending tick. */
  private triggerFrame: TriggerSources | undefined;
  private triggerHold: TriggerSources | undefined;
  /** A snap turn is one turn a flick: the stick must come back to rest before the next. */
  private snapArmed = true;
  /** Which side each hand of the walk is on: read once, when a session is entered (`enter`); the constant's before that. */
  private sideOf: Record<HandName, Side> = sidesFor(MAIN_HAND_SIDE);
  /** How far the head and both hands are laid lower than the session tracks them, by the button that lowers the head: metres, 0 or more. */
  private loweredM = 0;
  /** The lift of this walk: how many ticks of the read were made, the greatest height of the head in them, the lift's size (null until the read is over), and how much of it stands now. */
  private liftRead = 0;
  private liftHighestM = Number.NEGATIVE_INFINITY;
  private liftToM: number | null = null;
  private liftedM = 0;
  /**
   * The lift's way back down: the head the lift's size was last made for (the read's greatest, then the lowest of
   * a time he stood higher), for how many ticks in a row his head has stood higher than that, and the lowest
   * head among those ticks.
   */
  private liftForHeadM = Number.NEGATIVE_INFINITY;
  private liftHigherTicks = 0;
  private liftHigherLowestM = Number.POSITIVE_INFINITY;
  /** Only a known release arms the next press. Authored frames identify a controller by side alone. */
  private upperReleasedBy: Partial<Record<Side, InputSourceLike | 'authored'>> = {};
  private pressed: Presses = { rest: 0, turn: 0 };
  /** True once a frame of a session was read: from then on the device makes the ticks. */
  touched = false;
  /** How many frames of a session were read so far. */
  frames = 0;

  constructor(numbers: HeadsetNumbers) {
    if (!(TURNS as readonly string[]).includes(numbers.turn)) throw new Error(`walk.turn.headset is "${numbers.turn}": the headset turns by "snap" or "smooth".`);
    this.n = numbers;
  }

  /** A held picture behind a system menu is not a fresh view of this visit. */
  get viewerReady(): boolean {
    return this.currentView;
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

  /**
   * A session is entered: the side of the main hand is read here, once, and holds until the next session is
   * entered. What a button held or counted before is gone: the head stands at its own height, no press waits,
   * and a button that is down at the session's first frame presses nothing until it was let go.
   */
  enter(mainSide: Side = MAIN_HAND_SIDE): void {
    this.framesAtEntry = this.frames;
    this.currentView = false;
    this.tracked = null;
    this.triggers = {};
    this.triggerBreak = false;
    this.triggerFrame = undefined;
    this.triggerHold = undefined;
    this.held = {};
    this.squeezes = undefined;
    this.sideOf = sidesFor(mainSide);
    this.loweredM = 0;
    this.liftNone();
    this.upperReleasedBy = {};
    this.pressed = { rest: 0, turn: 0 };
    this.snapArmed = true;
  }

  /** No lift, and nothing read for one: the state of the lift before the first tick of a walk. */
  private liftNone(): void {
    this.liftRead = 0;
    this.liftHighestM = Number.NEGATIVE_INFINITY;
    this.liftToM = null;
    this.liftedM = 0;
    this.liftForHeadM = Number.NEGATIVE_INFINITY;
    this.liftHigherTicks = 0;
    this.liftHigherLowestM = Number.POSITIVE_INFINITY;
  }

  /**
   * The walk was made anew while the session lives (a start-again): the lift is the start's own, none, at once and
   * not at the lift's speed, and the read begins anew with the new walk's first tick (the lead's ruling SS-19 of
   * Dec 14, 2026, point 2 (a)). A wearer whom the new read finds low is lifted again after it. What the button
   * that lowers the head has the head lower by stays, but for what would lay the head under the height the button
   * lowers it to now that no lift stands. The side of the main hand, the turn and the buttons stay as they are.
   */
  again(): void {
    this.triggerFrame = undefined;
    this.triggerHold = undefined;
    this.held = {};
    this.squeezes = undefined;
    this.liftNone();
    const lower = this.n.lower;
    const t = this.tracked;
    if (lower && t && this.loweredM > 0) this.loweredM = Math.min(this.loweredM, Math.max(0, t.head.p[1] - lower.toHeadM));
  }

  /** The side the main hand is on, as the session entered last was told; the constant's before any. */
  get mainSide(): Side {
    return this.sideOf.main;
  }

  /**
   * How far over where the session tracks them the device lays the head and both hands, in metres: the lift of
   * this session as far as it has come, less what the button that lowers the head has them lower by. Nothing
   * where neither is. The page stands a session's eyes on a rig moved by as much, so that what the wearer sees is
   * what the walk reads.
   */
  get raisedM(): number {
    return this.liftedM - this.loweredM;
  }

  /**
   * The lift of this walk: `toM` is the lift's size, null while the head is still being read; `nowM` how much of
   * it stands now; `rests` is true once the read is over and the lift stands at its size, neither coming nor going.
   * The size is made once, at the end of the read, and after that only ever made smaller (the way back down).
   */
  get lift(): { toM: number | null; nowM: number; rests: boolean } {
    return { toM: this.liftToM, nowM: this.liftedM, rests: this.liftToM !== null && this.liftedM === this.liftToM };
  }

  /** How often each button that is pressed once was pressed since this was last asked; the count starts again. */
  presses(): Presses {
    const out = this.pressed;
    this.pressed = { rest: 0, turn: 0 };
    return out;
  }

  /** For the pickup line only: a grip kept through loss of its pose is not a located hand. */
  pickupKind(name: HandName): TrackedHand['kind'] | undefined {
    if (this.frames === this.framesAtEntry) return undefined;
    const hand = this.tracked?.hands[this.sideOf[name]];
    if (!hand?.pose || !Number.isFinite(hand.closed01) || !(hand.closed01 >= this.n.gripClosed01)) return undefined;
    return hand.kind === 'controller' || hand.kind === 'hand' ? hand.kind : undefined;
  }

  read(tracked: Tracked): void {
    this.tracked = tracked;
    this.currentView = true;
    this.squeezes = squeezesOf.get(tracked);
    // A release or a change of source between ticks ends the grip even if it comes back closed.
    for (const side of ['left', 'right'] as const) {
      const was = this.held[side]?.squeeze;
      const now = this.squeezes?.[side];
      if (was && (!now || now.source !== was.source || now.gripSpace !== was.gripSpace ||
        now.floor !== was.floor || !(now.value >= this.n.gripClosed01))) delete this.held[side];
    }
    this.touched = true;
    this.frames += 1;
    // The buttons that are pressed once are read at every frame, not at a tick: a walk that rests makes no tick.
    if (this.upperPressed(tracked, this.sideOf.main)) {
      this.setTurn(TURNS[(TURNS.indexOf(this.n.turn as (typeof TURNS)[number]) + 1) % TURNS.length]);
      this.pressed.turn += 1;
    }
    if (this.upperPressed(tracked, this.sideOf.other)) this.pressed.rest += 1;
  }

  private upperPressed(tracked: Tracked, side: Side): boolean {
    const hand = tracked.hands[side];
    const down = hand?.kind === 'controller' && !upperUnknown.has(hand) ? hand.face?.upper === true : undefined;
    const sources = upperSourcesOf.get(tracked);
    const source = sources ? sources[side] : 'authored';
    const pressed = down === true && !!source && this.upperReleasedBy[side] === source;
    this.upperReleasedBy[side] = down === false && source ? source : undefined;
    return pressed;
  }

  // Only a tick with a located controller can establish or move the grip. Keep its floor
  // pose, not a pose already adjusted by the lift or lowering of an earlier tick.
  private gripPose(side: Side, hand: TrackedHand | undefined): Pose | undefined {
    const squeeze = this.squeezes?.[side];
    if (hand?.kind === 'controller' && squeeze && squeeze.value >= this.n.gripClosed01 && hand.closed01 >= this.n.gripClosed01) {
      this.held[side] = { squeeze, pose: hand.pose };
    }
    return hand?.pose ?? this.held[side]?.pose;
  }

  /** A pose as the device lays it: lower by what the button has lowered the head, and as it is where that is nothing. */
  private laid(pose: Pose): Pose {
    return this.loweredM > 0 || this.liftedM > 0 ? { p: [pose.p[0], pose.p[1] + this.liftedM - this.loweredM, pose.p[2]], q: pose.q } : pose;
  }

  /**
   * Where the device has each hand it tracks at the newest frame that was read, in the rig's frame, by the walk's
   * names of the hands: the poses `take` would lay into a tick made now, higher by the session's lift and lower by
   * what the button that lowers the head has them lower, as both stand at the newest tick. A hand the session does
   * not track is left out; null before the first frame. It reads, and changes nothing: the ticks are made by `take` alone.
   */
  hands(): Partial<Record<HandName, Pose>> | null {
    const t = this.tracked;
    if (!t) return null;
    const out: Partial<Record<HandName, Pose>> = {};
    for (const name of Object.keys(this.sideOf) as HandName[]) {
      const pose = t.hands[this.sideOf[name]]?.pose;
      if (pose) out[name] = { p: [pose.p[0], pose.p[1] + this.liftedM - this.loweredM, pose.p[2]], q: [pose.q[0], pose.q[1], pose.q[2], pose.q[3]] };
    }
    return out;
  }

  /**
   * The head as the device has it at the newest frame that was read, in the session's floor space: its height over
   * the floor is the wearer's own, and where this session lifts him, higher by the lift as far as it has come, which
   * is the height of his eyes as the walk has them while he stands. What the button that lowers the head has it
   * lower by is not in it: that lasts only while the button is held. Null before the first frame. It reads, and
   * changes nothing.
   */
  head(): Pose | null {
    const t = this.tracked;
    return t ? { p: [t.head.p[0], t.head.p[1] + this.liftedM, t.head.p[2]], q: [t.head.q[0], t.head.q[1], t.head.q[2], t.head.q[3]] } : null;
  }

  /**
   * Takes how far the controllers' triggers are pulled at a frame of the session (readTriggers). No tick reads
   * them: `take` gives the walk nothing of a trigger. The page asks of them at the walk's end alone (./ending.ts).
   */
  pull(triggers: Partial<Record<Side, number>>): void {
    this.triggers = { ...triggers };
    this.triggerFrame = triggerReports.get(triggers);
    if (!this.pairDown()) this.breakTriggerHold();
    else if (!this.triggerFrame) this.triggerHold = undefined;
    else if (this.triggerHold) {
      this.triggerHold = survivingPair(this.triggerHold, this.triggerFrame);
      if (!this.triggerHold) this.breakTriggerHold();
    }
  }

  /** Neither controller was sampled. A button held on return is not a new press. */
  lostViewer(): void {
    this.currentView = false;
    this.upperReleasedBy = {};
    this.breakTriggerHold();
  }

  breakTriggerHold(): void {
    this.triggerBreak = true;
    this.triggerHold = undefined;
  }

  takeTriggerBreak(): boolean {
    const broken = this.triggerBreak;
    this.triggerBreak = false;
    // Count from this ending tick, not from a pull during the walk.
    if (this.pairDown()) this.triggerHold ??= this.triggerFrame;
    return broken;
  }

  /**
   * True where both controllers' triggers are held down at the newest frame: each pulled as far as a hand counts
   * as closed (engine.headsetGripClosed01), or further. One alone is not both; a bare hand has no trigger.
   */
  bothTriggersDown(): boolean {
    return this.pairDown();
  }

  private pairDown(): boolean {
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
    const hand = (name: HandName): TrackedHand | undefined => t.hands[this.sideOf[name]];
    const [main, other] = [hand('main'), hand('other')];
    const mainPose = this.gripPose(this.sideOf.main, main);
    const otherPose = this.gripPose(this.sideOf.other, other);
    // The lift: over the first ticks the walk runs the greatest height of the head is read; at the last of them
    // the lift's size is made, and from the next tick on it comes, a tick's share a tick, and then stands.
    const lift = this.n.lift;
    if (lift) {
      if (this.liftToM === null) {
        this.liftHighestM = Math.max(this.liftHighestM, t.head.p[1]);
        this.liftRead += 1;
        if (this.liftRead >= Math.max(1, Math.round(lift.seconds * this.n.tickHz))) {
          this.liftToM = liftFor(this.liftHighestM, lift.eyeHeightM, lift.marginM);
          this.liftForHeadM = this.liftHighestM;
        }
      } else {
        // Towards its size, up or down, at the one speed.
        const share = lift.mps / this.n.tickHz;
        if (this.liftedM < this.liftToM) this.liftedM = Math.min(this.liftToM, this.liftedM + share);
        else if (this.liftedM > this.liftToM) this.liftedM = Math.max(this.liftToM, this.liftedM - share);
        // The way back down: while a lift has a size, a head of his own higher than the size was made for is
        // counted, tick by tick without a break; at the tick that makes the time, the size is made for the lowest
        // head of those ticks, or none, and the lift goes down to it from the next tick on. Never larger again.
        if (this.liftToM > 0 && t.head.p[1] > this.liftForHeadM) {
          this.liftHigherTicks += 1;
          this.liftHigherLowestM = Math.min(this.liftHigherLowestM, t.head.p[1]);
          if (this.liftHigherTicks >= Math.max(1, Math.round(lift.backSeconds * this.n.tickHz))) {
            this.liftForHeadM = this.liftHigherLowestM;
            this.liftToM = Math.min(this.liftToM, Math.max(0, lift.eyeHeightM - this.liftHigherLowestM));
            this.liftHigherTicks = 0;
            this.liftHigherLowestM = Number.POSITIVE_INFINITY;
          }
        } else {
          this.liftHigherTicks = 0;
          this.liftHigherLowestM = Number.POSITIVE_INFINITY;
        }
      }
    }
    // The main hand's lower face button, held, lowers the head towards the height the desktop's key lowers it to;
    // let go, the head comes up; each at the one speed, a tick's share a tick. A head that is that low already
    // goes no lower. With the button up and nothing lowered, nothing is read and nothing is changed.
    const lower = this.n.lower;
    if (lower && (this.loweredM > 0 || main?.face?.lower === true)) {
      const most = main?.face?.lower === true ? Math.max(0, t.head.p[1] + this.liftedM - lower.toHeadM) : 0;
      const share = lower.mps / this.n.tickHz;
      this.loweredM = this.loweredM < most ? Math.min(most, this.loweredM + share) : Math.max(most, this.loweredM - share);
    }
    // The other hand's stick walks: pushed away from the walker is forward.
    const move = other?.stick ? { forward: 0 - this.pushed(other.stick[1]), right: this.pushed(other.stick[0]), run: false } : { forward: 0, right: 0, run: false };
    // The main hand's stick turns: to the right is a turn to the right, less than nothing to the left.
    let turnDeg = 0;
    const x = main?.stick ? main.stick[0] : 0;
    if (this.n.turn === TURNS[0]) {
      if (main?.kind === 'controller' && main.stick && Math.abs(x) < this.n.stickDeadZone01) this.snapArmed = true;
      else if (this.snapArmed && Math.abs(x) >= this.n.snapStick01) {
        turnDeg = 0 - Math.sign(x) * this.n.snapDegrees;
        this.snapArmed = false;
      }
    } else {
      turnDeg = 0 - (this.pushed(x) * this.n.smoothDegreesPerSecond) / this.n.tickHz;
    }
    return {
      head: this.laid(t.head),
      hands: { main: mainPose ? this.laid(mainPose) : still.hands.main, other: otherPose ? this.laid(otherPose) : still.hands.other },
      grip: {
        main: (main?.closed01 ?? 0) >= this.n.gripClosed01 || (!main && mainPose !== undefined),
        other: (other?.closed01 ?? 0) >= this.n.gripClosed01 || (!other && otherPose !== undefined),
      },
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
  [PAD_OF_SOURCE]?: { buttons: readonly { value: number; pressed?: boolean }[]; axes: readonly number[] } | null;
}
export interface FrameLike {
  session: { inputSources: Iterable<InputSourceLike> };
  getViewerPose(space: unknown): { transform: RigidTransformLike } | null | undefined;
  getPose(space: unknown, base: unknown): { transform: RigidTransformLike } | null | undefined;
}

const poseOf = (t: RigidTransformLike): Pose => ({ p: [t.position.x, t.position.y, t.position.z], q: [t.orientation.x, t.orientation.y, t.orientation.z, t.orientation.w] });

/** The places of a controller's face buttons among its buttons, in xr-standard. */
export const FACE_BUTTONS = { lower: 4, upper: 5 } as const;

/** Keep missing readings private and name the face only when a button is down. */
function readFace(hand: TrackedHand, buttons: readonly { value: number; pressed?: boolean }[] | undefined): void {
  const lower = buttons?.[FACE_BUTTONS.lower]?.pressed === true;
  const upper = buttons?.[FACE_BUTTONS.upper]?.pressed;
  if (typeof upper !== 'boolean') upperUnknown.add(hand);
  if (lower || upper === true) hand.face = { lower, upper: upper === true };
}

/**
 * What a frame of a session tracks, in `space` (the floor space). In the layout WebXR calls xr-standard a
 * controller's squeeze is button 1 and its stick is axes 2 and 3; a tracked hand's pinch is button 0. A
 * controller's face buttons are buttons 4 (the lower) and 5 (the upper), read as pressed or not, and named in a
 * frame only where one of them is pressed (the lead's SS-13 of Dec 14, 2026, point 1): with none pressed a frame
 * reads key for key as it did before they were read.
 * A controller's trigger, button 0, is read beside this (readTriggers): it is no part of what a tick is made of.
 * A live session also remembers which input reported each upper button, even across pad refreshes.
 * Null while the session does not know where the head is.
 */
export function readTracked(frame: FrameLike, space: unknown, mode?: 'live'): Tracked | null {
  const viewer = frame.getViewerPose(space);
  if (!viewer) return null;
  const hands: Partial<Record<Side, TrackedHand>> = {};
  const squeezes: Squeezes = {};
  const upperSources: UpperSources | undefined = mode === 'live' ? {} : undefined;
  for (const source of frame.session.inputSources) {
    const { handedness, gripSpace } = source;
    if (handedness !== 'left' && handedness !== 'right') continue;
    const at = gripSpace ? frame.getPose(gripSpace, space) : null;
    const bare = Boolean(source.hand);
    if (upperSources && !bare) {
      const previous = upperSources[handedness];
      upperSources[handedness] = previous === undefined || previous === source ? source : null;
    }
    const pad = source[PAD_OF_SOURCE] ?? null;
    const value = pad?.buttons[bare ? 0 : 1]?.value;
    squeezes[handedness] = !(handedness in squeezes) && !bare && gripSpace && value !== undefined && Number.isFinite(value)
      ? { source, gripSpace, floor: space, value } : null;
    if (!at) continue;
    const hand: TrackedHand = {
      pose: poseOf(at.transform),
      kind: bare ? 'hand' : 'controller',
      closed01: value ?? 0,
      stick: pad && !bare && pad.axes.length >= 4 ? [pad.axes[2], pad.axes[3]] : null,
    };
    if (!bare) readFace(hand, pad?.buttons);
    hands[handedness] = hand;
  }
  const tracked = { head: poseOf(viewer.transform), hands };
  squeezesOf.set(tracked, squeezes);
  if (upperSources) upperSourcesOf.set(tracked, upperSources);
  return tracked;
}

// A snapshot has numbers, not a history. Only the live loop may compare source
// objects across frames. Keep that evidence off the public numeric record.
type TriggerSources = Record<Side, InputSourceLike[]>;
const triggerReports = new WeakMap<Partial<Record<Side, number>>, TriggerSources>();

// At least one controller on each side must have been present for the WHOLE
// hold. A, then A+B, then B is a replacement, even with no empty frame.
function survivingPair(held: TriggerSources, now: TriggerSources): TriggerSources | undefined {
  const left = held.left.filter(source => now.left.includes(source));
  const right = held.right.filter(source => now.right.includes(source));
  return left.length && right.length ? { left, right } : undefined;
}

/**
 * How far the trigger of each controller is pulled at a frame of a session, 0 to 1, by its side: in the layout
 * WebXR calls xr-standard a controller's trigger is button 0. A bare hand has no trigger (its button 0 is its
 * pinch, which closes the hand) and is left out, as is a side with no controller.
 * If controllers share a side, use its lightest pull. In the live session only, remember which sources
 * made this sample so a replacement cannot finish an earlier controller’s hold.
 */
export function readTriggers(frame: Pick<FrameLike, 'session'>, mode?: 'live'): Partial<Record<Side, number>> {
  const out: Partial<Record<Side, number>> = {};
  const sources: TriggerSources | undefined = mode === 'live' ? { left: [], right: [] } : undefined;
  for (const source of frame.session.inputSources) {
    const side = source.handedness;
    if ((side !== 'left' && side !== 'right') || source.hand) continue;
    const pad = source[PAD_OF_SOURCE];
    if (!pad) continue;
    sources?.[side].push(source);
    // A second report must never hide a release, in either order.
    const amount = pad.buttons[0]?.value ?? 0;
    const value = Number.isFinite(amount) ? amount : 0;
    out[side] = Math.min(value, out[side] ?? value);
  }
  if (sources) triggerReports.set(out, sources);
  return out;
}

/** The floor space of WebXR: its origin on the floor under the walker, which is the rig of the contract. */
const FLOOR_SPACE = 'local-floor';
/** The kind of session the walker enters. */
export const SESSION_MODE = 'immersive-vr';

interface SessionLike {
  end(): Promise<void>;
  readonly visibilityState?: 'visible' | 'visible-blurred' | 'hidden';
  addEventListener(kind: 'end' | 'visibilitychange', listener: () => void): void;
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
 * Enters an immersive session with the page's own renderer, through three's session manager. Only visible
 * frames with a viewer pose sample the device. A blurred view with a pose may still draw at zero elapsed time.
 * The first tracked frame and the first back after a tracking or visibility gap also measure zero.
 * `mainSide` is the side of the walker's main hand, read once, here: the constant of ./hand-side.ts where no
 * control has given another. Answers the way to leave. Fails loudly where the browser has no WebXR or gives no session.
 * An error escaping an active frame can stop the display loop. Notify the caller before rethrowing;
 * a missing pose is a normal gap, not a failure, and a session that has ended no longer owns the display.
 */
export async function enterSession(device: HeadsetDevice, manager: SessionManagerLike, each: (elapsedSeconds: number) => void, ended: () => void, mainSide: Side = MAIN_HAND_SIDE, onFrameFailure?: () => void, displayLife?: AbortSignal): Promise<{ leave(): Promise<void> }> {
  const stoppedDrawing = () => new Error('The page stopped drawing before session entry.');
  if (displayLife?.aborted) throw stoppedDrawing();
  const xr = xrOfBrowser();
  if (!xr) throw new Error('This browser has no WebXR (navigator.xr): no session can be entered.');
  const release = (session: SessionLike) => {
    try { void session.end().catch(() => {}); } catch { /* Keep the entry error. */ }
  };
  let granted: SessionLike | undefined;
  let stopped = false;
  let started = false;
  let installingLoop = false;
  let interrupt!: () => void;
  const interrupted = new Promise<void>(resolve => { interrupt = () => resolve(); });
  const check = () => {
    if (stopped) throw new Error('The session ended before entry.');
    if (displayLife?.aborted) throw stoppedDrawing();
  };
  // Either the event or a successful end() can arrive first. Disarm old frames before calling out.
  const finish = () => {
    if (stopped) return;
    stopped = true;
    // Until entry succeeds, the caller has no session to leave. Wake a pending bind instead.
    if (!started) return interrupt();
    try {
      manager.setAnimationLoop(null);
    } finally {
      try { device.pull({}); } finally { ended(); }
    }
  };
  try {
    displayLife?.addEventListener('abort', interrupt);
    const request = xr.requestSession(SESSION_MODE, { requiredFeatures: [FLOOR_SPACE], optionalFeatures: ['hand-tracking'] });
    const session = displayLife ? await Promise.race([request, interrupted]) : await request;
    if (!session || displayLife?.aborted) {
      // The browser can still grant the request after we stop waiting. Never bind that grant.
      void request.then(release, () => {});
      throw stoppedDrawing();
    }
    granted = session;
    session.addEventListener('end', finish);
    check();
    // The side of the main hand is read here, once, for the whole session.
    device.enter(mainSide);
    manager.setReferenceSpaceType(FLOOR_SPACE);
    check();
    await Promise.race([manager.setSession(session), interrupted]);
    check();
    let last: number | null = null;
    const gap = (): void => {
      last = null;
      device.lostViewer();
    };
    // A menu can open and close between frames. Even a return to visible breaks continuity.
    if ('visibilityState' in session) {
      session.addEventListener('visibilitychange', () => {
        if (started && !stopped) gap();
      });
      check();
    }
    installingLoop = true;
    manager.setAnimationLoop((timeMs: number, frame: FrameLike): void => {
      if (!started || stopped) return;
      try {
        const state = session.visibilityState;
        if (state === 'hidden' || state === 'visible-blurred') {
          gap();
          if (state === 'visible-blurred' && frame.getViewerPose(manager.getReferenceSpace())) each(0);
          return;
        }
        const tracked = readTracked(frame, manager.getReferenceSpace(), 'live');
        if (tracked === null) {
          gap();
          return;
        }
        device.read(tracked);
        device.pull(readTriggers(frame, 'live'));
        const elapsed = last === null ? 0 : (timeMs - last) / 1000;
        last = timeMs;
        each(elapsed);
      } catch (error) {
        if (!stopped) {
          try { onFrameFailure?.(); } catch { /* Preserve the frame error. */ }
        }
        throw error;
      }
    });
    check();
    started = true;
    let leaving: Promise<void> | null = null;
    const end = async () => {
      await session.end();
      finish();
    };
    return {
      leave() {
        if (stopped) return Promise.resolve();
        if (leaving) return leaving;
        // Share the attempt even if end() calls back synchronously. A refusal alone leaves the loop live.
        let ask!: () => void;
        leaving = new Promise<void>(resolve => { ask = () => resolve(end()); })
          .finally(() => { leaving = null; });
        ask();
        return leaving;
      },
    };
  } catch (error) {
    if (!granted) throw error;
    // Disarm this listener before cleanup: even a delayed end must not clear a later session.
    const needsEnd = !stopped;
    stopped = true;
    if (installingLoop) {
      try { manager.setAnimationLoop(null); } catch { /* Keep the entry error. */ }
    }
    try { device.pull({}); } catch { /* Still release the session. */ }
    if (needsEnd) release(granted);
    throw error;
  } finally {
    displayLife?.removeEventListener('abort', interrupt);
  }
}
