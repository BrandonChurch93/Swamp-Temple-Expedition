// One set-back gives one flash (kit/02-SUBJECT.md, How danger works: "The flash is one short flash of the whole
// picture, never a strobe."; the lead's rulings VD-12 and VD-14 of Dec 14, 2026). Before them a push held at the
// broken end of the boardwalk walked him off it again every 20 ticks, each time with a new flash, so that the flash
// never went out. What is held here, on the site as the systems of the folders give it:
// - While the flash runs (`flashTicks` over 0 in the state before) the move of the inputs is taken as none.
// - A set-back lays `stands` on the walker. While it is there the move of the inputs is taken as none. It ends at
//   the first of two: his push has read at rest for walk.build.setBackRestTicks in a row since the set-back, or
//   walk.build.setBackStandSeconds have passed since the flash went out. A state with no set-back before it never
//   holds it. So a push that is never let go, or that rests for a tick or two, is set back no oftener than once in
//   the flash and those seconds; a push let go for the whole count walks at once when the flash is out.
// - A set-back that lays no flash holds him as long as a flash would have run (the lead's ruling VD-19, point 3):
//   `stands` holds `holdTicks`, counted down from the ticks of danger.flashSeconds, and the seconds of the stand
//   are counted from its end as from the end of a flash. So every set-back holds his push that long, drawn or not.
// - His turn, his head and his hands are taken as ever, and what carries him carries him on.
// - A floor under the flash (the lead's ruling VD-17): a set-back lays a flash only if walk.build.flashApartSeconds
//   have passed since the last flash began. Sooner, he is put back as ever, with his stand and his cues, and no
//   flash is laid; one that runs, runs out as it was. So his own steps over an edge, a danger that comes to him
//   where he stands and his own walking on again and again light the picture in no more than 30 of any 120 ticks.
// - Nothing hides a set-back: one that comes is counted here with the count of the flash in the tick before it.
// The pushes are the lead's own: a stick's direction in degrees from ahead, to the right; keys as W, A, S, D.
// Each case of the site was shown red once by hand on Dec 14, 2026, on a copy outside the tree that holds the walk
// as it stood before this rule (the tool's totals stand in the hand-in of that day).
import { describe, expect, it, vi } from 'vitest';
import { resolve } from 'node:path';
import type { Moving, Pose, Shape, System, TickEvent, TickInputs, World, WorldState } from './contract.ts';
import { quatOfYaw, turned } from './geometry.ts';
import { INPUT_LIST_FORMAT } from './inputs.ts';
import { playList } from './play.ts';
import { readWalkSources } from './sources-node.ts';
import type { WalkSources } from './sources.ts';
import { makeState, makeWorld, setBackPresets, stepState, stillInputs } from './state.ts';
import { gatherSystems } from './systems.ts';
import { SLOW_TEST_MS, TEST_WORLD, spot, testGround, testWorld, type TestBase } from './testworld.ts';

vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const cfg = sources.config;
const hz = cfg.clock.tickHz;
const world = makeWorld(sources, gatherSystems());
const still = stillInputs(world);
/** The whole count of the flash, in ticks, as the walk lays it at a set-back. */
const WHOLE = Math.round(cfg.danger.flashSeconds / world.tickSeconds);
/** The ticks in a row his push has to rest, and the ticks after the flash that a held push stands: the two keys of the config. */
const REST = cfg.walk.build.setBackRestTicks;
const OUT = Math.round(cfg.walk.build.setBackStandSeconds / world.tickSeconds);
/** The ticks a held push stands after a set-back: no two set-backs of a push that is not let go come nearer. */
const STAND = WHOLE + OUT;
/** The floor under the flash, in ticks: no two flashes begin nearer. */
const APART = Math.round(cfg.walk.build.flashApartSeconds / world.tickSeconds);

/** The set-back points the cases start from, by the names of their presets. */
const END = 'setback.boardwalk.end';
const SILL = 'setback.logrun.sill';
const STAIR_TOP = 'setback.escape.stairTop';
const pointOf = (preset: string): readonly number[] => setBackPresets(world).find((x) => x.name === preset)!.row.point;

/** The ticks a push is held, the ticks the cues are counted over, and the ticks of 180 s: the lead's numbers. */
const HELD_TICKS = 1200;
const CUE_TICKS = 600;
const LONG_TICKS = 180 * hz;
/** The lead's bound (VD-14): the 30 ticks of the flash and the 120 of the two seconds. */
const LEAD_FEWEST = 150;
/** The fewest ticks between two set-backs, MEASURED on this tree on Dec 14, 2026, running, at stick 321 to 324: of a push not let go, and of a push let go for the whole count after each (the time of a flash and his way, with a flash or without; before VD-19's point 3 it was 30, his rest and his way, where the set-back before laid no flash). */
const FEWEST_HELD = 168;
const FEWEST_RESTED = 48;

interface Push { name: string; forward: number; right: number }
const stick = (deg: number, share = 1): Push => ({ name: `stick ${deg}`, forward: share * Math.cos((deg * Math.PI) / 180), right: share * Math.sin((deg * Math.PI) / 180) });
const keys = (name: string, forward: number, right: number): Push => ({ name: `keys ${name}`, forward, right });
const sticks = (from: number, to: number): Push[] => Array.from({ length: to - from + 1 }, (_, i) => stick(from + i));

interface Back { tick: number; by: string; countBefore: number; stoodBefore: boolean; flash: boolean }
interface Walked { backs: Back[]; cues: Map<string, number[]>; state: WorldState; faults: string[]; lit: boolean[] }

/**
 * A walk of so many ticks from a preset. `inputsOf` gives the inputs of a tick from the state before it and from the
 * ticks since the last set-back (null before the first; 0 in the tick after it); `each` may name a fault of a
 * tick, in words, from the last set-back before that tick.
 */
