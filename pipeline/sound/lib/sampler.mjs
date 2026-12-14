// The tool that makes a sound sampler and the listening file of the sound test (kit/12-SOUND.md, 9. What Brandon
// hears): a video of plain text on a plain dark ground, one card a sound, each sound played once. Started by node
// and its path:
//
//   node pipeline/sound/lib/sampler.mjs --listening --private <folder of the private sound repo> --audio-kbps <n> [--out <folder>]
//   node pipeline/sound/lib/sampler.mjs --sampler --list <file.json> --number <NN> --group <name> --audio-kbps <n> --out <folder> [--of-the-test]
//   node pipeline/sound/lib/sampler.mjs --model-test --number <NN> --private <folder> --audio-kbps <n> [--out <folder>] [--record <file.md>]
//   node pipeline/sound/lib/sampler.mjs --bracket-test --number <NN> --private <folder> --audio-kbps <n> [--out <folder>]
//   node pipeline/sound/lib/sampler.mjs --test-lists --private <folder> --out <folder>
//
// It reads files of this machine and starts ffmpeg and ffprobe on files of this machine. It opens no address, calls
// no service, buys nothing, loads no file of the sound code that fetches, and writes nothing into the private sound
// repo's sfx folders: a gain here is a number for listening, and no bought file changes. It writes the video, its
// record (JSON) and its time list beside it, in a folder this repo's git ignores; none of the three is ever
// committed to this repo. The model test writes one text more, `audio/records/model-test.md`, which alone says which
// model's clip is A; this tool prints that nowhere (THE SOUND TEST BESIDE THE LISTENING FILE, below).
//
// THE LEVELS. The listening file (addendum 005, rule 49; `elevenlabs.soundTest.reviewPeakDb`): each take by one gain
// of its own, the same for the whole take, that puts its highest peak at that number, and never more turn-up than
// `elevenlabs.checks.maxTurnUpDb`. A sampler (kit/12-SOUND.md, 8: "The sound of a finished video"): the whole file by
// one gain to `mix.programLufs` with the true peak under `mix.truePeakMaxDb`; where one gain cannot reach both, the
// peak bound wins and the record says the loudness reached. No limiter, no compressor, no gain that moves. The model
// test and the bracket test (the lead, Dec 14, 2026): the listening file's rule, so that a take plays there as here.
//
// THE NUMBERS. The size and the frame rate are the config's (`formats.preview`), the levels are the config's keys
// above, the sample rate is that of the first of `elevenlabs.soundFormats`. The bit rate of the sound has no key: it
// is handed in by flag and written in the record. The numbers of the cards (margins, sizes, pauses, the proof's
// bounds) are the config's block `sampler.card`, read into SHAPE below, one object; every function takes them as
// arguments and holds none.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { closeSync, existsSync, mkdirSync, mkdtempSync, openSync, readFileSync, readSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readConfig, readFlags, rootPath } from '../../../tools/lib/config.mjs';
import { listeningGain, sourceOf } from './fix.mjs';
import { parseLedger } from './ledger.mjs';
import { decodeFile } from './wav.mjs';
import {
  dbOf, filterOf, floatWavBytes, frameFacts, loudnessOf, matchFaults, matchSets, MEASURES, PAIR_KINDS, peakOfSound, planOf, PLACEHOLDER, proofFrames, quietSetsOf,
  readFace, samplesOf, takeGain, textFilesOf, timeListOf, wholeGain, withGain,
} from './sampler-core.mjs';

/** The face of the cards: the project's own, as the installed package holds it in a form ffmpeg reads. */
export const FACE_FILE = 'node_modules/@fontsource/literata/files/literata-latin-400-normal.woff';
export const FACE_NAME = 'Literata, weight 400, upright (the file of the installed package @fontsource/literata)';
/** The name of the listening file (the lead, Dec 14, 2026: `export.files` gives a listening file no name). */
export const LISTENING_NAME = 'Swamp Temple Expedition - Sound Test Listening File - 1280x720.mp4';

/** The keys of the block `sampler.card` of the config, and what each holds: a number, words, or a list of three numbers from 0 to 255. */
const CARD_KEYS = Object.freeze({
  marginFraction: 'number', slackPx: 'number', gapPx: 'number', channels: 'number',
  styles: Object.freeze({ title: Object.freeze({ sizePx: 'number', pitchPx: 'number' }), body: Object.freeze({ sizePx: 'number', pitchPx: 'number' }), small: Object.freeze({ sizePx: 'number', pitchPx: 'number' }) }),
  paint: Object.freeze({ ground: 'colour', ink: 'colour' }),
  timing: Object.freeze({ firstCardSeconds: 'number', leadSeconds: 'number', tailSeconds: 'number', minCardSeconds: 'number' }),
  video: Object.freeze({ crf: 'number', preset: 'words', keyframeSeconds: 'number', threads: 'number' }),
  proof: Object.freeze({ groundTolerance: 'number', inkThreshold: 'number', boxPadPx: 'number', maxRunOfSize: 'number', widthToleranceOfSize: 'number' }),
  sampler: Object.freeze({ stepDb: 'number', tries: 'number' }),
});

/**
 * The numbers of the cards and of their proof, read from the block `sampler.card` of the config handed in and
 * frozen. A key the block lacks, or one that holds what it should not, is refused with its path; this file holds
 * none of the numbers itself.
 */
export function shapeOf(config) {
  const read = (keys, from, path) => {
    if (from === null || typeof from !== 'object' || Array.isArray(from)) throw new Error(`the config lacks the block \`${path}\``);
    const out = {};
    for (const [key, kind] of Object.entries(keys)) {
      const v = from[key];
      const here = `${path}.${key}`;
      if (typeof kind === 'object') out[key] = read(kind, v, here);
      else if (kind === 'number') { if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error(`the config lacks the number \`${here}\``); out[key] = v; }
      else if (kind === 'words') { if (typeof v !== 'string' || v === '') throw new Error(`the config lacks the words \`${here}\``); out[key] = v; }
      else {
        if (!Array.isArray(v) || v.length !== 3 || !v.every((c) => Number.isInteger(c) && c >= 0 && c <= 255)) throw new Error(`the config lacks the colour \`${here}\` (three whole numbers from 0 to 255)`);
        out[key] = Object.freeze([...v]);
      }
    }
    return Object.freeze(out);
  };
  return read(CARD_KEYS, config?.sampler?.card, 'sampler.card');
}

/** The numbers of the cards and of their proof as the config has them (`sampler.card`), handed to every function that needs one. */
export const SHAPE = shapeOf(readConfig());

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

// The two programs this file starts, each by its name, on files of this machine.
function ended(program, got) {
  if (got.status !== 0) throw new Error(`${program} ended with ${got.status}: ${String(got.stderr).trim().split('\n').slice(-3).join(' | ')}`);
  return got;
}
const ffmpeg = (args, options = {}) => ended('ffmpeg', spawnSync('ffmpeg', args, { maxBuffer: 2 ** 30, ...options }));
const ffprobe = (args, options = {}) => ended('ffprobe', spawnSync('ffprobe', args, { maxBuffer: 2 ** 30, ...options }));

