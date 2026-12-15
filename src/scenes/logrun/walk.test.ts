// The far half walked in one walk with the hands of src/hands/ (the lead's note of Dec 3, 2026, 4:00 AM MT), a
// tick at a time in the page's own world (src/walk/systems.ts: the scenes, the hands, the creatures), from the
// sill of the log run to the boat and away. The walker's feet go by the move asked of the walk, his hands by inputs
// made by code and never further from his shoulder than a step is long; a tool comes into its hand where it rides.
// Every act on a thing is written down with the system that reported it: each once, by its one reporter (the
// ruling of 2:43 AM MT), with the hands' own shapes. Two things it does not walk, and says so: the fight with
// the spider is the creatures' (the table is stepped over it by the outline of the route); the round door is the
// gate's (he goes by the gate's own points, and the gate reports the gap). He puts the light back where it rides
// before the rings, since a hand must be free to close on one, as the outline has it.
import { describe, expect, it } from 'vitest';
import type { HandName, Shape, System, TickContext, TickInputs, World, WorldState } from '../../walk/contract.ts';
import { bottomOf, facing, headingOf, topOf, turned } from '../../walk/geometry.ts';
import { HAND_ACT } from '../../walk/marks.ts';
import { Stream } from '../../core/random.ts';
import { makeWorld, stepState, stillInputs } from '../../walk/state.ts';
import { actsFrom, startWalk, step as tableStep } from '../../walk/step.ts';
import { outlineOf } from '../../walk/table.ts';
import { gatherSystems } from '../../walk/systems.ts';
import type { Input } from '../../walk/types.ts';
import { HANDS, HAND_NAMES, handsOf, holding } from '../../hands/shapes.ts';
import { SEED, sources, stateIn, tableIn } from '../../../tests/scenes/checks.ts';
import type { Reach, ReachOf } from '../reach.ts';
import * as escape from '../escape/system.ts';
import * as gate from '../gate/system.ts';
import * as flooded from '../flooded/system.ts';
import * as heart from '../heart/system.ts';
import * as roots from '../roots/system.ts';
import * as sideroom from '../sideroom/system.ts';
import { areaOf, boundsOf, farBuild, statesOf } from './blockout.ts';
import { withHandAt } from './checks.ts';
import * as logrun from './system.ts';
import { BY_WALKER } from './words.ts';

/**
 * The acts of the walk by the table's own words, each named once: the walk below tells them in the route's order,
 * and an act the table does not have where he stands is a fault of the walk (`act`), so a word that is not the
 * table's cannot pass.
 */
const VERB = { cut: 'cut', light: 'light', read: 'read', take: 'take', hold: 'hold', stow: 'stow' } as const;
const THING = { rope: 'rope', roots: 'roots', murals: 'murals', thinRoots: 'thin roots', webs: 'webs', journal: 'journal', idol: 'idol' } as const;

interface Folder { UNIT: string; reach: ReachOf<never> }
const folders = [logrun, roots, flooded, sideroom, heart] as unknown as Folder[];
const folderOf = (state: string): Folder | undefined => folders.find((f) => state.startsWith(`${f.UNIT}.`));

interface Said { by: string; input: Input }

/** Every system with each act it reports written down under its name. */
function spied(systems: readonly System[], log: Said[]): System[] {
  return systems.map((system) => ({
    ...system,
    step: (slot: unknown, tick: TickContext) => system.step(slot, { ...tick, act: (input, where) => { log.push({ by: system.name, input }); return tick.act(input, where); } }),
  }));
}

const cfg = sources.config;
const handsBuild = (cfg.hands as unknown as { build: { swingMinSpeedMps: number; lanternUpBelowEyesM: number; reachM: number; bladeThing: string; lightThing: string; sheathAtM: number[] } }).build;
/** An arm: a hand is never further from the shoulder (a point below the eyes) than a step is long. */
const ARM = farBuild(sources).armStepLengths * (cfg.walk.stepLengthM as number);
const turnTo = (from: number, to: number): number => ((((to - from) % 360) + 540) % 360) - 180;

/** The point of a shape nearest to a point, kept a little inside its faces. */
function nearestIn(shape: Shape, p: readonly number[], inM: number): number[] {
  const clamp = (v: number, lo: number, hi: number): number => (lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v)));
  const y = clamp(p[1], bottomOf(shape) + inM, topOf(shape) - inM);
  if (shape.kind === 'round') {
    const [dx, dz] = [p[0] - shape.centre[0], p[2] - shape.centre[2]];
    const far = Math.hypot(dx, dz);
    const r = Math.max(0, shape.radiusM - inM);
    const k = far > r && far > 0 ? r / far : 1;
    return [shape.centre[0] + dx * k, y, shape.centre[2] + dz * k];
  }
  const [lx, lz] = turned(p[0] - shape.centre[0], p[2] - shape.centre[2], -shape.turnYDeg);
  const [cx, cz] = [clamp(lx, -shape.size[0] / 2 + inM, shape.size[0] / 2 - inM), clamp(lz, -shape.size[2] / 2 + inM, shape.size[2] / 2 - inM)];
  const [wx, wz] = turned(cx, cz, shape.turnYDeg);
  return [shape.centre[0] + wx, y, shape.centre[2] + wz];
}

export interface Walked { faults: string[]; trail: string[]; heard: { act: string; by: string }[]; setBacks: number; ticks: number; notes: string[]; jumped: string[]; openTicks: number; shutTicks: number }

