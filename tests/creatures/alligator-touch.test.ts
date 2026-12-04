// The dressed alligator never touches the walker (kit/02-SUBJECT.md: "The alligator is a presence: it is seen, and
// it never touches the walker"; kit/03-METHOD.md, The creatures: "The alligator never touches the walker"). The
// line of its pass crosses the walker's path and the built body is wider than its rough solid, so this is held by
// times and not by places (the lead's words of Dec 3, 2026, 11:35 and 11:58 AM MT): a walker who stands at the stop
// at the broken end, where the set-back of the state the pass starts in puts him, is stepped through the whole pass
// on the walk's state alone (the lead's ruling of Dec 3, 2026, 8:03 PM MT), and at every tick the skin as the rig
// poses it is measured against the walker's body. The loose check over the film's own take, the least of the skin
// from the performer's body wherever the pass falls in it, lives with the performer's tests. While it glides the rig lays the legs back along the flanks. What that is worth is measured beside
// the animal itself and not by where a play has the walker stand: since addendum 009 the performer holds the
// layout's stop on the deck while the pass goes by, so his play no longer comes near the legs (tools_builder's run
// of Dec 3, 2026, 4:08 PM MT). Over a net of standing places round one gliding animal a walker's body is met by the
// legs at the file's rest where the legs laid back leave him clear. What the measure reads from the file is held to
// the test's own reading of it. Each check is shown once failing on a broken copy of what it guards.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Vec3, WorldState } from '../../src/walk/contract.ts';
import { add, turned } from '../../src/creatures/math.ts';
import { makeState, makeWorld, slotOf, stepState, stillInputs } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { modelFile } from '../../src/creatures/alligator/draw.ts';
import { passNow } from '../../src/creatures/alligator/pass.ts';
import { ALLIGATOR, BEATS, alligatorNumbers, shows, type AlligatorSlot, type Animal } from '../../src/creatures/alligator/rig.ts';
import { skinOf, type SpineRecord } from '../../src/creatures/alligator/skin.ts';
import { animalClearM, keptSkins, posedSkin, readSkin, skinClearM, toWalkerM, type SkinFile } from '../../src/creatures/alligator/touch.ts';
import { skinWatch } from '../../src/creatures/skin-node.ts';
import body from '../../src/creatures/alligator/body.json';
import { ROOT, sources } from './hall.ts';
import { bent, unpack } from './model.ts';

const world = makeWorld(sources, gatherSystems());
const n = alligatorNumbers(world);
const bytes = new Uint8Array(readFileSync(resolve(ROOT, modelFile(world))));
const skin = readSkin(bytes);
const halfM = world.sources.config.walk.bodyWidthM / 2;
/** The record with the legs left out: the rig then leaves the legs at the file's rest, out to the sides. */
const legsAtRest: SpineRecord = { ...body, legs: [] };

/** How far two readings of one point may lie apart, in metres, and how long the play through the pass may take on a busy machine, in milliseconds: the test's own. */
const SAME_M = 1e-5;
const PLAY_MS = 600000;
/** The most ticks a pass may take before the test gives up on it: the test's own. */
const MOST_TICKS = 6000;
/** Of the ticks of the play, every so many is measured both ways (answered early, and point by point): the test's own. */
const EVERY = 16;

/** The least of a row of measures with its tick. */
interface Least { clearM: number; tick: number }
const lesser = (was: Least | null, clearM: number | null, tick: number): Least | null => (clearM !== null && (was === null || clearM < was.clearM) ? { clearM, tick } : was);

/** What the play through the pass gave: the least as posed, what the watch for a play gave, the ticks played, where an early answer was more than the true one, and at how many ticks a keep of posed skins, and a broken one, answered otherwise. */
const seen: { posed: Least | null; watched: Least | null; names: Set<string>; ticks: number; over: string[]; overBroken: number; passTicks: number; keptOff: number; keptBroken: number } = { posed: null, watched: null, names: new Set(), ticks: 0, over: [], overBroken: 0, passTicks: 0, keptOff: 0, keptBroken: 0 };

