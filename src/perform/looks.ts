// The looks of the shots (the lead's notes WL2-9, part B, and WL2-11 of Dec 14, 2026): what the cut's words say
// of his head and of the hand with the lantern at three places, laid over what the performer gives.
//
// The performer plays the route as he did before: he is stepped with his own inputs and reads his own state, and
// knows nothing of a look. Where a look lies, the inputs of the tick are his with the look added, and the walk is
// stepped a second time with them from the state the take has; that second state is what the take keeps (its
// inputs, its events, its places stood in) for as long as it is another than his. A look eases to nothing at its
// end: from there the inputs are his again, and once the two states are alike to the last number the second one
// is dropped. So no tick of a state change moves by a look, and after it the take is the take it was.
//
// The three looks are poses only (the head, a hand) and lie on ticks at which he stands: his feet, his heading
// and his turn are his own at every tick of them. A fourth, the look back at the wake from the boat (shot m1.2),
// is not laid: a turn of his head in the boat moved the two followers of the page (src/walk/person.ts), so it
// stays out until they are mended (the lead's note WL2-13 of Dec 14, 2026, point 9). What a look cannot do
// within the laws his motion is held to (src/perform/checks.ts) it leaves undone and never forces; what goes
// wrong is kept in `marks` by tick, and ./looks.test.ts holds the takes to none.
import type { HandName, Pose, TickEvent, TickInputs, Vec3, World, WorldState } from '../walk/contract.ts';
import { slotOf } from '../walk/state.ts';
import { headingOf } from '../walk/geometry.ts';
import { logRunOf, logShape, swingAt, type LogRun } from '../walk/logline.ts';
import { HANDS } from '../hands/numbers.ts';
import type { HandsSlot } from '../hands/slot.ts';
import { UNIT as LOGRUN, type LogRunSlot } from '../scenes/logrun/system.ts';
import { lookOf, turnOf } from '../capture/hand-rest.ts';
import { clamp, eased, glide, wrap } from './motion.ts';
import { buildOf, type PerformBuild } from './numbers.ts';

const RAD = Math.PI / 180;

/** performer.build.looks of the config. Each look names the state of the table it lies in (`at`). */
export interface LookNumbers {
  /** The lantern lowered: once he has stood `afterSeconds`, the hand with the lantern goes `lowerM` down and `aheadM` out along his look in `easeSeconds`, stays `holdSeconds` and comes back. */
  lantern: { at: string; afterSeconds: number; easeSeconds: number; holdSeconds: number; lowerM: number; aheadM: number };
  /** The head after the nearest log: once he has stood `afterSeconds`, for `seconds`, eased in and out in `easeSeconds` each; the head comes after the log in `settleSeconds`. */
  log: { at: string; afterSeconds: number; seconds: number; easeSeconds: number; settleSeconds: number };
  /** The head up and down again: once he has stood `afterSeconds`, the tilt goes to `upDeg` over the flat in `easeSeconds`, stays `holdSeconds` and comes down. */
  hall: { at: string; afterSeconds: number; easeSeconds: number; holdSeconds: number; upDeg: number };
}

const SHAPE: { [K in keyof LookNumbers]: readonly (keyof LookNumbers[K])[] } = {
  lantern: ['afterSeconds', 'easeSeconds', 'holdSeconds', 'lowerM', 'aheadM'],
  log: ['afterSeconds', 'seconds', 'easeSeconds', 'settleSeconds'],
  hall: ['afterSeconds', 'easeSeconds', 'holdSeconds', 'upDeg'],
};

/** performer.build.looks, checked: a look that is missing, has no state or has a key that is no number stops the build here, by name. */
export function looksOf(world: Pick<World, 'sources'>): LookNumbers {
  const build = (world.sources.config as unknown as { performer?: { build?: Record<string, unknown> } }).performer?.build;
  const looks = build?.looks as Record<string, Record<string, unknown>> | undefined;
  if (!looks || typeof looks !== 'object') throw new Error('The performer: performer.build.looks is no object.');
  for (const name of Object.keys(SHAPE) as (keyof LookNumbers)[]) {
    const row = looks[name];
    if (!row || typeof row !== 'object') throw new Error(`The performer: performer.build.looks.${name} is no object.`);
    if (typeof row.at !== 'string' || row.at === '') throw new Error(`The performer: performer.build.looks.${name}.at is no text.`);
    for (const key of SHAPE[name] as readonly string[]) if (typeof row[key] !== 'number' || !Number.isFinite(row[key])) throw new Error(`The performer: performer.build.looks.${name}.${key} is no number.`);
  }
  return looks as unknown as LookNumbers;
}

