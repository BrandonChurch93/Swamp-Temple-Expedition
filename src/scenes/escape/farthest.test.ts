// The farthest (./system.ts, `owedM` and OWED_BOUND_M; the lead's rulings EC-42 and EC-43 of Dec 15, 2026): the
// escape's water holds for the ground he wins, and ground counts once. While a room's water stands, what his own
// moves give back along the way out is summed as what he owes, never above the bound (0.5 m), and he walks that
// again before the water holds for him. The sum begins anew at none where no water stands, where the room's water
// changes, at a set-back and at rest; the slot holds the number only where it is above none.
// Held here, each from a walker's side, on the world as it is:
//   at a wall: one who pushes at a wall and rocks his head wins no time from the water by his rocking;
//   on open floor: one who goes back and comes again earns the ground he comes again less what he owes, and no more;
//   what must not move: the slow walker who looks about is not set back; one who stands at the stair top's own
//   point and rocks his head is set back when the still one is; a walk that goes back before any water stands
//   leaves no number; the room's water never changes back; no water rises where the boat is carried.
// The walkers, their places and their rocks are this file's own rows, the ones MEASURED for the ruling (Dec 15,
// 2026, by scripts outside the tree: before the rule the rows marked `was` below). The rooms, their presets and the
// way are the escape's own lists (src/walk/escapelists.ts); the seed and the walk's numbers are the config's.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { TickInputs, WorldState } from '../../walk/contract.ts';
import { moveToward } from '../../walk/drive.ts';
import { escapeWayOf, stretchOf } from '../../walk/escapelists.ts';
import { turned } from '../../walk/geometry.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeState, makeWorld, stepState, stillInputs } from '../../walk/state.ts';
import { allActs } from '../../walk/table.ts';
import { systems } from '../systems.ts';
import { alongOf, boarding, risesAt, roomAt, roomsOf, UNIT, wayOut, type EscapeSlot } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, systems);
const cfg = sources.config;
const seed = cfg.seed;
const HZ = cfg.clock.tickHz;
const way = escapeWayOf(world);
const still = stillInputs(world);

/** The bound as the lead ruled it (EC-42, point 4), in metres along the way: this file's own row, held against what the walkers below are seen to owe. */
const BOUND_M = 0.5;
/** A bound of a walker's ticks, and no count of the rule: MEASURED, the latest set-back of this file comes after 5499 ticks. */
const MOST_TICKS = 20000;

const TOP = 'setback.escape.stairTop';
const ALTAR = 'setback.escape.altar';

type P2 = readonly [number, number];
const slotIn = (state: WorldState): EscapeSlot => state.slots[UNIT] as EscapeSlot;
/** What the slot holds as owed: undefined where it holds no number. */
const owedIn = (state: WorldState): number | undefined => (slotIn(state) as EscapeSlot & { owedM?: number }).owedM;
const holdsNumber = (state: WorldState): boolean => Object.hasOwn(slotIn(state), 'owedM');
/** The walk's own word (src/walk/state.ts): the stand after a set-back holds the walker of this state in the tick that comes. */
const heldBy = (state: WorldState): boolean => state.walker.flashTicks > 0 || state.walker.stands !== undefined;
const feetOf = (state: WorldState): P2 => [state.walker.feet[0], state.walker.feet[2]];
const gap = (a: P2, b: P2): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** The inputs of a tick: a push in the world's `dir` at `share` of his speed (none: no push), his head `headM` from its place in the rig, in the world's x and z. */
function inputsOf(state: WorldState, dir: P2 | null, share: number, headM: P2): TickInputs {
  const yaw = state.walker.rig.yawDeg;
  const f = turned(0, -1, yaw);
  const r = turned(1, 0, yaw);
  const move = dir ? { forward: share * (dir[0] * f[0] + dir[1] * f[1]), right: share * (dir[0] * r[0] + dir[1] * r[1]), run: false } : still.move;
  const [hx, hz] = turned(headM[0], headM[1], -yaw);
  return { ...still, move, head: { p: [still.head.p[0] + hx, still.head.p[1], still.head.p[2] + hz], q: still.head.q } };
}

