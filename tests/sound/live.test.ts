// The live voice (src/sound/live.ts) against a made-up sound output that only writes down what is asked of it. By
// the lead's ruling of Dec 14, 2026, 3:57 PM MT, point 6, stage one: "for a scripted run of ticks, what is asked is
// what the sums give, tick for tick; a loop that is started is ended; nothing is left sounding after the last tick."
//
// Two scripted runs: one of made-up ticks (beds that cross over, cues, a set-back, a room that changes), and one of
// the walk itself, the short take of the landing, stepped here tick by tick by the walk's own stepState with what
// the page would be handed after each tick (src/sound/of-walk.ts). Nothing is drawn and no sound is made.
// The whole take is held the same way in ../apart-sound/live-whole.test.ts, which is slow.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { Stream } from '../../src/core/random.ts';
import { names, worldOf } from '../../src/perform/perform-node.ts';
import { perform } from '../../src/perform/take.ts';
import type { TickEvent, TickInputs, Vec3 } from '../../src/walk/contract.ts';
import { makeState, stepState } from '../../src/walk/state.ts';
import { BEDS } from '../../src/sound/beds.ts';
import { roomFaces, type RoomFaceRows } from '../../src/sound/faces.ts';
import { LiveVoice } from '../../src/sound/live.ts';
import { soundNumbers } from '../../src/sound/numbers.ts';
import { voiceTickOf, voiceWorldOf } from '../../src/sound/of-walk.ts';
import { voiceAfter, voiceStart, type Ask, type CueRow, type RoomAsk, type VoiceKept, type VoiceTick, type VoiceWorld } from '../../src/sound/voice.ts';
import { HighestSum, Written, heldTo } from './live-output.ts';
import { CAUSE_NOT_KNOWN, CAUSE_NOT_WHOLE, CAUSE_UNDER_NOUGHT, OVER_THE_BOUND, madeOnes, ofTheTwo } from './two-faults.ts';

const ROOT = resolve(import.meta.dirname, '..', '..');
const STREAM = 'sound/voice';

describe('the made-up output itself', () => {
  const ask: Ask = { id: 'a', cue: 'S01', take: 0, loop: false, offsetSeconds: 0, rate: 1, levelDb: 0, gainLeft: 1, gainRight: 1, place: null, muffleHz: null };

  it('writes down what is asked and refuses what no layer may ask: a start twice, a set or an end of what does not sound', () => {
    const out = new Written();
    out.start('a', ask);
    expect(() => out.start('a', ask)).toThrow(/twice/);
    expect(() => out.set('b', ask)).toThrow(/does not sound/);
    expect(() => out.end('b')).toThrow(/does not sound/);
    out.set('a', { ...ask, levelDb: -3 });
    out.end('a');
    expect(out.calls.map((c) => c.what)).toEqual(['start', 'set', 'end']);
    expect(out.sounding.size).toBe(0);
  });
});

