// The performer (kit/03-METHOD.md, The performer): a head and two hands that give the walk the inputs of each
// tick, as a person's head and hands do. It reads the state the walk hands back and writes inputs; it never
// sets a state, never moves a camera and has no clock of its own: its time is the count of the walk's ticks.
// How it moves is performer.moves in the config: eyes and head lead before the body turns, turns ease in and
// out, a small rise and fall with each step, hands reach in curves and settle, a pause never frozen.
import type { HandName, Pose, Shape, TickEvent, TickInputs, Vec3, World, WorldState } from '../walk/contract.ts';
import { floorAt, makeState, movingOf, slotOf, standAt, stepState } from '../walk/state.ts';
import { HANDS } from '../hands/numbers.ts';
import { ALLIGATOR, type AlligatorSlot } from '../creatures/alligator/rig.ts';
import type { HandsSlot } from '../hands/slot.ts';
import { bottomOf, facing, gapOrDepth, gapTo, headingOf, inside, topOf, turned } from '../walk/geometry.ts';
import * as walkTiming from '../walk/timing.ts';
import { handAtRest, turnOf, type HandRestKeys } from '../capture/hand-rest.ts';
import { MAIN_HAND_SIDE } from '../capture/hand-side.ts';
import { Stream } from '../core/random.ts';
import { apart, bowed, clamp, driftOf, eased, glide, less, lengthOf, plus, times, toward, wrap } from './motion.ts';
import { buildOf, type PerformBuild } from './numbers.ts';
import { Looks } from './looks.ts';

/** By this much, in metres, a thing's circle lies further than the least gap before the thing is passed by unmeasured: far over any rounding of the sum, far under any gap that is asked. */
const ROUND_SPARE_M = 1e-6;

/** For each shape, in order: the middle (x, z) and the radius of a circle of the plan that holds it whole, its top and its bottom. */
function roundOf(shapes: readonly Shape[]): Float64Array {
  const out = new Float64Array(shapes.length * 5);
  shapes.forEach((s, i) => {
    out.set([s.centre[0], s.centre[2], s.kind === 'round' ? s.radiusM : Math.hypot(s.size[0], s.size[2]) / 2, topOf(s), bottomOf(s)], i * 5);
  });
  return out;
}

/** The lowering of his head takes this many times the settling of its turn (performer.build.headSettleSeconds): a body's weight goes down slower than a neck turns. */
export const DUCK_SETTLE_TIMES = 1.6;
export const HAND_NAMES: readonly HandName[] = ['main', 'other'];
const RAD = Math.PI / 180;
const TURN = Math.PI * 2;
/** The degrees of a quarter turn: what lies beyond it to either side lies behind him. */
const QUARTER = 90;

/** Where a hand is asked to be: a point of the world, a point that the state gives at each tick, or its rest (null). */
export type HandAim = Vec3 | (() => Vec3) | null;

interface HandMove { from: Vec3; bow: Vec3; end: HandAim; ticks: number; of: number; settleSeconds: number }
interface Hand {
  p: Vec3; v: Vec3; yawDeg: number; yawV: number; pitchDeg: number; pitchV: number;
  move: HandMove | null; at: HandAim; closed: boolean; settleSeconds: number;
  /** Where what the hand holds points to, and how soon it has turned there; null: the hand turns as the arm does. */
  point: Vec3 | (() => Vec3) | null; pointSeconds: number;
  drift: ((s: number) => number)[];
}

export interface Reach { hand: HandName; tick: number; ticks: number; lengthM: number; bow: Vec3 }

export type TimedEvent = TickEvent & { tick: number };

/** `onLine`: he keeps to the line from point to point, without the drift to a side and without cutting a corner. */
/**
 * The speed the walk gives his feet at their fastest, from the state before the tick: on dry ground the speed
 * his inputs ask for; in water the walk's own count of it. Where the walk counts the wading speed in with the
 * depth at his feet (src/walk/timing.ts, speedInWaterMps; the lead's ruling of Dec 3, 2026, 10:04 AM MT) that
 * count is read here, so that his own count of his speed and the walk's agree at every depth; a walk that has
 * no such count gives walk.wadeSpeedMps in any water.
 */
