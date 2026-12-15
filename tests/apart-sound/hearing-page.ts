// The page's side of the hearing (./hearing-browser.test.mjs): what runs in the browser. The test hands this file
// and the files of src/ it reads to an empty page, each as the tree has it; it stands in no built site.
//
// It joins the sums of the live voice (src/sound/voice.ts, through the layer src/sound/live.ts) to the device
// (src/sound/device.ts) as src/sound/page-voice.ts joins them, with these doors:
//   the audio context is the browser's own, made when the device asks for it and not before, with one thing
//   changed: what the device takes for its output is a node of this file, which feeds the browser's output and two
//   meters, one a side. Nothing else stands between the device and the browser;
//   the limiter is the page's own (src/sound/limiter-node.ts): a sound worklet whose module the browser loads from
//   the address the module itself tells (src/sound/limiter-worklet.ts), with the config's numbers. The device joins
//   it, and it alone, to its output: so THE METERS STAND BEHIND THE LIMITER, and read what would leave the page;
//   the bytes of the one pack are a tone made here by code: a file of silence, a tone, silence, a second tone, in
//   whole numbers at full scale. No kept sound, no bought sound, no pack, nothing of a sound model;
//   the touch is the browser's own: a key or a button pressed; the door listens by src/sound/page.ts itself (atTouch).
// The world of the voice is made up: one bed that runs round, placed where the tick says, and one cue that does not.
// Where the test hands places of life in (`life`, below), the world holds them too; with none handed in it holds none,
// as it did before there were any. Each cue of such a place is given a row and the cue's slice of the pack.
// The numbers are the config's, handed in. The walk's own world (src/sound/page-voice.ts, src/sound/of-walk.ts) is
// not here: it is held without a browser in ./page-voice.test.ts, and in the built site by the runner's files.
//
// THE METERS. A meter keeps the last window of its side's samples. A reading cuts the window into blocks of one
// tick's length and fits the two tones of the file to each block, so each tone is given at its own size whatever
// the other does. Nothing is drawn and nothing is written to a file. A model cannot hear: what is read here is a
// level, and how anything sounds is not said.
//
// THE CLOCK. The hearing waits on the device's own clock (the audio context's) and on nothing else.
//
// PAST THE SUMS (ask, endAsks, below): for the limiter's cases the device itself is asked for loops of the file's
// tones at sizes the sums never ask, several of one phase, so that their plain sum stands over the ceiling.
//
// THE DOOR (door, below) is the page's own, src/sound/page.ts, with the hearing behind it in place of the walk's
// voice. The page's own maker of the voice stands in that file and is never called here.
import { Stream } from '../../src/core/random.ts';
import type { Bed } from '../../src/sound/beds.ts';
import { DeviceOutput, type DeviceContext, type Slice } from '../../src/sound/device.ts';
import type { LifePlace } from '../../src/sound/life.ts';
import { limiterNode } from '../../src/sound/limiter-node.ts';
import { address as limiterAddress } from '../../src/sound/limiter-worklet.ts';
import { LiveVoice } from '../../src/sound/live.ts';
import { atTouch, liveSound } from '../../src/sound/page.ts';
import type { PageVoice } from '../../src/sound/page-voice.ts';
import { soundNumbers } from '../../src/sound/numbers.ts';
import { OUTSIDE_BED } from '../../src/sound/triggers.ts';
import type { Ask, CueRow, VoiceTick, VoiceWorld } from '../../src/sound/voice.ts';
import type { TickEvent, Vec3 } from '../../src/walk/contract.ts';

/** The made-up world: its unit, its bed, its cue, its pack. */
export const UNIT = 'here';
const ELSEWHERE = 'elsewhere';
export const BED = 'T01';
export const SHOT = 'T02';
export const PACK = 'tone.wav';
/** The pack's file, in seconds: silence, the bed's tone, silence, the cue's tone. */
export const LAYOUT = { rate: 48000, silence: 0.25, bedSeconds: 1, bedHz: 480, shotSeconds: 0.25, shotHz: 960 } as const;
const TICKS_A_SECOND = 60;
const TICK_SECONDS = 1 / TICKS_A_SECOND;
const FULL_SCALE = 32767;
/**
 * How far ahead of the browser's own clock the clock that the device reads is held while loops are asked in one turn,
 * in seconds (the lead's ruling SB-23 of Dec 14, 2026, point 2). The test page's own number and no number of the build:
 * long enough that every loop of the turn is begun before the browser's clock comes to it, short beside the half second
 * the hearing then watches. Why it is held: src/sound/device.ts begins each sound by itself at the clock as it reads it
 * at that moment (read from the source), so sounds asked in one turn may begin in different blocks of the browser.
 * MEASURED Dec 14, 2026: case (e) was red in 3 of 22 runs of the hearing alone. That its four loud loops were not of one
 * phase in those runs is what the sums fit, the blocks themselves not seen (audio/records/live-voice.md, 8). Held, they
 * are all handed one time.
 */
