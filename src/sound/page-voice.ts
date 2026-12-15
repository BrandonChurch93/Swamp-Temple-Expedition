// The live voice on the page: the sums (./voice.ts), read from the walk (./of-walk.ts), joined by the one layer
// (./live.ts) to the device (./device.ts). Nothing of the mix is worked out here: this file makes the walk's world
// as the page makes it, hands every tick to the layer, and gives the device its doors to the browser.
//
// THE WORLD is made from the same sources and the same systems as the page's own (../capture/walked.ts), so the
// state the page hands over is read by the table it was made by. The numbers of the sums come from the page's cut
// of the config (./config-paths.ts); the limiter's are among them, and are handed to the limiter's door with the
// device's context (./limiter.ts: the limiter stands at the device's end, and without it nothing sounds). So is the
// level of a room's ring: the device is handed the ring of a room asked as the sum gives it (./ring.ts).
//
// THE TICKS. The layer is handed the ticks in their order. A tick that is not the one after the last one handed (the
// walk was begun anew, or a tick was not handed) ends every sound and begins the voice anew from its seeded stream.
// A state that is not the walk's (the stand-in scene has another) is passed by.
//
// A FAULT NEVER STOPS THE WALK. What the sums or the device throw is said once and the voice is let go: the page
// goes on in silence. What the sums leave out and name without throwing (a bed the list calls placed that no place
// is handed in for) is not said on the page: it is kept by its wording and counted, for whoever asks, and it is
// held in the tests and in audio/records/live-voice.md.
import type { TickEvent, World, WorldState } from '../walk/contract.ts';
import type { WalkSources } from '../walk/sources.ts';
import { makeWorld } from '../walk/state.ts';
import { gatherSystems } from '../walk/systems.ts';
import { PACKS_ADDRESS, readPackIndex } from '../capture/cue-sound.ts';
import { Stream } from '../core/random.ts';
import { DeviceOutput, type DeviceContext, type DeviceCounts, type DeviceDoors, type DeviceNode, type Slice } from './device.ts';
import type { LimiterNumbers } from './limiter.ts';
import { LiveVoice } from './live.ts';
import { voiceTickOf, voiceWorldOf } from './of-walk.ts';
import { ringOf } from './ring.ts';

/** The name of the voice's seeded stream. */
export const VOICE_STREAM = 'sound/voice';

/** What the page hands over at a tick (../capture/interface.ts, stepped). */
export type Stepped = (tick: number, state: unknown, events: readonly unknown[]) => void;

/** What the page's voice has done, counted. */
export interface PageVoiceCounts extends DeviceCounts {
  /** Ticks handed to the layer. */
  ticks: number;
  /** Times the voice was begun: the first, and each time anew. */
  voices: number;
  /** Sounds that gave way to the bound of voices. */
  gaveWay: number;
  /** True once a fault has let the voice go. */
  letGo: boolean;
  /** What the sums left out and named, by its wording (the tick taken out of it), with the count of ticks. */
  leftOut: Record<string, number>;
}