/** A look as the take has it: its name, its first and its last tick, and the first tick at which the take's state is the performer's own again. */
export interface LookSpan { name: keyof LookNumbers; from: number; to: number | null; joined: number | null }

/** What a look reads at a tick: the performer's state before it, his inputs, and the tick that is made. */
interface Seen { blind: WorldState; inputs: TickInputs; tick: number }
/** A look that is on: the inputs of the tick with it laid on, or null where it is over (the inputs are his again). */
type Lay = (seen: Seen) => TickInputs | null;

/** The share of a look at tick `k` of it: eased in over `inN` ticks, whole for `holdN`, eased out over `outN`. Null once it is over. */
const shareAt = (k: number, inN: number, holdN: number, outN: number): number | null => {
  if (k < inN) return glide((k + 1) / (inN + 1));
  if (k < inN + holdN) return 1;
  if (k < inN + holdN + outN) return 1 - glide((k - inN - holdN + 1) / (outN + 1));
  return null;
};

export class Looks {
  /** Every look laid so far. */
  readonly spans: LookSpan[] = [];
  /** What went wrong with a look, by tick. Empty for a take that stands. */
  readonly marks: string[] = [];
  private readonly n: PerformBuild;
  private readonly numbers: LookNumbers;
  private readonly dt: number;
  private readonly world: World;
  private on: { name: keyof LookNumbers; lay: Lay; span: LookSpan; stands: boolean } | null = null;
  private readonly armed = new Set<string>();
  private stood = 0;
  private at = '';
  private last: TickInputs | null = null;

  constructor(world: World) {
    this.world = world;
    this.n = buildOf(world);
    this.dt = world.tickSeconds;
    this.numbers = looksOf(world);
  }

  private round(x: number): number { return Math.round(x * this.n.roundTo) / this.n.roundTo + 0; }
  private ticks(seconds: number): number { return Math.max(1, Math.round(seconds / this.dt)); }

  /** True while a look is on. */
  get lies(): boolean { return this.on !== null; }

  /**
   * The inputs of the tick that is made, with the look that lies on it; the performer's own (the same object)
   * where none lies. `blind` is the performer's state before the tick.
   */
  lay(blind: WorldState, inputs: TickInputs): TickInputs {
    const tick = blind.tick + 1;
    const still = inputs.move.forward === 0 && inputs.move.right === 0;
    this.stood = still ? this.stood + 1 : 0;
    this.at = blind.walker.table.at;
    const seen: Seen = { blind, inputs, tick };
    if (this.on === null) this.arm(seen);
    let out = inputs;
    if (this.on !== null) {
      const on = this.on;
      if (on.stands && !still) {
        this.marks.push(`tick ${tick}: the look \`${on.name}\` lies on a tick at which he does not stand; it is dropped there`);
        this.end(tick - 1);
      } else {
        const laid = on.lay(seen);
        if (laid === null) this.end(tick - 1);
        else out = this.neverFrozen(laid);
      }
    }
    this.last = out;
    return out;
  }

  /** After a tick with a state of the take's own: what the walk told of the performer's step and of the take's. Under a look the two are told alike, to the place of every cue. */
  told(tick: number, own: readonly TickEvent[], takes: readonly TickEvent[]): void {
    if (JSON.stringify(own) !== JSON.stringify(takes)) this.marks.push(`tick ${tick}: under a look the walk tells the take another thing than it tells the performer: ${JSON.stringify(takes)}, not ${JSON.stringify(own)}`);
  }

  /** After every tick: whether the take's state is the performer's own. The look that is over is joined at the first such tick. */
  after(tick: number, alike: boolean): void {
    if (!alike || this.on !== null) return;
    for (const span of this.spans) if (span.joined === null && span.to !== null) span.joined = tick;
  }