/** The one walk. `systems`: the world's systems (a broken copy hands in others). */
export function walkTheFarHalf(systems: readonly System[], say: (line: string) => void = () => undefined, haltOnFault = false): Walked {
  const faults: string[] = [];
  const HALT = new Error('halt');
  const check = (): void => { if (haltOnFault && faults.length > 0) throw HALT; };
  const notes: string[] = [];
  /** The rows of the table that are stepped and not walked: the fight, which is the creatures' to walk. */
  const jumped: string[] = [];
  const log: Said[] = [];
  const w: World = makeWorld(sources, spied(systems, log));
  const first = statesOf(w.table, sources, logrun.UNIT)[0].id;
  let s: WorldState = stateIn(logrun.UNIT, tableIn(first), w);
  const REST = stillInputs(w);
  /** The water of the way out as the escape's slot has it, and the most a room's water rises in a tick. */
  const wetOf = (state: WorldState): escape.EscapeSlot => state.slots[escape.UNIT] as escape.EscapeSlot;
  /** How the gate's door stands when nothing is seen through it any more (src/scenes/gate/system.ts, DoorState). */
  const SHUT_FOR_GOOD: gate.DoorState['stands'] = 'shut for good';
  const mostRise = Math.max(...escape.roomsOf(w).map((room) => room.riseMps)) * w.tickSeconds;
  /** The most the one sheet moves in a tick anywhere: the fastest tick of its eased climb to a room's floor (the lead's ruling of 11:18 AM MT). */
  const mostClimb = escape.EASE_PEAK * (sources.config.units as unknown as Record<string, { build: { sheetClimbMps: number } }>)[escape.UNIT].build.sheetClimbMps * w.tickSeconds;
  const grip: Record<HandName, boolean> = { main: false, other: false };
  /** Where a hand is asked to be: a point of the world, a point of the rig's frame, or at rest. */
  const abs: Partial<Record<HandName, number[]>> = {};
  const rel: Partial<Record<HandName, number[]>> = {};
  let headDown = 0;
  const trail: string[] = [];
  const heard: { act: string; by: string }[] = [];
  let setBacks = 0;
  // The sheet at the round door (the lead's ruling of Dec 3, 2026, 11:58 AM MT): the states in which he is through the
  // gap, the height the sheet last stood at inside, and the ticks counted with the door open and with it shut for good.
  const outside = gate.shutRows(w).shut;
  let [stoodInside, openTicks, shutTicks] = [NaN, 0, 0];
  const eyes = (): number[] => [...s.walker.head.p];
  /** An act that changes no state (a row of the table's free acts: a hand drawn through the water on its way to a ring) is no fault beside another. */
  const changesNone = (i: Input): boolean => w.table.free.some((r) => r.verb === i.verb && r.thing === i.thing);

  /** Where each hand is, in the rig's frame: it goes toward where it is asked at a speed below a swing's, or at a swing's and a half. */
  const cur: Record<HandName, number[]> = { main: [...REST.hands.main.p], other: [...REST.hands.other.p] };
  const fast: Record<HandName, boolean> = { main: false, other: false };
  const swing = handsBuild.swingMinSpeedMps * w.tickSeconds;
  const shoulder = (): number[] => [0, cfg.walk.eyeHeightM - headDown - handsBuild.lanternUpBelowEyesM / 2, 0];
  const inRig = (p: readonly number[]): number[] => withHandAt(REST, s.walker.rig, HAND_NAMES[0], p).hands[HAND_NAMES[0]].p;
  const asked = (h: HandName): number[] => (abs[h] ? inRig(abs[h]!) : rel[h] ? [...rel[h]!] : REST.hands[h].p.map((v, i) => (i === 1 ? v - headDown : v)));
  const there = (h: HandName): boolean => Math.hypot(...asked(h).map((v, i) => v - cur[h][i])) < 1e-9;

  const step = (move: { forward: number; right: number; run: boolean } = { forward: 0, right: 0, run: false }, turnDeg = 0): void => {
    let inputs: TickInputs = { ...REST, move, turnDeg };
    if (headDown > 0) inputs = { ...inputs, head: { ...inputs.head, p: [inputs.head.p[0], inputs.head.p[1] - headDown, inputs.head.p[2]] } };
    for (const h of HAND_NAMES) {
      const to = asked(h);
      const far = Math.hypot(...to.map((v, i) => v - cur[h][i]));
      const most = (fast[h] ? 1.5 : 0.5) * swing;
      cur[h] = far <= most ? to : cur[h].map((v, i) => v + ((to[i] - v) * most) / far);
      const off = Math.hypot(...cur[h].map((v, i) => v - shoulder()[i]));
      if (off > ARM + 1e-6) faults.push(`tick ${s.tick}, ${s.walker.table.at}: the ${h} hand is ${off.toFixed(2)} m from the shoulder, further than an arm`);
      inputs = { ...inputs, hands: { ...inputs.hands, [h]: { ...inputs.hands[h], p: [...cur[h]] } } };
    }
    inputs = { ...inputs, grip: { ...grip } };
    const [wasWet, wasFeet] = [wetOf(s), s.walker.feet[1]];
    const stepped = stepState(w, s, inputs);
    s = stepped.state;
    // The water of the way out as he walks it (the lead's rulings of Dec 3, 2026, 10:04 and 11:18 AM MT): it never
    // falls; the one sheet moves at once nowhere, by no more in a tick than the fastest tick of its climb; and no
    // sheet stands over his feet at once: it is never deeper there in one tick than it was, by more than his feet
    // went down and a tick of the fastest room's rise. A set-back starts the room's water again and is counted apart.
    const nowWet = wetOf(s);
    if (wasWet.water >= 0 && nowWet.water >= 0 && !stepped.events.some((e) => e.kind === 'setBack')) {
      if (nowWet.surfaceYM < wasWet.surfaceYM - 1e-12) faults.push(`tick ${s.tick}, ${s.walker.table.at}: the water of the way out falls from ${wasWet.surfaceYM.toFixed(3)} to ${nowWet.surfaceYM.toFixed(3)}`);
      if (nowWet.surfaceYM > wasWet.surfaceYM + mostClimb + 1e-9) faults.push(`tick ${s.tick}, ${s.walker.table.at}: the sheet of the way out moves at once, from ${wasWet.surfaceYM.toFixed(3)} to ${nowWet.surfaceYM.toFixed(3)}`);
      const [was, is] = [Math.max(0, wasWet.surfaceYM - wasFeet), nowWet.surfaceYM - s.walker.feet[1]];
      if (is > was + Math.max(0, wasFeet - s.walker.feet[1]) + mostRise + 1e-9) faults.push(`tick ${s.tick}, ${s.walker.table.at}: the water stands ${is.toFixed(3)} m over his feet at once, and stood ${was.toFixed(3)} m over them a tick before`);
    }
    // Once he is through the gap of the round door the sheet stays drawn as it stood, neither falling nor stepping,
    // for as long as the door still stands open; when the door is shut for good it is drawn no more (the escape
    // reads the door a tick late, so the first such tick is let be). And he does not wade outside the door.
    if (outside.has(s.walker.table.at)) {
      const door = gate.doorState(s.slots[gate.UNIT] as gate.GateSlot, w).stands;
      const sheet = escape.waterOf(nowWet, w);
      if (door !== SHUT_FOR_GOOD) {
        openTicks += 1;
        // The tick of the squeeze itself is the last in which the sheet rises, by no more than a tick of its rise.
        if (openTicks === 1 && nowWet.surfaceYM >= stoodInside && nowWet.surfaceYM <= stoodInside + mostRise) stoodInside = nowWet.surfaceYM;
        if (sheet.length !== 1) faults.push(`tick ${s.tick}, ${s.walker.table.at}: he is through the gap, the round door stands open (${door}), and the sheet of the way out is drawn no more`);
        else if (nowWet.surfaceYM !== stoodInside) faults.push(`tick ${s.tick}, ${s.walker.table.at}: he is through the gap, the round door stands open (${door}), and the sheet moved from ${stoodInside} to ${nowWet.surfaceYM}`);
      } else {
        shutTicks += 1;
        if (shutTicks > 1 && sheet.length > 0) faults.push(`tick ${s.tick}, ${s.walker.table.at}: the round door is shut for good and the sheet of the way out is still drawn`);
      }
      if (s.walker.waterYM !== null) faults.push(`tick ${s.tick}, ${s.walker.table.at}: he is through the gap and stands in water`);
    } else if (nowWet.water >= 0) stoodInside = nowWet.surfaceYM;
    for (const e of stepped.events) {
      // The trail is the way through the table's states: an act that changes none (a row of the free acts) is not on it.
      if (e.kind === 'table' && e.act !== undefined && !w.table.free.some((r) => r.id === e.act) && trail[trail.length - 1] !== e.act) trail.push(e.act);
      if (e.kind === 'setBack') setBacks += 1;
    }
  };
  /** The hands come to where they are asked. */
  const settle = (): void => { for (let i = 0; i < 600 && !HAND_NAMES.every(there); i += 1) step(); };
  const still = (ticks: number): void => { for (let i = 0; i < ticks; i += 1) step(); };

  /** The feet go toward a point of the plan until they are near it; false if they do not come there. */
  const go = (p: readonly number[], o: { run?: boolean; nearM?: number; maxTicks?: number; until?: () => boolean; turning?: boolean } = {}): boolean => {
    const nearM = o.nearM ?? 0.05;
    for (let i = 0; i < (o.maxTicks ?? 3000); i += 1) {
      if (o.until?.()) return true;
      const [dx, dz] = [p[0] - s.walker.feet[0], p[2] - s.walker.feet[2]];
      const far = Math.hypot(dx, dz);
      if (far <= nearM) return true;
      const speed = (o.run ? cfg.walk.runSpeedMps : cfg.walk.wadeSpeedMps) * w.tickSeconds;
      // He turns at the speed of the smooth turn, and walks once he faces the way.
      const turn = turnTo(s.walker.rig.yawDeg, headingOf(dx, dz));
      const most = cfg.walk.turn.smoothDegreesPerSecond * w.tickSeconds;
      // `turning`: he does not stand to turn. He goes straight for the point by the move asked of the walk, forward and
      // to the side as he then faces, while the rig comes round at the same speed of the smooth turn.
      if (Math.abs(turn) > most && o.turning) {
        const yaw = s.walker.rig.yawDeg + Math.sign(turn) * most;
        const [[fx, fz], [rx, rz]] = [facing(yaw), turned(1, 0, yaw)];
        const share = Math.min(1, far / speed);
        step({ forward: ((dx * fx + dz * fz) / far) * share, right: ((dx * rx + dz * rz) / far) * share, run: o.run === true }, Math.sign(turn) * most);
      } else if (Math.abs(turn) > most) step(undefined, Math.sign(turn) * most);
      else step({ forward: Math.min(1, far / speed), right: 0, run: o.run === true }, turn);
    }
    return false;
  };
  const goOr = (p: readonly number[], o: Parameters<typeof go>[1] = {}): void => { if (!go(p, o)) faults.push(`${s.walker.table.at}: the feet at (${s.walker.feet.map((v) => v.toFixed(2)).join(', ')}) do not come to (${p.map((v) => v.toFixed(2)).join(', ')})`); };

  /** The acts heard since `from`, each written down; one that is not `want` by `by` once is a fault. */
  const heardSince = (from: number, verb: string, thing: string, by: string): void => {
    const got = log.slice(from).filter((x) => x.input.verb === verb && x.input.thing === thing);
    for (const x of got) heard.push({ act: `${verb} ${thing}`, by: x.by });
    if (got.length !== 1) faults.push(`${s.walker.table.at}: ${verb} ${thing} reported ${got.length} times (${got.map((x) => x.by).join(', ')})`);
    else if (got[0].by !== by) faults.push(`${verb} ${thing}: reported by ${got[0].by}, and it is for ${by} to report`);
    const others = log.slice(from).filter((x) => x.input.thing !== undefined && !(x.input.verb === verb && x.input.thing === thing) && !changesNone(x.input));
    for (const x of others) faults.push(`${s.walker.table.at}: ${x.by} also reported ${x.input.verb} ${x.input.thing} while the hands did ${verb} ${thing}`);
  };

  /** A tool comes into its hand where it rides, or goes back there: the hands' acts `hold` and `stow`. */
  const handFor = (tool: string): HandName => { const given = cfg.hands.items[tool]?.hand; return HAND_NAMES.includes(given as HandName) ? (given as HandName) : HAND_NAMES[0]; };
  const atRide = (tool: string, verb: string, close: boolean): void => {
    const hand = handFor(tool);
    const from = log.length;
    const ride = handsOf(s).rides[tool];
    if (!ride) { faults.push(`${verb} ${tool}: it rides nowhere`); return; }
    abs[hand] = [...ride];
    settle();
    grip[hand] = close;
    still(2);
    delete abs[hand];
    settle();
    heardSince(from, verb, tool, HANDS);
    if ((holding(handsOf(s))[hand] === tool) !== close) faults.push(`${verb} ${tool}: the ${hand} hand ${close ? 'does not hold' : 'still holds'} it`);
    check();
  };
  const hold = (tool: string): void => atRide(tool, VERB.hold, true);
  const stow = (tool: string): void => atRide(tool, VERB.stow, false);

  /** An act on a thing of the folder the walker stands in, done by the hands with their own shapes. */
  const act = (verb: string, thing: string, o: { stay?: boolean } = {}): void => {
    const bend = ((cfg.walk.walkSpeedMps as number) * w.tickSeconds) / 2;
    const rowAt = (): ReturnType<typeof actsFrom>[number] | undefined => actsFrom(w.table, s.walker.table.at).find((r) => r.verb === verb && r.thing === thing);
    // A thing that is reached only with the head under the water: where he stays and the state has no such act yet, his head goes down until it has.
    for (let i = 0; o.stay === true && !rowAt() && i < 600 && headDown + bend < cfg.walk.eyeHeightM - ARM; i += 1) { headDown += bend; step(); }
    const at = s.walker.table.at;
    const folder = folderOf(at);
    const row = rowAt();
    if (!folder || !row) { faults.push(`${at}: no row for ${verb} ${thing}`); return; }
    const reaches = (): Reach[] => folder.reach(s.slots[folder.UNIT] as never, w).filter((r) => r.verb === verb && r.thing === thing);
    if (reaches().length === 0) { faults.push(`${at}: ${folder.UNIT} hands in no shape for ${verb} ${thing}`); return; }
    const tool = row.needs?.inHand?.[0];
    const hand = tool === undefined ? HAND_NAMES.find((h) => holding(handsOf(s))[h] === null) ?? HAND_NAMES[0] : handFor(tool);
    if (tool !== undefined && holding(handsOf(s))[hand] !== tool) { faults.push(`${at}: ${verb} ${thing} needs the ${tool} in the ${hand} hand`); return; }
    const inM = handsBuild.sheathAtM[0] / 2;
    /** The nearest point of the nearest shape, from the shoulder. */
    const aim = (): { reach: Reach; p: number[] } => {
      const from = [eyes()[0], eyes()[1] - handsBuild.lanternUpBelowEyesM / 2, eyes()[2]];
      return reaches().map((reach) => ({ reach, p: nearestIn(reach.shape, from, inM) })).sort((a, b) => Math.hypot(...a.p.map((v, i) => v - from[i])) - Math.hypot(...b.p.map((v, i) => v - from[i])))[0];
    };
    // He walks up to it until it is well within an arm.
    const sh = (): number[] => [eyes()[0], eyes()[1] - handsBuild.lanternUpBelowEyesM / 2, eyes()[2]];
    const began = log.length;
    let early = false;
    for (let i = 0; o.stay !== true && i < 2400 && Math.hypot(...aim().p.map((v, j) => v - sh()[j])) > ARM * 0.8; i += 1) {
      const p = aim().p;
      const before = [...s.walker.feet];
      const [dx, dz] = [p[0] - s.walker.feet[0], p[2] - s.walker.feet[2]];
      // He turns at half the smooth turn's speed: a blade swept round by a quick turn is a swing by the hands' own measure.
      const turn = turnTo(s.walker.rig.yawDeg, headingOf(dx, dz));
      const most = (cfg.walk.turn.smoothDegreesPerSecond * w.tickSeconds) / 2;
      if (Math.abs(turn) > most) { step(undefined, Math.sign(turn) * most); continue; }
      step({ forward: 0.5, right: 0, run: false }, turn);
      if (s.walker.table.at !== at) { early = true; break; }
      if (Math.hypot(s.walker.feet[0] - before[0], s.walker.feet[2] - before[2]) < 1e-6 && i > 2) break;
    }
    if (early) {
      // A blade in the hand that meets the thing at a swing's speed while he walks up has cut it: over a step's rise the hand jumps with the body.
      if (tool === undefined) { faults.push(`${at}: walking up to ${verb} ${thing} the table went on to ${s.walker.table.at}`); return; }
      notes.push(`${at}: ${verb} ${thing} was done by the ${tool} carried into it while he walked up, at (${s.walker.feet.map((v) => v.toFixed(2)).join(', ')})`);
      heardSince(began, verb, thing, folder.UNIT);
      check();
      return;
    }
    // Where it lies lower than an arm reaches (a ring under the water, a book on a slab), he bends down to it: the head goes down at half a walk's speed.
    for (let i = 0; i < 600 && Math.hypot(...aim().p.map((v, j) => v - sh()[j])) > ARM * 0.8 && aim().p[1] < sh()[1] - bend && headDown + bend < cfg.walk.eyeHeightM - ARM; i += 1) { headDown += bend; step(); }
    const { reach, p } = aim();
    if (Math.hypot(...p.map((v, j) => v - sh()[j])) > ARM) { faults.push(`${at}: ${verb} ${thing} is ${Math.hypot(...p.map((v, j) => v - sh()[j])).toFixed(2)} m from the shoulder at (${s.walker.feet.map((v) => v.toFixed(2)).join(', ')}), out of an arm's reach`); return; }
    const from = log.length;
    const reporter = reach.by === 'hands' ? HANDS : folder.UNIT;
    // A hand that closes within the hands' reach of a tool where it rides takes that tool: an open hand closes on a point of the shape clear of both.
    const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(...a.map((v, i) => v - b[i]));
    const clearOfRides = (x: readonly number[]): boolean => Object.entries(handsOf(s).rides).every(([name, at]) => holding(handsOf(s))[handFor(name)] === name || far(x, at) > handsBuild.reachM * 1.1);
    const open = Array.from({ length: 11 }, (_, i) => p.map((v, j) => v + ((reach.shape.centre[j] - v) * i) / 10)).find((x) => clearOfRides(x) && far(x, sh()) <= ARM);
    if (tool === undefined && !open) { faults.push(`${at}: no point of ${thing} within an arm that is clear of a tool where it rides`); return; }
    if (reach.by === 'hands') {
      // An act of gripping: the free hand comes to the thing open, and closes on it.
      abs[hand] = open!; settle(); grip[hand] = true; still(4);
      delete abs[hand]; settle();
    } else if (tool !== undefined) {
      // The tool itself comes to the point, as the hands' slot has it in the hand: the middle of the blade, the light.
      const slot = handsOf(s);
      const g = slot.hands[hand].pose.p;
      const held = slot.blade?.hand === hand ? slot.blade.from.map((v, i) => (v + slot.blade!.tip[i]) / 2) : slot.light?.hand === hand ? slot.light.at : g;
      const goal = p.map((v, i) => v - (held[i] - g[i]));
      if (tool === handsBuild.lightThing) {
        goal[1] = Math.max(goal[1], eyes()[1] - handsBuild.lanternUpBelowEyesM / 2);
        abs[hand] = goal; settle(); still(6);
      } else {
        // The blade comes to the shape below the speed of a swing, which cuts nothing; then it swings through it, to and fro.
        abs[hand] = goal; settle(); still(2);
        if (log.slice(from).some((x) => x.input.thing !== undefined && !changesNone(x.input))) faults.push(`${at}: ${verb} ${thing} was reported with the blade brought in below the speed of a swing`);
        fast[hand] = true;
        for (let i = 0; i < 8 && s.walker.table.at === at; i += 1) { abs[hand] = [goal[0], goal[1] + (i % 2 === 0 ? 0.75 : -0.75) * swing, goal[2]]; step(); }
        fast[hand] = false;
      }
      delete abs[hand]; settle();
    } else {
      // An empty hand on a mechanism: it comes into the shape open, closes in it, and lets go.
      abs[hand] = open!; settle(); grip[hand] = true; still(4);
      grip[hand] = false; delete abs[hand]; settle();
    }
    while (headDown > 0) { headDown = Math.max(0, headDown - bend); step(); }
    heardSince(from, verb, thing, reporter);
    say(`${at}: ${verb} ${thing} -> ${s.walker.table.at} feet (${s.walker.feet.map((v) => v.toFixed(2)).join(', ')}) tick ${s.tick}`);
    check();
  };

  try {
  // THE LOG RUN. The tools come into the hands at the sill; the first rope is cut from there.
  hold(handsBuild.bladeThing);
  hold(handsBuild.lightThing);
  act(VERB.cut, THING.rope);
  say(`after the rope: ${s.walker.table.at} ${JSON.stringify(s.walker.feet)} trail ${trail.join(' | ')}`);
  // The log whose rope was cut lies dead on the axis; the two others swing and wait for nobody. He goes by the
  // lane beside them, and looks ahead: a go that a log would end is not taken, and he waits a tick instead.
  const tryGo = (p: readonly number[], o: Parameters<typeof go>[1] = {}): boolean => {
    for (let waited = 0; waited < 1200; waited += 1) {
      const saved = { s, cur: { main: [...cur.main], other: [...cur.other] }, trail: trail.length, log: log.length, faults: faults.length, setBacks };
      // A go that a log ends is over at that tick.
      const came = go(p, { ...o, until: () => setBacks > saved.setBacks });
      if (came && setBacks === saved.setBacks) { if (waited > 0) notes.push(`waited ${waited} ticks before the go to (${p.map((v) => v.toFixed(2)).join(', ')})`); return true; }
      s = saved.s; cur.main = saved.cur.main; cur.other = saved.cur.other; trail.length = saved.trail; log.length = saved.log; faults.length = saved.faults; setBacks = saved.setBacks;
      step();
    }
    faults.push(`${s.walker.table.at}: no tick in 1200 at which the go to (${p.map((v) => v.toFixed(2)).join(', ')}) is not ended by a log`);
    return false;
  };
  const body = cfg.walk.bodyWidthM;
  const clear = body / 2 + body / 20;
  const logs = (logrun.system.moving?.(s.slots[logrun.UNIT] as never, s.tick, w)?.shapes ?? []).filter((m) => m.shape.kind === 'box');
  const swinging = logs.filter((m) => m.touch).map((m) => m.shape as Extract<Shape, { kind: 'box' }>).sort((a, b) => b.centre[2] - a.centre[2]);
  const [zNear, zFar] = [Math.max(...logs.map((m) => m.shape.centre[2] + (m.shape as Extract<Shape, { kind: 'box' }>).size[2] / 2)), Math.min(...logs.map((m) => m.shape.centre[2] - (m.shape as Extract<Shape, { kind: 'box' }>).size[2] / 2))];
  // The lane: beside the solids that stand at the left of the logs' stretch and of the stretch behind it as long again.
  const leftFaces = w.ground.solids.map((x) => x.shape).filter((x): x is Extract<Shape, { kind: 'box' }> => x.kind === 'box' && x.centre[0] < 0 && x.centre[2] - x.size[2] / 2 < zNear && x.centre[2] + x.size[2] / 2 > zFar - (zNear - zFar) / 2 && topOf(x) > 0 && bottomOf(x) < cfg.walk.eyeHeightM).map((x) => x.centre[0] + x.size[0] / 2);
  const lane = Math.max(...leftFaces) + clear;
  say(`lane ${lane} swinging ${JSON.stringify(swinging.map((x) => x.centre[2]))} zNear ${zNear} zFar ${zFar}`);
  goOr([lane, 0, zNear + clear]);
  let stop = swinging[0].centre[2] + swinging[0].size[2] / 2 + clear;
  goOr([lane, 0, stop]);
  for (let i = 0; i < swinging.length; i += 1) {
    const out = swinging[i].centre[2] - swinging[i].size[2] / 2 - clear;
    const next = swinging[i + 1] ? swinging[i + 1].centre[2] + swinging[i + 1].size[2] / 2 + clear : out;
    stop = Math.min(out, next) === out && next > out ? (out + next) / 2 : out;
    tryGo([lane, 0, stop]);
    say(`past log ${i}: ${s.walker.table.at} feet ${JSON.stringify(s.walker.feet)} setBacks ${setBacks} notes ${notes.join('; ')}`);
  }
  const pathOf = (unit: string): number[][] => areaOf(sources, unit).path.map((x) => [...x.p]);
  const where = (): string => `${s.walker.table.at} feet (${s.walker.feet.map((v) => v.toFixed(2)).join(', ')}) tick ${s.tick}`;
  // Out of the lane, onto the axis behind the piers, and on into the hall of roots.
  const rootsPath = pathOf(roots.UNIT);
  goOr([lane, 0, zFar - (zNear - zFar) / 4]);
  goOr(rootsPath[0], { until: () => folderOf(s.walker.table.at)?.UNIT === roots.UNIT });
  say(`in the roots: ${where()} trail ${trail.join(' | ')}`);
  // THE HALL OF ROOTS.
  act(VERB.cut, THING.roots);
  act(VERB.light, THING.murals);
  say(`after the murals: ${where()} trail ${trail.slice(-3).join(' | ')}`);
  goOr(rootsPath[2], { until: () => actsFrom(w.table, s.walker.table.at).some((r) => r.verb === VERB.cut && r.thing === THING.thinRoots) });
  act(VERB.cut, THING.thinRoots);
  say(`after the thin roots: ${where()} trail ${trail.slice(-3).join(' | ')}`);
  goOr(rootsPath[3], { until: () => actsFrom(w.table, s.walker.table.at).some((r) => r.verb === VERB.cut && r.thing === THING.webs) });
  act(VERB.cut, THING.webs);
  say(`after the webs: ${where()} trail ${trail.slice(-3).join(' | ')}`);
  // THE FIGHT IS THE CREATURES' (the ruling of 2:43 AM MT: `hit spider` and `light spider` are theirs, and their own
  // test walks it). Here the table is stepped by the outline of the route until the creature is down, the tools as
  // they are in the hands; every system but the hands' takes its slot from that table, and the walker stands where he is.
  {
    const inputs = outlineOf(w.table);
    let t = startWalk(w.table, SEED).walker;
    let i = 0;
    for (; i < inputs.length && t.at !== s.walker.table.at; i += 1) { const r = tableStep(w.table, t, inputs[i]); if (!r.ok) break; t = r.walker; }
    let table = s.walker.table;
    for (; i < inputs.length; i += 1) {
      const from = table.at;
      const r = tableStep(w.table, table, inputs[i]);
      if (!r.ok) { faults.push(`${from}: the outline stops in the fight: ${r.why}`); break; }
      table = r.walker;
      if (r.act !== undefined) jumped.push(r.act);
      if (actsFrom(w.table, from).find((x) => x.id === r.act)?.toWhenDown === table.at) break;
    }
    const walker = { ...s.walker, table };
    const slots: WorldState['slots'] = { ...s.slots };
    for (const sys of w.systems) if (sys.name !== HANDS) slots[sys.name] = sys.make({ world: w, seed: SEED, preset: roots.UNIT, table, walker, stream: (part?: string) => new Stream(SEED, `${sys.name}/walk/${part ?? ''}`) });
    s = { ...s, walker, slots };
    trail.push(...jumped);
    notes.push(`the fight, stepped in the table and not walked: ${jumped.join(' | ')}`);
  }
  const unitNow = (): string | undefined => folderOf(s.walker.table.at)?.UNIT;
  const along = (points: readonly (readonly number[])[], until: () => boolean = () => false, o: Parameters<typeof go>[1] = {}): void => { for (const p of points) { if (until()) return; goOr(p, { ...o, until }); } };
  along(rootsPath.slice(-2));
  // THE FLOODED ROOM. The lantern goes back where it rides, so that a hand is free for the rings.
  const floodedPath = pathOf(flooded.UNIT);
  along(floodedPath.slice(0, 1), () => unitNow() === flooded.UNIT);
  say(`in the flooded room: ${where()} trail ${trail.slice(-3).join(' | ')}`);
  stow(handsBuild.lightThing);
  const flat = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[2] - b[2]);
  const ringShapes = flooded.reach(s.slots[flooded.UNIT] as never, w);
  const walkCentre = (r: { verb: string; thing: string }): number[] => [...(ringShapes.find((x) => x.verb === r.verb && x.thing === r.thing)?.shape.centre ?? [0, 0, 0])];
  const rings = flooded.ringsOf(sources, w.table).map((r) => ({ ...r, stop: floodedPath.reduce((best, p, i) => (flat(p, walkCentre(r)) < flat(floodedPath[best], walkCentre(r)) ? i : best), 0) })).sort((a, b) => a.stop - b.stop);
  let stopAt = 0;
  rings.forEach((ring, k) => {
    along(floodedPath.slice(stopAt, ring.stop + 1));
    stopAt = ring.stop + 1;
    // The first ring lies under the water: he stands at its stop, a body's width across, and bends down to it.
    act(ring.verb, ring.thing, { stay: k === 0 });
    say(`ring ${k + 1}: ${where()} trail ${trail.slice(-3).join(' | ')}`);
  });
  // THE SIDE ROOM, and back.
  const sidePath = pathOf(sideroom.UNIT);
  const journal = (): boolean => actsFrom(w.table, s.walker.table.at).some((r) => r.verb === VERB.read);
  const sideWalked: number[][] = [[...s.walker.feet]];
  for (const p of sidePath) { if (unitNow() === sideroom.UNIT && sideWalked.length > 2) break; goOr(p); sideWalked.push([...p]); }
  say(`in the side room: ${where()} trail ${trail.slice(-3).join(' | ')}`);
  if (journal()) act(VERB.read, THING.journal); else faults.push(`${s.walker.table.at}: the journal cannot be read here`);
  along([...sideWalked].reverse(), () => unitNow() === flooded.UNIT);
  say(`back in the flooded room: ${where()} trail ${trail.slice(-3).join(' | ')}`);
  // THE HEART.
  const heartPath = pathOf(heart.UNIT);
  along(floodedPath.slice(stopAt));
  along(heartPath, () => actsFrom(w.table, s.walker.table.at).some((r) => r.verb === VERB.cut));
  say(`in the heart: ${where()} trail ${trail.slice(-3).join(' | ')}`);
  act(VERB.cut, THING.roots);
  stow(handsBuild.bladeThing);
  act(VERB.take, THING.idol);
  say(`with the idol: ${where()} trail ${trail.slice(-3).join(' | ')} tools ${JSON.stringify(s.walker.table.tools)}`);
  // THE ESCAPE. He runs the layout's way out, the idol in his hand and both tools where they ride.
  const way = escape.wayOut(sources);
  // He does not stand to turn on the way out: the water of a room rises while he waits, at the altar too (the lead's ruling of 9:00 AM MT).
  const run = { run: true, nearM: body / 2, turning: true };
  const room = boundsOf(areaOf(sources, logrun.UNIT));
  const inRoom = (p: readonly number[]): boolean => p[0] >= room.min[0] && p[0] <= room.max[0] && p[2] >= room.min[2] && p[2] <= room.max[2];
  const firstIn = way.findIndex(inRoom);
  const lastIn = way.length - 1 - [...way].reverse().findIndex(inRoom);
  along(way.slice(1, firstIn + 1), () => false, run);
  say(`at the log run again: ${where()} trail ${trail.slice(-4).join(' | ')} setBacks ${setBacks}`);
  // Down the log run by the lane he came in by, looking ahead as before: the logs whose ropes were not cut swing
  // still and wait for nobody. Then onto the line through the middle of the gap and out along it (the gate's own points).
  const last = way[lastIn];
  const depth = gate.insideM(sources, last);
  const gapFrom = log.length;
  goOr([lane, 0, zFar - (zNear - zFar) / 4], run);
  tryGo([lane, 0, zNear + clear], run);
  goOr([lane, last[1], last[2]], run);
  goOr(gate.gapPoint(sources, (depth + body / 2) / 2), { run: true });
  goOr(gate.gapPoint(sources, -4 * body), { run: true });
  const through = gate.shutRows(w).through;
  heardSince(gapFrom, through.verb, through.thing ?? '', gate.UNIT);
  say(`through the gap: ${where()} trail ${trail.slice(-3).join(' | ')} setBacks ${setBacks}`);
  const boatFrom = areaOf(sources, escape.UNIT).boat_from_index ?? way.length - 1;
  along(way.slice(lastIn + 2, boatFrom - 1), () => false, run);
  say(`before the boat: ${where()} trail ${trail.slice(-3).join(' | ')}`);
  // Onto the boat: the feet's own act, the escape's to report.
  const boardFrom = log.length;
  const deck = escape.reachOf(s.slots[escape.UNIT] as never, w)[0];
  goOr(deck.shape.centre, { nearM: body / 2, until: () => log.slice(boardFrom).some((x) => x.input.verb === deck.verb && x.input.thing === deck.thing) });
  still(2);
  heardSince(boardFrom, deck.verb, deck.thing, escape.UNIT);
  // The boat carries him off; the table comes to its last state with nothing more done.
  for (let i = 0; i < 6000 && s.walker.table.at !== w.table.last; i += 1) step();
  if (s.walker.table.at !== w.table.last) faults.push(`on the boat the table stands in ${s.walker.table.at}, not in ${w.table.last}`);
  say(`away: ${where()} trail ${trail.slice(-3).join(' | ')} setBacks ${setBacks}`);
  void [rel];
  } catch (e) { if (e !== HALT) throw e; }
  return { faults, trail, heard, setBacks, ticks: s.tick, notes, jumped, openTicks, shutTicks };
}

