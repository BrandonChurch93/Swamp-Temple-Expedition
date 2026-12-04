// The checks of the performer's motion that need no eyes (kit/03-METHOD.md, The performer), made at every tick
// of a list of inputs: the list is played through the walk, and each tick's inputs and state are read.
// A check gives back what is wrong, in words; an empty list is a pass. The limits are performer.build's.
import type { HandName, TickInputs, Vec3, World, WorldState } from '../walk/contract.ts';
import { makeState, movingOf, slotOf, stepState } from '../walk/state.ts';
import { inside, topOf, yawOf } from '../walk/geometry.ts';
import { lookOf } from '../capture/hand-rest.ts';
import { HANDS } from '../hands/numbers.ts';
import type { HandsSlot } from '../hands/slot.ts';
import { apart, less, lengthOf, wrap } from './motion.ts';
import { buildOf } from './numbers.ts';
import { clearOf, speedHereMps, type Reach } from './performer.ts';
import { reachAt } from '../scenes/reach.ts';
import { actsFrom } from '../walk/step.ts';

export interface Played { preset: string; seed: number; inputs: readonly TickInputs[] }

/** The most of each measure over a take, for the report and for setting the limits. */
export interface Measures {
  ticks: number;
  feetMps: number; feetMps2: number; turnDegPerSecond: number; turnDegPerSecond2: number; headDegPerSecond: number; headDegPerSecond2: number;
  handMps: number; handMps2: number; leastHeadHandM: number; leastHandsM: number; leastWorldM: number; longestHeldSeconds: number; mostHeldBackM: number;
  /** The ticks a hand is within performer.build.clearWorldM of the solid that the thing of its act lies within: counted and said, no fault. */
  withinByActTicks: number;
}

const HAND_NAMES: readonly HandName[] = ['main', 'other'];
/** A line of the motion watch as it was said, and whether it stands. */
interface Said { line: string; stands: boolean }
/** A hair for the sums of the floats and the rounding of the inputs. */
const HAIR = 1e-9;

/**
 * The watch of a take: it is shown every tick (the state before it, its inputs, the state after it) and keeps
 * what is wrong. `faults` holds at most `most` lines; `measures` is the whole take's.
 */
