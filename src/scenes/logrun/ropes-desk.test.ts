// A visitor at a desktop cuts all three ropes of the log run (the lead's ruling of Dec 10, 2026, 11:12 PM MT; the
// deputy's notes n3944 and n3962). The kit: "A rope may still be cut, and a cut log drops, stays down and is walked
// round" (kit/02-SUBJECT.md; kit/sheets/logrun.md).
//
// The person is the walker of the near half's own desktop case (tests/scenes/hands-walk.ts): every input of every
// tick is what the page's device (src/capture/desktop.ts) makes of the mouse, the keys, the wheel and the buttons.
// He is stood on the sill by the world's own set-back there, draws the machete from where it rides, and cuts the
// first rope from where he stands. For each next rope he walks beside the fallen logs, between them and the lane
// along the wall, to as far before the next hanging log as the sill's point stands before the first, and swings
// there in the same way. Then he walks on past the piers. Nothing sets him back, and the table refuses nothing.
//
// With no rope cut nothing is changed: the places of the sill, of the logs and past them are the boxes they were,
// and a person who cuts nothing leaves the sill for the logs at the corridor's mouth. After a cut the lane along
// the wall of the logged line is still the logs' from the mouth: who passes along that wall cuts nothing in passing.
import { describe, expect, it, vi } from 'vitest';
import { DesktopDevice, keyTurnPerTick } from '../../capture/desktop.ts';
import { bladeShape, handsOf, handsWith, swingShape, swingSpeedMps } from '../../hands/shapes.ts';
import { bottomOf, inside, topOf } from '../../walk/geometry.ts';
import { makeState, setBackPresets } from '../../walk/state.ts';
import { actsFrom } from '../../walk/step.ts';
import { allSetBacks, buildWalkTable } from '../../walk/table.ts';
import { SLOW_TEST_MS } from '../../walk/testworld.ts';
import type { Shape, Vec3 } from '../../walk/contract.ts';
import { refusedIn, SEED, sources, tick } from '../../../tests/scenes/checks.ts';
import { DESK_MISS_M, Walk } from '../../../tests/scenes/hands-walk.ts';
import { areaOf, boundsOf, holds, meets, reachMarginM, span, thingActs } from './blockout.ts';
import { gaveWay, logAt, logsOf, mercySetBacks, placesOf, reachOf, stillAcrossM, swingOf, system, UNIT, type LogRunSlot } from './system.ts';
import { BY_WALKER, KIND, TOOL_IN_HAND } from './words.ts';

vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const table = buildWalkTable(sources);
const area = areaOf(sources, UNIT);
const bounds = boundsOf(area);
const logs = logsOf(sources);
const body = sources.config.walk.bodyWidthM;
const axis = logs[0].solid.centre[0];
/** The end of a log that the walker comes to first: the mouth lies at the greater z. */
const nearEnd = (log: number): number => logs[log].solid.centre[2] + (logs[log].solid.length ?? 0) / 2;

/** The cut of a rope: the area's one act on a thing. */
const rope = thingActs(table, sources, UNIT)[0];
const cutFrom = (state: string) => actsFrom(table, state).find((a) => a.by === BY_WALKER && a.verb === rope.verb && a.thing === rope.thing);
/** The set-backs of the logs, and the states they stand the walker in: the sill, and the sill after each cut. */
const backs = allSetBacks(table).filter((r) => area.obstacles.some((o) => o.name === r.id));
const sill = backs.map((r) => r.to).find((s) => !backs.some((o) => cutFrom(o.to)?.to === s)) as string;
/** The states a cut leads through, from the sill: one more log down in each. */
const chain: string[] = [sill];
while (cutFrom(chain[chain.length - 1]) && chain.length <= logs.length) chain.push(cutFrom(chain[chain.length - 1])!.to);
const blade = cutFrom(sill)?.needs?.inHand?.[0] as string;
const point = backs.find((r) => r.to === sill)!.point;

const piers = area.solids.filter((s) => s.kind === KIND.pillar && s.size !== undefined);
const pierFarZ = Math.min(...piers.map((s) => s.centre[2] - s.size![2] / 2));
/** The side of the corridor the walk's own line goes along (the walker's right is +x). */
const side = sources.config.walk.build.logLineSide === 'right' ? 1 : -1;
/** Half a log across the corridor, its spikes with it: a cut log lies on the axis. */
const fallenHalf = (logs[0].solid.size?.[0] ?? 0) / 2 + swingOf(sources).spikeReachM;
/** The walk's own line along the wall of the logged line, by the wall's inner face on that side: his body a hair from it. And the edge of the lane along that wall: half a body in from that line. */
const walls = area.solids.filter((s) => s.kind === KIND.wall && s.size !== undefined && (s.centre[0] - axis) * side > 0);
const wallLineX = axis + side * (Math.min(...walls.map((s) => Math.abs(s.centre[0] - axis) - s.size![0] / 2)) - body / 2 - sources.config.walk.build.logLineGapFromWallM);
const laneEdge = wallLineX - side * body / 2;
/** His line beside the fallen logs: half way between as near a fallen log as his body comes and the lane's edge. */
const lineX = (axis + side * (fallenHalf + body / 2) + laneEdge) / 2;
/** Where he stands for the cut of a log's rope: as far before that log as the sill's point stands before the first. */
const standZ = (log: number): number => point[2] + (nearEnd(log) - nearEnd(0));

/** The most swings he gives one rope. */
const SWINGS = 12;
/** How far past the piers he walks at the end, in metres. */
const PAST_M = 1;

const slotOf = (walk: Walk): LogRunSlot => walk.now.slots[UNIT] as LogRunSlot;
const zEnds = (shape: Shape): [number, number] => {
  const box = shape as Extract<Shape, { kind: 'box' }>;
  return [box.centre[2] + box.size[2] / 2, box.centre[2] - box.size[2] / 2];
};

/** The person, stood on the sill by the world's own set-back there. */
function onTheSill(): Walk {
  const walk = new Walk({ page: true, desk: true });
  const preset = setBackPresets(walk.of).map((x) => x.name).find((name) => makeState(walk.of, SEED, name).walker.table.at === sill);
  if (preset === undefined) throw new Error(`no set-back stands the walker in ${sill}`);
  walk.now = makeState(walk.of, SEED, preset);
  return walk;
}

/** Swings of the main hand, the blade in it, up into the reach of the nearest rope that still holds a log, and back to where the hand is carried, until the table has it cut or the swings are over. */
function swingAtRope(walk: Walk): void {
  const from = walk.at;
  for (let i = 0; i < SWINGS && walk.at === from; i++) {
    const reach = reachOf(slotOf(walk), walk.of)[0];
    if (!reach) return;
    const [near] = zEnds(reach.shape);
    const box = reach.shape as Extract<Shape, { kind: 'box' }>;
    const feet = walk.now.walker.feet;
    const at: Vec3 = [feet[0], Math.max(box.centre[1] - box.size[1] / 2 + body / 2, feet[1] + sources.config.walk.eyeHeightM), near - body / 2];
    walk.beat({ main: { at, toward: true } });
    walk.home('main');
  }
}

/** Walk straight into the logs until the room itself parks them. Let the return finish
 * before drawing the blade. No writes to the count, the table, the hands or the logs. */
