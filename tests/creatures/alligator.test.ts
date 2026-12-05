// The alligator as a grey rig (kit/08-BUILD-ORDER.md, Phase 2, step 5): it glides its line of world/layout.json
// past the broken end of the boardwalk, and every line of its `does` is played, each started by the table and
// never by a clock of its own. It has no legs: the checks of kit/03-METHOD.md on a legged rig (no foot slides, no
// leg fails to reach) have nothing of it to run on; the third, the same tick draws the same frame, runs here.
// Each check is shown once failing on a broken copy of what it guards.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { faultsOf } from '../../src/core/draw.ts';
import type { System, TickEvent, Vec3, World, WorldState } from '../../src/walk/contract.ts';
import type { Input } from '../../src/walk/types.ts';
import { arrivalAt, arrivalBegins, arrivalOf } from '../../src/walk/arrival.ts';
import { scatterAt, scatterOf } from '../../src/walk/scatter.ts';
import { makeState, makeWorld, setBackPresets, slotOf, stepState, stillInputs } from '../../src/walk/state.ts';
import { distFlat } from '../../src/creatures/math.ts';
import { systems } from '../../src/creatures/systems.ts';
import { actOf, beatOf, creatureOf, routeIndex } from '../../src/creatures/table.ts';
import { ALLIGATOR_PARTS, drawing } from '../../src/creatures/alligator/draw.ts';
import { ALLIGATOR, ALLIGATOR_DOES, BEATS, alligatorNumbers, noseOf, onLine, piecesOf, shows, type AlligatorBeat, type AlligatorSlot } from '../../src/creatures/alligator/rig.ts';
import { alligatorSystem } from '../../src/creatures/alligator/system.ts';
import { limitsOf, sameFrameFaults } from './checks.ts';
import { ROOT, sources } from './hall.ts';

/** The longest run of a test, in ticks, and the tick at which the guide of a test does its first act: the tests' own. */
const MAX_TICKS = 3000;
const FIRST_ACT = 20;
const GUIDE = 'test guide';
/** The speed at which the two of the escape made off in the old way, the days before the walk's timetable laid them, in metres a second: the test's own, for its broken copy alone. No key of the config holds it any more. */
const OLD_WAY_SCATTER_MPS = 3;

/** `boatWasM`: the metres the boat of the escape had gone at the tick before, as the world's part of that name kept them; 0 where the world has none. */
interface ATick { tick: number; at: string; events: TickEvent[]; slot: AlligatorSlot; boatWasM: number }
interface Played { world: World; ticks: ATick[] }

const seed = sources.config.seed;
const limits = limitsOf();

/** A world with the creatures and a guide before them, who does the walker's acts of a script at their ticks, as the scenes' own systems will. */
function worldWith(script: Record<number, Input>, boat?: System<{ boatM: number }>): World {
  const guide: System<{ guide: true }> = {
    name: GUIDE,
    make: () => ({ guide: true }),
    step: (slot, ctx) => {
      const input = script[ctx.tick];
      if (input && !ctx.act(input, { p: ctx.walker.feet }).ok) throw new Error(`the guide's act "${input.verb}" did not hold at tick ${ctx.tick}.`);
      return slot;
    },
  };
  return makeWorld(sources, boat === undefined ? [guide, ...systems] : [guide, boat, ...systems]);
}

/**
 * A stand-in for the boat of the escape: the part of the state that keeps the metres the boat has gone, under the
 * name of the escape's unit. It goes on by so much a tick while the table stands in the state of the boat.
 */
function boatOf(unit: string, state: string, tickM: number): System<{ boatM: number }> {
  return { name: unit, make: () => ({ boatM: 0 }), step: (slot, ctx) => (ctx.table().at === state ? { boatM: slot.boatM + tickM } : slot) };
}

/** The state of a preset with the table set to a state of that preset's unit: where the walker has come to on his way through it. */
function stateAt(world: World, preset: string, at?: string): WorldState {
  const state = makeState(world, seed, preset);
  return at === undefined ? state : { ...state, walker: { ...state.walker, table: { ...state.walker.table, at } } };
}

function play(world: World, from: WorldState, ticks: number): Played {
  const out: ATick[] = [];
  let state = from;
  const boatUnit = alligatorNumbers(world).boatUnit;
  for (let i = 0; i < ticks; i += 1) {
    const kept = (state.slots[boatUnit] as { boatM?: number } | undefined)?.boatM;
    const stepped = stepState(world, state, stillInputs(world));
    state = stepped.state;
    out.push({ tick: state.tick, at: state.walker.table.at, events: stepped.events, slot: slotOf<AlligatorSlot>(state, ALLIGATOR), boatWasM: kept ?? 0 });
  }
  return { world, ticks: out };
}

/** The unit whose rows of the table an area of the layout holds: the name of its preset. */
const unitOfArea = (world: World, area: string): string => world.table.areas.find((a) => a.area === area)!.unit;
const input = (world: World, act: string): Input => { const row = actOf(world, act); return row.thing === undefined ? { verb: row.verb } : { verb: row.verb, thing: row.thing }; };
const cuesFrom = (t: ATick, from: string): string[] => t.events.flatMap((e) => (e.kind === 'cue' && e.from === from ? [e.cue] : []));
const beatOfName = (world: World, beat: AlligatorBeat) => beatOf(world, ALLIGATOR, ALLIGATOR_DOES[beat]);

/** The act that brings the table to a state, from within the same area. */
function actInto(world: World, state: string): { id: string; from: string } {
  const row = world.table.areas.flatMap((a) => a.acts).find((a) => a.to === state && a.from !== state && a.by === 'walker');
  if (!row) throw new Error(`no act of the walker leads to ${state}.`);
  return { id: row.id, from: row.from };
}

/** The names of the four lines of the alligator in world/layout.json: the way in is the `line` of its solid that carries no second line, and the arrival's crossing the `line_before` of that solid (kit/addenda/009, rule 6); the escape's two are the `line` and the `line_2` of its solid that carries both. */
const LINE = 'line';
const SECOND = 'line_2';
const BEFORE = 'line_before';

/**
 * The lines of the alligator in world/layout.json, read here by a way of the test's own and each by its name, never by
 * its place among the fields of a solid: a field of another name that a solid of the alligator carries (a line of what
 * it did before, say) is none of the three.
 */
function layoutLines(layout: { areas: readonly { solids: readonly unknown[] }[] } = sources.layout): { way: Vec3[]; escape: Vec3[][]; before: Vec3[]; centre: Vec3; all: Vec3[][] } {
  const ways: Vec3[][] = [];
  const befores: Vec3[][] = [];
  const centres: Vec3[] = [];
  const escapes: Vec3[][][] = [];
  for (const area of layout.areas) {
    for (const solid of area.solids as Record<string, unknown>[]) {
      if (!String(solid.name).toLowerCase().includes(ALLIGATOR) || !Array.isArray(solid[LINE])) continue;
      if (Array.isArray(solid[SECOND])) escapes.push([solid[LINE] as Vec3[], solid[SECOND] as Vec3[]]);
      else { ways.push(solid[LINE] as Vec3[]); centres.push(solid.centre as Vec3); if (Array.isArray(solid[BEFORE])) befores.push(solid[BEFORE] as Vec3[]); }
    }
  }
  if (ways.length !== 1 || escapes.length !== 1 || befores.length !== 1) throw new Error(`world/layout.json has ${ways.length} solids of the alligator with one line, ${befores.length} of them with a line of the arrival, and ${escapes.length} with two; the way in, the arrival's crossing and the escape are one each.`);
  return { way: ways[0], escape: escapes[0], before: befores[0], centre: centres[0], all: [ways[0], ...escapes[0], befores[0]] };
}

/** How far a point lies from a line of corners, seen from above. */
function offLine(line: readonly Vec3[], p: Vec3): number {
  let best = Infinity;
  for (let i = 1; i < line.length; i += 1) {
    const a = line[i - 1];
    const b = line[i];
    const span2 = (b[0] - a[0]) ** 2 + (b[2] - a[2]) ** 2;
    const k = Math.min(1, Math.max(0, ((p[0] - a[0]) * (b[0] - a[0]) + (p[2] - a[2]) * (b[2] - a[2])) / span2));
    best = Math.min(best, distFlat([a[0] + (b[0] - a[0]) * k, 0, a[2] + (b[2] - a[2]) * k], p));
  }
  return best;
}

/** How far a point lies from a line carried straight back past its first corner, seen from above: without end where it lies ahead of that corner. */
function offBack(line: readonly Vec3[], p: Vec3): number {
  const a = line[0];
  const b = line[1];
  const span = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const k = ((p[0] - a[0]) * (b[0] - a[0]) + (p[2] - a[2]) * (b[2] - a[2])) / span;
  return k > 0 ? Infinity : Math.abs((p[0] - a[0]) * (b[2] - a[2]) - (p[2] - a[2]) * (b[0] - a[0])) / span;
}

