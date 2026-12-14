// How one sound is heard from the walker's head (src/sound/mixing.ts): the distance, the direction, the room, the
// muffle, the shift by seed, and the force. Every number here is the test's own, handed in; the file under test
// holds none. Nothing is played and no file of a sound is read.
import { describe, expect, it } from 'vitest';
import { Stream } from '../../src/core/random.ts';
import type { Pose, Vec3 } from '../../src/walk/contract.ts';
import { bedDb, dbOf, distanceDb, forceOf, gainOf, heardFrom, heardPlay, muffleHz, roomOf, sidesOf, variationOf } from '../../src/sound/mixing.ts';

const HEAD: Pose = { p: [0, 1.6, 0], q: [0, 0, 0, 1] };
// A head turned a quarter to its left about +y (a heading of 90: it faces -x).
const LEFT: Pose = { p: [0, 1.6, 0], q: [0, Math.SQRT1_2, 0, Math.SQRT1_2] };
const DIST = { nearM: 2, rolloff: 1, farM: 50 };

describe('the level in dB', () => {
  it('a factor and its dB are each other\'s way back, and silence is minus infinity', () => {
    expect(gainOf(0)).toBe(1);
    expect(gainOf(-20)).toBeCloseTo(0.1, 12);
    expect(dbOf(gainOf(-7.5))).toBeCloseTo(-7.5, 10);
    expect(dbOf(0)).toBe(Number.NEGATIVE_INFINITY);
  });
});

describe('where a place is heard from a head', () => {
  it('a head that looks ahead hears a place to its right on the right, one ahead ahead, one above above', () => {
    expect(heardFrom(HEAD, [3, 1.6, 0])).toEqual({ distanceM: 3, right: 1, up: 0, ahead: 0 });
    const ahead = heardFrom(HEAD, [0, 1.6, -4]);
    expect([ahead.distanceM, ahead.right, ahead.up, ahead.ahead]).toEqual([4, 0, 0, 1]);
    const above = heardFrom(HEAD, [0, 3.6, 0]);
    expect([above.distanceM, above.up]).toEqual([2, 1]);
    expect(heardFrom(HEAD, HEAD.p)).toEqual({ distanceM: 0, right: 0, up: 0, ahead: 0 });
  });

  it('a head turned to its left hears what lay ahead on its right, and what lay to its left ahead', () => {
    const wasAhead = heardFrom(LEFT, [0, 1.6, -4]);
    expect(wasAhead.right).toBeCloseTo(1, 12);
    expect(wasAhead.ahead).toBeCloseTo(0, 12);
    const wasLeft = heardFrom(LEFT, [-4, 1.6, 0]);
    expect(wasLeft.ahead).toBeCloseTo(1, 12);
    expect(wasLeft.right).toBeCloseTo(0, 12);
  });

  it('the way is of length 1 for any turn, a turn that is not of length 1 too, and a turn of length 0 is refused', () => {
    const turns: Pose['q'][] = [[0.1, 0.7, -0.2, 0.6], [0, 2, 0, 2], [0.5, 0.5, 0.5, 0.5]];
    const places: Vec3[] = [[1, 2, 3], [-5, 0, 2], [0.1, 1.6, -0.1]];
    for (const q of turns) for (const p of places) {
      const h = heardFrom({ p: HEAD.p, q }, p);
      expect(Math.hypot(h.right, h.up, h.ahead)).toBeCloseTo(1, 12);
      expect(h.distanceM).toBeCloseTo(Math.hypot(p[0], p[1] - 1.6, p[2]), 12);
    }
    expect(heardFrom({ p: HEAD.p, q: [0, 2, 0, 2] }, [0, 1.6, -4]).right).toBeCloseTo(1, 12);
    expect(() => heardFrom({ p: HEAD.p, q: [0, 0, 0, 0] }, [1, 1, 1])).toThrow(/no turn/);
  });
});

