// The hands of a session drawn where the device has them at each drawn frame (the lead's brief of Dec 14, 2026,
// thing 2; src/hands/tracked.ts, the contract's `tracked` of src/core/draw.ts, the seam's `leave.tracked` of
// src/capture/walked.ts, and HeadsetDevice.hands() of src/capture/headset.ts). No page and nothing drawn here:
// the whole world of the site and the page's own seam, as tests/core/flash.test.ts lays them, on poses written
// by the test. The run in the emulator is tests/hands/hands-frame-emulator.test.mjs.
// What is held, each case failing on a broken copy of what it guards:
//   - with the poses of the tick itself the picture of a frame is the state's own picture, number for number;
//   - a hand moved between two ticks is drawn where a tick made with that pose lays it, and what it holds with it;
//   - a picture of a frame writes no state: the walk walked with such pictures between its ticks and without them
//     gives the same states, and the state before a picture and after it is the same bytes;
//   - a hand the device does not track stays where the state has it; a still draws the state's own;
//   - what the walk measures at a tick stays the tick's: closed, held, the blade's speed, the light held up, the words.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { viewCameras } from '../../src/build/view-cameras.ts';
import { MAIN_HAND_SIDE, OTHER_HAND_SIDE } from '../../src/capture/hand-side.ts';
import { HeadsetDevice, type HeadsetNumbers, type Tracked, type TrackedHand } from '../../src/capture/headset.ts';
import { ESCAPE_START_PRESET, START_PRESET } from '../../src/capture/presets.ts';
import { walkSeam } from '../../src/capture/walked.ts';
import { gatherDrawings, gatherHandsSlots, gatherRigSlots } from '../../src/capture/world.ts';
import type { DrawThing } from '../../src/core/draw.ts';
import { drawing, partOf } from '../../src/hands/draw.ts';
import { HANDS, HAND_NAMES, type HandName } from '../../src/hands/numbers.ts';
import type { HandsSlot } from '../../src/hands/slot.ts';
import { handInWorld, trackedSlot } from '../../src/hands/tracked.ts';
import type { Pose, TickInputs, WorldState } from '../../src/walk/contract.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { enterPresets, makeState, makeWorld, setBackPresets } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';

const ROOT = resolve(__dirname, '..', '..');
const CONFIG = JSON.parse(readFileSync(resolve(ROOT, 'config', 'showcase.json'), 'utf8'));
const LAYOUT = JSON.parse(readFileSync(resolve(ROOT, ...CONFIG.world.layout.path.split('/')), 'utf8'));
const world = makeWorld(readWalkSources(ROOT), gatherSystems());
/** The seam of the page: every folder's drawing, as src/capture/walked.ts lays it (loadWorld), without the look's hook. */
const page = walkSeam(world, gatherDrawings(), { roundSides: CONFIG.engine.standInRoundSidesCount, rigSlots: gatherRigSlots(), handsSlots: gatherHandsSlots(), viewCameras: viewCameras(CONFIG, LAYOUT) });

/** Every preset the walk can enter by: the start, each unit's, the escape's, the set-back points, the states entered by name. */
const PRESETS: string[] = [...new Set([START_PRESET, ...Object.keys(CONFIG.units), ESCAPE_START_PRESET, ...setBackPresets(world).map((p) => p.name), ...enterPresets(world).map((p) => p.name)])];

