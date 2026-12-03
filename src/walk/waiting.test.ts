// The table says what happens and the site does what the table says (the lead's ruling 1 of Dec 3, 2026, 9:00 AM
// MT). The table sets a walker back who waits where the water of the way out rises: in the states of each of its
// set-backs, and so on the point each of them puts him back to. This test holds the site to it: a walker made on
// the point of a set-back of the way out, who stands still, is set back by that row. The water that does it is the
// system's of the folder that owns the way out (src/scenes/); the walk only reads the event.
//
// The bound is no number of its own. The water of a room is at the eyes of a walker who stands after
// walk.build.escapeWaterStandingTimes times the room's time (./timing.ts), and a room's time is a part of the time
// the whole way out takes at walk.wadeSpeedMps. So within that many times the whole way's time, by the layout's
// path of the last area, he is set back at every one of its points.
import { describe, expect, it, vi } from 'vitest';
import { resolve } from 'node:path';
import type { World, WorldState } from './contract.ts';
import { awayFrom, moveToward } from './drive.ts';
import { topOf } from './geometry.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, movingOf, setBackPresets, stepState, stillInputs } from './state.ts';
import { gatherSystems } from './systems.ts';
import { SLOW_TEST_MS } from './testworld.ts';

// No test of this file fails by the machine's time alone (./testworld.ts): it steps the site tick by tick.
vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const cfg = sources.config;
const seed = cfg.seed;
const site = makeWorld(sources, gatherSystems());

/** The area of the way out: the last of the table, and its set-backs with the presets of their points. */
const out = site.table.areas[site.table.areas.length - 1];
const points = setBackPresets(site).filter((p) => out.setBacks.some((r) => r.id === p.row.id));

/** The ticks within which the water is at the eyes of a walker who stands, wherever on the way out he stands. */
function boundTicks(): number {
  const path = sources.layout.areas.filter((a) => a.unit === out.unit).flatMap((a) => a.path.map((s) => s.p));
  let metres = 0;
  for (let i = 1; i < path.length; i += 1) metres += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1], path[i][2] - path[i - 1][2]);
  return Math.ceil(cfg.walk.build.escapeWaterStandingTimes * (metres / cfg.walk.wadeSpeedMps) * cfg.clock.tickHz);
}

/** The tick at which a walker made on a set-back's point, who stands still, is set back by that row; -1 if never within the bound. */
function caughtAt(world: World, preset: string, row: string, bound: number): number {
  let s = makeState(world, seed, preset);
  for (let tick = 1; tick <= bound; tick += 1) {
    const stepped = stepState(world, s, stillInputs(world));
    if (stepped.events.some((e) => e.kind === 'setBack' && e.id === row)) return tick;
    s = stepped.state;
  }
  return -1;
}

describe('a walker who waits on the way out', () => {
  it('the way out has set-backs, each with the preset of its point, and the bound is a time of the layout and the config', () => {
    expect(out.setBacks.length).toBeGreaterThan(0);
    expect(points.map((p) => p.row.id)).toEqual(out.setBacks.map((r) => r.id));
    expect(boundTicks()).toBeGreaterThan(0);
  });

  it('is set back on the site at every set-back point of the way out where he stands still: the water rises there in the state the row puts him back to', { timeout: SLOW_TEST_MS }, () => {
    const bound = boundTicks();
    const never = points.map((p) => ({ state: p.row.to, row: p.row.id, tick: caughtAt(site, p.name, p.row.id, bound) })).filter((x) => x.tick < 0);
    expect(never.map((x) => `\`${x.state}\`: a walker who stands there is not set back by "${x.row}" within ${bound} ticks`)).toEqual([]);
  });

  it('a broken copy: on a world with no system no water rises, and he is set back at none of them', { timeout: SLOW_TEST_MS }, () => {
    const alone = makeWorld(sources, []);
    const bound = boundTicks();
    for (const p of points) expect(caughtAt(alone, p.name, p.row.id, bound), p.row.to).toBe(-1);
  });
});

