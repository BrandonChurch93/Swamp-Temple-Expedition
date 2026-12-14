// The tool that makes a sampler and the listening file (pipeline/sound/lib/sampler.mjs), on tones made by sums and on
// nothing else: no bought sound is read, the private sound repo is not touched, no address is opened, nothing is
// bought. Every video is written into a scratch folder that is removed, and none is opened: a frame is proved by
// its bytes. The test hands its own numbers in (short cards); the tool's own stand in its SHAPE.
//
// What is held: the file is 1280 by 720, H.264, at the frame rate handed in, with AAC sound; its length is the sum
// of its cards; each tone begins where its card says, at its own pitch; the listening file gives each take one gain
// to the peak handed in, held at the bound; a sampler gives the whole file one gain to the loudness handed in, and
// the peak bound wins; the same sounds give the same bytes; the ground is one dark colour, every letter stands inside
// a twentieth of the width on each side, no card's text is cut and no line, grid or rule is drawn. The proof is shown
// to fail on broken copies. How anything sounds is not said: it is UNKNOWN until Brandon has listened.
import { describe, it, expect, beforeAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rootPath } from '../../tools/lib/config.mjs';
import { config, copyOf, cues, fileDir, tonePcm, workDir } from './helpers.mjs';
import { wavBytes } from '../../pipeline/sound/lib/wav.mjs';
import { PLACEHOLDER } from '../../pipeline/sound/lib/sampler-core.mjs';
import { LISTENING_NAME, SHAPE, listeningSounds, makeVideo, proveFrames, recordSumOf, shapeFor, statedOf } from '../../pipeline/sound/lib/sampler.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const RATE = 48000;
const SIZE = { width: 1280, height: 720, fps: 30, sampleRate: RATE };
// The test's own numbers: the tool's shape with short cards.
const QUICK = { ...SHAPE, timing: { firstCardSeconds: 1, leadSeconds: 0.5, tailSeconds: 0.25, minCardSeconds: 1 } };
const KBPS = 256;
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');

/** A tone as a decoded sound: `channels` alike, fading in and out over a hundredth of a second. */
function tone({ hz, seconds, peak, channels = 1 }) {
  const frames = Math.round(seconds * RATE);
  const one = new Float32Array(frames);
  for (let i = 0; i < frames; i += 1) one[i] = Math.sin(2 * Math.PI * hz * i / RATE) * peak * Math.min(1, i / (0.01 * RATE), (frames - 1 - i) / (0.01 * RATE));
  return { sampleRate: RATE, channels: Array.from({ length: channels }, () => one), frames, fullScale: 1 };
}
const row = (n, over) => ({ cue: `T0${n}`, take: `T0${n}.1`, takeNumber: 1, name: `Tone ${n}`, description: `A plain tone made by sums, number ${n}, for the test of the tool. It stands in for a sound of the list and is none of them.`, found: true, checks: { passed: true, failed: [] }, placed: PLACEHOLDER, ...over });

/** The sound of a made file, its two channels side by side. */
function soundOf(path) {
  const got = spawnSync('ffmpeg', ['-v', 'error', '-nostdin', '-i', path, '-map', '0:a:0', '-f', 'f32le', '-acodec', 'pcm_f32le', '-'], { maxBuffer: 2 ** 30 });
  expect(got.status).toBe(0);
  return new Float32Array(got.stdout.buffer, got.stdout.byteOffset, Math.floor(got.stdout.length / 4));
}
const peakIn = (all, from, to) => { let p = 0; for (let i = from * 2; i < to * 2; i += 1) p = Math.max(p, Math.abs(all[i])); return p; };
const db = (v) => 20 * Math.log10(v);
/** How much of a stretch of the left channel is a tone of `hz` (Goertzel's sum). */
function powerAt(all, from, to, hz) {
  const w = 2 * Math.PI * hz / RATE;
  let a = 0; let b = 0;
  for (let i = from; i < to; i += 1) { const v = all[i * 2]; const t = v + 2 * Math.cos(w) * a - b; b = a; a = t; }
  return (a * a + b * b - 2 * Math.cos(w) * a * b) / (to - from) ** 2;
}

