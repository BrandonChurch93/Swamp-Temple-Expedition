// The causeway (src/scenes/causeway/): what it draws against world/layout.json (the sample head as its built
// model, the lead's note n2340, Dec 4, 2026, 3:55 AM MT, point 2; the other upright heads as variants of it, the
// lead's note n2500, Dec 4, 2026, 2:38 PM MT, point 2; every other thing as a stand-in), its floors
// along the path, the thick vines at every state of the table (scenes_near_builder's built file while they are whole,
// by its own table: the lead's notes n2660 and n2740, Dec 4, 2026), and the same frame from the same tick.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { System, TickContext } from '../../walk/contract.ts';
import { moveToward } from '../../walk/drive.ts';
import { setBackPresets, stepState } from '../../walk/state.ts';
import { pointAt } from '../area.ts';
import { system } from './system.ts';
import { walkSeam } from '../../capture/walked.ts';
import { gatherDrawings, gatherHandsSlots } from '../../capture/world.ts';
import { builtWaterOf, markFaultsOf, standInsOf, type BuiltModel, type DrawList } from '../../core/draw.ts';
import { partOf, thingOf } from '../area.ts';
import { CUT, cutBuildOf, cutRow } from '../cut.ts';
import { standInOf, stillStandIns } from '../standins.ts';
import { makeState, makeWorld, stillInputs } from '../../walk/state.ts';
import { gatherSystems } from '../../walk/systems.ts';
import { actsIn, bladeHand, cutFaults, drawn, fallTicks, farFrom, lastStateOf, layoutFaults, partsFaults, pathFaults, pathOf, ROOT, SEED, sources, stateIn, swing, tableBefore, tick, walkTo, wayStates, world } from '../../../tests/scenes/checks.ts';
import type { TickEvent } from '../../walk/contract.ts';
import { bedSolids, builtHeads, fallenHeadSolids, filesFaults, otherHeadSolids, plinthSolids, sampleHeadSolid, stoneSolids } from './sample/head.ts';
import { builtVines } from './draw.ts';
import vinesTable from '../../../public/models/boardwalk/causeway.models.json';
import type { Pose } from '../../core/draw.ts';
import type { World } from '../../walk/contract.ts';
import { adriftAt, middleAt } from '../afloat-pose.ts';
import { builtModels } from '../boardwalk/models.ts';
import { fallingModels, type ModelTable } from '../boardwalk/models.ts';
import { afloatOf, drawing, type AfloatLength } from './draw.ts';
import { UNIT, type CausewaySlot } from './system.ts';

const vinesOf = (slot: unknown) => (slot as CausewaySlot).vines;
// The thick vines of the layout, and their part: scenes_near_builder's table draws them while they are whole (the lead's notes n2660 and n2740, Dec 4, 2026).
const vinesSolid = thingOf(sources, UNIT, CUT);
const vinesPart = partOf(UNIT, vinesSolid.name);
/** Whether a list draws a part as a model and as a stand-in at once. */
const twice = (list: DrawList, part: string): boolean => list.some((t) => t.is === 'model' && t.part === part) && standInsOf(list).some((t) => t.part === part);

// From the cut on, a unit whose table has the cut file draws that file node by node at every tick, also at rest
// (./draw.ts, vinesAt; the lead's ruling VD-3 of Dec 14, 2026, R1): the lengths that lie on the water drift there.
/** The nodes of the cut file at the table's rest, in the order the fall's drawing gives them. */
const restVines = (): BuiltModel[] => fallingModels(builtVines(sources, true), vinesTable as ModelTable, 1);
/** A turn brought to length one. */
const unit = (q: readonly number[]): number[] => q.map((v) => v / Math.hypot(...q));
/**
 * The most that any point of a length may stand off where it lay at rest while the length stands at a pose, in
 * metres, read from the pose alone: how far its middle has gone, and the chord that its turn gives a point at
 * its reach from that middle. No point of the length stands farther off than this.
 */
function strayOf(length: AfloatLength, rest: Pose, now: Pose): number {
  const middle = middleAt(rest, length.middle, now);
  const gone = Math.hypot(middle[0] - length.middle[0], middle[1] - length.middle[1], middle[2] - length.middle[2]);
  // The turn from the rest to the pose: the first times the other's reverse; its angle from its vector part.
  const [x, y, z, w] = unit(now.q); const [a, b, c, d] = unit(rest.q);
  const vector = Math.hypot(-x * d + w * a - y * c + z * b, -y * d + w * b - z * a + x * c, -z * d + w * c - x * b + y * a);
  const angle = 2 * Math.atan2(vector, Math.abs(w * d + x * a + y * b + z * c));
  return gone + 2 * length.reachM * Math.sin(angle / 2);
}
/**
 * Whether the things of the vines' part are the cut file as it is drawn from the cut on: the nodes of the cut
 * file, each node once and no other thing, in the order the fall's drawing gives them; every node the config
 * does not name afloat at the table's rest pose exactly; each node named afloat within its own stray bound of
 * its rest; and every other field of each thing what the cut file's node gives.
 */
