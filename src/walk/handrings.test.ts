// The rings of the walker's hands (./marks.ts; the lead's ruling HR-1 of Dec 14, 2026): a ring is born where a
// hand's act through a water stands in the tick's own list, at the act's place and in the act's own tick; none
// without the act; two hands in one tick give two; a ring is kept and ended by walk.ringKeepSeconds; it is born
// and kept while his feet stand in no water; the same inputs give the same rings, tick for tick; and his body's
// mark and rings are the same bytes with a hand's ring beside them as without. The first worlds are the test's
// own: a flat floor, dry or with water on it, and one system that reports the act where the test says, as the
// scenes' system of the waters does (src/scenes/water.ts). The last is the site itself, with every system there
// is. Every number is the config's or measured from the state.
// Broken copies run by hand on Dec 14, 2026, each failed a test here: a ring keyed on the sound alone; a ring
// that never leaves, and one kept a tick too long; one born a tick late; one ring a tick at most for both hands;
// the block that makes the slot not widened for dry feet; the hands' rings not handed to the engine, and handed
// under his body's name; a ring born with another strength than the config's.
// And of the hands' rings the newest walk.handRingMax at most are handed on to be drawn, while the slot keeps them
// all (the lead's ruling HR-3 of Dec 14, 2026). Broken copies of that, run by hand the same day, each failed a test
// here: every ring of a hand handed on; the oldest handed on, not the newest; at 0 all handed on; his body's rings
// cut by the same number; a number that is no whole number let through.
// And a tick whose list holds a set-back's event bears no ring of a hand, the act and its cue staying in the list
// (the lead's ruling HR-9 of Dec 14, 2026). A broken copy of that, run by hand the same day, failed a test here:
// the ring born at the set-back's tick as at any other.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { markFaultsOf, type WaterMark } from '../core/draw.ts';
import type { System, TickContext, TickEvent, TickInputs, Vec3, World, WorldState } from './contract.ts';
import { drawing } from './draw.ts';
import { turned } from './geometry.ts';
import { HAND_ACT, HAND_PART, handActRow, handActsIn, handRingsHanded, handRingsOf, marksOf, ringKeepTicks, WALKER_PART, WALKER_SLOT, type WalkerRing, type WalkerWater } from './marks.ts';
import { readWalkSources } from './sources-node.ts';
import { makeState, makeWorld, presetPlace, setBackPresets, stepState, stillInputs } from './state.ts';
import { gatherSystems } from './systems.ts';
import { wetStatesOf } from './table.ts';
import { SLOW_TEST_MS, flatFloor } from './testworld.ts';

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const cfg = sources.config;
const hz = cfg.clock.tickHz;
const UNITS = Object.keys(cfg.units);
/** A unit whose first state is one the table's row holds in, and one whose first state is not (each held to that below). */
const PRESET = 'crossing';
const DRY_PRESET = 'landing';
const base = presetPlace(sources, PRESET);
const SIDE_M = 400;
const WADE_M = cfg.walk.build.wadeFullDepthM;
const STRENGTH = cfg.walk.handRingStrength;
const MOST = cfg.walk.handRingMax;
const RING_KEYS = ['unit', 'at', 'bornTick', 'strength'];
const HANDED_KEYS = ['part', 'unit', 'at', 'bornTick', 'strength'];