  /** At the end of a take: a look that is still on, or a take that never became the performer's again, is marked. */
  close(tick: number, alike: boolean): void {
    if (this.on !== null) this.marks.push(`tick ${tick}: the take ends while the look \`${this.on.name}\` is on`);
    else if (!alike) this.marks.push(`tick ${tick}: the take ends in another state than the performer's own, after the look \`${this.spans[this.spans.length - 1]?.name ?? 'none'}\``);
  }

  private end(tick: number): void {
    if (this.on === null) return;
    this.on.span.to = tick;
    this.on = null;
  }

  private begin(name: keyof LookNumbers, tick: number, stands: boolean, lay: Lay): void {
    const span: LookSpan = { name, from: tick, to: null, joined: null };
    this.spans.push(span);
    this.on = { name, lay, span, stands };
  }

  /** A look begins once, where its state is the table's and its own time has come. */
  private arm(seen: Seen): void {
    const numbers = this.numbers;
    if (this.spans.some((span) => span.joined === null)) return;
    const due = (name: keyof LookNumbers): boolean => !this.armed.has(name) && numbers[name].at === this.at;
    if (due('lantern') && this.stood > this.ticks(numbers.lantern.afterSeconds)) {
      this.armed.add('lantern');
      const lay = this.lantern(seen, numbers.lantern);
      if (lay) this.begin('lantern', seen.tick, true, lay);
    } else if (due('log') && this.stood > this.ticks(numbers.log.afterSeconds)) {
      this.armed.add('log');
      const lay = this.log(seen, numbers.log);
      if (lay) this.begin('log', seen.tick, true, lay);
    } else if (due('hall') && this.stood > this.ticks(numbers.hall.afterSeconds)) {
      this.armed.add('hall');
      this.begin('hall', seen.tick, true, this.hall(seen, numbers.hall));
    }
  }

  /** A pause is never frozen (src/perform/checks.ts): where the rounding leaves the head or a hand of a look where it was the tick before, it is carried one grain on. */
  private neverFrozen(laid: TickInputs): TickInputs {
    const last = this.last;
    if (last === null) return laid;
    let out = laid;
    if (JSON.stringify(last.head) === JSON.stringify(out.head)) {
      const look = lookOf(out.head.q);
      out = { ...out, head: { p: out.head.p, q: turnOf(this.round(look.yawDeg + 1 / this.n.roundTo), this.round(look.pitchDeg)) } };
    }
    for (const hand of ['main', 'other'] as HandName[]) {
      if (JSON.stringify(last.hands[hand]) !== JSON.stringify(out.hands[hand])) continue;
      const p = out.hands[hand].p;
      out = { ...out, hands: { ...out.hands, [hand]: { p: [p[0], this.round(p[1] + 1 / this.n.roundTo), p[2]], q: out.hands[hand].q } } };
    }
    return out;
  }

  /** His head with a look laid on it: the turn and the tilt of the inputs, rounded as his own are. */
  private headOf(inputs: TickInputs, yawDeg: number, pitchDeg: number): Pose {
    return { p: inputs.head.p, q: turnOf(this.round(yawDeg), this.round(pitchDeg)) };
  }

  /** The lead his head keeps before a body that turns: the body never turns past the head (performer.build.bodyTurnPerSecond), so a head laid on a turning body stays on the turn's side by this much. */
  private leadOf(turnDeg: number): number {
    return Math.abs(turnDeg) / this.dt / this.n.bodyTurnPerSecond + 2 / this.n.roundTo;
  }

  // ---- the three poses ----------------------------------------------------------------------------------

  /** The hall: the tilt alone, up and down again. The turn of his head is his own at every tick. */
  private hall(_seen: Seen, k: LookNumbers['hall']): Lay {
    const [inN, holdN] = [this.ticks(k.easeSeconds), this.ticks(k.holdSeconds)];
    let i = 0;
    return ({ inputs }) => {
      const share = shareAt(i, inN, holdN, inN);
      i += 1;
      if (share === null) return null;
      const own = lookOf(inputs.head.q);
      return { ...inputs, head: this.headOf(inputs, own.yawDeg, own.pitchDeg + share * (k.upDeg - own.pitchDeg)) };
    };
  }