/** A rock of the head along the way (the world's z): `reachM` either way, once in `everyTicks`; with `slowTicks`, a saw: against the way slowly, in `slowTicks`, and along it in the rest. */
interface Rock { reachM: number; everyTicks: number; slowTicks?: number }
const rockAt = (rock: Rock | null, k: number): number => {
  if (!rock) return 0;
  if (rock.slowTicks === undefined) return rock.reachM * Math.sin((2 * Math.PI * k) / rock.everyTicks);
  const u = (k + rock.slowTicks / 2) % rock.everyTicks;
  return u < rock.slowTicks ? rock.reachM - (2 * rock.reachM * u) / rock.slowTicks : -rock.reachM + (2 * rock.reachM * (u - rock.slowTicks)) / (rock.everyTicks - rock.slowTicks);
};

/** A place at a wall: the preset he is made at, how he gets to the wall (to a place, or in a direction until his feet rest for 20 ticks), and the direction he pushes there. */
interface Wall { name: string; preset: string; first: readonly ({ to: P2 } | { dir: P2 })[]; push: P2 }
/** A flat wall: the corner of the pier beside the stair top, pushed at along the way out. */
const PIER: Wall = { name: 'a flat wall, the pier beside the stair top', preset: TOP, first: [{ dir: [Math.SQRT1_2, Math.SQRT1_2] }], push: [0, 1] };
/** The slanted wall of the heart: a push along the way out slides him along it. */
const SLANT: Wall = { name: 'the slanted wall of the heart', preset: ALTAR, first: [{ to: [2.0, -43.2] }], push: [0, 1] };

interface Seen { backs: number[]; stood: number; numbered: number; mostOwedM: number; numberedAfterBack: number }
/**
 * One at a wall, to `backs` set-backs: the ticks from his start to the first and from each to the next (Infinity:
 * not within `most` ticks of the one before), the ticks in which the water did not rise though no stand held him
 * (`stood`), the ticks in which the slot held a number, the most it held, and how often it held one in the state
 * a set-back made. `share` is his push at the wall (0: he stands where the preset puts him and walks nowhere).
 * After a set-back he does it all again, and his rock begins anew at none about the place his head then has.
 */
function atWall(wall: Wall | { name: string; preset: string }, share: number, rock: Rock | null, backs: number, most: readonly number[] = []): Seen {
  let state = makeState(world, seed, wall.preset);
  const seen: Seen = { backs: [], stood: 0, numbered: 0, mostOwedM: 0, numberedAfterBack: 0 };
  let [since, k, phase, rested] = [0, 0, 0, 0];
  let off: P2 = [0, 0];
  const first = 'first' in wall ? wall.first : [];
  while (seen.backs.length < backs) {
    since += 1; k += 1;
    if (since > (most[seen.backs.length] ?? MOST_TICKS)) { seen.backs.push(Infinity); break; }
    const feet = feetOf(state);
    const held = heldBy(state);
    while (phase < first.length) {
      const p = first[phase];
      if ('to' in p ? gap(p.to, feet) < 0.1 : rested >= 20) { phase += 1; rested = 0; } else break;
    }
    let dir: P2 | null = null;
    let part = 1;
    if (phase < first.length) {
      const p = first[phase];
      if ('to' in p) { const m = gap(p.to, feet); dir = [(p.to[0] - feet[0]) / m, (p.to[1] - feet[1]) / m]; } else dir = p.dir;
    } else if (share > 0 && 'push' in wall) { dir = wall.push; part = share; }
    const head: P2 = [off[0], off[1] + rockAt(rock, k)];
    const was = state;
    const step = stepState(world, state, inputsOf(state, dir, part, head));
    state = step.state;
    if (step.events.some((e) => e.kind === 'setBack')) {
      seen.backs.push(since);
      if (holdsNumber(state)) seen.numberedAfterBack += 1;
      [since, k, phase, rested] = [0, 0, 0, 0];
      // His head stays where it was in the room: the rock begins anew about that place.
      const [ox, oz] = turned(head[0], head[1], -was.walker.rig.yawDeg);
      const back = turned(ox, oz, state.walker.rig.yawDeg);
      off = [back[0], back[1]];
      continue;
    }
    if (holdsNumber(state)) { seen.numbered += 1; seen.mostOwedM = Math.max(seen.mostOwedM, owedIn(state) ?? 0); }
    if (!held) {
      rested = gap(feetOf(state), feet) < 1e-9 ? rested + 1 : 0;
      if (!(slotIn(state).surfaceYM > slotIn(was).surfaceYM)) seen.stood += 1;
    }
  }
  return seen;
}
const told = (backs: readonly number[]): string => JSON.stringify(backs.map((n) => (Number.isFinite(n) ? n : 'later')));
/** Where `a` is later than `b`, set-back by set-back, by more than `slack` ticks. */
const later = (a: readonly number[], b: readonly number[], slack = 0): string[] => b.flatMap((n, i) => (i >= a.length ? [`set-back ${i + 1}: not walked to, the one before it came too late`] : a[i] <= n + slack ? [] : [`set-back ${i + 1}: after ${Number.isFinite(a[i]) ? a[i] : `more than ${n + slack}`} ticks, the other after ${n}`]));

