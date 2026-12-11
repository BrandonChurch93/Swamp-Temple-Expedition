// What the hands do with the machete and the lantern along the way past the round door, with the hands given
// as a headset's controllers give them (the deputy's note n4014 of Dec 11, 2026, 1:04 AM MT: "One node file,
// tests/hands/route-hands.test.ts, a case an act, the take played to the tick before each act, the hands given
// as controllers give them within the config's arm of the shoulder; the table must step as the take did").
//
// WHY. The whole take does these acts with the desktop's hands: a hand aimed along his look. A session of the
// headset emulator holds the tools taken and stowed at the dock (./page.test.mjs), the machete drawn and swung
// at one unit's vines (./disc-emulator.test.mjs), the disc fitted and the idol carried out
// (./route-emulator.test.mjs). No session holds the acts between: the rope of the log run, the roots, the light
// on the murals, the webs, the hits on the spider, the roots round the idol, the tools put away after a cut.
// This file holds them in node, with no page.
//
// HOW. The whole take is played once in node, as the file is read. Each act it does past the tick the disc is
// used, whose row of the table needs the blade or the light in a hand, is a case, in the take's own order (what
// a visitor meets first). A case starts from a state of the take a little before its act, and from there the
// take's hands are left: each hand is given a place and a turn at every tick, as a controller gives them. A hand
// is kept as where it is from its shoulder (src/hands/rig.ts, shoulderOf), and after every tick the state's own
// hand is measured from the state's own shoulder: never farther than the arm, hands.build.arm.upperArmM and the
// forearm of src/hands/skin.json. A hand never jumps: it is carried from where the take had it, slower than a
// swing, and with the blade in it the hands' own state must say that it does not swing while it is carried. Then:
//   a cut   The scenes read the hands a tick late, so at the tick before its act the take's own swing is still
//           to be read: the case starts at the take's last tick before the act at which its blade does not
//           swing. His feet stand and his head turns to the thing. The blade is put away where it rides; with
//           it riding the stick walks him up to the thing; it is drawn again. The blade is raised and brought
//           down across the thing, the hand turning about the shoulder. First slowly: the table must not step
//           (a blade that only comes near cuts nothing). Then at a swing's speed: the table must stand where
//           the take's stood after its cut.
//   a hit   The spider does not wait: the case starts some ticks before the take's hit, his feet and his head
//           go on as the take's did (its inputs for those ticks), and only the hands are given anew. No putting
//           away. The blade is raised, held up, and swung down and up at the spider about the tick the take hit
//           it; the hits of the table, its state and the fight's count must be the take's after its hit.
//   the light on the murals   the take never does this act (MEASURED: the hall's mark is never set in it), and
//           the row leaves the table where it stands; so the case starts where the take first stands in the
//           row's state and holds the hall's own mark (src/scenes/roots/system.ts, `lit`). The lantern is hung
//           where it rides, drawn again, and held up to the murals; where an arm does not reach them from where
//           the take stood, the stick walks him nearer first.
//   putting away after a cut   from the take's state after its last cut: each tool in a hand is carried to
//           where it rides and let go there; the table must have them riding, as the take has them later.
// NOT held here: the light on the spider (the take does not do it, and the scenes hand no shape for it); what a
// person's arm can do beyond its length (a lean, a step in the room); the page, the device and the drawing
// (the three files named above). The session that gives the hands is this file's own; nothing under src is changed for it.
import { describe, expect, it } from 'vitest';
import { turnOf } from '../../src/capture/hand-rest.ts';
import { spiderShapes } from '../../src/creatures/reach.ts';
import { SPIDER } from '../../src/creatures/spider/rig.ts';
import { buildOf as handsBuild, type HandName } from '../../src/hands/numbers.ts';
import { shoulderOf } from '../../src/hands/rig.ts';
import { handsOf } from '../../src/hands/shapes.ts';
import skin from '../../src/hands/skin.json';
import { ROOT, inRig } from '../../src/hands/testing.ts';
import { MAIN_HAND_SIDE, OTHER_HAND_SIDE } from '../../src/capture/hand-side.ts';
import { buildOf as performBuild } from '../../src/perform/numbers.ts';
import { worldOf } from '../../src/perform/perform-node.ts';
import { perform } from '../../src/perform/take.ts';
import { reachAt } from '../../src/scenes/reach.ts';
import { UNIT as ROOTS } from '../../src/scenes/roots/system.ts';
import type { Pose, Shape, TickInputs, Vec3, WorldState } from '../../src/walk/contract.ts';
import { bottomOf, gapTo, headingOf, topOf, turned, turnedBy } from '../../src/walk/geometry.ts';
import { stepState, stillInputs } from '../../src/walk/state.ts';
import type { ActRow } from '../../src/walk/types.ts';

const world = worldOf(ROOT);
const config = world.sources.config;
const build = handsBuild(world);
const HANDS: readonly HandName[] = ['main', 'other'];
const sideOf = (hand: HandName) => (hand === 'main' ? MAIN_HAND_SIDE : OTHER_HAND_SIDE);
const forearmM = (hand: HandName): number => Math.hypot(...((skin as unknown as { hands: Record<string, { arm: { elbow: number[] } }> }).hands[sideOf(hand)].arm.elbow));
/** The arm of a hand, from the shoulder to the wrist: the farthest a hand is given from its shoulder. */
const armM = (hand: HandName): number => build.arm.upperArmM + forearmM(hand);
/** From the hand to the blade's tip, as the hands lay the blade (src/hands/places.ts, bladeEnds). */
const BLADE_TIP_M = build.macheteGripM[2] / 2 + build.macheteBladeM[2];
const tickSeconds = world.tickSeconds;

