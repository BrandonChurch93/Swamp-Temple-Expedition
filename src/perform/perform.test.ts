// The tests of the performer (kit/08-BUILD-ORDER.md, Phase 2, step 6; kit/03-METHOD.md, The performer).
// The landing take: the same seed gives the same take, byte for byte; the list, played again by the walk's own
// play of it, gives the same take; the performer goes through the walk's own code (the table says what he took);
// and the checks that need no eyes hold at every tick. Each check is shown to fail on a broken copy.
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Shape, System, TickInputs, Vec3 } from '../walk/contract.ts';
import { playList, takeOf, TAKE_FORMAT } from '../walk/play.ts';
import { facing, quatOfYaw, topOf, yawOf } from '../walk/geometry.ts';
import { makeWorld, presetPlace } from '../walk/state.ts';
import { flatFloor } from '../walk/testworld.ts';
import { START_PRESET } from '../capture/presets.ts';
import { outOfStep, Performer } from './performer.ts';
import { floorUnder, OPEN_M, opensTo, openTurn, ridesIn, thingsToSee, type Thing } from './route.ts';
import { motionOf, motionWatch, reachFaults, type Played } from './checks.ts';
import { viewOf } from './view.ts';
import { configPaths } from './config-paths.ts';
import { buildOf } from './numbers.ts';
import { worldOf } from './perform-node.ts';
import { perform, type Performed } from './take.ts';

const world = worldOf(resolve(import.meta.dirname, '..', '..'));
const n = buildOf(world);
let run: Performed;
let faults: string[];
/**
 * No limit by the clock on the wall for a play of the take (the lead's note of Dec 3, 2026, 11:18 AM MT: a red by time
 * alone is no finding): a play is one call that returns, and what ends one that goes wrong is its own count of ticks.
 */
const NO_CLOCK = 0;
let asPlayed: Played;

beforeAll(() => {
  const watch = motionWatch(world);
  run = perform(world, n.landingTake, world.sources.config.seed, watch.see);
  faults = watch.faults;
  asPlayed = { preset: run.list.preset, seed: run.list.seed as number, inputs: run.performer.inputs };
}, NO_CLOCK);

/** A copy of the take's inputs with some ticks changed. */
function broken(change: (inputs: TickInputs, i: number) => TickInputs, ticks = asPlayed.inputs.length): Played {
  return { ...asPlayed, inputs: asPlayed.inputs.slice(0, ticks).map((x, i) => change(structuredClone(x), i)) };
}
const some = (lines: string[], word: string): boolean => lines.some((l) => l.includes(word));

describe('the landing take', () => {
  it('is a take of the walk, and the table says what the performer did', () => {
    expect(run.take.format).toBe(TAKE_FORMAT);
    expect(run.take.take.inputs.length).toBe(run.performer.inputs.length);
    expect(run.performer.setBacks).toBe(0);
    expect(run.performer.events.filter((e) => e.kind === 'refused')).toEqual([]);
    // He took what the outline of the first area has him take, by closing a hand on it: the table has each in the hand.
    const taken = world.table.areas[0].outline.filter((a) => a.thing !== undefined).map((a) => a.thing as string);
    expect(taken.length).toBeGreaterThan(1);
    for (const thing of taken) expect(run.performer.state.walker.table.tools[thing]).toBe('hand');
    expect(run.performer.state.walker.table.at).not.toBe(world.table.first);
  });

  it('is the same take, byte for byte, for the same seed, and another for another seed', () => {
    const again = perform(world, n.landingTake);
    expect(JSON.stringify(again.take)).toBe(JSON.stringify(run.take));
    expect(JSON.stringify(again.list)).toBe(JSON.stringify(run.list));
    const other = perform(world, n.landingTake, world.sources.config.seed + 1);
    expect(JSON.stringify(other.take)).not.toBe(JSON.stringify(run.take));
  }, NO_CLOCK);

  it('is what the walk\'s own playing makes of its list', () => {
    const played = playList(world, JSON.parse(JSON.stringify(run.list)));
    expect(JSON.stringify(played.state)).toBe(JSON.stringify(run.performer.state));
    expect(JSON.stringify(takeOf(world, run.list, played, run.listFile))).toBe(JSON.stringify(run.take));
  }, NO_CLOCK);

  it('holds every check of its motion at every tick', () => {
    expect(faults).toEqual([]);
  });

  it('has no two reaches alike and none straight', () => {
    expect(run.performer.reaches.length).toBeGreaterThan(3);
    expect(reachFaults(run.performer.reaches)).toEqual([]);
  });
});

