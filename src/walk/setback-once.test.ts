// One set-back gives one flash (kit/02-SUBJECT.md, How danger works: "The flash is one short flash of the whole
// picture, never a strobe."; the lead's ruling VD-12 of Dec 14, 2026, 4:29 PM MT). Before it a push held at the
// broken end of the boardwalk walked him off it again every 20 ticks, each time with a new flash, so that the flash
// never went out. What is held here, on the site as the systems of the folders give it:
// - While the flash runs (`flashTicks` over 0 in the state before) the move of the inputs is taken as none.
// - A set-back sets `pushHeld` on the walker; while it is set the move of the inputs is taken as none; the first
//   tick whose inputs hold no move clears it. A state with no set-back before it never holds it.
// - His turn, his head and his hands are taken as ever, and what carries him carries him on.
// - Nothing hides a set-back: one that comes is counted here with the count of the flash in the tick before it.
// The pushes are the lead's own: a stick's direction in degrees from ahead, to the right; keys as W, A, S, D.
// Each case of the site was shown red once by hand on Dec 14, 2026, on a copy outside the tree that holds the walk
// as it stood before this rule (the first lines of the failures stand in the hand-in of that day).
import { describe, expect, it, vi } from 'vitest';
import { resolve } from 'node:path';
import type { Moving, Pose, Shape, System, TickEvent, TickInputs, WorldState } from './contract.ts';
import { quatOfYaw } from './geometry.ts';
import { INPUT_LIST_FORMAT } from './inputs.ts';
import { playList } from './play.ts';
import { readWalkSources } from './sources-node.ts';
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

/** The set-back points the cases start from, by the names of their presets. */
const END = 'setback.boardwalk.end';
const SILL = 'setback.logrun.sill';
const STAIR_TOP = 'setback.escape.stairTop';
const pointOf = (preset: string): readonly number[] => setBackPresets(world).find((x) => x.name === preset)!.row.point;

/** The ticks a push is held, and the ticks the cues are counted over: the lead's numbers. */
const HELD_TICKS = 1200;
const CUE_TICKS = 600;
/** The fewest ticks between two set-backs of a walker who taps, MEASURED on this tree on Dec 14, 2026: running, at stick 321 to 324. */
const FEWEST_TAPPED = 48;

interface Push { name: string; forward: number; right: number }
const stick = (deg: number): Push => ({ name: `stick ${deg}`, forward: Math.cos((deg * Math.PI) / 180), right: Math.sin((deg * Math.PI) / 180) });
const keys = (name: string, forward: number, right: number): Push => ({ name: `keys ${name}`, forward, right });
const sticks = (from: number, to: number): Push[] => Array.from({ length: to - from + 1 }, (_, i) => stick(from + i));

interface Back { tick: number; by: string; countBefore: number }
interface Walked { backs: Back[]; cues: Map<string, number>; state: WorldState; faults: string[] }

/**
 * A walk of so many ticks from a preset. `inputsOf` gives the inputs of a tick from the state before it and from
 * whether the tick before it held a set-back; `each` may name a fault of a tick, in words.
 */
function walk(preset: string, ticks: number, inputsOf: (before: WorldState, backBefore: boolean) => TickInputs, each?: (before: WorldState, after: WorldState, back: boolean, first: Back | undefined) => string | null): Walked {
  let state = makeState(world, cfg.seed, preset);
  const out: Walked = { backs: [], cues: new Map(), state, faults: [] };
  let backBefore = false;
  for (let n = 0; n < ticks; n += 1) {
    const before = state;
    const r = stepState(world, before, inputsOf(before, backBefore));
    state = r.state;
    for (const e of r.events) if (e.kind === 'cue') out.cues.set(e.cue, (out.cues.get(e.cue) ?? 0) + 1);
    const back = r.events.find((e): e is Extract<TickEvent, { kind: 'setBack' }> => e.kind === 'setBack');
    const first = out.backs[0];
    if (back) out.backs.push({ tick: state.tick, by: back.by, countBefore: before.walker.flashTicks });
    const fault = each?.(before, state, back !== undefined, first);
    if (fault) out.faults.push(`tick ${state.tick}: ${fault}`);
    backBefore = back !== undefined;
  }
  out.state = state;
  return out;
}

const pushed = (push: Push, run: boolean): TickInputs => ({ ...still, move: { forward: push.forward, right: push.right, run } });
const same = (a: readonly number[], b: readonly number[]): boolean => a.length === b.length && a.every((v, i) => v === b[i]);

/**
 * What a held push must give from its first set-back on: the count of the flash falls by one a tick from the whole
 * to 0 and stays 0, he stands on the point, and the walker holds `pushHeld`; before it no state holds it.
 */