const box = (at: Vec3, deep: number) => ({ kind: 'box' as const, centre: [at[0], at[1] + deep / 2, at[2]] as Vec3, size: [SIDE_M, deep, SIDE_M] as Vec3, turnYDeg: 0 });
/** What the test's system does at a tick: nothing, or what it is given. */
type Doing = (tick: TickContext) => void;
/** A world of one flat floor at a preset's place, with water `depthM` deep standing on it (none at 0), and one system that does `doing` at every tick. */
function worldOf(depthM: number, doing: Doing = () => {}, preset = PRESET): World {
  const at = presetPlace(sources, preset);
  const site: System<{ idle: true }> = {
    name: 'site',
    ground: () => ({ ...flatFloor({ x: at.p[0], y: at.p[1], z: at.p[2] }, SIDE_M), waters: depthM > 0 ? [{ id: 'test water', shape: box(at.p, depthM) }] : [] }),
    make: () => ({ idle: true }),
    step: (slot, tick) => { doing(tick); return slot; },
  };
  return makeWorld(sources, [site]);
}
/** The system's doing that reports the act of a hand through the water, as the scenes do, at the places a tick is given. */
const reports = (places: (tick: number) => Vec3[]): Doing => (tick) => { for (const p of places(tick.tick)) tick.act({ verb: HAND_ACT.verb, thing: HAND_ACT.thing }, { p }); };
const waterOf = (state: WorldState): WalkerWater | undefined => state.slots[WALKER_SLOT] as WalkerWater | undefined;
const handsIn = (state: WorldState): readonly WalkerRing[] => waterOf(state)?.handRings ?? [];
const forward = (still: TickInputs): TickInputs => ({ ...still, move: { forward: 1, right: 0, run: false } });
/** The states of a walker over some ticks, with the list of each tick. */
function run(world: World, ticks: number, inputs: (still: TickInputs, tick: number, state: WorldState) => TickInputs = (still) => still, preset = PRESET): { after: WorldState; events: TickEvent[] }[] {
  const still = stillInputs(world);
  let state = makeState(world, cfg.seed, preset);
  const out: { after: WorldState; events: TickEvent[] }[] = [];
  for (let t = 0; t < ticks; t += 1) {
    const stepped = stepState(world, state, inputs(still, t, state));
    out.push({ after: stepped.state, events: stepped.events });
    state = stepped.state;
  }
  return out;
}
/** The surface of the test's water over a point of the plan: the place the scenes give with the act. */
const onSurface = (dx: number, dz: number, depthM: number): Vec3 => [base.p[0] + dx, base.p[1] + depthM, base.p[2] + dz];
const plain = makeWorld(sources, []);
/** The areas' list of the states that stand in water, by the builder run on the world's sources (the lead's ruling HR-6 of Dec 14, 2026). */
const WET = wetStatesOf(plain.sources);
const ROW = handActRow(plain) as string;
const row = plain.table.free.find((f) => f.id === ROW);
const KEEP = ringKeepTicks(plain);

