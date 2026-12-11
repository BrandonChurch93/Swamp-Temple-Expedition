// A person who walks wrong in the near half is held nowhere for good (the deputy's note n3917, Dec 10, 2026; the
// lead's ruling of Dec 10, 2026, 8:15 PM MT: a thing in the way is no stop if a person can step aside).
//
// The performer's whole take gives the way from the boat to the far end of the log run. Every few seconds of it,
// while the table stands in one of the near half's units, a person at the desktop takes over, with the desktop's
// own device and nothing else: he turns by the mouse, holds W until he stands, and then walks back to the way by
// the mouse and W; where he stands still he steps aside (A, D) or back (S) and walks on. Each time he ends in one
// of three ways, and no fourth: he stood on the way; he came back to it; the world set him back. A set-back is a
// way back too: it stands him at a point of the route.
//
// The check can fail: the same person with no W on the way back is held wherever he stood off the way, and the
// same lines say so.
//
// The seconds, the angles and the metres of the person are the test's own; the tick, the units and the device's
// numbers are read from the config by code.
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { DesktopDevice } from '../../src/capture/desktop.ts';
import { buildOf } from '../../src/perform/numbers.ts';
import { perform } from '../../src/perform/take.ts';
import * as boardwalk from '../../src/scenes/boardwalk/system.ts';
import * as causeway from '../../src/scenes/causeway/system.ts';
import * as crossing from '../../src/scenes/crossing/system.ts';
import * as gate from '../../src/scenes/gate/system.ts';
import * as landing from '../../src/scenes/landing/system.ts';
import * as logrun from '../../src/scenes/logrun/system.ts';
import type { WorldState } from '../../src/walk/contract.ts';
import { desktopNumbersOf } from '../../src/walk/person.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeWorld, stepState } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { SLOW_TEST_MS } from '../../src/walk/testworld.ts';

vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const ROOT = resolve(__dirname, '../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, gatherSystems());
const numbers = desktopNumbersOf(world);
const hz = 1 / world.tickSeconds;
const ticksOf = (seconds: number): number => Math.round(seconds * hz);

/** The near half, in the order of the route. */
const NEAR: readonly string[] = [landing.UNIT, boardwalk.UNIT, crossing.UNIT, causeway.UNIT, gate.UNIT, logrun.UNIT];
const unitOf = (at: string): string => at.split('.')[0];

/** A person takes over every so many seconds of the performer's take. */
const EVERY_S = 10;
/** The way is kept at every so many seconds of the take. */
const WAY_EVERY_S = 1 / 6;
/** How far he turns from where the performer looked, in degrees to the left, before he holds W. */
const TURNS = [0, 45, -45, 90, -90, 135, -135, 180] as const;
/** The longest he walks wrong. */
const WRONG_S = 15;
/** The longest he takes to walk back. */
const BACK_S = 25;
/** He stands still when half a second has moved him less than this. */
const STILL_M = 0.05;
const STILL_S = 0.5;
/** He is on the way within this of a point of it, seen from above, his feet no further above or below it than HEIGHT_M. */
const ON_WAY_M = 0.5;
const HEIGHT_M = 0.4;
/** The most the mouse turns him in a tick on the way back, in degrees. */
const TURN_MOST_DEG = 8;
/** What he tries where he stands still on the way back, in this order: a key and the seconds he holds it. */
const STEPS: readonly (readonly [string, number])[] = [['KeyA', 0.75], ['KeyD', 1.5], ['KeyS', 0.75], ['KeyA', 2], ['KeyD', 4], ['KeyS', 2]];

interface WayPoint { tick: number; at: string; feet: readonly number[] }
interface Fork { tick: number; state: WorldState }

/** The performer's way through the near half, and the states at which a person takes over. The take is ended where the table leaves the near half. */
function wayOf(): { way: WayPoint[]; forks: Fork[]; endedAt: string } {
  const way: WayPoint[] = []; const forks: Fork[] = [];
  const END = new Error('past the near half');
  let tick = 0; let endedAt = '';
  try {
    perform(world, buildOf(world).wholeTake, sources.config.seed, (_was, _inputs, state) => {
      tick += 1;
      const at = state.walker.table.at;
      if (!NEAR.includes(unitOf(at))) { endedAt = at; throw END; }
      if (tick % ticksOf(WAY_EVERY_S) === 0) way.push({ tick, at, feet: [...state.walker.feet] });
      if (tick % ticksOf(EVERY_S) === 0) forks.push({ tick, state });
    });
  } catch (e) { if (e !== END) throw e; }
  return { way, forks, endedAt };
}

const wrap = (deg: number): number => ((((deg % 360) + 540) % 360) - 180);

type How = 'on the way' | 'back on the way' | 'set back' | 'HELD';
interface Run { how: How; line: string; steps: number }

/** One person from one take-over: the turn, W until he stands, and the way back. `walks` false: no W on the way back (the broken copy). */
function person(way: readonly WayPoint[], fork: Fork, turn: number, walks = true): Run {
  const nearest = (f: readonly number[]): { d: number; i: number } => {
    let d = Infinity; let i = -1;
    for (let k = 0; k < way.length; k++) {
      const w = way[k].feet;
      if (Math.abs(w[1] - f[1]) > HEIGHT_M) continue;
      const q = Math.hypot(w[0] - f[0], w[2] - f[2]);
      if (q < d) { d = q; i = k; }
    }
    return { d, i };
  };
  const dev = new DesktopDevice(numbers);
  let s = fork.state; let backs = 0; let still = false;
  const window = ticksOf(STILL_S);
  let trail: [number, number][] = [];
  const step = (): void => {
    const got = stepState(world, s, dev.take());
    s = got.state;
    backs += got.events.filter((e) => e.kind === 'setBack').length;
    const f = s.walker.feet;
    trail.push([f[0], f[2]]);
    if (trail.length > window + 1) trail.shift();
    still = trail.length > window && Math.hypot(f[0] - trail[0][0], f[2] - trail[0][1]) < STILL_M;
  };
  const fresh = (): void => { trail = []; still = false; };
  const fmt = (p: readonly number[]): string => `[${p.map((v) => v.toFixed(2)).join(', ')}]`;

  // Wrong: the mouse turns him, W is held until he stands or is set back.
  if (turn !== 0) dev.mouseMove(Math.round(-turn / numbers.mouseDegreesPerPixel), 0);
  dev.key('KeyW', true);
  for (let k = 0; k < ticksOf(WRONG_S) && !still && backs === 0; k++) step();
  dev.key('KeyW', false);
  const stood = `${fmt(s.walker.feet)} in ${s.walker.table.at}`;
  const from = `taken over at tick ${fork.tick} in ${fork.state.walker.table.at} at ${fmt(fork.state.walker.feet)}, turned ${turn} degrees, W: stood at ${stood}`;
  if (backs > 0) return { how: 'set back', line: from, steps: 0 };
  if (nearest(s.walker.feet).d < ON_WAY_M) return { how: 'on the way', line: from, steps: 0 };

  // Back: the mouse turns him to the nearest point of the way, W walks; where he stands still, a key frees him.
  let steps = 0;
  if (walks) dev.key('KeyW', true);
  fresh();
  for (let k = 0; k < ticksOf(BACK_S); k++) {
    const f = s.walker.feet;
    const to = nearest(f);
    if (backs > 0) return { how: 'set back', line: from, steps };
    if (to.d < ON_WAY_M) return { how: 'back on the way', line: from, steps };
    if (to.i >= 0) {
      const aim = way[to.i].feet;
      // He faces [-sin yaw, -cos yaw] seen from above; a mouse pixel to the right turns him right.
      const err = wrap((Math.atan2(-(aim[0] - f[0]), -(aim[2] - f[2])) * 180) / Math.PI - s.walker.rig.yawDeg);
      const px = Math.round(-Math.max(-TURN_MOST_DEG, Math.min(TURN_MOST_DEG, err)) / numbers.mouseDegreesPerPixel);
      if (px !== 0) dev.mouseMove(px, 0);
    }
    step();
    if (still) {
      if (!walks || steps >= STEPS.length) break;
      const [key, seconds] = STEPS[steps++];
      dev.key('KeyW', false); dev.key(key, true);
      for (let q = 0; q < ticksOf(seconds); q++) step();
      dev.key(key, false); dev.key('KeyW', true);
      fresh();
    }
  }
  return { how: 'HELD', line: `${from}; on the way back he ends at ${fmt(s.walker.feet)} in ${s.walker.table.at}, ${nearest(s.walker.feet).d.toFixed(2)} m from the way, after ${steps} steps aside or back`, steps };
}

describe('a person who walks wrong in the near half', () => {
  const { way, forks, endedAt } = wayOf();

  it('is taken over from on the performer\'s way through every unit of the near half, to the far end of the log run', () => {
    expect(endedAt).not.toBe('');
    expect(NEAR.includes(unitOf(endedAt))).toBe(false);
    expect(unitOf(way[0].at)).toBe(NEAR[0]);
    expect(unitOf(way[way.length - 1].at)).toBe(NEAR[NEAR.length - 1]);
    for (const unit of NEAR) expect(forks.some((f) => unitOf(f.state.walker.table.at) === unit), unit).toBe(true);
  });

  it('is held nowhere for good: he stands on the way, comes back to it by the mouse, W and a step aside or back, or the world sets him back', () => {
    const count: Record<How, number> = { 'on the way': 0, 'back on the way': 0, 'set back': 0, HELD: 0 };
    const held: string[] = [];
    let most = 0;
    for (const fork of forks) for (const turn of TURNS) {
      const run = person(way, fork, turn);
      count[run.how] += 1;
      most = Math.max(most, run.steps);
      if (run.how === 'HELD') held.push(run.line);
    }
    console.log(`near-held: ${forks.length} take-overs by ${TURNS.length} turns: ${JSON.stringify(count)}; the most steps aside or back in one: ${most}`);
    expect(held).toEqual([]);
    expect(count['back on the way']).toBeGreaterThan(0);
    // The six tries of STEPS are never all spent: a person has room left.
    expect(most).toBeLessThan(STEPS.length);
  });

  it('the check can fail: with no W on the way back, the same person is held wherever he stood off the way', () => {
    // The take-overs of the last unit but one: the gate, where a person walks into its face beside the door.
    const some = forks.filter((f) => unitOf(f.state.walker.table.at) === gate.UNIT);
    expect(some.length).toBeGreaterThan(0);
    let off = 0;
    for (const fork of some) for (const turn of TURNS) {
      const whole = person(way, fork, turn);
      const broken = person(way, fork, turn, false);
      if (whole.how === 'back on the way') { off += 1; expect(broken.how, broken.line).toBe('HELD'); }
      else expect(broken.how).toBe(whole.how);
    }
    expect(off).toBeGreaterThan(0);
  });
});
