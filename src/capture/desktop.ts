// The inputs of a desktop (kit/05-ARCHITECTURE.md, Modes; kit/02-SUBJECT.md, Moving and hands): the mouse
// looks and aims a hand, the keys walk, a press closes or opens a hand, one key lowers the head. All of it
// becomes the inputs of a tick as the contract of src/walk/ has them, and nothing else of the device reaches
// the state: no grab, no movement and no physics of its own. The device is read once a tick, when the tick is
// made; between two ticks it only gathers what the mouse and the keys did.
//
// The keys are named by where they lie on the keyboard (KeyboardEvent.code), not by their letter, so that
// they lie the same on every layout. DESKTOP_KEYS below is the one list of them: the page shows it, and the
// lines for README.md are the same lines.
import type { HandName, Pose, TickInputs, Vec3 } from '../walk/contract.ts';
import { handHeld, handResting, lookOf, turnOf, type HandRestKeys, type HandRestingKeys } from './hand-rest.ts';
import { mouseHold, type MouseHold } from './mouse-held.ts';
import { COVERED, STAGE_ID } from './loading.ts';

/** The numbers of the desktop, from `walk` and `engine` in config/showcase.json. */
export interface DesktopNumbers {
  /** walk.eyeHeightM: the head's height above the floor. */
  eyeHeightM: number;
  /** engine.desktopMouseDegreesPerPixel */
  mouseDegreesPerPixel: number;
  /** engine.desktopPitchLimitDegrees */
  pitchLimitDegrees: number;
  /** engine.desktopLoweredHeadM */
  loweredHeadM: number;
  /** engine.desktopHandSideM, desktopHandDownM, desktopHandNearM, desktopHandFarM, desktopHandWheelStepM */
  handSideM: number;
  handDownM: number;
  handNearM: number;
  handFarM: number;
  handWheelStepM: number;
  /**
   * engine.desktopHandRestDownM, desktopHandRestNearM: where a hand lies that the mouse and the wheel have not
   * moved. A device made without the two lays such a hand where a reach starts, as before the keys were.
   */
  handRestDownM?: number;
  handRestNearM?: number;
  /**
   * walk.turn.smoothDegreesPerSecond over clock.tickHz (`keyTurnPerTick`): how far one of the two turn keys turns
   * the view in a tick it is held, and one of the two tilt keys tilts the head, at the rate of the walker's smooth
   * turning. A device made without it turns and tilts by the mouse alone.
   */
  keyTurnDegreesPerTick?: number;
}

/** What each key and each part of the mouse does. The page lists these lines, and so does README.md. */
export const DESKTOP_KEYS: readonly { with: string; does: string }[] = [
  { with: 'Mouse', does: `looks: turns the walker and tilts the head. ${mouseHold.words}` },
  { with: 'W A S D, or the Up and Down arrows', does: 'walk: forward, left, back, right, from where the walker faces (the arrows: forward and back)' },
  { with: 'Left and Right arrows, held', does: 'turn the walker to the left and to the right, as the mouse does: all the way round, where the mouse cannot' },
  { with: 'I and K, held', does: 'tilt the head up and down, as the mouse does, between the same stops' },
  { with: 'Shift, held', does: 'run' },
  { with: 'C, held', does: 'crouch to go underwater. Look down a bit for dropped tools' },
  { with: 'Left mouse button', does: 'or F: close the main hand to grab or use. Tap again to open. Stand, tap R, look fully down (K). F: stow/take machete' },
  { with: 'Right mouse button', does: 'or G: close or open the other hand. Hold T to turn the disc' },
  { with: 'E, held, and the mouse', does: 'aims the main hand. Or hold E, then J (left) or L (right) to swing the machete. Release J or L between swings' },
  { with: 'Q, held, and the mouse', does: 'aims the other hand. Or hold Q, then J or L to swing it' },
  { with: 'Mouse wheel', does: 'adjusts reach. Tap E for the main hand or Q for the other. Tap M to reach farther or N to pull the hand nearer' },
  { with: 'R', does: 'resets hands. Stand, look fully down. G: stow/take lantern' },
  { with: 'H', does: 'shows or hides this list' },
];

const WALK_KEYS: Record<string, [forward: number, right: number]> = {
  KeyW: [1, 0], ArrowUp: [1, 0],
  KeyS: [-1, 0], ArrowDown: [-1, 0],
  KeyA: [0, -1],
  KeyD: [0, 1],
};
/** The two keys that turn the view, as the mouse does: to the left, and to the right. */
export const TURN_LEFT_KEY = 'ArrowLeft';
export const TURN_RIGHT_KEY = 'ArrowRight';
/** The two keys that tilt the head, as the mouse does, between the mouse's own stops: up, and down. */
export const LOOK_UP_KEY = 'KeyI';
export const LOOK_DOWN_KEY = 'KeyK';
/** The turn of one tick by a turn key held: the config's rate of smooth turning in degrees a second, over the ticks of a second. */
export const keyTurnPerTick = (degreesPerSecond: number, tickHz: number): number => degreesPerSecond / tickHz;
const RUN_KEYS = ['ShiftLeft', 'ShiftRight'];
const LOWER_KEY = 'KeyC';
const AIM_KEYS: Record<string, HandName> = { KeyE: 'main', KeyQ: 'other' };
const isHandKey = (code: string) => code === 'KeyF' || code === 'KeyG' || code === 'KeyN' || code === 'KeyM';
const DISC_KEY = 'KeyT';
const REST_KEY = 'KeyR';
const sweepKey = (code: string) => code === 'KeyJ' || code === 'KeyL';
/** The key that shows or hides the list of keys on the page. It never reaches the state. */
export const LIST_KEY = 'KeyH';

const PAGE_CONTROLS = 'input, textarea, select, [role="textbox"], button, a[href], [role="button"], [role="link"], [contenteditable]:not([contenteditable="false"])';

