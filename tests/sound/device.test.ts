// The device of the live voice (src/sound/device.ts) against a made-up audio context that makes no sound and only
// writes down what is made of it. Stage two of the lead's ruling of Dec 14, 2026: the device makes what the sums ask
// and nothing more, and holds no number of the mix. What is held here is what the device does with an ask; that a
// real browser's engine then gives those gains, that muffle and those sides is measured in a browser, not here.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DeviceOutput, type DeviceContext, type DeviceDoors, type DeviceParam, type Slice } from '../../src/sound/device.ts';
import type { Ask, RoomAsk } from '../../src/sound/voice.ts';

const ROOT = resolve(import.meta.dirname, '..', '..');
const TICK = 1 / 90;
const RATE = 48000;

/** A number of the made-up device: its value now, and every leading asked of it. */
class Param implements DeviceParam {
  readonly asked: [string, ...number[]][] = [];
  constructor(public value: number) {}
  setValueAtTime(value: number, at: number): void { this.asked.push(['at', value, at]); this.value = value; }
  linearRampToValueAtTime(value: number, at: number): void { this.asked.push(['lead', value, at]); this.reach = value; }
  cancelScheduledValues(from: number): void { this.asked.push(['cancel', from]); }
  /** Where the last leading goes. */
  reach: number | null = null;
}
class Node {
  readonly to: [Node | string, number | undefined, number | undefined][] = [];
  constructor(readonly kind: string) {}
  connect(to: never, output?: number, input?: number): void { this.to.push([to as Node | string, output, input]); }
  disconnect(): void { this.to.length = 0; }
}
class Source extends Node {
  buffer: unknown = null;
  loop = false;
  loopStart = 0;
  loopEnd = 0;
  readonly playbackRate = new Param(1);
  started: [number | undefined, number | undefined, number | undefined] | null = null;
  stopped: number | undefined | null = null;
  constructor() { super('source'); }
  start(when?: number, offset?: number, duration?: number): void { this.started = [when, offset, duration]; }
  stop(when?: number): void { this.stopped = when; }
}
class Gain extends Node { readonly gain = new Param(1); constructor() { super('gain'); } }
class Filter extends Node { type = ''; readonly frequency = new Param(350); constructor() { super('filter'); } }

class Context implements DeviceContext {
  state = 'suspended';
  currentTime = 10;
  readonly sampleRate = RATE;
  readonly destination = 'out';
  resumes = 0;
  /** Whether asking the device to run makes it run (a browser: only after a touch). */
  lets = true;
  readonly sources: Source[] = [];
  readonly gains: Gain[] = [];
  readonly filters: Filter[] = [];
  readonly joins: Node[] = [];
  readonly decoded: ArrayBuffer[] = [];
  async resume(): Promise<void> { this.resumes += 1; if (this.lets) this.state = 'running'; }
  async decodeAudioData(bytes: ArrayBuffer): Promise<unknown> {
    if (bytes.byteLength === 0) throw new Error('nothing to decode');
    this.decoded.push(bytes);
    return { decodedOf: bytes };
  }
  createBufferSource(): Source { const n = new Source(); this.sources.push(n); return n; }
  createGain(): Gain { const n = new Gain(); this.gains.push(n); return n; }
  createBiquadFilter(): Filter { const n = new Filter(); this.filters.push(n); return n; }
  createChannelMerger(inputs?: number): Node { const n = new Node(`join${inputs}`); this.joins.push(n); return n; }
}

/** The promises of the made-up doors have run through. */
const settled = async (): Promise<void> => { for (let i = 0; i < 8; i += 1) await Promise.resolve(); };

const SLICES = new Map<string, Slice[]>([
  ['A07', [{ file: 'pack-01.flac', startSeconds: 12, seconds: 30 }]],
  ['S01', [{ file: 'pack-01.flac', startSeconds: 50, seconds: 0.5 }, { file: 'pack-01.flac', startSeconds: 51, seconds: 0.25 }]],
  ['S02', [{ file: 'pack-02.flac', startSeconds: 3, seconds: 1 }]],
  ['S03', [{ file: 'pack-none.flac', startSeconds: 0, seconds: 1 }]],
]);
const shot: Ask = { id: 'shot', cue: 'S01', take: 0, loop: false, offsetSeconds: 0, rate: 1.03, levelDb: -6, gainLeft: 0.4, gainRight: 0.1, place: [1, 2, 3], muffleHz: null };
const bed: Ask = { id: 'bed/A07', cue: 'A07', take: 0, loop: true, offsetSeconds: 71, rate: 1, levelDb: -12, gainLeft: 0.25, gainRight: 0.25, place: null, muffleHz: 900 };

