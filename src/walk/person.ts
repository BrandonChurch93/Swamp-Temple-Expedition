// A person at the desktop follows the performer's whole take, by node: nothing is drawn and no page is opened.
// The take's inputs place the head and both hands freely; a person at the desktop has the keys and the mouse of
// src/capture/desktop.ts and nothing else. Here the take is played beside a second walker whose inputs of every
// tick come out of that device alone (DesktopDevice.take()): the keys walk him after the take's feet, the mouse
// turns his view as the take looks or aims one hand at where the take's hand is, the wheel reaches it, a button
// closes or opens it, C lowers his head. Whatever state of the table the take stands in and he does not come to
// is named, and he is set beside the take again (his state made the take's) so that the next state is tried too.
// What it measures is this follower, tick for tick with the take: a state he does not come to is one THIS way of
// playing does not reach, and whether a person reaches it some other way is not measured here.
import { DesktopDevice, LOOK_DOWN_KEY, LOOK_UP_KEY, TURN_LEFT_KEY, TURN_RIGHT_KEY, keyTurnPerTick, type DesktopNumbers } from '../capture/desktop.ts';
import { HAND_RESTING_PATHS, lookOf } from '../capture/hand-rest.ts';
import { MAIN_HAND_SIDE } from '../capture/hand-side.ts';
import type { HandName, Stepped, TickInputs, Vec3, World, WorldState } from './contract.ts';
import { makeState, stepState } from './state.ts';
import { allStates } from './table.ts';

/** What a person's hand and mouse do in one tick at the most (the follower's own measure of a quick hand). */
export const PERSON = {
  /** Pixels the mouse moves in a tick at the most: at 60 ticks a second, 4,800 pixels a second. */
  mousePixelsPerTick: 80,
  /** Notches of the wheel in a tick at the most. */
  wheelNotchesPerTick: 1,
  /** The coarse person: the looks after which a notch he turned is taken as heard, and seen in his hand's reach. */
  wheelWaitLooks: 3,
  /** The coarse person: the looks the take stands at the most, before a hand of it closes or opens, for his own hand to reach as far. */
  gripWaitLooks: 30,
  /**
   * The coarse person: the ticks on end he may stand in a state the take has left, before the take is taken up
   * again there. MEASURED on the take of Dec 10 at 12 ticks a look: 2,208 at the most where nothing went wrong
   * (the cell of the side room, whose journal he does not read).
   */
  behindTicks: 3000,
  /** The coarse person: so many ticks before the take's tools were last where his are, and as many more each further time, the take is taken up again. */
  behindBackTicks: 120,
  /** The coarse person: the times the take is taken up again in one state; after them he follows it as it runs. */
  behindTries: 6,
  /** Farther than this behind the take's feet he runs, in metres. */
  runBehindM: 0.25,
  /** After the take has come to a state, the ticks he is given to come to it too. */
  graceTicks: 600,
  /** A hand of the take that closes or opens within so many ticks gets the mouse first. */
  aheadTicks: 20,
  /** He walks toward where the take's walker will stand so many ticks on. */
  leadTicks: 10,
  /**
   * By keys (PersonWay.keys): the share of half the page that the two hands' aims may take together, to a side or
   * up and down, with the view laid as the take looks, before he lays the view past the take's look toward the hands.
   */
  pointerShare: 0.5,
  /** By keys: he leaves the view's keys alone while the view is within so many degrees of where he would lay it. */
  viewSlackDegrees: 3,
  /** By keys: a hand's bearing from the view counts no farther than this, in degrees, when the view is laid. */
  wideDegrees: 120,
  /** By keys: once the hand that does not hold the blade lies this many pixels of the mouse behind, the view's keys rest for a tick and the mouse rights it. */
  otherBehindPx: 40,
} as const;

/** The page a person plays on where it does not hold the mouse: its picture, in pixels (the deputy's note n3832). */
export const PERSON_PAGE = { widthPx: 1280, heightPx: 720 } as const;

/**
 * The numbers of the desktop as the page reads them (src/capture/interface.ts). Where a hand lies that nothing
 * holds is the engine's alone to name: its two numbers are read here by the engine's own list of their paths
 * (HAND_RESTING_PATHS of src/capture/hand-rest.ts: the hand's side, then how far below the eyes, then how far
 * ahead), and this file names neither key.
 */
export function desktopNumbersOf(world: World): DesktopNumbers {
  const { walk, engine, clock } = world.sources.config as unknown as { walk: { eyeHeightM: number; turn: { smoothDegreesPerSecond: number } }; engine: Record<string, number>; clock: { tickHz: number } };
  const read = (path: string): number => path.split('.').reduce<unknown>((within, key) => (within as Record<string, unknown>)[key], world.sources.config) as number;
  const [, restDownM, restNearM] = HAND_RESTING_PATHS.map(read);
  return {
    eyeHeightM: walk.eyeHeightM,
    mouseDegreesPerPixel: engine.desktopMouseDegreesPerPixel,
    pitchLimitDegrees: engine.desktopPitchLimitDegrees,
    loweredHeadM: engine.desktopLoweredHeadM,
    handSideM: engine.desktopHandSideM,
    handDownM: engine.desktopHandDownM,
    handNearM: engine.desktopHandNearM,
    handFarM: engine.desktopHandFarM,
    handWheelStepM: engine.desktopHandWheelStepM,
    handRestDownM: restDownM,
    handRestNearM: restNearM,
    // How far a key of the view turns or tilts him in a tick it is held, by the engine's own sum.
    keyTurnDegreesPerTick: keyTurnPerTick(walk.turn.smoothDegreesPerSecond, clock.tickHz),
  };
}

/** What a broken copy of the person lacks: a mouse with no buttons, a desk with no mouse, a keyboard with no keys to walk. */
export interface PersonLacks { buttons?: boolean; mouse?: boolean; walkKeys?: boolean }

/**
 * How he turns and tilts the view. Without `keys`: by the mouse, as on a page that holds it. With `keys`: by the
 * four keys alone (ArrowLeft and ArrowRight turn, KeyI and KeyK tilt, each by walk.turn.smoothDegreesPerSecond
 * over the clock's ticks in every tick it is down: engine's choice, notes n3831 and n3832), the mouse moved only
 * with E or Q held, to aim a hand. On a page that does not hold the mouse the pointer is a place: every aim is a
 * move of it, so the two hands' aims together are where it stands. He keeps it inside the page: a move that would
 * carry it out is cut short at the edge, and counted.
 */
export interface PersonWay {
  keys?: { pageWidthPx: number; pageHeightPx: number };
  /**
   * The coarse person (CoarsePerson): he looks and presses once in so many ticks, and what he holds is held until
   * he looks again. In that one look the mouse and the wheel may go as far as in so many ticks, his stride is so
   * many steps long, and the take's walker has gone so many ticks since he last looked. Not given: every tick.
   */
  every?: number;
  /**
   * The coarse person's wheel, as a live page hears it: a notch comes a picture or two after it was turned, and
   * two that wait are heard as one. So he reads how far each hand reaches from where it lies in the state he
   * sees, not from his own count; to that he adds the notches he turned in his last few looks, which may not be
   * heard yet; he turns a notch a look for one hand only until those are heard, and keeps that hand the one
   * aimed last. Not given: his own count, a notch a tick, as it was.
   */
  wheelSeen?: boolean;
}
/** The four keys of the view, by the keyboard's code: the desktop device's own. */
export const VIEW_KEYS = { left: TURN_LEFT_KEY, right: TURN_RIGHT_KEY, up: LOOK_UP_KEY, down: LOOK_DOWN_KEY } as const;

/** Where the pointer went on the page in a run by keys. */
export interface PointerRun {
  page: [number, number];
  /** The least and the most of its place, in pixels from the page's left and top; it begins in the middle. */
  least: [number, number];
  most: [number, number];
  /** The ticks in which a move was cut short at the page's edge, and in which states. */
  heldAtEdge: number;
  heldIn: Record<string, number>;
  /** The ticks a key of the view was down. */
  turnTicks: number;
  tiltTicks: number;
}

/** One state of the table as the take came to it, and how the follower fared. */
export interface PersonState {
  /** The id of the state row. */
  state: string;
  /** The tick at which the take first stood in it. */
  takeTick: number;
  /** The tick at which the follower first stood in it, or null where he did not. */
  personTick: number | null;
  /** 'landing' for the state both start in, 'person' where his own inputs brought him to it, 'take only' where they did not. */
  by: 'landing' | 'person' | 'take only';
  /** Where he did not: what was seen. */
  why?: string;
}

