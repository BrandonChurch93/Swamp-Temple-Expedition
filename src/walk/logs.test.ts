// The three logs can be passed (kit/08-BUILD-ORDER.md, Phase 2, step 3; kit/02-SUBJECT.md, How danger works):
// scripted walkers start from the sill 0.1 s apart through two whole swings and walk at walk.walkSpeedMps without
// stopping along the logged line; at least five starts in a row reach the far side of the third log untouched;
// one more starts outside that run, is hit, and ends on the sill. Five and 0.1 s are the test's numbers.
// The test is given the swing's time, phase and width and the walker's line (./logline.ts). It runs on the logs of
// the unit's own folder once a system hands them in; until then on stand-in logs (./testlogs.ts).
import { describe, expect, it, vi } from 'vitest';
import { resolve } from 'node:path';
import type { World } from './contract.ts';
import { logList, logRunOf, logShape, sillOf, swingAt, type LogRun } from './logline.ts';
import { playList, type Played } from './play.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, movingOf } from './state.ts';
import { gatherSystems } from './systems.ts';
import { standInLogs } from './testlogs.ts';
import { SLOW_TEST_MS } from './testworld.ts';

// No test of this file fails by the machine's time alone (./testworld.ts): it steps the site tick by tick.
vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const ROOT = resolve(__dirname, '..', '..');
const sources = readWalkSources(ROOT);
const cfg = sources.config;
const hz = cfg.clock.tickHz;
const body = cfg.walk.bodyWidthM;
const run = logRunOf(sources);

/** The test's numbers, in words in the kit: five starts in a row, 0.1 s apart, through two whole swings. */
const IN_A_ROW = 5;
const APART_SECONDS = 0.1;
const SWINGS = 2;

/** The world the test runs on: the systems of the folders once one of them swings a thing that touches in the log run; else the stand-in. */
function worldOf(): { world: World; standIn: boolean } {
  const gathered = gatherSystems();
  if (gathered.length > 0) {
    const world = makeWorld(sources, gathered);
    const b = run.area.bounds!;
    const inRun = (p: readonly number[]): boolean => p[0] >= b.min[0] && p[0] <= b.max[0] && p[2] >= b.min[2] && p[2] <= b.max[2];
    if (movingOf(world, makeState(world, cfg.seed, run.preset)).some((m) => m.moving.shapes.some((s) => s.touch && inRun(s.shape.centre)))) return { world, standIn: false };
  }
  return { world: makeWorld(sources, [standInLogs(run)]), standIn: true };
}
const { world, standIn } = worldOf();

interface Start { at: number; seconds: number; played: Played; untouched: boolean }

/** Every start through the swings, each a list of its own played from the sill. */
function starts(on: World, of: LogRun, line = of.line): Start[] {
  const n = Math.round((SWINGS * of.swing.seconds) / APART_SECONDS);
  return Array.from({ length: n }, (_, at) => {
    const seconds = at * APART_SECONDS;
    // A start's list ends at its first set-back (as npm run walk -- --logs plays it): what the logs do for a walker they have set back more than once is the log run's own (src/scenes/logrun/mercy.test.ts).
    const played = playList(on, logList(of, seconds, line), true);
    const touched = played.events.some((e) => e.kind === 'touch' || e.kind === 'setBack');
    const through = played.steps.every((s) => s.end === 'done') && played.state.walker.feet[2] <= of.farSideZ && played.state.walker.table.at === of.past;
    return { at, seconds, played, untouched: !touched && through };
  });
}

/** The longest row of starts that got through, as the place of its first and its length. */
function longest(all: Start[]): { from: number; length: number } {
  let best = { from: 0, length: 0 };
  for (let i = 0; i < all.length; i += 1) {
    if (!all[i].untouched) continue;
    let j = i;
    while (j < all.length && all[j].untouched) j += 1;
    if (j - i > best.length) best = { from: i, length: j - i };
    i = j;
  }
  return best;
}

const all = starts(world, run);
const best = longest(all);

