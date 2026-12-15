// node pipeline/sound/mix.mjs --packs <folder> --out <folder> [--take <name>] [--index <file>]
//
// THE FILM'S MIX OF THE WORLD'S SOUND (kit/12-SOUND.md, 8: "The film's sound is mixed from the world's event log";
// "The same take gives the same soundtrack"; "The sound of a finished video"). It writes THE WORLD'S STEM and
// nothing else: no music and no spoken word is in it, and none is laid under it or over it here (the lead's ruling
// SB-26 of Dec 14, 2026, point 7: music and spoken words "stay stems of their own and are not baked into it"; the
// level of the world under the music "is one config knob at Brandon's number, a later step, not built now").
//
//   --packs <folder>  the folder that holds the pack files the index names
//   --out <folder>    the folder the stem and its record are written into
//   --take <name>     the take to mix: a name of performer.build; the first whole take where none is named
//   --index <file>    the pack index; audio/packs.json where none is named
// It has no row in package.json yet (the lead's ruling SB-21 of Dec 14, 2026, point 5).
//
// WAY TWO (the lead's ruling SB-23 of Dec 14, 2026, point 9): "The mix plays the take in node and asks the voice's
// own sums tick by tick." The take is played here by the performer, once, with no drawing. After every tick the
// voice of the live page (src/sound/live.ts) is handed what the page would be handed (src/sound/of-walk.ts), and
// what it asks is laid by ./lib/mix-core.mjs, which stands where the page's device stands. No number of the voice
// is in this file or in that one.
//
// A CUE WITHOUT A PLACE (the same ruling, point 8): one whose cue is on the list `mix.heardAllRound` is laid at the
// head's own place of its tick by the voice's own sum; any other ends the command with a plain row that names its
// tick, sender and cue, and nothing is written.
//
// THE LEVEL (kit/12-SOUND.md, 8; the lead's ruling SB-26, point 5): the whole by one gain to `mix.programLufs`,
// with no true peak over `mix.truePeakMaxDb`; the peak holds; no limiter. The live trim of the page is one factor
// on every sound alike, and the one gain takes it out again: no number of it is read here.
//
// THE ROOM'S RING (the lead's ruling SB-39 of Dec 14, 2026, point 5): laid by ./lib/mix-core.mjs of the three
// numbers the page's own sum gives for a room (src/sound/ring.ts) at the voice's own number `mix.roomRingDb`.
//
// THE RATE (the same ruling, point 3): the `sampleRate` the pack index names. THE FILE: ./lib/mix-core.mjs, FILE_KIND.
//
// THREE ENDS, told apart (the same ruling, point 5; ./lib/mix-core.mjs, ENDS): 0 only where the program loudness is
// reached and the peak holds; 3 for a cue with no place, nothing written; 4 where the peak's bound kept the
// loudness short of the program number, the stem and its record written. Any other fault ends it with 1, nothing
// written.
//
// It makes no network call and no paid call. It starts two kinds of program and no other: the decoder of a pack that
// is no wave file (ffprobe, then ffmpeg: ./lib/wav.mjs, decodeFile), and git, which the record helper asks three
// times of the tree on this machine as the record is made (tools/lib/record.mjs, readCommit: rev-parse twice, status
// once). Neither opens an address.
// How the stem sounds is not known here: that is Brandon's to hear.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';
import { readFlags } from '../../tools/lib/config.mjs';
import { makeRecord } from '../../tools/lib/record.mjs';
import { ANY_OTHER_FAULT, ENDS, FILE_KIND, LaidSound, bringToProgram, endOf, layTick, sampleOfTick } from './lib/mix-core.mjs';
import { decodeFile } from './lib/wav.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const INDEX = 'audio/packs.json';
const CONFIG = 'config/showcase.json';
const sumOf = (data) => createHash('sha256').update(data).digest('hex');
const say = (text) => console.log(`mix: ${text}`);

