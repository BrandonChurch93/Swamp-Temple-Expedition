// The alligator in the judged stills of the broken end (kit/07-QUALITY-BAR.md: the two stills of the boardwalk
// are taken at one tick of the walker's stop there, from the cameras of world/layout.json, and "the alligator, on
// its line, has passed the deck's end and glides off to the right of the deck"; the lead's word of Dec 3, 2026,
// 1:43 PM MT: it is afloat right of the deck at the judged tick, proved in the scene by code from both cameras).
// The world is made from the preset the views name and stepped with no inputs, as the stills are. At each tick
// the skin is posed as the rig poses it, and the points of it that lie over the water, the eye bumps, the
// nostrils and the scute tips, are measured from both cameras: in the frame, with no solid of the layout between
// the camera and the point, and right of the deck. There is a row of ticks at which that holds for every dry
// point from both cameras, with the animal afloat; then it slides under. The check is shown failing on two broken
// copies: an animal that slides under as it passes, and a deck so wide that it hides the water.
//
// The tick of the stills (the lead's ruling of Dec 3, 2026, 3:06 PM MT, on kit/07-QUALITY-BAR.md, Judged views:
// "The tick lies within the walker's 8 s stop at the broken end" and "the builder picks the tick, through both
// cameras, at which most of it shows from the camera of `LOOK`"): the tick the views name lies in that row of
// ticks and in the walker's stop at the point the preset puts him on, and of those ticks it is the one at which
// the largest share of the skin's points shows from the camera of the look's own picture. The stop is the
// layout's: the `stop_s` of the path point of the preset's row (walk_builder's word of Dec 3, 2026, 3:09 PM MT).
// It is shown failing on three broken copies of the views' tick: one before the row, one past the stop, and one
// in both at which less of the animal shows.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Vec3, World, WorldState } from '../../src/walk/contract.ts';
import type { LayoutSolid } from '../../src/walk/sources.ts';
import { makeState, makeWorld, setBackPresets, slotOf, stepState, stillInputs } from '../../src/walk/state.ts';
import { add, cross, dot, sub, turned, unit } from '../../src/creatures/math.ts';
import { systems } from '../../src/creatures/systems.ts';
import { modelFile } from '../../src/creatures/alligator/draw.ts';
import { ALLIGATOR, BEATS, alligatorNumbers, shows, type AlligatorSlot } from '../../src/creatures/alligator/rig.ts';
import { skinOf } from '../../src/creatures/alligator/skin.ts';
import { posedSkin, readSkin } from '../../src/creatures/alligator/touch.ts';
import body from '../../src/creatures/alligator/body.json';
import { ROOT, sources } from './hall.ts';

/** A camera of world/layout.json: where it stands, what it looks at, how high it sees in degrees, and the size of its picture. */
interface Camera { picture: string; p: number[]; look_at: number[]; vfov_deg: number; picture_size: number[] }
/** What this test reads of an area of the layout beside its solids: its cameras and the height of its water. */
interface SeenArea { id: string; unit?: string; cameras?: Camera[]; water_level_y: number; solids: LayoutSolid[]; path: { p: number[]; stop_s?: number }[] }
/** What this test reads of a view of the config: its camera in words, and the state its still is drawn in. */
interface View { camera?: string; state?: { preset: string; tick: number } }
interface Key { file: string; now?: string }
type Sources = typeof sources;

/** How near the top of the deck lies under the walker's feet at the broken end, in metres, and how long the play may take on a busy machine, in milliseconds: the test's own. */
const SAME_M = 1e-6;
const PLAY_MS = 300000;
/** The words by which a view of the config names a camera of the layout: by the key of the picture the camera was fitted to. */
const OF_KEY = /^world\/layout\.json, the camera of (\S+)$/;

const areasOf = (from: Sources): SeenArea[] => from.layout.areas as unknown as SeenArea[];
const turnedY = (x: number, z: number, degrees: number): [number, number] => {
  const r = (degrees * Math.PI) / 180;
  return [x * Math.cos(r) + z * Math.sin(r), -x * Math.sin(r) + z * Math.cos(r)];
};