/** A field, link or button owns its descendants' keys too. Use the same test on focus and on a press. */
function pageControl(node: EventTarget | null): boolean {
  const target = node as HTMLElement | null;
  return !!(target?.isContentEditable || target?.parentElement?.isContentEditable ||
    target?.matches?.(PAGE_CONTROLS) || target?.closest?.(PAGE_CONTROLS));
}

/** A field can become editable without a new focus event. Distinguish that change of
 * owner from the browser reserving just one key, for instance for a shortcut. */
function keyboardUse(e: KeyboardEvent, doc: Document): 'page' | 'reserved' | 'walk' {
  if (doc.hidden || doc.hasFocus?.() === false || pageControl(e.target)) return 'page';
  if (e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.key === 'Process') return 'reserved';
  if (e.ctrlKey || e.metaKey || (e.altKey && e.code !== LIST_KEY)) return 'reserved';
  if (e.repeat && (e.code === 'KeyP' || e.code === 'Enter')) return 'reserved';
  return doc.getElementById?.(STAGE_ID)?.classList.contains(COVERED) ? 'reserved' : 'walk';
}

/** Pause and restart ask the same question as the desktop listener, without taking a key. */
export function desktopKeyAllowed(e: KeyboardEvent, doc: Document): boolean {
  return keyboardUse(e, doc) === 'walk';
}

/** The mouse buttons, by MouseEvent.button: the left one is the main hand, the right one the other. */
const BUTTON_HANDS: Record<number, HandName> = { 0: 'main', 2: 'other' };

const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));


/**
 * The desktop as a device: it gathers what the mouse and the keys did, and `take()` gives the inputs of the
 * tick that is made now. It reads no clock: a turn of the mouse is the turn of the tick in which it is taken.
 */
export class DesktopDevice {
  private readonly n: DesktopNumbers;
  /** The three keys of a reach, under the names ./hand-rest.ts reads them by. */
  private readonly restKeys: HandRestKeys;
  /** The keys of a hand that nothing holds, under the names ./hand-rest.ts reads them by. */
  private readonly restingKeys: HandRestingKeys | null;
  private readonly down = new Set<string>();
  /** The turn the mouse asked for since the last tick, in degrees to the left. */
  private turnDeg = 0;
  /** How far the head is tilted up, in degrees. */
  private pitchDeg = 0;
  private readonly closed: Record<HandName, boolean> = { main: false, other: false };
  /** Each hand's own aim away from the view, in degrees (to the left, and up), and its reach along it. */
  private readonly aim: Record<HandName, {
    yawDeg: number; pitchDeg: number; reachM: number;
    /** A rest or a successful disc turn replaces the manual aim. */
    manual?: boolean;
    easing?: boolean;
    /** The camera moved. Keep its pitch out of a simultaneous horizontal stroke. */
    following?: boolean;
    /** A keyboard stroke may take the grip before a wheel movement finishes. */
    notching?: boolean;
    /** Hold the sampled camera tilt for consecutive deliberate mouse deltas. */
    strokeTilt?: number;
    /** During a keyboard takeover keep the sampled wrist, including any roll. */
    wrist?: { tilt: number; q: Pose['q'] };
  }>;
  /** What the walker actually saw, not the aim a queued event would produce. */
  private readonly last: Record<HandName, {
    pose: Pose; height: number; yawDeg: number; pitchDeg: number; manual: boolean;
    headPitchDeg: number; resting: boolean; pending: boolean; closed: boolean;
  } | null> = { main: null, other: null };
  /** True while the mouse and the wheel have not moved a hand since it was last laid to rest: it lies where `handResting` puts it, and no reach reads that place. */
  private readonly rests: Record<HandName, boolean> = { main: true, other: true };
  private aimedLast: HandName = 'main';
  private sweep: { hand: HandName; sign: number; started: boolean } | null = null;
  private readonly lastSweep: Record<HandName, Vec3 | null> = { main: null, other: null };
  private sweepReady = false;
  private readonly offset: Record<HandName, Vec3 | null> = { main: null, other: null };
  private readonly returning: Record<HandName, boolean> = { main: false, other: false };
  /** True once a key or the mouse was used: from then on the device makes the ticks. */
  touched = false;
  /**
   * True while a pause holds the walk (./pause.ts): no tick takes what the device gathers, so the mouse is not
   * heard at all. Its turn, its tilt, a hand's aim, the wheel and the buttons do nothing, and nothing made
   * meanwhile is laid into the first tick after. The keys are still followed, so that a key let go while held
   * is not taken as down afterwards.
   */
  private paused = false;
  get held(): boolean { return this.paused; }
  set held(value: boolean) {
    this.paused = value;
    if (value) this.cancelSweep();
  }

  constructor(numbers: DesktopNumbers, private readonly discTurn?: () => -1 | 0 | 1) {
    this.n = numbers;
    this.restKeys = { desktopHandSideM: numbers.handSideM, desktopHandDownM: numbers.handDownM, desktopHandNearM: numbers.handNearM };
    const [restDownM, restNearM] = [numbers.handRestDownM, numbers.handRestNearM];
    this.restingKeys = restDownM === undefined || restNearM === undefined ? null : { desktopHandSideM: numbers.handSideM, desktopHandRestDownM: restDownM, desktopHandRestNearM: restNearM };
    this.aim = { main: this.rest(), other: this.rest() };
  }

  private rest(): { yawDeg: number; pitchDeg: number; reachM: number } {
    return { yawDeg: 0, pitchDeg: 0, reachM: this.n.handNearM };
  }

  private restHands(byKey = false): void {
    this.cancelSweep();
    for (const name of ['main', 'other'] as const) {
      this.offset[name] = null;
      // R may fall between two toggles. Protect the grip the walk actually saw.
      const last = this.last[name];
      this.returning[name] = byKey && !!last?.manual && (this.restingKeys ? last.closed : this.closed[name]);
    }
    this.aim.main = this.rest();
    this.aim.other = this.rest();
    this.rests.main = true;
    this.rests.other = true;
  }

