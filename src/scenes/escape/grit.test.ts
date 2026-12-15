// The grit that falls with the small debris of the escape (./grit.ts; the lead's orders EC-4 point 3, EC-5, EC-6
// points 1 and 4 and EC-7 of Dec 14, 2026). Held here, on a plain walk from the altar, on walkers who run under a
// burst, and once on the performer's whole take: the block of the config and its notes; a burst is born at the
// tick and the place of the small debris (E09), from the seed, and at no other; its grains fall beside the way and
// never over it, in no solid, and end at the floor or the water; a burst ends by its time, with its room and at a
// set-back, and two at most fall at once; what a burst costs the engine and the rooms' lists; the look, which is
// a first pass, unjudged, under the look's row loose-stone; THE ROUND KEPT CLEAR (EC-6 point 1: "no grain is drawn within 0.5 m of the walker's eyes,
// seen from above, at any tick and at any height"), on a walker on the way's line and on one who runs 0.7 m off
// it on the grit's side; THE VIEW (EC-2, EC-4 rider (c)): the walker with the cues and the grit on is the walker
// with the cues off at every tick; the two cases of EC-5 point 3 (the grit writes the one key `grit` and nothing
// else; with the cues off there is no grit, whether its block is there or not); and the one case of EC-6 point 4
// (the rattle's seconds and the length of the shudder's sound are tuned together). The grit is drawn only: it has
// no solid, sets nothing back and is never drawn inside that round. Each test also shows a broken copy of what
// it guards failing. No page is opened, no picture is read and no sound is made.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { cutToPaths, gatherConfigPaths, pathsForFolders } from '../../build/page-cut.ts';
import { readRawConfig } from '../../core/config-facts.ts';
import { faultsOf, PARTICLES_MOST, PARTICLES_MOST_LIST, particlesOf, type DrawThing, type FolderDrawing, type Particles } from '../../core/draw.ts';
import type { LookHook } from '../../core/look-hook.ts';
import { countOf, particlesAt } from '../../core/particles.ts';
import { roomOfSource, StandInWorld, type StandInNumbers, type WorldPicture } from '../../core/standins.ts';
import { buildOf as performBuildOf } from '../../perform/numbers.ts';
import { perform } from '../../perform/take.ts';
import type { System, TickInputs, Vec3, World, WorldState } from '../../walk/contract.ts';
import { moveToward } from '../../walk/drive.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { makeWorld, stillInputs } from '../../walk/state.ts';
import { gatherSystems } from '../../walk/systems.ts';
import { SLOW_TEST_MS } from '../../walk/testworld.ts';
import { sourceDrawn } from '../../world/flying.ts';
import { readLook } from '../../world/look.ts';
import { configPaths as floodedPaths } from '../flooded/config-paths.ts';
import { drawing as floodedDrawing } from '../flooded/draw.ts';
import { configPaths as heartPaths } from '../heart/config-paths.ts';
import { drawing as heartDrawing } from '../heart/draw.ts';
import { configPaths as logRunPaths } from '../logrun/config-paths.ts';
import { drawing as logRunDrawing } from '../logrun/draw.ts';
import { configPaths as hallPaths } from '../roots/config-paths.ts';
import { drawing as hallDrawing } from '../roots/draw.ts';
import { systems } from '../systems.ts';
import { configPaths as escapePaths } from './config-paths.ts';
import { drawing as escapeDrawing } from './draw.ts';
import { again, cueLog, solidsAt, stepInto, viewFault, walkOut, withoutEventCues, type Given, type Walked } from './event-cues-checks.ts';
import { grainsAt, grit, GRIT_CELLS, GRIT_PIECES, GRIT_SURFACE, gritBoxOf, gritFits, gritInTheAir, gritKeys, gritMarksNext, gritOf, gritOff, gritReachM, gritRiseM, gritSource, gritSources, gritsOf, gritTicks, withGrit, type Grit, type GritNumbers } from './grit.ts';
import { eventCuesOf, fromWay } from './shudder.ts';
import { eventCueIds, roomAt, roomsOf, UNIT } from './system.ts';
import { alongOf, pointAlong, wayOut } from './way.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, systems);
const seed = sources.config.seed;
const hz = sources.config.clock.tickHz;
const body = sources.config.walk.bodyWidthM;
const way = wayOut(sources);
const rooms = roomsOf(world);
const cues = eventCuesOf(sources)!;
const numbers = gritOf(sources)!;
const ids = eventCueIds(world);
const units = Object.keys(sources.config.units);
const whole = gritTicks(numbers, hz);
const BLOCK = `units.${UNIT}.build.grit`;
/** The rooms a burst can fall in, by their units, each with its folder's drawing. */
const drawings: Record<string, FolderDrawing<never>> = { heart: heartDrawing as FolderDrawing<never>, flooded: floodedDrawing as FolderDrawing<never>, roots: hallDrawing as FolderDrawing<never>, logrun: logRunDrawing as FolderDrawing<never> };
const ROOMS = Object.keys(drawings);
/** What a float of the drawer's own numbers can be off by: the places of the grains are told in 32 bits. */
const FLOAT_M = 1e-5;

type Units = Record<string, { build?: { grit?: Record<string, unknown> } }>;

/** The sources with the grit's block changed by a function of it, or taken away where it answers nothing: a copy. */
function withGritBlock(from: WalkSources, change: (block: Record<string, unknown>) => Record<string, unknown> | undefined): WalkSources {
  const config = JSON.parse(JSON.stringify(from.config)) as WalkSources['config'];
  const build = (config.units as unknown as Units)[UNIT].build!;
  const next = change(build.grit ?? {});
  if (next === undefined) delete build.grit;
  else build.grit = next;
  return { ...from, config };
}
const withoutGrit = (from: WalkSources): WalkSources => withGritBlock(from, () => undefined);
const withGritNumbers = (from: WalkSources, some: Partial<GritNumbers>): WalkSources => withGritBlock(from, (block) => ({ ...block, ...some }));

/** The faults of the block's keys in a config: each number a number with its note beside it, the block's own note, and no other key. */
function keyFaults(config: unknown): string[] {
  const block = ((config as { units?: Units }).units ?? {})[UNIT]?.build?.grit;
  if (!block) return [`the config has no ${BLOCK}`];
  const out: string[] = [];
  if (typeof block.note !== 'string' || block.note.length < 40) out.push(`${BLOCK}.note says too little`);
  for (const key of gritKeys) {
    if (typeof block[key] !== 'number') out.push(`${BLOCK}.${key} is no number`);
    if (typeof block[`${key}Note`] !== 'string' || (block[`${key}Note`] as string).length < 20) out.push(`${BLOCK}.${key}Note says too little`);
  }
  for (const key of Object.keys(block)) if (key !== 'note' && !gritKeys.includes(key as keyof GritNumbers) && !gritKeys.some((n) => key === `${n}Note`)) out.push(`${BLOCK}.${key} is no key of the grit`);
  return out;
}

/** The sources of grit a state's rooms hand to be drawn, each with the unit of its room: read from the rooms' own lists. */
function drawnOf(w: World, state: WorldState): { unit: string; source: Particles; list: DrawThing[] }[] {
  const out: { unit: string; source: Particles; list: DrawThing[] }[] = [];
  for (const unit of ROOMS) {
    if (gritsOf(state.slots[unit]).length === 0) continue;
    const list = drawings[unit].draw(state.slots[unit] as never, state.tick, w) as DrawThing[];
    for (const source of particlesOf(list)) if (source.part === grit.part) out.push({ unit, source, list });
  }
  return out;
}

/** A source as it would be drawn with no round kept clear: the broken copy the round is held against. */
const bare = (source: Particles): Particles => { const { clearOf: _clear, ...rest } = source; return rest; };

/** How far a point is from another, seen from above. */
const plan = (a: readonly number[], x: number, z: number): number => Math.hypot(a[0] - x, a[2] - z);