function walk(preset: string, ticks: number, inputsOf: (before: WorldState, since: number | null) => TickInputs, each?: (before: WorldState, after: WorldState, back: boolean, last: Back | undefined) => string | null, on: World = world): Walked {
  let state = makeState(on, cfg.seed, preset);
  const out: Walked = { backs: [], cues: new Map(), state, faults: [], lit: [] };
  for (let n = 0; n < ticks; n += 1) {
    const before = state;
    const last = out.backs.at(-1);
    const r = stepState(on, before, inputsOf(before, last ? before.tick - last.tick : null));
    state = r.state;
    for (const e of r.events) if (e.kind === 'cue') out.cues.set(e.cue, [...(out.cues.get(e.cue) ?? []), state.tick]);
    const back = r.events.find((e): e is Extract<TickEvent, { kind: 'setBack' }> => e.kind === 'setBack');
    if (back) out.backs.push({ tick: state.tick, by: back.by, countBefore: before.walker.flashTicks, stoodBefore: before.walker.stands !== undefined, flash: back.flashTicks > 0 });
    out.lit.push(state.walker.flashTicks > 0);
    const fault = each?.(before, state, back !== undefined, last);
    if (fault) out.faults.push(`tick ${state.tick}: ${fault}`);
  }
  out.state = state;
  return out;
}

const gapsOf = (w: Walked): number[] => w.backs.slice(1).map((b, i) => b.tick - w.backs[i].tick);
/** The ticks in which a flash began, and the ticks from each to the next. */
const flashesOf = (w: Walked): number[] => w.backs.filter((b) => b.flash).map((b) => b.tick);
const apartOf = (w: Walked): number[] => flashesOf(w).slice(1).map((t, i) => t - flashesOf(w)[i]);
/** The most ticks the picture is lit in any span of so many ticks in a row. */
function mostLit(lit: readonly boolean[], span: number): number {
  let most = 0;
  let now = 0;
  lit.forEach((on, i) => {
    now += (on ? 1 : 0) - (i >= span && lit[i - span] ? 1 : 0);
    most = Math.max(most, now);
  });
  return most;
}

const pushed = (push: Push, run: boolean): TickInputs => ({ ...still, move: { forward: push.forward, right: push.right, run } });
const same = (a: readonly number[], b: readonly number[]): boolean => a.length === b.length && a.every((v, i) => v === b[i]);
/** The walk to a walker's first set-back under a push, and the state of that tick. */
function toFirstBack(on: World, preset: string, inputs: TickInputs): WorldState {
  let state = makeState(on, cfg.seed, preset);
  for (let n = 0; n < HELD_TICKS; n += 1) {
    const r = stepState(on, state, inputs);
    state = r.state;
    if (r.events.some((e) => e.kind === 'setBack')) return state;
  }
  throw new Error(`No set-back came in ${HELD_TICKS} ticks.`);
}

/**
 * What a push that is never let go must give after each of its set-backs: the count of the flash falls by one a tick
 * from the whole to 0 and stays 0; he stands on the point for the flash and the seconds of the config; the walker
 * holds `stands` with its two counts till the last of those ticks, and not after it; no state before the first
 * set-back holds it.
 */
function heldRule(preset: string) {
  const point = pointOf(preset);
  return (before: WorldState, after: WorldState, back: boolean, last: Back | undefined): string | null => {
    if (before.tick + 1 !== after.tick) return 'a tick is missing';
    if (back) {
      if (after.walker.flashTicks !== WHOLE) return `the count is ${after.walker.flashTicks} in the tick of the set-back`;
      if (!same(after.walker.feet, point)) return `the set-back put him at [${after.walker.feet.join(', ')}], off the point`;
      if (after.walker.flashApart !== APART) return `flashApart is ${after.walker.flashApart} in the tick of the set-back`;
      return after.walker.stands?.restTicks === 0 && after.walker.stands.outTicks === 0 ? null : 'the set-back did not lay stands at 0 and 0';
    }
    if (last === undefined) return 'stands' in after.walker || 'flashApart' in after.walker ? 'a state with no set-back before it holds stands or flashApart' : null;
    const since = after.tick - last.tick;
    if (since < APART ? after.walker.flashApart !== APART - since : 'flashApart' in after.walker) return `flashApart is ${after.walker.flashApart}, ${since} ticks after the set-back`;
    if (since > STAND) return 'stands' in after.walker ? `he holds stands ${since} ticks after the set-back` : null;
    if (after.walker.flashTicks !== Math.max(0, WHOLE - since)) return `the count is ${after.walker.flashTicks}, ${since} ticks after the set-back`;
    if (!same(after.walker.feet, point)) return `he stands at [${after.walker.feet.join(', ')}], off the point, ${since} ticks after the set-back`;
    if (after.walker.gait !== 'still') return `his gait is ${after.walker.gait}, ${since} ticks after the set-back`;
    if (since === STAND) return 'stands' in after.walker ? 'he holds stands in the last tick of the stand' : null;
    return after.walker.stands?.restTicks === 0 && after.walker.stands.outTicks === Math.max(0, since - WHOLE) ? null : `stands is ${JSON.stringify(after.walker.stands)}, ${since} ticks after the set-back`;
  };
}

