// The end of the walk in a headset's session (the lead's ruling SS-2 of Dec 14, 2026, thing 3): the rule, in node.
// No page and nothing drawn here: the session itself is run in the headset emulator by
// tests/core/ending-session-emulator.test.mjs. What is held here:
//   - the words, beside ENDED_WORDS in src/capture/ending.ts, word for word as ruled; the flat page's own words and
//     its key stand as they stood;
//   - the act (3a, 3b): both triggers held down together through engine.headsetAgainHoldSeconds, counted in ticks,
//     at the ending alone; let go early and the count starts anew; while both are down the line says the second
//     sentence, and the first again once he lets go (3c);
//   - what a trigger is: button 0 of a controller, read beside what the session tracks; a bare hand has none (3i);
//   - where the line stands (3f): before the head's own level direction at the tick it first shows, at the distance,
//     height and letter size of the line of the next owed act; it stays where it stands on the floor that carries
//     the walker: one place in the world, to the last bit, while his rig stands, and carried and turned with his
//     rig where the boat of the end carries him (the ruling's words are "it then stays in the world": as built it
//     departs from them on a carried rig alone, which the builder's THIRD MAIL names to the lead); it is laid anew
//     before the head once the head has been turned more than engine.headsetEndingAwayDegrees away from it through
//     engine.headsetEndingAwaySeconds;
//   - the dark of the start-again (3h): the page's own dark, whole at the start-again and gone after
//     engine.headsetAgainDarkSeconds, by even shares;
//   - the lines of the page that run it (src/capture/interface.ts), read as text: that they are there, and that the
//     flat page's key handler stands as it stood. That a page runs them is the emulator case's to show.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { AGAIN_DARK_COLOUR, AGAIN_KEY, ENDED_WORDS, SESSION_ENDED_WORDS, SESSION_HOLDING_WORDS, SessionEnding } from '../../src/capture/ending.ts';
import { SESSION_FLASH_COLOUR } from '../../src/capture/flash.ts';
import { HeadsetDevice, PAD_OF_SOURCE, readTriggers, TURNS } from '../../src/capture/headset.ts';
import { START_PRESET } from '../../src/capture/presets.ts';
import type { Pose, Vec3 } from '../../src/core/draw.ts';
import { ENDING_WORDS_ID, EndingLine, SESSION_PASS_DARK, againDarkStrength, beforeHead, endingWordsOf, inRig, levelAheadOf, onRig, standingOf, ticksOfSeconds, turnedAwayDegrees, type RigPlace } from '../../src/core/ending-session.ts';
import { HINT_WORDS_ID, hintWordsAt } from '../../src/core/hint-session.ts';
import { SESSION_PASS_FLASH } from '../../src/core/session-flash.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeState, makeWorld } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';

const root = resolve(import.meta.dirname, '..', '..');
const read = (path: string): string => readFileSync(resolve(root, path), 'utf8');
const config = JSON.parse(read('config/showcase.json'));
const hz: number = config.clock.tickHz;
const HOLD = ticksOfSeconds(config.engine.headsetAgainHoldSeconds, hz);
const AWAY = ticksOfSeconds(config.engine.headsetEndingAwaySeconds, hz);
const DEGREES: number = config.engine.headsetEndingAwayDegrees;

/** A turn about the upright by so many degrees, to the left where it is more than nothing: as the walk turns a rig. */
const yaw = (deg: number): Pose['q'] => [0, Math.sin((deg * Math.PI) / 360), 0, Math.cos((deg * Math.PI) / 360)];
/** A head at a place, turned about the upright. */
const headAt = (p: Vec3, deg: number): Pose => ({ p, q: yaw(deg) });
/** Two turns, the first done first. */
const times = (a: Pose['q'], b: Pose['q']): Pose['q'] => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const numbers = { readDistanceM: config.messages.readDistanceM as number, eyeHeightM: 1.42, letterHeightM: config.engine.wordsLetterHeightM as number };

