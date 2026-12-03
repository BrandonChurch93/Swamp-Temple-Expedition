// The near half of the route as one (src/scenes/): the list of the units' systems, the config paths the scenes
// read held to the code, the floors from the boat to the door without a gap, and the acts of the table: each
// scene reports its own once and none that is the hands' to report (the lead's ruling of Dec 3, 2026, 2:43 AM MT).
import { describe, expect, it } from 'vitest';
import { configPaths } from '../../src/scenes/config-paths.ts';
import { buildOf, shapeOf, thingOf } from '../../src/scenes/area.ts';
import { UNIT as CROSSING } from '../../src/scenes/crossing/system.ts';
import { cutRow } from '../../src/scenes/cut.ts';
import { UNIT as LANDING, toolShape, type LandingBuild } from '../../src/scenes/landing/system.ts';
import { reachAt } from '../../src/scenes/reach.ts';
import { systems } from '../../src/scenes/systems.ts';
import { configPaths as walkPaths } from '../../src/walk/config-paths.ts';
import type { TickEvent, TickInputs, Vec3, World } from '../../src/walk/contract.ts';
import type { WalkConfig } from '../../src/walk/sources.ts';
import { makeState, makeWorld, stillInputs } from '../../src/walk/state.ts';
import { actsIn, drawn, handAt, lastStateOf, pathFaults, pathOf, refusedIn, SEED, sources, stateIn, statesOnTheWay, swing, tick, walkTo, world } from './checks.ts';

/** Where the layout and the build have the things that are found in the near half, by the unit they lie in. */
const foundAt: Record<string, Vec3[]> = {
  [LANDING]: Object.keys(buildOf<LandingBuild>(sources, LANDING).tools).map((tool) => toolShape(sources, tool).centre),
  [CROSSING]: [shapeOf(thingOf(sources, CROSSING, 'disc')).centre],
};

const NEAR = configPaths.filter((p) => /^units\.[^.]+\.build$/.test(p)).map((p) => p.split('.')[1]);

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
const isObject = (v: unknown): v is { [key: string]: Json } => v !== null && typeof v === 'object' && !Array.isArray(v);

/** The config cut down to a list of paths, as the page carries it. */
function cutTo(config: unknown, paths: readonly string[]): WalkConfig {
  const cut = (value: { [key: string]: Json }, before: string): { [key: string]: Json } => {
    const out: { [key: string]: Json } = {};
    for (const [key, v] of Object.entries(value)) {
      const here = `${before}${key}`;
      if (paths.includes(here)) out[key] = JSON.parse(JSON.stringify(v)) as Json;
      else if (isObject(v) && paths.some((p) => p.startsWith(`${here}.`))) out[key] = cut(v, `${here}.`);
    }
    return out;
  };
  return cut(JSON.parse(JSON.stringify(config)) as { [key: string]: Json }, '') as unknown as WalkConfig;
}

/** All that the near scenes make of a config, as bytes: the ground, and at each unit the state, the drawing, the reach, a walk and swings. */
function made(config: WalkConfig): string {
  const of: World = makeWorld({ ...sources, config }, systems.filter((s) => NEAR.includes(s.name)));
  const out: unknown[] = [of.ground];
  for (const unit of NEAR) {
    const state = makeState(of, SEED, unit);
    const path = pathOf(unit);
    const walked = walkTo(state, path[path.length - 1], { maxTicks: 90, of });
    out.push(state, walked.walker.feet, reachAt(of, state));
    for (const s of statesOnTheWay(unit)) {
      const at = stateIn(unit, s, of);
      let now = at;
      for (let i = 0; i < 4; i++) {
        const inputs: TickInputs = { ...stillInputs(of), grip: { main: i % 2 === 0, other: i % 2 === 0 }, hands: { main: { p: [0.3 * (i % 2), 1, -0.4], q: [0, 0, 0, 1] }, other: { p: [-0.3 * (i % 2), 1.2, -0.4], q: [0, 0, 0, 1] } } };
        now = tick(now, inputs, [], of);
      }
      out.push(at.slots, now.slots, now.walker.table.at);
    }
  }
  return JSON.stringify(out);
}

describe('the near half of the route', () => {
  it('has one system for each unit folder, named as its folder', () => {
    for (const unit of NEAR) expect(systems.filter((s) => s.name === unit).length, unit).toBe(1);
    expect(new Set(systems.map((s) => s.name)).size).toBe(systems.length);
    expect(NEAR.length).toBeGreaterThan(0);
  });

  it('reads no key of the config that its list of paths does not name, and names none that it does not read', () => {
    const whole = made(sources.config);
    const all = [...new Set([...walkPaths, ...configPaths])];
    expect(made(cutTo(sources.config, all))).toBe(whole);
    for (const path of configPaths.filter((p) => !walkPaths.includes(p))) {
      let other: string;
      try { other = made(cutTo(sources.config, all.filter((p) => p !== path))); } catch (e) { other = `fails: ${(e as Error).message}`; }
      expect(other, path).not.toBe(whole);
    }
  });

  it('holds the walker from the boat through the open door, across every seam between the areas', () => {
    const last = NEAR[NEAR.length - 1];
    const sorted = [...NEAR].sort((a, b) => sources.layout.areas.findIndex((x) => x.unit === a) - sources.layout.areas.findIndex((x) => x.unit === b));
    expect(pathFaults(stateIn(sorted[0], lastStateOf(sorted[sorted.length - 1])), sorted.flatMap((unit) => pathOf(unit)))).toEqual([]);
    expect(last).toBeDefined();
  });

  it('reports no act that is the hands to report, and no act of its own in a state that does not name it', () => {
    let reaches = 0;
    for (const unit of NEAR) {
      for (const stateId of statesOnTheWay(unit)) {
        const state = stateIn(unit, stateId);
        const events: TickEvent[] = [];
        // No scene hands over a shape for an act of the hands (the lead's ruling of 6:01 AM MT), and a hand that
        // closes and opens where a thing is found has the scene report nothing.
        expect(reachAt(world, state).filter((r) => r.unit === unit && r.by !== 'scene'), stateId).toEqual([]);
        for (const p of foundAt[unit] ?? []) {
          reaches += 1;
          for (const hand of ['main', 'other'] as const) {
            let now = tick(state, { ...handAt(state, hand, p), grip: { main: hand === 'main', other: hand === 'other' } }, events);
            now = tick(now, handAt(now, hand, p), events);
          }
        }
        expect(actsIn(events), stateId).toEqual([]);
        expect(refusedIn(events), stateId).toEqual([]);
      }
    }
    expect(reaches).toBeGreaterThan(0);
    // Swings at the vines of a unit in a state before the one its cut starts from cut nothing.
    for (const unit of NEAR) {
      let row;
      try { row = cutRow(world, unit).row; } catch { continue; }
      const before = statesOnTheWay(unit).filter((s) => s !== row.from && statesOnTheWay(unit).indexOf(s) < statesOnTheWay(unit).indexOf(row.from));
      for (const stateId of before) {
        const events: TickEvent[] = [];
        swing(stateIn(unit, stateId), unit, 'main', 8, events);
        swing(stateIn(unit, stateId), unit, 'other', 8, events);
        expect(actsIn(events), stateId).toEqual([]);
      }
    }
  });

  it('draws the same frame of every near unit from the same tick', () => {
    const run = () => JSON.stringify(NEAR.map((unit) => statesOnTheWay(unit).map((s) => drawn(unit, stateIn(unit, s)))));
    expect(run()).toBe(run());
  });
});
