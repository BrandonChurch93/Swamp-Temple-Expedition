// The performer's whole take, stepped once for every test of this folder that watches it (the lead's note n2550 of
// Dec 4, 2026, point 7: "one stepped take, shared by them"). A test hands in what it does at each tick before the
// take is played; the take is then played once, in the world as built, and each tick is handed to every watcher in
// the order they came. What a watcher is handed is what `perform` hands: the state before the tick, the tick's
// inputs and the state after it. The take is the performer's (src/perform/), read here and not changed.
import { beforeAll } from 'vitest';
import type { World } from '../../src/walk/contract.ts';
import { makeWorld } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { buildOf } from '../../src/perform/numbers.ts';
import { perform } from '../../src/perform/take.ts';
import { sources } from './hall.ts';

/** How long the take may take with all its watchers, in ms: the tests' own. */
export const WHOLE_MS = 1500000;

/** The world as built. */
export const real: World = makeWorld(sources, gatherSystems());

/** What a watcher does at a tick: as `perform` hands it. */
export type EachTick = NonNullable<Parameters<typeof perform>[3]>;

const watchers: EachTick[] = [];
let played: ReturnType<typeof perform> | null = null;

/** Hands in a watcher: called while the file is read, before any test runs. */
export function watchWholeTake(each: EachTick): void {
  if (played !== null) throw new Error('the whole take is played already: a watcher comes too late');
  watchers.push(each);
}

/** The take as it was played: for what a test reads of its end (the performer's events). */
export function wholeTake(): ReturnType<typeof perform> {
  if (played === null) throw new Error('the whole take is not played yet');
  return played;
}

beforeAll(() => {
  played = perform(real, buildOf(real).wholeTake, sources.config.seed, (was, inputs, state) => {
    for (const each of watchers) each(was, inputs, state);
  });
}, WHOLE_MS);
