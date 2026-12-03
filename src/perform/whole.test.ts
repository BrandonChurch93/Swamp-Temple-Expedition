// The test of the first whole take (kit/08-BUILD-ORDER.md, Phase 2, step 6; kit/03-METHOD.md, The performer,
// The length of the play). The whole route is played once, through the walk's own code: every act of the
// outline is played, the take ends where the table ends, no set-back takes the walker at the logs or anywhere
// else. Its length is read from its inputs and said against walk.minPlayMinutes: whether a take under that
// stands is the lead's ruling (his note of Dec 3, 2026, 6:01 AM MT), so the test says SHORT and does not fail on it.
// The same seed gives the same whole take, byte for byte. He has each thing in view as he takes it, and the spider
// as it begins to drop (the lead's rulings of Dec 3, 2026, 6:38 AM MT; ./view.ts). Of the checks that need no eyes, one is held here for the whole take: he presses against nothing. The others
// are held at every tick for the landing take (perform.test.ts); for the whole take they are not all clean yet.
// He goes through the gap of the round door on its line and slides along nothing (the lead's ruling of Dec 3, 2026, 9:00 AM MT),
// and comes to it clear of the end of the wall before it (the lead's note of Dec 3, 2026, 10:12 AM MT). A whole take ends on an even count of ticks.
// While the spider waits up in the strained webs he has it in view (kit/addenda/008, rule 10: in plain sight), and he stands on the boat as it carries him off.
// Through each strike of the spider its body and its eyes stay in his frame (the lead's note of Dec 3, 2026, 10:04 AM MT).
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { boarding } from '../scenes/escape/system.ts';
import { gapPoint, shutRows } from '../scenes/gate/system.ts';
import type { WorldState } from '../walk/contract.ts';
import { inside } from '../walk/geometry.ts';
import { TAKE_FORMAT } from '../walk/play.ts';
import { movingOf } from '../walk/state.ts';
import { motionWatch, skinWatch, touchWatch, type SkinRow } from './checks.ts';
import { buildOf } from './numbers.ts';
import { skinRowsOf, worldOf } from './perform-node.ts';
import { perform, type Performed } from './take.ts';
import { inFrame, viewWatch } from './view.ts';

const root = resolve(import.meta.dirname, '..', '..');
const world = worldOf(root);
const n = buildOf(world);
const watch = motionWatch(world);
const view = viewWatch(world);
const touch = touchWatch(world);
/** The skins of the dressed creatures against his body, by the creatures' own measure, where this tree has it. */
const skin = skinWatch(skinRowsOf(world, root));
let run: Performed;
/**
 * No limit by the clock on the wall for a play of the take (the lead's note of Dec 3, 2026, 11:18 AM MT: a red by time
 * alone is no finding). A play is one call that returns: the runner's clock cannot stop it, it can only call a play
 * that ended well red for having been slow on a busy machine. What ends a play that goes wrong is its own count of
 * ticks: every wait of the performer ends by the fixed clock (performer.build.comeSeconds, wayOnSeconds,
 * headActSeconds) and names where it stopped.
 */
const NO_CLOCK = 0;
/** The gap of the round door at its last: its middle, a point half a body's width inside it on the way through, and how he stood to that line while in it. */
const gapMiddle = gapPoint(world.sources, 0);
const gapInside = gapPoint(world.sources, world.sources.config.walk.bodyWidthM / 2);
const inGap = { ticks: 0, mostOffM: 0 };
/** Coming to the gap: where he stops before it, a body's width from its middle, and how he stood to the line that comes in to that point from a body's width back and a body's width out, over the last body's width of his way to it. */
const gapBefore = gapPoint(world.sources, world.sources.config.walk.bodyWidthM);
const toGap = { ticks: 0, mostOffM: 0, came: false, side: 0 };
/** On the boat as it is carried off: the ticks he is on its floor, how far from its middle he stands at the last, and the ticks his inputs ask a step after he has come to stand there. */
const onBoat = { ticks: 0, lastOffM: Infinity, stood: false, stepsAfter: 0 };