describe('each check fails on a broken copy', () => {
  const firstTurn = (): number => asPlayed.inputs.findIndex((x) => x.turnDeg !== 0);

  it('the head turns before the body', () => {
    const at = firstTurn();
    expect(at).toBeGreaterThan(0);
    // The body turns while the head is turned the other way.
    const got = motionOf(world, broken((x, i) => (i === at ? { ...x, head: { p: x.head.p, q: quatOfYaw(-Math.sign(x.turnDeg) * n.bodyFollowsBeyondDeg) } } : x), at + 2), 200);
    expect(some(got.faults, 'the head does not lead')).toBe(true);
    // The body starts to turn at a tick at which the head still looks straight ahead.
    const still = asPlayed.inputs.findIndex((x, i) => i > 5 && x.turnDeg === 0 && asPlayed.inputs[i - 1].turnDeg === 0);
    const early = motionOf(world, broken((x, i) => (i === still ? { ...x, turnDeg: Math.sign(x.head.q[1]) * 1e-3 || 1e-3, head: { p: x.head.p, q: quatOfYaw(Math.sign(x.head.q[1]) || 1) } } : x), still + 2), 200);
    expect(some(early.faults, 'starts to turn with the head only')).toBe(true);
  });

  it('speeds and turn rates change smoothly', () => {
    const walking = asPlayed.inputs.findIndex((x) => Math.hypot(x.move.forward, x.move.right) > 0.5);
    expect(walking).toBeGreaterThan(0);
    const stopped = motionOf(world, broken((x, i) => (i === walking ? { ...x, move: { forward: 0, right: 0, run: false } } : x), walking + 2), 200);
    expect(some(stopped.faults, 'the speed of the feet changes')).toBe(true);
    const at = firstTurn();
    const snapped = motionOf(world, broken((x, i) => (i === at ? { ...x, turnDeg: x.turnDeg + Math.sign(x.turnDeg) * 5 } : x), at + 2), 200);
    expect(some(snapped.faults, 'the body\'s rate of turn changes')).toBe(true);
    const jerked = motionOf(world, broken((x, i) => (i === 60 ? { ...x, head: { p: x.head.p, q: quatOfYaw(25) } } : x), 64), 200);
    expect(some(jerked.faults, 'the head\'s rate of turn changes')).toBe(true);
    const thrown = motionOf(world, broken((x, i) => (i === 60 ? { ...x, hands: { ...x.hands, main: { p: [x.hands.main.p[0], x.hands.main.p[1] + 0.1, x.hands.main.p[2]], q: x.hands.main.q } } } : x), 64), 200);
    expect(some(thrown.faults, 'the speed of the main hand changes')).toBe(true);
  });

  it('no speed is held and no line is straight', () => {
    // The same move at every tick of the walk: one speed, one heading.
    const walking = asPlayed.inputs.findIndex((x) => Math.hypot(x.move.forward, x.move.right) > 0.5);
    const held = motionOf(world, broken((x, i) => (i >= walking && i < walking + 40 ? { ...x, head: asPlayed.inputs[walking].head, turnDeg: 0, move: asPlayed.inputs[walking].move } : x), walking + 40), 200);
    expect(some(held.faults, 'has stayed the same')).toBe(true);
    expect(some(held.faults, 'a straight line')).toBe(true);
  });

  it('a pause is never frozen, and the two hands are never in step', () => {
    const frozen = motionOf(world, broken((x, i) => (i >= 30 && i < 34 ? { ...x, head: asPlayed.inputs[30].head, hands: asPlayed.inputs[30].hands } : x), 40), 200);
    expect(some(frozen.faults, 'the head is frozen')).toBe(true);
    expect(some(frozen.faults, 'hand is frozen')).toBe(true);
    // The other hand given the main hand's every move.
    const start = asPlayed.inputs[0].hands;
    const inStep = motionOf(world, broken((x) => ({ ...x, hands: { main: x.hands.main, other: { p: [start.other.p[0] + x.hands.main.p[0] - start.main.p[0], start.other.p[1] + x.hands.main.p[1] - start.main.p[1], start.other.p[2] + x.hands.main.p[2] - start.main.p[2]], q: x.hands.other.q } } }), 120), 200);
    expect(some(inStep.faults, 'the two hands move in step')).toBe(true);
  });

  it('hands that the rounding makes alike are carried out of step: where both creep one grain of the inputs a tick the same way, tick after tick, the other is carried a grain on at every second such tick; a broken copy that passes them on as they come is named', () => {
    // Both hands one grain on along x at each of eight ticks, as two hands at rest by his sides may drift.
    const grain = 1 / n.roundTo;
    const [from, ticks] = [30, 8];
    const start = asPlayed.inputs[from].hands;
    const crept = (at: Vec3, k: number): Vec3 => [Math.round((at[0] + k * grain) * n.roundTo) / n.roundTo, at[1], at[2]];
    const creeping = broken((x, i) => (i > from && i <= from + ticks ? { ...x, hands: { main: { p: crept(start.main.p, i - from), q: x.hands.main.q }, other: { p: crept(start.other.p, i - from), q: x.hands.other.q } } } : x), from + ticks + 1);
    // The broken copy: passed on as they come.
    const asTheyCome = motionOf(world, creeping, 200);
    console.info(`hands creeping alike, passed on as they come: ${asTheyCome.faults.filter((line) => line.includes('in step')).join('; ')}`);
    expect(some(asTheyCome.faults, 'the two hands move in step')).toBe(true);
    // The same through the performer's own carrying on.
    let was: { main: Vec3; other: Vec3 } | null = null;
    let alike = false;
    let carried = 0;
    const kept = { ...creeping, inputs: creeping.inputs.map((x) => {
      const out = outOfStep(was, alike, { main: x.hands.main.p, other: x.hands.other.p }, n.roundTo);
      if (out.other[1] !== x.hands.other.p[1]) carried += 1;
      alike = out.alike;
      was = { main: [...x.hands.main.p], other: [...out.other] };
      return { ...x, hands: { main: x.hands.main, other: { p: out.other, q: x.hands.other.q } } };
    }) };
    const carriedOn = motionOf(world, kept, 200);
    console.info(`hands creeping alike, through the performer's carrying on: the other hand carried a grain on at ${carried} of the ${ticks} ticks; in step: ${carriedOn.faults.filter((line) => line.includes('in step')).length}`);
    expect(some(carriedOn.faults, 'the two hands move in step')).toBe(false);
    expect(carried).toBeGreaterThan(0);
    expect(carried).toBeLessThanOrEqual(ticks / 2);
  });

  it('no two reaches are alike and none is straight', () => {
    const [first, second] = run.performer.reaches;
    expect(some(reachFaults([first, second, { ...first, tick: first.tick + 1000 }]), 'again')).toBe(true);
    expect(some(reachFaults([first, { ...second, bow: [0, 0, 0] }]), 'goes straight')).toBe(true);
  });

  it('the hands and the head keep clear of each other and of the world', () => {
    const atHead = motionOf(world, broken((x) => ({ ...x, hands: { ...x.hands, main: { p: [x.head.p[0], x.head.p[1] - n.clearHeadHandM / 2, x.head.p[2]], q: x.hands.main.q } } }), 30), 400);
    expect(some(atHead.faults, 'from the eyes')).toBe(true);
    const together = motionOf(world, broken((x) => ({ ...x, hands: { ...x.hands, other: { p: [x.hands.main.p[0] + n.clearHandsM / 2, x.hands.main.p[1], x.hands.main.p[2]], q: x.hands.other.q } } }), 30), 400);
    expect(some(together.faults, 'the hands are')).toBe(true);
    // A hand held down into the floor he stands on... the floor is no solid; a hand pushed into the post he stands by is.
    const last = asPlayed.inputs.length - 1;
    const post = world.ground.solids.map((s) => s).sort((a, b) => Math.hypot(a.shape.centre[0] - run.performer.feet[0], a.shape.centre[2] - run.performer.feet[2]) - Math.hypot(b.shape.centre[0] - run.performer.feet[0], b.shape.centre[2] - run.performer.feet[2]))[0];
    const rig = run.performer.state.walker.rig;
    const c = post.shape.centre;
    const rad = (-rig.yawDeg * Math.PI) / 180;
    const [dx, dz] = [c[0] - rig.p[0], c[2] - rig.p[2]];
    const inRig: [number, number, number] = [dx * Math.cos(rad) + dz * Math.sin(rad), c[1] - rig.p[1], -dx * Math.sin(rad) + dz * Math.cos(rad)];
    const inPost = motionOf(world, broken((x, i) => (i === last ? { ...x, hands: { ...x.hands, main: { p: inRig, q: x.hands.main.q } } } : x)), 400);
    expect(some(inPost.faults, `from \`${post.id}\``)).toBe(true);
  });
});