export interface PageVoice {
  stepped: Stepped;
  /** The visitor has touched the page: from now the device may sound. */
  touched(): void;
  /** Ticks that passed before the voice was there are handed in their order, as ticks that are gone. */
  gone(ticks: readonly (readonly [number, unknown, readonly unknown[]])[]): void;
  counts(): PageVoiceCounts;
  /**
   * Asks for every file the pack index names, once each, before any touch and before any sound is wanted; no
   * device is made for it. A voice that has no such thing is asked for nothing.
   */
  warm?(): void;
  /**
   * True once nothing of the packs is on its way any more: each file is decoded or has failed, or the voice was
   * let go. A voice that has no such thing is taken as settled.
   */
  settled?(): boolean;
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Whether a state is the walk's: it holds the tick and the walker's row of the table. */
export function isWalkState(state: unknown): state is WorldState {
  if (!isRecord(state) || typeof state.tick !== 'number' || !isRecord(state.walker)) return false;
  const table = state.walker.table;
  return isRecord(table) && typeof table.at === 'string';
}

/** The tick a fault names is not what makes it another fault. */
const wordingOf = (fault: string): string => fault.replace(/tick [0-9]+/g, 'tick N');

/** The doors of the page's voice: the device's, but for the tick's length, which is the walk's; the limiter's door is handed the limiter's numbers too. */
export interface VoiceDoors extends Omit<DeviceDoors, 'tickSeconds' | 'limiter'> {
  /** Makes the limiter of a context with these numbers: one node that takes both channels in and gives both out. */
  limiter(context: DeviceContext, numbers: LimiterNumbers): Promise<DeviceNode>;
}

/** The voice of a walk, on a device with these doors. `slices`: the slices of each cue, as the pack index has them. */
export function pageVoice(world: World, slices: ReadonlyMap<string, readonly Slice[]>, seed: number, doors: VoiceDoors): PageVoice {
  const said = new Set<string>();
  const say = (text: string): void => {
    const wording = wordingOf(text);
    if (said.has(wording)) return;
    said.add(wording);
    doors.say(text);
  };
  const voiceWorld = voiceWorldOf(world);
  const device = new DeviceOutput(slices, { ...doors, say, tickSeconds: world.tickSeconds, limiter: (context) => doors.limiter(context, voiceWorld.numbers.limiter), ring: (room) => ringOf(room, voiceWorld.numbers.ring) });
  let voice: LiveVoice | null = null;
  let last: number | null = null;
  let letGo = false;
  let ticks = 0;
  let voices = 0;
  let gaveWay = 0;
  const leftOut = new Map<string, number>();
  const guarded = (what: () => void): void => {
    if (letGo) return;
    try {
      what();
    } catch (e) {
      letGo = true;
      say(`The world's sound has stopped: ${e instanceof Error ? e.message : String(e)}.`);
      try {
        voice?.end();
      } catch {
        // The voice is let go as it is.
      }
    }
  };
  const stepped: Stepped = (_tick, state, events) => guarded(() => {
    if (!isWalkState(state)) return;
    if (voice === null || last === null || state.tick !== last + 1) {
      voice?.end();
      voice = new LiveVoice(voiceWorld, new Stream(seed, VOICE_STREAM), device);
      voices += 1;
    }
    last = state.tick;
    const voiced = voice.after(voiceTickOf(world, state, events as readonly TickEvent[]));
    ticks += 1;
    gaveWay += voiced.gaveWay.length;
    for (const fault of voiced.faults) leftOut.set(wordingOf(fault), (leftOut.get(wordingOf(fault)) ?? 0) + 1);
    device.wake();
  });
  return {
    stepped,
    touched: () => guarded(() => device.wake(true)),
    gone: (all) => {
      device.past = true;
      for (const [tick, state, events] of all) stepped(tick, state, events);
      device.past = false;
    },
    counts: () => ({ ...device.counts(), ticks, voices, gaveWay, letGo, leftOut: Object.fromEntries(leftOut) }),
    warm: () => guarded(() => device.warm()),
    settled: () => letGo || device.packsSettled(),
  };
}

/** What of the browser the page's voice asks for: handed in, so that this file asks for nothing by a name of its own. */
export interface Browser {
  /** Makes an audio context. */
  context(): DeviceContext;
  /** Makes the limiter of a context with these numbers (./limiter-node.ts): a sound worklet. */
  limiter(context: DeviceContext, numbers: LimiterNumbers): Promise<DeviceNode>;
  /** The bytes that stand at an address of the site. */
  bytes(address: string): Promise<ArrayBuffer>;
  /**
   * Decodes the bytes of a pack at this rate of frames with no audio context that sounds, and so with no touch.
   * Where the browser has no such thing, a pack is decoded by the device's own context, after the touch.
   */
  decode?(bytes: ArrayBuffer, sampleRate: number): Promise<unknown>;
  /** Tells `then` at each touch of the visitor's (a pointer pressed, a key pressed, a click: ./page.ts, atTouch). */
  atTouch(then: () => void): void;
}

/**
 * The page's voice with the page's own things: the sources the build handed over (vite.config.ts, showcaseWorld),
 * the systems of the folders, and the pack index the repo holds (audio/packs.json, text, taken into the code at
 * build time). Answers null where the index names no slice: a silent world, and then nothing is ever asked for.
 */
export function voiceOfPage(sources: WalkSources, packIndex: unknown, browser: Browser, say: (text: string) => void): PageVoice | null {
  const slices = readPackIndex(packIndex);
  if (slices.size === 0) return null;
  const world = makeWorld(sources, gatherSystems());
  // The rate of frames the index names for its packs: what the browser's own decoding is handed with the bytes.
  const sampleRate = isRecord(packIndex) && typeof packIndex.sampleRate === 'number' && packIndex.sampleRate > 0 ? packIndex.sampleRate : null;
  const own = browser.decode;
  const decode = own !== undefined && sampleRate !== null ? (bytes: ArrayBuffer): Promise<unknown> => own.call(browser, bytes, sampleRate) : undefined;
  const voice = pageVoice(world, slices, sources.config.seed, { context: browser.context, limiter: browser.limiter, bytes: (file) => browser.bytes(`${PACKS_ADDRESS}${file}`), ...(decode !== undefined ? { decode } : {}), say });
  browser.atTouch(voice.touched);
  return voice;
}
