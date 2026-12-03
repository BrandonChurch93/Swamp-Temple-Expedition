import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { FolderDrawing } from '../../src/core/draw.ts';
import { walkSeam } from '../../src/capture/walked.ts';
import { MODES } from '../../src/capture/interface.ts';
import { START_PRESET } from '../../src/capture/presets.ts';
import { checkWritten, drawAll, drawEach, gatherDrawings, gatherRigSlots, partsOfSlots, sceneByDefault, WorldRun, type WrittenInput } from '../../src/capture/world.ts';
import type { TickInputs, WorldState } from '../../src/walk/contract.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { floorAt, makeWorld, SET_BACK_PRESET, setBackPresets, stillInputs } from '../../src/walk/state.ts';
import { testWorld } from '../../src/walk/testworld.ts';
import { SMALL_RIG, smallRig, smallWorld, UNREAD_WORLD, type SmallPart } from './small-world/small-world.ts';
import { BOX, smallSources, smallSystem } from './small-world/system.ts';

const ROOT = resolve(__dirname, '..', '..');
const sources = smallSources(readWalkSources(ROOT));
const config = sources.config;
const units = Object.keys(config.units);
const HZ = config.clock.tickHz;
/** The cue the box sets off when it is taken: the first of the sound list, picked by the test. */
const CUE = sources.cues[0].id;
const world = makeWorld(sources, [smallSystem(CUE)]);
const seam = walkSeam(world, [smallWorld(units[0]) as FolderDrawing], { roundSides: 12 });
const run = () => new WorldRun<WorldState, TickInputs>(seam, config.seed, START_PRESET, HZ);
const small = (state: WorldState) => state.slots.small as SmallPart;

/** Walk in, turn a little, stop by the box, close the hand, walk on, lower the head. */
const LIST: WrittenInput[] = [
  { tick: 0, move: { forward: 1 } },
  { tick: HZ, move: { forward: 1 }, turnDeg: -0.25 },
  { tick: 2 * HZ, move: { forward: 0 } },
  { tick: 2 * HZ + 5, grip: { main: true } },
  { tick: 2 * HZ + 20, grip: { main: false }, move: { forward: 0.5, right: 0.5 } },
  { tick: 4 * HZ, head: { p: [0, 0.4, 0] } },
];
const END = 5 * HZ;

