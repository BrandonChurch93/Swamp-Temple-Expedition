// Where a hand rests when no input moves it (src/capture/hand-rest.ts; the lead's ruling 4): beside, below and
// before the head by three keys of `engine`, each hand on its own side, never at the head. One function gives
// the pose; the desktop's hands come from the same sum.
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { DesktopDevice, type DesktopNumbers } from '../../src/capture/desktop.ts';
import { HAND_REST_PATHS, HAND_RESTING_PATHS, handAtRest, handHeld, handResting, lookOf, turnOf, type HandRestKeys, type HandRestingKeys } from '../../src/capture/hand-rest.ts';
import { MAIN_HAND_SIDE } from '../../src/capture/hand-side.ts';
import type { Pose, Quat, Vec3 } from '../../src/walk/contract.ts';

const ROOT = resolve(__dirname, '..', '..');
const config = readRawConfig(ROOT) as { walk: { eyeHeightM: number }; engine: Record<string, number> };
const engine = config.engine as unknown as HandRestKeys;
const [sideM, downM, nearM] = [config.engine.desktopHandSideM, config.engine.desktopHandDownM, config.engine.desktopHandNearM];
const eye = config.walk.eyeHeightM;
/** +1 where the main hand is the right one, -1 where it is the left: the sign of its side in a frame whose +x is the walker's right. */
const mainSide = MAIN_HAND_SIDE === 'right' ? 1 : -1;

/** A vector turned by a turn: the plain sum, written apart from the code under test. */
function turned(q: Quat, v: Vec3): Vec3 {
  const [x, y, z, w] = q;
  const [tx, ty, tz] = [2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0])];
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
}
const near = (got: Vec3, want: Vec3) => got.forEach((v, i) => expect(v).toBeCloseTo(want[i], 12));

