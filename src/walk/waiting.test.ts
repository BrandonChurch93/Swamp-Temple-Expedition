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
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import type { World } from './contract.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, setBackPresets, stepState, stillInputs } from './state.ts';
import { gatherSystems } from './systems.ts';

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

  it('is set back on the site at every set-back point of the way out where he stands still: the water rises there in the state the row puts him back to', { timeout: 300000 }, () => {
    const bound = boundTicks();
    const never = points.map((p) => ({ state: p.row.to, row: p.row.id, tick: caughtAt(site, p.name, p.row.id, bound) })).filter((x) => x.tick < 0);
    expect(never.map((x) => `\`${x.state}\`: a walker who stands there is not set back by "${x.row}" within ${bound} ticks`)).toEqual([]);
  });

  it('a broken copy: on a world with no system no water rises, and he is set back at none of them', { timeout: 300000 }, () => {
    const alone = makeWorld(sources, []);
    const bound = boundTicks();
    for (const p of points) expect(caughtAt(alone, p.name, p.row.id, bound), p.row.to).toBe(-1);
  });
});
