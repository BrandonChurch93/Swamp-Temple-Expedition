// The cue events of the first whole take, as the sound reads them (src/sound/events.ts). The take is played here in
// node, once, by the performer; nothing is drawn and no sound is made. What is held:
//   every cue event of the take has a place of three numbers and a head at its tick, so none is a fault; the one
//   way past that is the ruled list of the cues that are heard all round (config/showcase.json, mix.heardAllRound;
//   the lead's ruling SB-21 of Dec 14, 2026, point 3: "The cue E11, Shudder, is a sound of the whole building: it
//   has no place and is heard all round."): a cue event of a cue on that list may come without a place, and every
//   other cue event without one stays a fault. The list forgives a missing place and nothing else;
//   every cue it names is a row of the sound list (sound/cues.json);
//   no row of the table that is a message names a cue, and no cue event is sent by a message's row: the walk's
//   messages are words on a surface (kit/12-SOUND.md: no voice in the world), and sound sets no message off.
// The count of the cue events is printed, not pinned: the escape's cues are another builder's, and may change.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { names, worldOf } from '../../src/perform/perform-node.ts';
import { perform, type Performed } from '../../src/perform/take.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { buildWalkTable } from '../../src/walk/table.ts';
import { countsOf, headKeeper, soundEvents, textOf, type HeadAt, type LoggedEvent, type SoundEvents, type SoundFault } from '../../src/sound/events.ts';

const ROOT = resolve(import.meta.dirname, '..', '..');
const NO_CLOCK = 0;
const world = worldOf(ROOT);
let run: Performed;
let got: SoundEvents;
let kept = 0;

/** The ruled list of the cues that are heard all round, as the config holds it. It grows only by a ruling of the lead. */
const ALL_ROUND = (JSON.parse(readFileSync(resolve(ROOT, 'config', 'showcase.json'), 'utf8')) as { mix: { heardAllRound: string[] } }).mix.heardAllRound;
/** The reason src/sound/events.ts gives a cue event that has no place, word for word; the made rows below hold it. */
const NO_PLACE = 'it has no place';
/** The faults set apart: those the ruled list lets pass (a cue of the list, and no place its one fault), and the rest, which stay faults. */
function setApart(faults: readonly SoundFault[], list: readonly string[]): { allRound: SoundFault[]; faults: SoundFault[] } {
  const passes = (f: SoundFault): boolean => f.why === NO_PLACE && list.includes(f.cue);
  return { allRound: faults.filter(passes), faults: faults.filter((f) => !passes(f)) };
}

beforeAll(() => {
  const keeper = headKeeper();
  run = perform(world, names(ROOT).wholeTake, undefined, keeper.watch);
  kept = keeper.kept();
  got = soundEvents(run.played.events, { tickSeconds: world.tickSeconds }, keeper.headAt);
}, NO_CLOCK);