/** The faults of the grains a state's rooms draw: where each may be, by the rules of ./grit.ts. None where all is well. */
function grainFaults(w: World, state: WorldState, of: GritNumbers): string[] {
  const out: string[] = [];
  const reach = gritReachM(of);
  const eyes = state.walker.head.p;
  for (const { unit, source } of drawnOf(w, state)) {
    const mark = gritsOf(state.slots[unit]).find((m) => m.piece === source.piece)!;
    const grains = grainsAt(source, state.tick, hz);
    if (grains.length > gritInTheAir(of)) out.push(`tick ${state.tick}: ${grains.length} grains of one burst are in the air, over its most`);
    for (const p of grains) {
      const at = `tick ${state.tick}, ${unit}, a grain at ${p.map((v) => v.toFixed(3)).join(' ')}`;
      if (Math.abs(p[0] - mark.p[0]) > reach + FLOAT_M || Math.abs(p[2] - mark.p[2]) > reach + FLOAT_M) out.push(`${at}: outside the square round its cue's place`);
      if (p[0] - mark.p[0] < mark.box[0] - (reach - of.boxM) - FLOAT_M || p[0] - mark.p[0] > mark.box[2] + (reach - of.boxM) + FLOAT_M || p[2] - mark.p[2] < mark.box[1] - (reach - of.boxM) - FLOAT_M || p[2] - mark.p[2] > mark.box[3] + (reach - of.boxM) + FLOAT_M) out.push(`${at}: outside the free part of its square`);
      if (p[1] > mark.p[1] + gritRiseM(of) + FLOAT_M) out.push(`${at}: over the place of its cue`);
      if (p[1] < mark.endYM - FLOAT_M) out.push(`${at}: under the floor or the water it ends at`);
      if (fromWay(way, p[0], p[2]) < body / 2 - FLOAT_M) out.push(`${at}: within half a body's width of the way's line`);
      if (solidsAt(w, p).length > 0) out.push(`${at}: in the solid ${solidsAt(w, p).join(', ')}`);
      if (plan(p, eyes[0], eyes[2]) < of.clearOfEyesM - FLOAT_M) out.push(`${at}: inside the round about the walker's eyes`);
      if (plan(p, state.walker.feet[0], state.walker.feet[2]) < body / 2) out.push(`${at}: over the walker's body`);
    }
  }
  return out;
}

// The plain walk from the altar, once, with the cues and the grit on.
const walked = walkOut(world, seed);
const log = cueLog(world, walked.watch, walked.events);
const debris: Given[] = log.given.filter((g) => g.kind === 'debris');
const unitAt = (w: World, state: WorldState): string | undefined => rooms[roomAt(w, (state.slots[UNIT] as { at: string }).at)]?.area.unit;
/** The ticks of the plain walk at which a room's slot bears a mark. */
const gritTicksOfWalk = walked.states.filter((s) => ROOMS.some((unit) => gritsOf(s.slots[unit]).length > 0)).map((s) => s.tick);

const still = stillInputs(world);
/** The side of the way a place lies on: 1 to the left of the way he goes, -1 to the right. */
function sideOf(p: readonly number[]): number {
  const m = alongOf(way, p);
  const [a, b, on] = [pointAlong(way, Math.max(0, m - 1e-3)), pointAlong(way, m + 1e-3), pointAlong(way, m)];
  const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
  return Math.sign((p[0] - on[0]) * (-(b[2] - a[2]) / length) + (p[2] - on[2]) * ((b[0] - a[0]) / length));
}
/**
 * A walker who walks as the plain walk does as far as a tick and from there runs, at the run's own speed, for so
 * many ticks: along the way's line, or `offM` off it on a side, always toward the point a metre ahead of him.
 */
function runFrom(w: World, from: number, ticks: number, offM: number, side: number): Walked {
  const went = again(w, seed, walked.inputs.slice(0, from));
  let state = went.states[went.states.length - 1];
  for (let k = 0; k < ticks; k += 1) {
    const m = alongOf(way, state.walker.feet) + 1;
    const [a, b, on] = [pointAlong(way, Math.max(0, m - 1e-3)), pointAlong(way, m + 1e-3), pointAlong(way, m)];
    const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const across = [-(b[2] - a[2]) / length, (b[0] - a[0]) / length];
    const inputs: TickInputs = { ...still, move: moveToward(w, state, still, [on[0] + across[0] * offM * side, on[2] + across[1] * offM * side], 1, true) };
    state = stepInto(w, state, inputs, went);
  }
  return went;
}

describe('the numbers of the grit', () => {
  it('stand in a block of their own, units.escape.build.grit: every number with its note beside it, the block with its own note, and no other key; a copy with a key of any other kind, a number gone, a note gone or a note that says nothing is caught', () => {
    const raw = readRawConfig(ROOT);
    expect(keyFaults(raw)).toEqual([]);
    expect(keyFaults(sources.config)).toEqual([]);
    expect(gritKeys.length).toBe(8);
    for (const key of gritKeys) expect(numbers[key], key).toBe((raw as { units: Units }).units[UNIT].build!.grit![key]);
    // The first block of the cues at events stands beside it and holds none of the grit's keys.
    const first = (raw as { units: Record<string, { build: { eventCues: Record<string, unknown> } }> }).units[UNIT].build.eventCues;
    for (const key of gritKeys) expect(Object.keys(first), key).not.toContain(key);
    // Red: every broken copy is found.
    const broken = (change: (block: Record<string, unknown>) => Record<string, unknown>): string[] => keyFaults(withGritBlock(sources, change).config);
    expect(broken((b) => ({ ...b, colour: 'grey' }))).toEqual([`${BLOCK}.colour is no key of the grit`]);
    expect(broken((b) => ({ ...b, secondsNotes: 'A note of a number that is not there, long enough to be read as one.' }))).toEqual([`${BLOCK}.secondsNotes is no key of the grit`]);
    expect(broken((b) => ({ ...b, cracks: 3 }))).toEqual([`${BLOCK}.cracks is no key of the grit`]);
    for (const key of gritKeys) {
      expect(broken((b) => { const { [key]: _gone, ...rest } = b; return rest; }), key).toEqual([`${BLOCK}.${key} is no number`]);
      expect(broken((b) => { const { [`${key}Note`]: _gone, ...rest } = b; return rest; }), key).toEqual([`${BLOCK}.${key}Note says too little`]);
      expect(broken((b) => ({ ...b, [`${key}Note`]: 'A number.' })), key).toEqual([`${BLOCK}.${key}Note says too little`]);
      expect(broken((b) => ({ ...b, [key]: '1' })), key).toEqual([`${BLOCK}.${key} is no number`]);
    }
    expect(broken((b) => ({ ...b, note: 'Grit.' }))).toEqual([`${BLOCK}.note says too little`]);
    expect(keyFaults(withoutGrit(sources).config)).toEqual([`the config has no ${BLOCK}`]);
  });

  it('are read as they stand, each above zero but the stray, which may be nought; a number that is none is refused in words that name it; and without the block the grit is off', () => {
    expect(Object.fromEntries(gritKeys.map((key) => [key, numbers[key]]))).toEqual({ seconds: 1.5, perSecond: 30, lifeSeconds: 0.7, boxM: 0.25, sizeM: 0.02, pullMps2: 9.8, scatterMps: 0.1, clearOfEyesM: 0.5 });
    expect(gritOf(withoutGrit(sources))).toBeUndefined();
    expect(gritOf(withGritNumbers(sources, { scatterMps: 0 }))!.scatterMps).toBe(0);
    for (const key of gritKeys) {
      expect(() => gritOf(withGritNumbers(sources, { [key]: -1 })), key).toThrow(`${BLOCK}.${key}`);
      expect(() => gritOf(withGritNumbers(sources, { [key]: Number.NaN })), key).toThrow(`${BLOCK}.${key}`);
      expect(() => gritOf(withGritBlock(sources, (b) => ({ ...b, [key]: 'much' }))), key).toThrow(`${BLOCK}.${key}`);
      if (key !== 'scatterMps') expect(() => gritOf(withGritNumbers(sources, { [key]: 0 })), key).toThrow(`${BLOCK}.${key} is to be above zero`);
    }
    // The round kept clear is the lead's number (EC-6, point 1), and wider than the walker's body.
    expect(numbers.clearOfEyesM).toBe(0.5);
    expect(numbers.clearOfEyesM).toBeGreaterThan(body / 2);
  });

  it('reach the page: the cut of the config that the site is built with keeps the block whole, by the paths of the escape and of the four rooms a burst falls in, and a cut without those paths has none', async () => {
    const paths = pathsForFolders(await gatherConfigPaths(ROOT));
    const cut = cutToPaths(readRawConfig(ROOT), paths) as WalkSources['config'];
    expect(keyFaults(cut)).toEqual([]);
    expect(gritOf({ ...sources, config: cut })).toEqual(numbers);
    const carries = (p: string): boolean => p === BLOCK || BLOCK.startsWith(`${p}.`);
    for (const [folder, list] of Object.entries({ escape: escapePaths, heart: heartPaths, flooded: floodedPaths, roots: hallPaths, logrun: logRunPaths })) {
      expect(list.some(carries), folder).toBe(true);
      for (const key of ['clock.tickHz']) expect(list, `${folder}: ${key}`).toContain(key);
    }
    // Red: a site cut without those paths has no block, and its grit is off.
    const without = cutToPaths(readRawConfig(ROOT), paths.filter((p) => !carries(p))) as WalkSources['config'];
    expect(keyFaults(without)).not.toEqual([]);
  });
});