describe('the distance', () => {
  it('at the near distance or nearer a sound plays at its own level, and with a rolloff of 1 each doubling takes 6 dB', () => {
    expect(distanceDb(0, DIST)).toBe(0);
    expect(distanceDb(2, DIST)).toBe(0);
    expect(distanceDb(4, DIST)).toBeCloseTo(-6.0206, 4);
    expect(distanceDb(8, DIST)).toBeCloseTo(-12.0412, 4);
    expect(distanceDb(16, DIST)! - distanceDb(8, DIST)!).toBeCloseTo(-6.0206, 4);
  });

  it('it only falls with the distance, past the far distance it is not played, and a rolloff of 0 takes nothing', () => {
    let last = 0;
    for (let d = 0; d <= 50; d += 0.5) { const db = distanceDb(d, DIST)!; expect(db).toBeLessThanOrEqual(last); last = db; }
    expect(distanceDb(50, DIST)).not.toBeNull();
    expect(distanceDb(50.001, DIST)).toBeNull();
    expect(distanceDb(30, { ...DIST, rolloff: 0 })).toBe(0);
  });

  it('moves with the numbers handed in and holds none of its own: a missing number and a wrong one are refused', () => {
    expect(distanceDb(8, { nearM: 4, rolloff: 1, farM: 50 })).toBeCloseTo(-6.0206, 4);
    expect(distanceDb(8, { nearM: 2, rolloff: 2, farM: 50 })).toBeCloseTo(dbOf(2 / 14), 10);
    expect(distanceDb(8, { nearM: 2, rolloff: 1, farM: 7 })).toBeNull();
    for (const name of ['nearM', 'rolloff', 'farM'] as const) expect(() => distanceDb(3, { ...DIST, [name]: undefined as unknown as number })).toThrow(new RegExp(name));
    expect(() => distanceDb(3, { nearM: 0, rolloff: 1, farM: 5 })).toThrow(/nearM is over 0/);
    expect(() => distanceDb(3, { nearM: 6, rolloff: 1, farM: 5 })).toThrow(/farM is nearM or more/);
    expect(() => distanceDb(-1, DIST)).toThrow(/no distance/);
    expect(() => distanceDb(Number.NaN, DIST)).toThrow(/no distance/);
  });
});

describe('the two sides', () => {
  it('the shares squared sum to 1 everywhere; the middle is even; the ends are whole', () => {
    for (let r = -1; r <= 1; r += 0.05) { const s = sidesOf(r); expect(s.left ** 2 + s.right ** 2).toBeCloseTo(1, 12); }
    expect(sidesOf(0).left).toBeCloseTo(Math.SQRT1_2, 12);
    expect(sidesOf(0).right).toBeCloseTo(Math.SQRT1_2, 12);
    expect(sidesOf(1).left).toBeCloseTo(0, 12);
    expect(sidesOf(1).right).toBe(1);
    expect(sidesOf(-1)).toEqual({ left: 1, right: 0 });
    expect(sidesOf(5)).toEqual(sidesOf(1));
    expect(() => sidesOf(Number.NaN)).toThrow(/no side/);
  });
});

describe('the room', () => {
  const SIZE = { widthM: 4, lengthM: 5, heightM: 3 };
  const NUMBERS = { speedOfSoundMs: 340, sabine: 0.16 };

  it('rings by the rule handed in: the number, times the volume, over the area that keeps the sound', () => {
    const room = roomOf(SIZE, { floor: 0.1, walls: 0.1, top: 0.1 }, NUMBERS);
    expect(room.volumeM3).toBe(60);
    expect(room.areaM2).toBe(94);
    expect(room.keepsM2).toBeCloseTo(9.4, 12);
    expect(room.ringSeconds).toBeCloseTo((0.16 * 60) / 9.4, 12);
    expect(room.firstEchoSeconds).toBeCloseTo((4 * 60) / 94 / 340, 12);
  });

  it('a larger room of the same faces rings longer, faces that keep more ring shorter, and an open top counts as a face that keeps all', () => {
    const faces = { floor: 0.05, walls: 0.05, top: 0.05 };
    const small = roomOf(SIZE, faces, NUMBERS);
    const large = roomOf({ widthM: 8, lengthM: 10, heightM: 6 }, faces, NUMBERS);
    expect(large.ringSeconds).toBeCloseTo(2 * small.ringSeconds, 10);
    expect(roomOf(SIZE, { floor: 0.2, walls: 0.2, top: 0.2 }, NUMBERS).ringSeconds).toBeCloseTo(small.ringSeconds / 4, 10);
    const open = roomOf(SIZE, { ...faces, top: 1 }, NUMBERS);
    expect(open.keepsM2).toBeCloseTo(20 * 0.05 + 54 * 0.05 + 20, 10);
    expect(open.ringSeconds).toBeLessThan(small.ringSeconds);
  });

  it('holds no number of its own: the ring moves with each number, and a missing or wrong one is refused', () => {
    const faces = { floor: 0.1, walls: 0.1, top: 0.1 };
    expect(roomOf(SIZE, faces, { speedOfSoundMs: 340, sabine: 0.32 }).ringSeconds).toBeCloseTo(2 * roomOf(SIZE, faces, NUMBERS).ringSeconds, 10);
    expect(roomOf(SIZE, faces, { speedOfSoundMs: 170, sabine: 0.16 }).firstEchoSeconds).toBeCloseTo(2 * roomOf(SIZE, faces, NUMBERS).firstEchoSeconds, 10);
    expect(() => roomOf(SIZE, faces, { speedOfSoundMs: 340 } as never)).toThrow(/sabine/);
    expect(() => roomOf({ widthM: 4, lengthM: 5 } as never, faces, NUMBERS)).toThrow(/heightM/);
    expect(() => roomOf(SIZE, { floor: 0.1, walls: 0.1 } as never, NUMBERS)).toThrow(/top/);
    expect(() => roomOf(SIZE, { floor: 0, walls: 0, top: 0 }, NUMBERS)).toThrow(/rings for ever/);
    expect(() => roomOf(SIZE, { floor: 1.2, walls: 0, top: 0 }, NUMBERS)).toThrow(/from 0 to 1/);
    expect(() => roomOf({ ...SIZE, heightM: 0 }, faces, NUMBERS)).toThrow(/over 0/);
  });
});