export function speedHereMps(world: World, walker: { waterYM: number | null; depthM: number }, run: boolean): number {
  const cfg = world.sources.config.walk;
  const dry = run ? cfg.runSpeedMps : cfg.walkSpeedMps;
  if (walker.waterYM === null) return dry;
  const byDepth = (walkTiming as unknown as { speedInWaterMps?: (world: World, dryMps: number, depthM: number) => number }).speedInWaterMps;
  return byDepth ? byDepth(world, dry, walker.depthM) : cfg.wadeSpeedMps;
}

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
  /** Called after every tick as it is played, by what plays the route (./whole.ts counts the stops of the way with it). */
  each: (() => void) | null = null;
  /** Shown every tick as it is played: the state before it, its inputs, the state after it (./checks.ts). */
  watch: ((was: WorldState, inputs: TickInputs, state: WorldState) => void) | null = null;
  /** The looks of the shots, laid over what he gives (./looks.ts). */
  readonly looks: Looks;
  /** The take's state while a look has made it another than his own; null while the two are one. */
  private real: WorldState | null = null;
  /** The state of the take: his own, or the one a look has made of it. */
  get shown(): WorldState { return this.real ?? this.state; }
  private readonly streams: Record<string, Stream> = {};
  private readonly seed: number;
  private headYaw = 0; private headYawV = 0; private headPitch = 0; private headPitchV = 0;
  /** The head as the last tick's inputs had it: its height, its turn and its tilt, each to the grain of the inputs. */
  private headWas: number[] | null = null;
  /** The two hands as the last tick's inputs had them, and whether they moved alike then (`outOfStep`). */
  private handsWas: { main: Vec3; other: Vec3 } | null = null;
  private alikeWas = false;
  private aimYaw: number; private aimPitch = 0; private easedYaw: number; private easedPitch = 0;
  private asideWas = 0;
  private turnRate = 0;
  private speed = 0; private travelYaw = 0; private stepPhase = 0; private duck = 0; private duckV = 0;
  /** What the eyes are on: a point of the world, or nothing (the way ahead). */
  gaze: Vec3 | (() => Vec3) | null = null;
  /** A share of his pace for a while: he walks slower while he looks at a thing beside the way. 1 is his pace. */
  paceNow = 1;
  /** 0 while his feet wait for his head: under a roof lower than it he does not walk on before it is down (src/perform/whole.ts, `roofTick`); 1 otherwise. */
  holdBack = 1;
  /** What his looks beside the way keep from one leg of a walk to the next: which thing comes next, the side of the water he looks to next, the trunks he has looked at. */
  wayLooks: { turn: number; side: number; seen: Set<Shape>; heads: Set<string>; held: Set<string>; log: { tick: number; until: number; kind: 'trunk' | 'water' | 'footing' | 'head' | 'held' | 'picture' }[] } | null = null;
  /**
   * The looks where the picture of a next place looks that he owes: each until he has made it standing at the stop
   * that picture was taken beside (src/perform/whole.ts, `lookAhead`; with one thing in both hands he does not stand
   * for it). With each: the place the picture was taken from and what its camera looks at (world/layout.json,
   * `cameras`). He makes such a look walking, as he passes that place with one thing in both hands, carried low
   * (`looksOnTheWay`).
   */
  owedViews: { from: Vec3; at: Vec3; climbs?: true }[] = [];
  /** How far the head is asked to be lowered, in metres. */
  duckM = 0;
  /**
   * How much further down than performer.build.headMaxPitchDeg his head may tilt, in degrees: asked while he is bent
   * down over a thing he reads (src/perform/whole.ts, `READ_LOOK_LOWER_DEG`), nothing elsewhere.
   */
  lowerLookDeg = 0;
  /**
   * How far back toward his body each hand's rest lies, against the facing his hands hang by, in metres: asked for
   * the hand that carries the tool, with `lowerLookDeg` and taken back with it (src/perform/whole.ts,
   * `READ_HAND_NEARER_M`), nothing elsewhere. The hand comes there and back as a hand settles.
   */
  nearer: Record<HandName, number> = { main: 0, other: 0 };
  private way: [number, number][] = [];
  /** Where the leg he walks began: the place he set off from, or the point of the way he passed last. */
  private legFrom: [number, number] = [0, 0];
  private ask: WalkAsk = {};
  /** The side he last went round a thing in his way (1 left, -1 right), and whether he stands stopped by what is ahead. */
  private roundSide = 1; private stopped = false;
  /** The surface of the water at his feet at the tick before, whether it stands over the floor or under it. */
  private waterTopWas: number | null = null;
  /** The floor that moves and that he stands on, and where its middle stood at the tick before. */
  private carriedBy: { id: string; at: [number, number] } | null = null;
  private readonly hands: Record<HandName, Hand>;
  /** The solid things of a tick, kept for that tick; and where his feet stood at the tick before. */
  private solidsTick = -1; private solidsKept: Shape[] = [];
  /**
   * For each of those solid things five numbers, in its order: the middle of a circle of the plan that holds it
   * whole (x, z), that circle's radius, its top and its bottom. The gap to a thing is never less than the gap to
   * its circle, so a thing whose circle already lies further than the least gap found is not measured: the same
   * gap is found, sooner. The things that stand still are measured once; and the things that move, once a state.
   */
  private solidsRound: Float64Array = new Float64Array(0); private stillSolids: Shape[] | null = null; private stillRound: Float64Array = new Float64Array(0);
  private movingOfState: WorldState | null = null; private movingKept: ReturnType<typeof movingOf> = [];
  private feetWas: Vec3 | null = null;
  private readonly headDrift: ((s: number) => number)[];
  private readonly paceDrift: ((s: number) => number)[];

  constructor(world: World, seed: number, preset: string) {
    this.world = world;
    this.seed = seed;
    this.n = buildOf(world);
    this.state = makeState(world, seed, preset);
    this.looks = new Looks(world);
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
        p: [...rest.p], v: [0, 0, 0], yawDeg: 0, yawV: 0, pitchDeg: 0, pitchV: 0, move: null, at: null, closed: false, settleSeconds: this.n.handSettleSeconds, point: null, pointSeconds: this.n.handSettleSeconds,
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

  /** A point of the rig's frame in the world, as the rig stands after a turn of `turnDeg`. */
  private outOfRig(p: Vec3, turnDeg: number): Vec3 {
    const rig = this.state.walker.rig;
    const [x, z] = turned(p[0], p[2], rig.yawDeg + turnDeg);
    return [rig.p[0] + x, rig.p[1] + p[1], rig.p[2] + z];
  }

  /** Where a hand is in the world, as the state has it. */
  handAt(hand: HandName): Vec3 { return this.state.walker.hands[hand].p; }
  handSpeed(hand: HandName): number { return lengthOf(this.hands[hand].v); }
  handBusy(hand: HandName): boolean { return this.hands[hand].move !== null; }

  /** True where water stands over the floor at a point of the plan. */
  wetAt(x: number, z: number): boolean {
    const floor = floorAt(this.world.ground, x, z);
    const waters = [...this.world.ground.waters, ...this.moving().flatMap((m) => m.moving.waters)];
    return floor !== null && waters.some((w) => inside(w.shape, x, z) && topOf(w.shape) > floor);
  }

  /** The surface of the water at a place, or null where the ground is dry there. */
  surfaceAt(x: number, z: number): number | null {
    const floor = floorAt(this.world.ground, x, z);
    if (floor === null) return null;
    const waters = [...this.world.ground.waters, ...this.moving().flatMap((m) => m.moving.waters)];
    const tops = waters.filter((w) => inside(w.shape, x, z) && topOf(w.shape) > floor).map((w) => topOf(w.shape));
    return tops.length > 0 ? Math.max(...tops) : null;
  }

  /** The thing both of his hands carry, and the tick from which they have carried it without a break; null while they carry none together. Kept at every tick. */
  holding: { id: string; from: number } | null = null;

  /** The thing that both of his hands carry at this tick (the stone disc, carried before his chest), by its id; null where they carry none together, and where the state has no hands at all (a world played without them). */
  carried(): string | null {
    if (!(HANDS in this.state.slots)) return null;
    const hands = slotOf<HandsSlot>(this.state, HANDS).hands;
    const id = hands[HAND_NAMES[0]].holds;
    return id !== null && HAND_NAMES.every((name) => hands[name].holds === id) ? id : null;
  }

  /** How far below its place each hand's rest lies, in metres: the hand that carries is lowered while he glances (src/perform/whole.ts, the look back with the glance). */
  lowered: Record<HandName, number> = { main: 0, other: 0 };
  /**
   * How far below its place each hand's rest lies while a creature is after him, in metres (src/perform/whole.ts,
   * `fightLow`): his frame then stands for the picture of the spider, and hands and what they carry rest low at
   * such a look (the lead's note n3030, point 3; the deputy's note n3049 of Dec 7, 2026).
   */
  wary: Record<HandName, number> = { main: 0, other: 0 };

  /**
   * How much of performer.build.carryLowerM lies on both hands now, 0 to 1 (the lead's note n3044 of Dec 5, 2026,
   * Ask B: "the disc carried low behind a new key"): a man carries a heavy stone low, at arm's length, and not
   * before his chest, where it stands in his frame at a flat look (the lead's note n3030, point 3: "hands and
   * what they carry rest low"). It rises while both hands carry one thing and falls once they do not, each within
   * performer.build.handSettleSeconds; it falls too while `carryHigh` is asked.
   */
  carryLow = 0;
  /** Asked by the one look at the thing he carries (src/perform/whole.ts, `beginHeld`): for that look he lifts it before his chest, into his view, and lowers it as the look ends. */
  carryHigh = false;

  /**
   * How far each hand's rest is taken up to the place before his eyes (`raisedTo`), 0 for not at all to 1 for all
   * the way: the hand that holds the lantern is raised where he stops to look in the dark places (src/perform/whole.ts,
   * the lantern at his looks; the lead's note n2500 of Dec 4, 2026).
   */
  raised: Record<HandName, number> = { main: 0, other: 0 };
  /** That place, in metres: to the hand's own side of the line of his look, below that line, and ahead along it. */
  raisedTo: Vec3 = [0, 0, 0];
  /** How near to his eyes, along the line of his look, the raised place may come where his arm does not reach it: no nearer than this, in metres. */
  raisedNearestM = 0;
  /**
   * True where that place stands flat: to the hand's own side of the way his head is turned, below his eyes, and
   * ahead that way, whatever the height of his look. So the lantern is held for the fight's act (src/perform/whole.ts,
   * `fightLight`): at the height the spider's system asks for the light, at the side edge of his view, and not
   * lifted into his view as his head goes up with the rearing spider (the deputy's note n3049 of Dec 7, 2026).
   */
  raisedFlat = false;

  /** The hand that hangs at his left. */
  get leftHand(): HandName { return MAIN_HAND_SIDE === 'right' ? 'other' : 'main'; }

  /** The alligators as the state has them at this tick; none where the state has no slot of theirs (a world played without them). */
  alligators(): AlligatorSlot['animals'] {
    return (this.state.slots[ALLIGATOR] as AlligatorSlot | undefined)?.animals ?? [];
  }

  /**
   * The roofs of the walk's ground as he knows them: the shapes of the layout's ceilings, each as the unit that
   * hands the layout's solids in gives it; none where the ground has none. Where he stands and reads by the edge
   * of a low one he stands clear of it (`readStand` of whole.ts).
   */
  roofs(): Shape[] {
    return (this.world.ground.ceilings ?? []).map((c) => c.shape);
  }

  /** The surface of open water at a place: water that no floor lies over; null where there is none. */
  openWaterAt(x: number, z: number): number | null {
    const waters = [...this.world.ground.waters, ...this.moving().flatMap((m) => m.moving.waters)];
    const tops = waters.filter((w) => inside(w.shape, x, z)).map((w) => topOf(w.shape));
    if (tops.length === 0) return null;
    const top = Math.max(...tops);
    const floor = floorAt(this.world.ground, x, z);
    return floor !== null && floor >= top ? null : top;
  }

  /** The solid things as they stand at this tick. */
  solids(): Shape[] {
    if (this.solidsTick !== this.state.tick) {
      if (this.stillSolids === null) { this.stillSolids = this.world.ground.solids.map((s) => s.shape); this.stillRound = roundOf(this.stillSolids); }
      const moved = this.moving().flatMap((m) => m.moving.shapes.filter((s) => s.solid).map((s) => s.shape));
      this.solidsKept = [...this.stillSolids, ...moved];
      this.solidsRound = new Float64Array(this.solidsKept.length * 5);
      this.solidsRound.set(this.stillRound);
      this.solidsRound.set(roundOf(moved), this.stillRound.length);
      this.solidsTick = this.state.tick;
    }
    return this.solidsKept;
  }

  /** What moves in the world at this state, as the walk reads it (src/walk/state.ts): read once for a state, however often a tick asks. */
  private moving(): ReturnType<typeof movingOf> {
    if (this.movingOfState !== this.state) { this.movingKept = movingOf(this.world, this.state); this.movingOfState = this.state; }
    return this.movingKept;
  }

  /**
   * How far a point of the world is from the nearest solid thing: under 0 inside one, by as much as its nearest side is away.
   * With `most`, a number over 0, a gap of `most` or more is given as `most`: the asker needs no more, and the things further off are passed by.
   */
  gapAt(at: Vec3, most = Infinity): number {
    let least = most;
    const all = this.solids();
    const round = this.solidsRound;
    for (let i = 0; i < all.length; i += 1) {
      const k = i * 5;
      const up = Math.max(0, at[1] - round[k + 3], round[k + 4] - at[1]);
      if (up >= least) continue;
      // Its circle further off than the least gap, and by more than any rounding: the thing itself is further still.
      const dx = at[0] - round[k]; const dz = at[2] - round[k + 1]; const far = round[k + 2] + least + ROUND_SPARE_M;
      if (dx * dx + dz * dz >= far * far) continue;
      const flat = gapOrDepth(all[i], at[0], at[2]);
      least = Math.min(least, up > 0 ? Math.hypot(Math.max(0, flat), up) : flat);
    }
    return least;
  }

  /** The highest surface of the waters over a point of the plan, whether it stands over the floor there or under it. */
  private waterTopAt(x: number, z: number): number | null {
    const waters = [...this.world.ground.waters, ...this.moving().flatMap((m) => m.moving.waters)];
    let top: number | null = null;
    for (const w of waters) if (inside(w.shape, x, z) && (top === null || topOf(w.shape) > top)) top = topOf(w.shape);
    return top;
  }

  /**
   * What the body meets on its way, read as the walk's moving reads it (src/walk/state.ts): the floors he can
   * stand on with a step's rise, and the solid things that stand in the way of a body half walk.bodyWidthM wide.
   * `shut` says whether a point of the plan is one he cannot stand at. `free` says how far he can go from his
   * feet along a heading, up to `most`, and at what height he stands there.
   */
  private feeler(within: number): { shut: (x: number, z: number) => boolean; free: (yaw: number, most: number, skinM?: number) => { free: number; y: number } } {
    const cfg = this.world.sources.config.walk;
    const w = this.state.walker;
    const half = cfg.bodyWidthM / 2;
    const body = { riseM: cfg.build.stepRiseM, headM: w.head.p[1] - w.feet[1] };
    const moving = this.moving();
    // Only what lies within his reach of this tick is read.
    const close = (s: Shape): boolean => gapTo(s, w.feet[0], w.feet[2]) <= within + half;
    const floors = [...this.world.ground.floors, ...moving.flatMap((m) => m.moving.floors)].filter((x) => close(x.shape));
    const stops = [...this.world.ground.solids.map((x) => x.shape), ...moving.flatMap((m) => m.moving.shapes.filter((x) => x.solid).map((x) => x.shape))].filter(close);
    const inWay = (s: Shape, y: number): boolean => topOf(s) > y + body.riseM && bottomOf(s) < y + body.headM;
    const step = (fx: number, fz: number, fy: number, tx: number, tz: number, skinM: number): number | null => {
      const y = standAt(floors, tx, tz, fy, body);
      if (y === null) return null;
      for (const s of stops) {
        if (!inWay(s, y)) continue;
        const gap = gapOrDepth(s, tx, tz);
        if (gap < half + skinM && gap < gapOrDepth(s, fx, fz)) return null;
      }
      return y;
    };
    // A point he cannot stand at: no floor under it, or a solid thing nearer to it than half his width.
    const shut = (x: number, z: number): boolean => {
      let y: number | null = null;
      for (const f of floors) if (inside(f.shape, x, z) && (y === null || topOf(f.shape) > y)) y = topOf(f.shape);
      if (y === null) return true;
      const at = y;
      return stops.some((s) => inWay(s, at) && gapOrDepth(s, x, z) < half);
    };
    // `skinM` keeps that much more than the body's half width clear of the solid things: a heading is chosen with it, so that it does not graze.
    const free = (yaw: number, most: number, skinM = 0): { free: number; y: number } => {
      const [ax, az] = facing(yaw);
      let x = w.feet[0]; let z = w.feet[2]; let y = w.feet[1]; let gone = 0;
      // In steps of performer.build.arriveWithinM, about as short as the walk's own: a thing that the way only grazes stops him too.
      while (gone < most) {
        const d = Math.min(this.n.arriveWithinM, most - gone);
        const to = step(x, z, y, x + ax * d, z + az * d, skinM);
        if (to === null) {
          // Stopped inside this step: how far into it he still comes, to the grain of the inputs (performer.build.roundTo).
          let lo = 0; let hi = d;
          while (hi - lo > 1 / this.n.roundTo) { const mid = (lo + hi) / 2; if (step(x, z, y, x + ax * mid, z + az * mid, skinM) === null) hi = mid; else lo = mid; }
          return { free: gone + lo, y };
        }
        x += ax * d; z += az * d; y = to; gone += d;
      }
      return { free: most, y };
    };
    return { shut, free };
  }

  // ---- what the script asks for -------------------------------------------------------------------------

  /** Sets the way to walk: the points of the plan in order. He stops at the last unless `stop` is false. */
  walk(points: readonly (readonly number[])[], ask: WalkAsk = {}): void {
    this.way = points.map((p) => (p.length > 2 ? [p[0], p[2]] : [p[0], p[1]]));
    this.ask = ask;
    this.legFrom = [this.state.walker.feet[0], this.state.walker.feet[2]];
  }
  get walking(): boolean { return this.way.length > 0; }
  /** He goes on along the way he was given without turning to it (`WalkAsk.back`), or turns to it again; the way and what else was asked of the walk stand. */
  backward(on: boolean): void { if ((this.ask.back === true) !== on) this.ask = { ...this.ask, back: on }; }
  /** How many points of the way he was given he has still to come to. */
  get wayLeft(): number { return this.way.length; }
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

  /**
   * Turns a hand so that what it holds points to a place of the world, tick by tick as the place and the hand move,
   * within `seconds`; null lets the hand turn as the arm does again.
   */
  pointTo(hand: HandName, to: Vec3 | (() => Vec3) | null, seconds = this.n.handSettleSeconds): void {
    this.hands[hand].point = to;
    this.hands[hand].pointSeconds = seconds;
  }

  /** Closes or opens a hand from the next tick on. */
  grip(hand: HandName, closed: boolean): void { this.hands[hand].closed = closed; }

  private aimOf(hand: HandName, aim: HandAim, turnDeg: number): Vec3 {
    if (aim === null) return this.restOf(hand, turnDeg);
    return this.inRig(typeof aim === 'function' ? aim() : aim, turnDeg);
  }

  /** The rest of a hand at this tick: the desktop place (handAtRest), its own slow drift, and the swing of the arm with the steps. */
  private restOf(hand: HandName, turnDeg: number): Vec3 {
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
    const at: Vec3 = [rest[0] - fx * this.nearer[hand] + this.n.idleHandM * h.drift[0](t) + fx * swing, rest[1] - Math.max(this.lowered[hand], this.wary[hand], this.n.carryLowerM * glide(this.carryLow)) + this.n.idleHandM * h.drift[1](t) + Math.abs(swing) * 0.3, rest[2] - fz * this.nearer[hand] + this.n.idleHandM * h.drift[2](t) + fz * swing];
    const share = this.raised[hand];
    if (share > 0) {
      // Raised: the place stands in the frame of his look, so the thing in the hand stays where it is in his view as he looks about.
      const [beside, below, ahead] = this.raisedTo;
      const [ax, az] = turned(0, -1, this.headYaw);
      const [sx, sz] = turned(1, 0, this.headYaw);
      // The place from his eyes in a frame tilted by `tilt` degrees, `scale` of its way out.
      // `wide`: how much of its way to the side it keeps (as much as of its way out, where nothing else is said).
      const placeAt = (tilt: number, scale: number, wide: number = scale): Vec3 => {
        const [c, s] = [Math.cos(tilt * RAD), Math.sin(tilt * RAD)];
        return [scale * ax * (c * ahead + s * below) + wide * sx * side * beside, scale * (s * ahead - c * below), scale * az * (c * ahead + s * below) + wide * sz * side * beside];
      };
      // The shoulder the arm hangs from, from his eyes: half his body's width to the hand's side, as far down as a hand's rest.
      const sh: Vec3 = [(sx * side * w.bodyWidthM) / 2, -this.engine().desktopHandDownM, (sz * side * w.bodyWidthM) / 2];
      const out = (d: Vec3): boolean => Math.hypot(d[0] - sh[0], d[1] - sh[1], d[2] - sh[2]) > this.n.armReachM;
      // No further from his shoulder than his arm reaches (performer.build.armReachM). Where the place is, it comes
      // nearer along the line from his eyes first, so that it stays where it is in his view, but no nearer than
      // `raisedNearestM` (a thing held nearer fills his view); where his look goes up more steeply than the arm can
      // follow even so, the place stays behind the look: it is taken in a frame tilted less, and so stands lower
      // in his view, and it keeps more of its way to the side, so that it stands at the corner of his view and not
      // before the thing he looks up at (the lead's note n2590, point 2).
      const least = ahead > 0 ? clamp(this.raisedNearestM / ahead, 0, 1) : 1;
      let [tilt, scale, wide] = [this.raisedFlat ? 0 : this.headPitch, 1, 1];
      if (out(placeAt(tilt, scale))) {
        if (!out(placeAt(tilt, least))) {
          let [lo, hi] = [least, 1];
          for (let k = 0; k < 16; k += 1) { const mid = (lo + hi) / 2; if (out(placeAt(tilt, mid))) hi = mid; else lo = mid; }
          [scale, wide] = [lo, lo];
        } else {
          scale = least;
          let [lo, hi] = [Math.min(0, tilt), tilt];
          for (let k = 0; k < 16; k += 1) { const mid = (lo + hi) / 2; if (out(placeAt(mid, scale))) hi = mid; else lo = mid; }
          // As much more of its way to the side as the place stays behind his look (none where it follows it whole,
          // so that the hand's place makes no leap): a place further to the side lies nearer his shoulder, never out of reach.
          wide = scale + (1 - scale) * (tilt > lo ? clamp((tilt - lo) / tilt, 0, 1) : 0);
          tilt = lo;
        }
      }
      const d = placeAt(tilt, scale, wide);
      for (let i = 0; i < 3; i += 1) at[i] += (head.p[i] + d[i] - at[i]) * share;
    }
    const near = this.carriedIn(at, turnDeg, h.p[1]);
    return [at[0] * near, at[1], at[2] * near];
  }

  /**
   * How much of its way out from the middle of his body a hand at rest keeps (the lead's ruling of Dec 3, 2026,
   * 6:38 AM MT: a hand is kept clear of what no act has it touch): all of it in the open, less as its place comes
   * near a solid thing, as a person carries a hand in where he passes a wall or stands before one. The body is
   * kept half its width from what stops it, so a hand carried in by this share stands performer.build.clearHandsM clear of a
   * wall its own place would touch; the share falls smoothly with the gap, never at once. The gap is the least
   * of the place's own and that of the place as his steps and his turn carry it within the time a hand settles in.
   * And it is taken at the height the hand stands at as well as at the height of its place, and half way between
   * (addendum 009, rule 7: the hand's way up at the deep pool's kerb): a hand that comes up behind its place, as he
   * rises out of the water, stays in before the kerb until it is itself over its top, and is not carried out across
   * the edge on its way up.
   */
  private carriedIn(at: Vec3, turnDeg: number, handY: number = at[1]): number {
    const keeps = this.n.clearHandsM;
    const half = this.world.sources.config.walk.bodyWidthM / 2;
    const feet = this.state.walker.feet;
    const lead = this.n.handSettleSeconds / this.dt;
    const went: [number, number] = this.feetWas ? [feet[0] - this.feetWas[0], feet[2] - this.feetWas[2]] : [0, 0];
    // Where the place is now, and where his steps and his turn carry it half way and all the way through that time.
    // A gap of what he keeps or more asks nothing of the hand: no gap is measured further than that, nor further
    // than the least found so far while that is over 0. (Inside a thing each place is measured whole, as before:
    // a gap asked for only up to a depth would pass by the very thing he is in.)
    let gap = keeps;
    for (const share of [0, 1 / 2, 1]) {
      for (const high of [0, 1 / 2, 1]) {
        const place = this.outOfRig([at[0], at[1] + (handY - at[1]) * high, at[2]], turnDeg * (1 + lead * share));
        gap = Math.min(gap, this.gapAt([place[0] + went[0] * lead * share, place[1], place[2] + went[1] * lead * share], gap > 0 ? gap : keeps));
      }
    }
    // The two hands carried in keep clear of each other: never nearer the middle than their own clearance asks.
    const least = this.n.clearHandsM / this.engine().desktopHandSideM;
    return gap >= keeps ? 1 : clamp((half - keeps) / (half - gap), least, 1);
  }

  // ---- one tick -----------------------------------------------------------------------------------------

  /** One tick: the inputs are made from what is asked and from the state, handed to the walk, and kept. */
  tick(): void {
    const { n, dt } = this;
    const w = this.state.walker;
    const cfg = this.world.sources.config.walk as typeof this.world.sources.config.walk & { stepLengthM: number };
    const t = this.seconds;

    // Since when both of his hands carry the thing they carry.
    const carried = this.carried();
    if (carried === null) this.holding = null;
    else if (this.holding === null || this.holding.id !== carried) this.holding = { id: carried, from: this.state.tick };
    // Both hands go low under what they carry together, and come up where they carry nothing or he lifts it to look at it.
    this.carryLow = toward(this.carryLow, carried !== null && !this.carryHigh ? 1 : 0, dt / n.handSettleSeconds);

    // A floor that moves under his feet carries what he walks to with it: the points of his way are places on that floor.
    const under = this.moving().flatMap((m) => m.moving.floors).find((f) => inside(f.shape, w.feet[0], w.feet[2]));
    if (under && this.carriedBy !== null && this.carriedBy.id === under.id) {
      const [dx, dz] = [under.shape.centre[0] - this.carriedBy.at[0], under.shape.centre[2] - this.carriedBy.at[1]];
      if (dx !== 0 || dz !== 0) {
        for (const at of this.way) { at[0] += dx; at[1] += dz; }
        this.legFrom = [this.legFrom[0] + dx, this.legFrom[1] + dz];
      }
    }
    this.carriedBy = under ? { id: under.id, at: [under.shape.centre[0], under.shape.centre[2]] } : null;

    // 1. Where to go next, which is also where the eyes go when nothing else has them.
    let goYaw: number | null = null;
    let left = 0;
    let near = 0;
    // A point of the way that he cannot come to (it lies within a thing, or the way to it is shut on every side) is given up where he stands stopped before it.
    if (this.stopped) { this.way.shift(); this.stopped = false; if (this.way.length > 0) this.legFrom = [w.feet[0], w.feet[2]]; }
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
      near = far;
      for (let i = 1; i < this.way.length; i += 1) left += Math.hypot(this.way[i][0] - this.way[i - 1][0], this.way[i][1] - this.way[i - 1][1]);
      break;
    }
    // What stands in the way is gone round before it is met: where the straight way to the point is shut within his braking way,
    // he takes the heading nearest to it that is free, to the side he went round last first. A point that itself lies where
    // he cannot stand is walked at straight, and he stops before what holds it.
    const feels = goYaw !== null && this.ask.onLine !== true && this.ask.back !== true;
    const brakeAhead = (this.speed * this.speed) / (2 * n.brakeMps2) + cfg.bodyWidthM / 2;
    const feel = feels ? this.feeler(brakeAhead + n.passWithinM) : null;
    let round = false;
    let shutPoint = false;
    if (feel && goYaw !== null) {
      const [px, pz] = this.way[0];
      const reach = Math.min(brakeAhead + n.passWithinM, near);
      shutPoint = near <= brakeAhead + n.passWithinM && feel.shut(px, pz);
      // The way is felt with a skin (clearWorldM) over his half width: what he would only graze is gone round too.
      if (!shutPoint && feel.free(goYaw, reach, n.clearWorldM).free < reach) {
        search: for (let by = n.bodyFollowsBeyondDeg; by <= n.feelVeerMostDeg; by += n.bodyFollowsBeyondDeg) {
          for (const side of [this.roundSide, -this.roundSide]) {
            if (feel.free(goYaw + side * by, reach, n.clearWorldM).free < reach) continue;
            goYaw += side * by;
            this.roundSide = side;
            round = true;
            break search;
          }
        }
      }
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
    // What he looks to may pass behind his back: the head then stays turned to the side it is on until the body has come round, and never flips across.
    let aside = wrap(this.easedYaw + n.idleHeadDeg * this.headDrift[0](t) - w.rig.yawDeg);
    const behind = (deg: number): boolean => Math.abs(deg) > QUARTER;
    if (behind(aside) && behind(this.asideWas) && Math.sign(aside) !== Math.sign(this.asideWas)) aside = Math.sign(this.asideWas) * (2 * QUARTER);
    this.asideWas = aside;
    const wantYaw = clamp(aside, -n.headMaxYawDeg, n.headMaxYawDeg);
    const wantPitch = clamp(this.easedPitch + n.idleHeadDeg * 0.6 * this.headDrift[1](t), -(n.headMaxPitchDeg + this.lowerLookDeg), n.headMaxPitchDeg);
    const [yawTo, yawV] = eased(this.headYaw, this.headYawV, wantYaw, n.headSettleSeconds, dt);
    const [pitchTo, pitchV] = eased(this.headPitch, this.headPitchV, wantPitch, n.headSettleSeconds, dt);
    // A head sets off no more sharply than a person's: where what he looks to has moved far at once, the rate of
    // his look changes by performer.build.smoothHeadDegPerSecond2 at the most, and the spring has the rest of the way.
    const gain = Math.hypot(yawV - this.headYawV, pitchV - this.headPitchV);
    const most = n.smoothHeadDegPerSecond2 * dt;
    if (gain <= most) {
      [this.headYaw, this.headYawV, this.headPitch, this.headPitchV] = [yawTo, yawV, pitchTo, pitchV];
    } else {
      this.headYawV += (yawV - this.headYawV) * (most / gain);
      this.headPitchV += (pitchV - this.headPitchV) * (most / gain);
      this.headYaw += this.headYawV * dt;
      this.headPitch += this.headPitchV * dt;
    }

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
    const here = speedHereMps(this.world, w, run);
    // In the water the walk gives him the water's speed and no more: his own count of his speed follows it.
    if (this.speed > here) this.speed = here;
    // Water that rises under him: it is met at the water's speed, so he slows for it while it still stands under the floor.
    const waterTop = this.waterTopAt(w.feet[0], w.feet[2]);
    const rising = !wet && waterTop !== null && this.waterTopWas !== null && waterTop > this.waterTopWas
      && (w.feet[1] - waterTop) / (waterTop - this.waterTopWas) <= Math.max(0, this.speed - cfg.wadeSpeedMps) / (n.brakeMps2 * dt) + 1;
    this.waterTopWas = waterTop;
    let top = 0;
    if (goYaw !== null) {
      if (this.speed < 1e-3) this.travelYaw = goYaw;
      const steer = Math.min(360, (n.steerMps2 / Math.max(this.speed, 0.2)) / RAD) * dt;
      // No line is walked straight: the way drifts a little to a side, less as he comes to where he goes.
      let wander = this.ask.onLine === true || round ? 0 : n.wanderDeg * this.paceDrift[0](t) * clamp(left, 0, 1);
      const brakeWay = brakeAhead;
      // The drift never takes him into a thing beside the way, and he does not steer into one that he passes.
      if (feel && wander !== 0 && feel.free(goYaw + wander, Math.min(brakeWay, near), n.clearWorldM).free < Math.min(brakeWay, near)) wander = 0;
      this.travelYaw += clamp(wrap(goYaw + wander - this.travelYaw), -steer, steer);
      const [ax, az] = facing(this.travelYaw);
      // What lies ahead on the heading he goes: how far it is free, and the floor he comes to at the end of his braking way.
      const way = feel ? feel.free(this.travelYaw, brakeWay) : null;
      const waterTopAhead = this.waterTopAt(w.feet[0] + ax * (way?.free ?? brakeWay), w.feet[2] + az * (way?.free ?? brakeWay));
      const wetAhead = way ? waterTopAhead !== null && waterTopAhead > way.y : this.wetAt(w.feet[0] + ax * brakeWay, w.feet[2] + az * brakeWay);
      const ahead = wetAhead || rising ? cfg.wadeSpeedMps : here;
      const share = this.ask.share ?? (run ? 1 : n.strollShare01);
      // He does not set off across the way his body faces: he waits for the turn, as far as it is from the way.
      const off = Math.abs(wrap(this.travelYaw - rigYaw));
      const facingIt = this.ask.back === true ? 1 : clamp((100 - off) / 60, 0.15, 1);
      // No speed is held: the pace rises and falls with each step and drifts slowly.
      const pace = 1 - n.paceVary01 * (0.5 + 0.25 * Math.sin(TURN * this.stepPhase) + 0.25 * this.paceDrift[1](t));
      top = Math.min(here, ahead) * share * facingIt * pace * this.paceNow * this.holdBack;
      if (this.ask.stop !== false) top = Math.min(top, Math.sqrt(2 * n.brakeMps2 * left * n.brakeWayShare01));
      // He brakes before what stops the body, as before a point he stops at, and does not walk into it.
      if (way && way.free < brakeWay) {
        const room = way.free;
        top = Math.min(top, Math.sqrt(2 * n.brakeMps2 * room * n.brakeWayShare01));
        if (room < n.arriveWithinM && this.speed < n.brakeMps2 * dt && (shutPoint || !round)) this.stopped = true;
      }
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
    [this.duck, this.duckV] = eased(this.duck, this.duckV, this.duckM, n.headSettleSeconds * DUCK_SETTLE_TIMES, dt);

    // 5. The head and the hands of this tick.
    const headPose = this.headPose();
    // A pause is never frozen. Where his look lies at the limit of his neck the drift of its tilt is taken up by the
    // limit, and where the sway of his head then turns at a tick at which his breath turns too, the three stand
    // alike to the grain of the inputs (`roundTo`) for one tick (the lead's note n2630, point 2: tick 7,027 of the
    // take from the new place on the deck). The turn of his head is carried one grain on then, the way it was going.
    const headNow = [this.round(headPose.p[1]), this.round(this.headYaw), this.round(this.headPitch)];
    if (this.headWas !== null && this.headWas.every((v, i) => v === headNow[i])) headNow[1] = this.round(headNow[1] + (this.headYawV < 0 ? -1 : 1) / this.n.roundTo);
    this.headWas = headNow;
    const head: Pose = { p: [0, headNow[0], 0], q: turnOf(headNow[1], headNow[2]) };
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
      if (h.point) {
        // What it holds points to a place: the hand turns to it from where it is, in the body's frame.
        const to = less(typeof h.point === 'function' ? h.point() : h.point, this.state.walker.hands[name].p);
        const flat = Math.hypot(to[0], to[2]);
        const yaw = flat > 1e-6 ? h.yawDeg + wrap(headingOf(to[0], to[2]) - (w.rig.yawDeg + turnDeg) - h.yawDeg) : h.yawDeg;
        [h.yawDeg, h.yawV] = eased(h.yawDeg, h.yawV, yaw, h.pointSeconds, dt);
        [h.pitchDeg, h.pitchV] = eased(h.pitchDeg, h.pitchV, Math.atan2(to[1], flat) / RAD, h.pointSeconds, dt);
      } else {
        [h.yawDeg, h.yawV] = eased(h.yawDeg, h.yawV, this.headYaw / 2 + 3 * n.idleHeadDeg * h.drift[1](t), n.handSettleSeconds * 2, dt);
        [h.pitchDeg, h.pitchV] = eased(h.pitchDeg, h.pitchV, this.headPitch / 2 + 3 * n.idleHeadDeg * h.drift[2](t), n.handSettleSeconds * 2, dt);
      }
      hands[name] = { p: [this.round(h.p[0]), this.round(h.p[1]), this.round(h.p[2])], q: turnOf(this.round(h.yawDeg), this.round(h.pitchDeg)) };
    }
    // The two hands are never in step (`outOfStep`): alike by the rounding for a second tick, the other is carried a grain on.
    const stepped2 = outOfStep(this.handsWas, this.alikeWas, { main: hands.main.p, other: hands.other.p }, n.roundTo);
    hands.other.p = stepped2.other;
    this.alikeWas = stepped2.alike;
    this.handsWas = { main: [...hands.main.p], other: [...hands.other.p] };
    const inputs: TickInputs = { head, hands: { main: hands.main, other: hands.other }, grip: { main: this.hands.main.closed, other: this.hands.other.closed }, move, turnDeg };
    // The looks of the shots (./looks.ts): he is stepped with his own inputs and goes on from his own state. Where a
    // look lies on the tick, the take is stepped with his inputs and the look on them, from the take's own state,
    // and that is what the take keeps; once a look is over and the two states are alike again there is one state.
    const laid = this.looks.lay(this.state, inputs);
    const stepped = stepState(this.world, this.state, inputs);
    let took = stepped;
    let was = this.state;
    if (this.real !== null || laid !== inputs) {
      was = this.shown;
      took = stepState(this.world, was, laid);
      this.real = laid === inputs && JSON.stringify(took.state) === JSON.stringify(stepped.state) ? null : took.state;
      this.looks.told(stepped.state.tick, stepped.events, took.events);
    }
    this.looks.after(stepped.state.tick, this.real === null);
    this.feetWas = this.state.walker.feet;
    this.watch?.(was, laid, took.state);
    this.state = stepped.state;
    this.inputs.push(laid);
    for (const event of took.events) this.events.push({ ...event, tick: this.state.tick });
    // As the walk's own playing keeps it (src/walk/play.ts): a state he passed through inside the tick counts as stood in.
    for (const e of took.events) if (e.kind === 'table' && e.event.kind === 'moved') this.stands(e.event.to);
    this.stands(took.state.walker.table.at);
    if (took.events.some((e) => e.kind === 'setBack')) this.setBacks += 1;
    this.each?.();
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

/**
 * The two hands are never in step (src/perform/checks.ts: they do not move alike, tick after tick). Where both lie
 * at rest by his sides they drift a grain of the inputs (`roundTo`) a tick, each its own way, and the rounding makes
 * the two moves alike for a tick now and then; at a second such tick in a row the other hand is carried one grain
 * on along its height, the way it was going (as his head is where the rounding freezes it: the lead's note n2630 of
 * Dec 4, 2026, point 2). `was`: the hands of the tick before, as its inputs had them; `alikeWas`: whether they moved
 * alike then. Gives the other hand's place for this tick, and whether the two move alike at it.
 */
export function outOfStep(was: { main: Vec3; other: Vec3 } | null, alikeWas: boolean, now: { main: Vec3; other: Vec3 }, roundTo: number): { other: Vec3; alike: boolean } {
  if (was === null) return { other: now.other, alike: false };
  const half = 0.5 / roundTo;
  const moved = (hand: 'main' | 'other', at: Vec3): Vec3 => [at[0] - was[hand][0], at[1] - was[hand][1], at[2] - was[hand][2]];
  const [main, other] = [moved('main', now.main), moved('other', now.other)];
  const alike = Math.hypot(main[0], main[1], main[2]) > half && Math.hypot(main[0] - other[0], main[1] - other[1], main[2] - other[2]) < half;
  if (!alike || !alikeWas) return { other: now.other, alike };
  const on = Math.round((now.other[1] + (other[1] < 0 ? -1 : 1) / roundTo) * roundTo) / roundTo + 0;
  return { other: [now.other[0], on, now.other[2]], alike: false };
}

/** How far a point is from a solid shape: 0 inside it, the gap beside it, the height above or below it. */
export function clearOf(shape: Shape, p: Vec3): number {
  const flat = Math.max(0, gapTo(shape, p[0], p[2]));
  const up = Math.max(0, p[1] - topOf(shape), bottomOf(shape) - p[1]);
  return Math.hypot(flat, up);
}
export { apart, plus, times };