// The file's own bounds and shares, no number of the world.
const SLOW = 0.4;           // a hand is carried so that the blade's tip moves at this share of a swing's speed, or slower
const FAST = 1.5;           // the hand moves at this many times a swing's speed in a swing
const NEAR = 0.9;           // the share of the arm a hand is held out to
const RAISED_DEG = 80;      // the blade's tilt up before a swing
const PAST_DEG = 25;        // how far past the thing a swing goes on
const WAIT_TICKS = 6;       // ticks the hands stand after a move, for the table to say what it saw
const WALK_TICKS = 600;     // the most the stick walks him toward a thing
const INSIDE_M = 0.05;      // how far inside a thing's top and bottom a hand aims
const RING = 400;           // the take's last ticks kept before each of its acts
const LEAD_TICKS = 150;     // ticks before the take's hit a case of a hit starts, for the hands to be brought in and the blade raised
const SWINGS = 6;           // the most swings, down and up by turns, at the spider
const FILE_MS = 600_000;

const apart = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const unit = (v: Vec3): Vec3 => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const less = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const plus = (a: Vec3, b: Vec3, times = 1): Vec3 => [a[0] + b[0] * times, a[1] + b[1] * times, a[2] + b[2] * times];
const angleOf = (a: Vec3, b: Vec3): number => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
const f3 = (p: readonly number[]): string => p.map((x) => x.toFixed(3)).join(', ');
/** From one direction to another along the shortest way, by a share. */
function between(a: Vec3, b: Vec3, t: number): Vec3 {
  const w = angleOf(a, b);
  if (w < 1e-6) return [...b];
  const [ka, kb] = [Math.sin((1 - t) * w) / Math.sin(w), Math.sin(t * w) / Math.sin(w)];
  return unit([a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb, a[2] * ka + b[2] * kb]);
}
/** A direction with the same heading on the plan and a tilt up from the flat, in degrees. */
function tilted(d: Vec3, deg: number): Vec3 {
  const flat = Math.hypot(d[0], d[2]) || 1;
  const a = (deg * Math.PI) / 180;
  return [(d[0] / flat) * Math.cos(a), Math.sin(a), (d[2] / flat) * Math.cos(a)];
}
const tiltOf = (d: Vec3): number => (Math.asin(Math.max(-1, Math.min(1, d[1]))) * 180) / Math.PI;

/** The point of a shape nearest a point, seen from above, at a height inside the shape nearest the point's. */
function nearestOf(shape: Shape, from: Vec3): Vec3 {
  const gap = gapTo(shape, from[0], from[2]);
  let best: [number, number] = [shape.centre[0], shape.centre[2]];
  if (gap > 0) {
    let least = Infinity;
    for (let deg = 0; deg < 360; deg += 1) {
      const [x, z] = turned(0, -gap, deg);
      const left = gapTo(shape, from[0] + x, from[2] + z);
      if (left < least) { least = left; best = [from[0] + x, from[2] + z]; }
    }
  }
  const [low, high] = [bottomOf(shape) + INSIDE_M, topOf(shape) - INSIDE_M];
  return [best[0], low > high ? (low + high) / 2 : Math.max(low, Math.min(high, from[1])), best[1]];
}

interface Kept { state: WorldState; inputs: TickInputs }
interface Step { tick: number; row: ActRow; before: WorldState; after: WorldState; headAfter: Pose; lead: Kept[] }

/** The whole take, played once: its inputs, its steps of the table on rows that need a tool in a hand with the ticks that lead to each, and where it first stood in each state. */
function theTake() {
  const rows = world.table.areas.flatMap((a) => a.acts);
  const steps: Step[] = [];
  const first: Record<string, Kept> = {};
  const stowed: Record<string, WorldState> = {};
  const inputsOf: TickInputs[] = [];
  let ring: Kept[] = [];
  let firstTick = -1;
  let usedAt = -1;
  let lit = false;
  const performed = perform(world, performBuild(world).wholeTake, config.seed, (was, inputs, state) => {
    const [a, b] = [was.walker.table, state.walker.table];
    if (firstTick < 0) firstTick = state.tick;
    inputsOf.push(inputs);
    if (usedAt < 0 && Object.values(b.tools).some((place) => String(place) === 'done')) usedAt = state.tick;
    if (first[b.at] === undefined) first[b.at] = { state, inputs };
    const hit = b.hits > a.hits || (a.hits > 0 && b.hits === 0 && a.at !== b.at && b.fight === a.fight);
    if (a.at !== b.at || hit) {
      const row = rows.find((r) => r.by === 'walker' && r.from === a.at && (r.to === b.at || (r as unknown as { toWhenDown?: string }).toWhenDown === b.at) && (r.needs?.inHand ?? []).length > 0);
      if (row) steps.push({ tick: state.tick, row, before: was, after: state, headAfter: inputs.head, lead: ring.slice() });
    }
    for (const id of [build.bladeThing, build.lightThing]) if (String(a.tools[id]) === 'hand' && String(b.tools[id]) === 'rides') stowed[id] = state;
    lit = lit || (state.slots[ROOTS] as { lit?: true } | undefined)?.lit === true;
    ring.push({ state, inputs });
    if (ring.length > RING) ring = ring.slice(ring.length - RING);
  });
  /** The inputs the take gave for a tick: those that made the state of that tick. */
  const inputsAt = (tick: number): TickInputs | undefined => inputsOf[tick - firstTick];
  return { rows, steps, first, stowed, usedAt, lit, inputsAt, ends: performed.played.state.walker.table.at, ticks: performed.played.ticks };
}

