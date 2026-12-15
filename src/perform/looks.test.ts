// The tests of the looks of the shots (./looks.ts; the lead's notes WL2-9, part B, and WL2-11 of Dec 14, 2026).
// What the cut's words say of his head and of the hand with the lantern at three places is laid over what the
// performer gives. Held here: each look is in the take and does what its shot says; a look lies only where it may
// (the three poses on ticks at which he stands, his feet and his heading his own at every tick of them); after a
// look the take's state is the performer's own again, so that no tick of a state change moves; no look lies in
// the landing (the look back at the wake, shot m1.2, stays out: the lead's note WL2-13 of Dec 14, 2026, point 9);
// and the whole take rides on after its last cue. No number of a tick or of a sum of the take is written here:
// each is read from the take that is played.
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import type { TickInputs, Vec3, World, WorldState } from '../walk/contract.ts';
import { slotOf } from '../walk/state.ts';
import { logRunOf, logShape, swingAt } from '../walk/logline.ts';
import { HANDS } from '../hands/numbers.ts';
import type { HandsSlot } from '../hands/slot.ts';
import { lookOf } from '../capture/hand-rest.ts';
import { motionWatch } from './checks.ts';
import { looksOf, type LookSpan } from './looks.ts';
import { buildOf } from './numbers.ts';
import { worldOf } from './perform-node.ts';
import { perform, type Performed } from './take.ts';
import type { Performer } from './performer.ts';

const world = worldOf(resolve(import.meta.dirname, '..', '..'));
const n = buildOf(world);
const looks = looksOf(world);
const dt = world.tickSeconds;
const DEG = 180 / Math.PI;
/** No limit by the clock on the wall for a play of the take (./whole.test.ts, NO_CLOCK). */
const NO_CLOCK = 0;

/** What a test reads of one tick: the take's state after it and before it, the performer's own state before it, and the inputs the take keeps. */
interface Row { tick: number; state: WorldState; was: WorldState; his: WorldState; inputs: TickInputs }

/** Plays a take and keeps every tick. The motion watch sees every tick as well. */
function play(name: string): { run: Performed; rows: Row[]; faults: string[] } {
  const watch = motionWatch(world);
  const rows: Row[] = [];
  let performer: Performer | null = null;
  const run = perform(world, name, world.sources.config.seed, (was, inputs, state) => {
    watch.see(was, inputs, state);
    rows.push({ tick: state.tick, state, was, his: performer!.state, inputs });
  }, (made) => { performer = made; });
  return { run, rows, faults: watch.faults };
}

/** Where his head looks, in the world: a unit vector. */
const forward = (state: WorldState): Vec3 => {
  const [x, y, z, w] = state.walker.head.q;
  return [-2 * (x * z + w * y), 2 * (w * x - y * z), 2 * (x * x + y * y) - 1];
};
/** The angle between his look and the way from his eyes to a place, in degrees. */
const offOf = (state: WorldState, to: Vec3): number => {
  const f = forward(state);
  const eyes = state.walker.head.p;
  const d: Vec3 = [to[0] - eyes[0], to[1] - eyes[1], to[2] - eyes[2]];
  return Math.acos(Math.max(-1, Math.min(1, (f[0] * d[0] + f[1] * d[1] + f[2] * d[2]) / Math.hypot(d[0], d[1], d[2])))) * DEG;
};
/** The tilt of his head over the flat, in the world, in degrees. */
const tiltOf = (state: WorldState): number => Math.asin(Math.max(-1, Math.min(1, forward(state)[1]))) * DEG;
const spanOf = (run: Performed, name: string): LookSpan => run.performer.looks.spans.find((span) => span.name === name)!;
const still = (inputs: TickInputs): boolean => inputs.move.forward === 0 && inputs.move.right === 0;

