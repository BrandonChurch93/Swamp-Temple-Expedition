// The step cue of an act (the lead's note of Dec 4, 2026, 10:24 AM MT, point 2): an act of the table gives its step
// cue only where the floor under the walker names no ground kind. Once a floor names its kind (./contract.ts,
// Floor.ground) the walk gives his steps on it (./steps.ts), and the act on it gives none of its own: no step sounds
// twice, and none goes silent. It is one rule (./state.ts, cuesOf), so it follows by itself as the units name the
// kinds of their floors. The acts are found by code: every act of the table whose row names a cue of the row of the
// steps. The floors are the test's own: one that names no kind, and one of each kind there is.
// Broken copies run by hand on Dec 4, 2026: a walk whose rule is not read where an act's cues are given fails
// thirteen tests here, and one that never tells whether the floor names a kind fails twelve.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import type { GroundKind, System, TickEvent, Vec3, World } from './contract.ts';
import { readWalkSources } from './sources-node.ts';
import { cuesOfStep, makeState, makeWorld, presetPlace, stepState, stillInputs } from './state.ts';
import { startWalk } from './step.ts';
import { GROUND_KINDS, STEP_VERB, SURFACES, isStepCue } from './steps.ts';
import { allActs } from './table.ts';
import { flatFloor, spot } from './testworld.ts';
import type { ActRow, StepResult } from './types.ts';

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const cfg = sources.config;
const hz = cfg.clock.tickHz;
const PRESET = 'start';
const base = presetPlace(sources, PRESET);
/** The test's own sizes: the floor's side in metres, and the seconds a walker of a test keeps going. */
const SIDE_M = 400;
const GOES_SECONDS = 6;
/** How far ahead of him the place of the act's state begins, and how long and wide it is, in step lengths. */
const AHEAD_STEPS = 3;
const PLACE_STEPS = 20;
/** A floor of each sort: one that names no kind, and one of each kind. */
const SORTS: readonly (GroundKind | undefined)[] = [undefined, ...GROUND_KINDS];
type Cue = Extract<TickEvent, { kind: 'cue' }>;
const cue = (name: string): string => sources.cues.find((c) => c.name === name)!.id;
const cueOf = (kind: GroundKind): string => cue(SURFACES.find((s) => s.id === kind)!.cue);

/**
 * A world of one flat, dry floor that names `ground` or none. `to`: the place of that state lies ahead of him, so
 * that his own feet do the act that leads there. `asks`: its system does the act of that row when the other hand closes.
 */
function worldOf(ground: GroundKind | undefined, asks?: ActRow, to?: string): World {
  const step = cfg.walk.stepLengthM;
  const [x, z] = spot(base, (AHEAD_STEPS + PLACE_STEPS / 2) * step, 0);
  const site: System<{ idle: true }> = {
    name: 'site',
    ground: () => {
      const g = flatFloor({ x: base.p[0], y: base.p[1], z: base.p[2] }, SIDE_M);
      const places = to === undefined ? [] : [{ state: to, shape: { kind: 'box' as const, centre: [x, base.p[1], z] as Vec3, size: [PLACE_STEPS * step, step, PLACE_STEPS * step] as Vec3, turnYDeg: base.yawDeg } }];
      return { ...g, floors: g.floors.map((f) => (ground === undefined ? f : { ...f, ground })), places };
    },
    make: () => ({ idle: true }),
    step(slot, tick) {
      if (asks && tick.gripped.other) tick.act({ verb: asks.verb, ...(asks.thing === undefined ? {} : { thing: asks.thing }) });
      return slot;
    },
  };
  return makeWorld(sources, [site]);
}

const plain = worldOf(undefined);
const table = plain.table;
const stepRow = table.free.find((f) => f.verb === STEP_VERB)!.id;
/** The acts whose row names a step cue, with those cues. */
const stepActs = allActs(table).flatMap((a) => {
  const steps = (a.cues ?? []).filter((c) => isStepCue(plain, c));
  return steps.length ? [{ act: a, steps }] : [];
});
/** The first of them that the walker's own feet do from the state the walk begins in. */
const first = stepActs.find(({ act }) => act.from === startWalk(table, cfg.seed).walker.at && act.by === 'walker' && act.thing === undefined)!;