describe('a burst of grit', () => {
  it('is born at the tick and the place of each small debris of the plain walk, from the draw of its run, in the room it falls in; the escape\'s slot bears its mark from that tick, the room\'s slot from the next with the walker\'s head of each tick beside it, and each for as long as the burst is handed', () => {
    expect(debris.length).toBeGreaterThan(3);
    const born = new Map<number, Grit>();
    for (const state of walked.states) for (const m of gritsOf(state.slots[UNIT])) if (!born.has(m.tick)) { expect(state.tick, `the mark of tick ${m.tick}`).toBe(m.tick); born.set(m.tick, m); }
    // Every small debris of the walk has its burst, and no burst is born without one.
    expect([...born.keys()]).toEqual(debris.map((g) => g.tick));
    for (const g of debris) {
      const mark = born.get(g.tick)!;
      expect(mark.p, `tick ${g.tick}`).toEqual(g.p);
      expect(mark.seed, `tick ${g.tick}`).toBe(g.owed!.phase);
      expect(mark.unit, `tick ${g.tick}`).toBe(unitAt(world, walked.states[g.tick]));
      expect(ROOMS, `tick ${g.tick}`).toContain(mark.unit);
      expect(GRIT_PIECES, `tick ${g.tick}`).toContain(mark.piece);
      expect(mark.eyes, `tick ${g.tick}: the escape's slot draws no grit and bears no head`).toBeUndefined();
      // Not drawn at the tick of the cue: the room has the mark a tick after the escape.
      expect(gritsOf(walked.states[g.tick].slots[mark.unit]).some((m) => m.tick === g.tick), `tick ${g.tick}`).toBe(false);
      expect(gritsOf(walked.states[g.tick + 1].slots[mark.unit]).some((m) => m.tick === g.tick), `tick ${g.tick}`).toBe(true);
    }
    // The room's slot mirrors the escape's of the tick before, and bears the head of its own tick.
    let mirrored = 0;
    for (let t = 1; t < walked.states.length; t += 1) {
      const [was, now] = [walked.states[t - 1], walked.states[t]];
      for (const unit of ROOMS) {
        const want = gritsOf(was.slots[UNIT]).filter((m) => m.unit === unit && now.tick - m.tick < whole);
        const has = gritsOf(now.slots[unit]);
        if (log.setBacks.includes(now.tick)) { expect(has, `tick ${now.tick}, ${unit}: a set-back`).toEqual([]); continue; }
        expect(has.map(({ eyes: _eyes, ...rest }) => rest), `tick ${now.tick}, ${unit}`).toEqual(want);
        for (const m of has) { expect(m.eyes, `tick ${now.tick}, ${unit}`).toEqual([now.walker.head.p[0], now.walker.head.p[2]]); mirrored += 1; }
      }
      // No mark outlives its burst, in the escape's slot or in a room's.
      for (const unit of [UNIT, ...ROOMS]) for (const m of gritsOf(now.slots[unit])) expect(now.tick - m.tick, `tick ${now.tick}, ${unit}`).toBeLessThan(whole);
    }
    expect(mirrored).toBeGreaterThan(debris.length * (whole - 2) / 2);
    // The first burst is handed for its whole time and then is gone: `seconds` of the config, in whole ticks.
    const first = debris[0];
    expect(whole).toBe(Math.round(numbers.seconds * hz));
    for (let t = first.tick; t < first.tick + whole; t += 1) expect(gritsOf(walked.states[t].slots[UNIT]).some((m) => m.tick === first.tick), `tick ${t}`).toBe(true);
    expect(gritsOf(walked.states[first.tick + whole].slots[UNIT]).some((m) => m.tick === first.tick)).toBe(false);
    // The walk ends with no mark anywhere.
    for (const unit of [UNIT, ...ROOMS]) expect(gritsOf(walked.states[walked.states.length - 1].slots[unit]), unit).toEqual([]);
  });

  it('is one source of particles of the drawing contract for each mark, in the list of its room and after every other thing of it, without a fault of the contract; the escape\'s own list holds none and its sum in the air is what it was', () => {
    expect(gritTicksOfWalk.length).toBeGreaterThan(debris.length * (whole - 2) / 2);
    let most = 0;
    let mostSources = 0;
    const escapeSums = new Set<number>();
    for (const t of gritTicksOfWalk) {
      const state = walked.states[t];
      const drawn = drawnOf(world, state);
      mostSources = Math.max(mostSources, drawn.length);
      for (const unit of ROOMS) {
        const marks = gritsOf(state.slots[unit]);
        if (marks.length === 0) continue;
        const list = drawings[unit].draw(state.slots[unit] as never, state.tick, world) as DrawThing[];
        expect(faultsOf(list, units), `tick ${t}, ${unit}`).toEqual([]);
        const mine = particlesOf(list).filter((s) => s.part === grit.part);
        // One source a mark, the last things of the list, in the marks' order, and the room hands no other source.
        expect(mine.map((s) => s.piece), `tick ${t}, ${unit}`).toEqual(marks.map((m) => m.piece));
        expect(list.slice(list.length - mine.length), `tick ${t}, ${unit}`).toEqual(mine);
        expect(particlesOf(list).length, `tick ${t}, ${unit}`).toBe(mine.length);
        const sum = particlesOf(list).reduce((s, p) => s + p.perSecond * p.lifeS, 0);
        expect(sum, `tick ${t}, ${unit}`).toBeLessThanOrEqual(PARTICLES_MOST_LIST);
        most = Math.max(most, sum);
        for (const [i, source] of mine.entries()) {
          expect(source, `tick ${t}, ${unit}`).toEqual(gritSource(numbers, hz, marks[i], state.tick));
          expect(source.perSecond * source.lifeS, `tick ${t}, ${unit}`).toBeLessThanOrEqual(PARTICLES_MOST);
          expect({ unit: source.unit, standIn: source.standIn, surface: source.surface, seed: source.seed, bornTick: source.bornTick, floorYM: source.floorYM }, `tick ${t}, ${unit}`).toEqual({ unit: UNIT, standIn: false, surface: GRIT_SURFACE, seed: marks[i].seed, bornTick: marks[i].tick, floorYM: marks[i].endYM });
        }
      }
      // The escape's own list: no grit, and the torrents' sum as it stands without it.
      const own = escapeDrawing.draw(state.slots[UNIT] as never, state.tick, world) as DrawThing[];
      expect(particlesOf(own).some((thing) => thing.part === grit.part), `tick ${t}`).toBe(false);
      escapeSums.add(particlesOf(own).reduce((s, p) => s + p.perSecond * p.lifeS, 0));
    }
    expect(mostSources).toBe(GRIT_PIECES.length);
    expect(most).toBe(GRIT_PIECES.length * gritInTheAir(numbers));
    const gritless = makeWorld(withoutGrit(sources), systems);
    const plainSums = new Set(gritTicksOfWalk.slice(0, 40).map((t) => particlesOf(escapeDrawing.draw(walked.states[t].slots[UNIT] as never, t, gritless) as DrawThing[]).reduce((s, p) => s + p.perSecond * p.lifeS, 0)));
    expect([...escapeSums]).toEqual([...plainSums]);
    for (const sum of escapeSums) expect(sum).toBeLessThanOrEqual(PARTICLES_MOST_LIST);
    // Why the grit rides in the rooms' lists (the lead's order EC-4, rider (b)): beside the torrents the escape's list has no room for two bursts.
    expect([...escapeSums][0] + GRIT_PIECES.length * gritInTheAir(numbers)).toBeGreaterThan(PARTICLES_MOST_LIST);
    // A slot with no mark hands the list on as it is, the same array.
    const list: DrawThing[] = [];
    expect(withGrit(list, {}, 10, world)).toBe(list);
    expect(withGrit(list, { grit: [] }, 10, world)).toBe(list);
  });

  it('drops its grains beside the way and never over it: every grain of the plain walk lies in the free part of the square round its cue\'s place, under the place and over the floor or the water it ends at, at least half a body\'s width from the way\'s line, in no solid of the layout, outside the round about the walker\'s eyes and off his body; and a burst over the way, in a wall or on the walker is caught', () => {
    let grains = 0;
    for (const t of gritTicksOfWalk) {
      const state = walked.states[t];
      expect(grainFaults(world, state, numbers), `tick ${t}`).toEqual([]);
      for (const { source } of drawnOf(world, state)) grains += countOf(particlesAt(source, t, hz));
    }
    expect(grains).toBeGreaterThan(1000);
    // The grit fits beside the way by the numbers alone, however the way turns.
    expect(gritFits(numbers, cues.debrisBesideM, body)).toBe(true);
    expect(Math.hypot(gritReachM(numbers), gritReachM(numbers))).toBeLessThanOrEqual(cues.debrisBesideM - body / 2);
    // Red: a square too wide for the room beside the way does not fit, and no burst is born of it.
    const wide: GritNumbers = { ...numbers, boxM: 0.5 };
    expect(gritFits(wide, cues.debrisBesideM, body)).toBe(false);
    const at = { tick: 100, tickHz: hz, unit: 'roots', bodyWidthM: body, besideM: cues.debrisBesideM };
    const place: Vec3 = [debris[0].p![0], debris[0].p![1], debris[0].p![2]];
    expect(gritMarksNext(wide, [], at, [{ p: place, seed: 7 }], () => 0, () => false)).toEqual([]);
    expect(gritMarksNext(numbers, [], at, [{ p: place, seed: 7 }], () => 0, () => false).length).toBe(1);
    // Red: the same burst handed from a place on the way's line, in a wall, and over the walker, each found by the faults above.
    const t = gritTicksOfWalk.find((tick) => drawnOf(world, walked.states[tick]).some(({ source }) => countOf(particlesAt(source, tick, hz)) > 10))!;
    const state = walked.states[t];
    const { unit } = drawnOf(world, state)[0];
    const moved = (p: Vec3, blind = false): WorldState => ({ ...state, slots: { ...state.slots, [unit]: { ...(state.slots[unit] as object), grit: gritsOf(state.slots[unit]).map(({ eyes, ...m }) => ({ ...m, p, ...(blind ? {} : { eyes }) })) } } });
    const mark = gritsOf(state.slots[unit])[0];
    const onTheWay = pointAlong(way, alongOf(way, mark.p));
    expect(grainFaults(world, moved([onTheWay[0], mark.p[1], onTheWay[2]]), numbers).some((f) => f.includes('the way\'s line'))).toBe(true);
    const feet = state.walker.feet;
    // A burst over the walker: with the round about his head it draws no grain there; a slot that kept no head would.
    expect(grainFaults(world, moved([feet[0], mark.p[1], feet[2]]), numbers)).toEqual([]);
    const onHim = grainFaults(world, moved([feet[0], mark.p[1], feet[2]], true), numbers);
    expect(onHim.some((f) => f.includes('the walker\'s body'))).toBe(true);
    expect(onHim.some((f) => f.includes('inside the round about the walker\'s eyes'))).toBe(true);
    // The heart's burst is born at the face of the passage wall: with the whole square it would fall into stone.
    const walled = walked.states.map((s) => s.tick).filter((tick) => gritsOf(walked.states[tick].slots.heart).length > 0);
    expect(walled.length).toBeGreaterThan(0);
    const inStone = walled.flatMap((tick) => { const s = walked.states[tick]; const uncut: WorldState = { ...s, slots: { ...s.slots, heart: { ...(s.slots.heart as object), grit: gritsOf(s.slots.heart).map((m) => ({ ...m, box: [-numbers.boxM, -numbers.boxM, numbers.boxM, numbers.boxM] })) } } }; return grainFaults(world, uncut, numbers).filter((f) => f.includes('in the solid')); });
    expect(inStone.length).toBeGreaterThan(0);
    expect(gritsOf(walked.states[walled[0]].slots.heart)[0].box).not.toEqual([-numbers.boxM, -numbers.boxM, numbers.boxM, numbers.boxM]);
  });

  it('is born in the greatest part of its square that is free of solids: the whole square where nothing stands in it, a part cut back from a wall so far that no grain strays into it, and no burst at all where no part is free', () => {
    const stray = gritReachM(numbers) - numbers.boxM;
    expect(gritBoxOf(numbers, () => false)).toEqual([-numbers.boxM, -numbers.boxM, numbers.boxM, numbers.boxM]);
    expect(gritBoxOf(numbers, () => true)).toBeNull();
    // A wall whose face stands 0.1 m from the place, on each of the four sides in turn.
    for (const [axis, sign] of [[0, 1], [0, -1], [1, 1], [1, -1]] as const) {
      const box = gritBoxOf(numbers, (dx, dz, withinM) => (axis === 0 ? dx : dz) * sign + withinM >= 0.1)!;
      expect(box, `${axis} ${sign}`).not.toBeNull();
      const [low, high] = axis === 0 ? [box[0], box[2]] : [box[1], box[3]];
      // No grain strays into the wall, and the square is not cut on the other axis or on the far side.
      if (sign > 0) { expect(high + stray, `${axis} ${sign}`).toBeLessThanOrEqual(0.1 + 1e-9); expect(low, `${axis} ${sign}`).toBe(-numbers.boxM); } else { expect(low - stray, `${axis} ${sign}`).toBeGreaterThanOrEqual(-0.1 - 1e-9); expect(high, `${axis} ${sign}`).toBe(numbers.boxM); }
      expect(high, `${axis} ${sign}`).toBeGreaterThan(low);
      expect(axis === 0 ? [box[1], box[3]] : [box[0], box[2]], `${axis} ${sign}`).toEqual([-numbers.boxM, numbers.boxM]);
    }
    expect(GRIT_CELLS).toBe(8);
    // A burst with no free part is not born, and the next one is.
    const at = { tick: 100, tickHz: hz, unit: 'roots', bodyWidthM: body, besideM: cues.debrisBesideM };
    expect(gritMarksNext(numbers, [], at, [{ p: [0, 2, 0], seed: 7 }], () => 0, () => true)).toEqual([]);
    expect(gritMarksNext(numbers, [], at, [{ p: [0, 2, 0], seed: 7 }], () => 0, () => false).map((m) => m.box)).toEqual([[-numbers.boxM, -numbers.boxM, numbers.boxM, numbers.boxM]]);
  });

  it('comes from the seed: the same seed and the same inputs give the same marks and the same grains, tick for tick, and another draw gives other grains', () => {
    const twice = again(world, seed, walked.inputs);
    for (const t of gritTicksOfWalk) {
      for (const unit of [UNIT, ...ROOMS]) expect(gritsOf(twice.states[t].slots[unit]), `tick ${t}, ${unit}`).toEqual(gritsOf(walked.states[t].slots[unit]));
      const [a, b] = [drawnOf(world, walked.states[t]), drawnOf(world, twice.states[t])];
      expect(b.map((x) => x.source), `tick ${t}`).toEqual(a.map((x) => x.source));
      for (const [i, one] of a.entries()) expect(Array.from(particlesAt(b[i].source, t, hz)), `tick ${t}`).toEqual(Array.from(particlesAt(one.source, t, hz)));
    }
    // Red: a burst that took its seed from elsewhere is another burst.
    const t = gritTicksOfWalk.find((tick) => drawnOf(world, walked.states[tick]).some(({ source }) => countOf(particlesAt(source, tick, hz)) > 10))!;
    const { source } = drawnOf(world, walked.states[t])[0];
    expect(Array.from(particlesAt({ ...source, seed: source.seed + 1 }, t, hz))).not.toEqual(Array.from(particlesAt(source, t, hz)));
  });

  it('ends: by its time, where the escape goes on to another room or past the round door, and at a set-back, which takes every mark of the escape\'s slot and of the room\'s at once; two bursts at most fall at once, as two pieces, and of more the oldest goes', () => {
    const at = { tick: 200, tickHz: hz, unit: 'roots', bodyWidthM: body, besideM: cues.debrisBesideM };
    const one: Grit = { tick: 150, unit: 'roots', p: [1, 2, 3], seed: 9, piece: 'first', box: [-0.25, -0.25, 0.25, 0.25], endYM: 0 };
    const none = (): boolean => false;
    expect(gritMarksNext(numbers, [one], at, [], () => 0, none)).toEqual([one]);
    // By its time: handed for `seconds`, and gone at the tick that ends it.
    expect(gritMarksNext(numbers, [one], { ...at, tick: one.tick + whole - 1 }, [], () => 0, none)).toEqual([one]);
    expect(gritMarksNext(numbers, [one], { ...at, tick: one.tick + whole }, [], () => 0, none)).toEqual([]);
    // By the room: the escape in another room, or outside the rooms (the round door passed).
    expect(gritMarksNext(numbers, [one], { ...at, unit: 'logrun' }, [], () => 0, none)).toEqual([]);
    expect(gritMarksNext(numbers, [one], { ...at, unit: undefined }, [], () => 0, none)).toEqual([]);
    expect(gritMarksNext(numbers, [one], { ...at, unit: undefined }, [{ p: [1, 2, 3], seed: 1 }], () => 0, none)).toEqual([]);
    // With no numbers there is no mark.
    expect(gritMarksNext(undefined, [one], at, [{ p: [1, 2, 3], seed: 1 }], () => 0, none)).toEqual([]);
    // The height it ends at follows the water, tick by tick.
    expect(gritMarksNext(numbers, [one], at, [], () => 0.4, none)).toEqual([{ ...one, endYM: 0.4 }]);
    // Two at most, as two pieces; of three the oldest goes and the new one takes the piece that is free.
    const three = gritMarksNext(numbers, [one], at, [{ p: [1, 2, 4], seed: 1 }, { p: [1, 2, 5], seed: 2 }], () => 0, none);
    expect(three.map((m) => [m.tick, m.piece, m.p[2]])).toEqual([[200, 'second', 4], [200, 'first', 5]]);
    expect(GRIT_PIECES).toEqual(['first', 'second']);
    for (const state of walked.states) for (const unit of [UNIT, ...ROOMS]) {
      const marks = gritsOf(state.slots[unit]);
      expect(marks.length, `tick ${state.tick}, ${unit}`).toBeLessThanOrEqual(GRIT_PIECES.length);
      expect(new Set(marks.map((m) => m.piece)).size, `tick ${state.tick}, ${unit}`).toBe(marks.length);
    }
    expect(walked.states.some((state) => gritsOf(state.slots[UNIT]).length === 2)).toBe(true);
    // A source is handed from the tick of its cue for the burst's time, and its grains go small over the last of it.
    expect(gritSource(numbers, hz, one, one.tick - 1)).toBeNull();
    expect(gritSource(numbers, hz, one, one.tick + whole)).toBeNull();
    expect(gritSource(numbers, hz, one, one.tick)!.sizeM).toBe(numbers.sizeM);
    expect(gritSource(numbers, hz, one, one.tick + whole - 1)!.sizeM).toBeGreaterThan(0);
    expect(gritSource(numbers, hz, one, one.tick + whole - 1)!.sizeM).toBeLessThan(numbers.sizeM / 10);
    // A set-back asked for while a burst falls, in the hall of roots and in the log run.
    for (const unit of ['roots', 'logrun']) {
      const cue = debris.find((g) => unitAt(world, walked.states[g.tick]) === unit)!;
      const when = cue.tick + 10;
      const asked: boolean[] = [];
      const tester: System = { name: 'the test', make: () => 0, step: (slot, tick) => { if (tick.tick === when) asked.push(tick.setBack('the test')); return slot; } };
      const set = makeWorld(sources, [...systems, tester]);
      const went = again(set, seed, walked.inputs.slice(0, when + whole));
      expect(asked, unit).toEqual([true]);
      const [before, after] = [went.states[when - 1], went.states[when]];
      expect(gritsOf(before.slots[UNIT]).length, unit).toBeGreaterThan(0);
      expect(gritsOf(before.slots[unit]).length, unit).toBeGreaterThan(0);
      expect(drawnOf(set, before).length, unit).toBeGreaterThan(0);
      for (let t = when; t < went.states.length; t += 1) {
        for (const room of [UNIT, ...ROOMS]) expect(gritsOf(went.states[t].slots[room]).filter((m) => m.tick < when), `${unit}, tick ${t}, ${room}`).toEqual([]);
        expect(ROOMS.flatMap((room) => gritSources(sources, went.states[t].slots[room], t)).filter((s) => s.bornTick < when), `${unit}, tick ${t}`).toEqual([]);
      }
      expect((after.slots[UNIT] as { grit?: unknown }).grit, unit).toBeUndefined();
      expect((after.slots[unit] as { grit?: unknown }).grit, unit).toBeUndefined();
      // Red: a slot that kept its marks through the set-back would still be drawn falling.
      expect(gritSources(sources, { ...(after.slots[unit] as object), grit: gritsOf(before.slots[unit]) }, when).length, unit).toBeGreaterThan(0);
      expect(gritsOf(gritOff(before.slots[unit])), unit).toEqual([]);
    }
  });
});