/** The parts of the world's own code the mix runs, each loaded as the performer's command loads its own (src/perform/run-perform.mjs). */
async function parts() {
  const load = async (file) => (await runnerImport(resolve(root, file), { root, configFile: false })).module;
  const [node, take, live, ofWalk, random, cueSound, pageVoice, ring] = await Promise.all(
    ['src/perform/perform-node.ts', 'src/perform/take.ts', 'src/sound/live.ts', 'src/sound/of-walk.ts', 'src/core/random.ts', 'src/capture/cue-sound.ts', 'src/sound/page-voice.ts', 'src/sound/ring.ts'].map(load),
  );
  return { names: node.names, worldOf: node.worldOf, perform: take.perform, LiveVoice: live.LiveVoice, voiceWorldOf: ofWalk.voiceWorldOf, voiceTickOf: ofWalk.voiceTickOf, Stream: random.Stream, readPackIndex: cueSound.readPackIndex, VOICE_STREAM: pageVoice.VOICE_STREAM, ringOf: ring.ringOf };
}

/** The packs the index names, decoded: one channel each, at the index's rate. */
function readPacks(slices, packsDir, sampleRate) {
  const files = [...new Set([...slices.values()].flatMap((list) => list.map((s) => s.file)))].sort();
  const packs = new Map();
  const rows = [];
  for (const file of files) {
    const path = join(packsDir, file);
    if (!existsSync(path)) throw new Error(`the pack ${file} of the index is not in the folder ${packsDir}`);
    // A pack that is not read is named here: the decoder's own row names it only where its program happens to (the lead's ruling SB-40 of Dec 14, 2026, point 4 (i)).
    let sound;
    try {
      sound = decodeFile(path);
    } catch (e) {
      throw new Error(`the pack ${file} of the index is not read: ${e instanceof Error ? e.message : String(e)}`);
    }
    if (sound.channels.length !== 1) throw new Error(`the pack ${file} holds ${sound.channels.length} channels: a pack of the world holds one`);
    if (sound.sampleRate !== sampleRate) throw new Error(`the pack ${file} runs at ${sound.sampleRate} samples a second, and the index names ${sampleRate}`);
    packs.set(file, sound.channels[0]);
    rows.push({ file, frames: sound.frames, bytes: readFileSync(path).length, sha256: sumOf(readFileSync(path)) });
  }
  return { packs, rows };
}