export interface PersonRun {
  ticks: number;
  /** Every state the take stood in, in its order. */
  states: PersonState[];
  /** States of the table the take never stood in. */
  neverInTake: string[];
  /** How often he was set beside the take again. */
  setBeside: number;
  /** Set-backs the take had and the follower had too, by the same obstacle, within the ticks he is given. */
  setBacksBoth: number;
  /** Set-backs of the take the follower did not have. */
  notSetBack: { tick: number; id: string }[];
  /** Set-backs of the follower the take did not have. */
  setBacks: { tick: number; id: string; cause: number; inState: string }[];
  /** Where he stood in a state the take did not stand in, longer than the ticks he is given. */
  astray: { tick: number; state: string; takeIn: string }[];
  /** The farthest his feet stood from the take's, in metres, and the tick. */
  farthestM: number;
  farthestAtTick: number;
  /** By keys: where his pointer went. */
  pointer?: PointerRun;
  /** The ticks at which his feet first stood farther from the take's than he runs after (PERSON.runBehindM), each time, with where he stood. */
  fellBehind: { tick: number; feet: Vec3; inState: string }[];
  /** At the ticks a hand of the take closed or opened: the farthest his hand stood from the take's, in metres. */
  gripFarthestM: number;
  gripFarthestAtTick: number;
  gripChanges: number;
  /** What the table refused him. */
  refused: number;
  endedIn: string;
  takeEndedIn: string;
}

const RAD = Math.PI / 180;
const wrap = (deg: number): number => ((((deg + 180) % 360) + 360) % 360) - 180;
const KEYS: [code: string, forward: number, right: number][] = [['KeyW', 1, 0], ['KeyS', -1, 0], ['KeyA', 0, -1], ['KeyD', 0, 1]];
const AIM_KEY: Record<HandName, string> = { main: 'KeyE', other: 'KeyQ' };
const BUTTON: Record<HandName, number> = { main: 0, other: 2 };
const HANDS: HandName[] = ['main', 'other'];

interface Aim { yawDeg: number; pitchDeg: number; reachM: number }
interface Inner { aim: Record<HandName, Aim>; pitchDeg: number; closed: Record<HandName, boolean>; down: Set<string> }

/** The follower: a device and the walker its inputs move. */
/**
 * One thing a person does at the desktop: a key goes down or comes up, the mouse moves by so many pixels, the
 * wheel turns one way, a button of the mouse is pressed. A run's calls, tick by tick, are what a page is driven
 * with: each is one event of the keys or the mouse.
 */
export type DeviceCall = { key: string; down: boolean } | { move: [number, number] } | { wheel: number } | { press: number };

/** The desktop's device, which notes each thing done at it that it takes; it changes nothing of what the device does. */
class Tapped extends DesktopDevice {
  calls: DeviceCall[] = [];
  override key(code: string, isDown: boolean): boolean {
    const own = super.key(code, isDown);
    if (own) this.calls.push({ key: code, down: isDown });
    return own;
  }
  override mouseMove(dx: number, dy: number): void {
    if (Number.isFinite(dx) && Number.isFinite(dy) && (dx !== 0 || dy !== 0)) this.calls.push({ move: [dx, dy] });
    super.mouseMove(dx, dy);
  }
  override press(button: number): boolean {
    const own = super.press(button);
    if (own) this.calls.push({ press: button });
    return own;
  }
  override wheel(deltaY: number): void {
    if (Number.isFinite(deltaY) && deltaY !== 0) this.calls.push({ wheel: Math.sign(deltaY) });
    super.wheel(deltaY);
  }
}

class Follower {
  device: Tapped;
  /** The things done at the device since they were last taken, in their order. */
  callsDone(): DeviceCall[] {
    return this.device.calls.splice(0);
  }
  /** By keys: the degrees a key of the view turns or tilts in a tick. */
  private readonly stepDeg: number;
  /** By keys: whether he is turning, and tilting, the view to carry the hands. */
  private carries: [boolean, boolean] = [false, false];
  /** The hand the config gives the blade. */
  private readonly bladeHand: HandName;
  /** By keys: where the pointer is on the page, and what it did. */
  private pointer: [number, number] = [0, 0];
  readonly pointerRun: PointerRun | null = null;
  constructor(private readonly world: World, private readonly n: DesktopNumbers, private readonly lacks: PersonLacks & PersonWay) {
    this.stepDeg = n.keyTurnDegreesPerTick ?? 0;
    const blade = (world.sources.config as unknown as { hands: { items: Record<string, { hand?: string }> } }).hands.items.machete?.hand;
    this.bladeHand = blade === 'other' ? 'other' : 'main';
    if (lacks.keys) {
      const page: [number, number] = [lacks.keys.pageWidthPx, lacks.keys.pageHeightPx];
      this.pointerRun = { page, least: [page[0] / 2, page[1] / 2], most: [page[0] / 2, page[1] / 2], heldAtEdge: 0, heldIn: {}, turnTicks: 0, tiltTicks: 0 };
    }
    this.device = this.made();
    this.touch();
  }

  /** A new device; by keys, with the pointer in the middle of the page. */
  private made(): Tapped {
    const device = new Tapped(this.n);
    if (this.pointerRun) {
      this.pointer = [this.pointerRun.page[0] / 2, this.pointerRun.page[1] / 2];
      this.carries = [false, false];
    }
    return device;
  }

  /**
   * He touches each hand once, a pixel to a side and back: from then on it lies where his aim holds it, as the
   * take's hands lie, and not where the desktop rests a hand nothing has moved (the engine's two numbers of the rest: HAND_RESTING_PATHS).
   */
  private touch(): void {
    if (this.lacks.mouse) return;
    for (const hand of HANDS) {
      this.device.key(AIM_KEY[hand], true);
      this.device.mouseMove(1, 0);
      this.device.mouseMove(-1, 0);
      this.device.key(AIM_KEY[hand], false);
    }
  }

  /** The device's own count of where it stands: read, never written. */
  private get inner(): Inner {
    return this.device as unknown as Inner;
  }

  /** A new device, its head tilted as the walker's is and its hands closed as his are: after he is set beside the take. */
  fresh(state: WorldState): void {
    this.device = this.made();
    this.takeStood = null;
    this.cameUp = false;
    this.touch();
    const pitch = lookOf(state.walker.head.q).pitchDeg;
    // By keys the mouse tilts nothing: his head looks straight ahead again, and the keys tilt it from there.
    if (!this.pointerRun) this.device.mouseMove(0, -Math.round(pitch / this.n.mouseDegreesPerPixel) || 0);
    for (const hand of HANDS) if (state.walker.grip[hand]) this.device.press(BUTTON[hand]);
  }

  private key(code: string, down: boolean): void {
    if (this.inner.down.has(code) !== down) this.device.key(code, down);
  }

  /** The coarse person: he lets go of the keys that walk, until he looks again. */
  standsStill(): void {
    for (const [code] of KEYS) this.key(code, false);
    this.key('ShiftLeft', false);
  }