  /** Start the next walk on the same page. The page still owns the hold and the mouse. */
  restart(): void {
    this.lastSweep.main = this.lastSweep.other = null;
    this.last.main = this.last.other = null;
    this.letGoOfKeys();
    this.turnDeg = 0;
    this.pitchDeg = 0;
    this.closed.main = false;
    this.closed.other = false;
    this.restHands();
    this.aimedLast = 'main';
    this.touched = false;
  }

  /** Discard presses gathered behind the session. The next toggle starts from the grip the walk saw. */
  returnFromSession(grip?: TickInputs['grip']): void {
    this.restart();
    if (grip) {
      this.closed.main = grip.main;
      this.closed.other = grip.other;
    }
  }

  private readonly keyListeners = new Set<(down: boolean) => void>();
  get hasKeysDown(): boolean { return this.down.size !== 0; }

  /** Only the first press and the last release matter to the page. A restart counts as a release. */
  onKeysDown(hear: (down: boolean) => void): () => void {
    this.keyListeners.add(hear);
    if (this.hasKeysDown) hear(true);
    return () => { this.keyListeners.delete(hear); };
  }

  private rememberKey(code: string): void {
    const first = !this.hasKeysDown;
    this.down.add(code);
    if (first) for (const hear of this.keyListeners) hear(true);
  }

  /** A key went down or came up. Answers whether the key is one of the desktop's own. */
  key(code: string, isDown: boolean, repeat = false): boolean {
    // Neither a release nor a repeat left over from the previous walk is a first press.
    if (!isDown) return this.letGoOfKey(code);
    if (repeat && !this.down.has(code)) return false;
    if (code === DISC_KEY) {
      if (this.down.has(code)) return true;
      // A press before both hands register must never start a later turn.
      if (!this.discDirection()) return false;
      this.touched = true;
      this.rememberKey(code);
      return true;
    }
    if (sweepKey(code)) {
      if (this.held) return false;
      if (this.down.has(code)) return true;
      this.letGoOfKey(DISC_KEY);
      const clear = !this.down.has('KeyJ') && !this.down.has('KeyL');
      this.rememberKey(code);
      const hand = this.aiming();
      const one = this.down.has('KeyE') !== this.down.has('KeyQ');
      this.sweep = clear && hand && one && this.sweepReady && !this.returning[hand] && !this.down.has(REST_KEY)
        ? { hand, sign: code === 'KeyJ' ? 1 : -1, started: false } : null;
      return true;
    }
    // These are presses, not continuous controls. Track the edge even under a hold, but never queue it.
    if (isHandKey(code)) {
      if (this.down.has(code)) return true;
      this.rememberKey(code);
      if (this.held) return false;
      if (code === 'KeyF' || code === 'KeyG') return this.press(code === 'KeyF' ? 0 : 2);
      this.wheel(code === 'KeyN' ? 1 : -1);
      return true;
    }
    const handPose = code in AIM_KEYS || code === REST_KEY;
    if (handPose && this.held) return false;
    if (code in AIM_KEYS && !this.down.has(code)) {
      this.letGoOfKey(DISC_KEY);
      this.sweep = null;
      this.sweepReady = true;
    }
    const own = code in WALK_KEYS || code === TURN_LEFT_KEY || code === TURN_RIGHT_KEY || code === LOOK_UP_KEY || code === LOOK_DOWN_KEY || RUN_KEYS.includes(code) || code === LOWER_KEY || handPose;
    if (!own) return false;
    this.touched = true;
    this.rememberKey(code);
    if (code === REST_KEY) this.restHands(true);
    if (code in AIM_KEYS) this.aimedLast = AIM_KEYS[code];
    return true;
  }

  /** The hand the mouse aims now, or null while it turns the view. */
  private aiming(): HandName | null {
    for (const [code, hand] of Object.entries(AIM_KEYS)) if (this.down.has(code)) return hand;
    return null;
  }

  /** Only a closed hand with a visible rest needs to bridge that rest and
   * each notch. The requested reach still advances a whole notch per event. */
  private beginAim(hand: HandName, notch = false): void {
    const a = this.aim[hand];
    a.manual = true;
    if (this.restingKeys && this.closed[hand] && !this.returning[hand] && (this.rests[hand] || notch)) a.easing = true;
    if (notch && a.easing) a.notching = true;
    this.rests[hand] = false;
  }

  /** The mouse moved by so many pixels: to the right, and down. */
  mouseMove(dx: number, dy: number): void {
    if (this.held || !Number.isFinite(dx) || !Number.isFinite(dy) || (dx === 0 && dy === 0)) return;
    this.touched = true;
    const [left, up] = [-dx * this.n.mouseDegreesPerPixel, -dy * this.n.mouseDegreesPerPixel];
    const hand = this.aiming();
    if (hand) {
      const a = this.aim[hand];
      // The mouse takes the hand. A key still down can't restart on its next repeat.
      // During a reset the new aim changes the destination, never the speed limit.
      if (this.sweep?.hand === hand) this.sweep = null;
      this.beginAim(hand);
      if (a.wrist && this.restingKeys && this.closed[hand]) a.easing = true;
      delete a.wrist;
      a.yawDeg = clamp(a.yawDeg + left, -this.n.pitchLimitDegrees, this.n.pitchLimitDegrees);
      a.pitchDeg = clamp(a.pitchDeg + up, -this.n.pitchLimitDegrees, this.n.pitchLimitDegrees);
      return;
    }
    this.turnDeg += left;
    this.pitchDeg = clamp(this.pitchDeg + up, -this.n.pitchLimitDegrees, this.n.pitchLimitDegrees);
  }

  /** A mouse button went down: its hand closes if it was open, and opens if it was closed. */
  press(button: number): boolean {
    const hand = BUTTON_HANDS[button];
    if (!hand || this.held) return false;
    this.letGoOfKey(DISC_KEY);
    this.touched = true;
    this.closed[hand] = !this.closed[hand];
    return true;
  }

