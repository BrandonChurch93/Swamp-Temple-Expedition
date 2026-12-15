// The film's mix of the world's sound (pipeline/sound/mix.mjs with ./lib/mix-core.mjs): behind the voice of the live
// page, and as the command is started. By the lead's rulings SB-23 of Dec 14, 2026 (points 8 and 9) and SB-26 of the
// same day (points 3 to 7). Tones and steady levels made here by sums; no kept sound is read, no file under
// audio/private, no address, no paid call. What is held:
//   WAY TWO, the lead's two cases: "the same take gives the same soundtrack twice, byte for byte; and what the mix
//   lays equals what the voice's sums give for the take, with no number of the voice copied into the mix." The second
//   is held on a scripted run of made-up ticks and on the first take of the walk, played here in node: one voice
//   tells two outputs the same things, the mix's and one that only writes them down (./live-output.ts), and what is
//   laid is summed anew from the rows written, sample by sample. Then the voice is given other numbers, and the mix
//   follows them: it holds none of its own;
//   a cue heard all round (SB-23, point 8) is laid alike in both ears, by the voice's own sum; a cue with no place
//   that is not on the list stops the tick with its row;
//   the command, started by node and its path: the stem and its record, the rate of the pack index, the file's kind,
//   the program loudness and the peak's bound of the config, held also against the machine's own ffmpeg; its three
//   ends; that it opens no address, and that on packs that are wave files all it asks to start is git, three times,
//   which the trap does not let start.
//   and a pack that is no wave file, refused by the decoder in each of its two places.
// One end is NOT reached by running the command: no take of this tree holds a cue event without a place (measured
// Dec 14, 2026: the first take 9 cue events, the whole take 519, none without one), so the end for a cue with no
// place is held on made rows, through the function the command itself calls (./mix-core.test.mjs, layTick, endOf).
// The whole take is not played here. How anything sounds is not held here: nobody has listened.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { Stream } from '../../src/core/random.ts';
import { names, worldOf } from '../../src/perform/perform-node.ts';
import { perform } from '../../src/perform/take.ts';
import { BEDS } from '../../src/sound/beds.ts';
import { LiveVoice } from '../../src/sound/live.ts';
import { soundNumbers } from '../../src/sound/numbers.ts';
import { voiceTickOf, voiceWorldOf } from '../../src/sound/of-walk.ts';
import { VOICE_STREAM } from '../../src/sound/page-voice.ts';
import { ringOf } from '../../src/sound/ring.ts';
import { ANY_OTHER_FAULT, ENDS, FILE_KIND, LaidSound, NoPlace, layTick, loudnessOf, sampleOfTick, soundOfWav, truePeakOf } from '../../pipeline/sound/lib/mix-core.mjs';
import { wavBytes } from '../../pipeline/sound/lib/wav.mjs';
import { fileDir } from './helpers.mjs';
import { Written } from './live-output.ts';

const ROOT = resolve(import.meta.dirname, '..', '..');
const HERE = import.meta.dirname;
const config = JSON.parse(readFileSync(resolve(ROOT, 'config', 'showcase.json'), 'utf8'));
const sumOf = (data) => createHash('sha256').update(data).digest('hex');

// BEHIND THE VOICE. A steady level of 1 stands in for every sound, so that what is laid is the sum of the ear gains
// alone; the made-up rate holds 8 samples a tick, and every muffle the voice asks lies at or over all that rate
// holds, so nothing is filtered here (the muffle's own sum: ./mix-core.test.mjs).
const TICK = 1 / config.clock.tickHz;
const PER_TICK = 8;
const RATE = PER_TICK * config.clock.tickHz;
const LEVEL_SECONDS = 1000;
const LEVEL = Float64Array.from({ length: LEVEL_SECONDS * RATE }, () => 1);
/** Every cue has one slice: the steady level, longer than any sound of a take. */
const everyCue = { get: () => [{ file: 'level', startSeconds: 0, seconds: LEVEL_SECONDS }] };
const laidOf = () => new LaidSound({ slices: everyCue, packs: new Map([['level', LEVEL]]), packRate: RATE, sampleRate: RATE, tickSeconds: TICK });
/** One voice tells every output the same. */
const both = (...outs) => ({
  start: (id, ask) => { for (const o of outs) o.start(id, ask); },
  set: (id, ask) => { for (const o of outs) o.set(id, ask); },
  end: (id) => { for (const o of outs) o.end(id); },
  room: (room) => { for (const o of outs) o.room(room); },
});

/**
 * What the rows the voice wrote give, summed here anew and not by the mix: a sound stands at the two gains of its
 * start; a set leads them in a straight line over the tick it is asked in; an end leads them to 0 over its tick.
 */
class FromRows {
  constructor() {
    this.sounding = new Map();
    this.left = [];
    this.right = [];
    this.read = 0;
    this.lowestMuffle = Number.POSITIVE_INFINITY;
  }

  /** The calls written since the last tick, and the samples of the tick `at`; before the first tick asked, nothing. */
  tick(written, count, at) {
    while (this.left.length < at * count) {
      this.left.push(0);
      this.right.push(0);
    }
    expect(this.left.length).toBe(at * count);
    const leaving = [];
    for (const call of written.calls.slice(this.read)) {
      if (call.ask && call.ask.muffleHz !== null) this.lowestMuffle = Math.min(this.lowestMuffle, call.ask.muffleHz);
      if (call.what === 'start') this.sounding.set(call.id, { left: call.ask.gainLeft, right: call.ask.gainRight, toLeft: call.ask.gainLeft, toRight: call.ask.gainRight });
      if (call.what === 'set') Object.assign(this.sounding.get(call.id), { toLeft: call.ask.gainLeft, toRight: call.ask.gainRight });
      if (call.what === 'end') {
        leaving.push(Object.assign(this.sounding.get(call.id), { toLeft: 0, toRight: 0 }));
        this.sounding.delete(call.id);
      }
    }
    this.read = written.calls.length;
    const all = [...this.sounding.values(), ...leaving];
    for (let i = 0; i < count; i += 1) {
      this.left.push(all.reduce((sum, s) => sum + s.left + ((s.toLeft - s.left) * i) / count, 0));
      this.right.push(all.reduce((sum, s) => sum + s.right + ((s.toRight - s.right) * i) / count, 0));
    }
    for (const s of this.sounding.values()) Object.assign(s, { left: s.toLeft, right: s.toRight });
  }
}