describe('the listening file, made from tones', () => {
  const sounds = [
    row(1, { sound: tone({ hz: 220, seconds: 1.2, peak: 0.5 }) }),
    row(2, { sound: tone({ hz: 440, seconds: 0.8, peak: 0.02 }), checks: { passed: false, failed: ['loop ends loudness'] }, placed: 'not placed' }),
    row(3, { sound: tone({ hz: 660, seconds: 2.5, peak: 0.9, channels: 2 }), description: 'AVAVAVAV To Ty Wa: pairs the face draws together. The office waffle, fi fl ff: letters the face joins. The line drawn is the line planned.' }),
    row(4, { found: false, checks: null, placed: 'not placed' }),
  ];
  const LEVELS = { aimDb: -3, maxTurnUpDb: 20 };
  let dir; let made; let all;
  const make = (outDir) => makeVideo({ kind: 'listening', sounds, project: 'Swamp Temple Expedition', name: LISTENING_NAME, outDir, size: SIZE, levels: LEVELS, audioKbps: KBPS, shape: QUICK });
  beforeAll(() => { dir = fileDir(); made = make(dir); all = soundOf(made.path); });

  it('is 1280 by 720, H.264 at the frame rate handed in, with AAC sound at the bit rate asked by flag, and as long as its cards', () => {
    const r = made.record;
    expect(r.file).toBe('Swamp Temple Expedition - Sound Test Listening File - 1280x720.mp4');
    expect(r.picture).toMatchObject({ width: 1280, height: 720, fps: 30, codec: 'h264', pixFmt: 'yuv420p', framesRead: made.plan.frames });
    expect(r.picture.face).toMatch(/^Literata/);
    expect(r.sound).toMatchObject({ codec: 'aac', bitRateAsked: 256000, sampleRate: 48000, channels: 2 });
    expect(r.sound.bitRateAskedBy).toContain('no config key holds it');
    expect(made.plan.cards.length).toBe(5);
    expect(made.plan.frames).toBe(made.plan.cards.reduce((n, c) => n + c.frames, 0));
    expect(r.seconds).toBe(made.plan.frames / 30);
    expect(Math.abs(all.length / 2 / RATE - r.seconds)).toBeLessThanOrEqual(1 / 30);
    expect(r.bytes).toBe(readFileSync(made.path).length);
    expect(r.sha256).toBe(sha(readFileSync(made.path)));
    expect(r.howItSounds).toBe('UNKNOWN until Brandon has listened');
    expect(JSON.stringify(r)).not.toMatch(/\b(good|great|fine|rich|warm|clean|crisp|pleasant|convincing|realistic)\b/i);
    expect(readdirSync(dir).sort()).toEqual([LISTENING_NAME, `${LISTENING_NAME}.record.json`, `${LISTENING_NAME}.times.txt`]);
    expect(() => makeVideo({ kind: 'listening', sounds, project: 'P', name: 'x.mp4', outDir: dir, size: SIZE, levels: LEVELS, shape: QUICK })).toThrow(/handed in by flag \(--audio-kbps\)/);
  });

  it('gives each take one gain to the peak handed in, holds the turn-up at the bound, and says so in the time list', () => {
    const [a, b, c, d] = made.rows;
    expect(a.gainDb).toBeCloseTo(-3 - db(0.5), 3);
    expect(a.peakAfterDb).toBeCloseTo(-3, 6);
    expect(b.gainDb).toBe(20);
    expect(b.held).toBe(true);
    expect(b.peakAfterDb).toBeCloseTo(db(0.02) + 20, 2);
    expect(b.note).toContain('held at 20 dB');
    expect(c.gainDb).toBeCloseTo(-3 - db(0.9), 3);
    expect(c.gainDb).toBeLessThan(0);
    expect(d).toMatchObject({ found: false, gainDb: null, note: 'file not found' });
    const list = readFileSync(`${made.path}.times.txt`, 'utf8').trim().split('\n');
    expect(list.length).toBe(6);
    expect(list[2]).toMatch(/^1 \| T01\.1 \| 00:01\.00 \| 00:01\.50 \| 1\.20 \| -6\.0\d \| 3\.0\d \| -3\.00 \| $/);
    expect(list[5]).toMatch(/^4 \| T04\.1 \| .*file not found$/);
    expect(made.record.measuredOfTheWholeFile.judgedAgainst).toBe('nothing');
    expect(Number.isFinite(made.record.measuredOfTheWholeFile.loudnessLufs)).toBe(true);
    expect(Number.isFinite(made.record.measuredOfTheWholeFile.truePeakDb)).toBe(true);
  });

  it('plays each tone once where its card says, at its own pitch and at its level, and is silent everywhere else', () => {
    const cards = made.plan.cards.slice(1);
    const pitches = [220, 440, 660];
    const peaks = [-3, db(0.02) + 20, -3];
    for (const [i, card] of cards.slice(0, 3).entries()) {
      const from = card.soundStartSample;
      const to = from + card.soundSamples;
      // It begins within one frame of its place: nothing before, and the tone there a frame later.
      const peak = peakIn(all, from, to);
      expect(Math.abs(db(peak) - peaks[i]), `the peak of ${card.take}`).toBeLessThan(0.5);
      let first = -1;
      for (let s = card.startFrame * 1600; s < to; s += 1) if (Math.abs(all[s * 2]) > peak * 0.1) { first = s; break; }
      expect(Math.abs(first - from), `the start of ${card.take}`).toBeLessThanOrEqual(1600);
      expect(peakIn(all, card.startFrame * 1600, from - 1600)).toBeLessThan(peak * 0.02);
      expect(peakIn(all, to + 1600, (card.startFrame + card.frames) * 1600)).toBeLessThan(peak * 0.02);
      const powers = pitches.map((hz) => powerAt(all, from, to, hz));
      expect(powers.indexOf(Math.max(...powers)), `the pitch of ${card.take}`).toBe(i);
      // Both channels carry it.
      let right = 0;
      for (let s = from; s < to; s += 1) right = Math.max(right, Math.abs(all[s * 2 + 1]));
      expect(Math.abs(db(right) - peaks[i])).toBeLessThan(0.5);
    }
    expect(peakIn(all, 0, made.plan.cards[0].frames * 1600 - 1600)).toBeLessThan(0.001);
    const missing = cards[3];
    expect(peakIn(all, missing.startFrame * 1600 + 1600, (missing.startFrame + missing.frames) * 1600)).toBeLessThan(0.001);
  });

  it('the drawn frames: one dark ground, every letter inside a twentieth of the width on each side, no text cut, no line, grid or rule', () => {
    const p = made.record.proofOfTheFrames;
    expect(p.faults).toEqual([]);
    expect(p.framesProved).toBe(15);
    expect(p.marginAsked).toBe(64);
    for (const side of ['marginLeft', 'marginRight', 'marginTop', 'marginBottom']) expect(p[side], side).toBeGreaterThanOrEqual(64);
    expect(p.linesWithInk).toBe(p.linesPlanned);
    expect(p.linesPlanned).toBe(3 * made.plan.cards.reduce((n, c) => n + c.lines.length, 0));
    expect(p.groundFurthest).toBeLessThanOrEqual(SHAPE.proof.groundTolerance);
    for (const corner of p.corners) for (const [i, v] of corner.entries()) expect(Math.abs(v - SHAPE.paint.ground[i])).toBeLessThanOrEqual(SHAPE.proof.groundTolerance);
    expect(Math.max(...SHAPE.paint.ground)).toBeLessThan(64);
    expect(p.longestRunAlong).toBeLessThanOrEqual(60);
    expect(p.widthApartMostOfSize).toBeLessThan(SHAPE.proof.widthToleranceOfSize);
    // The words of the cards are those asked for.
    const [first, one, two, , four] = made.record.cards;
    expect(first.lines.join(' ')).toContain('the 4 sounds of the sound test');
    expect(first.lines.join(' ')).toContain('You may answer by number.');
    expect(one.lines.slice(0, 3)).toEqual(['Sound 1 of 4', 'Cue T01, take 1', 'Tone 1']);
    expect(one.lines).toContain('Length: 1.20 seconds');
    expect(one.lines).toContain('Machine checks: passed');
    expect(one.lines).toContain('In the world: placeholder');
    expect(two.lines).toContain('Machine checks: failed (loop ends loudness)');
    expect(two.lines.join(' ')).not.toContain('placeholder');
    expect(four.lines).toContain('file not found');
  });

  it('the proof fails on broken copies: a line that was not drawn, a wider margin asked, another ground', () => {
    const scratch = workDir();
    const { proof } = shapeFor(SIZE, QUICK);
    expect(proveFrames(made.path, made.plan, SHAPE.paint, proof, scratch).faults).toEqual([]);
    const cut = JSON.parse(JSON.stringify(made.plan));
    const last = cut.cards[1].lines[cut.cards[1].lines.length - 1];
    cut.cards[1].lines.push({ ...last, text: 'a line the frame does not hold', y: last.y + 60 });
    const lost = proveFrames(made.path, cut, SHAPE.paint, proof, scratch);
    expect(lost.faults.length).toBe(3);
    expect(lost.faults[0]).toMatch(/card 1, frame \d+: line \d+ \("a line the frame does not hold"\) has no ink/);
    expect(lost.linesWithInk).toBe(lost.linesPlanned - 3);
    // A card's text held against another card's frames: the words are not where the plan has them.
    const swapped = JSON.parse(JSON.stringify(made.plan));
    swapped.cards[1].lines = made.plan.cards[0].lines;
    expect(proveFrames(made.path, swapped, SHAPE.paint, proof, scratch).faults.length).toBeGreaterThan(0);
    expect(proveFrames(made.path, made.plan, SHAPE.paint, { ...proof, marginPx: 120 }, scratch).faults.join(' ')).toMatch(/inside the margin of 120 px/);
    expect(proveFrames(made.path, made.plan, { ...SHAPE.paint, ground: [60, 60, 60] }, proof, scratch).faults.join(' ')).toMatch(/are not of the ground/);
  });

  it('the same sounds give the same bytes', () => {
    const again = make(workDir());
    expect(again.record.sha256).toBe(made.record.sha256);
    expect(again.timeList).toBe(made.timeList);
  });
});