  /** The wheel turned: away from the walker reaches the hand aimed last farther out. */
  wheel(deltaY: number): void {
    if (this.held || !Number.isFinite(deltaY) || deltaY === 0) return;
    this.letGoOfKey(DISC_KEY);
    this.touched = true;
    const a = this.aim[this.aimedLast];
    // A reach interrupts an active stroke. A pending reversal still needs a quiet sample.
    if (this.sweep?.hand === this.aimedLast && this.sweep.started) this.sweep = null;
    this.beginAim(this.aimedLast, true);
    a.reachM = clamp(a.reachM - Math.sign(deltaY) * this.n.handWheelStepM, this.n.handNearM, this.n.handFarM);
  }

  /** A shortcut took the key. Forget its press without counting the shortcut as use of the device. */
  letGoOfKey(code: string): boolean {
    const wasDown = this.down.delete(code);
    if (wasDown && (sweepKey(code) || code in AIM_KEYS)) this.sweep = null;
    if (wasDown && !this.hasKeysDown) for (const hear of this.keyListeners) hear(false);
    return wasDown;
  }

  /** The page lost the keyboard: every key counts as let go, so that no key stays held behind the page's back. */
  letGoOfKeys(): void {
    this.cancelSweep();
    for (const code of this.down) this.letGoOfKey(code);
  }

  /** Drop the chord, not the aim, the wheel, or the grip. Never queue a tap. */
  cancelSweep(): void {
    this.letGoOfKey(DISC_KEY);
    this.sweep = null;
    this.sweepReady = false;
    this.letGoOfKey('KeyJ');
    this.letGoOfKey('KeyL');
  }

  private discDirection(): -1 | 0 | 1 {
    if (this.held || !this.closed.main || !this.closed.other || this.aiming() ||
      !((this.n.keyTurnDegreesPerTick ?? 0) > 0) ||
      this.down.has(REST_KEY) || this.down.has('KeyJ') || this.down.has('KeyL') ||
      this.returning.main || this.returning.other) return 0;
    return this.discTurn?.() ?? 0;
  }

  /** Preview one step without moving a hand, starting a turn or consuming a key. */
  discCue(): 'turn' | 'reset' | null {
    const direction = this.discDirection();
    if (!direction) return null;
    const head: Vec3 = [0, this.down.has(LOWER_KEY) ? this.n.loweredHeadM : this.n.eyeHeightM, 0];
    return this.discAims(head, direction, this.n.keyTurnDegreesPerTick ?? 0, this.nextPitch()) ? 'turn' : 'reset';
  }

  /** Roll the two existing grips about their midpoint. The Gate, not the keyboard,
   * measures the turn, checks contact on the next tick and decides when to open. */
  private stepDisc(head: Vec3): void {
    if (!this.down.has(DISC_KEY)) return;
    const direction = this.discDirection();
    const degrees = this.n.keyTurnDegreesPerTick ?? 0;
    if (!direction || !(degrees > 0) || !this.closed.main || !this.closed.other) {
      this.letGoOfKey(DISC_KEY);
      return;
    }
    const aims = this.discAims(head, direction, degrees, this.pitchDeg);
    if (!aims) {
      this.letGoOfKey(DISC_KEY);
      return;
    }
    this.aim.main = aims.main;
    this.aim.other = aims.other;
    this.lastSweep.main = this.lastSweep.other = null;
    this.offset.main = this.offset.other = null;
    this.rests.main = this.rests.other = false;
  }

  private discAims(head: Vec3, direction: -1 | 1, degrees: number, tilt: number) {
    const main = this.startPose('main', head, tilt).p, other = this.startPose('other', head, tilt).p;
    const cx = (main[0] + other[0]) / 2, cy = (main[1] + other[1]) / 2;
    const rad = Math.PI / 180, angle = direction * degrees * rad;
    const c = Math.cos(angle), s = Math.sin(angle), limit = this.n.pitchLimitDegrees;
    // Convert each new position back to an ordinary mouse aim. Keep depth fixed.
    // Refuse the whole step rather than pulling one hand in or extending a reach.
    const rotate = (name: HandName, p: Vec3) => {
      const shoulder = handHeld(name, head, 0, this.restKeys, { yawDeg: 0, pitchDeg: 0, reachM: 0 }).p;
      const x = p[0] - cx, y = p[1] - cy;
      const dx = cx + c * x - s * y - shoulder[0], dy = cy + s * x + c * y - shoulder[1];
      const dz = p[2] - shoulder[2], reachM = Math.hypot(dx, dy, dz);
      const yawDeg = Math.atan2(-dx, -dz) / rad;
      const pitch = Math.atan2(dy, Math.hypot(dx, dz)) / rad;
      const pitchDeg = pitch - tilt;
      if (!(reachM >= this.n.handNearM && reachM <= this.n.handFarM &&
        Math.abs(yawDeg) <= limit && Math.abs(pitch) <= limit && Math.abs(pitchDeg) <= limit)) return null;
      return { yawDeg, pitchDeg, reachM };
    };
    const a = rotate('main', main), b = rotate('other', other);
    if (!a || !b || (main[0] === other[0] && main[1] === other[1])) return null;
    return { main: a, other: b };
  }

  /** Limit the resulting reach, not the length of the offset. An inward offset
   * still matters when a stroke starts part way to a full-length reach. */
  private shifted(hand: HandName, head: Vec3, pose: Pose): Pose {
    const gap = this.offset[hand];
    if (!gap) return pose;
    const shoulder = handHeld(hand, head, 0, this.restKeys, { yawDeg: 0, pitchDeg: 0, reachM: 0 }).p;
    const p = pose.p.map((x, i) => x + gap[i]) as Vec3;
    const span = Math.hypot(...p.map((x, i) => x - shoulder[i]));
    if (span > this.n.handFarM) {
      const scale = this.n.handFarM / span;
      for (let i = 0; i < p.length; i++) p[i] = shoulder[i] + scale * (p[i] - shoulder[i]);
    }
    return { p, q: pose.q };
  }