/**
 * How far short of its rest the nose of the arrival's animal is at a tick, by a sum of the test's own from the config's
 * two numbers and the walk's timetable: `swimInM` at the tick it is afloat, its way of a tick further back for each
 * tick before and nearer for each tick after, no further back than at the tick it comes up from, and 0 at its rest.
 */
function shortWanted(world: World, tick: number): number {
  const a = arrivalOf(world);
  const build = (creatureOf(world, ALLIGATOR) as unknown as { build: { swimInM: number; swimInMps: number } }).build;
  const short = build.swimInM + (a.afloatTick - Math.max(tick, a.upFromTick)) * build.swimInMps * world.tickSeconds;
  return short > 1e-9 ? short : 0;
}

/** The first tick at which the arrival's animal lies at its rest: the tick it is afloat, or the first after it at which it is no longer short of its rest. */
function restTickOf(world: World): number {
  let tick = arrivalOf(world).afloatTick;
  while (shortWanted(world, tick) > 0) tick += 1;
  return tick;
}

/** The glide keeps to the layout's lines: the nose is on one of them, or, as the animal of the arrival swims in to its rest, on the first of them carried straight back past its start; and no piece swings farther off it than the config's reach (the tail of an animal at the start of its line lies behind the line's first corner, straight on). */
function lineFaults(run: Played, lines: Vec3[][] = layoutLines().all): string[] {
  const n = alligatorNumbers(run.world);
  const out: string[] = [];
  for (const t of run.ticks) {
    t.slot.animals.forEach((animal, i) => {
      const nose = noseOf(animal, n);
      const off = Math.min(...lines.map((l) => offLine(l, nose)), t.slot.arrives === true ? offBack(lines[0], nose) : Infinity);
      if (off > 1e-6) out.push(`tick ${t.tick}: the nose of animal ${i} is ${off.toFixed(3)} m off the lines of the layout`);
      piecesOf(animal, n).forEach((piece, k) => {
        const far = Math.min(...lines.map((l) => offLine(l, piece.p)), t.slot.arrives === true ? offBack(lines[0], piece.p) : Infinity);
        if (far > n.waveReachM + n.size[2]) out.push(`tick ${t.tick}: piece ${k + 1} of animal ${i} is ${far.toFixed(3)} m off the lines of the layout`);
      });
    });
  }
  return out;
}

/**
 * Never by a clock of its own: an animal moves only toward where its beat takes it, no faster than the config's speed
 * of its glide, and a new beat begins only at a tick the table moved. The two of the escape go by the boat's metres:
 * each no further in a tick than its share of its line for the metres the boat went on between the two ticks. The
 * animal of the arrival goes by the walk's timetable, tick by tick.
 */
function clockFaults(run: Played, before: AlligatorSlot): string[] {
  const n = alligatorNumbers(run.world);
  const out: string[] = [];
  let was = before;
  let wasBoatM: number | undefined;
  for (const t of run.ticks) {
    const two = BEATS[t.slot.beat] === 'scatter' ? scatterOf(run.world) : undefined;
    const boatWentM = wasBoatM === undefined ? 0 : t.boatWasM - wasBoatM;
    wasBoatM = t.boatWasM;
    const moved = t.events.some((e) => e.kind === 'table' && e.event.kind === 'moved');
    if (t.slot.beat !== was.beat && !moved) out.push(`tick ${t.tick}: beat ${t.slot.beat} begins and the table has not moved`);
    if (t.slot.beat === was.beat) {
      t.slot.animals.forEach((a, i) => {
        // It leaves one line for another only wholly under, where it is not drawn (the arrival: from the end of its crossing to its rest).
        if (a.line !== was.animals[i].line) { if (shows(a, n)) out.push(`tick ${t.tick}: animal ${i} leaves line ${was.animals[i].line} for line ${a.line} and shows`); return; }
        const step = a.alongM - was.animals[i].alongM;
        // The animal of the arrival goes by the walk's timetable: no further in a tick than the timetable has its nose go on its line; and, from the tick it comes up, no further than its swim in takes it.
        const [timedWas, timedNow] = t.slot.arrives === true ? [arrivalAt(run.world, t.tick - 1), arrivalAt(run.world, t.tick)] : [undefined, undefined];
        const fastest = two !== undefined ? (n.lines[a.line].lengthM * boatWentM) / (two.underBoatM - two.startBoatM) : timedNow === undefined ? n.glideTickM : timedNow.where === 'line' && timedWas.where === 'line' ? timedNow.alongM - timedWas.alongM : timedNow.where === 'rest' ? n.swimInTickM : 0;
        if (step < 0 || step > fastest + 1e-9) out.push(`tick ${t.tick}: animal ${i} moves ${step.toFixed(4)} m in a tick`);
        if (a.alongM > n.lines[a.line].lengthM + 1e-9) out.push(`tick ${t.tick}: animal ${i} is past the end of its line`);
      });
    }
    was = t.slot;
  }
  return out;
}

/**
 * The arrival (kit/addenda/009, rule 6) as the walk's timetable has it (src/walk/arrival.ts), tick by tick: the nose
 * on the line of the crossing where the timetable has it; then on the way in, carried straight back, as far short of
 * its rest as its swim in has it (`shortWanted`; the lead's ruling n2500, Dec 4, 2026), and the middle of the body at
 * the layout's rest once it is no longer short; as deep as the timetable's share of its own depth under; drawn where
 * the timetable says drawn and nowhere else; the timetable's mark on the slot until it lies afloat at its rest, and
 * not after.
 */
function arrivalFaults(run: Played): string[] {
  const n = alligatorNumbers(run.world);
  const a = arrivalOf(run.world);
  const out: string[] = [];
  for (const t of run.ticks) {
    const at = arrivalAt(run.world, t.tick);
    const animal = t.slot.animals[0];
    if (t.slot.animals.length !== 1) { out.push(`tick ${t.tick}: ${t.slot.animals.length} animals`); continue; }
    if (shows(animal, n) !== at.drawn) out.push(`tick ${t.tick}: it ${shows(animal, n) ? 'shows' : 'does not show'}, and the timetable has it ${at.drawn ? 'drawn' : 'not drawn'}`);
    if (Math.abs(animal.deepM - at.under01 * n.underDepthM) > 1e-9) out.push(`tick ${t.tick}: it lies ${animal.deepM.toFixed(4)} m deep, and the timetable has it ${(at.under01 * n.underDepthM).toFixed(4)} m deep`);
    if (at.where === 'line') {
      if (animal.line !== n.crossLine || distFlat(noseOf(animal, n), at.p) > 1e-6) out.push(`tick ${t.tick}: its nose is ${distFlat(noseOf(animal, n), at.p).toFixed(3)} m from where the timetable has it on the line of the crossing (line ${animal.line})`);
    } else {
      const short = shortWanted(run.world, t.tick);
      const middle = onLine(n.lines[animal.line], animal.alongM + short - n.size[2] / 2).p;
      if (animal.line !== 0 || distFlat(middle, at.p) > 1e-6) out.push(`tick ${t.tick}: its middle is ${distFlat(middle, at.p).toFixed(3)} m from where its swim in has it, ${short.toFixed(3)} m short of its rest (line ${animal.line})`);
      if (short === 0 && animal.alongM !== n.restM) out.push(`tick ${t.tick}: it is not at its rest to the last place, and its swim in has ended`);
    }
    if ((t.slot.arrives === true) !== t.tick < restTickOf(run.world)) out.push(`tick ${t.tick}: the timetable's mark is ${t.slot.arrives === true ? 'on' : 'off'} the slot`);
  }
  return out;
}

/**
 * The two of the escape (kit/addenda/009, rule 9) as the walk's timetable has them (src/walk/scatter.ts), by the
 * metres the boat had gone at the tick before: each at its rest, afloat as the one at the landing lies (the lead's
 * note n2440, Dec 4, 2026: eyes, nostrils and the tips of its plates over the water), until the boat is beyond the timetable's
 * start; then so far along its own line, its nose where the timetable has it; from afloat to wholly under by
 * the timetable's share; drawn where the timetable says drawn and nowhere else; under, each, when the wave's front
 * stands at the end of its line; and the beat's cues once, at the first tick the boat is beyond the start.
 * The two follow the boat one tick behind, and that stands (the lead's note n2350, Dec 4, 2026): the walk's contract hands a system the state of the tick before and no other part of this tick, so the timetable is held here at the metres of the tick before, 0.022 m of the boat short of this tick's; a test of another folder that holds the two against the boat allows that one tick.
 */
