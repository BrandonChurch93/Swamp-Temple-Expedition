// The far words of a thing that was let go do not lie across the thing they name (the deputy's note n3777 of
// Dec 10, 2026, 5:36 PM MT; the measure of the paper of n3771 on agent/hands-report).
// A hand lets go at the start of every unit at which it holds a thing, and in the states of the performer's whole
// take in which the thing that comes back to the hand is held and a thing let go stays within reach. From there he
// walks away in WAYS ways on the plan, and at the tick the far row first shows no point of the thing's own shape
// lies behind the sheet of the words as the engine turns it, from his eyes there and from further back.
// By code and without a draw, node alone.
import { resolve } from 'node:path';
import { expect, it } from 'vitest';
import { handHeld } from '../capture/hand-rest.ts';
import { facing } from '../core/letters.ts';
import { buildOf as performBuild } from '../perform/numbers.ts';
import { worldOf } from '../perform/perform-node.ts';
import { perform } from '../perform/take.ts';
import type { TickInputs, WorldState } from '../walk/contract.ts';
import { turnedBy } from '../walk/geometry.ts';
import { makeState, slotOf, stepState } from '../walk/state.ts';
import { allStates } from '../walk/table.ts';
import { lineLengthM } from './messages.ts';
import { HANDS, HAND_NAMES, buildOf, type HandName } from './numbers.ts';
import { isRound, kindOf, sizeOf } from './places.ts';
import type { HandsSlot } from './slot.ts';

type V = [number, number, number];
interface Pose { p: number[]; q: number[] }
interface Words { id: string; at: number[] | null; showing: boolean; text: string; letterHeightM: number }
interface Tool { id: string; name: string; returnPlace?: string }

const world = worldOf(resolve(import.meta.dirname, '..', '..'));
/** The case's own, none of them a number of the world: how the hand is held out as it lets go and at which ticks, how far back the measure is made again (m), how far apart the points of a thing's shape stand at most (m), how many ways he walks away and for how many seconds at most. */
const LET_GO_PITCH_DEG = -35;
const LET_GO_TICKS = { out: 6, open: 26, back: 30 };
const BACK_M = [0, 0.5, 1, 2];
const GRAIN_M = 0.01;
const WAYS = 8;
const FAR_SECONDS = 20;
const NO_CLOCK = 0;

const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V, b: V): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V): V => { const n = Math.hypot(a[0], a[1], a[2]); return [a[0] / n, a[1] / n, a[2] / n]; };

/** Whether the straight line from the eyes to a point is cut by a sheet (its middle, its two ways of length one, its half sizes) before the point. */
function cutBy(eyes: V, p: V, at: V, right: V, up: V, halfW: number, halfH: number): boolean {
  const n = cross(right, up);
  const d = sub(p, eyes);
  const den = dot(n, d);
  if (Math.abs(den) < 1e-12) return false;
  const t = dot(n, sub(at, eyes)) / den;
  if (!(t > 0 && t < 1)) return false;
  const x: V = [eyes[0] + d[0] * t - at[0], eyes[1] + d[1] * t - at[1], eyes[2] + d[2] * t - at[2]];
  return Math.abs(dot(x, right)) <= halfW && Math.abs(dot(x, up)) <= halfH;
}

/** The points of a box: its middle, its three ways of length one, its three sizes; no two neighbours further apart than the grain. */
function boxPoints(mid: V, ways: [V, V, V], size: V): V[] {
  const n = size.map((s) => Math.max(1, Math.ceil(s / GRAIN_M)));
  const points: V[] = [];
  for (let i = 0; i <= n[0]; i += 1) for (let j = 0; j <= n[1]; j += 1) for (let k = 0; k <= n[2]; k += 1) {
    const [a, b, c] = [(i / n[0] - 0.5) * size[0], (j / n[1] - 0.5) * size[1], (k / n[2] - 0.5) * size[2]];
    points.push([mid[0] + ways[0][0] * a + ways[1][0] * b + ways[2][0] * c, mid[1] + ways[0][1] * a + ways[1][1] * b + ways[2][1] * c, mid[2] + ways[0][2] * a + ways[1][2] * b + ways[2][2] * c]);
  }
  return points;
}