const slotOf = (state: WorldState): HandsSlot => state.slots[HANDS] as HandsSlot;
const bytes = (value: unknown): string => JSON.stringify(value);
const carries = (state: WorldState) => ({ rig: state.walker.rig, ...(state.walker.sunkM ? { sunkM: state.walker.sunkM } : {}) });
/** A pose of the rig's frame moved by a few centimetres and turned about two of its own lines: a hand that moved as a hand moves. */
function moved(pose: Pose, by: readonly [number, number, number], turn = 0.2): Pose {
  const [x, y, z, w] = pose.q;
  // Turned by `turn` about its own x, then normed: a pose a device could give.
  const [s, c] = [Math.sin(turn / 2), Math.cos(turn / 2)];
  const q: [number, number, number, number] = [w * s + x * c, y * c + z * s, z * c - y * s, w * c - x * s];
  const len = Math.hypot(...q);
  return { p: [pose.p[0] + by[0], pose.p[1] + by[1], pose.p[2] + by[2]], q: [q[0] / len, q[1] / len, q[2] / len, q[3] / len] };
}
/** The inputs of a tick in which the device has the hands at these poses and nothing else is asked. */
const inputsWith = (state: WorldState, hands: Record<HandName, Pose>): TickInputs => ({ ...page.still(state), hands });
/** The first tick of a preset, made with the hands a little off their rest: the state a frame is drawn of. */
function entered(name: string): { state: WorldState; hands: Record<HandName, Pose> } {
  const made = makeState(world, CONFIG.seed, name);
  const still = page.still(made);
  const hands = { main: moved(still.hands.main, [0.01, -0.02, 0.015], 0.1), other: moved(still.hands.other, [-0.02, 0.01, -0.01], -0.15) };
  return { state: page.step(made, inputsWith(made, hands)).state, hands };
}
/** The presets in whose first state a hand holds a thing. */
const HOLDING = PRESETS.filter((name) => HAND_NAMES.some((h) => slotOf(makeState(world, CONFIG.seed, name)).hands[h].holds !== null));
const thingsOfParts = (list: readonly DrawThing[], parts: readonly string[]): DrawThing[] => list.filter((t) => t.is !== 'words' && parts.includes(t.part));