describe('the rings of the walker\'s hands', () => {
  it('stand on the table\'s own row of the act, which holds in every state, the states that stand in water being a list of the table\'s own, and on a strength of the config that is weaker than a wading step\'s', () => {
    expect(ROW).toBeDefined();
    expect(row?.verb).toBe(HAND_ACT.verb);
    expect(row?.thing).toBe(HAND_ACT.thing);
    expect(row?.cues.length).toBeGreaterThan(0);
    // The row holds in every state (the lead's ruling HR-3 of Dec 14, 2026): where a hand meets water the waters' shapes say, not a list.
    expect(row?.holds).toBe('every state');
    // The states that stand in water are the areas' own list and no gate of the act: the first state of the test's unit is on it, the dry one's is not.
    expect(WET.length).toBeGreaterThan(0);
    expect(new Set(WET).size).toBe(WET.length);
    expect(WET).toContain(makeState(plain, cfg.seed, PRESET).walker.table.at);
    expect(WET).not.toContain(makeState(plain, cfg.seed, DRY_PRESET).walker.table.at);
    expect(STRENGTH).toBeGreaterThan(0);
    expect(STRENGTH).toBeLessThanOrEqual(1);
    // A step's ring has the share of him that stands under the water: in water of the full wading depth, that depth over his height.
    const wading = makeState(worldOf(WADE_M), cfg.seed, PRESET);
    const step = waterOf(wading)?.rings?.[0].strength as number;
    expect(step).toBeGreaterThan(0);
    expect(STRENGTH).toBeLessThan(step);
    expect(HAND_PART).not.toBe(WALKER_PART);
    expect(KEEP).toBe(Math.round(cfg.walk.ringKeepSeconds * hz));
  });

  it('one is born at the act\'s place, in the act\'s own tick, with the unit of the state he is in and the config\'s strength; his body\'s mark and rings are the same bytes as without it', () => {
    const p = onSurface(0.4, 0.3, WADE_M);
    const AT = 5;
    const with1 = run(worldOf(WADE_M, reports((t) => (t === AT ? [p] : []))), 2 * AT, forward);
    const without = run(worldOf(WADE_M), 2 * AT, forward);
    with1.forEach(({ after, events }, i) => {
      const acted = events.some((e) => e.kind === 'table' && e.act === ROW);
      expect(acted, `tick ${after.tick}`).toBe(after.tick === AT);
      const hands = handsIn(after);
      if (after.tick < AT) expect(waterOf(after)?.handRings).toBeUndefined();
      else {
        expect(hands).toEqual([{ unit: PRESET, at: p, bornTick: AT, strength: STRENGTH }]);
        expect(Object.keys(hands[0]).sort()).toEqual([...RING_KEYS].sort());
        expect(UNITS).toContain(hands[0].unit);
      }
      // His body's part of the slot, and the rest of the state, are as they are without the hand's ring.
      const { handRings: _hands, ...body } = waterOf(after) as WalkerWater;
      expect(JSON.stringify(body)).toBe(JSON.stringify(waterOf(without[i].after)));
      expect(JSON.stringify(after.walker)).toBe(JSON.stringify(without[i].after.walker));
      expect(body.mark).toBeDefined();
    });
    // The place is the list's own: the one the act's cue came with.
    const cue = with1[AT - 1].events.find((e) => e.kind === 'cue' && e.from === ROW);
    expect(cue && cue.kind === 'cue' ? cue.p : undefined).toEqual(p);
  });

  it('none is born without the act: not at a tick whose list has none, not by an act the table refuses, and not by the act\'s sound set off alone at a place', () => {
    const p = onSurface(0.4, 0.3, WADE_M);
    // No act: the slot holds his body's part and nothing of a hand, at every tick.
    for (const { after, events } of run(worldOf(WADE_M), hz, forward)) {
      expect(events.some((e) => e.kind === 'table' && e.act === ROW)).toBe(false);
      expect(waterOf(after)).toBeDefined();
      expect(Object.keys(waterOf(after) as WalkerWater)).not.toContain('handRings');
    }
    // An act the table refuses: the act's verb said of a thing the table has no row for. No row of the act in the list, and no ring. He stands dry there, so there is no slot.
    const other: Doing = (tick) => { tick.act({ verb: HAND_ACT.verb, thing: `no ${HAND_ACT.thing}` }, { p }); };
    const refused = run(worldOf(0, other, DRY_PRESET), hz, (still) => still, DRY_PRESET);
    expect(refused.every(({ events }) => events.some((e) => e.kind === 'refused'))).toBe(true);
    for (const { after, events } of refused) {
      expect(events.some((e) => e.kind === 'table' && e.act === ROW)).toBe(false);
      expect(waterOf(after)).toBeUndefined();
    }
    // The same report of the act itself in the same dry state, which the areas' list does not name, is taken, and the ring is born: the table holds no act back by a list of states.
    const taken = run(worldOf(0, reports(() => [p]), DRY_PRESET), 1, (still) => still, DRY_PRESET)[0];
    expect(WET).not.toContain(taken.after.walker.table.at);
    expect(taken.events.some((e) => e.kind === 'refused')).toBe(false);
    expect(taken.events.filter((e) => e.kind === 'table' && e.act === ROW).length).toBe(1);
    expect(handsIn(taken.after).length).toBe(1);
    // The sound of the act, set off by a system at the same place with no act of the table: a cue in the list, and no ring.
    const sound = (row?.cues ?? [])[0];
    const sounded = run(worldOf(0, (tick) => tick.cue(sound, p)), hz);
    for (const { after, events } of sounded) {
      expect(events.some((e) => e.kind === 'cue' && e.cue === sound && e.p !== undefined)).toBe(true);
      expect(waterOf(after)).toBeUndefined();
    }
  });

  it('two hands through the water in one tick give two, each at its own place, in the list\'s order; and an act at a later tick one more', () => {
    const a = onSurface(0.4, 0.3, 0);
    const b = onSurface(-0.4, 0.3, 0);
    const c = onSurface(0.1, 0.5, 0);
    const ran = run(worldOf(0, reports((t) => (t === 3 ? [a, b] : t === 7 ? [c] : []))), 10);
    const ring = (at: Vec3, bornTick: number): WalkerRing => ({ unit: PRESET, at, bornTick, strength: STRENGTH });
    for (const { after, events } of ran) {
      const acts = events.filter((e) => e.kind === 'table' && e.act === ROW).length;
      expect(acts, `tick ${after.tick}`).toBe(after.tick === 3 ? 2 : after.tick === 7 ? 1 : 0);
      expect(handsIn(after).filter((r) => r.bornTick === after.tick).length, `tick ${after.tick}`).toBe(acts);
      expect(handsIn(after)).toEqual(after.tick < 3 ? [] : after.tick < 7 ? [ring(a, 3), ring(b, 3)] : [ring(a, 3), ring(b, 3), ring(c, 7)]);
    }
  });

  it('a ring is kept walk.ringKeepSeconds and leaves when it is older, wherever he is by then; when the last has left the slot is gone', () => {
    expect(() => makeWorld({ ...sources, config: { ...cfg, walk: { ...cfg.walk, handRingStrength: 0 } } }, [])).toThrow(/walk\.handRingStrength is no strength/);
    expect(() => makeWorld({ ...sources, config: { ...cfg, walk: { ...cfg.walk, handRingStrength: 1.5 } } }, [])).toThrow(/walk\.handRingStrength is no strength/);
    expect(() => makeWorld({ ...sources, config: { ...cfg, walk: { ...cfg.walk, handRingStrength: undefined as unknown as number } } }, [])).toThrow(/walk\.handRingStrength is no strength/);
    const first = onSurface(0.4, 0.3, 0);
    const second = onSurface(0.4, 0.6, 0);
    const AT = 2;
    const LATER = AT + hz;
    // He walks on meanwhile: a ring stays where it was born and leaves by its age alone.
    const ran = run(worldOf(0, reports((t) => (t === AT ? [first] : t === LATER ? [second] : []))), LATER + KEEP + 3, forward);
    for (const { after } of ran) {
      const t = after.tick;
      const born = handsIn(after).map((r) => r.bornTick);
      expect(born, `tick ${t}`).toEqual([...(t >= AT && t <= AT + KEEP ? [AT] : []), ...(t >= LATER && t <= LATER + KEEP ? [LATER] : [])]);
      for (const r of handsIn(after)) expect(t - r.bornTick).toBeLessThanOrEqual(KEEP);
      if (born.length === 0) expect(waterOf(after)).toBeUndefined();
    }
    const at = (t: number) => ran[t - 1].after;
    expect(handsIn(at(AT + KEEP))[0]).toEqual({ unit: PRESET, at: first, bornTick: AT, strength: STRENGTH });
    expect(handsIn(at(AT + KEEP + 1)).map((r) => r.at)).toEqual([second]);
    expect(waterOf(at(LATER + KEEP + 1))).toBeUndefined();
    expect(at(LATER + KEEP + 1).walker.feet).not.toEqual(at(AT).walker.feet);
  });

  it('with his feet dry and a hand through a surface: the ring is born and kept though he has no mark and no ring of his body, and the slot holds it alone', () => {
    const p = onSurface(0.4, 0.3, 0);
    const AT = 4;
    const world = worldOf(0, reports((t) => (t === AT ? [p] : [])));
    const ran = run(world, AT + hz);
    for (const { after } of ran) {
      expect(after.walker.waterYM).toBeNull();
      const water = waterOf(after);
      if (after.tick < AT) { expect(water).toBeUndefined(); continue; }
      expect(Object.keys(water as WalkerWater)).toEqual(['handRings']);
      expect(water?.handRings).toEqual([{ unit: PRESET, at: p, bornTick: AT, strength: STRENGTH }]);
      // What the drawing hands the engine: the hand's ring alone, named as a hand's, with a ring's keys and no fault of the engine's own check.
      const list = drawing.marks(water, after.tick, world);
      expect(list).toEqual([{ part: HAND_PART, unit: PRESET, at: p, bornTick: AT, strength: STRENGTH }]);
      expect(Object.keys(list[0]).sort()).toEqual([...HANDED_KEYS].sort());
      const asEngine: readonly WaterMark[] = list;
      expect(markFaultsOf(asEngine, after.tick, UNITS)).toEqual([]);
    }
    // Before the first ring, the state of a dry walker is the same bytes as in a world where no hand ever acts.
    const none = run(worldOf(0), AT + hz);
    for (let i = 0; i < AT - 1; i += 1) expect(JSON.stringify(ran[i].after)).toBe(JSON.stringify(none[i].after));
  });

  it('what the drawing hands the engine: his mark of the tick first, then his body\'s rings, then his hands\', each oldest first', () => {
    const a = onSurface(0.4, 0.3, WADE_M);
    const b = onSurface(-0.4, 0.3, WADE_M);
    const world = worldOf(WADE_M, reports((t) => (t === 2 ? [a] : t === 6 ? [b] : [])));
    const last = run(world, 8, forward).slice(-1)[0].after;
    const water = waterOf(last) as WalkerWater;
    const list = marksOf(water, last.tick, world);
    const body = water.rings ?? [];
    expect(body.length).toBeGreaterThan(0);
    expect(list.length).toBe(1 + body.length + 2);
    expect(list[0].part).toBe(WALKER_PART);
    expect(list[0].bornTick).toBe(last.tick);
    expect(list.slice(1, 1 + body.length)).toEqual(body.map((r) => ({ part: WALKER_PART, unit: r.unit, at: r.at, bornTick: r.bornTick, strength: r.strength })));
    expect(list.slice(1 + body.length)).toEqual([{ part: HAND_PART, unit: PRESET, at: a, bornTick: 2, strength: STRENGTH }, { part: HAND_PART, unit: PRESET, at: b, bornTick: 6, strength: STRENGTH }]);
    expect(markFaultsOf(list as readonly WaterMark[], last.tick, UNITS)).toEqual([]);
    expect(drawing.marks(water, last.tick, world)).toEqual(list);
  });

  it('of his hands\' rings the newest walk.handRingMax at most are handed on, oldest first, after his mark and his body\'s rings, which are the same bytes as with no hand at all; the list in the slot stays whole until the rings leave', () => {
    expect(Number.isInteger(MOST)).toBe(true);
    expect(MOST).toBeGreaterThan(0);
    // Two more acts than are handed on, each at a tick and a place of its own, while he wades on.
    const N = MOST + 2;
    const bornAt = (i: number): number => 2 + 3 * i;
    const at = (i: number): Vec3 => onSurface(0.1 * (i + 1), 0.3, WADE_M);
    const places = (t: number): Vec3[] => Array.from({ length: N }, (_, i) => i).filter((i) => bornAt(i) === t).map(at);
    const world = worldOf(WADE_M, reports(places));
    // On for some seconds, so that his body leaves more rings than are handed on of his hands'.
    const ticks = Math.max(bornAt(N - 1) + 4, 2 * (MOST + 2) * hz);
    const withHands = run(world, ticks, forward);
    const without = run(worldOf(WADE_M), ticks, forward);
    const handedAs = (i: number) => ({ part: HAND_PART, unit: PRESET, at: at(i), bornTick: bornAt(i), strength: STRENGTH });
    withHands.forEach(({ after }, k) => {
      const water = waterOf(after) as WalkerWater;
      const alive = Array.from({ length: N }, (_, i) => i).filter((i) => bornAt(i) <= after.tick);
      // The slot keeps every one of them.
      expect(handsIn(after), `tick ${after.tick}`).toEqual(alive.map((i) => ({ unit: PRESET, at: at(i), bornTick: bornAt(i), strength: STRENGTH })));
      const list = drawing.marks(water, after.tick, world);
      const hands = list.filter((m) => m.part === HAND_PART);
      // Handed on: the newest at most, oldest first.
      expect(hands, `tick ${after.tick}`).toEqual(alive.slice(Math.max(0, alive.length - MOST)).map(handedAs));
      // His mark and his body's rings: the bytes of the walk with no hand at all, and they stand before the hands'.
      const bare = drawing.marks(waterOf(without[k].after), without[k].after.tick, world);
      expect(bare.length).toBeGreaterThan(0);
      expect(bare.every((m) => m.part === WALKER_PART)).toBe(true);
      expect(JSON.stringify(list.slice(0, list.length - hands.length)), `tick ${after.tick}`).toBe(JSON.stringify(bare));
      expect(list.slice(list.length - hands.length)).toEqual(hands);
      // Whole: his mark and every ring of his body that the slot holds, none left out; and the slot's own are the bytes of the walk with no hand.
      expect(list.length - hands.length, `tick ${after.tick}`).toBe((water.mark === undefined ? 0 : 1) + (water.rings ?? []).length);
      const bareSlot = waterOf(without[k].after) as WalkerWater;
      expect(JSON.stringify({ mark: water.mark, rings: water.rings })).toBe(JSON.stringify({ mark: bareSlot.mark, rings: bareSlot.rings }));
      expect(markFaultsOf(list as readonly WaterMark[], after.tick, UNITS)).toEqual([]);
    });
    const last = withHands[withHands.length - 1].after;
    expect(handsIn(last).length).toBe(N);
    expect(drawing.marks(waterOf(last), last.tick, world).filter((m) => m.part === HAND_PART).map((m) => m.bornTick)).toEqual(Array.from({ length: MOST }, (_, j) => bornAt(N - MOST + j)));
    expect((waterOf(last) as WalkerWater).rings?.length).toBeGreaterThan(MOST);
    // The slot's list is whole until the rings leave by walk.ringKeepSeconds: at the last tick of the oldest it is still there, though long not handed on.
    let state = last;
    const still = stillInputs(world);
    while (state.tick < bornAt(0) + KEEP) state = stepState(world, state, still).state;
    expect(handsIn(state).length).toBe(N);
    expect(drawing.marks(waterOf(state), state.tick, world).filter((m) => m.part === HAND_PART).length).toBe(MOST);
    state = stepState(world, state, still).state;
    expect(handsIn(state).length).toBe(N - 1);
    expect(drawing.marks(waterOf(state), state.tick, world).filter((m) => m.part === HAND_PART).length).toBe(MOST);
  });

  it('the count handed on is the config\'s and nothing else: with another number as many are handed on, with 0 none, and a number that is no whole number of 0 or more is refused', () => {
    const rings: WalkerRing[] = Array.from({ length: 5 }, (_, i) => ({ unit: PRESET, at: onSurface(0.1 * i, 0.3, 0), bornTick: i + 1, strength: STRENGTH }));
    const withMost = (n: number): World => makeWorld({ ...sources, config: { ...cfg, walk: { ...cfg.walk, handRingMax: n } } }, []);
    for (const n of [0, 1, 2, 4, 5, 6, 40]) {
      const world = withMost(n);
      const kept = handRingsHanded(world, rings);
      expect(kept, `at ${n}`).toEqual(rings.slice(Math.max(0, rings.length - n)));
      const list = marksOf({ handRings: rings }, 6, world);
      expect(list.map((m) => m.bornTick), `at ${n}`).toEqual(rings.slice(Math.max(0, rings.length - n)).map((r) => r.bornTick));
      expect(list.every((m) => m.part === HAND_PART)).toBe(true);
    }
    expect(handRingsHanded(plain, rings).map((r) => r.bornTick)).toEqual(rings.slice(rings.length - MOST).map((r) => r.bornTick));
    expect(handRingsHanded(plain, [])).toEqual([]);
    for (const bad of [-1, 2.5, Number.NaN, Number.POSITIVE_INFINITY, undefined as unknown as number, '3' as unknown as number]) {
      expect(() => withMost(bad), String(bad)).toThrow(/walk\.handRingMax is no whole number of 0 or more/);
    }
  });

  it('at a tick whose list holds a set-back\'s event no ring of a hand is born: the act and its cue stay in the list, a ring born before stays by its age, and the same act with no set-back bears its ring', () => {
    // The test's own world: a flat floor under water at the point of the table's first set-back, and one system that reports the act at two ticks and, where the test says, asks for the set-back at the second.
    const { name: preset, row: back } = setBackPresets(plain)[0];
    const point: Vec3 = [back.point[0], back.point[1], back.point[2]];
    const [EARLY, AT, MORE] = [3, 8, 3];
    const early: Vec3 = [point[0] - 0.4, point[1] + WADE_M, point[2] + 0.2];
    const p: Vec3 = [point[0] + 0.4, point[1] + WADE_M, point[2] + 0.3];
    const asked: boolean[] = [];
    const worldWith = (putBack: boolean): World => makeWorld(sources, [{
      name: 'site',
      ground: () => ({ ...flatFloor({ x: point[0], y: point[1], z: point[2] }, SIDE_M), waters: [{ id: 'test water', shape: box(point, WADE_M) }] }),
      make: () => ({ idle: true }),
      step: (slot, tick) => {
        if (tick.tick === EARLY) tick.act({ verb: HAND_ACT.verb, thing: HAND_ACT.thing }, { p: early });
        if (tick.tick === AT) {
          tick.act({ verb: HAND_ACT.verb, thing: HAND_ACT.thing }, { p });
          if (putBack) asked.push(tick.setBack('the test'));
        }
        return slot;
      },
    } satisfies System<{ idle: true }> as System]);
    const withBack = run(worldWith(true), AT + MORE, forward, preset);
    const without = run(worldWith(false), AT + MORE, forward, preset);
    expect(asked).toEqual([true]);
    const born = handsIn(withBack[EARLY - 1].after);
    expect(born.map((r) => [r.at, r.bornTick])).toEqual([[early, EARLY]]);
    for (const [ran, putBack] of [[withBack, true], [without, false]] as const) {
      const { after, events } = ran[AT - 1];
      expect(after.tick).toBe(AT);
      expect(events.some((e) => e.kind === 'setBack')).toBe(putBack);
      // The act and its cue are in the list, the cue at the act's place: the reckoning by itself finds the act.
      expect(events.filter((e) => e.kind === 'table' && e.act === ROW).length).toBe(1);
      const cues = events.filter((e) => e.kind === 'cue' && e.from === ROW);
      expect(cues.length).toBe(row?.cues.length);
      expect(cues[0].kind === 'cue' ? cues[0].p : undefined).toEqual(p);
      expect(handActsIn(plain, events)).toEqual([p]);
      // He was put on the point, or walked on.
      const off = Math.hypot(after.walker.feet[0] - point[0], after.walker.feet[2] - point[2]);
      if (putBack) expect(off).toBeLessThan(1e-9); else expect(off).toBeGreaterThan(0);
      // With the set-back no ring is born, then or after, and the one born before stays; without it the ring is born.
      for (const later of ran.slice(AT - 1)) expect(handsIn(later.after).map((r) => r.bornTick), `tick ${later.after.tick}`).toEqual(putBack ? [EARLY] : [EARLY, AT]);
      if (putBack) expect(handsIn(after)).toEqual(born);
      else expect(handsIn(after)[1].at).toEqual(p);
    }
  });

  it('the list is made from the ticks alone: the same inputs played twice give the same rings, tick for tick, byte for byte', () => {
    const places = (t: number): Vec3[] => (t % 7 === 3 ? [onSurface(0.01 * t, 0.3, WADE_M), onSurface(-0.4, 0.02 * t, WADE_M)] : t % 11 === 5 ? [onSurface(0.2, 0.01 * t, WADE_M)] : []);
    const inputs = (still: TickInputs, t: number): TickInputs => (t % hz < hz / 2 ? forward(still) : still);
    const ticks = 2 * hz;
    const once = run(worldOf(WADE_M, reports(places)), ticks, inputs).map(({ after }) => JSON.stringify(after.slots[WALKER_SLOT]));
    const twice = run(worldOf(WADE_M, reports(places)), ticks, inputs).map(({ after }) => JSON.stringify(after.slots[WALKER_SLOT]));
    expect(twice).toEqual(once);
    expect(once.some((x) => x !== undefined && ((JSON.parse(x) as WalkerWater).handRings ?? []).length > 4)).toBe(true);
    expect(once.some((x) => x !== undefined && ((JSON.parse(x) as WalkerWater).rings ?? []).length > 1)).toBe(true);
  });

  it('the reckoning by itself: an act is the list\'s row of the table\'s act, its place the first that the act\'s own cue gives after it, and nothing else in a list is one', () => {
    const p: Vec3 = [1, 2, 3];
    const q: Vec3 = [4, 5, 6];
    const sound = (row?.cues ?? [])[0];
    const act: TickEvent = { kind: 'table', act: ROW, event: { kind: 'free', id: ROW, cues: [sound] } };
    const cue = (at?: Vec3, from = ROW): TickEvent => ({ kind: 'cue', cue: sound, from, ...(at ? { p: at } : {}) });
    const other: TickEvent = { kind: 'table', act: 'free:another', event: { kind: 'free', id: 'free:another', cues: [] } };
    expect(handActsIn(plain, [])).toEqual([]);
    expect(handActsIn(plain, [act, cue(p)])).toEqual([p]);
    expect(handActsIn(plain, [act, cue(p), act, cue(q)])).toEqual([p, q]);
    // One act, one place: a second cue of the same act adds none.
    expect(handActsIn(plain, [act, cue(p), cue(q)])).toEqual([p]);
    // The cue with no act before it; the act's sound from another giver; a cue with no place; another act's row between.
    expect(handActsIn(plain, [cue(p)])).toEqual([]);
    expect(handActsIn(plain, [act, cue(p, 'site')])).toEqual([]);
    expect(handActsIn(plain, [act, cue()])).toEqual([]);
    expect(handActsIn(plain, [act, other, cue(p)])).toEqual([]);
    expect(handActsIn(plain, [{ kind: 'refused', system: 'site', what: `${HAND_ACT.verb} ${HAND_ACT.thing}`, why: '' }, cue(p)])).toEqual([]);
    // The place is copied: the ring does not hold the list's own array.
    const got = handActsIn(plain, [act, cue(p)])[0];
    expect(got).not.toBe(p);
    // The list of rings: the kept ones first, then one for each place; none older than the config keeps; a state that is none of the table's stops it in words.
    const state = makeState(plain, cfg.seed, PRESET).walker.table.at;
    const old: WalkerRing = { unit: PRESET, at: q, bornTick: 0, strength: STRENGTH };
    expect(handRingsOf(plain, undefined, 9, state, [])).toEqual([]);
    expect(handRingsOf(plain, [old], KEEP, state, [p])).toEqual([old, { unit: PRESET, at: p, bornTick: KEEP, strength: STRENGTH }]);
    expect(handRingsOf(plain, [old], KEEP + 1, state, [])).toEqual([]);
    expect(() => handRingsOf(plain, undefined, 1, 'no state of the table', [p])).toThrow(/the table has no state `no state of the table`/);
    expect(handRingsOf(plain, undefined, 1, 'no state of the table', [])).toEqual([]);
  });

  it('on the site itself, with every system: he stands dry on the steps of the causeway and draws a hand through the open water beside them; the scenes say the act and the walk bears the ring at its place, in that tick', () => {
    const world = makeWorld(sources, gatherSystems());
    const UNIT = 'causeway';
    const made = makeState(world, cfg.seed, UNIT);
    expect(made.walker.waterYM).toBeNull();
    expect(waterOf(made)).toBeUndefined();
    const feet = made.walker.feet;
    // A water of the ground whose plan holds the place of his feet, with its top no higher than his soles: he does not stand in it.
    const top = Math.max(...world.ground.waters.filter((w) => w.shape.kind === 'box' && Math.abs(feet[0] - w.shape.centre[0]) <= w.shape.size[0] / 2 && Math.abs(feet[2] - w.shape.centre[2]) <= w.shape.size[2] / 2).map((w) => w.shape.centre[1] + (w.shape.kind === 'box' ? w.shape.size[1] / 2 : 0)));
    expect(Number.isFinite(top)).toBe(true);
    expect(top).toBeLessThanOrEqual(feet[1]);
    const mps = (cfg.units.crossing.build as { handThrough: { mps: number } }).handThrough.mps;
    const fast = 2 * mps * world.tickSeconds;
    const handAt = (state: WorldState, p: Vec3): TickInputs => {
      const still = stillInputs(world);
      const [x, z] = turned(p[0] - state.walker.rig.p[0], p[2] - state.walker.rig.p[2], -state.walker.rig.yawDeg);
      return { ...still, hands: { ...still.hands, main: { p: [x, p[1] - state.walker.rig.p[1], z], q: still.hands.main.q } } };
    };
    const under: Vec3 = [feet[0], top - 0.05, feet[2]];
    let state = made;
    const lists: TickEvent[][] = [];
    const step = (p: Vec3): void => { const s = stepState(world, state, handAt(state, p)); state = s.state; lists.push(s.events); };
    // The hand comes under the surface and rests there: no act, no ring, no slot.
    step(under); step(under);
    expect(lists.flat().some((e) => e.kind === 'table' && e.act === ROW)).toBe(false);
    expect(waterOf(state)).toBeUndefined();
    // Drawn on under the surface, fast: the scenes say the act once, with its place at the surface over the hand.
    const drawn: Vec3 = [under[0] + fast, under[1], under[2]];
    step(drawn);
    const said = lists[2].filter((e) => e.kind === 'table' && e.act === ROW);
    expect(said.length).toBe(1);
    const cue = lists[2].find((e) => e.kind === 'cue' && e.from === ROW);
    const place = cue && cue.kind === 'cue' ? cue.p : undefined;
    expect(place).toBeDefined();
    [drawn[0], top, drawn[2]].forEach((v, k) => expect((place as Vec3)[k]).toBeCloseTo(v, 9));
    expect(state.walker.waterYM).toBeNull();
    expect(Object.keys(waterOf(state) as WalkerWater)).toEqual(['handRings']);
    expect(handsIn(state)).toEqual([{ unit: UNIT, at: place, bornTick: state.tick, strength: STRENGTH }]);
    expect(markFaultsOf(drawing.marks(waterOf(state), state.tick, world) as readonly WaterMark[], state.tick, UNITS)).toEqual([]);
    // He holds the hand still: no act, and the ring stays as it was born.
    const born = state.tick;
    for (let i = 0; i < hz; i += 1) step(drawn);
    expect(lists.slice(3).flat().some((e) => e.kind === 'table' && e.act === ROW)).toBe(false);
    expect(handsIn(state)).toEqual([{ unit: UNIT, at: place, bornTick: born, strength: STRENGTH }]);
  }, SLOW_TEST_MS);
});
