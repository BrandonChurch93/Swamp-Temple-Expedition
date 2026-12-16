// The tests of the stone take (kit/08-BUILD-ORDER.md, Phase 3: the human-motion clip inside the look sample;
// addendum 008, rule 15): the third take of the performer, by its own name from its own preset, beside the landing
// take and the whole take as they were. Held here: the take is what its name and preset say; he walks, looks, picks
// the stone up and tosses it into the water through the walk's own code (one cue of the pick-up, one of the water,
// one ring, no fault, no set-back); every check of his motion holds at every tick; the stone is carried in his hand
// at every tick between the closing and the opening; the same seed gives the same bytes and another seed another
// take of the same story; the list, played again by the walk's own playing and tick by tick by the walk's own step,
// gives the same state at every tick; and each of these is shown to fail on a broken copy: a name that is none, a
// key that is missing or bad, a preset that is no unit or has no stone, a hand that never closes or never opens, and
// a wait that cannot end. No command is started and no file is written: every play is a call in this process.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { posix, resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import type { HandName, TickInputs, Vec3, World, WorldState } from '../walk/contract.ts';
import { playList, takeOf, TAKE_FORMAT, type TimedEvent } from '../walk/play.ts';
import { makeState, slotOf, stepState } from '../walk/state.ts';
import { START_PRESET } from '../capture/presets.ts';
import { HANDS } from '../hands/numbers.ts';
import type { HandsSlot } from '../hands/slot.ts';
import { holdPoint, type Stone } from '../hands/stones.ts';
import { motionOf, motionWatch, reachFaults, touchWatch } from './checks.ts';
import { buildOf } from './numbers.ts';
import { names, runPerform, worldOf } from './perform-node.ts';
import { Missed } from './route.ts';
import { perform, presetOf, takeNames, type Performed } from './take.ts';
import type { Quat } from '../walk/contract.ts';
import { headingOf, turnedBy } from '../walk/geometry.ts';
import { buildOf as handsBuild } from '../hands/numbers.ts';

const root = resolve(import.meta.dirname, '..', '..');
const world = worldOf(root);
const n = buildOf(world);
const seed: number = world.sources.config.seed;
/** The cues of the table's two rows of a stone (`free:pick up:stone`, `free:throw:stone`), as the sound list names them (src/hands/stones.test.ts holds them to the rows). */
const PICK_UP_CUE = 'P01';
const WATER_CUE = 'P02';
/** No limit by the clock on the wall for a play of a take (./perform.test.ts, NO_CLOCK): what ends a play that goes wrong is its own count of ticks. */
const NO_CLOCK = 0;

/** What one tick's state shows of the stone, the hands and the head. */
interface Row {
  tick: number; is: Stone['is']; hand: HandName | undefined; at: Vec3 | null; heldAt: Vec3; mainHolds: string | null; otherHolds: string | null;
  tools: string; head: Vec3; main: Vec3; other: Vec3; rings: number;
}
const apart = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const handsOf = (state: WorldState): HandsSlot => slotOf<HandsSlot>(state, HANDS);

/** A reader of every tick's state: the rows, and a sum over the whole state of every tick, in order. */
function reader(of: World, id: () => string): { see: (state: WorldState) => void; rows: Row[]; chain: () => string } {
  const rows: Row[] = [];
  const hash = createHash('sha256');
  return {
    rows,
    chain: () => hash.copy().digest('hex'),
    see: (state) => {
      const slot = handsOf(state);
      const stone = slot.stones?.stones.find((s) => s.id === id());
      if (stone === undefined) throw new Error(`the stone ${id()} is not in the state of tick ${state.tick}`);
      const w = state.walker;
      rows.push({
        tick: state.tick, is: stone.is, hand: stone.hand, at: stone.at === null ? null : [stone.at[0], stone.at[1], stone.at[2]], heldAt: holdPoint(of, w.hands.main),
        mainHolds: slot.hands.main.holds, otherHolds: slot.hands.other.holds, tools: JSON.stringify(w.table.tools),
        head: [w.head.p[0], w.head.p[1], w.head.p[2]], main: [w.hands.main.p[0], w.hands.main.p[1], w.hands.main.p[2]], other: [w.hands.other.p[0], w.hands.other.p[1], w.hands.other.p[2]],
        rings: slot.stones?.rings?.length ?? 0,
      });
      hash.update(JSON.stringify(state));
    },
  };
}

/** The inputs alone, stepped by the walk's own step from the preset's state: the rows, the sum of every tick's state, and the events with their ticks. */
function stepped(of: World, preset: string, withSeed: number, inputs: readonly TickInputs[], id: string): { rows: Row[]; chain: string; events: TimedEvent[]; state: WorldState } {
  let state = makeState(of, withSeed, preset);
  const read = reader(of, () => id);
  const events: TimedEvent[] = [];
  for (const x of inputs) {
    const next = stepState(of, state, x);
    state = next.state;
    for (const e of next.events) events.push({ ...e, tick: state.tick });
    read.see(state);
  }
  return { rows: read.rows, chain: read.chain(), events, state };
}

const cuesOf = (events: readonly TimedEvent[], cue: string): number[] => events.filter((e) => e.kind === 'cue' && e.cue === cue).map((e) => e.tick);
const kindsOf = (events: readonly TimedEvent[], kinds: readonly string[]): TimedEvent[] => events.filter((e) => kinds.includes(e.kind));

/** The world with other keys of performer.build: a key given as undefined is left out. Nothing of the tree is changed. */
function withBuild(change: Record<string, unknown>): World {
  const config = world.sources.config as unknown as { performer: { build: Record<string, unknown> } };
  const build: Record<string, unknown> = { ...config.performer.build, ...change };
  for (const key of Object.keys(change)) if (change[key] === undefined) delete build[key];
  return { ...world, sources: { ...world.sources, config: { ...config, performer: { ...config.performer, build } } } } as unknown as World;
}

let run: Performed;
let faults: string[];
let touchFaults: string[];
let rows: Row[];
let chain: string;
let told: NonNullable<Performed['stone']>;

beforeAll(() => {
  const motion = motionWatch(world);
  const touch = touchWatch(world);
  let id = '';
  const read = reader(world, () => id);
  run = perform(world, n.stoneTake, seed, (was, inputs, state) => {
    if (id === '') id = handsOf(was).stones?.stones.find((s) => s.unit === n.stoneTakePreset && s.is === 'lies')?.id ?? '';
    motion.see(was, inputs, state);
    touch.see(was, inputs, state);
    read.see(state);
  });
  touch.end();
  faults = motion.faults;
  touchFaults = touch.faults;
  rows = read.rows;
  chain = read.chain();
  if (run.stone === null) throw new Error('the stone take tells nothing of its stone');
  told = run.stone;
}, NO_CLOCK);

