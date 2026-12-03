// The test of the first whole take (kit/08-BUILD-ORDER.md, Phase 2, step 6; kit/03-METHOD.md, The performer,
// The length of the play). The whole route is played once, through the walk's own code: every act of the
// outline is played, the take ends where the table ends, no set-back takes the walker at the logs or anywhere
// else. Its length is read from its inputs and said against walk.minPlayMinutes: whether a take under that
// stands is the lead's ruling (his note of Dec 3, 2026, 6:01 AM MT), so the test says SHORT and does not fail on it.
// The same seed gives the same whole take, byte for byte. Of the checks that need no eyes, one is held here for the whole take: he presses against nothing. The others
// are held at every tick for the landing take (perform.test.ts); for the whole take they are not all clean yet.
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { TAKE_FORMAT } from '../walk/play.ts';
import { motionWatch } from './checks.ts';
import { buildOf } from './numbers.ts';
import { worldOf } from './perform-node.ts';
import { perform, type Performed } from './take.ts';

const world = worldOf(resolve(import.meta.dirname, '..', '..'));
const n = buildOf(world);
const watch = motionWatch(world);
let run: Performed;

beforeAll(() => {
  run = perform(world, n.wholeTake, world.sources.config.seed, watch.see);
}, 900000);

describe('the first whole take', () => {
  it('plays every act of the outline, from the first area to the end of the table', () => {
    expect(run.take.format).toBe(TAKE_FORMAT);
    expect(run.told?.why ?? null).toBeNull();
    expect(run.told?.acts).toBe(run.told?.of);
    expect(run.told?.of).toBeGreaterThan(0);
    // No act of the outline is passed over: the rope of a log is cut from the sill, and the logs that still swing are passed in one go.
    expect(run.told?.passedOver).toEqual([]);
    expect(run.told?.endedIn).toBe(world.table.last);
    expect(run.performer.state.walker.table.at).toBe(world.table.last);
  });

  it('passes the logs and everything else without a set-back, and the table refuses nothing', () => {
    expect(run.performer.setBacks).toBe(0);
    expect(run.performer.events.filter((e) => e.kind === 'setBack')).toEqual([]);
    expect(run.performer.events.filter((e) => e.kind === 'refused')).toEqual([]);
  });

  it('is the same take, byte for byte, for the same seed', () => {
    const again = perform(world, n.wholeTake);
    expect(JSON.stringify(again.take)).toBe(JSON.stringify(run.take));
    expect(JSON.stringify(again.list)).toBe(JSON.stringify(run.list));
  }, 900000);

  it('has its length read from its inputs, and says whether it is short of walk.minPlayMinutes', () => {
    const minutes = run.performer.seconds / 60;
    const least = Number(world.sources.config.walk.minPlayMinutes);
    expect(run.performer.seconds).toBeCloseTo(run.performer.inputs.length * world.tickSeconds, 6);
    expect(watch.measures.ticks).toBe(run.performer.inputs.length);
    expect(minutes).toBeGreaterThan(0);
    console.info(`the whole take: ${run.performer.inputs.length} ticks, ${minutes.toFixed(2)} min; walk.minPlayMinutes is ${least}: ${minutes >= least ? 'not short' : 'SHORT'}.`);
  });

  it('presses against nothing: the walk never holds his feet back, in one go, by more than performer.build.passWithinM of the way his inputs ask', () => {
    console.info(`the whole take: held back by ${watch.measures.mostHeldBackM.toFixed(3)} m at the most, in one go.`);
    expect(watch.measures.mostHeldBackM).toBeLessThanOrEqual(n.passWithinM);
  });
});
