// The performer (kit/03-METHOD.md, The performer): a head and two hands that give the walk the inputs of each
// tick, as a person's head and hands do. It reads the state the walk hands back and writes inputs; it never
// sets a state, never moves a camera and has no clock of its own: its time is the count of the walk's ticks.
// How it moves is performer.moves in the config: eyes and head lead before the body turns, turns ease in and
// out, a small rise and fall with each step, hands reach in curves and settle, a pause never frozen.
import type { HandName, Pose, Shape, TickEvent, TickInputs, Vec3, World, WorldState } from '../walk/contract.ts';
import { floorAt, makeState, movingOf, stepState } from '../walk/state.ts';
import { bottomOf, facing, gapTo, headingOf, inside, topOf, turned } from '../walk/geometry.ts';
import { handAtRest, turnOf, type HandRestKeys } from '../capture/hand-rest.ts';
import { MAIN_HAND_SIDE } from '../capture/hand-side.ts';
import { Stream } from '../core/random.ts';
import { apart, bowed, clamp, driftOf, eased, glide, less, lengthOf, plus, times, toward, wrap } from './motion.ts';
import { buildOf, type PerformBuild } from './numbers.ts';

export const HAND_NAMES: readonly HandName[] = ['main', 'other'];
const RAD = Math.PI / 180;
const TURN = Math.PI * 2;

/** Where a hand is asked to be: a point of the world, a point that the state gives at each tick, or its rest (null). */
export type HandAim = Vec3 | (() => Vec3) | null;

interface HandMove { from: Vec3; bow: Vec3; end: HandAim; ticks: number; of: number; settleSeconds: number }
interface Hand {
  p: Vec3; v: Vec3; yawDeg: number; yawV: number; pitchDeg: number; pitchV: number;
  move: HandMove | null; at: HandAim; closed: boolean; settleSeconds: number;
  drift: ((s: number) => number)[];
}

export interface Reach { hand: HandName; tick: number; ticks: number; lengthM: number; bow: Vec3 }

export type TimedEvent = TickEvent & { tick: number };

/** `onLine`: he keeps to the line from point to point, without the drift to a side and without cutting a corner. */
/** `back`: he steps the way he is asked to without turning to it, as a person steps back from what he faces. */
export interface WalkAsk { run?: boolean; share?: number; stop?: boolean; look?: boolean; onLine?: boolean; back?: boolean }

export class Performer {
  readonly world: World;
  readonly n: PerformBuild;
  state: WorldState;
  /** The inputs of every tick so far, as they were handed to the walk. */
  readonly inputs: TickInputs[] = [];
  readonly events: TimedEvent[] = [];
  /** The states of the table in the order he stood in them, each with the tick it began at. */
  readonly stood: { tick: number; at: string }[] = [];
  /** Shown every tick as it is played: the state before it, its inputs, the state after it (./checks.ts). */
  watch: ((was: WorldState, inputs: TickInputs, state: WorldState) => void) | null = null;
  private readonly streams: Record<string, Stream> = {};
  private readonly seed: number;
  private headYaw = 0; private headYawV = 0; private headPitch = 0; private headPitchV = 0;
  private aimYaw: number; private aimPitch = 0; private easedYaw: number; private easedPitch = 0;
  private turnRate = 0;
  private speed = 0; private travelYaw = 0; private stepPhase = 0; private duck = 0; private duckV = 0;
  /** What the eyes are on: a point of the world, or nothing (the way ahead). */
  gaze: Vec3 | (() => Vec3) | null = null;
  /** How far the head is asked to be lowered, in metres. */
  duckM = 0;
  private way: [number, number][] = [];
  /** Where the leg he walks began: the place he set off from, or the point of the way he passed last. */
  private legFrom: [number, number] = [0, 0];
  private ask: WalkAsk = {};
  private readonly hands: Record<HandName, Hand>;
  private readonly headDrift: ((s: number) => number)[];
  private readonly paceDrift: ((s: number) => number)[];