describe('the stone take', () => {
  it('is a third take by its own name, from its own preset; the two others keep their names, their order and the start', () => {
    expect(takeNames(world)).toEqual([n.landingTake, n.wholeTake, n.stoneTake]);
    const known = names(root);
    expect(known.all).toEqual([n.landingTake, n.wholeTake, n.stoneTake]);
    // The command's take where none is named is the landing's, as before, and its whole take is the whole take.
    expect(known.first).toBe(n.landingTake);
    expect(known.wholeTake).toBe(n.wholeTake);
    expect(presetOf(world, n.landingTake)).toBe(START_PRESET);
    expect(presetOf(world, n.wholeTake)).toBe(START_PRESET);
    expect(presetOf(world, n.stoneTake)).toBe(n.stoneTakePreset);
    expect(n.stoneTakePreset).not.toBe(START_PRESET);
    // The preset is spelled in the list and in the take.
    expect(run.name).toBe(n.stoneTake);
    expect(run.list.preset).toBe(n.stoneTakePreset);
    expect(run.take.take.preset).toBe(n.stoneTakePreset);
    expect(run.take.format).toBe(TAKE_FORMAT);
    expect(run.listFile).toBe(`${n.takesFolder}/${n.stoneTake}.inputs.json`);
    expect(run.takeFile).toBe(`${n.takesFolder}/${n.stoneTake}.take.json`);
    // No tool reads its list as the whole take's (tools/lib/kept-take-core.mjs, isWholeTake: the list's name begins with the whole take's name and a dot).
    expect(posix.basename(run.listFile).startsWith(`${n.wholeTake}.`)).toBe(false);
    expect(run.told).toBeNull();
  });

  it('walks to the stone with his eyes ahead of his feet, frees his hand, takes the stone, tosses it and takes his thing again, in that order', () => {
    const t = told.ticks;
    expect(told.unit).toBe(n.stoneTakePreset);
    expect(told.hand).toBe('main');
    expect(t.eyes).toBeGreaterThan(0);
    expect(t.stood).toBeGreaterThan(t.eyes);
    expect(t.freed).toBeGreaterThan(t.stood);
    expect(t.closed).toBeGreaterThan(t.freed);
    expect(t.opened).toBeGreaterThan(t.closed);
    expect(t.landed).toBeGreaterThan(t.opened);
    expect(told.carried).not.toBeNull();
    expect(t.carriedAgain as number).toBeGreaterThan(t.landed);
    expect(t.end).toBeGreaterThan(t.carriedAgain as number);
    expect(t.end).toBe(run.performer.inputs.length);
    // He walked: his feet came nearer the stone, and stand beside it, off it, within his arm.
    const start = makeState(world, seed, n.stoneTakePreset).walker.feet;
    const flat = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[2] - b[2]);
    expect(flat(start, told.lay)).toBeGreaterThan(flat(told.stood, told.lay) + 1);
    expect(flat(told.stood, told.lay)).toBeGreaterThan((world.sources.config.walk as unknown as { bodyWidthM: number }).bodyWidthM / 2);
    expect(flat(told.stood, told.lay)).toBeLessThan(n.armReachM + (world.sources.config.walk as unknown as { bodyWidthM: number }).bodyWidthM / 2);
    // His eyes went to the stone while his feet were still on their way, no nearer than the config's lead.
    expect(flat(rowFeet(t.eyes), told.lay)).toBeGreaterThan(flat(told.stood, told.lay));
  });

  it('sets off the cue of the pick-up once and the cue of the water once, leaves one ring, and has no fault, no refusal, no touch and no set-back', () => {
    const picked = cuesOf(run.performer.events, PICK_UP_CUE);
    const water = cuesOf(run.performer.events, WATER_CUE);
    expect(picked).toHaveLength(1);
    expect(water).toHaveLength(1);
    expect(picked[0]).toBeGreaterThan(told.ticks.closed);
    expect(picked[0]).toBeLessThanOrEqual(told.ticks.closed + Math.round(n.stoneTakeSeconds[1] / world.tickSeconds));
    expect(water[0]).toBe(told.ticks.landed);
    expect(kindsOf(run.performer.events, ['setBack', 'touch', 'refused'])).toEqual([]);
    expect(run.performer.setBacks).toBe(0);
    // The ring: none before the stone went in, one from that tick to the end, in the take's unit, where the stone went in.
    for (const r of rows) expect(r.rings, `tick ${r.tick}`).toBe(r.tick < told.ticks.landed ? 0 : 1);
    const rings = handsOf(run.performer.state).stones?.rings ?? [];
    expect(rings).toHaveLength(1);
    expect(rings[0].unit).toBe(n.stoneTakePreset);
    expect(rings[0].bornTick).toBe(told.ticks.landed);
    // It went in over open water, off the deck, along the heading the config gives, and not at his feet.
    expect(run.performer.openWaterAt(rings[0].at[0], rings[0].at[2])).not.toBeNull();
    expect(Math.hypot(rings[0].at[0] - told.stood[0], rings[0].at[2] - told.stood[2])).toBeGreaterThan(1);
    // The stone is gone, and nothing of the table moved but by his own acts: he stands where the preset's unit has him.
    expect(rows[rows.length - 1].is).toBe('gone');
    expect(rows[rows.length - 1].at).toBeNull();
  });

  it('holds every check of its motion at every tick, touches nothing, and no two reaches are alike and none straight', () => {
    expect(rows).toHaveLength(run.performer.inputs.length);
    expect(rows.map((r) => r.tick)).toEqual(run.performer.inputs.map((_, i) => i + 1));
    expect(faults).toEqual([]);
    expect(touchFaults).toEqual([]);
    expect(run.performer.reaches.length).toBeGreaterThan(3);
    expect(reachFaults(run.performer.reaches)).toEqual([]);
  });

  it('the stone lies, is held, flies and is gone, each once and in that order, at every tick', () => {
    const story: string[] = [];
    for (const r of rows) if (story[story.length - 1] !== r.is) story.push(r.is);
    expect(story).toEqual(['lies', 'held', 'flies', 'gone']);
    // While it lies it lies where it lay, untouched by his feet and his other hand.
    for (const r of rows.filter((x) => x.is === 'lies')) expect(r.at, `tick ${r.tick}`).toEqual(told.lay);
    // It flies from the tick after the hand opened to the tick it went in.
    const flies = rows.filter((x) => x.is === 'flies');
    expect(flies[0].tick).toBe(told.ticks.opened + 1);
    expect(flies[flies.length - 1].tick).toBe(told.ticks.landed - 1);
  });

  it('carries the stone in his main hand at every tick from the closing to the opening: in the hand, clear of his head and of his other hand, with his thing where it rides and his light in his other hand', () => {
    const held = rows.filter((r) => r.is === 'held');
    // Every tick between the hand's closing on it and the hand's opening, with no gap.
    expect(held[0].tick).toBeGreaterThan(told.ticks.closed);
    expect(held[0].tick).toBeLessThanOrEqual(told.ticks.closed + 2);
    expect(held[held.length - 1].tick).toBe(told.ticks.opened);
    expect(held).toHaveLength(told.ticks.opened - held[0].tick + 1);
    expect(held.length).toBeGreaterThan(Math.round(2 / world.tickSeconds));
    const carried = told.carried as string;
    const rides = held[0].tools;
    expect((JSON.parse(rides) as Record<string, string>)[carried]).toBe('rides');
    let lowest = Infinity;
    for (const r of held) {
      const at = `tick ${r.tick}`;
      expect(r.hand, at).toBe('main');
      // The stone is where the hands' own rule holds it under that hand's palm, at this very tick.
      expect(r.at, at).toEqual(r.heldAt);
      // The hand holds no thing of the table beside it, the thing it carried rides, and the other hand keeps what it held.
      expect(r.mainHolds, at).toBeNull();
      expect(r.tools, at).toBe(rides);
      expect(r.otherHolds, at).toBe(rows[0].otherHolds);
      // The hand with the stone stays under his eyes and clear of his head and of his other hand.
      expect(r.main[1], at).toBeLessThan(r.head[1]);
      expect(apart(r.main, r.head), at).toBeGreaterThanOrEqual(n.clearHeadHandM);
      expect(apart(r.main, r.other), at).toBeGreaterThanOrEqual(n.clearHandsM);
      lowest = Math.min(lowest, r.main[1]);
    }
    // Weight shows when lifting: the stone comes up from the deck to his side before the toss.
    expect(held[held.length - 1].main[1] - lowest).toBeGreaterThan(n.liftM);
    // Before and after: the thing he carried is in his main hand at the first tick and at the last, and his other hand never let go.
    expect(rows[0].mainHolds).toBe(carried);
    expect(rows[rows.length - 1].mainHolds).toBe(carried);
    expect((JSON.parse(rows[rows.length - 1].tools) as Record<string, string>)[carried]).toBe('hand');
    expect(rows[0].otherHolds).not.toBeNull();
    for (const r of rows) expect(r.otherHolds, `tick ${r.tick}`).toBe(rows[0].otherHolds);
    // The toss is gentle: the hand's fastest tick stays far under the check's limit of a hand's change of speed, and over the speed it lets go at.
    const dt = world.tickSeconds;
    const fastest = Math.max(...held.slice(1).map((r, i) => apart(r.main, held[i].main) / dt));
    expect(fastest).toBeGreaterThan(n.stoneLetGoOverMps);
    expect(fastest).toBeLessThan(5);
  });
});

/** His feet at a tick of the take, from the take's own frames of inputs: the rig's place is read from the state the step made. */
function rowFeet(tick: number): Vec3 {
  let state = makeState(world, seed, n.stoneTakePreset);
  for (const x of run.performer.inputs.slice(0, tick)) state = stepState(world, state, x).state;
  return [state.walker.feet[0], state.walker.feet[1], state.walker.feet[2]];
}