function scatterFaults(run: Played): string[] {
  const n = alligatorNumbers(run.world);
  const s = scatterOf(run.world);
  const out: string[] = [];
  let told = false;
  for (const t of run.ticks) {
    if (BEATS[t.slot.beat] !== 'scatter') continue;
    const table = scatterAt(run.world, t.boatWasM);
    const beyond = t.boatWasM > s.startBoatM;
    const cues = cuesFrom(t, ALLIGATOR);
    if (cues.length > 0 !== (beyond && !told)) out.push(`tick ${t.tick}: the beat's cues ${cues.length > 0 ? 'fall' : 'do not fall'}, and the boat is ${beyond ? '' : 'not '}beyond the timetable's start${told ? ', where they have fallen before' : ''}`);
    if (cues.length > 0) told = true;
    if ((t.slot.owes === true) === told) out.push(`tick ${t.tick}: the mark of the cues owed is ${t.slot.owes === true ? 'on' : 'off'} the slot`);
    if (t.slot.animals.length !== table.length) { out.push(`tick ${t.tick}: ${t.slot.animals.length} animals`); continue; }
    t.slot.animals.forEach((animal, i) => {
      const k = n.escapeLines.indexOf(animal.line);
      if (k < 0) { out.push(`tick ${t.tick}: animal ${i} is on line ${animal.line}, none of the two of the escape`); return; }
      const at = table[k];
      // At its rest each floats higher by the config's own number (creatures.alligator.build.escapeRestUpM), and from there under by the timetable's share.
      const deepM = at.under01 >= 1 ? n.underDepthM : at.under01 * (n.underDepthM + n.escapeRestUpM) - n.escapeRestUpM;
      if (shows(animal, n) !== at.drawn) out.push(`tick ${t.tick}: animal ${i} ${shows(animal, n) ? 'shows' : 'does not show'}, and the timetable has it ${at.drawn ? 'drawn' : 'not drawn'}`);
      if (Math.abs(animal.deepM - deepM) > 1e-9) out.push(`tick ${t.tick}: animal ${i} lies ${animal.deepM.toFixed(4)} m deep, and the timetable has it ${deepM.toFixed(4)} m deep`);
      if (distFlat(noseOf(animal, n), at.p) > 1e-6) out.push(`tick ${t.tick}: the nose of animal ${i} is ${distFlat(noseOf(animal, n), at.p).toFixed(3)} m from where the timetable has it on its line`);
      if (t.boatWasM >= s.animals[k].frontBoatM && shows(animal, n)) out.push(`tick ${t.tick}: animal ${i} shows, and the wave's front stands at the end of its line`);
    });
  }
  return out;
}

/**
 * It leaves its rest by the table and by nothing else (the lead's ruling n2300, Dec 4, 2026): at its rest while the
 * table stands before the state the config names; from the tick the table stands there, or past it, one tick of its
 * glide on at each tick, afloat on the way in, to the line's first corner; and there it waits.
 */
function leaveFaults(run: Played): string[] {
  const n = alligatorNumbers(run.world);
  const out: string[] = [];
  let wantM = n.restM;
  for (const t of run.ticks) {
    if (routeIndex(run.world, t.at) >= n.leaveRestAt) wantM = Math.min(n.toM.wake, wantM + n.glideTickM);
    const a = t.slot.animals[0];
    if (t.slot.animals.length !== 1 || a.line !== 0) { out.push(`tick ${t.tick}: it is not the one animal on the way in`); continue; }
    if (Math.abs(a.alongM - wantM) > 1e-9) out.push(`tick ${t.tick}: its nose is ${a.alongM.toFixed(4)} m along its line, and by the table it is ${wantM.toFixed(4)} m along`);
    if (a.deepM !== 0) out.push(`tick ${t.tick}: it lies ${a.deepM.toFixed(4)} m deep as it leaves its rest`);
  }
  return out;
}

/** A state of a preset with the table set to a state, and the alligator's part made for that table: as a preset or a set-back makes it there. */
function stateMadeAt(world: World, preset: string, at: string): WorldState {
  const state = stateAt(world, preset, at);
  const slot = alligatorSystem.make({ world, seed, preset, table: state.walker.table } as Parameters<typeof alligatorSystem.make>[0]);
  return { ...state, slots: { ...state.slots, [ALLIGATOR]: slot } };
}

const startSlot = (world: World, state: WorldState): AlligatorSlot => slotOf<AlligatorSlot>(state, ALLIGATOR);