  private yawWrist([x, y, z, w]: Pose['q'], degrees: number): Pose['q'] {
    const [, s, , c] = turnOf(degrees, 0);
    return [c * x + s * z, c * y + s * w, c * z - s * x, c * w - s * y];
  }

  /** Let the grip follow the view at its quiet speed, then spend the rest of
   * the notch on yaw. Rotate the sample, not the pitch left to travel. */
  private sweepLooking(hand: HandName, head: Vec3, pose: Pose, sign: number): Pose {
    const aim = this.aim[hand], limit = this.n.pitchLimitDegrees;
    this.rests[hand] = false;
    aim.manual = true;
    const shoulder = handHeld(hand, head, 0, this.restKeys, { yawDeg: 0, pitchDeg: 0, reachM: 0 }).p;
    if (aim.notching) {
      // Take the length in the hand now, not a queue of unplayed wheel steps.
      // Otherwise the grip keeps travelling after J/L and never gives a still sample.
      const length = Math.hypot(...pose.p.map((v, i) => v - shoulder[i]));
      aim.reachM = clamp(length, this.n.handNearM, this.n.handFarM);
      aim.notching = false;
      this.offset[hand] = null;
    }
    const target = this.hand(hand, head);
    const from = this.towards(pose, target);
    const spent = Math.hypot(...from.p.map((x, i) => x - pose.p[i]));
    const step = Math.max(0, this.n.handWheelStepM - spent);
    const dx = from.p[0] - shoulder[0], dz = from.p[2] - shoulder[2];
    const radius = Math.max(aim.reachM, Math.hypot(dx, dz));
    const degrees = 2 * Math.asin(Math.min(1, step / (2 * radius))) * 180 / Math.PI;
    const before = aim.yawDeg;
    aim.yawDeg = clamp(before + sign * degrees, -limit, limit);
    const turn = aim.yawDeg - before, rad = turn * Math.PI / 180;
    const c = Math.cos(rad), s = Math.sin(rad);
    const gap = this.offset[hand];
    if (gap) this.offset[hand] = [c * gap[0] + s * gap[2], gap[1], c * gap[2] - s * gap[0]];
    // At the target use the canonical pose, bit for bit, including on release.
    if (from === target) return this.hand(hand, head);
    return {
      p: [shoulder[0] + c * dx + s * dz, from.p[1], shoulder[2] + c * dz - s * dx],
      q: this.yawWrist(from.q, turn),
    };
  }

  /** One notch of travel at a level aim. On entry we may be at a different rest:
   * take only this tick's share of the distance AND turn. No delayed follow-through. */
  private stepSweep(head: Vec3): Pose | undefined {
    const stroke = this.sweep;
    if (!stroke || this.held || (!stroke.started && this.lastSweep[stroke.hand])) return;
    const hand = stroke.hand, aim = this.aim[hand], step = this.n.handWheelStepM;
    if (!(aim.reachM > 0 && step > 0)) return;
    const pose = this.startPose(hand, head), start = pose.p;
    delete aim.strokeTilt;
    if (aim.following) {
      stroke.started = true;
      return this.sweepLooking(hand, head, pose, stroke.sign);
    }
    const takeover = aim.easing || aim.wrist;
    if (aim.easing) {
      // A stroke starts at the sampled direction, not at the cursor's
      // destination. Discard the unfinished motion rather than replaying it.
      const look = lookOf(pose.q);
      const limit = this.n.pitchLimitDegrees;
      aim.yawDeg = clamp(look.yawDeg, -limit, limit);
      aim.pitchDeg = clamp(look.pitchDeg - this.pitchDeg, -limit, limit);
      aim.easing = false;
      aim.notching = false;
    }
    aim.manual = true;
    const before = aim.yawDeg, limit = this.n.pitchLimitDegrees;
    const degrees = 2 * Math.asin(Math.min(1, step / (2 * aim.reachM))) * 180 / Math.PI;
    this.rests[hand] = false;
    this.offset[hand] = null;
    aim.yawDeg = clamp(before + stroke.sign * degrees, -limit, limit);
    const end = this.hand(hand, head).p;
    const distance = Math.hypot(...end.map((x, i) => x - start[i]));
    if (distance > step + 1e-12) {
      const share = step / distance;
      aim.yawDeg = before + share * (aim.yawDeg - before);
      const next = this.hand(hand, head).p;
      this.offset[hand] = start.map((x, i) => x + share * (end[i] - x) - next[i]) as Vec3;
    }
    if (takeover) {
      aim.wrist = { tilt: this.pitchDeg, q: this.yawWrist(pose.q, aim.yawDeg - before) };
    }
    stroke.started = true;
  }

  /** The preview and the tick must agree, even before take() applies I or K. */
  private nextPitch(): number {
    const up = Number(this.down.has(LOOK_UP_KEY)) - Number(this.down.has(LOOK_DOWN_KEY));
    return this.tilt(up * (this.n.keyTurnDegreesPerTick ?? 0));
  }

  private followsLook(hand: HandName, pitch: number): boolean {
    const last = this.last[hand];
    if (!last || !this.restingKeys || this.held || !this.closed[hand] || this.returning[hand]) return false;
    // A successful disc turn is not a manual grip. R after it still resets
    // immediately, including when the view changes on that same tick.
    if (this.rests[hand] && !last.resting && !last.manual) return false;
    return (this.rests[hand] && last.resting && last.pending) ||
      ((this.rests[hand] || !!this.aim[hand].manual) && last.headPitchDeg !== pitch);
  }

