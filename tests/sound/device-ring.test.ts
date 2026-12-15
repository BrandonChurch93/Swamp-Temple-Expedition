// The room's ring in the device of the live voice (src/sound/device.ts; the lead's ruling SB-39 of Dec 14, 2026,
// point 5), against a made-up audio context that makes no sound and only writes down what is made of it and what
// is joined to what. Every number of a ring here is the test's own, handed in by the door. That a real browser's
// engine then rings so is not measured here, and how a ring sounds is held nowhere: nobody has listened.
import { describe, expect, it } from 'vitest';
import { DeviceOutput, type DeviceContext, type DeviceDoors, type DeviceParam, type DeviceRing, type Slice } from '../../src/sound/device.ts';
import type { Ask, RoomAsk } from '../../src/sound/voice.ts';

const TICK = 1 / 90;
const NOW = 10;

class Param implements DeviceParam {
  readonly asked: [string, ...number[]][] = [];
  constructor(public value: number) {}
  setValueAtTime(value: number, at: number): void { this.asked.push(['at', value, at]); this.value = value; }
  linearRampToValueAtTime(value: number, at: number): void { this.asked.push(['lead', value, at]); }
  cancelScheduledValues(from: number): void { this.asked.push(['cancel', from]); }
  /** Where and by when the last leading goes; null where none was asked. */
  get led(): [number, number] | null {
    const last = this.asked.filter((a) => a[0] === 'lead').at(-1);
    return last === undefined ? null : [last[1], last[2]];
  }
}
class Node {
  readonly to: (Node | string)[] = [];
  readonly gain = new Param(1);
  readonly delayTime = new Param(0);
  readonly frequency = new Param(350);
  readonly playbackRate = new Param(1);
  type = '';
  buffer: unknown = null;
  loop = false;
  loopStart = 0;
  loopEnd = 0;
  constructor(readonly kind: string, readonly most: number | undefined = undefined) {}
  connect(to: never): void { this.to.push(to as Node | string); }
  disconnect(): void { this.to.length = 0; }
  start(): void { /* nothing sounds here */ }
  stop(): void { /* nothing sounds here */ }
}
/** A made-up context that gives no delay, as the made-up contexts of the other files. */
class Plain implements DeviceContext {
  state = 'suspended';
  currentTime = NOW;
  readonly sampleRate = 48000;
  readonly destination = 'out';
  readonly nodes: Node[] = [];
  protected node(kind: string, most?: number): Node { const n = new Node(kind, most); this.nodes.push(n); return n; }
  async resume(): Promise<void> { this.state = 'running'; }
  async decodeAudioData(bytes: ArrayBuffer): Promise<unknown> { return { decodedOf: bytes }; }
  createBufferSource(): Node { return this.node('source'); }
  createGain(): Node { return this.node('gain'); }
  createBiquadFilter(): Node { return this.node('filter'); }
  createChannelMerger(): Node { return this.node('join'); }
  of(kind: string): Node[] { return this.nodes.filter((n) => n.kind === kind); }
}
/** One that gives a delay, as a browser's does. */
class WithDelay extends Plain {
  /** What asking for a delay throws, where it throws. */
  refuses: string | null = null;
  createDelay(maxSeconds?: number): Node {
    if (this.refuses !== null) throw new Error(this.refuses);
    return this.node('delay', maxSeconds);
  }
}

const settled = async (): Promise<void> => { for (let i = 0; i < 8; i += 1) await Promise.resolve(); };
const SLICES = new Map<string, Slice[]>([['A07', [{ file: 'pack-01.flac', startSeconds: 12, seconds: 30 }]]]);
const bed: Ask = { id: 'bed/A07', cue: 'A07', take: 0, loop: true, offsetSeconds: 0, rate: 1, levelDb: -12, gainLeft: 0.25, gainRight: 0.25, place: null, muffleHz: null };
const HALL: RoomAsk = { unit: 'roots', floor: 'stone', ringSeconds: 5.6, firstEchoSeconds: 0.016 };
const GATE: RoomAsk = { unit: 'gate', floor: 'stone', ringSeconds: 0.37, firstEchoSeconds: 0.024 };
const RINGS: Record<string, DeviceRing> = { roots: { delaySeconds: 0.016, feedback: 0.98, firstEcho: 0.05 }, gate: { delaySeconds: 0.024, feedback: 0.63, firstEcho: 0.19 } };

function made(context: Plain, ring: DeviceDoors['ring'] | 'none' = (room) => RINGS[room.unit]): { device: DeviceOutput; limiter: Node; said: string[]; asks: RoomAsk[]; run(): Promise<void> } {
  const limiter = new Node('limiter');
  const said: string[] = [];
  const asks: RoomAsk[] = [];
  const doors: DeviceDoors = {
    context: () => context,
    limiter: () => Promise.resolve(limiter as never),
    bytes: async () => new ArrayBuffer(8),
    say: (text) => { said.push(text); },
    tickSeconds: TICK,
    ...(ring === 'none' ? {} : { ring: (room: RoomAsk) => { asks.push(room); return ring!(room); } }),
  };
  const device = new DeviceOutput(SLICES, doors);
  /** The page is touched, the context runs, the limiter stands and the bed's pack is decoded. */
  const run = async (): Promise<void> => {
    device.start('bed/A07', bed);
    device.wake(true);
    await settled();
    device.wake();
    await settled();
    device.wake();
  };
  return { device, limiter, said, asks, run };
}