/** The limiter of the made-up device: `'stands'` at once, `'held'` until `stand()` is called, or refused in one of the ways a browser can refuse it. */
type LimiterWay = 'stands' | 'held' | 'refused' | 'throws' | 'unjoined';

function made(way: LimiterWay = 'stands'): { device: DeviceOutput; context: Context; contexts: number; asked: string[]; said: string[]; doors: DeviceDoors; count(): number; limiter: Node; limiters(): number; stand(): void } {
  const context = new Context();
  const asked: string[] = [];
  const said: string[] = [];
  let contexts = 0;
  let limiters = 0;
  const limiter = new Node('limiter');
  if (way === 'unjoined') limiter.connect = () => { throw new Error('the output takes no limiter'); };
  let stand = (): void => undefined;
  const doors: DeviceDoors = {
    context: () => { contexts += 1; return context; },
    limiter: (of) => {
      limiters += 1;
      expect(of).toBe(context);
      if (way === 'throws') throw new Error('no worklet in this browser');
      if (way === 'refused') return Promise.reject(new Error('the worklet was refused'));
      if (way === 'held') return new Promise((done) => { stand = () => done(limiter); });
      return Promise.resolve(limiter);
    },
    bytes: async (file) => { asked.push(file); return file === 'pack-none.flac' ? new ArrayBuffer(0) : new ArrayBuffer(8); },
    say: (text) => { said.push(text); },
    tickSeconds: TICK,
  };
  return { device: new DeviceOutput(SLICES, doors), context, contexts, asked, said, doors, count: () => contexts, limiter, limiters: () => limiters, stand: () => stand() };
}

/** A device whose page is touched, whose context runs and whose first pack is decoded. */
async function running(): Promise<ReturnType<typeof made>> {
  const m = made();
  m.device.start('warm', { ...bed, id: 'warm' });
  m.device.wake(true);
  await settled();
  m.device.wake();
  await settled();
  m.device.wake();
  return m;
}