describe('what the grit costs and how it reads', () => {
  const raw = readRawConfig(ROOT) as { formats: { captureFovDegrees: number }; engine: Record<string, number> };
  const e = raw.engine;
  const drawerNumbers: StandInNumbers = {
    fovWidthDegrees: raw.formats.captureFovDegrees, nearM: e.cameraNearM, farM: e.cameraFarM,
    greyMiddle01: e.standInGreyMiddle01, greyUp01: e.standInGreyUp01, greyRight01: e.standInGreyRight01, greyBack01: e.standInGreyBack01,
    greyWater01: e.standInGreyWater01, rigGreyShare01: e.standInRigGreyShare01, roundSides: e.standInRoundSidesCount,
  };
  // A tick of the plain walk at which two bursts fall at once.
  const t = gritTicksOfWalk.find((tick) => drawnOf(world, walked.states[tick]).length === 2 && drawnOf(world, walked.states[tick]).every(({ source }) => countOf(particlesAt(source, tick, hz)) > 5))!;
  const state = walked.states[t];
  const both = drawnOf(world, state).map((d) => d.source);
  const picture = (things: DrawThing[], tick: number): WorldPicture => ({ things, eyes: { p: [state.walker.head.p[0], state.walker.head.p[1], state.walker.head.p[2]], q: [0, 0, 0, 1] }, tick } as unknown as WorldPicture);

  it('costs the drawer one mesh a burst and no more: two meshes for the two bursts that can fall at once, each with room for 23 grains, none built again from tick to tick, and both gone with their bursts (the lead\'s order EC-4, rider (b), MEASURED here)', () => {
    expect(both.length).toBe(2);
    const drawer = new StandInWorld({ ...drawerNumbers, tickHz: hz });
    drawer.show(picture([], t));
    const before = drawer.describe().shapesBuilt as number;
    expect(drawer.describe().particleParts).toEqual([]);
    drawer.show(picture(both, t));
    const said = drawer.describe();
    expect((said.shapesBuilt as number) - before).toBe(2);
    expect(said.particleParts).toEqual([grit.part]);
    expect(said.particlesInTheAir).toBe(both.reduce((sum, source) => sum + countOf(particlesAt(source, t, hz)), 0));
    expect(said.particlesInTheAir as number).toBeGreaterThan(10);
    expect(said.particlesInTheAir as number).toBeLessThanOrEqual(GRIT_PIECES.length * gritInTheAir(numbers));
    // The room a mesh is built with: what a burst bears in the life of a grain, and two over.
    for (const source of both) expect(roomOfSource(source)).toBe(Math.ceil(numbers.perSecond * numbers.lifeSeconds) + 2);
    expect(roomOfSource(both[0])).toBe(23);
    expect(gritInTheAir(numbers)).toBe(21);
    // The next tick fills the same two meshes: the head has moved, the source's round with it, and nothing is built.
    const next = drawnOf(world, walked.states[t + 1]).map((d) => d.source);
    expect(next.length).toBe(2);
    drawer.show(picture(next, t + 1));
    expect((drawer.describe().shapesBuilt as number) - before).toBe(2);
    // The bursts gone, their meshes hold nothing.
    drawer.show(picture([], t + 2));
    expect(drawer.describe().particlesInTheAir).toBe(0);
    expect(drawer.describe().particleParts).toEqual([]);
  });

  it('reads as the look draws it, a first pass, unjudged: its surface is the look\'s row loose-stone, so the look draws its grains by a line of its own, and a drawer handed the look\'s answer names its part among no stand-ins\' and none of its sources among those without a look; under a surface no row of the look bears, and before a drawer handed no look, it reads as a stand-in\'s still; the folder\'s list names it built by code, in one row', () => {
    const lookOf = (sources.config as unknown as { look: { file: string; lightGroups: string[] } }).look;
    const lookFile = JSON.parse(readFileSync(resolve(ROOT, lookOf.file), 'utf8')) as Parameters<typeof readLook>[0];
    const look = readLook(lookFile, lookOf.lightGroups, sources.layout.areas.map((a) => String(a.id)));
    // The lead's rulings FF-97 and FF-99 of Dec 15, 2026: the grit names a row of stone the look already holds, loose-stone,
    // the hand stone's row; no look file is touched and its tone is not judged.
    for (const source of both) expect(sourceDrawn(source, look), source.piece).toBe(true);
    expect(GRIT_SURFACE).toBe('loose-stone');
    expect(Object.keys(look.surfaces.byName)).toContain(GRIT_SURFACE);
    // Two rows of the case as it stood before this pass, written back as they stood (the lead's word FF-111 point 4 of Dec 15, 2026): the escape's own
    // torrents fly at that tick, and the same source under the surface of the first of them, a surface the look has a row for, is drawn by the look.
    const torrents = particlesOf(escapeDrawing.draw(state.slots[UNIT] as never, t, world) as DrawThing[]);
    expect(torrents.length).toBeGreaterThan(0);
    expect(sourceDrawn({ ...both[0], surface: torrents[0].surface }, look)).toBe(true);
    // The drawer is told by the look whether a source is drawn (src/core/look-hook.ts, sourceDrawn); one handed the
    // look's own answer has the grit in the picture and reads nothing of it as a stand-in's.
    const counted = { part: grit.part, unit: UNIT, pieces: 0, models: 0, flaggedModels: 0, sheets: 0, sources: 2 };
    const drawer = new StandInWorld({ ...drawerNumbers, tickHz: hz }, null, { sourceDrawn: (source: Particles) => sourceDrawn(source, look) } as LookHook);
    drawer.show(picture(both, t));
    const said = drawer.describe();
    expect(said.particleParts).toEqual([grit.part]);
    expect(said.standInParts).not.toContain(grit.part);
    expect(said.sourcesWithout).toEqual([]);
    expect(drawer.countsOfList().find((row) => row.part === grit.part)).toEqual(counted);
    // Red: the same sources under a surface that no row of the look bears (the name the grit bore until this pass) are
    // not drawn by the look, and before the same look's answer the grit reads as a stand-in's, as it did.
    const unborne = 'grit';
    expect(Object.keys(look.surfaces.byName)).not.toContain(unborne);
    const bare = both.map((source) => ({ ...source, surface: unborne }));
    for (const source of bare) expect(sourceDrawn(source, look), source.piece).toBe(false);
    const flagging = new StandInWorld({ ...drawerNumbers, tickHz: hz }, null, { sourceDrawn: (source: Particles) => sourceDrawn(source, look) } as LookHook);
    flagging.show(picture(bare, t));
    expect(flagging.describe().standInParts).toContain(grit.part);
    expect(flagging.describe().sourcesWithout).toEqual(bare.map((source) => ({ part: grit.part, piece: source.piece })));
    expect(flagging.countsOfList().find((row) => row.part === grit.part)).toEqual({ ...counted, undrawnSources: 2 });
    // Red: a drawer handed no look reads every source as one no look draws (src/core/standins.ts, undrawnSources), the
    // grit's too, whatever surface it names.
    const alone = new StandInWorld({ ...drawerNumbers, tickHz: hz });
    alone.show(picture(both, t));
    expect(alone.describe().standInParts).toContain(grit.part);
    expect(alone.describe().sourcesWithout).toEqual(both.map((source) => ({ part: grit.part, piece: source.piece })));
    expect(alone.countsOfList().find((row) => row.part === grit.part)).toEqual({ ...counted, undrawnSources: 2 });
    // With no burst handed nothing of the grit is in the picture: no part, no stand-in.
    drawer.show(picture([], t));
    expect(drawer.describe().particleParts).toEqual([]);
    expect(drawer.describe().standInParts).not.toContain(grit.part);
    alone.show(picture([], t));
    expect(alone.describe().standInParts).not.toContain(grit.part);
    expect(grit.part).toBe('escape.grit-with-the-small-debris');
    // The folder's list names the grit built by code, a first pass, unjudged, in one row (the lead's rulings FF-99 point 8 and
    // FF-101 point 2 of Dec 15, 2026, which take the place of EC-11, part B, point 2: "a stand-in"). Red: the list with that
    // row out names it no more.
    const register = JSON.parse(readFileSync(resolve(ROOT, 'src/scenes/escape/parts.json'), 'utf8')) as { parts: { id: string; name: string; state: string; madeOf: { by: string } }[] };
    const rows = register.parts.filter((row) => row.id === grit.part);
    expect(rows.map((row) => [row.state, row.madeOf.by])).toEqual([['built', 'code']]);
    expect(rows[0].name).toContain('first pass, unjudged');
    expect(rows[0].name).toContain(GRIT_SURFACE);
    expect(register.parts.filter((row) => row !== rows[0]).some((row) => row.id === grit.part)).toBe(false);
  });
});