describe('the muffle', () => {
  const HZ = { shutDoorHz: 900, underWaterHz: 500 };
  it('nothing muffles an open sound; a shut door and the water each bring their own number, and both bring the lower', () => {
    expect(muffleHz({ behindShutDoor: false, headUnderWater: false, sourceAboveSurface: true }, HZ)).toBeNull();
    expect(muffleHz({ behindShutDoor: true, headUnderWater: false, sourceAboveSurface: true }, HZ)).toBe(900);
    expect(muffleHz({ behindShutDoor: false, headUnderWater: true, sourceAboveSurface: true }, HZ)).toBe(500);
    expect(muffleHz({ behindShutDoor: true, headUnderWater: true, sourceAboveSurface: true }, HZ)).toBe(500);
    expect(muffleHz({ behindShutDoor: true, headUnderWater: true, sourceAboveSurface: true }, { shutDoorHz: 300, underWaterHz: 500 })).toBe(300);
    // With the head under, a sound that is itself under the surface is not muffled by the water.
    expect(muffleHz({ behindShutDoor: false, headUnderWater: true, sourceAboveSurface: false }, HZ)).toBeNull();
    expect(() => muffleHz({ behindShutDoor: true, headUnderWater: false, sourceAboveSurface: true }, { shutDoorHz: 900 } as never)).toThrow(/underWaterHz/);
  });
});

describe('the shift of each play, by seed', () => {
  const MOST = { pitchCents: 80, levelDb: 3 };
  it('stays inside the most handed in, is the same for the same seed and stream, and differs from play to play', () => {
    const a = new Stream(7, 'sound/test');
    const b = new Stream(7, 'sound/test');
    const seen = new Set<string>();
    for (let i = 0; i < 400; i += 1) {
      const v = variationOf(a, MOST);
      expect(v).toEqual(variationOf(b, MOST));
      expect(Math.abs(v.pitchCents)).toBeLessThanOrEqual(80);
      expect(Math.abs(v.levelDb)).toBeLessThanOrEqual(3);
      expect(v.rate).toBeCloseTo(2 ** (v.pitchCents / 1200), 12);
      seen.add(`${v.pitchCents}/${v.levelDb}`);
    }
    expect(seen.size).toBe(400);
    expect(variationOf(new Stream(8, 'sound/test'), MOST)).not.toEqual(variationOf(new Stream(7, 'sound/test'), MOST));
  });

  it('reaches both ways and near the most, draws two numbers a play, and with a most of 0 shifts nothing', () => {
    const s = new Stream(11, 'sound/reach');
    let low = 0; let high = 0;
    for (let i = 0; i < 2000; i += 1) { const v = variationOf(s, MOST); low = Math.min(low, v.pitchCents); high = Math.max(high, v.pitchCents); }
    expect(low).toBeLessThan(-70);
    expect(high).toBeGreaterThan(70);
    const one = new Stream(3, 'sound/draws');
    const other = new Stream(3, 'sound/draws');
    variationOf(one, MOST);
    other.next(); other.next();
    expect(one.next()).toBe(other.next());
    const v0 = variationOf(new Stream(3, 'sound/none'), { pitchCents: 0, levelDb: 0 });
    expect([Math.abs(v0.pitchCents), v0.rate, Math.abs(v0.levelDb)]).toEqual([0, 1, 0]);
    expect(() => variationOf(new Stream(3, 'x'), { pitchCents: 80 } as never)).toThrow(/levelDb/);
    expect(() => variationOf(new Stream(3, 'x'), { pitchCents: -1, levelDb: 1 })).toThrow(/0 or more/);
  });
});

