import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { FolderDrawing } from '../../src/core/draw.ts';
import { walkSeam } from '../../src/capture/walked.ts';
import { MODES } from '../../src/capture/interface.ts';
import { presetList, START_PRESET } from '../../src/capture/presets.ts';
import { checkWritten, drawAll, drawEach, DrawingRefused, gatherDrawings, gatherFolders, gatherHandsSlots, gatherRigSlots, partsAtFault, partsOfSlots, sceneByDefault, WorldRun, type WrittenInput } from '../../src/capture/world.ts';
import type { System, TickInputs, WorldState } from '../../src/walk/contract.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { partOf } from '../../src/scenes/area.ts';
import { inside } from '../../src/walk/geometry.ts';
import { enterPresets, floorAt, makeState, makeWorld, movingOf, presetPlace, SET_BACK_PRESET, setBackPresets, stillInputs } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { testWorld } from '../../src/walk/testworld.ts';
import { FAULT_PART, SMALL_RIG, smallRig, smallWorld, UNREAD_WORLD, type SmallPart } from './small-world/small-world.ts';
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

  it('refuses a list with a refusal that carries the folder\'s slot, the tick and the names of the parts at fault, each once, in the list\'s order', () => {
    const part = { swingTicks: 240, taken: false };
    // The small world with its box twice from tick 5.
    const faulty = smallWorld(units[0], undefined, 5) as FolderDrawing;
    expect(drawAll([faulty], { small: part }, 4, UNREAD_WORLD, units).length).toBe(9);
    const second: FolderDrawing = { slot: 'second', draw: () => [] };
    let refused: unknown = null;
    try {
      drawAll([second, faulty], { small: part }, 7, UNREAD_WORLD, units);
    } catch (e) {
      refused = e;
    }
    // The first folder's list is whole; the second's is refused, by its own slot's name.
    expect(refused).toBeInstanceOf(DrawingRefused);
    const r = refused as DrawingRefused;
    expect([r.slot, r.tick, r.parts]).toEqual(['small', 7, [FAULT_PART]]);
    expect(r.message).toMatch(/^The drawing of the slot "small" hands over a list the drawing contract finds fault in at tick 7:\n- thing 8 \(small\.box\): /);
    // The names are read from the things the faults name: a part, the id of words, and nothing for a fault of the whole list.
    const list = [{ part: 'a' }, { id: 'words.b' }, { part: '' }, null, { part: 'a' }];
    expect(partsAtFault(list, ['thing 4 (a): x', 'thing 1: y', 'thing 0 (a): z', 'thing 2: no name', 'thing 3: not a thing', 'The marks on the water are not a list.', 'Mark 1 holds a key'])).toEqual(['a', 'words.b']);
    expect(partsAtFault('no list', ['thing 0: x'])).toEqual([]);
  });

  it('looks for the walk\'s own drawing at src/walk/draw.ts, beside the units\', the creatures\' and the hands\'', () => {
    // The file is the walk's to lay there; until it does, what can be held is the list of places the build looks in.
    const source = readFileSync(resolve(ROOT, 'src', 'capture', 'world.ts'), 'utf8');
    const places = /const found = import\.meta\.glob<[^>]*>\(\[([^\]]*)\]/.exec(source);
    expect(places).not.toBeNull();
    expect(places![1].split(',').map((place) => place.trim().replace(/'/g, ''))).toEqual(['../scenes/*/draw.ts', '../creatures/*/draw.ts', '../hands/draw.ts', '../walk/draw.ts']);
    // A drawing at that place is gathered like any other: after the others, by the order of the paths, and it is no rig.
    const walks: FolderDrawing = { slot: 'walkmarks', draw: () => [], marks: () => [] };
    const files = { '../walk/draw.ts': { drawing: walks }, '../scenes/zeta/draw.ts': { drawing: folder } };
    expect(gatherDrawings(files).map((d) => d.slot)).toEqual(['small', 'walkmarks']);
    expect(gatherRigSlots(files)).toEqual([]);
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

  it('draws a folder\'s part held up in a still of the folder\'s own view, where its drawing knows how, and as the state has it in every other picture', () => {
    const plain = smallWorld(units[0]) as FolderDrawing<SmallPart>;
    // The part held up is told here by its words, which go when the box is taken, and by where its light stands.
    const [atRest, held]: [number, number, number][] = [[0, 1, -0.3], [0, 1.5, -0.4]];
    const holds: FolderDrawing<SmallPart> = { ...plain, heldUp: (part) => ({ ...part, taken: true }), light: (part) => (part.taken ? held : atRest) };
    const of = walkSeam(world, [holds as FolderDrawing], { roundSides: 12, folders: { small: units[0] } });
    const state = of.make(config.seed, START_PRESET);
    const before = JSON.stringify(state);
    const asState = of.picture(state);
    const shown = of.picture(state, { shows: units[0] });
    expect(asState.heldUp).toBeUndefined();
    expect(asState.things.some((t) => t.is === 'words')).toBe(true);
    expect(asState.carriedLight).toEqual(atRest);
    expect(shown.heldUp).toEqual(['small']);
    expect(shown.things.some((t) => t.is === 'words')).toBe(false);
    expect(shown.carriedLight).toEqual(held);
    // The state is not moved by it, and the picture of the state right after it is the one before it.
    expect(JSON.stringify(state)).toBe(before);
    expect(JSON.stringify(of.picture(state))).toBe(JSON.stringify(asState));
    // A view of another unit, a still that sits beside a picture, a folder whose drawing has no such member and a
    // seam that was not told where the drawings lie: each draws the part as the state has it, the same picture.
    expect(JSON.stringify(of.picture(state, { shows: units[1] }))).toBe(JSON.stringify(asState));
    expect(of.picture(state, { hands: true, shows: units[0] }).heldUp).toBeUndefined();
    const without = walkSeam(world, [plain as FolderDrawing], { roundSides: 12, folders: { small: units[0] } });
    expect(JSON.stringify(without.picture(state, { shows: units[0] }))).toBe(JSON.stringify(without.picture(state)));
    const untold = walkSeam(world, [holds as FolderDrawing], { roundSides: 12 });
    expect(JSON.stringify(untold.picture(state, { shows: units[0] }))).toBe(JSON.stringify(asState));
    // Where the drawings lie is told by their place: the folder that holds a `draw.ts`, by the drawing's slot. The
    // folder of the walker's hands and tools bears the name of a unit of the config, the one its own view names.
    const draw = () => [];
    expect(gatherFolders({ '../one/draw.ts': { drawing: { slot: 'a', draw } }, '../some/two/draw.ts': { drawing: { slot: 'b', draw } }, '../three/draw.ts': {} })).toEqual({ a: 'one', b: 'two' });
    const folders = gatherFolders();
    expect(gatherHandsSlots().length).toBeGreaterThan(0);
    for (const slot of gatherHandsSlots()) expect(Object.keys(config.units), slot).toContain(folders[slot]);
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

  it('says a preset is built where the walker stands on a floor that moves in the state it makes, with no floor of the ground under it', () => {
    const real = readWalkSources(ROOT);
    // A unit with a path of its own, and the place its preset puts the walker.
    const area = real.layout.areas.find((a) => a.path.length > 0 && Object.hasOwn(real.config.units, a.unit));
    if (!area) throw new Error('world/layout.json has no area of a unit with a path');
    // The place is the walk's own word (`presetPlace`), not a point of the path read here: the walk may stand him
    // off the path's first point, and the raft is laid where he stands.
    const [x, y, z] = presetPlace(real, area.unit).p;
    const none = { floors: [], solids: [], waters: [], places: [] };
    /** A raft of the test's own: no ground at all, and one floor that moves, laid `awayM` from the preset's place. */
    const raft = (awayM: number): System<Record<string, never>> => ({
      name: 'raft',
      ground: () => none,
      make: () => ({}),
      step: (slot) => slot,
      moving: () => ({ shapes: [], waters: [], floors: [{ id: 'raft.deck', shape: { kind: 'box', centre: [x + awayM, y - 0.1, z], size: [2, 0.2, 2], turnYDeg: 0 } }] }),
    });
    const on = walkSeam(makeWorld(real, [raft(0) as System]), [], { roundSides: 12 });
    expect(floorAt(makeWorld(real, [raft(0) as System]).ground, x, z)).toBe(null);
    expect(on.presetLacks(area.unit)).toBe(null);
    expect(on.presetBuilt(area.unit)).toBe(true);
    // The walker of that state stands on the raft's deck.
    const feet = on.make(real.config.seed, area.unit).walker.feet;
    expect(feet[1]).toBeCloseTo(y, 9);
    // And at the place the walk named: the state it makes and its word of the place are one.
    expect([feet[0], feet[2]].map((v, i) => Math.abs(v - [x, z][i]) < 1e-9)).toEqual([true, true]);
    // The same raft lying elsewhere holds nobody up: not built, and the reason is the floor.
    const off = walkSeam(makeWorld(real, [raft(50) as System]), [], { roundSides: 12 });
    expect(off.presetBuilt(area.unit)).toBe(false);
    expect(off.presetLacks(area.unit)).toMatch(/No folder hands in a floor/);
  });

  it('keeps a preset built on the site where the floor of the ground under a floor that moves is taken off the walk (`noFloor` under the unit\'s `build`)', () => {
    const real = readWalkSources(ROOT);
    const site = makeWorld(real, gatherSystems());
    const seed = real.config.seed;
    // Every unit whose preset puts the walker on a floor that moves in the state it makes (the boat at the landing,
    // once the folders hand it in), with the solids of the layout whose floors lie under him there, by name.
    const riding: { unit: string; names: string[] }[] = [];
    for (const area of real.layout.areas) {
      if (area.path.length === 0 || !Object.hasOwn(real.config.units, area.unit)) continue;
      // Where the state puts his feet: the boat he starts in lies out on the water, not at the path's first point.
      const state = makeState(site, seed, area.unit);
      const [x, , z] = state.walker.feet;
      if (!movingOf(site, state).some((m) => m.moving.floors.some((f) => inside(f.shape, x, z)))) continue;
      const under = site.ground.floors.filter((f) => inside(f.shape, x, z)).map((f) => f.id);
      riding.push({ unit: area.unit, names: area.solids.map((s) => s.name).filter((name) => under.includes(partOf(area.unit, name))) });
    }
    // The config with those names under `noFloor` of each such unit, beside what the unit lists already.
    const config = structuredClone(real.config) as typeof real.config;
    const builds = config.units as unknown as Record<string, { build: { noFloor?: string[] } }>;
    for (const { unit, names } of riding) builds[unit].build.noFloor = [...new Set([...(builds[unit].build.noFloor ?? []), ...names])];
    const seam = walkSeam(makeWorld({ ...real, config }, gatherSystems()), [], { roundSides: 12 });
    for (const { unit } of riding) expect(seam.presetLacks(unit), unit).toBe(null);
    // As the site stands, with nothing taken off, the same presets are built too.
    const whole = walkSeam(site, [], { roundSides: 12 });
    for (const { unit } of riding) expect(whole.presetLacks(unit), unit).toBe(null);
  });

  it('hands over, as presets of their own names, the states the walk starts the world in by their names: each is built, makes its state, and every view of the config that names one finds it', () => {
    // On the site as it stands: the small world of this file has no such state.
    const real = readWalkSources(ROOT);
    const config = real.config;
    const world = makeWorld(real, gatherSystems());
    const seam = walkSeam(world, [], { roundSides: 12 });
    const enters = enterPresets(world);
    expect(enters.length).toBeGreaterThan(0);
    expect((seam.enters ?? []).map((e) => e.name)).toEqual(enters.map((e) => e.name));
    const backs = setBackPresets(world).map((b) => b.name);
    for (const { name, row } of enters) {
      expect(name).toBe(row.id);
      expect(backs).not.toContain(name);
      expect(seam.enters?.find((e) => e.name === name)?.what).toContain(row.id);
      expect(seam.presetLacks(name), name).toBe(null);
      const state = seam.make(config.seed, name);
      expect(state.preset).toBe(name);
      expect(state.walker.table.at, name).toBe(row.id);
    }
    // A view's state names a preset of the page's own list, which holds these last.
    const [sample] = Object.entries(config.units as Record<string, { lookSample?: boolean }>).find(([, unit]) => unit.lookSample === true) ?? [null];
    const known = presetList(Object.keys(config.units), sample, [...seam.setBacks, ...(seam.enters ?? [])]).map((p) => p.name);
    for (const { name } of enters) expect(known).toContain(name);
    const views = config.views as Record<string, { state?: { preset?: string } }>;
    for (const [view, described] of Object.entries(views)) if (described.state?.preset !== undefined) expect(known, view).toContain(described.state.preset);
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