  /** A crouch carries both hands. Move the sample with the head in height only:
   * recomputing it at this tick's tilt would add a stroke the mouse never made. */
  private startPose(hand: HandName, head: Vec3, pitch = this.pitchDeg): Pose {
    if (!this.aim[hand].easing && !this.returning[hand] && !this.followsLook(hand, pitch)) return this.hand(hand, head, pitch);
    const last = this.last[hand];
    if (last) {
      const { p, q } = last.pose;
      return { p: [p[0], p[1] + (head[1] - last.height), p[2]], q };
    }
    return this.restingKeys ? handResting(hand, { p: head, q: turnOf(0, pitch) }, this.restingKeys)
      : this.hand(hand, head, pitch);
  }

  private get restStepM(): number { return this.n.handWheelStepM / 4; }

  /** Compare the two requested directions at the SAME reach and head tilt.
   * A stop, a wheel event, head motion or a backlog of small moves is not a
   * mouse stroke. Multiple events in one tick count by their net movement. */
  private mouseStroke(hand: HandName, head: Vec3): boolean {
    const aim = this.aim[hand], last = this.last[hand], previous = last ?? this.rest();
    // Average the near and requested angular thresholds (equivalently,
    // measure at the harmonic mean reach). A queued wheel extension must
    // not triple the leverage of the same small motion during entry.
    const near = this.n.handNearM;
    if (!(near > 0 && aim.reachM > 0)) return false;
    // An established reach already has its full leverage. Measure a new
    // stroke at the sampled tilt; neither I nor K changes the test.
    const established = last?.manual && (!last.pending || aim.strokeTilt !== undefined) && !aim.notching;
    const reachM = established ? aim.reachM : 2 * near * aim.reachM / (near + aim.reachM);
    const tilt = established ? aim.strokeTilt ?? last.headPitchDeg : this.pitchDeg;
    const point = ({ yawDeg, pitchDeg }: { yawDeg: number; pitchDeg: number }) =>
      handHeld(hand, head, 0, this.restKeys, {
        yawDeg, pitchDeg: this.tilt(pitchDeg, tilt), reachM,
      }).p;
    const from = point(previous), to = point(aim);
    return Math.hypot(...to.map((x, i) => x - from[i])) >= this.restStepM;
  }

  /** A deliberate mouse stroke or an open hand can take over a reach.
   * R keeps its own speed limit even when a new aim changes the destination. */
  private transition(hand: HandName, head: Vec3, target: Pose): Pose {
    const aim = this.aim[hand];
    if (!this.returning[hand] && !aim.easing) return target;
    const from = this.startPose(hand, head);
    if (this.held) return from;
    const last = this.last[hand];
    // A real grip edge at visible rest uses this tick's palm, even mid-reset.
    // carried() still protects the opposite hand during a duck or rise.
    const restEdge = this.restingKeys && this.rests[hand] && last && last.closed !== this.closed[hand];
    const direct = restEdge || (!this.returning[hand] && (!this.closed[hand] || this.mouseStroke(hand, head)));
    if (direct && !restEdge && this.closed[hand] && aim.following && !aim.notching &&
        last?.manual && (!last.pending || aim.strokeTilt !== undefined)) {
      // Apply the mouse now at the old tilt. The head has already turned;
      // its part of the hand movement is still due at the quiet rate.
      aim.strokeTilt ??= last.headPitchDeg;
      return this.hand(hand, head, aim.strokeTilt);
    }
    delete aim.strokeTilt;
    const now = direct ? target : this.towards(from, target);
    if (now === target) {
      this.returning[hand] = false;
      aim.easing = false;
      aim.following = false;
      aim.notching = false;
    }
    return now;
  }

  /** Limit the turn as well as the hand's travel: the tip turns beyond the hand. */
  private towards(from: Pose, target: Pose): Pose {
    const sign = target.q.reduce((s, x, i) => s + x * from.q[i], 0) < 0 ? -1 : 1;
    const dp = target.p.map((x, i) => x - from.p[i]);
    const dq = target.q.map((x, i) => x * sign - from.q[i]);
    const span = Math.max(Math.hypot(...dp), this.n.handFarM * Math.hypot(...dq));
    const step = this.restStepM;
    // Four equal steps make one notch. Do not leave an extra tick for round-off.
    if (span <= step + 1e-12) return target;
    const share = step / span;
    const p = from.p.map((x, i) => x + share * dp[i]) as Vec3;
    const q = from.q.map((x, i) => x + share * dq[i]);
    const length = Math.hypot(...q);
    return { p, q: q.map(x => x / length) as Pose['q'] };
  }

  /** ownMoveM recognises a duck or rise only when both palms travel with it.
   * Split an opposing reach large enough to hide that motion from the other
   * grip. The remaining distance is still due, not a second stroke. */
  private carried(hand: HandName, head: Vec3, pose: Pose): Pose {
    const last = this.last[hand], other = hand === 'main' ? 'other' : 'main';
    if (!last || this.held || !this.restingKeys || !this.closed[other] ||
      !(this.rests[other] || this.aim[other].manual)) return pose;
    const rise = head[1] - last.height, dy = pose.p[1] - last.pose.p[1];
    if (!rise || Math.abs(dy - rise) < Math.abs(dy)) return pose;
    const share = Math.max(0, Math.abs(rise) / 2 - this.restStepM) / Math.abs(dy - rise);
    const p = last.pose.p.map((v, i) => {
      const start = v + (i === 1 ? rise : 0);
      return start + share * (pose.p[i] - start);
    }) as Vec3;
    this.aim[hand].easing = true;
    return { p, q: pose.q };
  }