describe('the step cue of an act: given only where the floor under the walker names no kind', () => {
  it('the table has such acts, the cues of the steps are those of the row of the steps, and the walk begins in the state of one', () => {
    expect(stepActs.length).toBeGreaterThan(0);
    for (const s of SURFACES) expect(isStepCue(plain, cue(s.cue)), s.cue).toBe(true);
    const others = sources.cues.filter((c) => !SURFACES.some((s) => s.cue === c.name));
    expect(others.length).toBeGreaterThan(0);
    for (const c of others) expect(isStepCue(plain, c.id), c.name).toBe(false);
    expect(first).toBeDefined();
  });

  it('every such act, as the table steps it: its step cue with no kind under him, none with a kind, and its other cues either way', () => {
    for (const { act, steps } of stepActs) {
      const r: StepResult = { ok: true, walker: startWalk(table, cfg.seed).walker, act: act.id, events: [] };
      const others = (act.cues ?? []).filter((c) => !steps.includes(c)).map((c) => ({ cue: c, from: act.id }));
      const ofRow = (onNamedGround: boolean) => cuesOfStep(plain, r, undefined, onNamedGround).filter((c) => c.from === act.id);
      expect(ofRow(false), act.id).toEqual((act.cues ?? []).map((c) => ({ cue: c, from: act.id })));
      expect(ofRow(true), act.id).toEqual(others);
      // Left out, the rule is not asked for: the cues are the row's own.
      expect(cuesOfStep(plain, r).filter((c) => c.from === act.id), act.id).toEqual(ofRow(false));
    }
  });

  for (const ground of SORTS) {
    const sort = ground === undefined ? 'that names no kind' : `of the kind "${ground}"`;

    it(`on a floor ${sort}, an act his own feet do gives ${ground === undefined ? 'its step cue, once, and the walk gives none' : 'no step cue, and the walk gives his steps'}`, () => {
      const world = worldOf(ground, undefined, first.act.to);
      const still = stillInputs(world);
      let state = makeState(world, cfg.seed, PRESET);
      const cues: { tick: number; e: Cue }[] = [];
      let actTick = -1;
      for (let t = 0; t < GOES_SECONDS * hz; t += 1) {
        const stepped = stepState(world, state, { ...still, move: { forward: 1, right: 0, run: false } });
        for (const e of stepped.events) {
          if (e.kind === 'cue') cues.push({ tick: t, e });
          if (e.kind === 'table' && e.act === first.act.id && actTick < 0) actTick = t;
        }
        state = stepped.state;
      }
      // The act was done, on the way.
      expect(actTick).toBeGreaterThanOrEqual(0);
      const ofAct = cues.filter((c) => c.e.from === first.act.id && first.steps.includes(c.e.cue));
      const ofWalk = cues.filter((c) => c.e.from === stepRow);
      if (ground === undefined) {
        expect(ofAct.map((c) => [c.tick, c.e.cue])).toEqual(first.steps.map((c) => [actTick, c]));
        expect(ofWalk).toEqual([]);
      } else {
        expect(ofAct).toEqual([]);
        // None goes silent: his steps fall, of the floor's own kind, and the first by the tick of the act.
        expect(ofWalk.length).toBeGreaterThan(1);
        expect(new Set(ofWalk.map((c) => c.e.cue))).toEqual(new Set([cueOf(ground)]));
        expect(ofWalk[0].tick).toBeLessThanOrEqual(actTick);
      }
      // No step sounds twice: no tick holds a step cue of the act and one of the walk.
      for (const a of ofAct) expect(ofWalk.some((w) => w.tick === a.tick)).toBe(false);
    });

    it(`on a floor ${sort}, an act a system does gives ${ground === undefined ? 'its step cue' : 'no step cue'}`, () => {
      const world = worldOf(ground, first.act);
      const still = stillInputs(world);
      const state = makeState(world, cfg.seed, PRESET);
      const stepped = stepState(world, state, { ...still, grip: { main: false, other: true } });
      // The act was done by the system, as he stood.
      expect(stepped.events.some((e) => e.kind === 'table' && e.act === first.act.id)).toBe(true);
      const ofAct = stepped.events.flatMap((e) => (e.kind === 'cue' && e.from === first.act.id ? [e.cue] : []));
      expect(ofAct.filter((c) => first.steps.includes(c))).toEqual(ground === undefined ? first.steps : []);
      expect(ofAct.filter((c) => !first.steps.includes(c))).toEqual((first.act.cues ?? []).filter((c) => !first.steps.includes(c)));
    });
  }
});
