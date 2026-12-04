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
import { makeState, makeWorld, slotOf, stepState, stillInputs } from '../../src/walk/state.ts';
import { distFlat } from '../../src/creatures/math.ts';
import { systems } from '../../src/creatures/systems.ts';
import { actOf, beatOf, creatureOf } from '../../src/creatures/table.ts';
import { ALLIGATOR_PARTS, drawing } from '../../src/creatures/alligator/draw.ts';
import { ALLIGATOR, ALLIGATOR_DOES, BEATS, alligatorNumbers, noseOf, onLine, piecesOf, shows, type AlligatorBeat, type AlligatorSlot } from '../../src/creatures/alligator/rig.ts';
import { alligatorSystem } from '../../src/creatures/alligator/system.ts';
import { limitsOf, sameFrameFaults } from './checks.ts';
import { ROOT, sources } from './hall.ts';

/** The longest run of a test, in ticks, and the tick at which the guide of a test does its first act: the tests' own. */
const MAX_TICKS = 3000;
const FIRST_ACT = 20;
const GUIDE = 'test guide';

interface ATick { tick: number; at: string; events: TickEvent[]; slot: AlligatorSlot }
interface Played { world: World; ticks: ATick[] }

const seed = sources.config.seed;
const limits = limitsOf();

/** A world with the creatures and a guide before them, who does the walker's acts of a script at their ticks, as the scenes' own systems will. */
function worldWith(script: Record<number, Input>): World {
  const guide: System<{ guide: true }> = {
    name: GUIDE,
    make: () => ({ guide: true }),
    step: (slot, ctx) => {
      const input = script[ctx.tick];
      if (input && !ctx.act(input, { p: ctx.walker.feet }).ok) throw new Error(`the guide's act "${input.verb}" did not hold at tick ${ctx.tick}.`);
      return slot;
    },
  };
  return makeWorld(sources, [guide, ...systems]);
}

/** The state of a preset with the table set to a state of that preset's unit: where the walker has come to on his way through it. */
function stateAt(world: World, preset: string, at?: string): WorldState {
  const state = makeState(world, seed, preset);
  return at === undefined ? state : { ...state, walker: { ...state.walker, table: { ...state.walker.table, at } } };
}