describe('a scripted run of made-up ticks', () => {
  const numbers = soundNumbers(JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')));
  const TICK = 1 / 60;
  const cues = new Map<string, CueRow>([
    ...BEDS.map((b): [string, CueRow] => [b.id, { id: b.id, loop: true, seconds: [30] }]),
    ['S01', { id: 'S01', loop: false, seconds: [0.2, 0.3] }],
    ...Object.values(numbers.setBackCues.causes).map((id): [string, CueRow] => [id, { id, loop: false, seconds: [0.4] }]),
    [numbers.setBackCues.returnCue, { id: numbers.setBackCues.returnCue, loop: false, seconds: [0.3] }],
  ]);
  const world: VoiceWorld = { tickSeconds: TICK, numbers, beds: BEDS, cues, faces: new Map(), floorYM: new Map(), placed: new Map(), runsAt: new Map(), life: [] };
  const cue = (id: string, p: Vec3): TickEvent => ({ kind: 'cue', cue: id, from: 'test', p });
  const setBack: TickEvent = { kind: 'setBack', id: 'o', cause: 0, point: [0, 0, 0], by: 'test', flashSeconds: 4 * TICK, flashTicks: 4 };
  // The landing, then on into the boardwalk (a cross-over), a cue every seventh tick, one set-back, the head turning.
  const ticks: VoiceTick[] = Array.from({ length: 240 }, (_, i): VoiceTick => {
    const t = i + 1;
    const turn = (t / 240) * Math.PI;
    const events: TickEvent[] = [...(t % 7 === 0 ? [cue('S01', [2, 1, -3])] : []), ...(t === 100 ? [setBack] : [])];
    return {
      tick: t, head: { p: [0, 1.6, -t / 60], q: [0, Math.sin(turn / 2), 0, Math.cos(turn / 2)] }, feet: [0, 0, -t / 60],
      stands: t < 60 ? { at: 'landing.dock', unit: 'landing' } : { at: 'boardwalk.curtain', unit: 'boardwalk' },
      headUnder: false, waterYM: null, flashTicks: t >= 100 && t < 104 ? 104 - t : 0, events, places: { A06: [3, -1, 5] }, lantern: [0.2, 1.2, -t / 60], levelYM: null,
    };
  });

  it('what is asked is what the sums give, tick for tick', () => {
    const out = new Written();
    const voice = new LiveVoice(world, new Stream(7, STREAM), out);
    const sums = new Stream(7, STREAM);
    let kept: VoiceKept = voiceStart();
    for (const tick of ticks) {
      const voiced = voice.after(tick);
      const due = voiceAfter(world, kept, tick, sums);
      kept = due.kept;
      expect(voiced).toEqual(due);
      heldTo(out, due.asks, due.room, `tick ${tick.tick}`);
      expect(voice.names()).toEqual(due.asks.map((a) => a.id));
    }
    voice.end();
    expect(out.sounding.size).toBe(0);
    expect(out.roomNow).toBeNull();
  });

  it('a loop that is started is ended; so is every sound; and nothing is left sounding after the last tick', () => {
    const out = new Written();
    const voice = new LiveVoice(world, new Stream(7, STREAM), out);
    for (const tick of ticks) voice.after(tick);
    const loops = out.calls.filter((c) => c.what === 'start' && c.ask!.loop).map((c) => c.id!);
    expect(loops.length).toBeGreaterThan(0);
    expect(out.sounding.size).toBeGreaterThan(0);
    voice.end();
    const started = out.calls.filter((c) => c.what === 'start').map((c) => c.id!);
    const ended = out.calls.filter((c) => c.what === 'end').map((c) => c.id!);
    expect([...ended].sort()).toEqual([...started].sort());
    expect(new Set(started).size).toBe(started.length);
    for (const id of loops) expect(ended, id).toContain(id);
    expect(out.sounding.size).toBe(0);
    // Shots, the two cues of the set-back, and beds that went out in the cross-over: all were there.
    expect(started.some((id) => id.startsWith('cue/'))).toBe(true);
    expect(started).toContain('set-back/100');
    expect(started).toContain('return/104');
    expect(ended.indexOf('bed/A06')).toBeLessThan(ended.length - loops.length + 1);
  });

  it('a sound that goes on is set only where something of it has moved, and never for where it stands in its file', () => {
    const out = new Written();
    const voice = new LiveVoice(world, new Stream(7, STREAM), out);
    const still: VoiceTick = { ...ticks[0], lantern: null, places: {} };
    voice.after({ ...still, tick: 1 });
    const first = out.calls.length;
    voice.after({ ...still, tick: 2 });
    voice.after({ ...still, tick: 3 });
    // The beds everywhere in the area go on as they were: their place in the file has moved, and nothing is asked.
    expect(out.calls.length).toBe(first);
    voice.after({ ...still, tick: 4, head: { p: [0, 1.6, 0], q: [0, 1, 0, 0] }, places: { A06: [3, -1, 5] } });
    expect(out.calls.slice(first).map((c) => `${c.what} ${c.id}`)).toEqual(['start bed/A06']);
    voice.after({ ...still, tick: 5, head: { p: [0, 1.6, 0], q: [0, 0, 0, 1] }, places: { A06: [3, -1, 5] } });
    expect(out.calls.slice(first + 1).map((c) => `${c.what} ${c.id}`)).toEqual(['set bed/A06']);
  });

  it('the room is told when it changes and not otherwise; the end takes it away', () => {
    const box = { min: [0, 0, 0] as Vec3, max: [10, 4, 6] as Vec3 };
    const floorOf = (unit: string, kind: string): RoomFaceRows => roomFaces([{ unit, box }], [{ area: 'a', name: 'floor', kind, box: { min: [0, -1, 0], max: [10, 0, 6] } }], () => null).rooms[0];
    const roomy: VoiceWorld = { ...world, faces: new Map([['landing', floorOf('landing', 'water')], ['boardwalk', floorOf('boardwalk', 'floor')]]) };
    const out = new Written();
    const voice = new LiveVoice(roomy, new Stream(7, STREAM), out);
    for (const tick of ticks.slice(0, 80)) voice.after(tick);
    const told = () => out.calls.filter((c) => c.what === 'room').map((c) => (c.room ? `${c.room.unit} ${c.room.floor}` : 'none'));
    expect(told()).toEqual(['landing water', 'boardwalk stone']);
    expect(out.calls.findIndex((c) => c.what === 'room')).toBeLessThan(out.calls.findIndex((c) => c.what === 'start'));
    voice.end();
    expect(told()).toEqual(['landing water', 'boardwalk stone', 'none']);
    expect(out.calls[out.calls.length - 1].what).toBe('room');
  });

  it('after its end the voice sounds no more: a tick is refused, and a second end asks nothing', () => {
    const out = new Written();
    const voice = new LiveVoice(world, new Stream(7, STREAM), out);
    voice.after(ticks[0]);
    voice.end();
    const calls = out.calls.length;
    voice.end();
    expect(out.calls.length).toBe(calls);
    expect(() => voice.after(ticks[1])).toThrow(/ended/);
  });

  it('the same seed asks the same of the output, call for call', () => {
    const asked = (seed: number) => {
      const out = new Written();
      const voice = new LiveVoice(world, new Stream(seed, STREAM), out);
      for (const tick of ticks) voice.after(tick);
      voice.end();
      return JSON.stringify(out.calls);
    };
    expect(asked(7)).toBe(asked(7));
    expect(asked(8)).not.toBe(asked(7));
  });
});

describe('a scripted run of the walk: the short take of the landing', () => {
  const world = worldOf(ROOT);
  const voiceWorld = voiceWorldOf(world);
  const played = perform(world, names(ROOT).first);
  const inputs = (played.list.steps[0] as { inputs: TickInputs[] }).inputs;
  const seed = played.list.seed ?? world.sources.config.seed;

  it('what is asked is what the sums give, tick for tick; every sound started is ended; nothing is left sounding', () => {
    const out = new Written();
    const voice = new LiveVoice(voiceWorld, new Stream(seed, STREAM), out);
    const sums = new Stream(seed, STREAM);
    let kept: VoiceKept = voiceStart();
    let state = makeState(world, seed, played.list.preset);
    const faults = new Map<string, number>();
    let rooms: (RoomAsk | null)[] = [];
    expect(inputs.length).toBeGreaterThan(0);
    for (const input of inputs) {
      const stepped = stepState(world, state, input);
      state = stepped.state;
      const tick = voiceTickOf(world, state, stepped.events);
      const voiced = voice.after(tick);
      const due = voiceAfter(voiceWorld, kept, tick, sums);
      kept = due.kept;
      expect(voiced).toEqual(due);
      heldTo(out, due.asks, due.room, `tick ${tick.tick}`);
      for (const f of due.faults) { const kind = f.replace(/tick \d+/, 'tick N'); faults.set(kind, (faults.get(kind) ?? 0) + 1); }
      if (rooms.length === 0 || rooms[rooms.length - 1]?.unit !== due.room?.unit) rooms = [...rooms, due.room];
    }
    // At the landing: the beds of the outside, the boat's at the boat, the lantern's two at the lantern.
    for (const id of ['A01', 'A02', 'A03', 'A06', 'A07', 'A08']) expect([...out.sounding.keys()], id).toContain(`bed/${id}`);
    expect(out.sounding.get('bed/A01')!.place).toBeNull();
    expect(out.sounding.get('bed/A06')!.place).not.toBeNull();
    expect(out.roomNow?.unit).toBe('landing');
    voice.end();
    const started = out.calls.filter((c) => c.what === 'start').map((c) => c.id!);
    const ended = out.calls.filter((c) => c.what === 'end').map((c) => c.id!);
    expect([...ended].sort()).toEqual([...started].sort());
    expect(out.sounding.size).toBe(0);
    expect(out.roomNow).toBeNull();
    console.log([`THE LIVE VOICE, the short take of the landing: ${inputs.length} ticks; asked: start ${started.length}, set ${out.calls.filter((c) => c.what === 'set').length}, end ${ended.length}, room ${out.calls.filter((c) => c.what === 'room').length}; the most at once ${out.most}`,
      ...[...faults].map(([kind, ticks]) => `  left out, ${ticks} ticks: ${kind}`)].join('\n'));
  });

  // The lead's ruling SB-12 of Dec 14, 2026, row 6: "through each kept take, the highest sum at one tick of the gains as heard of all sounds asked at once, every source taken at full scale, in decibels against full scale, with its tick and unit."
  it('the highest sum at one tick of the gains of all sounds asked at once is measured and printed through the short take of the landing; it is held by no bound', () => {
    const sums = new Stream(seed, STREAM);
    const highest = new HighestSum();
    let kept: VoiceKept = voiceStart();
    let state = makeState(world, seed, played.list.preset);
    for (const input of inputs) {
      const stepped = stepState(world, state, input);
      state = stepped.state;
      const tick = voiceTickOf(world, state, stepped.events);
      const due = voiceAfter(voiceWorld, kept, tick, sums);
      kept = due.kept;
      highest.add(tick.tick, tick.stands.unit, due.asks);
    }
    expect(highest.ticks).toBe(inputs.length);
    expect(highest.highest).not.toBeNull();
    expect(highest.highest!.sum).toBeGreaterThan(0);
    expect(Number.isFinite(highest.highest!.sum)).toBe(true);
    expect(highest.highest!.tick).toBeGreaterThanOrEqual(1);
    expect(highest.highest!.tick).toBeLessThanOrEqual(inputs.length);
    console.log(highest.row('the short take of the landing'));
  });

  // The lead's ruling of Dec 14, 2026, 4:34 PM MT, point 6: "what gave way is counted in what the voice hands back, with a test that holds the count at 0 for the kept takes."
  it('nothing gives way through the short take of the landing: the count of what gave way is 0, and no more sounds are asked at once than the config allows', () => {
    const sums = new Stream(seed, STREAM);
    let kept: VoiceKept = voiceStart();
    let state = makeState(world, seed, played.list.preset);
    let gaveWay = 0;
    let most = 0;
    for (const input of inputs) {
      const stepped = stepState(world, state, input);
      state = stepped.state;
      const due = voiceAfter(voiceWorld, kept, voiceTickOf(world, state, stepped.events), sums);
      kept = due.kept;
      gaveWay += due.gaveWay.length;
      most = Math.max(most, due.asks.length);
    }
    expect(gaveWay).toBe(0);
    expect(most).toBeGreaterThan(0);
    expect(most).toBeLessThanOrEqual(voiceWorld.numbers.voices.atOnce);
  });

  // The lead's ruling SB-39 of Dec 14, 2026, point 3 (the reader's small rows (f) and (g)): "through the two kept takes no tick names either fault."
  it('no tick of the short take of the landing names more sounds that may not give way than the config allows at once, and none names a set-back with a cause the config does not have; on made rows the voice names each, in the words held here', () => {
    const sums = new Stream(seed, STREAM);
    let kept: VoiceKept = voiceStart();
    let state = makeState(world, seed, played.list.preset);
    const named: string[] = [];
    let first: VoiceTick | null = null;
    let ticks = 0;
    for (const input of inputs) {
      const stepped = stepState(world, state, input);
      state = stepped.state;
      const tick = voiceTickOf(world, state, stepped.events);
      first ??= tick;
      const due = voiceAfter(voiceWorld, kept, tick, sums);
      kept = due.kept;
      ticks += 1;
      named.push(...due.faults.filter(ofTheTwo));
    }
    expect(ticks).toBe(inputs.length);
    expect(ticks).toBeGreaterThan(0);
    expect(named).toEqual([]);
    // The check is not blind: asked on made rows, the voice names each of the two, once, in the words held.
    const made = madeOnes(voiceWorld, first!, () => new Stream(seed, STREAM));
    expect(made.overTheBound.filter((f) => OVER_THE_BOUND.test(f))).toHaveLength(1);
    expect(made.causeNotKnown.filter((f) => CAUSE_NOT_KNOWN.test(f))).toHaveLength(1);
    expect(made.overTheBound.filter((f) => CAUSE_NOT_KNOWN.test(f))).toEqual([]);
    expect(made.causeNotKnown.filter((f) => OVER_THE_BOUND.test(f))).toEqual([]);
    // The voice prints whatever cause it was handed (src/sound/voice.ts), so the pattern takes a cause under 0 and a
    // cause that is not whole as well (the lead's ruling SB-42 of Dec 14, 2026, point 3 (b)): the voice names each
    // once, in its own words with the cause as handed, and the check of the two takes catches each.
    expect(made.causeUnderNought).toEqual([`the set-back of tick ${first!.tick} has the cause ${CAUSE_UNDER_NOUGHT}, which the config does not have`]);
    expect(made.causeNotWhole).toEqual([`the set-back of tick ${first!.tick} has the cause ${CAUSE_NOT_WHOLE}, which the config does not have`]);
    expect(made.causeUnderNought.filter(ofTheTwo)).toHaveLength(1);
    expect(made.causeNotWhole.filter(ofTheTwo)).toHaveLength(1);
    expect(made.causeUnderNought.filter((f) => CAUSE_NOT_KNOWN.test(f))).toHaveLength(1);
    expect(made.causeNotWhole.filter((f) => CAUSE_NOT_KNOWN.test(f))).toHaveLength(1);
    // No other row of the voice is taken for it: the pattern still asks the whole wording, first word to last.
    expect(CAUSE_NOT_KNOWN.test(`${made.causeNotWhole[0]} `)).toBe(false);
    expect(CAUSE_NOT_KNOWN.test(`x${made.causeUnderNought[0]}`)).toBe(false);
    expect(OVER_THE_BOUND.test(made.causeUnderNought[0]!)).toBe(false);
  });
});
