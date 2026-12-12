// The end of a wall (kit/02-SUBJECT.md, Moving and hands): a walker who walks on and meets the end of a wall at
// its corner comes round it by his own walking; the body is round, and the way round a corner is free. A walker who
// walks square on to a wall's face stands, as he did; and where the slide along a side was free he goes where he
// went, to the last bit. Each on a flat floor, with walls of the test's own: none of them is a wall of the site.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import type { Shape, System, TickInputs, World, WorldState } from './contract.ts';
import { gapTo } from './geometry.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, presetPlace, stepState, stillInputs } from './state.ts';
import { spot } from './testworld.ts';

const ROOT = resolve(__dirname, '..', '..');
const sources = readWalkSources(ROOT);
const cfg = sources.config;
const hz = cfg.clock.tickHz;
const half = cfg.walk.bodyWidthM / 2;
/** The longest a walking step is: he stops short of a wall by less than that, and a way round a corner overshoots by less. */
const stepM = cfg.walk.walkSpeedMps / hz;
const PRESET = 'start';
const base = presetPlace(sources, PRESET);
/** The flat floor he walks on, turned as the start faces: a slide along its sides is a part of his own W or D. */
const FLOOR_M = 40;
const floor: Shape = { kind: 'box', centre: [base.p[0], base.p[1] - 0.5, base.p[2]], size: [FLOOR_M, 1, FLOOR_M], turnYDeg: base.yawDeg };

/** The test's own sizes and times: none of them is a size of the site. */
const T = {
  /** How far forward of the start the walls begin, and how high they stand. */
  wallForwardM: 2,
  wallHighM: 3,
  /** A wall that lies along his way, its end toward him: how thick and how long. */
  thickM: 0.4,
  longM: 4,
  /** How far the end's corner stands inside the line he walks: less than half his body, so that he meets it. */
  cornerInsideM: 0.15,
  /** A passage's wall: how far its face lies from his body at the start. */
  passageGapM: 0.1,
  /** A jamb: how far it stands out from the passage's wall, and how deep its doorway is. */
  jambProudM: 0.05,
  jambDeepM: 0.4,
  /** A wall that stands behind the end of another, across his way: set back by less than his body is wide, and by more. */
  setBackM: 0.25,
  setBackWideM: 0.45,
  /** How hard he leans on the passage's wall as he walks along it: the share of D beside W. */
  leanRight: 0.3,
  /** How long he walks, and how far on he is then where the way round was taken. */
  seconds: 6,
  pastM: 3.5,
} as const;

/** A box on the flat floor between two lines forward of the start and two lines to its right, turned as the start faces. */
function wall(forwardFromM: number, forwardToM: number, rightFromM: number, rightToM: number): Shape {
  const [x, z] = spot(base, (forwardFromM + forwardToM) / 2, (rightFromM + rightToM) / 2);
  return { kind: 'box', centre: [x, base.p[1] + T.wallHighM / 2, z], size: [rightToM - rightFromM, T.wallHighM, forwardToM - forwardFromM], turnYDeg: base.yawDeg };
}

/** A world of the flat floor and the walls given, with a system that keeps nothing. */
function worldOf(walls: readonly Shape[]): World {
  const system: System<{ idle: true }> = { name: 'walls', ground: () => ({ floors: [{ id: 'test floor', shape: floor }], solids: walls.map((shape, n) => ({ id: `test wall ${n}`, shape })), waters: [], places: [] }), make: () => ({ idle: true }), step: (slot) => slot };
  return makeWorld(sources, [system]);
}

/** The walker's place along the way the start faces and to its right, from the start. */
function placeOf(state: WorldState): { forwardM: number; rightM: number } {
  const [ox, oz] = spot(base, 0, 0);
  const [fx, fz] = spot(base, 1, 0);
  const [rx, rz] = spot(base, 0, 1);
  const [dx, dz] = [state.walker.feet[0] - ox, state.walker.feet[2] - oz];
  return { forwardM: dx * (fx - ox) + dz * (fz - oz), rightM: dx * (rx - ox) + dz * (rz - oz) };
}

/** He walks from the start for the test's seconds with one move held, and the places he had are kept, tick by tick. */
function walk(walls: readonly Shape[], move: Pick<TickInputs['move'], 'forward' | 'right'>): { state: WorldState; places: { forwardM: number; rightM: number }[]; nearestM: number } {
  const world = worldOf(walls);
  const still = stillInputs(world);
  let state = makeState(world, cfg.seed, PRESET);
  const places: { forwardM: number; rightM: number }[] = [];
  let nearestM = Infinity;
  for (let n = 0; n < T.seconds * hz; n += 1) {
    state = stepState(world, state, { ...still, move: { ...move, run: false } }).state;
    places.push(placeOf(state));
    for (const w of walls) nearestM = Math.min(nearestM, gapTo(w, state.walker.feet[0], state.walker.feet[2]));
  }
  return { state, places, nearestM };
}
const W = { forward: 1, right: 0 } as const;

