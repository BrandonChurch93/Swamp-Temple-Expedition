// The live voice on the page (src/sound/page-voice.ts, src/sound/page.ts, src/sound/config-paths.ts): the walk's own
// short take of the landing, stepped here tick by tick as the page would hand it over, through the sums, the layer
// and the device, on a made-up audio context that makes no sound. Stage two of the lead's ruling of Dec 14, 2026.
// Nothing is drawn, no page is opened, no sound file is read and none is asked for: the doors are the test's.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { cutToPaths, gatherConfigPaths, pathsForFolders } from '../../src/build/page-cut.ts';
import { PACKS_ADDRESS, readPackIndex } from '../../src/capture/cue-sound.ts';
import { Stream } from '../../src/core/random.ts';
import { names, worldOf } from '../../src/perform/perform-node.ts';
import { perform } from '../../src/perform/take.ts';
import type { TickInputs, WorldState } from '../../src/walk/contract.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { makeState, stepState } from '../../src/walk/state.ts';
import { configPaths } from '../../src/sound/config-paths.ts';
import type { DeviceContext, DeviceParam } from '../../src/sound/device.ts';
import { LiveVoice } from '../../src/sound/live.ts';
import { SOUND_PATHS, soundNumbers } from '../../src/sound/numbers.ts';
import { voiceTickOf, voiceWorldOf } from '../../src/sound/of-walk.ts';
import { TOUCH_KINDS, atTouch, liveSound, soundHoldsStart } from '../../src/sound/page.ts';
import { VOICE_STREAM, isWalkState, pageVoice, voiceOfPage, type PageVoice } from '../../src/sound/page-voice.ts';
import { ringOf } from '../../src/sound/ring.ts';
import { Written } from './live-output.ts';

const ROOT = resolve(import.meta.dirname, '..', '..');
const raw = JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8'));
const packIndex = JSON.parse(readFileSync(resolve(ROOT, 'audio/packs.json'), 'utf8'));

/** A made-up audio context: it counts what is made of it and what is stopped, and runs as soon as it is asked to. */
class Context implements DeviceContext {
  state = 'suspended';
  currentTime = 0;
  readonly sampleRate = 48000;
  readonly destination = 'out';
  sources = 0;
  stopped = 0;
  loops = 0;
  private param = (value: number): DeviceParam => ({ value, setValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {} });
  private node = () => ({ connect() {}, disconnect() {} });
  async resume(): Promise<void> { this.state = 'running'; }
  async decodeAudioData(): Promise<unknown> { return {}; }
  createBufferSource() {
    this.sources += 1;
    const count = this;
    let loop = false;
    return { ...this.node(), buffer: null, get loop() { return loop; }, set loop(v: boolean) { loop = v; if (v) count.loops += 1; }, loopStart: 0, loopEnd: 0, playbackRate: this.param(1), start() {}, stop() { count.stopped += 1; } };
  }
  createGain() { return { ...this.node(), gain: this.param(1) }; }
  createBiquadFilter() { return { ...this.node(), type: '', frequency: this.param(0) }; }
  createChannelMerger() { return this.node(); }
}

const settled = async (): Promise<void> => { for (let i = 0; i < 8; i += 1) await Promise.resolve(); };