const HELD_AHEAD_SECONDS = 0.1;
const WINDOW = 32768;

/** The tone, as the bytes of a WAV file of one channel in whole numbers of 16 bits. */
export function toneBytes(): ArrayBuffer {
  const { rate, silence, bedSeconds, bedHz, shotSeconds, shotHz } = LAYOUT;
  const parts: [number, number][] = [[silence, 0], [bedSeconds, bedHz], [silence, 0], [shotSeconds, shotHz]];
  const samples = parts.reduce((sum, [seconds]) => sum + Math.round(seconds * rate), 0);
  const bytes = new ArrayBuffer(44 + samples * 2);
  const view = new DataView(bytes);
  const text = (at: number, word: string): void => { for (let i = 0; i < word.length; i += 1) view.setUint8(at + i, word.charCodeAt(i)); };
  text(0, 'RIFF'); view.setUint32(4, 36 + samples * 2, true); text(8, 'WAVE'); text(12, 'fmt '); view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); view.setUint16(22, 1, true); view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  text(36, 'data'); view.setUint32(40, samples * 2, true);
  let at = 44;
  for (const [seconds, hz] of parts) {
    const count = Math.round(seconds * rate);
    for (let i = 0; i < count; i += 1, at += 2) view.setInt16(at, hz === 0 ? 0 : Math.round(FULL_SCALE * Math.sin((2 * Math.PI * hz * i) / rate)), true);
  }
  return bytes;
}

/** One tone in one window, block by block: the smallest and the largest size, and how many blocks stand at half the largest or over. */
export interface Tone { low: number; high: number; blocks: number }
/** What one meter read over one window: the highest sample, the root of the mean square, and each tone by itself. */
export interface Read { peak: number; rms: number; bed: Tone; shot: Tone }
/** What both meters read, window by window; `atSeconds`: the device's clock at each reading. */
export interface Heard { left: Read[]; right: Read[]; atSeconds: number[]; windowSeconds: number; blockSeconds: number; blocksAWindow: number }
export interface Asked { id: string; cue: string; loop: boolean; levelDb: number; gainLeft: number; gainRight: number; rate: number; place: Vec3 | null; muffleHz: number | null }
/** A loop asked of the device itself, past the sums: one of the file's two tones, run round from its beginning, each ear at its own factor. */
export interface Loop { id: string; cue: string; gainLeft: number; gainRight: number }
/** The highest sample each meter held over a stretch of the device's clock, read window on window with no gap: `readings` readings, the longest step between two of them `longestStepSeconds`. */
export interface Peaks { left: number; right: number; readings: number; longestStepSeconds: number; windowSeconds: number; fromSeconds: number; toSeconds: number }
/** A tick of the made-up walk: the bed is at `place`; `shot`: the cue plays at that place at this tick. */
export interface Step { tick: number; place: Vec3; shot?: Vec3 }
/** What a tick gave: what the sums ask, what they name and leave out, and the device's clock (null where there is no device). */
export interface Voiced { asks: Asked[]; faults: string[]; clockSeconds: number | null }
/** The name a sound of life begins with (src/sound/life.ts: life, its place, its number at the place). */
const LIFE = 'life/';
/** What a stretch of ticks gave: how many were handed; the names of the sounds of life the sums asked in it, each once, in the order they were first asked; and what the sums named and left out, each once. */
export interface Walked { ticks: number; life: string[]; faults: string[] }