describe('the words of the end in a session', () => {
  it('stand beside the flat page\'s own, word for word as ruled, and name no key of a keyboard', () => {
    expect(SESSION_ENDED_WORDS).toBe('The expedition is over. Hold both triggers to walk it again.');
    expect(SESSION_HOLDING_WORDS).toBe('Keep holding to walk it again.');
    for (const words of [SESSION_ENDED_WORDS, SESSION_HOLDING_WORDS]) {
      expect(words).not.toContain(AGAIN_KEY);
      expect(words).not.toMatch(/\b(game|level|player)\b/i);
      expect(words).toMatch(/^[\x20-\x7e]+$/);
    }
  });

  it('leave the flat page\'s words and its key as they stood (3j)', () => {
    expect(AGAIN_KEY).toBe('Enter');
    expect(ENDED_WORDS).toBe('The expedition is over: you are away from the temple. Press Enter to walk it again from the landing.');
  });
});

describe('the act that starts the walk again in a session: both triggers held through the length', () => {
  it('the length is the config\'s, in seconds, counted in ticks', () => {
    expect(config.engine.headsetAgainHoldSeconds).toBe(2);
    expect(HOLD).toBe(2 * hz);
    expect(ticksOfSeconds(0.5, 60)).toBe(30);
    expect(ticksOfSeconds(0, 60)).toBe(0);
    expect(() => new SessionEnding(0)).toThrow(/whole number of ticks, 1 or more/);
    expect(() => new SessionEnding(1.5)).toThrow(/whole number of ticks, 1 or more/);
  });

  it('says nothing and starts nothing while the walk has not ended, however long both triggers are held', () => {
    const ending = new SessionEnding(HOLD);
    for (let t = 0; t < HOLD * 3; t += 1) expect(ending.after(false, true)).toEqual({ words: null, again: false });
    // Held before the end and through it: the count starts at the end's own first tick, and not before.
    for (let t = 1; t < HOLD; t += 1) expect(ending.after(true, true), `tick ${t} of the end`).toEqual({ words: SESSION_HOLDING_WORDS, again: false });
    expect(ending.after(true, true)).toEqual({ words: null, again: true });
  });

  it('at the end it says the first sentence at every tick; while both triggers are down, the second; let go, the first again', () => {
    const ending = new SessionEnding(HOLD);
    for (let t = 0; t < 5; t += 1) expect(ending.after(true, false)).toEqual({ words: SESSION_ENDED_WORDS, again: false });
    for (let t = 0; t < 5; t += 1) expect(ending.after(true, true)).toEqual({ words: SESSION_HOLDING_WORDS, again: false });
    expect(ending.after(true, false)).toEqual({ words: SESSION_ENDED_WORDS, again: false });
  });

  it('starts the walk again at the tick that makes the length, and at none before it', () => {
    const ending = new SessionEnding(HOLD);
    for (let t = 1; t < HOLD; t += 1) expect(ending.after(true, true).again, `tick ${t} of the hold`).toBe(false);
    expect(ending.after(true, true)).toEqual({ words: null, again: true });
    // The walk started again: it has not ended, and the count is none.
    expect(ending.after(false, true)).toEqual({ words: null, again: false });
  });

  it('let go one tick short of the length, the count starts anew: the whole length is held again', () => {
    const ending = new SessionEnding(HOLD);
    for (let t = 1; t < HOLD; t += 1) ending.after(true, true);
    expect(ending.after(true, false)).toEqual({ words: SESSION_ENDED_WORDS, again: false });
    for (let t = 1; t < HOLD; t += 1) expect(ending.after(true, true).again, `tick ${t} of the second hold`).toBe(false);
    expect(ending.after(true, true).again).toBe(true);
  });
});