describe('the stone take is the same take again', () => {
  it('for the same seed, byte for byte; another seed gives another take of the same story', () => {
    const again = perform(world, n.stoneTake);
    expect(JSON.stringify(again.take)).toBe(JSON.stringify(run.take));
    expect(JSON.stringify(again.list)).toBe(JSON.stringify(run.list));
    expect(again.stone).toEqual(told);
    for (const other of [seed + 1, seed + 2]) {
      const motion = motionWatch(world);
      const next = perform(world, n.stoneTake, other, motion.see);
      expect(JSON.stringify(next.take)).not.toBe(JSON.stringify(run.take));
      expect(next.list.seed).toBe(other);
      expect(next.list.preset).toBe(n.stoneTakePreset);
      expect(motion.faults, `seed ${other}`).toEqual([]);
      expect(cuesOf(next.performer.events, PICK_UP_CUE), `seed ${other}`).toHaveLength(1);
      expect(cuesOf(next.performer.events, WATER_CUE), `seed ${other}`).toHaveLength(1);
      expect(kindsOf(next.performer.events, ['setBack', 'touch', 'refused']), `seed ${other}`).toEqual([]);
      expect(handsOf(next.performer.state).stones?.rings ?? [], `seed ${other}`).toHaveLength(1);
      expect(next.stone?.stone).toBe(told.stone);
    }
  }, NO_CLOCK);

  it('is what the walk\'s own playing makes of its list, read back from its text', () => {
    const list = JSON.parse(JSON.stringify(run.list)) as Performed['list'];
    const played = playList(world, list);
    expect(JSON.stringify(played.state)).toBe(JSON.stringify(run.performer.state));
    expect(played.ticks).toBe(run.performer.inputs.length);
    expect(JSON.stringify(takeOf(world, list, played, run.listFile))).toBe(JSON.stringify(run.take));
  });

  it('is what the walk\'s own step makes of its inputs alone, tick by tick: the same state at every tick, the same cues at the same ticks, and every check of the motion again', () => {
    const inputs = JSON.parse(JSON.stringify(run.performer.inputs)) as TickInputs[];
    const once = stepped(world, n.stoneTakePreset, seed, inputs, told.stone);
    expect(once.rows).toHaveLength(rows.length);
    expect(once.chain).toBe(chain);
    expect(once.rows).toEqual(rows);
    expect(JSON.stringify(once.state)).toBe(JSON.stringify(run.performer.state));
    expect(cuesOf(once.events, PICK_UP_CUE)).toEqual(cuesOf(run.performer.events, PICK_UP_CUE));
    expect(cuesOf(once.events, WATER_CUE)).toEqual(cuesOf(run.performer.events, WATER_CUE));
    // A second time from the same inputs: the same sum of every tick's state.
    expect(stepped(world, n.stoneTakePreset, seed, inputs, told.stone).chain).toBe(chain);
    expect(motionOf(world, { preset: n.stoneTakePreset, seed, inputs }).faults).toEqual([]);
  });

  it('is the take the command\'s own door plays (runPerform, which npm run perform calls): the same bytes, and no dressed skin met him', () => {
    const ran = runPerform(root, n.stoneTake);
    expect(JSON.stringify(ran.take)).toBe(JSON.stringify(run.take));
    expect(JSON.stringify(ran.list)).toBe(JSON.stringify(run.list));
    expect(ran.skin.faults).toEqual([]);
  });
});

describe('each check of the stone take fails on a broken copy', () => {
  it('a name that is no take is refused, and the three names are told', () => {
    expect(() => perform(world, 'no-such-take')).toThrow(`no take is named \`no-such-take\`. The takes: ${n.landingTake}, ${n.wholeTake}, ${n.stoneTake}.`);
    expect(() => perform(world, '')).toThrow('no take is named');
  });

  it('a hand that never closes on the stone sets off no cue of the pick-up, and the stone lies where it lay', () => {
    const open = run.performer.inputs.map((x, i) => (i + 1 > told.ticks.closed && i + 1 <= told.ticks.opened ? { ...x, grip: { ...x.grip, main: false } } : x));
    const never = stepped(world, n.stoneTakePreset, seed, open, told.stone);
    expect(cuesOf(never.events, PICK_UP_CUE)).toEqual([]);
    expect(cuesOf(never.events, WATER_CUE)).toEqual([]);
    expect(never.rows.every((r) => r.is === 'lies')).toBe(true);
    expect(never.rows[never.rows.length - 1].at).toEqual(told.lay);
    expect(never.rows[never.rows.length - 1].rings).toBe(0);
  });

  it('a hand that never opens sets off no cue of the water and leaves no ring: the stone is still held at the swing\'s end', () => {
    const shut = run.performer.inputs.map((x, i) => (i + 1 > told.ticks.opened && i + 1 <= told.ticks.landed + 30 ? { ...x, grip: { ...x.grip, main: true } } : x));
    const never = stepped(world, n.stoneTakePreset, seed, shut.slice(0, told.ticks.landed + 30), told.stone);
    expect(cuesOf(never.events, PICK_UP_CUE)).toHaveLength(1);
    expect(cuesOf(never.events, WATER_CUE)).toEqual([]);
    expect(never.rows[never.rows.length - 1].is).toBe('held');
    expect(never.rows[never.rows.length - 1].rings).toBe(0);
  });

  it('a head pushed down onto the hand that carries the stone is named by the motion\'s check', () => {
    const at = told.ticks.closed + 40;
    const pushed = run.performer.inputs.slice(0, at + 30).map((x, i) => (i + 1 >= at ? { ...x, hands: { ...x.hands, main: { p: [x.head.p[0], x.head.p[1] - n.clearHeadHandM / 2, x.head.p[2]] as Vec3, q: x.hands.main.q } } } : x));
    expect(motionOf(world, { preset: n.stoneTakePreset, seed, inputs: pushed }, 400).faults.some((l) => l.includes('from the eyes'))).toBe(true);
  });

  it('a preset that is no unit is refused by name; a unit where no stone lies stops the take by name', () => {
    expect(() => perform(withBuild({ stoneTakePreset: 'no-such-unit' }), n.stoneTake)).toThrow('performer.build.stoneTakePreset (`no-such-unit`) is no unit of config/showcase.json');
    const stones = handsOf(makeState(world, seed, START_PRESET)).stones?.stones ?? [];
    const bare = Object.keys((world.sources.config as unknown as { units: Record<string, unknown> }).units).find((unit) => world.table.areas.some((a) => a.unit === unit) && !stones.some((s) => s.unit === unit));
    expect(bare).toBeDefined();
    let fault: unknown = null;
    try { perform(withBuild({ stoneTakePreset: bare }), n.stoneTake); } catch (e) { fault = e; }
    expect(fault).toBeInstanceOf(Missed);
    expect((fault as Error).message).toContain(`no stone lies in the unit \`${bare}\``);
  }, NO_CLOCK);

  it('a toss toward no open water, an arm too short for the stone, and a wait that cannot end each stop the take by name: no take is written of them', () => {
    // Along his own way the deck lies ahead, not the water.
    const path = world.sources.layout.areas.find((a) => a.unit === n.stoneTakePreset && a.path.length > 1)?.path ?? [];
    const along = (Math.atan2(-(path[1].p[0] - path[0].p[0]), -(path[1].p[2] - path[0].p[2])) * 180) / Math.PI;
    const thrown = (change: Record<string, unknown>): Error => {
      try { perform(withBuild(change), n.stoneTake); } catch (e) { expect(e).toBeInstanceOf(Missed); return e as Error; }
      throw new Error(`the take was played with ${JSON.stringify(change)}`);
    };
    expect(thrown({ stoneTossYawDeg: along, stoneLookFarM: 0.6 }).message).toContain('no open water lies 0.6 m out');
    expect(thrown({ stoneArmShortM: n.armReachM - 0.2 }).message).toContain('does not hold it');
    expect(thrown({ stoneWaitMostSeconds: 0.05 }).message).toContain('within 0.05 s');
    expect(thrown({ stoneWalkMostSeconds: 0.5 }).message).toContain('within 0.5 s');
    // A swing too slow to pass the speed he lets go at ends on its longest wait, by name, and the stone is not let go.
    expect(thrown({ stoneLetGoOverMps: 50 }).message).toContain('the swing did not pass 50 m/s');
  }, NO_CLOCK);
});