describe('the two counts of the stand and the floor under the flash', () => {
  it('are keys of the config, each with its note: 12 ticks of rest and 2 seconds after the flash, 150 ticks of a held push with the flash; 2 seconds from flash to flash', () => {
    expect([REST, cfg.walk.build.setBackStandSeconds, WHOLE, OUT, STAND, cfg.walk.build.flashApartSeconds, APART]).toEqual([12, 2, 30, 120, LEAD_FEWEST, 2, 120]);
    const build = cfg.walk.build as unknown as Record<string, unknown>;
    for (const note of ['setBackRestNote', 'setBackStandNote', 'flashApartNote']) expect(String(build[note])).toContain("The build's starting number (addendum 005, rule 23).");
  });

  it('fail the making of the world, in words, where the config lacks one', () => {
    const lacking = (key: 'setBackRestTicks' | 'setBackStandSeconds' | 'flashApartSeconds', value: unknown): WalkSources => ({ ...sources, config: { ...cfg, walk: { ...cfg.walk, build: { ...cfg.walk.build, [key]: value } } } }) as WalkSources;
    for (const value of [undefined, 0, 1.5, '12']) expect(() => makeWorld(lacking('setBackRestTicks', value), [])).toThrow('The walk: walk.build.setBackRestTicks is no count of ticks');
    for (const value of [undefined, -1, '2']) expect(() => makeWorld(lacking('setBackStandSeconds', value), [])).toThrow('The walk: walk.build.setBackStandSeconds is no time');
    // The floor is no shorter than the flash itself: a number under danger.flashSeconds is refused, that number itself is taken.
    for (const value of [undefined, 0, cfg.danger.flashSeconds - 0.1, '2']) expect(() => makeWorld(lacking('flashApartSeconds', value), [])).toThrow('The walk: walk.build.flashApartSeconds is no time or is under danger.flashSeconds');
    expect(() => makeWorld(lacking('flashApartSeconds', cfg.danger.flashSeconds), [])).not.toThrow();
  });

  it('are read: with 5 ticks of rest and 1 second in the config, the stand ends by those', () => {
    // The floor is laid at the flash's own length here, so that every set-back of these walks lays its flash.
    const other = makeWorld({ ...sources, config: { ...cfg, walk: { ...cfg.walk, build: { ...cfg.walk.build, setBackRestTicks: 5, setBackStandSeconds: 1, flashApartSeconds: cfg.danger.flashSeconds } } } }, gatherSystems());
    // At the broken end, running, stick 315: a held push is set back every 30 + 60 ticks and his way; a push let go for 5 ticks after each, every 30 ticks and his way.
    const held = walk(END, CUE_TICKS, () => pushed(stick(315), true), undefined, other);
    expect(new Set(gapsOf(held))).toEqual(new Set([WHOLE + hz + held.backs[0].tick]));
    const rested = walk(END, CUE_TICKS, (_before, since) => (since !== null && since < 5 ? still : pushed(stick(315), true)), undefined, other);
    expect(new Set(gapsOf(rested))).toEqual(new Set([WHOLE + rested.backs[0].tick]));
    const short = walk(END, CUE_TICKS, (_before, since) => (since !== null && since < 4 ? still : pushed(stick(315), true)), undefined, other);
    expect(short.backs.map((b) => b.tick)).toEqual(held.backs.map((b) => b.tick));
    for (const w of [held, rested, short]) expect(w.backs.every((b) => b.flash)).toBe(true);
  });

  it('are read: with 1 second from flash to flash in the config, a push let go after each set-back lights the picture once a second and no oftener', () => {
    const other = makeWorld({ ...sources, config: { ...cfg, walk: { ...cfg.walk, build: { ...cfg.walk.build, flashApartSeconds: 1 } } } }, gatherSystems());
    const rested = walk(END, CUE_TICKS, (_before, since) => (since !== null && since < REST ? still : pushed(stick(315), true)), undefined, other);
    expect(rested.backs.length).toBeGreaterThan(flashesOf(rested).length);
    expect(Math.min(...apartOf(rested))).toBeGreaterThanOrEqual(hz);
    expect(Math.min(...apartOf(rested))).toBeLessThan(APART);
  });
});

describe('a push held through a set-back', () => {
  describe('at the broken end of the boardwalk, held 1200 ticks', () => {
    // The tick of the first set-back, MEASURED on this tree: his way from the start to the fall.
    const FIRST = { running: [20, 20, 37, 44, 18, 18, 18, 18], walking: [40, 40, 73, 66, 36, 36, 35, 36] } as const;
    for (const run of [true, false]) {
      [stick(315), keys('W with A', 1, -1), stick(292.5), stick(22.5), ...sticks(321, 324)].forEach((push, i) => {
        const first = FIRST[run ? 'running' : 'walking'][i];
        it(`${run ? 'running' : 'walking'}, ${push.name}: one set-back in every ${STAND + first} ticks and no more; after each the count falls from the whole to 0 and stays 0, and he stands on the point for ${STAND} ticks`, () => {
          const w = walk(END, HELD_TICKS, () => pushed(push, run), heldRule(END));
          expect(w.faults).toEqual([]);
          // The first comes after his way to the fall; each later one after the stand and that way again.
          expect(w.backs.map((b) => b.tick)).toEqual(Array.from({ length: Math.floor((HELD_TICKS - first) / (STAND + first)) + 1 }, (_, n) => first + n * (STAND + first)));
          expect(w.backs.every((b) => b.countBefore === 0 && !b.stoodBefore && b.by === 'a fall off the broken end')).toBe(true);
          expect(Math.min(...gapsOf(w))).toBeGreaterThanOrEqual(LEAD_FEWEST);
        });
      });
    }
  });

  describe('at the sill of the log run, running, held 1200 ticks', () => {
    // MEASURED on this tree: two set-backs come, by the logs, and no third: after two the logs give way (their mercy), and he goes on.
    for (const push of [stick(337.5), stick(22.5), stick(45), keys('W with D', 1, 1), ...sticks(347, 358)]) {
      it(`${push.name}: two set-backs by the logs, the stand and more apart, the count at 0 before each; he stands on the point after each`, () => {
        const w = walk(SILL, HELD_TICKS, () => pushed(push, true), heldRule(SILL));
        expect(w.faults).toEqual([]);
        expect(w.backs.map((b) => [b.countBefore, b.stoodBefore, b.by.startsWith('Spiked log ')])).toEqual([[0, false, true], [0, false, true]]);
        expect(gapsOf(w)[0]).toBeGreaterThanOrEqual(STAND + 20);
      });
    }
  });

  describe('at the top of the stair of the escape, held back 1200 ticks', () => {
    // MEASURED on this tree: four set-backs come in the 1200 ticks, by the water that rises, 279 ticks apart: the
    // 150 of the stand and the 129 of his way back down into the water. Walking the first at tick 128, running at 126.
    for (const [push, run, at] of [[stick(180), false, 128], [keys('S', -1, 0), false, 128], [keys('S', -1, 0), true, 126]] as const) {
      it(`${run ? 'running' : 'walking'}, ${push.name}: after each set-back he moves no more for ${STAND} ticks, and the count is 0 in the tick before every set-back`, () => {
        const w = walk(STAIR_TOP, HELD_TICKS, () => pushed(push, run), heldRule(STAIR_TOP));
        expect(w.faults).toEqual([]);
        expect(w.backs.every((b) => b.countBefore === 0 && !b.stoodBefore && b.by === 'The rising water in the hall of roots')).toBe(true);
        expect(w.backs.map((b) => b.tick)).toEqual([at, at + 279, at + 558, at + 837]);
      });
    }
  });

  it('gives the two cues of the set-back once for each set-back: at the broken end, running, stick 315, held 600 ticks', () => {
    const row = setBackPresets(world).find((x) => x.name === END)!.row;
    const [cue, returnCue] = [cfg.danger.causes[row.cause].cue, cfg.danger.returnCue];
    expect([cue, returnCue]).toEqual(['U04', 'U05']);
    const w = walk(END, CUE_TICKS, () => pushed(stick(315), true));
    // MEASURED: four set-backs in the 600 ticks, at ticks 20, 190, 360 and 530.
    expect(w.backs.map((b) => b.tick)).toEqual([20, 190, 360, 530]);
    for (const name of [cue, returnCue]) {
      const given = w.cues.get(name) ?? [];
      expect(given, name).toHaveLength(w.backs.length);
      // From each set-back to the next, each cue once: none before the first, and none twice in one flash.
      w.backs.forEach((b, i) => expect(given.filter((t) => t >= b.tick && t < (w.backs[i + 1]?.tick ?? CUE_TICKS + 1)), `${name} after tick ${b.tick}`).toHaveLength(1));
    }
  });

  it('takes his turn, his head and his hands as ever: he who holds the push stands as he who let it go, tick by tick', () => {
    // Two walkers at the broken end, running, stick 315. From the set-back on both turn, look round and move a hand,
    // each tick another pose; one holds the push, the other has let it go.
    const TURN_DEG = 1.5;
    const TICKS = 2 * WHOLE;
    let held = toFirstBack(world, END, pushed(stick(315), true));
    let free = held;
    const point = pointOf(END);
    for (let n = 1; n <= TICKS; n += 1) {
      const head: Pose = { p: still.head.p, q: quatOfYaw(-n) };
      const main: Pose = { p: [still.hands.main.p[0] + n / 1000, still.hands.main.p[1], still.hands.main.p[2] - n / 500], q: still.hands.main.q };
      const mine = { ...still, head, hands: { main, other: still.hands.other }, turnDeg: TURN_DEG };
      const [was, wasFree] = [held, free];
      held = stepState(world, held, { ...mine, move: { ...pushed(stick(315), true).move } }).state;
      free = stepState(world, free, mine).state;
      // The turn of the rig, the look of the head and the hand are taken: none stands as in the tick before.
      expect(held.walker.rig.yawDeg, `tick ${n}`).toBe(was.walker.rig.yawDeg + TURN_DEG);
      expect(held.walker.head.q, `tick ${n}`).not.toEqual(was.walker.head.q);
      expect(held.walker.hands.main.p, `tick ${n}`).not.toEqual(was.walker.hands.main.p);
      // He stands on the point, and but for `stands` his state is the state of the walker who let go.
      expect(held.walker.feet, `tick ${n}`).toEqual(point);
      expect(held.walker.stands, `tick ${n}`).toEqual({ restTicks: 0, outTicks: Math.max(0, n - WHOLE) });
      // He who let go holds it with his rest counted, till the rest is whole.
      if (n < REST) expect(free.walker.stands, `tick ${n}`).toEqual({ restTicks: n, outTicks: 0 });
      else expect('stands' in free.walker, `tick ${n}`).toBe(false);
      expect({ ...held, walker: { ...held.walker, stands: undefined } }, `tick ${n}`).toEqual({ ...free, walker: { ...free.walker, stands: undefined } });
      expect(wasFree.tick + 1).toBe(free.tick);
    }
  });
});