/** Whether a solid lies between two points: a box with its turn about y, or an upright round thing. */
function between(solid: LayoutSolid, from: Vec3, to: Vec3): boolean {
  const size = solid.size ?? [0, 0, 0];
  const a = sub(from, solid.centre as Vec3);
  const b = sub(to, solid.centre as Vec3);
  let enters = 0;
  let leaves = 1;
  const slab = (at: number, by: number, half: number): boolean => {
    if (Math.abs(by) < Number.EPSILON) return Math.abs(at) <= half;
    const one = (-half - at) / by;
    const other = (half - at) / by;
    enters = Math.max(enters, Math.min(one, other));
    leaves = Math.min(leaves, Math.max(one, other));
    return enters <= leaves;
  };
  if (solid.shape === 'box') {
    const [ax, az] = turnedY(a[0], a[2], -(solid.turn_y_deg ?? 0));
    const [bx, bz] = turnedY(b[0], b[2], -(solid.turn_y_deg ?? 0));
    return slab(ax, bx - ax, size[0] / 2) && slab(a[1], b[1] - a[1], size[1] / 2) && slab(az, bz - az, size[2] / 2);
  }
  // Upright and round: across it in plan, then its height.
  const dx = b[0] - a[0];
  const dz = b[2] - a[2];
  const qa = dx * dx + dz * dz;
  const qb = 2 * (a[0] * dx + a[2] * dz);
  const qc = a[0] * a[0] + a[2] * a[2] - (size[0] / 2) ** 2;
  const root = qb * qb - 4 * qa * qc;
  if (qa === 0 || root < 0) return false;
  enters = Math.max(0, (-qb - Math.sqrt(root)) / (2 * qa));
  leaves = Math.min(1, (-qb + Math.sqrt(root)) / (2 * qa));
  return enters <= leaves && slab(a[1], b[1] - a[1], size[1] / 2);
}

/** Whether a point lies in the frame of a camera: before it, and inside its picture's height and width. */
function inFrame(camera: Camera, p: Vec3): boolean {
  const ahead = unit(sub(camera.look_at as Vec3, camera.p as Vec3), [0, 0, -1]);
  const right = unit(cross(ahead, [0, 1, 0]), [1, 0, 0]);
  const up = cross(right, ahead);
  const to = sub(p, camera.p as Vec3);
  const far = dot(to, ahead);
  if (far <= 0) return false;
  const high = Math.tan((camera.vfov_deg * Math.PI) / 360);
  const wide = (high * camera.picture_size[0]) / camera.picture_size[1];
  return Math.abs(dot(to, right) / far) <= wide && Math.abs(dot(to, up) / far) <= high;
}

/** What one tick shows: how deep the animal lies, how many points of its skin lie over the water, and of those how many show from each camera and how many of them right of the deck. */
interface Shown { tick: number; deepM: number; dry: number; seen: number[]; right: number[] }

/** What the play gives: a row for each tick, the judged views with their keys and ticks, the walker's stop after the preset in ticks, and which of the views is the look's own. */
interface Judged { rows: Shown[]; views: string[]; keys: string[]; ticks: number[]; hz: number; rightOfX: number; stop: { first: number; last: number }; look: number; wholeAt: (tick: number) => number[] }