describe('what a trigger is, as the device reads it', () => {
  const device = (): HeadsetDevice => new HeadsetDevice({
    turn: TURNS[0], snapDegrees: config.walk.turn.snapDegrees, smoothDegreesPerSecond: config.walk.turn.smoothDegreesPerSecond, tickHz: hz,
    stickDeadZone01: config.engine.headsetStickDeadZone01, snapStick01: config.engine.headsetSnapStick01, gripClosed01: config.engine.headsetGripClosed01,
  });
  const pad = (trigger: number, squeeze: number) => ({ buttons: [{ value: trigger }, { value: squeeze }], axes: [0, 0, 0, 0] });

  it('is button 0 of a controller, by its side; a bare hand has none: its button 0 is its pinch (3i)', () => {
    const frame = { session: { inputSources: [
      { handedness: 'right', gripSpace: {}, [PAD_OF_SOURCE]: pad(0.8, 0.1) },
      { handedness: 'left', gripSpace: {}, hand: {}, [PAD_OF_SOURCE]: { buttons: [{ value: 1 }], axes: [] } },
      { handedness: 'none', gripSpace: {}, [PAD_OF_SOURCE]: pad(1, 1) },
    ] } };
    expect(readTriggers(frame)).toEqual({ right: 0.8 });
    expect(readTriggers({ session: { inputSources: [{ handedness: 'left', [PAD_OF_SOURCE]: pad(0.3, 1) }, { handedness: 'right', [PAD_OF_SOURCE]: null }] } })).toEqual({ left: 0.3 });
  });

  it('both are down where each controller\'s trigger is pulled as far as engine.headsetGripClosed01, and not with one alone, a squeeze or bare hands', () => {
    const d = device();
    const closed: number = config.engine.headsetGripClosed01;
    expect(d.bothTriggersDown(), 'before any frame').toBe(false);
    d.pull({ left: 1, right: 1 });
    expect(d.bothTriggersDown()).toBe(true);
    d.pull({ left: closed, right: closed });
    expect(d.bothTriggersDown(), 'each just as far as the key').toBe(true);
    d.pull({ left: 1, right: closed - 0.01 });
    expect(d.bothTriggersDown(), 'one short of the key').toBe(false);
    d.pull({ left: 1 });
    expect(d.bothTriggersDown(), 'one controller alone').toBe(false);
    d.pull({ right: 1 });
    expect(d.bothTriggersDown(), 'the other alone').toBe(false);
    // Both squeezed and no trigger pulled; and two bare hands, both pinched: neither is the act.
    d.pull(readTriggers({ session: { inputSources: [{ handedness: 'left', [PAD_OF_SOURCE]: pad(0, 1) }, { handedness: 'right', [PAD_OF_SOURCE]: pad(0, 1) }] } }));
    expect(d.bothTriggersDown(), 'both squeezed').toBe(false);
    d.pull(readTriggers({ session: { inputSources: [{ handedness: 'left', hand: {}, [PAD_OF_SOURCE]: { buttons: [{ value: 1 }], axes: [] } }, { handedness: 'right', hand: {}, [PAD_OF_SOURCE]: { buttons: [{ value: 1 }], axes: [] } }] } }));
    expect(d.bothTriggersDown(), 'two bare hands, pinched').toBe(false);
    d.pull({ left: 1, right: 1 });
    d.pull({});
    expect(d.bothTriggersDown(), 'the session ended: nothing is pulled').toBe(false);
  });

  it('moves no tick: the inputs of a tick are the same with the triggers pulled and without', () => {
    const still = { head: headAt([0, 1.6, 0], 0), hands: { main: headAt([0.2, 1, -0.3], 0), other: headAt([-0.2, 1, -0.3], 0) }, grip: { main: false, other: false }, move: { forward: 0, right: 0, run: false }, turnDeg: 0 };
    const tracked = { head: headAt([0.1, 1.5, 0.2], 30), hands: { right: { pose: headAt([0.3, 1.1, -0.2], 0), kind: 'controller' as const, closed01: 0, stick: [0, 0] as [number, number] } } };
    const [a, b] = [device(), device()];
    a.read(tracked);
    b.read(tracked);
    b.pull({ left: 1, right: 1 });
    expect(b.take(still)).toEqual(a.take(still));
    // The head as the device has it at its newest frame: its own copy; none before the first frame.
    expect(device().head()).toBeNull();
    expect(a.head()).toEqual(tracked.head);
    expect(a.head()).not.toBe(tracked.head);
  });
});