function cutDrawnRight(things: DrawList, of = sources): boolean {
  const rest = restVines();
  const names = afloatOf(of).lengths;
  if (new Set(rest.map((model) => model.node)).size !== rest.length) return false;
  if (things.length !== rest.length) return false;
  return rest.every((want, i) => {
    const thing = things[i];
    if (thing.is !== 'model') return false;
    const { pose, ...others } = thing;
    const { pose: at, ...wanted } = want;
    if (JSON.stringify(others) !== JSON.stringify(wanted)) return false;
    if (want.node === undefined || !Object.hasOwn(names, want.node)) return JSON.stringify(pose) === JSON.stringify(at);
    return strayOf(names[want.node], at, pose) <= names[want.node].strayM;
  });
}
/** A copy of the world with every size of the drift set to nought in a copy of the config: the lengths' drift and turn, and the bob they share. */
function stillWorld(): World {
  const config = structuredClone(sources.config) as typeof sources.config;
  const afloat = afloatOf({ ...sources, config });
  afloat.bobM = 0;
  for (const length of Object.values(afloat.lengths)) { length.driftM = 0; length.turnDeg = 0; }
  return { ...world, sources: { ...sources, config } };
}

describe('the cut lengths meeting the water', () => {
  const { row } = cutRow(world, UNIT);
  const build = cutBuildOf(sources, UNIT);
  const hz = sources.config.clock.tickHz;
  const duration = Math.round(build.fallSeconds * hz);
  const keep = Math.round(sources.config.walk.ringKeepSeconds * hz);
  const slot = (s: ReturnType<typeof stateIn>) => s.slots[UNIT] as CausewaySlot;
  const cut = () => swing(stateIn(UNIT, tableBefore(row.id)), UNIT, bladeHand(UNIT), build.swings);

  it('keeps the nose contact through a cut and exit, not a preset, early exit or reset at impact', () => {
    let ctx!: TickContext;
    const tap: System<CausewaySlot> = { ...system, step(s, t) { ctx = t; return system.step(s, t); } };
    const w = makeWorld(sources, [tap]);
    const still = stillInputs(w);
    const [x, , z] = pointAt(sources, UNIT, 2);
    let state = makeState(w, SEED, UNIT);
    const hit = { bornTick: 137, at: [-6.1, -1.2, 18.6 - 1.8 / 2 + 0.7 / 4] };
    const mark = { ...hit, unit: UNIT, part: 'causeway.swamp-water-causeway-left', strength: 1 };
    const check = (s: CausewaySlot, n: number, wet: boolean) => {
      const saved = structuredClone(s);
      if (wet) expect(s.snakeHit).toStrictEqual(hit);
      else expect(s).not.toHaveProperty('snakeHit');
      const marks = drawing.marks!(s, n, w);
      expect(marks).toStrictEqual(wet ? [mark] : []);
      expect(markFaultsOf(marks, n, [UNIT])).toStrictEqual([]);
      expect(s).toStrictEqual(saved);
    };
    const change = (s: CausewaySlot, at: string, n: number) =>
      system.step(s, { ...ctx, tick: n, table: () => ({ ...state.walker.table, at }) });
    check(slot(makeState(w, SEED, 'gate')), 0, false);
    state = stepState(w, state, still).state;
    check(slot(state), 1, false);
    while (state.tick < 144) {
      state = stepState(w, state, { ...still, move: moveToward(w, state, still, [x, z]) }).state;
      check(slot(state), state.tick, state.tick >= 137);
      if (state.tick === 136) check(change(slot(state), 'gate.vines', 137), 137, false);
      if (state.tick === 137) {
        const reset = system.putBack!(slot(state), { ...ctx, row: setBackPresets(w)[0].row });
        expect(reset).not.toHaveProperty('snakeBorn');
        check(reset, 137, false);
      }
    }
    expect(slot(state)).not.toHaveProperty('snakeBorn');
    const reset = system.putBack!(slot(state), { ...ctx, row: setBackPresets(w)[0].row });
    const open = change(reset, 'causeway.open', 145);
    expect(open.vines.cut).toBe(true);
    check(open, 145, true);
    const gone = change(open, 'gate.vines', 137 + keep);
    check(gone, 137 + keep, true);
    check(change(gone, 'gate.vines', 138 + keep), 138 + keep, false);
    const fallen = slot(cut());
    let down = fallen;
    for (let n = 0; n < duration; n++) down = change(down, 'causeway.open', 145 + n);
    const at = 145 + duration;
    const vines = drawing.marks!(down, at, w);
    expect(vines.length).toBeGreaterThan(0);
    expect(drawing.marks!({ ...down, snakeHit: reset.snakeHit }, at, w)).toStrictEqual([...vines, mark]);
  });

  it('leaves one stationary ring per floating node at impact, not at its later drifting position', () => {
    let state = cut();
    // The swing helper moves once and holds once: the last move, not the hold, made the cut.
    const last = 2 * build.swings - 1;
    const born = last + duration;
    expect(slot(state).vines.passes?.at(-1)?.tick).toBe(last);
    expect(slot(state).vines.fallenTicks).toBe(1);
    while (state.tick < born) {
      expect(drawing.marks!(slot(state), state.tick, world)).toEqual([]);
      state = tick(state, stillInputs(world));
    }
    const part = slot(state);
    expect(part.vines.fallenTicks).toBe(duration);
    const saved = JSON.stringify(part);
    const at = (n: number) => drawing.marks!(part, n, world);
    const rings = at(born);
    expect(markFaultsOf(rings, born, [UNIT])).toEqual([]);
    const afloat = afloatOf(sources);
    const wet = restVines().filter(m => m.node && Object.hasOwn(afloat.lengths, m.node));
    expect(wet.length).toBeGreaterThan(0);
    expect(wet.length).toBeLessThan(restVines().length);
    expect(rings).toHaveLength(Object.keys(afloat.lengths).length);
    expect(rings).toHaveLength(wet.length);
    const sheets = sources.layout.areas.find(a => a.unit === UNIT)!.solids.filter(s => s.kind === 'water');
    wet.forEach((m, i) => {
      const name = m.node!;
      const length = afloat.lengths[name];
      // Its turn is about its own middle, so only the circular drift carries that point in plan.
      const { by } = adriftAt({ ...afloat, ...length }, SEED, name, born, 1 / hz);
      const x = length.middle[0] + by[0], z = length.middle[2] + by[2];
      const sheet = sheets.find(s => Math.abs(x - s.centre[0]) <= s.size![0] / 2 && Math.abs(z - s.centre[2]) <= s.size![2] / 2)!;
      expect(sheet.turn_y_deg ?? 0).toBe(0);
      const { at: p, ...fields } = rings[i];
      expect(fields).toEqual({ part: vinesPart, unit: UNIT, bornTick: born, strength: 1 });
      // The file's rotations are rounded to six decimals.
      expect(p[0]).toBeCloseTo(x, 5);
      expect(p[1]).toBe(sheet.centre[1] + sheet.size![1] / 2);
      expect(p[2]).toBeCloseTo(z, 5);
    });
    const first = JSON.stringify(rings);
    for (const n of [born - 1, born + keep + 1, born + 3 * keep]) expect(at(n)).toEqual([]);
    for (const n of [born + keep, born + 1, born]) expect(JSON.stringify(at(n))).toBe(first);
    expect(JSON.stringify(part)).toBe(saved);

    // Install the stepped scene slot in the full set of folders at the same table state and tick.
    const whole = makeWorld(sources, gatherSystems());
    const base = stateIn(UNIT, state.walker.table, whole);
    const roundSides = (sources.config as unknown as { engine: { standInRoundSidesCount: number } }).engine.standInRoundSidesCount;
    const seam = walkSeam(whole, gatherDrawings(), { roundSides, handsSlots: gatherHandsSlots() });
    const gathered = seam.picture({ ...base, tick: born, slots: { ...base.slots, [UNIT]: part } }).waterMarks ?? [];
    expect(gathered.filter(m => m.part === vinesPart)).toEqual(rings);
  });

  it('requires actual completed passes and a built length over a local water sheet', () => {
    const exit = slot(stateIn(UNIT, row.to));
    const { vines } = slot(cut());
    const passes = vines.passes!;
    const born = passes[passes.length - 1].tick + duration;
    const down = { ...vines, fallenTicks: duration };
    for (const bad of [exit.vines, { ...down, cut: false }, { ...down, swings: build.swings - 1 },
      { ...down, passes: passes.slice(1) }, { ...down, passes: [...passes].reverse() },
      { ...down, passes: passes.map(p => ({ ...p, tick: p.tick + 0.5 })) }]) {
      expect(drawing.marks!({ vines: bad }, born, world)).toEqual([]);
    }
    const copy = stillWorld();
    const lengths = afloatOf(copy.sources).lengths;
    const name = Object.keys(lengths)[0];
    const count = Object.keys(lengths).length;
    lengths['not-a-node'] = { ...lengths[name] };
    expect(drawing.marks!({ vines: down }, born, copy)).toHaveLength(count);
    lengths[name].middle = [...vinesSolid.centre];
    expect(drawing.marks!({ vines: down }, born, copy)).toHaveLength(count - 1);
  });
});