describe('the device of the live voice, on a made-up audio context', () => {
  it('before the page is touched nothing is made and nothing is asked for: a loop waits, a sound that is no loop is not begun late and is counted', async () => {
    const m = made();
    m.device.start('bed/A07', bed);
    m.device.start('shot', shot);
    for (let i = 0; i < 5; i += 1) m.device.wake();
    await settled();
    expect(m.count()).toBe(0);
    expect(m.asked).toEqual([]);
    expect(m.said).toEqual([]);
    expect(m.device.counts()).toEqual({ sounding: 0, waiting: 1, begun: 0, missed: 1, silent: 0, packs: 0 });
  });

  it('at the touch the device is made once and asked to run, and the pack of what waits is asked for once; the loop begins when the device runs and the pack is decoded', async () => {
    const m = made();
    m.device.start('bed/A07', bed);
    m.context.lets = false;
    m.device.wake(true);
    await settled();
    expect(m.count()).toBe(1);
    expect(m.context.resumes).toBe(1);
    expect(m.asked).toEqual(['pack-01.flac']);
    // The pack is decoded and the device does not run yet: nothing sounds, and it is not asked again at every tick.
    for (let i = 0; i < 5; i += 1) m.device.wake();
    await settled();
    expect(m.context.resumes).toBe(1);
    expect(m.context.sources).toEqual([]);
    expect(m.device.counts()).toMatchObject({ sounding: 0, waiting: 1, begun: 0 });
    // Another touch asks again, and now the browser lets it run.
    m.context.lets = true;
    m.device.wake(true);
    await settled();
    expect(m.context.resumes).toBe(2);
    m.device.wake();
    expect(m.count()).toBe(1);
    expect(m.asked).toEqual(['pack-01.flac']);
    expect(m.context.decoded.length).toBe(1);
    expect(m.device.counts()).toEqual({ sounding: 1, waiting: 0, begun: 1, missed: 0, silent: 0, packs: 1 });
    const source = m.context.sources[0];
    // It runs round within its slice, and stands in it where the sums say, taken round the slice's own length.
    expect([source.loop, source.loopStart, source.loopEnd]).toEqual([true, 12, 42]);
    expect(source.started).toEqual([10, 12 + (71 % 30), undefined]);
  });

  it('a sound is made as it is asked: its slice, its speed, each side its gain, its muffle, and nothing softened at its beginning', async () => {
    const m = await running();
    const before = m.context.sources.length;
    m.device.start('shot', shot);
    expect(m.context.sources.length).toBe(before + 1);
    const source = m.context.sources[before];
    const filter = m.context.filters[before];
    const [left, right] = m.context.gains.slice(-2);
    const join = m.context.joins[before];
    expect(source.buffer).toEqual({ decodedOf: m.context.decoded[0] });
    expect(source.loop).toBe(false);
    expect(source.started).toEqual([10, 50, 0.5]);
    expect(source.playbackRate.value).toBe(1.03);
    expect([left.gain.value, right.gain.value]).toEqual([0.4, 0.1]);
    expect([left.gain.asked, right.gain.asked, source.playbackRate.asked]).toEqual([[], [], []]);
    // Nothing muffles it: the filter stands at all the device has, half its rate.
    expect([filter.type, filter.frequency.value]).toEqual(['lowpass', RATE / 2]);
    // The way of the sound: the source, the filter, the two gains, each to its own channel of the join, the join to the device.
    expect(source.to).toEqual([[filter, undefined, undefined]]);
    expect(filter.to).toEqual([[left, undefined, undefined], [right, undefined, undefined]]);
    expect(left.to).toEqual([[join, 0, 0]]);
    expect(right.to).toEqual([[join, 0, 1]]);
    expect(join.kind).toBe('join2');
    // The joiner goes to the limiter and to nothing else: never to the device's output.
    expect(join.to).toEqual([[m.limiter, undefined, undefined]]);
    // A sound that is muffled: its filter stands at the Hz asked; one asked above all the device has, at that.
    m.device.start('low', { ...shot, id: 'low', muffleHz: 700 });
    m.device.start('high', { ...shot, id: 'high', muffleHz: RATE });
    expect(m.context.filters.slice(-2).map((f) => f.frequency.value)).toEqual([700, RATE / 2]);
    // A sound that stands in its file already begins there, for what is left of its slice.
    m.device.start('into', { ...shot, id: 'into', offsetSeconds: 0.125 });
    expect(m.context.sources[m.context.sources.length - 1].started).toEqual([10, 50.125, 0.375]);
  });

  it('a sound that goes on is led to what is asked over one tick, and not at once', async () => {
    const m = await running();
    m.device.start('shot', shot);
    const source = m.context.sources[m.context.sources.length - 1];
    const filter = m.context.filters[m.context.filters.length - 1];
    const [left, right] = m.context.gains.slice(-2);
    m.context.currentTime = 11;
    m.device.set('shot', { ...shot, gainLeft: 0.2, gainRight: 0.3, rate: 0.97, muffleHz: 500 });
    const to = 11 + TICK;
    expect(left.gain.asked).toEqual([['cancel', 11], ['at', 0.4, 11], ['lead', 0.2, to]]);
    expect(right.gain.asked).toEqual([['cancel', 11], ['at', 0.1, 11], ['lead', 0.3, to]]);
    expect(source.playbackRate.asked).toEqual([['cancel', 11], ['at', 1.03, 11], ['lead', 0.97, to]]);
    expect(filter.frequency.asked).toEqual([['cancel', 11], ['at', RATE / 2, 11], ['lead', 500, to]]);
    // No new sound is made of it, and where it stands in its file is not told again.
    expect(source.started).toEqual([10, 50, 0.5]);
    // A set of what the device does not hold is passed by.
    expect(() => m.device.set('none', shot)).not.toThrow();
  });

  it('a sound that is ended goes to nothing over one tick and is stopped then; one that waited is let go; nothing is left', async () => {
    const m = await running();
    m.device.start('bed/A07', bed);
    const source = m.context.sources[m.context.sources.length - 1];
    const [left, right] = m.context.gains.slice(-2);
    m.context.currentTime = 12;
    m.device.end('bed/A07');
    expect(left.gain.reach).toBe(0);
    expect(right.gain.reach).toBe(0);
    expect(left.gain.asked[left.gain.asked.length - 1]).toEqual(['lead', 0, 12 + TICK]);
    expect(source.stopped).toBe(12 + TICK);
    m.device.end('warm');
    expect(m.device.counts()).toMatchObject({ sounding: 0, waiting: 0 });
    // Ended twice, or never begun: passed by.
    expect(() => m.device.end('bed/A07')).not.toThrow();
    // A loop that waits and is ended before the device runs never begins.
    const w = made();
    w.device.start('bed/A07', bed);
    w.device.end('bed/A07');
    w.device.wake(true);
    await settled();
    w.device.wake();
    expect(w.count()).toBe(0);
    expect(w.device.counts()).toEqual({ sounding: 0, waiting: 0, begun: 0, missed: 0, silent: 0, packs: 0 });
  });

  // The lead's ruling SB-62 of Dec 15, 2026, point 3 (c): for a sound that is no loop what the case above holds for a bed.
  it('a sound that is no loop and is ended is asked to stop one tick after the device\'s time at the asking, and each side goes to nothing by then', async () => {
    const m = await running();
    m.device.start('shot', shot);
    const source = m.context.sources[m.context.sources.length - 1];
    const [left, right] = m.context.gains.slice(-2);
    expect(source.loop).toBe(false);
    expect(source.stopped).toBeNull();
    m.context.currentTime = 12;
    m.device.end('shot');
    expect(source.stopped).toBe(12 + TICK);
    expect(left.gain.asked[left.gain.asked.length - 1]).toEqual(['lead', 0, 12 + TICK]);
    expect(right.gain.asked[right.gain.asked.length - 1]).toEqual(['lead', 0, 12 + TICK]);
  });

  // The lead's ruling SB-65 of Dec 15, 2026, points 3 and 8, the build of (A): the packs are asked for before any touch.
  it('asked to warm, the device asks for each file the index names exactly once, with no touch and no device made; where the doors have no decoding of their own the bytes wait for the device, and nothing is asked twice after the touch', async () => {
    const m = made();
    expect(m.device.packsSettled()).toBe(false);
    m.device.warm();
    m.device.warm();
    await settled();
    expect(m.asked).toEqual(['pack-01.flac', 'pack-02.flac', 'pack-none.flac']);
    expect(m.count()).toBe(0);
    expect(m.context.decoded.length).toBe(0);
    expect(m.said).toEqual([]);
    expect(m.device.packsSettled()).toBe(false);
    expect(m.device.counts()).toEqual({ sounding: 0, waiting: 0, begun: 0, missed: 0, silent: 0, packs: 3 });
    // At the touch the device is made, and the pack of what waits is decoded by the device itself: no file is asked for again.
    m.device.start('bed/A07', bed);
    m.device.wake(true);
    await settled();
    m.device.wake();
    expect(m.count()).toBe(1);
    expect(m.asked).toEqual(['pack-01.flac', 'pack-02.flac', 'pack-none.flac']);
    expect(m.context.decoded.length).toBe(1);
    expect(m.device.counts()).toEqual({ sounding: 1, waiting: 0, begun: 1, missed: 0, silent: 0, packs: 3 });
  });

  it('where the doors decode by themselves a warmed pack is decoded with no touch and no device made: the packs are settled when each is decoded or has failed, and after the touch a sound begins at its tick from what was decoded', async () => {
    const m = made();
    const decoded: ArrayBuffer[] = [];
    const device = new DeviceOutput(SLICES, { ...m.doors, decode: async (bytes) => { if (bytes.byteLength === 0) throw new Error('nothing to decode'); decoded.push(bytes); return { byTheDoor: bytes }; } });
    expect(device.packsSettled()).toBe(false);
    device.warm();
    expect(device.packsSettled()).toBe(false);
    await settled();
    expect(m.asked).toEqual(['pack-01.flac', 'pack-02.flac', 'pack-none.flac']);
    expect(decoded.length).toBe(2);
    expect(m.count()).toBe(0);
    expect(m.context.decoded).toEqual([]);
    // The file that cannot be decoded is said once, and it too is settled: the start is not held for it.
    expect(m.said).toEqual(['The sound pack pack-none.flac is not played: nothing to decode.']);
    expect(device.packsSettled()).toBe(true);
    expect(device.counts()).toEqual({ sounding: 0, waiting: 0, begun: 0, missed: 0, silent: 0, packs: 3 });
    // The touch, with a loop that waits: the device is made and runs, and the limiter stands.
    device.start('bed/A07', bed);
    device.wake(true);
    await settled();
    device.wake();
    // A sound that is no loop now begins at its own tick: its pack was decoded before the touch, by the door and not by the device.
    device.start('shot', shot);
    expect(device.counts()).toEqual({ sounding: 2, waiting: 0, begun: 2, missed: 0, silent: 0, packs: 3 });
    expect(m.count()).toBe(1);
    expect(m.asked.length).toBe(3);
    expect(m.context.decoded).toEqual([]);
    expect(m.context.sources.map((source) => source.buffer)).toEqual([{ byTheDoor: decoded[0] }, { byTheDoor: decoded[0] }]);
  });

  it('the takes of a cue go round those the packs hold; a cue the packs have no slice for stays silent and asks for nothing', async () => {
    const m = await running();
    for (const take of [0, 1, 2, 3]) m.device.start(`t${take}`, { ...shot, id: `t${take}`, take });
    expect(m.context.sources.slice(-4).map((s) => s.started)).toEqual([[10, 50, 0.5], [10, 51, 0.25], [10, 50, 0.5], [10, 51, 0.25]]);
    const before = m.device.counts();
    m.device.start('none', { ...shot, id: 'none', cue: 'S99' });
    expect(m.device.counts()).toEqual({ ...before, silent: 1 });
    expect(m.asked).toEqual(['pack-01.flac']);
  });

  it('a sound that is no loop and stands past the end of its slice has nothing left to sound: nothing is made, and it is no miss', async () => {
    const m = await running();
    const before = m.device.counts();
    const sources = m.context.sources.length;
    m.device.start('late', { ...shot, id: 'late', offsetSeconds: 0.5 });
    m.device.start('later', { ...shot, id: 'later', offsetSeconds: 3 });
    expect(m.context.sources.length).toBe(sources);
    expect(m.device.counts()).toEqual(before);
  });

  it('a sound of another pack whose file is not yet decoded: the pack is asked for, a sound that is no loop is counted as missed, and the next one of that pack sounds', async () => {
    const m = await running();
    m.device.start('other', { ...shot, id: 'other', cue: 'S02' });
    expect(m.asked).toEqual(['pack-01.flac', 'pack-02.flac']);
    expect(m.device.counts()).toMatchObject({ missed: 1, packs: 2 });
    await settled();
    const sources = m.context.sources.length;
    m.device.start('other2', { ...shot, id: 'other2', cue: 'S02' });
    expect(m.context.sources.length).toBe(sources + 1);
    expect(m.context.sources[sources].started).toEqual([10, 3, 1]);
    expect(m.asked).toEqual(['pack-01.flac', 'pack-02.flac']);
  });

  it('while the ticks it hears of are gone, a sound that is no loop is not begun and is counted; a loop begins', async () => {
    const m = await running();
    const sources = m.context.sources.length;
    m.device.past = true;
    m.device.start('gone', { ...shot, id: 'gone' });
    m.device.start('bed/A07', bed);
    m.device.past = false;
    expect(m.context.sources.length).toBe(sources + 1);
    expect(m.context.sources[sources].loop).toBe(true);
    expect(m.device.counts()).toMatchObject({ missed: 1, sounding: 2 });
  });

  it('a pack that cannot be had, and a device that cannot be made, are said once and stay silent: nothing is thrown', async () => {
    const m = await running();
    for (const id of ['a', 'b', 'c']) m.device.start(id, { ...bed, id, cue: 'S03' });
    await settled();
    m.device.wake();
    await settled();
    expect(m.said).toEqual(['The sound pack pack-none.flac is not played: nothing to decode.']);
    expect(m.asked.filter((f) => f === 'pack-none.flac').length).toBe(1);
    expect(m.device.counts()).toMatchObject({ sounding: 1, waiting: 3 });
    // No device: said once, asked for once, and every sound waits or is missed.
    const said: string[] = [];
    let tries = 0;
    const none = new DeviceOutput(SLICES, { context: () => { tries += 1; throw new Error('this browser has none'); }, limiter: () => Promise.reject(new Error('never asked')), bytes: async () => new ArrayBuffer(8), say: (t) => { said.push(t); }, tickSeconds: TICK });
    none.start('bed/A07', bed);
    none.wake(true);
    none.start('shot', shot);
    none.wake();
    none.wake(true);
    expect(tries).toBe(1);
    expect(said).toEqual(["The world's sound is not played: this browser has none."]);
    expect(none.counts()).toEqual({ sounding: 0, waiting: 1, begun: 0, missed: 1, silent: 0, packs: 0 });
  });

  it('the room is kept as it was last asked and nothing is made of it: no ring is made until its level is a number of the config', async () => {
    const m = await running();
    const nodes = [m.context.sources.length, m.context.gains.length, m.context.filters.length, m.context.joins.length];
    const room: RoomAsk = { unit: 'gate', floor: 'stone', ringSeconds: 1.9, firstEchoSeconds: 0.03 };
    expect(m.device.roomAsked()).toBeNull();
    m.device.room(room);
    expect(m.device.roomAsked()).toEqual(room);
    m.device.room(null);
    expect(m.device.roomAsked()).toBeNull();
    expect([m.context.sources.length, m.context.gains.length, m.context.filters.length, m.context.joins.length]).toEqual(nodes);
  });

  it('the limiter stands at the end: every joiner goes to the limiter and to nothing else, and the limiter alone goes to the output, asked for once', async () => {
    const m = await running();
    m.device.start('bed/A07', bed);
    m.device.start('shot', shot);
    m.device.start('low', { ...shot, id: 'low', muffleHz: 700 });
    m.device.start('other', { ...bed, id: 'other', cue: 'S02' });
    await settled();
    for (let i = 0; i < 5; i += 1) m.device.wake();
    m.device.wake(true);
    await settled();
    expect(m.context.joins.length).toBe(5);
    for (const join of m.context.joins) expect(join.to).toEqual([[m.limiter, undefined, undefined]]);
    expect(m.limiter.to).toEqual([['out', undefined, undefined]]);
    // By the whole graph: one edge reaches the output, and it is the limiter's; only joiners reach the limiter.
    const nodes: Node[] = [...m.context.sources, ...m.context.gains, ...m.context.filters, ...m.context.joins, m.limiter];
    const edges = nodes.flatMap((from) => from.to.map(([to]) => ({ from, to })));
    expect(edges.filter((e) => e.to === 'out').map((e) => e.from)).toEqual([m.limiter]);
    expect(edges.filter((e) => e.to === m.limiter).map((e) => e.from)).toEqual(m.context.joins);
    expect(m.limiters()).toBe(1);
    expect(m.said).toEqual([]);
  });

  it('no limiter, no sound: until the limiter stands nothing is joined to the output, no pack is asked for and nothing sounds; a loop waits and begins when it stands', async () => {
    const m = made('held');
    m.device.start('bed/A07', bed);
    m.device.wake(true);
    await settled();
    m.device.start('shot', shot);
    for (let i = 0; i < 5; i += 1) m.device.wake();
    await settled();
    // The device is made, asked to run and runs; the limiter is asked for once; and nothing else is done.
    expect([m.count(), m.limiters(), m.context.resumes, m.context.state]).toEqual([1, 1, 1, 'running']);
    expect(m.asked).toEqual([]);
    expect([m.context.sources.length, m.context.gains.length, m.context.filters.length, m.context.joins.length]).toEqual([0, 0, 0, 0]);
    expect(m.limiter.to).toEqual([]);
    expect(m.device.counts()).toEqual({ sounding: 0, waiting: 1, begun: 0, missed: 1, silent: 0, packs: 0 });
    // It stands: it is joined to the output, the pack of what waits is asked for, and the loop begins through it.
    m.stand();
    await settled();
    expect(m.limiter.to).toEqual([['out', undefined, undefined]]);
    expect(m.asked).toEqual(['pack-01.flac']);
    m.device.wake();
    expect(m.device.counts()).toEqual({ sounding: 1, waiting: 0, begun: 1, missed: 1, silent: 0, packs: 1 });
    expect(m.context.joins.map((join) => join.to)).toEqual([[[m.limiter, undefined, undefined]]]);
    expect(m.said).toEqual([]);
  });

  for (const [way, why] of [['refused', 'the worklet was refused'], ['throws', 'no worklet in this browser'], ['unjoined', 'the output takes no limiter']] as const) {
    it(`no limiter, no sound: a limiter that cannot be made (${way}) leaves the device silent, with words said once, and nothing reaches the output by another way`, async () => {
      const m = made(way);
      m.device.start('bed/A07', bed);
      m.device.wake(true);
      await settled();
      m.device.start('shot', shot);
      m.device.start('other', { ...bed, id: 'other', cue: 'S02' });
      for (let i = 0; i < 5; i += 1) m.device.wake();
      m.device.wake(true);
      await settled();
      m.device.wake(true);
      m.device.set('bed/A07', { ...bed, gainLeft: 1 });
      m.device.end('other');
      await settled();
      expect(m.said).toEqual([`The world's sound is not played: its limiter could not be made, and without it no sound is let out: ${why}.`]);
      // Nothing was made that sounds, and no edge reaches the output: not the limiter's, and no other.
      expect([m.context.sources.length, m.context.gains.length, m.context.filters.length, m.context.joins.length]).toEqual([0, 0, 0, 0]);
      expect(m.limiter.to).toEqual([]);
      // No pack is asked for, the limiter is not asked for again, and the device is asked to run no more than at its making.
      expect(m.asked).toEqual([]);
      expect([m.count(), m.limiters(), m.context.resumes]).toEqual([1, 1, 1]);
      expect(m.device.counts()).toEqual({ sounding: 0, waiting: 1, begun: 0, missed: 1, silent: 0, packs: 0 });
    });
  }

  it('a device handed no length of a tick is refused', () => {
    const m = made();
    expect(() => new DeviceOutput(SLICES, { ...m.doors, tickSeconds: 0 })).toThrow(/length of a tick/);
  });
});

