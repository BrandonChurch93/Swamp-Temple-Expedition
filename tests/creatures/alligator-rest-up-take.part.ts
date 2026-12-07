// The alligator's restUpM and the performer's whole take (the lead's note n2620 of Dec 4, 2026, 7:54 PM MT, point 1:
// "restUpM is a number of the drawing alone: it stays out of the state, and the take stays. Its test holds that the
// take's sum is the same with it and without it.").
//   Sum   the performer's whole take, played in the world as built, and played again in a world whose config has
//         creatures.alligator.build.restUpM at 0, is one and the same take: as many ticks, the same sum, and the
//         same state at its end. The sum is the one the build keeps of a take (tools/lib/kept-take-core.mjs,
//         `sumOf`): the sha256 of the take written with the keys of every object in order.
// The check was shown failing once on a broken copy, by hand: with creatures.alligator.build.escapeRestUpM at 0 in
// restUpM's place, a number that the state does hold (the two of the escape lie that far higher at their rests),
// the take has another sum.
// Since the lead's note n2710 of Dec 4, 2026, 9:57 PM MT (point 4: the two of the escape lower, drawing alone), the
// second playing has creatures.alligator.build.escapeDrawnDownM at 0 as well: both are numbers of the drawing alone,
// and one playing without them holds both.
// The take is the performer's (src/perform/), read here and not changed. In the world as built it is stepped once,
// by ./whole-take.ts, for this part and the parts beside it (the lead's note n2550, point 7); the second playing is
// this part's own. The file that vitest runs is ./whole-take.test.ts.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { makeWorld } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { buildOf } from '../../src/perform/numbers.ts';
import { perform } from '../../src/perform/take.ts';
import { alligatorNumbers } from '../../src/creatures/alligator/rig.ts';
import { sources } from './hall.ts';
import { WHOLE_MS, real, wholeTake } from './whole-take.ts';

/** The numbers this part holds: keys of creatures.alligator.build, each the drawing's alone. */
const KEYS = ['restUpM', 'escapeDrawnDownM'];

type Table = Record<string, unknown>;

/** The sources as read, with numbers of creatures.alligator.build changed. */
function withBuild(keys: readonly string[], value: number): typeof sources {
  const config = sources.config as unknown as { creatures: Table & { alligator: Table & { build: Table } } };
  const alligator = { ...config.creatures.alligator, build: { ...config.creatures.alligator.build, ...Object.fromEntries(keys.map((key) => [key, value])) } };
  return { ...sources, config: { ...config, creatures: { ...config.creatures, alligator } } } as unknown as typeof sources;
}

/** A value written with the keys of every object in order, as tools/lib/kept-take-core.mjs writes a take for its sum. */
function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value !== null && typeof value === 'object') return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${canonical((value as Table)[k])}`).join(',')}}`;
  return JSON.stringify(value);
}

/** The sum of a value: the sha256 of it so written. */
const sumOf = (value: unknown): string => createHash('sha256').update(canonical(value), 'utf8').digest('hex');

describe('the alligator drawn higher at its rest and the performer\'s whole take', () => {
  it('Sum: the take has the same count of ticks, the same sum and the same last state with restUpM and escapeDrawnDownM and with 0 in their place', () => {
    const asBuilt = alligatorNumbers(real) as unknown as Record<string, number>;
    for (const key of KEYS) expect(asBuilt[key]).toBeGreaterThan(0);
    const none = makeWorld(withBuild(KEYS, 0), gatherSystems());
    for (const key of KEYS) expect((alligatorNumbers(none) as unknown as Record<string, number>)[key]).toBe(0);
    const withIt = wholeTake();
    const without = perform(none, buildOf(none).wholeTake, sources.config.seed);
    const sums = { withIt: sumOf(withIt.take), without: sumOf(without.take) };
    console.log(`REST UP AND THE TAKE: with ${KEYS.map((key) => `${key} ${asBuilt[key]}`).join(' and ')}: ${withIt.played.ticks} ticks, sum ${sums.withIt}; with 0: ${without.played.ticks} ticks, sum ${sums.without}`);
    expect(without.played.ticks).toBe(withIt.played.ticks);
    expect(sums.without).toBe(sums.withIt);
    expect(sumOf(without.played.state)).toBe(sumOf(withIt.played.state));
  }, WHOLE_MS);
});