describe('the rider: at the broken end, ahead with left, 180 s', () => {
  // No two set-backs of a push that is not let go for the whole count come nearer than 150 ticks: the 30 of the flash and the 120 of the two seconds.
  const never = (w: Walked): void => {
    expect(w.backs.length).toBeGreaterThan(2);
    expect(w.backs.every((b) => b.countBefore === 0 && !b.stoodBefore)).toBe(true);
    expect(Math.min(...gapsOf(w))).toBeGreaterThanOrEqual(LEAD_FEWEST);
  };

  for (const [run, n, gap] of [[true, 64, 170], [false, 57, 190]] as const) {
    it(`a push held without a break, ${run ? 'running' : 'walking'}, stick 315: ${n} set-backs, each ${gap} ticks after the one before`, () => {
      const w = walk(END, LONG_TICKS, () => pushed(stick(315), run), heldRule(END));
      expect(w.faults).toEqual([]);
      never(w);
      expect([w.backs.length, [...new Set(gapsOf(w))]]).toEqual([n, [gap]]);
    });
  }

  it('a push that reads over and under the dead zone on alternate ticks, running, keys W with A: the whole push in one tick, none in the next; 57 set-backs, 190 ticks apart', () => {
    // The push of a stick inside its dead zone comes to the walk as no move (src/capture/headset.ts), so a stick at the zone's edge is a move in one tick and none in the next.
    const w = walk(END, LONG_TICKS, (before) => (before.tick % 2 === 0 ? pushed(keys('W with A', 1, -1), true) : still));
    never(w);
    expect([w.backs.length, [...new Set(gapsOf(w))]]).toEqual([57, [190]]);
  });

  it('the same with a push no stronger than a stick just outside a dead zone of 0.15, running, stick 315 at 0.16: 27 set-backs, 396 ticks apart', () => {
    const w = walk(END, LONG_TICKS, (before) => (before.tick % 2 === 0 ? pushed(stick(315, 0.16), true) : still));
    never(w);
    expect([w.backs.length, [...new Set(gapsOf(w))]]).toEqual([27, [396]]);
  });

  it('a push that rests for the count less one, again and again, running, stick 315: 11 ticks of rest and 40 of push, over and over; 62 set-backs, none nearer than 170 ticks', () => {
    const w = walk(END, LONG_TICKS, (before) => (before.tick % (REST - 1 + 40) < REST - 1 ? still : pushed(stick(315), true)));
    never(w);
    expect([w.backs.length, Math.min(...gapsOf(w))]).toEqual([62, 170]);
  });

  it('a push that rests for the count less one after each set-back, then is made for one tick, over and over through the stand, running, stick 315: 64 set-backs, 170 ticks apart', () => {
    const w = walk(END, LONG_TICKS, (_before, since) => (since !== null && since < STAND && (since + 1) % REST !== 0 ? still : pushed(stick(315), true)));
    never(w);
    expect([w.backs.length, [...new Set(gapsOf(w))]]).toEqual([64, [170]]);
  });

  it('a push that rests for the whole count after each set-back and is held again, running, stick 315: he walks in the first tick with the time of a flash out and his rest whole, and that is right; 216 set-backs, each 50 ticks after the one before, 72 of them with a flash, the flashes 150 ticks apart', () => {
    const point = pointOf(END);
    const w = walk(END, LONG_TICKS, (_before, since) => (since !== null && since < REST ? still : pushed(stick(315), true)), (before, after, back, last) => {
      if (back || last === undefined) return null;
      // For the time of a flash after every set-back, drawn or not, he stands on the point (VD-19, point 3).
      if (after.tick - last.tick <= WHOLE) return same(after.walker.feet, point) && after.walker.gait === 'still' ? null : `he moved ${after.tick - last.tick} ticks after a set-back, inside the time of a flash`;
      // While the flash runs in the state before he stands on the point, and while his rest is not whole; with the flash out and his rest whole he runs at once.
      if (before.walker.flashTicks > 0 || 'stands' in before.walker) return same(after.walker.feet, point) && after.walker.gait === 'still' ? null : 'he moved while the flash ran or his rest was not whole';
      return after.walker.gait === 'run' && !same(after.walker.feet, before.walker.feet) ? null : 'he stood with the flash out and his push rested the whole count';
    });
    expect(w.faults).toEqual([]);
    expect(w.backs.every((b) => !b.stoodBefore && (b.countBefore === 0 || !b.flash))).toBe(true);
    // After every set-back, with a flash or without: the whole count of a flash and his way from the point to the fall, as long as his first.
    // Before VD-19's point 3 a set-back without a flash held him for his rest only: 296 set-backs, 50 and 32 ticks apart, 74 flashes 146 ticks apart.
    // Before the floor (VD-17) each of the 216 set-backs of this walk laid a flash, 50 ticks apart.
    const first = w.backs[0].tick;
    expect([w.backs.length, [...new Set(gapsOf(w))]]).toEqual([216, [WHOLE + first]]);
    expect([flashesOf(w).length, [...new Set(apartOf(w))]]).toEqual([72, [150]]);
    expect(Math.min(...apartOf(w))).toBeGreaterThanOrEqual(APART);
    expect(mostLit(w.lit, APART)).toBe(WHOLE);
  });
});