describe('the round a source of particles keeps clear (src/core/draw.ts, `clearOf`; src/core/particles.ts)', () => {
  const source: Particles = {
    is: 'particles', part: grit.part, unit: UNIT, standIn: false, piece: 'first',
    pose: { p: [10, 3, -20], q: [0, 0, 0, 1] }, box: { min: [-0.25, 0, -0.25], max: [0.25, 0, 0.25] },
    speed: [0, 0, 0], scatter: 0.1, pull: 9.8, perSecond: 30, lifeS: 0.7, sizeM: 0.02, surface: GRIT_SURFACE, seed: 4242, bornTick: 100,
  };
  const at = 100 + 60;

  it('leaves out, at a tick, every particle nearer to its point than its distance, seen from above and at whatever height, and no other; a source without the field is reckoned to the same bytes as before the field', () => {
    const all = grainsAt(source, at, hz);
    expect(all.length).toBe(21);
    const round = { at: [10.1, -20.05] as [number, number], withinM: 0.15 };
    const kept = grainsAt({ ...source, clearOf: round }, at, hz);
    const want = all.filter((p) => plan(p, round.at[0], round.at[1]) >= round.withinM);
    expect(kept.length).toBeLessThan(all.length);
    expect(kept.length).toBeGreaterThan(0);
    // Only the grains a float's width from the round's edge could be told either way; here none lies there.
    expect(all.every((p) => Math.abs(plan(p, round.at[0], round.at[1]) - round.withinM) > FLOAT_M)).toBe(true);
    expect(kept).toEqual(want);
    for (const p of kept) expect(plan(p, round.at[0], round.at[1])).toBeGreaterThanOrEqual(round.withinM);
    // At any height: the heights of the grains left out span the fall, and the round asks for none.
    const out = all.filter((p) => plan(p, round.at[0], round.at[1]) < round.withinM);
    expect(Math.max(...out.map((p) => p[1])) - Math.min(...out.map((p) => p[1]))).toBeGreaterThan(0.5);
    // A round far away leaves none out; one that holds the whole square leaves every one out.
    expect(grainsAt({ ...source, clearOf: { at: [50, 50], withinM: 0.5 } }, at, hz)).toEqual(all);
    expect(grainsAt({ ...source, clearOf: { at: [10, -20], withinM: 5 } }, at, hz)).toEqual([]);
    // It is said anew by the list of each tick: the same source with the round moved gives other grains at the same tick.
    expect(grainsAt({ ...source, clearOf: { at: [9.9, -19.95], withinM: 0.15 } }, at, hz)).not.toEqual(kept);
    // A source without the field: the same numbers, to the byte, as one whose round is nowhere near.
    expect(Array.from(particlesAt(source, at, hz))).toEqual(Array.from(particlesAt({ ...source, clearOf: { at: [1e6, 1e6], withinM: 1e-3 } }, at, hz)));
    expect('clearOf' in source).toBe(false);
  });

  it('is held by the contract: a point of two numbers and a distance above zero, and a list with any other is a fault', () => {
    const list = (clearOf: unknown): DrawThing[] => [{ ...source, clearOf } as unknown as DrawThing];
    expect(faultsOf([source], units)).toEqual([]);
    expect(faultsOf(list({ at: [1, 2], withinM: 0.5 }), units)).toEqual([]);
    for (const wrong of [{ at: [1, 2, 3], withinM: 0.5 }, { at: [1], withinM: 0.5 }, { at: [1, Number.NaN], withinM: 0.5 }, { at: [1, 2], withinM: 0 }, { at: [1, 2], withinM: -1 }, { at: [1, 2] }, { withinM: 0.5 }, { at: '1 2', withinM: 0.5 }, null, 0.5]) {
      const faults = faultsOf(list(wrong), units);
      expect(faults.length, JSON.stringify(wrong)).toBe(1);
      expect(faults[0], JSON.stringify(wrong)).toContain('the round it keeps clear is not a point of two numbers and a distance above zero');
    }
  });
});