describe('a sampler, made from tones', () => {
  const LEVELS = { programLufs: -18, truePeakMaxDb: -1 };
  const two = [row(1, { sound: tone({ hz: 220, seconds: 2, peak: 0.25 }) }), row(2, { sound: tone({ hz: 440, seconds: 2, peak: 0.025 }) })];
  const make = (sounds, levels = LEVELS) => makeVideo({ kind: 'sampler', sounds, project: 'Swamp Temple Expedition', number: '01', group: 'Tones', name: 'sampler.mp4', outDir: workDir(), size: SIZE, levels, audioKbps: KBPS, shape: QUICK });

  it('brings the whole file to the loudness handed in by one gain: the sounds stand against each other as the files hold them', () => {
    const made = make(two);
    const whole = made.record.levels;
    expect(whole.peakBoundWon).toBe(false);
    expect(whole.encodes).toBe(1);
    expect(Math.abs(whole.loudnessReachedLufs - -18)).toBeLessThanOrEqual(0.5);
    expect(whole.truePeakDb).toBeLessThanOrEqual(-1);
    expect(made.record.measuredOfTheWholeFile.loudnessLufs).toBe(whole.loudnessReachedLufs);
    expect(made.rows.map((r) => r.gainDb)).toEqual([0, 0]);
    const all = soundOf(made.path);
    const [a, b] = made.plan.cards.slice(1).map((c) => peakIn(all, c.soundStartSample, c.soundStartSample + c.soundSamples));
    // One gain: the 20 dB between the two tones are still there, and each stands that gain from its own peak.
    expect(Math.abs(db(a) - db(b) - 20)).toBeLessThan(0.5);
    expect(Math.abs(db(a) - (db(0.25) + whole.gainDb))).toBeLessThan(0.5);
    expect(made.record.cards[0].lines.join(' ')).toContain('Sound sampler 01: Tones');
    expect(made.record.cards[0].lines.join(' ')).toContain('holds 2 sounds of the group Tones');
    expect(made.record.proofOfTheFrames.faults).toEqual([]);
    // Another loudness handed in is another gain: the number is the caller's.
    const lower = make(two, { programLufs: -24, truePeakMaxDb: -1 });
    expect(Math.abs(lower.record.levels.gainDb - (whole.gainDb - 6))).toBeLessThan(0.2);
  });

  it('where one gain cannot reach both, the peak bound wins, and the record says the loudness reached', () => {
    // A quiet tone with one short high stroke in it: little loudness, a high peak.
    const spiky = tone({ hz: 330, seconds: 2, peak: 0.003 });
    for (let i = 24000; i < 24240; i += 1) spiky.channels[0][i] = Math.sin(2 * Math.PI * 1000 * (i - 24000) / RATE) * 0.8;
    const made = make([row(1, { sound: spiky })]);
    const whole = made.record.levels;
    expect(whole.peakBoundWon).toBe(true);
    expect(whole.truePeakDb).toBeLessThanOrEqual(-1);
    expect(whole.truePeakDb).toBeGreaterThan(-3);
    expect(whole.loudnessReachedLufs).toBeLessThan(-18 - 1);
    expect(whole.gainDb).toBeLessThan(-18 - whole.asItIs.loudnessLufs);
    expect(made.record.measuredOfTheWholeFile.truePeakDb).toBe(whole.truePeakDb);
  });

  it('refuses a sampler of silence: no gain brings it to a loudness', () => {
    expect(() => make([row(1, { found: false })])).toThrow(/no sound that can be measured/);
  });
});