const taken = theTake();
const withTool = (row: ActRow): string | null => (row.needs?.inHand ?? []).find((id) => id === build.bladeThing || id === build.lightThing) ?? null;
/** The take's acts with the blade or the light in a hand, past the tick the disc is used, in its order. */
const acts = taken.steps.filter((s) => s.tick > taken.usedAt && taken.usedAt >= 0 && withTool(s.row) !== null);
/** The rows of the table that leave it where it stands and need the light, for which a scene hands a shape where the take first stands in their state. */
const lights = taken.rows.filter((r) => r.by === 'walker' && r.from === r.to && withTool(r) === build.lightThing && taken.first[r.from] !== undefined
  && reachAt(world, taken.first[r.from].state).some((x) => x.verb === r.verb && x.thing === r.thing));
const swingsAt = (state: WorldState): boolean => handsOf(state).blade?.swings === true;

/**
 * A walker whose hands are given as controllers give them: the state, stepped a tick at a time. A hand is kept
 * as where it is from its shoulder and the direction it is turned to, both along the world's axes; at each tick
 * it is given in the rig's frame, as a controller is. After each tick the state's own hand is measured from the
 * state's own shoulder.
 */
class Session {
  state: WorldState;
  head: Pose;
  /** The take's inputs for a tick, where his feet and his head go on as the take's did; null where his feet stand. */
  readonly feet: ((tick: number) => TickInputs | undefined) | null;
  readonly hands: Record<HandName, { o: Vec3; d: Vec3; closed: boolean; bound: boolean }>;
  /** The farthest a hand stood from its shoulder once within the arm, and the fastest the blade's tip went while a hand was carried. */
  farthestM = 0;
  carriedMps = 0;
  ticks = 0;

  constructor(from: Kept, feet: ((tick: number) => TickInputs | undefined) | null = null) {
    this.state = from.state;
    this.head = from.inputs.head;
    this.feet = feet;
    const at = (h: HandName) => ({ o: less(this.state.walker.hands[h].p as Vec3, this.shoulder(h)), d: turnedBy([0, 0, -1], this.state.walker.hands[h].q), closed: this.state.walker.grip[h], bound: false });
    this.hands = { main: at('main'), other: at('other') };
  }

  get slot() { return handsOf(this.state); }
  get table() { return this.state.walker.table; }
  shoulder(hand: HandName): Vec3 { return shoulderOf(world, this.slot, hand); }
  place(id: string): string { return String(this.table.tools[id]); }
  holder(id: string): HandName | undefined { return HANDS.find((h) => this.slot.hands[h].holds === id); }

  /** One tick: his feet stand (or the stick is pushed forward, or they go on as the take's), each hand where it was last given. */
  step(forward = 0): void {
    const rig = this.state.walker.rig;
    const pose = (h: HandName): Pose => {
      const d = this.hands[h].d;
      const flat = Math.hypot(d[0], d[2]);
      return { p: inRig(this.state, plus(this.shoulder(h), this.hands[h].o)).p, q: turnOf((flat < 1e-9 ? 0 : headingOf(d[0], d[2])) - rig.yawDeg, tiltOf(d)) };
    };
    const takes = this.feet?.(this.state.tick + 1);
    const mine = { hands: { main: pose('main'), other: pose('other') }, grip: { main: this.hands.main.closed, other: this.hands.other.closed } };
    const inputs: TickInputs = takes ? { ...takes, ...mine } : { ...stillInputs(world), head: this.head, ...mine, move: { forward, right: 0, run: false } };
    this.state = stepState(world, this.state, inputs).state;
    this.ticks += 1;
    for (const h of HANDS) {
      if (!this.hands[h].bound) continue;
      const far = apart(this.state.walker.hands[h].p, this.shoulder(h));
      expect(far, `the ${h} hand of the state at tick ${this.state.tick}, from its shoulder (the arm: ${armM(h).toFixed(3)} m)`).toBeLessThanOrEqual(armM(h));
      this.farthestM = Math.max(this.farthestM, far);
    }
  }
  wait(ticks = WAIT_TICKS): void { for (let i = 0; i < ticks; i += 1) this.step(); }

  /** His head turned to a point of the world: his body, and his shoulders with it. His hands stay where they are in the world. */
  face(to: Vec3): void {
    const feet = this.state.walker.feet;
    const were = HANDS.map((h) => plus(this.shoulder(h), this.hands[h].o));
    this.head = { p: this.head.p, q: turnOf(headingOf(to[0] - feet[0], to[2] - feet[2]) - this.state.walker.rig.yawDeg, 0) };
    this.step();
    for (const [i, h] of HANDS.entries()) this.hands[h].o = this.from(h, were[i]);
  }

  /** A hand given a place from its shoulder and a turn: no farther out than the arm. */
  put(hand: HandName, o: Vec3, d: Vec3 = this.hands[hand].d): void {
    if (this.hands[hand].bound) expect(Math.hypot(...o), `the ${hand} hand given ${f3(o)} from its shoulder at tick ${this.state.tick} (the arm: ${armM(hand).toFixed(3)} m)`).toBeLessThanOrEqual(armM(hand));
    this.hands[hand].o = [...o];
    this.hands[hand].d = [...d];
  }
  /** Where a point of the world is from a hand's shoulder. */
  from(hand: HandName, p: Vec3): Vec3 { return less(p, this.shoulder(hand)); }