  /** The aim that lays a hand nearest a point of the world, for a head at this height over his feet. */
  private aimFor(hand: HandName, state: WorldState, yawDeg: number, headUpM: number, viewPitchDeg: number, at: Vec3): { aim: Aim; shortM: number; wideYawDeg: number } {
    const w = state.walker;
    const right = (hand === 'main') === (MAIN_HAND_SIDE === 'right');
    const side = right ? this.n.handSideM : -this.n.handSideM;
    const yaw = yawDeg * RAD;
    const sunk = w.sunkM ?? 0;
    // The shoulder in the world: beside the head, below the eyes.
    const from: Vec3 = [w.feet[0] + side * Math.cos(yaw), w.feet[1] + headUpM - sunk - this.n.handDownM, w.feet[2] - side * Math.sin(yaw)];
    const v: Vec3 = [at[0] - from[0], at[1] - from[1], at[2] - from[2]];
    // Into the rig's frame: -z ahead, +x his right.
    const x = v[0] * Math.cos(yaw) - v[2] * Math.sin(yaw);
    const z = v[0] * Math.sin(yaw) + v[2] * Math.cos(yaw);
    const far = Math.hypot(x, v[1], z);
    const limit = this.n.pitchLimitDegrees;
    const clampTo = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
    const wantYaw = far < 1e-9 ? 0 : clampTo(Math.atan2(-x, -z) / RAD, -limit, limit);
    const wantPitch = far < 1e-9 ? 0 : clampTo(Math.asin(clampTo(v[1] / far, -1, 1)) / RAD, -limit, limit);
    const notches = clampTo(Math.round((far - this.n.handNearM) / this.n.handWheelStepM), 0, Math.round((this.n.handFarM - this.n.handNearM) / this.n.handWheelStepM));
    const reachM = this.n.handNearM + notches * this.n.handWheelStepM;
    const aim: Aim = { yawDeg: wantYaw, pitchDeg: clampTo(wantPitch - viewPitchDeg, -limit, limit), reachM };
    const pitch = clampTo(viewPitchDeg + aim.pitchDeg, -limit, limit) * RAD;
    const got: Vec3 = [-Math.sin(wantYaw * RAD) * Math.cos(pitch) * reachM, Math.sin(pitch) * reachM, -Math.cos(wantYaw * RAD) * Math.cos(pitch) * reachM];
    return { aim, shortM: Math.hypot(got[0] - x, got[1] - v[1], got[2] - z), wideYawDeg: far < 1e-9 ? 0 : Math.atan2(-x, -z) / RAD };
  }

  /** How far each hand reaches, read from where it lies in the state: the aim that holds it there. */
  private reachSeen(mine: WorldState): Record<HandName, number> {
    const me = mine.walker;
    const headUp = me.head.p[1] + (me.sunkM ?? 0) - me.feet[1];
    const of = (hand: HandName) => this.aimFor(hand, mine, me.rig.yawDeg, headUp, 0, me.hands[hand].p).aim.reachM;
    return { main: of('main'), other: of('other') };
  }
  /** How far the take's hand reaches in the inputs of one of its ticks: by whole notches, as the wheel holds it. */
  private reachIn(hand: HandName, of: TickInputs): number {
    const right = (hand === 'main') === (MAIN_HAND_SIDE === 'right');
    const side = right ? this.n.handSideM : -this.n.handSideM;
    const p = of.hands[hand].p;
    const far = Math.hypot(p[0] - side, p[1] - (of.head.p[1] - this.n.handDownM), p[2]);
    const most = Math.round((this.n.handFarM - this.n.handNearM) / this.n.handWheelStepM);
    return this.n.handNearM + Math.min(most, Math.max(0, Math.round((far - this.n.handNearM) / this.n.handWheelStepM))) * this.n.handWheelStepM;
  }
  /** By how many notches his hand, as it lies in the state, reaches short of (+) or past (-) the take's hand in the inputs of one of its ticks. */
  reachOff(mine: WorldState, hand: HandName, of: TickInputs): number {
    return Math.round((this.reachIn(hand, of) - this.reachSeen(mine)[hand]) / this.n.handWheelStepM);
  }
  /**
   * With `wheelSeen`: the notches he turned of late for one hand: how far that hand reached before the first of
   * them, how many he turned since (farther is +1), and how many looks ago each was. A notch turned more looks ago
   * than `PERSON.wheelWaitLooks` that his hand's reach does not show is taken as lost on the way, and is turned again.
   */
  private notch: { hand: HandName; fromM: number; turned: number; ago: number[] } | null = null;

  /** Where the take's walker stood a tick ago. */
  private takeStood: Vec3 | null = null;
  /** By keys: the view's keys rested in the tick before, for the hand that does not hold the blade. */
  private rested = false;
  /** True once he has come up to a walker of the take who stands: he stands too, until that one walks again. */
  private cameUp = false;
  /** The way he walked last: forward and to his right. */
  private lastWay: [number, number] = [1, 0];

  /** The inputs of a tick in which he goes on as the take's walker did when he was set back: walking the way he last walked, or standing; the mouse still. */
  goesOn(walks: boolean): TickInputs {
    for (const [code, f, r] of KEYS) this.key(code, walks && ((f !== 0 && f === this.lastWay[0]) || (r !== 0 && r === this.lastWay[1])));
    return this.device.take();
  }