/** The furthest any sample of the two stands apart. */
const furthest = (a, b) => {
  expect(a.length).toBe(b.length);
  let most = 0;
  for (let i = 0; i < a.length; i += 1) most = Math.max(most, Math.abs(a[i] - b[i]));
  return most;
};

/** Runs ticks through one voice with the two outputs; gives what was laid, what the rows give, and the rows. */
function voiced(world, ticks, seed = 7) {
  const written = new Written();
  const laid = laidOf();
  const rows = new FromRows();
  const voice = new LiveVoice(world, new Stream(seed, VOICE_STREAM), both(written, laid));
  for (const tick of ticks) {
    voice.after(tick);
    laid.lay(tick.tick);
    rows.tick(written, PER_TICK, tick.tick);
  }
  voice.end();
  const sound = laid.finish();
  rows.tick(written, PER_TICK, ticks[ticks.length - 1].tick + 1);
  return { written, laid, rows, sound };
}

describe('the mix behind the voice, on a scripted run of made-up ticks', () => {
  const numbers = soundNumbers(config);
  const cuesOf = (n) => new Map([
    ...BEDS.map((b) => [b.id, { id: b.id, loop: true, seconds: [30] }]),
    ['S01', { id: 'S01', loop: false, seconds: [0.2, 0.3] }],
    ['E11', { id: 'E11', loop: false, seconds: [0.5] }],
    ...Object.values(n.setBackCues.causes).map((id) => [id, { id, loop: false, seconds: [0.4] }]),
    [n.setBackCues.returnCue, { id: n.setBackCues.returnCue, loop: false, seconds: [0.3] }],
  ]);
  const worldOfNumbers = (n) => ({ tickSeconds: TICK, numbers: n, beds: BEDS, cues: cuesOf(n), faces: new Map(), floorYM: new Map(), placed: new Map(), runsAt: new Map(), life: [] });
  const world = worldOfNumbers(numbers);
  const cue = (id, p) => ({ kind: 'cue', cue: id, from: 'test', ...(p ? { p } : {}) });
  const setBack = { kind: 'setBack', id: 'o', cause: 0, point: [0, 0, 0], by: 'test', flashSeconds: 4 * TICK, flashTicks: 4 };
  // The landing, then on into the boardwalk (a cross-over), a cue every seventh tick, one set-back, the head turning:
  // the run of ./live.test.ts, from tick 0 on, the ticks one after the other.
  const ticksOf = (extra = () => []) => Array.from({ length: 240 }, (_, t) => {
    const turn = (t / 240) * Math.PI;
    const events = [...(t % 7 === 3 ? [cue('S01', [2, 1, -3])] : []), ...(t === 100 ? [setBack] : []), ...extra(t)];
    return {
      tick: t, head: { p: [0, 1.6, -t / 60], q: [0, Math.sin(turn / 2), 0, Math.cos(turn / 2)] }, feet: [0, 0, -t / 60],
      stands: t < 60 ? { at: 'landing.dock', unit: 'landing' } : { at: 'boardwalk.curtain', unit: 'boardwalk' },
      headUnder: false, waterYM: null, flashTicks: t >= 100 && t < 104 ? 104 - t : 0, events, places: { A06: [3, -1, 5] }, lantern: [0.2, 1.2, -t / 60], levelYM: null,
    };
  });

  it('what the mix lays equals what the rows of the voice give, sample for sample and ear for ear; every sound begins at the sample of its tick', () => {
    const { written, laid, rows, sound } = voiced(world, ticksOf());
    const starts = written.calls.filter((c) => c.what === 'start');
    expect(starts.length).toBeGreaterThan(30);
    expect(written.calls.some((c) => c.what === 'set')).toBe(true);
    expect(starts.some((c) => c.ask.loop)).toBe(true);
    expect(starts.some((c) => !c.ask.loop)).toBe(true);
    // Nothing is filtered in this run, so the sum of the gains is the whole of it.
    expect(rows.lowestMuffle).toBeGreaterThanOrEqual(RATE / 2);
    expect(sound.frames).toBe(241 * PER_TICK);
    expect(furthest(sound.left, rows.left)).toBeLessThan(1e-12);
    expect(furthest(sound.right, rows.right)).toBeLessThan(1e-12);
    // It is no empty likeness: the two ears hold sound, and they differ.
    expect(Math.max(...sound.left)).toBeGreaterThan(0);
    expect(furthest(sound.left, sound.right)).toBeGreaterThan(1e-6);
    // Led out at the end: the last sample of each ear stands an eighth of its last tick from nothing, and all is ended.
    expect(laid.counts()).toMatchObject({ begun: starts.length, ended: starts.length, pastItsEnd: 0, noSlice: {} });
    expect(laid.starts.map((s) => s.id)).toEqual(starts.map((c) => c.id));
    for (const s of laid.starts) expect(s.sample).toBe(sampleOfTick(s.tick, TICK, RATE));
    // The tick of a cue's sound is the tick of its event.
    const shots = laid.starts.filter((s) => s.id.startsWith('cue/'));
    expect(shots.length).toBeGreaterThan(30);
    for (const s of shots) expect(s.tick % 7).toBe(3);
  });

  it('holds no number of the voice: with other numbers handed to the voice the rows change, and what is laid follows them', () => {
    const first = voiced(world, ticksOf());
    const other = { ...numbers, live: { ...numbers.live, trimDb: numbers.live.trimDb - 7 }, beds: { ...numbers.beds, bedsBelowEventsDb: numbers.beds.bedsBelowEventsDb + 5 }, distance: { ...numbers.distance, nearM: numbers.distance.nearM * 2 } };
    const second = voiced(worldOfNumbers(other), ticksOf());
    expect(furthest(second.sound.left, second.rows.left)).toBeLessThan(1e-12);
    expect(furthest(second.sound.right, second.rows.right)).toBeLessThan(1e-12);
    expect(furthest(second.sound.left, first.sound.left)).toBeGreaterThan(1e-4);
    // And the same numbers and the same seed lay the same, sample for sample.
    const again = voiced(world, ticksOf());
    expect(furthest(again.sound.left, first.sound.left)).toBe(0);
    expect(furthest(again.sound.right, first.sound.right)).toBe(0);
  });

  it('a cue heard all round, with no place, is laid alike in both ears by the voice\'s own sum; the same cue with a place to one side is not', () => {
    const at = 150;
    const plain = voiced(world, ticksOf());
    const round = voiced(world, ticksOf((t) => (t === at ? [cue('E11')] : [])));
    const aside = voiced(world, ticksOf((t) => (t === at ? [cue('E11', [8, 1.6, -at / 60])] : [])));
    const asked = round.written.calls.find((c) => c.what === 'start' && c.ask.cue === 'E11');
    expect(asked.ask.place).toBeNull();
    expect(asked.ask.gainLeft).toBe(asked.ask.gainRight);
    expect(asked.ask.gainLeft).toBeGreaterThan(0);
    // What the cue alone adds to each ear: the run with it less the run without it.
    const added = (run, side) => Array.from(run.sound[side], (v, i) => v - plain.sound[side][i]);
    const [left, right] = [added(round, 'left'), added(round, 'right')];
    expect(Math.max(...left)).toBeGreaterThan(1e-6);
    expect(furthest(left, right)).toBeLessThan(1e-12);
    // It begins at the sample of its tick and not before.
    expect(left.findIndex((v) => Math.abs(v) > 1e-12)).toBe(sampleOfTick(at, TICK, RATE));
    expect(round.laid.starts.find((s) => s.cue === 'E11')).toMatchObject({ tick: at, sample: at * PER_TICK });
    expect(furthest(added(aside, 'left'), added(aside, 'right'))).toBeGreaterThan(1e-6);
  });

  it('a cue with no place that is not on the list stops its tick with the row, before the voice is asked: nothing of the tick is laid; with the config\'s list the cue of that list passes', () => {
    const ticks = ticksOf((t) => (t === 20 ? [cue('E11')] : []));
    const run = (heardAllRound) => {
      const written = new Written();
      const laid = laidOf();
      const voice = new LiveVoice(world, new Stream(7, VOICE_STREAM), both(written, laid));
      let stopped = null;
      for (const tick of ticks) {
        try {
          layTick({ laid, tick: tick.tick, events: tick.events, heardAllRound, ask: () => voice.after(tick) });
        } catch (fault) {
          stopped = fault;
          break;
        }
      }
      return { stopped, laid, calls: written.calls.length, callsOf: written.calls.filter((c) => c.ask?.cue === 'E11').length };
    };
    const none = run([]);
    expect(none.stopped).toBeInstanceOf(NoPlace);
    expect(none.stopped.message).toBe('tick 20, sender test, cue E11: the cue event has no place, and the cue is not on the list mix.heardAllRound');
    expect(none.laid.frames).toBe(20 * PER_TICK);
    expect(none.callsOf).toBe(0);
    expect(config.mix.heardAllRound).toContain('E11');
    const listed = run(config.mix.heardAllRound);
    expect(listed.stopped).toBeNull();
    expect(listed.laid.frames).toBe(240 * PER_TICK);
    expect(listed.callsOf).toBeGreaterThan(0);
  });
});