beforeAll(() => {
  const watch = skinWatch(world, ROOT);
  const pass = BEATS.indexOf('pass');
  // The same skin, said to be endless: no animal is far off for it, and every answer is measured point by point.
  const whole: SkinFile = { ...skin, lengthM: Infinity };
  // Broken: a skin said to have no length and no reach answers early where its tail and its flank are nearer than its nose.
  const short: SkinFile = { ...skin, lengthM: 0, reachM: 0 };
  // A keep of posed skins; and, broken, one that knows an animal by its line alone and so hands the skin of another place.
  const kept = keptSkins();
  const byLine = keptSkins(undefined, (animal) => String(animal.line));
  // The walker stands where the set-back of the state the pass starts in puts him, and the pass begins with him there.
  let state: WorldState = makeState(world, world.sources.config.seed, `setback.${n.states.pass}`);
  const still = stillInputs(world);
  while (passNow(world, state) !== 'over' && seen.ticks < MOST_TICKS) {
    state = stepState(world, state, still).state;
    const slot = slotOf<AlligatorSlot>(state, ALLIGATOR);
    seen.ticks += 1;
    if (slot.beat === pass) seen.passTicks += 1;
    const clearM = skinClearM(world, state, skin);
    seen.posed = lesser(seen.posed, clearM, state.tick);
    if (skinClearM(world, state, skin, undefined, kept) !== clearM) seen.keptOff += 1;
    if (skinClearM(world, state, skin, undefined, byLine) !== clearM) seen.keptBroken += 1;
    for (const row of watch(state)) { seen.names.add(row.creature); seen.watched = lesser(seen.watched, row.clearM, state.tick); }
    if (state.tick % EVERY === 0 && clearM !== null) {
      const true_ = skinClearM(world, state, whole) as number;
      if (clearM > true_ + SAME_M) seen.over.push(`tick ${state.tick}: ${clearM} m answered, ${true_} m measured`);
      if ((skinClearM(world, state, short) as number) > true_ + SAME_M) seen.overBroken += 1;
    }
  }
}, PLAY_MS);

/**
 * Round one animal gliding on its longest line: the standing places of a net, a walker's breadth apart and as far out
 * as the skin is long and reaches, at which a walker's body, upright through the water's height, is in the skin as
 * the rig poses it with this record; each place named by its two steps.
 */
function beside(record: SpineRecord): { places: number; met: string[] } {
  const run = n.lines.reduce((a, b) => (b.lengthM > a.lengthM ? b : a));
  const animal: Animal = { line: n.lines.indexOf(run), alongM: n.size[2], deepM: 0 };
  const posed = skinOf(animal, n, record);
  const points = posedSkin(skin, posed.bones).map((p) => add(posed.pose.p, turned(posed.pose.q, p)));
  const nose = posed.pose.p;
  const stepM = 2 * halfM;
  const steps = Math.ceil((skin.lengthM + skin.reachM) / stepM);
  const met: string[] = [];
  let places = 0;
  for (let i = -steps; i <= steps; i += 1) {
    for (let k = -steps; k <= steps; k += 1) {
      places += 1;
      const feet: Vec3 = [nose[0] + i * stepM, nose[1] - skin.lengthM, nose[2] + k * stepM];
      if (points.some((p) => toWalkerM(p, feet, nose[1] + skin.lengthM, halfM) <= 0)) met.push(`${i}:${k}`);
    }
  }
  return { places, met };
}