describe('a hand at rest', () => {
  it('the three keys are lengths a hand can rest at, each above nothing, and their paths are the ones a folder lists', () => {
    for (const v of [sideM, downM, nearM]) expect(v).toBeGreaterThan(0);
    expect(HAND_REST_PATHS).toEqual(['desktopHandSideM', 'desktopHandDownM', 'desktopHandNearM'].map((k) => `engine.${k}`));
  });

  it('under a head that looks straight ahead: beside it on its own side, below the eyes, ahead, and turned by nothing', () => {
    const head: Pose = { p: [0, eye, 0], q: [0, 0, 0, 1] };
    expect(handAtRest('main', head, engine)).toEqual({ p: [mainSide * sideM, eye - downM, -nearM], q: [0, 0, 0, 1] });
    expect(handAtRest('other', head, engine)).toEqual({ p: [-mainSide * sideM, eye - downM, -nearM], q: [0, 0, 0, 1] });
  });

  it('is never at the head, and the two hands are never at one place, however the head is turned', () => {
    for (const yaw of [0, 37, -140, 180]) {
      for (const pitch of [0, 35, -60, 89]) {
        const head: Pose = { p: [1.5, 0.95, 49], q: turnOf(yaw, pitch) };
        const [main, other] = [handAtRest('main', head, engine), handAtRest('other', head, engine)];
        const far = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
        // The side lies square to the drop and to the reach: however the head tilts, a hand is at least its side's length off.
        expect(far(main.p, head.p)).toBeGreaterThan(sideM * (1 - 1e-9));
        expect(far(other.p, head.p)).toBeGreaterThan(sideM * (1 - 1e-9));
        expect(far(main.p, other.p)).toBeCloseTo(2 * sideM, 12);
      }
    }
  });

  it('goes with the head: its side lies across the way the head faces, its drop is straight down, its reach lies along the look', () => {
    for (const [yaw, pitch] of [[90, 0], [-30, 0], [0, 40], [120, -25], [-75, 60]]) {
      const head: Pose = { p: [3.1, 0.55, 66], q: turnOf(yaw, pitch) };
      const flat = turnOf(yaw, 0);
      const across = turned(flat, [1, 0, 0]);
      const look = turned(head.q, [0, 0, -1]);
      for (const [hand, sign] of [['main', mainSide], ['other', -mainSide]] as const) {
        const got = handAtRest(hand, head, engine);
        near(got.p, [0, 1, 2].map((i) => head.p[i] + sign * sideM * across[i] + (i === 1 ? -downM : 0) + nearM * look[i]) as Vec3);
        // Turned as the head looks: what is ahead of the hand is what is ahead of the head.
        near(turned(got.q, [0, 0, -1]), look);
      }
    }
  });

  it('reads the look of a turn back from it, and leaves a lean to a side out', () => {
    for (const [yaw, pitch] of [[0, 0], [45, 10], [-170, -80], [91, 33]]) {
      const look = lookOf(turnOf(yaw, pitch));
      expect(look.yawDeg).toBeCloseTo(yaw, 9);
      expect(look.pitchDeg).toBeCloseTo(pitch, 9);
    }
    // A head that looks straight ahead gives the plain zero, of neither sign.
    expect(Object.is(lookOf([0, 0, 0, 1]).yawDeg, 0)).toBe(true);
    expect(Object.is(lookOf([0, 0, 0, 1]).pitchDeg, 0)).toBe(true);
    // A lean about the way ahead changes nothing of where the head looks.
    const lean: Quat = [0, 0, Math.sin(0.3), Math.cos(0.3)];
    expect(lookOf(lean).yawDeg).toBeCloseTo(0, 12);
    expect(lookOf(lean).pitchDeg).toBeCloseTo(0, 12);
  });

  it('is the hold of a device with nothing held out: the same sum', () => {
    const head: Pose = { p: [0, eye, 0], q: turnOf(20, -15) };
    const look = lookOf(head.q);
    for (const hand of ['main', 'other'] as const) {
      expect(handAtRest(hand, head, engine)).toEqual(handHeld(hand, head.p, look.yawDeg, engine, { yawDeg: 0, pitchDeg: look.pitchDeg, reachM: nearM }));
    }
    // And a hand held out farther, or turned, is somewhere else: the rest is the hold with nothing added.
    const rest = handAtRest('main', head, engine);
    expect(handHeld('main', head.p, look.yawDeg, engine, { yawDeg: 0, pitchDeg: look.pitchDeg, reachM: 2 * nearM }).p).not.toEqual(rest.p);
    expect(handHeld('main', head.p, look.yawDeg, engine, { yawDeg: 10, pitchDeg: look.pitchDeg, reachM: nearM }).p).not.toEqual(rest.p);
  });
});