/** The points of a thing's own shape, turned as it lies. */
function shapeOf(tool: Tool, pose: Pose): V[] {
  const build = buildOf(world);
  const ways: [V, V, V] = [turnedBy([1, 0, 0], pose.q as never) as V, turnedBy([0, 1, 0], pose.q as never) as V, turnedBy([0, 0, -1], pose.q as never) as V];
  const mid = pose.p as V;
  if (kindOf(world, tool.id) === 'blade') {
    const [g, b] = [build.macheteGripM as V, build.macheteBladeM as V];
    const f = ways[2];
    const along = g[2] / 2 + b[2] / 2;
    return [...boxPoints(mid, ways, g), ...boxPoints([mid[0] + f[0] * along, mid[1] + f[1] * along, mid[2] + f[2] * along], ways, b)];
  }
  const size = sizeOf(world, tool as never) as V;
  if (isRound(world, tool as never)) {
    const r = Math.max(size[0], size[2]) / 2;
    return boxPoints(mid, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [2 * r, size[1], 2 * r]).filter((p) => Math.hypot(p[0] - mid[0], p[2] - mid[2]) <= r + 1e-9);
  }
  return boxPoints(mid, ways, size);
}

/** How many points of the thing lie behind the sheet of its words, from his eyes and from each distance further back. */
function behind(tool: Tool, pose: Pose, words: Words, eyes0: V): number[] {
  const shape = shapeOf(tool, pose);
  const at = words.at as V;
  const half = lineLengthM(world, words.text, words.letterHeightM) / 2;
  const away = unit([eyes0[0] - at[0], 0, eyes0[2] - at[2]]);
  return BACK_M.map((backM) => {
    const eyes: V = [eyes0[0] + away[0] * backM, eyes0[1], eyes0[2] + away[2] * backM];
    const turn = facing(at, eyes);
    return shape.filter((p) => cutBy(eyes, p, at, turn.right as V, turn.up as V, half, words.letterHeightM / 2)).length;
  });
}