/** What the outline of the route does from the first state of the far half on: the acts of the table, and the acts on a thing with the one who reports each. */
function outlined(): { trail: string[]; heard: string[]; hits: string[]; onThing: string } {
  const table = makeWorld(sources, gatherSystems()).table;
  const first = statesOf(table, sources, logrun.UNIT)[0].id;
  const rows = new Map(table.areas.flatMap((a) => a.acts).map((r) => [r.id, r]));
  let walker = startWalk(table, SEED).walker;
  let far = walker.at === first;
  const trail: string[] = [];
  const heard: string[] = [];
  for (const input of outlineOf(table)) {
    const r = tableStep(table, walker, input);
    if (!r.ok) throw new Error(`the outline stops at ${walker.at}: ${r.why}`);
    const row = r.act === undefined ? undefined : rows.get(r.act);
    if (far) {
      if (row && trail[trail.length - 1] !== row.id) trail.push(row.id);
      // The acts on a creature are the creatures'; an act of gripping (a row of the free acts, or one that gives a thing) is the hands'; the gap is the gate's.
      if (input.thing !== undefined && row?.hits === undefined) {
        const by = !row || row.gives !== undefined ? HANDS : row.id === gateRow ? gate.UNIT : (folders.find((f) => row.from.startsWith(`${f.UNIT}.`))?.UNIT ?? escape.UNIT);
        heard.push(`${input.verb} ${input.thing} by ${by}`);
      }
    }
    walker = r.walker;
    if (walker.at === first) far = true;
  }
  const walked = [...rows.values()].filter((r) => trail.includes(r.id));
  return { trail, heard, hits: walked.filter((r) => r.hits !== undefined).map((r) => r.id), onThing: walked.find((r) => r.thing !== undefined && r.hits === undefined)!.id };
}
const gateRow = gate.shutRows(makeWorld(sources, gatherSystems())).through.id;