describe('a frame of a session: the hands where the device has them', () => {
  it('has presets to stand on in which a hand holds the blade, the light, a thing in both hands, and a walker laid lower under a roof', () => {
    expect(HOLDING.length).toBeGreaterThanOrEqual(4);
    const first = HOLDING.map((name) => makeState(world, CONFIG.seed, name));
    expect(first.some((s) => slotOf(s).blade !== null), 'a preset with the blade in a hand').toBe(true);
    expect(first.some((s) => slotOf(s).light !== null), 'a preset with the light in a hand').toBe(true);
    expect(first.some((s) => slotOf(s).hands.main.holds !== null && slotOf(s).hands.main.holds === slotOf(s).hands.other.holds), 'a preset with one thing in both hands').toBe(true);
    expect(first.some((s) => (s.walker.sunkM ?? 0) > 0), 'a preset with the walker laid lower').toBe(true);
  });

  it('with the poses of the tick itself is the state\'s own picture, number for number, at every preset where no floor carried the walker in that tick; and the picture names the slot drawn so', () => {
    const carried: string[] = [];
    for (const name of PRESETS) {
      const made = makeState(world, CONFIG.seed, name);
      const { state, hands } = entered(name);
      const own = page.picture(state);
      const frame = page.picture(state, { tracked: hands });
      expect('tracked' in own, `${name}: a picture that was handed no hands of a frame names none`).toBe(false);
      expect(frame.tracked, name).toEqual([HANDS]);
      const slot = slotOf(state);
      const drawn = trackedSlot(world, slot, hands, carries(state));
      // The hands of the frame are the walker's own hands of the state: the device's poses on the rig the eyes stand on.
      for (const h of HAND_NAMES) expect(drawn.hands[h].pose, `${name}, ${h}`).toEqual(state.walker.hands[h]);
      // A floor that moved in this tick carried the walker after the hands' slot was settled (src/walk/state.ts,
      // stepState, 3): there the slot of the state stands behind the walker's own hands by that floor's move, and
      // the frame draws the hands on the rig, where the eyes of the session stand. Everywhere else: the same bytes.
      if (HAND_NAMES.every((h) => bytes(slot.hands[h].pose) === bytes(state.walker.hands[h]))) {
        const { tracked: _named, ...rest } = frame;
        expect(bytes(rest), `${name}: the whole picture but the name of the slot`).toBe(bytes(own));
        expect(bytes(drawn), name).toBe(bytes(slot));
        continue;
      }
      carried.push(name);
      const went = [0, 1, 2].map((i) => state.walker.rig.p[i] - made.walker.rig.p[i]);
      expect(Math.hypot(...went), `${name}: the rig was carried in the tick, with no walking asked`).toBeGreaterThan(0);
      for (const h of HAND_NAMES) {
        for (const i of [0, 1, 2]) expect(drawn.hands[h].pose.p[i] - slot.hands[h].pose.p[i], `${name}, ${h}: the hand of the frame stands off the slot's by the floor's move of the tick`).toBeCloseTo(went[i], 9);
        expect(drawn.hands[h].pose.q, `${name}, ${h}: turned as the slot has it`).toEqual(slot.hands[h].pose.q);
      }
      // Nothing but what is on the hands differs from the state's own picture.
      const onHands = new Set([...HAND_NAMES.map((h) => partOf(h)), ...world.table.tools.filter((t) => slot.things[t.id].place === 'hand').map((t) => partOf(t.id))]);
      const others = (list: readonly DrawThing[]): DrawThing[] => list.filter((t) => t.is === 'words' || !onHands.has(t.part));
      expect(bytes(others(frame.things)), `${name}: every thing that is not on the hands`).toBe(bytes(others(own.things)));
    }
    // Carried at its first tick: the walker who rides in on a floor that moves, and no other preset.
    expect(carried.length, `presets whose walker a floor carries at the first tick: ${carried.join(', ')}`).toBeLessThan(PRESETS.length / 2);
    expect(PRESETS.length - carried.length, 'presets whose picture of a frame is the state\'s own, the same bytes').toBeGreaterThanOrEqual(HOLDING.length);
    for (const name of HOLDING) expect(carried, `${name}: a preset with a thing in a hand is carried by no floor`).not.toContain(name);
  });

  it('lays a hand of the rig\'s frame into the world as the walk lays it at a tick, on a turned rig and under a low roof', () => {
    for (const name of PRESETS) {
      const { state, hands } = entered(name);
      for (const h of HAND_NAMES) expect(handInWorld(hands[h], carries(state)), `${name}, ${h}`).toEqual(state.walker.hands[h]);
    }
    const turnedRigs = PRESETS.filter((name) => Math.abs(makeState(world, CONFIG.seed, name).walker.rig.yawDeg) > 1);
    expect(turnedRigs.length, 'presets whose rig is turned').toBeGreaterThan(0);
  });

  it('draws a hand that moved between two ticks where a tick made with that pose lays it, and what it holds with it; the state is the same bytes', () => {
    let compared = 0;
    for (const name of HOLDING) {
      const { state, hands } = entered(name);
      const before = bytes(state);
      const now = { main: moved(hands.main, [0.04, 0.03, -0.05], 0.3), other: moved(hands.other, [-0.03, 0.05, 0.02], -0.25) };
      const frame = trackedSlot(world, slotOf(state), now, carries(state));
      const picture = page.picture(state, { tracked: now });
      expect(bytes(state), `${name}: the state is not moved by the picture of a frame`).toBe(before);
      // The tick that the walk would make with the same poses: its hands and held things are where the frame drew them.
      const next = page.step(state, inputsWith(state, now)).state;
      expect(bytes(state), `${name}: nor by the tick made after it`).toBe(before);
      const slot = slotOf(state);
      const after = slotOf(next);
      for (const h of HAND_NAMES) {
        expect(frame.hands[h].pose, `${name}, ${h}: the hand of the frame is the hand of the tick made with its pose`).toEqual(next.walker.hands[h]);
        expect(frame.hands[h].pose, `${name}, ${h}: it moved`).not.toEqual(slot.hands[h].pose);
        // What the walk measures at a tick stays the tick's.
        expect(frame.hands[h].closed).toBe(slot.hands[h].closed);
        expect(frame.hands[h].holds).toBe(slot.hands[h].holds);
      }
      for (const tool of world.table.tools) {
        const thing = slot.things[tool.id];
        if (thing.place !== 'hand') {
          expect(bytes(frame.things[tool.id]), `${name}, ${tool.id}: a thing that is in no hand stays`).toBe(bytes(thing));
          continue;
        }
        expect(frame.things[tool.id].pose, `${name}, ${tool.id}: it moved with the hand`).not.toEqual(thing.pose);
        if (after.things[tool.id].place !== 'hand') continue;
        expect(frame.things[tool.id].pose, `${name}, ${tool.id}: the held thing of the frame is the held thing of that tick`).toEqual(after.things[tool.id].pose);
        compared += 1;
        // And drawn so: the parts of the hand and of the thing in the picture of the frame are those of that tick's picture.
        if (bytes(next.walker.rig) === bytes(state.walker.rig) && bytes(next.walker.head) === bytes(state.walker.head)) {
          const parts = [partOf(tool.id), ...HAND_NAMES.filter((h) => slot.hands[h].holds === tool.id).map((h) => partOf(h))];
          expect(bytes(thingsOfParts(picture.things, parts)), `${name}, ${tool.id}: drawn as that tick draws them`).toBe(bytes(thingsOfParts(page.picture(next).things, parts)));
        }
      }
      if (slot.blade) {
        expect(frame.blade, name).not.toBeNull();
        if (after.blade) expect([frame.blade!.from, frame.blade!.tip], `${name}: the blade's two ends`).toEqual([after.blade.from, after.blade.tip]);
        expect(frame.blade!.speedMps, `${name}: the blade's speed is the tick's`).toBe(slot.blade.speedMps);
        expect(frame.blade!.swings).toBe(slot.blade.swings);
        expect(frame.blade!.hand).toBe(slot.blade.hand);
      }
      if (slot.light) {
        expect(frame.light, name).not.toBeNull();
        if (after.light) expect(frame.light!.at, `${name}: the light's middle`).toEqual(after.light.at);
        expect(frame.light!.up, `${name}: whether the light is held up is the tick's`).toBe(slot.light.up);
        // The flame of the carried light is with the lantern of the frame.
        expect(picture.carriedLight, `${name}: the carried light of the frame`).toEqual(drawing.light(frame, state.tick, world));
        expect(picture.carriedLight, `${name}: it moved with the hand`).not.toEqual(page.picture(state).carriedLight);
      }
      expect(frame.body).toBe(slot.body);
      expect(frame.rides).toBe(slot.rides);
      expect(frame.messages).toBe(slot.messages);
      expect(frame.far).toBe(slot.far);
    }
    expect(compared, 'held things compared with the tick made with the same poses').toBeGreaterThanOrEqual(HOLDING.length);
  });

  it('leaves the walk the same: walked with a picture of a frame between every two ticks and with none, the states are the same bytes at every tick', () => {
    const TICKS = Math.round(CONFIG.clock.tickHz / 2);
    for (const name of [START_PRESET, ...HOLDING.slice(0, 3)]) {
      let plain = makeState(world, CONFIG.seed, name);
      let framed = makeState(world, CONFIG.seed, name);
      for (let n = 0; n < TICKS; n += 1) {
        const still = page.still(plain);
        // The device's hands of this tick, moving a little at every tick; the other hand's stick walks him on.
        const hands = { main: moved(still.hands.main, [0.002 * n, 0.001 * n, -0.002 * n], 0.01 * n), other: moved(still.hands.other, [-0.001 * n, 0.002 * n, 0], -0.01 * n) };
        const inputs: TickInputs = { ...still, hands, move: { forward: 1, right: 0, run: false } };
        plain = page.step(plain, inputs).state;
        framed = page.step(framed, inputs).state;
        // Three frames of the display before the next tick, the hands somewhere else at each.
        for (let f = 1; f <= 3; f += 1) page.picture(framed, { tracked: { main: moved(hands.main, [0.01 * f, 0.02 * f, -0.01 * f], 0.1 * f), other: moved(hands.other, [0.02 * f, -0.01 * f, 0.01 * f], -0.1 * f) } });
        expect(bytes(framed), `${name}, tick ${n}`).toBe(bytes(plain));
      }
    }
  });

  it('keeps a hand the device does not track where the state has it, and takes no pose that is not numbers', () => {
    for (const name of HOLDING) {
      const { state, hands } = entered(name);
      const slot = slotOf(state);
      const now = moved(hands.main, [0.05, 0.02, -0.03], 0.2);
      const one = trackedSlot(world, slot, { main: now }, carries(state));
      expect(one.hands.other.pose, `${name}: the other hand stays`).toEqual(slot.hands.other.pose);
      expect(one.hands.main.pose, `${name}: the main hand moved`).not.toEqual(slot.hands.main.pose);
      const inOther = slot.hands.other.holds;
      if (inOther !== null && inOther !== slot.hands.main.holds) expect(one.things[inOther].pose, `${name}: what the other hand holds stays`).toEqual(slot.things[inOther].pose);
      expect(bytes(trackedSlot(world, slot, {}, carries(state))), `${name}: no hand tracked, the state's own`).toBe(bytes(slot));
      const broken = { p: [Number.NaN, 1, 0], q: [0, 0, 0, 1] } as Pose;
      expect(bytes(trackedSlot(world, slot, { main: broken, other: broken }, carries(state))), `${name}: a pose that is no numbers moves no hand`).toBe(bytes(slot));
      // Pure: the slot it was given is as it was, and the same arguments give the same slot.
      const before = bytes(slot);
      const again = trackedSlot(world, slot, { main: now }, carries(state));
      expect(bytes(again)).toBe(bytes(one));
      expect(bytes(slot)).toBe(before);
      expect(one.hands.main.pose).not.toBe(slot.hands.main.pose);
    }
  });

  it('is of a frame alone: a still that leaves the hands out, stands a walker at a place or holds his things up draws the state\'s own', () => {
    const name = HOLDING[0];
    const { state, hands } = entered(name);
    const now = { main: moved(hands.main, [0.05, 0.02, -0.03], 0.2), other: moved(hands.other, [0.03, 0.02, 0.03], 0.2) };
    const at = { x: state.walker.feet[0], z: state.walker.feet[2], yawDeg: state.walker.rig.yawDeg };
    for (const leave of [{ hands: true }, { stood: at }, { shows: HANDS }] as const) {
      const still = page.picture(state, leave);
      const asked = page.picture(state, { ...leave, tracked: now });
      expect('tracked' in asked, bytes(leave)).toBe(false);
      expect(bytes(asked), bytes(leave)).toBe(bytes(still));
    }
  });
});