describe('the cue events of the first whole take', () => {
  it('each has a place of three numbers and a head at its tick, or is a cue of the ruled list of the cues heard all round and has no place: the sound takes every one up', () => {
    const cues = run.played.events.filter((e) => e.kind === 'cue');
    expect(cues.length).toBeGreaterThan(0);
    expect(kept).toBe(run.played.ticks);
    const apart = setApart(got.faults, ALL_ROUND);
    expect(apart.faults).toEqual([]);
    expect(got.cues).toBe(cues.length);
    expect(got.events.length + apart.allRound.length).toBe(cues.length);
    // A cue heard all round has a head at its tick as every other has: the keeper holds every tick of the take (above).
    for (const f of apart.allRound) expect(Number.isInteger(f.tick) && (f.tick as number) < run.played.ticks, `${f.cue} from ${f.from} at tick ${String(f.tick)}`).toBe(true);
    for (const e of got.events) {
      expect(e.p.every(Number.isFinite), `${e.cue} from ${e.from} at tick ${e.tick}`).toBe(true);
      expect(e.head.p.every(Number.isFinite)).toBe(true);
      expect(e.seconds).toBe(e.tick * world.tickSeconds);
    }
    const counts = countsOf(got.events);
    console.log(`the first whole take: ${run.played.ticks} ticks, ${run.played.seconds.toFixed(1)} s; ${got.events.length} cue events of ${Object.keys(counts.byCue).length} cues from ${Object.keys(counts.bySender).length} senders; ${textOf(got).length} bytes as text; ${apart.allRound.length} cue events more without a place, of the ruled list of the cues heard all round (${ALL_ROUND.join(', ')})`);
  });

  // The lead's ruling SB-21 of Dec 14, 2026, point 3: "Your guard in tests/apart-sound/take-events.test.ts lets a cue of that list pass without a place and stays red for every other cue without one; one made row shows it red for a cue that is not on the list."
  it('made rows: a cue without a place passes only where the ruled list names it, and the list forgives nothing but the missing place', () => {
    const list = JSON.parse(readFileSync(resolve(ROOT, 'sound', 'cues.json'), 'utf8')) as { cues: { id: string }[] };
    expect(ALL_ROUND.length).toBeGreaterThan(0);
    const listed = ALL_ROUND[0];
    const other = list.cues.map((c) => c.id).find((id) => !ALL_ROUND.includes(id)) as string;
    expect(typeof other).toBe('string');
    const head: HeadAt = () => ({ p: [0, 1.6, 0], q: [0, 0, 0, 1] });
    const made = (cue: string, p?: unknown): LoggedEvent => ({ kind: 'cue', cue, from: 'a made row', tick: 7, ...(p === undefined ? {} : { p }) }) as LoggedEvent;
    const read = (rows: LoggedEvent[], by: readonly string[] = ALL_ROUND): { allRound: SoundFault[]; faults: SoundFault[] } => setApart(soundEvents(rows, { tickSeconds: world.tickSeconds }, head).faults, by);
    const fault = (cue: string, why: string): SoundFault => ({ index: 0, tick: 7, cue, from: 'a made row', why });
    // A cue of the list without a place: it passes, and is counted as heard all round.
    expect(read([made(listed)])).toEqual({ allRound: [fault(listed, NO_PLACE)], faults: [] });
    // RED: a cue that is not on the list, without a place, stays a fault, and the check above would read red.
    expect(read([made(other)])).toEqual({ allRound: [], faults: [fault(other, NO_PLACE)] });
    // The list forgives the missing place alone: a cue of the list with a place that is not three numbers stays a fault.
    expect(read([made(listed, [0, 1])])).toEqual({ allRound: [], faults: [fault(listed, 'its place is not three numbers')] });
    // With a place, a cue of the list is taken up as every other: no fault, and none set apart.
    expect(read([made(listed, [0, 1, 2])])).toEqual({ allRound: [], faults: [] });
    // The pass is the list's and nothing else's: with an empty list the same row is a fault.
    expect(read([made(listed)], [])).toEqual({ allRound: [], faults: [fault(listed, NO_PLACE)] });
  });

  it('each names a row of the sound list', () => {
    const list = JSON.parse(readFileSync(resolve(ROOT, 'sound', 'cues.json'), 'utf8')) as { cues: { id: string }[] };
    const ids = new Set(list.cues.map((c) => c.id));
    for (const cue of Object.keys(countsOf(got.events).byCue)) expect(ids.has(cue), cue).toBe(true);
    // The control: a cue that is no row is seen.
    expect(ids.has('Z99')).toBe(false);
  });

  it('no message row of the table names a cue, and no cue event is sent by a message row', () => {
    const table = buildWalkTable(readWalkSources(ROOT)) as unknown as { areas: { messages: { id: string; cues?: string[] }[] }[] };
    const messages = table.areas.flatMap((a) => a.messages);
    expect(messages.length).toBeGreaterThan(0);
    for (const m of messages) expect(m.cues ?? [], m.id).toEqual([]);
    const ids = new Set(messages.map((m) => m.id));
    const senders = Object.keys(countsOf(got.events).bySender);
    for (const from of senders) expect(ids.has(from), from).toBe(false);
    // The control: a sender that is a message row is seen.
    expect(ids.has(messages[0].id)).toBe(true);
  });
});