  /** A hand carried to a place from its shoulder and a turn, slower than a swing; `still` asks that the hands' state say the blade does not swing on the way. */
  carry(hand: HandName, to: Vec3, d: Vec3 = this.hands[hand].d, still = true, seen: (() => boolean) | null = null): boolean {
    const was = { o: [...this.hands[hand].o] as Vec3, d: [...this.hands[hand].d] as Vec3 };
    const way = apart(was.o, to) + BLADE_TIP_M * angleOf(was.d, d);
    const n = Math.max(1, Math.ceil(way / (SLOW * build.swingMinSpeedMps * tickSeconds)));
    for (let i = 1; i <= n; i += 1) {
      this.put(hand, plus(was.o, less(to, was.o), i / n), between(was.d, d, i / n));
      this.step();
      const blade = this.slot.blade;
      if (blade && blade.hand === hand) {
        this.carriedMps = Math.max(this.carriedMps, blade.speedMps);
        if (still) expect(blade.swings, `the blade carried in the ${hand} hand swings at tick ${this.state.tick} (${blade.speedMps.toFixed(2)} m/s)`).toBe(false);
      }
      if (seen?.()) return true;
    }
    return false;
  }

  /** Both hands brought within the arm of their shoulders, from where the take's hands stand; from there on they are held to the arm. */
  gather(still = true): void {
    for (const hand of HANDS) {
      const far = Math.hypot(...this.hands[hand].o);
      if (far > NEAR * armM(hand)) this.carry(hand, plus([0, 0, 0], this.hands[hand].o, (NEAR * armM(hand)) / far), this.hands[hand].d, still);
      this.hands[hand].bound = true;
    }
  }

  /** A hand closed or opened where it is, and a tick more for the table to have it. */
  grip(hand: HandName, closed: boolean): void {
    this.hands[hand].closed = closed;
    this.step();
    this.step();
  }

  /** A tool put away where it rides by the hand that holds it, and drawn again from there by the same hand. */
  stow(id: string): HandName {
    const hand = this.holder(id);
    expect(hand, `a hand that holds the ${id} at tick ${this.state.tick}`).toBeDefined();
    const h = hand as HandName;
    this.carry(h, this.from(h, this.slot.rides[id]), tilted(this.hands[h].d, 0));
    if (!this.hands[h].closed) this.grip(h, true);
    this.grip(h, false);
    expect(this.place(id), `the ${id} let go where it rides, at tick ${this.state.tick}`).toBe('rides');
    expect(this.slot.hands[h].holds, `what the ${h} hand holds after it`).toBeNull();
    return h;
  }
  draw(id: string, hand: HandName): void {
    this.carry(hand, this.from(hand, this.slot.rides[id]));
    this.grip(hand, true);
    expect(this.place(id), `the ${id} drawn from where it rides, at tick ${this.state.tick}`).toBe('hand');
    expect(this.slot.hands[hand].holds, `what the ${hand} hand holds after it`).toBe(id);
  }

  /** The stick pushed forward, his head to the thing, until a shoulder is no farther from it on the plan than asked, or his feet stop. */
  walkTo(shape: () => Shape, hand: HandName, untilM: number): number {
    const gap = (): number => gapTo(shape(), this.shoulder(hand)[0], this.shoulder(hand)[2]);
    let walked = 0;
    while (gap() > untilM && walked < WALK_TICKS) {
      const feet = [...this.state.walker.feet];
      this.face(nearestOf(shape(), this.state.walker.head.p as Vec3));
      this.step(1);
      walked += 2;
      if (apart(this.state.walker.feet, feet) === 0 && walked > 4) break;
    }
    if (walked > 0) this.wait(2);
    return walked;
  }

  /** How far out, and along which directions, the blade is raised over a point and brought down across it, the hand turning about its shoulder. */
  over(hand: HandName, to: Vec3): Arc {
    const o = this.from(hand, to);
    const d = unit(o);
    const r = Math.max(0.25 * armM(hand), Math.min(NEAR * armM(hand), Math.hypot(...o) - BLADE_TIP_M / 2));
    return { r, up: tilted(d, RAISED_DEG), down: tilted(d, Math.max(-RAISED_DEG, tiltOf(d) - PAST_DEG)) };
  }
  /** The blade carried up to the top of an arc. */
  raise(hand: HandName, arc: Arc, still = true, seen: (() => boolean) | null = null): boolean { return this.carry(hand, plus([0, 0, 0], arc.up, arc.r), arc.up, still, seen); }
  /** The blade brought along an arc at a swing's speed, down or back up; `seen` is asked after every tick and ends it. */
  swing(hand: HandName, arc: Arc, seen: () => boolean, back = false): boolean {
    const [a, b] = back ? [arc.down, arc.up] : [arc.up, arc.down];
    const n = Math.max(2, Math.ceil((angleOf(a, b) * arc.r) / (FAST * build.swingMinSpeedMps * tickSeconds)));
    for (let i = 1; i <= n; i += 1) {
      const d = between(a, b, i / n);
      this.put(hand, plus([0, 0, 0], d, arc.r), d);
      this.step();
      if (seen()) return true;
    }
    return false;
  }
}
interface Arc { r: number; up: Vec3; down: Vec3 }