describe('at a wall, one who pushes and rocks his head wins no time from the water by his rocking', () => {
  // Each of these was red before the rule: a head that rocked forward read as ground won, tick after tick, on ground he had had before.
  const once = new Map<string, Seen>();
  const base = (wall: Wall | { name: string; preset: string }, share: number, backs: number): Seen => {
    const key = `${wall.name} ${share} ${backs}`;
    if (!once.has(key)) once.set(key, atWall(wall, share, null, backs));
    return once.get(key)!;
  };
  /** The one who stands still in the room: he goes to the wall as the others do and pushes at it no more. */
  const stillAt = (wall: Wall, backs: number): Seen => base(wall, 0, backs);

  // The flat wall, the whole push: his feet do not move at the wall, and he is set back when the one who stands still in the room is. Two set-backs: the rule begins anew at a set-back.
  for (const [name, rock, was] of [
    ['a small rock, 0.06 m once in 60 ticks', { reachM: 0.06, everyTicks: 60 }, '3245 and 6668'],
    ['a small rock, 0.06 m once in 120 ticks', { reachM: 0.06, everyTicks: 120 }, '3252 and 6699'],
    ['a slow rock back and a fast rock forward, 0.12 m back in 108 ticks and forward in 12', { reachM: 0.06, everyTicks: 120, slowTicks: 108 }, '7860 and 15905'],
  ] as const) {
    it(`${PIER.name}, the whole push with ${name}: set back when the still one is (was: after ${was} ticks)`, () => {
      const stands = stillAt(PIER, 2);
      expect(stands.backs.every((n) => Number.isFinite(n) && n > 0)).toBe(true);
      const rocks = atWall(PIER, 1, rock, 2, stands.backs);
      console.log(`farthest: ${PIER.name}, the whole push, ${name}: still ${told(stands.backs)}, rocking ${told(rocks.backs)}, the water stood in ${rocks.stood} ticks, a number in ${rocks.numbered} ticks, the most ${rocks.mostOwedM}`);
      expect(later(rocks.backs, stands.backs)).toEqual([]);
      expect(rocks.backs).toEqual(stands.backs);
      expect(rocks.stood).toBe(0);
      // What he owes is held while his rocking gives ground back, never above the bound, and a set-back leaves none.
      expect(rocks.numbered).toBeGreaterThan(0);
      expect(rocks.mostOwedM).toBeGreaterThan(0);
      expect(rocks.mostOwedM).toBeLessThanOrEqual(BOUND_M);
      expect(rocks.numberedAfterBack).toBe(0);
    });
  }

  // The flat wall, a quarter of the push: his feet come off the wall as his head goes back, and the push takes him to it again. That is held to one tick of the water (the lead's order EC-43, point 4).
  it(`${PIER.name}, a quarter of the push with a small rock, 0.06 m once in 60 ticks: the water stands for him in no more than 1 tick (was: 2990, set back after 3660 and 7504)`, () => {
    const stands = stillAt(PIER, 2);
    const rocks = atWall(PIER, 0.25, { reachM: 0.06, everyTicks: 60 }, 2, stands.backs.map((n) => n + 1));
    console.log(`farthest: ${PIER.name}, a quarter of the push, 0.06 m once in 60 ticks: still ${told(stands.backs)}, rocking ${told(rocks.backs)}, the water stood in ${rocks.stood} ticks`);
    expect(later(rocks.backs, stands.backs, 1)).toEqual([]);
    expect(rocks.stood).toBeLessThanOrEqual(1);
    expect(rocks.backs[0]).toBeGreaterThanOrEqual(stands.backs[0]);
  });

  // The slanted wall: the push alone slides him along it and wins ground. His rocking wins him none beside: he is
  // set back no later than the one who pushes there the same and does not rock, and (the lead's ground for the
  // rule, EC-43, point 2) no sooner than the one who stands still in the room.
  for (const [name, share, was] of [
    ['the whole push', 1, 'the rocking one after 2168 and 4394 ticks, the other after 1403 and 2534'],
    ['a quarter of the push', 0.25, 'the rocking one after 3075 and 3479 ticks, the other after 2391 and 3314'],
  ] as const) {
    it(`${SLANT.name}, ${name} with a small rock, 0.06 m once in 60 ticks: set back no later than the one who pushes there and does not rock (was: ${was})`, () => {
      const pushes = base(SLANT, share, 2);
      const stands = stillAt(SLANT, 1);
      expect(pushes.backs.every((n) => Number.isFinite(n) && n > 0)).toBe(true);
      const rocks = atWall(SLANT, share, { reachM: 0.06, everyTicks: 60 }, 2, pushes.backs);
      console.log(`farthest: ${SLANT.name}, ${name}, 0.06 m once in 60 ticks: still ${told(stands.backs)}, the push alone ${told(pushes.backs)}, rocking ${told(rocks.backs)}`);
      expect(later(rocks.backs, pushes.backs)).toEqual([]);
      expect(rocks.backs).toHaveLength(2);
      expect(rocks.backs[0]).toBeGreaterThanOrEqual(stands.backs[0]);
      expect(pushes.backs[0]).toBeGreaterThanOrEqual(stands.backs[0]);
    });
  }
});