describe('the ride in', () => {
  // A world of the test's own: a flat bed, and over it the one solid the layout brings in along a line (the flat
  // boat of the landing, `line_in` of world/layout.json; addendum 009, rule 6), handed in as a moving floor by a
  // system of the test's, which says where it is at a tick. The time of its glide is the test's own, none of the site's.
  const sources = world.sources;
  const place = presetPlace(sources, START_PRESET);
  type Comer = { centre: number[]; size?: number[]; turn_y_deg?: number; line_in?: number[][] };
  const comer = sources.layout.areas.flatMap((a) => a.solids as Comer[]).find((s) => s.line_in !== undefined && s.line_in.length > 1 && s.size !== undefined);
  const GLIDE_TICKS = 6 * sources.config.clock.tickHz;
  const BED_UNDER_M = 1;
  const ground = flatFloor({ x: place.p[0], y: place.p[1] - BED_UNDER_M, z: place.p[2] }, 200);
  /** The solid's box, its top at the place's height, a share of the way along its line: 0 at the start, 1 where the layout lays it. */
  const boatAt = (share: number): Shape => {
    const line = comer?.line_in ?? [place.p, place.p];
    const [a, b] = [line[0], line[line.length - 1]];
    const size = comer?.size ?? [1, 1, 1];
    const centre = comer?.centre ?? place.p;
    const k = 1 - Math.min(1, Math.max(0, share));
    return { kind: 'box', centre: [centre[0] + (a[0] - b[0]) * k, place.p[1] - size[1] / 2, centre[2] + (a[2] - b[2]) * k], size: [size[0], size[1], size[2]], turnYDeg: comer?.turn_y_deg ?? 0 };
  };
  const boat = (share: (tick: number) => number): System<{ idle: true }> => ({
    name: 'boat', ground: () => ground, make: () => ({ idle: true }), step: (slot) => slot,
    moving: (_slot, tick) => ({ shapes: [], waters: [], floors: [{ id: 'boat', shape: boatAt(share(tick)) }] }),
  });
  /** It comes in slowing, and lies from the last tick of its glide on. */
  const gliding = makeWorld(sources, [boat((tick) => 1 - (1 - Math.min(1, tick / GLIDE_TICKS)) ** 2)]);
  const lying = makeWorld(sources, [boat(() => 1)]);
  const ahead: Vec3 = [place.p[0], place.p[1] + sources.config.walk.eyeHeightM, place.p[2] - 2 * (comer?.size?.[2] ?? 1)];
  const offPlace = (p: Performer): number => Math.hypot(p.feet[0] - place.p[0], p.feet[2] - place.p[2]);
  /** Whether the walk makes him on the boat at the start of its line (src/walk/state.ts, the ride): where it does not, there is no ride to play. */
  const made = comer !== undefined && offPlace(new Performer(gliding, sources.config.seed, START_PRESET)) > n.arriveWithinM;

  it.skipIf(!made)('he is carried in standing: no step is asked until the boat lies still, his look goes to both sides and is never frozen, and he stands at his place when it ends', () => {
    const p = new Performer(gliding, sources.config.seed, START_PRESET);
    const was = floorUnder(p);
    p.wait(1);
    const ticks = ridesIn(p, was, ahead);
    console.info(`the ride in: carried ${offPlace(new Performer(gliding, sources.config.seed, START_PRESET)).toFixed(2)} m in ${p.state.tick} ticks, ${ticks} of them in the ride; ${offPlace(p).toFixed(4)} m from his place at its end.`);
    expect(ticks).toBeGreaterThan(0);
    expect(p.state.tick).toBeGreaterThanOrEqual(GLIDE_TICKS);
    expect(offPlace(p)).toBeLessThan(1e-6);
    expect(p.feet[1]).toBe(topOf(boatAt(1)));
    expect(floorUnder(p)?.centre).toEqual(boatAt(1).centre);
    expect(p.inputs.filter((x) => x.move.forward !== 0 || x.move.right !== 0)).toHaveLength(0);
    const yaws = p.inputs.map((x) => yawOf(x.head.q));
    // To both sides by more than a head at rest sways (performer.build.idleHeadDeg).
    expect(Math.max(...yaws)).toBeGreaterThan(n.idleHeadDeg);
    expect(Math.min(...yaws)).toBeLessThan(-n.idleHeadDeg);
    expect(p.inputs.filter((x, i) => i > 0 && JSON.stringify(x.head) === JSON.stringify(p.inputs[i - 1].head))).toHaveLength(0);
  });

  it('plays nothing where no floor carries him: a boat that lies where the layout lays it', () => {
    const p = new Performer(lying, sources.config.seed, START_PRESET);
    const was = floorUnder(p);
    expect(was).not.toBeNull();
    p.wait(1);
    const before = p.inputs.length;
    expect(ridesIn(p, was, ahead)).toBe(0);
    expect(p.inputs.length).toBe(before);
    expect(offPlace(p)).toBeLessThan(n.arriveWithinM);
  });
});