describe('the round about the walker\'s eyes (the lead\'s ruling EC-6, point 1)', () => {
  /** What a walk shows of the round: the grains drawn, the grains left out, how near a grain is drawn, how near one would be, and how near the eyes come to a cue's place. */
  function roundOf(w: World, went: Walked, from: number): { drawn: number; leftOut: number; least: number; leastBare: number; leastPlace: number; faults: string[]; heights: number[] } {
    const out = { drawn: 0, leftOut: 0, least: Infinity, leastBare: Infinity, leastPlace: Infinity, faults: [] as string[], heights: [] as number[] };
    for (const state of went.states.slice(from)) {
      const eyes = state.walker.head.p;
      for (const { unit, source } of drawnOf(w, state)) {
        // The round is laid about the head of this very state, read from it: a frame draws from its state alone.
        if (source.clearOf === undefined || source.clearOf.at[0] !== eyes[0] || source.clearOf.at[1] !== eyes[2] || source.clearOf.withinM !== numbers.clearOfEyesM) out.faults.push(`tick ${state.tick}, ${unit}: the round of the source is not about the walker's head of the tick`);
        const [grains, all] = [grainsAt(source, state.tick, hz), grainsAt(bare(source), state.tick, hz)];
        out.drawn += grains.length;
        out.leftOut += all.length - grains.length;
        for (const p of grains) out.least = Math.min(out.least, plan(p, eyes[0], eyes[2]));
        for (const p of all) { const d = plan(p, eyes[0], eyes[2]); out.leastBare = Math.min(out.leastBare, d); if (d < numbers.clearOfEyesM) out.heights.push(p[1] - eyes[1]); }
        out.leastPlace = Math.min(out.leastPlace, plan(source.pose.p, eyes[0], eyes[2]));
      }
      out.faults.push(...grainFaults(w, state, numbers));
    }
    return out;
  }
  // The small debris of the hall of roots, where a walker who runs comes abreast of the place while the burst falls.
  const cue = debris.find((g) => unitAt(world, walked.states[g.tick]) === 'roots')!;
  const side = sideOf(cue.p!);
  const off = makeWorld(withoutEventCues(sources), systems);
  const gritless = makeWorld(withoutGrit(sources), systems);

  it('holds for a walker on the way\'s line, at the walk\'s own speed and at a run: 0 grains are drawn inside the round at every tick of every fall, and of the runner\'s fall the grains that would be inside it are left out, tick by tick, while the burst falls on', () => {
    const plain = roundOf(world, walked, 0);
    expect(plain.faults).toEqual([]);
    expect(plain.drawn).toBeGreaterThan(1000);
    expect(plain.least).toBeGreaterThanOrEqual(numbers.clearOfEyesM - FLOAT_M);
    // On the line and running from the tick of the cue: abreast of the place before the burst has ended.
    const ran = runFrom(world, cue.tick, whole + 10, 0, side);
    for (const state of ran.states.slice(cue.tick)) expect(fromWay(way, state.walker.feet[0], state.walker.feet[2]), `tick ${state.tick}`).toBeLessThan(0.01);
    const run = roundOf(world, ran, cue.tick);
    expect(run.faults).toEqual([]);
    expect(run.least).toBeGreaterThanOrEqual(numbers.clearOfEyesM - FLOAT_M);
    // The place lies 0.7 m off the line and a grain can lie 0.32 m from it along each axis: a round of 0.5 m about a head on the line reaches the nearest of them.
    expect(cues.debrisBesideM - gritReachM(numbers)).toBeLessThan(numbers.clearOfEyesM);
    expect(run.leftOut).toBeGreaterThan(0);
    expect(run.leastBare).toBeLessThan(numbers.clearOfEyesM);
    // The burst falls on while he passes: its mark is kept for its whole time, and most of its grains are drawn.
    for (let t = cue.tick; t < cue.tick + whole; t += 1) expect(gritsOf(ran.states[t].slots[UNIT]).some((m) => m.tick === cue.tick), `tick ${t}`).toBe(true);
    expect(run.drawn).toBeGreaterThan(run.leftOut * 10);
    // The view (EC-4, rider (c)) and the walker, with the grit on: the same walker as with the cues off, and as without the grit, at every tick.
    const [ranOff, ranGritless] = [again(off, seed, ran.inputs), again(gritless, seed, ran.inputs)];
    for (let i = 0; i < ran.states.length; i += 1) {
      expect(viewFault(ran.states[i], ranOff.states[i]), `tick ${i}`).toBeNull();
      expect(viewFault(ran.states[i], ranGritless.states[i]), `tick ${i}`).toBeNull();
    }
    expect(ran.events.filter((x) => x.kind === 'setBack')).toEqual(ranOff.events.filter((x) => x.kind === 'setBack'));
  });

  it('holds for a walker 0.7 m off the way\'s line on the grit\'s side at run speed, who runs through the fall: 0 grains are drawn inside the round at every tick, at any height, though his eyes pass within the round of the cue\'s own place; with no round kept clear the same walk has grains at his eyes', () => {
    let underOne = 0;
    // Off the line from the tick of the cue, and off it already when the cue comes (then the place is given 3.0 m ahead of where he runs).
    for (const lead of [0, 30]) {
      const ran = runFrom(world, cue.tick - lead, lead + whole + 10, cues.debrisBesideM, side);
      const end = ran.states[ran.states.length - 1];
      expect(fromWay(way, end.walker.feet[0], end.walker.feet[2]), `lead ${lead}`).toBeGreaterThan(0.6);
      expect(ran.events.filter((x) => x.kind === 'setBack'), `lead ${lead}`).toEqual([]);
      const given = ran.events.filter((x) => x.kind === 'cue' && x.from === UNIT && x.cue === ids.debris && x.tick === cue.tick);
      expect(given.length, `lead ${lead}`).toBe(1);
      const run = roundOf(world, ran, cue.tick - lead);
      expect(run.faults, `lead ${lead}`).toEqual([]);
      expect(run.least, `lead ${lead}`).toBeGreaterThanOrEqual(numbers.clearOfEyesM - FLOAT_M);
      // He goes under it: his eyes come within the round of the place itself, and grains are left out for it.
      expect(run.leastPlace, `lead ${lead}`).toBeLessThan(numbers.clearOfEyesM);
      expect(run.leftOut, `lead ${lead}`).toBeGreaterThan(50);
      // Red: with no round kept clear the same walk draws grains within a hand's width of his eyes, seen from above, over his head and before his face.
      expect(run.leastBare, `lead ${lead}`).toBeLessThan(0.2);
      expect(Math.max(...run.heights), `lead ${lead}`).toBeGreaterThan(0);
      expect(Math.min(...run.heights), `lead ${lead}`).toBeLessThan(0);
      underOne += run.leftOut;
      // Nothing touches him and nothing sets him back: he is where he would be without the grit and with the cues off, at every tick.
      const [ranOff, ranGritless] = [again(makeWorld(withoutEventCues(sources), systems), seed, ran.inputs), again(makeWorld(withoutGrit(sources), systems), seed, ran.inputs)];
      for (let i = 0; i < ran.states.length; i += 1) {
        expect(viewFault(ran.states[i], ranOff.states[i]), `lead ${lead}, tick ${i}`).toBeNull();
        expect(viewFault(ran.states[i], ranGritless.states[i]), `lead ${lead}, tick ${i}`).toBeNull();
      }
      // The layout's solids are the same with the grit and without: none is added.
      expect(makeWorld(withoutGrit(sources), systems).ground.solids.map((s) => s.id)).toEqual(world.ground.solids.map((s) => s.id));
    }
    expect(underOne).toBeGreaterThan(100);
  });
});

