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
// THE VARIANT (the lead's ruling EC-45 of Dec 15, 2026), the last five cases of this file: the sum takes, in every
// tick, his feet less the move of his head in the rig, and the water is handed nothing in a tick with no push. Held:
// the lean walker at the pier (he lets go, leans back, pushes, lets go and leans forward into the wall) wins no time;
// a set-back leaves no number; a wall behind him that takes his lean hands the water nothing; the boat's deck is no
// place of the sum; and the slow walker who lets go of the stick and sways is set back when he was before it.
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
import { areaOf, slotAt } from '../logrun/blockout.ts';
import { boatOf, lengthOf, mechanism, pointAlong } from './system.ts';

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
  // The slow walker at a thirty-second of his walk, his head rocked fore and aft 0.06 m once in 60 ticks (the lead's
  // VD-55, point 6, and VD-56, point 4): a case a room. He is the list's own walker: he goes by the points of the
  // walk's own list, and these cases say nothing of a walker who takes a corner of the way's line wide.
  for (const [i, room] of way.rooms.entries()) {
    it(`the list's own slow walker at a thirty-second of his walk, his head rocked fore and aft 0.06 m once in 60 ticks, is not set back on his way through the room of ${room.preset}`, () => {
      const seen = through(i, 1 / 32, 'fore and aft', 0.06, 60);
      expect({ setBacks: seen.setBacks, end: seen.end }).toEqual({ setBacks: 0, end: 'through' });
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

// THE VARIANT (the lead's ruling EC-45 of Dec 15, 2026, point 3: "the sum takes, in every tick, his feet less the
// move of his head in the rig; the water is handed nothing in a tick with no push, as today"). Before it the sum
// took a tick with no push as no move, so one who let go, leaned his head forward into a wall and pushed again
// had each push counted as ground won. The cases below are the lead's rows (a) to (e) of EC-45, point 5.

/** The lean's metres a tick: this file's own row. */
const LEAN_M_A_TICK = 0.01;
type LeanStage = 'way' | 'back' | 'push' | 'fore';
interface Leans { backs: number[]; held: Record<LeanStage, number>; mostHeldInARound: number; rounds: number; owedBeforeBack: number[]; numberedAfterBack: number; numberedInStand: number; standTicks: number }
/**
 * The lean walker at the pier beside the stair top, to two set-backs: he goes to the wall as the others do; there he
 * lets go and leans his head `leanM` back, pushes at `share` with his head still until his feet have rested 2 ticks,
 * lets go and leans his head forward again (the wall takes it), and so on, round after round. The ticks to each
 * set-back; the ticks in which the water did not rise though no stand held him, by what he did in them, and the
 * most of them in one round; what the slot held as owed in the state before each set-back; how often the slot held
 * a number in the state a set-back made, and in how many of the ticks of the stand after it.
 */
function leans(leanM: number, share: number, most: readonly number[]): Leans {
  let state = makeState(world, seed, TOP);
  const seen: Leans = { backs: [], held: { way: 0, back: 0, push: 0, fore: 0 }, mostHeldInARound: 0, rounds: 0, owedBeforeBack: [], numberedAfterBack: 0, numberedInStand: 0, standTicks: 0 };
  let [since, rested, at, stillFor, heldInRound] = [0, 0, 0, 0, 0];
  let reached = false;
  let stage: 'back' | 'push' | 'fore' = 'back';
  let off: P2 = [0, 0];
  while (seen.backs.length < 2) {
    since += 1;
    if (since > (most[seen.backs.length] ?? MOST_TICKS)) { seen.backs.push(Infinity); break; }
    const feet = feetOf(state);
    const held = heldBy(state);
    let dir: P2 | null = null;
    let part = 1;
    let now: LeanStage = 'way';
    if (!reached) { if (rested >= 20) { reached = true; stage = 'back'; at = 0; } else dir = [Math.SQRT1_2, Math.SQRT1_2]; }
    if (reached && leanM > 0 && !held) {
      now = stage;
      if (stage === 'back') at = Math.max(-leanM, at - LEAN_M_A_TICK);
      else if (stage === 'push') { dir = PIER.push; part = share; }
      else at = Math.min(0, at + LEAN_M_A_TICK);
    }
    const head: P2 = [off[0], off[1] + at];
    const was = state;
    const step = stepState(world, state, inputsOf(state, dir, part, head));
    state = step.state;
    const moved = gap(feetOf(state), feet);
    if (step.events.some((e) => e.kind === 'setBack')) {
      seen.backs.push(since);
      seen.owedBeforeBack.push(owedIn(was) ?? 0);
      if (holdsNumber(state)) seen.numberedAfterBack += 1;
      [since, rested, at, heldInRound] = [0, 0, 0, 0];
      reached = false;
      stage = 'back';
      const [ox, oz] = turned(head[0], head[1], -was.walker.rig.yawDeg);
      const back = turned(ox, oz, state.walker.rig.yawDeg);
      off = [back[0], back[1]];
      continue;
    }
    if (held) { seen.standTicks += 1; if (holdsNumber(state)) seen.numberedInStand += 1; continue; }
    if (!reached) rested = moved < 1e-9 ? rested + 1 : 0;
    if (!(slotIn(state).surfaceYM > slotIn(was).surfaceYM)) { seen.held[now] += 1; heldInRound += 1; seen.mostHeldInARound = Math.max(seen.mostHeldInARound, heldInRound); }
    if (reached && leanM > 0) {
      if (stage === 'back' && at <= -leanM + 1e-12) { stage = 'push'; stillFor = 0; }
      else if (stage === 'push') { stillFor = moved < 1e-9 ? stillFor + 1 : 0; if (stillFor >= 2) stage = 'fore'; }
      else if (stage === 'fore' && at >= -1e-12) { stage = 'back'; seen.rounds += 1; heldInRound = 0; }
    }
  }
  return seen;
}

/** The few ticks (the lead's order EC-45, point 5a): the most ticks in which the water may stand for a lean walker in a whole walk to two set-backs, and the most by which either set-back may come later than the still one's. MEASURED under the variant: 2, 0, 5 and 4 ticks in the four rows below, each one tick of a push in which the last of what he owes is paid and the last place of the number is left over as ground won (the walk's waterNext holds the water on any gain above none); before the variant 740, 2884, 620 and 2583. 8 is those 5 and 3 ticks of room, and no count of the rule. */
const FEW_TICKS = 8;
const leanRows = [
  ['leans 0.3 m and pushes whole', 0.3, 1, '2930 and 5984, the water stood in 740 ticks'],
  ['leans 0.3 m and pushes at a quarter', 0.3, 0.25, '3628 and 7430, the water stood in 2884 ticks'],
  ['leans 0.06 m and pushes whole', 0.06, 1, '2880 and 5914, the water stood in 620 ticks'],
  ['leans 0.06 m and pushes at a quarter', 0.06, 0.25, '3539 and 7218, the water stood in 2583 ticks'],
] as const;

describe('the variant: one who lets go, leans and pushes again wins no time from the water', () => {
  const walks = new Map<string, { stands: Seen; leaner: Leans }>();
  const walked = (name: string, leanM: number, share: number): { stands: Seen; leaner: Leans } => {
    if (!walks.has(name)) {
      const stands = atWall(PIER, 0, null, 2);
      walks.set(name, { stands, leaner: leans(leanM, share, stands.backs.map((n) => n + FEW_TICKS)) });
    }
    return walks.get(name)!;
  };

  // (a) The four lean walkers at the pier beside the stair top. Each was red before the variant: every push after a lean forward into the wall read as ground won.
  for (const [name, leanM, share, was] of leanRows) {
    it(`${PIER.name}, one who ${name}: the water stands for him in no more than ${FEW_TICKS} ticks, no more than 1 in a round, and each set-back comes within ${FEW_TICKS} ticks of the still one's (was: set back after ${was})`, () => {
      const { stands, leaner } = walked(name, leanM, share);
      expect(stands.backs.every((n) => Number.isFinite(n) && n > 0)).toBe(true);
      const heldInAll = leaner.held.way + leaner.held.back + leaner.held.push + leaner.held.fore;
      console.log(`farthest, the variant: ${PIER.name}, ${name}: still ${told(stands.backs)}, leaning ${told(leaner.backs)}, ${leaner.rounds} rounds, the water stood in ${heldInAll} ticks ${JSON.stringify(leaner.held)}, the most in a round ${leaner.mostHeldInARound}`);
      expect(later(leaner.backs, stands.backs, FEW_TICKS)).toEqual([]);
      expect(leaner.backs).toHaveLength(2);
      expect(leaner.backs.map((n, i) => n >= stands.backs[i])).toEqual([true, true]);
      expect(heldInAll).toBeLessThanOrEqual(FEW_TICKS);
      expect(leaner.mostHeldInARound).toBeLessThanOrEqual(1);
      // What stands is a tick of a push, never a tick of a lean.
      expect([leaner.held.way, leaner.held.back, leaner.held.fore]).toEqual([0, 0, 0]);
      // The reading is no empty one: he leaned and pushed round after round.
      expect(leaner.rounds).toBeGreaterThan(20);
    });
  }

  // (b) After a set-back the slot holds no number in the state the set-back made, nor in any tick of the stand after it, though he owed in the tick before.
  it('after a set-back the slot holds no number in the tick he stands again, though he owed in the tick before it, and none through the stand', () => {
    const seen = leanRows.map(([name, leanM, share]) => ({ name, ...walked(name, leanM, share).leaner }));
    console.log(`farthest, the variant: after a set-back: ${JSON.stringify(seen.map((s) => ({ row: s.name, owedBefore: s.owedBeforeBack.map((m) => Math.round(m * 1e6) / 1e6), numberedAfter: s.numberedAfterBack, standTicks: s.standTicks, numberedInStand: s.numberedInStand })))}`);
    expect(seen.map((s) => s.owedBeforeBack.length)).toEqual(seen.map(() => 2));
    // The reading is no empty one: at some set-back he owed in the tick before.
    expect(seen.flatMap((s) => s.owedBeforeBack).filter((m) => m > 0).length).toBeGreaterThan(0);
    expect(seen.map((s) => s.numberedAfterBack)).toEqual(seen.map(() => 0));
    expect(seen.every((s) => s.standTicks > 0)).toBe(true);
    expect(seen.map((s) => s.numberedInStand)).toEqual(seen.map(() => 0));
  });
});

const HALL_DOOR = 'setback.escape.hallDoor';
interface Behind { backs: number[]; stood: number; inTicks: number; taken: number; rounds: number; mostOwedM: number; leastOwedAtWallM: number; paidM: number; numberedAfterBack: number }
/**
 * A wall behind him: from the hall door's point he goes back and aside (against the way out) until his feet rest for
 * 20 ticks, in the corner behind the door. There, round after round: he lets go and brings his head `stepM` straight
 * back, against the way, into the wall (a lean, or a step back: the wall takes it and his feet stay), brings it
 * forward again, and pushes back to the wall until his feet have rested 2 ticks. He never pushes along the way out.
 * To two set-backs: the ticks to each; the ticks in which the water did not rise though no stand held him; the
 * ticks of his head going back and those of them in which his feet stayed; the most the slot held as owed, the
 * least it held in a tick of his head going back, and what those ticks paid of it.
 */
function wallBehind(stepM: number, most: readonly number[] = []): Behind {
  const aside: P2 = [-Math.SQRT1_2, -Math.SQRT1_2];
  let state = makeState(world, seed, HALL_DOOR);
  const seen: Behind = { backs: [], stood: 0, inTicks: 0, taken: 0, rounds: 0, mostOwedM: 0, leastOwedAtWallM: Infinity, paidM: 0, numberedAfterBack: 0 };
  let [since, rested, a, stillFor] = [0, 0, 0, 0];
  let reached = false;
  let stage: 'in' | 'out' | 'push' = 'in';
  let off: P2 = [0, 0];
  while (seen.backs.length < 2) {
    since += 1;
    if (since > (most[seen.backs.length] ?? MOST_TICKS)) { seen.backs.push(Infinity); break; }
    const feet = feetOf(state);
    const held = heldBy(state);
    let dir: P2 | null = null;
    let now: 'way' | 'in' | 'out' | 'push' = 'way';
    if (!reached) { if (rested >= 20) { reached = true; stage = 'in'; a = 0; } else dir = aside; }
    if (reached && stepM > 0 && !held) {
      now = stage;
      if (stage === 'in') a = Math.min(stepM, a + LEAN_M_A_TICK);
      else if (stage === 'out') a = Math.max(0, a - LEAN_M_A_TICK);
      else dir = aside;
    }
    const head: P2 = [off[0], off[1] - a];
    const was = state;
    const step = stepState(world, state, inputsOf(state, dir, 1, head));
    state = step.state;
    const moved = gap(feetOf(state), feet);
    if (step.events.some((e) => e.kind === 'setBack')) {
      seen.backs.push(since);
      if (holdsNumber(state)) seen.numberedAfterBack += 1;
      [since, rested, a] = [0, 0, 0];
      reached = false;
      stage = 'in';
      const [ox, oz] = turned(head[0], head[1], -was.walker.rig.yawDeg);
      const back = turned(ox, oz, state.walker.rig.yawDeg);
      off = [back[0], back[1]];
      continue;
    }
    const owed = owedIn(state) ?? 0;
    seen.mostOwedM = Math.max(seen.mostOwedM, owed);
    if (held) continue;
    if (!reached) rested = moved < 1e-9 ? rested + 1 : 0;
    if (!(slotIn(state).surfaceYM > slotIn(was).surfaceYM)) seen.stood += 1;
    if (reached && stepM > 0) {
      if (now === 'in') {
        seen.inTicks += 1;
        if (moved < 1e-9) seen.taken += 1;
        seen.paidM += Math.max(0, (owedIn(was) ?? 0) - owed);
        seen.leastOwedAtWallM = Math.min(seen.leastOwedAtWallM, owed);
      }
      if (stage === 'in' && a >= stepM - 1e-12) stage = 'out';
      else if (stage === 'out' && a <= 1e-12) { stage = 'push'; stillFor = 0; }
      else if (stage === 'push') { stillFor = moved < 1e-9 ? stillFor + 1 : 0; if (stillFor >= 2) { stage = 'in'; seen.rounds += 1; } }
    }
  }
  return seen;
}

/** The slow walker who lets go: through a room of the way out at `share` of his speed, by a plan of each tick (does he push; how far his head is fore of its place in the rig), set-backs and all, to the room's end. The ticks, from his start, at which he was set back, and how his walk ended. */
function letsGo(roomAt0: number, share: number, plan: (n: number) => { push: boolean; s: number }): { setBackAt: number[]; end: string; ticks: number } {
  const room = way.rooms[roomAt0];
  const pts = stretchOf(way.points, room.atM, roomAt0 + 1 < way.rooms.length ? way.rooms[roomAt0 + 1].atM : way.outM);
  let state = makeState(world, seed, room.preset);
  const from = feetOf(state);
  const last = pts[pts.length - 1];
  const len = gap(last, from);
  const fore: P2 = [(last[0] - from[0]) / len, (last[1] - from[1]) / len];
  const setBackAt: number[] = [];
  let n = 0;
  let k = 0;
  while (k < pts.length) {
    const p = pts[k];
    let best = gap(p, feetOf(state));
    let since = 0;
    let again = false;
    while (gap(p, feetOf(state)) > 0.1) {
      n += 1;
      const { push, s } = plan(n);
      const [hx, hz] = turned(fore[0] * s, fore[1] * s, -state.walker.rig.yawDeg);
      const held = { ...still, head: { p: [still.head.p[0] + hx, still.head.p[1], still.head.p[2] + hz] as [number, number, number], q: still.head.q } };
      const step = stepState(world, state, { ...held, move: push ? moveToward(world, state, held, [p[0], p[1]], share, false) : still.move });
      state = step.state;
      if (step.events.some((e) => e.kind === 'setBack')) {
        setBackAt.push(n);
        if (setBackAt.length >= 6) return { setBackAt, end: 'six set-backs', ticks: n };
        k = 0; again = true; break;
      }
      const away = gap(p, feetOf(state));
      if (away < best - 0.01) { best = away; since = 0; } else if ((since += 1) >= 10 * HZ) return { setBackAt, end: 'stopped', ticks: n };
      if (n > MOST_TICKS) return { setBackAt, end: `not through in ${MOST_TICKS} ticks`, ticks: n };
    }
    if (!again) k += 1;
  }
  return { setBackAt, end: 'through', ticks: n };
}

describe('the variant: what must not move', () => {
  // (c) A wall behind him (the lead's order EC-45, point 5c, and point 6, first: known and accepted, such a wall pays
  // what he owes; it hands the water nothing). MEASURED at this wall: a head brought 0.6 m back pays the whole 0.5 m
  // he owes and 0.1 m more; that 0.1 m is a gain with no push.
  it('one who leans or steps back into a wall behind him wins no tick from the water: set back when the one who stands at that wall is', () => {
    const stands = wallBehind(0);
    expect(stands.backs.every((n) => Number.isFinite(n) && n > 0)).toBe(true);
    expect(stands.stood).toBe(0);
    for (const [name, stepM] of [['leans 0.3 m back', 0.3], ['steps 0.6 m back', 0.6]] as const) {
      const seen = wallBehind(stepM, stands.backs);
      console.log(`farthest, the variant: a wall behind him, the corner behind the hall door, one who ${name}: still ${told(stands.backs)}, he ${told(seen.backs)}, ${seen.rounds} rounds, the wall took his head in ${seen.taken} of ${seen.inTicks} ticks, the water stood in ${seen.stood}; the most he owed ${seen.mostOwedM} m, the least in a tick at the wall ${Math.round(seen.leastOwedAtWallM * 1e6) / 1e6} m, the wall paid ${Math.round(seen.paidM * 1000) / 1000} m in all`);
      expect(seen.backs).toEqual(stands.backs);
      expect(seen.stood).toBe(0);
      expect(seen.numberedAfterBack).toBe(0);
      expect(seen.mostOwedM).toBeLessThanOrEqual(BOUND_M);
      // The reading is no empty one: round after round the wall took his head and his feet stayed.
      expect(seen.rounds).toBeGreaterThan(10);
      expect(seen.taken).toBeGreaterThan(0.9 * seen.inTicks);
    }
  });

  // (d) The boat. He stands ashore in the state he boards from, goes down the flight onto the boat, and on its deck
  // pushes back and forth and rocks his head for the whole of its line: the slot holds no number in any tick in
  // which the boat carries him. (No room's water stands in the state he boards from either: he owes nothing there.)
  it('in the ticks the boat carries him the slot holds no number, though he goes back and forth on its deck and rocks his head', () => {
    const board = boarding(sources, world.table);
    const line = wayOut(sources);
    const from = areaOf(sources, UNIT).boat_from_index!;
    const [ashore, onto] = [line[from - 2], line[from - 1]];
    const boat = boatOf(sources);
    const length = lengthOf(boat.line);
    const base = makeState(world, seed, UNIT);
    let state = { ...base, walker: { ...base.walker, rig: { ...base.walker.rig, p: [...ashore] }, feet: [...ashore], table: { ...base.walker.table, at: board.from } }, slots: { ...base.slots, [UNIT]: slotAt(mechanism, world, seed, board.from) } } as unknown as WorldState;
    const m = Math.hypot(onto[0] - ashore[0], onto[2] - ashore[2]);
    const fore: P2 = [(onto[0] - ashore[0]) / m, (onto[2] - ashore[2]) / m];
    let [carried, numbered, numberedAshore, least, most, after] = [0, 0, 0, Infinity, -Infinity, 0];
    for (let n = 1; n <= MOST_TICKS && after < 10 * HZ; n += 1) {
      const aboard = board.carried.includes(state.walker.table.at);
      const dir: P2 = !aboard || n % 120 >= 60 ? fore : [-fore[0], -fore[1]];
      const step = stepState(world, state, inputsOf(state, dir, 1, [0, aboard ? 0.06 * Math.sin((2 * Math.PI * n) / 60) : 0]));
      state = step.state;
      expect(step.events.some((e) => e.kind === 'setBack')).toBe(false);
      if (!board.carried.includes(state.walker.table.at)) { if (holdsNumber(state)) numberedAshore += 1; continue; }
      carried += 1;
      if (holdsNumber(state)) numbered += 1;
      const at = pointAlong(boat.line, slotIn(state).boatM);
      const onDeck = (state.walker.feet[0] - at[0]) * fore[0] + (state.walker.feet[2] - at[2]) * fore[1];
      [least, most] = [Math.min(least, onDeck), Math.max(most, onDeck)];
      if (slotIn(state).boatM >= length - 1e-9) after += 1;
    }
    console.log(`farthest, the variant: the boat: carried ${carried} ticks in ${JSON.stringify(board.carried)}, the boat ${Math.round(slotIn(state).boatM * 1000) / 1000} m of ${Math.round(length * 1000) / 1000} m on, he went ${Math.round((most - least) * 1000) / 1000} m back and forth on its deck; the slot held a number in ${numbered} of them (ashore, in ${board.from}: in ${numberedAshore})`);
    expect(carried).toBeGreaterThan(10 * HZ);
    expect(slotIn(state).boatM).toBeCloseTo(length, 6);
    expect(most - least).toBeGreaterThan(0.5);
    expect(numbered).toBe(0);
    expect(numberedAshore).toBe(0);
  });

  // (e) The slow walker who lets go of the stick (the guard: three of the rows in which the variant not taken, the
  // sum's own gain read as none in a tick with no push but his head's move counted, cost him a set-back more). At a
  // quarter of his walk he lets go for 60 ticks in every 240 and sways 0.15 m. He is set back when he was before the
  // variant, to the tick (MEASURED before it and under it: the rows' own ticks).
  const foreFirst = (n: number): { push: boolean; s: number } => { const u = n % 240; return u < 60 ? { push: false, s: 0.15 * Math.sin((2 * Math.PI * u) / 60) } : { push: true, s: 0 }; };
  const theWholeTime = (n: number): { push: boolean; s: number } => { const u = n % 240; return { push: !(u >= 90 && u < 150), s: 0.15 * Math.sin((2 * Math.PI * u) / 240) }; };
  it('the slow walker who lets go of the stick and sways is set back when he was before the variant: 3 rows', () => {
    const rows = [
      [0, ALTAR, 'sways the whole time, once in 240 ticks, and lets go as his head goes back', theWholeTime, [2413, 5060]],
      [2, TOP, 'lets go for 60 ticks in every 240 and sways in them, fore first', foreFirst, [4361]],
      [3, HALL_DOOR, 'lets go for 60 ticks in every 240 and sways in them, fore first', foreFirst, [3387]],
    ] as const;
    for (const [i, preset, name, plan, setBackAt] of rows) {
      expect(way.rooms[i].preset).toBe(preset);
      const seen = letsGo(i, 0.25, plan);
      console.log(`farthest, the variant: the slow walker who lets go, ${preset}, ${name}: set back at ${JSON.stringify(seen.setBackAt)}, ${seen.end} after ${seen.ticks} ticks`);
      expect(seen.end).toBe('through');
      expect(seen.setBackAt).toEqual(setBackAt);
    }
  });
});

// A CORNER'S OUTER SIDE (the lead's rulings VD-56 and VD-57 of Dec 15, 2026). On the outer side of a corner of the
// way's line the nearest place of the line is the corner itself, so the way along stands for every move there
// (./way.ts, `alongOf`). A walker who goes about the corner in the sense of its turn goes toward the way out all the
// same: that move counts as his own gain, the move the other way as a loss, and standing as nothing (./way.ts,
// `aboutCorner`; ./system.ts, `aboutM`). Held here, at the sharp corners of the room of the far door, which the
// water's sheet stands over: the slow walker who takes one wide is not set back; one who goes back about a corner
// owes that ground as on a straight; and, kept as they were before the clause, one who lets go of the stick there is
// set back, and one who goes back and walks that ground again has no hold of the water in it.
const FAR = 'setback.escape.farDoor';

/**
 * A corner of the way's line seen from above, by its count along the line (the line's first point is no corner): its
 * place, its metres along, the line that halves its turn on the outer side, and the sense of its turn (1 or -1).
 */
function cornerAt(k: number): { at: P2; alongM: number; out: P2; sense: number } {
  const line = wayOut(sources);
  const [a, v, b] = [line[k - 1], line[k], line[k + 1]];
  const [li, lo] = [Math.hypot(v[0] - a[0], v[2] - a[2]), Math.hypot(b[0] - v[0], b[2] - v[2])];
  const [dIn, dOut]: [P2, P2] = [[(v[0] - a[0]) / li, (v[2] - a[2]) / li], [(b[0] - v[0]) / lo, (b[2] - v[2]) / lo]];
  const cross = dIn[0] * dOut[1] - dIn[1] * dOut[0];
  if (!(Math.abs(cross) > Math.sin(Math.PI / 3))) throw new Error(`corner ${k} of the way's line turns by less than 60 degrees: no sharp corner`);
  const o: P2 = [dIn[0] - dOut[0], dIn[1] - dOut[1]];
  const l = Math.hypot(o[0], o[1]);
  return { at: [v[0], v[2]], alongM: alongOf(line, v), out: [o[0] / l, o[1] / l], sense: Math.sign(cross) };
}

/** The points of the room of the far door, the list's own, with the one at corner `k` moved `outM` outward along the line that halves the turn; and which point that is. */
function widePoints(k: number, outM: number): { pts: P2[]; at: number; preset: string } {
  const roomAt0 = way.rooms.findIndex((r) => r.preset === FAR);
  const corner = cornerAt(k);
  const pts = stretchOf(way.points, way.rooms[roomAt0].atM, way.rooms[roomAt0 + 1].atM);
  const at = pts.findIndex((p) => gap(p, corner.at) < 0.05);
  if (at < 0) throw new Error(`the list holds no point at corner ${k} of the way's line`);
  return { pts: pts.map((p, i): P2 => (i === at ? [corner.at[0] + outM * corner.out[0], corner.at[1] + outM * corner.out[1]] : p)), at, preset: FAR };
}

/** The slow walker who takes corner `k` wide: through the room at `share` of his speed, his head still, by `widePoints`. He stops at the first set-back. `stoodTicks`: the ticks in which his way along did not grow. */
function wide(k: number, outM: number, share: number): { setBacks: number; end: string; ticks: number; stoodTicks: number } {
  const { pts, preset } = widePoints(k, outM);
  const line = wayOut(sources);
  let state = makeState(world, seed, preset);
  let n = 0;
  let stoodTicks = 0;
  for (const p of pts) {
    let best = gap(p, feetOf(state));
    let since = 0;
    while (gap(p, feetOf(state)) > 0.1) {
      n += 1;
      const was = alongOf(line, state.walker.feet);
      const step = stepState(world, state, { ...still, move: moveToward(world, state, still, [p[0], p[1]], share, false) });
      state = step.state;
      if (step.events.some((e) => e.kind === 'setBack')) return { setBacks: 1, end: 'set back', ticks: n, stoodTicks };
      if (!(alongOf(line, state.walker.feet) > was)) stoodTicks += 1;
      const away = gap(p, feetOf(state));
      if (away < best - 0.01) { best = away; since = 0; } else if ((since += 1) >= 5 * HZ) return { setBacks: 0, end: 'stopped', ticks: n, stoodTicks };
    }
  }
  return { setBacks: 0, end: 'through', ticks: n, stoodTicks };
}

/** One who comes, at a quarter of his speed and his head still, by `widePoints` to the place `outM` outside corner `k`: the state there, or null where a set-back came first. */
function comesOutside(k: number, outM: number): WorldState | null {
  const { pts, at, preset } = widePoints(k, outM);
  let state = makeState(world, seed, preset);
  for (const [i, p] of pts.slice(0, at + 1).entries()) {
    for (let n = 0; gap(p, feetOf(state)) > (i === at ? 0.02 : 0.1); n += 1) {
      if (n > MOST_TICKS) return null;
      const step = stepState(world, state, { ...still, move: moveToward(world, state, still, [p[0], p[1]], 0.25, false) });
      state = step.state;
      if (step.events.some((e) => e.kind === 'setBack')) return null;
    }
  }
  return state;
}

/** A leg about corner `k` from `state`: `ticks` pushes at a quarter of his speed across the line from him to the corner, with the sense of the turn (`dir` 1) or against it (-1). */
function about(k: number, from: WorldState, dir: 1 | -1, ticks: number): { state: WorldState; rose: number; onCorner: number; walkedM: number; setBack: boolean; owedM: number[] } {
  const corner = cornerAt(k);
  const line = wayOut(sources);
  let state = from;
  const seen = { rose: 0, onCorner: 0, walkedM: 0, setBack: false, owedM: [] as number[] };
  for (let n = 0; n < ticks && !seen.setBack; n += 1) {
    const [x, z] = feetOf(state);
    const far = gap([x, z], corner.at);
    const u: P2 = [(x - corner.at[0]) / far, (z - corner.at[1]) / far];
    const step = stepState(world, state, inputsOf(state, [-u[1] * corner.sense * dir, u[0] * corner.sense * dir], 0.25, [0, 0]));
    if (step.events.some((e) => e.kind === 'setBack')) seen.setBack = true;
    if (slotIn(step.state).surfaceYM > slotIn(state).surfaceYM) seen.rose += 1;
    if (alongOf(line, step.state.walker.feet) === corner.alongM && alongOf(line, state.walker.feet) === corner.alongM) seen.onCorner += 1;
    seen.walkedM += gap(feetOf(step.state), [x, z]);
    seen.owedM.push(owedIn(step.state) ?? -1);
    state = step.state;
  }
  return { state, ...seen };
}

describe("at a corner of the way's line, on its outer side: one who goes about the corner in the sense of its turn goes toward the way out", () => {
  for (const k of [3, 6, 7]) {
    it(`the slow walker at a 64th of his walk who takes corner ${k} of the way's line 0.6 m wide, in the room of ${FAR}, is not set back`, () => {
      const seen = wide(k, 0.6, 1 / 64);
      console.log(`farthest: corner ${k} taken 0.6 m wide at a 64th: ${seen.end} after ${seen.ticks} ticks, his way along stood in ${seen.stoodTicks}`);
      expect(seen.stoodTicks).toBeGreaterThan(0);
      expect({ setBacks: seen.setBacks, end: seen.end }).toEqual({ setBacks: 0, end: 'through' });
    });
  }

  // Corner 4 is taken 0.5 m wide and not 0.6 m: at 0.6 m a still solid holds him 0.113 m from the point, 0.013 m short of arriving, and he is not set back there (MEASURED Dec 15, 2026; the lead's ruling VD-64).
  it(`the slow walker at a 64th of his walk who takes corner 4 of the way's line 0.5 m wide, in the room of ${FAR}, is not set back`, () => {
    const seen = wide(4, 0.5, 1 / 64);
    console.log(`farthest: corner 4 taken 0.5 m wide at a 64th: ${seen.end} after ${seen.ticks} ticks, his way along stood in ${seen.stoodTicks}`);
    expect(seen.stoodTicks).toBeGreaterThan(0);
    expect({ setBacks: seen.setBacks, end: seen.end }).toEqual({ setBacks: 0, end: 'through' });
  });

  it('one who goes back about corner 3, 0.6 m outside it, against the sense of its turn owes the ground he went back, as on a straight, and has paid it when he has walked it again', () => {
    const there = comesOutside(3, 0.6);
    expect(there).not.toBeNull();
    const back = about(3, there!, -1, 100);
    const again = about(3, back.state, 1, 110);
    console.log(`farthest: back about corner 3 and again: back ${back.walkedM} m in 100 ticks, owed then ${back.owedM[99]} m; again ${again.walkedM} m in 110 ticks, the slot holds no number from tick ${again.owedM.findIndex((m) => m === -1) + 1}`);
    expect([back.setBack, again.setBack, back.onCorner, again.onCorner]).toEqual([false, false, 100, 110]);
    // What he owes is the ground he went back: more each tick, under the bound, and by the end the whole of it.
    expect(back.walkedM).toBeGreaterThan(0.25);
    expect(back.walkedM).toBeLessThan(BOUND_M);
    expect(back.owedM.every((m, i) => m > 0 && (i === 0 || m > back.owedM[i - 1]))).toBe(true);
    expect(back.owedM[99]).toBeCloseTo(back.walkedM, 9);
    // Walking it again pays it: less each tick, and no number from the tick it is paid, within a tick of the 100.
    const paid = again.owedM.findIndex((m) => m === -1);
    expect(paid).toBeGreaterThanOrEqual(99);
    expect(paid).toBeLessThanOrEqual(100);
    expect(again.owedM.slice(0, paid).every((m, i) => m > 0 && (i === 0 || m < again.owedM[i - 1]))).toBe(true);
    expect(again.owedM.slice(paid).every((m) => m === -1)).toBe(true);
  });

  it('as before the clause: one who comes to the place 0.6 m outside corner 3 and lets go of the stick has no hold of the water: it rises in every tick of his stand, by its standing rise, and sets him back', () => {
    const there = comesOutside(3, 0.6);
    expect(there).not.toBeNull();
    let state = there!;
    const risePerTick = slotIn(state).riseMps * world.tickSeconds;
    const most = Math.ceil(cfg.walk.build.escapeWaterHeldBelowEyesM / risePerTick) + 1;
    let [ticks, rose, setBack] = [0, 0, false];
    while (!setBack && ticks < most) {
      ticks += 1;
      const step = stepState(world, state, still);
      setBack = step.events.some((e) => e.kind === 'setBack');
      if (!setBack && Math.abs(slotIn(step.state).surfaceYM - slotIn(state).surfaceYM - risePerTick) < 1e-12) rose += 1;
      state = step.state;
    }
    console.log(`farthest: lets go 0.6 m outside corner 3: set back ${setBack ? `after ${ticks} ticks` : 'not'} of his stand, the water rose in ${rose}; no later than ${most} by its standing rise`);
    expect(setBack).toBe(true);
    expect(rose).toBe(ticks - 1);
  });

  it('as before the clause: one who goes back about corner 3, 0.6 m outside it, and walks that ground again has no hold of the water in it: it rises in every tick of his going back and in every tick but at most the last of his walking it again', () => {
    const there = comesOutside(3, 0.6);
    expect(there).not.toBeNull();
    const back = about(3, there!, -1, 100);
    const again = about(3, back.state, 1, 100);
    console.log(`farthest: back about corner 3 and again, the water: rose in ${back.rose} of 100 ticks back and in ${again.rose} of 100 ticks again`);
    expect([back.setBack, again.setBack, back.onCorner, again.onCorner]).toEqual([false, false, 100, 100]);
    expect(back.rose).toBe(100);
    expect(again.rose).toBeGreaterThanOrEqual(99);
  });
});