// Open floor, the stair top's room, on the way's own line (x 0): Q is 2.6 m along the way from the room's point, R is 2 m back from Q.
const Q: P2 = [0, -26.0];
const R: P2 = [0, -28.0];
interface Leg { ticks: number; stood: number; inBound: number; owedM: number[] }
/**
 * One who walks from the stair top's point to Q and then goes back to R and comes again to Q: `once`, when the water
 * has come as near his eyes as it gets while he stands at Q (the walk's own number, walk.build.escapeWaterHeldBelowEyesM);
 * or he paces, back and again from his first coming to Q, to his first set-back. Of each coming again: its ticks,
 * the ticks in which the water did not rise, the ticks at whose end he was no more than the bound nearer the way out
 * than where the leg began, and what the slot held as owed at the end of each tick (-1: no number).
 */
function comesAgain(plan: 'once' | 'pace'): { again: Leg[]; back: Leg[]; setBackAfter: number | null; mostOwedM: number } {
  let state = makeState(world, seed, TOP);
  let stage: 'toQ' | 'wait' | 'back' | 'again' = 'toQ';
  const out = { again: [] as Leg[], back: [] as Leg[], setBackAfter: null as number | null, mostOwedM: 0 };
  let leg: Leg = { ticks: 0, stood: 0, inBound: 0, owedM: [] };
  let from = 0;
  const fresh = (): void => { leg = { ticks: 0, stood: 0, inBound: 0, owedM: [] }; from = state.walker.feet[2]; };
  const step = cfg.walk.walkSpeedMps / HZ;
  for (let n = 1; n <= MOST_TICKS; n += 1) {
    const feet = feetOf(state);
    const near = (p: P2): boolean => gap(p, feet) < 0.02;
    if (stage === 'toQ' && near(Q)) { stage = plan === 'pace' ? 'back' : 'wait'; fresh(); }
    if (stage === 'wait' && state.walker.head.p[1] - slotIn(state).surfaceYM <= cfg.walk.build.escapeWaterHeldBelowEyesM + 1e-6) { stage = 'back'; fresh(); }
    if (stage === 'back' && near(R)) { out.back.push(leg); stage = 'again'; fresh(); }
    if (stage === 'again' && near(Q)) { out.again.push(leg); if (plan === 'once') break; stage = 'back'; fresh(); }
    const target = stage === 'toQ' || stage === 'again' ? Q : stage === 'back' ? R : null;
    const m = target ? gap(target, feet) : 0;
    const held = heldBy(state);
    const was = state;
    const stepped = stepState(world, state, inputsOf(state, target ? [(target[0] - feet[0]) / m, (target[1] - feet[1]) / m] : null, Math.min(1, m / step), [0, 0]));
    state = stepped.state;
    if (stepped.events.some((e) => e.kind === 'setBack')) { out.setBackAfter = n; break; }
    out.mostOwedM = Math.max(out.mostOwedM, owedIn(state) ?? 0);
    if (!held && (stage === 'back' || stage === 'again')) {
      leg.ticks += 1;
      if (!(slotIn(state).surfaceYM > slotIn(was).surfaceYM)) leg.stood += 1;
      if (state.walker.feet[2] - from <= BOUND_M + 1e-9) leg.inBound += 1;
      leg.owedM.push(owedIn(state) ?? -1);
    }
  }
  return out;
}