describe('the run of the world', () => {
  it('makes the same state at a tick whether the ticks ran one at a time, in groups, or out of order', () => {
    const one = run();
    one.add(LIST);
    for (let t = 1; t <= END; t += 1) one.goTo(t);
    const groups = run();
    groups.add(LIST);
    [7, HZ + 3, 3 * HZ, END].forEach((t) => groups.goTo(t));
    const jumps = run();
    jumps.add(LIST);
    jumps.goTo(END);
    const back = JSON.stringify(jumps.goTo(2 * HZ + 6));
    jumps.goTo(3);
    jumps.goTo(END);
    expect(JSON.stringify(groups.state)).toBe(JSON.stringify(one.state));
    expect(JSON.stringify(jumps.state)).toBe(JSON.stringify(one.state));
    const fresh = run();
    fresh.add(LIST);
    expect(JSON.stringify(fresh.goTo(2 * HZ + 6))).toBe(back);
    expect(one.state.tick).toBe(END);
    expect(one.tick).toBe(END);
  });

  it('moves the state by its inputs and by nothing else', () => {
    const still = run();
    still.goTo(END);
    expect(still.state.walker.feet).toEqual([0, 0, 0]);
    expect(small(still.state).taken).toBe(false);
    const walked = run();
    walked.add(LIST);
    walked.goTo(HZ);
    // One second straight in at walk.walkSpeedMps, in whole ticks.
    expect(walked.state.walker.feet[2]).toBeCloseTo(-config.walk.walkSpeedMps, 9);
    expect(walked.state.walker.feet[0]).toBe(0);
    walked.goTo(END);
    expect(small(walked.state).taken).toBe(true);
    expect(walked.state.walker.head.p[1]).toBeCloseTo(0.4, 12);
    expect(walked.state.walker.rig.yawDeg).toBeCloseTo(-0.25 * HZ, 9);
    expect(walked.state.walker.gait).toBe('still');
  });

  it('keeps what happened in each tick, once, however often the tick is made', () => {
    const r = run();
    r.add(LIST);
    r.goTo(END);
    r.goTo(0);
    r.goTo(END);
    // The one event of the run, in the tick in which the hand closed on the box: the cue is set off by the one who draws
    // its source (the small system), at the source's place (where the box lay). The walk sets off none at the first tick.
    expect(r.events()).toEqual([{ tick: 2 * HZ + 6, event: { kind: 'cue', cue: CUE, from: 'small', p: BOX } }]);
    expect(r.events().filter((e) => e.tick < 2 * HZ + 6)).toEqual([]);
  });

  it('holds an input from its tick until the next, and stands still before the first', () => {
    const r = run();
    r.add([{ tick: 10, move: { forward: 1 } }, { tick: 20, move: { forward: 0 } }]);
    expect(r.goTo(10).walker.feet[2]).toBe(0);
    expect(r.goTo(11).walker.feet[2]).toBeCloseTo(-config.walk.walkSpeedMps / HZ, 12);
    expect(r.goTo(20).walker.feet[2]).toBeCloseTo((-10 * config.walk.walkSpeedMps) / HZ, 12);
    expect(r.goTo(40).walker.feet[2]).toBeCloseTo((-10 * config.walk.walkSpeedMps) / HZ, 12);
  });

  it('refuses an input in the past, a list out of order, and an input that is none', () => {
    const r = run();
    r.goTo(30);
    expect(() => r.add([{ tick: 12, move: { forward: 1 } }])).toThrow(/cannot run in the past/);
    expect(() => r.add([{ tick: 40 }, { tick: 35 }])).toThrow(/tick order/);
    expect(() => checkWritten([{ move: {} }], 0, 'The inputs')).toThrow(/no tick number/);
    expect(() => checkWritten('walk', 0, 'The inputs')).toThrow(/are a list/);
    r.add([{ tick: 30, jump: true }]);
    expect(() => r.goTo(31)).toThrow(/`jump`/);
  });

  it('goes on from a device\'s inputs, and says that such ticks cannot be made again', () => {
    const r = run();
    r.goTo(5);
    r.drive({ ...stillInputs(world), move: { forward: 1, right: 0, run: false } });
    r.drive(null);
    expect(r.tick).toBe(7);
    expect(r.state.walker.feet[2]).toBeCloseTo(-config.walk.walkSpeedMps / HZ, 12);
    expect(() => r.goTo(3)).toThrow(/driven by a device from tick 6/);
    expect(r.goTo(9).tick).toBe(9);
  });
});

describe('the scene a page draws when its address names none', () => {
  // Two seams over the same state: one given no drawing, one given one. Which folders the repo holds plays no part.
  const none = walkSeam(world, [], { roundSides: 12 });
  const one = walkSeam(world, [smallWorld(units[0]) as FolderDrawing], { roundSides: 12 });

  it('is the heavy test scene while no folder hands in a drawing, in every mode', () => {
    expect(none.drawings).toEqual([]);
    expect(MODES.map((mode) => sceneByDefault(mode, none))).toEqual(MODES.map(() => 'testscene'));
    // And on a page with no state of the world at all.
    expect(MODES.map((mode) => sceneByDefault(mode, null))).toEqual(MODES.map(() => 'testscene'));
  });

  it('is the world for a visitor once a folder hands one in; capture and probe keep the heavy test scene', () => {
    expect(one.drawings.length).toBe(1);
    expect(Object.fromEntries(MODES.map((mode) => [mode, sceneByDefault(mode, one)]))).toEqual({ live: 'world', autopilot: 'world', capture: 'testscene', probe: 'testscene' });
  });
});