function heldRule(preset: string) {
  const point = pointOf(preset);
  return (before: WorldState, after: WorldState, back: boolean, first: Back | undefined): string | null => {
    if (first === undefined && !back) return 'pushHeld' in after.walker ? 'a state with no set-back before it holds pushHeld' : null;
    const since = first === undefined ? 0 : after.tick - first.tick;
    if (back && since > 0) return null;
    if (after.walker.flashTicks !== Math.max(0, WHOLE - since)) return `the count is ${after.walker.flashTicks}, ${since} ticks after the set-back`;
    if (!same(after.walker.feet, point)) return `he stands at [${after.walker.feet.join(', ')}], off the point`;
    if (after.walker.gait !== 'still') return `his gait is ${after.walker.gait}`;
    if (after.walker.pushHeld !== true) return 'the walker does not hold pushHeld';
    return before.tick + 1 === after.tick ? null : 'a tick is missing';
  };
}

describe('a push held through a set-back', () => {
  describe('at the broken end of the boardwalk, held 1200 ticks', () => {
    for (const run of [true, false]) {
      for (const push of [stick(315), keys('W with A', 1, -1), stick(292.5), stick(22.5), ...sticks(321, 324)]) {
        it(`${run ? 'running' : 'walking'}, ${push.name}: exactly one set-back; the count falls from the whole to 0 and stays 0; he stands on the point from that tick on`, () => {
          const w = walk(END, HELD_TICKS, () => pushed(push, run), heldRule(END));
          expect(w.backs.map((b) => b.countBefore)).toEqual([0]);
          expect(w.faults).toEqual([]);
          expect(w.state.tick - w.backs[0].tick).toBeGreaterThan(WHOLE);
          expect(w.state.walker.flashTicks).toBe(0);
        });
      }
    }
  });

  describe('at the sill of the log run, running, held 1200 ticks', () => {
    for (const push of [stick(337.5), stick(22.5), stick(45), keys('W with D', 1, 1), ...sticks(347, 358)]) {
      it(`${push.name}: exactly one set-back, and he stands on the point from that tick on`, () => {
        const w = walk(SILL, HELD_TICKS, () => pushed(push, true), heldRule(SILL));
        expect(w.backs.map((b) => b.countBefore)).toEqual([0]);
        expect(w.faults).toEqual([]);
      });
    }
  });

  describe('at the top of the stair of the escape, held back 1200 ticks', () => {
    // MEASURED on this tree: one set-back comes in the 1200 ticks, by the water that rises: at tick 128 walking and
    // at tick 126 running. None comes after it in these ticks.
    for (const [push, run, at] of [[stick(180), false, 128], [keys('S', -1, 0), false, 128], [keys('S', -1, 0), true, 126]] as const) {
      it(`${run ? 'running' : 'walking'}, ${push.name}: after the first set-back he moves no more, and the count is 0 in the tick before every set-back`, () => {
        const w = walk(STAIR_TOP, HELD_TICKS, () => pushed(push, run), heldRule(STAIR_TOP));
        expect(w.faults).toEqual([]);
        expect(w.backs.every((b) => b.countBefore === 0)).toBe(true);
        expect(w.backs.map((b) => b.tick)).toEqual([at]);
      });
    }
  });

  it('gives the two cues of the set-back once each: at the broken end, running, stick 315, held 600 ticks', () => {
    const row = setBackPresets(world).find((x) => x.name === END)!.row;
    const [cue, returnCue] = [cfg.danger.causes[row.cause].cue, cfg.danger.returnCue];
    expect([cue, returnCue]).toEqual(['U04', 'U05']);
    const w = walk(END, CUE_TICKS, () => pushed(stick(315), true));
    expect(w.backs).toHaveLength(1);
    expect([w.cues.get(cue), w.cues.get(returnCue)]).toEqual([1, 1]);
  });

  it('takes his turn, his head and his hands as ever: he who holds the push stands as he who let it go, tick by tick', () => {
    // Two walkers at the broken end, running, stick 315. From the set-back on both turn, look round and move a hand,
    // each tick another pose; one holds the push, the other has let it go.
    const TURN_DEG = 1.5;
    const TICKS = 2 * WHOLE;
    let held = makeState(world, cfg.seed, END);
    let back = false;
    for (let n = 0; n < HELD_TICKS && !back; n += 1) {
      const r = stepState(world, held, pushed(stick(315), true));
      held = r.state;
      back = r.events.some((e) => e.kind === 'setBack');
    }
    expect(back).toBe(true);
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
      // He stands on the point, and but for `pushHeld` his state is the state of the walker who let go.
      expect(held.walker.feet, `tick ${n}`).toEqual(point);
      expect(held.walker.pushHeld, `tick ${n}`).toBe(true);
      expect('pushHeld' in free.walker, `tick ${n}`).toBe(false);
      expect({ ...held, walker: { ...held.walker, pushHeld: undefined } }, `tick ${n}`).toEqual(free);
      expect(wasFree.tick + 1).toBe(free.tick);
    }
  });
});

