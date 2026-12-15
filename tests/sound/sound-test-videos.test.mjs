// The rest of what the sound test shows (kit/12-SOUND.md, 9. What Brandon hears): the model test, marked A and B;
// the bracket test, named as what it is; the lists of the samplers by group. On tones made by sums and on nothing
// else: no bought sound is read, the private sound repo is not touched, no address is opened, nothing is bought.
// Every video is written into a scratch folder that is removed, and none is opened: a frame is proved by its bytes.
//
// What is held. THE MODEL TEST IS BLIND: a card shows the cue, its name and a letter and nothing else; no card, no
// record of the video, no time list and nothing the tool prints holds a model's name or a clip's file name; which
// model is A is picked by the seed, anew for each sound, and stands in the one record whose first row says it is not
// to be read out. Each take plays by one gain of its own to the peak handed in (the listening file's rule), A before
// B, in the order of the list. The bracket test plays the speech model's clip first and then the clip of the
// sound-effects model the config names, and says each in plain words. The lists set every take of the test list in
// its group of the sound list, once. How anything sounds is not said: it is UNKNOWN until Brandon has listened.
import { describe, it, expect, afterAll, beforeAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rootPath } from '../../tools/lib/config.mjs';
import { config, copyOf, cues, fileDir, promptOf, tonePcm, workDir } from './helpers.mjs';
import { wavBytes } from '../../pipeline/sound/lib/wav.mjs';
import { bracketCalls, modelTestCalls } from '../../pipeline/sound/lib/plan.mjs';
import { firstCardBlocks, pairCardBlocks, PAIR_KINDS, planOf, readFace } from '../../pipeline/sound/lib/sampler-core.mjs';
import { FACE_FILE, SHAPE, decodeAt, makeVideo, shapeFor } from '../../pipeline/sound/lib/sampler.mjs';
import {
  BY_SOUND_MODEL, BY_SPEECH_MODEL, LETTERS, NOT_TO_BE_READ_OUT, bracketTestSounds, clipName, modelTestRecord, modelTestSounds, neverOf, pickOfA, seededStream,
  testSamplerLists,
} from '../../pipeline/sound/lib/sampler.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const RATE = 48000;
const SIZE = { width: 1280, height: 720, fps: 30, sampleRate: RATE };
const QUICK = { ...SHAPE, timing: { firstCardSeconds: 1, leadSeconds: 0.5, tailSeconds: 0.25, minCardSeconds: 1 } };
const KBPS = 256;
const LEVELS = { aimDb: -3, maxTurnUpDb: 20 };
const SEED = 7;
const db = (v) => 20 * Math.log10(v);

// The tool makes its scratch folders (`sound-sampler-...`) in the system's scratch folder. For this file that is a
// folder of the file's own, also for the tool started by node: tests/sound/sampler.test.mjs runs beside this file and
// holds that no such folder stands in the system's at its end. It is put back when the file's tests have ended.
const SCRATCH_WAS = process.env.TMPDIR;
process.env.TMPDIR = fileDir();
afterAll(() => { if (SCRATCH_WAS === undefined) delete process.env.TMPDIR; else process.env.TMPDIR = SCRATCH_WAS; });

// A config of the test's own: two sound models and a speech model with made-up names, so that no test here says
// anything of the models that were bought from.
const MODELS = ['tone-model-one', 'tone-model-two'];
const SPEECH = 'tone-speech-model';
const own = copyOf();
own.elevenlabs.modelTest.models = [...MODELS];
own.elevenlabs.soundModel = MODELS[1];
own.elevenlabs.bracketTest.model = SPEECH;
const IDS = own.elevenlabs.modelTest.sounds.map((s) => s.cue);
// The pitch of a clip says which model made it: the first model's tones are low, the second's high, the speech model's between.
const HZ = { [MODELS[0]]: 220, [MODELS[1]]: 880, [SPEECH]: 440 };
const PEAK = { [MODELS[0]]: 0.5, [MODELS[1]]: 0.05, [SPEECH]: 0.2 };