it('the far words of a thing that was let go do not lie across the thing, from where he stands and from further back', () => {
  const config = world.sources.config;
  const lift = buildOf(world).wordsFarAboveEyesM;
  const hz = config.clock.tickHz;
  const head = { p: [0, config.walk.eyeHeightM, 0] as V, q: [0, 0, 0, 1] as [number, number, number, number] };
  const held = (hold: { yawDeg: number; pitchDeg: number; reachM: number }) => Object.fromEntries(HAND_NAMES.map((h) => [h, handHeld(h, head.p, 0, config.engine, hold)])) as TickInputs['hands'];
  const atRest = () => held({ yawDeg: 0, pitchDeg: 0, reachM: config.engine.desktopHandNearM });
  const heldOut = () => held({ yawDeg: 0, pitchDeg: LET_GO_PITCH_DEG, reachM: (config.engine as unknown as { desktopHandFarM: number }).desktopHandFarM });
  const grips = (open: HandName[]) => Object.fromEntries(HAND_NAMES.map((h) => [h, !open.includes(h)])) as TickInputs['grip'];
  const inputs = (hands: TickInputs['hands'], grip: TickInputs['grip']): TickInputs => ({ head, hands, grip, move: { forward: 0, right: 0, run: false }, turnDeg: 0 });
  const dropTicks = Math.ceil(config.messages.dropSeconds * hz);
  const slotAt = (state: WorldState): HandsSlot => slotOf<HandsSlot>(state, HANDS);
  const tools = world.table.tools as unknown as Tool[];
  const noReach = new Set(allStates(world.table).filter((s) => s.noReach === true).map((s) => s.id));
  const rested = (start: WorldState): WorldState => {
    let first = start;
    for (let i = 0; i < 4; i += 1) first = stepState(world, first, inputs(atRest(), grips([]))).state;
    return first;
  };
  /** The hands named let go: the state at the tick the dropped words (of the row named, or of any) first show, or null. */
  const letGo = (first: WorldState, open: HandName[], want: string | null): { state: WorldState; row: string } | null => {
    let state = first;
    const bound = first.tick + LET_GO_TICKS.back + dropTicks + 2 * hz;
    const shown = (): Words | undefined => (slotAt(state).messages as unknown as Words[]).find((m) => (want === null ? m.id.endsWith('.dropped') : m.id === want) && m.showing);
    while (!shown() && state.tick < bound) {
      const t = state.tick + 1 - first.tick;
      const now = t >= LET_GO_TICKS.back ? inputs(atRest(), grips(open)) : t >= LET_GO_TICKS.open ? inputs(heldOut(), grips(open)) : t >= LET_GO_TICKS.out ? inputs(heldOut(), grips([])) : inputs(atRest(), grips([]));
      state = stepState(world, state, now).state;
    }
    const words = shown();
    return words && words.at !== null ? { state, row: words.id } : null;
  };

  interface Case { where: string; open: HandName[]; tool: Tool; row: string; state: WorldState }
  const cases: Case[] = [];
  // A hand lets go at the start of every unit.
  for (const preset of Object.keys(config.units)) {
    let start: WorldState;
    try { start = makeState(world, config.seed, preset); } catch { continue; }
    const first = rested(start);
    if (!Object.values(slotAt(first).things).some((t) => t.place === 'hand')) continue;
    for (const hand of HAND_NAMES) {
      const got = letGo(first, [hand], null);
      const tool = got ? tools.find((t) => got.row === t.id + '.dropped') : undefined;
      if (got && tool && slotAt(got.state).things[tool.id].pose) cases.push({ where: preset + '.' + hand, open: [hand], tool, row: got.row, state: got.state });
    }
  }
  // The thing that comes back to the hand, in the states of the whole take in which a thing let go stays within reach.
  const back = tools.filter((t) => t.returnPlace === 'hand');
  const passed: string[] = [];
  const takes: { at: string; tool: Tool; state: WorldState }[] = [];
  perform(world, performBuild(world).wholeTake, config.seed, (_was, _inputs, state) => {
    const at = state.walker.table.at;
    if (passed.includes(at)) return;
    passed.push(at);
    for (const tool of back) if (state.walker.table.tools[tool.id] === 'hand' && !noReach.has(at)) takes.push({ at, tool, state });
  });
  for (const taken of takes) {
    const first = rested(taken.state);
    const open = HAND_NAMES.filter((h) => slotAt(first).hands[h].holds === taken.tool.id);
    const got = open.length > 0 ? letGo(first, open, taken.tool.id + '.dropped') : null;
    if (got && slotAt(got.state).things[taken.tool.id].pose) cases.push({ where: 'take ' + taken.at + '.' + open.join('+'), open, tool: taken.tool, row: got.row, state: got.state });
  }
  expect(cases.length).toBeGreaterThan(0);
  expect(back.every((t) => cases.some((c) => c.tool.id === t.id)), 'the thing that comes back to the hand has a case').toBe(true);

  // He walks away from each case; the measure is made at the tick the far row first shows.
  const across: string[] = [];
  const low: string[] = [];
  const shownBy: Record<string, number> = {};
  let rows = 0;
  for (const c of cases) {
    const farId = c.row + '.far';
    for (let k = 0; k < WAYS; k += 1) {
      const a = (k * 2 * Math.PI) / WAYS;
      const move = { forward: Math.cos(a), right: Math.sin(a), run: false };
      let state = c.state;
      const bound = c.state.tick + FAR_SECONDS * hz;
      let words: Words | undefined;
      while (state.tick < bound) {
        state = stepState(world, state, { ...inputs(atRest(), grips(c.open)), move }).state;
        words = (slotAt(state).messages as unknown as Words[]).find((m) => m.id === farId);
        if (words?.showing && words.at !== null) break;
      }
      const pose = slotAt(state).things[c.tool.id]?.pose as Pose | null | undefined;
      if (!(words?.showing && words.at !== null) || !pose) continue;
      shownBy[c.tool.id] = (shownBy[c.tool.id] ?? 0) + 1;
      const eyes = state.walker.head.p as V;
      const where = `${c.where} way ${k} (${c.tool.id}, tick ${state.tick}, ${state.walker.table.at})`;
      // The words stand over the height of his eyes by hands.build.wordsFarAboveEyesM at the least.
      if (!(words.at[1] - eyes[1] >= lift - 1e-9)) low.push(`${where}: the words stand ${words.at[1] - eyes[1]} m over his eyes`);
      const counts = behind(c.tool, pose, words, eyes);
      rows += counts.length;
      counts.forEach((n, i) => { if (n > 0) across.push(`${where}, ${BACK_M[i]} m back: ${n} points of the thing behind its words`); });
    }
  }
  // Every thing that has a case shows its far row on one way at the least.
  expect(Object.keys(shownBy).sort()).toEqual([...new Set(cases.map((c) => c.tool.id))].sort());
  expect(rows).toBeGreaterThan(0);
  expect(across, `rows across the thing: ${across.length} of ${rows}`).toEqual([]);
  expect(lift).toBeGreaterThan(0);
  expect(low).toEqual([]);
}, NO_CLOCK);