  /** Wait for a still point on the reversing hand only. The other hand can move immediately. */
  private sampleSweep(hands: TickInputs['hands'], head: Vec3, swept?: Pose): void {
    const active = this.sweep?.started ? this.sweep.hand : null;
    for (const name of ['main', 'other'] as const) {
      const aim = this.aim[name];
      const pose = swept && name === active ? swept : this.transition(name, head, hands[name]);
      const now = this.carried(name, head, pose);
      hands[name] = now;
      if (!this.held) this.last[name] = {
        pose: { p: [...now.p], q: [...now.q] }, height: head[1],
        yawDeg: aim.yawDeg, pitchDeg: aim.pitchDeg, manual: !!aim.manual || this.returning[name],
        headPitchDeg: this.pitchDeg, resting: this.rests[name], pending: !!aim.easing || this.returning[name],
        closed: this.closed[name],
      };
      const previous = this.lastSweep[name];
      if (name === active) this.lastSweep[name] = [...now.p];
      else if (previous) this.lastSweep[name] = now.p.every((x, i) => x === previous[i]) ? null : [...now.p];
    }
  }

  private tilt(pitchDeg: number, pitch = this.pitchDeg): number {
    return clamp(pitch + pitchDeg, -this.n.pitchLimitDegrees, this.n.pitchLimitDegrees);
  }

  /**
   * The target of a hand. The sums are ./hand-rest.ts's, each written once: a hand that the mouse and the wheel have
   * not moved lies exactly where `handResting` puts it for this head, by the keys of the rest alone; one they
   * have moved is held by `handHeld`, from where every reach starts, and reads nothing of the rest.
   */
  private hand(name: HandName, head: Vec3, pitch = this.pitchDeg): Pose {
    const a = this.aim[name];
    const pitchDeg = this.tilt(a.pitchDeg, pitch);
    // In the rig's frame the walker faces ahead: the rig turns, and the head only tilts.
    if (this.rests[name] && this.restingKeys) return handResting(name, { p: head, q: turnOf(0, pitchDeg) }, this.restingKeys);
    const pose = handHeld(name, head, 0, this.restKeys, { yawDeg: a.yawDeg, pitchDeg, reachM: a.reachM });
    if (a.wrist?.tilt === pitch) pose.q = [...a.wrist.q];
    return this.shifted(name, head, pose);
  }

  /** The inputs of the tick that is made now. The turn gathered since the last tick goes into this tick and is gone. */
  take(): TickInputs {
    let [forward, right] = [0, 0];
    for (const code of this.down) {
      const walk = WALK_KEYS[code];
      if (walk) {
        forward += walk[0];
        right += walk[1];
      }
    }
    // A turn key held turns by its share of this tick, into the turn the mouse gathered: one input, no state of its own.
    const perTick = this.n.keyTurnDegreesPerTick ?? 0;
    const byKeys = ((this.down.has(TURN_LEFT_KEY) ? 1 : 0) - (this.down.has(TURN_RIGHT_KEY) ? 1 : 0)) * perTick;
    const turnDeg = this.turnDeg + byKeys;
    this.turnDeg = 0;
    // A tilt key held tilts the head by as much, before this tick's head is made: the tilt the mouse moves, between its stops.
    this.pitchDeg = this.nextPitch();
    const head: Vec3 = [0, this.down.has(LOWER_KEY) ? this.n.loweredHeadM : this.n.eyeHeightM, 0];
    // Follow a look from the sampled hand and wrist, before a turn or stroke
    // can take them over. R replaces the aim but not an unfinished rest.
    // A disc grip is neither a manual reach nor a visible rest.
    for (const name of ['main', 'other'] as const) {
      if (!this.followsLook(name, this.pitchDeg)) continue;
      const aim = this.aim[name];
      aim.following = aim.easing = true;
      delete aim.wrist;
    }
    this.stepDisc(head);
    const swept = this.stepSweep(head);
    const hands = { main: this.hand('main', head), other: this.hand('other', head) };
    this.sampleSweep(hands, head, swept);
    return {
      head: { p: head, q: turnOf(0, this.pitchDeg) },
      hands,
      grip: { main: this.closed.main, other: this.closed.other },
      move: { forward: clamp(forward, -1, 1), right: clamp(right, -1, 1), run: RUN_KEYS.some((code) => this.down.has(code)) },
      turnDeg,
    };
  }
}

/** How wide the keys' column of the list is: the letters of the longest key. */
export const KEYS_WIDTH = Math.max(...DESKTOP_KEYS.map((k) => k.with.length));

/**
 * One row of the list: the key, as wide as the keys' column, two spaces, and what the key does. Every row of
 * the list is made by it (the pause's too, ./pause.ts), so every row's words begin in the same second column.
 */
export const keyLine = (key: string, does: string): string => `${key.padEnd(KEYS_WIDTH)}  ${does}`;

/** The lines of the list of keys, as the page shows them. */
export function keyLines(): string[] {
  return DESKTOP_KEYS.map((k) => keyLine(k.with, k.does));
}

/**
 * Wires a device to the page: the keys of the window, the mouse over the canvas. The mouse turns the view
 * while the page holds it (a click on the canvas asks the browser for that); with `free` its movement counts
 * without that too, for a browser that will not give the mouse over and for the tests. A build whose page
 * does not hold the mouse (./mouse-free.ts) is free from the start: no click is spent on the asking.
 * `hold` is the build's own where none is handed in. Returns the unwiring.
 */