describe('the mix behind the voice, on the first take of the walk', () => {
  it('what the mix lays equals what the rows of the voice give for the take, sample for sample; the take played twice lays the same', () => {
    const world = worldOf(ROOT);
    const voiceWorld = voiceWorldOf(world);
    const seed = world.sources.config.seed;
    const name = names(ROOT).first;
    const once = () => {
      const written = new Written();
      const laid = laidOf();
      const rows = new FromRows();
      const voice = new LiveVoice(voiceWorld, new Stream(seed, VOICE_STREAM), both(written, laid));
      let performer = null;
      let seen = 0;
      let waits = null;
      let ticks = 0;
      let last = null;
      // A state waits until its events are written, as in the command (pipeline/sound/mix.mjs).
      const hand = (state) => {
        const events = performer.events.slice(seen);
        seen = performer.events.length;
        layTick({ laid, tick: state.tick, events, heardAllRound: config.mix.heardAllRound, ask: () => voice.after(voiceTickOf(world, state, events)) });
        rows.tick(written, PER_TICK, state.tick);
        ticks += 1;
        last = state.tick;
      };
      const run = perform(world, name, seed, (_was, _inputs, state) => {
        if (waits !== null) hand(waits);
        waits = state;
      }, (made) => { performer = made; });
      if (waits !== null) hand(waits);
      voice.end();
      const sound = laid.finish();
      rows.tick(written, PER_TICK, last + 1);
      return { written, laid, rows, sound, ticks, run };
    };
    const first = once();
    expect(first.ticks).toBe(first.run.played.ticks);
    expect(first.ticks).toBeGreaterThan(1000);
    const starts = first.written.calls.filter((c) => c.what === 'start');
    expect(starts.length).toBeGreaterThan(5);
    expect(first.rows.lowestMuffle).toBeGreaterThanOrEqual(RATE / 2);
    expect(first.sound.frames).toBe(first.rows.left.length);
    expect(furthest(first.sound.left, first.rows.left)).toBeLessThan(1e-12);
    expect(furthest(first.sound.right, first.rows.right)).toBeLessThan(1e-12);
    expect(Math.max(...first.sound.left)).toBeGreaterThan(0);
    expect(first.laid.counts()).toMatchObject({ begun: starts.length, ended: starts.length });
    // Every sound starts at the sample of the tick it was asked at: within one frame of its cause (kit/07-QUALITY-BAR.md).
    for (const s of first.laid.starts) expect(s.sample).toBe(sampleOfTick(s.tick, TICK, RATE));
    for (const s of first.laid.starts.filter((row) => row.id.startsWith('cue/'))) expect(first.run.played.events.some((e) => e.kind === 'cue' && e.tick === s.tick && e.cue === s.cue), s.id).toBe(true);
    const second = once();
    expect(furthest(second.sound.left, first.sound.left)).toBe(0);
    expect(furthest(second.sound.right, first.sound.right)).toBe(0);
    console.log(`the first take behind the voice: ${first.ticks} ticks, ${starts.length} sounds begun, ${first.written.calls.filter((c) => c.what === 'set').length} sets, ${first.sound.frames} samples an ear at the made-up rate of ${RATE}`);
  });
});

