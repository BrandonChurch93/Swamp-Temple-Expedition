// The flooded room's throat (the lead's ruling 9 of Dec 10, 2026, 11:34 PM MT, in the deputy's note n3966: "The
// throat: YES, on main only: an unseen side, nothing drawn changes, a node case."). In the room's far right corner
// two solids of world/layout.json stand corner to corner, 0.385 m apart, and a body is 0.4 m wide: a person at the
// desktop who holds W walked into the throat between them and stood there, feet [1.564, -2.200, -38.351], where
// neither sidestep moved him and only S walked him out (MEASURED Dec 10, 2026: from the side room's start at
// headings 275, 280 and 285). An unseen side of the ground now stands across the throat, from corner to corner:
// he meets it before he meets both corners, and where he stands a sidestep and W free him.
//
// Since the walk goes round a wall's end (the lead's order of Dec 12, 2026, 1:44 AM MT, and his word on ask 72 in
// the deputy's note n4454): in the room without the side he still walks into the throat and stands there, within
// reach of both corners, but a sidestep no longer stands dead against a corner: it slides him round that solid's
// end and out, a body's width off (MEASURED Dec 12, 2026: D at heading 275, where A moves him 6 mm and stands; A
// at 280 and at 285). So the broken copy is told from the whole room by where he stands, and by the keys: D, A, A
// without the side, A, A, A with it; both lists are held exactly.
//
// By node alone: the desktop's own device and its keys, the walk's own step. Nothing is drawn, and the case holds
// that the room's drawn list is the same with the side and without it. The broken copy is the room without the side.
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DesktopDevice } from '../../capture/desktop.ts';
import type { Solid, System, World, WorldState } from '../../walk/contract.ts';
import { bottomOf, gapOrDepth, topOf } from '../../walk/geometry.ts';
import { desktopNumbersOf } from '../../walk/person.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeState, makeWorld, stepState } from '../../walk/state.ts';
import { gatherSystems } from '../../walk/systems.ts';
import { areaOf } from '../logrun/blockout.ts';
import { UNIT as SIDEROOM } from '../sideroom/system.ts';
import { drawing } from './draw.ts';
import { system, UNIT } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const systems = gatherSystems();
const world = makeWorld(sources, systems);
const seed = sources.config.seed;
const body = sources.config.walk.bodyWidthM;
const rise = sources.config.walk.build.stepRiseM;
const area = areaOf(sources, UNIT);
const floor = area.floor_y as number;
const ground = system.ground!(sources);

/** The headings at which he was held, from the side room's own start (MEASURED Dec 10, 2026). */
const HELD_AT = [275, 280, 285];
/** A person lets a key go when he has not moved for half a second; no key is held longer than 50 s. */
const STILL = Math.round(0.5 / world.tickSeconds);
const MOST = Math.round(50 / world.tickSeconds);

/** The layout's own solids that stand unturned in the ground of the room and stop a body on its floor, each as its box in the plan. */
interface Plan { name: string; min: [number, number]; max: [number, number] }
const listed = new Set(ground.solids.map((s) => s.id));
const standing: Plan[] = area.solids
  .filter((s) => !s.moves && s.size !== undefined && (s.turn_y_deg ?? 0) === 0 && listed.has(s.name))
  .filter((s) => s.centre[1] + s.size![1] / 2 > floor + rise && s.centre[1] - s.size![1] / 2 < floor + sources.config.walk.eyeHeightM)
  .map((s) => ({ name: s.name, min: [s.centre[0] - s.size![0] / 2, s.centre[2] - s.size![2] / 2], max: [s.centre[0] + s.size![0] / 2, s.centre[2] + s.size![2] / 2] }));

/** The throats of the layout: two such solids apart along both axes of the plan, their nearest corners nearer than a body is wide. */
interface Throat { a: string; b: string; from: [number, number]; to: [number, number]; wideM: number }
const throats: Throat[] = standing.flatMap((a, i) => standing.slice(i + 1).flatMap((b): Throat[] => {
  const from: number[] = []; const to: number[] = [];
  for (const k of [0, 1]) {
    if (b.min[k] - a.max[k] > 1e-9) { from.push(a.max[k]); to.push(b.min[k]); }
    else if (a.min[k] - b.max[k] > 1e-9) { from.push(a.min[k]); to.push(b.max[k]); }
    else return [];
  }
  const wideM = Math.hypot(to[0] - from[0], to[1] - from[1]);
  return wideM < body ? [{ a: a.name, b: b.name, from: [from[0], from[1]], to: [to[0], to[1]], wideM }] : [];
}));