/** The shape the tool of a row must meet, nearest the walker: a scene's, or the spider's body. */
function thingOf(state: WorldState, row: ActRow): Shape {
  const feet = state.walker.feet;
  const scenes = reachAt(world, state).filter((x) => x.verb === row.verb && x.thing === row.thing).map((x) => x.shape);
  if (scenes.length > 0) return scenes.sort((a, b) => gapTo(a, feet[0], feet[2]) - gapTo(b, feet[0], feet[2]))[0];
  const body = spiderShapes(state.slots[SPIDER] as Parameters<typeof spiderShapes>[0], state.tick, world).find((x) => x.verb === row.verb && x.thing === row.thing);
  expect(body, `a shape for \`${row.verb} ${row.thing}\` at tick ${state.tick}, of the scenes or of the spider`).toBeDefined();
  const b = body as unknown as { centre: Vec3; radiusM: number };
  return { kind: 'round', centre: b.centre, radiusM: b.radiusM, heightM: 2 * b.radiusM };
}
const ofScenes = (state: WorldState, row: ActRow): boolean => reachAt(world, state).some((x) => x.verb === row.verb && x.thing === row.thing);

describe('the hands given as controllers give them, along the way past the round door', () => {
  it('finds the take\'s acts with the blade or the light past the disc, and the turn this file gives a hand is the one the hands read', () => {
    expect(taken.usedAt, 'the tick the take uses the disc').toBeGreaterThan(0);
    expect(acts.length, 'the take\'s acts with the blade or the light in a hand, past the disc').toBeGreaterThan(0);
    expect(acts.some((a) => withTool(a.row) === build.bladeThing && ofScenes(a.before, a.row)), 'a cut of a scene among them').toBe(true);
    expect(acts.some((a) => !ofScenes(a.before, a.row)), 'a hit on the spider among them').toBe(true);
    expect(lights.length, 'a row that needs the light, with a shape of a scene').toBeGreaterThan(0);
    // The turn of a hand: a heading and a tilt give the direction the blade is laid along.
    for (const d of [tilted([0.3, 0, -1], 35), tilted([-1, 0, 0.2], -50), tilted([0, 0, 1], RAISED_DEG)]) {
      expect(apart(turnedBy([0, 0, -1], turnOf(headingOf(d[0], d[2]), tiltOf(d))), d), `the direction ${f3(d)} as a turn`).toBeLessThan(1e-9);
    }
    console.log(`the hands along the way: the take (${taken.ticks} ticks, ends ${taken.ends}) uses the disc at tick ${taken.usedAt}; past it ${acts.length} acts with the blade or the light: ${acts.map((a) => `${a.row.id}@${a.tick}`).join(', ')}; rows of the light that leave the table where it stands, with a scene's shape: ${lights.map((r) => r.id).join(', ')}; the take lit the murals: ${taken.lit}; the arm ${armM('main').toFixed(3)} m, the blade's tip ${BLADE_TIP_M.toFixed(3)} m from the hand`);
  });

  for (const [n, act] of acts.entries()) {
    const row = act.row;
    const tool = withTool(row) as string;
    if (ofScenes(act.before, row)) {
      // A cut of a scene. The scenes read the hands a tick late, so the take's own swing is still to be read at
      // the tick before its act: the case starts at the take's last tick before the act at which its blade does
      // not swing, and from there the take's hands are left.
      it(`act ${n + 1} of ${acts.length}, the take's tick ${act.tick}: \`${row.verb} ${row.thing}\` with the ${tool} (${row.from}): put away, drawn, brought down slowly (no step), then swung, and the table stands where the take's stood`, () => {
        const start = [...act.lead].reverse().find((k) => k.state.tick < act.tick && !swingsAt(k.state) && k.state.walker.table.at === row.from);
        expect(start, `a tick of the take in ${row.from}, within ${RING} before its act, at which its blade does not swing`).toBeDefined();
        const s = new Session(start as Kept);
        const stepped = (): boolean => s.table.at !== row.from;
        const thing = (): Shape => thingOf(s.state, row);
        s.face(nearestOf(thing(), s.state.walker.head.p as Vec3));
        s.wait();
        expect(s.table.at, 'the table with the take\'s hands left where they were, before anything is done').toBe(row.from);
        s.gather();
        let hand = s.holder(tool) as HandName;
        expect(hand, `a hand that holds the ${tool}`).toBeDefined();
        const stoodM = gapTo(thing(), s.shoulder(hand)[0], s.shoulder(hand)[2]);
        hand = s.stow(tool);
        // With the tool riding, the stick walks him so near that his hand comes to the thing.
        const walked = s.walkTo(thing, hand, NEAR * armM(hand));
        expect(s.table.at, 'the table after the tool is put away and he has walked up to the thing').toBe(row.from);
        s.draw(tool, hand);
        expect(s.table.at, 'the table after the tool is put away and drawn').toBe(row.from);
        const to = nearestOf(thing(), s.shoulder(hand));
        const gapM = apart(to, s.shoulder(hand));
        const arc = s.over(hand, to);
        // The broken copy: the same way down, carried. A blade that only comes near cuts nothing.
        s.raise(hand, arc);
        s.carry(hand, plus([0, 0, 0], arc.down, arc.r), arc.down);
        s.wait();
        expect(stepped(), `the table after the blade is brought down slowly (${s.table.at})`).toBe(false);
        s.raise(hand, arc);
        s.wait();
        expect(stepped(), `the table after the blade is raised again (${s.table.at})`).toBe(false);
        const before = s.ticks;
        let done = s.swing(hand, arc, stepped);
        const fastest = s.slot.blade?.speedMps ?? 0;
        for (let i = 0; i < WAIT_TICKS && !done; i += 1) { s.step(); done = stepped(); }
        console.log(`the hands along the way: act ${n + 1} \`${row.verb} ${row.thing}\` (take's tick ${act.tick}): ${done ? `stepped ${s.ticks - before} ticks into the swing` : 'NOT STEPPED'}, at tick ${s.state.tick}; started ${act.tick - (start as Kept).state.tick} ticks before the take's act, ${s.ticks} ticks played; the table ${row.from} -> ${s.table.at} (the take: ${act.after.walker.table.at}); the ${hand} shoulder ${stoodM.toFixed(3)} m from the thing on the plan, ${walked} ticks of the stick, then ${gapM.toFixed(3)} m from its nearest point; the hand held out ${arc.r.toFixed(3)} m, the farthest a hand stood ${s.farthestM.toFixed(3)} m of ${armM(hand).toFixed(3)} m; the blade's tip ${fastest.toFixed(2)} m/s in the swing, ${s.carriedMps.toFixed(2)} m/s at most while carried`);
        expect(done, `\`${row.verb} ${row.thing}\` stepped the table (the shoulder ${gapM.toFixed(3)} m from the thing, the hand held out ${arc.r.toFixed(3)} m, the blade's tip ${BLADE_TIP_M.toFixed(3)} m from the hand)`).toBe(true);
        expect(s.table.at, 'the table after the act, against the take\'s').toBe(act.after.walker.table.at);
        expect(s.table.hits, 'the hits after the act, against the take\'s').toBe(act.after.walker.table.hits);
        expect(s.place(tool), `the ${tool} after the act`).toBe('hand');
      }, FILE_MS);
    } else {
      // A hit on the spider, which does not wait: his feet and his head go on as the take's did, from some ticks
      // before its hit (and after its hit before), and only his hands are given anew. No putting away. The blade
      // is raised, held, and swung down and up at the spider about the tick the take hit it.
      it(`act ${n + 1} of ${acts.length}, the take's tick ${act.tick}: \`${row.verb} ${row.thing}\` with the ${tool} (${row.from}): his feet as the take's, the blade raised and swung, and the hits stand where the take's stood`, () => {
        const after = n > 0 ? acts[n - 1].tick : -1;
        const lead = act.lead.filter((k) => k.state.tick > after && !swingsAt(k.state) && k.state.walker.table.hits === act.before.walker.table.hits && k.state.walker.table.fight === act.before.walker.table.fight);
        const start = [...lead].reverse().find((k) => k.state.tick <= act.tick - LEAD_TICKS) ?? lead[0];
        expect(start, `a tick of the take within ${RING} before its hit, past the hit before, at which its blade does not swing`).toBeDefined();
        const s = new Session(start as Kept, taken.inputsAt);
        const hits = s.table.hits;
        const stepped = (): boolean => s.table.hits !== hits || s.table.fight !== act.before.walker.table.fight;
        const hand = s.holder(tool) as HandName;
        expect(hand, `a hand that holds the ${tool}`).toBeDefined();
        const body = (): Vec3 => thingOf(s.state, row).centre as Vec3;
        let phase = 'while the hands were brought in';
        s.gather(false);
        let arc = s.over(hand, body());
        let done = stepped();
        if (!done) { phase = 'while the blade was raised'; done = s.raise(hand, arc, false, stepped); }
        const reach = Math.max(2, Math.ceil((angleOf(arc.up, arc.down) * arc.r) / (FAST * build.swingMinSpeedMps * tickSeconds)));
        if (!done) { phase = 'while the blade was held up'; while (!done && s.state.tick < act.tick - Math.ceil(reach / 2) - 1) { s.step(); done = stepped(); } }
        const gapM = apart(body(), s.shoulder(hand));
        let swings = 0;
        const before = s.ticks;
        while (!done && swings < SWINGS) {
          phase = `in swing ${swings + 1}`;
          if (swings % 2 === 0) arc = { ...s.over(hand, body()), up: arc.up };
          done = s.swing(hand, arc, stepped, swings % 2 === 1);
          swings += 1;
        }
        console.log(`the hands along the way: act ${n + 1} \`${row.verb} ${row.thing}\` (take's tick ${act.tick}): ${done ? `stepped ${phase}${swings > 0 ? `, ${s.ticks - before} ticks into the swings` : ''}` : 'NOT STEPPED'}, at tick ${s.state.tick} (${s.state.tick - act.tick} from the take's); started ${act.tick - (start as Kept).state.tick} ticks before the take's hit; the table ${s.table.at} (the take: ${act.after.walker.table.at}), hits ${hits} -> ${s.table.hits} (the take: ${act.after.walker.table.hits}), fight ${s.table.fight} (the take: ${act.after.walker.table.fight}); the ${hand} shoulder ${gapM.toFixed(3)} m from the middle of its body before the swings; the hand held out ${arc.r.toFixed(3)} m, the farthest a hand stood ${s.farthestM.toFixed(3)} m of ${armM(hand).toFixed(3)} m`);
        expect(done, `\`${row.verb} ${row.thing}\` counted (the shoulder ${gapM.toFixed(3)} m from the middle of its body, ${swings} swings)`).toBe(true);
        expect(s.table.fight, 'the fight, which starts anew where the spider has him').toBe(act.after.walker.table.fight);
        expect(s.table.hits, 'the hits after the act, against the take\'s').toBe(act.after.walker.table.hits);
        expect(s.table.at, 'the table after the act, against the take\'s').toBe(act.after.walker.table.at);
        expect(s.place(tool), `the ${tool} after the act`).toBe('hand');
      }, FILE_MS);
    }
  }

  for (const row of lights) {
    const tool = withTool(row) as string;
    it(`\`${row.verb} ${row.thing}\` with the ${tool} (${row.from}), which the take does not do: hung where it rides, drawn, held up to the thing, and the hall has its mark`, () => {
      const s = new Session(taken.first[row.from]);
      const mark = (): boolean => (s.state.slots[ROOTS] as { lit?: true }).lit === true;
      const thing = (): Shape => thingOf(s.state, row);
      expect(mark(), 'the hall\'s mark where the take first stands in the state').toBe(false);
      s.face(nearestOf(thing(), s.state.walker.head.p as Vec3));
      s.gather(false);
      const hand = s.stow(tool);
      s.draw(tool, hand);
      const radiusM = Math.max(build.lanternBodyM[0], build.lanternBodyM[2]) / 2;
      const gapOf = (): number => gapTo(thing(), s.shoulder(hand)[0], s.shoulder(hand)[2]);
      const stoodM = gapOf();
      // Where an arm does not bring the lantern to the thing from here, the stick walks him nearer, his head to it.
      const walked = s.walkTo(thing, hand, 0.8 * NEAR * armM(hand) + radiusM);
      expect(mark(), 'the hall\'s mark before the lantern is held up to the thing').toBe(false);
      const sh = s.shoulder(hand);
      const to = nearestOf(thing(), sh);
      const flat = unit([to[0] - sh[0], 0, to[2] - sh[2]]);
      const upM = Math.max(0, s.state.walker.head.p[1] - build.lanternUpBelowEyesM + INSIDE_M - sh[1]);
      const outM = Math.min(Math.sqrt(Math.max(0, (NEAR * armM(hand)) ** 2 - upM ** 2)), Math.hypot(to[0] - sh[0], to[2] - sh[2]));
      s.carry(hand, [flat[0] * outM, upM, flat[2] * outM], flat);
      s.wait();
      console.log(`the hands along the way: \`${row.verb} ${row.thing}\`: the hall's mark ${mark()} at tick ${s.state.tick}, ${s.ticks} ticks from where the take first stood in ${row.from}; the ${hand} shoulder ${stoodM.toFixed(3)} m from the thing on the plan there, ${gapOf().toFixed(3)} m after ${walked} ticks of the stick; the hand held out ${outM.toFixed(3)} m and ${upM.toFixed(3)} m above its shoulder, the lantern up: ${s.slot.light?.up}; the farthest a hand stood ${s.farthestM.toFixed(3)} m of ${armM(hand).toFixed(3)} m`);
      expect(s.slot.light?.up, 'the lantern held up').toBe(true);
      expect(mark(), `\`${row.verb} ${row.thing}\`: the hall's mark after the lantern is held up to the thing`).toBe(true);
      expect(s.table.at, 'the table, which the row leaves where it stands').toBe(row.to);
      expect(s.place(tool), `the ${tool} after it`).toBe('hand');
    }, FILE_MS);
  }

  it('puts the tools away after the last cut: each one in a hand is carried to where it rides and let go there, and the table has them riding as the take has them later', () => {
    const cuts = acts.filter((a) => ofScenes(a.before, a.row));
    const last = cuts[cuts.length - 1];
    const s = new Session({ state: last.after, inputs: { ...stillInputs(world), head: last.headAfter } });
    s.gather(false);
    const held = [build.bladeThing, build.lightThing].filter((id) => s.place(id) === 'hand');
    expect(held.length, 'tools in a hand after the take\'s last cut').toBeGreaterThan(0);
    for (const id of held) {
      expect(taken.stowed[id], `the take puts the ${id} away at some tick`).toBeDefined();
      expect(taken.stowed[id].tick, `the tick the take last puts the ${id} away, against its last cut`).toBeGreaterThan(last.tick);
      s.stow(id);
    }
    s.wait();
    for (const id of held) expect(s.place(id), `the ${id} after it is put away`).toBe(String(taken.stowed[id].walker.table.tools[id]));
    expect(s.table.at, 'the table after the tools are put away').toBe(last.after.walker.table.at);
    console.log(`the hands along the way: after \`${last.row.verb} ${last.row.thing}\` (take's tick ${last.tick}): put away ${held.join(', ')} in ${s.ticks} ticks; the farthest a hand stood ${s.farthestM.toFixed(3)} m of ${armM('main').toFixed(3)} m; the take puts them away at ticks ${held.map((id) => taken.stowed[id].tick).join(', ')}`);
  }, FILE_MS);
});