describe('a look about him', () => {
  // Solids of the test's own, none of the site's: a long wall one metre to a side of where he stands, along the way he faces.
  const eye: Vec3 = [0, 1.6, 0];
  const YAW = 0;
  const TURN = 60;
  const RISE = 0.05;
  // `end`: how far ahead of him the wall ends (it then lies from there back, 40 m long); without it the wall lies 20 m to either hand.
  const wall = (side: number, off = 1, thick = 0.2, end?: number): { shape: Shape } => {
    const [sx, sz] = facing(YAW + side * 90);
    const [fx, fz] = facing(YAW);
    const along = end === undefined ? 0 : end - 20;
    return { shape: { kind: 'box', centre: [sx * off + fx * along, 1.5, sz * off + fz * along], size: Math.abs(sx) > 0.5 ? [thick, 3, 40] : [40, 3, thick], turnYDeg: 0 } };
  };

  it('goes as the stream draws where no solid stands near (a take in the open draws as before)', () => {
    for (const side of [1, -1]) expect(openTurn([], eye, YAW, side, TURN, RISE)).toBe(side * TURN);
    expect(openTurn([wall(-1)], eye, YAW, 1, TURN, RISE)).toBe(TURN);
  });

  it('goes where the place lies open where the drawn look would end on a wall from near (the look at tick 16,500 of the take of 1:08 PM MT, Dec 7); the drawn look, a broken copy, is named', () => {
    for (const side of [1, -1]) {
      const solids = [wall(side)];
      // The broken copy: the look as it was drawn, by its angle alone.
      expect(opensTo(solids, eye, YAW + side * TURN, RISE)).toBeLessThan(OPEN_M);
      const turn = openTurn(solids, eye, YAW, side, TURN, RISE);
      expect(opensTo(solids, eye, YAW + turn, RISE)).toBe(OPEN_M);
      expect(Math.sign(turn)).toBe(-side);
    }
  });

  it('sees a wall as thin as the murals\' own solid (0.05 m), from straight before it (the looks at ticks 16,320 to 16,520 and 29,160 to 29,220 of the take of 2:35 PM MT, Dec 7, went through a wall and a jamb read every quarter metre)', () => {
    for (const side of [1, -1]) for (const off of [1.1, 1.13, 1.17, 1.84]) {
      const solids = [wall(side, off, 0.05)];
      const sees = opensTo(solids, eye, YAW + side * 90, 0);
      expect(sees).toBeLessThan(off);
      expect(sees).toBeGreaterThan(off - 0.2);
      expect(Math.sign(openTurn(solids, eye, YAW, side, 90, 0))).toBe(-side);
    }
  });

  it('does not look past the end of a wall that stands near beside the look\'s line (the look of tick 16,375 of the take of 2:35 PM MT, Dec 7: its line passed the end of the hall\'s wall by 0.03 m); the line alone, a broken copy, is named open', () => {
    for (const side of [1, -1]) {
      // The wall's near face 1.5 m to his side, ending 1.4 m ahead of him: the line 45 degrees to that side passes its end by 0.1 m.
      const solids = [wall(side, 1.5 + 0.4, 0.8, 1.4)];
      // The broken copy: the look judged by its line alone.
      expect(opensTo(solids, eye, YAW + side * 45, 0)).toBe(OPEN_M);
      expect(opensTo(solids, eye, YAW + side * 53, 0)).toBeLessThan(OPEN_M);
      expect(openTurn(solids, eye, YAW, side, 45, 0)).not.toBe(side * 45);
      const turn = openTurn(solids, eye, YAW, side, 45, 0);
      for (const by of [-8, 0, 8]) expect(opensTo(solids, eye, YAW + turn + by, 0)).toBe(OPEN_M);
    }
  });

  // A thing of the test's own: a box 1 m wide and 0.8 m high on the floor, `off` metres from him, `turnDeg` to a side of the way he faces.
  const thingAt = (side: number, turnDeg = 20, off = 2, size: Vec3 = [1, 0.8, 0.6]): Thing => {
    const [x, z] = facing(YAW + side * turnDeg);
    return { centre: [x * off, size[1] / 2, z * off], size };
  };
  const FLOOR = 0;
  const TILT = n.headMaxPitchDeg;
  const VIEW = viewOf(world);

  it('rests on a thing of the place that stands in his sight before it goes by where the place lies open (the look of tick 29,180 of the take of 4:03 PM MT, Dec 7: the side room\'s wall, the skeleton cut by the frame\'s lower edge); the look by the open place alone, a broken copy, has the thing outside its frame', () => {
    for (const side of [1, -1]) {
      const thing = thingAt(side);
      const solids = [wall(-side)];
      expect(thingsToSee([thing], solids, eye, YAW, FLOOR, TILT, VIEW)).toEqual([thing]);
      // The broken copy: the look as it went before, by the open place alone: the thing's middle stands outside half the view's width from it.
      const turn = openTurn(solids, eye, YAW, side, TURN, RISE);
      expect(Math.abs(turn - side * 20)).toBeGreaterThan((Math.atan(VIEW.halfWide) * 180) / Math.PI);
    }
  });

  it('leaves out a thing behind a wall, behind him, under the floor he stands on, lower than his head tilts, too far off, too near to stand whole in his frame, or a speck in it; each beside the same thing where it counts', () => {
    for (const side of [1, -1]) {
      const sees = (thing: Thing, solids: { shape: Shape }[] = [], floor = FLOOR): number => thingsToSee([thing], solids, eye, YAW, floor, TILT, VIEW).length;
      // Behind a wall one metre to that side: the thing 60 degrees round, 2 m off, stands 1.7 m to that side.
      expect(sees(thingAt(side, 60), [wall(side)])).toBe(0);
      expect(sees(thingAt(side, 60))).toBe(1);
      expect(sees(thingAt(side, 60), [wall(-side)])).toBe(1);
      // Behind him.
      expect(sees(thingAt(side, 130))).toBe(0);
      expect(sees(thingAt(side, 80))).toBe(1);
      // Under the floor he stands on: its top 0.8 m over the test's ground, his floor a metre over it.
      expect(sees(thingAt(side), [], 1)).toBe(0);
      expect(sees(thingAt(side), [], 0.7)).toBe(1);
      // Lower than his head tilts: 1 m off, its middle 1.2 m under his eyes.
      expect(sees(thingAt(side, 20, 1))).toBe(0);
      // Too far off.
      expect(sees(thingAt(side, 20, 6.5, [3, 2.4, 1]))).toBe(0);
      expect(sees(thingAt(side, 20, 5.5, [3, 2.4, 1]))).toBe(1);
      // Too near to stand whole in his frame: 3 m high from 3 m.
      expect(sees(thingAt(side, 20, 3, [1, 3, 1]))).toBe(0);
      // A speck: a tenth of a metre from 4 m.
      expect(sees(thingAt(side, 20, 4, [0.1, 0.1, 0.1]))).toBe(0);
    }
  });

  it('of two things in his sight names first the one that takes more of his frame', () => {
    const [near, far] = [thingAt(1, 30, 2), thingAt(-1, 30, 4)];
    expect(thingsToSee([far, near], [], eye, YAW, FLOOR, TILT, VIEW)).toEqual([near, far]);
  });

  it('between two walls takes the turn that sees furthest', () => {
    const solids = [wall(1), wall(-1)];
    const turn = openTurn(solids, eye, YAW, 1, TURN, RISE);
    const sees = opensTo(solids, eye, YAW + turn, RISE);
    expect(sees).toBeLessThan(OPEN_M);
    // The turns it tries: every ten degrees from the drawn one, within the span a look about him is drawn from.
    for (let t = TURN - 20; t <= TURN + 30; t += 10) for (const side of [1, -1]) expect(opensTo(solids, eye, YAW + side * t, RISE)).toBeLessThanOrEqual(sees);
    expect(Math.abs(turn)).toBe(TURN - 20);
  });
});

describe('the keys of the config', () => {
  it('lists performer.build among what the folder reads, and every number of it has its note', () => {
    expect(configPaths).toContain('performer.build');
    const build = (world.sources.config as unknown as { performer: { build: Record<string, unknown> } }).performer.build;
    for (const key of Object.keys(build)) if (key !== 'note' && !key.endsWith('Note')) expect(String(build[`${key}Note`] ?? '')).toContain('addendum 005, rule 23');
  });
});