export interface Hearing {
  /** Hands a tick to the sums and the device. */
  tick(step: Step): Voiced;
  /** Ticks that are gone, handed in their order as src/sound/page-voice.ts hands them. */
  gone(steps: readonly Step[]): void;
  /**
   * Hands `count` ticks from the tick `from` on, in their order and in one turn of the page, the bed at `place` at each.
   * The ticks are the walk's time and not the device's clock: they are handed as fast as the page counts them, and what
   * the sums ask at each is asked of the device then.
   */
  walk(from: number, count: number, place: Vec3): Walked;
  /** The visitor has touched the page, as src/sound/page-voice.ts is told. */
  touched(): void;
  /** Waits `settleSeconds` and a whole window of the device's clock, then reads `windows` windows, each a whole window after the one before. Null where no device is made. */
  steady(settleSeconds: number, windows: number): Promise<Heard | null>;
  /** Reads one window once `seconds` of the device's clock have passed; the cue's tone is looked for at `shotRate` times its Hz, the rate the sums asked it at. Null where no device is made. */
  after(seconds: number, shotRate: number): Promise<Heard | null>;
  /**
   * Asks the device itself for these loops, all in one turn. While they are asked the clock that the device reads is held at
   * one time, `HELD_AHEAD_SECONDS` ahead of the browser's own, and let go after: so they all begin at that one time, in one
   * block. Gives the browser's own clock at the asking (null where there is no device yet). Where the browser's clock
   * has come to the held time before the last loop was asked, it throws and says so: the page stalled.
   */
  ask(loops: readonly Loop[]): number | null;
  /** Ends loops asked by `ask`; gives the device's clock. */
  endAsks(ids: readonly string[]): number | null;
  /** The highest sample of each ear over the next `seconds` of the device's clock and the window before them, read with no gap. Null where no device is made. */
  peaks(seconds: number): Promise<Peaks | null>;
  /** Hands the pack's bytes over, where they were held back. */
  release(): void;
  /** What the last tick gave: null before the first. */
  last(): Voiced | null;
  counts(): Record<string, unknown>;
}

interface Ear { context: AudioContext; meters: [AnalyserNode, AnalyserNode] }

/** Every audio context this page makes, whoever makes it, is counted. */
let contextsOfThePage = 0;
const TheBrowsers = window.AudioContext;
window.AudioContext = class extends TheBrowsers {
  constructor(options?: AudioContextOptions) {
    super(options);
    contextsOfThePage += 1;
  }
};

/**
 * The size of each tone of `hzs` in each block of `data`: in every block the tones are fitted together, by least
 * squares, as a sum of a sine and a cosine of each. Two tones that sound steadily through a block are each given
 * at their own size, whether or not they are whole turns in it.
 */
function tones(data: Float32Array, block: number, rate: number, hzs: readonly number[]): Tone[] {
  const count = hzs.length * 2;
  const sizes: number[][] = hzs.map(() => []);
  for (let from = 0; from + block <= data.length; from += block) {
    // The sums of the fit: rows of `count` numbers and, last, the side of the samples.
    const rows: number[][] = Array.from({ length: count }, () => new Array<number>(count + 1).fill(0));
    const wave = new Array<number>(count);
    for (let i = 0; i < block; i += 1) {
      hzs.forEach((hz, k) => {
        const turn = (2 * Math.PI * hz * i) / rate;
        wave[2 * k] = Math.cos(turn);
        wave[2 * k + 1] = Math.sin(turn);
      });
      for (let r = 0; r < count; r += 1) {
        for (let c = 0; c < count; c += 1) rows[r][c] += wave[r] * wave[c];
        rows[r][count] += wave[r] * data[from + i];
      }
    }
    // Solved row by row, the largest of a column first.
    for (let c = 0; c < count; c += 1) {
      let top = c;
      for (let r = c + 1; r < count; r += 1) if (Math.abs(rows[r][c]) > Math.abs(rows[top][c])) top = r;
      [rows[c], rows[top]] = [rows[top], rows[c]];
      for (let r = 0; r < count; r += 1) {
        if (r === c) continue;
        const times = rows[r][c] / rows[c][c];
        for (let k = c; k <= count; k += 1) rows[r][k] -= times * rows[c][k];
      }
    }
    hzs.forEach((_, k) => sizes[k].push(Math.hypot(rows[2 * k][count] / rows[2 * k][2 * k], rows[2 * k + 1][count] / rows[2 * k + 1][2 * k + 1])));
  }
  return sizes.map((of) => {
    const high = Math.max(...of);
    return { low: Math.min(...of), high, blocks: high > 0 ? of.filter((size) => size >= high / 2).length : 0 };
  });
}