  /** The inputs of his next tick, out of the device: toward where the take's walker stands now. */
  inputs(mine: WorldState, take: WorldState, takeInputs: TickInputs, soon: TickInputs, later: readonly Stepped[] = [], whenHeard: Record<HandName, TickInputs> | null = null): TickInputs {
    const n = this.n;
    const [me, him] = [mine.walker, take.walker];
    const every = this.lacks.every ?? 1;
    const cap = PERSON.mousePixelsPerTick * every;
    const look = lookOf(him.head.q);
    const myYaw = me.rig.yawDeg;
    // The head: lowered where the take's is nearer the lowered height than the standing one, or where his hands
    // reach what the take holds only from there.
    const himUp = him.head.p[1] + (him.sunkM ?? 0) - him.feet[1];
    let lower = himUp < (n.eyeHeightM + n.loweredHeadM) / 2;
    if (!lower) {
      const short = (up: number) => Math.max(...HANDS.map((hand) => this.aimFor(hand, mine, myYaw, up, this.inner.pitchDeg, him.hands[hand].p).shortM));
      if (short(n.eyeHeightM) > 0.1 && short(n.loweredHeadM) < short(n.eyeHeightM) - 0.1) lower = true;
    }
    this.key('KeyC', lower);
    const headUp = lower ? n.loweredHeadM : n.eyeHeightM;

    // Where he walks: toward where the take's walker will stand a few ticks on, as he goes now.
    const cfg = this.world.sources.config as unknown as { walk: { walkSpeedMps: number; wadeSpeedMps: number } };
    const half = ((him.gait === 'wade' ? cfg.walk.wadeSpeedMps : cfg.walk.walkSpeedMps) * this.world.tickSeconds * every) / 2;
    const went: [number, number] = this.takeStood ? [(him.feet[0] - this.takeStood[0]) / every, (him.feet[2] - this.takeStood[2]) / every] : [0, 0];
    this.takeStood = him.feet;
    const to: [number, number] = [him.feet[0] + went[0] * PERSON.leadTicks - me.feet[0], him.feet[2] + went[1] * PERSON.leadTicks - me.feet[2]];
    const away = Math.hypot(him.feet[0] - me.feet[0], him.feet[2] - me.feet[2]);
    // His view: as the take looks; and while the take's walker walks, turned by no more than half an eighth of a
    // turn from it, so that one of the eight ways the keys walk lies along his way: a person looks nearly where he
    // goes and walks straight.
    let viewYaw = look.yawDeg;
    const walks = takeInputs.move.forward !== 0 || takeInputs.move.right !== 0;
    if (walks && Math.hypot(to[0], to[1]) > 4 * half) {
      const off = wrap(Math.atan2(-to[0], -to[1]) / RAD - look.yawDeg);
      viewYaw = look.yawDeg + off - Math.round(off / 45) * 45;
    }

    // By keys: the view is turned and tilted by its four keys, and by them alone. He lays it as the take looks, as
    // fast as the keys turn: the hands then lie before him as they lay before the take's walker, and their two
    // aims together, which are where the pointer stands on the page, stay near its middle. Where the two aims
    // together would still take more than his share of the page, he lays the view past the take's look by half
    // of what is over, toward the hands. He leaves the keys alone while the view is within his slack of that.
    // A key of the view turns both hands with it and the mouse rights one hand in a tick: so in a tick a key of the
    // view acts the mouse goes to the blade's hand, which then never moves but as the take's does (a hand that
    // jumps with the view would count as swung); the other hand waits, and once it lies too far behind the keys
    // rest for a tick and the mouse rights it.
    const limitTo = (value: number): number => Math.min(n.pitchLimitDegrees, Math.max(-n.pitchLimitDegrees, value));
    let keyTurned = 0;
    let [aimYaw, aimPitch] = [myYaw, this.inner.pitchDeg];
    let viewKeyActs = false;
    const run = this.pointerRun;
    if (run) {
      const half = [(run.page[0] / 2) * n.mouseDegreesPerPixel, (run.page[1] / 2) * n.mouseDegreesPerPixel];
      const myPitch = this.inner.pitchDeg;
      // The two aims together, were the view laid as the take looks.
      const takePitch = limitTo(look.pitchDeg);
      const sum = [0, 0];
      for (const hand of HANDS) {
        const a = this.aimFor(hand, mine, look.yawDeg, headUp, takePitch, him.hands[hand].p);
        sum[0] += Math.min(PERSON.wideDegrees, Math.max(-PERSON.wideDegrees, a.wideYawDeg));
        sum[1] += a.aim.pitchDeg;
      }
      const share = PERSON.pointerShare;
      const past = sum.map((both, i) => (Math.sign(both) * Math.max(0, Math.abs(both) - share * half[i])) / 2);
      const off = [wrap(look.yawDeg + past[0] - myYaw), limitTo(takePitch + past[1]) - myPitch];
      const slack = PERSON.viewSlackDegrees;
      for (const i of [0, 1]) {
        if (Math.abs(off[i]) > slack) this.carries[i] = true;
        if (Math.abs(off[i]) <= this.stepDeg / 2) this.carries[i] = false;
      }
      // The other hand's place behind, as the view stands now.
      const other: HandName = this.bladeHand === 'main' ? 'other' : 'main';
      const behind = (() => {
        const { aim } = this.aimFor(other, mine, myYaw, headUp, myPitch, him.hands[other].p);
        const at = this.inner.aim[other];
        return Math.max(Math.abs(aim.yawDeg - at.yawDeg), Math.abs(aim.pitchDeg - at.pitchDeg)) / n.mouseDegreesPerPixel;
      })();
      // The keys rest no two ticks running: a hand the page's edge keeps behind is righted by the view's turn, not by waiting.
      const rests = !this.rested && (behind > PERSON.otherBehindPx || takeInputs.grip[other] !== this.inner.closed[other] || soon.grip[other] !== this.inner.closed[other]);
      this.rested = rests;
      const [left, right] = [!rests && this.carries[0] && off[0] > 0, !rests && this.carries[0] && off[0] < 0];
      const [up, down] = [!rests && this.carries[1] && off[1] > 0, !rests && this.carries[1] && off[1] < 0];
      this.key(VIEW_KEYS.left, left);
      this.key(VIEW_KEYS.right, right);
      this.key(VIEW_KEYS.up, up);
      this.key(VIEW_KEYS.down, down);
      if (left || right) run.turnTicks += 1;
      if (up || down) run.tiltTicks += 1;
      viewKeyActs = left || right || up || down;
      keyTurned = left ? this.stepDeg : right ? -this.stepDeg : 0;
      aimYaw = myYaw + keyTurned;
      aimPitch = limitTo(myPitch + (up ? this.stepDeg : down ? -this.stepDeg : 0));
    }

    // The mouse: what is farthest off gets it this tick, the view or one hand. By keys it has the hands alone.
    const viewPx = run ? [0, 0] : [-wrap(viewYaw - myYaw) / n.mouseDegreesPerPixel, -(limitTo(look.pitchDeg) - this.inner.pitchDeg) / n.mouseDegreesPerPixel];
    const seen = this.lacks.wheelSeen ? this.reachSeen(mine) : null;
    if (seen && this.notch) {
      this.notch.ago = this.notch.ago.map((looks) => looks + 1).filter((looks) => looks <= PERSON.wheelWaitLooks);
      if (this.notch.ago.length === 0) this.notch = null;
    }
    // The notches he turned that are not yet seen in the hand they were for: those turned, less those its reach
    // shows, and no more than he turned in his last few looks.
    const onTheWay = (hand: HandName) => {
      if (!seen || !this.notch || this.notch.hand !== hand) return 0;
      const unseen = this.notch.turned - Math.round((seen[hand] - this.notch.fromM) / n.handWheelStepM);
      return Math.sign(unseen) * Math.min(Math.abs(unseen), this.notch.ago.length);
    };
    const wants = HANDS.map((hand) => {
      const { aim } = this.aimFor(hand, mine, aimYaw, headUp, aimPitch, him.hands[hand].p);
      const now = this.inner.aim[hand];
      const px = [-(aim.yawDeg - now.yawDeg) / n.mouseDegreesPerPixel, -(aim.pitchDeg - now.pitchDeg) / n.mouseDegreesPerPixel];
      const notches = seen ? (this.notch && this.notch.hand !== hand ? 0 : Math.round(((whenHeard ? this.reachIn(hand, whenHeard[hand]) : aim.reachM) - seen[hand]) / n.handWheelStepM) - onTheWay(hand)) : Math.round((aim.reachM - now.reachM) / n.handWheelStepM);
      // A hand about to close or open comes first.
      const due = takeInputs.grip[hand] !== this.inner.closed[hand] || soon.grip[hand] !== this.inner.closed[hand];
      return { hand, px, notches, far: Math.max(Math.abs(px[0]), Math.abs(px[1])) + Math.abs(notches) * 10 + (due ? 1e6 : 0) };
    });
    const viewFar = Math.max(Math.abs(viewPx[0]), Math.abs(viewPx[1]));
    const blade = wants[HANDS.indexOf(this.bladeHand)];
    const first = viewKeyActs && blade.far >= 1 ? blade : wants[0].far >= wants[1].far ? wants[0] : wants[1];
    const moved = (px: number[]): [number, number] => {
      const most = Math.max(Math.abs(px[0]), Math.abs(px[1]));
      const scale = most > cap ? cap / most : 1;
      return [Math.round(px[0] * scale), Math.round(px[1] * scale)];
    };
    let turned = keyTurned;
    if (this.lacks.mouse) {
      // No mouse: nothing turns and no hand is aimed.
    } else if (first.far > viewFar && first.far >= 1) {
      this.key(AIM_KEY[first.hand], true);
      let [dx, dy] = moved(first.px);
      if (run) {
        // The pointer stays on the page: a move that would carry it out ends at the edge.
        const to: [number, number] = [Math.min(run.page[0] - 1, Math.max(0, this.pointer[0] + dx)), Math.min(run.page[1] - 1, Math.max(0, this.pointer[1] + dy))];
        if (to[0] !== this.pointer[0] + dx || to[1] !== this.pointer[1] + dy) {
          run.heldAtEdge += 1;
          run.heldIn[me.table.at] = (run.heldIn[me.table.at] ?? 0) + 1;
        }
        [dx, dy] = [to[0] - this.pointer[0], to[1] - this.pointer[1]];
        this.pointer = to;
        run.least = [Math.min(run.least[0], to[0]), Math.min(run.least[1], to[1])];
        run.most = [Math.max(run.most[0], to[0]), Math.max(run.most[1], to[1])];
      }
      this.device.mouseMove(dx, dy);
      const turn = Math.sign(first.notches) * Math.min(Math.abs(first.notches), PERSON.wheelNotchesPerTick);
      // The wheel away from him reaches farther: a negative deltaY.
      for (let k = 0; k < Math.abs(turn); k++) this.device.wheel(-Math.sign(turn));
      this.key(AIM_KEY[first.hand], false);
      if (seen && turn !== 0) {
        if (!this.notch) this.notch = { hand: first.hand, fromM: seen[first.hand], turned: 0, ago: [] };
        this.notch.turned += Math.sign(turn);
        this.notch.ago.push(0);
      } else if (seen && this.notch && this.notch.hand !== first.hand) {
        // The notch not yet seen is for the other hand: its key goes down and up, so that hand is the one aimed last.
        this.key(AIM_KEY[this.notch.hand], true);
        this.key(AIM_KEY[this.notch.hand], false);
      }
    } else if (run) {
      for (const hand of HANDS) this.key(AIM_KEY[hand], false);
    } else {
      for (const hand of HANDS) this.key(AIM_KEY[hand], false);
      const [dx, dy] = moved(viewPx);
      this.device.mouseMove(dx, dy);
      turned = -dx * n.mouseDegreesPerPixel;
    }

    // The buttons: a hand closes or opens at the tick the take's does, once the hand is where it can be.
    if (!this.lacks.buttons) for (const hand of HANDS) if (takeInputs.grip[hand] !== this.inner.closed[hand]) this.device.press(BUTTON[hand]);

    // The keys: by the one of the eight ways nearest to his way from where he faces, while he stands farther from
    // the take's walker than half a step.
    // Where the take's walker has come to a stand he walks on until he has come as far as it, or a step past it
    // (his keys walk whole steps), and stands then: a list that stops a hair past a line has him past it too.
    let [forward, rightward] = [0, 0];
    const stands = Math.hypot(went[0], went[1]) < 1e-9;
    if (!stands || away > 4 * half) this.cameUp = false;
    if (away > 1e-9 && !this.lacks.walkKeys && !(stands && this.cameUp)) {
      const yaw = (myYaw + turned) * RAD;
      // Ahead is [-sin, -cos]; his right is [cos, -sin].
      const ahead = to[0] * -Math.sin(yaw) + to[1] * -Math.cos(yaw);
      const side = to[0] * Math.cos(yaw) + to[1] * -Math.sin(yaw);
      const eighth = Math.round(Math.atan2(side, ahead) / (Math.PI / 4));
      const way: [number, number] = [Math.round(Math.cos((eighth * Math.PI) / 4)), Math.round(Math.sin((eighth * Math.PI) / 4))];
      if (stands && away <= 4 * half) {
        // Near a walker who stands: on along the way he came, until the take's feet lie behind him along it.
        const [f, r] = this.lastWay;
        const along = (f * ahead + r * side) / Math.hypot(f, r);
        if (along > 0) [forward, rightward] = [f, r];
        else this.cameUp = true;
      } else if (away > half) [forward, rightward] = way;
    }
    for (const [code, f, r] of KEYS) this.key(code, (f !== 0 && f === forward) || (r !== 0 && r === rightward));
    if (forward !== 0 || rightward !== 0) this.lastWay = [forward, rightward];
    this.key('ShiftLeft', away > PERSON.runBehindM || (takeInputs.move.run && away > half));
    return this.device.take();
  }
}