describe('a push let go after a set-back', () => {
  it('ends the stand when it has rested the whole count in a row and no sooner, and after the flash he walks at once', () => {
    // At the broken end, running, stick 315: held to the set-back and some ticks past the flash.
    const push = pushed(stick(315), true);
    let state = toFirstBack(world, END, push);
    const point = state.walker.feet;
    for (let n = 0; n < WHOLE + 4; n += 1) state = stepState(world, state, push).state;
    expect(state.walker.stands).toEqual({ restTicks: 0, outTicks: 4 });
    expect(state.walker.flashTicks).toBe(0);
    // The count less one of rest, one tick of push, the count less one of rest again: he holds it yet, and stands.
    for (const inputs of [...Array.from({ length: REST - 1 }, () => still), push, ...Array.from({ length: REST - 1 }, () => still)]) state = stepState(world, state, inputs).state;
    expect(state.walker.stands).toEqual({ restTicks: REST - 1, outTicks: 4 + 2 * REST - 1 });
    expect(state.walker.feet).toEqual(point);
    // One tick of rest more makes the count whole: the walker holds it no more, and stands, for he does not push.
    const rested = stepState(world, state, still).state;
    expect('stands' in rested.walker).toBe(false);
    expect(rested.walker.feet).toEqual(point);
    // The push again: he runs in that very tick.
    const off = stepState(world, rested, push).state;
    expect(off.walker.gait).toBe('run');
    expect(off.walker.feet).not.toEqual(point);
    expect('stands' in off.walker).toBe(false);
  });

  it('counts the rest from the set-back on, while the flash runs too: rested the whole count inside the flash, he walks in the first tick with the flash out', () => {
    const push = pushed(stick(315), true);
    let state = toFirstBack(world, END, push);
    const point = state.walker.feet;
    for (let n = 0; n < REST; n += 1) state = stepState(world, state, still).state;
    expect('stands' in state.walker).toBe(false);
    for (let n = REST; n < WHOLE; n += 1) {
      state = stepState(world, state, push).state;
      expect([state.walker.gait, state.walker.feet], `tick ${n + 1} after the set-back`).toEqual(['still', point]);
    }
    expect(state.walker.flashTicks).toBe(0);
    const off = stepState(world, state, push).state;
    expect(off.walker.gait).toBe('run');
    expect(off.walker.feet).not.toEqual(point);
  });

  describe('a walker who taps at the broken end, 1200 ticks', () => {
    const fewest = { short: [] as number[], whole: [] as number[] };
    for (const [push, run] of [[stick(315), true], [stick(321), true], [stick(324), true], [stick(323), false]] as const) {
      it(`${run ? 'running' : 'walking'}, ${push.name}, after each set-back one tick of rest, then the push again: one tick is no rest; he is set back as he who holds the push, the count at 0 before each`, () => {
        const w = walk(END, HELD_TICKS, (_before, since) => (since === 0 ? still : pushed(push, run)));
        expect(w.backs.length).toBeGreaterThan(2);
        expect(w.backs.every((b) => b.countBefore === 0 && !b.stoodBefore)).toBe(true);
        expect(new Set(gapsOf(w))).toEqual(new Set([STAND + w.backs[0].tick]));
        fewest.short.push(Math.min(...gapsOf(w)));
      });

      it(`${run ? 'running' : 'walking'}, ${push.name}, after each set-back the whole count of rest, then the push again: the count is 0 in the tick before every set-back that lays a flash, and he stands for the time of a flash after each, drawn or not`, () => {
        const point = pointOf(END);
        const w = walk(END, HELD_TICKS, (_before, since) => (since !== null && since < REST ? still : pushed(push, run)), (before, after, back, last) => {
          if (back || last === undefined) return null;
          if (after.tick - last.tick > WHOLE && before.walker.flashTicks === 0) return null;
          return same(after.walker.feet, point) && after.walker.gait === 'still' ? null : 'he moved while the flash ran, or inside the time of a flash after a set-back';
        });
        expect(w.faults).toEqual([]);
        expect(w.backs.length).toBeGreaterThan(2);
        expect(w.backs.every((b) => !b.stoodBefore && (b.countBefore === 0 || !b.flash))).toBe(true);
        // After a set-back he walks when the time of a flash is out, with a flash or without (before VD-19's point 3: after one without, when his rest was whole, 18 ticks sooner). The flashes: the floor apart and more.
        expect(w.backs.some((b) => !b.flash)).toBe(true);
        expect(new Set(gapsOf(w))).toEqual(new Set([WHOLE + w.backs[0].tick]));
        expect(Math.min(...apartOf(w))).toBeGreaterThanOrEqual(APART);
        expect(mostLit(w.lit, APART)).toBe(WHOLE);
        fewest.whole.push(Math.min(...gapsOf(w)));
      });
    }

    it('the fewest ticks between two of his set-backs: 168 where his rest is one tick, never under the 150 of the stand; 48 where it is the whole count, the time of a flash and his way, with a flash or without', () => {
      expect([fewest.short.length, fewest.whole.length]).toEqual([4, 4]);
      expect([Math.min(...fewest.short), Math.min(...fewest.whole)]).toEqual([FEWEST_HELD, FEWEST_RESTED]);
      expect(FEWEST_HELD).toBeGreaterThanOrEqual(LEAD_FEWEST);
      expect(FEWEST_RESTED).toBeGreaterThan(WHOLE);
    });
  });

  it('a list that walks on after a set-back lets go for the whole count, stands while the flash runs and comes where it walks to', () => {
    // The walk's own test world: the thing that sets back stands ahead of the point; the second step walks to a place beside the point.
    const tw = testWorld(sources);
    const w = makeWorld(sources, [tw.system]);
    const to = spot(tw.base, 1, 2);
    const played = playList(w, { format: INPUT_LIST_FORMAT, preset: tw.preset, steps: [{ do: 'walk to', p: spot(tw.base, TEST_WORLD.thingForwardM, 0) }, { do: 'walk to', p: to }] });
    expect(played.steps.map((s) => s.end)).toEqual(['set back', 'done']);
    expect(played.events.filter((e) => e.kind === 'setBack')).toHaveLength(1);
    const at = played.steps[0].ticks;
    const moves = played.inputs.map((i) => Math.hypot(i.move.forward, i.move.right) > 0);
    // Every tick of the list holds a move but the count of ticks after the set-back.
    expect(moves.flatMap((m, i) => (m ? [] : [i]))).toEqual(Array.from({ length: REST }, (_, i) => at + i));
    // The second step takes the whole count of the flash and the ticks of its way, dry and walking.
    const way = Math.ceil((Math.hypot(to[0] - tw.row.point[0], to[1] - tw.row.point[2]) / cfg.walk.walkSpeedMps) * hz - 1e-9);
    expect(played.steps[1].ticks).toBe(WHOLE + way);
    expect('stands' in played.state.walker).toBe(false);
  });
});