  constructor(world: World, seed: number, preset: string) {
    this.world = world;
    this.seed = seed;
    this.n = buildOf(world);
    this.state = makeState(world, seed, preset);
    this.stood.push({ tick: this.state.tick, at: this.state.walker.table.at });
    this.aimYaw = this.state.walker.rig.yawDeg;
    this.easedYaw = this.aimYaw;
    this.travelYaw = this.aimYaw;
    const idle = this.stream('idle');
    this.headDrift = [driftOf(idle, this.n.breathSeconds * 2), driftOf(idle, this.n.breathSeconds * 2.6), driftOf(idle, this.n.breathSeconds)];
    const pace = this.stream('pace');
    this.paceDrift = [driftOf(pace, this.n.breathSeconds * 1.7), driftOf(pace, this.n.breathSeconds * 2.3)];
    const hand = (name: HandName): Hand => {
      const rest = handAtRest(name, this.headPose(), this.engine());
      const s = this.stream(`idle/${name}`);
      return {
        p: [...rest.p], v: [0, 0, 0], yawDeg: 0, yawV: 0, pitchDeg: 0, pitchV: 0, move: null, at: null, closed: false, settleSeconds: this.n.handSettleSeconds,
        drift: [0, 1, 2, 3].map((i) => driftOf(s, this.n.breathSeconds * (1.1 + 0.37 * i))),
      };
    };
    this.hands = { main: hand('main'), other: hand('other') };
  }

  /** Every reach of a hand so far: when it set off, how long it takes, how long its way is, and how it bows. */
  readonly reaches: Reach[] = [];
  /** How many set-backs took the walker so far. */
  setBacks = 0;
  private stands(at: string): void { if (at !== this.stood[this.stood.length - 1].at) this.stood.push({ tick: this.state.tick, at }); }

  /** A stream of the seed, by its name: one for each kind of draw, so that a draw added to one moves no other. */
  stream(name: string): Stream {
    return (this.streams[name] ??= new Stream(this.seed, `perform/${name}`));
  }

  get dt(): number { return this.world.tickSeconds; }
  get seconds(): number { return this.state.tick * this.dt; }
  get feet(): Vec3 { return this.state.walker.feet; }
  private engine(): HandRestKeys { return this.world.sources.config.engine as unknown as HandRestKeys; }
  private eye(): number { return this.world.sources.config.walk.eyeHeightM; }
  private round(x: number): number { return Math.round(x * this.n.roundTo) / this.n.roundTo + 0; }

  private headPose(): Pose {
    const w = this.world.sources.config.walk;
    const amount = clamp(this.speed / w.walkSpeedMps, 0, 1);
    const y = this.eye() + this.n.breathM * Math.sin((TURN * this.seconds) / this.n.breathSeconds) + this.n.stepRiseM * amount * 0.5 * (1 - Math.cos(TURN * this.stepPhase)) - this.duck;
    return { p: [0, y, 0], q: turnOf(this.headYaw, this.headPitch) };
  }

  /** A point of the world in the rig's frame, as the rig stands after a turn of `turnDeg`. */
  private inRig(p: Vec3, turnDeg: number): Vec3 {
    const rig = this.state.walker.rig;
    const [x, z] = turned(p[0] - rig.p[0], p[2] - rig.p[2], -(rig.yawDeg + turnDeg));
    return [x, p[1] - rig.p[1], z];
  }

  /** Where a hand is in the world, as the state has it. */
  handAt(hand: HandName): Vec3 { return this.state.walker.hands[hand].p; }
  handSpeed(hand: HandName): number { return lengthOf(this.hands[hand].v); }
  handBusy(hand: HandName): boolean { return this.hands[hand].move !== null; }

  /** True where water stands over the floor at a point of the plan. */
  wetAt(x: number, z: number): boolean {
    const floor = floorAt(this.world.ground, x, z);
    const waters = [...this.world.ground.waters, ...movingOf(this.world, this.state).flatMap((m) => m.moving.waters)];
    return floor !== null && waters.some((w) => inside(w.shape, x, z) && topOf(w.shape) > floor);
  }