describe('the desktop holds its hands by the same sum', () => {
  const numbers: DesktopNumbers = {
    eyeHeightM: eye,
    mouseDegreesPerPixel: config.engine.desktopMouseDegreesPerPixel,
    pitchLimitDegrees: config.engine.desktopPitchLimitDegrees,
    loweredHeadM: config.engine.desktopLoweredHeadM,
    handSideM: sideM,
    handDownM: downM,
    handNearM: nearM,
    handFarM: config.engine.desktopHandFarM,
    handWheelStepM: config.engine.desktopHandWheelStepM,
  };

  it('before the mouse moves, each hand of the desktop is exactly the hand at rest under the desktop\'s head', () => {
    const still = new DesktopDevice(numbers).take();
    expect(still.hands.main).toEqual(handAtRest('main', still.head, engine));
    expect(still.hands.other).toEqual(handAtRest('other', still.head, engine));
  });

  it('with the head tilted by the mouse, each hand of the desktop is still the hand at rest under that head', () => {
    const d = new DesktopDevice(numbers);
    d.mouseMove(0, -200);
    const tilted = d.take();
    expect(lookOf(tilted.head.q).pitchDeg).not.toBeCloseTo(0, 3);
    for (const hand of ['main', 'other'] as const) {
      const rest = handAtRest(hand, tilted.head, engine);
      near(tilted.hands[hand].p, rest.p);
      tilted.hands[hand].q.forEach((v, i) => expect(v).toBeCloseTo(rest.q[i], 12));
    }
  });

  it('the desktop writes no sum of its own for a hand: it names the three keys once and calls the one file', () => {
    const text = readFileSync(resolve(ROOT, 'src', 'capture', 'desktop.ts'), 'utf8');
    expect(text).toContain("from './hand-rest.ts'");
    expect(text.match(/handHeld\(/g)?.length).toBe(1);
    expect(text).not.toMatch(/Math\.(sin|cos)\(/);
    expect(text.match(/handSideM/g)?.length).toBe(3);
    expect(text.match(/handDownM/g)?.length).toBe(2);
  });
});

// The place of a hand that nothing holds has two keys of its own (the lead's ruling of 10:52 AM MT, Dec 3, 2026):
// they are read where a hand rests and nowhere else, and no reach moves with them.
describe('a hand that nothing holds lies by keys of its own', () => {
  const resting = config.engine as unknown as HandRestingKeys;
  const [restDownM, restNearM] = [config.engine.desktopHandRestDownM, config.engine.desktopHandRestNearM];
  /** The numbers the page gives its desktop (src/capture/interface.ts), with the two of the rest; `more` changes some on a copy. */
  const withRest = (more: Partial<DesktopNumbers> = {}): DesktopNumbers => ({
    eyeHeightM: eye,
    mouseDegreesPerPixel: config.engine.desktopMouseDegreesPerPixel,
    pitchLimitDegrees: config.engine.desktopPitchLimitDegrees,
    loweredHeadM: config.engine.desktopLoweredHeadM,
    handSideM: sideM,
    handDownM: downM,
    handNearM: nearM,
    handFarM: config.engine.desktopHandFarM,
    handWheelStepM: config.engine.desktopHandWheelStepM,
    handRestDownM: restDownM,
    handRestNearM: restNearM,
    ...more,
  });
  /** What a person does at a desktop, tick by tick: each hand aimed, reached out and drawn in, the head tilted between. Kept: at every tick, the pose of each hand that was aimed or reached by then. */
  const reaches = (numbers: DesktopNumbers) => {
    const d = new DesktopDevice(numbers);
    const seen: Partial<Record<'main' | 'other', Pose>>[] = [];
    const reached: ('main' | 'other')[] = [];
    const tick = () => {
      const hands = d.take().hands;
      seen.push(Object.fromEntries(reached.map((hand) => [hand, hands[hand]])));
    };
    for (const [code, hand, turns] of [['KeyE', 'main', -1], ['KeyQ', 'other', -1]] as const) {
      d.key(code, true);
      d.mouseMove(31, -17);
      reached.push(hand);
      tick();
      for (let notch = 0; notch < 4; notch += 1) {
        d.wheel(turns);
        tick();
      }
      d.key(code, false);
      d.mouseMove(-12, 40);
      tick();
      d.wheel(-turns);
      tick();
    }
    return seen;
  };

  it('the two keys are lengths, and their paths are the engine\'s', () => {
    for (const v of [restDownM, restNearM]) expect(v).toBeGreaterThan(0);
    expect(HAND_RESTING_PATHS).toEqual(['desktopHandSideM', 'desktopHandRestDownM', 'desktopHandRestNearM'].map((k) => `engine.${k}`));
  });

  it('under a head that looks straight ahead it lies beside the head, below the eyes and ahead by the two keys, turned by nothing', () => {
    const head: Pose = { p: [0, eye, 0], q: [0, 0, 0, 1] };
    expect(handResting('main', head, resting)).toEqual({ p: [mainSide * sideM, eye - restDownM, -restNearM], q: [0, 0, 0, 1] });
    expect(handResting('other', head, resting)).toEqual({ p: [-mainSide * sideM, eye - restDownM, -restNearM], q: [0, 0, 0, 1] });
  });

  it('a desktop\'s hand that the mouse and the wheel have not moved lies there, under a tilted head too, and again after the key that rests the hands', () => {
    const d = new DesktopDevice(withRest());
    const still = d.take();
    for (const hand of ['main', 'other'] as const) expect(still.hands[hand]).toEqual(handResting(hand, still.head, resting));
    d.mouseMove(0, -200);
    const tilted = d.take();
    for (const hand of ['main', 'other'] as const) {
      const rest = handResting(hand, tilted.head, resting);
      near(tilted.hands[hand].p, rest.p);
      tilted.hands[hand].q.forEach((v, i) => expect(v).toBeCloseTo(rest.q[i], 12));
    }
    // One hand is reached: it leaves the rest, and the other stays in it.
    d.key('KeyE', true);
    d.wheel(-1);
    d.key('KeyE', false);
    const reached = d.take();
    const moved = (['main', 'other'] as const).filter((hand) => Math.hypot(...reached.hands[hand].p.map((v, i) => v - handResting(hand, reached.head, resting).p[i])) > 1e-9);
    expect(moved).toHaveLength(1);
    d.key('KeyR', true);
    d.key('KeyR', false);
    const back = d.take();
    for (const hand of ['main', 'other'] as const) near(back.hands[hand].p, handResting(hand, back.head, resting).p);
  });

  it('no reach moves with a key of the rest: on copies where each key of the rest is another number, every aimed and reached hand stands where it stood', () => {
    const as = reaches(withRest());
    expect(as.length).toBeGreaterThan(10);
    // The script does reach: its hands leave the rest, and no two ticks of a hand's reach are the same place.
    expect(new Set(as.map((hands) => hands.main?.p.join())).size).toBeGreaterThan(5);
    expect(new Set(as.map((hands) => hands.other?.p.join())).size).toBeGreaterThan(5);
    for (const more of [{ handRestDownM: restDownM * 2 }, { handRestNearM: restNearM * 2 }, { handRestDownM: restDownM / 3, handRestNearM: restNearM / 3 }, { handRestDownM: undefined, handRestNearM: undefined }]) {
      expect(reaches(withRest(more)), JSON.stringify(more)).toEqual(as);
    }
    // And the copy does differ where a hand rests, so the copies are not the same device by another name.
    expect(new DesktopDevice(withRest({ handRestDownM: restDownM * 2 })).take().hands.main.p).not.toEqual(new DesktopDevice(withRest()).take().hands.main.p);
    // The sums of a reach and of the walk's and the performer's rest read no key of the rest: with the two keys another number, they give the same poses.
    const other = { ...config.engine, desktopHandRestDownM: restDownM * 2, desktopHandRestNearM: restNearM * 2 } as unknown as HandRestKeys;
    const head: Pose = { p: [0.3, eye, -1.2], q: turnOf(25, -10) };
    for (const hand of ['main', 'other'] as const) {
      expect(handAtRest(hand, head, other)).toEqual(handAtRest(hand, head, engine));
      expect(handHeld(hand, head.p, 25, other, { yawDeg: 7, pitchDeg: -4, reachM: nearM + 0.1 })).toEqual(handHeld(hand, head.p, 25, engine, { yawDeg: 7, pitchDeg: -4, reachM: nearM + 0.1 }));
    }
  });

  it('only the engine\'s own code names the two keys: no other folder of src/ reads them, so nothing of the walk, the hands or the performer moves with them', () => {
    const names = HAND_RESTING_PATHS.map((path) => path.split('.')[1]).filter((key) => !HAND_REST_PATHS.includes(`engine.${key}`));
    expect(names).toHaveLength(2);
    const readers = new Set<string>();
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const path = resolve(dir, entry.name);
        if (entry.isDirectory()) walk(path);
        else if (/\.(ts|mjs|js|json)$/.test(entry.name) && names.some((key) => readFileSync(path, 'utf8').includes(key))) readers.add(path.slice(ROOT.length + 1).split(/[\\/]/).slice(0, 2).join('/'));
      }
    };
    walk(resolve(ROOT, 'src'));
    expect([...readers].sort()).toEqual(['src/capture', 'src/core']);
    // In the one file of the sums, the two keys are read by `handResting` alone.
    const text = readFileSync(resolve(ROOT, 'src', 'capture', 'hand-rest.ts'), 'utf8');
    const reads = text.split('\n').filter((line) => /engine\.desktopHandRest(Down|Near)M/.test(line) && !/^\s*(\/\/|\*|\/\*)/.test(line) && !line.includes('HAND_RESTING_PATHS'));
    expect(reads).toHaveLength(1);
    expect(text.slice(text.indexOf('export function handResting')).includes(reads[0])).toBe(true);
  });
});