describe('the view and the rest of the world, with the grit on', () => {
  const off = makeWorld(withoutEventCues(sources), systems);
  const offBoth = makeWorld(withoutGrit(withoutEventCues(sources)), systems);
  const gritless = makeWorld(withoutGrit(sources), systems);
  let walks: { off: Walked; offBoth: Walked; gritless: Walked } | null = null;
  const the = (): { off: Walked; offBoth: Walked; gritless: Walked } => (walks ??= { off: again(off, seed, walked.inputs), offBoth: again(offBoth, seed, walked.inputs), gritless: again(gritless, seed, walked.inputs) });
  /** A state's slots as text, without some keys wherever they stand. */
  const slotsBut = (state: WorldState, keys: readonly string[]): string => JSON.stringify(state.slots, (key, value: unknown) => (keys.includes(key) ? undefined : value));

  it('THE VIEW (EC-2; EC-4, rider (c)): the walker with the cues and the grit on is the walker with the cues off, tick for tick, on the same inputs: his rig, his head, his feet and the flash of a set-back, to the last bit', () => {
    expect(gritOf(world.sources)).toBeDefined();
    expect(gritTicksOfWalk.length).toBeGreaterThan(400);
    expect(the().off.states.length).toBe(walked.states.length);
    for (let i = 0; i < walked.states.length; i += 1) {
      expect(viewFault(walked.states[i], the().off.states[i]), `tick ${i}`).toBeNull();
      expect(viewFault(walked.states[i], the().offBoth.states[i]), `tick ${i}`).toBeNull();
      expect(viewFault(walked.states[i], the().gritless.states[i]), `tick ${i}`).toBeNull();
    }
    // Red: a walker a millimetre off at one tick is found.
    const t = gritTicksOfWalk[10];
    const moved: WorldState = { ...walked.states[t], walker: { ...walked.states[t].walker, head: { ...walked.states[t].walker.head, p: [walked.states[t].walker.head.p[0] + 0.001, walked.states[t].walker.head.p[1], walked.states[t].walker.head.p[2]] } } };
    expect(viewFault(moved, the().off.states[t])).toContain('head');
  });

  it('THE GRIT WRITES ONE KEY (EC-5, point 3, the first case): the world with the cues on and the grit on is the world with the cues on and the grit off at every tick but for the key `grit` alone, in the slots, in the walker and in the events; and the world without the grit differs from the world with the cues off by the four keys of the cues alone', () => {
    const g = the().gritless;
    let withKey = 0;
    for (let i = 0; i < walked.states.length; i += 1) {
      const text = JSON.stringify(g.states[i].slots);
      expect(text.includes('"grit":'), `tick ${i}`).toBe(false);
      expect(slotsBut(walked.states[i], ['grit']), `tick ${i}`).toBe(text);
      expect(JSON.stringify(walked.states[i].walker), `tick ${i}`).toBe(JSON.stringify(g.states[i].walker));
      if (JSON.stringify(walked.states[i].slots).includes('"grit":')) withKey += 1;
      // The old, strict form, which the word `grit` in the helper's list of keys does not loosen: the cues' own keys, no more.
      // They are four since the whip of a root leaves its mark (`whipped`, ./shudder.ts; held from its side in ./whip.test.ts).
      expect(slotsBut(g.states[i], ['owed', 'shook', 'rattle', 'whipped']), `tick ${i}`).toBe(JSON.stringify(the().off.states[i].slots));
    }
    expect(withKey).toBeGreaterThan(400);
    expect(JSON.stringify(walked.events)).toBe(JSON.stringify(g.events));
    // Red: a slot in which the grit had written a second key is found by the same holding.
    const t = gritTicksOfWalk[10];
    const unit = ROOMS.find((room) => gritsOf(walked.states[t].slots[room]).length > 0)!;
    const second: WorldState = { ...walked.states[t], slots: { ...walked.states[t].slots, [unit]: { ...(walked.states[t].slots[unit] as object), dust: 1 } } };
    expect(slotsBut(second, ['grit'])).not.toBe(JSON.stringify(g.states[t].slots));
  });

  it('NO GRIT WITH THE CUES OFF (EC-5, point 3, the second case): with the cues off there is no grit at any tick, whether its block is there or not: no key in any slot, no source in any room\'s list, and the two worlds alike in all', () => {
    expect(gritOf(off.sources)).toEqual(numbers);
    expect(gritOf(offBoth.sources)).toBeUndefined();
    for (let i = 0; i < walked.states.length; i += 1) {
      const [a, b] = [the().off.states[i], the().offBoth.states[i]];
      const text = JSON.stringify(a.slots);
      expect(text.includes('"grit":'), `tick ${i}`).toBe(false);
      expect(JSON.stringify(b.slots), `tick ${i}`).toBe(text);
      expect(JSON.stringify(b.walker), `tick ${i}`).toBe(JSON.stringify(a.walker));
      for (const unit of ROOMS) expect(gritSources(off.sources, a.slots[unit], a.tick), `tick ${i}, ${unit}`).toEqual([]);
    }
    expect(JSON.stringify(the().offBoth.events)).toBe(JSON.stringify(the().off.events));
    // The rooms' lists themselves, at the ticks at which the world with the cues on draws grit: none in either world.
    for (const t of gritTicksOfWalk.filter((_tick, i) => i % 7 === 0)) for (const w of [off, offBoth]) {
      const state = (w === off ? the().off : the().offBoth).states[t];
      for (const unit of ROOMS) expect(particlesOf(drawings[unit].draw(state.slots[unit] as never, t, w) as DrawThing[]).some((thing) => thing.part === grit.part), `tick ${t}, ${unit}`).toBe(false);
    }
    // And with the cues on and the block gone, none either: the numbers of the grit switch it, and they alone.
    for (const t of gritTicksOfWalk.filter((_tick, i) => i % 7 === 0)) for (const unit of ROOMS) expect(particlesOf(drawings[unit].draw(the().gritless.states[t].slots[unit] as never, t, gritless) as DrawThing[]).some((thing) => thing.part === grit.part), `tick ${t}, ${unit}`).toBe(false);
    // Red: the world with the cues on does draw it at those ticks.
    expect(drawnOf(world, walked.states[gritTicksOfWalk[10]]).length).toBeGreaterThan(0);
  });
});