describe('the keys of the config the sound reads on the page', () => {
  it('the list is the list of the sums, path for path, and its file imports nothing', () => {
    expect([...configPaths]).toEqual([...SOUND_PATHS]);
    expect(new Set(configPaths).size).toBe(configPaths.length);
    expect(readFileSync(resolve(ROOT, 'src/sound/config-paths.ts'), 'utf8')).not.toMatch(/^\s*import\s/m);
  });

  it('the sums read the same numbers from the cut the page carries as from the whole config; a cut without the sound\'s list lacks them, by name', async () => {
    const lists = await gatherConfigPaths(ROOT);
    expect(lists.sound).toEqual([...configPaths]);
    const cut = cutToPaths(raw, pathsForFolders(lists));
    expect(soundNumbers(cut)).toEqual(soundNumbers(raw));
    const { sound: _sound, ...others } = lists;
    expect(() => soundNumbers(cutToPaths(raw, pathsForFolders(others)))).toThrow(/mix/);
    // What the list adds to the page's cut: the mix alone, and of it no note.
    const added = Object.keys(cut).filter((key) => !Object.hasOwn(cutToPaths(raw, pathsForFolders(others)), key));
    expect(added).toEqual(['mix']);
    expect(JSON.stringify((cut as { mix: unknown }).mix)).not.toMatch(/[Nn]ote"/);
  });
});

describe('the voice of the page through the short take of the landing', () => {
  const world = worldOf(ROOT);
  const played = perform(world, names(ROOT).first);
  const inputs = (played.list.steps[0] as { inputs: TickInputs[] }).inputs;
  const seed = played.list.seed ?? world.sources.config.seed;
  const slices = readPackIndex(packIndex);

  function made(): { voice: PageVoice; context: Context; contexts: () => number; asked: string[]; said: string[]; limiters: unknown[][] } {
    const context = new Context();
    const asked: string[] = [];
    const said: string[] = [];
    const limiters: unknown[][] = [];
    let contexts = 0;
    const voice = pageVoice(world, slices, seed, {
      context: () => { contexts += 1; return context; },
      limiter: async (of, numbers) => { limiters.push([of, numbers]); return { connect() {}, disconnect() {} }; },
      bytes: async (file) => { asked.push(file); return new ArrayBuffer(8); },
      say: (text) => { said.push(text); },
    });
    return { voice, context, contexts: () => contexts, asked, said, limiters };
  }

  /** The take, stepped once by the walk's own stepState: the state after each tick and what happened in it, as the page would hand them over. */
  const taken: [WorldState, readonly unknown[]][] = [];
  {
    let state = makeState(world, seed, played.list.preset);
    for (const input of inputs) {
      const stepped = stepState(world, state, input);
      state = stepped.state;
      taken.push([state, stepped.events]);
    }
  }
  /** Hands each tick of the take to `each`, in its order. */
  async function walk(each: (state: WorldState, events: readonly unknown[]) => void | Promise<void>): Promise<void> {
    for (const [state, events] of taken) await each(state, events);
  }

  it('the index of the repo names slices, and of the beds of the landing one alone', () => {
    expect(slices.size).toBeGreaterThan(1);
    expect(inputs.length).toBeGreaterThan(0);
    expect(VOICE_STREAM).toBe('sound/voice');
  });

  // The lead's ruling SB-60 of Dec 15, 2026, point 6 (a): a count, and no run of a browser. The sums keep a sound that
  // is no loop for the length the sound list gives its cue, over the play's rate (src/sound/voice.ts), and then ask
  // for it no more; the device plays a slice for the slice's own length, over the same rate (src/sound/device.ts). So
  // a slice longer than the list's length would be ended before its end, and nothing would say so. Counted here over
  // the whole index of the repo as the page reads it (audio/packs.json) and the sound list as the walk reads it
  // (sound/cues.json): the slices of cues that are no loop and are longer than the list's length by more than a tick
  // are none; one that is found is named by its cue. A slice whose cue the list gives no length cannot be counted and
  // is named too, and the count is of one slice at the least, so that it is no count of nothing. The count holds for
  // the index as it stands, whose placing calls itself a placeholder. How many slices there are, and how many are
  // shorter than the list's length, is held nowhere.
  it('over the whole index of the repo no slice of a cue that is no loop is longer than the length the sound list gives its cue by more than a tick', () => {
    const rows = voiceWorldOf(world).cues;
    const longer: string[] = [];
    let counted = 0;
    for (const [cue, takes] of slices) {
      const row = rows.get(cue);
      if (row === undefined || row.seconds.length === 0) { longer.push(`${cue}: the sound list gives it no length`); continue; }
      if (row.loop) continue;
      const listSeconds = Math.min(...row.seconds);
      takes.forEach((slice, n) => {
        counted += 1;
        if (slice.seconds > listSeconds + world.tickSeconds) longer.push(`${cue}, slice ${n}: ${slice.seconds} s in the index, ${listSeconds} s in the sound list`);
      });
    }
    expect(longer).toEqual([]);
    expect(counted).toBeGreaterThan(0);
  });

  it('on a page nobody has touched every tick goes through the sums and nothing is made or asked for: no device, no file, no word', async () => {
    const m = made();
    await walk((state, events) => m.voice.stepped(state.tick, state, events));
    await settled();
    const counts = m.voice.counts();
    expect(counts.ticks).toBe(inputs.length);
    expect([m.contexts(), m.asked, m.said]).toEqual([0, [], []]);
    expect([counts.begun, counts.sounding, counts.packs, counts.voices, counts.gaveWay, counts.letGo]).toEqual([0, 0, 0, 1, 0, false]);
    // Since the lead's ruling SB-12 of Dec 14, 2026 (the places of the placed beds) the sums leave nothing out in
    // this take: until then the placed bed of the landing was left out at every tick, and this row held a count
    // above 0. That what is left out is counted by its wording and not said is held by the case after this one.
    expect(counts.leftOut).toEqual({});
    // What has a slice and runs round waits for the touch; what has one and does not is not begun late.
    expect(counts.waiting).toBeGreaterThan(0);
  });

  // The lead's ruling SB-65 of Dec 15, 2026, points 3, 7 and 8, the build of (A): the packs are asked for at the page's
  // load, before any touch. The voice asks for nothing by itself, as the case above holds still: it is asked to warm,
  // by the door of the page (src/sound/page.ts) when the voice comes.
  it('on a page nobody has touched a voice that is asked to warm asks for each file the index names exactly once: no device, no word, and no file a second time through a whole walk', async () => {
    const m = made();
    const files = [...new Set([...slices.values()].flat().map((slice) => slice.file))];
    expect(files.length).toBe(1);
    expect(m.asked).toEqual([]);
    m.voice.warm!();
    expect(m.asked).toEqual(files);
    m.voice.warm!();
    await walk((state, events) => m.voice.stepped(state.tick, state, events));
    await settled();
    const counts = m.voice.counts();
    expect(m.asked).toEqual(files);
    expect([m.contexts(), m.said]).toEqual([0, []]);
    expect([counts.ticks, counts.begun, counts.sounding, counts.packs, counts.voices, counts.letGo]).toEqual([inputs.length, 0, 0, 1, 1, false]);
    // These doors have no decoding of their own: the bytes wait for a device that is never made, and the packs are not settled.
    expect(m.voice.settled!()).toBe(false);
  });

  // What the build of (A) is for, counted over the take as it stands: a pack that takes long to come. The made-up doors
  // hold the bytes back until the test lets them go, and decode by themselves, as the page's do. The sums' own sounds
  // that are no loop and have a slice begin at ticks 1, 600, 1914 and 2017 of this take (held below, by the sums).
  // Asked at the load, the pack is there before the first tick; asked first when a sound waits after the touch, as
  // before the build, it is there after the second of those sounds, and both are left out.
  // WHAT IS NOT 0, said plainly: with the pack in time the sound of tick 1 is still left out, though the page was
  // touched before the walk. The device is made at the first tick at which a sound is wanted, and its limiter cannot
  // stand within that tick (src/sound/device.ts, wake and reach). That is no fault of the pack, and (A) does not mend it.
  it('a pack that is long in coming: asked at the load it is there before the first tick and 1 sound is missed, the one of the tick the device is made at; asked first after the touch it comes after the second sound and 2 are missed', async () => {
    const out = new Written();
    const beside = new LiveVoice(voiceWorldOf(world), new Stream(seed, VOICE_STREAM), out);
    const shotTicks: number[] = [];
    let loops = 0;
    let seen = 0;
    await walk((state, events) => {
      beside.after(voiceTickOf(world, state, events as never));
      for (const call of out.calls.slice(seen)) {
        if (call.what !== 'start' || !slices.has(call.ask!.cue)) continue;
        if (call.ask!.loop) loops += 1;
        else shotTicks.push(state.tick);
      }
      seen = out.calls.length;
    });
    expect([loops, shotTicks]).toEqual([1, [1, 600, 1914, 2017]]);

    /** A voice whose pack's bytes come when `come()` is called, and whose doors decode by themselves. */
    function held(): { voice: PageVoice; asked: string[]; contexts: () => number; come: () => void } {
      const context = new Context();
      const asked: string[] = [];
      const coming: (() => void)[] = [];
      let contexts = 0;
      const voice = pageVoice(world, slices, seed, {
        context: () => { contexts += 1; return context; },
        limiter: async () => ({ connect() {}, disconnect() {} }),
        bytes: (file) => { asked.push(file); return new Promise((then) => { coming.push(() => then(new ArrayBuffer(8))); }); },
        decode: async () => ({}),
        say: () => undefined,
      });
      return { voice, asked, contexts: () => contexts, come: () => { for (const then of coming.splice(0)) then(); } };
    }

    // Asked at the load: the pack comes while the page still loads, and is decoded with no touch and no device.
    const early = held();
    early.voice.warm!();
    expect(early.asked.length).toBe(1);
    early.come();
    await settled();
    expect([early.voice.settled!(), early.contexts()]).toEqual([true, 0]);
    early.voice.touched();
    let first = true;
    await walk(async (state, events) => {
      early.voice.stepped(state.tick, state, events);
      if (first) await settled();
      first = false;
    });
    expect(early.asked.length).toBe(1);
    expect([early.voice.counts().missed, early.voice.counts().begun]).toEqual([1, loops + shotTicks.length - 1]);

    // Not asked at the load, as before the build: asked when the limiter stands and a sound waits, after the first tick;
    // the bytes come one tick after the second sound that is no loop.
    const late = held();
    late.voice.touched();
    first = true;
    await walk(async (state, events) => {
      late.voice.stepped(state.tick, state, events);
      if (first) { await settled(); expect(late.asked.length).toBe(1); }
      first = false;
      if (state.tick === shotTicks[1] + 1) { late.come(); await settled(); }
    });
    expect(late.voice.settled!()).toBe(true);
    expect([late.voice.counts().missed, late.voice.counts().begun]).toEqual([2, loops + shotTicks.length - 2]);
  });

  it('what the sums leave out and name is counted by its wording, the tick taken out of it, and is not said on the page', async () => {
    const m = made();
    // Two ticks of the take are handed a cue that is no row of the sound list, beside what happened in them.
    const NO_ROW = 'ZZ9';
    const at = [taken[4][0].tick, taken[9][0].tick];
    await walk((state, events) => m.voice.stepped(state.tick, state, at.includes(state.tick) ? [...events, { kind: 'cue', cue: NO_ROW, from: 'test', tick: state.tick }] : events));
    await settled();
    const counts = m.voice.counts();
    expect(counts.leftOut).toEqual({ [`the cue ${NO_ROW} of tick N is no row of the sound list with a file`]: at.length });
    for (const wording of Object.keys(counts.leftOut)) expect(wording).not.toMatch(/tick [0-9]/);
    expect([m.contexts(), m.asked, m.said, counts.letGo]).toEqual([0, [], [], false]);
  });

  it('on a page that was touched the device is made once, each pack is asked for once by its own name, and what the device is asked is what the sums give: every sound of theirs that has a slice begins, waits or is counted as missed', async () => {
    const m = made();
    const out = new Written();
    const beside = new LiveVoice(voiceWorldOf(world), new Stream(seed, VOICE_STREAM), out);
    m.voice.touched();
    let first = true;
    await walk(async (state, events) => {
      m.voice.stepped(state.tick, state, events);
      beside.after(voiceTickOf(world, state, events as never));
      // After the first tick the made-up device is let run and its pack is decoded, as a browser's would be a little later.
      if (first) await settled();
      first = false;
    });
    const counts = m.voice.counts();
    expect(m.contexts()).toBe(1);
    expect(m.asked).toEqual([...new Set([...slices.values()].flat().map((s) => s.file))].filter((file) => m.asked.includes(file)));
    expect(new Set(m.asked).size).toBe(m.asked.length);
    expect(m.said).toEqual([]);
    expect(counts).toMatchObject({ ticks: inputs.length, voices: 1, gaveWay: 0, letGo: false, waiting: 0 });
    const starts = out.calls.filter((c) => c.what === 'start');
    const withSlice = starts.filter((c) => slices.has(c.ask!.cue));
    expect(withSlice.length).toBeGreaterThan(0);
    expect(counts.silent).toBe(starts.length - withSlice.length);
    expect(counts.begun + counts.missed).toBe(withSlice.length);
    expect(m.context.sources).toBe(counts.begun);
    // What sounds at the end is what the sums have sounding, of what has a slice.
    expect(counts.sounding).toBe([...out.sounding.values()].filter((ask) => slices.has(ask.cue)).length);
    expect(m.context.loops).toBe(withSlice.filter((c) => c.ask!.loop).length);
  });

  it('a tick that is not the one after the last ends every sound and begins the voice anew; a state that is not the walk\'s is passed by', async () => {
    const m = made();
    m.voice.touched();
    const states: [WorldState, readonly unknown[]][] = [];
    await walk((state, events) => { states.push([state, events]); });
    const few = states.slice(0, 6);
    for (const [state, events] of few) { m.voice.stepped(state.tick, state, events); await settled(); }
    const before = m.voice.counts();
    expect(before.voices).toBe(1);
    expect(before.sounding).toBeGreaterThan(0);
    expect(m.context.stopped).toBe(0);
    // The stand-in scene's state, and nothing at all: no tick of the voice.
    for (const other of [{ tick: 7, camera: {} }, null, 7, { tick: 7, walker: { table: {} } }]) m.voice.stepped(7, other, []);
    expect(isWalkState(few[0][0])).toBe(true);
    expect(m.voice.counts()).toEqual(before);
    // The walk begun anew: its first tick again.
    m.voice.stepped(few[0][0].tick, few[0][0], few[0][1]);
    const after = m.voice.counts();
    expect(after.voices).toBe(2);
    expect(m.context.stopped).toBe(before.sounding);
    // What sounds now is of the new voice alone: all that began at its first tick (the device runs now, so a sound of that tick that is no loop begins too).
    expect(after.sounding).toBe(after.begun - before.begun);
    expect(after.sounding).toBeGreaterThanOrEqual(before.sounding);
    expect(m.said).toEqual([]);
  });

  it('a fault never stops the walk: what the sums throw is said once, the voice is let go and every later tick is passed by', async () => {
    const m = made();
    const states: WorldState[] = [];
    await walk((state) => { states.push(state); });
    const odd = { ...states[0], walker: { ...states[0].walker, table: { ...states[0].walker.table, at: 'nowhere.at.all' } } };
    expect(() => m.voice.stepped(odd.tick, odd, [])).not.toThrow();
    expect(m.said).toEqual(["The world's sound has stopped: the walk's table has no state nowhere.at.all."]);
    for (const state of states.slice(0, 5)) expect(() => m.voice.stepped(state.tick, state, [])).not.toThrow();
    expect(() => m.voice.touched()).not.toThrow();
    expect(m.said.length).toBe(1);
    expect(m.voice.counts()).toMatchObject({ ticks: 0, letGo: true });
  });

  it('ticks that are gone go through the sums in their order: what runs round begins, and what does not is not begun late', async () => {
    const m = made();
    m.voice.touched();
    const states: [WorldState, readonly unknown[]][] = [];
    await walk((state, events) => { states.push([state, events]); });
    m.voice.stepped(states[0][0].tick, states[0][0], states[0][1]);
    await settled();
    const from = m.voice.counts();
    m.voice.gone(states.slice(1).map(([state, events]) => [state.tick, state, events] as const));
    const counts = m.voice.counts();
    expect(counts.ticks).toBe(inputs.length);
    expect(counts.voices).toBe(1);
    // Nothing that is no loop began in the ticks that are gone.
    // All that began, before and in the ticks that are gone, runs round.
    expect(counts.begun).toBeGreaterThan(0);
    expect(counts.begun).toBe(m.context.loops);
    expect(m.context.sources).toBe(m.context.loops);
    expect(counts.missed).toBeGreaterThan(from.missed);
  });
  // The lead's ruling SB-39 of Dec 14, 2026, point 5 (the room's ring at the config's one number for all rooms).
  it('on a context that gives a delay the room the sums ask rings by the three numbers of the ring\'s sum at the config\'s level: one delay, made once, and nothing is said', async () => {
    /** The made-up context, with a delay as a browser's has one: it writes down each delay and each gain made of it. */
    class Ringing extends Context {
      readonly delays: { most: number | undefined; delayTime: DeviceParam }[] = [];
      readonly gains: DeviceParam[] = [];
      override createGain() { const made = super.createGain(); this.gains.push(made.gain); return made; }
      createDelay(maxSeconds?: number) {
        const made = { connect() {}, disconnect() {}, most: maxSeconds, delayTime: { value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {} } };
        this.delays.push(made);
        return made;
      }
    }
    const context = new Ringing();
    const said: string[] = [];
    const voice = pageVoice(world, slices, seed, {
      context: () => context,
      limiter: async () => ({ connect() {}, disconnect() {} }),
      bytes: async () => new ArrayBuffer(8),
      say: (text) => { said.push(text); },
    });
    const out = new Written();
    const beside = new LiveVoice(voiceWorldOf(world), new Stream(seed, VOICE_STREAM), out);
    voice.touched();
    let first = true;
    await walk(async (state, events) => {
      voice.stepped(state.tick, state, events);
      beside.after(voiceTickOf(world, state, events as never));
      if (first) await settled();
      first = false;
    });
    // The room the sums ask through this take: the landing's, one room all along.
    const room = out.roomNow!;
    expect(room.unit).toBe('landing');
    const ring = ringOf(room, { ringDb: raw.mix.roomRingDb });
    expect(context.delays.length).toBe(1);
    expect([context.delays[0].most, context.delays[0].delayTime.value]).toEqual([room.firstEchoSeconds, room.firstEchoSeconds]);
    // The first four gains made are the ring's: the bus, the room's send, its feedback and its first echo.
    expect(context.gains.slice(0, 4).map((gain) => gain.value)).toEqual([1, 0, ring.feedback, ring.firstEcho]);
    expect(ring.firstEcho).toBeGreaterThan(0);
    expect(ring.firstEcho).toBeLessThan(1);
    expect(said).toEqual([]);
    // Beyond the ring's four, every gain made is one of the two sides of a sound.
    expect(context.gains.length - 4).toBe(2 * context.sources);
  });
});

describe('the page\'s own things', () => {
  it('the voice of the page is made from the sources the build hands over and the index of the repo: the touch is asked for once, and a pack is asked for under the packs\' address', async () => {
    const sources = readWalkSources(ROOT);
    const asked: string[] = [];
    const touches: (() => void)[] = [];
    const context = new Context();
    const limiters: unknown[][] = [];
    const voice = voiceOfPage(sources, packIndex, { context: () => context, limiter: async (of, numbers) => { limiters.push([of, numbers]); return { connect() {}, disconnect() {} }; }, bytes: async (address) => { asked.push(address); return new ArrayBuffer(8); }, atTouch: (then) => { touches.push(then); } }, () => undefined);
    expect(voice).not.toBeNull();
    expect(touches.length).toBe(1);
    const world = worldOf(ROOT);
    const first = stepState(world, makeState(world, sources.config.seed, perform(world, names(ROOT).first).list.preset), (perform(world, names(ROOT).first).list.steps[0] as { inputs: TickInputs[] }).inputs[0]);
    voice!.stepped(first.state.tick, first.state, first.events);
    expect(asked).toEqual([]);
    expect(limiters).toEqual([]);
    touches[0]();
    await settled();
    // The limiter is asked for once, for the device's own context, with the numbers of the config and no other.
    expect(limiters).toEqual([[context, { ceilingDb: raw.mix.truePeakMaxDb, lookAheadSeconds: raw.mix.live.lookAheadSeconds, releaseSeconds: raw.mix.live.releaseSeconds }]]);
    expect(asked.length).toBeGreaterThan(0);
    for (const address of asked) expect(address).toMatch(new RegExp(`^${PACKS_ADDRESS}[A-Za-z0-9._-]+$`));
  });

  it('a browser that decodes by itself is handed each pack with the rate of frames the index names: asked to warm, the voice of the page asks for 1 file under the packs\' address and has it decoded with no touch and no device', async () => {
    const sources = readWalkSources(ROOT);
    const asked: string[] = [];
    const decoded: [number, number][] = [];
    const touches: (() => void)[] = [];
    let contexts = 0;
    const voice = voiceOfPage(sources, packIndex, {
      context: () => { contexts += 1; return new Context(); },
      limiter: async () => ({ connect() {}, disconnect() {} }),
      bytes: async (address) => { asked.push(address); return new ArrayBuffer(8); },
      decode: async (bytes, sampleRate) => { decoded.push([bytes.byteLength, sampleRate]); return {}; },
      atTouch: (then) => { touches.push(then); },
    }, () => undefined);
    expect([asked, decoded]).toEqual([[], []]);
    expect(voice!.settled!()).toBe(false);
    voice!.warm!();
    await settled();
    expect(asked.length).toBe(1);
    expect(asked[0]).toMatch(new RegExp(`^${PACKS_ADDRESS}[A-Za-z0-9._-]+$`));
    expect(decoded).toEqual([[8, packIndex.sampleRate]]);
    expect(Number.isInteger(packIndex.sampleRate) && packIndex.sampleRate > 0).toBe(true);
    expect([contexts, touches.length, voice!.settled!()]).toEqual([0, 1, true]);
  });

  it('no index, and an index that names no slice, is a silent world: no voice, no touch asked for, nothing made', () => {
    const sources = readWalkSources(ROOT);
    const doors = { context: (): never => { throw new Error('made'); }, limiter: (): never => { throw new Error('limiter'); }, bytes: async (): Promise<never> => { throw new Error('asked'); }, atTouch: (): never => { throw new Error('touch'); } };
    expect(voiceOfPage(sources, undefined, doors, () => undefined)).toBeNull();
    expect(voiceOfPage(sources, { sampleRate: 48000, packs: [] }, doors, () => undefined)).toBeNull();
  });
});

describe('the door of the page to its voice', () => {
  const fake = (log: string[]): PageVoice => ({
    stepped: (tick) => { log.push(`stepped ${tick}`); },
    touched: () => undefined,
    gone: (all) => { log.push(`gone ${all.map(([tick]) => tick).join(' ')}`); },
    counts: () => { throw new Error('not asked'); },
  });

  it('where the build calls the world silent the walk is handed nothing, and nothing is made', () => {
    let makes = 0;
    expect(liveSound(true, () => undefined, async () => { makes += 1; return null; })).toBeUndefined();
    expect(makes).toBe(0);
  });

  it('the voice is asked for exactly once, at the load, and not again at the first tick; the ticks that pass meanwhile are handed in their order as gone, the last as the tick the page stands at, and every later tick as it comes', async () => {
    const log: string[] = [];
    let makes = 0;
    let done: (voice: PageVoice) => void = () => undefined;
    const stepped = liveSound(false, () => undefined, () => { makes += 1; return new Promise((then) => { done = then; }); })!;
    expect(makes).toBe(1);
    for (const tick of [1, 2, 3, 4]) stepped(tick, {}, []);
    expect([makes, log]).toEqual([1, []]);
    done(fake(log));
    await settled();
    stepped(5, {}, []);
    expect(log).toEqual(['gone 1 2 3', 'stepped 4', 'stepped 5']);
    expect(makes).toBe(1);
  });

  it('a silent world found late, and a voice that cannot be made, stop nothing: the second is said once, and no tick is kept', async () => {
    const said: string[] = [];
    let makes = 0;
    const none = liveSound(false, (text) => { said.push(text); }, async () => { makes += 1; return null; })!;
    none(1, {}, []);
    await settled();
    for (const tick of [2, 3]) expect(() => none(tick, {}, [])).not.toThrow();
    expect([makes, said]).toEqual([1, []]);
    const broken = liveSound(false, (text) => { said.push(text); }, async () => { makes += 1; throw new Error('the code of the voice did not come'); })!;
    broken(1, {}, []);
    await settled();
    for (const tick of [2, 3]) expect(() => broken(tick, {}, [])).not.toThrow();
    expect([makes, said]).toEqual([2, ["The world's sound is not played: the code of the voice did not come."]]);
  });

  // The lead's ruling SB-65 of Dec 15, 2026, points 3 to 5 and 8, the build of (A).
  it('the voice that comes is asked to warm at once, exactly once, before any tick is handed to it', async () => {
    const log: string[] = [];
    let done: (voice: PageVoice) => void = () => undefined;
    const stepped = liveSound(false, () => undefined, () => new Promise((then) => { done = then; }))!;
    done({ ...fake(log), warm: () => { log.push('warm'); } });
    await settled();
    expect(log).toEqual(['warm', 'gone ']);
    stepped(1, {}, []);
    stepped(2, {}, []);
    expect(log).toEqual(['warm', 'gone ', 'stepped 1', 'stepped 2']);
  });

  it('the sound holds the start while the packs are on their way and the bound has not passed: yes until they are settled, then no for good', async () => {
    const said: string[] = [];
    // The door's clock: the seconds since the page was loaded, made up here. The door is made a while after the load.
    const clock = { seconds: 0.4 };
    let ready = false;
    let done: (voice: PageVoice) => void = () => undefined;
    liveSound(false, (text) => { said.push(text); }, () => new Promise((then) => { done = then; }), () => clock.seconds);
    // The voice has not come: the sound holds the start.
    expect(soundHoldsStart(15)).toBe(true);
    clock.seconds = 7;
    done({ ...fake([]), settled: () => ready });
    await settled();
    // It has come and its packs are on their way.
    expect(soundHoldsStart(15)).toBe(true);
    clock.seconds = 14.5;
    expect(soundHoldsStart(15)).toBe(true);
    ready = true;
    expect(soundHoldsStart(15)).toBe(false);
    // For good: whatever the voice says later, and however long the bound.
    ready = false;
    expect([soundHoldsStart(15), soundHoldsStart(1000)]).toEqual([false, false]);
    expect(said).toEqual([]);
  });

  it('past the bound the walk starts without its sound and the page says so exactly once: the bound is counted from the load, in the seconds it is handed, and held to the instant', async () => {
    const said: string[] = [];
    // The door is made 3 seconds after the load: the bound is counted from the load and not from the door's making.
    const clock = { seconds: 3 };
    let done: (voice: PageVoice) => void = () => undefined;
    liveSound(false, (text) => { said.push(text); }, () => new Promise((then) => { done = then; }), () => clock.seconds);
    done({ ...fake([]), settled: () => false });
    await settled();
    clock.seconds = 14.999;
    expect([soundHoldsStart(15), said.length]).toEqual([true, 0]);
    // The instant of the bound itself is past it.
    clock.seconds = 15;
    expect(soundHoldsStart(15)).toBe(false);
    expect(said).toEqual(['The walk starts without its sound: the sound packs were not there 15 seconds after the page was loaded. A sound begins when they are; one whose moment has passed is not begun late.']);
    clock.seconds = 300;
    expect([soundHoldsStart(15), soundHoldsStart(1000)]).toEqual([false, false]);
    expect(said.length).toBe(1);
  });

  it('the sound holds no start where there is no sound to wait for: a silent world, a silent world found late, a voice that cannot be made, and a voice that does not say whether its packs are settled', async () => {
    const said: string[] = [];
    const clock = { seconds: 0 };
    expect(liveSound(true, () => undefined, async () => null, () => clock.seconds)).toBeUndefined();
    expect(soundHoldsStart(15)).toBe(false);
    liveSound(false, (text) => { said.push(text); }, async () => null, () => clock.seconds);
    expect(soundHoldsStart(15)).toBe(true);
    await settled();
    expect(soundHoldsStart(15)).toBe(false);
    liveSound(false, (text) => { said.push(text); }, async () => { throw new Error('the code of the voice did not come'); }, () => clock.seconds);
    await settled();
    expect(soundHoldsStart(15)).toBe(false);
    liveSound(false, (text) => { said.push(text); }, async () => fake([]), () => clock.seconds);
    await settled();
    expect(soundHoldsStart(15)).toBe(false);
    // Only the voice that could not be made was said; no word of a bound.
    expect(said).toEqual(["The world's sound is not played: the code of the voice did not come."]);
  });

  it('the page\'s first script carries the door alone: src/sound/page.ts reaches for the voice by types alone, and for its code only when it is asked', () => {
    const text = readFileSync(resolve(ROOT, 'src/sound/page.ts'), 'utf8');
    const code = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    const imports = [...code.matchAll(/^\s*import\s+(type\s+)?[^;]*?from\s+'([^']+)';/gm)].map((m) => ({ typeOnly: m[1] !== undefined, from: m[2] }));
    expect(imports).toEqual([{ typeOnly: true, from: './page-voice.ts' }]);
    // With the voice come the limiter's node and the address of the limiter's worklet: nothing of them is in the first script.
    expect(code.match(/\bimport\('[^']+'\)/g)).toEqual(["import('./page-voice.ts')", "import('virtual:showcase-world')", "import('./limiter-node.ts')", "import('./limiter-worklet.ts')"]);
  });

  // The lead's ruling SB-69 of Dec 15, 2026, row 2 (a): "the door also hears click".
  it('the door takes three kinds of event for the visitor\'s touch, a pointer pressed, a key pressed and a click: each is listened for once, in the capture phase and passively, on what is handed in, and a click alone tells the touch once', () => {
    const asked: [string, unknown][] = [];
    const listeners = new Map<string, () => void>();
    let touches = 0;
    atTouch(() => { touches += 1; }, { addEventListener: (kind, then, how) => { asked.push([kind, how]); listeners.set(kind, then); } });
    expect(TOUCH_KINDS).toEqual(['pointerdown', 'keydown', 'click']);
    expect(asked).toEqual([['pointerdown', { capture: true, passive: true }], ['keydown', { capture: true, passive: true }], ['click', { capture: true, passive: true }]]);
    expect(touches).toBe(0);
    listeners.get('click')!();
    expect(touches).toBe(1);
    // The page's own doors listen by this function and by no list of their own.
    const code = readFileSync(resolve(ROOT, 'src/sound/page.ts'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    expect(code.match(/\.addEventListener\(/g)).toHaveLength(1);
    expect(code).toContain('atTouch: (then) => atTouch(then),');
  });
});