describe('the keys of the stone take', () => {
  const build = (world.sources.config as unknown as { performer: { build: Record<string, unknown> } }).performer.build;
  const keys = Object.keys(build).filter((key) => key.startsWith('stone') && !key.endsWith('Note'));

  it('each has its note of addendum 005, rule 23, and each is read by the take\'s code', () => {
    expect(keys.length).toBe(40);
    const code = ['stone.ts', 'take.ts'].map((file) => readFileSync(resolve(import.meta.dirname, file), 'utf8')).join('\n');
    for (const key of keys) {
      expect(String(build[`${key}Note`] ?? ''), key).toContain('addendum 005, rule 23');
      expect(code.includes(`n.${key}`), `${key} is read`).toBe(true);
    }
  });

  it('a key that is missing or of the wrong kind stops the build by its name', () => {
    for (const key of keys) {
      expect(() => buildOf(withBuild({ [key]: undefined })), `${key} left out`).toThrow(`performer.build.${key} `);
      expect(() => buildOf(withBuild({ [key]: '' })), `${key} an empty text`).toThrow(`performer.build.${key} `);
      expect(() => buildOf(withBuild({ [key]: Number.NaN })), `${key} no number`).toThrow(`performer.build.${key} `);
    }
  });

  it('the names of the three takes are unlike and the stone take\'s is a plain name', () => {
    expect(new Set([n.landingTake, n.wholeTake, n.stoneTake]).size).toBe(3);
    expect(() => buildOf(withBuild({ stoneTake: n.wholeTake }))).toThrow('are not three unlike names');
    expect(() => buildOf(withBuild({ stoneTake: n.landingTake }))).toThrow('are not three unlike names');
    expect(() => buildOf(withBuild({ stoneTake: `${n.wholeTake}.again` }))).toThrow('is no plain name');
    expect(() => buildOf(withBuild({ stoneTake: '../stone' }))).toThrow('is no plain name');
    expect(() => buildOf(withBuild({ stoneTake: 'a stone' }))).toThrow('is no plain name');
  });

  it('sizes and signs: no length, time, speed or factor at or under 0; the rise under 90; the heading within a turn; a pair with its shortest first; a triple of three', () => {
    const numbers = keys.filter((key) => typeof build[key] === 'number' && key !== 'stoneTossYawDeg');
    expect(numbers.length).toBe(32);
    for (const key of numbers) {
      expect(() => buildOf(withBuild({ [key]: 0 })), `${key} 0`).toThrow(`performer.build.${key} (0) is not over 0`);
      expect(() => buildOf(withBuild({ [key]: -(build[key] as number) })), `${key} under 0`).toThrow(`performer.build.${key} `);
    }
    expect(() => buildOf(withBuild({ stoneSwingRiseDeg: 90 }))).toThrow('performer.build.stoneSwingRiseDeg (90) is not under 90');
    expect(() => buildOf(withBuild({ stoneTossYawDeg: 181 }))).toThrow('performer.build.stoneTossYawDeg (181) is not from -180 to 180');
    expect(() => buildOf(withBuild({ stoneTossYawDeg: -181 }))).toThrow('performer.build.stoneTossYawDeg (-181) is not from -180 to 180');
    expect(() => buildOf(withBuild({ stoneTossYawDeg: 180 }))).not.toThrow();
    expect(() => buildOf(withBuild({ stoneArmShortM: n.armReachM }))).toThrow('performer.build.stoneArmShortM');
    const pairs = keys.filter((key) => Array.isArray(build[key]) && (build[key] as unknown[]).length === 2);
    expect(pairs).toEqual(['stoneStowSeconds', 'stoneTakeSeconds', 'stoneHoldSeconds']);
    for (const key of pairs) {
      const [low, high] = build[key] as [number, number];
      expect(() => buildOf(withBuild({ [key]: [high, low] })), key).toThrow(`performer.build.${key} `);
      expect(() => buildOf(withBuild({ [key]: [0, high] })), key).toThrow(`performer.build.${key} `);
      expect(() => buildOf(withBuild({ [key]: [low] })), key).toThrow(`performer.build.${key} is no pair of numbers`);
      expect(() => buildOf(withBuild({ [key]: [low, high, high] })), key).toThrow(`performer.build.${key} is no pair of numbers`);
      expect(() => buildOf(withBuild({ [key]: [low, low] })), key).not.toThrow();
    }
    const triples = keys.filter((key) => Array.isArray(build[key]) && (build[key] as unknown[]).length === 3);
    expect(triples).toEqual(['stoneSwingMidM', 'stoneSwingBowM']);
    for (const key of triples) {
      const three = build[key] as [number, number, number];
      expect(() => buildOf(withBuild({ [key]: three.slice(0, 2) })), key).toThrow(`performer.build.${key} is no list of three numbers`);
      expect(() => buildOf(withBuild({ [key]: [...three, 0] })), key).toThrow(`performer.build.${key} is no list of three numbers`);
      expect(() => buildOf(withBuild({ [key]: [] })), key).toThrow(`performer.build.${key} is no list of three numbers`);
      expect(() => buildOf(withBuild({ [key]: [three[0], 'x', three[2]] })), key).toThrow(`performer.build.${key} is no list of three numbers`);
      expect(() => buildOf(withBuild({ [key]: [three[0], Number.POSITIVE_INFINITY, three[2]] })), key).toThrow(`performer.build.${key} is no list of three numbers`);
    }
    expect(() => buildOf(withBuild({ stoneSwingMidM: [0.26, -0.62, 0.22] }))).toThrow('performer.build.stoneSwingMidM (0.26, -0.62, 0.22) has a number that is not over 0');
    // The config as it stands passes, and so does a bow the other way: its sign is free.
    expect(() => buildOf(withBuild({}))).not.toThrow();
    expect(() => buildOf(withBuild({ stoneSwingBowM: [0, 0.03, 0] }))).not.toThrow();
  });
});

// The look of the stone take (the lead's mails of Dec 16, 2026: 12:40 PM, 12:47 PM and 12:50 PM MT). The tests above
// hold the pick-up and the splash; these hold what his head really faces. Nothing here reads the director's marks as
// proof: every view is a state the walk's own step made of the take's inputs, his look is the head's own turn in
// that state, the stone and the ring are where that state has them, and his frame is the capture's own
// (formats.captureFovDegrees is the WIDTH of the view, addendum 005, rule 19; its height follows the shape of
// formats.preview: 70 wide is 43.0 high at 16:9). The bounds are the frame's edge, the middle half of the frame, the
// stone's own size, his body's width and the config's own times and limits; no bound is a count of ticks read off a
// run. Each detector is shown to name a broken copy (a head turned away, held, or whipped round; another heading).
const DEG = 180 / Math.PI;
const turnOf = (deg: number): number => ((((deg + 180) % 360) + 360) % 360) - 180;
const flatApart = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[2] - b[2]);
const walkOf = (of: World): { bodyWidthM: number } => of.sources.config.walk as unknown as { bodyWidthM: number };

/** What one tick's state shows of his look: his eye, the head's turn in the world, his feet, his body's heading, the stone and the ring. */
interface View { tick: number; eye: Vec3; q: Quat; feet: Vec3; rigYawDeg: number; is: Stone['is']; at: Vec3 | null; ring: Vec3 | null }

/** The inputs alone, stepped by the walk's own step from the preset's state: the view of every tick. */
function viewsOf(of: World, preset: string, withSeed: number, inputs: readonly TickInputs[], id: string): View[] {
  let state = makeState(of, withSeed, preset);
  const views: View[] = [];
  for (const x of inputs) {
    state = stepState(of, state, x).state;
    const slot = handsOf(state);
    const stone = slot.stones?.stones.find((s) => s.id === id);
    if (stone === undefined) throw new Error(`the stone ${id} is not in the state of tick ${state.tick}`);
    const ring = slot.stones?.rings?.[0]?.at ?? null;
    const w = state.walker;
    views.push({
      tick: state.tick, eye: [w.head.p[0], w.head.p[1], w.head.p[2]], q: [w.head.q[0], w.head.q[1], w.head.q[2], w.head.q[3]], feet: [w.feet[0], w.feet[1], w.feet[2]], rigYawDeg: w.rig.yawDeg,
      is: stone.is, at: stone.at === null ? null : [stone.at[0], stone.at[1], stone.at[2]], ring: ring === null ? null : [ring[0], ring[1], ring[2]],
    });
  }
  return views;
}