  /** The lantern lowered toward what he looks at: the hand that holds it, in the body's frame. Null where no hand holds a light. */
  private lantern(seen: Seen, k: LookNumbers['lantern']): Lay | null {
    const light = HANDS in seen.blind.slots ? slotOf<HandsSlot>(seen.blind, HANDS).light : null;
    if (light === null) return null;
    const hand = light.hand;
    const [inN, holdN] = [this.ticks(k.easeSeconds), this.ticks(k.holdSeconds)];
    let i = 0;
    return ({ inputs, blind, tick }) => {
      const share = shareAt(i, inN, holdN, inN);
      i += 1;
      if (share === null) return null;
      const now = slotOf<HandsSlot>(blind, HANDS).light;
      if (now === null || now.hand !== hand) { this.marks.push(`tick ${tick}: the lantern left the ${hand} hand under the look \`lantern\``); return null; }
      const yaw = lookOf(inputs.head.q).yawDeg * RAD;
      const p = inputs.hands[hand].p;
      const to: Vec3 = [this.round(p[0] - Math.sin(yaw) * k.aheadM * share), this.round(p[1] - k.lowerM * share), this.round(p[2] - Math.cos(yaw) * k.aheadM * share)];
      return { ...inputs, hands: { ...inputs.hands, [hand]: { p: to, q: inputs.hands[hand].q } } };
    };
  }

  /** The head after the nearest log of the run, as far as the body lets it: where the body turns, the head stays on the side it turns to. Null where the world has no log run or every log is down. */
  private log(seen: Seen, k: LookNumbers['log']): Lay | null {
    let run: LogRun;
    try { run = logRunOf(this.world.sources); } catch { return null; }
    const down = (state: WorldState): number[] => (LOGRUN in state.slots ? slotOf<LogRunSlot>(state, LOGRUN).down : []);
    const middle = (log: number, tick: number): Vec3 => logShape(run.logs[log], run.swing.spikeReachM, swingAt(run.swing, log, tick * this.dt)).centre;
    const eyes = seen.blind.walker.head.p;
    const hanging = run.logs.map((_, log) => log).filter((log) => !down(seen.blind).includes(log));
    if (hanging.length === 0) return null;
    const nearest = hanging.reduce((a, b) => (Math.hypot(run.logs[b].centre[0] - eyes[0], run.logs[b].centre[2] - eyes[2]) < Math.hypot(run.logs[a].centre[0] - eyes[0], run.logs[a].centre[2] - eyes[2]) ? b : a));
    const [easeN, allN] = [this.ticks(k.easeSeconds), this.ticks(k.seconds)];
    const own = lookOf(seen.inputs.head.q);
    let [yaw, yawV, pitch, pitchV] = [own.yawDeg, 0, own.pitchDeg, 0];
    let i = 0;
    return ({ inputs, blind, tick }) => {
      const share = shareAt(i, easeN, Math.max(0, allN - 2 * easeN), easeN);
      i += 1;
      if (share === null) return null;
      const his = lookOf(inputs.head.q);
      const head = blind.walker.head.p;
      const to = middle(nearest, tick);
      const d: Vec3 = [to[0] - head[0], to[1] - head[1], to[2] - head[2]];
      const rig = blind.walker.rig.yawDeg + inputs.turnDeg;
      let want = clamp(wrap(headingOf(d[0], d[2]) - rig), -this.n.headMaxYawDeg, this.n.headMaxYawDeg);
      // The body turns only toward where the head is turned: while it turns, his head stays on that side.
      const lead = this.leadOf(inputs.turnDeg);
      if (inputs.turnDeg < 0) want = Math.min(want, -lead);
      if (inputs.turnDeg > 0) want = Math.max(want, lead);
      [yaw, yawV] = eased(yaw, yawV, want, k.settleSeconds, this.dt);
      [pitch, pitchV] = eased(pitch, pitchV, clamp(Math.atan2(d[1], Math.hypot(d[0], d[2])) / RAD, -this.n.headMaxPitchDeg, this.n.headMaxPitchDeg), k.settleSeconds, this.dt);
      let laid = his.yawDeg + share * (yaw - his.yawDeg);
      if (inputs.turnDeg < 0) laid = Math.min(laid, -lead);
      if (inputs.turnDeg > 0) laid = Math.max(laid, lead);
      return { ...inputs, head: this.headOf(inputs, laid, his.pitchDeg + share * (pitch - his.pitchDeg)) };
    };
  }
}