/** A made-up private sound repo: the clips of the two tests as tones, and the ledger's rows for them. */
function madeUp(dir, c = own, { leaveOut = [] } = {}) {
  const source = join(dir, c.elevenlabs.sourceRepo.folders.source);
  mkdirSync(join(source, 'model-test'), { recursive: true });
  mkdirSync(join(source, 'bracket-test'), { recursive: true });
  const ledgerRows = [];
  const lay = (clip, model) => {
    ledgerRows.push({ cue_file: clip, model, outcome: 'kept', note: '' });
    if (leaveOut.includes(clip)) return;
    writeFileSync(join(source, `${clip}.wav`), wavBytes(tonePcm({ seconds: 1, sampleRate: RATE, channels: 1, hz: HZ[model] ?? 330, peak: PEAK[model] ?? 0.3 }), { channels: 1, sampleRate: RATE }));
  };
  for (const id of c.elevenlabs.modelTest.sounds.map((s) => s.cue)) for (const model of c.elevenlabs.modelTest.models) lay(clipName('model', id, model), model);
  for (const id of c.elevenlabs.bracketTest.sounds) lay(clipName('bracket', id, c.elevenlabs.bracketTest.model), c.elevenlabs.bracketTest.model);
  return { privateDir: dir, ledgerRows };
}
const decode = (path) => decodeAt(path, RATE);
/** How much of a sound is a tone of `hz` (Goertzel's sum over its first channel). */
function powerAt(sound, hz) {
  const w = 2 * Math.PI * hz / RATE;
  let a = 0; let b = 0;
  const x = sound.channels[0];
  for (let i = 0; i < x.length; i += 1) { const t = x[i] + 2 * Math.cos(w) * a - b; b = a; a = t; }
  return (a * a + b * b - 2 * Math.cos(w) * a * b) / x.length ** 2;
}
const modelByPitch = (sound) => [...MODELS, SPEECH].map((m) => [m, powerAt(sound, HZ[m])]).sort((p, q) => q[1] - p[1])[0][0];
const withoutSamples = (sounds) => JSON.stringify(sounds.map(({ sound, ...rest }) => rest));

// The lead's ruling SB-22 of Dec 14, 2026, A2: a red of this file prints no text it found, no word it found and
// nothing a tool wrote to its fault channel: "a yes or no with a plain message; a count where it helps; the row number
// of a find where it helps; never the text found, never the word found, never what the tool wrote to its fault
// channel. For a fault channel give its length in bytes." Each of the two below fails on the ground the row it took
// the place of failed on: a word that stands in the text; an end of the tool that is not 0.
/** A text holds none of the words. A red tells how many finds there are and in which rows of the text, never the word and never the text. */
function holdsNone(text, words, what) {
  expect(typeof text === 'string', `${what} is a text`).toBe(true);
  const rows = text.split('\n');
  const finds = [];
  for (const word of words) rows.forEach((row, at) => { if (row.includes(word)) finds.push(at + 1); });
  const where = [...new Set(finds)].sort((a, b) => a - b);
  expect(finds.length === 0, `${what} holds a word it may not hold: ${finds.length} find(s), in ${where.length} of its ${rows.length} row(s), the first rows ${where.slice(0, 12).join(', ')}; neither the word nor the text is printed`).toBe(true);
}
/** A tool's fault channel holds these words of the test's own. A red tells the channel's length in bytes, never what stands there. */
function saysInFault(got, words) {
  expect(typeof got.stderr === 'string' && got.stderr.includes(words), `the tool's fault channel (${Buffer.byteLength(String(got.stderr ?? ''), 'utf8')} bytes, not printed) holds the words "${words}"`).toBe(true);
}
/** A tool ended 0. A red tells its end and the length of its fault channel in bytes, never what it wrote there. */
function endedWell(got) {
  expect(got.status === 0, `the tool ended ${String(got.status)} and not 0; its fault channel holds ${Buffer.byteLength(String(got.stderr ?? ''), 'utf8')} bytes, which are not printed`).toBe(true);
}