/** The half frame of the capture, as the tangents of its half width and half height: the width is the config's, the height follows the picture's shape. */
function frameOf(of: World): { wide: number; high: number } {
  const formats = (of.sources.config as unknown as { formats: { captureFovDegrees: number; preview: { width: number; height: number } } }).formats;
  const wide = Math.tan(formats.captureFovDegrees / 2 / DEG);
  return { wide, high: wide / (formats.preview.width / formats.preview.height) };
}

/** How far a point stands from the middle of his frame, by the head's own axes, as a share of the half frame: 0 the middle, 1 an edge, over 1 outside (and outside where it lies behind him). */
function off(of: World, v: View, to: readonly number[]): number {
  const frame = frameOf(of);
  const l = turnedBy([to[0] - v.eye[0], to[1] - v.eye[1], to[2] - v.eye[2]], [-v.q[0], -v.q[1], -v.q[2], v.q[3]]);
  if (!(-l[2] > 0)) return Infinity;
  return Math.max(Math.abs(l[0] / -l[2]) / frame.wide, Math.abs(l[1] / -l[2]) / frame.high);
}

/** The same for a whole stone: the furthest corner of the box it stands in (hands.build.stones.acrossM across). */
function offWhole(of: World, v: View, at: readonly number[]): number {
  const half = handsBuild(of).stones.acrossM / 2;
  let most = 0;
  for (const x of [-half, half]) for (const y of [-half, half]) for (const z of [-half, half]) most = Math.max(most, off(of, v, [at[0] + x, at[1] + y, at[2] + z]));
  return most;
}

/** His look in the world: where the head faces, its heading as the rig's yaw counts it, and its tilt above the flat. */
function lookOf(v: View): { ahead: Vec3; yawDeg: number; pitchDeg: number } {
  const ahead = turnedBy([0, 0, -1], v.q);
  return { ahead, yawDeg: headingOf(ahead[0], ahead[2]), pitchDeg: Math.asin(Math.max(-1, Math.min(1, ahead[1]))) * DEG };
}

/** The middle half of the frame, each way: what he looks at stands within it. */
const MIDDLE = 0.5;
/** The grain of a tilt read back from the inputs, in degrees: two grains of performer.build.roundTo, as an angle. */
const tiltGrainDeg = (roundTo: number): number => (2 / roundTo) * DEG;

/** The glance: the tick the whole stone stands inside his frame from (and stays, to the closing), the tick his feet last moved, and what is wrong with it. */
function glanceOf(of: World, views: readonly View[], t: { freed: number; closed: number }): { from: number; rest: number; faults: string[] } {
  const at = (tick: number): View => views[tick - 1];
  let rest = 1;
  for (let i = 1; i < t.closed; i++) if (flatApart(views[i].feet, views[i - 1].feet) > 0) rest = views[i].tick;
  let from = t.closed + 1;
  for (let k = t.closed; k >= 1; k--) {
    const v = at(k);
    if (v.at === null || offWhole(of, v, v.at) > 1) break;
    from = k;
  }
  if (from > t.closed) return { from, rest, faults: [`the stone is not whole inside his frame at the tick his hand closes on it (tick ${t.closed})`] };
  const faults: string[] = [];
  if (!(from < rest)) faults.push(`the stone is whole inside his frame from tick ${from}: not before his feet come to rest (tick ${rest})`);
  else if (!(flatApart(at(from).feet, at(rest).feet) > walkOf(of).bodyWidthM / 2)) faults.push(`the stone is whole inside his frame from tick ${from}, when his feet are within half his body's width of where they rest`);
  // While he stands over it, before he bends: a margin of its own. The stone's middle keeps one stone's width inside the edge.
  const across = handsBuild(of).stones.acrossM;
  for (const v of views.slice(Math.max(rest, from) - 1, t.freed)) {
    if (v.at === null) continue;
    const least = 1 - across / apart(v.eye, v.at) / frameOf(of).high;
    if (off(of, v, v.at) > least) { faults.push(`at tick ${v.tick}, standing over the stone, its middle is ${off(of, v, v.at).toFixed(3)} of the half frame out: less than a stone's width inside the edge (${least.toFixed(3)})`); break; }
  }
  // At the closing he looks at what he takes: its middle stands in the middle half of his frame; and it does not leave his frame as the hand closes (the tick after, in his hand, it is whole inside still).
  const closing = at(t.closed);
  if (off(of, closing, closing.at as Vec3) > MIDDLE) faults.push(`at the tick his hand closes (tick ${t.closed}) the stone's middle is ${off(of, closing, closing.at as Vec3).toFixed(3)} of the half frame out: not in the middle half`);
  const taken = at(t.closed + 1);
  if (taken.at === null || offWhole(of, taken, taken.at) > 1) faults.push(`the stone leaves his frame as his hand closes on it (tick ${t.closed + 1})`);
  return { from, rest, faults };
}

/** The real place of the ring: where the state has it once the stone went in. */
function ringOf(views: readonly View[]): Vec3 | null {
  return views.find((v) => v.ring !== null)?.ring ?? null;
}

/** Before the toss: over the time he faces the water, draws back and swings (the config's own three times), the place the ring will really be stands in the middle half of his frame, to the tick the hand opens. */
function waterFaults(of: World, views: readonly View[], t: { opened: number }, b: { stoneFacedSeconds: number; stoneBackSeconds: number; stoneSwingSeconds: number }): string[] {
  const ring = ringOf(views);
  if (ring === null) return ['no ring is in the state: the stone did not go into the water'];
  const ticks = Math.round((b.stoneFacedSeconds + b.stoneBackSeconds + b.stoneSwingSeconds) / of.tickSeconds);
  const out = views.slice(t.opened - ticks - 1, t.opened).filter((v) => off(of, v, ring) > MIDDLE);
  return out.length === 0 ? [] : [`before the hand opens the place of the ring is out of the middle half of his frame at ${out.length} of ${ticks + 1} ticks, first at tick ${out[0].tick} (${off(of, out[0], ring).toFixed(3)} of the half frame)`];
}

/** The angle in degrees between his look in one view and the way from his eye to a point in another. */
function gapDeg(look: View, v: View, to: readonly number[]): number {
  const ahead = lookOf(look).ahead;
  const d = [to[0] - v.eye[0], to[1] - v.eye[1], to[2] - v.eye[2]];
  return Math.acos(Math.max(-1, Math.min(1, (ahead[0] * d[0] + ahead[1] * d[1] + ahead[2] * d[2]) / Math.hypot(d[0], d[1], d[2])))) * DEG;
}

/**
 * The flight: the tick the stone comes into his frame, and what is wrong with his following it. It comes in within
 * the first quarter of its flight, stays inside to its last flying tick, stands in the middle half over the second
 * half of the flight, and the ring's place is inside his frame all the while. And his head turns after it: a head
 * that stared on at the water as it did when the hand opened would keep the stone in its frame too (he faces
 * where it goes), so over the middle half of the flight his look is nearer the stone, on the mean, than that
 * stare would be, by more than the head's idle drift (idleDeg).
 */
