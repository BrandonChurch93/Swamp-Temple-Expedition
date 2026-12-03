// The start of the walk (the lead's ruling of Dec 3, 2026, 5:08 AM MT): a cue is set off by the one who draws its
// source, at the source's place. The table names the state each cue belongs to; no row leads to its first state, so
// the cues of the start and of a beat on the first state have no act to go with. These tests hold that the walk
// sets off none of them, that `beginsWalk` is true at the one tick that begins the walk and at no other, and that
// a system which asks it sets its cue off once, where it says. The cues are read from the table, never from a copy.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import type { System, TickEvent, Vec3, WorldState } from './contract.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, setBackPresets, stepState, stillInputs } from './state.ts';
import { allActs, allBeats, allSetBacks, allStates } from './table.ts';
import { beginsWalk } from './timing.ts';

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const seed = sources.config.seed;
const SOURCE = 'source';
/** A system that draws the source of every cue of the start: it sets each off as the walk begins, at its own place. */
const drawsTheSource = (place: (before: WorldState) => Vec3): System<{ idle: true }> => ({
  name: SOURCE,
  make: () => ({ idle: true }),
  step: (slot, ctx) => {
    if (beginsWalk(ctx.world, ctx.before)) for (const cue of startCues) ctx.cue(cue, place(ctx.before));
    return slot;
  },
});
const bare = makeWorld(sources, []);
const table = bare.table;
const firstUnit = allStates(table).find((s) => s.id === table.first)!.unit;
/** The beats that hang on the first state. */
const firstBeats = allBeats(table).filter((b) => 'state' in b.on && b.on.state === table.first);
const startCues = [...table.start.cues, ...firstBeats.flatMap((b) => b.cues ?? [])];
const cuesIn = (events: readonly TickEvent[]) => events.flatMap((e) => (e.kind === 'cue' ? [e] : []));
/** Every preset a state can be made at: the units, and the points of the set-backs. */
const presets = [...Object.keys(sources.config.units), ...setBackPresets(bare).map((x) => x.name)];

describe('the cues of the start of the walk', () => {
  it('are there to guard: the start names a cue, a beat with a cue hangs on the first state, and each is in the sound list', () => {
    expect(table.start.cues.length).toBeGreaterThan(0);
    expect(firstBeats.flatMap((b) => b.cues ?? []).length).toBeGreaterThan(0);
    const ids = new Set(sources.cues.map((c) => c.id));
    for (const cue of startCues) expect(ids.has(cue), cue).toBe(true);
  });

  it('have no row to go with: no act and no set-back of the table leads to its first state', () => {
    expect(allActs(table).filter((a) => a.to === table.first).map((a) => a.id)).toEqual([]);
    expect(allSetBacks(table).filter((s) => s.to === table.first).map((s) => s.id)).toEqual([]);
  });

  it('are not set off by the walk itself: with no system that draws their source, no tick names one', () => {
    let s = makeState(bare, seed, firstUnit);
    expect(s.walker.table.at).toBe(table.first);
    for (let i = 0; i < sources.config.clock.tickHz; i += 1) {
      const next = stepState(bare, s, stillInputs(bare));
      expect(cuesIn(next.events).filter((e) => startCues.includes(e.cue)), `tick ${next.state.tick}`).toEqual([]);
      s = next.state;
    }
  });

  it('`beginsWalk` is true before the first tick of a state made in the first state, and false after it', () => {
    const made = makeState(bare, seed, firstUnit);
    expect(beginsWalk(bare, made)).toBe(true);
    let s = made;
    for (let i = 0; i < 3; i += 1) {
      s = stepState(bare, s, stillInputs(bare)).state;
      expect(s.walker.table.at).toBe(table.first);
      expect(beginsWalk(bare, s), `tick ${s.tick}`).toBe(false);
    }
  });

  it('`beginsWalk` is false for a state made anywhere else', () => {
    const elsewhere = presets.map((preset) => makeState(bare, seed, preset)).filter((made) => made.walker.table.at !== table.first);
    expect(elsewhere.length).toBeGreaterThan(0);
    for (const made of elsewhere) expect(beginsWalk(bare, made), made.preset).toBe(false);
  });

  it('a system that draws the source sets each off once, at the place it gives, and at no later tick', () => {
    const place = (before: WorldState): Vec3 => [before.walker.feet[0], before.walker.feet[1], before.walker.feet[2] - 1];
    const world = makeWorld(sources, [drawsTheSource(place)]);
    const made = makeState(world, seed, firstUnit);
    const first = stepState(world, made, stillInputs(world));
    expect(first.state.tick).toBe(1);
    expect(cuesIn(first.events).filter((e) => e.from === SOURCE).map((e) => [e.cue, e.p])).toEqual(startCues.map((cue) => [cue, place(made)]));
    let s = first.state;
    for (let i = 0; i < 3; i += 1) {
      const next = stepState(world, s, stillInputs(world));
      expect(cuesIn(next.events).filter((e) => e.from === SOURCE), `tick ${next.state.tick}`).toEqual([]);
      s = next.state;
    }
  });

  it('a system that draws the source sets none off in a state made anywhere else', () => {
    const world = makeWorld(sources, [drawsTheSource((before) => before.walker.feet)]);
    for (const preset of presets) {
      const made = makeState(world, seed, preset);
      if (made.walker.table.at === table.first) continue;
      expect(cuesIn(stepState(world, made, stillInputs(world)).events).filter((e) => e.from === SOURCE), preset).toEqual([]);
    }
  });
});