/** The stills' world, played from the preset with no inputs until the animal has slid under: what each tick shows from the cameras of the judged views of the pass's area. */
function judged(from: Sources): Judged {
  const config = from.config as unknown as { seed: number; clock: { tickHz: number }; look: { target: string }; views: Record<string, View>; keys: Record<string, Key> };
  const world: World = makeWorld(from, systems);
  const n = alligatorNumbers(world);
  const area = areasOf(from).find((a) => a.id === n.beats.pass.area)!;
  // The judged views of that area: those whose camera the layout carries there, by the key of its picture.
  const views = Object.entries(config.views).flatMap(([id, view]) => {
    const key = OF_KEY.exec(view.camera ?? '')?.[1];
    const picture = key === undefined ? undefined : config.keys[key];
    const camera = picture && (area.cameras ?? []).find((c) => c.picture === picture.now || c.picture === picture.file);
    return camera && key !== undefined && view.state ? [{ id, key, camera, state: view.state }] : [];
  });
  // What can hide the water: every solid of the layout that does not move and stands over the water. The curtain is cut in this state, and the beds and the water itself lie no higher than the water.
  const hides = areasOf(from).flatMap((a) => a.solids.filter((s) => !s.moves && s.size !== undefined && s.centre[1] + s.size[1] / 2 > area.water_level_y));
  // The deck: the solid the walker stands on at the broken end. Right of it: past its greatest x.
  const deck = hides.find((s) => s.shape === 'box' && Math.abs(s.centre[1] + s.size![1] / 2 - n.brokenEnd[1]) < SAME_M && between(s, add(n.brokenEnd, [0, 1, 0]), add(n.brokenEnd, [0, -1, 0])))!;
  const corners = [-1, 1].flatMap((i) => [-1, 1].map((k) => turnedY((i * deck.size![0]) / 2, (k * deck.size![2]) / 2, deck.turn_y_deg ?? 0)[0] + deck.centre[0]));
  const rightOfX = Math.max(...corners);
  const skin = readSkin(new Uint8Array(readFileSync(resolve(ROOT, modelFile(world)))));
  const pointsAt = (state: WorldState): Vec3[] => {
    const animal = slotOf<AlligatorSlot>(state, ALLIGATOR).animals[0];
    const posed = skinOf(animal, n, body);
    return posedSkin(skin, posed.bones).map((p) => add(posed.pose.p, turned(posed.pose.q, p)));
  };
  const showsFrom = (camera: Camera, p: Vec3): boolean => inFrame(camera, p) && !hides.some((s) => between(s, camera.p as Vec3, p));
  const preset = views[0].state.preset;
  const first = makeState(world, config.seed, preset);
  // The walker's stop at the point the preset puts him on: the layout's own seconds at that path point, from the preset's first tick.
  const back = setBackPresets(world).find((x) => x.name === preset)!.row;
  const stopS = areasOf(from).find((a) => a.unit === back.pointUnit)!.path.find((at) => at.p.every((v, i) => v === back.point[i]))!.stop_s ?? 0;
  const stop = { first: 0, last: Math.round(stopS * config.clock.tickHz) - 1 };
  const states: WorldState[] = [];
  const rows: Shown[] = [];
  let state = first;
  // No more ticks than the glide to the end of the pass and the slide under take, and a second over.
  const most = Math.ceil((n.toM.pass - n.toM.wake) / n.glideTickM + n.underDepthM / n.sinkTickM) + config.clock.tickHz;
  for (let i = 0; i < most; i += 1) {
    state = stepState(world, state, stillInputs(world)).state;
    states.push(state);
    const slot = slotOf<AlligatorSlot>(state, ALLIGATOR);
    const animal = slot.animals[0];
    if (slot.beat !== BEATS.indexOf('pass') || !shows(animal, n)) { rows.push({ tick: state.tick - first.tick, deepM: animal.deepM, dry: 0, seen: views.map(() => 0), right: views.map(() => 0) }); continue; }
    const dry = pointsAt(state).filter((p) => p[1] > area.water_level_y);
    const seen = views.map((v) => dry.filter((p) => showsFrom(v.camera, p)));
    rows.push({ tick: state.tick - first.tick, deepM: animal.deepM, dry: dry.length, seen: seen.map((s) => s.length), right: seen.map((s) => s.filter((p) => p[0] > rightOfX).length) });
  }
  /** Of the whole skin, the share that shows from each camera at a tick. */
  const wholeAt = (tick: number): number[] => {
    const points = pointsAt(states[tick - 1]);
    return views.map((v) => points.filter((p) => showsFrom(v.camera, p)).length / points.length);
  };
  return { rows, views: views.map((v) => v.id), keys: views.map((v) => v.key), ticks: views.map((v) => v.state.tick), hz: config.clock.tickHz, rightOfX, stop, look: views.findIndex((v) => v.key === config.look.target), wholeAt };
}

/** The ticks at which every dry point of the animal afloat shows from every camera, right of the deck. */
const clear = (rows: Shown[]): Shown[] => rows.filter((r) => r.dry > 0 && r.deepM === 0 && r.seen.every((s) => s === r.dry) && r.right.every((s) => s === r.dry));

/** What is wrong with a tick as the tick of the stills: outside the clear row, outside the walker's stop, or not the one of both at which most of the skin shows from the look's camera. */
function tickFaults(run: Judged, tick: number): string[] {
  const both = clear(run.rows).filter((r) => r.tick >= run.stop.first && r.tick <= run.stop.last);
  const out: string[] = [];
  if (!clear(run.rows).some((r) => r.tick === tick)) out.push('not in the row');
  if (tick < run.stop.first || tick > run.stop.last) out.push('not in the stop');
  if (out.length > 0) return out;
  const share = run.wholeAt(tick)[run.look];
  if (both.some((r) => r.tick !== tick && run.wholeAt(r.tick)[run.look] >= share)) out.push('not the most');
  return out;
}

let played: Judged | undefined;
const play = (): Judged => (played ??= judged(sources));