// Added by the deputy's note n4049, point 2: the taking of the stone disc, which no case held with the hands
// given as controllers give them. The take takes it by its own hands; here the hands are a visitor's.
import { gapToThing, gripPoint, sizeOf } from '../../src/hands/places.ts';

const BEND_STEP_M = 0.01;   // how far his head is lowered in a tick as he bends
const BEND_LEAST_M = 0.6;   // the lowest his eyes are brought over the floor he stands on: a visitor on his knees
const DISC_WALK = 0.25;     // the share of the arm his shoulder is walked to from the disc, on the plan
const IN_REACH = 0.5;       // the share of the hands' reach a hand is brought to from the disc

describe('the hands given as controllers give them, at the stone disc in the crossing\'s shallows', () => {
  it('lifts the disc out of the shallows: the tools put away, he wades to it and bends, one hand closed on it takes nothing, both closed on it within the arm take it, and the table has it in his hands as the take has it there', () => {
    const disc = Object.entries(config.hands.items).find(([, item]) => (item as { hand?: string }).hand === 'both')?.[0] as string;
    const tool = world.table.tools.find((t) => t.id === disc);
    const row = taken.rows.find((r) => r.by === 'walker' && (r as unknown as { gives?: string }).gives === disc);
    expect(tool, 'a thing the config gives to both hands, in the table').toBeDefined();
    expect(row, 'the row of the table that gives it').toBeDefined();
    const [thing, take] = [tool as NonNullable<typeof tool>, row as ActRow];
    const from = taken.first[take.from];
    // The take itself carries it: the first state it enters with the disc in its hands.
    const after = Object.values(taken.first).filter((k) => String(k.state.walker.table.tools[disc]) === 'hand').sort((a, b) => a.state.tick - b.state.tick)[0];
    expect(from, `the take's first tick in ${take.from}`).toBeDefined();
    expect(after, 'a state the take enters with the disc in its hands').toBeDefined();
    expect(after.state.tick, 'the tick of that state, against the take\'s first tick where the disc lies').toBeGreaterThan(from.state.tick);
    const s = new Session(from);
    expect(s.place(disc), 'the disc where the session starts').toBe('found');
    const pose = (): Pose => s.slot.things[disc].pose as Pose;
    const grip = (): Vec3 => gripPoint(world, thing, pose());
    const gap = (h: HandName): number => gapToThing(world, thing, pose(), s.state.walker.hands[h].p as Vec3);
    // The tools are put away: the disc wants both hands, and both empty.
    s.gather();
    const put = [build.bladeThing, build.lightThing].filter((id) => s.place(id) === 'hand');
    for (const id of put) s.stow(id);
    for (const h of HANDS) expect(s.slot.hands[h].holds, `what the ${h} hand holds before the disc`).toBeNull();
    // He wades to it.
    const size = sizeOf(world, thing);
    const round = (): Shape => ({ kind: 'round', centre: pose().p as Vec3, radiusM: Math.max(size[0], size[2]) / 2, heightM: size[1] }) as unknown as Shape;
    const stoodM = Math.max(...HANDS.map((h) => apart(s.shoulder(h), grip())));
    const walked = s.walkTo(round, 'main', DISC_WALK * armM('main'));
    s.face(grip());
    s.wait();
    expect(s.table.at, 'the table after he has waded to the disc').toBe(take.from);
    expect(s.place(disc), 'the disc after he has waded to it').toBe('found');
    // He bends: his head comes down until both shoulders are within the arm and half a reach of it, and no lower than a man on his knees.
    const feetY = (): number => s.state.walker.feet[1];
    const standsM = s.state.walker.head.p[1] - feetY();
    const near = (h: HandName): boolean => apart(s.shoulder(h), grip()) <= NEAR * armM(h) + IN_REACH * build.reachM;
    let bent = 0;
    while (!HANDS.every(near) && s.state.walker.head.p[1] - feetY() - BEND_STEP_M >= BEND_LEAST_M) {
      s.head = { p: [s.head.p[0], s.head.p[1] - BEND_STEP_M, s.head.p[2]], q: s.head.q };
      s.step();
      bent += 1;
    }
    const bentM = s.state.walker.head.p[1] - feetY();
    for (const h of HANDS) expect(near(h), `the ${h} shoulder ${apart(s.shoulder(h), grip()).toFixed(3)} m from the disc with his eyes ${bentM.toFixed(3)} m over the floor (the arm ${armM(h).toFixed(3)} m, the reach ${build.reachM} m)`).toBe(true);
    // Each hand is carried toward the disc, no farther out than the arm.
    for (const h of HANDS) {
      const o = s.from(h, grip());
      const far = Math.hypot(...o);
      s.carry(h, far > NEAR * armM(h) ? plus([0, 0, 0], o, (NEAR * armM(h)) / far) : o);
    }
    s.wait();
    for (const h of HANDS) expect(gap(h), `the ${h} hand from the disc (the reach ${build.reachM} m)`).toBeLessThanOrEqual(build.reachM);
    const gaps = HANDS.map((h) => gap(h));
    // The broken copy: one hand closed on it takes nothing.
    s.grip('main', true);
    expect(s.place(disc), 'the disc with one hand closed on it').toBe('found');
    expect(s.table.at, 'the table with one hand closed on it').toBe(take.from);
    s.grip('other', true);
    expect(s.place(disc), 'the disc with both hands closed on it').toBe('hand');
    for (const h of HANDS) expect(s.slot.hands[h].holds, `what the ${h} hand holds`).toBe(disc);
    expect(s.table.at, 'the table with the disc in his hands, where its row leads').toBe(take.to);
    for (const id of Object.keys(s.table.tools)) expect(s.place(id), `the ${id} in the table, against the take with the disc in its hands (its tick ${after.state.tick})`).toBe(String(after.state.walker.table.tools[id]));
    // He stands up with it: it stays in his hands.
    while (s.state.walker.head.p[1] - feetY() + BEND_STEP_M <= standsM) {
      s.head = { p: [s.head.p[0], s.head.p[1] + BEND_STEP_M, s.head.p[2]], q: s.head.q };
      s.step();
    }
    s.wait();
    expect(s.place(disc), 'the disc after he has stood up').toBe('hand');
    console.log(`the hands at the disc: \`${take.verb} ${take.thing ?? ''}\` (${take.from}, the take's first tick there ${from.state.tick}): put away ${put.join(', ') || 'nothing'}; a shoulder stood ${stoodM.toFixed(3)} m from the disc, walked ${walked} ticks; his eyes from ${standsM.toFixed(3)} m down to ${bentM.toFixed(3)} m over the floor in ${bent} ticks; the hands ${gaps.map((g) => g.toFixed(3)).join(' and ')} m from it when it was taken (the reach ${build.reachM} m); the farthest a hand stood ${s.farthestM.toFixed(3)} m of ${armM('main').toFixed(3)} m; ${s.ticks} ticks.`);
  }, FILE_MS);
});
