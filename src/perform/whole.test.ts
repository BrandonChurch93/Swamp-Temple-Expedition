// The test of the first whole take (kit/08-BUILD-ORDER.md, Phase 2, step 6; kit/03-METHOD.md, The performer,
// The length of the play). The whole route is played once, through the walk's own code: every act of the
// outline is played, the take ends where the table ends, no set-back takes the walker at the logs or anywhere
// else, and the length read from the inputs is not short of walk.minPlayMinutes. The checks that need no eyes
// are held at every tick for the landing take (perform.test.ts); for the whole take they are not held yet.
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { TAKE_FORMAT } from '../walk/play.ts';
import { buildOf } from './numbers.ts';
import { worldOf } from './perform-node.ts';
import { perform, type Performed } from './take.ts';

const world = worldOf(resolve(import.meta.dirname, '..', '..'));
const n = buildOf(world);
let run: Performed;

beforeAll(() => {
  run = perform(world, n.wholeTake);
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

  it('is not short of walk.minPlayMinutes, read from its inputs', () => {
    const minutes = run.performer.seconds / 60;
    expect(minutes).toBeGreaterThanOrEqual(Number(world.sources.config.walk.minPlayMinutes));
  });
});