/**
 * The take played, and the follower beside it. `inputs` are the inputs of every tick of the take, in order, from
 * the take's preset and seed.
 */
export function personFollows(world: World, seed: number, preset: string, inputs: readonly TickInputs[], lacks: PersonLacks & PersonWay = {}, watch?: (take: Stepped, his: Stepped, given: TickInputs, hisInputs: TickInputs, calls: DeviceCall[]) => void): PersonRun {
  const n = desktopNumbersOf(world);
  const follower = new Follower(world, n, lacks);
  let take = makeState(world, seed, preset);
  let mine = makeState(world, seed, preset);
  const at = (s: WorldState): string => s.walker.table.at;
  const states: PersonState[] = [{ state: at(take), takeTick: 0, personTick: 0, by: 'landing' }];
  /** The states the take has come to and he has not yet, oldest first. */
  let owed: PersonState[] = [];
  const run: PersonRun = { ticks: inputs.length, states, neverInTake: [], setBeside: 0, setBacksBoth: 0, notSetBack: [], setBacks: [], astray: [], fellBehind: [], farthestM: 0, farthestAtTick: 0, gripFarthestM: 0, gripFarthestAtTick: 0, gripChanges: 0, refused: 0, endedIn: '', takeEndedIn: '' };
  const beside = (why: string): void => {
    for (const s of owed) {
      s.by = 'take only';
      s.why = why;
    }
    owed = [];
    mine = take;
    follower.fresh(mine);
    run.setBeside++;
  };
  let before = inputs[0]?.grip ?? { main: false, other: false };
  /** The states he has stood in since he was last beside the take, and the tick since which he stands where the take does not. */
  let stoodIn = new Set<string>([at(mine)]);
  let astraySince: number | null = null;
  let behind = false;
  /** Whether the take's walker was walking at the last tick before a set-back of his the follower has not had yet. */
  let wasWalking = false;
  /** His set-backs the take has not had yet, and the take's he has not had yet. */
  const early: { tick: number; id: string; cause: number; inState: string }[] = [];
  const late: { tick: number; id: string }[] = [];
  /** The take's ticks to come, stepped ahead of his: what he looks ahead to where he goes by keys. */
  const later: Stepped[] = [];
  let aheadOf = take;
  inputs.forEach((given, k) => {
    while (later.length < 1 && k + later.length < inputs.length) {
      const next = stepState(world, aheadOf, inputs[k + later.length]);
      aheadOf = next.state;
      later.push(next);
    }
    const takeStepped = later.shift() as Stepped;
    take = takeStepped.state;
    if (at(take) !== states[states.length - 1].state) {
      const row: PersonState = { state: at(take), takeTick: take.tick, personTick: null, by: 'person' };
      states.push(row);
      // He may stand in it already: a tick ahead of the take.
      if (owed.length === 0 && stoodIn.has(row.state)) row.personTick = mine.tick;
      else owed.push(row);
    }
    // Set-backs: the take's and his, by the obstacle's id; one of each makes a pair, whichever came first.
    for (const e of takeStepped.events) {
      if (e.kind !== 'setBack') continue;
      const i = early.findIndex((x) => x.id === e.id);
      if (i >= 0) {
        early.splice(i, 1);
        run.setBacksBoth++;
      } else late.push({ tick: take.tick, id: e.id });
    }
    if (late.length === 0) wasWalking = given.move.forward !== 0 || given.move.right !== 0;
    const was = at(mine);
    // Where the take was just set back and he was not yet, he does what he did: his keys stay as they are, as the
    // take's walker went on into what set him back. He follows again once he is set back too.
    const hisInputs = late.length > 0 ? follower.goesOn(wasWalking) : follower.inputs(mine, take, given, inputs[Math.min(inputs.length - 1, k + PERSON.aheadTicks)], later);
    const stepped = stepState(world, mine, hisInputs);
    mine = stepped.state;
    watch?.(takeStepped, stepped, given, hisInputs, follower.callsDone());
    run.refused += stepped.events.filter((e) => e.kind === 'refused').length;
    const [a, b] = [mine.walker, take.walker];
    const handsApart = (hand: HandName): number => Math.hypot(a.hands[hand].p[0] - b.hands[hand].p[0], a.hands[hand].p[1] - b.hands[hand].p[1], a.hands[hand].p[2] - b.hands[hand].p[2]);
    for (const hand of HANDS) {
      if (given.grip[hand] === before[hand]) continue;
      run.gripChanges++;
      const far = handsApart(hand);
      if (far > run.gripFarthestM) [run.gripFarthestM, run.gripFarthestAtTick] = [far, mine.tick];
    }
    before = given.grip;
    const apart = Math.hypot(a.feet[0] - b.feet[0], a.feet[2] - b.feet[2]);
    if (apart > run.farthestM) [run.farthestM, run.farthestAtTick] = [apart, mine.tick];
    if (apart > PERSON.runBehindM && !behind) run.fellBehind.push({ tick: mine.tick, feet: a.feet, inState: at(mine) });
    behind = apart > PERSON.runBehindM;
    const seen = (): string => `his feet ${apart.toFixed(3)} m from the take's, his hands from the take's: ${HANDS.map((hand) => `${hand} ${handsApart(hand).toFixed(3)} m`).join(', ')}`;
    const again = (why: string): void => {
      beside(why);
      stoodIn = new Set<string>([at(mine)]);
      astraySince = null;
    };
    for (const e of stepped.events) {
      if (e.kind !== 'setBack') continue;
      const i = late.findIndex((x) => x.id === e.id);
      if (i >= 0) {
        late.splice(i, 1);
        run.setBacksBoth++;
      } else early.push({ tick: mine.tick, id: e.id, cause: e.cause, inState: was });
    }
    if (early.length > 0 && mine.tick - early[0].tick > PERSON.graceTicks) {
      const e = early.shift()!;
      run.setBacks.push(e);
      again(`he was set back at tick ${e.tick} (${e.id}, cause ${e.cause}) in \`${e.inState}\`, where the take was not`);
      return;
    }
    if (late.length > 0 && take.tick - late[0].tick > PERSON.graceTicks) {
      const e = late.shift()!;
      run.notSetBack.push(e);
      again(`the take was set back at tick ${e.tick} (${e.id}) and he was not; ${seen()}`);
      return;
    }
    if (at(mine) !== was) {
      stoodIn.add(at(mine));
      const i = owed.findIndex((s) => s.state === at(mine));
      if (i >= 0) {
        // Where he came to a later state past one the take stood in, the ones passed over are named.
        for (const s of owed.slice(0, i)) [s.by, s.why] = ['take only', `he went from \`${was}\` to \`${at(mine)}\` at tick ${mine.tick} and never stood in it`];
        owed[i].personTick = mine.tick;
        owed = owed.slice(i + 1);
      }
    }
    if (owed.length === 0 && at(mine) === at(take)) astraySince = null;
    else if (owed.length === 0 && astraySince === null) astraySince = mine.tick;
    if (owed.length > 0 && take.tick - owed[0].takeTick > PERSON.graceTicks) {
      again(`${PERSON.graceTicks} ticks after the take came to it he still stood in \`${at(mine)}\`; then ${seen()}`);
    } else if (astraySince !== null && mine.tick - astraySince > PERSON.graceTicks) {
      run.astray.push({ tick: astraySince, state: at(mine), takeIn: at(take) });
      again(`he stood in \`${at(mine)}\` from tick ${astraySince}, where the take stood in \`${at(take)}\``);
    }
  });
  run.setBacks.push(...early);
  run.notSetBack.push(...late);
  for (const s of owed) [s.by, s.why] = ['take only', `the take ended ${take.tick - s.takeTick} ticks after it came to it, and he had not`];
  const stood = new Set(states.map((s) => s.state));
  run.neverInTake = allStates(world.table).map((row) => row.id).filter((id) => !stood.has(id));
  run.endedIn = at(mine);
  run.takeEndedIn = at(take);
  if (follower.pointerRun) run.pointer = follower.pointerRun;
  return run;
}