describe('a push let go after a set-back', () => {
  it('clears pushHeld in the first tick whose inputs hold no move, and after the flash he walks at once', () => {
    // At the broken end, running, stick 315: held to the set-back and some ticks past the flash; then one tick of rest; then the push again.
    const push = pushed(stick(315), true);
    let state = makeState(world, cfg.seed, END);
    let back = false;
    for (let n = 0; n < HELD_TICKS && !back; n += 1) {
      const r = stepState(world, state, push);
      state = r.state;
      back = r.events.some((e) => e.kind === 'setBack');
    }
    expect(back).toBe(true);
    for (let n = 0; n < WHOLE + 4; n += 1) state = stepState(world, state, push).state;
    expect(state.walker.pushHeld).toBe(true);
    expect(state.walker.flashTicks).toBe(0);
    // One tick of rest: the walker holds it no more, and stands.
    const rested = stepState(world, state, still).state;
    expect('pushHeld' in rested.walker).toBe(false);
    expect(rested.walker.feet).toEqual(state.walker.feet);
    // The push again: he runs in that very tick.
    const off = stepState(world, rested, push).state;
    expect(off.walker.gait).toBe('run');
    expect(off.walker.feet).not.toEqual(rested.walker.feet);
    expect('pushHeld' in off.walker).toBe(false);
  });

  describe('a walker who taps at the broken end: after each set-back one tick of rest, then the push again, 1200 ticks', () => {
    const point = pointOf(END);
    const fewest: number[] = [];
    for (const [push, run] of [[stick(315), true], [stick(321), true], [stick(324), true], [stick(323), false]] as const) {
      it(`${run ? 'running' : 'walking'}, ${push.name}: the count is 0 in the tick before every set-back, and he stands while it runs`, () => {
        const w = walk(END, HELD_TICKS, (_before, backBefore) => (backBefore ? still : pushed(push, run)), (before, after, back) => {
          // While the flash runs in the state before, the push is taken as none: he stands on the point. With the count at 0 he walks.
          if (back) return null;
          if (before.walker.flashTicks > 0) return same(after.walker.feet, point) && after.walker.gait === 'still' ? null : 'he moved while the flash ran';
          return 'pushHeld' in before.walker || after.walker.gait !== 'still' ? null : 'he stood with the flash out and the push let go once';
        });
        expect(w.faults).toEqual([]);
        expect(w.backs.length).toBeGreaterThan(2);
        expect(w.backs.every((b) => b.countBefore === 0)).toBe(true);
        // Between two set-backs lie the whole count of the flash and his way from the point to the fall, as long as his first.
        const gaps = w.backs.slice(1).map((b, i) => b.tick - w.backs[i].tick);
        expect(new Set(gaps)).toEqual(new Set([WHOLE + w.backs[0].tick]));
        for (const gap of gaps) expect(gap).toBeGreaterThanOrEqual(FEWEST_TAPPED);
        fewest.push(Math.min(...gaps));
      });
    }

    it('the fewest ticks between two of his set-backs are 48, and never under the whole count of the flash', () => {
      expect(fewest).toHaveLength(4);
      expect(Math.min(...fewest)).toBe(FEWEST_TAPPED);
      expect(FEWEST_TAPPED).toBeGreaterThan(WHOLE);
    });
  });

  it('a list that walks on after a set-back lets go for one tick, stands while the flash runs and comes where it walks to', () => {
    // The walk's own test world: the thing that sets back stands ahead of the point; the second step walks to a place beside the point.
    const tw = testWorld(sources);
    const w = makeWorld(sources, [tw.system]);
    const to = spot(tw.base, 1, 2);
    const played = playList(w, { format: INPUT_LIST_FORMAT, preset: tw.preset, steps: [{ do: 'walk to', p: spot(tw.base, TEST_WORLD.thingForwardM, 0) }, { do: 'walk to', p: to }] });
    expect(played.steps.map((s) => s.end)).toEqual(['set back', 'done']);
    expect(played.events.filter((e) => e.kind === 'setBack')).toHaveLength(1);
    const at = played.steps[0].ticks;
    const moves = played.inputs.map((i) => Math.hypot(i.move.forward, i.move.right) > 0);
    // Every tick of the list holds a move but the one after the set-back.
    expect(moves.flatMap((m, i) => (m ? [] : [i]))).toEqual([at]);
    // The second step takes the whole count of the flash and the ticks of its way, dry and walking.
    const way = Math.ceil((Math.hypot(to[0] - tw.row.point[0], to[1] - tw.row.point[2]) / cfg.walk.walkSpeedMps) * hz - 1e-9);
    expect(played.steps[1].ticks).toBe(WHOLE + way);
    expect('pushHeld' in played.state.walker).toBe(false);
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
    expect(held.walker.pushHeld).toBe(true);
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