describe('the text of the device', () => {
  const text = readFileSync(resolve(ROOT, 'src/sound/device.ts'), 'utf8');
  const code = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, '');
  const bare = code.replace(/'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`|"(?:[^"\\\n]|\\.)*"/g, "''");

  it('holds no number of the mix: the only numbers written in it are 0 and 1, the two sides as the device counts its channels', () => {
    const numbers = [...new Set([...bare.matchAll(/(?<![A-Za-z_$.\d])\d+(?:\.\d+)?(?:e[+-]?\d+)?(?![A-Za-z_$\d])/g)].map((m) => m[0]))].sort();
    expect(numbers).toEqual(['0', '1']);
    // Broken: a level written into it would be found by the same reading.
    expect([...'gain.value = 0.5;'.matchAll(/(?<![A-Za-z_$.\d])\d+(?:\.\d+)?(?:e[+-]?\d+)?(?![A-Za-z_$\d])/g)].map((m) => m[0])).toEqual(['0.5']);
  });

  it('reaches for the layer and the sums as types alone, names no door of a browser itself, reads no clock of the machine and draws no chance', () => {
    const imports = [...code.matchAll(/^\s*import\s+(type\s+)?[^;]*?from\s+'([^']+)';/gm)].map((m) => ({ typeOnly: m[1] !== undefined, from: m[2] }));
    expect(imports).toEqual([{ typeOnly: true, from: './live.ts' }, { typeOnly: true, from: './voice.ts' }]);
    for (const word of [/AudioContext/, /\bfetch\b/, /\bwindow\b/, /\bdocument\b/, /\bnavigator\b/, /\bglobalThis\b/, /\bDate\b/, /\bperformance\b/, /Math\.random/, /\bsetTimeout\b/, /\bsetInterval\b/, /\bconsole\b/, /\bimport\s*\(/]) {
      expect(code, String(word)).not.toMatch(word);
    }
    // What the sums give is taken as it is: no level, side or distance is worked out from a place or from dB.
    expect(code).not.toMatch(/\.place\b|levelDb|Math\.(pow|log|exp|sqrt|hypot|sin|cos|atan)/);
  });

  it('names the output of the device once: where the limiter is joined to it, and nowhere a sound is', () => {
    const reading = (of: string): string[] => [...of.matchAll(/^.*\.destination\b.*$/gm)].map((m) => m[0].trim());
    expect(reading(code)).toEqual(['limiter.connect(context.destination as never);']);
    // Broken: a joiner led to the output beside the limiter would be found by the same reading.
    expect(reading(`${code}\n      join.connect(context.destination as never);`).length).toBe(2);
  });
});
