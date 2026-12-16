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