/** The solids of the room's ground that the layout does not list: no solid of it and no place it keeps the walker out of. */
const ofLayout = new Set([...area.solids.map((s) => s.name), ...(area.walk_keep_out ?? []).map((k) => k.name)]);
const sides: Solid[] = ground.solids.filter((s) => !ofLayout.has(s.id));

/** The same world without those sides: the room as it stood before them. */
const bare: World = makeWorld(sources, systems.map((s): System => (s.name !== UNIT ? s : { ...s, ground: (src) => { const g = s.ground!(src); return { ...g, solids: g.solids.filter((x) => ofLayout.has(x.id)) }; } })));

interface Leg { state: WorldState; setBack: boolean; farM: number; stands: boolean }
/** One key held from a state, and no other: until he has stood still half a second, or is set back, or, where `freeM` is given, is that far from `from`. */
function hold(w: World, begin: WorldState, key: string, from: readonly number[], freeM = Infinity): Leg {
  const dev = new DesktopDevice(desktopNumbersOf(w));
  if (begin.walker.grip.main) dev.press(0);
  if (begin.walker.grip.other) dev.press(2);
  dev.key(key, true);
  let state = begin; let still = 0; let ticks = 0; let setBack = false; let farM = 0;
  while (ticks < MOST && still < STILL && farM < freeM && !setBack) {
    const was = state.walker.feet;
    const got = stepState(w, state, dev.take());
    state = got.state; ticks += 1;
    setBack = got.events.some((e) => e.kind === 'setBack');
    const now = state.walker.feet;
    farM = Math.max(farM, Math.hypot(now[0] - from[0], now[2] - from[2]));
    still = Math.hypot(now[0] - was[0], now[2] - was[2]) < 1e-9 ? still + 1 : 0;
  }
  return { state, setBack, farM, stands: still >= STILL };
}

interface Walk { yawDeg: number; stands: boolean; at: string; place: number[]; freedBy: string | null }
/** W held from the side room's start at a heading. Where he comes to stand: the first sidestep key that frees him (the key until he is a body's width off or stands, then W likewise), or S where neither does, or nothing. */
function walkFrom(w: World, yawDeg: number): Walk {
  const base = makeState(w, seed, SIDEROOM);
  const turned = { ...base, walker: { ...base.walker, rig: { ...base.walker.rig, yawDeg } } } as WorldState;
  const leg = hold(w, turned, 'KeyW', base.walker.feet);
  const place = [...leg.state.walker.feet];
  const walk: Walk = { yawDeg, stands: leg.stands && !leg.setBack, at: leg.state.walker.table.at, place, freedBy: null };
  if (!walk.stands) return walk;
  const free = (x: Leg): boolean => x.setBack || x.farM >= body;
  for (const key of ['KeyA', 'KeyD']) {
    const aside = hold(w, leg.state, key, place, body);
    if (free(aside) || free(hold(w, aside.state, 'KeyW', place, body))) return { ...walk, freedBy: key };
  }
  return free(hold(w, leg.state, 'KeyS', place, body)) ? { ...walk, freedBy: 'KeyS' } : walk;
}
const told = (x: Walk): string => `heading ${x.yawDeg}: stands ${x.stands} at [${x.place.map((v) => v.toFixed(3)).join(', ')}] in ${x.at}; freed by ${x.freedBy ?? 'nothing'}`;