export function motionWatch(world: World, most = 20): { see: (was: WorldState, inputs: TickInputs, state: WorldState) => void; faults: string[]; measures: Measures } {
  const n = buildOf(world);
  const dt = world.tickSeconds;
  const faults: string[] = [];
  // Every line as it is said; `faults` shows the first `most` of those that stand. A line said of a hand at a solid
  // is taken back when its touching turns out to be the one its act has by the world's own shapes (see below).
  const said: Said[] = [];
  const say = (tick: number, what: string): Said => {
    const line = { line: `tick ${tick}: ${what}`, stands: true };
    said.push(line);
    if (faults.length < most) faults.push(line.line);
    return line;
  };
  const takeBack = (lines: Said[]): void => {
    for (const line of lines) line.stands = false;
    faults.length = 0;
    for (const line of said) { if (faults.length >= most) break; if (line.stands) faults.push(line.line); }
  };
  /** The touchings that are open: a hand within clearWorldM of a solid, from its first tick on, with the lines said of it. */
  const open = new Map<string, { named: boolean; byAct: boolean; lines: Said[] }>();
  const m: Measures = { ticks: 0, feetMps: 0, feetMps2: 0, turnDegPerSecond: 0, turnDegPerSecond2: 0, headDegPerSecond: 0, headDegPerSecond2: 0, handMps: 0, handMps2: 0, leastHeadHandM: Infinity, leastHandsM: Infinity, leastWorldM: Infinity, longestHeldSeconds: 0, mostHeldBackM: 0, withinByActTicks: 0 };
  // The round of the inputs is one part in roundTo: a rate made from two of them is off by that over a tick, a change of a rate by twice that.
  const grain = 4 / n.roundTo / dt / dt;
  let feetV: [number, number] | null = null;
  let turnRate: number | null = null;
  let headRate: [number, number] | null = null;
  let look: { yawDeg: number; pitchDeg: number } | null = null;
  const handV: Record<HandName, Vec3 | null> = { main: null, other: null };
  let before: TickInputs | null = null;
  let heldSpeed = 0;
  let heldHeading = 0;
  let heldBack = 0;
  let inStep = 0;
  let i = -1;
  const see = (was: WorldState, inputs: TickInputs, state: WorldState): void => {
    i += 1;
    m.ticks += 1;
    const tick = state.tick;
    const w = state.walker;
    const movingNow = movingOf(world, state);
    const headYaw = yawOf(inputs.head.q);

    // The head turns before the body: the body turns only toward where the head is already turned, never past it, and a turn starts only once the head leads by performer.build.bodyFollowsBeyondDeg.
    if (inputs.turnDeg !== 0) {
      if (Math.sign(headYaw) !== Math.sign(inputs.turnDeg)) say(tick, `the body turns ${inputs.turnDeg > 0 ? 'left' : 'right'} while the head is turned ${headYaw.toFixed(2)} degrees the other way: the head does not lead`);
      if (before && before.turnDeg === 0 && Math.abs(headYaw) + Math.abs(inputs.turnDeg) < n.bodyFollowsBeyondDeg - 1e-3) say(tick, `the body starts to turn with the head only ${Math.abs(headYaw).toFixed(2)} degrees ahead of it`);
    }

    // Speeds and turn rates change smoothly.
    // The feet's own going: what a floor that moves carries him (a boat under way) is the world's and is taken off, as the walk adds it (src/walk/state.ts).
    const stoodOn = movingOf(world, was).flatMap((x) => x.moving.floors).find((f) => inside(f.shape, was.walker.feet[0], was.walker.feet[2]) && topOf(f.shape) === was.walker.feet[1]);
    const carriedTo = stoodOn && movingNow.flatMap((x) => x.moving.floors).find((f) => f.id === stoodOn.id);
    const carried = stoodOn && carriedTo ? [carriedTo.shape.centre[0] - stoodOn.shape.centre[0], carriedTo.shape.centre[2] - stoodOn.shape.centre[2]] : [0, 0];
    const v: [number, number] = [(w.feet[0] - was.walker.feet[0] - carried[0]) / dt, (w.feet[2] - was.walker.feet[2] - carried[1]) / dt];
    // On a floor that carries him his own going is told only to the grain of the inputs: under it he stands.
    const own = Math.hypot(v[0], v[1]);
    const speed = stoodOn && own < 1 / n.roundTo / dt ? 0 : own;
    m.feetMps = Math.max(m.feetMps, speed);
    // He presses against a thing where the walk gives his feet less way than his inputs ask (src/walk/state.ts, part 1):
    // the way so lost is added up for as long as it goes on, tick after tick.
    const askedM = Math.min(1, Math.hypot(inputs.move.forward, inputs.move.right)) * speedHereMps(world, was.walker, inputs.move.run) * dt;
    heldBack = askedM - own * dt > 1 / n.roundTo ? heldBack + askedM - own * dt : 0;
    m.mostHeldBackM = Math.max(m.mostHeldBackM, heldBack);
    if (feetV) {
      const change = Math.hypot(v[0] - feetV[0], v[1] - feetV[1]) / dt;
      m.feetMps2 = Math.max(m.feetMps2, change);
      if (change > n.smoothFeetMps2 + grain) say(tick, `the speed of the feet changes by ${change.toFixed(2)} m/s2, over ${n.smoothFeetMps2}`);
      const same = Math.abs(speed - Math.hypot(feetV[0], feetV[1])) < HAIR;
      heldSpeed = speed > 0 && same ? heldSpeed + 1 : 0;
      const turnedBy = speed > 0 && Math.hypot(feetV[0], feetV[1]) > 0 ? Math.abs(wrap((Math.atan2(v[0], v[1]) - Math.atan2(feetV[0], feetV[1])) * (180 / Math.PI))) : 1;
      heldHeading = speed > 0 && turnedBy < HAIR ? heldHeading + 1 : 0;
      m.longestHeldSeconds = Math.max(m.longestHeldSeconds, heldSpeed * dt, heldHeading * dt);
      if (heldSpeed * dt > n.heldSeconds) { say(tick, `the speed of the feet has stayed the same for over ${n.heldSeconds} s`); heldSpeed = 0; }
      if (heldHeading * dt > n.heldSeconds) { say(tick, `the feet have gone a straight line for over ${n.heldSeconds} s`); heldHeading = 0; }
    }
    feetV = v;
    const rate = inputs.turnDeg / dt;
    m.turnDegPerSecond = Math.max(m.turnDegPerSecond, Math.abs(rate));
    if (turnRate !== null) {
      const change = Math.abs(rate - turnRate) / dt;
      m.turnDegPerSecond2 = Math.max(m.turnDegPerSecond2, change);
      if (change > n.smoothTurnDegPerSecond2 + grain) say(tick, `the body's rate of turn changes by ${change.toFixed(0)} degrees/s2, over ${n.smoothTurnDegPerSecond2}`);
    }
    turnRate = rate;
    // The head's look in the world: the body's heading and the head's turn on it.
    const now = { yawDeg: w.rig.yawDeg + headYaw, pitchDeg: lookOf(inputs.head.q).pitchDeg };
    if (look) {
      const r: [number, number] = [wrap(now.yawDeg - look.yawDeg) / dt, (now.pitchDeg - look.pitchDeg) / dt];
      m.headDegPerSecond = Math.max(m.headDegPerSecond, Math.hypot(r[0], r[1]));
      if (headRate) {
        const change = Math.hypot(r[0] - headRate[0], r[1] - headRate[1]) / dt;
        m.headDegPerSecond2 = Math.max(m.headDegPerSecond2, change);
        if (change > n.smoothHeadDegPerSecond2 + grain) say(tick, `the head's rate of turn changes by ${change.toFixed(0)} degrees/s2, over ${n.smoothHeadDegPerSecond2}`);
      }
      headRate = r;
    }
    look = now;
    const hv = {} as Record<HandName, Vec3>;
    for (const hand of HAND_NAMES) {
      const at = inputs.hands[hand].p;
      hv[hand] = before ? [(at[0] - before.hands[hand].p[0]) / dt, (at[1] - before.hands[hand].p[1]) / dt, (at[2] - before.hands[hand].p[2]) / dt] : [0, 0, 0];
      m.handMps = Math.max(m.handMps, lengthOf(hv[hand]));
      const last = handV[hand];
      if (last && i > 1) {
        const change = lengthOf(less(hv[hand], last)) / dt;
        m.handMps2 = Math.max(m.handMps2, change);
        if (change > n.smoothHandMps2 + grain) say(tick, `the speed of the ${hand} hand changes by ${change.toFixed(1)} m/s2, over ${n.smoothHandMps2}`);
      }
      handV[hand] = hv[hand];
    }
    // The two hands are never in step: they do not move alike, tick after tick.
    inStep = before && lengthOf(hv.main) > 0 && lengthOf(less(hv.main, hv.other)) < HAIR ? inStep + 1 : 0;
    if (inStep > 1) { say(tick, 'the two hands move in step'); inStep = 0; }

    // A pause is never frozen: the head and each hand are somewhere else at every tick.
    if (before) {
      if (JSON.stringify(before.head) === JSON.stringify(inputs.head)) say(tick, 'the head is frozen');
      for (const hand of HAND_NAMES) if (JSON.stringify(before.hands[hand]) === JSON.stringify(inputs.hands[hand])) say(tick, `the ${hand} hand is frozen`);
    }

    // The hands and the head keep clear of each other and of the world.
    const slot = HANDS in state.slots ? slotOf<HandsSlot>(state, HANDS) : null;
    for (const hand of HAND_NAMES) {
      const gap = apart(w.hands[hand].p, w.head.p);
      m.leastHeadHandM = Math.min(m.leastHeadHandM, gap);
      if (gap < n.clearHeadHandM) say(tick, `the ${hand} hand is ${gap.toFixed(3)} m from the eyes, under ${n.clearHeadHandM}`);
    }
    const both = slot !== null && slot.hands.main.holds !== null && slot.hands.main.holds === slot.hands.other.holds;
    const between = apart(w.hands.main.p, w.hands.other.p);
    m.leastHandsM = Math.min(m.leastHandsM, between);
    if (!both && between < n.clearHandsM) say(tick, `the hands are ${between.toFixed(3)} m apart, under ${n.clearHandsM}`);
    const solids = [...world.ground.solids, ...movingNow.flatMap((x) => x.moving.shapes.filter((s) => s.solid))];
    for (const solid of solids) {
      const gap = clearOf(solid.shape, w.head.p);
      m.leastWorldM = Math.min(m.leastWorldM, gap);
      if (gap < n.clearWorldM) { say(tick, `the head is ${gap.toFixed(3)} m from \`${solid.id}\`, under ${n.clearWorldM}`); break; }
    }
    // A hand within clearWorldM of a solid is a fault at every tick of it, but for one touching: the hand at the
    // solid that the thing of its act itself lies within (the manager's addendum 009, rule 11: ring 1 on the sunken
    // head in the deep pool; the lead's ruling of Dec 3, 2026, 8:04 AM MT). That touching is told as the watch of
    // the touchings tells it (`touchWatch`): named once by the act the table could take while the hand was at what
    // the scene hands in to reach for it, an act done with no tool, whose thing lies within that solid. Its ticks
    // are counted, and the lines said of it before it was named are taken back. Every other touching stands.
    let reaches: ReturnType<typeof reachAt> | null = null;
    let acts: ReturnType<typeof actsFrom> | null = null;
    for (const hand of HAND_NAMES) {
      const p = w.hands[hand].p;
      const seen = new Set<string>();
      let told = false;
      for (const solid of solids) {
        const gap = clearOf(solid.shape, p);
        m.leastWorldM = Math.min(m.leastWorldM, gap);
        if (gap >= n.clearWorldM) continue;
        const key = `${hand} ${solid.id}`;
        seen.add(key);
        const t = open.get(key) ?? { named: false, byAct: false, lines: [] };
        open.set(key, t);
        if (!t.named) {
          acts ??= [...actsFrom(world.table, was.walker.table.at), ...actsFrom(world.table, w.table.at)];
          const offered = acts;
          reaches ??= reachAt(world, state).filter((r) => offered.some((a) => a.verb === r.verb && a.thing === r.thing));
          const at = reaches.find((r) => clearOf(r.shape, p) < n.clearWorldM);
          if (at) {
            t.named = true;
            const tool = offered.some((a) => a.verb === at.verb && a.thing === at.thing && (a.needs?.inHand ?? []).length > 0);
            t.byAct = !tool && clearOf(solid.shape, at.shape.centre) <= 0;
            if (t.byAct) { m.withinByActTicks += t.lines.length; takeBack(t.lines); t.lines = []; }
          }
        }
        if (t.byAct) { m.withinByActTicks += 1; continue; }
        if (!told) { t.lines.push(say(tick, `the ${hand} hand is ${gap.toFixed(3)} m from \`${solid.id}\`, under ${n.clearWorldM}`)); told = true; }
      }
      for (const key of [...open.keys()]) if (key.startsWith(`${hand} `) && !seen.has(key)) open.delete(key);
    }
    before = inputs;
  };
  return { see, faults, measures: m };
}