export function attachDesktop(device: DesktopDevice, canvas: HTMLCanvasElement, options: { free: boolean; onList(): void; onHandPress?(): void; hold?: MouseHold }): () => void {
  const doc = canvas.ownerDocument;
  const win = doc.defaultView as Window;
  const hold = options.hold ?? mouseHold;
  let free = options.free || !hold.holds;
  const held = () => hold.isHeld(canvas);
  // Ownership can change without a window blur, even before the second key of a chord.
  // Listen only while the device has keys. It knows about latches pressed during a pause too.
  // A field can stop propagation. Capture only releases and changes of owner; starting
  // a walk, clicking a grip and preventing defaults are still the window's decisions.
  const captured = new WeakMap<KeyboardEvent, 'page' | 'released' | 'unowned'>();
  const capture = { capture: true };
  const unwatch = device.onKeysDown(down => {
    if (down) {
      doc.addEventListener('focusin', focus, capture);
      doc.addEventListener('visibilitychange', visibility, capture);
      doc.addEventListener('keydown', seePress, capture);
      doc.addEventListener('keyup', seeRelease, capture);
    } else {
      doc.removeEventListener('focusin', focus, capture);
      doc.removeEventListener('visibilitychange', visibility, capture);
      doc.removeEventListener('keydown', seePress, capture);
      doc.removeEventListener('keyup', seeRelease, capture);
    }
  });
  function blur() { device.letGoOfKeys(); }
  function focus(event: Event) { if (pageControl(event.target)) blur(); }
  function visibility() { if (doc.hidden) blur(); }
  function passPress(e: KeyboardEvent, use: ReturnType<typeof keyboardUse>) {
    if (use === 'page') blur();
    else if (e.ctrlKey || e.metaKey || e.altKey) device.letGoOfKey(e.code);
  }
  function seePress(e: KeyboardEvent) {
    const use = keyboardUse(e, doc);
    if (use === 'walk') return;
    captured.set(e, 'page');
    passPress(e, use);
  }
  function seeRelease(e: KeyboardEvent) {
    // End just this press, even on pause. Do not release a second, fresh press
    // if a target handler makes one before this event bubbles back to the window.
    const ours = device.letGoOfKey(e.code);
    if (keyboardUse(e, doc) !== 'walk') captured.set(e, 'page');
    else if (ours) captured.set(e, 'released');
    // A shortcut may already have ended this key. Its later release is not a new press's release.
    else if (e.code !== LIST_KEY) captured.set(e, 'unowned');
  }
  const onKey = (isDown: boolean) => (e: KeyboardEvent) => {
    const seen = captured.get(e);
    if (seen) {
      captured.delete(e);
      if (seen === 'released' && !isHandKey(e.code) && keyboardUse(e, doc) === 'walk') e.preventDefault();
      return;
    }
    // Events sent straight to the window have no document capture phase.
    const use = keyboardUse(e, doc);
    if (use !== 'walk') {
      if (isDown) passPress(e, use);
      else device.letGoOfKey(e.code);
      return;
    }
    if (e.code === LIST_KEY) {
      if (isDown && !e.repeat) options.onList();
      e.preventDefault();
      return;
    }
    // A hand action is a press, not a held control. Never consume its repeat or release.
    if (isHandKey(e.code) && (e.repeat || !isDown)) {
      if (!isDown) device.letGoOfKey(e.code);
      return;
    }
    if (device.key(e.code, isDown, e.repeat)) e.preventDefault();
  };
  const keyDown = onKey(true);
  const keyUp = onKey(false);
  // The pointer that left the page comes in again somewhere else, and the browser tells the whole way between
  // as the first movement after: 200 px aside were a turn of 24 degrees nobody made. So the first movement
  // after a leaving is dropped, and the turn made before leaving stands. The browser tells the leaving to the
  // document's root element; a document that has none is wired as before.
  const root = doc.documentElement as HTMLElement | null | undefined;
  let away = false;
  const left = () => { away = true; };
  // The stage can be covered before the first frame sets the device's loading hold.
  // The pointer leaving alone says nothing about the keyboard. A lost document focus does.
  function mouseElsewhere() {
    const lost = doc.hidden || doc.hasFocus?.() === false;
    if (lost && device.hasKeysDown) blur();
    return lost;
  }
  const mouseBlocked = (e: MouseEvent) => doc.hidden || e.defaultPrevented || doc.getElementById?.(STAGE_ID)?.classList.contains(COVERED);
  const move = (e: MouseEvent) => {
    const lostFocus = mouseElsewhere();
    if (away) {
      away = false;
      return;
    }
    if (lostFocus || mouseBlocked(e)) return;
    if (held() || free) device.mouseMove(e.movementX, e.movementY);
  };
  const refused = () => { free = true; };
  const press = (e: MouseEvent) => {
    const unfocused = mouseElsewhere();
    if (mouseBlocked(e)) return;
    // A press on the picture gives the page the keyboard. A page inside a frame has it only once the frame has
    // the focus, which the browser gives by the default of a press: so where the document has no focus the press
    // takes it, its default is left alone, and it closes no hand. A document that has the focus, or cannot say,
    // is pressed as before.
    if (unfocused) win.focus?.();
    // The first click only hands the mouse to the page; it closes no hand.
    if (!held() && !free) {
      hold.ask(canvas, refused);
      return;
    }
    if (unfocused) return;
    if (device.press(e.button)) {
      e.preventDefault();
      if (e.isTrusted && !doc.hidden) options.onHandPress?.();
    }
  };
  const wheel = (e: WheelEvent) => {
    if (mouseElsewhere() || e.ctrlKey || e.metaKey || e.altKey || mouseBlocked(e)) return;
    if (held() || free) {
      device.wheel(e.deltaY);
      e.preventDefault();
    }
  };
  const menu = (e: Event) => { if (!mouseElsewhere()) e.preventDefault(); };
  win.addEventListener('keydown', keyDown);
  win.addEventListener('keyup', keyUp);
  win.addEventListener('blur', blur);
  doc.addEventListener('mousemove', move);
  root?.addEventListener('mouseleave', left);
  const unhear = hold.onRefused(doc, refused);
  canvas.addEventListener('mousedown', press);
  canvas.addEventListener('wheel', wheel, { passive: false });
  canvas.addEventListener('contextmenu', menu);
  return () => {
    win.removeEventListener('keydown', keyDown);
    win.removeEventListener('keyup', keyUp);
    win.removeEventListener('blur', blur);
    blur();
    unwatch();
    doc.removeEventListener('mousemove', move);
    root?.removeEventListener('mouseleave', left);
    unhear();
    canvas.removeEventListener('mousedown', press);
    canvas.removeEventListener('wheel', wheel);
    canvas.removeEventListener('contextmenu', menu);
  };
}