describe('the takes of the sound test, held against the ledger, the allow list and the records', () => {
  it('finds each take, names the missing and the unlike, and sums the lengths', () => {
    const dir = workDir();
    const source = join(dir, config.elevenlabs.sourceRepo.folders.source);
    mkdirSync(source, { recursive: true });
    const ids = config.elevenlabs.soundTest.cues.slice(0, 4);
    const small = copyOf(config);
    small.elevenlabs.soundTest.cues = ids;
    const files = ids.map((id, i) => wavBytes(tonePcm({ seconds: 1 + i * 0.5, sampleRate: RATE, channels: 1, hz: 200 + 100 * i }), { channels: 1, sampleRate: RATE }));
    // The first two as they should be; the third with a sum that is not the list's; the fourth is not there.
    for (const i of [0, 1, 2]) writeFileSync(join(source, `${ids[i]}.1.wav`), files[i]);
    const ledgerRows = ids.map((id, i) => ({ cue_file: `${id}.1`, seconds: String(1 + i * 0.5), note: i === 1 ? 'a take; checks failed: loop ends loudness' : 'a take; checks: all passed' }));
    const allowRows = [{ take: `${ids[0]}.1`, sha256: sha(files[0]) }, { take: `${ids[2]}.1`, sha256: sha(files[3]) }];
    const recordOf = (id, take) => (id === ids[1] ? recordSumOf(`- The file as it was bought: \`sfx/source/${take}.wav\` in the private sound repo, ${files[1].length} bytes, SHA-256 \`${sha(files[1])}\`.`, take) : null);
    const packs = { packs: [{ sounds: [{ id: `${ids[0]}.1`, status: 'placeholder' }] }], silent: [{ take: `${ids[2]}.1`, why: 'in one channel, as the world loads it, it fails the machine checks of its cue (not silent): its cue stays silent' }] };
    const { sounds, held } = listeningSounds({ privateDir: dir, config: small, cues, ledgerRows, packs, allowRows, recordOf, sampleRate: RATE });
    expect(held).toMatchObject({ asked: 4, inLedger: 4, found: 2, notFound: [`${ids[3]}.1`], allowListHeld: 1, allowListOf: 2, recordSumsHeld: 1, recordSumsOf: 1, ledgerOrder: true });
    expect(held.unlike).toEqual([`${ids[2]}.1: its sum is not the sum of the allow list`]);
    expect(held.secondsMeasured).toBeCloseTo(2.5, 6);
    expect(held.secondsOfLedger).toBe(1 + 1.5 + 2 + 2.5);
    expect(held.lengthApartMost).toBeCloseTo(0, 6);
    expect(sounds.map((s) => s.found)).toEqual([true, true, false, false]);
    expect(sounds[0]).toMatchObject({ cue: ids[0], take: `${ids[0]}.1`, name: cues.cues.find((c) => c.id === ids[0]).name, placed: PLACEHOLDER, checks: { passed: true, failed: [] } });
    expect(sounds[1]).toMatchObject({ placed: 'not placed', checks: { passed: false, failed: ['loop ends loudness'] } });
    expect(sounds[2].notFoundWhy).toBe('its sum is not the sum of the allow list');
    expect(sounds[2].checks.note).toBe("The pack's index: in one channel, as the world loads it, it fails the machine checks of its cue (not silent)");
    expect(sounds[0].sound.frames).toBe(RATE);
    // Nothing was written into the folder of the bought takes.
    expect(readdirSync(source).sort()).toEqual([0, 1, 2].map((i) => `${ids[i]}.1.wav`).sort());
    for (const i of [0, 1, 2]) expect(sha(readFileSync(join(source, `${ids[i]}.1.wav`)))).toBe(sha(files[i]));
    expect(statedOf('X.1', { note: 'no word of checks' }, packs)).toEqual({ checks: null, placed: 'not placed' });
    // A record whose sum is another is seen.
    const wrong = listeningSounds({ privateDir: dir, config: small, cues, ledgerRows, packs, allowRows, recordOf: (id, take) => (id === ids[1] ? { bytes: files[1].length, sha256: sha(files[0]) } : null), sampleRate: RATE });
    expect(wrong.held.unlike).toContain(`${ids[1]}.1: its sum is not the sum its record holds`);
    // A folder that is not there: every take is named, none is guessed.
    const none = listeningSounds({ privateDir: join(dir, 'no-such-folder'), config: small, cues, ledgerRows, packs, allowRows, recordOf, sampleRate: RATE });
    expect(none.held.found).toBe(0);
    expect(none.held.notFound.length).toBe(4);
  });
});