/**
 * One touching: a hand within performer.build.clearWorldM of a solid, from its first tick to its last. `tool`: the
 * act that names it is done with a tool in the hand. `thingWithin`: what that act reaches for lies within the solid
 * as the world has it, so the hand that takes hold of it is inside the solid by the world's own shapes.
 */
export interface Touching { hand: HandName; solid: string; from: number; ticks: number; leastM: number; insideTicks: number; act: string | null; tool: boolean; thingWithin: boolean }

/**
 * The watch of what the hands touch (the lead's ruling of Dec 3, 2026, 6:38 AM MT): a hand comes within
 * performer.build.clearWorldM of a solid only where an act of the table has it touch that thing, and it never goes
 * inside one. A touching is named by its act: the act the table could take at a tick of the touching while the
 * hand was at what the scene hands in to reach for it. `faults` names each touching no act names; each touching in
 * an act done with a tool (the tool touches, the hand stays out); and each hand inside a solid, but for the solid
 * that the thing of its act itself lies within (a ring under the water of the pool, within the pool's solid).
 * Call `end` after the last tick.
 */
export function touchWatch(world: World): { see: (was: WorldState, inputs: TickInputs, state: WorldState) => void; end: () => void; touchings: Touching[]; faults: string[] } {
  const n = buildOf(world);
  const touchings: Touching[] = [];
  const faults: string[] = [];
  const open = new Map<string, Touching>();
  const close = (t: Touching): void => {
    touchings.push(t);
    if (t.act === null) faults.push(`tick ${t.from}: the ${t.hand} hand is within ${n.clearWorldM} m of \`${t.solid}\` for ${t.ticks} ticks (${t.leastM.toFixed(3)} m at the least), and no act of the table has it touch that`);
    else if (t.tool) faults.push(`tick ${t.from}: the ${t.hand} hand is within ${n.clearWorldM} m of \`${t.solid}\` for ${t.ticks} ticks in \`${t.act}\`, an act done with a tool: the tool touches it, the hand stays out`);
    else if (t.insideTicks > 0 && !t.thingWithin) faults.push(`tick ${t.from}: the ${t.hand} hand is inside \`${t.solid}\` for ${t.insideTicks} ticks (\`${t.act}\`)`);
  };
  const see = (was: WorldState, _inputs: TickInputs, state: WorldState): void => {
    const w = state.walker;
    const solids = [...world.ground.solids, ...movingOf(world, state).flatMap((x) => x.moving.shapes.filter((s) => s.solid))];
    const acts = [...actsFrom(world.table, was.walker.table.at), ...actsFrom(world.table, w.table.at)];
    const reaches = reachAt(world, state).filter((r) => acts.some((a) => a.verb === r.verb && a.thing === r.thing));
    for (const hand of HAND_NAMES) {
      const p = w.hands[hand].p;
      const at = reaches.find((r) => clearOf(r.shape, p) < n.clearWorldM);
      const seen = new Set<string>();
      for (const solid of solids) {
        const gap = clearOf(solid.shape, p);
        if (gap >= n.clearWorldM) continue;
        const key = `${hand} ${solid.id}`;
        seen.add(key);
        const t = open.get(key) ?? { hand, solid: solid.id, from: state.tick, ticks: 0, leastM: Infinity, insideTicks: 0, act: null, tool: false, thingWithin: false };
        t.ticks += 1;
        t.leastM = Math.min(t.leastM, gap);
        if (gap <= 0) t.insideTicks += 1;
        if (t.act === null && at) {
          t.act = `${at.verb} ${at.thing}`;
          t.tool = acts.some((a) => a.verb === at.verb && a.thing === at.thing && (a.needs?.inHand ?? []).length > 0);
          t.thingWithin = clearOf(solid.shape, at.shape.centre) <= 0;
        }
        open.set(key, t);
      }
      for (const [key, t] of [...open]) if (t.hand === hand && !seen.has(key)) { open.delete(key); close(t); }
    }
  };
  const end = (): void => { for (const t of open.values()) close(t); open.clear(); };
  return { see, end, touchings, faults };
}

