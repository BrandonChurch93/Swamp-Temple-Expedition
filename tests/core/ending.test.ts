// The end of the walk and a start again (the deputy's note n3778 of Dec 10, 2026, task 2: what a person needs to
// walk it through without the take). The table of the walk has one state that no act leaves (the last look back
// done). Until now the engine did nothing there: no word that the walk is over, and no way to start again but to
// load the page anew.
//
// What is read here, by name:
//   - the walk's table: allStates(table) and allActs(table) of src/walk/table.ts, and the state's own field
//     `walker.table.at` (the id of the state row the table stands in);
//   - the engine's function `walkSeam(...).ended(state)` of src/capture/walked.ts: true where the table stands in
//     a state that no act of the table leaves;
//   - the engine's `Ending` of src/capture/ending.ts: what the page tells once at the end (ENDED_WORDS), and the
//     one key that starts the walk again there (AGAIN_KEY), and nowhere else.
// The performer's whole take is played once in node, as `npm run perform -- --take whole` plays it, and the seam
// is asked at the state before the first tick and after every tick. No page, nothing drawn.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { viewCameras } from '../../src/build/view-cameras.ts';
import { AGAIN_KEY, ENDED_WORDS, Ending } from '../../src/capture/ending.ts';
import { ESCAPE_START_PRESET, START_PRESET } from '../../src/capture/presets.ts';
import { walkSeam } from '../../src/capture/walked.ts';
import { gatherDrawings, gatherHandsSlots, gatherRigSlots } from '../../src/capture/world.ts';
import { buildOf } from '../../src/perform/numbers.ts';
import { perform } from '../../src/perform/take.ts';
import type { WorldState } from '../../src/walk/contract.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { enterPresets, makeState, makeWorld, setBackPresets } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { allActs, allStates } from '../../src/walk/table.ts';

const ROOT = resolve(__dirname, '..', '..');
const CONFIG = JSON.parse(readFileSync(resolve(ROOT, 'config', 'showcase.json'), 'utf8'));
const LAYOUT = JSON.parse(readFileSync(resolve(ROOT, ...CONFIG.world.layout.path.split('/')), 'utf8'));
const world = makeWorld(readWalkSources(ROOT), gatherSystems());
/** The seam of the page: every folder's drawing, as src/capture/walked.ts lays it (loadWorld), without the look's hook. */
const page = walkSeam(world, gatherDrawings(), { roundSides: CONFIG.engine.standInRoundSidesCount, rigSlots: gatherRigSlots(), handsSlots: gatherHandsSlots(), viewCameras: viewCameras(CONFIG, LAYOUT) });

/** Every preset the walk can enter by: the start, each unit's, the escape's, the set-back points, the states entered by name. */
const PRESETS: string[] = [...new Set([START_PRESET, ...Object.keys(CONFIG.units), ESCAPE_START_PRESET, ...setBackPresets(world).map((p) => p.name), ...enterPresets(world).map((p) => p.name)])];

/** The states of the table that no act leaves for another state. */
function lastStates(): string[] {
  const acts = allActs(world.table);
  return allStates(world.table).filter((s) => !acts.some((a) => a.from === s.id && a.to !== s.id)).map((s) => s.id);
}

/** The same state with its table standing in another row: what the walk's own acts would make of it, in small. */
const standingIn = (state: WorldState, at: string): WorldState => ({ ...state, walker: { ...state.walker, table: { ...state.walker.table, at } } });

describe('the end of the walk, as the engine tells it', () => {
  it('the table has one state that no act leaves, and it is the last state of its last area', () => {
    const last = lastStates();
    const states = allStates(world.table);
    expect(last).toEqual([states[states.length - 1].id]);
  });

  it('the seam says the walk has ended where the table stands in that state, and at no preset the walk can enter by', () => {
    expect(typeof page.ended).toBe('function');
    for (const name of PRESETS) expect(page.ended!(makeState(world, CONFIG.seed, name)), name).toBe(false);
    const start = makeState(world, CONFIG.seed, START_PRESET);
    expect(page.ended!(standingIn(start, lastStates()[0]))).toBe(true);
    // Every other state of the table is not the end.
    for (const s of allStates(world.table)) if (s.id !== lastStates()[0]) expect(page.ended!(standingIn(start, s.id)), s.id).toBe(false);
  });
});

describe('what the page does at the end: the words once, and one key that starts the walk again', () => {
  it('says nothing while the walk has not ended', () => {
    const ending = new Ending();
    expect(ending.after(false)).toBeNull();
    expect(ending.after(false)).toBeNull();
  });

  it('gives the words once when the walk ends, and not again at the ticks that follow', () => {
    const ending = new Ending();
    expect(ending.after(false)).toBeNull();
    expect(ending.after(true)).toBe(ENDED_WORDS);
    expect(ending.after(true)).toBeNull();
    expect(ending.after(true)).toBeNull();
  });

  it('the words name the key, and call the walk nothing it is not', () => {
    expect(ENDED_WORDS).toContain(AGAIN_KEY);
    expect(ENDED_WORDS).not.toMatch(/\b(game|level|player)\b/i);
  });

  it('the key starts the walk again only at the end; before the end it does nothing, and no other key does anything', () => {
    const ending = new Ending();
    expect(ending.again(AGAIN_KEY, false)).toBe(false);
    expect(ending.again('KeyW', true)).toBe(false);
    expect(ending.again('Space', true)).toBe(false);
    expect(ending.again(AGAIN_KEY, true)).toBe(true);
  });

  it('after a start again the end is told once more when it is reached once more', () => {
    const ending = new Ending();
    expect(ending.after(true)).toBe(ENDED_WORDS);
    expect(ending.again(AGAIN_KEY, true)).toBe(true);
    expect(ending.after(false)).toBeNull();
    expect(ending.after(true)).toBe(ENDED_WORDS);
  });
});

describe('through the performer\'s whole take, from the page\'s start to the last state', () => {
  /** Whether the seam said ended, at the state before the first tick and after every tick. */
  const said: boolean[] = [];
  let lastAt = '';
  let toldAt: number[] = [];

  beforeAll(() => {
    const ending = new Ending();
    const see = (state: WorldState): void => {
      const ended = page.ended!(state);
      said.push(ended);
      if (ending.after(ended) !== null) toldAt.push(state.tick);
      lastAt = state.walker.table.at;
    };
    perform(world, buildOf(world).wholeTake, world.sources.config.seed, (was, _inputs, state) => {
      if (said.length === 0) see(was);
      see(state);
    });
  }, 600000);

  it('the walk has not ended at the start, has ended at the take\'s last tick, and once ended it stays ended', () => {
    expect(said.length).toBeGreaterThan(1);
    expect(said[0]).toBe(false);
    expect(said[said.length - 1]).toBe(true);
    expect(lastAt).toBe(lastStates()[0]);
    const first = said.indexOf(true);
    expect(first).toBeGreaterThan(0);
    expect(said.slice(first).every((x) => x)).toBe(true);
    console.log(`the whole take: ${said.length - 1} ticks; the walk has ended from tick ${first} on, in the state ${lastAt}`);
  });

  it('the page would tell the end once in the whole take, at the tick the walk ends', () => {
    expect(toldAt).toEqual([said.indexOf(true)]);
  });
});