describe('on open floor, one who goes back and comes again earns the ground he comes again less what he owes, and no more', () => {
  it('the one who waits for the water, goes back 2 m and comes again: the water stands for him in 127 of the 169 ticks of his coming again, the ticks after the first 0.5 m (was: in 169 of 169)', () => {
    const seen = comesAgain('once');
    expect(seen.setBackAfter).toBeNull();
    expect(seen.back).toHaveLength(1);
    expect(seen.again).toHaveLength(1);
    const [back] = seen.back;
    const [again] = seen.again;
    console.log(`farthest: goes back 2 m and comes again: back ${back.ticks} ticks, the water stood in ${back.stood}; again ${again.ticks} ticks, the water stood in ${again.stood}, ${again.inBound} ticks within the bound; the most he owed ${seen.mostOwedM} m`);
    // Coming again: no hold of the water in the ticks that walk the bound again, and a hold in every tick after them.
    expect([again.ticks, again.stood]).toEqual([169, 127]);
    expect(again.inBound).toBeGreaterThan(0);
    expect(again.stood).toBe(again.ticks - again.inBound);
    // Going back earns nothing; what it gives back is owed from its first tick, more each tick up to the bound, and no more than the bound.
    expect(back.stood).toBe(0);
    expect(seen.mostOwedM).toBe(BOUND_M);
    expect(back.owedM.every((m, i) => m > 0 && m <= BOUND_M && (i === 0 || m >= back.owedM[i - 1]))).toBe(true);
    // The slot holds the number while he owes, less each tick, and none from the tick it is paid.
    expect(again.owedM.slice(0, again.inBound).every((m, i) => m > 0 && (i === 0 || m < again.owedM[i - 1]))).toBe(true);
    expect(again.owedM.slice(again.inBound).every((m) => m === -1)).toBe(true);
  });

  it('the pacer, back 2 m and again from his first coming to Q until the water sets him back: in each coming again the water stands for him in no more ticks than those after the first 0.5 m (was: in all 169 of a leg)', () => {
    const seen = comesAgain('pace');
    expect(seen.setBackAfter).not.toBeNull();
    expect(seen.again.length).toBeGreaterThan(2);
    console.log(`farthest: the pacer: set back after ${seen.setBackAfter} ticks; his comings again [ticks, the water stood, within the bound] ${JSON.stringify(seen.again.map((l) => [l.ticks, l.stood, l.inBound]))}; going back, the water stood in ${JSON.stringify(seen.back.map((l) => l.stood))}`);
    expect(seen.again.filter((l) => l.stood > l.ticks - l.inBound).map((l) => [l.ticks, l.stood, l.inBound])).toEqual([]);
    expect(seen.back.filter((l) => l.stood > 0)).toEqual([]);
    // And he does earn it: where the water has come to his eyes, every tick of his span after the bound holds it.
    expect(seen.again.some((l) => l.stood > 0 && l.stood === l.ticks - l.inBound)).toBe(true);
    expect(seen.mostOwedM).toBe(BOUND_M);
  });
});