/** The layout, the timing and the proof's bounds for a size and a frame rate, from the numbers handed in. */
export function shapeFor({ width, height, fps, sampleRate }, shape) {
  const marginPx = Math.ceil(width * shape.marginFraction);
  return {
    layout: { width, height, marginPx, slackPx: shape.slackPx, gapPx: shape.gapPx, styles: shape.styles },
    timing: { fps, sampleRate, ...shape.timing },
    // The proof holds the ink to the lead's bound, a twentieth of the width, on every side.
    proof: { groundTolerance: shape.proof.groundTolerance, inkThreshold: shape.proof.inkThreshold, marginPx: Math.ceil(width / 20), boxPadPx: shape.proof.boxPadPx, maxRunPx: Math.ceil(shape.proof.maxRunOfSize * Math.max(...Object.values(shape.styles).map((s) => s.sizePx))), widthToleranceOfSize: shape.proof.widthToleranceOfSize },
  };
}

/** A sound's samples at the rate of the file: as the file holds them, or through ffmpeg where its rate is another. */
export function decodeAt(path, sampleRate) {
  const sound = decodeFile(path);
  if (sound.sampleRate === sampleRate) return { ...sound, resampledFrom: null };
  const got = ffmpeg(['-v', 'error', '-nostdin', '-i', path, '-ar', String(sampleRate), '-f', 'f32le', '-acodec', 'pcm_f32le', '-']);
  const count = sound.channels.length;
  const all = new Float32Array(got.stdout.buffer, got.stdout.byteOffset, Math.floor(got.stdout.length / 4));
  const frames = Math.floor(all.length / count);
  const channels = Array.from({ length: count }, () => new Float32Array(frames));
  for (let i = 0; i < frames; i += 1) for (let c = 0; c < count; c += 1) channels[c][i] = all[i * count + c];
  return { sampleRate, channels, frames, fullScale: 1, resampledFrom: sound.sampleRate };
}

/** The loudness of the whole and the true peak of a file's sound, by ffmpeg's ebur128. */
export function measureFile(path) {
  const got = ffmpeg(['-nostdin', '-hide_banner', '-nostats', '-i', path, '-map', '0:a:0', '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' });
  return loudnessOf(got.stderr);
}

/** What ffprobe says of a made file: its picture, its sound and its length. */
export function probeFile(path) {
  const got = ffprobe(['-v', 'error', '-count_frames', '-show_entries', 'stream=codec_type,codec_name,width,height,pix_fmt,r_frame_rate,nb_read_frames,sample_rate,channels,bit_rate,duration:format=duration,size', '-of', 'json', path], { encoding: 'utf8' });
  const told = JSON.parse(got.stdout);
  const video = told.streams.find((s) => s.codec_type === 'video');
  const audio = told.streams.find((s) => s.codec_type === 'audio');
  return {
    video: { codec: video.codec_name, width: video.width, height: video.height, pixFmt: video.pix_fmt, frameRate: video.r_frame_rate, frames: Number(video.nb_read_frames), seconds: Number(video.duration) },
    audio: { codec: audio.codec_name, sampleRate: Number(audio.sample_rate), channels: audio.channels, bitRate: Number(audio.bit_rate), seconds: Number(audio.duration) },
    seconds: Number(told.format.duration), bytes: Number(told.format.size),
  };
}