function afterSetBacks(walk = onTheSill()): Walk {
  walk.go([axis, point[1], pierFarZ - PAST_M], DESK_MISS_M, () => gaveWay(slotOf(walk), sources));
  for (let i = 0; i < swingOf(sources).seconds / walk.of.tickSeconds &&
    (walk.now.walker.stands || walk.now.walker.flashTicks > 0); i++) walk.beat();
  expect(slotOf(walk).backs).toBe(mercySetBacks(sources));
  expect(walk.events.filter(e => e.kind === 'setBack' && area.obstacles.some(o => o.name === e.id))).toHaveLength(mercySetBacks(sources));
  expect(walk.now.walker.stands).toBeUndefined();
  expect(walk.now.walker.flashTicks).toBe(0);
  expect(walk.at).toBe(sill);
  expect(slotOf(walk).down).toEqual([]);
  return walk;
}

const parked = (sources.config.units as unknown as Record<string, {
  build: { parkedRopeOffsetsM: number[][]; parkedRopeDiameterM: number };
}>)[UNIT].build;
const slab = area.solids.find(s => s.kind === KIND.ceiling && s.size &&
  Math.abs(logs[0].solid.centre[2] - s.centre[2]) <= s.size[2] / 2)!;
const underside = slab.centre[1] - slab.size![1] / 2;

/** Look at the actual swings presented to the scene, not at the quiet last hand pose of
 * a desktop beat. Only this Walk's local step wrapper is observed. No return stroke here. */
function outward(walk: Walk, at: Vec3): Shape[] {
  expect(handsWith(walk.hands, blade)).toEqual(['main']);
  const scene = walk.of.systems.find(s => s.name === UNIT)!;
  const step = vi.spyOn(scene, 'step');
  try {
    walk.beat({ main: { at, toward: true } });
    return step.mock.calls.flatMap(([, tick]) => {
      const swing = swingShape(handsOf(tick.before), tick.world);
      return swing ? [swing] : [];
    });
  } finally {
    step.mockRestore();
  }
}

const movingLogs = (walk: Walk) => system.moving!(slotOf(walk), walk.now.tick, walk.of).shapes;

/** Walk.home steers a hand back with more mouse events. To exercise the actual R key,
 * take the device's samples directly, including the lower, visible rest on both hands. */
function visibleDesk(turn?: () => -1 | 0 | 1, rest = true) {
  const { walk, clock } = sources.config;
  const number = (name: string): number => {
    const value: unknown = Reflect.get(sources.config.engine, name);
    if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error(`Missing engine.${name}`);
    return value;
  };
  return new DesktopDevice({
    eyeHeightM: walk.eyeHeightM,
    keyTurnDegreesPerTick: keyTurnPerTick(walk.turn.smoothDegreesPerSecond, clock.tickHz),
    mouseDegreesPerPixel: number('desktopMouseDegreesPerPixel'),
    pitchLimitDegrees: number('desktopPitchLimitDegrees'),
    loweredHeadM: number('desktopLoweredHeadM'),
    handSideM: number('desktopHandSideM'), handDownM: number('desktopHandDownM'),
    handNearM: number('desktopHandNearM'), handFarM: number('desktopHandFarM'),
    handWheelStepM: number('desktopHandWheelStepM'),
    ...(rest ? { handRestDownM: number('desktopHandRestDownM'), handRestNearM: number('desktopHandRestNearM') } : {}),
  }, turn);
}