describe('the alligator: every line of its `does` is played, each started by the table', () => {
  it('has one beat for each line of `does`, found by the line\'s first words', () => {
    const world = worldWith({});
    const lines = creatureOf(world, ALLIGATOR).does;
    const found = Object.values(ALLIGATOR_DOES).map((starts) => lines.filter((line) => line.startsWith(starts)));
    expect(found.map((f) => f.length)).toEqual(BEATS.map(() => 1));
    expect(found.flat().sort()).toEqual([...lines].sort());
    // Broken: first words that no line of `does` starts with.
    expect(() => beatOf(world, ALLIGATOR, `${ALLIGATOR_DOES.pass} not`)).toThrow(/has 0 lines in its `does`/);
  });

  it('its wake crosses the water at the landing: in a walk that begins with the arrival it crosses behind the boat, goes under, is not drawn, comes up behind its rest and swims in to it, tick by tick as the walk\'s timetable and its swim in have it; and there it stays with the table', () => {
    const world = worldWith({});
    const n = alligatorNumbers(world);
    const a = arrivalOf(world);
    const preset = unitOfArea(world, beatOfName(world, 'wake').area);
    const from = stateAt(world, preset);
    expect(from.walker.table.at).toBe(n.states.wake);
    expect(arrivalBegins(world, { preset, table: from.walker.table })).toBe(true);
    const restTick = restTickOf(world);
    expect(MAX_TICKS).toBeGreaterThan(restTick);
    const run = play(world, from, MAX_TICKS);
    const first = startSlot(world, from);
    const wake = BEATS.indexOf('wake');
    // Before the first tick it lies afloat with its nose at the start of the layout's `line_before`. The beat begins with the walk, where nothing can be set off yet: its cues are owed to the first step.
    expect(first).toEqual({ beat: wake, animals: [{ line: n.crossLine, alongM: 0, deepM: 0 }], arrives: true, owes: true });
    expect(distFlat(noseOf(first.animals[0], n), layoutLines().before[0])).toBeCloseTo(0, 9);
    expect(n.lines[n.crossLine].points.map((p) => [p[0], p[2]])).toEqual(layoutLines().before.map((p) => [p[0], p[2]]));
    // Tick by tick it is where, as deep and as drawn as the timetable has it.
    expect(arrivalFaults(run)).toEqual([]);
    // It is drawn on its crossing, not drawn from the line's end to its rest, and drawn again from the first tick of its way up.
    const shown = (tick: number): boolean => drawing.draw(run.ticks[tick - 1].slot, tick, world).length === 1;
    expect(shown(a.underTick - 1)).toBe(true);
    for (let tick = a.underTick; tick <= a.upFromTick; tick += 1) expect(drawing.draw(run.ticks[tick - 1].slot, tick, world)).toEqual([]);
    expect(shown(a.upFromTick + 1)).toBe(true);
    // It comes up behind its rest (the lead's ruling n2500, Dec 4, 2026): from the tick it is under to the tick it comes up from it lies still, on the way in carried back, where it comes up.
    const build = (creatureOf(world, ALLIGATOR) as unknown as { build: { swimInM: number; swimInMps: number } }).build;
    const upShort = build.swimInM + (a.afloatTick - a.upFromTick) * build.swimInMps * world.tickSeconds;
    expect(build.swimInM).toBeGreaterThan(0);
    for (let tick = a.underTick; tick <= a.upFromTick; tick += 1) {
      const animal = run.ticks[tick - 1].slot.animals[0];
      expect(animal.line).toBe(0);
      expect(animal.alongM).toBeCloseTo(n.restM - upShort, 9);
      expect(animal.wentM).toBeUndefined();
    }
    // From there it swims in, heading as its line heads at its rest, at the config's speed, a tick's way in every tick, until it is at its rest.
    for (let tick = a.upFromTick + 1; tick <= restTick; tick += 1) {
      const animal = run.ticks[tick - 1].slot.animals[0];
      const was = run.ticks[tick - 2].slot.animals[0];
      expect(animal.line).toBe(0);
      expect(animal.alongM).toBeGreaterThan(was.alongM);
      expect(animal.alongM - was.alongM).toBeLessThanOrEqual(n.swimInTickM + 1e-9);
      expect(animal.wentM).toBeCloseTo(animal.alongM - was.alongM, 12);
      expect(onLine(n.lines[0], animal.alongM).yawDeg).toBe(onLine(n.lines[0], n.restM).yawDeg);
    }
    expect(n.swimInTickM).toBeCloseTo(build.swimInMps * world.tickSeconds, 12);
    // At the timetable's tick it is afloat, the tick of the landing's judged view, its nose is the config's metres short of its rest, and it still swims.
    const judged = run.ticks[a.afloatTick - 1].slot;
    expect(run.ticks[a.afloatTick - 2].slot.animals[0].deepM).toBeGreaterThan(0);
    expect(judged.animals[0].deepM).toBe(0);
    expect(judged.animals[0].alongM).toBeCloseTo(n.restM - build.swimInM, 9);
    expect(judged.animals[0].wentM).toBeGreaterThan(0);
    expect(judged.arrives).toBe(true);
    // Afloat at its rest when its swim in ends, its middle at the `centre` of its solid in the layout; and there it stays, still, for as long as the table stays.
    const rest: AlligatorSlot = { beat: wake, animals: [{ line: 0, alongM: n.restM, deepM: 0 }] };
    expect(restTick).toBeGreaterThan(a.afloatTick);
    expect(run.ticks[restTick - 2].slot.animals[0].alongM).toBeLessThan(n.restM);
    expect(run.ticks[restTick - 1].slot).toEqual({ ...rest, animals: [{ ...rest.animals[0], wentM: run.ticks[restTick - 1].slot.animals[0].wentM }] });
    expect(run.ticks[restTick].slot).toEqual(rest);
    expect(run.ticks.at(-1)!.slot).toEqual(rest);
    expect(distFlat(onLine(n.lines[0], n.restM - n.size[2] / 2).p, layoutLines().centre)).toBeCloseTo(0, 9);
    expect(clockFaults(run, first)).toEqual([]);
    expect(lineFaults(run)).toEqual([]);
    // In a walk that does not begin with the arrival it lies afloat at its rest from the start and stays: the first state made at a set-back's preset.
    const back = setBackPresets(world)[0].name;
    expect(arrivalBegins(world, { preset: back, table: from.walker.table })).toBe(false);
    const still = alligatorSystem.make({ world, seed, preset: back, table: from.walker.table } as Parameters<typeof alligatorSystem.make>[0]);
    expect(still).toEqual({ ...rest, owes: true });
    const stays = play(world, { ...from, slots: { ...from.slots, [ALLIGATOR]: still } }, a.afloatTick);
    for (const t of stays.ticks) expect(t.slot).toEqual(rest);
    // Broken: the glide of the days before (from its rest along the way in, at the config's speed, from the first tick).
    const old = { world, ticks: run.ticks.map((t) => ({ ...t, slot: { beat: wake, animals: [{ line: 0, alongM: Math.min(n.lines[0].at[1], t.tick * n.glideTickM), deepM: 0 }] } })) };
    expect(arrivalFaults(old).join('\n')).toMatch(/from where the timetable has it on the line of the crossing/);
    expect(arrivalFaults(old).join('\n')).toMatch(/it shows, and the timetable has it not drawn/);
    // Broken: it comes to the line's end afloat and is drawn there; it comes up a tick late; it keeps the mark when it is afloat.
    const afloat = { world, ticks: run.ticks.map((t) => (t.tick === a.underTick ? { ...t, slot: { ...t.slot, animals: [{ ...t.slot.animals[0], deepM: 0 }] } } : t)) };
    expect(arrivalFaults(afloat).join('\n')).toMatch(new RegExp(`tick ${a.underTick}: it shows, and the timetable has it not drawn`));
    const late = { world, ticks: run.ticks.map((t, i) => (t.tick > a.upFromTick && t.tick <= a.afloatTick ? { ...t, slot: run.ticks[i - 1].slot } : t)) };
    expect(arrivalFaults(late).join('\n')).toMatch(/it does not show, and the timetable has it drawn/);
    const marked = { world, ticks: run.ticks.map((t) => (t.tick === restTick ? { ...t, slot: { ...t.slot, arrives: true as const } } : t)) };
    expect(arrivalFaults(marked).join('\n')).toMatch(new RegExp(`tick ${restTick}: the timetable's mark is on the slot`));
    // Broken: the way of the days before, straight up at its rest, where it lay still at the judged view's tick; and a swim in at twice its speed.
    const straight = { world, ticks: run.ticks.map((t) => (t.tick >= a.underTick ? { ...t, slot: { ...t.slot, animals: [{ line: 0, alongM: n.restM, deepM: t.slot.animals[0].deepM }] } } : t)) };
    expect(arrivalFaults(straight).join('\n')).toMatch(new RegExp(`tick ${a.afloatTick}: its middle is .* m from where its swim in has it`));
    const hasty = { world, ticks: run.ticks.map((t) => (t.tick > a.upFromTick && t.tick < restTick ? { ...t, slot: { ...t.slot, animals: [{ ...t.slot.animals[0], alongM: Math.min(n.restM, n.restM - upShort + 2 * (t.tick - a.upFromTick) * n.swimInTickM) }] } } : t)) };
    expect(clockFaults(hasty, first).join('\n')).toMatch(/moves .* m in a tick/);
    expect(arrivalFaults(hasty).join('\n')).toMatch(/m from where its swim in has it/);
    // Broken: a run in which the animal goes on by itself, the table standing; one in which it leaves its line; one in which it leaves one line for another and shows.
    const onward = { world, ticks: run.ticks.map((t) => (t.tick <= restTick ? t : { ...t, slot: { beat: t.tick === restTick + 1 ? t.slot.beat + 1 : t.slot.beat, animals: t.slot.animals } })) };
    expect(clockFaults(onward, first).join('\n')).toMatch(/begins and the table has not moved/);
    const leap = { world, ticks: run.ticks.map((t) => (t.tick <= restTick ? t : { ...t, slot: { ...t.slot, animals: [{ ...t.slot.animals[0], alongM: n.lines[0].lengthM + n.size[2] }] } })) };
    expect(clockFaults(leap, first).join('\n')).toMatch(/moves .* m in a tick/);
    const jump = { world, ticks: run.ticks.map((t) => (t.tick === a.underTick ? { ...t, slot: { ...t.slot, animals: [{ ...t.slot.animals[0], deepM: 0 }] } } : t)) };
    expect(clockFaults(jump, first).join('\n')).toMatch(/leaves line 3 for line 0 and shows/);
    const aside = layoutLines().all.map((line) => line.map((p): Vec3 => [p[0] + n.size[2], p[1], p[2] + n.size[2]]));
    expect(lineFaults(run, aside).join('\n')).toMatch(/the nose of animal 0 is .* m off the lines of the layout/);
  });

  it('leaves its rest as the walker leaves the landing for the boardwalk: by the table it glides to the first corner of its line at the speed of its glide and waits there; the pass begins from the corner, or from where it is, late', () => {
    const scratch = worldWith({});
    const n0 = alligatorNumbers(scratch);
    const into = actInto(scratch, n0.leaveRest);
    const world = worldWith({ [FIRST_ACT]: input(scratch, into.id) });
    const n = alligatorNumbers(world);
    const build = (creatureOf(world, ALLIGATOR) as unknown as { build: { leaveRest: string; glideSpeedMps: number } }).build;
    const wake = BEATS.indexOf('wake');
    const rest: AlligatorSlot = { beat: wake, animals: [{ line: 0, alongM: n.restM, deepM: 0 }] };
    const corner: AlligatorSlot = { beat: wake, animals: [{ line: 0, alongM: n.toM.wake, deepM: 0 }] };
    // The state is the config's, a state of the table past the wake's; the corner is the layout's, the second point of the way in; the speed is the config's.
    expect(n.leaveRest).toBe(build.leaveRest);
    expect(routeIndex(world, n.leaveRest)).toBeGreaterThan(routeIndex(world, n.states.wake));
    expect(routeIndex(world, n.leaveRest)).toBeLessThanOrEqual(routeIndex(world, n.states.pass));
    expect(distFlat(onLine(n.lines[0], n.toM.wake).p, layoutLines().way[1])).toBeCloseTo(0, 9);
    expect(n.toM.wake - n.restM).toBeCloseTo(distFlat(layoutLines().centre, layoutLines().way[1]) - n.size[2] / 2, 9);
    expect(n.glideTickM).toBeCloseTo(build.glideSpeedMps / sources.config.clock.tickHz, 12);
    // A state made before that state has it afloat at its rest, with no mark; one made in that state or past it, short of the pass, has it at the corner.
    const preset = unitOfArea(world, beatOfName(world, 'wake').area);
    const route = world.table.areas.flatMap((a) => a.states.map((s) => s.id));
    const madeAt = (at: string): AlligatorSlot => alligatorSystem.make({ world, seed, preset, table: { ...stateAt(world, preset).walker.table, at } } as Parameters<typeof alligatorSystem.make>[0]);
    const before = route.filter((id) => routeIndex(world, id) > routeIndex(world, n.states.wake) && routeIndex(world, id) < n.leaveRestAt);
    const after = route.filter((id) => routeIndex(world, id) >= n.leaveRestAt && routeIndex(world, id) < routeIndex(world, n.states.pass));
    expect(before).toContain(into.from);
    expect(after).toContain(n.leaveRest);
    for (const id of before) expect(madeAt(id)).toEqual(rest);
    for (const id of after) expect(madeAt(id)).toEqual(corner);
    // The walker stands at the landing, past its first state: it lies at its rest. He leaves for the boardwalk at the guide's tick: it glides off.
    const from = stateMadeAt(world, preset, into.from);
    const first = startSlot(world, from);
    expect(first).toEqual(rest);
    const run = play(world, from, MAX_TICKS);
    for (const t of run.ticks.slice(0, FIRST_ACT - 1)) expect(t.slot).toEqual(rest);
    expect(run.ticks[FIRST_ACT - 1].at).toBe(n.leaveRest);
    expect(run.ticks[FIRST_ACT - 1].slot.animals[0].alongM).toBeCloseTo(n.restM + n.glideTickM, 12);
    expect(leaveFaults(run)).toEqual([]);
    // It is at the corner after the ticks of that way at that speed, and waits there, afloat and drawn, with no cue of its own and no beat begun.
    const glideTicks = Math.ceil((n.toM.wake - n.restM) / n.glideTickM - 1e-9);
    const there = run.ticks.findIndex((t) => t.slot.animals[0].alongM === n.toM.wake);
    expect(there).toBe(FIRST_ACT - 1 + glideTicks - 1);
    expect(MAX_TICKS).toBeGreaterThan(FIRST_ACT + glideTicks);
    // In the tick it comes to the corner the state still says how far its nose went in that tick (its mark for the water's wake, tests/creatures/alligator-wake.test.ts); from the next tick on it lies still and says none.
    const came = run.ticks[there].slot.animals[0];
    expect(came.wentM).toBeCloseTo(n.toM.wake - run.ticks[there - 1].slot.animals[0].alongM, 12);
    expect({ ...run.ticks[there].slot, animals: [{ line: came.line, alongM: came.alongM, deepM: came.deepM }] }).toEqual(corner);
    for (const t of run.ticks.slice(there + 1)) expect(t.slot).toEqual(corner);
    expect(run.ticks.flatMap((t) => cuesFrom(t, ALLIGATOR))).toEqual([]);
    for (const t of run.ticks) expect(drawing.draw(t.slot, t.tick, world).length).toBeGreaterThan(0);
    expect(clockFaults(run, first)).toEqual([]);
    expect(lineFaults(run)).toEqual([]);
    // Where the table stands before that state it stays where it lies, also short of the corner: it never glides back.
    const half: AlligatorSlot = { beat: wake, animals: [{ line: 0, alongM: (n.restM + n.toM.wake) / 2, deepM: 0 }] };
    const held = play(scratch, { ...stateMadeAt(scratch, preset, into.from), slots: { ...stateMadeAt(scratch, preset, into.from).slots, [ALLIGATOR]: half } }, FIRST_ACT);
    for (const t of held.ticks) expect(t.slot).toEqual(half);

    // The pass begins from where it is. From the corner: the test of the pass, below. Short of the corner (a walker at the broken end before it): it glides on from there at the same speed, late, with no leap.
    const toPass = actInto(scratch, n.states.pass);
    const lateWorld = worldWith({ [FIRST_ACT]: input(scratch, toPass.id) });
    const passPreset = unitOfArea(lateWorld, beatOfName(lateWorld, 'pass').area);
    const made = stateMadeAt(lateWorld, passPreset, toPass.from);
    expect(startSlot(lateWorld, made)).toEqual(corner);
    const late = play(lateWorld, { ...made, slots: { ...made.slots, [ALLIGATOR]: rest } }, MAX_TICKS);
    const begun = late.ticks[FIRST_ACT - 1];
    expect(begun.slot.beat).toBe(BEATS.indexOf('pass'));
    expect(begun.slot.animals[0].alongM).toBeCloseTo(n.restM + FIRST_ACT * n.glideTickM, 9);
    expect(begun.slot.animals[0].alongM).toBeLessThan(n.toM.wake);
    expect(cuesFrom(begun, ALLIGATOR)).toEqual(beatOfName(lateWorld, 'pass').cues);
    const steps = late.ticks.slice(1).map((t, i) => t.slot.animals[0].alongM - late.ticks[i].slot.animals[0].alongM);
    expect(Math.max(...steps)).toBeLessThanOrEqual(n.glideTickM + 1e-12);
    expect(late.ticks.at(-1)!.slot).toEqual({ beat: BEATS.indexOf('pass'), animals: [{ line: 0, alongM: n.toM.pass, deepM: n.underDepthM }] });
    // It comes past the broken end later than from the corner by the ticks of the way it had not made: no faster glide makes them up.
    const onTime = play(lateWorld, made, MAX_TICKS);
    const passTick = (r: Played): number => r.ticks.find((t) => t.slot.animals[0].alongM >= n.passAtM)!.tick;
    expect(Math.abs(passTick(late) - passTick(onTime) - (n.toM.wake - begun.slot.animals[0].alongM) / n.glideTickM)).toBeLessThan(1);
    expect(passTick(late)).toBeGreaterThan(passTick(onTime));
    expect(clockFaults(late, rest)).toEqual([]);
    expect(lineFaults(late)).toEqual([]);

    // Broken: the glide of the days before, from the first tick; a glide that begins a tick before the table is there; one at twice the speed; one that leaps to the corner; one that dips under on its way.
    const old = { world, ticks: run.ticks.map((t) => ({ ...t, slot: { beat: wake, animals: [{ line: 0, alongM: Math.min(n.toM.wake, t.tick * n.glideTickM), deepM: 0 }] } })) };
    expect(leaveFaults(old)[0]).toMatch(/^tick 1: its nose is .* m along its line, and by the table it is /);
    const early = { world, ticks: run.ticks.map((t, i) => (i + 1 < run.ticks.length ? { ...t, slot: run.ticks[i + 1].slot } : t)) };
    expect(leaveFaults(early)[0]).toMatch(new RegExp(`^tick ${FIRST_ACT - 1}: its nose is `));
    const fast = { world, ticks: run.ticks.map((t) => ({ ...t, slot: { ...t.slot, animals: [{ ...t.slot.animals[0], alongM: Math.min(n.toM.wake, n.restM + 2 * (t.slot.animals[0].alongM - n.restM)) }] } })) };
    expect(leaveFaults(fast)[0]).toMatch(new RegExp(`^tick ${FIRST_ACT}: its nose is `));
    const leap = { world, ticks: run.ticks.map((t) => (t.tick < FIRST_ACT ? t : { ...t, slot: corner })) };
    expect(leaveFaults(leap)[0]).toMatch(new RegExp(`^tick ${FIRST_ACT}: its nose is `));
    expect(clockFaults(leap, first).join('\n')).toMatch(/moves .* m in a tick/);
    const dips = { world, ticks: run.ticks.map((t) => (t.tick === FIRST_ACT + 5 ? { ...t, slot: { ...t.slot, animals: [{ ...t.slot.animals[0], deepM: n.sinkTickM }] } } : t)) };
    expect(leaveFaults(dips)).toEqual([`tick ${FIRST_ACT + 5}: it lies ${n.sinkTickM.toFixed(4)} m deep as it leaves its rest`]);
    // Broken: a late pass in which it leaps to the corner as the pass begins, as a pass that began where the wake had left it would.
    const leapt = { world: lateWorld, ticks: late.ticks.map((t) => (t.tick === FIRST_ACT ? { ...t, slot: { ...t.slot, animals: [{ ...t.slot.animals[0], alongM: n.toM.wake }] } } : t)) };
    expect(clockFaults(leapt, rest).join('\n')).toMatch(/moves .* m in a tick/);
    // Broken: a config whose key names no state of the table, or the state of the wake itself.
    const own = creatureOf(world, ALLIGATOR) as unknown as { build: Record<string, unknown> };
    const withKey = (value: unknown): World => makeWorld({ ...sources, config: { ...sources.config, creatures: { ...sources.config.creatures, [ALLIGATOR]: { ...own, build: { ...own.build, leaveRest: value } } } } } as unknown as typeof sources, systems);
    expect(() => alligatorNumbers(withKey('no such state'))).toThrow(/leaveRest names `no such state`, which is no state of the table/);
    expect(() => alligatorNumbers(withKey(n.states.wake))).toThrow(/it leaves its rest after the state of its wake/);
    expect(() => alligatorNumbers(withKey(7))).toThrow(/leaveRest is not the name of a state/);
  });

  it('sets off the cues of a beat that begins as the state is made, at the first tick, once, at its nose: the wake at the start of the walk', () => {
    const world = worldWith({});
    const n = alligatorNumbers(world);
    const beat = beatOfName(world, 'wake');
    expect(beat.cues?.length ?? 0).toBeGreaterThan(0);
    const from = stateAt(world, unitOfArea(world, beat.area));
    const first = startSlot(world, from);
    const run = play(world, from, FIRST_ACT);
    /** The cues the alligator sets off in a run: the tick, the cue and where. */
    const cued = (r: Played) => r.ticks.flatMap((t) => t.events.flatMap((e) => (e.kind === 'cue' && e.from === ALLIGATOR ? [{ tick: t.tick, cue: e.cue, p: e.p }] : [])));
    // At the first tick, each cue of the beat once, at the nose as the animal lay when the state was made; none after it, and the mark is gone.
    expect(cued(run)).toEqual((beat.cues ?? []).map((cue) => ({ tick: from.tick + 1, cue, p: noseOf(first.animals[0], n) })));
    // In a walk that begins with the arrival that is the timetable's tick, and the nose is at the start of the layout's `line_before`.
    expect(first.arrives).toBe(true);
    expect(from.tick + 1).toBe(arrivalOf(world).cueTick);
    expect(distFlat(noseOf(first.animals[0], n), layoutLines().before[0])).toBeCloseTo(0, 9);
    expect(distFlat(noseOf(first.animals[0], n), layoutLines().centre)).toBeGreaterThan(n.size[2]);
    expect(run.ticks.every((t) => t.slot.owes === undefined)).toBe(true);
    // Nobody else sets one of them off: no act is reported twice.
    const others = run.ticks.flatMap((t) => t.events.flatMap((e) => (e.kind === 'cue' && e.from !== ALLIGATOR && (beat.cues ?? []).includes(e.cue) ? [e.from] : [])));
    expect(others).toEqual([]);
    // The same holds for a beat on a state at which a preset or a set-back makes the state: the pass at the end of the boardwalk.
    const pass = beatOfName(world, 'pass');
    const made = stateAt(world, unitOfArea(world, pass.area), n.states.pass);
    const madeSlot = alligatorSystem.make({ world, seed, preset: made.preset, table: made.walker.table } as Parameters<typeof alligatorSystem.make>[0]);
    expect(madeSlot.owes).toBe(true);
    const there = play(world, { ...made, slots: { ...made.slots, [ALLIGATOR]: madeSlot } }, FIRST_ACT);
    expect(cued(there)).toEqual((pass.cues ?? []).map((cue) => ({ tick: made.tick + 1, cue, p: noseOf(madeSlot.animals[0], n) })));
    // A beat that hangs on an act owes none: its cues go with the act, and they are the walk's.
    const eyes = alligatorSystem.make({ world, seed, preset: made.preset, table: { ...made.walker.table, at: n.states.eyes } } as Parameters<typeof alligatorSystem.make>[0]);
    expect(eyes.beat).toBe(BEATS.indexOf('eyes'));
    expect(eyes.owes).toBeUndefined();
    // Broken: the same start with the mark taken off the slot sets off nothing.
    const { owes: _owes, ...bare } = first;
    expect(cued(play(world, { ...from, slots: { ...from.slots, [ALLIGATOR]: bare } }, FIRST_ACT))).toEqual([]);
  });

  it('glides past just below the broken end of the boardwalk as the table comes to the end of the boardwalk, and slides under', () => {
    const scratch = worldWith({});
    const n0 = alligatorNumbers(scratch);
    const into = actInto(scratch, n0.states.pass);
    const world = worldWith({ [FIRST_ACT]: input(scratch, into.id) });
    const n = alligatorNumbers(world);
    const beat = beatOfName(world, 'pass');
    const from = stateAt(world, unitOfArea(world, beat.area), into.from);
    const first = startSlot(world, from);
    // Before the walker is at the end of the boardwalk it lies where the wake left it.
    expect(first).toEqual({ beat: BEATS.indexOf('wake'), animals: [{ line: 0, alongM: n.toM.wake, deepM: 0 }] });
    const run = play(world, from, MAX_TICKS);
    for (const t of run.ticks.slice(0, FIRST_ACT - 1)) expect(t.slot).toEqual(first);
    // The beat begins at the tick the table comes there, with its cues, each once and from the alligator.
    const begun = run.ticks[FIRST_ACT - 1];
    expect(begun.at).toBe(n.states.pass);
    expect(begun.slot.beat).toBe(BEATS.indexOf('pass'));
    expect(cuesFrom(begun, ALLIGATOR)).toEqual(beat.cues);
    expect(run.ticks.filter((t) => cuesFrom(t, ALLIGATOR).length > 0).map((t) => t.tick)).toEqual([begun.tick]);
    // The broken end, from the layout: the last point of the walker's path on the boardwalk. The nose comes nearest to it where the line does.
    const area = sources.layout.areas.find((a) => a.id === beat.area)!;
    const end = area.path.at(-1)!.p as Vec3;
    const gaps = run.ticks.map((t) => distFlat(noseOf(t.slot.animals[0], n), end));
    const nearest = gaps.indexOf(Math.min(...gaps));
    expect(Math.min(...gaps)).toBeCloseTo(offLine(layoutLines().way, end), 2);
    expect(Math.abs(run.ticks[nearest].slot.animals[0].alongM - n.passAtM)).toBeLessThanOrEqual(n.glideTickM);
    // It is on the water as it passes, slides under a little past the end, and is under when it stops: nothing of it is drawn then.
    for (const t of run.ticks) if (t.slot.animals[0].alongM < n.passAtM + n.underAfterPassM) expect(t.slot.animals[0].deepM).toBe(0);
    const last = run.ticks.at(-1)!;
    expect(last.slot).toEqual({ beat: BEATS.indexOf('pass'), animals: [{ line: 0, alongM: n.toM.pass, deepM: n.underDepthM }] });
    expect(n.toM.pass).toBeGreaterThan(n.passAtM + n.underAfterPassM);
    expect(shows(last.slot.animals[0], n)).toBe(false);
    expect(drawing.draw(last.slot, last.tick, world)).toEqual([]);
    expect(drawing.draw(run.ticks[nearest].slot, run.ticks[nearest].tick, world).length).toBeGreaterThan(0);
    expect(clockFaults(run, first)).toEqual([]);
    expect(lineFaults(run)).toEqual([]);
    // Broken: the same animal, under, drawn as if it lay on the water.
    expect(drawing.draw({ ...last.slot, animals: [{ ...last.slot.animals[0], deepM: 0 }] }, last.tick, world)).not.toEqual([]);

    // The beat plays once: a table that comes to the end of the boardwalk a second time starts nothing.
    const again = play(world, stateAtTable(world, from, last, into.from), FIRST_ACT);
    function stateAtTable(w: World, base: WorldState, t: ATick, at: string): WorldState {
      return { ...base, tick: 0, slots: { ...base.slots, [ALLIGATOR]: t.slot }, walker: { ...base.walker, table: { ...base.walker.table, at } } };
    }
    expect(again.ticks.at(-1)!.at).toBe(n.states.pass);
    expect(again.ticks.at(-1)!.slot).toEqual(last.slot);
    expect(again.ticks.flatMap((t) => cuesFrom(t, ALLIGATOR))).toEqual([]);
  });

  it('its eyes shine once more in the crossing, off to one side: begun by the walker\'s wade, whose cues are the walk\'s', () => {
    const scratch = worldWith({});
    const n0 = alligatorNumbers(scratch);
    const beat = beatOfName(scratch, 'eyes');
    if (!('act' in beat.on)) throw new Error('the beat of the eyes hangs on no act.');
    const wade = actOf(scratch, beat.on.act);
    const before = actInto(scratch, wade.from);
    const world = worldWith({ [FIRST_ACT]: input(scratch, before.id), [2 * FIRST_ACT]: input(scratch, wade.id) });
    const n = alligatorNumbers(world);
    const from = stateAt(world, unitOfArea(world, beat.area), before.from);
    const first = startSlot(world, from);
    // Until the wade it lies under, where its pass left it.
    expect(first).toEqual({ beat: BEATS.indexOf('pass'), animals: [{ line: 0, alongM: n.toM.pass, deepM: n.underDepthM }] });
    const run = play(world, from, MAX_TICKS);
    for (const t of run.ticks.slice(0, 2 * FIRST_ACT - 1)) expect(t.slot).toEqual(first);
    const begun = run.ticks[2 * FIRST_ACT - 1];
    expect(begun.at).toBe(n0.states.eyes);
    expect(begun.slot.beat).toBe(BEATS.indexOf('eyes'));
    // The cues of this beat go with the act, set off by the walk: the alligator sets off none.
    expect(run.ticks.flatMap((t) => cuesFrom(t, ALLIGATOR))).toEqual([]);
    expect(begun.events.flatMap((e) => (e.kind === 'cue' ? [e.cue] : []))).toEqual(expect.arrayContaining(beat.cues ?? []));
    // It comes up until only its eyes and the tips of its back show, and glides to the end of its line.
    const last = run.ticks.at(-1)!;
    expect(last.slot).toEqual({ beat: BEATS.indexOf('eyes'), animals: [{ line: 0, alongM: n.lines[0].lengthM, deepM: n.eyesDepthM }] });
    expect(distFlat(noseOf(last.slot.animals[0], n), layoutLines().way.at(-1)!)).toBeCloseTo(0, 9);
    expect(n.eyesDepthM).toBeGreaterThan(0);
    expect(n.eyesDepthM).toBeLessThan(n.underDepthM);
    expect(drawing.draw(last.slot, last.tick, world).length).toBeGreaterThan(0);
    // Off to one side: the end of its line lies clear of the walker's path through the crossing.
    const path = sources.layout.areas.find((a) => a.id === beat.area)!.path.map((p) => p.p as Vec3);
    expect(offLine(path, layoutLines().way.at(-1)!)).toBeGreaterThan(n.size[0]);
    expect(clockFaults(run, first)).toEqual([]);
    expect(lineFaults(run)).toEqual([]);
  });

  it('in the escape two alligators scatter from the wave as the boat passes: the walk\'s timetable lays the two by the boat\'s metres, each on its own line of the layout, and each is under at its end before the wave\'s front is there', () => {
    const scratch = worldWith({});
    const n0 = alligatorNumbers(scratch);
    const into = actInto(scratch, n0.states.scatter);
    // The boat of the test: it goes on from the tick the table stands in the state of the boat, and is where the wave's front stands at the further line's end at half the run.
    const farM = Math.max(...scatterOf(scratch).animals.map((a) => a.frontBoatM));
    const world = worldWith({ [FIRST_ACT]: input(scratch, into.id) }, boatOf(n0.boatUnit, n0.states.scatter, farM / (MAX_TICKS / 2)));
    const n = alligatorNumbers(world);
    const s = scatterOf(world);
    const beat = beatOfName(world, 'scatter');
    expect(n.boatUnit).toBe(unitOfArea(world, beat.area));
    const from = stateAt(world, unitOfArea(world, beat.area), into.from);
    const first = startSlot(world, from);
    expect(first.beat).toBe(BEATS.indexOf('eyes'));
    const run = play(world, from, MAX_TICKS);
    const begun = run.ticks[FIRST_ACT - 1];
    expect(begun.at).toBe(n.states.scatter);
    expect(begun.slot.beat).toBe(BEATS.indexOf('scatter'));
    // As the beat begins the two lie at the starts of their lines, afloat as the one at the landing lies at its rest, and stay there: no cue falls yet.
    expect(n.escapeRestUpM).toBeGreaterThan(0);
    expect(begun.slot.animals).toEqual(n.scatterLines.map((line) => ({ line, alongM: 0, deepM: -n.escapeRestUpM })));
    expect(new Set(n.scatterLines).size).toBe(2);
    expect(cuesFrom(begun, ALLIGATOR)).toEqual([]);
    // The lines of the timetable are the animal's own two, in the layout's order.
    n.escapeLines.forEach((line, k) => expect(n.lines[line].lengthM).toBeCloseTo(s.animals[k].lengthM, 9));
    expect([...n.escapeLines].sort()).toEqual([...n.scatterLines].sort());
    // The beat's cues fall once, at the first tick the boat is beyond the timetable's start; there each makes off.
    const off = run.ticks.find((t) => t.boatWasM > s.startBoatM)!;
    expect(off.tick).toBeGreaterThan(begun.tick);
    expect(cuesFrom(off, ALLIGATOR)).toEqual(beat.cues);
    expect(run.ticks.filter((t) => cuesFrom(t, ALLIGATOR).length > 0).map((t) => t.tick)).toEqual([off.tick]);
    expect(run.ticks[off.tick - 2].slot.animals.every((a) => a.alongM === 0 && a.deepM === -n.escapeRestUpM)).toBe(true);
    expect(off.slot.animals.every((a) => a.alongM > 0)).toBe(true);
    expect(scatterFaults(run)).toEqual([]);
    // Each is under before the wave's front stands at the end of its line (rule 9), by the timetable's own metres and by the run.
    s.animals.forEach((a) => expect(s.underBoatM).toBeLessThan(a.frontBoatM));
    const under = run.ticks.find((t) => t.slot.animals.every((a) => !shows(a, n)))!;
    expect(under.boatWasM).toBeLessThan(Math.min(...s.animals.map((a) => a.frontBoatM)));
    expect(run.ticks.at(-1)!.boatWasM).toBeGreaterThan(farM);
    // Both are drawn while they make off, each as its own part; at the ends of their lines they are under, and nothing is drawn.
    const mid = run.ticks.find((t) => t.boatWasM > (s.startBoatM + s.underFromBoatM) / 2)!;
    expect(new Set(drawing.draw(mid.slot, mid.tick, world).map((t) => ('part' in t ? t.part : '')))).toEqual(new Set(ALLIGATOR_PARTS));
    const last = run.ticks.at(-1)!;
    expect(last.slot.animals).toEqual(n.scatterLines.map((line) => ({ line, alongM: n.lines[line].lengthM, deepM: n.underDepthM })));
    expect(drawing.draw(last.slot, last.tick, world)).toEqual([]);
    // In a world with no part that keeps the boat's metres no boat has gone a metre: the two stay at their rests, and the cues stay owed.
    const boatless = play(worldWith({ [FIRST_ACT]: input(scratch, into.id) }), stateAt(scratch, unitOfArea(scratch, beat.area), into.from), MAX_TICKS / 4);
    expect(boatless.ticks.at(-1)!.slot).toEqual({ beat: BEATS.indexOf('scatter'), animals: n.scatterLines.map((line) => ({ line, alongM: 0, deepM: -n.escapeRestUpM })), owes: true });
    expect(boatless.ticks.flatMap((t) => cuesFrom(t, ALLIGATOR))).toEqual([]);
    // Broken: the scatter of the days before (both make off as the beat begins, at the old way's speed, and the cues fall there).
    const before = (t: ATick): ATick => (t.tick < begun.tick ? t : { ...t, events: t.tick === begun.tick ? off.events : t.tick === off.tick ? [] : t.events, slot: { beat: t.slot.beat, animals: n.scatterLines.map((line) => { const alongM = Math.min(n.lines[line].lengthM, OLD_WAY_SCATTER_MPS * world.tickSeconds * (t.tick - begun.tick + 1)); return { line, alongM, deepM: alongM < n.lines[line].lengthM ? n.eyesDepthM : n.underDepthM }; }) } });
    const old = scatterFaults({ world, ticks: run.ticks.map(before) }).join('\n');
    expect(old).toMatch(new RegExp(`tick ${begun.tick}: the beat's cues fall, and the boat is not beyond the timetable's start`));
    expect(old).toMatch(/from where the timetable has it on its line/);
    expect(old).toMatch(/does not show, and the timetable has it drawn/);
    // Broken: the two a second late; the two afloat at the ends of their lines; the two lower in the water at their rests, eyes up alone, as they lay before; the cues a second time.
    const late = scatterFaults({ world, ticks: run.ticks.map((t, i) => (i < 60 ? t : { ...t, slot: run.ticks[i - 60].slot })) }).join('\n');
    expect(late).toMatch(/from where the timetable has it on its line/);
    const afloat = scatterFaults({ world, ticks: run.ticks.map((t) => (t.boatWasM < s.underBoatM ? t : { ...t, slot: { ...t.slot, animals: t.slot.animals.map((a) => ({ ...a, deepM: 0 })) } })) }).join('\n');
    const lower = scatterFaults({ world, ticks: run.ticks.map((t) => (t.boatWasM > s.startBoatM ? t : { ...t, slot: { ...t.slot, animals: t.slot.animals.map((a) => ({ ...a, deepM: n.eyesDepthM })) } })) }).join('\n');
    expect(lower).toMatch(new RegExp(`tick ${begun.tick}: animal 0 lies ${n.eyesDepthM.toFixed(4)} m deep, and the timetable has it ${(-n.escapeRestUpM).toFixed(4)} m deep`));
    expect(afloat).toMatch(/shows, and the timetable has it not drawn/);
    expect(afloat).toMatch(/shows, and the wave's front stands at the end of its line/);
    const twice = scatterFaults({ world, ticks: run.ticks.map((t) => (t.tick === off.tick + 1 ? { ...t, events: off.events } : t)) });
    expect(twice).toEqual([`tick ${off.tick + 1}: the beat's cues fall, and the boat is beyond the timetable's start, where they have fallen before`]);
    // The two lines are the layout's own two of the escape.
    const escape = layoutLines().escape;
    expect(escape.length).toBe(2);
    last.slot.animals.forEach((a, i) => expect(distFlat(noseOf({ ...a, deepM: 0 }, n), escape[a.line - 1].at(-1)!)).toBeCloseTo(0, 9));
    // The big one is the second line's (kit/addenda/008, rule 6): it starts where the way in left it lying, turned end
    // for end, its nose where its tail lay; the other starts further from there. Broken: the two lines the other way round.
    const tail = onLine(n.lines[0], n.lines[0].lengthM - n.size[2]).p;
    const starts = begun.slot.animals.map((a) => distFlat(noseOf({ ...a, alongM: 0, deepM: 0 }, n), tail));
    expect(begun.slot.animals[0].line).toBe(escape.length);
    expect(starts[0]).toBeLessThan(starts[1]);
    expect(starts[0]).toBeLessThan(n.size[0]);
    const swapped = [...begun.slot.animals].reverse().map((a) => distFlat(noseOf({ ...a, alongM: 0, deepM: 0 }, n), tail));
    expect(swapped[0]).toBeGreaterThan(n.size[0]);
    if (process.env.CREATURES_PRINT) console.log(`the big one's nose at the start of its line of the escape lies ${(starts[0] * 1000).toFixed(1)} mm from where its tail lay at the end of the way in; the other's ${(starts[1] * 1000).toFixed(1)} mm`);
    expect(clockFaults({ world, ticks: run.ticks.slice(FIRST_ACT - 1) }, begun.slot)).toEqual([]);
    expect(lineFaults(run)).toEqual([]);
  });

  it('its four lines are read by their names: one more line under another name on its solid changes none of them', () => {
    // A layout like the one that is coming (the lead's note of Dec 3, 2026, 10:04 AM MT): the solid of the way in carries
    // one more list of points under a name of its own, here before its line and set off from it by the animal's length.
    const other = `${LINE}_after`;
    const n0 = alligatorNumbers(makeWorld(sources, systems));
    // The layout on disk may carry such a list already (the layout's seventh pass, kit/addenda/009; the lead's note of
    // Dec 3, 2026, 1:43 PM MT). So both layouts are made here from the one on disk: one whose solids of the alligator
    // carry their named lines and no other list of points, and one with one more list on the solid of the way in.
    const named = [LINE, SECOND, BEFORE];
    const withSolids = (change: (solid: Record<string, unknown>) => Record<string, unknown>): typeof sources =>
      ({
        ...sources,
        layout: {
          ...sources.layout,
          areas: sources.layout.areas.map((area) => ({
            ...area,
            solids: (area.solids as unknown as Record<string, unknown>[]).map((solid) => (String(solid.name).toLowerCase().includes(ALLIGATOR) ? change(solid) : solid)),
          })),
        },
      }) as unknown as typeof sources;
    const stripped = (solid: Record<string, unknown>): Record<string, unknown> =>
      Object.fromEntries(Object.entries(solid).filter(([key, value]) => named.includes(key) || !(key.startsWith(LINE) && Array.isArray(value))));
    const bare = withSolids(stripped);
    const coming = withSolids((solid) =>
      Array.isArray(solid[LINE]) && !Array.isArray(solid[SECOND])
        ? { [other]: (solid[LINE] as Vec3[]).map((p): Vec3 => [p[0] + n0.size[2], p[1], p[2] + n0.size[2]]), ...stripped(solid) }
        : stripped(solid),
    );
    expect(JSON.stringify(bare.layout)).not.toContain(`"${other}"`);
    expect(JSON.stringify(coming.layout)).toContain(`"${other}"`);
    expect(layoutLines(bare.layout)).toEqual(layoutLines());
    expect(layoutLines(coming.layout)).toEqual(layoutLines());
    const nBare = alligatorNumbers(makeWorld(bare, systems));
    expect(nBare.lines).toEqual(n0.lines);
    expect(nBare.scatterLines).toEqual(n0.scatterLines);
    // The rig reads them by name too: its four lines are the same under both layouts, and they are the layout's own.
    const n = alligatorNumbers(makeWorld(coming, systems));
    expect(n.lines).toEqual(n0.lines);
    expect(n.scatterLines).toEqual(n0.scatterLines);
    expect(n.lines.map((line) => line.points.map((p) => [p[0], p[2]]))).toEqual(layoutLines().all.map((line) => line.map((p) => [p[0], p[2]])));
    // Broken: the lines read by their place, every field of a solid of the alligator whose name begins as a line's does.
    const byPlace = (layout: typeof sources.layout): Vec3[][] =>
      layout.areas.flatMap((area) =>
        (area.solids as unknown as Record<string, unknown>[])
          .filter((solid) => String(solid.name).toLowerCase().includes(ALLIGATOR))
          .flatMap((solid) => Object.entries(solid).filter(([key, value]) => key.startsWith(LINE) && Array.isArray(value)).map(([, value]) => value as Vec3[])),
      );
    expect(byPlace(bare.layout).map((line) => JSON.stringify(line)).sort()).toEqual(layoutLines().all.map((line) => JSON.stringify(line)).sort());
    expect(byPlace(coming.layout).length).toBe(layoutLines().all.length + 1);
    expect(byPlace(coming.layout)[0]).not.toEqual(layoutLines().way);
    expect(byPlace(coming.layout).slice(1).length).not.toBe(layoutLines().escape.length);
  });

  it('at a preset past a beat stands as that beat left it', () => {
    const world = worldWith({});
    const n = alligatorNumbers(world);
    // The hall of roots lies past the crossing and before the escape.
    const hall = sources.config.units[(sources.config.creatures.spider as { unit: string }).unit].area;
    const far = startSlot(world, makeState(world, seed, unitOfArea(world, hall)));
    expect(far).toEqual({ beat: BEATS.indexOf('eyes'), animals: [{ line: 0, alongM: n.lines[0].lengthM, deepM: n.eyesDepthM }] });
  });
});

describe('the alligator: what it hands the walk and the drawing', () => {
  it('is never fought, touches nobody and stops nobody: no shape, no water and no floor of its own, and no set-back', () => {
    const world = worldWith({});
    const state = makeState(world, seed, unitOfArea(world, beatOfName(world, 'wake').area));
    expect(alligatorSystem.moving!(startSlot(world, state), 0, world)).toEqual({ shapes: [], waters: [], floors: [] });
    expect(alligatorSystem.putBack).toBeUndefined();
    const run = play(world, state, FIRST_ACT);
    expect(run.ticks.flatMap((t) => t.events).filter((e) => e.kind === 'setBack' || e.kind === 'refused' || e.kind === 'table')).toEqual([]);
  });

  it('the same tick draws the same frame, the drawing keeps the contract, and its parts are the rows of its parts.json', () => {
    const scratch = worldWith({});
    const n0 = alligatorNumbers(scratch);
    const into = actInto(scratch, n0.states.scatter);
    const world = worldWith({ [FIRST_ACT]: input(scratch, into.id) });
    const run = play(world, stateAt(world, unitOfArea(world, beatOfName(world, 'scatter').area), into.from), MAX_TICKS / 10);
    const draw = (slot: AlligatorSlot, tick: number) => drawing.draw(slot, tick, world);
    expect(sameFrameFaults(draw, run.ticks, limits.sameFrameDraws)).toEqual([]);
    const units = Object.keys(sources.config.units);
    const parts = new Set<string>();
    const built = new Set<string>();
    for (const t of run.ticks) {
      const list = draw(t.slot, t.tick);
      expect(faultsOf(list, units)).toEqual([]);
      for (const thing of list) if ('part' in thing) { parts.add(thing.part); if ((thing as { standIn?: boolean }).standIn === false) built.add(thing.part); }
    }
    const file = JSON.parse(readFileSync(resolve(ROOT, 'src/creatures', ALLIGATOR, 'parts.json'), 'utf8')) as { unit: string; parts: { id: string; state: string; madeOf: { by: string; files: string[]; script?: unknown } }[] };
    expect(file.unit).toBe((sources.config.creatures[ALLIGATOR] as { unit: string }).unit);
    expect(file.parts.map((p) => p.id).sort()).toEqual([...parts].sort());
    // A row follows what is handed in (the lead's note of Dec 3, 2026, 3:06 PM MT, point 6): the row of a part whose things are a built file
    // reads as built, made by the script that the folder's record of the file names, and holds the file; any other row reads as a stand-in.
    const register = (sources.config as unknown as { tools: { parts: { madeBy: Record<string, string[]>; scriptMade: string } } }).tools.parts;
    const [standInState, builtState] = Object.keys(register.madeBy);
    const record = JSON.parse(readFileSync(resolve(ROOT, 'src/creatures', ALLIGATOR, 'model.json'), 'utf8')) as { script: { branch: string; commit: string; path: string } };
    const modelFile = `public/${(sources.config.creatures[ALLIGATOR] as unknown as { build: { model: string } }).build.model}`;
    expect(built.size).toBeGreaterThan(0);
    for (const row of file.parts) {
      if (!built.has(row.id)) { expect(row.state).toBe(standInState); continue; }
      expect([row.id, row.state, row.madeOf.by]).toEqual([row.id, builtState, register.scriptMade]);
      expect(row.madeOf.script).toEqual(record.script);
      expect(row.madeOf.files).toContain(modelFile);
    }
    // Broken: a drawing that reads something besides the part, the tick and the world.
    let calls = 0;
    const drifting = (slot: AlligatorSlot, tick: number) => { calls += 1; return draw({ ...slot, animals: slot.animals.map((a) => ({ ...a, alongM: a.alongM + calls })) }, tick); };
    expect(sameFrameFaults(drifting, run.ticks.slice(FIRST_ACT, FIRST_ACT + 1), limits.sameFrameDraws).join('\n')).toMatch(/is not the first/);
  });
});