function followOf(of: World, views: readonly View[], idleDeg: number): { first: number; enters: number; faults: string[] } {
  const flies = views.filter((v) => v.is === 'flies' && v.at !== null);
  if (flies.length < 2) return { first: 0, enters: 0, faults: ['the stone does not fly'] };
  const ring = ringOf(views);
  if (ring === null) return { first: flies[0].tick, enters: 0, faults: ['no ring is in the state: the stone did not go into the water'] };
  const seen = (v: View): number => off(of, v, v.at as Vec3);
  const index = flies.findIndex((v) => seen(v) <= 1);
  if (index < 0) return { first: flies[0].tick, enters: 0, faults: ['the flying stone never comes into his frame'] };
  const faults: string[] = [];
  if (index > Math.floor(flies.length / 4)) faults.push(`the flying stone comes into his frame only at its ${index + 1}. tick of ${flies.length}: after the first quarter of its flight`);
  const lost = flies.slice(index).filter((v) => seen(v) > 1);
  if (lost.length > 0) faults.push(`the flying stone leaves his frame again at tick ${lost[0].tick}`);
  const late = flies.slice(Math.ceil(flies.length / 2)).filter((v) => seen(v) > MIDDLE);
  if (late.length > 0) faults.push(`over the second half of its flight the stone is out of the middle half of his frame at ${late.length} ticks, first at tick ${late[0].tick} (${seen(late[0]).toFixed(3)})`);
  const blind = flies.filter((v) => off(of, v, ring) > 1);
  if (blind.length > 0) faults.push(`while the stone flies the place of the ring is out of his frame at tick ${blind[0].tick}`);
  const middle = flies.slice(Math.floor(flies.length / 4), Math.ceil((flies.length * 3) / 4));
  const mean = (look: (v: View) => View): number => middle.reduce((sum, v) => sum + gapDeg(look(v), v, v.at as Vec3), 0) / middle.length;
  const stare = views[flies[0].tick - 2];
  const [his, stared] = [mean((v) => v), mean(() => stare)];
  if (!(stared - his > idleDeg)) faults.push(`his head does not turn after the flying stone: over the middle half of the flight his look is ${his.toFixed(2)} degrees off it on the mean, and a stare held from the tick the hand opened would be ${stared.toFixed(2)}`);
  return { first: flies[0].tick, enters: flies[index].tick, faults };
}

/** The watch: from the tick the stone went in, for the whole of performer.build.stoneWatchSeconds, the real ring stands in the middle half of his frame. */
function watchFaults(of: World, views: readonly View[], t: { landed: number }, watchSeconds: number): string[] {
  const ring = ringOf(views);
  if (ring === null) return ['no ring is in the state: the stone did not go into the water'];
  const ticks = Math.round(watchSeconds / of.tickSeconds);
  const span = views.slice(t.landed - 1, t.landed + ticks);
  if (span.length < ticks + 1) return [`the take ends ${ticks + 1 - span.length} ticks before the watch of ${watchSeconds} s is over`];
  const out = span.filter((v) => off(of, v, ring) > MIDDLE);
  return out.length === 0 ? [] : [`in the watch the ring is out of the middle half of his frame at ${out.length} of ${ticks + 1} ticks, first at tick ${out[0].tick} (${off(of, out[0], ring).toFixed(3)} of the half frame)`];
}

/** The heading of the first leg of the unit's path in world/layout.json, as the rig's yaw counts it: the way he walked. */
function legYawOf(of: World, unit: string): number {
  const path = of.sources.layout.areas.find((a) => a.unit === unit && a.path.length > 1)?.path ?? [];
  return headingOf(path[1].p[0] - path[0].p[0], path[1].p[2] - path[0].p[2]);
}

/**
 * The return to the way, after the watch: from the tick his eyes set off, his head never turns faster than his body
 * turns at the most (performer.build.bodyTurnMaxDegPerSecond: no snap), and over the whole breath at the end
 * (stoneEndSeconds) it faces along the leg and rests as low as his eyes rest on the way as he walks
 * (walkLookDownDeg), each within the head's own idle drift (idleHeadDeg).
 */
function returnFaults(of: World, views: readonly View[], t: { watched: number }, legYawDeg: number, b: { bodyTurnMaxDegPerSecond: number; stoneEndSeconds: number; walkLookDownDeg: number; idleHeadDeg: number }): string[] {
  const faults: string[] = [];
  let fastest = 0;
  let when = 0;
  for (let i = Math.max(1, t.watched); i < views.length; i++) {
    const [x, y] = [lookOf(views[i - 1]).ahead, lookOf(views[i]).ahead];
    const rate = (Math.acos(Math.max(-1, Math.min(1, x[0] * y[0] + x[1] * y[1] + x[2] * y[2]))) * DEG) / of.tickSeconds;
    if (rate > fastest) { fastest = rate; when = views[i].tick; }
  }
  if (fastest > b.bodyTurnMaxDegPerSecond) faults.push(`on his look's way back his head turns ${fastest.toFixed(1)} degrees a second at tick ${when}, over ${b.bodyTurnMaxDegPerSecond}`);
  const tail = views.slice(-Math.round(b.stoneEndSeconds / of.tickSeconds));
  const aside = tail.filter((v) => Math.abs(turnOf(lookOf(v).yawDeg - legYawDeg)) > b.idleHeadDeg);
  if (aside.length > 0) faults.push(`at the end his look is not back on the way: at tick ${aside[0].tick} it faces ${turnOf(lookOf(aside[0]).yawDeg - legYawDeg).toFixed(2)} degrees off the leg (heading ${legYawDeg.toFixed(2)})`);
  const tilted = tail.filter((v) => Math.abs(lookOf(v).pitchDeg + b.walkLookDownDeg) > b.idleHeadDeg);
  if (tilted.length > 0) faults.push(`at the end his look is not back on the way: at tick ${tilted[0].tick} it tilts ${lookOf(tilted[0]).pitchDeg.toFixed(2)} degrees, not ${-b.walkLookDownDeg}`);
  return faults;
}

/**
 * The heading of the flight, from the places the stone really flew through, against a heading in degrees. What is
 * allowed is explained and no more: the stone leaves with the hand's own speed, which the hands measure in the
 * body's frame over hands.build.stones.speedOverTicks ticks, so a body that still turns in those ticks turns the
 * flight by as much at the most; and the hand's places are held to performer.build.roundTo, two grains over the
 * hand's way in those ticks. Every step of the flight and the ring itself lie along the same heading.
 */
function headingFaults(of: World, views: readonly View[], t: { opened: number }, yawDeg: number, roundTo: number): string[] {
  const flies = views.filter((v) => v.is === 'flies' && v.at !== null);
  const ring = ringOf(views);
  if (flies.length < 2 || ring === null) return ['the stone does not fly into the water'];
  const over = handsBuild(of).stones.speedOverTicks;
  let turned = 0;
  for (let k = t.opened - over + 1; k <= t.opened; k++) turned += Math.abs(turnOf(views[k - 1].rigYawDeg - views[k - 2].rigYawDeg));
  const [was, now] = [views[t.opened - over - 1].at, views[t.opened - 1].at];
  if (was === null || now === null) return ['the stone is not in his hand over the ticks its speed is measured in'];
  const allowed = turned + (2 / roundTo / flatApart(was, now)) * DEG;
  const faults: string[] = [];
  const [a, z] = [flies[0].at as Vec3, flies[flies.length - 1].at as Vec3];
  const flown = headingOf(z[0] - a[0], z[2] - a[2]);
  if (!(Math.abs(turnOf(flown - yawDeg)) <= allowed)) faults.push(`the stone flew along ${flown.toFixed(4)} degrees, ${Math.abs(turnOf(flown - yawDeg)).toFixed(4)} off ${yawDeg}: over the ${allowed.toFixed(4)} his body's turn and the grain explain`);
  const bent = flies.slice(1).map((v, i) => headingOf((v.at as Vec3)[0] - (flies[i].at as Vec3)[0], (v.at as Vec3)[2] - (flies[i].at as Vec3)[2])).filter((h) => !(Math.abs(turnOf(h - yawDeg)) <= allowed));
  if (bent.length > 0) faults.push(`${bent.length} steps of the flight do not lie along ${yawDeg} degrees`);
  const toRing = headingOf(ring[0] - a[0], ring[2] - a[2]);
  if (!(Math.abs(turnOf(toRing - yawDeg)) <= allowed)) faults.push(`the ring lies ${toRing.toFixed(4)} degrees from where the stone left the hand, not along ${yawDeg}`);
  return faults;
}

/** His head's tilt against its limits: the config's (headMaxPitchDeg) at every tick, and lower by no more than the glance asked, between his eyes going to the stone and the hand opening. */
function tiltFaults(views: readonly View[], t: { eyes: number; opened: number }, mostDeg: number, lowerDeg: number, roundTo: number): string[] {
  const faults: string[] = [];
  for (const v of views) {
    const allowed = mostDeg + (v.tick > t.eyes && v.tick < t.opened ? lowerDeg : 0) + tiltGrainDeg(roundTo);
    if (Math.abs(lookOf(v).pitchDeg) > allowed) { faults.push(`at tick ${v.tick} his head tilts ${lookOf(v).pitchDeg.toFixed(2)} degrees, over ${allowed.toFixed(2)}`); break; }
  }
  return faults;
}

