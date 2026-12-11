// The whole take held to the limits of a person (./person.ts; the deputy's note n3788 of Dec 10, 2026, point 1).
// A measure, said in the log line by line: which act of the route a person of these measures loses first, as the
// take does it. It holds only what must hold for the measure to mean anything: the take played again with no limit
// is the take, and a limit that moves nothing loses nothing. It asks nothing of what the limits take: that is read.
// A list played blind cannot wait or step nearer as a person would: an act named lost is lost AS THE TAKE DOES IT.
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { START_PRESET } from '../capture/presets.ts';
import { buildOf } from './numbers.ts';
import { worldOf } from './perform-node.ts';
import { actsOf, everyLost, limited, personNumbers, playAsPerson, type PersonLimits, type PersonResult, type Take } from './person.ts';
import { perform, type Performed } from './take.ts';

const root = resolve(import.meta.dirname, '..', '..');
const world = worldOf(root);
const numbers = personNumbers(world);
/** No limit by the clock on the wall for a play of the take (./whole.test.ts, NO_CLOCK). */
const NO_CLOCK = 0;
const m = (x: number): string => x.toFixed(3);

let run: Performed;
let take: Take;
const none: PersonLimits = { headLeastM: null, handLeastM: null, reachMostM: null, neckBelowEyesM: numbers.shoulderBelowEyesM };

const said = (name: string, result: PersonResult): string =>
  `a person's limits, ${name}: ${result.changedTicks} ticks moved by the limit; ${result.came} of the take's ${result.of} acts come in their turn; ` +
  (result.lost === null ? 'none is lost' : `the first lost: \`${result.lost.act}\` (the take has it at tick ${result.lost.tick}, in \`${result.lost.stoodIn}\`)`) +
  `; the play ends in \`${result.endedIn}\` with ${result.setBacks} set-backs and ${result.refused} refused.` +
  (result.firstSetBack === null ? '' : ` The first set-back: \`${result.firstSetBack.id}\` by ${result.firstSetBack.by}, at tick ${result.firstSetBack.tick}, in \`${result.firstSetBack.stoodIn}\`.`);

describe('the whole take held to the limits of a person', () => {
  beforeAll(() => {
    run = perform(world, buildOf(world).wholeTake);
    take = { preset: START_PRESET, seed: world.sources.config.seed, inputs: run.performer.inputs, acts: actsOf(run.played), stood: run.played.stood };
  }, NO_CLOCK);

  it('names the numbers it takes and where each is read', () => {
    console.log(
      `a person's limits, the numbers (config/showcase.json): eyes standing ${m(numbers.eyeHeightM)} m (walk.eyeHeightM); the lowered head of a desktop ${m(numbers.loweredHeadM)} m (engine.desktopLoweredHeadM); ` +
      `a duck ${m(numbers.duckM)} m (performer.build.duckM), so a head that ducks and goes no lower stands at ${m(numbers.eyeHeightM - numbers.duckM)} m; an arm ${m(numbers.armM)} m from the shoulder to the hand ` +
      `(units.logrun.build.armStepLengths x walk.stepLengthM); a shoulder ${m(numbers.shoulderToSideM)} m to the side, ${m(numbers.shoulderBehindM)} m behind and ${m(numbers.shoulderBelowEyesM)} m under the eyes (hands.build.arm); ` +
      `so a hand is at the most ${m(numbers.reachMostM)} m from the point between the shoulders; a hand is never under the floor he stands on (0 m in the rig's frame).`,
    );
    const heads = take.inputs.map((row) => row.head.p[1]);
    const hands = take.inputs.flatMap((row) => [row.hands.main.p[1], row.hands.other.p[1]]);
    const reach = take.inputs.flatMap((row) => (['main', 'other'] as const).map((name) => Math.hypot(row.hands[name].p[0] - row.head.p[0], row.hands[name].p[1] - (row.head.p[1] - numbers.shoulderBelowEyesM), row.hands[name].p[2] - row.head.p[2])));
    const least = (list: number[]): number => list.reduce((a, b) => Math.min(a, b), Infinity);
    const most = (list: number[]): number => list.reduce((a, b) => Math.max(a, b), -Infinity);
    console.log(`a person's limits, the take as it is (${take.inputs.length} ticks, ${take.acts.length} acts of the table): the head ${m(least(heads))} to ${m(most(heads))} m over his floor; a hand ${m(least(hands))} m over it at the least; a hand ${m(most(reach))} m from the point between the shoulders at the most.`);
    expect(numbers.reachMostM).toBeGreaterThan(numbers.armM);
    expect(take.acts.length).toBeGreaterThan(0);
  });

  it('is the take itself where no limit is laid on it, and a limit that moves nothing loses nothing', () => {
    const plain = playAsPerson(world, take, none);
    console.log(said('none', plain));
    expect(plain.changedTicks).toBe(0);
    expect(plain.lost).toBeNull();
    expect(plain.endedIn).toBe(run.played.state.walker.table.at);
    expect(plain.played.events.length).toBe(run.played.events.length);
    // A limit wider than the take ever goes moves no tick: the same rows come back, not copies.
    const wide: PersonLimits = { headLeastM: -10, handLeastM: -10, reachMostM: 100, neckBelowEyesM: numbers.shoulderBelowEyesM };
    expect(take.inputs.every((row) => limited(row, wide) === row)).toBe(true);
  }, NO_CLOCK);

  const together = (headLeastM: number): PersonLimits => ({ headLeastM, handLeastM: 0, reachMostM: numbers.reachMostM, neckBelowEyesM: numbers.shoulderBelowEyesM });
  const lostSaid = (name: string, found: ReturnType<typeof everyLost>): void => {
    console.log(said(`${name}, at the last play`, found.last));
    console.log(`a person's limits, ${name}: ${found.lost.length} act(s) lost, each with its own ticks then left free: ${found.lost.map((row) => `\`${row.act}\` (tick ${row.tick}, in \`${row.stoodIn}\`)`).join('; ') || 'none'}; the search ended: ${found.ended}.`);
  };

  it('says for a person who crouches which acts the three limits together take', () => {
    const found = everyLost(world, take, together(numbers.loweredHeadM), 3, 120);
    lostSaid(`a person who crouches (the head no lower than ${m(numbers.loweredHeadM)} m, a hand over his floor, the reach ${m(numbers.reachMostM)} m)`, found);
    expect(found.lost.length).toBeLessThanOrEqual(3);
  }, NO_CLOCK);

  it('says for a person who ducks and goes no lower which acts the three limits together take', () => {
    const found = everyLost(world, take, together(numbers.eyeHeightM - numbers.duckM), 3, 120);
    lostSaid(`a person who ducks and goes no lower (the head no lower than ${m(numbers.eyeHeightM - numbers.duckM)} m, a hand over his floor, the reach ${m(numbers.reachMostM)} m)`, found);
    expect(found.lost.length).toBeLessThanOrEqual(3);
  }, NO_CLOCK);

  it('says for a person who stands upright all the way which acts the three limits together take', () => {
    const found = everyLost(world, take, together(numbers.eyeHeightM), 4, 120);
    lostSaid(`a person who never bends (the head no lower than ${m(numbers.eyeHeightM)} m, a hand over his floor, the reach ${m(numbers.reachMostM)} m)`, found);
    expect(found.lost.length).toBeLessThanOrEqual(4);
  }, NO_CLOCK);
});
