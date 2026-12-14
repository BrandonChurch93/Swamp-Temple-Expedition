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
// model's clip is A; this tool prints that nowhere (./sound-test.mjs).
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
  dbOf, filterOf, floatWavBytes, frameFacts, loudnessOf, PAIR_KINDS, peakOfSound, planOf, PLACEHOLDER, proofFrames, readFace, samplesOf, takeGain, textFilesOf,
  timeListOf, wholeGain, withGain,
} from './sampler-core.mjs';
import { bracketTestSounds, modelTestRecord, modelTestSounds, testSamplerLists } from './sound-test.mjs';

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
export function makeVideo({ kind, sounds, project, number, group, name, outDir, size, levels, audioKbps, shape = SHAPE, faceFile = rootPath(FACE_FILE), faceName = FACE_NAME, config = null, never = [] }) {
  if (!Number.isInteger(audioKbps) || audioKbps <= 0) throw new Error('the bit rate of the sound is handed in by flag (--audio-kbps), a whole number of thousand bits a second: no key holds it');
  const face = readFace(readFileSync(faceFile));
  const { layout, timing, proof } = shapeFor(size, shape);
  const laid = sounds.map((s) => ({ ...s, frames: s.found ? s.sound.frames : 0, seconds: s.found ? s.sound.frames / size.sampleRate : 0 }));
  const plan = planOf({ kind, sounds: laid, project, number, group }, layout, timing, face);
  // `never`: words that may stand nowhere in this video's cards, its record or its time list (a model's name, a
  // take's file name). Held before anything is drawn, and again on the record before it is written.
  const mayNotHold = (text, where) => { for (const word of never) if (String(text).includes(word)) throw new Error(`${where} holds words it may not hold: nothing more is written`); };
  for (const card of plan.cards) { for (const line of card.lines) mayNotHold(line.text, `card ${card.n}`); if (!card.first) mayNotHold(`${card.take} ${card.name} ${card.cue}`, `card ${card.n}`); }
  // The level of each take by a gain of its own: the listening file, and the videos whose sounds come two by two.
  const eachByItsOwn = kind === 'listening' || PAIR_KINDS.includes(kind);
  const scratch = mkdtempSync(join(tmpdir(), 'sound-sampler-'));
  try {
    for (const file of textFilesOf(plan)) writeFileSync(join(scratch, file.name), file.text);
    const graph = join(scratch, 'graph.txt');
    writeFileSync(graph, filterOf(plan, shape.paint, { fontFile: faceFile, textDir: scratch }));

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
    const dry = samplesOf(plan, laid.map((s) => (s.found ? s.sound : null)), rows.map((r) => r.gainDb ?? 0), shape.channels);
    const wav = join(scratch, 'sound.wav');
    // Two by two: the loudness of each take as it plays here, after its gain, by two measures; nothing is changed by them.
    if (PAIR_KINDS.includes(kind)) {
      const one = join(scratch, 'one.wav');
      plan.cards.filter((c) => !c.first).forEach((card, i) => {
        if (!rows[i].found || card.soundSamples === 0) return;
        const part = dry.subarray(card.soundStartSample * shape.channels, (card.soundStartSample + card.soundSamples) * shape.channels);
        let squares = 0;
        for (let k = 0; k < part.length; k += 1) squares += part[k] * part[k];
        writeFileSync(one, floatWavBytes(part, { channels: shape.channels, sampleRate: size.sampleRate }));
        const lufs = measureFile(one).loudnessLufs;
        rows[i].loudnessAfterGain = { integratedLufs: Number.isFinite(lufs) ? lufs : null, rmsDb: dbOf(Math.sqrt(squares / part.length)) };
      });
    }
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
        ? { rule: 'each take by one gain of its own, the same for the whole take, that puts its highest peak at aimDb; never more turn-up than maxTurnUpDb; no limiter, no compressor, no moving gain', ...levels }
        : { rule: 'the whole file by one gain to programLufs with the true peak under truePeakMaxDb; the peak bound wins', ...whole },
      measuredOfTheWholeFile: { loudnessLufs: measured.loudnessLufs, truePeakDb: measured.truePeakDb, judgedAgainst: eachByItsOwn ? 'nothing' : 'mix.programLufs and mix.truePeakMaxDb' },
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
    const levels = { aimDb: config.elevenlabs.soundTest.reviewPeakDb, maxTurnUpDb: config.elevenlabs.checks.maxTurnUpDb };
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
      writeFileSync(record, modelTestRecord({ project, video: name, videoBytes: made.record.bytes, videoSha256: made.record.sha256, seed, seedPath, models: config.elevenlabs.modelTest.models, pick: got.pick }));
    }
    // What is printed names a cue and a letter, or a cue and the plain words of its card: never which model is which.
    console.log(JSON.stringify({
      file: made.path, bytes: made.record.bytes, sha256: made.record.sha256, seconds: made.record.seconds, heldAgainstTheLedger: got.held,
      measuredOfTheWholeFile: made.record.measuredOfTheWholeFile, proofOfTheFrames: made.record.proofOfTheFrames, sound: made.record.sound, picture: made.record.picture,
      loudnessAfterTheGain: made.record.cards.filter((c) => !c.first).map((c) => ({ card: c.n, take: c.take, seconds: c.soundSeconds, peakAfterDb: c.peakAfterDb, turnUpHeld: Boolean(c.held), ...c.loudnessAfterGain })),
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