// The lead's ruling of Dec 3, 2026, 10:04 AM MT: the water of the way out never falls, it rises or holds; in a room
// its ceiling is walk.build.escapeWaterHeldBelowEyesM under the eyes he will have on the lowest floor of the way out
// still ahead of him in that room. So he wades down a flight into deeper water, and a walker who keeps moving keeps
// that much over it. The rule is ./timing.ts (waterNext); the room's owner hands the eyes ahead in. This test holds
// the site to it in the first room: he waits at the altar as long as the water is still under that ceiling, then
// keeps going along the layout's path, down the steps, to the point of the next room.
describe('a walker who waited at the altar and then keeps going down the steps', () => {
  const below = cfg.walk.build.escapeWaterHeldBelowEyesM;
  const way = sources.layout.areas.filter((a) => a.unit === out.unit).flatMap((a) => a.path.map((s) => s.p));
  /**
   * Where a point lies on the way: the index of the stop it is, or of the stop at which the leg it lies on starts;
   * -1 where it lies on none. A set-back's point is the layout's own and need not be a stop of the path (the
   * layout's seventh pass moved a stop and left the point of the far door on its leg).
   */
  const at = (p: number[]): number => way.findIndex((w, i) => {
    if (w.every((v, k) => v === p[k])) return true;
    const next = way[i + 1];
    if (!next) return false;
    const leg = next.map((v, k) => v - w[k]);
    const share = leg.reduce((sum, v, k) => sum + v * (p[k] - w[k]), 0) / leg.reduce((sum, v) => sum + v * v, 0);
    return share > 0 && share < 1 && Math.hypot(...p.map((v, k) => v - (w[k] + share * leg[k]))) < 1e-9;
  });
  /** The room's stretch of the way: from its own point along the layout's path to the point of the next room. */
  const stretch = ((): number[][] => {
    if (points.length < 2) return [];
    const [from, to] = [at(points[0].row.point), at(points[1].row.point)];
    if (from < 0 || to < from) return [];
    const end = points[1].row.point;
    const stops = way.slice(from, to + 1);
    return stops[stops.length - 1].every((v, k) => v === end[k]) ? stops : [...stops, [end[0], end[1], end[2]]];
  })();
  /** The top of the water the systems move, as it stands in a state: the water of the way out. */
  const surfaceOf = (world: World, state: WorldState): number => Math.max(...movingOf(world, state).flatMap((m) => m.moving.waters.map((w) => topOf(w.shape))));

  /** What the walk through the room shows: how long he waited, and tick by tick as he goes the water's top and his eyes. */
  function waitsAndGoes(world: World): { waited: number; reached: boolean; setBacks: string[]; surface: number[]; eyes: number[] } {
    const still = stillInputs(world);
    const bound = boundTicks();
    const lowest = Math.min(...stretch.map((p) => p[1]));
    const ceiling = lowest + still.head.p[1] - below;
    let state = makeState(world, seed, points[0].name);
    // He waits while the water, one tick on, still stands under the ceiling of the room's lowest floor.
    let waited = 0;
    for (; waited < bound; waited += 1) {
      const next = stepState(world, state, still).state;
      if (!(surfaceOf(world, next) < ceiling)) break;
      state = next;
    }
    const shown = { waited, reached: false, setBacks: [] as string[], surface: [surfaceOf(world, state)], eyes: [state.walker.head.p[1]] };
    if (waited >= bound) return shown;
    for (const stop of stretch.slice(1)) {
      for (let n = 0; n < bound && awayFrom(state, [stop[0], stop[2]]) > 1e-6; n += 1) {
        const stepped = stepState(world, state, { ...still, move: moveToward(world, state, still, [stop[0], stop[2]]) });
        state = stepped.state;
        shown.setBacks.push(...stepped.events.flatMap((e) => (e.kind === 'setBack' ? [e.id] : [])));
        shown.surface.push(surfaceOf(world, state));
        shown.eyes.push(state.walker.head.p[1]);
      }
    }
    const end = stretch[stretch.length - 1];
    shown.reached = awayFrom(state, [end[0], end[2]]) <= 1e-6;
    return shown;
  }

  it('the first room of the way out has a stretch of the layout\'s path that goes down: its lowest floor lies under the floor of its point', () => {
    expect(stretch.length).toBeGreaterThan(1);
    expect(Math.min(...stretch.map((p) => p[1]))).toBeLessThan(stretch[0][1] - below);
  });

  it('is not set back on the site; the water never falls; and his eyes stay walk.build.escapeWaterHeldBelowEyesM or more over it all the way to the next room\'s point', { timeout: SLOW_TEST_MS }, () => {
    const shown = waitsAndGoes(site);
    // The water rises while he waits, up to the ceiling: he has waited, and not for the whole bound.
    expect(shown.waited).toBeGreaterThan(0);
    expect(shown.waited).toBeLessThan(boundTicks());
    expect(shown.reached).toBe(true);
    expect(shown.setBacks).toEqual([]);
    expect(shown.surface.filter((y, i) => i > 0 && y < shown.surface[i - 1]).length, 'ticks in which the water fell').toBe(0);
    expect(Math.min(...shown.eyes.map((e, i) => e - shown.surface[i]))).toBeGreaterThanOrEqual(below - 1e-9);
  });
});