/** The slow walker who looks about: through a room of the way out at `share` of his speed, his head swaying `reachM` along `axis` once in `everyTicks`. The set-backs he meets (he stops at the first) and how his walk ended. */
function through(roomAt0: number, share: number, axis: 'none' | 'fore and aft' | 'sideways', reachM: number, everyTicks: number): { setBacks: number; end: string; ticks: number; leastEyesOverWaterM: number } {
  const room = way.rooms[roomAt0];
  const pts = stretchOf(way.points, room.atM, roomAt0 + 1 < way.rooms.length ? way.rooms[roomAt0 + 1].atM : way.outM);
  let state = makeState(world, seed, room.preset);
  const from = feetOf(state);
  const last = pts[pts.length - 1];
  const len = gap(last, from);
  const fore: P2 = [(last[0] - from[0]) / len, (last[1] - from[1]) / len];
  const along: P2 | null = axis === 'none' ? null : axis === 'fore and aft' ? fore : [-fore[1], fore[0]];
  let n = 0;
  let least = Infinity;
  for (const p of pts) {
    let best = gap(p, feetOf(state));
    let since = 0;
    while (gap(p, feetOf(state)) > 0.1) {
      n += 1;
      const s = reachM * Math.sin((2 * Math.PI * n) / everyTicks);
      const [hx, hz] = along ? turned(along[0] * s, along[1] * s, -state.walker.rig.yawDeg) : [0, 0];
      const held = { ...still, head: { p: [still.head.p[0] + hx, still.head.p[1], still.head.p[2] + hz] as [number, number, number], q: still.head.q } };
      const step = stepState(world, state, { ...held, move: moveToward(world, state, held, [p[0], p[1]], share, false) });
      state = step.state;
      if (step.events.some((e) => e.kind === 'setBack')) return { setBacks: 1, end: 'set back', ticks: n, leastEyesOverWaterM: least };
      least = Math.min(least, state.walker.head.p[1] - slotIn(state).surfaceYM);
      const away = gap(p, feetOf(state));
      if (away < best - 0.01) { best = away; since = 0; } else if ((since += 1) >= 5 * HZ) return { setBacks: 0, end: 'stopped', ticks: n, leastEyesOverWaterM: least };
    }
  }
  return { setBacks: 0, end: 'through', ticks: n, leastEyesOverWaterM: least };
}