/** The lines of a run, for a person. */
export function personLines(run: PersonRun): string[] {
  const only = run.states.filter((s) => s.by === 'take only');
  const own = run.states.filter((s) => s.by === 'person');
  const out = [
    `walk: person: the take stands in ${run.states.length} states over ${run.ticks} ticks and ends in \`${run.takeEndedIn}\`; the follower at the desktop's keys and mouse came to ${own.length} of the ${run.states.length - 1} after the landing by his own inputs, and not to ${only.length}.`,
    `walk: person: he was set beside the take ${run.setBeside} times; set back with the take ${run.setBacksBoth} times, where the take was not ${run.setBacks.length} times, not where the take was ${run.notSetBack.length} times; astray ${run.astray.length} times; refused by the table ${run.refused} times; he ended in \`${run.endedIn}\`.`,
    `walk: person: his feet stood ${run.farthestM.toFixed(3)} m from the take's at the farthest (tick ${run.farthestAtTick}); at the ${run.gripChanges} ticks a hand of the take closed or opened his hand stood ${run.gripFarthestM.toFixed(3)} m from the take's at the farthest (tick ${run.gripFarthestAtTick}).`,
  ];
  const p = run.pointer;
  if (p) {
    const held = Object.entries(p.heldIn).map(([state, ticks]) => `\`${state}\` ${ticks}`).join(', ');
    out.push(`walk: person: by keys: the view turned by ${VIEW_KEYS.left} and ${VIEW_KEYS.right} in ${p.turnTicks} ticks and tilted by ${VIEW_KEYS.up} and ${VIEW_KEYS.down} in ${p.tiltTicks} (the desktop device\'s own keys); the mouse moved only with E or Q held.`);
    out.push(`walk: person: by keys: on a page of ${p.page[0]} by ${p.page[1]} pixels his pointer began in the middle and went from ${p.least[0]} to ${p.most[0]} across and from ${p.least[1]} to ${p.most[1]} down; a move was cut short at the page's edge in ${p.heldAtEdge} ticks${held ? ` (${held})` : ''}.`);
  }
  if (run.neverInTake.length > 0) out.push(`walk: person: ${run.neverInTake.length} states of the table the take never stands in: ${run.neverInTake.join(', ')}.`);
  for (const s of only) out.push(`walk: person: TAKE ONLY \`${s.state}\` (the take's tick ${s.takeTick}): ${s.why}.`);
  return out;
}

/** The numbers of the slower person's run: they are the run's own, not the experience's. */
export const SLOW = {
  /** After this many set-backs by one obstacle in a row with no new state between them the run stops and names it. */
  sameSetBacks: 30,
  /**
   * Before he goes again after the n-th set-back in a row by one obstacle he stands n times this long, in ticks:
   * a person does not start again at the same moment each time, and what swings is met at another place of its swing.
   */
  retryTicks: 47,
  /** How long after the take's last tick he may still walk to where it ended, in ticks. */
  afterTicks: 600,
} as const;

/** What the slower person's run found. */
export interface SlowRun {
  /** The share of the take's pace the take went at. */
  pace: number;
  /** 'all': every tick of the take at that share. 'stands': only the ticks its walker stands; where it walks, at its own pace. */
  slow: 'all' | 'stands';
  /** His ticks, and the ticks of the take that were stepped (the stretches done again after a set-back counted again). */
  ticks: number;
  takeTicks: number;
  /** Each set-back of his: his tick, the obstacle, the cause (the index in danger.causes), the state it got him in and put him in, and the tick of the take he went on from. */
  setBacks: { tick: number; id: string; cause: number; inState: string; to: string; takeFrom: number | null }[];
  /** The states he stood in, in his order, each with the tick he first came to it and how often he came to it. */
  states: { state: string; tick: number; times: number }[];
  /** The states of the take he never stood in. */
  never: string[];
  /** The states he stood in that the take never does. */
  offRoute: string[];
  /** Where he ended and where the take ends. */
  endedIn: string;
  takeEndedIn: string;
  /** Set where the run stopped before the take's end: the obstacle that set him back SLOW.sameSetBacks times in a row. */
  stoppedBy: string | null;
  refused: number;
}

/**
 * A slower person: the same follower, beside a take that goes at a share of its pace (one tick of the take to
 * every 1 / pace of his), while his own world goes on at its own pace: its water rises and its logs swing as for
 * any walker. He is never set beside the take. Where he is set back he goes on from there: the take is taken up
 * again from the tick it last came to the state he was put in, and he does that stretch again.
 * With `slow` 'all' he walks at that share too, which at the keys is a step and a stand in turn. With 'stands' he
 * walks as the take walks, whole steps on end, and only stands longer wherever the take's walker stands: a person
 * who takes his time over each thing and walks as anyone does.
 */
export function slowPersonFollows(world: World, seed: number, preset: string, inputs: readonly TickInputs[], pace: number, slow: 'all' | 'stands' = 'all'): SlowRun {
  if (!(pace > 0 && pace <= 1)) throw new Error(`The slower person: a pace of ${pace} is no share of the take's pace.`);
  const follower = new Follower(world, desktopNumbersOf(world), {});
  let take = makeState(world, seed, preset);
  let mine = makeState(world, seed, preset);
  const at = (s: WorldState): string => s.walker.table.at;
  /** Where the take last came to each state: the index of its next tick, and its state then. */
  const cameTo = new Map<string, { k: number; state: WorldState }>([[at(take), { k: 0, state: take }]]);
  const takeStates = new Set<string>([at(take)]);
  const stood = new Map<string, { state: string; tick: number; times: number }>([[at(mine), { state: at(mine), tick: 0, times: 1 }]]);
  const run: SlowRun = { pace, slow, ticks: 0, takeTicks: 0, setBacks: [], states: [], never: [], offRoute: [], endedIn: '', takeEndedIn: '', stoppedBy: null, refused: 0 };
  let [k, owed, after, hold] = [0, 0, 0, 0];
  let last: { id: string; times: number } | null = null;
  const most = Math.ceil((inputs.length / pace) * 4) + SLOW.afterTicks;
  while (run.ticks < most) {
    const walks = k < inputs.length && (inputs[k].move.forward !== 0 || inputs[k].move.right !== 0);
    if (hold > 0) hold--;
    else owed += slow === 'stands' && walks ? 1 : pace;
    if (owed >= 1 && k < inputs.length) {
      owed -= 1;
      const from = at(take);
      take = stepState(world, take, inputs[k]).state;
      k++;
      run.takeTicks++;
      takeStates.add(at(take));
      if (at(take) !== from) cameTo.set(at(take), { k, state: take });
    } else if (k >= inputs.length) {
      if (at(mine) === at(take) || after++ >= SLOW.afterTicks) break;
    }
    const given = inputs[Math.min(inputs.length - 1, Math.max(0, k - 1))];
    const was = at(mine);
    const stepped = stepState(world, mine, follower.inputs(mine, take, given, inputs[Math.min(inputs.length - 1, k + PERSON.aheadTicks)]));
    mine = stepped.state;
    run.ticks++;
    run.refused += stepped.events.filter((e) => e.kind === 'refused').length;
    if (at(mine) !== was) {
      const had = stood.get(at(mine));
      if (had) had.times++;
      else {
        stood.set(at(mine), { state: at(mine), tick: mine.tick, times: 1 });
        last = null;
      }
    }
    for (const e of stepped.events) {
      if (e.kind !== 'setBack') continue;
      const from = cameTo.get(at(mine)) ?? null;
      run.setBacks.push({ tick: mine.tick, id: e.id, cause: e.cause, inState: was, to: at(mine), takeFrom: from ? from.k : null });
      if (from) [k, take] = [from.k, from.state];
      last = last && last.id === e.id ? { id: e.id, times: last.times + 1 } : { id: e.id, times: 1 };
      hold = last.times * SLOW.retryTicks;
    }
    if (last && last.times >= SLOW.sameSetBacks) {
      run.stoppedBy = last.id;
      break;
    }
  }
  // The take's own end, whatever of it was stepped: played through for its last state.
  const all = new Set<string>(takeStates);
  let end = take;
  for (let i = k; i < inputs.length; i++) {
    end = stepState(world, end, inputs[i]).state;
    all.add(at(end));
  }
  run.states = [...stood.values()];
  run.endedIn = at(mine);
  run.takeEndedIn = at(end);
  run.never = [...all].filter((id) => !stood.has(id));
  run.offRoute = [...stood.keys()].filter((id) => !all.has(id));
  return run;
}