describe('a thing held in both hands, at a frame', () => {
  /** The presets in whose first state one thing is in both hands. */
  const BOTH = HOLDING.filter((name) => { const slot = slotOf(makeState(world, CONFIG.seed, name)); return slot.hands.main.holds !== null && slot.hands.main.holds === slot.hands.other.holds; });
  const away = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

  it('is laid from both hands\' poses of the frame by the rule the tick uses: half way between the two hands, as far from the one as from the other, however the two move', () => {
    expect(BOTH.length, 'presets with one thing in both hands').toBeGreaterThan(0);
    for (const name of BOTH) {
      const { state, hands } = entered(name);
      const slot = slotOf(state);
      const id = slot.hands.main.holds as string;
      // The two hands move apart, together, and one alone: the device's poses of three frames between two ticks.
      const frames: Partial<Record<HandName, Pose>>[] = [
        { main: moved(hands.main, [0.08, 0.05, -0.04], 0.3), other: moved(hands.other, [-0.07, -0.03, 0.05], -0.2) },
        { main: moved(hands.main, [0.03, 0.1, -0.06], 0.1), other: moved(hands.other, [0.03, 0.1, -0.06], 0.1) },
        { main: moved(hands.main, [0.12, -0.04, 0.02], 0.4) },
        { other: moved(hands.other, [-0.02, 0.09, -0.08], -0.3) },
      ];
      for (const [n, now] of frames.entries()) {
        const frame = trackedSlot(world, slot, now, carries(state));
        const [a, b, thing] = [frame.hands.main.pose.p, frame.hands.other.pose.p, frame.things[id].pose!.p];
        for (const i of [0, 1, 2]) expect(thing[i], `${name}, frame ${n}: half way between the two hands of the frame`).toBe((a[i] + b[i]) / 2);
        expect(Math.abs(away(thing, a) - away(thing, b)), `${name}, frame ${n}: as far from the one hand as from the other`).toBeLessThan(1e-12);
        expect(frame.hands.main.holds).toBe(id);
        expect(frame.hands.other.holds).toBe(id);
        // The tick made with the same poses, a hand the device does not track kept where the still walker has it: the same thing, number for number.
        const still = page.still(state);
        const next = page.step(state, { ...still, hands: { main: now.main ?? hands.main, other: now.other ?? hands.other } }).state;
        if (slotOf(next).things[id].place === 'hand') expect(frame.things[id].pose, `${name}, frame ${n}: as the tick made with these poses lays it`).toEqual(slotOf(next).things[id].pose);
        expect(away(thing, slot.things[id].pose!.p), `${name}, frame ${n}: it moved`).toBeGreaterThan(0.001);
      }
    }
  });
});