beforeAll(() => {
  const halfM = Math.hypot(gapInside[0] - gapMiddle[0], gapInside[2] - gapMiddle[2]);
  const [ux, uz] = [(gapInside[0] - gapMiddle[0]) / halfM, (gapInside[2] - gapMiddle[2]) / halfM];
  const atGap = shutRows(world).follows;
  const carried = boarding(world.sources, world.table).carried;
  run = perform(world, n.wholeTake, world.sources.config.seed, (was, inputs, state) => {
    watch.see(was, inputs, state); view.see(was, inputs, state); touch.see(was, inputs, state); skin.see(was, inputs, state);
    if (carried.includes(state.walker.table.at)) {
      const floor = movingOf(world, state).flatMap((m) => m.moving.floors).find((f) => inside(f.shape, state.walker.feet[0], state.walker.feet[2]));
      if (floor) {
        onBoat.ticks += 1;
        onBoat.lastOffM = Math.hypot(state.walker.feet[0] - floor.shape.centre[0], state.walker.feet[2] - floor.shape.centre[2]);
        const steps = inputs.move.forward !== 0 || inputs.move.right !== 0;
        if (onBoat.stood && steps) onBoat.stepsAfter += 1;
        if (onBoat.lastOffM <= n.arriveWithinM && !steps) onBoat.stood = true;
      }
    }
    if (state.walker.table.at !== atGap) return;
    const [bx, bz] = [state.walker.feet[0] - gapBefore[0], state.walker.feet[2] - gapBefore[2]];
    // The side of the gap's line he comes from, as he stands when the gap is first before him.
    if (toGap.side === 0) toGap.side = bx * uz - bz * ux < 0 ? -1 : 1;
    if (!toGap.came && Math.hypot(bx, bz) <= world.sources.config.walk.bodyWidthM) {
      const [ex, ez] = [(toGap.side * uz + ux) * Math.SQRT1_2, (-toGap.side * ux + uz) * Math.SQRT1_2];
      toGap.ticks += 1;
      toGap.mostOffM = Math.max(toGap.mostOffM, Math.abs(bx * ez - bz * ex));
      if (Math.hypot(bx, bz) <= n.arriveWithinM) toGap.came = true;
    }
    const [dx, dz] = [state.walker.feet[0] - gapMiddle[0], state.walker.feet[2] - gapMiddle[2]];
    if (Math.abs(dx * ux + dz * uz) > halfM) return;
    inGap.ticks += 1;
    inGap.mostOffM = Math.max(inGap.mostOffM, Math.abs(dx * uz - dz * ux));
  });
  touch.end();
}, NO_CLOCK);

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
  }, NO_CLOCK);

  it('has its length read from its inputs, and says whether it is short of walk.minPlayMinutes', () => {
    const minutes = run.performer.seconds / 60;
    const least = Number(world.sources.config.walk.minPlayMinutes);
    expect(run.performer.seconds).toBeCloseTo(run.performer.inputs.length * world.tickSeconds, 6);
    expect(watch.measures.ticks).toBe(run.performer.inputs.length);
    expect(minutes).toBeGreaterThan(0);
    console.info(`the whole take: ${run.performer.inputs.length} ticks, ${minutes.toFixed(2)} min; walk.minPlayMinutes is ${least}: ${minutes >= least ? 'not short' : 'SHORT'}.`);
  });

  it('ends on an even count of ticks: where the play would end on an odd one, he holds still one tick more', () => {
    expect(run.performer.inputs.length % 2).toBe(0);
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

  it('has the spider in view while it waits over him: at every tick it waits up in the webs that have strained, its body stands inside the frame drawn from his head', () => {
    console.info(`the whole take: the spider waits up in the strained webs for ${view.waits.ticks} ticks: its body in the frame at ${view.waits.seen} of them.`);
    expect(view.waits.ticks).toBeGreaterThan(0);
    expect(view.waits.seen).toBe(view.waits.ticks);
  });

  it('has the spider in view through each strike: at every tick of a strike its body and its eyes stand inside the frame drawn from his head (its feet may pass the edge)', () => {
    for (const s of view.strikes) console.info(`the whole take: the spider strikes at tick ${s.tick} for ${s.ticks} ticks: its body in the frame at ${s.body}, its eyes at ${s.eyes} of them.`);
    expect(view.strikes.length).toBeGreaterThan(0);
    expect(view.strikes.filter((s) => s.body < s.ticks || s.eyes < s.ticks).map((s) => `tick ${s.tick}: body ${s.body}, eyes ${s.eyes} of ${s.ticks}`)).toEqual([]);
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

  // The lead's word of Dec 3, 2026, 11:58 AM MT: the take's count of touchings reads the layout's rough solids; a
  // dressed creature's skin is measured by the creatures' own function, and a take in which one touches him fails.
  // Where this tree has no such measure the test is passed over, and shows as passed over: it never says clear.
  it.skipIf(!skin.measured)('is touched by no dressed creature: at every tick the skin of each, as its rig poses it, stands clear of his body', () => {
    for (const line of skin.lines()) console.info(`the whole take: ${line}`);
    expect(skin.faults()).toEqual([]);
  });

  it('says of the skins what was measured: where the tree has no measure of a skin it says so, and where it has one a creature was drawn', () => {
    if (!skin.measured) console.info(`the whole take: ${skin.lines().join(' ')}`);
    expect(skin.lines().length).toBeGreaterThan(0);
    expect(skin.measured ? skin.least.length > 0 : /NOT MEASURED/.test(skin.lines()[0] as string)).toBe(true);
  });

  it('goes through the gap of the round door on its line: within half a body\'s width of the gap\'s middle his feet stand no further than performer.build.arriveWithinM beside the line', () => {
    console.info(`the whole take: in the gap of the round door for ${inGap.ticks} ticks, ${inGap.mostOffM.toFixed(3)} m beside its line at the most.`);
    expect(inGap.ticks).toBeGreaterThan(0);
    expect(inGap.mostOffM).toBeLessThanOrEqual(n.arriveWithinM);
  });

  it('comes to the gap of the round door clear of the end of the wall before it: over the last body\'s width of his way to where he stops before the gap, his feet stand no further than performer.build.arriveWithinM beside the line that comes in from a body\'s width back and a body\'s width out', () => {
    console.info(`the whole take: coming to where he stops before the gap of the round door for ${toGap.ticks} ticks, ${toGap.mostOffM.toFixed(3)} m beside the line in at the most${toGap.came ? '' : '; he never came to that point'}.`);
    expect(toGap.ticks).toBeGreaterThan(0);
    expect(toGap.came).toBe(true);
    expect(toGap.mostOffM).toBeLessThanOrEqual(n.arriveWithinM);
  });

  it('stands on the boat as it carries him off: he comes to a stand within performer.build.arriveWithinM of the middle of its floor, his inputs ask no step after that, and he is there at the last tick', () => {
    console.info(`the whole take: on the boat's floor for ${onBoat.ticks} ticks as it is carried off, ${onBoat.lastOffM.toFixed(3)} m from its middle at the last, ${onBoat.stepsAfter} ticks with a step asked after he stood there.`);
    expect(onBoat.ticks).toBeGreaterThan(0);
    expect(onBoat.stood).toBe(true);
    expect(onBoat.stepsAfter).toBe(0);
    expect(onBoat.lastOffM).toBeLessThanOrEqual(n.arriveWithinM);
  });

  it('presses against nothing: the walk never holds his feet back, in one go, by more than performer.build.passWithinM of the way his inputs ask', () => {
    console.info(`the whole take: held back by ${watch.measures.mostHeldBackM.toFixed(3)} m at the most, in one go.`);
    expect(watch.measures.mostHeldBackM).toBeLessThanOrEqual(n.passWithinM);
  });
});

describe('the watch of the skins', () => {
  const at = (tick: number): WorldState => ({ tick }) as unknown as WorldState;
  const played = (rows: (tick: number) => SkinRow[]): ReturnType<typeof skinWatch> => {
    const w = skinWatch((state) => rows(state.tick));
    for (let tick = 1; tick <= 6; tick += 1) w.see(at(tick - 1), null, at(tick));
    return w;
  };

  it('keeps the least for each creature with its tick, and has no fault where every skin stands clear', () => {
    const w = played((tick) => (tick === 1 ? [] : [{ creature: 'one', clearM: Math.abs(tick - 4) + 0.5 }, ...(tick > 4 ? [{ creature: 'other', clearM: 9 - tick }] : [])]));
    expect(w.least).toEqual([
      { creature: 'one', clearM: 0.5, tick: 4, ticks: 5, meetTicks: 0, firstMeet: null },
      { creature: 'other', clearM: 3, tick: 6, ticks: 2, meetTicks: 0, firstMeet: null },
    ]);
    expect(w.faults()).toEqual([]);
    expect(w.lines()).toHaveLength(2);
  });

  it('fails a play in which a skin meets him: at a distance of 0, and inside him, with the first tick and the deepest', () => {
    const w = played((tick) => [{ creature: 'one', clearM: tick === 3 ? 0 : tick === 5 ? -0.2 : 1 }, { creature: 'other', clearM: 2 }]);
    expect(w.faults()).toHaveLength(1);
    expect(w.faults()[0]).toMatch(/`one` meets the walker's body at 2 ticks, from tick 3 on: 0\.200 m deep at the most, at tick 5/);
    expect(w.lines()[0]).toMatch(/MEETS/);
    expect(w.lines()[1]).toMatch(/within 2\.000 m/);
  });

  it('says that nothing is measured where there is no measure, and that nothing was drawn where no creature gave a row', () => {
    const none = skinWatch(null);
    none.see(at(0), null, at(1));
    expect(none.measured).toBe(false);
    expect(none.lines()).toHaveLength(1);
    expect(none.lines()[0]).toMatch(/NOT MEASURED/);
    expect(none.faults()).toEqual([]);
    expect(played(() => []).lines()[0]).toMatch(/no dressed creature is drawn/);
  });
});
