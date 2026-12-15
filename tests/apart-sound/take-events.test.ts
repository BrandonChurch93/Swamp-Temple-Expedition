// The cue events of the first whole take, as the sound reads them (src/sound/events.ts). The take is played here in
// node, once, by the performer; nothing is drawn and no sound is made. What is held:
//   every cue event of the take has a place of three numbers and a head at its tick, so none is a fault;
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
import { countsOf, headKeeper, soundEvents, textOf, type SoundEvents } from '../../src/sound/events.ts';

const ROOT = resolve(import.meta.dirname, '..', '..');
const NO_CLOCK = 0;
const world = worldOf(ROOT);
let run: Performed;
let got: SoundEvents;
let kept = 0;

beforeAll(() => {
  const keeper = headKeeper();
  run = perform(world, names(ROOT).wholeTake, undefined, keeper.watch);
  kept = keeper.kept();
  got = soundEvents(run.played.events, { tickSeconds: world.tickSeconds }, keeper.headAt);
}, NO_CLOCK);

describe('the cue events of the first whole take', () => {
  it('each has a place of three numbers and a head at its tick: the sound takes every one up', () => {
    const cues = run.played.events.filter((e) => e.kind === 'cue');
    expect(cues.length).toBeGreaterThan(0);
    expect(kept).toBe(run.played.ticks);
    expect(got.faults).toEqual([]);
    expect(got.cues).toBe(cues.length);
    expect(got.events.length).toBe(cues.length);
    for (const e of got.events) {
      expect(e.p.every(Number.isFinite), `${e.cue} from ${e.from} at tick ${e.tick}`).toBe(true);
      expect(e.head.p.every(Number.isFinite)).toBe(true);
      expect(e.seconds).toBe(e.tick * world.tickSeconds);
    }
    const counts = countsOf(got.events);
    console.log(`the first whole take: ${run.played.ticks} ticks, ${run.played.seconds.toFixed(1)} s; ${got.events.length} cue events of ${Object.keys(counts.byCue).length} cues from ${Object.keys(counts.bySender).length} senders; ${textOf(got).length} bytes as text`);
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