describe('the gathering of the folders\' drawings', () => {
  const folder = smallWorld(units[0]) as FolderDrawing;
  it('takes every draw.ts by its place, in the order of the paths, and needs no edit for a new one', () => {
    const second: FolderDrawing = { slot: 'second', draw: () => [] };
    const got = gatherDrawings({ '../scenes/zeta/draw.ts': { drawing: second }, '../creatures/alpha/draw.ts': { drawing: folder } });
    expect(got.map((d) => d.slot)).toEqual(['small', 'second']);
    // What stands in the repo today: every draw.ts there is hands over a drawing, and no slot is named twice.
    expect(gatherDrawings().every((d) => typeof d.draw === 'function')).toBe(true);
  });

  it('is loud about a draw.ts with no drawing and about a slot named twice', () => {
    expect(() => gatherDrawings({ '../hands/draw.ts': {} })).toThrow(/src\/hands\/draw\.ts exports no constant named `drawing`/);
    expect(() => gatherDrawings({ '../scenes/a/draw.ts': { drawing: folder }, '../scenes/b/draw.ts': { drawing: folder } })).toThrow(/names the slot "small"/);
  });

  it('puts the things of every folder into one list, each from its own part of the state, and names the folder at fault', () => {
    const list = drawAll([folder], { small: { swingTicks: 240, taken: false } }, 12, UNREAD_WORLD, units);
    expect(list.length).toBe(9);
    const bad: FolderDrawing = { slot: 'bad', draw: () => [{ is: 'standin', part: 'x', unit: 'nowhere', standIn: true, shape: { kind: 'box', size: [1, 1, 1] }, pose: { p: [0, 0, 0], q: [0, 0, 0, 1] } }] };
    expect(() => drawAll([folder, bad], { small: { swingTicks: 240, taken: false } }, 12, UNREAD_WORLD, units)).toThrow(/slot "bad"[\s\S]*not a unit of the config/);
  });
});

describe('the rigs that move by themselves', () => {
  const folder = smallWorld(units[0]) as FolderDrawing;
  const rig = smallRig(units[0]) as FolderDrawing;

  it('are told by where their drawing lies: a draw.ts in a creature\'s folder, and no other', () => {
    const files = { '../scenes/zeta/draw.ts': { drawing: folder }, '../creatures/beta/draw.ts': { drawing: rig }, '../hands/draw.ts': { drawing: { slot: 'hands', draw: () => [] } as FolderDrawing } };
    expect(gatherRigSlots(files)).toEqual([SMALL_RIG.slot]);
    expect(gatherRigSlots({ '../scenes/creatures/draw.ts': { drawing: folder } })).toEqual([]);
    // What stands in the repo today: every creature's drawing is among the gathered, and none of them is of another folder.
    const all = gatherDrawings().map((d) => d.slot);
    const rigs = gatherRigSlots();
    expect(rigs.length).toBeGreaterThan(0);
    expect(rigs.every((slot) => all.includes(slot))).toBe(true);
    expect(rigs.length).toBeLessThan(all.length);
  });

  it('hand the picture the ids of their parts, at every tick, and the other folders\' parts are not among them', () => {
    const each = drawEach([folder, rig], { small: { swingTicks: 240, taken: false } }, 12, UNREAD_WORLD, units);
    expect(each.map((e) => e.slot)).toEqual(['small', SMALL_RIG.slot]);
    expect(each.flatMap((e) => e.list)).toEqual(drawAll([folder, rig], { small: { swingTicks: 240, taken: false } }, 12, UNREAD_WORLD, units));
    expect(partsOfSlots(each, [SMALL_RIG.slot])).toEqual([SMALL_RIG.part]);
    expect(partsOfSlots(each, [])).toEqual([]);
    // Through the seam: the picture of a state names the rig's part where the seam was told its slot, and none where it was not.
    const told = walkSeam(world, [folder, rig], { roundSides: 12, rigSlots: [SMALL_RIG.slot] });
    const untold = walkSeam(world, [folder, rig], { roundSides: 12 });
    const state = told.make(config.seed, START_PRESET);
    expect(told.picture(state).rigParts).toEqual([SMALL_RIG.part]);
    expect(untold.picture(state).rigParts).toEqual([]);
    expect(told.picture(state).things).toEqual(untold.picture(state).things);
  });
});