/**
 * `listen`: whether this hearing hears the visitor's touch by itself (a pointer or a key pressed); `held`: the pack's bytes
 * are held back until `release`; `life`: the places of life of the made-up world, none where it is left out.
 */
export function hearing(config: unknown, seed: number, listen: boolean, held: boolean, life: readonly LifePlace[] = []): Hearing {
  const numbers = soundNumbers(config);
  const bed: Bed = { id: BED, name: 'The tone', words: 'A tone made by code.', unitsWords: UNIT, units: [UNIT], from: 'its place', asks: {} };
  // The sums read what is outside from the row A01 of the table of beds: the made-up table has one, for a unit the hearing never stands in.
  const outside: Bed = { id: OUTSIDE_BED, name: 'Outside', words: 'No sound: the row the sums read what is outside from.', unitsWords: ELSEWHERE, units: [ELSEWHERE], from: 'everywhere in its area', asks: {} };
  const cues = new Map<string, CueRow>([[BED, { id: BED, loop: true, seconds: [LAYOUT.bedSeconds] }], [SHOT, { id: SHOT, loop: false, seconds: [LAYOUT.shotSeconds] }]]);
  const world: VoiceWorld = { tickSeconds: TICK_SECONDS, numbers, beds: [outside, bed], cues, faces: new Map(), floorYM: new Map(), placed: new Map(), runsAt: new Map(), life };
  const shotSlice: Slice = { file: PACK, startSeconds: LAYOUT.silence + LAYOUT.bedSeconds + LAYOUT.silence, seconds: LAYOUT.shotSeconds };
  const slices = new Map<string, Slice[]>([
    [BED, [{ file: PACK, startSeconds: LAYOUT.silence, seconds: LAYOUT.bedSeconds }]],
    [SHOT, [shotSlice]],
  ]);
  // A cue of a place of life is a cue that does not run round: it is given a row of its own and the cue's tone of the pack.
  for (const place of life) {
    for (const cue of place.cues) {
      if (cue === '' || cue === SHOT) continue;
      if (cue === BED || cue === OUTSIDE_BED) throw new Error(`the hearing: the place of life ${place.name} names the bed ${cue}, and a bed is no sound of life`);
      cues.set(cue, { id: cue, loop: false, seconds: [LAYOUT.shotSeconds] });
      slices.set(cue, [shotSlice]);
    }
  }
  let ear: Ear | null = null;
  // The time the device's clock is held at while `ask` asks its loops; null at every other time: the browser's own clock.
  let heldAt: number | null = null;
  let contexts = 0;
  let touches = 0;
  let hand: () => void = () => undefined;
  const handed = new Promise<void>((done) => { hand = done; });
  const files: string[] = [];
  const said: string[] = [];
  const device = new DeviceOutput(slices, {
    tickSeconds: TICK_SECONDS,
    context: () => {
      contexts += 1;
      const context = new AudioContext();
      const join = context.createGain();
      const split = context.createChannelSplitter(2);
      const meters: [AnalyserNode, AnalyserNode] = [context.createAnalyser(), context.createAnalyser()];
      join.channelCount = 2;
      join.channelCountMode = 'explicit';
      join.connect(context.destination);
      join.connect(split);
      meters.forEach((meter, side) => { meter.fftSize = WINDOW; split.connect(meter, side); });
      ear = { context, meters };
      const made: DeviceContext = {
        get state() { return context.state; },
        get currentTime() { return heldAt ?? context.currentTime; },
        sampleRate: context.sampleRate,
        destination: join,
        resume: () => context.resume(),
        decodeAudioData: (bytes) => context.decodeAudioData(bytes),
        createBufferSource: () => context.createBufferSource() as never,
        createGain: () => context.createGain() as never,
        createBiquadFilter: () => context.createBiquadFilter() as never,
        createChannelMerger: (inputs) => context.createChannelMerger(inputs) as never,
      };
      return made;
    },
    // The page's own limiter, on the browser's own context: the device joins it to what it was handed as its output.
    limiter: () => limiterNode(ear!.context as unknown as DeviceContext, limiterAddress, numbers.limiter, (text) => { said.push(text); }),
    bytes: async (file) => {
      files.push(file);
      if (held) await handed;
      return toneBytes();
    },
    say: (text) => { said.push(text); },
  });
  const voice = new LiveVoice(world, new Stream(seed, 'sound/voice'), device);
  const touched = (): void => { touches += 1; device.wake(true); };
  // The visitor's touch: a pointer or a key pressed, so a button counts once. The page hears a click too (atTouch): so the door below.
  if (listen) for (const kind of ['pointerdown', 'keydown']) window.addEventListener(kind, touched, { capture: true, passive: true });

  const read = (meter: AnalyserNode, rate: number, shotRate: number): Read => {
    const block = rate / TICKS_A_SECOND;
    if (!Number.isInteger(block)) throw new Error(`the device runs at ${rate} samples a second, which is no whole count of samples a tick: the two tones cannot be told apart`);
    const data = new Float32Array(meter.fftSize);
    meter.getFloatTimeDomainData(data);
    let peak = 0;
    let squares = 0;
    for (const v of data) { peak = Math.max(peak, Math.abs(v)); squares += v * v; }
    const [bed, shot] = tones(data, block, rate, [LAYOUT.bedHz, LAYOUT.shotHz * shotRate]);
    return { peak, rms: Math.sqrt(squares / data.length), bed, shot };
  };
  const until = (context: AudioContext, seconds: number): Promise<void> => new Promise((done) => {
    const look = (): void => { if (context.currentTime >= seconds) done(); else setTimeout(look, 0); };
    look();
  });
  const readings = async (firstAfter: number, windows: number, shotRate: number): Promise<Heard | null> => {
    if (ear === null) return null;
    const { context, meters } = ear;
    const windowSeconds = WINDOW / context.sampleRate;
    const from = context.currentTime + firstAfter;
    const heard: Heard = { left: [], right: [], atSeconds: [], windowSeconds, blockSeconds: TICK_SECONDS, blocksAWindow: Math.floor(WINDOW / (context.sampleRate / TICKS_A_SECOND)) };
    for (let i = 0; i < windows; i += 1) {
      await until(context, from + i * windowSeconds);
      heard.atSeconds.push(context.currentTime);
      heard.left.push(read(meters[0], context.sampleRate, shotRate));
      heard.right.push(read(meters[1], context.sampleRate, shotRate));
    }
    return heard;
  };
  const peaks = async (seconds: number): Promise<Peaks | null> => {
    if (ear === null) return null;
    const { context, meters } = ear;
    const windowSeconds = WINDOW / context.sampleRate;
    const data = new Float32Array(WINDOW);
    const fromSeconds = context.currentTime;
    const got: Peaks = { left: 0, right: 0, readings: 0, longestStepSeconds: 0, windowSeconds, fromSeconds, toSeconds: fromSeconds };
    const look = (): void => {
      got.longestStepSeconds = Math.max(got.longestStepSeconds, context.currentTime - got.toSeconds);
      got.toSeconds = context.currentTime;
      got.readings += 1;
      for (const side of [0, 1] as const) {
        meters[side].getFloatTimeDomainData(data);
        let peak = 0;
        for (const v of data) peak = Math.max(peak, Math.abs(v));
        if (side === 0) got.left = Math.max(got.left, peak); else got.right = Math.max(got.right, peak);
      }
    };
    look();
    // A reading every half window: each window laps the one before, so no sample passes between two of them.
    while (got.toSeconds < fromSeconds + seconds) {
      await until(context, Math.min(got.toSeconds + windowSeconds / 2, fromSeconds + seconds));
      look();
    }
    return got;
  };
  const loop = (one: Loop): Ask => ({ id: one.id, cue: one.cue, take: 0, loop: true, offsetSeconds: 0, rate: 1, levelDb: 0, gainLeft: one.gainLeft, gainRight: one.gainRight, place: null, muffleHz: null });
  const clockNow = (): number | null => (ear === null ? null : ear.context.currentTime);
  let last: Voiced | null = null;
  const tick = ({ tick: n, place, shot }: Step): Voiced => {
    const events: TickEvent[] = shot ? [{ kind: 'cue', cue: SHOT, from: 'hearing', p: shot }] : [];
    const at: VoiceTick = { tick: n, head: { p: [0, 0, 0], q: [0, 0, 0, 1] }, feet: [0, 0, 0], stands: { at: `${UNIT}.x`, unit: UNIT }, headUnder: false, waterYM: null, flashTicks: 0, events, places: { [BED]: place }, lantern: null, levelYM: null };
    const voiced = voice.after(at);
    device.wake();
    last = { asks: voiced.asks.map((a) => ({ id: a.id, cue: a.cue, loop: a.loop, levelDb: a.levelDb, gainLeft: a.gainLeft, gainRight: a.gainRight, rate: a.rate, place: a.place, muffleHz: a.muffleHz })), faults: [...voiced.faults], clockSeconds: ear === null ? null : ear.context.currentTime };
    return last;
  };

  return {
    tick,
    gone(steps) {
      device.past = true;
      for (const step of steps) tick(step);
      device.past = false;
    },
    walk(from, count, place) {
      const names = new Set<string>();
      const faults = new Set<string>();
      for (let n = from; n < from + count; n += 1) {
        const voiced = tick({ tick: n, place });
        for (const ask of voiced.asks) if (ask.id.startsWith(LIFE)) names.add(ask.id);
        for (const fault of voiced.faults) faults.add(fault);
      }
      return { ticks: count, life: [...names], faults: [...faults] };
    },
    touched,
    ask(loops) {
      // No device yet: the loops wait for the press, as before; there is no clock to hold.
      const standing = ear;
      if (standing === null) {
        for (const one of loops) device.start(one.id, loop(one));
        return clockNow();
      }
      const { context } = standing;
      const held = context.currentTime + HELD_AHEAD_SECONDS;
      heldAt = held;
      try {
        for (const one of loops) device.start(one.id, loop(one));
      } finally {
        heldAt = null;
      }
      const now = context.currentTime;
      if (!(now < held)) throw new Error(`The hearing: the browser's clock stood at ${now} s once the loops were asked and they were held to begin at ${held} s: the page stalled, and they may not have begun at one time. This file runs alone.`);
      return now;
    },
    endAsks(ids) {
      for (const id of ids) device.end(id);
      return ear === null ? null : ear.context.currentTime;
    },
    peaks,
    steady: (settleSeconds, windows) => readings(settleSeconds + WINDOW / (ear === null ? 1 : ear.context.sampleRate), windows, 1),
    after: (seconds, shotRate) => readings(seconds, 1, shotRate),
    release: () => hand(),
    last: () => last,
    counts: () => ({ ...device.counts(), contexts, contextsOfThePage, touches, files: [...files], said: [...said], state: ear === null ? null : ear.context.state, rate: ear === null ? null : ear.context.sampleRate, clockSeconds: ear === null ? null : ear.context.currentTime, room: device.roomAsked() }),
  };
}