describe('the looks of the shots: the numbers', () => {
  it('reads performer.build.looks, and stops by name on a look that is missing or on a key that is no number', () => {
    expect(Object.keys(looks).sort()).toEqual(['hall', 'lantern', 'log']);
    const broken = (change: (rows: Record<string, Record<string, unknown>>) => void): Pick<World, 'sources'> => {
      const config = structuredClone(world.sources.config) as unknown as { performer: { build: { looks: Record<string, Record<string, unknown>> } } };
      change(config.performer.build.looks);
      return { sources: { ...world.sources, config: config as never } };
    };
    expect(() => looksOf(broken((rows) => { delete rows.log; }))).toThrow('performer.build.looks.log is no object');
    expect(() => looksOf(broken((rows) => { rows.hall.upDeg = '28'; }))).toThrow('performer.build.looks.hall.upDeg is no number');
    expect(() => looksOf(broken((rows) => { rows.lantern.at = ''; }))).toThrow('performer.build.looks.lantern.at is no text');
    expect(() => looksOf(broken(() => undefined))).not.toThrow();
  });

  it('keeps the ride on a whole and even count of ticks', () => {
    expect(n.rideOnSeconds).toBeGreaterThan(0);
    expect(Number.isInteger(n.rideOnSeconds / dt)).toBe(true);
    expect((n.rideOnSeconds / dt) % 2).toBe(0);
  });
});

describe('the landing take: no look lies in it', () => {
  it('is the performer\'s own at every tick, with no look, no mark and no fault of the motion', () => {
    const got = play(n.landingTake);
    expect(got.run.performer.looks.spans).toEqual([]);
    expect(got.run.performer.looks.marks).toEqual([]);
    expect(got.faults).toEqual([]);
    expect(got.run.performer.setBacks).toBe(0);
    // One state: the take's state before every tick is the performer's own, the same object.
    expect(got.rows.length).toBeGreaterThan(0);
    expect(got.rows.every((row) => row.was === row.his)).toBe(true);
    expect(got.run.played.state).toBe(got.run.performer.state);
  }, NO_CLOCK);
});

describe('the looks, broken: what the checks above find', () => {
  /** The world with other numbers of the looks. */
  const withLooks = (change: (rows: Record<string, Record<string, unknown>>) => void): World => {
    const config = structuredClone(world.sources.config) as unknown as { performer: { build: { looks: Record<string, Record<string, unknown>> } } };
    change(config.performer.build.looks);
    return { ...world, sources: { ...world.sources, config: config as never } };
  };

  it('finds a pose laid where he walks on: it is dropped there and marked by its tick', () => {
    // The tilt of the hall, laid at the dock of the landing and held past the stand he makes there.
    const walks = withLooks((rows) => { rows.hall.at = 'landing.dock'; rows.hall.holdSeconds = 60; });
    const run = perform(walks, n.landingTake);
    const marks = run.performer.looks.marks;
    console.info(`a pose held past his stand: ${marks.length} marks; the first: ${marks[0] ?? 'none'}`);
    expect(marks.some((mark) => mark.includes('`hall` lies on a tick at which he does not stand'))).toBe(true);
    expect(run.performer.looks.spans.find((s) => s.name === 'hall')!.to).not.toBeNull();
  }, NO_CLOCK);
});