describe('the dressed alligator against the walker\'s body', () => {
  it('reads the skin from the file as the test\'s own reading has it: every point where the bones the rig sets carry it', () => {
    const file = unpack(bytes);
    const run = n.lines.reduce((a, b) => (b.lengthM > a.lengthM ? b : a));
    const animal: Animal = { line: n.lines.indexOf(run), alongM: n.size[2], deepM: 0 };
    const apart = (of: SkinFile, set: Parameters<typeof posedSkin>[1]): number => {
      const mine = posedSkin(of, set);
      const theirs = bent(file.json, file.bin, set);
      expect(mine.length).toBe(theirs.length);
      return Math.max(...mine.map((p, i) => Math.hypot(p[0] - theirs[i][0], p[1] - theirs[i][1], p[2] - theirs[i][2])));
    };
    expect(skin.points.length).toBeGreaterThan(0);
    for (const set of [{}, skinOf(animal, n, body).bones, skinOf(animal, n, legsAtRest).bones]) expect(apart(skin, set)).toBeLessThan(SAME_M);
    // At rest the posed skin is the file's own points.
    expect(Math.max(...posedSkin(skin, {}).map((p, i) => Math.hypot(p[0] - skin.points[i][0], p[1] - skin.points[i][1], p[2] - skin.points[i][2])))).toBeLessThan(SAME_M);
    // Broken: every point hung on the node after its own: the bent skin is no longer the file's.
    const wrong: SkinFile = { ...skin, hung: skin.hung.map((row) => row.map((h) => ({ node: (h.node + 1) % skin.nodes.length, weight: h.weight }))) };
    expect(apart(wrong, skinOf(animal, n, body).bones)).toBeGreaterThan(SAME_M);
    // Broken: bytes that are no binary glTF are said, not read.
    expect(() => readSkin(bytes.subarray(1))).toThrow(/no binary glTF/);
  });

  it('measures a point against the walker\'s body: upright and round, from his feet to his head; less than nothing inside it', () => {
    const feet: Vec3 = [1, 2, 3];
    const top = feet[1] + 4 * halfM;
    expect(toWalkerM([feet[0] + 3 * halfM, feet[1] + halfM, feet[2]], feet, top, halfM)).toBeCloseTo(2 * halfM, 9);
    expect(toWalkerM([feet[0], top + halfM, feet[2]], feet, top, halfM)).toBeCloseTo(halfM, 9);
    expect(toWalkerM([feet[0], feet[1] - halfM, feet[2] + halfM / 2], feet, top, halfM)).toBeCloseTo(halfM, 9);
    // Past the side and over the head at once: the way to the rim.
    expect(toWalkerM([feet[0] + 4 * halfM, top + 4 * halfM, feet[2]], feet, top, halfM)).toBeCloseTo(5 * halfM, 9);
    // Inside: how deep, under nothing; on the side itself, nothing.
    expect(toWalkerM([feet[0] + halfM / 2, feet[1] + 2 * halfM, feet[2]], feet, top, halfM)).toBeCloseTo(-halfM / 2, 9);
    expect(toWalkerM([feet[0] + halfM, feet[1] + 2 * halfM, feet[2]], feet, top, halfM)).toBeCloseTo(0, 9);
  });

  it('over the whole pass the skin as the rig poses it never meets the body of the walker who stands at the broken end; beside the gliding animal the legs at the file\'s rest meet a body that the legs laid back leave clear', () => {
    expect(seen.passTicks).toBeGreaterThan(0);
    expect(seen.ticks).toBeLessThan(MOST_TICKS);
    expect(seen.posed).not.toBeNull();
    expect(seen.posed!.clearM).toBeGreaterThan(0);
    // The least is a measure point by point, not an early answer: those are all more than the skin is long.
    expect(seen.posed!.clearM).toBeLessThan(skin.lengthM);
    // Broken: the legs left at rest, out to the sides. Round one gliding animal the standing places are counted at
    // which a walker's body is in the skin: with the legs at rest there are more of them, some are the legs' alone,
    // and nowhere do the legs laid back reach a body that the legs at rest leave clear by the body's own breadth.
    const laid = beside(body);
    const rest = beside(legsAtRest);
    expect(laid.places).toBe(rest.places);
    expect(laid.met.length).toBeGreaterThan(0);
    expect(rest.met.length).toBeGreaterThan(laid.met.length);
    expect(rest.met.filter((place) => !laid.met.includes(place)).length).toBeGreaterThan(0);
    // The same record twice counts the same places: the difference above is the legs' and nothing else's.
    expect(beside(body).met).toEqual(laid.met);
  });

  it('gives the performer\'s checks one row for the alligator at a tick, its least the same as measured here, and none where no animal shows', () => {
    expect([...seen.names]).toEqual([n.unit]);
    expect(seen.watched).toEqual(seen.posed);
    const state = { tick: 0, walker: { feet: [0, 0, 0], head: { p: [0, 1, 0] } }, slots: { [ALLIGATOR]: { beat: -1, animals: [] } } } as unknown as WorldState;
    expect(skinWatch(world, ROOT)(state)).toEqual([]);
    // An animal that has slid wholly under is not drawn: no row; the same animal up at its gliding height gives one.
    const under: Animal = { line: 0, alongM: n.size[2], deepM: Number.MAX_VALUE };
    expect(shows(under, n)).toBe(false);
    const withAnimal = (animal: Animal) => ({ ...state, slots: { [ALLIGATOR]: { beat: 0, animals: [animal] } } }) as unknown as WorldState;
    expect(skinWatch(world, ROOT)(withAnimal(under))).toEqual([]);
    expect(skinWatch(world, ROOT)(withAnimal({ ...under, deepM: 0 })).map((row) => row.creature)).toEqual([n.unit]);
  });

  it('answers early for an animal far off with no more than the true distance', () => {
    expect(seen.over).toEqual([]);
    // Broken: a skin said to have no length answers early with more than is true.
    expect(seen.overBroken).toBeGreaterThan(0);
    // Far off the early answer is more than nothing and never more than the measure point by point.
    const far: Animal = { line: 0, alongM: n.size[2], deepM: 0 };
    const nose = skinOf(far, n, body).pose.p;
    const feet: Vec3 = [nose[0] + 4 * n.size[2], nose[1], nose[2]];
    const early = animalClearM(skin, far, n, feet, feet[1] + 1, halfM);
    expect(early).toBeGreaterThan(skin.lengthM);
    expect(early).toBeLessThanOrEqual(animalClearM({ ...skin, lengthM: Infinity }, far, n, feet, feet[1] + 1, halfM));
  });

  it('measures from a kept skin the same, number for number, and poses an animal that lies still once', () => {
    // Over the whole pass, tick by tick: with a keep and with none the answer is the same number.
    expect(seen.ticks).toBeGreaterThan(0);
    expect(seen.keptOff).toBe(0);
    // Broken: a keep that knows an animal by its line alone answers otherwise as the animal glides on.
    expect(seen.keptBroken).toBeGreaterThan(0);
    // One animal that lies still, the walker at three places: posed once, each answer as with no keep.
    const kept = keptSkins();
    const still: Animal = { line: 0, alongM: n.size[2], deepM: 0 };
    const nose = skinOf(still, n, body).pose.p;
    for (const k of [1, 2, 3]) {
      const feet: Vec3 = [nose[0] + 3 * k * halfM, nose[1] - 1, nose[2]];
      expect(animalClearM(skin, still, n, feet, feet[1] + 2, halfM, body, kept)).toBe(animalClearM(skin, still, n, feet, feet[1] + 2, halfM));
    }
    expect(kept.by.size).toBe(1);
    // A keep holds no more than it is made for: the oldest leaves for a new one, and the answer stays the same.
    const one = keptSkins(1);
    const feet: Vec3 = [nose[0] + 3 * halfM, nose[1] - 1, nose[2]];
    for (const alongM of [n.size[2], n.size[2] + 0.5, n.size[2]]) {
      const animal: Animal = { ...still, alongM };
      expect(animalClearM(skin, animal, n, feet, feet[1] + 2, halfM, body, one)).toBe(animalClearM(skin, animal, n, feet, feet[1] + 2, halfM));
      expect(one.by.size).toBe(1);
    }
  });
});