describe('the shudder\'s two lengths (the lead\'s ruling EC-6, point 4)', () => {
  it('are equal: units.escape.build.eventCues.rattleSeconds and the seconds of the shudder\'s cue (E11) in sound/cues.json. No row reads the other: tune both together', () => {
    const list = JSON.parse(readFileSync(resolve(ROOT, 'sound/cues.json'), 'utf8')) as { cues: { id: string; name: string; seconds: number }[] };
    const shudder = list.cues.filter((c) => c.id === ids.shudder);
    expect(ids.shudder).toBe('E11');
    expect(shudder.length).toBe(1);
    expect(typeof shudder[0].seconds).toBe('number');
    expect(cues.rattleSeconds, `Tune both together: ${`units.${UNIT}.build.eventCues.rattleSeconds`} is ${cues.rattleSeconds} s and the shudder's sound (${ids.shudder}, "${shudder[0].name}") in sound/cues.json is ${shudder[0].seconds} s long. The things rattle for as long as the shudder sounds.`).toBe(shudder[0].seconds);
    // Red: a rattle tuned alone is found by the same holding.
    expect(cues.rattleSeconds + 0.5).not.toBe(shudder[0].seconds);
  });
});

describe('the performer\'s whole take, with the grit on', () => {
  it('gives a burst for every small debris of the take; 0 grains of the whole take lie in a solid of the layout (the lead\'s ruling EC-7, point 4), over the way, under the floor they end at or inside the round about the walker\'s eyes; never more than two bursts fall at once, and the take ends with none', () => {
    const site = makeWorld(sources, gatherSystems());
    const bursts = new Map<string, { tick: number; unit: string; p: Vec3 }>();
    const faults: string[] = [];
    let [grains, mostAlive, mostSources, ticks] = [0, 0, 0, 0];
    const played = perform(site, performBuildOf(site).wholeTake, seed, (_was, _inputs, state) => {
      for (const m of gritsOf(state.slots[UNIT])) bursts.set(`${m.tick} ${m.piece}`, { tick: m.tick, unit: m.unit, p: m.p });
      const drawn = drawnOf(site, state);
      if (drawn.length === 0) return;
      ticks += 1;
      mostSources = Math.max(mostSources, drawn.length);
      const alive = drawn.reduce((sum, { source }) => sum + countOf(particlesAt(source, state.tick, hz)), 0);
      grains += alive;
      mostAlive = Math.max(mostAlive, alive);
      if (faults.length < 20) faults.push(...grainFaults(site, state, numbers));
      for (const { unit, list } of drawn) if (faults.length < 20) faults.push(...faultsOf(list, units).map((f) => `tick ${state.tick}, ${unit}: ${f}`));
    }).played;
    const given = played.events.filter((x) => x.kind === 'cue' && x.from === UNIT && x.cue === ids.debris) as unknown as { tick: number; p: Vec3 }[];
    expect(faults).toEqual([]);
    expect(given.length).toBeGreaterThan(3);
    expect([...bursts.values()].map((b) => [b.tick, b.p]).sort((a, b) => (a[0] as number) - (b[0] as number))).toEqual(given.map((x) => [x.tick, x.p]));
    expect(grains).toBeGreaterThan(5000);
    expect(ticks).toBeGreaterThan(given.length * (gritTicks(numbers, hz) - 2) / 2);
    expect(mostSources).toBeLessThanOrEqual(GRIT_PIECES.length);
    expect(mostAlive).toBeLessThanOrEqual(GRIT_PIECES.length * gritInTheAir(numbers));
    for (const unit of [UNIT, ...ROOMS]) expect(gritsOf(played.state.slots[unit]), unit).toEqual([]);
  }, SLOW_TEST_MS);
});
