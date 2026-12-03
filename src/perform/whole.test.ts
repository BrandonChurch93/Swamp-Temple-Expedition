// The test of the first whole take (kit/08-BUILD-ORDER.md, Phase 2, step 6; kit/03-METHOD.md, The performer,
// The length of the play). The whole route is played once, through the walk's own code: every act of the
// outline is played, the take ends where the table ends, no set-back takes the walker at the logs or anywhere
// else. Its length is read from its inputs and said against walk.minPlayMinutes: whether a take under that
// stands is the lead's ruling (his note of Dec 3, 2026, 6:01 AM MT), so the test says SHORT and does not fail on it.
// The same seed gives the same whole take, byte for byte. He has each thing in view as he takes it, and the spider
// as it begins to drop (the lead's rulings of Dec 3, 2026, 6:38 AM MT; ./view.ts). Of the checks that need no eyes, one is held here for the whole take: he presses against nothing. The others
// are held at every tick for the landing take (perform.test.ts); for the whole take they are not all clean yet.
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { TAKE_FORMAT } from '../walk/play.ts';
import { motionWatch, touchWatch } from './checks.ts';
import { buildOf } from './numbers.ts';
import { worldOf } from './perform-node.ts';
import { perform, type Performed } from './take.ts';
import { inFrame, viewWatch } from './view.ts';

const world = worldOf(resolve(import.meta.dirname, '..', '..'));
const n = buildOf(world);
const watch = motionWatch(world);
const view = viewWatch(world);
const touch = touchWatch(world);
let run: Performed;

beforeAll(() => {
  run = perform(world, n.wholeTake, world.sources.config.seed, (was, inputs, state) => { watch.see(was, inputs, state); view.see(was, inputs, state); touch.see(was, inputs, state); });
  touch.end();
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

  it('has each thing in view as he takes it: at the tick a hand takes a thing, its grip stands inside the frame drawn from his head', () => {
    // The things the outline takes from the world, each once at the least: the take picks up no fewer.
    const taken = new Set(world.table.areas.flatMap((a) => a.outline ?? []).map((a) => a.thing).filter((t): t is string => t !== undefined && world.table.tools.some((tool) => tool.id === t)));
    expect(view.pickUps.length).toBeGreaterThan(0);
    for (const thing of new Set(view.pickUps.map((s) => s.what))) expect(taken.has(thing) || world.table.tools.some((t) => t.id === thing)).toBe(true);
    for (const s of view.pickUps) console.info(`the whole take: \`${s.what}\` taken at tick ${s.tick}: in the frame at x ${s.framed.x.toFixed(2)}, y ${s.framed.y.toFixed(2)} (1 is the edge).`);
    expect(view.pickUps.filter((s) => !inFrame(s.framed)).map((s) => `\`${s.what}\` at tick ${s.tick}: x ${s.framed.x.toFixed(2)}, y ${s.framed.y.toFixed(2)}`)).toEqual([]);
  });

  it('has the spider in view as it begins to drop: at the tick the drop starts, its body stands inside the frame drawn from his head', () => {
    expect(view.drops.length).toBeGreaterThan(0);
    for (const s of view.drops) console.info(`the whole take: the spider's drop starts at tick ${s.tick}: its body in the frame at x ${s.framed.x.toFixed(2)}, y ${s.framed.y.toFixed(2)} (1 is the edge); in the frame at ${view.fall.seen} of the ${view.fall.ticks} ticks of its fall.`);
    expect(view.drops.filter((s) => !inFrame(s.framed)).map((s) => `tick ${s.tick}: x ${s.framed.x.toFixed(2)}, y ${s.framed.y.toFixed(2)}`)).toEqual([]);
  });

  it('keeps the hands clear of the world: a hand touches a solid only where an act of the table has it touch that thing, and it is inside none', () => {
    // The lead's ruling 5 of Dec 3, 2026, 6:38 AM MT: each touching is named by its act; a solid no act names, a hand
    // that touches where its tool should, and a hand inside a solid fail it. A hand is inside a solid only where the
    // thing of its act lies within that solid as the world has it: those ticks are counted and said, not failed.
    const named = touch.touchings.filter((t) => t.act !== null);
    const acts = new Set(world.table.areas.flatMap((a) => a.acts).map((a) => `${a.verb} ${a.thing}`));
    for (const t of named) expect(acts.has(t.act as string)).toBe(true);
    const bare = touch.touchings.filter((t) => t.act === null);
    const ticks = (list: typeof bare): number => list.reduce((sum, t) => sum + t.ticks, 0);
    console.info(`the whole take: ${named.length} touchings an act names (${ticks(named)} ticks); ${bare.length} touchings no act names (${ticks(bare)} ticks).`);
    for (const t of named) console.info(`the whole take: \`${t.act}\`: the ${t.hand} hand at \`${t.solid}\` from tick ${t.from} for ${t.ticks} ticks${t.insideTicks > 0 ? `, ${t.insideTicks} of them inside it${t.thingWithin ? ' (the thing of the act lies within that solid)' : ''}` : ''}.`);
    expect(touch.faults).toEqual([]);
  });

  it('presses against nothing: the walk never holds his feet back, in one go, by more than performer.build.passWithinM of the way his inputs ask', () => {
    console.info(`the whole take: held back by ${watch.measures.mostHeldBackM.toFixed(3)} m at the most, in one go.`);
    expect(watch.measures.mostHeldBackM).toBeLessThanOrEqual(n.passWithinM);
  });
});