  /** The surface of the water at a place, or null where the ground is dry there. */
  surfaceAt(x: number, z: number): number | null {
    const floor = floorAt(this.world.ground, x, z);
    if (floor === null) return null;
    const waters = [...this.world.ground.waters, ...movingOf(this.world, this.state).flatMap((m) => m.moving.waters)];
    const tops = waters.filter((w) => inside(w.shape, x, z) && topOf(w.shape) > floor).map((w) => topOf(w.shape));
    return tops.length > 0 ? Math.max(...tops) : null;
  }

  /** The solid things as they stand at this tick. */
  solids(): Shape[] {
    return [...this.world.ground.solids.map((s) => s.shape), ...movingOf(this.world, this.state).flatMap((m) => m.moving.shapes.filter((s) => s.solid).map((s) => s.shape))];
  }

  // ---- what the script asks for -------------------------------------------------------------------------

  /** Sets the way to walk: the points of the plan in order. He stops at the last unless `stop` is false. */
  walk(points: readonly (readonly number[])[], ask: WalkAsk = {}): void {
    this.way = points.map((p) => (p.length > 2 ? [p[0], p[2]] : [p[0], p[1]]));
    this.ask = ask;
    this.legFrom = [this.state.walker.feet[0], this.state.walker.feet[2]];
  }
  get walking(): boolean { return this.way.length > 0; }
  /** True once the feet stand still. */
  get feetStill(): boolean { return this.way.length === 0 && this.speed === 0; }

  /** Starts a reach of a hand: along a curve of its own, drawn from the seed, to a place or back to its rest. */
  reach(hand: HandName, end: HandAim, ask: { seconds?: number; slow?: number; settleSeconds?: number; bow?: Vec3 } = {}): void {
    const h = this.hands[hand];
    const s = this.stream(`reach/${hand}`);
    const to = this.aimOf(hand, end, 0);
    const way = less(to, h.p);
    const far = lengthOf(way);
    const vary = (): number => 1 + this.n.reachVary01 * (2 * s.next() - 1);
    const seconds = ask.seconds ?? Math.max(this.n.reachLeastSeconds, far * this.n.reachSecondsPerM) * vary() * (ask.slow ?? 1);
    // The bow: across the way, to a side and up or down as the seed draws, never none.
    const flat = Math.hypot(way[0], way[2]);
    const across: Vec3 = flat > 1e-6 ? [-way[2] / flat, 0, way[0] / flat] : [1, 0, 0];
    const lean = (0.25 + 0.5 * s.next()) * Math.PI * (s.next() < 0.5 ? 1 : -1) * 0.5;
    const size = far * this.n.reachBulge01 * vary();
    const bow: Vec3 = ask.bow ?? [across[0] * Math.sin(lean) * size, Math.cos(lean) * size, across[2] * Math.sin(lean) * size];
    h.move = { from: [...h.p], bow, end, ticks: 0, of: Math.max(2, Math.round(seconds / this.dt)), settleSeconds: ask.settleSeconds ?? this.n.handSettleSeconds };
    this.reaches.push({ hand, tick: this.state.tick, ticks: h.move.of, lengthM: far, bow: [...bow] });
  }

  /** Closes or opens a hand from the next tick on. */
  grip(hand: HandName, closed: boolean): void { this.hands[hand].closed = closed; }

  private aimOf(hand: HandName, aim: HandAim, turnDeg: number): Vec3 {
    if (aim === null) return this.restOf(hand);
    return this.inRig(typeof aim === 'function' ? aim() : aim, turnDeg);
  }