describe('the tool as it is started, by node and its path', () => {
  it('makes a sampler from a list of tone files with no address opened, starting ffmpeg and ffprobe alone, under the name the config gives', () => {
    const dir = workDir();
    const files = [220, 440].map((hz, i) => { const p = join(dir, `tone-${i + 1}.wav`); writeFileSync(p, wavBytes(tonePcm({ seconds: 0.6, sampleRate: RATE, channels: 1, hz, peak: 0.3 }), { channels: 1, sampleRate: RATE })); return p; });
    const list = join(dir, 'list.json');
    writeFileSync(list, JSON.stringify({ sounds: files.map((file, i) => ({ cue: `T0${i + 1}`, take: `T0${i + 1}.1`, takeNumber: 1, name: `Tone ${i + 1}`, description: 'A plain tone made by sums.', file, checks: { passed: true, failed: [] }, placed: PLACEHOLDER })) }));
    const log = join(dir, 'trap-log.jsonl');
    const env = { ...process.env, NO_NETWORK_LOG: log, GIT_ALLOW_PROTOCOL: 'file', GIT_TERMINAL_PROMPT: '0' };
    delete env.SOUND_CREDENTIAL;
    delete env.NODE_OPTIONS;
    const out = join(dir, 'out');
    const args = ['--require', join(HERE, 'no-network-trap.cjs'), rootPath('pipeline/sound/lib/sampler.mjs'), '--sampler', '--list', list, '--number', '01', '--group', 'Tones', '--out', out];
    const run = spawnSync(process.execPath, [...args, '--audio-kbps', String(KBPS)], { cwd: rootPath(), env, encoding: 'utf8' });
    expect(run.status, run.stderr).toBe(0);
    const entries = readFileSync(log, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
    expect(entries[0]).toEqual({ kind: 'trap', laid: true, credential: 'unset' });
    expect(entries.filter((e) => e.kind === 'network')).toEqual([]);
    const spawns = entries.filter((e) => e.kind === 'spawn');
    expect(spawns.length).toBeGreaterThanOrEqual(5);
    for (const s of spawns) {
      expect(['ffmpeg', 'ffprobe']).toContain(s.command);
      expect(s.by).toBe('spawnSync');
      expect(s).not.toHaveProperty('started');
    }
    const name = 'Swamp Temple Expedition - Sound Sampler 01 - Tones - 1280x720.mp4';
    expect(readdirSync(out).sort()).toEqual([name, `${name}.record.json`, `${name}.times.txt`]);
    const record = JSON.parse(readFileSync(join(out, `${name}.record.json`), 'utf8'));
    expect(record.picture).toMatchObject({ width: config.formats.preview.width, height: config.formats.preview.height, fps: config.formats.preview.fps });
    expect(record.levels).toMatchObject({ programLufs: config.mix.programLufs, truePeakMaxDb: config.mix.truePeakMaxDb });
    expect(record.levels.truePeakDb).toBeLessThanOrEqual(config.mix.truePeakMaxDb);
    expect(record.proofOfTheFrames.faults).toEqual([]);
    // The bit rate of the sound has no key and no number in the tool: without the flag nothing is made.
    const bare = spawnSync(process.execPath, args.slice(0, -1).concat(join(dir, 'out-2')), { cwd: rootPath(), env, encoding: 'utf8' });
    expect(bare.status).not.toBe(0);
    expect(bare.stderr).toContain('--audio-kbps');
    expect(existsSync(join(dir, 'out-2'))).toBe(false);
    // Nothing was left in the tree, and no scratch folder of the tool stands.
    expect(readdirSync(tmpdir()).filter((n) => n.startsWith('sound-sampler-'))).toEqual([]);
  });
});