/** The lines of the slower person's run, for the command. */
export function slowLines(run: SlowRun, hz: number): string[] {
  const secs = (ticks: number) => (ticks / hz).toFixed(1);
  const by = new Map<string, number>();
  for (const s of run.setBacks) by.set(`${s.id} (cause ${s.cause}), in \`${s.inState}\`, put in \`${s.to}\``, (by.get(`${s.id} (cause ${s.cause}), in \`${s.inState}\`, put in \`${s.to}\``) ?? 0) + 1);
  const lines = [
    `walk: person: at ${run.pace} of the take's pace${run.slow === 'stands' ? ' where the take stands (where it walks, at its pace)' : ''}: ${run.ticks} ticks of his (${secs(run.ticks)} s), ${run.takeTicks} of the take's; he ended in \`${run.endedIn}\`, the take ends in \`${run.takeEndedIn}\`${run.stoppedBy ? `; the run stopped: set back ${SLOW.sameSetBacks} times in a row by ${run.stoppedBy}` : ''}.`,
    `walk: person: at ${run.pace}${run.slow === 'stands' ? ' where the take stands' : ''}: set back ${run.setBacks.length} times${run.setBacks.length ? ':' : '.'}`,
    ...[...by].map(([what, times]) => `walk: person: at ${run.pace}${run.slow === 'stands' ? ' where the take stands' : ''}:   ${times} times by ${what}`),
    ...run.setBacks.map((s) => `walk: person: at ${run.pace}${run.slow === 'stands' ? ' where the take stands' : ''}:   tick ${s.tick} (${secs(s.tick)} s): ${s.id}, in \`${s.inState}\`, put in \`${s.to}\``),
    `walk: person: at ${run.pace}${run.slow === 'stands' ? ' where the take stands' : ''}: states of the take he never stood in: ${run.never.join(', ') || 'none'}.`,
    `walk: person: at ${run.pace}${run.slow === 'stands' ? ' where the take stands' : ''}: states he stood in that the take never does: ${run.offRoute.join(', ') || 'none'}.`,
    `walk: person: at ${run.pace}${run.slow === 'stands' ? ' where the take stands' : ''}: refused by the table ${run.refused} times.`,
  ];
  return lines;
}


/** The coarse person's way: how seldom he looks, and how the take goes beside him (as beside the slower person). */
export interface CoarseWay {
  /** He looks and presses once in so many ticks. */
  every: number;
  /** The share of the take's pace the take goes at beside him. */
  pace: number;
  /** 'all': every tick of the take at that share. 'stands': only the ticks its walker stands. */
  slow: 'all' | 'stands';
}

/** What the coarse person's run found: the slower person's findings, and how often he looked. */
export interface CoarseRun extends SlowRun {
  every: number;
  looks: number;
  /** The looks in which the take stood for his hand to reach as far as the take's, before it closed or opened. */
  gripWaits?: number;
  /** The most ticks on end he stood in a state the take had left. */
  behindMost?: number;
  /** The state he stood in then, and the take's. */
  behindMostIn?: string;
  /** Where the take was taken up again because he stood behind it: what he did at the desktop did not do what the take's did. */
  takenUp?: { tick: number; inState: string; takeWasIn: string; takeFrom: number; times: number }[];
}

/**
 * A coarse person: the slower person (slowPersonFollows), who sees where he stands and presses only once in a
 * while: on a page whose live clock runs several ticks to a picture, the keys and the mouse reach the world once
 * a picture, and what is held then is held through all its ticks. He is never set beside the take; where he is
 * set back the take is taken up again from the tick it last came to the state he was put in.
 * He steps no world of his own but to look ahead (below). `looks` takes the state he stands in, wherever it was
 * stepped, and gives what he
 * does at the desktop now; `wentOn` tells him how many ticks the world then ran, what set him back in them and
 * where he stands after them. The ticks need not be `every` each time: he keeps count.
 */
export class CoarsePerson {
  readonly run: CoarseRun;
  private readonly follower: Follower;
  private take: WorldState;
  private k = 0;
  private owed = 0;
  private after = 0;
  private hold = 0;
  /** The ticks the take has been taken on for that the world has not yet run. */
  private ahead = 0;
  /** The looks in a row the take has stood for his hand's reach. */
  private waited = 0;
  private last: { id: string; times: number } | null = null;
  private readonly cameTo: Map<string, { k: number; state: WorldState }>;
  private readonly takeStates: Set<string>;
  private readonly stood = new Map<string, { state: string; tick: number; times: number }>();
  private was: string | null = null;
  private ended = false;
  /** The tick of the take at which it last left each state. */
  private readonly leftAt = new Map<string, number>();
  /** The ticks on end he has stood in a state the take has left. */
  private behind = 0;
  private readonly tries = new Map<string, number>();

  constructor(private readonly world: World, seed: number, preset: string, private readonly inputs: readonly TickInputs[], private readonly way: CoarseWay) {
    if (!(way.pace > 0 && way.pace <= 1)) throw new Error(`The coarse person: a pace of ${way.pace} is no share of the take's pace.`);
    if (!(Number.isInteger(way.every) && way.every >= 1)) throw new Error(`The coarse person: he cannot look once in ${way.every} ticks.`);
    this.follower = new Follower(world, desktopNumbersOf(world), { every: way.every, wheelSeen: true });
    this.take = makeState(world, seed, preset);
    this.cameTo = new Map([[this.take.walker.table.at, { k: 0, state: this.take }]]);
    this.takeStates = new Set([this.take.walker.table.at]);
    this.run = { every: way.every, looks: 0, pace: way.pace, slow: way.slow, ticks: 0, takeTicks: 0, setBacks: [], states: [], never: [], offRoute: [], endedIn: '', takeEndedIn: '', stoppedBy: null, refused: 0 };
  }

  /** Whether his run is over: he stands where the take ended, or its time after the take's end ran out, or one obstacle stopped him. */
  get over(): boolean {
    return this.ended;
  }

  /** The take goes on beside one tick of his. */
  private takeOn(mineAt: string): void {
    const { inputs } = this;
    const walks = this.k < inputs.length && (inputs[this.k].move.forward !== 0 || inputs[this.k].move.right !== 0);
    if (this.hold > 0) this.hold--;
    else this.owed += this.way.slow === 'stands' && walks ? 1 : this.way.pace;
    if (this.owed >= 1 && this.k < inputs.length) {
      this.owed -= 1;
      const from = this.take.walker.table.at;
      this.take = stepState(this.world, this.take, inputs[this.k]).state;
      this.k++;
      this.run.takeTicks++;
      const now = this.take.walker.table.at;
      this.takeStates.add(now);
      if (now !== from) {
        this.cameTo.set(now, { k: this.k, state: this.take });
        this.leftAt.set(from, this.k - 1);
      }
    } else if (this.k >= inputs.length) {
      if (mineAt === this.take.walker.table.at || this.after++ >= SLOW.afterTicks) this.ended = true;
    }
  }

  private standsIn(mine: WorldState): void {
    const now = mine.walker.table.at;
    if (now === this.was) return;
    const had = this.stood.get(now);
    if (had) had.times++;
    else {
      this.stood.set(now, { state: now, tick: mine.tick, times: 1 });
      if (this.was !== null) this.last = null;
    }
  }