  /** The rest of a hand at this tick: the desktop place (handAtRest), its own slow drift, and the swing of the arm with the steps. */
  private restOf(hand: HandName): Vec3 {
    const h = this.hands[hand];
    const head = this.headPose();
    // The hands hang from the body, not from the look: the place is taken with the head upright and half its turn.
    const rest = handAtRest(hand, { p: head.p, q: turnOf(this.headYaw / 2, 0) }, this.engine()).p;
    const t = this.seconds;
    const w = this.world.sources.config.walk;
    const amount = clamp(this.speed / w.walkSpeedMps, 0, 1);
    const side = (hand === 'main') === (MAIN_HAND_SIDE === 'right') ? 1 : -1;
    // One arm swings with one foot, the other with the other: half a step apart, and each a little off by its drift.
    const swing = this.n.armSwingM * amount * Math.sin(Math.PI * this.stepPhase + (side > 0 ? 0 : Math.PI) + h.drift[3](t));
    const [fx, fz] = turned(0, -1, this.headYaw / 2);
    return [rest[0] + this.n.idleHandM * h.drift[0](t) + fx * swing, rest[1] + this.n.idleHandM * h.drift[1](t) + Math.abs(swing) * 0.3, rest[2] + this.n.idleHandM * h.drift[2](t) + fz * swing];
  }

  // ---- one tick -----------------------------------------------------------------------------------------