/**
 * The faults of what the walk steps in the table and does not walk: only the fight may be stepped so, which is the
 * creatures' to walk: the hits on a creature, and the rows on no thing between them. An act on a thing that a
 * folder reports must be walked.
 */
function jumpedFaults(jumped: readonly string[]): string[] {
  const rows = new Map(makeWorld(sources, gatherSystems()).table.areas.flatMap((a) => a.acts).map((r) => [r.id, r]));
  return jumped.flatMap((id) => { const row = rows.get(id); return !row ? [`${id}: no row of the table`] : row.thing !== undefined && row.hits === undefined ? [`${id}: an act on a thing was stepped in the table and not walked`] : []; });
}

/** A system that reports each of its acts `times` times. */
const telling = (system: System, times: number): System => ({
  ...system,
  step: (slot: unknown, tick: TickContext) => system.step(slot, { ...tick, act: (input, where) => { let got: ReturnType<TickContext['act']> = { ok: false, walker: tick.table(), why: 'not told', events: [] }; for (let i = 0; i < times; i += 1) got = tick.act(input, where); return got; } }),
});
/** A system that reports one act more at every tick, beside its own. */
const alsoTelling = (system: System, input: Input): System => ({
  ...system,
  step: (slot: unknown, tick: TickContext) => { tick.act(input); return system.step(slot, tick); },
});
const beside = (name: string, input: Input, haltOnFault: boolean): Walked => walkTheFarHalf(gatherSystems().map((x) => (x.name === name ? alsoTelling(x, input) : x)), undefined, haltOnFault);
const broken = (name: string, times: number): Walked => walkTheFarHalf(gatherSystems().map((x) => (x.name === name ? telling(x, times) : x)), undefined, true);