describe('the floor under the flash', () => {
  /** A test world with a made-up danger on the set-back point itself: it sets back in every tick in which the other hand is closed. */
  function dangerAtThePoint(): { on: World; preset: string; point: readonly number[]; open: TickInputs; closed: TickInputs } {
    const tw = testWorld(sources);
    const system: System<{ idle: true }> = {
      name: 'test danger',
      ground: (from) => testGround(tw.base, from.config.walk.build.stepRiseM),
      make: () => ({ idle: true }),
      step(slot, tick) {
        if (tick.inputs.grip.other) tick.setBack('the test');
        return slot;
      },
      moving: (): Moving => ({ shapes: [], waters: [], floors: [] }),
    };
    const on = makeWorld(sources, [system]);
    const open = stillInputs(on);
    return { on, preset: tw.preset, point: tw.row.point, open, closed: { ...open, grip: { main: false, other: true } } };
  }

  it('the head carried on by its own steps off the broken end, at a walk, 1200 ticks: he is put back each time, 30 times, 40 ticks apart; 10 flashes, 120 ticks apart', () => {
    // A wearer's own steps in his room: no push; his head goes on at the walking speed, in the world, along the way a push of stick 315 would take him.
    const point = pointOf(END);
    const from = makeState(world, cfg.seed, END);
    const one = stepState(world, from, pushed(stick(315), false)).state;
    const [dx, dz] = [one.walker.feet[0] - from.walker.feet[0], one.walker.feet[2] - from.walker.feet[2]];
    const stepM = cfg.walk.walkSpeedMps / hz / Math.hypot(dx, dz);
    const w = walk(END, HELD_TICKS, (before) => {
      const [x, z] = turned(before.walker.head.p[0] + dx * stepM - before.walker.rig.p[0], before.walker.head.p[2] + dz * stepM - before.walker.rig.p[2], 0 - before.walker.rig.yawDeg);
      return { ...still, head: { p: [x, still.head.p[1], z], q: still.head.q } };
    }, (before, after, back) => {
      // His own steps are his: he moves in every tick, while the flash runs too; a set-back puts him on the point, with a flash or without.
      if (back) return same(after.walker.feet, point) && after.walker.stands?.restTicks === 0 ? null : 'the set-back did not put him on the point with his stand';
      return same(after.walker.feet, before.walker.feet) ? 'his own step moved him nowhere' : null;
    });
    expect(w.faults).toEqual([]);
    expect([w.backs.length, [...new Set(gapsOf(w))]]).toEqual([30, [40]]);
    // Every set-back asks its two cues, the one that lays no flash too (the lead's ruling VD-25, point 4): each of the two 30 times, once in the tick of each set-back.
    const row = setBackPresets(world).find((x) => x.name === END)!.row;
    for (const name of [cfg.danger.causes[row.cause].cue, cfg.danger.returnCue]) {
      const given = w.cues.get(name) ?? [];
      expect(given, name).toHaveLength(30);
      expect(given, name).toEqual(w.backs.map((b) => b.tick));
    }
    expect([flashesOf(w).length, [...new Set(apartOf(w))]]).toEqual([10, [APART]]);
    expect(Math.min(...apartOf(w))).toBeGreaterThanOrEqual(APART);
    // A set-back that lays no flash leaves the one that runs to run out: the count falls by one a tick whatever comes.
    expect(w.backs.filter((b) => !b.flash).map((b) => b.countBefore)).toEqual(Array.from({ length: 20 }, () => 0));
    expect(mostLit(w.lit, APART)).toBe(WHOLE);
  });

  it('a made-up danger at the point itself, a set-back in every tick for 600 ticks: he is put back 600 times; the picture is lit in at most 30 of any 120 ticks in a row, and the flash goes out', () => {
    const t = dangerAtThePoint();
    let state = makeState(t.on, cfg.seed, t.preset);
    const [lit, began, counts]: [boolean[], number[], number[]] = [[], [], []];
    let backs = 0;
    for (let n = 1; n <= CUE_TICKS; n += 1) {
      const r = stepState(t.on, state, t.closed);
      state = r.state;
      const back = r.events.filter((e): e is Extract<TickEvent, { kind: 'setBack' }> => e.kind === 'setBack');
      expect(back, `tick ${n}`).toHaveLength(1);
      backs += 1;
      // Every one of them puts him on the point and lays his stand, with the time of a flash to hold him where it lays none; the flash it lays is whole or none.
      expect([state.walker.feet, state.walker.stands], `tick ${n}`).toEqual([t.point, back[0].flashTicks > 0 ? { restTicks: 0, outTicks: 0 } : { restTicks: 0, outTicks: 0, holdTicks: WHOLE }]);
      expect([[cfg.danger.flashSeconds, WHOLE], [0, 0]], `tick ${n}`).toContainEqual([back[0].flashSeconds, back[0].flashTicks]);
      if (back[0].flashTicks > 0) began.push(n);
      lit.push(state.walker.flashTicks > 0);
      counts.push(state.walker.flashTicks);
    }
    expect(backs).toBe(CUE_TICKS);
    expect(began).toEqual([1, 121, 241, 361, 481]);
    // Each flash runs out as it was laid, from the whole count by one a tick to 0, and the picture stays unlit till the next: 30 lit ticks in every 120.
    expect(counts.slice(0, APART)).toEqual(Array.from({ length: APART }, (_, i) => Math.max(0, WHOLE - i)));
    expect(mostLit(lit, APART)).toBe(WHOLE);
    expect(lit.filter(Boolean)).toHaveLength(began.length * WHOLE);
    // The flash is out while the danger still sets him back, and stays out when it has gone.
    expect(state.walker.flashTicks).toBe(0);
    for (let n = 0; n < APART; n += 1) {
      state = stepState(t.on, state, t.open).state;
      expect(state.walker.flashTicks).toBe(0);
    }
    expect('flashApart' in state.walker).toBe(false);
  });

  it('the first set-back after a long quiet lays its flash in its own tick, whole; one that comes 119 ticks after a flash began lays none, one that comes 120 ticks after lays its own', () => {
    const t = dangerAtThePoint();
    const QUIET = 20;
    for (const [later, flash] of [[APART - 1, false], [APART, true]] as const) {
      let state = makeState(t.on, cfg.seed, t.preset);
      for (let n = 1; n < QUIET; n += 1) state = stepState(t.on, state, t.open).state;
      expect('flashApart' in state.walker).toBe(false);
      // The first: the row of the list as ever, the whole count in the state of that tick.
      const first = stepState(t.on, state, t.closed);
      state = first.state;
      expect(first.events.filter((e) => e.kind === 'setBack')).toEqual([expect.objectContaining({ kind: 'setBack', by: 'the test', flashSeconds: cfg.danger.flashSeconds, flashTicks: WHOLE })]);
      expect([state.tick, state.walker.flashTicks, state.walker.flashApart]).toEqual([QUIET, WHOLE, APART]);
      for (let n = 1; n < later; n += 1) state = stepState(t.on, state, t.open).state;
      expect([state.walker.flashTicks, state.walker.flashApart]).toEqual([0, APART - later + 1]);
      // The second: he is put back with his stand either way; the row of the list says 0 and 0 where no flash is laid.
      const second = stepState(t.on, state, t.closed);
      state = second.state;
      expect(second.events.filter((e) => e.kind === 'setBack')).toEqual([expect.objectContaining({ kind: 'setBack', by: 'the test', flashSeconds: flash ? cfg.danger.flashSeconds : 0, flashTicks: flash ? WHOLE : 0 })]);
      expect([state.tick, state.walker.feet, state.walker.stands, state.walker.flashTicks, state.walker.flashApart]).toEqual([QUIET + later, t.point, flash ? { restTicks: 0, outTicks: 0 } : { restTicks: 0, outTicks: 0, holdTicks: WHOLE }, flash ? WHOLE : 0, flash ? APART : APART - later]);
    }
  });

  // The lead's ruling VD-19, point 3: a set-back that lays no flash holds him as long as the flash would have run.
  /** Two walkers of the made-up danger, each set back twice: the second set-back of the one comes the floor after the first and lays a flash, that of the other comes sooner and lays none. */
  function drawnAndNot(): { t: ReturnType<typeof dangerAtThePoint>; ahead: TickInputs; drawn: WorldState; not: WorldState } {
    const t = dangerAtThePoint();
    const ahead: TickInputs = { ...t.open, move: { forward: 1, right: 0, run: true } };
    const SOONER = APART / 2;
    const twice = (later: number, flashTicks: number): WorldState => {
      let state = stepState(t.on, makeState(t.on, cfg.seed, t.preset), t.closed).state;
      for (let n = 1; n < later; n += 1) state = stepState(t.on, state, t.open).state;
      // Before the second he stands on the point, with no flash and no stand left.
      expect([state.walker.feet, state.walker.flashTicks, 'stands' in state.walker]).toEqual([t.point, 0, false]);
      const second = stepState(t.on, state, { ...ahead, grip: t.closed.grip });
      expect(second.events.filter((e) => e.kind === 'setBack')).toEqual([expect.objectContaining({ kind: 'setBack', by: 'the test', flashTicks })]);
      expect([second.state.walker.feet, second.state.walker.flashTicks]).toEqual([t.point, flashTicks]);
      return second.state;
    };
    return { t, ahead, drawn: twice(APART, WHOLE), not: twice(SOONER, 0) };
  }

  it('a set-back that lays no flash holds a push that is not let go as one with a flash does: he stands on the point for the 30 ticks of a flash and the 120 of the stand, tick by tick as he whom a flash holds, and walks in the next', () => {
    const { t, ahead, ...at } = drawnAndNot();
    let [drawn, not] = [at.drawn, at.not];
    expect([drawn.walker.stands, not.walker.stands]).toEqual([{ restTicks: 0, outTicks: 0 }, { restTicks: 0, outTicks: 0, holdTicks: WHOLE }]);
    for (let n = 1; n <= STAND; n += 1) {
      [drawn, not] = [stepState(t.on, drawn, ahead).state, stepState(t.on, not, ahead).state];
      // The picture is not lit for him whose set-back laid no flash; the time of the flash is counted in his stand, and the seconds of the stand from its end.
      expect([drawn.walker.flashTicks, not.walker.flashTicks], `tick ${n}`).toEqual([Math.max(0, WHOLE - n), 0]);
      expect([not.walker.feet, not.walker.gait], `tick ${n}`).toEqual([t.point, 'still']);
      expect([drawn.walker.feet, drawn.walker.gait], `tick ${n}`).toEqual([t.point, 'still']);
      const after = n < STAND ? { restTicks: 0, outTicks: Math.max(0, n - WHOLE) } : undefined;
      expect(drawn.walker.stands, `tick ${n}`).toEqual(after);
      expect(not.walker.stands, `tick ${n}`).toEqual(n < WHOLE ? { restTicks: 0, outTicks: 0, holdTicks: WHOLE - n } : after);
    }
    // The tick after the stand: both run, from the same place to the same place.
    [drawn, not] = [stepState(t.on, drawn, ahead).state, stepState(t.on, not, ahead).state];
    expect([not.walker.gait, same(not.walker.feet, t.point)]).toEqual(['run', false]);
    expect([drawn.walker.gait, drawn.walker.feet]).toEqual([not.walker.gait, not.walker.feet]);
  });

  it('a push let go for the whole count inside the time of a flash that was not laid: he stands till that time is out and walks in the first tick after it, as after a flash; the count less one of rest is no rest', () => {
    for (const [rest, walksAt] of [[REST, WHOLE + 1], [REST - 1, STAND + 1]] as const) {
      const { t, ahead, ...at } = drawnAndNot();
      let [drawn, not] = [at.drawn, at.not];
      for (let n = 1; n <= walksAt; n += 1) {
        const inputs = n <= rest ? t.open : ahead;
        [drawn, not] = [stepState(t.on, drawn, inputs).state, stepState(t.on, not, inputs).state];
        // He whose set-back laid no flash stands and walks tick by tick as he whom the flash holds.
        expect([not.walker.feet, not.walker.gait], `rest ${rest}, tick ${n}`).toEqual([drawn.walker.feet, drawn.walker.gait]);
        expect([same(not.walker.feet, t.point), not.walker.gait], `rest ${rest}, tick ${n}`).toEqual(n < walksAt ? [true, 'still'] : [false, 'run']);
        // While the time of the flash runs he holds his stand, his rest counted in it and kept once it is whole.
        if (n < WHOLE) expect(not.walker.stands, `rest ${rest}, tick ${n}`).toEqual({ restTicks: n <= rest ? n : rest === REST ? REST : 0, outTicks: 0, holdTicks: WHOLE - n });
        if (rest === REST && n >= WHOLE) expect('stands' in not.walker, `tick ${n}`).toBe(false);
      }
    }
  });

  it('a set-back with no flash that comes while a flash still runs: the flash runs out as it was laid, and he stands the whole time of a flash from the later set-back on', () => {
    const t = dangerAtThePoint();
    const ahead: TickInputs = { ...t.open, move: { forward: 1, right: 0, run: true } };
    const LATER = 10;
    let state = stepState(t.on, makeState(t.on, cfg.seed, t.preset), t.closed).state;
    for (let n = 1; n < LATER; n += 1) state = stepState(t.on, state, t.open).state;
    const second = stepState(t.on, state, t.closed);
    state = second.state;
    expect(second.events.filter((e) => e.kind === 'setBack')).toEqual([expect.objectContaining({ kind: 'setBack', flashTicks: 0 })]);
    expect([state.walker.flashTicks, state.walker.stands]).toEqual([WHOLE - LATER, { restTicks: 0, outTicks: 0, holdTicks: WHOLE }]);
    // He lets go for the whole count and pushes again: the flash is out 20 ticks after the later set-back, and he stands 10 ticks more.
    for (let n = 1; n <= WHOLE; n += 1) {
      state = stepState(t.on, state, n <= REST ? t.open : ahead).state;
      expect([state.walker.flashTicks, state.walker.feet, state.walker.gait], `tick ${n}`).toEqual([Math.max(0, WHOLE - LATER - n), t.point, 'still']);
    }
    expect('stands' in state.walker).toBe(false);
    state = stepState(t.on, state, ahead).state;
    expect([state.walker.gait, same(state.walker.feet, t.point)]).toEqual(['run', false]);
  });
});