describe('the flooded room: the throat between two solids is shut by an unseen side (the lead\'s ruling 9, note n3966)', () => {
  it('the layout has one throat narrower than a body, and the ground one side the layout does not list, across it from corner to corner', () => {
    console.log(`THROAT ${throats.map((t) => `"${t.a}" to "${t.b}": ${t.wideM.toFixed(4)} m, from [${t.from.join(', ')}] to [${t.to.join(', ')}]`).join('; ')}; a body is ${body} m wide`);
    console.log(`THROAT sides of the ground that the layout does not list: ${sides.length}${sides.map((s) => `: "${s.id}" ${JSON.stringify(s.shape)}`).join('')}`);
    expect(throats.length).toBe(1);
    expect(throats[0].wideM).toBeCloseTo(0.385, 3);
    expect(sides.length).toBe(1);
    const shape = sides[0].shape;
    // Its face runs through both corners and the middle between them, and nothing of it stands out past them.
    const [from, to] = [throats[0].from, throats[0].to];
    expect(Math.abs(gapOrDepth(shape, from[0], from[1]))).toBeLessThan(1e-6);
    expect(Math.abs(gapOrDepth(shape, to[0], to[1]))).toBeLessThan(1e-6);
    expect(Math.abs(gapOrDepth(shape, (from[0] + to[0]) / 2, (from[1] + to[1]) / 2))).toBeLessThan(1e-6);
    if (shape.kind === 'box') expect(Math.max(shape.size[0], shape.size[2])).toBeCloseTo(throats[0].wideM, 6);
    expect(shape.kind).toBe('box');
    // It stops a body that stands on the room's floor, and it stands under the water: under the eyes and the hands.
    expect(topOf(shape)).toBeGreaterThan(floor + rise);
    expect(bottomOf(shape)).toBeLessThanOrEqual(floor);
    expect(topOf(shape)).toBeLessThan(Math.min(...ground.waters.map((water) => topOf(water.shape))));
  });

  it('no stop of the layout\'s path comes within a body\'s width of the side', () => {
    expect(sides.length).toBe(1);
    for (const side of sides) for (const stop of area.path) expect(gapOrDepth(side.shape, stop.p[0], stop.p[2]), `the stop at [${stop.p.join(', ')}]`).toBeGreaterThan(body);
  });

  it('W from the side room\'s start at the three headings: where he stands, a sidestep and W free him, the key A at each of the three', () => {
    const walks = HELD_AT.map((yawDeg) => walkFrom(world, yawDeg));
    for (const x of walks) console.log(`THROAT with the side, ${told(x)}`);
    expect(walks.filter((x) => x.stands && x.freedBy !== 'KeyA' && x.freedBy !== 'KeyD').map(told)).toEqual([]);
    // Exactly: the room without the side gives D, A, A here (the broken copy below), and fails this line.
    expect(walks.map((x) => x.freedBy)).toEqual(['KeyA', 'KeyA', 'KeyA']);
    // He comes to the far corner of the flooded room as he did, and stands: the side sends him nowhere else.
    for (const x of walks) expect(x.stands && x.at.startsWith(`${UNIT}.`), told(x)).toBe(true);
    for (const x of walks) expect(Math.hypot(x.place[0] - throats[0].from[0], x.place[2] - throats[0].from[1]), told(x)).toBeLessThan(4 * body);
    // Nor does he stand in the throat: at each heading one of its two corners is out of his reach. The room without the
    // side fails this line at all three headings: there he stands within reach of both (the broken copy below).
    for (const x of walks) expect(Math.max(...[throats[0].from, throats[0].to].map((corner) => Math.hypot(x.place[0] - corner[0], x.place[2] - corner[1]))), told(x)).toBeGreaterThan(body / 2 + 0.01);
  });

  it('fails on a broken copy: without the side he stands in the throat at each of the three headings, and the keys that free him are D, A, A, not the whole room\'s A, A, A', () => {
    const walks = HELD_AT.map((yawDeg) => walkFrom(bare, yawDeg));
    for (const x of walks) console.log(`THROAT without the side, ${told(x)}`);
    expect(walks.map((x) => x.freedBy)).toEqual(['KeyD', 'KeyA', 'KeyA']);
    for (const x of walks) for (const corner of [throats[0].from, throats[0].to]) expect(Math.hypot(x.place[0] - corner[0], x.place[2] - corner[1]), told(x)).toBeLessThan(body / 2 + 0.01);
  });

  it('nothing of it is drawn: the room\'s drawn list is the same with the side and without it', () => {
    expect(sides.length).toBe(1);
    const withSide = JSON.stringify(drawing.draw(undefined, 0, world));
    expect(withSide).toBe(JSON.stringify(drawing.draw(undefined, 0, bare)));
    for (const side of sides) expect(withSide.includes(JSON.stringify(side.id).slice(1, -1))).toBe(false);
  });
});