/** A broken copy of the views: the head's turn of some ticks (from, to, both counted in) put to another; all else as it was. */
function headPut(views: readonly View[], from: number, to: number, q: (v: View) => Quat): View[] {
  return views.map((v) => (v.tick >= from && v.tick <= to ? { ...v, q: q(v) } : v));
}
/** A head turned half round about the upright: he looks behind where he looked. */
const AWAY = (v: View): Quat => [v.q[2], v.q[3], -v.q[0], -v.q[1]];
/** A head that faces as it did, tilted no lower than a limit in degrees (the heading kept, no lean). */
function capped(v: View, limitDeg: number): Quat {
  const look = lookOf(v);
  if (look.pitchDeg >= -limitDeg) return v.q;
  const yaw = Math.atan2(-look.ahead[0], -look.ahead[2]);
  const [cy, sy, cp, sp] = [Math.cos(yaw / 2), Math.sin(yaw / 2), Math.cos(-limitDeg / DEG / 2), Math.sin(-limitDeg / DEG / 2)];
  return [cy * sp, sy * cp, -sy * sp, cy * cp];
}

/** Every detector of the look on one take: empty where the look is as the lead asked. */
function lookFaults(of: World, take: Performed, views: readonly View[]): Record<string, string[]> {
  const b = buildOf(of);
  const s = take.stone as NonNullable<Performed['stone']>;
  return {
    glance: glanceOf(of, views, s.ticks).faults,
    water: waterFaults(of, views, s.ticks, b),
    follow: followOf(of, views, b.idleHeadDeg).faults,
    watch: watchFaults(of, views, s.ticks, b.stoneWatchSeconds),
    back: returnFaults(of, views, s.ticks, legYawOf(of, s.unit), b),
    heading: headingFaults(of, views, s.ticks, b.stoneTossYawDeg, b.roundTo),
    tilt: tiltFaults(views, s.ticks, b.headMaxPitchDeg, s.lowerLookDeg, b.roundTo),
  };
}
const CLEAN = { glance: [], water: [], follow: [], watch: [], back: [], heading: [], tilt: [] };

