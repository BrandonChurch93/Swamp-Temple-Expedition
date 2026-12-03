// `npm run walk`: a list of inputs is played through the world with no drawing, and the report says the state it
// ended in and how long the take ran (kit/05-ARCHITECTURE.md, The helper commands). Here on the walk's own test
// world: a floor, a step, a wall, water, and one thing that sets back.
import { describe, expect, it } from 'vitest';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { INPUT_LIST_FORMAT, type InputList } from './inputs.ts';
import type { TickInputs, WorldState } from './contract.ts';
import { areasEntered, linesOf, playList, readList, REPORT_FORMAT, reportOf, TAKE_FORMAT, takeOf, type Stood, type TakeInput } from './play.ts';
import { REPORT_FOLDER, runWalk, testListOf } from './play-node.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, stepState, stillInputs } from './state.ts';
import { TEST_GROUND, TEST_WORLD, spot, testWorld, testWorldList } from './testworld.ts';

const ROOT = resolve(__dirname, '..', '..');
const sources = readWalkSources(ROOT);
const cfg = sources.config;
const hz = cfg.clock.tickHz;
const tw = testWorld(sources);
const world = makeWorld(sources, [tw.system]);
const list = testWorldList(tw);
const played = playList(world, list);
const at = (forwardM: number, rightM: number): [number, number] => spot(tw.base, forwardM, rightM);
/** The ticks a dry walk takes from a place of the plan to where the feet are. */
const ticksOfWay = (feet: readonly number[], from: [number, number]): number => Math.ceil((Math.hypot(feet[0] - from[0], feet[2] - from[1]) / cfg.walk.walkSpeedMps) * hz);
const one = (steps: InputList['steps']): InputList => ({ format: INPUT_LIST_FORMAT, preset: tw.preset, steps });

/** The unit of the area a state of the table belongs to, looked up in the table itself. */
const unitOf = (at: string): string => world.table.areas.find((a) => a.states.some((row) => row.id === at))!.unit;

/**
 * A take run as the page runs one (src/capture/world.ts): the step that leaves a tick is made with the last input
 * whose tick is that one or earlier, and with standing still before the first. Gives the state of every tick.
 */
function runTake(take: { preset: string; seed: number; inputs: readonly TakeInput[] }, ticks: number): WorldState[] {
  const states = [makeState(world, take.seed, take.preset)];
  for (let t = 0; t < ticks; t += 1) {
    const written = take.inputs.filter((input) => input.tick <= t).at(-1);
    const { tick: _tick, ...inputs } = written ?? { tick: 0, ...stillInputs(world) };
    states.push(stepState(world, states[t], inputs as TickInputs).state);
  }
  return states;
}

/** What is wrong with a list of areas, against the unit the walker stood in at every tick: no words where it is right. */
function wrongAreas(areas: readonly { unit: string; tick: number }[], unitAtTick: readonly string[]): string[] {
  const wrong: string[] = [];
  for (const unit of new Set(unitAtTick)) if (!areas.some((a) => a.unit === unit)) wrong.push(`${unit} is missing`);
  for (const a of areas) {
    const first = unitAtTick.indexOf(a.unit);
    if (first < 0) wrong.push(`${a.unit} was never entered`);
    else if (first !== a.tick) wrong.push(`${a.unit} is at tick ${a.tick}, and he first entered it at tick ${first}`);
    if (areas.filter((b) => b.unit === a.unit).length > 1) wrong.push(`${a.unit} is there twice`);
  }
  return wrong;
}