describe('where the line of the end stands in a session', () => {
  const line = (): EndingLine => new EndingLine({ awayDegrees: DEGREES, awayTicks: AWAY });

  it('the two numbers it is laid anew by are the config\'s', () => {
    expect(DEGREES).toBe(60);
    expect(config.engine.headsetEndingAwaySeconds).toBe(2);
    expect(AWAY).toBe(2 * hz);
    expect(() => new EndingLine({ awayDegrees: 0, awayTicks: AWAY })).toThrow(/headsetEndingAwayDegrees/);
    expect(() => new EndingLine({ awayDegrees: DEGREES, awayTicks: 0 })).toThrow(/headsetEndingAwaySeconds/);
  });

  it('at the tick it first shows it is laid before the head\'s own level direction, not the rig\'s: at the hint line\'s distance from the head in plan, at the height it is handed over the floor', () => {
    // The rig faces ahead (0 degrees); the walker has turned his own body 110 degrees to the left and stands off the rig's middle.
    const head = headAt([3.3, 0.9, -7.8], 110);
    const floorY = -0.7;
    const got = line().after(head, floorY, numbers);
    expect(got.laid).toBe(true);
    const ahead = levelAheadOf(head.q)!;
    expect(ahead[0]).toBeCloseTo(-Math.sin((110 * Math.PI) / 180), 12);
    expect(ahead[1]).toBeCloseTo(-Math.cos((110 * Math.PI) / 180), 12);
    expect(got.at[0]).toBeCloseTo(head.p[0] + ahead[0] * numbers.readDistanceM, 12);
    expect(got.at[2]).toBeCloseTo(head.p[2] + ahead[1] * numbers.readDistanceM, 12);
    expect(got.at[1]).toBe(floorY + numbers.eyeHeightM);
    expect(Math.hypot(got.at[0] - head.p[0], got.at[2] - head.p[2])).toBeCloseTo(numbers.readDistanceM, 12);
    expect(turnedAwayDegrees(head, got.at)).toBeCloseTo(0, 5);
    // It is the hint line's own rule, laid from the head's place in plan over the floor, by the head's turn.
    expect(got.at).toEqual(hintWordsAt({ p: [head.p[0], floorY, head.p[2]], q: head.q }, numbers));
    expect(got.at).toEqual(beforeHead(head, floorY, numbers));
    // Before the rig's facing it would stand elsewhere: more than its own distance away from where it is.
    const beforeRig = hintWordsAt({ p: [3.0, floorY, -8.0], q: yaw(0) }, numbers);
    expect(Math.hypot(beforeRig[0] - got.at[0], beforeRig[2] - got.at[2])).toBeGreaterThan(numbers.readDistanceM);
  });

  it('a head that looks down or up, or is tilted, has it laid level: at the same distance in plan and the same height', () => {
    const turn = yaw(40);
    const down: Pose['q'] = [Math.sin((-35 * Math.PI) / 360), 0, 0, Math.cos((-35 * Math.PI) / 360)];
    const tilt: Pose['q'] = [0, 0, Math.sin((20 * Math.PI) / 360), Math.cos((20 * Math.PI) / 360)];
    const level = line().after({ p: [1, 1.6, 2], q: turn }, 0, numbers).at;
    const lowered = line().after({ p: [1, 1.6, 2], q: times(turn, down) }, 0, numbers).at;
    const tilted = line().after({ p: [1, 1.6, 2], q: times(turn, tilt) }, 0, numbers).at;
    for (const i of [0, 1, 2]) {
      expect(lowered[i], `looking down, axis ${i}`).toBeCloseTo(level[i], 9);
      expect(tilted[i], `tilted, axis ${i}`).toBeCloseTo(level[i], 9);
    }
    // Straight up or down no level direction can be said: such a head counts as not turned away.
    const straightDown: Pose['q'] = [Math.sin(-Math.PI / 4), 0, 0, Math.cos(-Math.PI / 4)];
    expect(levelAheadOf(straightDown)).toBeNull();
    expect(turnedAwayDegrees({ p: [1, 1.6, 2], q: straightDown }, level)).toBeNull();
  });

  it('on a rig that stands it stays in the world: a head that moves, or turns no further than the angle, never moves it', () => {
    const l = line();
    const first = l.after(headAt([0, 1.6, 0], 0), 0, numbers).at;
    for (let t = 0; t < AWAY * 4; t += 1) {
      const got = l.after(headAt([0.2 * Math.sin(t / 7), 1.6 - 0.1 * Math.cos(t / 5), 0.1 * Math.sin(t / 3)], (DEGREES - 12) * Math.sin(t / 11)), 0, { ...numbers, eyeHeightM: 1 + (t % 5) / 10 });
      expect(got.laid, `tick ${t}`).toBe(false);
      expect(got.at, `tick ${t}`).toBe(first);
    }
    expect(l.place).toBe(first);
    // Turned just as far as the angle, in plan, is not further than it.
    expect(turnedAwayDegrees(headAt([0, 1.6, 0], DEGREES - 0.01), first)!).toBeLessThan(DEGREES);
  });

  it('turned further than the angle for one tick short of the length and back, it stands; the count starts anew', () => {
    const l = line();
    const first = l.after(headAt([0, 1.6, 0], 0), 0, numbers).at;
    for (let round = 0; round < 3; round += 1) {
      for (let t = 1; t < AWAY; t += 1) expect(l.after(headAt([0, 1.6, 0], DEGREES + 1), 0, numbers), `round ${round}, tick ${t}`).toEqual({ at: first, laid: false });
      expect(l.after(headAt([0, 1.6, 0], DEGREES - 1), 0, numbers)).toEqual({ at: first, laid: false });
    }
  });

  it('turned further than the angle through the whole length, it is laid anew before the head at the tick that makes the length, at the height handed at that tick', () => {
    for (const deg of [DEGREES + 1, 90, 180, -(DEGREES + 1), -135]) {
      const l = line();
      const first = l.after(headAt([0, 1.6, 0], 0), 0, numbers).at;
      // The same place in plan, his head lower: the angle is the turn alone.
      const turned = headAt([0, 1.3, 0], deg);
      for (let t = 1; t < AWAY; t += 1) expect(l.after(turned, 0, numbers), `${deg} degrees, tick ${t}`).toEqual({ at: first, laid: false });
      const anew = l.after(turned, 0.25, { ...numbers, eyeHeightM: 1.3 });
      expect(anew.laid, `${deg} degrees`).toBe(true);
      expect(anew.at).toEqual(beforeHead(turned, 0.25, { ...numbers, eyeHeightM: 1.3 }));
      expect(anew.at[1]).toBe(0.25 + 1.3);
      expect(turnedAwayDegrees(turned, anew.at)).toBeCloseTo(0, 5);
      // And from there it stands again.
      expect(l.after(turned, 0.25, numbers)).toEqual({ at: anew.at, laid: false });
    }
  });

  it('on a floor that carries the walker it is carried and turned with his rig: its place against the rig stays, and a head carried with it is never taken for one that looked away', () => {
    // As the boat of the walk's end carries him: on, and turning, tick after tick; he stands as he stood in his room.
    const rigAt = (t: number): RigPlace => ({ p: [2 + 0.008 * t, -1.1, 36.8 + 0.021 * t], yawDeg: -26 + 0.08 * t });
    const room: Vec3 = [0.3, 1.2, 0.2];
    const headOn = (rig: RigPlace, deg: number): Pose => ({ p: onRig(rig, room), q: yaw(rig.yawDeg + deg) });
    const l = line();
    const laid = l.after(headOn(rigAt(0), 110), -1.1, numbers, rigAt(0));
    expect(laid.laid).toBe(true);
    expect(laid.at).toEqual(beforeHead(headOn(rigAt(0), 110), -1.1, numbers));
    const against = inRig(rigAt(0), laid.at);
    for (let t = 1; t <= AWAY * 3; t += 1) {
      const got = l.after(headOn(rigAt(t), 110), -1.1, numbers, rigAt(t));
      expect(got.laid, `tick ${t}`).toBe(false);
      const now = inRig(rigAt(t), got.at);
      for (const i of [0, 1, 2]) expect(now[i], `tick ${t}, axis ${i}: its place against the rig`).toBeCloseTo(against[i], 9);
      expect(turnedAwayDegrees(headOn(rigAt(t), 110), got.at)!, `tick ${t}: still straight before his head`).toBeLessThan(0.001);
    }
    // In the world it went with the floor: further than the whole distance it is read from.
    const end = l.after(headOn(rigAt(AWAY * 3), 110), -1.1, numbers, rigAt(AWAY * 3)).at;
    expect(Math.hypot(end[0] - laid.at[0], end[2] - laid.at[2])).toBeGreaterThan(numbers.readDistanceM);
    // A line left where it was laid in the world would by then lie far off, where no one reads it: the fault this rule keeps out.
    expect(Math.hypot(laid.at[0] - headOn(rigAt(AWAY * 3), 110).p[0], laid.at[2] - headOn(rigAt(AWAY * 3), 110).p[2])).toBeGreaterThan(4 * numbers.readDistanceM);
    // Carried, he turns his own head away through the length: laid anew before the head, on the rig of that tick.
    let t = AWAY * 3;
    for (let n = 1; n < AWAY; n += 1) { t += 1; expect(l.after(headOn(rigAt(t), 10), -1.1, numbers, rigAt(t)).laid, `away ${n}`).toBe(false); }
    t += 1;
    expect(l.after(headOn(rigAt(t), 10), -1.1, numbers, rigAt(t))).toEqual({ at: beforeHead(headOn(rigAt(t), 10), -1.1, numbers), laid: true });
  });

  it('on a rig that stands it is one place in the world, to the last bit, wherever that rig stands and however it is turned', () => {
    const rig: RigPlace = { p: [8.302, -1.1, 56.821], yawDeg: -365.86 };
    const l = line();
    const first = l.after(headAt([8.5, 0.1, 56.9], 40), -1.1, numbers, rig).at;
    for (let t = 0; t < AWAY * 2; t += 1) expect(l.after(headAt([8.5 + 0.1 * Math.sin(t / 9), 0.1, 56.9], 40 + 30 * Math.sin(t / 13)), -1.1, numbers, { p: [...rig.p], yawDeg: rig.yawDeg }).at, `tick ${t}`).toBe(first);
    // onRig and inRig undo each other.
    const back = inRig(rig, onRig(rig, [0.3, 1.2, -1.5]));
    for (const i of [0, 1, 2]) expect(back[i]).toBeCloseTo([0.3, 1.2, -1.5][i], 12);
  });

  it('cleared, the next tick it shows at lays it anew before the head', () => {
    const l = line();
    l.after(headAt([0, 1.6, 0], 0), 0, numbers);
    l.clear();
    expect(l.place).toBeNull();
    const head = headAt([5, 1.6, 5], 200);
    expect(l.after(head, 0, numbers)).toEqual({ at: beforeHead(head, 0, numbers), laid: true });
  });

  it('is one more line of words in the world, of its own id, of the unit of the state the table stands in', () => {
    const words = endingWordsOf(SESSION_ENDED_WORDS, 'escape.away', [1, 2, 3], numbers.letterHeightM);
    expect(words).toEqual({ is: 'words', id: ENDING_WORDS_ID, unit: 'escape', text: SESSION_ENDED_WORDS, at: [1, 2, 3], letterHeightM: numbers.letterHeightM, why: "the walk's end, said in a session" });
    expect(ENDING_WORDS_ID).not.toBe(HINT_WORDS_ID);
    expect(endingWordsOf(null, 'escape.away', [1, 2, 3], 0.1)).toBeNull();
    expect(endingWordsOf(SESSION_ENDED_WORDS, null, [1, 2, 3], 0.1)).toBeNull();
    expect(endingWordsOf(SESSION_ENDED_WORDS, 'escape.away', null, 0.1)).toBeNull();
  });

  it('reads the head and the floor of the rig from a state of the walk as the walk has them', () => {
    const world = makeWorld(readWalkSources(root), gatherSystems());
    const state = makeState(world, config.seed, START_PRESET);
    const got = standingOf(state)!;
    expect(got.head).toEqual({ p: [...state.walker.head.p], q: [...state.walker.head.q] });
    expect(got.floorY).toBe(state.walker.rig.p[1] - (state.walker.sunkM ?? 0));
    expect(got.rig).toEqual({ p: [...state.walker.rig.p], yawDeg: state.walker.rig.yawDeg });
    // Lower by what the walk names under a low roof, as the rig of the picture is.
    expect(standingOf({ walker: { ...state.walker, sunkM: 0.3 } })!.floorY).toBe(state.walker.rig.p[1] - 0.3);
    expect(standingOf(null)).toBeNull();
    expect(standingOf({ walker: {} })).toBeNull();
  });
});