describe('the alligator at the judged tick of the broken end', () => {
  it('is judged at the tick of the row and of the walker\'s stop at which most of its skin shows from the camera of the look', () => {
    const run = play();
    const row = clear(run.rows);
    const both = row.filter((r) => r.tick >= run.stop.first && r.tick <= run.stop.last);
    // The stop is a stop, the look's own view is one of the two, and the row and the stop share ticks.
    expect(run.stop.last).toBeGreaterThan(run.stop.first);
    expect(run.look).toBeGreaterThanOrEqual(0);
    expect(both.length).toBeGreaterThan(1);
    const tick = run.ticks[0];
    expect(tickFaults(run, tick)).toEqual([]);
    const shares = run.wholeAt(tick);
    console.log(`alligator, judged tick: ${tick} (${(tick / run.hz).toFixed(3)} s after the preset); the row is ticks ${row[0].tick} to ${row.at(-1)!.tick}, the walker's stop ticks ${run.stop.first} to ${run.stop.last}, both ticks ${both[0].tick} to ${both.at(-1)!.tick}; of the skin's points ${run.keys.map((key, i) => `${shares[i].toFixed(5)} show from ${key}`).join(' and ')}.`);
    // Broken: a tick before the row, a tick of the row past the stop, and a tick of both at which less shows.
    expect(tickFaults(run, row[0].tick - 1)).toContain('not in the row');
    expect(row.at(-1)!.tick).toBeGreaterThan(run.stop.last);
    expect(tickFaults(run, run.stop.last + 1)).toEqual(['not in the stop']);
    expect(tickFaults(run, both.find((r) => r.tick !== tick)!.tick)).toEqual(['not the most']);
  }, PLAY_MS);

  it('lies afloat right of the deck, its eye bumps, nostrils and scute tips in the frame and in view from both cameras, before it slides under', () => {
    const run = play();
    // Two judged views stand in the area of the pass, one on each camera of the layout there, and their stills are of one state.
    expect(run.views.length).toBe(2);
    expect(new Set(run.keys).size).toBe(2);
    expect(new Set(run.ticks).size).toBe(1);
    const afloat = run.rows.filter((r) => r.deepM === 0 && r.dry > 0);
    const row = clear(run.rows);
    // What lies dry afloat is the same few points at every tick: the pose afloat does not change as it glides.
    expect(new Set(afloat.map((r) => r.dry)).size).toBe(1);
    // There is such a row of ticks, unbroken, and it lasts to the last tick the animal lies afloat: then it slides under.
    expect(row.length).toBeGreaterThan(0);
    expect(row.at(-1)!.tick - row[0].tick).toBe(row.length - 1);
    expect(row.at(-1)!.tick).toBe(afloat.at(-1)!.tick);
    // Before that row something of it is still left of the deck's right edge or behind the planks; after it nothing lies dry, and at the end nothing shows.
    expect(run.rows.filter((r) => r.tick < row[0].tick && r.dry > 0).every((r) => r.right.some((s) => s < r.dry))).toBe(true);
    expect(run.rows.filter((r) => r.tick > row.at(-1)!.tick).every((r) => r.right.every((s) => s === 0) || r.deepM > 0)).toBe(true);
    expect(run.rows.at(-1)!.dry).toBe(0);
    const whole = run.wholeAt(row.at(-1)!.tick);
    // More of the whole body lies in view of each camera at the end of the row than at its start: the tail comes out from behind the deck.
    run.wholeAt(row[0].tick).forEach((share, i) => expect(whole[i]).toBeGreaterThan(share));
    console.log(`alligator, judged: dry points ${row[0].dry}; all of them show right of the deck (x over ${run.rightOfX}) from the cameras of ${run.keys.join(' and ')} (views ${run.views.join(', ')}) from tick ${row[0].tick} (${(row[0].tick / run.hz).toFixed(2)} s) to tick ${row.at(-1)!.tick} (${(row.at(-1)!.tick / run.hz).toFixed(2)} s) after the preset; of the whole skin ${whole.map((s) => (100 * s).toFixed(1)).join(' and ')} percent show at the last of them.`);

    // Broken: an animal that slides under as it passes the broken end. Nothing of it lies dry right of the deck at any tick.
    const under = structuredClone(sources);
    (under.config as unknown as { creatures: { alligator: { build: { underAfterPassM: number } } } }).creatures.alligator.build.underAfterPassM = 0;
    const sunk = judged(under);
    expect(clear(sunk.rows)).toEqual([]);
    expect(sunk.rows.some((r) => r.right.some((s) => s > 0))).toBe(false);

    // Broken: a deck ten times as wide. It hides the water where the animal glides, and no tick is clear.
    const wide = structuredClone(sources);
    const here = areasOf(wide).find((a) => a.id === alligatorNumbers(makeWorld(sources, systems)).beats.pass.area)!;
    const end = here.path.at(-1)!.p;
    const deck = here.solids.find((s) => !s.moves && s.shape === 'box' && s.size !== undefined && Math.abs(s.centre[1] + s.size[1] / 2 - end[1]) < SAME_M && between(s, [end[0], end[1] + 1, end[2]], [end[0], end[1] - 1, end[2]]))!;
    deck.size![0] *= 10;
    expect(clear(judged(wide).rows)).toEqual([]);
  }, PLAY_MS);
});