/** Plays the inputs of a take through the walk and checks every tick. */
export function motionOf(world: World, take: Played, most = 20): { faults: string[]; measures: Measures } {
  const watch = motionWatch(world, most);
  let state = makeState(world, take.seed, take.preset);
  for (const inputs of take.inputs) {
    const was = state;
    state = stepState(world, state, inputs).state;
    watch.see(was, inputs, state);
  }
  return { faults: watch.faults, measures: watch.measures };
}

/** The faults of the reaches of a take: a reach that goes straight, and two reaches that are alike (the same bow in the same time). */
export function reachFaults(reaches: readonly Reach[]): string[] {
  const faults: string[] = [];
  const seen = new Map<string, Reach>();
  for (const r of reaches) {
    if (r.lengthM > 0 && lengthOf(r.bow) < r.lengthM / 100) faults.push(`tick ${r.tick}: the reach of the ${r.hand} hand goes straight`);
    const key = `${r.ticks} ${r.bow.map((v) => v.toFixed(4)).join(' ')}`;
    const twin = seen.get(key);
    if (twin) faults.push(`tick ${r.tick}: the reach of the ${r.hand} hand is the reach of tick ${twin.tick} again`);
    seen.set(key, r);
  }
  return faults;
}

/** A dressed creature's skin against the walker's body at one tick: what the creatures' own measure gives
 *  (src/creatures/skin-node.ts, `skinWatch`; node only): `clearM` is the least distance in metres between the skin
 *  as its rig poses it and his body, 0 or less where they meet. */