describe('the dark of the start-again in a session', () => {
  /** The red, green and blue of 255 a colour of three or six hex digits names. */
  const ofHex = (hex: string): number[] => (hex.length === 3 ? [...hex].map((d) => d + d) : [hex.slice(0, 2), hex.slice(2, 4), hex.slice(4, 6)]).map((d) => parseInt(d, 16));

  // Changed with the lead's ruling SS-35 of Dec 15, 2026, points 2 and 3: the case held the dark to the rule of
  // `html, body`; the eye of a session covered whole is no surface of the page, and its dark is the session's own.
  it('has the session\'s own dark, the one the set-back\'s sign has: no part of a pixel can be darker, so it is no brighter in any part than the page\'s ground, the colour the rule of html, body in index.html names', () => {
    expect([...AGAIN_DARK_COLOUR]).toEqual([...SESSION_FLASH_COLOUR]);
    const rule = /html,\s*body\s*\{([^}]*)\}/.exec(read('index.html'));
    expect(rule, 'index.html has a rule of html, body').not.toBeNull();
    const colour = /background(?:-color)?\s*:\s*#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\s*[;}]/.exec(`${rule![1]};`);
    expect(colour, 'the rule of html, body names its colour in hex').not.toBeNull();
    const ground = ofHex(colour![1]);
    expect(AGAIN_DARK_COLOUR).toHaveLength(3);
    for (const c of [0, 1, 2]) {
      for (let part = 0; part <= 255; part += 1) expect(AGAIN_DARK_COLOUR[c], `part ${c} of the dark, beside a part of ${part}`).toBeLessThanOrEqual(part);
      expect(AGAIN_DARK_COLOUR[c], `part ${c} of the dark, beside the page's ground`).toBeLessThanOrEqual(ground[c]);
    }
  });

  it('is whole at the start-again and gone after the config\'s length, by even shares; no length, no dark', () => {
    expect(config.engine.headsetAgainDarkSeconds).toBe(0.5);
    const whole = ticksOfSeconds(config.engine.headsetAgainDarkSeconds, hz);
    expect(whole).toBe(hz / 2);
    expect(againDarkStrength(whole, whole)).toBe(1);
    for (let left = whole; left > 0; left -= 1) {
      expect(againDarkStrength(left, whole)).toBe(left / whole);
      expect(againDarkStrength(left - 1, whole)).toBeLessThan(againDarkStrength(left, whole));
    }
    expect(againDarkStrength(0, whole)).toBe(0);
    expect(againDarkStrength(-3, whole)).toBe(0);
    expect(againDarkStrength(5, 0)).toBe(0);
    expect(againDarkStrength(whole + 9, whole)).toBe(1);
    expect(SESSION_PASS_DARK).not.toBe(SESSION_PASS_FLASH);
  });
});