describe('the look of the stone take, from the head\'s own turn in the stepped states', () => {
  let views: View[];

  beforeAll(() => {
    views = viewsOf(world, n.stoneTakePreset, seed, run.performer.inputs, told.stone);
  }, NO_CLOCK);

  it('reads the frame as the capture has it: the config\'s width, the height by the picture\'s shape', () => {
    const frame = frameOf(world);
    const formats = (world.sources.config as unknown as { formats: { captureFovDegrees: number; preview: { width: number; height: number } } }).formats;
    expect(Math.atan(frame.wide) * DEG * 2).toBeCloseTo(formats.captureFovDegrees, 9);
    expect(frame.wide / frame.high).toBeCloseTo(formats.preview.width / formats.preview.height, 12);
    expect(frame.high).toBeLessThan(frame.wide);
    // A point straight ahead of a level head is the middle; one at the edge of the width is 1; one behind him is outside.
    const level: View = { tick: 1, eye: [0, 0, 0], q: [0, 0, 0, 1], feet: [0, 0, 0], rigYawDeg: 0, is: 'lies', at: null, ring: null };
    expect(off(world, level, [0, 0, -1])).toBe(0);
    expect(off(world, level, [frame.wide, 0, -1])).toBeCloseTo(1, 12);
    expect(off(world, level, [0, -frame.high, -1])).toBeCloseTo(1, 12);
    expect(off(world, level, [0, 0, 1])).toBe(Infinity);
    expect(lookOf(level).ahead).toEqual([0, 0, -1]);
    expect(Math.abs(lookOf(level).yawDeg)).toBe(0);
    expect(lookOf(level).pitchDeg).toBe(0);
    // A head turned a quarter to his left faces the heading the rig's yaw counts as 90; tilted down by 30 it reads -30; turned half round it faces behind.
    const s = Math.SQRT1_2;
    expect(lookOf({ ...level, q: [0, s, 0, s] }).yawDeg).toBeCloseTo(headingOf(-1, 0), 9);
    expect(lookOf({ ...level, q: [-Math.sin(15 / DEG), 0, 0, Math.cos(15 / DEG)] }).pitchDeg).toBeCloseTo(-30, 9);
    expect(lookOf({ ...level, q: AWAY(level) }).ahead[2]).toBeCloseTo(1, 12);
    expect(lookOf({ ...level, q: capped({ ...level, q: [-Math.sin(15 / DEG), 0, 0, Math.cos(15 / DEG)] }, 20) }).pitchDeg).toBeCloseTo(-20, 9);
  });

  it('he sees the stone before his feet come to rest and keeps it whole in his frame, standing, bending and closing his hand on it', () => {
    const glance = glanceOf(world, views, told.ticks);
    expect(glance.faults).toEqual([]);
    expect(glance.from).toBeGreaterThan(told.ticks.eyes);
    expect(glance.from).toBeLessThan(glance.rest);
    expect(glance.rest).toBeLessThanOrEqual(told.ticks.stood);
    // At the first tick, with the way ahead in his eyes, the stone is not in his frame: the glance is a turn of his head, not where the take begins.
    expect(off(world, views[0], told.lay)).toBeGreaterThan(1);
    // The glance asks his look lower than his head tilts, by what the place and the frame give; with the config's limit alone the stone lay under his frame while he stood over it.
    expect(told.lowerLookDeg).toBeGreaterThan(0);
    const standing = views[told.ticks.freed - 1];
    const down = Math.atan2(standing.eye[1] - told.lay[1], flatApart(standing.eye, told.lay)) * DEG;
    expect(down - n.headMaxPitchDeg).toBeGreaterThan(Math.atan(frameOf(world).high) * DEG);
    expect(n.headMaxPitchDeg + told.lowerLookDeg).toBeLessThan(down);
    // It is taken back: the performer's own lower look is what it was, and his head keeps the config's limit outside the glance.
    expect(run.performer.lowerLookDeg).toBe(0);
    expect(tiltFaults(views, told.ticks, n.headMaxPitchDeg, told.lowerLookDeg, n.roundTo)).toEqual([]);
    expect(Math.min(...views.map((v) => lookOf(v).pitchDeg))).toBeLessThan(-n.headMaxPitchDeg - tiltGrainDeg(n.roundTo));
  });

  it('he turns to the open water before the hand opens: the place the ring will really be stands in the middle of his frame, and the stone at his side does not', () => {
    expect(waterFaults(world, views, told.ticks, n)).toEqual([]);
    // The carried stone is out of his frame at the tick the hand opens: his eyes are on the water, not on his hand.
    const opening = views[told.ticks.opened - 1];
    expect(off(world, opening, opening.at as Vec3)).toBeGreaterThan(1);
    expect(off(world, opening, ringOf(views) as Vec3)).toBeLessThanOrEqual(MIDDLE);
  });

  it('he follows the flight from where the stone really comes into his frame to the water, and watches the real ring for the whole watch', () => {
    const follow = followOf(world, views, n.idleHeadDeg);
    expect(follow.faults).toEqual([]);
    expect(follow.first).toBe(told.ticks.opened + 1);
    expect(follow.enters).toBeGreaterThanOrEqual(follow.first);
    expect(watchFaults(world, views, told.ticks, n.stoneWatchSeconds)).toEqual([]);
    // The ring in the state is the take's one ring, and the watch is whole before his eyes leave it.
    expect(ringOf(views)).toEqual(handsOf(run.performer.state).stones?.rings?.[0]?.at.slice(0, 3));
    expect(told.ticks.watched).toBeGreaterThanOrEqual(told.ticks.landed + Math.round(n.stoneWatchSeconds / world.tickSeconds));
  });

  it('after the watch his look eases back to the way, along the leg of the layout, with no snap, and he is back before the take ends; then he takes his thing again', () => {
    const legYawDeg = legYawOf(world, n.stoneTakePreset);
    expect(returnFaults(world, views, told.ticks, legYawDeg, n)).toEqual([]);
    // At the tick his eyes set off he still faces the ring, far from the way: the return is a turn, made after the watch.
    const before = lookOf(views[told.ticks.watched - 1]);
    expect(Math.abs(turnOf(before.yawDeg - legYawDeg))).toBeGreaterThan(n.headMaxYawDeg);
    expect(off(world, views[told.ticks.watched - 1], ringOf(views) as Vec3)).toBeLessThanOrEqual(MIDDLE);
    // The thing he carried is in his hand again after his eyes set off, and at the last tick.
    expect(told.ticks.carriedAgain as number).toBeGreaterThan(told.ticks.watched);
    expect(rows[rows.length - 1].mainHolds).toBe(told.carried);
  });

  it('the stone flies along the heading the config gives, read from the places it flew through', () => {
    expect(headingFaults(world, views, told.ticks, n.stoneTossYawDeg, n.roundTo)).toEqual([]);
    // The same flight against another heading is named, a tenth of a degree off already.
    expect(headingFaults(world, views, told.ticks, n.stoneTossYawDeg + 0.1, n.roundTo)[0]).toContain('the stone flew along');
    expect(headingFaults(world, views, told.ticks, n.stoneTossYawDeg - 0.1, n.roundTo)).toHaveLength(3);
  });

  it('the same holds for other seeds and for another heading over open water, each against its own real ring', () => {
    for (const other of [seed + 1, seed + 2]) {
      const next = perform(world, n.stoneTake, other);
      const seen = viewsOf(world, n.stoneTakePreset, other, next.performer.inputs, (next.stone as NonNullable<Performed['stone']>).stone);
      expect(lookFaults(world, next, seen), `seed ${other}`).toEqual(CLEAN);
    }
    const yawDeg = n.stoneTossYawDeg + 15;
    const turned = withBuild({ stoneTossYawDeg: yawDeg });
    const next = perform(turned, n.stoneTake);
    const seen = viewsOf(turned, n.stoneTakePreset, seed, next.performer.inputs, (next.stone as NonNullable<Performed['stone']>).stone);
    expect(lookFaults(turned, next, seen)).toEqual(CLEAN);
    // The ring of that take is another place, and its flight is named against the config's heading as it stands.
    expect(flatApart(ringOf(seen) as Vec3, ringOf(views) as Vec3)).toBeGreaterThan(0.2);
    expect(headingFaults(world, seen, (next.stone as NonNullable<Performed['stone']>).ticks, n.stoneTossYawDeg, n.roundTo)[0]).toContain('the stone flew along');
    expect(headingFaults(turned, views, told.ticks, yawDeg, n.roundTo)[0]).toContain('the stone flew along');
  }, NO_CLOCK);

  it('each detector of the look names a broken copy: a head turned away, a head kept to the config\'s tilt, a head that stays on the ring, a head that whips round', () => {
    const t = told.ticks;
    const legYawDeg = legYawOf(world, n.stoneTakePreset);
    expect(lookFaults(world, run, views)).toEqual(CLEAN);
    // His head turned away until his hand closes: the stone is never in his frame for the reach.
    expect(glanceOf(world, headPut(views, 1, t.closed, AWAY), t).faults).toEqual([`the stone is not whole inside his frame at the tick his hand closes on it (tick ${t.closed})`]);
    // His head turned away only while he walks: he sees the stone once his feet are at rest, and that is named.
    const rest = glanceOf(world, views, t).rest;
    const late = glanceOf(world, headPut(views, 1, rest, AWAY), t);
    expect(late.from).toBe(rest + 1);
    expect(late.faults).toEqual([`the stone is whole inside his frame from tick ${rest + 1}: not before his feet come to rest (tick ${rest})`]);
    // His head turned away from the tick after his hand closes: the stone leaves his frame at the contact, and that is named.
    expect(glanceOf(world, headPut(views, t.closed + 1, t.closed + 1, AWAY), t).faults).toEqual([`the stone leaves his frame as his hand closes on it (tick ${t.closed + 1})`]);
    // His head kept to the config's tilt through the glance (the take as it was before): the stone is under his frame while he stands over it.
    const kept = headPut(views, 1, views.length, (v) => capped(v, n.headMaxPitchDeg));
    expect(tiltFaults(kept, t, n.headMaxPitchDeg, 0, n.roundTo)).toEqual([]);
    const under = glanceOf(world, kept, t);
    expect(under.from).toBeGreaterThan(t.freed);
    expect(under.faults).toHaveLength(1);
    expect(off(world, kept[t.freed - 1], told.lay)).toBeGreaterThan(1);
    // His head turned away while he faces the water and swings: the glance before it is still whole.
    const facing = Math.round((n.stoneFacedSeconds + n.stoneBackSeconds + n.stoneSwingSeconds) / world.tickSeconds);
    const unfaced = headPut(views, t.opened - facing, t.opened, AWAY);
    expect(waterFaults(world, unfaced, t, n)).toHaveLength(1);
    expect(waterFaults(world, unfaced, t, n)[0]).toContain(`before the hand opens the place of the ring is out of the middle half of his frame at ${facing + 1} of ${facing + 1} ticks, first at tick ${t.opened - facing} (`);
    expect(glanceOf(world, unfaced, t).faults).toEqual([]);
    // His head turned away while the stone flies.
    const unfollowed = headPut(views, t.opened + 1, t.landed - 1, AWAY);
    expect(followOf(world, unfollowed, n.idleHeadDeg).faults[0]).toBe('the flying stone never comes into his frame');
    expect(waterFaults(world, unfollowed, t, n)).toEqual([]);
    // His head turned away through the first half of the flight alone: the stone comes into his frame too late.
    const flying = t.landed - 1 - t.opened;
    const slow = followOf(world, headPut(views, t.opened + 1, t.opened + Math.ceil(flying / 2), AWAY), n.idleHeadDeg);
    expect(slow.faults[0]).toContain('after the first quarter of its flight');
    expect(slow.faults[1]).toContain('the place of the ring is out of his frame');
    // His head held through the flight as it was when the hand opened: the stone still crosses his frame (he faces where it goes), and the stare is named, alone.
    const stared = followOf(world, headPut(views, t.opened + 1, t.landed - 1, () => views[t.opened - 1].q), n.idleHeadDeg);
    expect(stared.faults).toHaveLength(1);
    expect(stared.faults[0]).toContain('his head does not turn after the flying stone');
    // His head turned away for the last ticks of the watch: the flight before it is still followed.
    const unwatched = headPut(views, t.watched - 3, t.watched - 1, AWAY);
    expect(watchFaults(world, unwatched, t, n.stoneWatchSeconds)[0]).toContain('in the watch the ring is out of the middle half of his frame at 3 of');
    expect(followOf(world, unwatched, n.idleHeadDeg).faults).toEqual([]);
    // His head held as it was at the end of the watch (the take as it was before: his eyes never came back to the way).
    const stays = returnFaults(world, headPut(views, t.watched, views.length, () => views[t.watched - 1].q), t, legYawDeg, n);
    expect(stays).toHaveLength(2);
    expect(stays[0]).toContain('his look is not back on the way');
    expect(stays[0]).toContain('degrees off the leg');
    expect(stays[1]).toContain('tilts');
    // His head put at once to where it ends: back on the way, and named for the snap alone.
    const whipped = returnFaults(world, headPut(views, t.watched + 1, views.length, () => views[views.length - 1].q), t, legYawDeg, n);
    expect(whipped).toHaveLength(1);
    expect(whipped[0]).toContain('degrees a second');
    // The way back judged against the leg's heading the other way round: named.
    expect(returnFaults(world, views, t, legYawDeg + 180, n)[0]).toContain('degrees off the leg');
    // The glance's own tilt, read against the config's limit alone, is named: the lower look is real, and it is the glance's.
    expect(tiltFaults(views, t, n.headMaxPitchDeg, 0, n.roundTo)[0]).toContain('his head tilts');
    // And the views are of the inputs: the same inputs with his head turned round on his body in the watch give other views, and the watch is named.
    const turnedRound = viewsOf(world, n.stoneTakePreset, seed, run.performer.inputs.map((x, i) => (i + 1 >= t.watched - 3 && i + 1 < t.watched ? { ...x, head: { p: x.head.p, q: [x.head.q[2], x.head.q[3], -x.head.q[0], -x.head.q[1]] as Quat } } : x)), told.stone);
    expect(watchFaults(world, turnedRound, t, n.stoneWatchSeconds)[0]).toContain('in the watch the ring is out of the middle half of his frame at 3 of');
  }, NO_CLOCK);
});