// THE COMMAND, started by node and its path, on packs of tones made here.
const index = JSON.parse(readFileSync(resolve(ROOT, 'audio', 'packs.json'), 'utf8'));
const PACK_RATE = index.sampleRate;
const SLICE_SECONDS = 0.5;
/** Every cue the tracked index names, each with a slice of its own in one made pack. */
const CUES = [...new Set(index.packs.flatMap((pack) => pack.sounds.map((s) => s.cue)))];
const madeIndex = (file) => ({ sampleRate: PACK_RATE, placing: { status: 'tones of a test' }, packs: [{ file, sounds: CUES.map((cue, n) => ({ cue, start: n * SLICE_SECONDS * PACK_RATE, seconds: SLICE_SECONDS })) }] });
/** One slice after the other, each made by `sample(n, i)`: the cue's number and the sample's within its slice; 16 bits, one channel. */
function packOf(sample) {
  const frames = SLICE_SECONDS * PACK_RATE;
  const pcm = Buffer.alloc(CUES.length * frames * 2);
  CUES.forEach((_, n) => {
    for (let i = 0; i < frames; i += 1) pcm.writeInt16LE(Math.round(sample(n, i, frames) * 32767), (n * frames + i) * 2);
  });
  return wavBytes(pcm, { channels: 1, sampleRate: PACK_RATE });
}
/** A tone a cue, each at its own Hz, whole turns in its slice so that a loop goes round with no step. */
const tones = () => packOf((n, i) => 0.4 * Math.sin((2 * Math.PI * (200 + 40 * n) * i) / PACK_RATE));
/** A click every twentieth of a second: little loudness under a high peak. */
const clicks = () => packOf((_, i) => (i % (PACK_RATE / 20) === 0 ? 0.9 : 0));

const COMMAND = resolve(ROOT, 'pipeline', 'sound', 'mix.mjs');
/** What the record helper asks of git as the record is made (tools/lib/record.mjs, readCommit), as the trap writes a start down: by which door, the program, its words. */
const GIT_ASKED_BY_THE_RECORD = [['execFileSync', 'git', 'rev-parse', 'HEAD'], ['execFileSync', 'git', 'status', '--porcelain', '--untracked-files=no'], ['execFileSync', 'git', 'rev-parse', '--abbrev-ref', 'HEAD']];
const TAKE = names(ROOT).first;
function start(args, { trap = null } = {}) {
  const env = { ...process.env, GIT_TERMINAL_PROMPT: '0' };
  delete env.SOUND_CREDENTIAL;
  delete env.NODE_OPTIONS;
  if (trap !== null) env.NO_NETWORK_LOG = trap;
  return spawnSync(process.execPath, [...(trap !== null ? ['--require', join(HERE, 'no-network-trap.cjs')] : []), COMMAND, ...args], { cwd: ROOT, env, encoding: 'utf8' });
}