describe('outside a session and under a take: the picture is the state\'s own, to the last bit', () => {
  /** The page's seam with the hands' own way of a frame taken out: a picture that asks for it nowhere draws without it. */
  const without = walkSeam(world, gatherDrawings().map((d) => (typeof d.tracked === 'function' ? { ...d, tracked: () => { throw new Error('A picture that was handed no hands of a frame asked the drawing for them.'); } } : d)), { roundSides: CONFIG.engine.standInRoundSidesCount, rigSlots: gatherRigSlots(), handsSlots: gatherHandsSlots(), viewCameras: viewCameras(CONFIG, LAYOUT) });

  it('has a drawing that knows the hands of a frame, and only the hands\' own', () => {
    expect(gatherDrawings().filter((d) => typeof d.tracked === 'function').map((d) => d.slot)).toEqual([HANDS]);
  });

  it('never asks the drawing for the hands of a frame where no frame of a session hands them in: every preset, every kind of still, and a walk of ticks, the same bytes with that way taken out', () => {
    for (const name of PRESETS) {
      let state = makeState(world, CONFIG.seed, name);
      const at = { x: state.walker.feet[0], z: state.walker.feet[2], yawDeg: state.walker.rig.yawDeg };
      for (const leave of [undefined, {}, { hands: true }, { hands: true, standing: at }, { stood: at }, { shows: HANDS }] as const) {
        const own = page.picture(state, leave);
        expect('tracked' in own, `${name}, ${bytes(leave)}`).toBe(false);
        expect(bytes(without.picture(state, leave)), `${name}, ${bytes(leave)}`).toBe(bytes(own));
      }
      // A walk as a take plays it: tick after tick, each drawn once, no device behind it.
      for (let n = 0; n < 12; n += 1) {
        state = page.step(state, { ...page.still(state), move: { forward: 1, right: 0, run: false } }).state;
        const own = page.picture(state);
        expect('tracked' in own, `${name}, tick ${n}`).toBe(false);
        expect(bytes(without.picture(state)), `${name}, tick ${n}`).toBe(bytes(own));
      }
    }
  });

  it('is asked of a frame by one place of the page alone, and there only while a session runs, the device was read, no take plays and the still leaves nothing out', () => {
    const code = readFileSync(resolve(ROOT, 'src', 'capture', 'interface.ts'), 'utf8');
    expect(code.match(/headset\.hands\(\)/g)?.length, 'one reading of the device\'s hands of a frame').toBe(1);
    expect(code).toMatch(/if \(session === null \|\| !headset \|\| !headset\.touched \|\| handed\.loaded \|\| leaves\(\) !== undefined\) return undefined;\s*const tracked = headset\.hands\(\);/);
    expect(code.match(/handsOfFrame\(\)/g)?.length, 'the page hands the poses of a frame to the picture at one place: where the world is shown').toBe(1);
    // The walk's tick reads the device by `take` alone, as before.
    expect(code.match(/headset\.take\(/g)?.length).toBe(1);
  });
});

describe('the headset as a device: the hands of its newest frame', () => {
  const numbers: HeadsetNumbers = {
    turn: CONFIG.walk.turn.headset,
    snapDegrees: CONFIG.walk.turn.snapDegrees,
    smoothDegreesPerSecond: CONFIG.walk.turn.smoothDegreesPerSecond,
    tickHz: CONFIG.clock.tickHz,
    stickDeadZone01: CONFIG.engine.headsetStickDeadZone01,
    snapStick01: CONFIG.engine.headsetSnapStick01,
    gripClosed01: CONFIG.engine.headsetGripClosed01,
  };
  const at = (x: number, y: number, z: number): Pose => ({ p: [x, y, z], q: [0, 0, 0, 1] });
  const STILL: TickInputs = { head: at(0, CONFIG.walk.eyeHeightM, 0), hands: { main: at(0.2, 1, -0.2), other: at(-0.2, 1, -0.2) }, grip: { main: false, other: false }, move: { forward: 0, right: 0, run: false }, turnDeg: 0 };
  const controller = (pose: Pose): TrackedHand => ({ pose, kind: 'controller', closed01: 0, stick: [0, 0] });
  const tracked = (main?: TrackedHand, other?: TrackedHand): Tracked => ({ head: at(0, 1.6, 0), hands: { ...(main ? { [MAIN_HAND_SIDE]: main } : {}), ...(other ? { [OTHER_HAND_SIDE]: other } : {}) } });

  it('are none before a frame is read; then the poses a tick made now would be given, by the walk\'s names of the hands, an untracked hand left out', () => {
    const d = new HeadsetDevice(numbers);
    expect(d.hands()).toBeNull();
    const [a, b] = [{ p: [0.25, 1.1, -0.4], q: [0, 0.3826834323650898, 0, 0.9238795325112867] } as Pose, at(-0.3, 0.9, -0.2)];
    d.read(tracked(controller(a), controller(b)));
    expect(d.hands()).toEqual({ main: a, other: b });
    expect(d.hands()).toEqual(d.take(STILL).hands);
    d.read(tracked(controller(b)));
    expect(d.hands()).toEqual({ main: b });
    d.read(tracked(undefined, controller(a)));
    expect(d.hands()).toEqual({ other: a });
    expect(MAIN_HAND_SIDE).not.toBe(OTHER_HAND_SIDE);
  });

  it('reads and changes nothing: asked between two ticks any number of times, the ticks are made as they were, and what it gives is a copy', () => {
    const [asked, plain] = [new HeadsetDevice(numbers), new HeadsetDevice(numbers)];
    const frames = [tracked(controller(at(0.2, 1, -0.3)), controller(at(-0.2, 1, -0.3))), tracked(controller(at(0.25, 1.2, -0.35))), tracked(controller(at(0.3, 1.1, -0.2)), controller(at(-0.1, 1.3, -0.4)))];
    for (const frame of frames) {
      asked.read(frame);
      plain.read(frame);
      const given = asked.hands()!;
      for (const h of Object.keys(given) as HandName[]) { given[h]!.p[0] += 5; given[h]!.q[3] = 0; }
      asked.hands();
      expect(asked.take(STILL)).toEqual(plain.take(STILL));
      expect(asked.frames).toBe(plain.frames);
    }
  });
});