describe('the three logs', () => {
  it('is given what the kit fixes: three logs along the corridor, each opposite to the one before, one swing time, 0.75 m by 1.6 m from above', () => {
    expect(run.logs).toHaveLength(run.swing.phaseTurns.length);
    expect(run.logs.length).toBeGreaterThan(1);
    for (let i = 1; i < run.logs.length; i += 1) {
      // Opposite, or tuned a little off it: never nearer the log before than a quarter of a swing.
      const apart = Math.abs((((run.swing.phaseTurns[i] - run.swing.phaseTurns[i - 1]) % 1) + 1) % 1 - 0.5);
      expect(apart).toBeLessThan(0.25);
    }
    const shape = logShape(run.logs[0], run.swing.spikeReachM, 0);
    expect(shape.size[0]).toBeCloseTo(run.logs[0].size![0] + 2 * run.swing.spikeReachM, 9);
    expect(shape.size[2]).toBe(run.logs[0].length);
    // At full swing a log with its spikes leaves less than the body's width at the wall: nobody stands beside a log and waits.
    run.logs.forEach((log, i) => expect(run.wallM - (run.swing.widthM[i] + log.size![0] / 2 + run.swing.spikeReachM)).toBeLessThan(body));
    // The line clears the wall and the piers, and steps in while still beside the third log.
    expect(Math.abs(run.line[0][0]) + body / 2).toBeLessThan(run.wallM);
    expect(Math.abs(run.line[2][0]) + body / 2).toBeLessThan(run.pierM);
    expect(run.line[2][1] - body / 2).toBeGreaterThanOrEqual(run.pierNearZ - 1e-9);
    expect(run.line[1][1]).toBeLessThan(Math.max(...run.logs.map((l) => l.centre[2])));
  });

  it('a log never waits for the walker: its place is the same at a tick whatever he did', () => {
    const walked = playList(world, logList(run, 0), true);
    const stood = playList(world, { ...logList(run, 0), steps: [{ do: 'wait', seconds: walked.seconds }] });
    expect(stood.state.tick).toBe(walked.state.tick);
    const shapes = (p: Played) => movingOf(world, p.state).flatMap((m) => m.moving.shapes.filter((s) => s.touch));
    expect(shapes(walked)).toEqual(shapes(stood));
    if (standIn) run.logs.forEach((log, i) => expect(shapes(walked)[i].shape.centre[0]).toBeCloseTo(log.centre[0] + swingAt(run.swing, i, walked.seconds), 9));
  });

  it('at least five starts in a row, 0.1 s apart, reach the far side of the third log untouched, at walk.walkSpeedMps without stopping', () => {
    expect(all).toHaveLength(Math.round((SWINGS * run.swing.seconds) / APART_SECONDS));
    expect(best.length, `the starts that got through: ${all.map((s) => (s.untouched ? 'o' : 'x')).join('')}`).toBeGreaterThanOrEqual(IN_A_ROW);
    // Each of them walked the whole line at the walking speed, with no tick of standing after its start.
    const length = [[sillOf(run)[0], sillOf(run)[2]], ...run.line].reduce((sum, p, i, pts) => (i === 0 ? 0 : sum + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1])), 0);
    for (const s of all.slice(best.from, best.from + best.length)) {
      const walking = s.played.ticks - s.played.steps[0].ticks;
      expect(walking).toBeLessThanOrEqual(Math.ceil((length / cfg.walk.walkSpeedMps) * hz) + run.line.length);
      expect(s.played.events.filter((e) => e.kind === 'refused')).toEqual([]);
    }
  });

  it('one more start, outside that run, is hit and ends on the sill', () => {
    const hit = all.find((s, i) => (i < best.from || i >= best.from + best.length) && s.played.events.some((e) => e.kind === 'setBack'));
    expect(hit, 'a start outside the run that is hit').toBeDefined();
    const p = hit!.played;
    expect(p.events.filter((e) => e.kind === 'touch').length).toBeGreaterThan(0);
    expect(p.events.find((e) => e.kind === 'setBack')).toMatchObject({ id: run.row.id, point: run.row.point });
    expect(p.steps.at(-1)!.end).toBe('set back');
    expect(p.state.walker.feet).toEqual(sillOf(run));
    expect(p.state.walker.table.at).toBe(run.row.to);
    expect(p.state.walker.flashTicks).toBe(Math.round(cfg.danger.flashSeconds * hz));
  });

  it('on the axis no start gets through: the path points of the layout mark the way and are no rail', () => {
    const axis: [number, number][] = [[sillOf(run)[0], run.line.at(-1)![1]]];
    expect(starts(world, run, axis).filter((s) => s.untouched)).toEqual([]);
  });

  it(`runs on ${standIn ? 'the stand-in logs, until the unit\'s own swing is handed in' : 'the logs of the unit\'s own folder'}`, () => {
    expect(world.systems.length).toBeGreaterThan(0);
  });
});