describe('the command as it is started, by node and its path', () => {
  const dir = fileDir();
  const packs = join(dir, 'packs');
  const made = { index: join(dir, 'index.json'), clicksIndex: join(dir, 'index-clicks.json') };
  const out = { first: join(dir, 'out-1'), second: join(dir, 'out-2'), clicks: join(dir, 'out-clicks') };
  const log = join(dir, 'trap-log.jsonl');
  const stem = `${TAKE}.world.wav`;
  const recordName = `${TAKE}.world.record.json`;
  const runs = {};

  beforeAll(() => {
    spawnSync('mkdir', ['-p', packs]);
    writeFileSync(join(packs, 'tones.wav'), tones());
    writeFileSync(join(packs, 'clicks.wav'), clicks());
    writeFileSync(made.index, JSON.stringify(madeIndex('tones.wav')));
    writeFileSync(made.clicksIndex, JSON.stringify(madeIndex('clicks.wav')));
    // Three runs, one after the other: the take under the trap, the same take once more, and the take on clicks.
    runs.first = start(['--packs', packs, '--out', out.first, '--take', TAKE, '--index', made.index], { trap: log });
    runs.second = start(['--packs', packs, '--out', out.second, '--take', TAKE, '--index', made.index]);
    runs.clicks = start(['--packs', packs, '--out', out.clicks, '--take', TAKE, '--index', made.clicksIndex]);
  }, 240000);

  it('the same take gives the same soundtrack twice, byte for byte', () => {
    expect(runs.first.status, runs.first.stderr).toBe(ENDS.bothHold);
    expect(runs.second.status, runs.second.stderr).toBe(ENDS.bothHold);
    const [a, b] = [readFileSync(join(out.first, stem)), readFileSync(join(out.second, stem))];
    expect(a.length).toBeGreaterThan(1000000);
    expect(a.equals(b)).toBe(true);
    // The two records say the same of the sound: the same sum of the file, the same levels, the same counts.
    const [ra, rb] = [out.first, out.second].map((folder) => JSON.parse(readFileSync(join(folder, recordName), 'utf8')));
    for (const key of ['what', 'take', 'packs', 'file', 'timing', 'asked', 'levels', 'notThePage', 'ends', 'lastRow', 'howItSounds']) expect(ra[key], key).toEqual(rb[key]);
  });

  it('writes the world\'s stem and its record, and nothing else: the rate of the pack index, the file\'s kind, the take, the counts, the two numbers of its ends', () => {
    expect(readdirSync(out.first).sort()).toEqual([recordName, stem].sort());
    const bytes = readFileSync(join(out.first, stem));
    const record = JSON.parse(readFileSync(join(out.first, recordName), 'utf8'));
    const sound = soundOfWav(bytes);
    expect(sound.sampleRate).toBe(PACK_RATE);
    expect(record.file).toMatchObject({ name: stem, kind: { ...FILE_KIND }, sampleRate: PACK_RATE, sampleRateFrom: 'the sampleRate of the pack index', frames: sound.frames, bytes: bytes.length, sha256: sumOf(bytes) });
    expect(record.packs).toMatchObject({ sampleRate: PACK_RATE, indexSha256: sumOf(readFileSync(made.index)), placing: 'tones of a test' });
    expect(record.packs.files).toEqual([{ file: 'tones.wav', frames: CUES.length * SLICE_SECONDS * PACK_RATE, bytes: readFileSync(join(packs, 'tones.wav')).length, sha256: sumOf(readFileSync(join(packs, 'tones.wav'))) }]);
    const perTick = sampleOfTick(1, TICK, PACK_RATE);
    expect(record.take).toMatchObject({ name: TAKE, seed: config.seed, tickSeconds: TICK });
    expect(record.timing.samplesATick).toBe(perTick);
    // The first sample is the start of the take, where the picture's first frame stands (tick 0); the voice is first
    // asked at the take's first tick, so the stem holds nothing before it; and one tick follows the last.
    expect(record.timing.lastTick - record.timing.firstTick + 1).toBe(record.take.ticks);
    expect(sound.frames).toBe((record.timing.lastTick + 2) * perTick);
    const before = record.timing.firstTick * perTick;
    expect(before).toBeGreaterThan(0);
    expect(Math.max(...sound.left.subarray(0, before).map(Math.abs), ...sound.right.subarray(0, before).map(Math.abs))).toBe(0);
    expect(record.take.ticks).toBeGreaterThan(1000);
    // The world's stem alone, and no claim of how it sounds.
    expect(record.what).toContain("The world's stem");
    expect(record.what).toContain('No music and no spoken word is in it');
    expect(record.howItSounds).toBe('UNKNOWN until Brandon has listened.');
    expect(record.notThePage.length).toBeGreaterThanOrEqual(6);
    expect(record.notThePage.join(' ')).toContain('no limiter');
    expect(record.notThePage.join(' ')).toContain("the rate is the pack index's; the page's device runs at its own");
    // The counts hang together: what began ended; some sounds were asked.
    expect(record.asked.begun).toBeGreaterThan(0);
    expect(record.asked.ended).toBe(record.asked.begun);
    expect(record.asked.heardAllRound.list).toEqual(config.mix.heardAllRound);
    expect(record.ends).toEqual({ ...ENDS, anyOtherFault: ANY_OTHER_FAULT, thisRun: ENDS.bothHold });
    // The command says the same in its last row as in its record.
    const said = runs.first.stdout.trim().split('\n');
    expect(said[said.length - 1]).toBe(`mix: ${record.lastRow}`);
    expect(runs.first.stdout).toContain("this is the world's stem alone: no music and no spoken word is in it. How it sounds is not known here.");
  });

  // The lead's ruling SB-39 of Dec 14, 2026, point 5 (the room's ring: "minus 12 dB, one number for all rooms alike").
  it('the rooms the voice asks through the take ring in the stem by the page\'s own sum at the config\'s one number, and the record names each room rung: its two times, its delay in samples, its two factors, and that sound was sent into it', () => {
    const record = JSON.parse(readFileSync(join(out.first, recordName), 'utf8'));
    expect(record.rooms.ringDb).toBe(config.mix.roomRingDb);
    expect(record.rooms.rule).toContain('src/sound/ring.ts at the level mix.roomRingDb');
    expect(record.rooms.rung.length).toBeGreaterThan(0);
    const units = config.mix.rooms.map((room) => room.unit);
    for (const rung of record.rooms.rung) {
      expect(Object.keys(rung)).toEqual(['unit', 'floor', 'ringSeconds', 'firstEchoSeconds', 'delayFrames', 'feedback', 'firstEcho', 'ticksSentInto']);
      expect(units, rung.unit).toContain(rung.unit);
      const ring = ringOf(rung, { ringDb: config.mix.roomRingDb });
      expect([rung.feedback, rung.firstEcho], rung.unit).toEqual([ring.feedback, ring.firstEcho]);
      expect(rung.delayFrames, rung.unit).toBe(Math.max(1, Math.round(ring.delaySeconds * PACK_RATE)));
      expect(rung.ticksSentInto, rung.unit).toBeGreaterThan(0);
    }
    // No room is rung twice. At every tick laid one room at the most is sent into, but for the tick of a change of room, where the room left is sent into once more while its send is led to 0.
    expect(new Set(record.rooms.rung.map((r) => [r.unit, r.floor, r.ringSeconds, r.firstEchoSeconds].join('|'))).size).toBe(record.rooms.rung.length);
    expect(record.rooms.rung.reduce((sum, r) => sum + r.ticksSentInto, 0)).toBeLessThanOrEqual(record.take.ticks + 1 + record.asked.roomAsks);
    // The record no longer says that no ring is made, and says where the mix's ring is not the page's.
    expect(record.notThePage.join(' ')).not.toContain('no ring is made');
    expect(record.notThePage.join(' ')).toContain("a room's delay is laid at the nearest whole number of samples");
    // The same take rings the same rooms twice.
    expect(JSON.parse(readFileSync(join(out.second, recordName), 'utf8')).rooms).toEqual(record.rooms);
  });

  it('brings the stem to the config\'s program loudness with no true peak over the config\'s bound, by one gain; the numbers of the record are those of the file, measured here again and by the machine\'s own ffmpeg', () => {
    const { programLufs, truePeakMaxDb } = config.mix;
    const record = JSON.parse(readFileSync(join(out.first, recordName), 'utf8'));
    const sound = soundOfWav(readFileSync(join(out.first, stem)));
    const loudness = loudnessOf([sound.left, sound.right], sound.sampleRate);
    const peak = truePeakOf([sound.left, sound.right]);
    expect(record.levels).toMatchObject({ programLufs, truePeakMaxDb, programLoudnessReached: true, peakBoundWon: false });
    expect(record.levels.ofTheFile.loudnessLufs).toBe(loudness);
    expect(record.levels.ofTheFile.truePeakDb).toBe(peak);
    expect(Math.abs(loudness - programLufs)).toBeLessThan(0.001);
    expect(peak).toBeLessThanOrEqual(truePeakMaxDb);
    expect(record.levels.gainDb).toBeCloseTo(programLufs - record.levels.asLaid.loudnessLufs, 9);
    expect(record.lastRow).toContain(`stands at the program loudness mix.programLufs ${programLufs} with no true peak over mix.truePeakMaxDb ${truePeakMaxDb}`);
    // The machine's own ffmpeg reads the same file: its loudness to its one decimal, its true peak within 0.1 dB.
    const tool = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', join(out.first, stem), '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' });
    expect(tool.status, 'ffmpeg is on this machine, as the other sound tests ask').toBe(0);
    const summary = tool.stderr.slice(tool.stderr.lastIndexOf('Summary:'));
    const read = (pattern) => Number(summary.match(pattern)[1]);
    expect(Math.abs(read(/I:\s+(-?[\d.]+) LUFS/) - loudness)).toBeLessThanOrEqual(0.1);
    expect(Math.abs(read(/Peak:\s+(-?[\d.]+) dBFS/) - peak)).toBeLessThanOrEqual(0.1 + 0.05);
    // It read a wave file of two channels and 24 bits at the index's rate.
    expect(tool.stderr).toMatch(new RegExp(`pcm_s24le.*${PACK_RATE} Hz, (2 channels|stereo)`));
  });

  it('opens no address, and starts no program: under the trap nothing of the network is asked; the three starts the record helper asks of git, of the tree on this machine, are written down word for word and in their order, and nothing else is asked to start; the trap lets none of the three start, and the record shows it', () => {
    const entries = readFileSync(log, 'utf8').split('\n').filter(Boolean).map((row) => JSON.parse(row));
    expect(entries[0]).toEqual({ kind: 'trap', laid: true, credential: 'unset' });
    expect(entries.filter((e) => e.kind === 'network')).toEqual([]);
    // A start was written down (the lead's ruling SB-38 of Dec 14, 2026, point 2 (b)): the three of the record helper
    // (tools/lib/record.mjs, readCommit), no more, no fewer and no other program. An empty log does not pass.
    const spawns = entries.filter((e) => e.kind === 'spawn');
    expect(spawns.map((s) => [s.by, s.command, ...s.args])).toEqual(GIT_ASKED_BY_THE_RECORD);
    // The trap refused each: its row says so, ...
    for (const s of spawns) expect(s.started, `the trap let start: ${s.command} ${s.args.join(' ')}`).toBe(false);
    // ... and the command's own record holds nothing git would have answered, where the same command without the
    // trap, on the same tree, wrote the commit down: so the three were asked for, and under the trap none ran.
    const codeOf = (folder) => JSON.parse(readFileSync(join(folder, recordName), 'utf8')).record.code;
    expect({ commit: codeOf(out.first).commit, short: codeOf(out.first).short, branch: codeOf(out.first).branch, changed: codeOf(out.first).changed }).toEqual({ commit: null, short: null, branch: null, changed: null });
    expect(codeOf(out.second).commit, 'git answers on this machine where no trap is laid: this case needs a git checkout, and reads red in a copy of the tree that is none').toMatch(/^[0-9a-f]{40}$/);
    expect(entries.filter((e) => !['trap', 'spawn'].includes(e.kind))).toEqual([]);
    // By reading, the command and its sums name no address and no key of a service.
    for (const file of ['mix.mjs', join('lib', 'mix-core.mjs')]) {
      const source = readFileSync(resolve(ROOT, 'pipeline', 'sound', file), 'utf8');
      expect(source).not.toMatch(/https?:\/\/|fetch\(|elevenlabs|SOUND_CREDENTIAL|api[_-]?key/i);
    }
  });

  it('where one gain cannot hold both, the peak holds: on clicks the stem and its record are written, the record and the last row say the loudness reached and that the program number was not, and the command ends with its own number', () => {
    const { programLufs, truePeakMaxDb } = config.mix;
    expect(runs.clicks.status, runs.clicks.stderr).toBe(ENDS.loudnessShort);
    expect(readdirSync(out.clicks).sort()).toEqual([recordName, stem].sort());
    const record = JSON.parse(readFileSync(join(out.clicks, recordName), 'utf8'));
    const sound = soundOfWav(readFileSync(join(out.clicks, stem)));
    const loudness = loudnessOf([sound.left, sound.right], sound.sampleRate);
    const peak = truePeakOf([sound.left, sound.right]);
    expect(record.levels).toMatchObject({ programLoudnessReached: false, peakBoundWon: true });
    expect(record.levels.ofTheFile).toEqual({ loudnessLufs: loudness, truePeakDb: peak });
    expect(peak).toBeLessThanOrEqual(truePeakMaxDb);
    expect(truePeakMaxDb - peak).toBeLessThan(0.01);
    expect(programLufs - loudness).toBeGreaterThan(1);
    expect(record.levels.shortByDb).toBeCloseTo(programLufs - loudness, 9);
    expect(record.ends.thisRun).toBe(ENDS.loudnessShort);
    expect(record.lastRow).toContain('THE PROGRAM LOUDNESS IS NOT REACHED');
    expect(record.lastRow).toContain(`the loudness reached is ${loudness.toFixed(2)} LUFS`);
    expect(record.lastRow).toContain(`The stem and its record are written; the command ends with ${ENDS.loudnessShort}.`);
    const said = runs.clicks.stdout.trim().split('\n');
    expect(said[said.length - 1]).toBe(`mix: ${record.lastRow}`);
    // No limiter and no gain that moves: the gain is one number, and the sound as laid times it is the file.
    expect(record.levels.gainDb).toBeLessThan(programLufs - record.levels.asLaid.loudnessLufs);
  });

  it('any other fault ends it with a number of its own and writes nothing: no folder given, a take of no name, a pack that is not there, a pack at another rate than the index names', () => {
    const none = join(dir, 'out-none');
    const noOut = start(['--packs', packs]);
    expect(noOut.status).toBe(ANY_OTHER_FAULT);
    expect(noOut.stderr).toContain('--out <folder> is not given');
    const noPacks = start(['--out', none]);
    expect(noPacks.status).toBe(ANY_OTHER_FAULT);
    expect(noPacks.stderr).toContain('--packs <folder> is not given');
    const noTake = start(['--packs', packs, '--out', none, '--take', 'no-such-take', '--index', made.index]);
    expect(noTake.status).toBe(ANY_OTHER_FAULT);
    expect(noTake.stderr).toContain('no-such-take');
    const empty = join(dir, 'no-packs');
    spawnSync('mkdir', ['-p', empty]);
    const noPack = start(['--packs', empty, '--out', none, '--take', TAKE, '--index', made.index]);
    expect(noPack.status).toBe(ANY_OTHER_FAULT);
    expect(noPack.stderr).toContain('the pack tones.wav of the index is not in the folder');
    const otherRate = join(dir, 'index-rate.json');
    writeFileSync(otherRate, JSON.stringify({ ...madeIndex('tones.wav'), sampleRate: PACK_RATE / 2 }));
    const wrongRate = start(['--packs', packs, '--out', none, '--take', TAKE, '--index', otherRate]);
    expect(wrongRate.status).toBe(ANY_OTHER_FAULT);
    expect(wrongRate.stderr).toMatch(/runs at \d+ samples a second, and the index names \d+/);
    for (const run of [noOut, noPacks, noTake, noPack, wrongRate]) expect(run.stderr.trim().endsWith('Nothing is written.')).toBe(true);
    expect(existsSync(none)).toBe(false);
    // None of the three ends that are told apart is the number of any other fault.
    expect([ENDS.bothHold, ENDS.cueWithNoPlace, ENDS.loudnessShort]).not.toContain(ANY_OTHER_FAULT);
  });

  // A pack that is no wave file goes through the machine's decoder (pipeline/sound/lib/wav.mjs, decodeFile), which
  // refuses in two places: its first program cannot read the file, or its second cannot decode it. One case for each
  // (the lead's ruling SB-38 of Dec 14, 2026, point 2 (d)). Both refusals begin with the same words, so each run is
  // laid under the trap with a log of its own, and the log tells which of the two programs were asked.
  const notAWave = (name, bytes, file = `${name}.pack`) => {
    const folder = join(dir, `packs-${name}`);
    spawnSync('mkdir', ['-p', folder]);
    writeFileSync(join(folder, file), bytes);
    const indexFile = join(dir, `index-${name}.json`);
    writeFileSync(indexFile, JSON.stringify(madeIndex(file)));
    const trapLog = join(dir, `trap-${name}.jsonl`);
    const none = join(dir, `out-${name}`);
    const run = start(['--packs', folder, '--out', none, '--take', TAKE, '--index', indexFile], { trap: trapLog });
    const entries = readFileSync(trapLog, 'utf8').split('\n').filter(Boolean).map((row) => JSON.parse(row));
    return { run, none, entries, asked: entries.filter((e) => e.kind === 'spawn').map((s) => [s.by, s.command, s.started === false ? 'not started' : 'started']) };
  };

  it('a pack that is no wave file and holds no sound the decoder can read ends the command with the number of any other fault, with the row, and writes nothing: ffprobe is asked and refuses, and ffmpeg is not asked', () => {
    const { run, none, entries, asked } = notAWave('words', Buffer.from('these are words and no sound\n'.repeat(64)));
    expect(run.status, run.stderr).toBe(ANY_OTHER_FAULT);
    expect(run.stderr).toContain('the file does not decode: ');
    expect(run.stderr.trim().endsWith('Nothing is written.')).toBe(true);
    expect(existsSync(none)).toBe(false);
    expect(asked).toEqual([['spawnSync', 'ffprobe', 'started']]);
    expect(entries.filter((e) => e.kind === 'network')).toEqual([]);
  });

  it('a pack that is no wave file, whose head the decoder reads and whose sound it cannot decode, ends the command with the number of any other fault, with the row, and writes nothing: ffprobe is asked and answers, ffmpeg is asked and refuses', () => {
    // The pack of tones under a name that is no wave file's, its kind of sound set to a number no decoder knows.
    const bytes = Buffer.from(tones());
    bytes.writeUInt16LE(0x7777, 20);
    const { run, none, entries, asked } = notAWave('strange', bytes);
    expect(run.status, run.stderr).toBe(ANY_OTHER_FAULT);
    expect(run.stderr).toContain('the file does not decode: ');
    expect(run.stderr.trim().endsWith('Nothing is written.')).toBe(true);
    expect(existsSync(none)).toBe(false);
    expect(asked).toEqual([['spawnSync', 'ffprobe', 'started'], ['spawnSync', 'ffmpeg', 'started']]);
    expect(entries.filter((e) => e.kind === 'network')).toEqual([]);
  });

  // The lead's ruling SB-40 of Dec 14, 2026, point 4 (i): "The row the command prints at a pack that is no wave file and does not decode does not name the pack: MEND IT, so that the row names the pack's file." And SB-42, point 2 (a): "the refusal names the pack, as the rows beside it do."
  it('the row of a pack that is not read names the pack\'s file: at each of the two places the decoder refuses, and at a file with a wave file\'s name that is none, which no program is asked for', () => {
    const words = notAWave('words-named', Buffer.from('these are words and no sound\n'.repeat(64)));
    const strangeBytes = Buffer.from(tones());
    strangeBytes.writeUInt16LE(0x7777, 20);
    const strange = notAWave('strange-named', strangeBytes);
    const noWave = notAWave('no-wave', Buffer.from('these are words and no sound\n'.repeat(64)), 'no-wave.wav');
    expect(words.run.stderr).toContain('the pack words-named.pack of the index is not read: the file does not decode: ');
    expect(strange.run.stderr).toContain('the pack strange-named.pack of the index is not read: the file does not decode: ');
    expect(noWave.run.stderr).toContain('the pack no-wave.wav of the index is not read: not a WAV file');
    // The pack is named once in the row, by the command, whatever the program's own row holds.
    for (const [made, file] of [[words, 'words-named.pack'], [strange, 'strange-named.pack'], [noWave, 'no-wave.wav']]) {
      expect(made.run.status, made.run.stderr).toBe(ANY_OTHER_FAULT);
      expect(made.run.stderr.split(`the pack ${file} of the index is not read: `).length, file).toBe(2);
      expect(made.run.stderr.trim().endsWith('Nothing is written.'), file).toBe(true);
      expect(existsSync(made.none), file).toBe(false);
      expect(made.entries.filter((e) => e.kind === 'network'), file).toEqual([]);
    }
    expect(words.asked).toEqual([['spawnSync', 'ffprobe', 'started']]);
    expect(strange.asked).toEqual([['spawnSync', 'ffprobe', 'started'], ['spawnSync', 'ffmpeg', 'started']]);
    expect(noWave.asked).toEqual([]);
  });

  // The lead's ruling SB-40 of Dec 14, 2026, point 4 (ii): "Not played by a case of the mix: a pack that is no wave file and that decodes. I want that path held by a case. ADD ONE, if the machine's own ffmpeg can make such a pack from made tones in the test's own scratch folder: no bought sound, no file of audio/private, no paid call." And SB-42, point 2 (b): "Where the program is missing the case reads red: never skipped, never green."
  // The pack is the kind the world's packs are kept in (pipeline/sound/lib/pack.mjs, PACK_FORMAT), which loses nothing: so the stem is the stem of the wave pack, byte for byte.
  it('a pack that is no wave file and that decodes is played: the tones as a FLAC file, made here by the machine\'s own ffmpeg, give the stem the wave pack gives, byte for byte; ffprobe and ffmpeg are asked for the pack, each once, and nothing of the network', () => {
    const folder = join(dir, 'packs-flac');
    spawnSync('mkdir', ['-p', folder]);
    const made = spawnSync('ffmpeg', ['-v', 'error', '-i', join(packs, 'tones.wav'), '-c:a', 'flac', join(folder, 'tones.flac')], { encoding: 'utf8' });
    expect(made.error, 'ffmpeg is on this machine, as the other sound tests ask: without it this case is red, and is not left out').toBeUndefined();
    expect(made.status, made.stderr).toBe(0);
    const pack = readFileSync(join(folder, 'tones.flac'));
    expect(pack.subarray(0, 4).toString('ascii')).toBe('fLaC');
    const indexFile = join(dir, 'index-flac.json');
    writeFileSync(indexFile, JSON.stringify(madeIndex('tones.flac')));
    const trapLog = join(dir, 'trap-flac.jsonl');
    const outFlac = join(dir, 'out-flac');
    const run = start(['--packs', folder, '--out', outFlac, '--take', TAKE, '--index', indexFile], { trap: trapLog });
    expect(run.status, run.stderr).toBe(ENDS.bothHold);
    // The stem of the wave pack, laid under the same trap (the first run above): the same bytes.
    expect(readFileSync(join(outFlac, stem)).equals(readFileSync(join(out.first, stem)))).toBe(true);
    const record = JSON.parse(readFileSync(join(outFlac, recordName), 'utf8'));
    expect(record.packs.files).toEqual([{ file: 'tones.flac', frames: CUES.length * SLICE_SECONDS * PACK_RATE, bytes: pack.length, sha256: sumOf(pack) }]);
    expect(record.file.sha256).toBe(JSON.parse(readFileSync(join(out.first, recordName), 'utf8')).file.sha256);
    // The decoder's two programs, each once and each started, then the three of the record helper, which the trap lets not start; nothing of the network.
    const entries = readFileSync(trapLog, 'utf8').split('\n').filter(Boolean).map((row) => JSON.parse(row));
    const spawns = entries.filter((e) => e.kind === 'spawn');
    expect(spawns.map((s) => [s.by, s.command, s.started === false ? 'not started' : 'started'])).toEqual([['spawnSync', 'ffprobe', 'started'], ['spawnSync', 'ffmpeg', 'started'], ...GIT_ASKED_BY_THE_RECORD.map(([by, command]) => [by, command, 'not started'])]);
    expect(entries.filter((e) => e.kind === 'network')).toEqual([]);
    expect(entries.filter((e) => !['trap', 'spawn'].includes(e.kind))).toEqual([]);
  });

  it('by reading: of the files of this tree the command loads by its import rows, none calls the sound service, buys, or asks the tree on GitHub; none holds a fetch or an address; the modules they name beside are node\'s own, none of which opens an address, and the build tool that loads the page\'s code', () => {
    // The files that reach out, or that start what reaches out, as tests/sound/no-network-new.test.mjs names them.
    const reachOut = ['pipeline/sound/sound.mjs', 'pipeline/sound/lib/service.mjs', 'pipeline/sound/lib/code.mjs', 'pipeline/sound/lib/buy.mjs', 'pipeline/sound/lib/format.mjs', 'pipeline/sound/lib/onmain.mjs', 'pipeline/sound/placing.mjs'];
    const files = new Map();
    const outside = new Set();
    const visit = (path) => {
      if (files.has(path)) return;
      const text = readFileSync(resolve(ROOT, path), 'utf8');
      files.set(path, text);
      for (const m of text.matchAll(/(?:^|\n)\s*(?:import|export)\s[^;]*?from\s+['"]([^'"]+)['"]|(?:^|\n)\s*import\s+['"]([^'"]+)['"]|\bimport\(\s*['"]([^'"]+)['"]\s*\)|\brequire\(\s*['"]([^'"]+)['"]\s*\)/g)) {
        const name = m[1] ?? m[2] ?? m[3] ?? m[4];
        if (name.startsWith('.')) visit(join(path, '..', name)); else outside.add(name);
      }
    };
    visit('pipeline/sound/mix.mjs');
    expect([...files.keys()]).toContain('pipeline/sound/lib/mix-core.mjs');
    for (const path of reachOut) {
      expect(existsSync(resolve(ROOT, path)), path).toBe(true);
      expect([...files.keys()], `the command loads ${path}`).not.toContain(path);
    }
    expect([...outside].sort()).toEqual(['node:child_process', 'node:crypto', 'node:fs', 'node:os', 'node:path', 'node:url', 'vite']);
    for (const [path, text] of files) {
      const code = text.split('\n').filter((row) => !/^\s*(\/\/|\*|\/\*)/.test(row)).join('\n');
      expect(code, path).not.toMatch(/\bfetch\b|\bXMLHttpRequest\b|\bWebSocket\b|\bEventSource\b|https?:\/\/|wss?:\/\//);
    }
    // The sums load nothing at all: no file, no module.
    expect(readFileSync(resolve(ROOT, 'pipeline', 'sound', 'lib', 'mix-core.mjs'), 'utf8')).not.toMatch(/(^|\n)\s*import\s|\bimport\(|\brequire\(/);
    // The control: the same reading sees the file that calls the service for what it is.
    expect(/\bfetch\b|https?:\/\//.test(readFileSync(resolve(ROOT, 'pipeline', 'sound', 'lib', 'service.mjs'), 'utf8'))).toBe(true);
  });

  it('by reading: the command has no folder of its own for packs or for what it writes, reads the two levels and the list from the config and holds none itself, and has no row in package.json', () => {
    const source = readFileSync(COMMAND, 'utf8');
    const code = source.split('\n').filter((row) => !/^\s*(\/\/|\*|\/\*)/.test(row)).join('\n');
    expect(code).not.toMatch(/audio\/private|out\/keep/);
    expect(code).toContain('const { programLufs, truePeakMaxDb, heardAllRound } = config.mix;');
    // No level in dB or LUFS is written in it as a number: the only whole numbers it holds are counts from 0 and 1.
    expect(code.match(/-\d+(\.\d+)?/g) ?? []).toEqual([]);
    const scripts = JSON.parse(readFileSync(resolve(ROOT, 'package.json'), 'utf8')).scripts;
    expect(Object.values(scripts).filter((row) => row.includes('mix.mjs'))).toEqual([]);
  });
});