  /** One tick: the inputs are made from what is asked and from the state, handed to the walk, and kept. */
  tick(): void {
    const { n, dt } = this;
    const w = this.state.walker;
    const cfg = this.world.sources.config.walk as typeof this.world.sources.config.walk & { stepLengthM: number };
    const t = this.seconds;

    // 1. Where to go next, which is also where the eyes go when nothing else has them.
    let goYaw: number | null = null;
    let left = 0;
    while (this.way.length > 0) {
      const [x, z] = this.way[0];
      const far = Math.hypot(x - w.feet[0], z - w.feet[2]);
      const last = this.way.length === 1;
      if (this.ask.onLine === true) {
        // On the line: he aims at a place of the leg a little ahead of where he is beside it, and the leg ends where he has passed its end.
        const [sx, sz] = this.legFrom;
        const leg = Math.hypot(x - sx, z - sz);
        const along = leg > 0 ? ((w.feet[0] - sx) * (x - sx) + (w.feet[2] - sz) * (z - sz)) / leg : 0;
        if ((!last || this.ask.stop === false) && (leg === 0 || along >= leg)) { this.legFrom = [x, z]; this.way.shift(); continue; }
        if (last && far < n.arriveWithinM) { this.way.shift(); continue; }
        const aim = Math.min(leg, along + n.passWithinM) / leg;
        goYaw = headingOf(sx + (x - sx) * aim - w.feet[0], sz + (z - sz) * aim - w.feet[2]);
        left = far;
        for (let i = 1; i < this.way.length; i += 1) left += Math.hypot(this.way[i][0] - this.way[i - 1][0], this.way[i][1] - this.way[i - 1][1]);
        break;
      }
      if ((!last || this.ask.stop === false) && far < n.passWithinM) { this.way.shift(); continue; }
      if (last && far < n.arriveWithinM) { this.way.shift(); continue; }
      goYaw = headingOf(x - w.feet[0], z - w.feet[2]);
      left = far;
      for (let i = 1; i < this.way.length; i += 1) left += Math.hypot(this.way[i][0] - this.way[i - 1][0], this.way[i][1] - this.way[i - 1][1]);
      break;
    }

    // 2. The eyes and the head: the aim eases, the head eases after it, in the body's frame.
    const gaze = typeof this.gaze === 'function' ? this.gaze() : this.gaze;
    if (gaze) {
      const d = less(gaze, w.head.p);
      if (Math.hypot(d[0], d[2]) > 1e-6) this.aimYaw = this.easedYaw + wrap(headingOf(d[0], d[2]) - this.easedYaw);
      this.aimPitch = Math.atan2(d[1], Math.hypot(d[0], d[2])) / RAD;
    } else if (goYaw !== null && this.ask.look !== false) {
      this.aimYaw = this.easedYaw + wrap(goYaw - this.easedYaw);
      this.aimPitch = -n.walkLookDownDeg;
    }
    const ease = 1 - Math.exp(-dt / n.aimEaseSeconds);
    this.easedYaw += (this.aimYaw - this.easedYaw) * ease;
    this.easedPitch += (this.aimPitch - this.easedPitch) * ease;
    const wantYaw = clamp(wrap(this.easedYaw + n.idleHeadDeg * this.headDrift[0](t) - w.rig.yawDeg), -n.headMaxYawDeg, n.headMaxYawDeg);
    const wantPitch = clamp(this.easedPitch + n.idleHeadDeg * 0.6 * this.headDrift[1](t), -n.headMaxPitchDeg, n.headMaxPitchDeg);
    [this.headYaw, this.headYawV] = eased(this.headYaw, this.headYawV, wantYaw, n.headSettleSeconds, dt);
    [this.headPitch, this.headPitchV] = eased(this.headPitch, this.headPitchV, wantPitch, n.headSettleSeconds, dt);

    // 3. The body follows the head, late and eased: it turns only while the head is turned from it, toward the head, and never past it.
    const beyond = Math.abs(this.headYaw) - n.bodyFollowsBeyondDeg;
    const wanted = beyond > 0 ? Math.min(n.bodyTurnMaxDegPerSecond, n.bodyTurnPerSecond * beyond) : 0;
    this.turnRate = Math.min(toward(this.turnRate, wanted, n.bodyTurnChangeDegPerSecond2 * dt), n.bodyTurnPerSecond * Math.abs(this.headYaw));
    const turnDeg = this.round(Math.sign(this.headYaw) * this.turnRate * dt);
    this.headYaw -= turnDeg;
    const rigYaw = w.rig.yawDeg + turnDeg;

    // 4. The feet: the speed is gained and braked, the way is steered in a curve, water is met at the speed of the water.
    let move: TickInputs['move'] = { forward: 0, right: 0, run: false };
    const wet = w.waterYM !== null;
    const run = this.ask.run === true;
    const here = wet ? cfg.wadeSpeedMps : run ? cfg.runSpeedMps : cfg.walkSpeedMps;
    let top = 0;
    if (goYaw !== null) {
      if (this.speed < 1e-3) this.travelYaw = goYaw;
      const steer = Math.min(360, (n.steerMps2 / Math.max(this.speed, 0.2)) / RAD) * dt;
      // No line is walked straight: the way drifts a little to a side, less as he comes to where he goes.
      const wander = this.ask.onLine === true ? 0 : n.wanderDeg * this.paceDrift[0](t) * clamp(left, 0, 1);
      this.travelYaw += clamp(wrap(goYaw + wander - this.travelYaw), -steer, steer);
      const [ax, az] = facing(this.travelYaw);
      const brakeWay = (this.speed * this.speed) / (2 * n.brakeMps2) + cfg.bodyWidthM / 2;
      const ahead = this.wetAt(w.feet[0] + ax * brakeWay, w.feet[2] + az * brakeWay) ? cfg.wadeSpeedMps : here;
      const share = this.ask.share ?? (run ? 1 : n.strollShare01);
      // He does not set off across the way his body faces: he waits for the turn, as far as it is from the way.
      const off = Math.abs(wrap(this.travelYaw - rigYaw));
      const facingIt = this.ask.back === true ? 1 : clamp((100 - off) / 60, 0.15, 1);
      // No speed is held: the pace rises and falls with each step and drifts slowly.
      const pace = 1 - n.paceVary01 * (0.5 + 0.25 * Math.sin(TURN * this.stepPhase) + 0.25 * this.paceDrift[1](t));
      top = Math.min(here, ahead) * share * facingIt * pace;
      if (this.ask.stop !== false) top = Math.min(top, Math.sqrt(2 * n.brakeMps2 * left * 0.9));
    }
    this.speed = top > this.speed ? toward(this.speed, top, n.gainMps2 * dt) : toward(this.speed, top, n.brakeMps2 * dt);
    if (this.speed > 0) {
      // A stop is braked to the end along the way he was going, never cut off.
      const part = Math.min(1, this.speed / here);
      const yaw = rigYaw + this.headYaw;
      const [fx, fz] = facing(yaw);
      const [rx, rz] = turned(1, 0, yaw);
      const [ax, az] = facing(this.travelYaw);
      move = { forward: this.round((ax * fx + az * fz) * part), right: this.round((ax * rx + az * rz) * part), run };
    }
    this.stepPhase += (this.speed * dt) / cfg.stepLengthM;
    [this.duck, this.duckV] = eased(this.duck, this.duckV, this.duckM, n.headSettleSeconds * 1.6, dt);

    // 5. The head and the hands of this tick.
    const headPose = this.headPose();
    const head: Pose = { p: [0, this.round(headPose.p[1]), 0], q: turnOf(this.round(this.headYaw), this.round(this.headPitch)) };
    const hands = {} as Record<HandName, Pose>;
    for (const name of HAND_NAMES) {
      const h = this.hands[name];
      let aim: Vec3;
      if (h.move) {
        const m = h.move;
        m.ticks += 1;
        const s = glide(m.ticks / m.of);
        aim = bowed(m.from, this.aimOf(name, m.end, turnDeg), m.bow, s);
        h.settleSeconds = m.settleSeconds;
        if (m.ticks >= m.of) { h.at = m.end; h.move = null; }
      } else aim = this.aimOf(name, h.at, turnDeg);
      for (let i = 0; i < 3; i += 1) [h.p[i], h.v[i]] = eased(h.p[i], h.v[i], aim[i], h.settleSeconds, dt);
      // The hand turns as the arm does: after the head's look, later than it, each hand with a tilt of its own.
      [h.yawDeg, h.yawV] = eased(h.yawDeg, h.yawV, this.headYaw / 2 + 3 * n.idleHeadDeg * h.drift[1](t), n.handSettleSeconds * 2, dt);
      [h.pitchDeg, h.pitchV] = eased(h.pitchDeg, h.pitchV, this.headPitch / 2 + 3 * n.idleHeadDeg * h.drift[2](t), n.handSettleSeconds * 2, dt);
      hands[name] = { p: [this.round(h.p[0]), this.round(h.p[1]), this.round(h.p[2])], q: turnOf(this.round(h.yawDeg), this.round(h.pitchDeg)) };
    }
    const inputs: TickInputs = { head, hands: { main: hands.main, other: hands.other }, grip: { main: this.hands.main.closed, other: this.hands.other.closed }, move, turnDeg };
    const stepped = stepState(this.world, this.state, inputs);
    this.watch?.(this.state, inputs, stepped.state);
    this.state = stepped.state;
    this.inputs.push(inputs);
    for (const event of stepped.events) this.events.push({ ...event, tick: this.state.tick });
    // As the walk's own playing keeps it (src/walk/play.ts): a state he passed through inside the tick counts as stood in.
    for (const e of stepped.events) if (e.kind === 'table' && e.event.kind === 'moved') this.stands(e.event.to);
    this.stands(this.state.walker.table.at);
    if (stepped.events.some((e) => e.kind === 'setBack')) this.setBacks += 1;
  }