describe('the force: speed chooses the file and its level', () => {
  const FORCE = { quietSpeedMs: 1, fullSpeedMs: 5, quietDb: 10 };
  it('at or under the quiet speed the softest file at the quietest level; at or over the full speed the hardest at its own level', () => {
    expect(forceOf(0, 3, FORCE)).toEqual({ share: 0, levelDb: -10, file: 0 });
    expect(forceOf(1, 3, FORCE)).toEqual({ share: 0, levelDb: -10, file: 0 });
    expect(forceOf(5, 3, FORCE)).toEqual({ share: 1, levelDb: -0, file: 2 });
    expect(forceOf(50, 3, FORCE).file).toBe(2);
    expect(forceOf(3, 3, FORCE)).toEqual({ share: 0.5, levelDb: -5, file: 1 });
  });

  it('the level never falls and the file never steps back as the speed grows; every file is reached; one file is always that file', () => {
    let last = forceOf(0, 4, FORCE);
    const files = new Set<number>();
    for (let v = 0; v <= 6; v += 0.01) {
      const f = forceOf(v, 4, FORCE);
      expect(f.levelDb).toBeGreaterThanOrEqual(last.levelDb);
      expect(f.file).toBeGreaterThanOrEqual(last.file);
      files.add(f.file);
      last = f;
    }
    expect([...files]).toEqual([0, 1, 2, 3]);
    for (const v of [0, 2, 9]) expect(forceOf(v, 1, FORCE).file).toBe(0);
  });

  it('holds no number of its own, and refuses a missing one, a wrong one, and what is no speed or no count', () => {
    expect(forceOf(3, 3, { quietSpeedMs: 1, fullSpeedMs: 5, quietDb: 20 }).levelDb).toBe(-10);
    expect(forceOf(3, 3, { quietSpeedMs: 3, fullSpeedMs: 5, quietDb: 10 }).share).toBe(0);
    for (const name of ['quietSpeedMs', 'fullSpeedMs', 'quietDb'] as const) expect(() => forceOf(3, 3, { ...FORCE, [name]: undefined as unknown as number })).toThrow(new RegExp(name));
    expect(() => forceOf(3, 3, { quietSpeedMs: 5, fullSpeedMs: 5, quietDb: 10 })).toThrow(/over quietSpeedMs/);
    expect(() => forceOf(-1, 3, FORCE)).toThrow(/no speed/);
    expect(() => forceOf(3, 0, FORCE)).toThrow(/no count/);
    expect(() => forceOf(3, 1.5, FORCE)).toThrow(/no count/);
  });
});

describe('a bed under a near event, and one play as it is heard', () => {
  it('a bed sits the number handed in under a near event', () => {
    expect(bedDb(0, { bedsBelowEventsDb: 18 })).toBe(-18);
    expect(bedDb(-4, { bedsBelowEventsDb: 6 })).toBe(-10);
    expect(() => bedDb(0, {} as never)).toThrow(/bedsBelowEventsDb/);
  });

  it('one play: the distance\'s level with the play\'s own shifts added, its sides, its muffle; past the far distance it is not played', () => {
    const numbers = { distance: DIST, muffle: { shutDoorHz: 900, underWaterHz: 500 } };
    const open = { behindShutDoor: false, headUnderWater: false, sourceAboveSurface: true };
    const play = heardPlay(HEAD, [4, 1.6, 0], [-5, 1.5], open, numbers);
    expect(play.distanceM).toBe(4);
    expect(play.levelDb).toBeCloseTo(-6.0206 - 5 + 1.5, 4);
    expect(play.left).toBeCloseTo(0, 12);
    expect(play.rightSide).toBe(1);
    expect(play.muffleHz).toBeNull();
    const far = heardPlay(HEAD, [0, 1.6, -60], [0], { ...open, behindShutDoor: true }, numbers);
    expect(far.levelDb).toBeNull();
    expect(far.muffleHz).toBe(900);
    expect(() => heardPlay(HEAD, [4, 1.6, 0], [Number.NaN], open, numbers)).toThrow(/no number/);
  });
});