function play(world: World, from: WorldState, ticks: number): Played {
  const out: ATick[] = [];
  let state = from;
  for (let i = 0; i < ticks; i += 1) {
    const stepped = stepState(world, state, stillInputs(world));
    state = stepped.state;
    out.push({ tick: state.tick, at: state.walker.table.at, events: stepped.events, slot: slotOf<AlligatorSlot>(state, ALLIGATOR) });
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

/** The names of the three lines of the alligator in world/layout.json: the way in is the `line` of its solid that carries no second line; the escape's two are the `line` and the `line_2` of its solid that carries both. */
const LINE = 'line';
const SECOND = 'line_2';

/**
 * The lines of the alligator in world/layout.json, read here by a way of the test's own and each by its name, never by
 * its place among the fields of a solid: a field of another name that a solid of the alligator carries (a line of what
 * it did before, say) is none of the three.
 */
function layoutLines(layout: { areas: readonly { solids: readonly unknown[] }[] } = sources.layout): { way: Vec3[]; escape: Vec3[][]; all: Vec3[][] } {
  const ways: Vec3[][] = [];
  const escapes: Vec3[][][] = [];
  for (const area of layout.areas) {
    for (const solid of area.solids as Record<string, unknown>[]) {
      if (!String(solid.name).toLowerCase().includes(ALLIGATOR) || !Array.isArray(solid[LINE])) continue;
      if (Array.isArray(solid[SECOND])) escapes.push([solid[LINE] as Vec3[], solid[SECOND] as Vec3[]]);
      else ways.push(solid[LINE] as Vec3[]);
    }
  }
  if (ways.length !== 1 || escapes.length !== 1) throw new Error(`world/layout.json has ${ways.length} solids of the alligator with one line and ${escapes.length} with two; the way in and the escape are one each.`);
  return { way: ways[0], escape: escapes[0], all: [ways[0], ...escapes[0]] };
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

/** The glide keeps to the layout's lines: the nose is on one of them, and no piece swings farther off it than the config's reach (the tail of an animal at the start of its line lies behind the line's first corner, straight on). */
function lineFaults(run: Played, lines: Vec3[][] = layoutLines().all): string[] {
  const n = alligatorNumbers(run.world);
  const out: string[] = [];
  for (const t of run.ticks) {
    t.slot.animals.forEach((animal, i) => {
      const nose = noseOf(animal, n);
      const off = Math.min(...lines.map((l) => offLine(l, nose)));
      if (off > 1e-6) out.push(`tick ${t.tick}: the nose of animal ${i} is ${off.toFixed(3)} m off the lines of the layout`);
      piecesOf(animal, n).forEach((piece, k) => {
        const far = Math.min(...lines.map((l) => offLine(l, piece.p)));
        if (far > n.waveReachM + n.size[2]) out.push(`tick ${t.tick}: piece ${k + 1} of animal ${i} is ${far.toFixed(3)} m off the lines of the layout`);
      });
    });
  }
  return out;
}

/** Never by a clock of its own: an animal moves only toward where its beat takes it, no faster than the config's speeds, and a new beat begins only at a tick the table moved. */
function clockFaults(run: Played, before: AlligatorSlot): string[] {
  const n = alligatorNumbers(run.world);
  const fastest = Math.max(n.glideTickM, n.scatterTickM);
  const out: string[] = [];
  let was = before;
  for (const t of run.ticks) {
    const moved = t.events.some((e) => e.kind === 'table' && e.event.kind === 'moved');
    if (t.slot.beat !== was.beat && !moved) out.push(`tick ${t.tick}: beat ${t.slot.beat} begins and the table has not moved`);
    if (t.slot.beat === was.beat) {
      t.slot.animals.forEach((a, i) => {
        const step = a.alongM - was.animals[i].alongM;
        if (step < 0 || step > fastest + 1e-12) out.push(`tick ${t.tick}: animal ${i} moves ${step.toFixed(4)} m in a tick`);
        if (a.alongM > n.lines[a.line].lengthM + 1e-9) out.push(`tick ${t.tick}: animal ${i} is past the end of its line`);
      });
    }
    was = t.slot;
  }
  return out;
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

  it('its wake crosses the water at the landing: at the start it glides the first stretch of its line, and stays there with the table', () => {
    const world = worldWith({});
    const n = alligatorNumbers(world);
    const from = stateAt(world, unitOfArea(world, beatOfName(world, 'wake').area));
    expect(from.walker.table.at).toBe(n.states.wake);
    const run = play(world, from, MAX_TICKS);
    const first = startSlot(world, from);
    // The beat begins with the walk, where nothing can be set off yet: its cues are owed to the first step.
    expect(first).toEqual({ beat: BEATS.indexOf('wake'), animals: [{ line: 0, alongM: 0, deepM: 0 }], owes: true });
    // It glides at the config's speed from the first tick, and is at the end of the stretch when the speed has covered it.
    expect(run.ticks[0].slot.animals[0].alongM).toBeCloseTo(n.glideTickM, 12);
    const arrives = Math.ceil(n.toM.wake / n.glideTickM - 1e-9);
    expect(run.ticks[arrives - 2].slot.animals[0].alongM).toBeLessThan(n.toM.wake);
    expect(run.ticks[arrives - 1].slot.animals[0].alongM).toBe(n.toM.wake);
    // And there it stays for as long as the table stays: the stretch ends at the second corner of the layout's line.
    expect(run.ticks.at(-1)!.slot).toEqual({ beat: BEATS.indexOf('wake'), animals: [{ line: 0, alongM: n.toM.wake, deepM: 0 }] });
    expect(distFlat(noseOf(run.ticks.at(-1)!.slot.animals[0], n), layoutLines().way[1])).toBeCloseTo(0, 9);
    expect(clockFaults(run, first)).toEqual([]);
    expect(lineFaults(run)).toEqual([]);
    // Broken: a run in which the animal goes on by itself, the table standing; and one in which it leaves its line.
    const onward = { world, ticks: run.ticks.map((t, i) => (i < arrives ? t : { ...t, slot: { beat: i === arrives ? t.slot.beat + 1 : t.slot.beat, animals: t.slot.animals } })) };
    expect(clockFaults(onward, first).join('\n')).toMatch(/begins and the table has not moved/);
    const leap = { world, ticks: run.ticks.map((t, i) => (i < arrives ? t : { ...t, slot: { ...t.slot, animals: [{ ...t.slot.animals[0], alongM: n.lines[0].lengthM + n.size[2] }] } })) };
    expect(clockFaults(leap, first).join('\n')).toMatch(/moves .* m in a tick/);
    const aside = layoutLines().all.map((line) => line.map((p): Vec3 => [p[0] + n.size[2], p[1], p[2] + n.size[2]]));
    expect(lineFaults(run, aside).join('\n')).toMatch(/the nose of animal 0 is .* m off the lines of the layout/);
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

  it('in the escape two alligators scatter from the wave as the boat passes: two animals, each on its own line of the layout, and under at its end', () => {
    const scratch = worldWith({});
    const n0 = alligatorNumbers(scratch);
    const into = actInto(scratch, n0.states.scatter);
    const world = worldWith({ [FIRST_ACT]: input(scratch, into.id) });
    const n = alligatorNumbers(world);
    const beat = beatOfName(world, 'scatter');
    const from = stateAt(world, unitOfArea(world, beat.area), into.from);
    const first = startSlot(world, from);
    expect(first.beat).toBe(BEATS.indexOf('eyes'));
    const run = play(world, from, MAX_TICKS);
    const begun = run.ticks[FIRST_ACT - 1];
    expect(begun.at).toBe(n.states.scatter);
    expect(begun.slot.beat).toBe(BEATS.indexOf('scatter'));
    expect(begun.slot.animals.length).toBe(2);
    expect(begun.slot.animals.map((a) => a.line)).toEqual(n.scatterLines);
    expect(new Set(n.scatterLines).size).toBe(2);
    expect(cuesFrom(begun, ALLIGATOR)).toEqual(beat.cues);
    expect(run.ticks.filter((t) => cuesFrom(t, ALLIGATOR).length > 0).map((t) => t.tick)).toEqual([begun.tick]);
    // Both are drawn while they move off, each as its own part; at the ends of their lines they are under, and nothing is drawn.
    const mid = run.ticks[FIRST_ACT + 5];
    expect(new Set(drawing.draw(mid.slot, mid.tick, world).map((t) => ('part' in t ? t.part : '')))).toEqual(new Set(ALLIGATOR_PARTS));
    const last = run.ticks.at(-1)!;
    expect(last.slot.animals).toEqual(n.scatterLines.map((line) => ({ line, alongM: n.lines[line].lengthM, deepM: n.underDepthM })));
    expect(drawing.draw(last.slot, last.tick, world)).toEqual([]);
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

  it('its three lines are read by their names: one more line under another name on its solid changes none of them', () => {
    // A layout like the one that is coming (the lead's note of Dec 3, 2026, 10:04 AM MT): the solid of the way in carries
    // one more list of points under a name of its own, here before its line and set off from it by the animal's length.
    const other = `${LINE}_before`;
    const n0 = alligatorNumbers(makeWorld(sources, systems));
    // The layout on disk may carry such a list already (the layout's seventh pass, kit/addenda/009; the lead's note of
    // Dec 3, 2026, 1:43 PM MT). So both layouts are made here from the one on disk: one whose solids of the alligator
    // carry their named lines and no other list of points, and one with one more list on the solid of the way in.
    const named = [LINE, SECOND];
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
    // The rig reads them by name too: its three lines are the same under both layouts, and they are the layout's own.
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
    expect(byPlace(bare.layout)).toEqual(layoutLines().all);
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