export interface SkinRow { creature: string; clearM: number }
export type SkinRows = (state: WorldState) => SkinRow[];

/** The least of one creature over a play: how near its skin came and when, the ticks it was drawn, and the ticks it met him. */
export interface SkinLeast { creature: string; clearM: number; tick: number; ticks: number; meetTicks: number; firstMeet: number | null }

/** Keeps, for every dressed creature, the least distance between its skin and the walker's body with its tick. `rows`
 *  is the creatures' measure for this world, or null where the tree has none: then nothing is measured, and the
 *  watch says so; it never says clear. A creature whose skin meets him is a fault. */
export function skinWatch(rows: SkinRows | null): { measured: boolean; see: (was: WorldState, inputs: unknown, state: WorldState) => void; least: SkinLeast[]; faults: () => string[]; lines: () => string[] } {
  const least: SkinLeast[] = [];
  const see = (_was: WorldState, _inputs: unknown, state: WorldState): void => {
    if (!rows) return;
    for (const row of rows(state)) {
      let l = least.find((x) => x.creature === row.creature);
      if (!l) { l = { creature: row.creature, clearM: Infinity, tick: state.tick, ticks: 0, meetTicks: 0, firstMeet: null }; least.push(l); }
      l.ticks += 1;
      if (!(row.clearM > 0)) { l.meetTicks += 1; l.firstMeet ??= state.tick; }
      if (!(row.clearM >= l.clearM)) { l.clearM = row.clearM; l.tick = state.tick; }
    }
  };
  const met = (l: SkinLeast): boolean => l.meetTicks > 0;
  const faults = (): string[] => least.filter(met).map((l) => `the skin of \`${l.creature}\` meets the walker's body at ${l.meetTicks} ticks, from tick ${l.firstMeet} on: ${(-l.clearM).toFixed(3)} m deep at the most, at tick ${l.tick}`);
  const lines = (): string[] => {
    if (!rows) return ['the skins of the dressed creatures against the walker\'s body: NOT MEASURED on this tree (the creatures\' measure of a skin is not on it).'];
    if (least.length === 0) return ['the skins of the dressed creatures against the walker\'s body: no dressed creature is drawn at any tick.'];
    return least.map((l) => met(l)
      ? `the skin of \`${l.creature}\` MEETS the walker's body at ${l.meetTicks} of the ${l.ticks} ticks it is drawn, from tick ${l.firstMeet} on: ${(-l.clearM).toFixed(3)} m deep at the most, at tick ${l.tick}.`
      : `the skin of \`${l.creature}\` comes within ${l.clearM.toFixed(3)} m of the walker's body at the least, at tick ${l.tick} (drawn at ${l.ticks} ticks).`);
  };
  return { measured: rows !== null, see, least, faults, lines };
}

