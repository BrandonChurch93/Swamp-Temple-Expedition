// A preset that starts the world in a state of the table by that state's own id (types.ts, StateRow.enters; the
// lead's note n3041 of Dec 5, 2026, 1:33 PM MT: "Lay one preset row that starts the world at the fight: the webs
// cut, the spider down and reared as in picture S08, the walker at his stand, no inputs needed."). These tests
// hold, on the page's own world: the table has the row, at the state the step back leaves from; its stop is the
// one the layout's path backs the walker up to, read from world/layout.json; the world made at it stands in that
// state, the walker at that stop and facing along the path, the creature the fight is with reared; with no
// inputs it stays so for the ticks counted below; and every other preset stands where it stood. Every name
// comes from the table.
import { describe, expect, it, vi } from 'vitest';
import { resolve } from 'node:path';
import { headingOf } from './geometry.ts';
import { readWalkSources } from './sources-node.ts';
import { enterPresets, makeState, makeWorld, presetPlace, setBackPresets, slotOf, stepState, stillInputs, tableAt } from './state.ts';
import { gatherSystems } from './systems.ts';
import { allActs, allStates } from './table.ts';
import { SLOW_TEST_MS } from './testworld.ts';

vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const seed = sources.config.seed;
const world = makeWorld(sources, gatherSystems());
const table = world.table;
/** The step of the fight, the state it leaves from, the act that hits, and the creature it hits. */
const step = allActs(table).find((a) => a.step !== undefined)!;
const row = allStates(table).find((s) => s.id === step.from)!;
const hit = allActs(table).find((a) => a.hits !== undefined)!;
const area = sources.layout.areas.find((a) => a.unit === row.unit)!;
/** The stop the path backs up to, read here from the layout: the first that lies nearer to the path's first point than the one before it. */
const far = area.path.map((s) => Math.hypot(s.p[0] - area.path[0].p[0], s.p[2] - area.path[0].p[2]));
const backedTo = far.findIndex((d, i) => i > 0 && d < far[i - 1]);

describe('a preset that enters a state of the table by its own id', () => {
  it('the table has one: the state the step back of the fight leaves from, at the stop the layout\'s path backs the walker up to', () => {
    expect(backedTo).toBeGreaterThan(0);
    expect(row.enters).toEqual({ stop: backedTo });
    expect(enterPresets(world).map((p) => p.name)).toEqual([row.id]);
    expect(setBackPresets(world).map((p) => p.name)).not.toContain(row.id);
  });

  it('the world made at it stands in that state, the walker at that stop and facing along the path, the webs cut and the creature reared', () => {
    const made = makeState(world, seed, row.id);
    const at = area.path[backedTo].p;
    const next = area.path[backedTo + 1].p;
    expect(made.walker.table.at).toBe(row.id);
    expect(made.walker.feet[0]).toBeCloseTo(at[0], 9);
    expect(made.walker.feet[2]).toBeCloseTo(at[2], 9);
    expect(made.walker.rig.yawDeg).toBeCloseTo(headingOf(next[0] - at[0], next[2] - at[2]), 9);
    expect(made.walker.feet).not.toEqual(presetPlace(sources, row.unit).p);
    // The table came here along the outline, as at every preset: the cut into the webs is behind him, and the creature is made to fit.
    expect(tableAt(world, seed, row.id)).toEqual(made.walker.table);
    expect(slotOf<{ action: string }>(made, hit.hits as string).action).toBe('rear');
  });

  it('with no inputs it stays so for a second and more, and not for ever: the table in that state, the creature reared, the walker where he was made', () => {
    const hz = sources.config.clock.tickHz;
    const reared = (s: typeof made): boolean => s.walker.table.at === row.id && slotOf<{ action: string }>(s, hit.hits as string).action === 'rear';
    const made = makeState(world, seed, row.id);
    let state = made;
    let held = 0;
    while (held < 60 * hz && reared(state)) { state = stepState(world, state, stillInputs(world)).state; if (reared(state)) held += 1; }
    expect(held).toBeGreaterThanOrEqual(hz);
    expect(held).toBeLessThan(60 * hz);
    // Halfway through, he has not moved from his stand.
    let half = made;
    for (let i = 0; i < Math.floor(held / 2); i += 1) half = stepState(world, half, stillInputs(world)).state;
    expect(reared(half)).toBe(true);
    expect(half.walker.feet[0]).toBeCloseTo(made.walker.feet[0], 6);
    expect(half.walker.feet[2]).toBeCloseTo(made.walker.feet[2], 6);
  });

  it('a state that no preset enters is no preset: its id falls to the start of its unit, as before', () => {
    const other = allStates(table).find((s) => s.unit === row.unit && s.enters === undefined && s.id === step.to)!;
    const made = makeState(world, seed, other.id);
    const first = makeState(world, seed, row.unit);
    expect(made.walker.table.at).toBe(first.walker.table.at);
    expect(made.walker.table.at).not.toBe(other.id);
    expect(made.walker.feet).toEqual(first.walker.feet);
  });

  it('the preset of its unit and the set-backs\' presets stand where they stood: none of them is made in that state at that stop', () => {
    const at = area.path[backedTo].p;
    for (const name of [row.unit, ...setBackPresets(world).map((p) => p.name)]) {
      const made = makeState(world, seed, name);
      expect(made.walker.table.at, name).not.toBe(row.id);
      if (name === row.unit) expect(made.walker.feet).toEqual(presetPlace(sources, row.unit).p.map((v, i) => (i === 1 ? made.walker.feet[1] : v)));
      expect([made.walker.feet[0], made.walker.feet[2]], name).not.toEqual([at[0], at[2]]);
    }
  });
});