describe('where the page runs it (src/capture/interface.ts, read as text)', () => {
  const page = read('src/capture/interface.ts');

  it('the flat page\'s key handler stands as it stood: the end, the key, the start\'s preset, the run made anew, the words cleared', () => {
    expect(page).toContain(`      window.addEventListener('keydown', (e) => {
        if (!desktopKeyAllowed(e, document) || session !== null) return;
        if (!ending.again(e.code, endedNow())) return;
        preset = START_PRESET;
        startRun(seed, preset);
        o.tell?.(null);
      });`);
    expect(page).toContain(`      clock.onTick(() => {
        const words = ending.after(endedNow());
        if (words !== null) (o.tell ?? note)(words);
      });`);
  });

  it('the session\'s end is asked at the same ticks, of the same end, in a session alone, and starts the walk again as the key does: no load of the page and no end of the session', () => {
    expect(page).toMatch(/const stands = session !== null && endedNow\(\) \? standingOf\(run!\.state\) : null;/);
    expect(page).toMatch(/const told = held\.after\(true, headset\.bothTriggersDown\(\)\);/);
    const again = /if \(told\.again\) \{([\s\S]*?)\n          \}/.exec(page);
    expect(again, 'the rows of the start-again').not.toBeNull();
    expect(again![1]).toContain('preset = START_PRESET;');
    expect(again![1]).toContain('startRun(seed, preset);');
    expect(again![1]).toContain('o.tell?.(null);');
    expect(again![1]).not.toMatch(/location|reload|leave\(|session = null/);
    // The numbers are the config's.
    for (const key of ['headsetAgainHoldSeconds', 'headsetEndingAwayDegrees', 'headsetEndingAwaySeconds', 'headsetAgainDarkSeconds']) expect(page, key).toContain(`config.engine.${key}`);
  });
});

import { clearSessionEnding } from '../../src/capture/ending.ts';

describe('the end belongs to one headset visit', () => {
  it('leaving one tick short breaks the hold even with no flat tick or trigger release', () => {
    const held = new SessionEnding(HOLD);
    const line = new EndingLine({ awayDegrees: DEGREES, awayTicks: AWAY });
    const holding = { words: SESSION_HOLDING_WORDS, again: false };
    expect(HOLD).toBe(120);
    expect(HOLD / hz).toBe(config.engine.headsetAgainHoldSeconds);
    for (let t = 1; t < HOLD; t += 1) expect(held.after(true, true)).toEqual(holding);
    const first = line.after(headAt([0, 1.6, 0], 0), 0, numbers);
    expect(clearSessionEnding(held, line)).toBeNull();
    expect(line.place).toBeNull();

    expect(held.after(true, true)).toEqual(holding);
    const next = headAt([0, 1.6, 0], 30);
    const laid = line.after(next, 0, numbers);
    expect(laid).toEqual({ at: beforeHead(next, 0, numbers), laid: true });
    expect(laid.at).not.toEqual(first.at);
    for (let t = 2; t < HOLD; t += 1) expect(held.after(true, true)).toEqual(holding);
    expect(held.after(true, true)).toEqual({ words: null, again: true });
  });

  it('clearing twice leaves no words or anchor and a released return gives the invitation', () => {
    const held = new SessionEnding(HOLD);
    const line = new EndingLine({ awayDegrees: DEGREES, awayTicks: AWAY });
    expect(held.after(true, true).words).toBe(SESSION_HOLDING_WORDS);
    line.after(headAt([0, 1.6, 0], 0), 0, numbers);
    for (let n = 0; n < 2; n += 1) {
      expect(clearSessionEnding(held, line)).toBeNull();
      expect(line.place).toBeNull();
    }
    expect(held.after(true, false)).toEqual({ words: SESSION_ENDED_WORDS, again: false });
  });

  it('clears on departure before resuming a rest, not just on the next tick', () => {
    const page = read('src/capture/interface.ts');
    expect(page).toMatch(/session = active \? true : null;\s*if \(!active\) return sessionLeft\(\);/);
    expect(page).toMatch(/sessionLeft = \(\) => \{\s*reachCue\?\.clear\(\);\s*liveHands\?\.left\(\);\s*turnLine\.clear\(\);\s*saysNone\(\);\s*sessionEnding = clearSessionEnding\(held, line\);\s*if \(pause\.held/);
    expect(page).toMatch(/if \(stands === null\) \{\s*sessionEnding = clearSessionEnding\(held, line\);\s*return;\s*\}/);
  });
});