/**
 * One run of a hand's own point inside the walk's column: the ticks, without a break, at which the point of a hand
 * as the walk has it lies within the body the walk gives him (round, walk.bodyWidthM across, from his feet up to
 * his head: `meetsBody` of src/walk/state.ts). `leastM` is the least distance of the point from the column's axis,
 * `overFeetM` its height over his feet at that tick, `at` the table's state at that tick, `holds` what the hand held then.
 */
export interface InBody { hand: HandName; from: number; ticks: number; leastM: number; leastTick: number; overFeetM: number; at: string; holds: string | null }

/**
 * The watch of the hands against his own body (the lead's ruling of Dec 3, 2026, 9:48 PM MT: "the measure only, as
 * a check that fails nothing: the ticks at which a hand's own point lies inside the walk's column, by run"). It is
 * shown every tick and keeps the runs; it has no faults. Call `end` after the last tick.
 */
export function bodyWatch(world: World): { see: (was: WorldState, inputs: unknown, state: WorldState) => void; end: () => void; runs: InBody[]; ticks: Record<HandName, number>; seen: () => number; lines: () => string[] } {
  const halfM = world.sources.config.walk.bodyWidthM / 2;
  const runs: InBody[] = [];
  const ticks: Record<HandName, number> = { main: 0, other: 0 };
  const open = new Map<HandName, InBody>();
  let seen = 0;
  const see = (_was: WorldState, _inputs: unknown, state: WorldState): void => {
    const w = state.walker;
    const slot = HANDS in state.slots ? slotOf<HandsSlot>(state, HANDS) : null;
    seen += 1;
    for (const hand of HAND_NAMES) {
      const p = w.hands[hand].p;
      const fromAxisM = Math.hypot(p[0] - w.feet[0], p[2] - w.feet[2]);
      const within = fromAxisM <= halfM && p[1] >= w.feet[1] && p[1] <= w.head.p[1];
      const run = open.get(hand);
      if (!within) { if (run) { open.delete(hand); runs.push(run); } continue; }
      ticks[hand] += 1;
      const now = run ?? { hand, from: state.tick, ticks: 0, leastM: Infinity, leastTick: state.tick, overFeetM: 0, at: w.table.at, holds: null };
      now.ticks += 1;
      if (fromAxisM < now.leastM) { now.leastM = fromAxisM; now.leastTick = state.tick; now.overFeetM = p[1] - w.feet[1]; now.at = w.table.at; now.holds = slot?.hands[hand].holds ?? null; }
      open.set(hand, now);
    }
  };
  const end = (): void => { for (const run of open.values()) runs.push(run); open.clear(); runs.sort((a, b) => a.from - b.from || a.hand.localeCompare(b.hand)); };
  const lines = (): string[] => {
    const all = [...runs, ...open.values()].sort((a, b) => a.from - b.from || a.hand.localeCompare(b.hand));
    const head = `a hand's own point inside the walk's column (round, ${halfM * 2} m across, from his feet to his head): the main hand at ${ticks.main} ticks, the other at ${ticks.other}, in ${all.length} runs, of ${seen} ticks; a measure, no fault.`;
    return [head, ...all.map((r) => `  inside the column: the ${r.hand} hand, ticks ${r.from} to ${r.from + r.ticks - 1} (${r.ticks}): ${r.leastM.toFixed(3)} m from the axis at the least, at tick ${r.leastTick}, ${r.overFeetM.toFixed(3)} m over his feet, in \`${r.at}\`, ${r.holds === null ? 'the hand empty' : `\`${r.holds}\` in the hand`}.`)];
  };
  return { see, end, runs, ticks, seen: () => seen, lines };
}