  // ---- running ticks ------------------------------------------------------------------------------------

  /** Ticks until `done` holds or the seconds are over. Says whether it held. */
  until(done: () => boolean, seconds: number): boolean {
    const end = this.state.tick + Math.round(seconds / this.dt);
    while (this.state.tick < end) {
      if (done()) return true;
      this.tick();
    }
    return done();
  }

  wait(seconds: number): void { this.until(() => false, seconds); }

  /** Walks the way that is set until he is there. */
  arrive(seconds = 600): boolean { return this.until(() => !this.walking, seconds); }

  /** Waits until a hand has come to the end of its reach and has settled there. */
  settled(hand: HandName, seconds = 6): boolean {
    return this.until(() => !this.handBusy(hand) && this.handSpeed(hand) < 0.08, seconds);
  }

  /** How far a point is from the feet, seen from above. */
  flatTo(p: readonly number[]): number { return Math.hypot(p[0] - this.feet[0], (p.length > 2 ? p[2] : p[1]) - this.feet[2]); }
}

/** How far a point is from a solid shape: 0 inside it, the gap beside it, the height above or below it. */
export function clearOf(shape: Shape, p: Vec3): number {
  const flat = Math.max(0, gapTo(shape, p[0], p[2]));
  const up = Math.max(0, p[1] - topOf(shape), bottomOf(shape) - p[1]);
  return Math.hypot(flat, up);
}
export { apart, plus, times };