describe('the seam over the walk', () => {
  it('reads a written input as the inputs of a tick of the walk, and names what is none', () => {
    const still = stillInputs(world);
    expect(seam.read({ tick: 3 }, seam.make(config.seed, START_PRESET))).toEqual(still);
    const read = seam.read({ tick: 3, head: { p: [0, 1, 0] }, hands: { main: { p: [0.2, 1, -0.4] } }, grip: { other: true }, move: { right: -1, run: true }, turnDeg: 30 }, seam.make(config.seed, START_PRESET));
    expect(read.head).toEqual({ p: [0, 1, 0], q: still.head.q });
    expect(read.hands.main.p).toEqual([0.2, 1, -0.4]);
    expect(read.hands.other).toEqual(still.hands.other);
    expect(read.grip).toEqual({ main: false, other: true });
    expect(read.move).toEqual({ forward: 0, right: -1, run: true });
    expect(read.turnDeg).toBe(30);
    const state = seam.make(config.seed, START_PRESET);
    expect(() => seam.read({ tick: 1, head: { at: [0, 1, 0] } }, state)).toThrow(/`head` holds `at`/);
    expect(() => seam.read({ tick: 1, grip: { main: 1 } }, state)).toThrow(/`grip.main` is not true or false/);
    expect(() => seam.read({ tick: 1, move: { forward: 'yes' } }, state)).toThrow(/`move.forward` is not a number/);
  });

  it('draws from the state: the eyes are the walker\'s head, the things the folders\' lists, the colliders the ground\'s solids', () => {
    const r = run();
    r.add(LIST);
    const before = seam.picture(r.goTo(0));
    expect(before.eyes).toEqual({ p: [0, config.walk.eyeHeightM, 0], q: [0, 0, 0, 1] });
    expect(before.things.some((t) => t.is === 'words')).toBe(true);
    expect(before.colliders?.map((c) => c.shape.kind)).toEqual(['cylinder']);
    expect(before.walker).toEqual({ feet: [0, 0, 0], headY: config.walk.eyeHeightM, widthM: config.walk.bodyWidthM });
    expect(before.floor?.length).toBe(2);
    expect(before.path?.[0].length).toBe(4);
    const after = seam.picture(r.goTo(END));
    expect(after.eyes).toEqual(r.state.walker.head);
    expect(after.eyes.p[1]).toBeCloseTo(0.4, 12);
    expect(after.things.some((t) => t.is === 'words')).toBe(false);
    // The same state, the same picture.
    expect(JSON.stringify(seam.picture(r.goTo(END)))).toBe(JSON.stringify(after));
  });

  it('says a preset is built only where a folder hands in the floor it stands on, and says why where it is not', () => {
    // The small world lies where the start is: its floor is handed in, so the start is built.
    expect(seam.presetLacks(START_PRESET)).toBe(null);
    expect(seam.presetBuilt(START_PRESET)).toBe(true);
    // No floor of the small world lies at a set-back point: not built, and the reason names the point.
    const back = setBackPresets(world).find((b) => floorAt(world.ground, b.row.point[0], b.row.point[2]) === null);
    if (!back) throw new Error('every set-back point lies on a floor of the small world');
    expect(seam.presetBuilt(back.name)).toBe(false);
    expect(seam.presetLacks(back.name)).toMatch(/No folder hands in a floor/);
    expect(seam.presetLacks(back.name)).toContain(back.row.id);
    // The same name is built in a world whose system lays a floor at that point: the walk's own test world.
    const real = readWalkSources(ROOT);
    const laid = testWorld(real);
    const laidSeam = walkSeam(makeWorld(real, [laid.system]), [], { roundSides: 12 });
    expect(laidSeam.presetLacks(laid.preset)).toBe(null);
    expect(laidSeam.presetBuilt(laid.preset)).toBe(true);
    // With no system at all nothing is built, the start among them.
    const bare = walkSeam(makeWorld(real, []), [], { roundSides: 12 });
    expect(bare.presetBuilt(START_PRESET)).toBe(false);
    expect(bare.presetLacks(laid.preset)).toMatch(/No folder hands in a floor/);
    // A name the walk has no state of its own for, and a unit that is no area of the layout.
    expect(seam.presetLacks(`${units[0]}.before`)).toMatch(/makes no state of its own/);
    const noArea = Object.keys(real.config.units).find((u) => !real.layout.areas.some((a) => a.unit === u));
    expect(noArea).toBeDefined();
    expect(bare.presetLacks(noArea as string)).toMatch(/has no area with a path/);
    expect(small(seam.make(config.seed, units[0])).taken).toBe(true);
    expect(seam.drawings).toEqual(['small']);
  });

  it('hands over the set-back points as presets, by the names the walk gives them, and each makes the state at its point', () => {
    const backs = setBackPresets(world);
    expect(backs.length).toBeGreaterThan(0);
    expect(seam.setBacks.map((b) => b.name)).toEqual(backs.map((b) => b.name));
    for (const { name, row } of backs) {
      expect(name.startsWith(`${SET_BACK_PRESET}.`)).toBe(true);
      expect(seam.setBacks.find((b) => b.name === name)?.what).toContain(row.id);
      const state = seam.make(config.seed, name);
      expect(state.preset).toBe(name);
      expect([state.walker.rig.p[0], state.walker.rig.p[2]]).toEqual([row.point[0], row.point[2]]);
    }
  });
});
