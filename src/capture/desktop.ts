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
import { handHeld, handResting, turnOf, type HandRestKeys, type HandRestingKeys } from './hand-rest.ts';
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
  { with: 'Right mouse button', does: 'or G: close or open the other hand' },
  { with: 'E, held, and the mouse', does: 'aims the main hand: the mouse moves the hand and not the view (a swing of the machete)' },
  { with: 'Q, held, and the mouse', does: 'aims the other hand (the lantern held up)' },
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
const REST_KEY = 'KeyR';
/** The key that shows or hides the list of keys on the page. It never reaches the state. */
export const LIST_KEY = 'KeyH';

const PAGE_CONTROLS = 'input, textarea, select, [role="textbox"], button, a[href], [role="button"], [role="link"], [contenteditable]:not([contenteditable="false"])';

/** Whether the walk may take this event, before any listener acts on it or cancels its default. */
export function desktopKeyAllowed(e: KeyboardEvent, doc: Document): boolean {
  if (e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.key === 'Process' || doc.hasFocus?.() === false) return false;
  if (e.ctrlKey || e.metaKey || (e.altKey && e.code !== LIST_KEY)) return false;
  if (e.repeat && (e.code === 'KeyP' || e.code === 'Enter')) return false;
  const target = e.target as HTMLElement | null;
  if (target?.isContentEditable || target?.parentElement?.isContentEditable ||
      target?.matches?.(PAGE_CONTROLS) || target?.closest?.(PAGE_CONTROLS)) return false;
  return !doc.getElementById?.(STAGE_ID)?.classList.contains(COVERED);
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
  private readonly aim: Record<HandName, { yawDeg: number; pitchDeg: number; reachM: number }>;
  /** True while the mouse and the wheel have not moved a hand since it was last laid to rest: it lies where `handResting` puts it, and no reach reads that place. */
  private readonly rests: Record<HandName, boolean> = { main: true, other: true };
  private aimedLast: HandName = 'main';
  /** True once a key or the mouse was used: from then on the device makes the ticks. */
  touched = false;
  /**
   * True while a pause holds the walk (./pause.ts): no tick takes what the device gathers, so the mouse is not
   * heard at all. Its turn, its tilt, a hand's aim, the wheel and the buttons do nothing, and nothing made
   * meanwhile is laid into the first tick after. The keys are still followed, so that a key let go while held
   * is not taken as down afterwards.
   */
  held = false;

  constructor(numbers: DesktopNumbers) {
    this.n = numbers;
    this.restKeys = { desktopHandSideM: numbers.handSideM, desktopHandDownM: numbers.handDownM, desktopHandNearM: numbers.handNearM };
    const [restDownM, restNearM] = [numbers.handRestDownM, numbers.handRestNearM];
    this.restingKeys = restDownM === undefined || restNearM === undefined ? null : { desktopHandSideM: numbers.handSideM, desktopHandRestDownM: restDownM, desktopHandRestNearM: restNearM };
    this.aim = { main: this.rest(), other: this.rest() };
  }

  private rest(): { yawDeg: number; pitchDeg: number; reachM: number } {
    return { yawDeg: 0, pitchDeg: 0, reachM: this.n.handNearM };
  }

  private restHands(): void {
    this.aim.main = this.rest();
    this.aim.other = this.rest();
    this.rests.main = true;
    this.rests.other = true;
  }

  /** Start the next walk on the same page. The page still owns the hold and the mouse. */
  restart(): void {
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

  /** A key went down or came up. Answers whether the key is one of the desktop's own. */
  key(code: string, isDown: boolean, repeat = false): boolean {
    // Neither a release nor a repeat left over from the previous walk is a first press.
    if (!isDown) return this.down.delete(code);
    if (repeat && !this.down.has(code)) return false;
    // These are presses, not continuous controls. Track the edge even under a hold, but never queue it.
    if (isHandKey(code)) {
      if (this.down.has(code)) return true;
      this.down.add(code);
      if (this.held) return false;
      if (code === 'KeyF' || code === 'KeyG') return this.press(code === 'KeyF' ? 0 : 2);
      this.wheel(code === 'KeyN' ? 1 : -1);
      return true;
    }
    const handPose = code in AIM_KEYS || code === REST_KEY;
    if (handPose && this.held) return false;
    const own = code in WALK_KEYS || code === TURN_LEFT_KEY || code === TURN_RIGHT_KEY || code === LOOK_UP_KEY || code === LOOK_DOWN_KEY || RUN_KEYS.includes(code) || code === LOWER_KEY || handPose;
    if (!own) return false;
    this.touched = true;
    this.down.add(code);
    if (code === REST_KEY) this.restHands();
    if (code in AIM_KEYS) this.aimedLast = AIM_KEYS[code];
    return true;
  }

  /** The hand the mouse aims now, or null while it turns the view. */
  private aiming(): HandName | null {
    for (const [code, hand] of Object.entries(AIM_KEYS)) if (this.down.has(code)) return hand;
    return null;
  }

  /** The mouse moved by so many pixels: to the right, and down. */
  mouseMove(dx: number, dy: number): void {
    if (this.held || !Number.isFinite(dx) || !Number.isFinite(dy) || (dx === 0 && dy === 0)) return;
    this.touched = true;
    const [left, up] = [-dx * this.n.mouseDegreesPerPixel, -dy * this.n.mouseDegreesPerPixel];
    const hand = this.aiming();
    if (hand) {
      const a = this.aim[hand];
      this.rests[hand] = false;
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
    this.touched = true;
    this.closed[hand] = !this.closed[hand];
    return true;
  }

  /** The wheel turned: away from the walker reaches the hand aimed last farther out. */
  wheel(deltaY: number): void {
    if (this.held || !Number.isFinite(deltaY) || deltaY === 0) return;
    this.touched = true;
    const a = this.aim[this.aimedLast];
    this.rests[this.aimedLast] = false;
    a.reachM = clamp(a.reachM - Math.sign(deltaY) * this.n.handWheelStepM, this.n.handNearM, this.n.handFarM);
  }

  /** A shortcut took the key. Forget its press without counting the shortcut as use of the device. */
  letGoOfKey(code: string): void {
    this.down.delete(code);
  }

  /** The page lost the keyboard: every key counts as let go, so that no key stays held behind the page's back. */
  letGoOfKeys(): void {
    this.down.clear();
  }

  /**
   * Where a hand is. The sums are ./hand-rest.ts's, each written once: a hand that the mouse and the wheel have
   * not moved lies exactly where `handResting` puts it for this head, by the keys of the rest alone; one they
   * have moved is held by `handHeld`, from where every reach starts, and reads nothing of the rest.
   */
  private hand(name: HandName, head: Vec3): Pose {
    const a = this.aim[name];
    const pitchDeg = clamp(this.pitchDeg + a.pitchDeg, -this.n.pitchLimitDegrees, this.n.pitchLimitDegrees);
    // In the rig's frame the walker faces ahead: the rig turns, and the head only tilts.
    if (this.rests[name] && this.restingKeys) return handResting(name, { p: head, q: turnOf(0, pitchDeg) }, this.restingKeys);
    return handHeld(name, head, 0, this.restKeys, { yawDeg: a.yawDeg, pitchDeg, reachM: a.reachM });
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
    const up = ((this.down.has(LOOK_UP_KEY) ? 1 : 0) - (this.down.has(LOOK_DOWN_KEY) ? 1 : 0)) * perTick;
    if (up !== 0) this.pitchDeg = clamp(this.pitchDeg + up, -this.n.pitchLimitDegrees, this.n.pitchLimitDegrees);
    const head: Vec3 = [0, this.down.has(LOWER_KEY) ? this.n.loweredHeadM : this.n.eyeHeightM, 0];
    return {
      head: { p: head, q: turnOf(0, this.pitchDeg) },
      hands: { main: this.hand('main', head), other: this.hand('other', head) },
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
  const onKey = (isDown: boolean) => (e: KeyboardEvent) => {
    if (!desktopKeyAllowed(e, doc)) {
      if (!isDown) device.letGoOfKey(e.code);
      return;
    }
    if (isHandKey(e.code)) {
      // Always release the latch, even if a shortcut or a text field took the key after the press.
      if (!isDown) {
        device.key(e.code, false);
        return;
      }
      const target = e.target as HTMLElement | null;
      if (e.repeat || e.defaultPrevented || e.isComposing || e.keyCode === 229 || doc.hasFocus?.() === false ||
          target?.isContentEditable || target?.matches?.('input, textarea, select, [role="textbox"]')) return;
      // The cover can already be up before the first display frame sets the device's loading hold.
      if (doc.getElementById?.(STAGE_ID)?.classList.contains(COVERED)) return;
    }
    if (e.code === LIST_KEY) {
      if (isDown && !e.repeat) options.onList();
      e.preventDefault();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) {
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
  const mouseBlocked = (e: MouseEvent) => e.defaultPrevented || doc.getElementById?.(STAGE_ID)?.classList.contains(COVERED);
  const move = (e: MouseEvent) => {
    if (away) {
      away = false;
      return;
    }
    if (mouseBlocked(e) || doc.hasFocus?.() === false) return;
    if (held() || free) device.mouseMove(e.movementX, e.movementY);
  };
  const refused = () => { free = true; };
  const press = (e: MouseEvent) => {
    if (mouseBlocked(e)) return;
    // A press on the picture gives the page the keyboard. A page inside a frame has it only once the frame has
    // the focus, which the browser gives by the default of a press: so where the document has no focus the press
    // takes it, its default is left alone, and it closes no hand. A document that has the focus, or cannot say,
    // is pressed as before.
    const unfocused = doc.hasFocus?.() === false;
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
    if (e.ctrlKey || e.metaKey || e.altKey || mouseBlocked(e) || doc.hasFocus?.() === false) return;
    if (held() || free) {
      device.wheel(e.deltaY);
      e.preventDefault();
    }
  };
  const menu = (e: Event) => e.preventDefault();
  const blur = () => device.letGoOfKeys();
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
    doc.removeEventListener('mousemove', move);
    root?.removeEventListener('mouseleave', left);
    unhear();
    canvas.removeEventListener('mousedown', press);
    canvas.removeEventListener('wheel', wheel);
    canvas.removeEventListener('contextmenu', menu);
  };
}