describe('the room\'s ring in the device, on a made-up audio context', () => {
  it('with no door for the ring no ring is made, though the context gives a delay: no delay, no gain but each sound\'s two, and the joiner goes to the limiter alone', async () => {
    const context = new WithDelay();
    const m = made(context, 'none');
    m.device.room(HALL);
    await m.run();
    m.device.room(GATE);
    expect(context.of('delay')).toEqual([]);
    expect(context.of('gain').length).toBe(2);
    expect(context.of('join')[0].to).toEqual([m.limiter]);
    expect(m.device.rung()).toBe(0);
    expect(m.device.roomAsked()).toEqual(GATE);
    expect(m.said).toEqual([]);
  });

  it('on a context that gives no delay no ring is made and nothing is said: the device sounds as it did without one', async () => {
    const context = new Plain();
    const m = made(context);
    m.device.room(HALL);
    await m.run();
    expect(context.of('gain').length).toBe(2);
    expect(context.of('join')[0].to).toEqual([m.limiter]);
    expect(m.asks).toEqual([]);
    expect(m.device.rung()).toBe(0);
    expect(m.said).toEqual([]);
    expect(m.device.counts().sounding).toBe(1);
  });

  it('a room asked before the page is touched makes nothing; once the limiter stands its ring is made of the door\'s three numbers: a send led from 0 to 1 over one tick, one delay fed back through a gain, and one gain from the delay to the limiter and nowhere else', async () => {
    const context = new WithDelay();
    const m = made(context);
    m.device.room(HALL);
    expect(context.nodes).toEqual([]);
    expect(m.asks).toEqual([]);
    await m.run();
    expect(m.asks).toEqual([HALL]);
    expect(m.device.rung()).toBe(1);
    const [delay] = context.of('delay');
    expect(context.of('delay').length).toBe(1);
    expect([delay.most, delay.delayTime.value]).toEqual([0.016, 0.016]);
    // The gains in the order they were made: the bus, the room's send, its feedback, its first echo; then the bed's two sides.
    const [bus, send, back, echo, ...sides] = context.of('gain');
    expect(sides.length).toBe(2);
    expect(bus.gain.value).toBe(1);
    expect(bus.to).toEqual([send]);
    expect(send.to).toEqual([delay]);
    expect(send.gain.asked).toEqual([['cancel', NOW], ['at', 0, NOW], ['lead', 1, NOW + TICK]]);
    expect(delay.to).toEqual([back, echo]);
    expect(back.to).toEqual([delay]);
    expect(back.gain.value).toBe(0.98);
    expect(echo.gain.value).toBe(0.05);
    expect(echo.to).toEqual([m.limiter]);
    // The one way out: nothing of the ring is joined to the device's output, and the limiter alone is.
    for (const node of context.nodes) expect(node.to, node.kind).not.toContain('out');
    expect(m.limiter.to).toEqual(['out']);
    expect(m.said).toEqual([]);
  });

  it('every sound\'s joiner goes to the limiter and to the bus of the rings, each once', async () => {
    const context = new WithDelay();
    const m = made(context);
    await m.run();
    m.device.start('second', { ...bed, id: 'second' });
    m.device.wake();
    const bus = context.of('gain')[0];
    expect(context.of('join').length).toBe(2);
    for (const join of context.of('join')) expect(join.to).toEqual([m.limiter, bus]);
    // No room is asked yet: the bus goes nowhere, and no delay is made.
    expect(bus.to).toEqual([]);
    expect(context.of('delay')).toEqual([]);
    expect(m.device.rung()).toBe(0);
  });

  it('at a change of room the send of the room left is led to 0 over one tick and the send of the room entered to 1; a room entered again has its ring already; with no room every send is led to 0', async () => {
    const context = new WithDelay();
    const m = made(context);
    m.device.room(HALL);
    await m.run();
    const sendOf = (delay: Node): Node => context.of('gain').find((g) => g.to.includes(delay))!;
    const hall = sendOf(context.of('delay')[0]);
    context.currentTime = 20;
    m.device.room(GATE);
    expect(context.of('delay').length).toBe(2);
    const gate = sendOf(context.of('delay')[1]);
    expect(hall.gain.led).toEqual([0, 20 + TICK]);
    expect(gate.gain.led).toEqual([1, 20 + TICK]);
    expect(context.of('delay')[1].delayTime.value).toBe(0.024);
    // The room left still rings out: its delay, its feedback and its way to the limiter stand as made.
    expect(context.of('delay')[0].to.length).toBe(2);
    context.currentTime = 30;
    m.device.room(HALL);
    expect(context.of('delay').length).toBe(2);
    expect(m.asks).toEqual([HALL, GATE]);
    expect(hall.gain.led).toEqual([1, 30 + TICK]);
    expect(gate.gain.led).toEqual([0, 30 + TICK]);
    context.currentTime = 40;
    m.device.room(null);
    expect(hall.gain.led).toEqual([0, 40 + TICK]);
    // A send that is led to 0 already is not led again.
    expect(gate.gain.led).toEqual([0, 30 + TICK]);
    // The same room on another floor is another ring.
    m.device.room({ ...HALL, floor: 'water', ringSeconds: 6.4 });
    expect(context.of('delay').length).toBe(3);
    expect(m.device.rung()).toBe(3);
    expect(m.said).toEqual([]);
  });

  it('a ring that cannot be made is said once, no ring is tried again, and the sounds sound on through the limiter', async () => {
    const context = new WithDelay();
    context.refuses = 'no delay today';
    const m = made(context);
    m.device.room(HALL);
    await m.run();
    m.device.room(GATE);
    m.device.room(HALL);
    expect(m.said).toEqual(["The room's ring is not made: no delay today."]);
    expect(m.asks).toEqual([HALL]);
    expect(m.device.rung()).toBe(0);
    expect(m.device.counts().sounding).toBe(1);
    expect(context.of('join')[0].to[0]).toBe(m.limiter);
  });
});