describe('the far half, walked in one walk with the hands of src/hands/', () => {
  it('goes from the sill of the log run to the boat with no fault and no set-back, each act of the table in the outline\'s order, each act on a thing reported once by its one reporter', { timeout: 900000 }, () => {
    const got = walkTheFarHalf(gatherSystems());
    const want = outlined();
    expect(got.faults).toEqual([]);
    expect(got.setBacks).toBe(0);
    // The round door stood open behind him for some ticks, and was shut for good for some: both were looked at.
    expect(got.openTicks).toBeGreaterThan(0);
    expect(got.shutTicks).toBeGreaterThan(1);
    expect(got.trail).toEqual(want.trail);
    // What is heard is the outline whole. He puts the light back where it rides, once, before the rings (a hand must be
    // free to close on a ring), and the outline carries that act (the lead's rulings of 9:00 and 9:26 AM MT).
    const heard = got.heard.map((h) => `${h.act} by ${h.by}`);
    const freed = `stow ${handsBuild.lightThing} by ${HANDS}`;
    expect(heard.filter((x) => x === freed)).toHaveLength(1);
    expect(heard).toEqual(want.heard);
    // What is stepped in the table and not walked is the fight alone, the creatures' to walk: some hit, and no act on a thing of a folder.
    expect(got.jumped.some((id) => want.hits.includes(id))).toBe(true);
    expect(jumpedFaults(got.jumped)).toEqual([]);
    // A broken copy: a walk that steps over an act of a folder on a thing, and one that names a row the table lacks.
    expect(jumpedFaults([...got.jumped, want.onThing])).not.toEqual([]);
    expect(jumpedFaults([...got.jumped, `${want.onThing}?`])).not.toEqual([]);
  });

  it('finds a fault at once on a broken copy: a folder that reports its act twice, one that reports none, and hands that report none', { timeout: 300000 }, () => {
    expect(broken(logrun.UNIT, 2).faults.join('\n')).toMatch(/reported 2 times/);
    expect(broken(logrun.UNIT, 0).faults.join('\n')).toMatch(/reported 0 times/);
    expect(broken(HANDS, 0).faults.join('\n')).toMatch(/reported 0 times/);
  });

  it('finds a fault on a broken copy of the water: an escape whose water stands at a room\'s own height at once when he comes into it, as the blockout had it, and one whose sheet is at the room\'s floor at once, as it stood before the ruling of 11:18', { timeout: 900000 }, () => {
    const rooms = escape.roomsOf(makeWorld(sources, gatherSystems()));
    const atOnce = (x: System): System => ({ ...x, step: (slot: unknown, tick: TickContext) => {
      const [was, next] = [slot as escape.EscapeSlot, x.step(slot, tick) as escape.EscapeSlot];
      return next.water >= 0 && next.water !== was.water ? { ...next, surfaceYM: rooms[next.water].fromYM } : next;
    } });
    const got = walkTheFarHalf(gatherSystems().map((x) => (x.name === escape.UNIT ? atOnce(x) : x)));
    expect(got.faults.join('\n')).toMatch(/over his feet at once/);
    const atFloor = (x: System): System => ({ ...x, step: (slot: unknown, tick: TickContext) => {
      const [was, next] = [slot as escape.EscapeSlot, x.step(slot, tick) as escape.EscapeSlot];
      return next.water >= 0 && next.water !== was.water ? { ...next, surfaceYM: Math.max(next.surfaceYM, Math.min(rooms[next.water].floorYM, rooms[next.water].fromYM)) } : next;
    } });
    expect(walkTheFarHalf(gatherSystems().map((x) => (x.name === escape.UNIT ? atFloor(x) : x))).faults.join('\n')).toMatch(/the sheet of the way out moves at once/);
  });

  it('finds a fault on a broken copy of the sheet at the round door: an escape whose sheet is gone at the tick he is through the gap, as it stood before the ruling of 11:58, and one whose sheet stays when the door is shut for good', { timeout: 900000 }, () => {
    const gone = (x: System): System => ({ ...x, step: (slot: unknown, tick: TickContext) => {
      const next = x.step(slot, tick) as escape.EscapeSlot;
      return next.kept ? { ...next, kept: false, water: -1, surfaceYM: 0 } : next;
    } });
    expect(walkTheFarHalf(gatherSystems().map((x) => (x.name === escape.UNIT ? gone(x) : x))).faults.join('\n')).toMatch(/the round door stands open \([a-z ]+\), and the sheet of the way out is drawn no more/);
    const stays = (x: System): System => ({ ...x, step: (slot: unknown, tick: TickContext) => {
      const [was, next] = [slot as escape.EscapeSlot, x.step(slot, tick) as escape.EscapeSlot];
      return was.kept && !next.kept && next.water < 0 ? { ...next, kept: true, water: was.water, surfaceYM: was.surfaceYM } : next;
    } });
    expect(walkTheFarHalf(gatherSystems().map((x) => (x.name === escape.UNIT ? stays(x) : x))).faults.join('\n')).toMatch(/shut for good and the sheet of the way out is still drawn/);
  });

  it('takes an act that changes no state, reported by another system beside the hands\' act, for no fault; and finds one at once on a broken copy: an act that changes a state reported so', { timeout: 900000 }, () => {
    const table = makeWorld(sources, gatherSystems()).table;
    const wet = statesOf(table, sources, flooded.UNIT).map((s) => s.id);
    // A row of the free acts with a thing: the hand drawn through the water, found by its verb and its thing (HAND_ACT of
    // src/walk/marks.ts) and not by its list, since it holds in every state (the lead's rulings HR-3 and HR-9 of Dec 14, 2026;
    // the reader's PART 61). It holds in the flooded room, where the other system reports it.
    const free = table.free.find((r) => r.verb === HAND_ACT.verb && r.thing === HAND_ACT.thing);
    expect(free).toBeDefined();
    expect(wet.length).toBeGreaterThan(0);
    for (const id of wet) expect(free!.holds === 'every state' || free!.holds.includes(id), id).toBe(true);
    const got = beside(flooded.UNIT, { verb: free!.verb, thing: free!.thing }, false);
    expect(got.faults).toEqual([]);
    expect(got.setBacks).toBe(0);
    expect(got.trail).toEqual(outlined().trail);
    // The last act of the far half on a thing that leads from one state to another, reported at every tick by a folder that is not its reporter.
    const moving = table.areas.flatMap((a) => a.acts).filter((r) => r.by === BY_WALKER && r.thing !== undefined && r.to !== r.from && r.from.startsWith(`${escape.UNIT}.`));
    const last = moving[moving.length - 1];
    expect(last).toBeDefined();
    expect(beside(flooded.UNIT, { verb: last.verb, thing: last.thing }, true).faults.join('\n')).toMatch(new RegExp(`${flooded.UNIT} also reported ${last.verb} ${last.thing}`));
  });
});