describe('what must not move', () => {
  // The slow walker (the lead's ruling EC-42, point 6: "that walker is a child who looks about, and the walk is made for him").
  // Rows, each through each of the four rooms: the period of 60 ticks whole (at his walk and at a quarter of it: no
  // sway; fore and aft and sideways, 0.03 m and 0.06 m); at a quarter, the 0.06 m sways once in 90 and once in 37
  // ticks; and at a quarter, fore and aft 0.15 m once in 120 and once in 240 ticks.
  const rows: (readonly [number, 'none' | 'fore and aft' | 'sideways', number, number])[] = [];
  for (const share of [1, 0.25]) {
    rows.push([share, 'none', 0, 60]);
    for (const axis of ['fore and aft', 'sideways'] as const) for (const reachM of [0.03, 0.06]) rows.push([share, axis, reachM, 60]);
  }
  for (const everyTicks of [90, 37]) for (const axis of ['fore and aft', 'sideways'] as const) rows.push([0.25, axis, 0.06, everyTicks]);
  for (const everyTicks of [120, 240]) rows.push([0.25, 'fore and aft', 0.15, everyTicks]);
  for (const [i, room] of way.rooms.entries()) {
    it(`the slow walker who looks about is not set back on his way through the room of ${room.preset}: ${rows.length} rows`, () => {
      const seen = rows.map(([share, axis, reachM, everyTicks]) => ({ row: `${share === 1 ? 'his walk' : `${share} of his walk`}, ${axis === 'none' ? 'no sway' : `${axis} ${reachM} m once in ${everyTicks} ticks`}`, ...through(i, share, axis, reachM, everyTicks) }));
      const least = seen.reduce((a, b) => (b.leastEyesOverWaterM < a.leastEyesOverWaterM ? b : a));
      console.log(`farthest: the slow walker, ${room.preset}: ${seen.length} rows, set back in ${seen.filter((s) => s.setBacks > 0).length}; his eyes least over the water ${Math.round(least.leastEyesOverWaterM * 1000) / 1000} m (${least.row})`);
      expect(seen.filter((s) => s.setBacks > 0 || s.end !== 'through').map((s) => `${s.row}: ${s.end} after ${s.ticks} ticks`)).toEqual([]);
    });
  }

  // The stair top's own point (./rock-head.test.ts holds "no later"): with a rock that keeps his feet on the top he is set back when the still one is, to the tick.
  it("one who stands at the stair top's own point and rocks his head 0.06 m is set back when the still one is, at the first set-back and at the one after it", () => {
    const top = { name: "the stair top's own point", preset: TOP };
    const stands = atWall(top, 0, null, 2);
    expect(stands.backs.every((n) => Number.isFinite(n) && n > 0)).toBe(true);
    for (const rock of [{ reachM: 0.06, everyTicks: 120 }, { reachM: 0.06, everyTicks: 120, slowTicks: 108 }] as Rock[]) {
      const rocks = atWall(top, 0, rock, 2, stands.backs);
      console.log(`farthest: the stair top's own point, ${JSON.stringify(rock)}: still ${told(stands.backs)}, rocking ${told(rocks.backs)}`);
      expect(rocks.backs).toEqual(stands.backs);
      expect(rocks.numbered).toBe(0);
    }
    // One who never pushes owes nothing: the slot holds no number at any tick, and none after a set-back.
    expect(stands.numbered).toBe(0);
    expect(stands.numberedAfterBack).toBe(0);
    expect(stands.stood).toBe(0);
  });

  // No water stands in the heart before the escape begins (the preset of the heart's own unit). He walks in, against
  // the way out: a walk that goes back before any water stands leaves no number in the slot, so that he owes nothing
  // when the water comes. (The tick the water comes in is not walked here: the acts that bring it are the table's.)
  it('a walk that goes back before any water stands leaves no number in the slot', () => {
    let state = makeState(world, seed, 'heart');
    const line = wayOut(sources);
    const alongOfFeet = (s: WorldState): number => alongOf(line, s.walker.feet);
    const from = alongOfFeet(state);
    let numbered = 0;
    let watered = 0;
    // The way's first point, at the altar: from where the preset puts him, the way out's own line the wrong way.
    const to: P2 = [line[0][0], line[0][2]];
    for (let n = 0; n < 4 * HZ; n += 1) {
      state = stepState(world, state, { ...still, move: moveToward(world, state, still, to, 1, false) }).state;
      if (slotIn(state).water >= 0 || roomAt(world, state.walker.table.at) >= 0) watered += 1;
      if (holdsNumber(state)) numbered += 1;
    }
    console.log(`farthest: the heart before the escape: he went ${Math.round((from - alongOfFeet(state)) * 1000) / 1000} m against the way out in ${4 * HZ} ticks; a water stood in ${watered} ticks, the slot held a number in ${numbered}`);
    expect(watered).toBe(0);
    expect(from - alongOfFeet(state)).toBeGreaterThan(2 * BOUND_M);
    expect(numbered).toBe(0);
  });

  // The beginning anew where the room's water changes is no opening: no act of the table, the walker's or a
  // set-back's, leads from a state of a room's water to a state of the water of a room before it, by any number of acts.
  it("the room's water never changes back: from a state of a room's water no acts lead to a state of the water of a room before it", () => {
    // The walker's acts, and with them every set-back: from each state in which it can get him to the state it puts him back to.
    const acts: { from: string; to: string }[] = [...allActs(world.table), ...world.table.areas.flatMap((area) => (area.setBacks ?? []).flatMap((row) => row.obstacle.map((from) => ({ from, to: row.to }))))];
    const rooms = roomsOf(world);
    expect(rooms.length).toBeGreaterThan(1);
    const faults: string[] = [];
    let reached = 0;
    for (const [i, room] of rooms.entries()) {
      const seenStates = new Set<string>([room.back, ...room.rising]);
      const list = [...seenStates];
      for (let k = 0; k < list.length; k += 1) for (const act of acts) if (act.from === list[k] && !seenStates.has(act.to)) { seenStates.add(act.to); list.push(act.to); }
      reached += list.length;
      for (const state of list) { const at = roomAt(world, state); if (at >= 0 && at < i) faults.push(`from the water of room ${i} (${room.back}) acts lead to ${state}, a state of the water of room ${at}`); }
      // The reading is no empty one: the room after it is reached.
      if (i + 1 < rooms.length) expect(list).toContain(rooms[i + 1].back);
    }
    console.log(`farthest: the room's water never changes back: ${rooms.length} rooms, ${acts.length} acts, ${reached} states reached, ${faults.length} faults`);
    expect(faults).toEqual([]);
  });

  it("no state in which the boat is carried is a state in which a room's water rises", () => {
    const carried = boarding(sources, world.table).carried;
    expect(carried.length).toBeGreaterThan(0);
    const rooms = roomsOf(world);
    const faults = carried.flatMap((state) => rooms.filter((r) => risesAt(r, state)).map((r) => `${state}: the water of ${r.back} rises there`));
    console.log(`farthest: the boat is carried in ${JSON.stringify(carried)}; a room's water rises in ${faults.length} of them`);
    expect(faults).toEqual([]);
    expect(carried.map((state) => roomAt(world, state))).toEqual(carried.map(() => -1));
  });
});