/** The proof on the drawn frames of a made file: of each card its first, middle and last frame, by their bytes. */
export function proveFrames(path, plan, paint, proof, scratch) {
  const wanted = proofFrames(plan);
  const pick = join(scratch, 'proof-frames.txt');
  const raw = join(scratch, 'proof-frames.rgb');
  writeFileSync(pick, `select='${wanted.map((w) => `eq(n\\,${w.frame})`).join('+')}'`);
  ffmpeg(['-v', 'error', '-nostdin', '-y', '-i', path, '-map', '0:v:0', '-/filter:v', pick, '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'rgb24', raw]);
  const size = plan.width * plan.height * 3;
  const got = statSync(raw).size / size;
  if (got !== wanted.length) throw new Error(`the proof asked for ${wanted.length} frames and ${got} came`);
  const fd = openSync(raw, 'r');
  const frame = Buffer.alloc(size);
  const sum = { framesProved: wanted.length, cards: plan.cards.length, faults: [], groundFurthest: 0, inkLeft: plan.width, inkRight: -1, inkTop: plan.height, inkBottom: -1, longestRunAlong: 0, longestRunDown: 0, linesPlanned: 0, linesWithInk: 0, widthApartMost: 0, widthApartMostOfSize: 0, corners: [] };
  try {
    wanted.forEach((w, i) => {
      readSync(fd, frame, 0, size, i * size);
      const facts = frameFacts(frame, plan.cards[w.n], { width: plan.width, height: plan.height, ground: paint.ground }, proof);
      for (const f of facts.faults) sum.faults.push(`card ${w.n}, frame ${w.frame}: ${f}`);
      sum.groundFurthest = Math.max(sum.groundFurthest, facts.groundFurthest);
      sum.inkLeft = Math.min(sum.inkLeft, facts.inkBox.minX);
      sum.inkRight = Math.max(sum.inkRight, facts.inkBox.maxX);
      sum.inkTop = Math.min(sum.inkTop, facts.inkBox.minY);
      sum.inkBottom = Math.max(sum.inkBottom, facts.inkBox.maxY);
      sum.longestRunAlong = Math.max(sum.longestRunAlong, facts.longestRunAlong);
      sum.longestRunDown = Math.max(sum.longestRunDown, facts.longestRunDown);
      sum.linesPlanned += facts.linesPlanned;
      sum.linesWithInk += facts.linesWithInk;
      for (const l of facts.lines) { sum.widthApartMost = Math.max(sum.widthApartMost, Math.abs(l.apart)); sum.widthApartMostOfSize = Math.max(sum.widthApartMostOfSize, Math.abs(l.apartOfSize)); }
      if (i === 0) sum.corners = facts.corners;
    });
  } finally { closeSync(fd); }
  sum.marginLeft = sum.inkLeft;
  sum.marginRight = plan.width - 1 - sum.inkRight;
  sum.marginTop = sum.inkTop;
  sum.marginBottom = plan.height - 1 - sum.inkBottom;
  sum.marginAsked = proof.marginPx;
  rmSync(raw, { force: true });
  return sum;
}

/**
 * Makes one video. `sounds[i]`: { cue, take, takeNumber, name, description, found, notFoundWhy, checks, placed,
 * path } and, where found, the decoded `sound`. `levels`: for a listening file { aimDb, maxTurnUpDb }, for a sampler
 * { programLufs, truePeakMaxDb }. Returns the record; writes the video, the record and the time list into `outDir`.
 */
export function makeVideo({ kind, sounds, project, number, group, name, outDir, size, levels, audioKbps, shape = SHAPE, faceFile = rootPath(FACE_FILE), faceName = FACE_NAME, config = null, never = [], matcher = matchSets }) {
  if (!Number.isInteger(audioKbps) || audioKbps <= 0) throw new Error('the bit rate of the sound is handed in by flag (--audio-kbps), a whole number of thousand bits a second: no key holds it');
  const face = readFace(readFileSync(faceFile));
  const { layout, timing, proof } = shapeFor(size, shape);
  const laid = sounds.map((s) => ({ ...s, frames: s.found ? s.sound.frames : 0, seconds: s.found ? s.sound.frames / size.sampleRate : 0 }));
  // The plan as it stands before any match: the cards, their times, and where each sound lies in the samples.
  let plan = planOf({ kind, sounds: laid, project, number, group }, layout, timing, face);
  // `never`: words that may stand nowhere in this video's cards, its record or its time list (a model's name, a
  // take's file name). Held before anything is drawn, and again on the record before it is written.
  const mayNotHold = (text, where) => { for (const word of never) if (String(text).includes(word)) throw new Error(`${where} holds words it may not hold: nothing more is written`); };
  const cardsMayNotHold = (cards) => { for (const card of cards) { for (const line of card.lines) mayNotHold(line.text, `card ${card.n}`); if (!card.first) mayNotHold(`${card.take} ${card.name} ${card.cue}`, `card ${card.n}`); } };
  cardsMayNotHold(plan.cards);
  // The match of takes heard against each other (the lead's ruling SB-5, Dec 14, 2026): where `levels.match` is
  // handed in, for a video whose sounds come two by two. The tool as it is started always hands it in.
  const matching = PAIR_KINDS.includes(kind) && levels.match !== undefined && levels.match !== null;
  let match = null;
  // The level of each take by a gain of its own: the listening file, and the videos whose sounds come two by two.
  const eachByItsOwn = kind === 'listening' || PAIR_KINDS.includes(kind);
  const scratch = mkdtempSync(join(tmpdir(), 'sound-sampler-'));
  try {
    // The gains of the takes: a listening file, one each; a sampler, none (0 dB each), and one for the whole.
    const rows = laid.map((s) => {
      if (!s.found) return { take: s.take, found: false, peakDb: null, gainDb: null, peakAfterDb: null, note: s.notFoundWhy ? `file not found: ${s.notFoundWhy}` : 'file not found' };
      const peakDb = dbOf(peakOfSound(s.sound));
      if (!eachByItsOwn) return { take: s.take, found: true, peakDb, gainDb: 0, peakAfterDb: peakDb, note: '' };
      if (!(peakDb > Number.NEGATIVE_INFINITY)) return { take: s.take, found: true, peakDb: null, gainDb: 0, peakAfterDb: null, note: 'the take is silent: no gain puts its peak anywhere' };
      const gain = takeGain(peakDb, levels);
      // Where the config is handed in, the kit's own number for this gain is held against it (lib/fix.mjs, listeningGain).
      if (config !== null) {
        const kit = listeningGain(s.sound, config);
        if (kit.refusal || Math.abs(kit.gainDb - gain.askedDb) > 1e-9) throw new Error(`${s.take}: the gain here (${gain.askedDb}) is not the gain of the fix's own function (${kit.refusal ?? kit.gainDb})`);
      }
      return { take: s.take, found: true, peakDb, gainDb: gain.gainDb, peakAfterDb: gain.peakAfterDb, held: gain.held, note: gain.held ? `the turn-up is held at ${levels.maxTurnUpDb} dB: its peak stands under ${levels.aimDb} dBFS` : '' };
    });
    const theSounds = laid.map((s) => (s.found ? s.sound : null));
    let dry = samplesOf(plan, theSounds, rows.map((r) => r.gainDb ?? 0), shape.channels);
    const wav = join(scratch, 'sound.wav');
    // Two by two: the loudness of each take as it plays here, by two measures, read from the samples of the file.
    const one = join(scratch, 'one.wav');
    const loudnessOfEach = (samples) => plan.cards.filter((c) => !c.first).map((card, i) => {
      if (!rows[i].found || card.soundSamples === 0) return null;
      const part = samples.subarray(card.soundStartSample * shape.channels, (card.soundStartSample + card.soundSamples) * shape.channels);
      let squares = 0;
      for (let k = 0; k < part.length; k += 1) squares += part[k] * part[k];
      writeFileSync(one, floatWavBytes(part, { channels: shape.channels, sampleRate: size.sampleRate }));
      const lufs = measureFile(one).loudnessLufs;
      const rmsDb = dbOf(Math.sqrt(squares / part.length));
      return { integratedLufs: Number.isFinite(lufs) ? lufs : null, rmsDb: Number.isFinite(rmsDb) ? rmsDb : null };
    });
    if (PAIR_KINDS.includes(kind)) loudnessOfEach(dry).forEach((l, i) => { if (l) rows[i].loudnessAfterGain = l; });
    if (matching) {
      const numbers = levels.match;
      const idOf = (i) => `${laid[i].take}`;
      const asked = rows.map((row, i) => ({ id: idOf(i), cue: laid[i].cue, seconds: laid[i].seconds, integratedLufs: row.loudnessAfterGain?.integratedLufs ?? null, rmsDb: row.loudnessAfterGain?.rmsDb ?? null }));
      const got = matcher({ takes: asked, withinDb: numbers.withinDb, integratedMinSeconds: numbers.integratedMinSeconds, floorDb: numbers.floorDb });
      // The floor: a set that would play under it is not made, and the video stops here, with nothing written.
      const under = got.sets.filter((set) => set.underFloor);
      if (under.length > 0) throw new Error(`the match would put ${under.map((set) => `the set ${set.cue} at ${set.levelDb.toFixed(2)} ${MEASURES[set.measure]}`).join(' and ')}, under the floor of ${numbers.floorDb}: the video is not made`);
      const quietCues = quietSetsOf(got.sets, numbers.quietLineDb);
      // The first card says it, where the words fit by the card's own proof; where they do not, it stays as it was.
      let firstCard = 'the words of the match stand on it';
      try {
        const again = planOf({ kind, sounds: laid, project, number, group, matched: { quietCues } }, layout, timing, face);
        for (const [k, card] of again.cards.entries()) if (card.startFrame !== plan.cards[k].startFrame || card.frames !== plan.cards[k].frames || card.soundStartSample !== plan.cards[k].soundStartSample) throw new Error(`card ${card.n} moved when the words of the match were set on the first card`);
        plan = again;
      } catch (error) {
        if (!/^a card does not fit/.test(error.message)) throw error;
        firstCard = 'left as it was: the words of the match do not fit on it';
      }
      cardsMayNotHold(plan.cards);
      got.takes.forEach((t, i) => {
        if (t.id !== idOf(i)) throw new Error('the match gave its takes back in another order');
        rows[i].turnDownDb = t.turnDownDb;
        rows[i].playsAtGainDb = rows[i].gainDb - t.turnDownDb;
        if (rows[i].peakAfterDb !== null) rows[i].peakAfterDb -= t.turnDownDb;
        rows[i].matchMeasure = MEASURES[t.measure];
        rows[i].levelBeforeMatchDb = t.levelDb;
        if (t.turnDownDb !== 0) rows[i].note = `${rows[i].note === '' ? '' : `${rows[i].note}; `}turned down ${t.turnDownDb.toFixed(2)} dB to the quieter take of its cue`;
      });
      dry = samplesOf(plan, theSounds, rows.map((r) => r.playsAtGainDb ?? 0), shape.channels);
      // Measured anew on the takes as they now play, and proved: a step that did not match is caught here.
      const after = loudnessOfEach(dry);
      after.forEach((l, i) => { rows[i].loudnessAfterMatch = l; rows[i].levelAfterMatchDb = got.takes[i].measure === 'integrated' ? l?.integratedLufs ?? null : l?.rmsDb ?? null; });
      const faults = matchFaults({ takes: rows.map((row, i) => ({ id: idOf(i), cue: laid[i].cue, turnDownDb: row.turnDownDb, levelAfterDb: row.levelAfterMatchDb })), withinDb: numbers.withinDb });
      if (faults.length > 0) throw new Error(`the match is not held: ${faults.join('; ')}: the video is not made`);
      match = {
        rule: 'after its own gain, every take of a cue louder than the quietest take of that cue is turned down to it, by one measure for the set: integrated loudness where every take of the set is integratedMinSeconds long or longer, else the RMS of the whole take; turn-down only; no limiter, no compressor, no filter',
        ...numbers, firstCard, quietLineGivenTo: quietCues,
        sets: got.sets.map((set) => {
          const levels2 = set.ids.map((id) => rows[rows.findIndex((_, i) => idOf(i) === id)].levelAfterMatchDb);
          return { cue: set.cue, measure: MEASURES[set.measure], commonLevelDb: set.levelDb, apartAfterDb: Math.max(...levels2) - Math.min(...levels2), within: true, quietLine: quietCues.includes(set.cue) };
        }),
      };
    }
    for (const file of textFilesOf(plan)) writeFileSync(join(scratch, file.name), file.text);
    const graph = join(scratch, 'graph.txt');
    writeFileSync(graph, filterOf(plan, shape.paint, { fontFile: faceFile, textDir: scratch }));
    const out = join(outDir, name);
    mkdirSync(outDir, { recursive: true });
    const encode = (samples) => {
      writeFileSync(wav, floatWavBytes(samples, { channels: shape.channels, sampleRate: size.sampleRate }));
      ffmpeg(['-v', 'error', '-nostdin', '-y', '-/filter_complex', graph, '-i', wav, '-map', '[v]', '-map', '0:a:0',
        '-frames:v', String(plan.frames), '-c:v', 'libx264', '-preset', shape.video.preset, '-crf', String(shape.video.crf), '-pix_fmt', 'yuv420p',
        '-g', String(Math.round(shape.video.keyframeSeconds * size.fps)), '-threads', String(shape.video.threads),
        '-c:a', 'aac', '-b:a', `${audioKbps}k`, '-ar', String(size.sampleRate), '-ac', String(shape.channels),
        '-movflags', '+faststart', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:v', '+bitexact', '-flags:a', '+bitexact', out]);
    };

    let whole = null;
    if (kind === 'sampler') {
      writeFileSync(wav, floatWavBytes(dry, { channels: shape.channels, sampleRate: size.sampleRate }));
      const asItIs = measureFile(wav);
      if (!(asItIs.truePeakDb > Number.NEGATIVE_INFINITY) || !(asItIs.loudnessLufs > Number.NEGATIVE_INFINITY)) throw new Error('the sampler holds no sound that can be measured: no gain brings silence to a loudness');
      const first = wholeGain(asItIs, levels);
      let gainDb = first.gainDb;
      let measured = null;
      let tries = 0;
      for (;;) {
        tries += 1;
        encode(withGain(dry, gainDb));
        measured = measureFile(out);
        if (measured.truePeakDb <= levels.truePeakMaxDb) break;
        if (tries >= shape.sampler.tries) throw new Error(`the sampler's true peak stands at ${measured.truePeakDb} dBFS after ${tries} tries, over ${levels.truePeakMaxDb}`);
        gainDb -= (measured.truePeakDb - levels.truePeakMaxDb) + shape.sampler.stepDb;
      }
      whole = { asItIs, gainDb, encodes: tries, peakBoundWon: first.peakBoundWon || tries > 1, programLufs: levels.programLufs, truePeakMaxDb: levels.truePeakMaxDb, loudnessReachedLufs: measured.loudnessLufs, truePeakDb: measured.truePeakDb };
    } else {
      encode(dry);
    }

    const measured = measureFile(out);
    const probe = probeFile(out);
    const frames = proveFrames(out, plan, shape.paint, proof, scratch);
    const bytes = readFileSync(out);
    const record = {
      what: kind === 'listening' ? 'the listening file of the sound test' : kind === 'modelTest' ? `the model test of the sound test, ${number}` : kind === 'bracketTest' ? `the bracket test of the sound test, ${number}` : `sound sampler ${number}, the group ${group}`,
      file: name, bytes: bytes.length, sha256: sha256(bytes), seconds: plan.seconds, frames: plan.frames,
      picture: { width: plan.width, height: plan.height, fps: plan.fps, codec: probe.video.codec, pixFmt: probe.video.pixFmt, framesRead: probe.video.frames, face: faceName, faceFile: FACE_FILE, ground: shape.paint.ground, ink: shape.paint.ink, crf: shape.video.crf },
      sound: {
        codec: probe.audio.codec, bitRateAsked: audioKbps * 1000, bitRateAskedBy: 'the flag --audio-kbps; the lead\'s number for these files (Dec 14, 2026); no config key holds it', bitRateRead: probe.audio.bitRate,
        sampleRate: probe.audio.sampleRate, channels: probe.audio.channels,
      },
      levels: eachByItsOwn
        ? { rule: 'each take by one gain of its own, the same for the whole take, that puts its highest peak at aimDb; never more turn-up than maxTurnUpDb; no limiter, no compressor, no moving gain', aimDb: levels.aimDb, maxTurnUpDb: levels.maxTurnUpDb }
        : { rule: 'the whole file by one gain to programLufs with the true peak under truePeakMaxDb; the peak bound wins', ...whole },
      measuredOfTheWholeFile: { loudnessLufs: measured.loudnessLufs, truePeakDb: measured.truePeakDb, judgedAgainst: eachByItsOwn ? 'nothing' : 'mix.programLufs and mix.truePeakMaxDb' },
      ...(match ? { match } : {}),
      cards: plan.cards.map((card) => (card.first
        ? { n: 0, first: true, startSeconds: card.startSeconds, seconds: card.seconds, lines: card.lines.map((l) => l.text) }
        : { n: card.n, cue: card.cue, take: card.take, name: card.name, startSeconds: card.startSeconds, seconds: card.seconds, soundStartSeconds: card.soundStartSeconds, soundSeconds: card.soundSeconds, ...rows[card.n - 1], checks: laid[card.n - 1].checks ?? null, placed: laid[card.n - 1].placed ?? null, resampledFrom: laid[card.n - 1].sound?.resampledFrom ?? null, lines: card.lines.map((l) => l.text) })),
      proofOfTheFrames: frames,
      shape: { ...shapeFor(size, shape), video: shape.video, channels: shape.channels },
      howItSounds: 'UNKNOWN until Brandon has listened',
    };
    const timeList = timeListOf(plan, rows);
    mayNotHold(JSON.stringify(record), 'the record');
    mayNotHold(timeList, 'the time list');
    writeFileSync(`${out}.record.json`, `${JSON.stringify(record, null, 1)}\n`);
    writeFileSync(`${out}.times.txt`, timeList);
    return { record, plan, rows, timeList, path: out };
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

/** The checks and the place in the world of a take, as the ledger's row and the pack's index say them. */
export function statedOf(take, ledgerRow, packs) {
  const note = String(ledgerRow?.note ?? '');
  const failed = /checks failed: (.*)$/.exec(note);
  const checks = /checks: all passed/.test(note) ? { passed: true, failed: [] } : failed ? { passed: false, failed: failed[1].split(/,\s*/).filter(Boolean) } : null;
  const placedRow = (packs?.packs ?? []).flatMap((p) => p.sounds).find((s) => s.id === take);
  const silent = (packs?.silent ?? []).find((s) => s.take === take);
  let placed = 'not placed';
  if (placedRow) placed = placedRow.status === PLACEHOLDER ? PLACEHOLDER : String(placedRow.status ?? 'placed');
  if (silent && checks) checks.note = `The pack's index: ${silent.why.split(':')[0]}`;
  return { checks, placed };
}

/** The sum a record holds for a take as it was bought, where it holds one. */
export function recordSumOf(text, take) {
  const m = new RegExp(`\`sfx/source/${take.replace(/\./g, '\\.')}\\.wav\` in the private sound repo, (\\d+) bytes, SHA-256 \`([0-9a-f]{64})\``).exec(String(text));
  return m ? { bytes: Number(m[1]), sha256: m[2] } : null;
}

// THE SOUND TEST BESIDE THE LISTENING FILE.
// What the sound test shows beside the listening file (kit/12-SOUND.md, 9. What Brandon hears): the lists of the
// model test, of the bracket test and of the samplers by group, made from the takes that were bought and from
// nothing else. Nothing here opens an address, calls a service or buys; no bought file is changed. The videos are
// made by `makeVideo` above from these lists.
//
// THE MODEL TEST IS BLIND. Each of its sounds was made once on each of two sound models. Which model's clip is
// marked A is picked by a seed, anew for each sound, and that pick stands in one place alone: the record
// `audio/records/model-test.md`. What is handed to the maker of the video (the `sounds`) names a cue and a letter and
// never a model or a file; what is counted of the takes (`held`) is counts alone. The pick is returned beside them
// for the record's writer, and for no one else.

/** The two letters of a pair, in the order they play. */
export const LETTERS = Object.freeze(['A', 'B']);
/** The plain words of the two cards of a sound in the bracket test (the lead, Dec 14, 2026). */
export const BY_SPEECH_MODEL = 'Made by the speech model from words in brackets.';
export const BY_SOUND_MODEL = 'Made by the sound-effects model.';
/** The first row of the model test's record. */
export const NOT_TO_BE_READ_OUT = 'NOT TO BE READ OUT TO BRANDON, AND NOT TO BE PASSED ON IN ANY STATUS OR MAIL, BEFORE HE HAS ANSWERED REVIEW STOP 2, OR SOONER ONLY IF HE ASKS.';

/** A small seeded source of numbers from 0 up to 1: the same seed gives the same numbers on every machine. */
export function seededStream(seed) {
  if (!Number.isInteger(seed)) throw new Error('a seed is a whole number');
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Which model's clip is A, for each sound: one number of the seeded stream a sound, in the order of the list; under
 * a half the first of `models` is A, else the second. `models` holds two names and no more.
 */
export function pickOfA({ seed, cues, models }) {
  if (!Array.isArray(models) || models.length !== LETTERS.length || models[0] === models[1]) throw new Error('the model test is of two models, each with a name of its own');
  const next = seededStream(seed);
  return cues.map((cue) => { const first = next() < 1 / 2 ? 0 : 1; return { cue, A: models[first], B: models[1 - first] }; });
}

/** The name of a clip of a test as the buying named it (./plan.mjs): its test, its cue, its take and its model. */
export const clipName = (test, cue, model) => `${test === 'bracket' ? 'bracket-test' : 'model-test'}/${cue}.1.${model}`;

// One clip, held against the ledger: where it lies, its bytes and its sum, and its samples where it is there.
function clipOf({ dir, clip, config, ledgerRows, decode }) {
  const rowIndex = ledgerRows.findIndex((r) => r.cue_file === clip);
  const path = existsSync(dir) ? sourceOf(dir, clip, config) : null;
  const facts = { clip, ledgerRow: rowIndex + 1, inLedger: rowIndex !== -1 && ledgerRows[rowIndex].outcome === 'kept', found: false, bytes: null, sha256: null, seconds: null };
  if (path === null || !facts.inLedger) return { facts, sound: null };
  const bytes = readFileSync(path);
  facts.bytes = bytes.length;
  facts.sha256 = sha256(bytes);
  let sound = null;
  try { sound = decode(path); } catch { return { facts, sound: null }; }
  facts.found = true;
  facts.seconds = sound.frames / sound.sampleRate;
  facts.file = `${config.elevenlabs.sourceRepo.folders.source}/${clip}${path.slice(path.lastIndexOf('.'))}`;
  return { facts, sound };
}

const nameOf = (cues, id) => cues.cues.find((c) => c.id === id)?.name ?? id;

/**
 * The sounds of the model test in the order they play: the sounds of `elevenlabs.modelTest.sounds` in the list's
 * order, and of each first A and then B. `sounds` is what the video's maker gets: a cue, a name, a letter and the
 * samples. `pick` is for the record's writer alone. `never`: the words no card and no record of the video may hold.
 */
export function modelTestSounds({ privateDir, config, cues, ledgerRows, seed, decode }) {
  const el = config.elevenlabs;
  const dir = join(privateDir, el.sourceRepo.folders.source);
  const ids = el.modelTest.sounds.map((s) => s.cue);
  const picked = pickOfA({ seed, cues: ids, models: el.modelTest.models });
  const held = { asked: ids.length * LETTERS.length, inLedger: 0, found: 0, notFound: 0 };
  const sounds = [];
  const pick = [];
  for (const row of picked) {
    const name = nameOf(cues, row.cue);
    for (const letter of LETTERS) {
      const { facts, sound } = clipOf({ dir, clip: clipName('model', row.cue, row[letter]), config, ledgerRows, decode });
      if (facts.inLedger) held.inLedger += 1;
      if (facts.found) held.found += 1; else held.notFound += 1;
      sounds.push({ cue: row.cue, take: `${row.cue} ${letter}`, takeNumber: 1, name, mark: letter, found: facts.found, ...(facts.found ? { sound } : {}) });
      pick.push({ cue: row.cue, name, letter, model: row[letter], ...facts });
    }
  }
  return { sounds, held, pick, never: neverOf(config) };
}

/**
 * The sounds of the bracket test in the order they play: the sounds of `elevenlabs.bracketTest.sounds` in the list's
 * order, and of each first the clip the speech model made from words in brackets, then the clip of the sound-effects
 * model that `elevenlabs.soundModel` names. A card says in plain words which it is, and names no model.
 */
export function bracketTestSounds({ privateDir, config, cues, ledgerRows, decode }) {
  const el = config.elevenlabs;
  const dir = join(privateDir, el.sourceRepo.folders.source);
  const held = { asked: el.bracketTest.sounds.length * LETTERS.length, inLedger: 0, found: 0, notFound: 0 };
  const sounds = [];
  const clips = [];
  for (const cue of el.bracketTest.sounds) {
    const name = nameOf(cues, cue);
    const two = [
      { words: BY_SPEECH_MODEL, label: `${cue}, the speech model`, clip: clipName('bracket', cue, el.bracketTest.model) },
      { words: BY_SOUND_MODEL, label: `${cue}, the sound-effects model`, clip: clipName('model', cue, el.soundModel) },
    ];
    for (const one of two) {
      const { facts, sound } = clipOf({ dir, clip: one.clip, config, ledgerRows, decode });
      if (facts.inLedger) held.inLedger += 1;
      if (facts.found) held.found += 1; else held.notFound += 1;
      sounds.push({ cue, take: one.label, takeNumber: 1, name, mark: one.words, found: facts.found, ...(facts.found ? { sound } : {}) });
      clips.push({ cue, name, madeBy: one.words, ...facts });
    }
  }
  return { sounds, held, clips, never: neverOf(config) };
}

/** The words no card of these videos may hold, and no record or time list beside them: every model's name. */
export function neverOf(config) {
  const el = config.elevenlabs;
  return [...new Set([...el.modelTest.models, el.bracketTest.model, el.soundModel].map(String))];
}

/**
 * The text of `audio/records/model-test.md`: its first row says it is not to be read out; then the video, the seed
 * and the rule of the pick; then, for each sound, which model is A and which is B, with each clip's file and sum.
 */
/**
 * The makes of the model test's video that a record already names, but for the one called `video`: read from the
 * rows of the record that name a video by its bytes and its sum, and from nothing else of it. A second make with the
 * same seed has the same pick, and the record goes on naming the make before it.
 */
export function earlierMakesOf(text, video) {
  const out = [];
  for (const line of String(text).split('\n')) {
    const m = /^- (?:The video|An earlier make of the same pick): `([^`]+)`, (\d+) bytes, SHA-256 `([0-9a-f]{64})`/.exec(line);
    if (m && m[1] !== video && !out.some((o) => o.video === m[1])) out.push({ video: m[1], bytes: Number(m[2]), sha256: m[3] });
  }
  return out;
}

export function modelTestRecord({ project, video, videoBytes, videoSha256, seed, seedPath, models, pick, earlier = [] }) {
  const cues = [...new Set(pick.map((p) => p.cue))];
  const of = (cue, letter) => pick.find((p) => p.cue === cue && p.letter === letter);
  const lines = [
    NOT_TO_BE_READ_OUT,
    '',
    `# ${project}: the model test, which clip is A and which is B`,
    '',
    'kit/12-SOUND.md, 9. What Brandon hears: "Which model is A is picked by seed for each sound and written in `audio/records/model-test.md`. Which clip was which is told once he has answered Review stop 2, or sooner if he asks."',
    '',
    `- The video: \`${video}\`, ${videoBytes} bytes, SHA-256 \`${videoSha256}\`. It lies in the private sound repo and is not in this repo. Its cards, its record and its time list name a cue and a letter and no model.`,
    ...earlier.map((e) => `- An earlier make of the same pick: \`${e.video}\`, ${e.bytes} bytes, SHA-256 \`${e.sha256}\`. It lies in the private sound repo as well.`),
    `- The seed: ${seed}, the config's \`${seedPath}\`.`,
    `- The rule of the pick (pipeline/sound/lib/sampler.mjs, pickOfA): one number of the seeded stream for each sound, in the order of \`elevenlabs.modelTest.sounds\`; under a half, the first of \`elevenlabs.modelTest.models\` (\`${models[0]}\`) is A; else the second (\`${models[1]}\`) is A. The other is B.`,
    '- Nothing was bought to make the video or this record: the six clips are those of the model test, as the ledger has them.',
    '',
    '| Cue | Name | A | B |',
    '| --- | --- | --- | --- |',
    ...cues.map((cue) => `| ${cue} | ${of(cue, 'A').name} | \`${of(cue, 'A').model}\` | \`${of(cue, 'B').model}\` |`),
    '',
    '## The clips',
    '',
    ...pick.map((p) => (p.found
      ? `- ${p.cue} ${p.letter}: \`${p.file}\` in the private sound repo, ${p.bytes} bytes, SHA-256 \`${p.sha256}\`; row ${p.ledgerRow} of the calls of \`audio/LEDGER.csv\`; ${p.seconds.toFixed(2)} s.`
      : `- ${p.cue} ${p.letter}: \`${p.clip}\`: file not found, or the ledger has no kept row for it.`)),
    '',
  ];
  return lines.join('\n');
}

/**
 * The lists of the samplers by group: the takes of the test list, as `listeningSounds` above holds them,
 * set in the groups of `sound/cues.json` (its sections), the groups in the order of the sound list and the takes of
 * a group in the order of the test list. A take that is not there, or is unlike its record, makes no list: it is
 * refused with its name. Each list is what `--sampler --list` reads.
 */
export function testSamplerLists({ sounds, cues }) {
  const missing = sounds.filter((s) => !s.found).map((s) => s.take);
  if (missing.length > 0) throw new Error(`no list is written while a take is not there or is unlike its record: ${missing.join(', ')}`);
  const sections = [];
  for (const cue of cues.cues) if (!sections.some((s) => s.section === cue.section)) sections.push({ section: cue.section, group: cue.section_name });
  const lists = [];
  for (const { section, group } of sections) {
    const own = sounds.filter((s) => cues.cues.find((c) => c.id === s.cue)?.section === section);
    if (own.length === 0) continue;
    lists.push({
      number: String(lists.length + 1).padStart(2, '0'), section, group,
      sounds: own.map((s) => ({ cue: s.cue, take: s.take, takeNumber: s.takeNumber, name: s.name, description: s.description, file: s.path, checks: s.checks, placed: s.placed, sha256: s.sha256 })),
    });
  }
  const listed = lists.reduce((n, l) => n + l.sounds.length, 0);
  if (listed !== sounds.length) throw new Error(`the lists hold ${listed} takes and ${sounds.length} were handed in: a take stands in no group of the sound list`);
  return lists;
}

/** The config's keys of the match of takes heard against each other, beside `elevenlabs.soundTest.reviewPeakDb`. */
export const MATCH_KEYS = Object.freeze({ withinDb: 'matchWithinDb', integratedMinSeconds: 'matchIntegratedMinSeconds', floorDb: 'matchFloorDb', quietLineDb: 'matchQuietLineDb' });
/** The numbers of the match, read from the config: a key that is missing or is no number is refused with its path. */
export function matchNumbersOf(config) {
  const out = {};
  for (const [name, key] of Object.entries(MATCH_KEYS)) {
    const value = config?.elevenlabs?.soundTest?.[key];
    if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error(`the key \`elevenlabs.soundTest.${key}\` is missing or is no number: no video of takes heard against each other is made`);
    out[name] = value;
  }
  return out;
}

/**
 * The takes of the sound test, in the order of the test list (`elevenlabs.soundTest.cues`), each held against the
 * ledger, the allow list and its record. A take that is missing or unlike keeps its card and plays nothing.
 */
export function listeningSounds({ privateDir, config, cues, ledgerRows, packs, allowRows, recordOf, sampleRate }) {
  const dir = join(privateDir, config.elevenlabs.sourceRepo.folders.source);
  const held = { asked: config.elevenlabs.soundTest.cues.length, inLedger: 0, found: 0, notFound: [], unlike: [], secondsMeasured: 0, secondsOfLedger: 0, lengthApartMost: 0, allowListHeld: 0, allowListOf: 0, recordSumsHeld: 0, recordSumsOf: 0, ledgerOrder: true };
  let lastRow = -1;
  const sounds = config.elevenlabs.soundTest.cues.map((id) => {
    const take = `${id}.1`;
    const cue = cues.cues.find((c) => c.id === id);
    const rowIndex = ledgerRows.findIndex((r) => r.cue_file === take);
    const row = rowIndex === -1 ? null : ledgerRows[rowIndex];
    if (row) { held.inLedger += 1; held.secondsOfLedger += Number(row.seconds); if (rowIndex < lastRow) held.ledgerOrder = false; lastRow = rowIndex; }
    const base = { cue: id, take, takeNumber: 1, name: cue?.name ?? id, description: cue?.description ?? '', ledgerRow: rowIndex + 1, ...statedOf(take, row, packs) };
    const path = existsSync(dir) ? sourceOf(dir, take, config) : null;
    if (path === null) { held.notFound.push(take); return { ...base, found: false }; }
    const bytes = readFileSync(path);
    const sum = sha256(bytes);
    const why = [];
    const allow = allowRows.find((a) => a.take === take);
    if (allow) { held.allowListOf += 1; if (allow.sha256 === sum) held.allowListHeld += 1; else why.push('its sum is not the sum of the allow list'); }
    const kept = recordOf(id, take);
    if (kept) { held.recordSumsOf += 1; if (kept.sha256 === sum && kept.bytes === bytes.length) held.recordSumsHeld += 1; else why.push('its sum is not the sum its record holds'); }
    if (!row) why.push('the ledger has no row for it');
    let sound = null;
    if (why.length === 0) { try { sound = decodeAt(path, sampleRate); } catch (error) { why.push(`it does not decode (${error.message})`); } }
    if (why.length > 0) { held.unlike.push(`${take}: ${why.join('; ')}`); return { ...base, found: false, notFoundWhy: why.join('; '), sha256: sum }; }
    held.found += 1;
    const seconds = sound.frames / sampleRate;
    held.secondsMeasured += seconds;
    held.lengthApartMost = Math.max(held.lengthApartMost, Math.abs(seconds - Number(row.seconds)));
    return { ...base, found: true, path, sha256: sum, sound };
  });
  return { sounds, held };
}

function parseAllowList(text) {
  const lines = String(text).split('\n').filter((l) => l !== '' && !l.startsWith('#'));
  const columns = lines[0].split(',');
  return lines.slice(1).map((l) => Object.fromEntries(l.split(',').map((v, i) => [columns[i], v])));
}

function main() {
  const { flags } = readFlags();
  const config = readConfig();
  const audioKbps = Number(flags['audio-kbps']);
  const size = { width: config.formats.preview.width, height: config.formats.preview.height, fps: config.formats.preview.fps, sampleRate: Number(String(config.elevenlabs.soundFormats[0]).split('_')[1]) };
  const project = String(config.name);
  if (flags.listening) {
    const privateDir = resolve(String(flags.private ?? rootPath(config.elevenlabs.sourceRepo.path)));
    const cues = JSON.parse(readFileSync(rootPath('sound/cues.json'), 'utf8'));
    const ledgerRows = parseLedger(readFileSync(rootPath('audio/LEDGER.csv'), 'utf8'));
    const packs = JSON.parse(readFileSync(rootPath('audio/packs.json'), 'utf8'));
    const allowRows = parseAllowList(readFileSync(rootPath('audio/ALLOW-LIST.csv'), 'utf8'));
    const recordOf = (id, take) => { const p = rootPath('audio/records', `${id}.md`); return existsSync(p) ? recordSumOf(readFileSync(p, 'utf8'), take) : null; };
    const { sounds, held } = listeningSounds({ privateDir, config, cues, ledgerRows, packs, allowRows, recordOf, sampleRate: size.sampleRate });
    const outDir = resolve(String(flags.out ?? join(privateDir, config.elevenlabs.sourceRepo.folders.videos)));
    const made = makeVideo({ kind: 'listening', sounds, project, name: LISTENING_NAME, outDir, size, levels: { aimDb: config.elevenlabs.soundTest.reviewPeakDb, maxTurnUpDb: config.elevenlabs.checks.maxTurnUpDb }, audioKbps, config });
    writeFileSync(`${made.path}.held.json`, `${JSON.stringify(held, null, 1)}\n`);
    console.log(JSON.stringify({ file: made.path, bytes: made.record.bytes, sha256: made.record.sha256, seconds: made.record.seconds, heldAgainstTheLedger: held, measuredOfTheWholeFile: made.record.measuredOfTheWholeFile, proofOfTheFrames: made.record.proofOfTheFrames, sound: made.record.sound, picture: made.record.picture }, null, 1));
    console.log(made.timeList);
    return;
  }
  if (flags.sampler) {
    for (const key of ['list', 'number', 'group', 'out']) if (typeof flags[key] !== 'string' || flags[key] === '') throw new Error(`a sampler needs --${key}`);
    const list = JSON.parse(readFileSync(resolve(flags.list), 'utf8'));
    const sounds = list.sounds.map((s) => {
      const path = resolve(s.file);
      if (!existsSync(path)) return { ...s, found: false };
      return { ...s, found: true, path, sound: decodeAt(path, size.sampleRate) };
    });
    // A sampler of the sound test (kit/12-SOUND.md, 9: one for each group of the test list) has a name of its own.
    const name = String(flags['of-the-test'] ? config.export.files.soundTestSampler : config.export.files.soundSampler).replace('<NN>', flags.number).replace('<Group>', flags.group);
    const made = makeVideo({ kind: 'sampler', sounds, project, number: flags.number, group: flags.group, name, outDir: resolve(flags.out), size, levels: { programLufs: config.mix.programLufs, truePeakMaxDb: config.mix.truePeakMaxDb }, audioKbps });
    console.log(JSON.stringify({ file: made.path, bytes: made.record.bytes, sha256: made.record.sha256, seconds: made.record.seconds, levels: made.record.levels, measuredOfTheWholeFile: made.record.measuredOfTheWholeFile, proofOfTheFrames: made.record.proofOfTheFrames }, null, 1));
    console.log(made.timeList);
    return;
  }
  if (flags['model-test'] || flags['bracket-test']) {
    if (typeof flags.number !== 'string' || flags.number === '') throw new Error('the video needs --number');
    const privateDir = resolve(String(flags.private ?? rootPath(config.elevenlabs.sourceRepo.path)));
    const cues = JSON.parse(readFileSync(rootPath('sound/cues.json'), 'utf8'));
    const ledgerRows = parseLedger(readFileSync(rootPath('audio/LEDGER.csv'), 'utf8'));
    const decode = (path) => decodeAt(path, size.sampleRate);
    const outDir = resolve(String(flags.out ?? join(privateDir, config.elevenlabs.sourceRepo.folders.videos)));
    const levels = { aimDb: config.elevenlabs.soundTest.reviewPeakDb, maxTurnUpDb: config.elevenlabs.checks.maxTurnUpDb, match: matchNumbersOf(config) };
    const model = Boolean(flags['model-test']);
    const seedPath = 'elevenlabs.soundTest.modelTestSeed';
    const seed = config.elevenlabs.soundTest.modelTestSeed;
    if (model && !Number.isInteger(seed)) throw new Error(`the key \`${seedPath}\` is missing or is no whole number: no pick is made`);
    const got = model ? modelTestSounds({ privateDir, config, cues, ledgerRows, seed, decode }) : bracketTestSounds({ privateDir, config, cues, ledgerRows, decode });
    if (got.held.found !== got.held.asked) throw new Error(`${got.held.found} of ${got.held.asked} clips are there with a kept row of the ledger: no video is made`);
    const name = String(model ? config.export.files.soundModelTest : config.export.files.soundBracketTest).replace('<NN>', flags.number);
    const made = makeVideo({ kind: model ? 'modelTest' : 'bracketTest', sounds: got.sounds, project, number: flags.number, name, outDir, size, levels, audioKbps, config, never: got.never });
    writeFileSync(`${made.path}.held.json`, `${JSON.stringify(got.held, null, 1)}\n`);
    let record = null;
    if (model) {
      record = resolve(String(flags.record ?? rootPath('audio/records/model-test.md')));
      const earlier = existsSync(record) ? earlierMakesOf(readFileSync(record, 'utf8'), name) : [];
      writeFileSync(record, modelTestRecord({ project, video: name, videoBytes: made.record.bytes, videoSha256: made.record.sha256, seed, seedPath, models: config.elevenlabs.modelTest.models, pick: got.pick, earlier }));
    }
    // What is printed names a cue and a letter, or a cue and the plain words of its card: never which model is which.
    console.log(JSON.stringify({
      file: made.path, bytes: made.record.bytes, sha256: made.record.sha256, seconds: made.record.seconds, heldAgainstTheLedger: got.held,
      measuredOfTheWholeFile: made.record.measuredOfTheWholeFile, proofOfTheFrames: made.record.proofOfTheFrames, sound: made.record.sound, picture: made.record.picture,
      match: made.record.match,
      loudnessAfterTheGain: made.record.cards.filter((c) => !c.first).map((c) => ({ card: c.n, take: c.take, seconds: c.soundSeconds, peakAfterDb: c.peakAfterDb, turnUpHeld: Boolean(c.held), ...c.loudnessAfterGain, measure: c.matchMeasure, turnDownDb: c.turnDownDb, levelAfterMatchDb: c.levelAfterMatchDb })),
      ...(model ? { thePick: `made by the seed of ${seedPath}; ${record} holds it; it is printed nowhere` } : {}),
    }, null, 1));
    console.log(made.timeList.split('\n').map((l) => { const c = l.split(' | '); return c.length > 6 ? [...c.slice(0, 5), c[7], c[8]].join(' | ') : l; }).join('\n'));
    return;
  }
  if (flags['test-lists']) {
    if (typeof flags.out !== 'string' || flags.out === '') throw new Error('the lists need --out');
    const privateDir = resolve(String(flags.private ?? rootPath(config.elevenlabs.sourceRepo.path)));
    const cues = JSON.parse(readFileSync(rootPath('sound/cues.json'), 'utf8'));
    const ledgerRows = parseLedger(readFileSync(rootPath('audio/LEDGER.csv'), 'utf8'));
    const packs = JSON.parse(readFileSync(rootPath('audio/packs.json'), 'utf8'));
    const allowRows = parseAllowList(readFileSync(rootPath('audio/ALLOW-LIST.csv'), 'utf8'));
    const recordOf = (id, take) => { const p = rootPath('audio/records', `${id}.md`); return existsSync(p) ? recordSumOf(readFileSync(p, 'utf8'), take) : null; };
    const { sounds, held } = listeningSounds({ privateDir, config, cues, ledgerRows, packs, allowRows, recordOf, sampleRate: size.sampleRate });
    const lists = testSamplerLists({ sounds, cues });
    const outDir = resolve(flags.out);
    mkdirSync(outDir, { recursive: true });
    const written = lists.map((list) => {
      const file = join(outDir, `sound-test-list-${list.number}.json`);
      writeFileSync(file, `${JSON.stringify(list, null, 1)}\n`);
      return { number: list.number, section: list.section, group: list.group, sounds: list.sounds.length, file };
    });
    console.log(JSON.stringify({ lists: written, heldAgainstTheLedger: held }, null, 1));
    return;
  }
  console.log('node pipeline/sound/lib/sampler.mjs --listening --private <folder> --audio-kbps <n> [--out <folder>]\nnode pipeline/sound/lib/sampler.mjs --sampler --list <file.json> --number <NN> --group <name> --audio-kbps <n> --out <folder>');
  process.exitCode = 2;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