/** The page's own door (src/sound/page.ts, liveSound) with the hearing behind it: what it makes is handed the ticks, as the walk is. */
export interface Door {
  /** Whether the door handed anything to the walk. */
  handsTicks: boolean;
  /** Hands a tick through the door, as a visitor's walk does, and as a take played back does (src/capture/interface.ts). */
  step(step: Step): void;
  /** The hearing behind the door: null until the door has made it. */
  hearing(): Hearing | null;
  counts(): { asked: number; contextsOfThePage: number; said: string[] };
}

export function door(config: unknown, seed: number): Door {
  let behind: Hearing | null = null;
  let asked = 0;
  const said: string[] = [];
  const stepped = liveSound(false, (text) => { said.push(text); }, async () => {
    asked += 1;
    const made = hearing(config, seed, false, false);
    const voice: PageVoice = {
      stepped: (_tick, state) => { made.tick(state as Step); },
      touched: made.touched,
      gone: (all) => made.gone(all.map(([, state]) => state as Step)),
      counts: () => { throw new Error('the hearing counts for itself'); },
    };
    // The visitor's touch, heard from when the voice is made (src/sound/page-voice.ts, voiceOfPage), by the page's own listening.
    atTouch(voice.touched);
    behind = made;
    return voice;
  });
  return {
    handsTicks: stepped !== undefined,
    step: (step) => stepped?.(step.tick, step, []),
    hearing: () => behind,
    counts: () => ({ asked, contextsOfThePage, said: [...said] }),
  };
}

Object.assign(globalThis, { hearing, door });