describe('the pick of A, by the seed', () => {
  it('gives the same pick for the same seed, a pick for each sound, and the other model as B', () => {
    const one = pickOfA({ seed: SEED, cues: IDS, models: MODELS });
    expect(pickOfA({ seed: SEED, cues: IDS, models: MODELS })).toEqual(one);
    expect(one.map((r) => r.cue)).toEqual(IDS);
    for (const r of one) { expect(MODELS).toContain(r.A); expect(MODELS).toContain(r.B); expect(r.A).not.toBe(r.B); }
  });

  it('is picked anew for each sound: over many seeds each model is A about as often, and the sounds of one seed do not all go one way', () => {
    let firstIsA = 0; let mixed = 0;
    const seeds = 400;
    for (let seed = 1; seed <= seeds; seed += 1) {
      const got = pickOfA({ seed, cues: IDS, models: MODELS });
      firstIsA += got.filter((r) => r.A === MODELS[0]).length;
      if (new Set(got.map((r) => r.A)).size > 1) mixed += 1;
    }
    const share = firstIsA / (seeds * IDS.length);
    expect(share).toBeGreaterThan(0.4);
    expect(share).toBeLessThan(0.6);
    // Three sounds go one way in a quarter of the seeds, by chance alone.
    expect(mixed / seeds).toBeGreaterThan(0.6);
    expect(mixed / seeds).toBeLessThan(0.9);
  });

  it('draws from a stream of numbers from 0 up to 1 that the seed alone decides, and refuses a seed that is no whole number and a test that is not of two models', () => {
    const a = seededStream(20261214); const b = seededStream(20261214); const c = seededStream(20261215);
    const row = (next) => Array.from({ length: 8 }, () => next());
    const first = row(a);
    expect(row(b)).toEqual(first);
    expect(row(c)).not.toEqual(first);
    for (const v of first) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThan(1); }
    expect(() => seededStream(0.5)).toThrow(/whole number/);
    expect(() => pickOfA({ seed: SEED, cues: IDS, models: [MODELS[0]] })).toThrow(/two models/);
    expect(() => pickOfA({ seed: SEED, cues: IDS, models: [MODELS[0], MODELS[0]] })).toThrow(/two models/);
  });

  it('the config holds the seed as a whole number with its note, beside the keys of elevenlabs.soundTest', () => {
    expect(Number.isInteger(config.elevenlabs.soundTest.modelTestSeed)).toBe(true);
    expect(config.elevenlabs.soundTest.modelTestSeedNote).toMatch(/seed/);
    expect(config.elevenlabs.soundTest.modelTestSeedNote).toContain('audio/records/model-test.md');
  });

  it('names a clip as the buying named it', () => {
    const bought = new Set([...modelTestCalls(config, cues, promptOf), ...bracketCalls(config, cues, promptOf)].map((call) => call.take));
    const here = new Set([
      ...config.elevenlabs.modelTest.sounds.flatMap((s) => config.elevenlabs.modelTest.models.map((m) => clipName('model', s.cue, m))),
      ...config.elevenlabs.bracketTest.sounds.map((id) => clipName('bracket', id, config.elevenlabs.bracketTest.model)),
    ]);
    expect([...here].sort()).toEqual([...bought].sort());
  });
});

describe('the sounds of the model test, from a made-up private repo of tones', () => {
  it('come in the order of the list, A and then B, each the clip of the model the seed picked, and say a cue and a letter and no model', () => {
    const { privateDir, ledgerRows } = madeUp(workDir());
    const got = modelTestSounds({ privateDir, config: own, cues, ledgerRows, seed: SEED, decode });
    const picked = pickOfA({ seed: SEED, cues: IDS, models: MODELS });
    expect(got.sounds.map((s) => s.take)).toEqual(IDS.flatMap((id) => LETTERS.map((l) => `${id} ${l}`)));
    expect(got.sounds.map((s) => s.mark)).toEqual(IDS.flatMap(() => [...LETTERS]));
    expect(got.held).toEqual({ asked: 6, inLedger: 6, found: 6, notFound: 0 });
    got.sounds.forEach((s, i) => {
      const row = picked[Math.floor(i / 2)];
      // The samples are those of the model the seed picked for this letter, told by their pitch.
      expect(modelByPitch(s.sound)).toBe(row[s.mark]);
      expect(s.name).toBe(cues.cues.find((c) => c.id === s.cue).name);
      expect(Object.keys(s).sort()).toEqual(['cue', 'found', 'mark', 'name', 'sound', 'take', 'takeNumber']);
    });
    // What the video's maker gets, and what is counted, hold no model's name and no file's name.
    holdsNone(withoutSamples(got.sounds), [...MODELS, SPEECH, '.wav', 'model-test'], 'what the video\'s maker gets');
    holdsNone(JSON.stringify(got.held), [...MODELS, SPEECH, '.wav', 'model-test'], 'what is counted');
    expect(got.never).toEqual(neverOf(own));
    expect(got.never.sort()).toEqual([...MODELS, SPEECH].sort());
    // The pick, for the record alone, says which model each letter is, with the clip's file and sum.
    expect(got.pick.map((p) => `${p.cue} ${p.letter} ${p.model}`)).toEqual(picked.flatMap((r) => LETTERS.map((l) => `${r.cue} ${l} ${r[l]}`)));
    for (const p of got.pick) { expect(p.file).toBe(`sfx/source/${clipName('model', p.cue, p.model)}.wav`); expect(p.sha256).toMatch(/^[0-9a-f]{64}$/); expect(p.seconds).toBeCloseTo(1, 6); }
    // Another seed that picks another way lays the other clip under the letter.
    const otherSeed = Array.from({ length: 50 }, (_, i) => i + 1).find((seed) => pickOfA({ seed, cues: IDS, models: MODELS })[0].A !== picked[0].A);
    const other = modelTestSounds({ privateDir, config: own, cues, ledgerRows, seed: otherSeed, decode });
    expect(modelByPitch(other.sounds[0].sound)).toBe(picked[0].B);
    expect(withoutSamples(other.sounds)).toBe(withoutSamples(got.sounds));
  });

  it('counts a clip that is not there, or has no kept row of the ledger, and names it nowhere but in the pick', () => {
    const gone = clipName('model', IDS[1], MODELS[0]);
    const { privateDir, ledgerRows } = madeUp(workDir(), own, { leaveOut: [gone] });
    const got = modelTestSounds({ privateDir, config: own, cues, ledgerRows, seed: SEED, decode });
    expect(got.held).toEqual({ asked: 6, inLedger: 6, found: 5, notFound: 1 });
    expect(got.sounds.filter((s) => !s.found).length).toBe(1);
    holdsNone(withoutSamples(got.sounds), [MODELS[0]], 'what the video\'s maker gets');
    const noRow = modelTestSounds({ privateDir: madeUp(workDir()).privateDir, config: own, cues, ledgerRows: ledgerRows.map((r) => (r.cue_file === gone ? { ...r, outcome: 'failed' } : r)), seed: SEED, decode });
    expect(noRow.held).toEqual({ asked: 6, inLedger: 5, found: 5, notFound: 1 });
  });
});