  /** He looks: what he does at the desktop now, standing in `mine`. Held until he looks again. */
  looks(mine: WorldState): DeviceCall[] {
    const { inputs } = this;
    this.standsIn(mine);
    this.was = mine.walker.table.at;
    // Where a hand of the take closes or opens within this look and his own does not yet reach as far, the take
    // stands this look: the wheel is slow on a live page, and a hand that closes short of a thing holds nothing.
    let waits = false;
    if (this.waited < PERSON.gripWaitLooks) {
      for (let j = Math.max(1, this.k); j < Math.min(inputs.length, this.k + this.way.every) && !waits; j++) {
        for (const hand of HANDS) if (inputs[j].grip[hand] !== inputs[j - 1].grip[hand] && this.follower.reachOff(mine, hand, inputs[j]) !== 0) waits = true;
      }
    }
    if (waits) {
      this.waited++;
      this.run.gripWaits = (this.run.gripWaits ?? 0) + 1;
      this.hold = Math.max(this.hold, this.way.every - this.ahead);
    } else this.waited = 0;
    for (let i = this.ahead; i < this.way.every; i++) {
      this.takeOn(this.was);
      this.ahead++;
    }
    this.run.looks++;
    const given = inputs[Math.min(inputs.length - 1, Math.max(0, this.k - 1))];
    // The wheel is heard late: he turns it for where each of the take's hands reaches so many looks on, or at
    // the tick before that at which that hand next closes or opens.
    const lead = PERSON.wheelWaitLooks * this.way.every;
    const last = Math.min(inputs.length - 1, Math.max(0, this.k - 1 + lead));
    const whenHeard = { main: inputs[last], other: inputs[last] };
    for (const hand of HANDS) {
      for (let j = Math.max(1, this.k); j <= last; j++) {
        if (inputs[j].grip[hand] !== inputs[j - 1].grip[hand]) { whenHeard[hand] = inputs[j]; break; }
      }
    }
    const held = this.follower.inputs(mine, this.take, given, inputs[Math.min(inputs.length - 1, this.k + PERSON.aheadTicks)], [], whenHeard);
    // He does not walk off the take's way: where the keys he holds would carry him, before he looks again, into a
    // state the take has not stood in yet, he lets go of them for this look. The take is a look ahead of him.
    if (held.move.forward !== 0 || held.move.right !== 0) {
      let on = mine;
      for (let i = 0; i < this.way.every && this.takeStates.has(on.walker.table.at); i++) on = stepState(this.world, on, held).state;
      if (on.walker.table.at !== mine.walker.table.at && !this.takeStates.has(on.walker.table.at)) this.follower.standsStill();
    }
    return this.follower.callsDone();
  }

  /**
   * The world ran `ticks` ticks on what he held and he stands in `mine` now; `setBacks` are the set-backs of those
   * ticks, in their order, and `refused` how often the table refused him in them.
   */
  wentOn(mine: WorldState, ticks: number, setBacks: readonly { id: string; cause: number }[] = [], refused = 0): void {
    // His device gave the first tick's inputs when he looked: it gives the others' now, as the page's device did.
    for (let i = 1; i < ticks; i++) this.follower.device.take();
    this.ahead -= ticks;
    this.run.ticks += ticks;
    this.run.refused += refused;
    const was = this.was ?? mine.walker.table.at;
    this.standsIn(mine);
    this.was = mine.walker.table.at;
    for (const e of setBacks) {
      const from = this.cameTo.get(this.was) ?? null;
      this.run.setBacks.push({ tick: mine.tick, id: e.id, cause: e.cause, inState: was, to: this.was, takeFrom: from ? from.k : null });
      if (from) {
        [this.k, this.take] = [from.k, from.state];
        this.ahead = 0;
      }
      this.last = this.last && this.last.id === e.id ? { id: e.id, times: this.last.times + 1 } : { id: e.id, times: 1 };
      this.hold = this.last.times * SLOW.retryTicks;
    }
    if (this.last && this.last.times >= SLOW.sameSetBacks) {
      this.run.stoppedBy = this.last.id;
      this.ended = true;
    }
    if (this.run.ticks >= Math.ceil((this.inputs.length / this.way.pace) * 4) + SLOW.afterTicks) this.ended = true;
    // He stands behind: in a state the take has left, with nothing that set him back. What he did at the desktop
    // did not do what the take's inputs did (a stroke that missed, a look the page heard late).
    if (setBacks.length > 0 || this.was === this.take.walker.table.at || !this.leftAt.has(this.was)) this.behind = 0;
    else {
      this.behind += ticks;
      if (this.behind > (this.run.behindMost ?? 0)) [this.run.behindMost, this.run.behindMostIn] = [this.behind, `${this.was} (the take in ${this.take.walker.table.at})`];
      if (this.behind >= PERSON.behindTicks && !this.ended) this.takenUpAgain(mine);
    }
  }

  /**
   * The take is taken up again in the state he stands in: a while before its latest tick there at which its tools
   * were where his are now, and no earlier than it came to the state; from where it came to it, if at no tick they were.
   * After PERSON.behindTries times in one state it is left to run.
   */
  private takenUpAgain(mine: WorldState): void {
    const at = mine.walker.table.at;
    const from = this.cameTo.get(at);
    const left = this.leftAt.get(at);
    const times = (this.tries.get(at) ?? 0) + 1;
    this.behind = 0;
    if (!from || left === undefined || times > PERSON.behindTries) return;
    this.tries.set(at, times);
    // Where the tools are, not what the hands do: his hands do as the take's, look by look.
    const has = (s: WorldState): string => JSON.stringify(s.walker.table.tools);
    const his = has(mine);
    const there: { k: number; state: WorldState }[] = [from];
    let last = 0;
    for (let k = from.k; k < left; k++) {
      const on = stepState(this.world, there[there.length - 1].state, this.inputs[k]).state;
      if (on.walker.table.at !== at) break;
      there.push({ k: k + 1, state: on });
      if (has(on) === his) last = there.length - 1;
    }
    const best = there[Math.max(0, last - times * PERSON.behindBackTicks)];
    (this.run.takenUp ??= []).push({ tick: mine.tick, inState: at, takeWasIn: this.take.walker.table.at, takeFrom: best.k, times });
    [this.k, this.take] = [best.k, best.state];
    this.ahead = 0;
    this.after = 0;
    this.waited = 0;
  }

  /** The run as it stands: where he ended, where the take ends, and the states either never stood in. */
  found(mine: WorldState): CoarseRun {
    const all = new Set<string>(this.takeStates);
    let end = this.take;
    for (let i = this.k; i < this.inputs.length; i++) {
      end = stepState(this.world, end, this.inputs[i]).state;
      all.add(end.walker.table.at);
    }
    return {
      ...this.run,
      states: [...this.stood.values()],
      endedIn: mine.walker.table.at,
      takeEndedIn: end.walker.table.at,
      never: [...all].filter((id) => !this.stood.has(id)),
      offRoute: [...this.stood.keys()].filter((id) => !all.has(id)),
    };
  }
}

/**
 * The coarse person by node: his world is stepped here, `every` ticks to each look of his, by a second desktop
 * device that is given what he did at his own, call by call, as a page's is given its keys and mouse.
 * `idle` ticks run first with nothing pressed: a page's live clock runs before anyone touches it.
 */
export function coarsePersonFollows(world: World, seed: number, preset: string, inputs: readonly TickInputs[], way: CoarseWay, idle = 0): CoarseRun {
  const person = new CoarsePerson(world, seed, preset, inputs, way);
  const device = new DesktopDevice(desktopNumbersOf(world));
  let mine = makeState(world, seed, preset);
  for (let i = 0; i < idle; i++) mine = stepState(world, mine, device.take()).state;
  while (!person.over) {
    for (const c of person.looks(mine)) {
      if ('key' in c) device.key(c.key, c.down);
      else if ('move' in c) device.mouseMove(c.move[0], c.move[1]);
      else if ('wheel' in c) device.wheel(c.wheel);
      else device.press(c.press);
    }
    const setBacks: { id: string; cause: number }[] = [];
    let refused = 0;
    for (let i = 0; i < way.every; i++) {
      const stepped = stepState(world, mine, device.take());
      mine = stepped.state;
      for (const e of stepped.events) {
        if (e.kind === 'setBack') setBacks.push({ id: e.id, cause: e.cause });
        else if (e.kind === 'refused') refused++;
      }
    }
    person.wentOn(mine, way.every, setBacks, refused);
  }
  return person.found(mine);
}