describe('the looks in the whole take', () => {
  let got: ReturnType<typeof play>;
  beforeAll(() => { got = play(n.wholeTake); }, NO_CLOCK);

  it('lays the three looks once each, in the order of the route, each in its own state of the table, with no mark', () => {
    const p = got.run.performer;
    expect(p.looks.marks).toEqual([]);
    expect(p.looks.spans.map((s) => s.name)).toEqual(['lantern', 'log', 'hall']);
    for (const span of p.looks.spans) {
      expect(span.to, span.name).not.toBeNull();
      expect(span.joined, span.name).not.toBeNull();
      for (const row of got.rows.slice(span.from - 1, span.to as number)) expect(row.his.walker.table.at, `${span.name}, tick ${row.tick}`).toBe(looks[span.name].at);
    }
    console.info(`the looks of the whole take: ${p.looks.spans.map((s) => `${s.name} ${s.from} to ${s.to}, the performer again at ${s.joined}`).join('; ')}; ${got.rows.length} ticks, ${p.setBacks} set-backs.`);
  });

  it('is the performer\'s own take at every tick outside the looks: one state, and the same events', () => {
    const p = got.run.performer;
    const apart = got.rows.filter((row) => row.was !== row.his).map((row) => row.tick);
    for (const tick of apart) expect(p.looks.spans.some((span) => tick > span.from && tick <= (span.joined as number)), `tick ${tick}`).toBe(true);
    expect(p.setBacks).toBe(0);
    expect(got.run.played.state).toBe(p.state);
  });

  it('lays the three poses on ticks at which he stands: his feet, his heading and his turn are his own at every tick of them', () => {
    for (const name of ['lantern', 'log', 'hall'] as const) {
      const span = spanOf(got.run, name);
      for (const row of got.rows.slice(span.from - 1, span.joined as number)) {
        expect(still(row.inputs), `${name}, tick ${row.tick}`).toBe(true);
        expect(row.was.walker.feet, `${name}, tick ${row.tick}`).toEqual(row.his.walker.feet);
        expect(row.was.walker.rig.yawDeg, `${name}, tick ${row.tick}`).toBe(row.his.walker.rig.yawDeg);
        expect(row.was.walker.table, `${name}, tick ${row.tick}`).toEqual(row.his.walker.table);
      }
    }
  });

  it('lowers the hand with the lantern toward what he looks at, at the broken end, and brings it back', () => {
    const span = spanOf(got.run, 'lantern');
    const under = got.rows.slice(span.from, span.to as number);
    const hand = slotOf<HandsSlot>(under[0].his, HANDS).light!.hand;
    const lower = under.map((row) => row.his.walker.hands[hand].p[1] - row.was.walker.hands[hand].p[1]);
    expect(Math.max(...lower)).toBeGreaterThan(looks.lantern.lowerM - 0.01);
    expect(Math.max(...lower)).toBeLessThan(looks.lantern.lowerM + 0.01);
    expect(lower.filter((m) => m > looks.lantern.lowerM - 0.01).length).toBeGreaterThanOrEqual(Math.round(looks.lantern.holdSeconds / dt));
    // The other hand and the head are his own all the while.
    const other = hand === 'main' ? 'other' : 'main';
    for (const row of under) {
      expect(row.was.walker.hands[other], `tick ${row.tick}`).toEqual(row.his.walker.hands[other]);
      expect(row.was.walker.head, `tick ${row.tick}`).toEqual(row.his.walker.head);
      expect(slotOf<HandsSlot>(row.was, HANDS).light?.hand, `tick ${row.tick}`).toBe(hand);
    }
    console.info(`the lantern lowered: ticks ${span.from} to ${span.to}, the ${hand} hand ${Math.max(...lower).toFixed(3)} m under where he holds it, world y ${Math.min(...under.map((row) => row.was.walker.hands[hand].p[1])).toFixed(2)} at the lowest.`);
  });

  it('follows the nearest log with the head on the sill, as far as his body lets it, and looks ahead again', () => {
    const span = spanOf(got.run, 'log');
    const run = logRunOf(world.sources);
    const under = got.rows.slice(span.from - 1, span.to as number);
    const eyes = under[0].state.walker.head.p;
    const far = (log: number): number => Math.hypot(run.logs[log].centre[0] - eyes[0], run.logs[log].centre[2] - eyes[2]);
    const nearest = run.logs.map((_, log) => log).reduce((a, b) => (far(b) < far(a) ? b : a));
    const middle = (tick: number): Vec3 => logShape(run.logs[nearest], run.swing.spikeReachM, swingAt(run.swing, nearest, tick * dt)).centre as Vec3;
    const offs = under.map((row) => offOf(row.state, middle(row.tick)));
    // What the performer alone gives at the same ticks: his head as it was, from the same eyes.
    const his = under.slice(0, -1).map((row, i) => offOf(under[i + 1].his, middle(row.tick)));
    console.info(`the head after the log: ticks ${span.from} to ${span.to}, the nearest log ${nearest}; off its middle by ${Math.min(...offs).toFixed(1)} degrees at the least, within 10 degrees on ${offs.filter((o) => o <= 10).length} of ${offs.length} ticks; the performer alone ${Math.min(...his).toFixed(1)} at the least.`);
    expect(Math.min(...offs)).toBeLessThan(3);
    expect(offs.filter((o) => o <= 10).length).toBeGreaterThanOrEqual(Math.round(0.5 / dt));
    expect(Math.min(...his)).toBeGreaterThan(10);
    // Both hands are his own: he draws the machete and takes the lantern as he did.
    for (const row of under) expect(row.was.walker.hands, `tick ${row.tick}`).toEqual(row.his.walker.hands);
  });

  it('lifts the head up and brings it down again where he stands in the hall of roots, the turn of the head his own', () => {
    const span = spanOf(got.run, 'hall');
    const under = got.rows.slice(span.from - 1, span.to as number);
    const tilts = under.map((row) => tiltOf(row.state));
    const top = tilts.indexOf(Math.max(...tilts));
    console.info(`the head up in the hall: ticks ${span.from} to ${span.to}; the tilt goes from ${tilts[0].toFixed(1)} to ${tilts[top].toFixed(1)} degrees at tick ${under[top].tick} and back to ${tilts[tilts.length - 1].toFixed(1)}.`);
    expect(tilts[top]).toBeGreaterThan(looks.hall.upDeg - 1);
    expect(tilts[top]).toBeLessThanOrEqual(looks.hall.upDeg + 1e-6);
    expect(top).toBeGreaterThan(0);
    expect(top).toBeLessThan(tilts.length - 1);
    expect(tilts[0]).toBeLessThan(0);
    expect(tilts[tilts.length - 1]).toBeLessThan(0);
    for (const row of under) {
      expect(lookOf(row.inputs.head.q).pitchDeg, `tick ${row.tick}`).toBeLessThanOrEqual(looks.hall.upDeg + 1e-6);
      expect(row.was.walker.hands, `tick ${row.tick}`).toEqual(row.his.walker.hands);
    }
    // He swings at the roots after the look is over, not under it.
    expect(under.every((row) => row.his.walker.table.at === looks.hall.at)).toBe(true);
  });

  it('rides on after its last cue: the boat drifts on, he stands in it, and nothing more is told', () => {
    const p = got.run.performer;
    const ride = Math.round(n.rideOnSeconds / dt);
    const ticks = got.rows.length;
    expect(ticks % 2).toBe(0);
    const last = Math.max(...p.events.map((e) => e.tick));
    expect(last).toBeLessThanOrEqual(ticks - ride);
    const tail = got.rows.slice(ticks - ride);
    expect(tail.length).toBe(ride);
    for (const row of tail) {
      expect(still(row.inputs), `tick ${row.tick}`).toBe(true);
      expect(row.state.walker.table.at, `tick ${row.tick}`).toBe(tail[0].was.walker.table.at);
      expect(Math.hypot(row.state.walker.feet[0] - row.was.walker.feet[0], row.state.walker.feet[2] - row.was.walker.feet[2]), `tick ${row.tick}`).toBeGreaterThan(0);
      // His look and his hands stay as the ticks before have them: they live, and go nowhere.
      expect(Math.abs(tiltOf(row.state) - tiltOf(tail[0].was)), `tick ${row.tick}`).toBeLessThan(2);
      for (const hand of ['main', 'other'] as const) expect(Math.hypot(...[0, 1, 2].map((k) => row.inputs.hands[hand].p[k] - tail[0].inputs.hands[hand].p[k])), `tick ${row.tick}, ${hand}`).toBeLessThan(0.05);
      expect(Math.abs(lookOf(row.inputs.head.q).yawDeg - lookOf(tail[0].inputs.head.q).yawDeg), `tick ${row.tick}`).toBeLessThan(3);
    }
    console.info(`the ride on: the last cue at tick ${last}, the take ${ticks} ticks, ${ticks - last} after it; the boat goes ${Math.hypot(tail[ride - 1].state.walker.feet[0] - tail[0].was.walker.feet[0], tail[ride - 1].state.walker.feet[2] - tail[0].was.walker.feet[2]).toFixed(2)} m in the last ${ride}.`);
  });
});