describe('npm run walk', () => {
  it('plays the list of the test world to its end: the step, the water, the wall, and the thing that sets back', () => {
    expect(played.steps.map((s) => s.end)).toEqual(list.steps.map((_, i) => (i === 9 ? 'stopped' : i === list.steps.length - 1 ? 'set back' : 'done')));
    // The time of the take is its ticks on the clock of the world, and nothing else.
    expect(played.ticks).toBe(played.state.tick);
    expect(played.ticks).toBe(played.steps.reduce((n, s) => n + s.ticks, 0));
    expect(played.seconds).toBeCloseTo(played.ticks / hz, 9);
    // It ended on the set-back point, in the state the set-back puts him back to, with the flash running.
    expect(played.state.walker.feet).toEqual(tw.row.point);
    expect(played.state.walker.table.at).toBe(tw.row.to);
    expect(played.state.walker.flashTicks).toBe(Math.round(cfg.danger.flashSeconds * hz));
    expect(played.events.filter((e) => e.kind === 'setBack')).toHaveLength(1);
    expect(played.events.find((e) => e.kind === 'setBack')!.tick).toBe(played.state.tick);
  });

  it('walks at the speeds of the config: dry, up the step, and through the water', () => {
    const g = TEST_GROUND;
    const ticksFor = (m: number, mps: number): number => Math.ceil((m / mps) * hz - 1e-9);
    // Step 2 goes up onto the step, over a length of the test ground's own; a metre on in the water is waded, though he is asked to run.
    expect(played.steps[1].ticks).toBe(ticksFor(g.step.sideM, cfg.walk.walkSpeedMps));
    const wade = playList(world, one([...list.steps.slice(0, 6), { do: 'walk to', p: at(g.water.forwardM, g.water.rightM - 1), run: true }]));
    expect(wade.steps.at(-1)!.ticks).toBe(ticksFor(1, cfg.walk.wadeSpeedMps));
    const up = playList(world, one(list.steps.slice(0, 2)));
    expect(up.state.walker.feet[1]).toBeCloseTo(tw.base.p[1] + cfg.walk.build.stepRiseM, 9);
    const wet = playList(world, one(list.steps.slice(0, 6)));
    expect(wet.state.walker.waterYM).toBeCloseTo(tw.base.p[1] + g.water.deepM, 9);
    expect(wet.state.walker.gait).toBe('wade');
  });

  it('a walk against the wall ends as stopped, a second after he last came nearer, short of the wall', () => {
    const g = TEST_GROUND;
    const to = playList(world, one(list.steps.slice(0, 10)));
    expect(to.steps.at(-1)!.end).toBe('stopped');
    const [fx, fz] = [at(1, 0)[0] - at(0, 0)[0], at(1, 0)[1] - at(0, 0)[1]];
    const on = (to.state.walker.feet[0] - tw.base.p[0]) * fx + (to.state.walker.feet[2] - tw.base.p[2]) * fz;
    // His body's edge is at the wall's face, or short of it by less than the way of one tick.
    const face = g.wall.forwardM - g.wall.thickM / 2 - cfg.walk.bodyWidthM / 2;
    expect(on).toBeLessThanOrEqual(face + 1e-9);
    expect(on).toBeGreaterThan(face - cfg.walk.walkSpeedMps / hz);
    expect(to.steps.at(-1)!.ticks).toBeLessThan(ticksOfWay(to.state.walker.feet, at(g.wall.forwardM - g.step.sideM, g.wall.rightM)) + hz + 2);
  });

  it('the same list gives the same state and the same events, and its ticks played again as they are give that state too', () => {
    const again = playList(world, list);
    expect(again.state).toEqual(played.state);
    expect(again.events).toEqual(played.events);
    const raw = playList(world, one([{ do: 'ticks', inputs: played.inputs }]));
    expect(raw.state).toEqual(played.state);
    expect(raw.events).toEqual(played.events);
    expect(played.inputs).toHaveLength(played.ticks);
  });

  it('the steps of the hands and the head reach the state as poses and grips of a tick', () => {
    const p = at(0.4, 0.2);
    const point: [number, number, number] = [p[0], tw.base.p[1] + 1, p[1]];
    const r = playList(world, one([{ do: 'reach', hand: 'main', p: point, seconds: 0.5 }, { do: 'grip', hand: 'main' }, { do: 'look at', p: point }, { do: 'turn to', yawDeg: tw.base.yawDeg + 90 }, { do: 'reach', hand: 'other', p: point }, { do: 'let go', hand: 'main' }, { do: 'rest', hand: 'main' }, { do: 'wait', seconds: 0.25 }]));
    expect(r.steps.map((s) => s.ticks)).toEqual([hz / 2, 1, 1, Math.ceil(90 / (cfg.walk.turn.smoothDegreesPerSecond / hz) - 1e-9), 1, 1, 1, hz / 4]);
    const w = r.state.walker;
    for (let i = 0; i < 3; i += 1) expect(w.hands.other.p[i]).toBeCloseTo(point[i], 9);
    expect(w.grip).toEqual({ main: false, other: false });
    expect(w.rig.yawDeg).toBeCloseTo(tw.base.yawDeg + 90, 9);
    const gripped = playList(world, one([{ do: 'reach', hand: 'main', p: point, seconds: 0.5 }, { do: 'grip', hand: 'main' }]));
    for (let i = 0; i < 3; i += 1) expect(gripped.state.walker.hands.main.p[i]).toBeCloseTo(point[i], 9);
    expect(gripped.state.walker.grip.main).toBe(true);
  });

  it('the take is the one the page loads: its preset, its seed, its inputs each at its tick, and its count of frames', () => {
    const file = takeOf(world, list, played, 'a list');
    expect(file.format).toBe(TAKE_FORMAT);
    expect(Object.keys(file)).toEqual(['format', 'list', 'take', 'areas']);
    expect(Object.keys(file.take)).toEqual(['preset', 'seed', 'inputs', 'frames']);
    expect(file.take.preset).toBe(list.preset);
    expect(file.take.seed).toBe(played.state.seed);
    // The inputs as loadTake checks them: each with a whole tick, in tick order, and nothing but the inputs of a tick beside it.
    const keys = ['tick', ...Object.keys(stillInputs(world))];
    file.take.inputs.forEach((input, i) => {
      expect(Object.keys(input)).toEqual(keys);
      expect(Number.isInteger(input.tick) && input.tick >= 0).toBe(true);
      if (i > 0) expect(input.tick).toBeGreaterThan(file.take.inputs[i - 1].tick);
    });
    expect(file.take.inputs[0].tick).toBe(0);
    expect(file.take.inputs.length).toBeLessThan(played.ticks);
    // Run as the page runs it, after a trip through a file, it is the same state at its end, and the frames are those it reaches.
    const read = JSON.parse(JSON.stringify(file)) as typeof file;
    const states = runTake(read.take, played.ticks);
    expect(states.at(-1)).toEqual(played.state);
    const perFrame = hz / cfg.clock.captureFps;
    expect(Number.isInteger(perFrame)).toBe(true);
    expect((file.take.frames - 1) * perFrame).toBeLessThanOrEqual(played.ticks);
    expect(file.take.frames * perFrame).toBeGreaterThan(played.ticks);
    // Every tick's inputs are their own: a head turned later does not turn the head of the ticks before it.
    const p = at(0.4, 0.2);
    const turns = playList(world, one([{ do: 'wait', seconds: 0.1 }, { do: 'look at', p: [p[0], tw.base.p[1] + 1, p[1]] }, { do: 'wait', seconds: 0.1 }]));
    const turned = takeOf(world, one([]), turns, '').take.inputs;
    expect(turned.map((input) => input.tick)).toEqual([0, Math.round(0.1 * hz)]);
    expect(turned[0].head).toEqual(stillInputs(world).head);
    expect(turned[1].head).not.toEqual(turned[0].head);
    expect(runTake({ preset: tw.preset, seed: turns.state.seed, inputs: turned }, turns.ticks).at(-1)).toEqual(turns.state);
  });

  it('each area the walker enters is there once, with the tick at which he first enters it; a missing area or a later tick fails', () => {
    // On the played list: the unit he stands in at every tick, from the take run again tick by tick.
    const file = takeOf(world, list, played, 'a list');
    const unitAtTick = runTake(file.take, played.ticks).map((state) => unitOf(state.walker.table.at));
    expect(file.areas.length).toBeGreaterThan(0);
    expect(file.areas[0]).toEqual({ unit: unitAtTick[0], tick: 0 });
    expect(wrongAreas(file.areas, unitAtTick)).toEqual([]);

    // Through every area of the table, some ticks in each, back into the first at the end, and into each a second time.
    const areas = world.table.areas;
    expect(areas.length).toBeGreaterThan(1);
    const stood: Stood[] = [];
    const units: string[] = [];
    const visit = (states: readonly { id: string }[], unit: string, n: number): void => {
      states.forEach((row, i) => {
        stood.push({ tick: units.length, at: row.id });
        for (let k = 0; k < n + i; k += 1) units.push(unit);
      });
    };
    areas.forEach((a, i) => visit(a.states, a.unit, 3 + i));
    [...areas].reverse().forEach((a) => visit(a.states.slice(0, 1), a.unit, 2));
    const entered = areasEntered(world, stood);
    expect(entered.map((a) => a.unit)).toEqual([...new Set(areas.map((a) => a.unit))]);
    expect(wrongAreas(entered, units)).toEqual([]);
    for (let i = 1; i < entered.length; i += 1) expect(entered[i].tick).toBeGreaterThan(entered[i - 1].tick);

    // The check has teeth: an area left out, a tick that is not the first, an area that was never entered, and one named twice.
    const last = entered.length - 1;
    expect(wrongAreas(entered.slice(0, last), units)).toEqual([`${entered[last].unit} is missing`]);
    expect(wrongAreas(entered.map((a, i) => (i === 1 ? { ...a, tick: a.tick + 1 } : a)), units)).toEqual([`${entered[1].unit} is at tick ${entered[1].tick + 1}, and he first entered it at tick ${entered[1].tick}`]);
    expect(wrongAreas(entered.map((a, i) => (i === 1 ? { ...a, tick: units.lastIndexOf(a.unit) } : a)), units)).toHaveLength(1);
    expect(wrongAreas([...entered, { unit: 'no unit', tick: 0 }], units)).toEqual(['no unit was never entered']);
    expect(wrongAreas([...entered, entered[0]], units).length).toBeGreaterThan(0);
    // A state that is in no area of the table is said in words.
    expect(() => areasEntered(world, [{ tick: 0, at: 'no state' }])).toThrow('in no area');
  });

  it('says in words what is wrong with a list that cannot be played', () => {
    expect(() => readList(null)).toThrow('no object');
    expect(() => readList({ ...list, format: 'other' })).toThrow(INPUT_LIST_FORMAT);
    expect(() => readList({ ...list, preset: '' })).toThrow('preset');
    expect(() => readList({ ...list, steps: [{ do: 'fly' }] })).toThrow('step 1');
    expect(() => readList({ ...list, steps: [{ do: 'walk to', p: [1] }] })).toThrow('[x, z]');
    expect(() => readList({ ...list, steps: [{ do: 'wait' }] })).toThrow('waits');
    expect(() => readList({ ...list, steps: [{ do: 'grip', hand: 'third' }] })).toThrow('hand');
    const data = JSON.parse(JSON.stringify(list));
    expect(readList(data)).toBe(data);
  });

  it('the report holds the state it ended in, whole, and how long the take ran; the command reads a file and names the stand-in', () => {
    const report = reportOf(world, list, played, 'a list');
    expect(report.format).toBe(REPORT_FORMAT);
    expect(report.state).toEqual(played.state);
    expect(report.take).toEqual({ ticks: played.ticks, seconds: played.seconds, minutes: played.seconds / 60, tickHz: hz });
    expect(report.endedIn.tableState).toBe(tw.row.to);
    expect(report.counts.setBacks).toBe(1);
    expect(linesOf(report).join('\n')).toContain(`ended in \`${tw.row.to}\``);

    const folder = resolve(ROOT, ...REPORT_FOLDER, 'test');
    mkdirSync(folder, { recursive: true });
    const file = resolve(folder, 'test-world.json');
    writeFileSync(file, JSON.stringify(testListOf(ROOT)));
    expect(existsSync(file)).toBe(true);
    expect(JSON.parse(readFileSync(file, 'utf8'))).toEqual(JSON.parse(JSON.stringify(list)));
    const run = runWalk(ROOT, file, true);
    expect(run.name).toBe('test-world.report.json');
    expect(run.report.state).toEqual(played.state);
    expect(run.report.standIn).toContain('test world');
    expect(run.lines.join('\n')).toContain('STAND-IN');
    expect(run.report.systems).toEqual([TEST_WORLD.name]);
    // The take and the areas go into a file of their own beside the report, and the report keeps its format.
    expect(run.takeName).toBe('test-world.take.json');
    expect(run.take).toEqual(takeOf(world, list, played, file));
    expect(run.report.format).toBe(REPORT_FORMAT);
    expect(run.lines.join('\n')).toContain(`\`${run.take.areas[0].unit}\` at tick 0`);
  });
});