describe('the ropes of the log run, at a desktop', () => {
  it('after the set-backs both strands of every log follow the slant to the slab, with air between and beside them', () => {
    const walk = afterSetBacks();
    const targets = reachOf(slotOf(walk), walk.of);
    const margin = reachMarginM(sources);
    const diameter = parked.parkedRopeDiameterM;
    for (const [i, log] of logs.entries()) {
      const here = targets.filter(r => r.id === log.part);
      const { shape, stands } = logAt(slotOf(walk), i, 0, walk.of);
      expect(stands).toBe('still');
      const obstacle = movingLogs(walk).find(s => s.id === log.name)!;
      expect(obstacle).toMatchObject({ shape, solid: true, touch: false });
      expect(obstacle.fallenLog).toBeUndefined();
      const top = topOf(shape);
      const [x, y, z] = shape.centre;
      const pivot = log.solid.centre[0];
      const pair = parked.parkedRopeOffsetsM[i].map(offset => z + offset);
      expect(pair[0]).toBeGreaterThan(z);
      expect(pair[1]).toBeLessThan(z);
      for (const { shape: box } of here) {
        if (box.kind !== 'box') throw new Error('Expected a rope box');
        const t = (box.centre[1] - y) / (underside - y);
        expect(box.centre[0]).toBeCloseTo(x + t * (pivot - x));
        expect(pair.some(at => Math.abs(at - box.centre[2]) < 1e-9)).toBe(true);
        expect(box.size[2]).toBeCloseTo(diameter + 2 * margin);
        expect(box.size[0]).toBeLessThan(2 * (diameter + margin));
      }
      const hit = (p: Vec3) => here.some(r => holds(r.shape, p));
      for (const at of pair) {
        const strand = here.filter(r => Math.abs(r.shape.centre[2] - at) < 1e-9)
          .sort((a, b) => bottomOf(a.shape) - bottomOf(b.shape));
        // Remove the reach margin. Adjacent intervals cover the whole exposed rope.
        // Its line is straight and a box is convex: check both ends inside the SAME box.
        let through = top;
        for (const { shape: box } of strand) {
          const lo = bottomOf(box) + margin, hi = topOf(box) - margin;
          expect(lo).toBeCloseTo(through, 8);
          expect(hi).toBeGreaterThan(lo);
          for (const h of [lo, hi]) {
            const along = x + (pivot - x) * (h - y) / (underside - y);
            expect(holds(box, [along, h, at])).toBe(true);
            expect(hit([along, h, z])).toBe(false);
          }
          through = hi;
        }
        expect(through).toBeCloseTo(underside, 8);
        expect(hit([pivot, top, at])).toBe(false);
        expect(hit([x, underside, at])).toBe(false);
      }
    }
  });

  it('after the set-backs a swing down the middle misses; aiming at the near rope drops just its log with one cut', () => {
    const walk = onTheSill();
    const broad = reachOf(slotOf(walk), walk.of).find(r => r.id === logs[0].part)!.shape;
    afterSetBacks(walk);
    if (walk.tools[blade] !== TOOL_IN_HAND) walk.grasp(blade);
    expect(walk.tools[blade]).toBe(TOOL_IN_HAND);
    const cuts = () => walk.log.filter(l => l.input.verb === rope.verb && l.input.thing === rope.thing);
    const parkedTargets = reachOf(slotOf(walk), walk.of);
    const height = point[1] + sources.config.walk.eyeHeightM;
    // Prove that the outward stroke reached the old target, without touching a parked rope.
    const miss = outward(walk, [axis, height, nearEnd(0)]);
    expect(miss.some(swing => meets(swing, broad))).toBe(true);
    expect(miss.some(swing => parkedTargets.some(r => meets(swing, r.shape)))).toBe(false);
    walk.home('main');
    expect(walk.at).toBe(sill);
    expect(slotOf(walk).down).toEqual([]);
    expect(cuts()).toHaveLength(0);
    // Move along the sill, then face down the corridor just short of the mouth.
    const [x, y, z] = logs[0].solid.centre;
    const across = stillAcrossM(sources, 0);
    expect(walk.go([x + across, point[1], point[2]])).toBe(true);
    expect(walk.go([walk.now.walker.feet[0], point[1], bounds.max[2]])).toBe(true);
    expect(cuts()).toHaveLength(0);
    expect(walk.at).toBe(sill);
    const at: Vec3 = [x + across * (underside - height) / (underside - y), height, z + parked.parkedRopeOffsetsM[0][0]];
    const aimed = outward(walk, at);
    const nearRope = parkedTargets.filter(r => r.id === logs[0].part && r.shape.centre[2] > z);
    expect(aimed.some(swing => nearRope.filter(r => meets(swing, r.shape)).length > 1)).toBe(true);
    // Multiple boxes met on one stroke must produce just one accepted cut before the hand comes back.
    expect(walk.at).toBe(chain[1]);
    expect(slotOf(walk).down).toEqual([0]);
    expect(cuts().map(c => c.ok)).toEqual([true]);
    expect(movingLogs(walk).find(s => s.id === logs[0].name)).toMatchObject({ solid: true, touch: false, fallenLog: true });
    expect(reachOf(slotOf(walk), walk.of).some(r => r.id === logs[0].part)).toBe(false);
    walk.home('main');
    expect(walk.go([lineX, point[1], walk.now.walker.feet[2]])).toBe(true);
    expect(walk.go([walk.now.walker.feet[0], point[1], pierFarZ - PAST_M])).toBe(true);
    expect(walk.now.walker.feet[2] + body / 2).toBeLessThan(pierFarZ);
    expect(walk.events.filter(e => e.kind === 'setBack')).toHaveLength(mercySetBacks(sources));
    expect(slotOf(walk).down).toEqual([0]);
    expect(cuts().map(c => c.ok)).toEqual([true]);
    expect(refusedIn(walk.events)).toEqual([]);
    expect(walk.missM).toBeLessThanOrEqual(DESK_MISS_M);
  });

  function aim(desk: DesktopDevice, dx: number, dy: number, key = 'KeyE') {
    desk.key(key, true);
    desk.mouseMove(dx, dy);
    desk.key(key, false);
  }

  // Compare the settled closed hand with the same command on an open hand.
  const settleTicks = Math.ceil(sources.config.clock.tickHz / 2);
  function atNearRope(control = 'rest') {
    const walk = afterSetBacks();
    expect(slotOf(walk).backs).toBe(2);
    if (walk.tools[blade] !== TOOL_IN_HAND) walk.grasp(blade);
    expect(handsWith(walk.hands, blade)).toEqual(['main']);
    const desk = visibleDesk();
    desk.returnFromSession(walk.now.walker.grip);
    const sample = () => {
      const input = desk.take();
      walk.now = tick(walk.now, input, walk.events, walk.of);
      return input;
    };
    const home = sample();
    expect(home.grip.main).toBe(true);
    const cuts = () => walk.log.filter(l => l.input.thing === rope.thing);
    const intact = () => {
      expect(walk.at).toBe(sill);
      expect(handsWith(walk.hands, blade)).toEqual(['main']);
      expect(slotOf(walk).down).toEqual([]);
      expect(cuts()).toEqual([]);
      expect(refusedIn(walk.events)).toEqual([]);
      expect(swingShape(walk.hands, walk.of)).toBeNull();
    };
    const limit = (sources.config.hands as unknown as { build: { swingMinSpeedMps: number } }).build.swingMinSpeedMps;
    const quiet = () => {
      const feet = walk.now.walker.feet;
      const before = walk.hands.blade!.tip;
      const input = sample();
      expect(input.grip).toEqual(home.grip);
      expect(walk.now.walker.feet).toEqual(feet);
      const tip = walk.hands.blade!.tip;
      const speed = Math.hypot(...tip.map((v, i) => v - before[i])) / walk.of.tickSeconds;
      expect(swingSpeedMps(walk.hands)).toBeCloseTo(speed, 7);
      expect(speed).toBeLessThan(limit);
      intact();
      return input;
    };
    // Aim on the centre line, out of reach, not beside the rope. No keyboard swing yet.
    let aimed = home;
    if (control !== 'rest') {
      const open = visibleDesk();
      open.take();
      for (const device of [open, desk]) {
        if (control === 'mouse') aim(device, 0, 250);
        else device.wheel(-1);
      }
      if (control === 'mouse') aimed = sample();
      else for (let i = 0; i < settleTicks; i++) aimed = quiet();
      expect(aimed.hands.main).not.toEqual(home.hands.main);
      expect(aimed.hands.main).toEqual(open.take().hands.main);
    }
    expect(quiet().hands.main).toEqual(aimed.hands.main);
    intact();
    expect(walk.now.walker.rig.yawDeg).toBeCloseTo(0, 8);
    const stride = sources.config.walk.walkSpeedMps * walk.of.tickSeconds;
    const approach = (key: string, distance: number) => {
      const steps = Math.ceil((distance - 0.05) / stride);
      expect(steps).toBeGreaterThan(0);
      expect(desk.key(key, true)).toBe(true);
      for (let i = 0; i < steps; i++) expect(sample().hands.main).toEqual(aimed.hands.main);
      desk.key(key, false);
    };
    const left = axis + stillAcrossM(sources, 0);
    approach('KeyA', walk.now.walker.feet[0] - left);
    approach('KeyW', walk.now.walker.feet[2] - bounds.max[2]);
    expect(sample().hands.main).toEqual(aimed.hands.main);
    expect(sample().hands.main).toEqual(aimed.hands.main);
    intact();
    const feet = walk.now.walker.feet;
    expect(Math.abs(feet[0] - left)).toBeLessThanOrEqual(0.05);
    expect(feet[2]).toBeGreaterThan(bounds.max[2]);
    expect(feet[2] - bounds.max[2]).toBeLessThanOrEqual(0.05);
    const near = reachOf(slotOf(walk), walk.of).filter(r =>
      r.id === logs[0].part && r.shape.centre[2] > logs[0].solid.centre[2]);
    const touches = (shape: Shape | null) => shape !== null && near.some(r => meets(shape, r.shape));
    if (control === 'mouse') expect(touches(bladeShape(walk.hands, walk.of))).toBe(false);
    const cut = (stroke: 'keyboard' | 'mouse') => {
      const from = walk.hands.hands.main.pose.p;
      if (stroke === 'keyboard') {
        desk.key('KeyE', true);
        desk.key('KeyJ', true);
      } else aim(desk, -100, 0);
      expect(sample().grip).toEqual(home.grip);
      const due = walk.now.tick + 1;
      if (stroke === 'keyboard') {
        const step = Number(Reflect.get(sources.config.engine, 'desktopHandWheelStepM'));
        const p = walk.hands.hands.main.pose.p;
        expect(Math.hypot(...p.map((v, i) => v - from[i]))).toBeLessThanOrEqual(step + 1e-9);
      }
      expect(swingSpeedMps(walk.hands)).toBeGreaterThanOrEqual(limit);
      expect(touches(swingShape(walk.hands, walk.of))).toBe(true);
      expect(cuts()).toEqual([]);
      expect(slotOf(walk).down).toEqual([]);
      expect(walk.at).toBe(sill);
      if (stroke === 'keyboard') {
        desk.key('KeyJ', false);
        desk.key('KeyE', false);
      }
      for (let i = 0; i < 2; i++) {
        sample();
        expect(cuts().map(l => [l.by, l.tick, l.input.verb, l.ok])).toEqual([[UNIT, due, rope.verb, true]]);
        expect(slotOf(walk).down).toEqual([0]);
        expect(walk.at).toBe(chain[1]);
      }
      expect(walk.events.filter(e => e.kind === 'setBack')).toHaveLength(2);
      expect(refusedIn(walk.events)).toEqual([]);
    };
    return { walk, desk, home, aimed, quiet, touches, cut, sample, intact, limit };
  }

  it.each(['mouse', 'wheel'])('R after a closed %s reach returns without cutting; the next deliberate stroke still cuts', (control) => {
    const { walk, desk, home, aimed, quiet, touches, cut } = atNearRope(control);
    expect(desk.key('KeyR', true)).toBe(true);
    desk.key('KeyR', false);
    const first = quiet();
    expect(first.hands.main).not.toEqual(aimed.hands.main);
    expect(first.hands.main).not.toEqual(home.hands.main);
    for (let i = 1; i < sources.config.clock.tickHz; i++) quiet();
    // One more scene tick reads the last sample. The resting blade actually overlaps
    // the rope target; excluding the target or losing the grip cannot make this pass.
    expect(quiet().hands).toEqual(home.hands);
    expect(touches(bladeShape(walk.hands, walk.of))).toBe(true);
    cut('keyboard');
  });

  it.each(['wheel', 'rest'])('looking up and down alone at closed %s never cuts the near rope', (control) => {
    const { walk, desk, aimed, quiet, touches, cut } = atNearRope(control);
    const open = visibleDesk();
    if (control === 'wheel') open.wheel(-1);
    expect(open.take().hands).toEqual(aimed.hands);
    expect(-aimed.hands.main.p[2]).toBeCloseTo(control === 'wheel' ? 0.35 : 0.45, 8);
    const onRope = () => {
      const input = quiet();
      expect(touches(bladeShape(walk.hands, walk.of))).toBe(true);
      return input;
    };
    // Each excursion starts level. At .35 m even 19 pixels could swing the tip in one tick.
    let before = onRope();
    for (const dy of [-19, 19, 19, -19]) {
      desk.mouseMove(0, dy);
      open.mouseMove(0, dy);
      const goal = open.take();
      const first = onRope();
      expect(first.head).toEqual(goal.head);
      expect(first.head).not.toEqual(before.head);
      expect(first.hands.main).not.toEqual(before.hands.main);
      expect(first.hands.main).not.toEqual(goal.hands.main);
      for (let i = 1; i < 4; i++) onRope();
      expect(onRope().hands).toEqual(goal.hands);
      before = onRope(); // The scene reads the settled pose.
      expect(before.hands).toEqual(goal.hands);
    }
    expect(before.hands).toEqual(aimed.hands);
    cut('mouse');
  });

  it.each(['rise', 'duck'])('a %s with R and an opposing open palm leaves the near rope to the next stroke', (action) => {
    const { walk, desk, home, touches, sample, intact, cut, limit } = atNearRope();
    expect(home.grip).toEqual({ main: true, other: false });
    const check = () => {
      const input = sample();
      expect(input.grip).toEqual(home.grip);
      // Read the real detector: subtracting the head height here would miss a
      // palm moving against the rise and a false swing in the other hand.
      expect(swingSpeedMps(walk.hands)).toBeLessThan(limit);
      intact();
      return input;
    };
    const rising = action === 'rise';
    expect(touches(bladeShape(walk.hands, walk.of))).toBe(true);
    if (rising) {
      desk.key('KeyC', true);
      check();
    }
    aim(desk, 0, rising ? -500 : 375, 'KeyQ');
    for (let i = 0; i < 12; ++i) {
      desk.key('KeyM', true);
      desk.key('KeyM', false);
    }
    const far = check();
    const elevation = (rising ? 60 : -45) * Math.PI / 180;
    expect(far.hands.other.p[1] - far.head.p[1]).toBeCloseTo(-0.30 + 0.90 * Math.sin(elevation), 8);
    expect(check().hands).toEqual(far.hands);
    if (!rising) expect(touches(bladeShape(walk.hands, walk.of))).toBe(true);
    desk.key('KeyC', !rising);
    desk.key('KeyR', true);
    desk.key('KeyR', false);
    const moved = check();
    const rise = moved.head.p[1] - far.head.p[1];
    expect(rise * (rising ? 1 : -1)).toBeGreaterThan(0);
    expect(moved.hands.main.p[1] - far.hands.main.p[1]).toBeCloseTo(rise, 8);
    const dy = moved.hands.other.p[1] - far.hands.other.p[1];
    const unguarded = moved.head.p[1] - 0.15 - far.hands.other.p[1];
    expect(Math.abs(unguarded - rise)).toBeGreaterThanOrEqual(Math.abs(unguarded));
    expect(Math.abs(dy - rise)).toBeLessThan(Math.abs(dy));
    if (rising) expect(touches(bladeShape(walk.hands, walk.of))).toBe(true);
    const reset = check(); // The scene consumes the preceding sample.
    expect(reset.hands.other.p[1]).toBeCloseTo(home.hands.other.p[1] + reset.head.p[1] - home.head.p[1], 8);
    if (!rising) desk.key('KeyC', false);
    expect(check().hands).toEqual(home.hands);
    expect(check().hands).toEqual(home.hands);
    expect(touches(bladeShape(walk.hands, walk.of))).toBe(true);
    cut('keyboard');
  });

  it('I and K carry the closed other hand gently to the pitch stop and back while crouching', () => {
    const desk = visibleDesk(), open = visibleDesk();
    for (const d of [desk, open]) {
      d.key('KeyQ', true);
      for (let i = 0; i < 12; i++) d.wheel(-1);
      d.key('KeyQ', false);
      expect(-d.take().hands.other.p[2]).toBeCloseTo(0.9, 8);
      d.mouseMove(0, -690); // 82.8 degrees: one full key tick, then the stop.
    }
    let previous = desk.take();
    expect(previous.hands).toEqual(open.take().hands);
    desk.press(2);
    // Pure pitch: follow the tip .52 m beyond the grip, relative to the common rise.
    const tip = ({ hands, head }: typeof previous) => {
      const { p, q: [x, , , w] } = hands.other;
      return [p[0], p[1] - head.p[1] + 0.52 * 2 * w * x, p[2] + 0.52 * (2 * x * x - 1)];
    };
    const step = () => {
      const now = desk.take(), goal = open.take();
      expect(now.head).toEqual(goal.head);
      expect(now.hands.main).toEqual(goal.hands.main);
      expect(now.grip).toEqual({ main: false, other: true });
      const from = tip(previous);
      expect(Math.hypot(...tip(now).map((v, i) => v - from[i])) * sources.config.clock.tickHz).toBeLessThan(2);
      previous = now;
      return goal;
    };
    for (const key of ['KeyI', 'KeyK']) {
      const up = key === 'KeyI';
      const start = previous.head;
      for (const d of [desk, open]) {
        d.key('KeyC', up);
        d.key(key, true);
      }
      const goal = step();
      expect(goal.head.p[1]).not.toBe(start.p[1]);
      expect(goal.head.q).not.toEqual(start.q);
      expect(previous.hands.other).not.toEqual(goal.hands.other);
      if (up) {
        const stop = step();
        expect(stop.head.q).not.toEqual(goal.head.q);
        expect(step().head).toEqual(stop.head);
      }
      for (const d of [desk, open]) d.key(key, false);
      for (let i = 0; i < 4; i++) step();
      const settled = step();
      expect(previous.hands).toEqual(settled.hands);
    }
  });

  type Input = ReturnType<DesktopDevice['take']>;
  const yawOf = ({ hands: { main: { q: [x, y, z, w] } } }: Input) =>
    Math.atan2(2 * (x * z + w * y), 1 - 2 * (x * x + y * y)) * 180 / Math.PI;
  const upOf = ({ hands: { main: { q: [x, y, z, w] } } }: Input) => 2 * (w * x - y * z);
  const tipOf = (input: Input) => {
    const { p, q: [x, y, z, w] } = input.hands.main;
    return [p[0] - 0.52 * 2 * (x * z + w * y), p[1] + 0.52 * upOf(input), p[2] + 0.52 * (2 * (x * x + y * y) - 1)];
  };
  function quietAfterStroke(desk: DesktopDevice, previous: Input) {
    const before = tipOf(previous), next = desk.take();
    expect(next.grip).toEqual(previous.grip);
    expect(Math.hypot(...tipOf(next).map((v, i) => v - before[i])) * sources.config.clock.tickHz).toBeLessThan(2);
    return next;
  }

  it('looking up through a horizontal chord and back down does not change the hand’s own pitch', () => {
    const desk = visibleDesk();
    desk.wheel(-1);
    desk.press(0);
    let input = desk.take();
    for (let i = 0; i < settleTicks; ++i) input = desk.take();
    expect(input.hands.main.p[2]).toBeCloseTo(-0.35, 8);
    const x = input.hands.main.p[0];
    const chord = ['KeyE', 'KeyJ', 'KeyI'];
    for (const key of chord) desk.key(key, true);
    for (let i = 0; i < 10; ++i) {
      const before = input.hands.main.p;
      input = desk.take();
      expect(input.hands.main.p[0]).toBeLessThan(before[0]);
      expect(Math.hypot(...input.hands.main.p.map((v, k) => v - before[k]))).toBeLessThanOrEqual(0.05 + 1e-9);
    }
    for (const key of chord) desk.key(key, false);
    for (let i = 0; i < settleTicks; ++i) input = quietAfterStroke(desk, input);
    expect(upOf(input)).toBeCloseTo(Math.sin(15 * Math.PI / 180), 8);
    desk.key('KeyK', true);
    for (let i = 0; i < 10; ++i) input = quietAfterStroke(desk, input);
    desk.key('KeyK', false);
    for (let i = 0; i < settleTicks; ++i) input = quietAfterStroke(desk, input);
    expect(upOf(input)).toBeCloseTo(0, 8);
    expect(input.hands.main.p[0]).toBeLessThan(x);
  });

  it.each([0, 120])('one pixel after a mixed look and stroke cannot replay an old wrist after %i ticks', (wait) => {
    for (const [handY, headY, goal] of [[-500, 500, 0], [-35, 710, -80.8]]) {
      const desk = visibleDesk();
      desk.press(0);
      desk.take();
      aim(desk, 0, handY);
      for (let i = 0; i < settleTicks; ++i) desk.take();
      const before = desk.take();
      desk.mouseMove(0, headY);
      desk.key('KeyE', true);
      desk.key('KeyJ', true);
      let input = desk.take();
      const yaw = yawOf(input);
      expect(input.hands.main.p[0]).toBeLessThan(before.hands.main.p[0]);
      desk.key('KeyJ', false);
      for (let i = 0; i < wait; ++i) input = quietAfterStroke(desk, input);
      desk.mouseMove(1, 0);
      desk.key('KeyE', false);
      for (let i = 0; i <= 120; ++i) input = quietAfterStroke(desk, input);
      expect(upOf(input)).toBeCloseTo(Math.sin(goal * Math.PI / 180), 8);
      expect(yawOf(input)).toBeCloseTo(yaw - 0.12, 8);
    }
  });

  it('a full reach still gets the 13 pixel stroke during I, without spending the tilt on it', () => {
    const desk = visibleDesk();
    for (let i = 0; i < 12; i++) desk.wheel(-1);
    desk.press(0);
    const last = desk.take();
    expect(last.hands.main.p[2]).toBeCloseTo(-0.9, 8);
    desk.key('KeyI', true);
    aim(desk, 13, 0);
    const hit = desk.take(), from = tipOf(last);
    expect(hit.head).not.toEqual(last.head);
    expect(yawOf(hit)).toBeCloseTo(-1.56, 8);
    expect(upOf(hit)).toBeCloseTo(0, 8);
    expect(Math.hypot(...tipOf(hit).map((v, i) => v - from[i])) * sources.config.clock.tickHz).toBeGreaterThan(2);
    aim(desk, 13, 0);
    const second = desk.take();
    expect(yawOf(second)).toBeCloseTo(-3.12, 8);
    expect(upOf(second)).toBeCloseTo(0, 8);
    desk.key('KeyI', false);
    let end = second;
    for (let i = 0; i < 6; ++i) end = quietAfterStroke(desk, end);
    expect(upOf(end)).toBeCloseTo(Math.sin(3 * Math.PI / 180), 8);
  });

  it('a wheel queue cannot swallow the reversal of a mixed stroke', () => {
    const desk = visibleDesk();
    desk.wheel(1);
    desk.press(0);
    expect(desk.take().hands.main.p[2]).toBeCloseTo(-0.3, 8);
    for (let i = 0; i < 12; i++) desk.wheel(-1);
    for (const key of ['KeyE', 'KeyJ', 'KeyI']) desk.key(key, true);
    const hit = desk.take();
    expect(yawOf(hit)).toBeGreaterThan(0);
    for (const key of ['KeyI', 'KeyJ']) desk.key(key, false);
    const still = quietAfterStroke(desk, hit);
    expect(still.hands.main).toEqual(hit.hands.main);
    desk.key('KeyL', true);
    expect(yawOf(desk.take())).toBeLessThan(yawOf(still));
  });

  it('the disc cue predicts T from the sampled grips and the pending mouse and key tilt', () => {
    for (const [dy, key, rolls] of [
      [-707, '', false], [707, '', false], [-700, 'KeyI', false],
      [-707, 'KeyK', true], [707, 'KeyI', true], [700, 'KeyK', false],
    ] as const) {
      const desk = visibleDesk(() => 1);
      for (const aim of ['KeyE', 'KeyQ']) {
        desk.key(aim, true);
        for (let i = 0; i < 11; ++i) desk.wheel(-1);
        desk.key(aim, false);
      }
      desk.take();
      desk.press(0);
      desk.press(2);
      const level = desk.take();
      expect(level.hands.main.p[2]).toBeCloseTo(-0.85, 8);
      desk.mouseMove(0, dy);
      if (key) desk.key(key, true);
      for (let i = 0; i < 2; ++i) expect(desk.discCue()).toBe(rolls ? 'turn' : 'reset');
      expect(desk.key('KeyT', true)).toBe(true);
      const result = desk.take();
      expect(result.head.q).not.toEqual(level.head.q);
      expect(desk.key('KeyT', true, true)).toBe(rolls);
      const { main, other } = result.hands;
      expect(main.p[1] - other.p[1]).toBeCloseTo(rolls ? 0.44 * Math.sin(1.5 * Math.PI / 180) : 0, 8);
      if (rolls) for (const hand of [main, other]) expect(hand.p[2]).toBeCloseTo(-0.85, 8);
    }
  });

  it.each(['one pixel down', 'wheel out', 'wheel in'])('%s from closed rest on the near rope leaves the cut to a deliberate mouse stroke', (control) => {
    const { walk, desk, home, quiet, touches, cut } = atNearRope();
    const onRope = () => {
      const input = quiet();
      expect(touches(bladeShape(walk.hands, walk.of))).toBe(true);
      return input.hands.main;
    };
    expect(onRope()).toEqual(home.hands.main);
    const open = visibleDesk();
    expect(open.take().hands).toEqual(home.hands);
    for (const device of [open, desk]) {
      if (control === 'one pixel down') aim(device, 0, 1);
      else device.wheel(control === 'wheel out' ? -1 : 1);
    }
    const target = open.take().hands.main;
    expect(target).not.toEqual(home.hands.main);
    for (let i = 1; i < settleTicks; i++) onRope();
    expect(onRope()).toEqual(target);
    expect(onRope()).toEqual(target); // The scene has now seen the settled blade.
    cut('mouse');
  });

  it('successive wheel notches and reversals move the blade across the target without cutting', () => {
    const { walk, desk, home, quiet, touches, cut } = atNearRope();
    const open = visibleDesk();
    open.take();
    let previous = home.hands.main;
    for (const notch of [-1, -1, 1, 1]) {
      open.wheel(notch);
      desk.wheel(notch);
      const target = open.take().hands.main;
      expect(target).not.toEqual(previous);
      for (let i = 0; i <= settleTicks; ++i) {
        const hand = quiet().hands.main;
        if (!i) {
          expect(hand).not.toEqual(previous);
          expect(hand).not.toEqual(target);
        }
        if (i >= settleTicks - 1) expect(hand).toEqual(target);
        expect(touches(bladeShape(walk.hands, walk.of))).toBe(true);
      }
      previous = target;
    }
    cut('mouse');
  });

  it.each(['first', 'during', 'keyboard'])('a deliberate stroke still cuts on time: %s', (when) => {
    const { desk, home, quiet, cut } = atNearRope();
    if (when !== 'first') {
      desk.wheel(-1);
      const entering = quiet().hands.main;
      expect(entering).not.toEqual(home.hands.main);
      expect(quiet().hands.main).not.toEqual(entering);
    }
    cut(when === 'keyboard' ? 'keyboard' : 'mouse');
  });

  it('R in mid-reach returns from the sampled position and cannot spend the unfinished reach on a cut', () => {
    const { desk, home, quiet, cut } = atNearRope();
    desk.wheel(-1);
    for (let i = 0; i < 5; i++) quiet();
    desk.key('KeyR', true);
    desk.key('KeyR', false);
    expect(quiet().hands.main).not.toEqual(home.hands.main);
    for (let i = 0; i < settleTicks; ++i) quiet();
    expect(quiet().hands).toEqual(home.hands);
    cut('keyboard');
  });

  it('counts the net aim in one tick, not raw events, a head stop or the distance still to go', () => {
    const first = (pitch: number, reach: boolean, moves: number[][], separate = false) => {
      const open = visibleDesk(), closed = visibleDesk();
      closed.press(0);
      for (const d of [open, closed]) {
        d.mouseMove(0, -pitch / Number(Reflect.get(sources.config.engine, 'desktopMouseDegreesPerPixel')));
        d.take();
        if (reach) for (let i = 0; i < 16; ++i) d.wheel(-1);
        for (const [i, [dx, dy]] of moves.entries()) {
          if (separate && i) d.take();
          aim(d, dx, dy);
        }
      }
      const goal = open.take().hands.main;
      const hand = closed.take().hands.main;
      for (let i = 0; i < sources.config.clock.tickHz * 2; ++i) closed.take();
      expect(closed.take().hands.main).toEqual(goal);
      return { hand, goal };
    };
    for (const { hand, goal } of [
      first(85, false, [[0, -20]]), first(60, false, [[20, 0]]),
      first(0, true, [[10, 0]]), first(0, false, [[20, 0], [-20, 0]]),
      first(0, false, [[10, 0], [10, 0]], true),
    ]) expect(hand).not.toEqual(goal);
    for (const { hand, goal } of [
      first(0, false, [[10, 0], [10, 0]]), first(0, true, [[15, 0]]), first(0, false, [[0, 250]]),
    ]) expect(hand).toEqual(goal);
  });

  it('finishes each full notch in four samples in both directions after leaving visible rest', () => {
    const desk = visibleDesk(), open = visibleDesk();
    desk.press(0);
    const step = Number(Reflect.get(sources.config.engine, 'desktopHandWheelStepM'));
    const reach = (edge: string) => Number(Reflect.get(sources.config.engine, 'desktopHand' + edge + 'M'));
    const count = Math.round((reach('Far') - reach('Near')) / step);
    // N sets the active near position, even when it cannot shorten the aim further.
    for (const device of [desk, open]) {
      device.take();
      device.wheel(1);
    }
    for (let i = 0; i < settleTicks; ++i) desk.take();
    let before = open.take().hands.main;
    expect(desk.take().hands.main).toEqual(before);
    for (const notch of [-1, 1]) for (let n = 0; n < count; ++n) {
      desk.wheel(notch);
      open.wheel(notch);
      const target = open.take().hands.main;
      for (let i = 1; i <= 4; ++i) {
        const now = desk.take();
        expect(now.grip.main).toBe(true);
        expect(now.hands.main.p[2] - before.p[2]).toBeCloseTo(notch * step * i / 4, 10);
        if (i === 4) expect(now.hands.main).toEqual(target);
      }
      before = target;
    }
  });

  it('keeps the two reaches independent across pause, crouch, restart and a return from a session', () => {
    const desk = visibleDesk();
    const home = desk.take();
    desk.press(0);
    desk.press(2);
    aim(desk, 0, 1, 'KeyQ');
    const start = desk.take();
    expect(start.hands.main).toEqual(home.hands.main);
    expect(start.hands.other).not.toEqual(home.hands.other);
    desk.held = true;
    desk.wheel(-1);
    desk.mouseMove(0, 250);
    expect(desk.take()).toEqual(start);
    desk.held = false;
    desk.key('KeyC', true);
    const low = desk.take();
    const drop = low.head.p[1] - start.head.p[1];
    expect(drop).toBeLessThan(0);
    expect(low.hands.main.p[1] - start.hands.main.p[1]).toBeCloseTo(drop, 8);
    const delta = low.hands.other.p.map((v, i) => v - start.hands.other.p[i] - (i === 1 ? drop : 0));
    expect(Math.hypot(...delta)).toBeCloseTo(Number(Reflect.get(sources.config.engine, 'desktopHandWheelStepM')) / 4, 8);
    desk.returnFromSession({ main: false, other: true });
    expect(desk.take()).toEqual({ ...home, grip: { main: false, other: true } });
    aim(desk, 0, -1, 'KeyQ');
    expect(desk.take().hands.other).not.toEqual(home.hands.other);
    desk.restart();
    expect(desk.take()).toEqual(home);
    expect(desk.take()).toEqual(home);
    // Without a separate visible rest, the original immediate control is untouched.
    const legacy = visibleDesk(undefined, false), unheld = visibleDesk(undefined, false);
    legacy.press(0);
    for (const d of [legacy, unheld]) d.wheel(-1);
    expect(legacy.take().hands).toEqual(unheld.take().hands);
  });

  it('a successful turn replaces a sweep: the next chord need not wait for an old stationary sample', () => {
    const desk = visibleDesk(() => 1);
    desk.press(0);
    desk.press(2);
    desk.take();
    desk.key('KeyE', true);
    desk.key('KeyJ', true);
    const swept = desk.take();
    desk.key('KeyJ', false);
    desk.key('KeyE', false);
    expect(desk.key('KeyT', true)).toBe(true);
    const turned = desk.take();
    desk.key('KeyT', false);
    expect(turned.hands.other.p).not.toEqual(swept.hands.other.p);
    desk.key('KeyE', true);
    desk.key('KeyL', true);
    expect(desk.take().hands.main.p[0]).toBeGreaterThan(turned.hands.main.p[0]);
  });

  it('R is immediate for an open reach and for two closed hands after a successful disc turn', () => {
    const desk = visibleDesk(() => 1);
    const rest = desk.take().hands;
    const reset = () => {
      desk.key('KeyR', true);
      desk.key('KeyR', false);
      return desk.take();
    };
    desk.wheel(-1);
    expect(desk.take().hands.main).not.toEqual(rest.main);
    expect(reset().hands).toEqual(rest);
    for (const aim of ['KeyE', 'KeyQ']) {
      desk.key(aim, true);
      desk.wheel(-1);
      desk.key(aim, false);
    }
    desk.press(0);
    desk.press(2);
    const held = desk.take();
    expect(held.grip).toEqual({ main: true, other: true });
    expect(desk.key('KeyT', true)).toBe(true);
    const turned = desk.take();
    desk.key('KeyT', false);
    expect(turned.hands.main.p).not.toEqual(held.hands.main.p);
    expect(turned.hands.other.p).not.toEqual(held.hands.other.p);
    expect(reset()).toMatchObject({ hands: rest, grip: held.grip });
    desk.key('KeyT', true);
    expect(desk.take().hands).not.toEqual(rest);
    desk.key('KeyT', false);
    const open = visibleDesk();
    for (const d of [desk, open]) d.key('KeyI', true);
    expect(reset().hands).toEqual(open.take().hands);
  });

  it('after two set-backs a visitor cuts each parked log on first contact with its near rope and walks beside all three past the piers', () => {
    const walk = afterSetBacks();
    expect(slotOf(walk).backs).toBe(2);
    expect(logs).toHaveLength(3);
    expect(chain).toHaveLength(logs.length + 1);
    if (walk.tools[blade] !== TOOL_IN_HAND) walk.grasp(blade);
    const scene = walk.of.systems.find(s => s.name === UNIT)!;
    const firstTouches: number[] = [];
    const check = (down: number, state: string) => {
      expect(walk.at).toBe(state);
      expect(walk.tools[blade]).toBe(TOOL_IN_HAND);
      expect(handsWith(walk.hands, blade)).toEqual(['main']);
      expect(swingShape(walk.hands, walk.of)).toBeNull();
      if (down < logs.length) expect(slotOf(walk).backs).toBe(2);
      expect(slotOf(walk).down).toEqual(logs.slice(0, down).map((_, i) => i));
      expect(walk.events.filter(e => e.kind === 'setBack')).toHaveLength(2);
      expect(refusedIn(walk.events)).toEqual([]);
      expect(walk.log.filter(l => !l.ok)).toEqual([]);
      expect(walk.log.filter(l => l.input.thing === rope.thing).map(l => [l.by, l.tick, l.input.verb, l.ok]))
        .toEqual(firstTouches.map(tick => [UNIT, tick, rope.verb, true]));
      const shapes = movingLogs(walk);
      const targets = reachOf(slotOf(walk), walk.of);
      for (const [i, log] of logs.entries()) {
        const { stands, shape } = logAt(slotOf(walk), i, walk.now.tick, walk.of);
        expect(stands).toBe(i < down ? 'down' : 'still');
        const obstacle = shapes.find(s => s.id === log.name)!;
        expect(obstacle).toMatchObject({ shape, solid: true, touch: false });
        expect(obstacle.fallenLog).toBe(i < down ? true : undefined);
        // Check the actual obstacle against the floor and the layout, not just logAt.
        if (i < down) {
          expect(bottomOf(obstacle.shape)).toBeCloseTo(point[1], 8);
          expect(obstacle.shape.centre[0]).toBeCloseTo(log.solid.centre[0], 8);
        }
        expect(targets.some(r => r.id === log.part)).toBe(i >= down);
      }
    };

    // Across the sill to the left, then straight ahead, stopping just short of each cut boundary.
    const left = axis + stillAcrossM(sources, 0);
    expect(left).toBeLessThan(axis);
    expect(walk.go([left, point[1], point[2]])).toBe(true);
    check(0, sill);
    const height = point[1] + sources.config.walk.eyeHeightM;
    for (const [i, log] of logs.entries()) {
      const boundary = bounds.max[2] + (nearEnd(i) - nearEnd(0));
      expect(walk.go([walk.now.walker.feet[0], point[1], boundary])).toBe(true);
      expect(walk.now.walker.feet[2]).toBeGreaterThan(boundary);
      check(i, chain[i]);
      const [x, y, z] = log.solid.centre;
      const near = z + parked.parkedRopeOffsetsM[i][0];
      const at: Vec3 = [x + stillAcrossM(sources, i) * (underside - height) / (underside - y), height, near];

      // Keep all the strands that were up before this stroke, even after the first contact drops one.
      const targets = reachOf(slotOf(walk), walk.of);
      const start = walk.now.tick;
      const step = vi.spyOn(scene, 'step');
      try {
        walk.beat({ main: { at, toward: true } });
        expect(step.mock.calls).toHaveLength(walk.now.tick - start);
        expect(step.mock.calls.length).toBeGreaterThan(1);
        let firstHit: number | undefined;
        for (const [k, [, tick]] of step.mock.calls.entries()) {
          expect(tick.before.tick).toBe(start + k);
          expect(tick.tick).toBe(start + k + 1);
          expect(tick.before.walker.table.at).toBe(chain[firstHit === undefined ? i : i + 1]);
          const swing = swingShape(handsOf(tick.before), tick.world);
          // The first call reads the end of the approach. It cannot count as this stroke.
          if (k === 0) expect(swing).toBeNull();
          if (!swing) continue;
          const hits = targets.filter(r => meets(swing, r.shape));
          for (const r of hits) {
            expect(r.id).toBe(log.part);
            expect(r.shape.centre[2]).toBeCloseTo(near, 8);
          }
          if (hits.length && firstHit === undefined) firstHit = tick.tick;
        }
        if (firstHit === undefined) throw new Error(`No outward contact with the near rope of ${log.name}`);
        expect(firstHit).toBeGreaterThan(start + 1);
        firstTouches.push(firstHit);
      } finally {
        step.mockRestore();
      }
      check(i + 1, chain[i + 1]);
      walk.home('main');
      check(i + 1, chain[i + 1]);
    }

    expect(walk.go([walk.now.walker.feet[0], point[1], pierFarZ - PAST_M])).toBe(true);
    expect(walk.now.walker.feet[2] + body / 2).toBeLessThan(pierFarZ);
    const past = actsFrom(table, chain[logs.length]).find(a => a.by === BY_WALKER && a.thing === undefined)!.to;
    check(logs.length, past);
    // The helper can clamp a reach. The blade contacts above, not this bound, prove each hit.
    expect(walk.missM).toBeLessThanOrEqual(DESK_MISS_M);
  });

  it('a visitor at a desktop cuts all three ropes: the first from the sill, each next one from beside the logs that lie fallen, and walks on past the piers', () => {
    expect(chain).toHaveLength(logs.length + 1);
    const walk = onTheSill();
    expect(walk.at).toBe(sill);
    expect(slotOf(walk).down).toEqual([]);
    if (walk.tools[blade] !== TOOL_IN_HAND) walk.grasp(blade);
    expect(walk.tools[blade]).toBe(TOOL_IN_HAND);
    for (let log = 0; log < logs.length; log++) {
      if (log > 0) {
        // Beside the fallen logs, between them and the lane along the wall, to his place before the next log that hangs.
        const feet = walk.now.walker.feet;
        expect(walk.go([lineX, feet[1], feet[2]]), `to his line before rope ${log + 1}`).toBe(true);
        expect(walk.go([lineX, feet[1], standZ(log)]), `along his line to rope ${log + 1}`).toBe(true);
      }
      swingAtRope(walk);
      expect(slotOf(walk).down, `the logs down after the swings at rope ${log + 1}, he stands in ${walk.at} at z ${walk.now.walker.feet[2].toFixed(2)}`).toEqual(logs.slice(0, log + 1).map((_, i) => i));
      expect(walk.at, `after rope ${log + 1}`).toBe(chain[log + 1]);
    }
    // On, beside the three fallen logs and between the piers.
    const feet = walk.now.walker.feet;
    expect(walk.go([lineX, feet[1], feet[2]])).toBe(true);
    expect(walk.go([lineX, feet[1], pierFarZ - PAST_M])).toBe(true);
    const past = actsFrom(table, chain[logs.length]).find((a) => a.by === BY_WALKER && a.thing === undefined)?.to;
    expect(walk.at).toBe(past);
    expect(slotOf(walk).backs ?? 0).toBe(0);
    expect(walk.events.filter((e) => e.kind === 'setBack')).toEqual([]);
    expect(refusedIn(walk.events)).toEqual([]);
    expect(walk.log.filter((l) => !l.ok)).toEqual([]);
    expect(walk.log.filter((l) => l.input.verb === rope.verb && l.input.thing === rope.thing)).toHaveLength(logs.length);
    expect(walk.missM).toBeLessThanOrEqual(DESK_MISS_M);
  });

  it('with no rope cut nothing is changed: the sill, the logs and the place past them are the boxes they were, and he leaves the sill for the logs at the mouth', () => {
    const places = placesOf(sources, table);
    const of = (state: string) => places.filter((p) => p.state === state).map((p) => p.shape);
    const beside = backs.find((r) => r.to === sill)!.obstacle;
    const out = Math.abs(point[2] - bounds.max[2]);
    expect(of(sill)).toEqual([span(area, bounds.max[2], point[2] + out)]);
    for (const state of beside) expect(of(state), state).toEqual([span(area, bounds.max[2], pierFarZ)]);
    const pasts = beside.flatMap((state) => actsFrom(table, state).filter((a) => a.by === BY_WALKER && a.thing === undefined && !beside.includes(a.to)).map((a) => a.to));
    expect(pasts.length).toBeGreaterThan(0);
    for (const state of pasts) expect(of(state), state).toEqual([span(area, pierFarZ, bounds.min[2])]);
    // Beside every log, hanging, he stands in the place of the logs and not on the sill: the three are passed in one go.
    for (let log = 0; log < logs.length; log++) {
      for (const z of [nearEnd(log), logs[log].solid.centre[2]]) {
        expect(beside.some((state) => of(state).some((s) => inside(s, lineX, z))), `log ${log + 1}, z ${z}`).toBe(true);
        expect(of(sill).some((s) => inside(s, lineX, z)), `log ${log + 1}, z ${z}`).toBe(false);
      }
    }
    // The person who cuts nothing: from the sill to his line and on. The table leaves the sill for the logs with the first step over the mouth.
    const walk = onTheSill();
    const feet = walk.now.walker.feet;
    expect(walk.go([lineX, feet[1], feet[2]])).toBe(true);
    expect(walk.at).toBe(sill);
    walk.go([lineX, feet[1], pierFarZ - PAST_M], 0.05, () => walk.at !== sill);
    expect(beside).toContain(walk.at);
    expect(slotOf(walk).down).toEqual([]);
    const stride = sources.config.walk.walkSpeedMps * walk.of.tickSeconds;
    expect(walk.now.walker.feet[2]).toBeLessThan(bounds.max[2]);
    expect(walk.now.walker.feet[2]).toBeGreaterThanOrEqual(bounds.max[2] - 2 * stride);
  });

  it('after a cut the lane along the wall of the logged line is the logs\' from the mouth, as it was: on the walk\'s own line he stands beside the logs and not on the sill, and beside the fallen logs the sill runs on to before the next log that hangs', () => {
    const places = placesOf(sources, table);
    const of = (state: string) => places.filter((p) => p.state === state).map((p) => p.shape);
    /** A short way in from a line between two places: half his body. */
    const step = body / 2;
    expect(Number.isFinite(wallLineX) && Math.abs(wallLineX - axis) > Math.abs(laneEdge - axis)).toBe(true);
    expect(Math.abs(lineX - axis)).toBeLessThan(Math.abs(laneEdge - axis));
    for (let down = 1; down < logs.length; down++) {
      const state = chain[down];
      const beside = backs.find((r) => r.to === state)!.obstacle;
      const mouth = bounds.max[2];
      const stand = standZ(down);
      for (const z of [mouth - step, (mouth + stand) / 2, stand, nearEnd(down), pierFarZ + step]) {
        // Along the wall: the logs' from the mouth to the piers.
        expect(beside.some((b) => of(b).some((s) => inside(s, wallLineX, z))), `${state}, the wall's lane, z ${z}`).toBe(true);
        expect(of(state).some((s) => inside(s, wallLineX, z)), `${state}, the wall's lane, z ${z}`).toBe(false);
      }
      // Beside the fallen logs: the sill's as far as his place before the next log, the logs' from that log on.
      for (const z of [mouth - step, (mouth + stand) / 2, stand]) {
        expect(of(state).some((s) => inside(s, lineX, z)), `${state}, beside the fallen logs, z ${z}`).toBe(true);
        expect(beside.some((b) => of(b).some((s) => inside(s, lineX, z))), `${state}, beside the fallen logs, z ${z}`).toBe(false);
      }
      for (const z of [nearEnd(down), pierFarZ + step]) {
        expect(of(state).some((s) => inside(s, lineX, z)), `${state}, beside the fallen logs, z ${z}`).toBe(false);
        expect(beside.some((b) => of(b).some((s) => inside(s, lineX, z))), `${state}, beside the fallen logs, z ${z}`).toBe(true);
      }
    }
  });
});