async function main() {
  const { flags } = readFlags();
  for (const name of ['packs', 'out']) if (typeof flags[name] !== 'string' || flags[name] === '') throw new Error(`--${name} <folder> is not given. The mix reads the packs from the folder it is told and writes into the folder it is told, and has no folder of its own for either.`);
  const packsDir = resolve(flags.packs);
  const outDir = resolve(flags.out);
  const indexPath = resolve(root, typeof flags.index === 'string' ? flags.index : INDEX);
  const config = JSON.parse(readFileSync(resolve(root, CONFIG), 'utf8'));
  const { programLufs, truePeakMaxDb, heardAllRound } = config.mix;
  if (typeof programLufs !== 'number' || typeof truePeakMaxDb !== 'number') throw new Error(`${CONFIG} holds no number at mix.programLufs or at mix.truePeakMaxDb`);
  if (!Array.isArray(heardAllRound)) throw new Error(`${CONFIG} holds no list at mix.heardAllRound`);

  const code = await parts();
  const indexText = readFileSync(indexPath, 'utf8');
  const index = JSON.parse(indexText);
  const slices = code.readPackIndex(index);
  if (slices.size === 0) throw new Error(`the pack index ${relative(root, indexPath)} names no slice: a silent world, and nothing is mixed`);
  const sampleRate = index.sampleRate;
  const { packs, rows: packRows } = readPacks(slices, packsDir, sampleRate);

  const world = code.worldOf(root);
  const known = code.names(root);
  const name = typeof flags.take === 'string' ? flags.take : known.wholeTake;
  const seed = world.sources.config.seed;
  const voiceWorld = code.voiceWorldOf(world);
  // The room's ring is the page's own sum with the voice's own number (src/sound/ring.ts; the lead's ruling SB-39 of Dec 14, 2026, point 5): the mix lays what it gives.
  const laid = new LaidSound({ slices, packs, packRate: sampleRate, sampleRate, tickSeconds: world.tickSeconds, ring: (room) => code.ringOf(room, voiceWorld.numbers.ring) });
  const voice = new code.LiveVoice(voiceWorld, new code.Stream(seed, code.VOICE_STREAM), laid);
  const leftOut = new Map();
  const heardRound = [];
  let gaveWay = 0;
  let cueEvents = 0;
  let ticks = 0;
  let firstTick = null;
  let lastTick = null;
  let performer = null;
  let seen = 0;
  let waits = null;
  // The performer writes a tick's events down after it has shown the tick's state (src/perform/performer.ts): so a
  // state waits here until its events are written, and is handed to the voice with them, as the page hands them.
  const hand = (state) => {
    const events = performer.events.slice(seen);
    seen = performer.events.length;
    for (const e of events) if (e.tick !== state.tick) throw new Error(`an event of tick ${e.tick} is handed with the state of tick ${state.tick}`);
    // A cue with no place that is not heard all round stops here, before the voice is asked (./lib/mix-core.mjs, layTick).
    const voiced = layTick({ laid, tick: state.tick, events, heardAllRound, ask: () => voice.after(code.voiceTickOf(world, state, events)) });
    for (const e of events) {
      if (e.kind !== 'cue') continue;
      cueEvents += 1;
      if (e.p === undefined) heardRound.push({ tick: state.tick, from: e.from, cue: e.cue });
    }
    ticks += 1;
    firstTick ??= state.tick;
    lastTick = state.tick;
    gaveWay += voiced.gaveWay.length;
    for (const fault of voiced.faults) {
      const wording = fault.replace(/tick \d+/, 'tick N');
      leftOut.set(wording, (leftOut.get(wording) ?? 0) + 1);
    }
  };
  const run = code.perform(world, name, seed, (_was, _inputs, state) => {
    if (waits !== null) hand(waits);
    waits = state;
  }, (made) => { performer = made; });
  if (waits !== null) hand(waits);
  if (ticks !== run.played.ticks) throw new Error(`the take holds ${run.played.ticks} ticks and the voice was asked at ${ticks}`);
  voice.end();
  const sound = laid.finish();
  const counts = laid.counts();
  say(`the take \`${name}\`: ${ticks} ticks, ${run.played.seconds.toFixed(3)} s; ${cueEvents} cue events, ${heardRound.length} of them with no place and heard all round.`);
  say(`the voice asked ${counts.begun} sounds to begin, set ${counts.set} times, ended ${counts.ended}; most at once ${counts.mostAtOnce}; ${gaveWay} gave way; ${counts.pastItsEnd} stood past their slice's end.`);
  const noSlice = Object.entries(counts.noSlice);
  if (noSlice.length > 0) say(`${noSlice.reduce((sum, [, n]) => sum + n, 0)} sounds were asked of ${noSlice.length} cues the packs hold no slice of, and make no sound: ${noSlice.map(([cue, n]) => `${cue} (${n})`).join(', ')}.`);
  for (const [wording, n] of leftOut) say(`left out by the voice, ${n} times: ${wording}.`);

  const brought = bringToProgram({ left: sound.left, right: sound.right, sampleRate, programLufs, truePeakMaxDb });
  const end = brought.reached ? ENDS.bothHold : ENDS.loudnessShort;
  const fileName = `${name}.world.${FILE_KIND.ending}`;
  const recordName = `${name}.world.record.json`;
  const levels = `loudness ${brought.file.loudnessLufs.toFixed(2)} LUFS, true peak ${brought.file.truePeakDb.toFixed(2)} dB, by one gain of ${brought.gainDb.toFixed(2)} dB`;
  const lastRow = brought.reached
    ? `the world's stem stands at the program loudness mix.programLufs ${programLufs} with no true peak over mix.truePeakMaxDb ${truePeakMaxDb}: ${levels}.`
    : `THE PROGRAM LOUDNESS IS NOT REACHED: the peak's bound held, and the loudness reached is ${brought.file.loudnessLufs.toFixed(2)} LUFS, ${brought.shortByDb.toFixed(2)} short of mix.programLufs ${programLufs}; true peak ${brought.file.truePeakDb.toFixed(2)} dB at mix.truePeakMaxDb ${truePeakMaxDb}, by one gain of ${brought.gainDb.toFixed(2)} dB. The stem and its record are written; the command ends with ${ENDS.loudnessShort}.`;
  const record = {
    record: makeRecord('mix', { take: name, packs: packsDir, index: relative(root, indexPath), out: outDir }),
    what: "The world's stem of the film's mix: the sound of the world alone, as the voice of the live page asks it for this take. No music and no spoken word is in it; those stay stems of their own.",
    take: { name, seed, ticks, seconds: run.played.seconds, tickSeconds: world.tickSeconds, sha256: sumOf(JSON.stringify(run.take)), sha256Of: 'the take as `npm run perform` writes it (walk-take/1, on one line)' },
    packs: { index: relative(root, indexPath), indexSha256: sumOf(indexText), sampleRate, placing: index.placing?.status ?? null, files: packRows },
    file: { name: fileName, kind: FILE_KIND, sampleRate, sampleRateFrom: 'the sampleRate of the pack index', frames: sound.frames, seconds: sound.frames / sampleRate, bytes: brought.bytes.length, sha256: sumOf(brought.bytes) },
    timing: { firstSampleIs: 'the start of the take, before its first tick', aTickBeginsAt: 'its number times the length of a tick', firstTick, lastTick, samplesATick: sampleOfTick(1, world.tickSeconds, sampleRate), ledOutAfterTheLastTick: 'one tick' },
    rooms: { rule: 'each room the voice asks rings by the sum of src/sound/ring.ts at the level mix.roomRingDb: one delay of the room\'s first echo, fed back; the send of the room asked is led to 1 over one tick and the send of every other room to 0', ringDb: voiceWorld.numbers.ring.ringDb, rung: laid.rung() },
    asked: { cueEvents, heardAllRound: { list: heardAllRound, events: heardRound }, ...counts, gaveWay, leftOutByTheVoice: Object.fromEntries(leftOut) },
    levels: {
      rule: 'the whole by one gain to mix.programLufs with no true peak over mix.truePeakMaxDb; the peak holds; no limiter, no gain that moves',
      programLufs, truePeakMaxDb, asLaid: brought.laid, gainDb: brought.gainDb, ofTheFile: brought.file, peakBoundWon: brought.peakBoundWon, programLoudnessReached: brought.reached, shortByDb: brought.shortByDb, timesTheBytesWereMade: brought.tries,
      measuredBy: 'the sums of ./lib/mix-core.mjs (ITU-R BS.1770: gated loudness of the whole; true peak at four times the rate), on the whole numbers of the file read back',
    },
    notThePage: [
      'nothing waits for a touch or for a pack: every sound the voice asks begins at its tick',
      'no limiter: the live guard is the page\'s',
      'the rate is the pack index\'s; the page\'s device runs at its own',
      'a sound off its own speed is read between two samples in a straight line; speed, muffle and gains are led sample by sample',
      'the muffle is a low-pass of the second order by the sum the browsers publish for theirs',
      'a room\'s delay is laid at the nearest whole number of samples, and the page\'s device takes it in seconds',
      'what a room would ring on past the last sample laid is not laid',
    ],
    ends: { ...ENDS, anyOtherFault: ANY_OTHER_FAULT, thisRun: end },
    lastRow,
    howItSounds: 'UNKNOWN until Brandon has listened.',
  };
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, fileName), brought.bytes);
  writeFileSync(join(outDir, recordName), `${JSON.stringify(record, null, 2)}\n`);
  say(`written: ${fileName} (${brought.bytes.length} bytes, sha256 ${record.file.sha256}), ${sound.frames} samples an ear at ${sampleRate} a second, ${record.file.seconds.toFixed(3)} s; its record ${recordName}; both in ${outDir}.`);
  say("this is the world's stem alone: no music and no spoken word is in it. How it sounds is not known here.");
  say(lastRow);
  return end;
}

try {
  process.exitCode = await main();
} catch (fault) {
  console.error(`mix: ${String(fault instanceof Error ? fault.message : fault).replace(/\.$/, '')}. Nothing is written.`);
  process.exitCode = endOf(fault);
}
