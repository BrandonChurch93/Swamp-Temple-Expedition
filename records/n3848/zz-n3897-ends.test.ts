// A scratch proof for note n3897 (the deputy to far, Dec 10, 2026, 9:13 PM MT), by node only: where each of the
// walk's lists of the escape (src/walk/escapelists.ts) ends, and its least margin to the water. Every list is
// played once and its inputs are stepped again from its preset. Written per list, as one JSON line: the ticks, the
// state of the table and the feet it ends at, its set-backs, how each step ended, the walk's own verdict, the sums
// (sha256) of its inputs, events and last state, and the least margin to the water: the walk sets a walker back
// when a rising water over his feet's place closes over his eyes (src/walk/state.ts), so the margin of a tick is
// the height of his eyes less the top of the highest moving water that holds his feet's place, in metres.
// Where the config has `units.escape.build.gapSteerInM`, the same is written with that number at 0.
// The same case runs on main's head and on the branch's head. Nothing is drawn. No part of the repo.
import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { World } from '../src/walk/contract.ts';
import { escapeLists, escapeVerdictOf } from '../src/walk/escapelists.ts';
import { inside, topOf } from '../src/walk/geometry.ts';
import { playList } from '../src/walk/play.ts';
import { readWalkSources } from '../src/walk/sources-node.ts';
import { makeState, makeWorld, movingOf, stepState } from '../src/walk/state.ts';
import { gatherSystems } from '../src/walk/systems.ts';

const LONG_MS = 60 * 60 * 1000;
const OUT = process.env.N3848_OUT ?? resolve(__dirname, '..', 'out', 'work', 'n3848');
const ROOT = resolve(__dirname, '..');
const sum = (text: string): string => createHash('sha256').update(text).digest('hex');

function linesOf(world: World): string[] {
  return escapeLists(world).map((l, i) => {
    const played = playList(world, l.list);
    const verdict = escapeVerdictOf(world, l, played);
    let state = makeState(world, l.list.seed ?? world.sources.config.seed, l.list.preset);
    let [leastM, leastAtTick, wetTicks] = [null as number | null, null as number | null, 0];
    for (const inputs of played.inputs) {
      state = stepState(world, state, inputs).state;
      const w = state.walker;
      const tops = movingOf(world, state).flatMap((m) => m.moving.waters).filter((x) => inside(x.shape, w.feet[0], w.feet[2])).map((x) => topOf(x.shape));
      if (tops.length === 0) continue;
      wetTicks += 1;
      const m = w.head.p[1] - Math.max(...tops);
      if (leastM === null || m < leastM) [leastM, leastAtTick] = [m, state.tick];
    }
    return JSON.stringify({
      list: i, name: l.name, walker: l.walker, ticks: played.ticks, endedIn: played.state.walker.table.at, feet: played.state.walker.feet,
      setBacks: verdict.setBacks, steps: played.steps.map((s) => s.end).join(','), verdict: verdict.verdict, why: verdict.why, standingTicks: verdict.standingTicks,
      leastMarginM: leastM, leastMarginAtTick: leastAtTick, ticksWithWaterOverHisPlace: wetTicks,
      inputs: sum(JSON.stringify(played.inputs)), events: sum(JSON.stringify(played.events)), lastState: sum(JSON.stringify(played.state)),
    });
  });
}

describe('note n3897: where the walk\'s lists of the escape end, and their least margin to the water', () => {
  it('plays every list, steps it again and writes where it ends', { timeout: LONG_MS }, () => {
    const sources = readWalkSources(ROOT);
    mkdirSync(OUT, { recursive: true });
    const lines = linesOf(makeWorld(sources, gatherSystems()));
    writeFileSync(resolve(OUT, 'ends.lines.txt'), `${lines.join('\n')}\n`);
    console.log(`N3897 ENDS lists ${lines.length}; all lines sha256 ${sum(lines.join('\n'))}`);
    const units = sources.config.units as unknown as Record<string, { build: Record<string, unknown> }>;
    if (units.escape.build.gapSteerInM !== undefined) {
      const sources0 = { ...sources, config: { ...sources.config, units: { ...units, escape: { ...units.escape, build: { ...units.escape.build, gapSteerInM: 0 } } } } } as unknown as typeof sources;
      const lines0 = linesOf(makeWorld(sources0, gatherSystems()));
      writeFileSync(resolve(OUT, 'ends0.lines.txt'), `${lines0.join('\n')}\n`);
      console.log(`N3897 ENDS with units.escape.build.gapSteerInM at 0: lists ${lines0.length}; all lines sha256 ${sum(lines0.join('\n'))}`);
    } else console.log('N3897 ENDS the config has no units.escape.build.gapSteerInM');
    expect(lines.length).toBeGreaterThan(0);
  });
});