describe('the end of a wall, met at its corner', () => {
  // The wall lies along his way to his right; its end faces him, and the end's corner stands a little inside his line.
  const endOn = wall(T.wallForwardM, T.wallForwardM + T.longM, T.cornerInsideM, T.cornerInsideM + T.thickM);

  it('lets a walker who walks on by W alone come round it', () => {
    const went = walk([endOn], W);
    const last = went.places.at(-1)!;
    expect(last.forwardM).toBeGreaterThan(T.pastM);
    // He went round on the open side, no further than his body needs and a step, and never into the wall.
    expect(last.rightM).toBeLessThan(0);
    expect(last.rightM).toBeGreaterThanOrEqual(T.cornerInsideM - half - stepM);
    expect(went.nearestM).toBeGreaterThanOrEqual(half - 1e-9);
  });

  it('lets a walker who slides along a passage wall come round a jamb that stands 0.05 m out of it', () => {
    // The passage's wall lies along his way to his right; he leans on it as he walks, and slides. The jamb stands
    // out of it at the doorway, by less than his body is wide.
    const faceM = half + T.passageGapM;
    const passage = wall(-2, T.wallForwardM + T.longM, faceM, faceM + T.thickM);
    const jamb = wall(T.wallForwardM, T.wallForwardM + T.jambDeepM, faceM - T.jambProudM, faceM + T.thickM);
    const went = walk([passage, jamb], { forward: 1, right: T.leanRight });
    const last = went.places.at(-1)!;
    expect(last.forwardM).toBeGreaterThan(T.pastM);
    expect(went.nearestM).toBeGreaterThanOrEqual(half - 1e-9);
    // He slid along the wall before the jamb and is against it again beyond it.
    expect(went.places.some((p) => p.forwardM < T.wallForwardM - half && p.rightM > T.passageGapM - stepM)).toBe(true);
    expect(last.rightM).toBeGreaterThan(T.passageGapM - stepM);
  });
});

describe('a wall set back behind the end of a wall', () => {
  // A wall stands across his way and ends a little to his right: he meets its end's corner. From that end on, to his
  // left, a second wall stands across his way, set back behind the first. Before the round door of the site a wall's
  // end and a jamb stand so, 0.25 m apart, and a walker who turned into that step stood in a new place.
  const front = wall(T.wallForwardM, T.wallForwardM + T.thickM, T.cornerInsideM, 4);
  const behind = (setBackM: number): Shape => wall(T.wallForwardM + setBackM, T.wallForwardM + setBackM + T.thickM, -4, T.cornerInsideM);
  /** Where the corner stops him on the line he walks. */
  const stopsAtM = T.wallForwardM - Math.sqrt(half * half - T.cornerInsideM * T.cornerInsideM);

  it('does not turn him where the step is narrower than his body: he stands before the corner on his line, as he did', () => {
    const went = walk([front, behind(T.setBackM)], W);
    const last = went.places.at(-1)!;
    expect(T.setBackM).toBeLessThan(2 * half);
    expect(Math.abs(last.rightM)).toBeLessThan(1e-9);
    expect(last.forwardM).toBeLessThanOrEqual(stopsAtM + 1e-9);
    expect(last.forwardM).toBeGreaterThan(stopsAtM - stepM);
    expect(went.places.at(-2)).toEqual(last);
    expect(went.nearestM).toBeGreaterThanOrEqual(half - 1e-9);
  });

  it('takes him round the end where a body can stand behind it: he stands before the wall behind', () => {
    const went = walk([front, behind(T.setBackWideM)], W);
    const last = went.places.at(-1)!;
    expect(T.setBackWideM).toBeGreaterThanOrEqual(2 * half);
    expect(last.rightM).toBeLessThan(0);
    expect(last.rightM).toBeGreaterThanOrEqual(T.cornerInsideM - half - stepM);
    expect(last.forwardM).toBeGreaterThan(T.wallForwardM);
    expect(last.forwardM).toBeLessThanOrEqual(T.wallForwardM + T.setBackWideM - half + 1e-9);
    expect(went.places.at(-2)).toEqual(last);
    expect(went.nearestM).toBeGreaterThanOrEqual(half - 1e-9);
  });
});

describe('a wall met square on to its face', () => {
  it('stops a walker who walks on by W, as it did', () => {
    const across = wall(T.wallForwardM, T.wallForwardM + T.thickM, -2, 2);
    const went = walk([across], W);
    const last = went.places.at(-1)!;
    expect(last.forwardM).toBeLessThanOrEqual(T.wallForwardM - half + 1e-9);
    expect(last.forwardM).toBeGreaterThan(T.wallForwardM - half - stepM);
    expect(Math.abs(last.rightM)).toBeLessThan(1e-9);
    expect(went.places.at(-2)).toEqual(last);
  });

  it('stops him too where the face ends a little to his side: he stands beyond no corner', () => {
    const across = wall(T.wallForwardM, T.wallForwardM + T.thickM, -(half - T.cornerInsideM), 4);
    const went = walk([across], W);
    const last = went.places.at(-1)!;
    expect(last.forwardM).toBeLessThanOrEqual(T.wallForwardM - half + 1e-9);
    expect(Math.abs(last.rightM)).toBeLessThan(1e-9);
    expect(went.places.at(-2)).toEqual(last);
  });
});

describe('a slide along a side that was free', () => {
  // He walks at a slant into a wall's face and slides along it, off its end and on. The place he has after the
  // test's seconds is the one the walk gave before the way round an end was added (measured on main ad22a5e4e).
  const HAD = { x: 9.07744510802568, z: 62.59999710830714 } as const;

  it('takes him where it took him, to the last bit', () => {
    const across = wall(T.wallForwardM, T.wallForwardM + T.thickM, -4, 1);
    const went = walk([across], { forward: 1, right: 1 });
    expect({ x: went.state.walker.feet[0], z: went.state.walker.feet[2] }).toEqual(HAD);
    // He slid off the wall's end and went on past it.
    expect(went.places.at(-1)!.forwardM).toBeGreaterThan(T.wallForwardM + T.thickM);
  });
});