describe('the causeway', () => {
  it('draws every thing of its area of the layout once: every head that has a built form as its model where the layout has its thing, with a file for every tier, and every other thing as a stand-in at its size and place', () => {
    const list = drawn(UNIT, makeState(world, SEED, UNIT));
    const models = list.filter((thing): thing is BuiltModel => thing.is === 'model');
    const heads = builtHeads(sources);
    const solids = [sampleHeadSolid(sources), ...otherHeadSolids(sources), ...plinthSolids(sources), ...bedSolids(sources), ...fallenHeadSolids(sources), ...stoneSolids(sources)];
    // The built models are the heads as hero_builder's folder hands them in with no tier named (the sample head, and
    // the other upright heads as variants of it, the plinths under them and the fallen heads: the lead's note n2500, Dec 4, 2026, points 2 and 3): the drawer takes the
    // file of the page's tier from each one's list.
    // Before the cut the vines' built files stand with them (./draw.ts, builtVines): each is the layout's vines and nothing else.
    const vines = builtVines(sources, false);
    expect(models).toEqual([...vines, ...heads]);
    expect(vines.length).toBeGreaterThan(0);
    expect(vines.filter((model) => model.part !== vinesPart)).toEqual([]);
    expect(heads.length).toBe(solids.length);
    for (const model of heads) expect(filesFaults(model, sources), model.part).toEqual([]);
    // The two waters are handed in as built sheets (./draw.ts, sheetOf: the lead's word of Dec 10, 2026, 11:50 PM MT, on ruling W3): each once, as the
    // sheet its stand-in was, at the same place, and nowhere as a stand-in. Nothing else is neither a model nor a stand-in.
    const waters = stillStandIns(sources, UNIT).filter((thing) => thing.shape.kind === 'water');
    expect(waters.length).toBe(2);
    expect(list.filter((thing) => thing.is !== 'model' && thing.is !== 'standin')).toEqual(waters.map(builtWaterOf));
    expect(standInsOf(list).filter((s) => s.shape.kind === 'water')).toEqual([]);
    expect(standInsOf(list).filter((s) => models.some((model) => model.part === s.part))).toEqual([]);
    // Each is held to its solid in ./sample/head.test.ts, ./sample/others.test.ts, ./sample/plinth.test.ts, ./sample/fallen.test.ts and ./sample/stone.test.ts (the stone floors and walls: the lead's notes n2550 and n2570). Here the layout's own stand-in
    // of each head takes the model's place, so that the one check of the layout reads the whole area.
    const held = [...solids, vinesSolid];
    const stood = held.map((solid) => standInOf(UNIT, solid));
    expect(layoutFaults(UNIT, [...standInsOf(list), ...stood])).toEqual([]);
    // The broken copies: a head left out is missed by name, each in turn, and a head drawn as a model and as a stand-in is found.
    for (const solid of held) {
      expect(layoutFaults(UNIT, [...standInsOf(list), ...stood.filter((s) => s.part !== standInOf(UNIT, solid).part)]).some((fault) => fault.includes(solid.name)), solid.name).toBe(true);
      expect(layoutFaults(UNIT, [...standInsOf(list), ...stood, standInOf(UNIT, solid)]).some((fault) => fault.includes(solid.name)), solid.name).toBe(true);
    }
  });

  it('keeps the layout stone and only the still-blocking whole vines as nested failure shapes', () => {
    const { row } = cutRow(world, UNIT);
    const { swings } = cutBuildOf(sources, UNIT);
    const total = fallTicks(world, UNIT);
    const path = sources.config.units[UNIT].build?.vinesModels;
    if (typeof path !== 'string') throw new Error('Missing Causeway vine table path.');
    const cached = builtModels(vinesTable as ModelTable, path);
    const clean = structuredClone(cached);
    expect(cached.every((m) => m.failedStandIn === undefined)).toBe(true);
    const stones = stoneSolids(sources);
    expect(new Set(stones.map((s) => s.name)).size).toBe(17);
    const heads = builtHeads(sources);
    const nodes = restVines().map((m) => m.node);
    expect(nodes.length).toBeGreaterThan(0);
    expect(nodes.every((node) => node !== undefined)).toBe(true);

    function check(list: DrawList, cut: boolean) {
      const models = list.filter((t): t is BuiltModel => t.is === 'model');
      const vines = models.filter((m) => m.part === vinesPart);
      expect(models.filter((m) => m.part !== vinesPart)).toEqual(heads);
      expect(standInsOf(list).filter((s) => models.some((m) => m.part === s.part))).toEqual([]);
      for (const solid of stones) {
        const box = standInOf(UNIT, solid);
        const [x, y, z] = solid.centre;
        const found = models.filter((m) => m.part === box.part);
        expect(found, box.part).toHaveLength(1);
        expect(found[0]).toMatchObject({ unit: UNIT, standIn: false });
        expect(found[0].piece).toBe(box.piece);
        expect(found[0].failedStandIn).toEqual(box);
        expect(box.shape).toEqual({ kind: 'box', size: solid.size });
        expect(box.pose.p).toEqual(solid.centre);
        expect(found[0].pose.p).toEqual([x, y - solid.size![1] / 2, z]);
        expect(found[0].pose.q).toEqual(box.pose.q);
      }
      expect(models.filter((m) => m.failedStandIn !== undefined)).toHaveLength(stones.length + (cut ? 0 : 1));
      if (cut) {
        expect(vines.map((m) => m.node)).toEqual(nodes);
        expect(vines.every((m) => m.failedStandIn === undefined)).toBe(true);
      } else {
        expect(vines).toHaveLength(1);
        const [whole] = vines;
        expect(whole).toMatchObject({ unit: UNIT, standIn: false });
        expect(cached).not.toContain(whole);
        expect(whole.node).toBeUndefined();
        expect(whole.piece).toBeUndefined();
        expect(whole.failedStandIn).toEqual(standInOf(UNIT, vinesSolid, { piece: whole.piece }));
      }
    }

    const fresh = () => stateIn(UNIT, tableBefore(row.id));
    const start = fresh();
    check(drawn(UNIT, start), false);
    expect(swings).toBeGreaterThan(1);
    for (let n = 1; n < swings; n++) {
      const partial = swing(start, UNIT, bladeHand(UNIT), n);
      expect(vinesOf(partial.slots[UNIT])).toMatchObject({ cut: false, swings: n });
      check(drawn(UNIT, partial), false);
    }
    let state = swing(start, UNIT, bladeHand(UNIT), swings);
    const slot = state.slots[UNIT] as CausewaySlot;
    expect(slot.vines).toMatchObject({ cut: true, swings, fallenTicks: 1 });
    // swing includes one tick of rest. Also check the drawing at the instant of the final pass.
    check(drawing.draw({ ...slot, vines: { ...slot.vines, fallenTicks: 0 } }, state.tick - 1, world), true);
    check(drawn(UNIT, state), true);
    for (let i = 1; i < total; i++) {
      state = tick(state, stillInputs(world), []);
      if (i + 1 === Math.floor(total / 2)) check(drawn(UNIT, state), true);
    }
    expect(vinesOf(state.slots[UNIT]).fallenTicks).toBe(total);
    check(drawn(UNIT, state), true);
    const open = stateIn(UNIT, row.to);
    expect(vinesOf(open.slots[UNIT]).cut).toBe(true);
    check(drawn(UNIT, open), true);
    check(drawn(UNIT, fresh()), false);
    expect(cached).toEqual(clean);
    expect(builtModels(vinesTable as ModelTable, path)).toBe(cached);
  });

  it('lists in parts.json every part it draws under a heading of the kit: each built head as made by the script of its bake, with its files; the rest as stand-ins', () => {
    const lists = wayStates().map((s) => drawn(UNIT, stateIn(UNIT, s)));
    const models = lists.flatMap((list) => list.filter((t): t is BuiltModel => t.is === 'model'));
    // The stand-ins, and every other row of the file, are held as they were: the check reads the rows of the parts no model stands for.
    const others = partsFaults(UNIT, lists).filter((fault) => !models.some((m) => fault.startsWith(`${m.part} `) || fault.startsWith(`${m.part}:`)));
    expect(others).toEqual([]);
    expect([...new Set(models.map((m) => m.part))].sort()).toEqual([...new Set([...builtVines(sources, false), ...builtVines(sources, true), ...builtHeads(sources)].map((model) => model.part))].sort());
    const partsOf = (sources.config as unknown as { tools: { parts: { madeBy: Record<string, string[]>; scriptMade: string; file: string } } }).tools.parts;
    const rows = (JSON.parse(readFileSync(resolve(ROOT, 'src', 'scenes', UNIT, partsOf.file), 'utf8')) as { parts: { id: string; state: string; madeOf: { by: string; files: string[]; script?: { branch: string; commit: string; path: string } } }[] }).parts;
    for (const part of new Set(models.map((m) => m.part))) {
      const row = rows.find((r) => r.id === part);
      expect(row, `${part} is drawn and is not in parts.json`).toBeDefined();
      // A made file drawn for a part whose row still reads stand-in carries the flag of a stand-in (`BuiltModel.standIn`): the bed beside the paved way, a recorded stand-in. Its row is made by the first way of the first state and names no script; every other model's row is made by the script of its bake.
      const waits = row!.state === Object.keys(partsOf.madeBy)[0];
      expect(models.filter((m) => m.part === part).every((m) => m.standIn === waits), `${part}: the flag is not the row's word`).toBe(true);
      expect(row!.madeOf.by, part).toBe(waits ? partsOf.madeBy[row!.state][0] : partsOf.scriptMade);
      expect(partsOf.madeBy[row!.state], `${part}: ${row!.state}`).toContain(row!.madeOf.by);
      // Every file the drawer may draw for it, at any tier, stands in its row; and every file of the row is there.
      const drawnFiles = models.filter((m) => m.part === part).flatMap((m) => [m.file, ...Object.values(m.files ?? {})]);
      expect(drawnFiles.filter((f) => !row!.madeOf.files.includes(f)), part).toEqual([]);
      expect(row!.madeOf.files.filter((f) => !existsSync(resolve(ROOT, f))), part).toEqual([]);
      if (waits) expect(row!.madeOf.script, part).toBeUndefined();
      if (!waits) expect(row!.madeOf.script?.branch, part).toBeTruthy();
      if (!waits) expect(row!.madeOf.script?.path, part).toBeTruthy();
      if (!waits) expect(row!.madeOf.script?.commit ?? '', part).toMatch(/^[0-9a-f]{7,40}$/);
      // No state draws a part as a model and as a stand-in at once. (The vines are a built file while whole and, until their cut file is made, grey pieces from the cut on: never both in one state.) A head is no stand-in at any state.
      expect(lists.some((list) => twice(list, part)), `${part} is a model and a stand-in at once`).toBe(false);
      if (part !== vinesPart) expect(lists.flatMap((list) => standInsOf(list)).some((t) => t.part === part), `${part} is a model and a stand-in`).toBe(false);
    }
  });

  it('holds the walker on its floors along the path of the layout, from its entry to its exit', () => {
    expect(pathFaults(stateIn(UNIT, lastStateOf(UNIT)), pathOf(UNIT))).toEqual([]);
  });

  it('stops the walker at the vines while they are whole', () => {
    const path = pathOf(UNIT);
    const state = walkTo(stateIn(UNIT, cutRow(world, UNIT).row.from), path[path.length - 1], { maxTicks: 2400 });
    expect(farFrom(state, path[path.length - 1])).toBeGreaterThan(3);
  });

  it('has the vines whole before the cut and cut from it on, at every state the route stands in', () => {
    // Before the cut: the built files of the table's own rows and no grey slab. From the cut on: the table's cut rows where it has them; where it has none, the slot's grey pieces, every one fallen.
    const drawnRight = (things: DrawList, cut: boolean): boolean => {
      const built = builtVines(sources, cut);
      // From the cut on, where the table has the cut file: its nodes, the lengths on the water within their bounds (cutDrawnRight, above; the lead's ruling VD-3 of Dec 14, 2026, R1).
      if (cut && built.length > 0) return cutDrawnRight(things);
      if (built.length > 0) return JSON.stringify(things) === JSON.stringify(built);
      const pieces = standInsOf(things);
      if (pieces.length !== things.length) return false;
      if (!cut) return pieces.length === 1 && pieces[0].piece === undefined;
      return pieces.length === cutBuildOf(sources, UNIT).pieces && pieces.every((t) => t.piece !== undefined && t.pose.p[1] < vinesSolid.centre[1]);
    };
    expect(cutFaults(UNIT, vinesOf, drawnRight)).toEqual([]);
    // The broken copies: the states read the wrong way round; the grey slab beside the built file; and the first test's list with the slab added reads as drawn twice.
    expect(cutFaults(UNIT, vinesOf, (things, cut) => drawnRight(things, !cut))).not.toEqual([]);
    const whole = drawn(UNIT, makeState(world, SEED, UNIT));
    expect(drawnRight(whole.filter((t) => (t as { part?: string }).part === vinesPart), false)).toBe(true);
    expect(drawnRight([...whole.filter((t) => (t as { part?: string }).part === vinesPart), standInOf(UNIT, vinesSolid)], false)).toBe(false);
    expect(twice(whole, vinesPart)).toBe(false);
    expect(twice([...whole, standInOf(UNIT, vinesSolid)], vinesPart)).toBe(true);
    // From the cut on (the lead's ruling VD-3 of Dec 14, 2026, R1), at every state the route stands in from the cut
    // and at ticks through the take: the things of the vines' part are the nodes of the cut file, each once and no
    // other thing; with every size of the drift set to nought in a copy of the config all of them stand at the
    // table's rest exactly, which is what the equality with the cut file held before the lengths drifted.
    const partThings = (state: ReturnType<typeof stateIn>, tick: number, of: World = world): DrawList => drawing.draw(state.slots[UNIT] as CausewaySlot, tick, of).filter((t) => (t as { part?: string }).part === vinesPart);
    const rest = restVines();
    const table = (vinesTable as ModelTable).parts.find((row) => row.part === vinesPart && row.piece === 'cut');
    expect(rest.map((model) => model.node)).toEqual(table?.nodes?.map((node) => node.node));
    expect(rest.map((model) => model.pose)).toEqual(table?.nodes?.map((node) => node.at));
    const names = Object.keys(afloatOf(sources).lengths);
    expect(names.length).toBeGreaterThan(0);
    expect(names.filter((name) => !rest.some((model) => model.node === name))).toEqual([]);
    const way = wayStates();
    const fromCut = way.slice(way.indexOf(cutRow(world, UNIT).row.to));
    expect(fromCut.length).toBeGreaterThan(0);
    const still = stillWorld();
    let adrift = 0;
    for (const stateId of fromCut) {
      const state = stateIn(UNIT, stateId);
      for (const tick of [0, 1, 59, 600, 9727, 20000, 41393]) {
        const things = partThings(state, tick);
        expect(drawnRight(things, true), `${stateId} at tick ${tick}`).toBe(true);
        expect(JSON.stringify(partThings(state, tick, still)), `${stateId} at tick ${tick}, no drift`).toBe(JSON.stringify(rest));
        if (JSON.stringify(things) !== JSON.stringify(rest)) adrift += 1;
        // Every node the config does not name afloat: at the table's rest, number for number, whatever the tick.
        expect(JSON.stringify(things.filter((t) => !names.includes((t as BuiltModel).node ?? ''))), `${stateId} at tick ${tick}`).toBe(JSON.stringify(rest.filter((t) => !names.includes(t.node ?? ''))));
      }
    }
    // The check is not held by lengths that lie still: with the config's sizes they stand off their rest.
    expect(adrift).toBeGreaterThan(0);
    // The broken copies of the cut file's things: a node dropped, doubled, added; two in the other order; the whole
    // file in their place, as it was drawn before; a node that is not afloat moved; a length afloat out of its bound;
    // another field of a thing changed.
    const good = partThings(stateIn(UNIT, fromCut[fromCut.length - 1]), 600) as BuiltModel[];
    expect(cutDrawnRight(good)).toBe(true);
    const at = (name: string): number => good.findIndex((t) => t.node === name);
    const dry = good.findIndex((t) => !names.includes(t.node ?? ''));
    const moved = (t: BuiltModel, by: number): BuiltModel => ({ ...t, pose: { p: [t.pose.p[0] + by, t.pose.p[1], t.pose.p[2]], q: t.pose.q } });
    expect(cutDrawnRight(good.filter((_, i) => i !== dry))).toBe(false);
    expect(cutDrawnRight(good.filter((_, i) => i !== at(names[0])))).toBe(false);
    expect(cutDrawnRight([...good, good[dry]])).toBe(false);
    expect(cutDrawnRight([...good.slice(0, dry), good[dry], ...good.slice(dry)])).toBe(false);
    expect(cutDrawnRight(good.map((t, i) => (i === dry ? good[at(names[0])] : t)))).toBe(false);
    expect(cutDrawnRight([...good, { ...good[dry], node: 'no-node-of-the-file', piece: 'cut:no-node-of-the-file' }])).toBe(false);
    expect(cutDrawnRight([...good, standInOf(UNIT, vinesSolid)])).toBe(false);
    expect(cutDrawnRight([good[1], good[0], ...good.slice(2)])).toBe(false);
    expect(cutDrawnRight(builtVines(sources, true))).toBe(false);
    expect(cutDrawnRight(good.map((t, i) => (i === dry ? moved(t, 1e-6) : t)))).toBe(false);
    expect(cutDrawnRight(good.map((t, i) => (i === dry ? { ...t, file: `${t.file}.other` } : t)))).toBe(false);
    for (const name of names) {
      const bound = afloatOf(sources).lengths[name].strayM;
      expect(cutDrawnRight(good.map((t) => (t.node === name ? moved(t, bound * 2) : t))), name).toBe(false);
      // A length turned half round about an axis of its own: far out of its bound.
      expect(cutDrawnRight(good.map((t) => (t.node === name ? { ...t, pose: { p: t.pose.p, q: [t.pose.q[1], -t.pose.q[0], t.pose.q[3], -t.pose.q[2]] } } : t))), name).toBe(false);
      // At its rest it is within its bound: the bound is about the rest.
      expect(cutDrawnRight(good.map((t) => (t.node === name ? rest[at(name)] : t))), name).toBe(true);
    }
  });

  it('is cut by the swings of the hand that holds the machete, and reports the cut to the table once', () => {
    const { row } = cutRow(world, UNIT);
    const build = cutBuildOf(sources, UNIT);
    const start = stateIn(UNIT, tableBefore(row.id));
    const events: TickEvent[] = [];
    const other = swing(start, UNIT, bladeHand(UNIT) === 'main' ? 'other' : 'main', build.swings + 2, events);
    expect(vinesOf(other.slots[UNIT])).toMatchObject({ cut: false, swings: 0 });
    const almost = swing(start, UNIT, bladeHand(UNIT), build.swings - 1, events);
    expect(vinesOf(almost.slots[UNIT])).toMatchObject({ cut: false, swings: build.swings - 1 });
    expect(actsIn(events)).toEqual([]);
    const cut = swing(almost, UNIT, bladeHand(UNIT), 3, events);
    expect(vinesOf(cut.slots[UNIT]).cut).toBe(true);
    expect(cut.walker.table.at).toBe(row.to);
    expect(actsIn(events)).toEqual([row.id]);
  });

  it('draws the same frame from the same tick, and the cut pieces fall by the ticks of the slot', () => {
    const { row } = cutRow(world, UNIT);
    const run = () => {
      let state = swing(stateIn(UNIT, tableBefore(row.id)), UNIT, bladeHand(UNIT), cutBuildOf(sources, UNIT).swings);
      const frames = [JSON.stringify(drawn(UNIT, state))];
      for (let i = 0; i < fallTicks(world, UNIT) + 2; i++) {
        state = swing(state, UNIT, bladeHand(UNIT), 1);
        frames.push(JSON.stringify(drawn(UNIT, state)));
      }
      return frames;
    };
    const a = run();
    expect(run()).toEqual(a);
    expect(a[1]).not.toEqual(a[0]);
    // The two last frames, both drawn after the fall's time is over (the lead's ruling VD-5 of Dec 14, 2026, on the row that stood here and held them
    // equal): they are equal in everything but the poses of the nodes that the scene's own list names afloat (./draw.ts, afloatOf: the names of
    // `units.causeway.build.afloat.lengths`); each of those stands within its own stray bound of its rest, the bound read from the config (strayOf, above);
    // and with every size of the drift set to nought in a copy of the config the two frames are wholly equal, as they were before the lengths drifted.
    // That the same tick drawn twice gives the same frame with the drift on is held by the two rows above: every frame of `run` is drawn with the config's drift.
    const afloat = afloatOf(sources).lengths;
    const isAfloat = (thing: DrawList[number]): boolean => thing.is === 'model' && thing.part === vinesPart && thing.node !== undefined && Object.hasOwn(afloat, thing.node);
    const thingsOf = (frame: string): DrawList => JSON.parse(frame) as DrawList;
    const butAfloatPoses = (frame: DrawList): string => JSON.stringify(frame.map((thing) => (isAfloat(thing) ? { ...thing, pose: null } : thing)));
    const last = thingsOf(a[a.length - 1]);
    const before = thingsOf(a[a.length - 2]);
    expect(butAfloatPoses(last)).toEqual(butAfloatPoses(before));
    const rest = restVines();
    for (const frame of [before, last]) {
      const lengths = frame.filter(isAfloat) as BuiltModel[];
      expect(lengths.map((thing) => thing.node).sort()).toEqual(Object.keys(afloat).sort());
      for (const thing of lengths) expect(strayOf(afloat[thing.node!], rest.find((model) => model.node === thing.node)!.pose, thing.pose), thing.node).toBeLessThanOrEqual(afloat[thing.node!].strayM);
      expect(cutDrawnRight(frame.filter((thing) => (thing as { part?: string }).part === vinesPart))).toBe(true);
    }
    // The lengths do drift between the two frames: the rows above are not held by lengths that lie still.
    expect(a[a.length - 1]).not.toEqual(a[a.length - 2]);
    // With every size of the drift at nought, the same run: the two last frames wholly equal.
    const still = stillWorld();
    const runStill = () => {
      let state = swing(stateIn(UNIT, tableBefore(row.id)), UNIT, bladeHand(UNIT), cutBuildOf(sources, UNIT).swings);
      const frames = [JSON.stringify(drawing.draw(state.slots[UNIT] as CausewaySlot, state.tick, still))];
      for (let i = 0; i < fallTicks(world, UNIT) + 2; i++) {
        state = swing(state, UNIT, bladeHand(UNIT), 1);
        frames.push(JSON.stringify(drawing.draw(state.slots[UNIT] as CausewaySlot, state.tick, still)));
      }
      return frames;
    };
    const b = runStill();
    expect(b.length).toBe(a.length);
    expect(b[b.length - 1]).toEqual(b[b.length - 2]);
    // The drift moves nothing but the lengths afloat: beside their poses, the last frame is the same with it and without it.
    expect(butAfloatPoses(thingsOf(b[b.length - 1]))).toEqual(butAfloatPoses(last));
    // The broken copies: a node that the list does not name afloat moved in the last frame, by the least step; any other thing of the frame moved; another
    // field of a length afloat changed; a thing dropped; and a length afloat set out of its bound.
    const dry = last.findIndex((thing) => thing.is === 'model' && thing.part === vinesPart && !isAfloat(thing));
    const wet = last.findIndex(isAfloat);
    const other = last.findIndex((thing) => (thing as { part?: string }).part !== vinesPart && (thing as { pose?: Pose }).pose !== undefined);
    expect(dry).toBeGreaterThanOrEqual(0); expect(wet).toBeGreaterThanOrEqual(0); expect(other).toBeGreaterThanOrEqual(0);
    const nudged = (thing: DrawList[number], by: number): DrawList[number] => { const pose = (thing as { pose: Pose }).pose; return { ...thing, pose: { p: [pose.p[0] + by, pose.p[1], pose.p[2]], q: pose.q } } as DrawList[number]; };
    expect(butAfloatPoses(last.map((thing, i) => (i === dry ? nudged(thing, 1e-9) : thing)))).not.toEqual(butAfloatPoses(before));
    expect(butAfloatPoses(last.map((thing, i) => (i === other ? nudged(thing, 1e-9) : thing)))).not.toEqual(butAfloatPoses(before));
    expect(butAfloatPoses(last.map((thing, i) => (i === wet ? { ...thing, file: 'another.glb' } as DrawList[number] : thing)))).not.toEqual(butAfloatPoses(before));
    expect(butAfloatPoses(last.filter((_, i) => i !== wet))).not.toEqual(butAfloatPoses(before));
    const far = nudged(last[wet], afloat[(last[wet] as BuiltModel).node!].strayM * 2) as BuiltModel;
    expect(strayOf(afloat[far.node!], rest.find((model) => model.node === far.node)!.pose, far.pose)).toBeGreaterThan(afloat[far.node!].strayM);
  });
});