describe('what carries him after a set-back', () => {
  it('carries him on while the push is taken as none: he who holds the push is carried as he who stands', () => {
    // A test world of this file's own: a deck that moves ahead under the set-back point of the table's first obstacle, and a system that sets back when the other hand closes.
    const T = { deckAlongM: 20, deckAcrossM: 4, deckMps: 0.5, backAtTick: 20 } as const;
    const tw = testWorld(sources);
    const base: TestBase = tw.base;
    const deckAt = (tick: number): Shape => {
      const [x, z] = spot(base, (T.deckMps * tick) / hz, 0);
      return { kind: 'box', centre: [x, base.p[1] - 0.5, z], size: [T.deckAcrossM, 1, T.deckAlongM], turnYDeg: base.yawDeg };
    };
    const system: System<{ idle: true }> = {
      name: 'test deck',
      ground: (from) => testGround(base, from.config.walk.build.stepRiseM),
      make: () => ({ idle: true }),
      step(slot, tick) {
        if (tick.gripped.other) tick.setBack('the test');
        return slot;
      },
      moving: (_slot, tick): Moving => ({ shapes: [], waters: [], floors: [{ id: 'test deck', shape: deckAt(tick) }] }),
    };
    const w = makeWorld(sources, [system]);
    const mine = stillInputs(w);
    const ahead: TickInputs = { ...mine, move: { forward: 1, right: 0, run: true } };
    let held = makeState(w, cfg.seed, tw.preset);
    let backs = 0;
    for (let n = 1; n <= T.backAtTick; n += 1) {
      const r = stepState(w, held, n === T.backAtTick ? { ...mine, grip: { main: false, other: true } } : mine);
      held = r.state;
      backs += r.events.filter((e) => e.kind === 'setBack').length;
    }
    expect(backs).toBe(1);
    expect(held.walker.stands).toEqual({ restTicks: 0, outTicks: 0 });
    let free = held;
    const from = held.walker.feet;
    for (let n = 1; n <= 2 * WHOLE; n += 1) {
      held = stepState(w, held, ahead).state;
      free = stepState(w, free, mine).state;
      expect(held.walker.feet, `tick ${n}`).toEqual(free.walker.feet);
      expect(held.walker.gait, `tick ${n}`).toBe('still');
    }
    // Both were carried, by as much as the deck went in the ticks it carried them and no more.
    const went = Math.hypot(held.walker.feet[0] - from[0], held.walker.feet[2] - from[2]);
    expect(went).toBeGreaterThan(((2 * WHOLE - 2) * T.deckMps) / hz - 1e-9);
    expect(went).toBeLessThan((2 * WHOLE * T.deckMps) / hz + 1e-9);
  });
});
