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
import { makeState, slotOf, stepState } from '../walk/state.ts';
import { HANDS, buildOf as handBuild } from '../hands/numbers.ts';
import type { HandsSlot } from '../hands/slot.ts';
import { gapToThing } from '../hands/places.ts';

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

// A hand can miss a pickup without any named act being refused. Compare ticks from
// the very start, including the shallows. The search's last play is NOT the first.
function traceDisc(last: PersonResult, upright: PersonLimits): void {
  const fit = take.acts.find((row) => row.act === 'gate.socket:fit:disc');
  if (!fit) throw new Error('The guide never fitted the disc.');
  const disc = world.table.tools.find((tool) => tool.id === 'disc');
  if (!disc) throw new Error('No disc in the walk table.');
  const names = ['main', 'other'] as const;
  const labels = ['guide', 'upright', 'last search play'];
  const plays = labels.map(() => makeState(world, take.seed, take.preset));
  const firstDifference: (number | null)[] = [null, null, null];
  const changes: string[] = [];
  const guideEvents = run.played.events.flatMap((e) =>
    e.tick <= fit.tick && e.kind === 'table' && e.event.kind === 'tool' && e.event.tool === disc.id
      ? [e.tick + ':' + e.event.how] : []);
  expect(plays[0].tick).toBe(0);
  expect(last.played.inputs.length).toBe(take.inputs.length);
  for (let i = 0; i < fit.tick; ++i) {
    // The state at tick t records the effect of input t-1. Use the actual last inputs,
    // not guessed free spans, and each play's own dropped pose BEFORE a pickup.
    const inputs = [take.inputs[i], limited(take.inputs[i], upright), last.played.inputs[i]];
    const samples = plays.map((before, index) => {
      const prior = slotOf<HandsSlot>(before, HANDS);
      const { state, events } = stepState(world, before, inputs[index]);
      plays[index] = state;
      const now = slotOf<HandsSlot>(state, HANDS);
      const place = state.walker.table.tools[disc.id];
      const held = names.map((h) => now.hands[h].holds);
      const discEvents = events.flatMap((e) =>
        e.kind === 'table' && e.event.kind === 'tool' && e.event.tool === disc.id ? [e.event.how] : []);
      if (!index) for (const how of discEvents) changes.push(state.tick + ':' + how);
      const changed = place !== before.walker.table.tools[disc.id] || discEvents.length > 0 ||
        names.some((h) => now.hands[h].holds !== prior.hands[h].holds || state.walker.grip[h] !== before.walker.grip[h]);
      const key = [place, ...held.map((id) => id === disc.id), ...discEvents].join(':');
      return { before, state, now, prior, place, held, changed, key, discEvents };
    });
    let differs = false;
    for (const k of [1, 2]) {
      if (firstDifference[k] === null && samples[k].key !== samples[0].key) {
        firstDifference[k] = i + 1;
        differs = true;
      }
    }
    if (!differs && i + 1 !== fit.tick && !samples.some((s) => s.changed)) continue;
    const rows = samples.map(({ before, state, now, prior, place, held, discEvents }, k) => {
      const target = before.walker.table.tools[disc.id] === 'down' ? prior.things[disc.id].pose : null;
      const palms = names.map((h) => now.hands[h].pose.p);
      return { play: labels[k], at: state.walker.table.at, floorY: state.walker.feet[1],
        before: before.walker.table.tools[disc.id], place, discEvents, heldBefore: names.map((h) => prior.hands[h].holds),
        held, grips: state.walker.grip, palms, target: target?.p ?? null,
        gaps: target ? palms.map((p) => gapToThing(world, disc, target, p)) : null,
        dropped: place === 'down' ? now.things[disc.id].pose?.p : null };
    });
    console.log('DISC ' + JSON.stringify({ tick: i + 1, input: i, rows }));
  }
  expect(changes).toEqual(guideEvents);
  expect(changes.filter((s) => s.endsWith(':picked up')).length).toBeGreaterThanOrEqual(2);
  expect(changes.at(-1)).toBe(fit.tick + ':used');
  console.log('DISC first different hold or disc event ' + JSON.stringify({
    upright: firstDifference[1], lastSearchPlay: firstDifference[2], palmToleranceM: handBuild(world).reachM,
    firstLost: last.lost, guideFitTick: fit.tick,
  }));
}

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
    traceDisc(found.last, together(numbers.eyeHeightM));
  }, NO_CLOCK);
});