describe('the video of the model test, made from tones', () => {
  let made; let got; let dir;
  beforeAll(() => {
    dir = fileDir();
    const repo = madeUp(fileDir());
    got = modelTestSounds({ ...repo, config: own, cues, seed: SEED, decode });
    made = makeVideo({ kind: 'modelTest', sounds: got.sounds, project: 'Swamp Temple Expedition', number: '01', name: 'model-test.mp4', outDir: dir, size: SIZE, levels: LEVELS, audioKbps: KBPS, shape: QUICK, never: got.never });
  });

  it('is one first card and one card a clip; a clip\'s card shows the cue, its name and the letter, and nothing else', () => {
    const cards = made.record.cards;
    expect(cards.length).toBe(7);
    expect(cards[0].lines.join(' ')).toContain('Sound test: the model test 01');
    expect(cards[0].lines.join(' ')).toContain('This video holds 3 sounds. Each plays twice, first as A and then as B');
    expect(cards[0].lines.join(' ')).toContain('Which model is A is picked anew for each sound.');
    cards.slice(1).forEach((card, i) => {
      const id = IDS[Math.floor(i / 2)];
      expect(card.lines).toEqual([`Cue ${id}`, cues.cues.find((c) => c.id === id).name, LETTERS[i % 2]]);
      expect(card.take).toBe(`${id} ${LETTERS[i % 2]}`);
    });
    expect(made.record.what).toBe('the model test of the sound test, 01');
    expect(made.record.proofOfTheFrames.faults).toEqual([]);
    expect(made.record.proofOfTheFrames.framesProved).toBe(21);
    expect(made.record.picture).toMatchObject({ width: 1280, height: 720, fps: 30, codec: 'h264' });
    expect(made.record.sound.codec).toBe('aac');
    expect(made.record.seconds).toBeCloseTo(cards.reduce((s, c) => s + c.seconds, 0), 9);
  });

  it('holds no model\'s name and no clip\'s file name in its record, its time list or the three files beside it', () => {
    const texts = [JSON.stringify(made.record), made.timeList, readFileSync(`${made.path}.record.json`, 'utf8'), readFileSync(`${made.path}.times.txt`, 'utf8')];
    texts.forEach((text, n) => holdsNone(text, [...MODELS, SPEECH, '.wav', 'model-test/'], `text ${n + 1} of the ${texts.length} (the record, the time list, the record's file, the time list's file)`));
    expect(readdirSync(dir).sort()).toEqual(['model-test.mp4', 'model-test.mp4.record.json', 'model-test.mp4.times.txt']);
  });

  it('plays each clip by one gain of its own to the peak handed in, and writes the loudness of each after its gain by two measures', () => {
    const picked = pickOfA({ seed: SEED, cues: IDS, models: MODELS });
    made.record.cards.slice(1).forEach((card, i) => {
      const model = picked[Math.floor(i / 2)][LETTERS[i % 2]];
      expect(card.peakDb).toBeCloseTo(db(PEAK[model]), 1);
      // The quiet model's tone would need 23 dB: it is held at the bound, as in the listening file.
      const asked = LEVELS.aimDb - card.peakDb;
      expect(card.gainDb).toBeCloseTo(Math.min(asked, LEVELS.maxTurnUpDb), 9);
      expect(Boolean(card.held)).toBe(asked > LEVELS.maxTurnUpDb);
      // A tone's RMS stands 3.01 dB under its peak (a little less for its fades); the loudness is a number of its own.
      expect(card.loudnessAfterGain.rmsDb).toBeGreaterThan(card.peakAfterDb - 3.2);
      expect(card.loudnessAfterGain.rmsDb).toBeLessThan(card.peakAfterDb - 3.0);
      expect(Number.isFinite(card.loudnessAfterGain.integratedLufs)).toBe(true);
      expect(Math.abs(card.loudnessAfterGain.integratedLufs - card.peakAfterDb)).toBeLessThan(6);
    });
    expect(made.record.levels.rule).toMatch(/each take by one gain of its own/);
    expect(made.record.measuredOfTheWholeFile.judgedAgainst).toBe('nothing');
    expect(made.record.howItSounds).toBe('UNKNOWN until Brandon has listened');
  });

  it('refuses, before anything is drawn, a card that would hold a word it may not hold', () => {
    const out = workDir();
    const slipped = got.sounds.map((s, i) => (i === 3 ? { ...s, name: `A name with ${MODELS[0]} in it` } : s));
    expect(() => makeVideo({ kind: 'modelTest', sounds: slipped, project: 'P', number: '01', name: 'x.mp4', outDir: out, size: SIZE, levels: LEVELS, audioKbps: KBPS, shape: QUICK, never: got.never })).toThrow(/card 4 holds words it may not hold/);
    expect(readdirSync(out)).toEqual([]);
    expect(() => makeVideo({ kind: 'modelTest', sounds: got.sounds.slice(0, 5), project: 'P', number: '01', name: 'x.mp4', outDir: out, size: SIZE, levels: LEVELS, audioKbps: KBPS, shape: QUICK })).toThrow(/two by two/);
    expect(() => pairCardBlocks({ cue: 'T01', name: 'Tone', found: true })).toThrow(/needs its mark/);
  });

  it('the record of the pick begins with the row that it is not to be read out, and says for each sound which model is A and which is B', () => {
    const text = modelTestRecord({ project: 'Swamp Temple Expedition', video: 'model-test.mp4', videoBytes: made.record.bytes, videoSha256: made.record.sha256, seed: SEED, seedPath: 'elevenlabs.soundTest.modelTestSeed', models: MODELS, pick: got.pick });
    const lines = text.split('\n');
    expect(lines[0]).toBe(NOT_TO_BE_READ_OUT);
    expect(lines[0]).toMatch(/NOT TO BE READ OUT TO BRANDON.*BEFORE HE HAS ANSWERED REVIEW STOP 2/);
    const picked = pickOfA({ seed: SEED, cues: IDS, models: MODELS });
    for (const r of picked) expect(lines).toContain(`| ${r.cue} | ${cues.cues.find((c) => c.id === r.cue).name} | \`${r.A}\` | \`${r.B}\` |`);
    expect(lines.filter((l) => /^- \w+ [AB]: `sfx\/source\/model-test\//.test(l)).length).toBe(6);
    expect(text).toContain(`- The seed: ${SEED}, the config's \`elevenlabs.soundTest.modelTestSeed\`.`);
    expect(text).toContain(made.record.sha256);
    // The same pick, the same text: no clock and no machine stand in it.
    expect(modelTestRecord({ project: 'Swamp Temple Expedition', video: 'model-test.mp4', videoBytes: made.record.bytes, videoSha256: made.record.sha256, seed: SEED, seedPath: 'elevenlabs.soundTest.modelTestSeed', models: MODELS, pick: got.pick })).toBe(text);
  });
});

describe('the bracket test, from a made-up private repo of tones', () => {
  it('plays of each sound first the speech model\'s clip and then the clip of the sound-effects model the config names, and says each in plain words', () => {
    const repo = madeUp(workDir());
    const got = bracketTestSounds({ ...repo, config: own, cues, decode });
    expect(got.held).toEqual({ asked: 6, inLedger: 6, found: 6, notFound: 0 });
    expect(got.sounds.map((s) => s.cue)).toEqual(own.elevenlabs.bracketTest.sounds.flatMap((id) => [id, id]));
    got.sounds.forEach((s, i) => {
      expect(s.mark).toBe(i % 2 === 0 ? BY_SPEECH_MODEL : BY_SOUND_MODEL);
      expect(modelByPitch(s.sound)).toBe(i % 2 === 0 ? SPEECH : own.elevenlabs.soundModel);
    });
    expect(BY_SPEECH_MODEL).toBe('Made by the speech model from words in brackets.');
    expect(BY_SOUND_MODEL).toBe('Made by the sound-effects model.');
    holdsNone(withoutSamples(got.sounds), [...MODELS, SPEECH, '.wav'], 'what the video\'s maker gets');
    // The other sound-effects model named by the config: the other clip plays second.
    const turned = copyOf(own); turned.elevenlabs.soundModel = MODELS[0];
    expect(modelByPitch(bracketTestSounds({ ...repo, config: turned, cues, decode }).sounds[1].sound)).toBe(MODELS[0]);

    const made = makeVideo({ kind: 'bracketTest', sounds: got.sounds, project: 'Swamp Temple Expedition', number: '01', name: 'bracket-test.mp4', outDir: workDir(), size: SIZE, levels: LEVELS, audioKbps: KBPS, shape: QUICK, never: got.never });
    const cards = made.record.cards;
    expect(cards.length).toBe(7);
    expect(cards[0].lines.join(' ')).toContain('Sound test: the bracket test 01');
    expect(cards[0].lines.join(' ')).toContain('first as the speech model made it from words in brackets, then as the sound-effects model made it');
    cards.slice(1).forEach((card, i) => {
      const id = own.elevenlabs.bracketTest.sounds[Math.floor(i / 2)];
      expect(card.lines.slice(0, 2)).toEqual([`Cue ${id}`, cues.cues.find((c) => c.id === id).name]);
      expect(card.lines.slice(2).join(' ')).toBe(i % 2 === 0 ? BY_SPEECH_MODEL : BY_SOUND_MODEL);
      expect(card.peakAfterDb).toBeLessThanOrEqual(LEVELS.aimDb + 1e-9);
      expect(typeof card.loudnessAfterGain.rmsDb).toBe('number');
    });
    holdsNone(JSON.stringify(made.record), [...MODELS, SPEECH, '.wav'], 'the record');
    holdsNone(made.timeList, [...MODELS, SPEECH, '.wav'], 'the time list');
    expect(made.record.what).toBe('the bracket test of the sound test, 01');
    expect(made.record.proofOfTheFrames.faults).toEqual([]);
  });
});

describe('the first cards and the cards of a pair, as they are planned', () => {
  it('fit the size the config gives, at the tool\'s own shape, for the three sounds of the two tests by their real names', () => {
    const face = readFace(readFileSync(rootPath(FACE_FILE)));
    const { layout, timing } = shapeFor(SIZE, SHAPE);
    for (const kind of PAIR_KINDS) {
      const marks = kind === 'modelTest' ? LETTERS : [BY_SPEECH_MODEL, BY_SOUND_MODEL];
      const sounds = config.elevenlabs.modelTest.sounds.flatMap((s) => marks.map((mark) => ({ cue: s.cue, take: `${s.cue} ${mark}`, name: cues.cues.find((c) => c.id === s.cue).name, mark, found: true, frames: RATE })));
      const plan = planOf({ kind, sounds, project: String(config.name), number: '01' }, layout, timing, face);
      expect(plan.cards.length).toBe(7);
      for (const card of plan.cards) for (const line of card.lines) expect(line.x + line.widthPx).toBeLessThanOrEqual(SIZE.width - layout.marginPx);
    }
    expect(PAIR_KINDS).toEqual(['modelTest', 'bracketTest']);
    expect(() => firstCardBlocks({ kind: 'film', count: 2, project: 'x' })).toThrow(/not of "film"/);
  });
});

describe('the lists of the samplers by group', () => {
  // The takes of the test list as the listening file holds them, made up: no file is read.
  const takes = () => config.elevenlabs.soundTest.cues.map((id) => {
    const cue = cues.cues.find((c) => c.id === id);
    return { cue: id, take: `${id}.1`, takeNumber: 1, name: cue.name, description: cue.description, found: true, path: `/nowhere/${id}.1.wav`, sha256: 'f'.repeat(64), checks: { passed: true, failed: [] }, placed: 'placeholder' };
  });

  it('set every take of the test list in its group of the sound list, once, the groups in the list\'s order and numbered from 01', () => {
    const lists = testSamplerLists({ sounds: takes(), cues });
    const sections = [...new Set(cues.cues.map((c) => c.section))].filter((s) => config.elevenlabs.soundTest.cues.some((id) => cues.cues.find((c) => c.id === id).section === s));
    expect(lists.map((l) => l.section)).toEqual(sections);
    expect(lists.map((l) => l.number)).toEqual(sections.map((_, i) => String(i + 1).padStart(2, '0')));
    for (const list of lists) {
      expect(list.group).toBe(cues.cues.find((c) => c.section === list.section).section_name);
      for (const s of list.sounds) expect(cues.cues.find((c) => c.id === s.cue).section).toBe(list.section);
      // Inside a group, the order of the test list.
      const order = list.sounds.map((s) => config.elevenlabs.soundTest.cues.indexOf(s.cue));
      expect(order).toEqual([...order].sort((a, b) => a - b));
      for (const s of list.sounds) expect(Object.keys(s).sort()).toEqual(['checks', 'cue', 'description', 'file', 'name', 'placed', 'sha256', 'take', 'takeNumber']);
    }
    const all = lists.flatMap((l) => l.sounds.map((s) => s.cue));
    expect([...all].sort()).toEqual([...config.elevenlabs.soundTest.cues].sort());
    expect(new Set(all).size).toBe(all.length);
    // The boat's group stands alone: the sections of the sound list are the groups.
    expect(lists.length).toBe(sections.length);
    expect(lists.find((l) => l.section === 'B').sounds.map((s) => s.cue)).toEqual(config.elevenlabs.soundTest.cues.filter((id) => id.startsWith('B')));
  });

  it('refuses to write a list while a take is not there, and a take that stands in no group', () => {
    const missing = takes(); missing[5] = { ...missing[5], found: false };
    expect(() => testSamplerLists({ sounds: missing, cues })).toThrow(new RegExp(`not there or is unlike its record: ${missing[5].take.replace('.', '\\.')}`));
    const stray = [...takes(), { ...takes()[0], cue: 'Z99', take: 'Z99.1' }];
    expect(() => testSamplerLists({ sounds: stray, cues })).toThrow(/stands in no group/);
  });
});

describe('the tool as it is started, by node and its path, on a made-up private repo', () => {
  const run = (args) => {
    const dir = workDir();
    const log = join(dir, 'trap-log.jsonl');
    const env = { ...process.env, NO_NETWORK_LOG: log, GIT_ALLOW_PROTOCOL: 'file', GIT_TERMINAL_PROMPT: '0' };
    delete env.SOUND_CREDENTIAL;
    delete env.NODE_OPTIONS;
    const got = spawnSync(process.execPath, ['--require', join(HERE, 'no-network-trap.cjs'), rootPath('pipeline/sound/lib/sampler.mjs'), ...args], { cwd: rootPath(), env, encoding: 'utf8' });
    const entries = existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
    return { got, entries };
  };
  const names = neverOf(config);

  it('makes the model test under the name the config gives, writes the pick into the record handed in, and prints no model\'s name', () => {
    // The clips lie under the names the ledger has, as tones: the ledger of the repo is the tool's own reading.
    const { privateDir } = madeUp(workDir(), config);
    const out = join(workDir(), 'out');
    const record = join(workDir(), 'model-test.md');
    const { got, entries } = run(['--model-test', '--number', '01', '--private', privateDir, '--out', out, '--record', record, '--audio-kbps', String(KBPS)]);
    endedWell(got);
    expect(entries.filter((e) => e.kind === 'network')).toEqual([]);
    for (const s of entries.filter((e) => e.kind === 'spawn')) expect(['ffmpeg', 'ffprobe']).toContain(s.command);
    const name = 'Swamp Temple Expedition - Sound Model Test 01 - 1280x720.mp4';
    expect(readdirSync(out).sort()).toEqual([name, `${name}.held.json`, `${name}.record.json`, `${name}.times.txt`]);
    holdsNone(got.stdout, [...names, '.wav'], 'what the tool printed');
    readdirSync(out).filter((f) => !f.endsWith('.mp4')).forEach((file, n, all) => holdsNone(readFileSync(join(out, file), 'utf8'), [...names, '.wav'], `file ${n + 1} of the ${all.length} beside the video`));
    expect(got.stdout).toContain('it is printed nowhere');
    const told = JSON.parse(got.stdout.slice(0, got.stdout.lastIndexOf('}') + 1));
    expect(told.loudnessAfterTheGain.map((r) => r.take)).toEqual(config.elevenlabs.modelTest.sounds.flatMap((s) => LETTERS.map((l) => `${s.cue} ${l}`)));
    expect(told.proofOfTheFrames.faults).toEqual([]);
    const text = readFileSync(record, 'utf8');
    // This run is made with the config's own seed and models, so its record holds the real pick. A red here may print
    // no row of it (the lead's ruling SB-20 of Dec 14, 2026, row 2): each check holds the plain yes or no of the
    // text's own check, and never the text.
    expect(text.split('\n')[0] === NOT_TO_BE_READ_OUT, 'the first row of the record is the row that says it is not to be read out').toBe(true);
    for (const model of config.elevenlabs.modelTest.models) expect(text.includes(`\`${model}\``), 'the record names each model of the test').toBe(true);
    expect(text.includes(`- The seed: ${config.elevenlabs.soundTest.modelTestSeed}, the config's \`elevenlabs.soundTest.modelTestSeed\`.`), 'the record holds the row of the seed').toBe(true);
    // The record in the repo is not touched by a run that names another.
    expect(got.stdout).toContain(record);
  });

  it('makes the bracket test under the name the config gives, and no video while a clip is missing', () => {
    const { privateDir } = madeUp(workDir(), config);
    const out = join(workDir(), 'out');
    const { got } = run(['--bracket-test', '--number', '01', '--private', privateDir, '--out', out, '--audio-kbps', String(KBPS)]);
    endedWell(got);
    const name = 'Swamp Temple Expedition - Sound Bracket Test 01 - 1280x720.mp4';
    expect(readdirSync(out).sort()).toEqual([name, `${name}.held.json`, `${name}.record.json`, `${name}.times.txt`]);
    holdsNone(got.stdout, names, 'what the tool printed');
    const lacking = madeUp(workDir(), config, { leaveOut: [clipName('bracket', config.elevenlabs.bracketTest.sounds[0], config.elevenlabs.bracketTest.model)] });
    const none = join(workDir(), 'out');
    const refused = run(['--bracket-test', '--number', '01', '--private', lacking.privateDir, '--out', none, '--audio-kbps', String(KBPS)]);
    expect(refused.got.status).not.toBe(0);
    saysInFault(refused.got, '5 of 6 clips are there with a kept row of the ledger: no video is made');
    expect(existsSync(none)).toBe(false);
  });

  it('names a sampler of the sound test by the config\'s own pattern for it, and writes no list from a private repo whose takes are not there', () => {
    const dir = workDir();
    const file = join(dir, 'tone.wav');
    writeFileSync(file, wavBytes(tonePcm({ seconds: 0.6, sampleRate: RATE, channels: 1, hz: 330, peak: 0.3 }), { channels: 1, sampleRate: RATE }));
    const list = join(dir, 'list.json');
    writeFileSync(list, JSON.stringify({ sounds: [{ cue: 'T01', take: 'T01.1', takeNumber: 1, name: 'Tone 1', description: 'A plain tone made by sums.', file, checks: { passed: true, failed: [] }, placed: 'placeholder' }] }));
    const out = join(dir, 'out');
    const { got } = run(['--sampler', '--list', list, '--number', '03', '--group', 'Tones', '--out', out, '--audio-kbps', String(KBPS), '--of-the-test']);
    endedWell(got);
    const name = 'Swamp Temple Expedition - Sound Test 03 - Tones - 1280x720.mp4';
    expect(readdirSync(out).sort()).toEqual([name, `${name}.record.json`, `${name}.times.txt`]);
    const lists = join(dir, 'lists');
    const none = run(['--test-lists', '--private', join(dir, 'no-such-repo'), '--out', lists]);
    expect(none.got.status).not.toBe(0);
    saysInFault(none.got, 'no list is written while a take is not there or is unlike its record');
    expect(existsSync(lists)).toBe(false);
  });
});
