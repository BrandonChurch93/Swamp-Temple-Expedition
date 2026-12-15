// The match of takes heard against each other (the lead's ruling SB-5, Dec 14, 2026; kit/12-SOUND.md, 9. What
// Brandon hears: the model test and the bracket test). On tones made by sums, with made-up model names, and on
// nothing else: no bought sound is read, the private sound repo is not touched, no address is opened, nothing is
// bought. Every video is written into a scratch folder that is removed, and none is opened.
//
// What is held. (a) Each take first has the gain of its own toward the peak handed in, never more turn-up than the
// bound: that gain is not changed by the match. (b) Then, within the takes of one cue, every take louder than the
// quietest is turned down to it, by one measure for the set: integrated loudness where every take of the set is as
// long as the config's seconds or longer, the RMS of the whole take where one is shorter. Turn-down only. (c) The
// numbers are keys beside `elevenlabs.soundTest.reviewPeakDb`, each with its note. (d) A pair 12 dB apart comes out
// within the bound, the louder turned down and the quieter's gain as it was; a set of three is matched to its
// quietest; a copy of the step that skips the match is caught. (e) The video's record holds for each clip the gain
// of (a) and the turn-down of (b). (f) A set that would play under the floor is not made, and the video stops
// there. The first card says the match in the lead's words, and names a pair that plays far under the others.
// How anything sounds is not said: it is UNKNOWN until Brandon has listened.
import { describe, it, expect, afterAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rootPath } from '../../tools/lib/config.mjs';
import { config, copyOf, fileDir, tonePcm, workDir } from './helpers.mjs';
import { wavBytes } from '../../pipeline/sound/lib/wav.mjs';
import {
  MATCHED_WORDS, MEASURES, firstCardBlocks, matchFaults, matchSets, peakOfSound, quietSetsOf, quietWords, takeGain, withGain,
} from '../../pipeline/sound/lib/sampler-core.mjs';
import { MATCH_KEYS, NOT_TO_BE_READ_OUT, SHAPE, clipName, decodeAt, earlierMakesOf, makeVideo, matchNumbersOf, modelTestRecord } from '../../pipeline/sound/lib/sampler.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const RATE = 48000;
const SIZE = { width: 1280, height: 720, fps: 30, sampleRate: RATE };
const QUICK = { ...SHAPE, timing: { firstCardSeconds: 1, leadSeconds: 0.5, tailSeconds: 0.25, minCardSeconds: 1 } };
const KBPS = 256;
// The numbers of these tests are the tests' own, so that the tool is seen to take what it is handed.
const MATCH = { withinDb: 0.5, integratedMinSeconds: 3, floorDb: -35, quietLineDb: 6 };
const LEVELS = { aimDb: -3, maxTurnUpDb: 20, match: MATCH };
const db = (v) => 20 * Math.log10(v);

// The tool's scratch folders are made in a folder of this file's own, also for the tool started by node:
// tests/sound/sampler.test.mjs runs beside this file and holds that none stands in the system's at its end.
const SCRATCH_WAS = process.env.TMPDIR;
process.env.TMPDIR = fileDir();
afterAll(() => { if (SCRATCH_WAS === undefined) delete process.env.TMPDIR; else process.env.TMPDIR = SCRATCH_WAS; });

/** A tone as a decoded sound, written to a file and read back as the tool reads a clip. */
function tone(dir, name, { seconds, peak, hz = 330 }) {
  const path = join(dir, `${name}.wav`);
  writeFileSync(path, wavBytes(tonePcm({ seconds, sampleRate: RATE, channels: 1, hz, peak }), { channels: 1, sampleRate: RATE }));
  return decodeAt(path, RATE);
}
/**
 * A sound that is quiet but for one short burst: its peak is high and its level is low, as a clip with one loud
 * moment is. By its own gain to a peak it stays far quieter than a steady tone does.
 */
function burst(dir, name, { seconds, peak, floorPeak, hz = 330 }) {
  const x = new Float64Array(Math.round(seconds * RATE));
  const w = 2 * Math.PI * hz / RATE;
  const at = Math.round(x.length / 2);
  const span = Math.round(0.02 * RATE);
  for (let i = 0; i < x.length; i += 1) x[i] = Math.sin(w * i) * (i >= at && i < at + span ? peak : floorPeak);
  const pcm = Buffer.alloc(x.length * 2);
  for (let i = 0; i < x.length; i += 1) pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(x[i] * 32767))), i * 2);
  const path = join(dir, `${name}.wav`);
  writeFileSync(path, wavBytes(pcm, { channels: 1, sampleRate: RATE }));
  return decodeAt(path, RATE);
}
const soundOf = (cue, mark, sound) => ({ cue, take: `${cue} ${mark}`, takeNumber: 1, name: `Tone ${cue}`, description: '', mark, found: true, sound });
const make = (sounds, { levels = LEVELS, matcher, name = 'match.mp4', dir = workDir(), kind = 'modelTest' } = {}) =>
  makeVideo({ kind, sounds, project: 'Swamp Temple Expedition', number: '02', name, outDir: dir, size: SIZE, levels, audioKbps: KBPS, shape: QUICK, ...(matcher ? { matcher } : {}) });
const cardsOf = (made) => made.record.cards.filter((c) => !c.first);
// The lead's ruling SB-22 of Dec 14, 2026, A2: a red prints nothing a tool wrote to its fault channel; "For a fault
// channel give its length in bytes." It fails on the ground the row it took the place of failed on: an end that is not 0.
/** A tool ended 0. A red tells its end and the length of its fault channel in bytes, never what it wrote there. */
function endedWell(got) {
  expect(got.status === 0, `the tool ended ${String(got.status)} and not 0; its fault channel holds ${Buffer.byteLength(String(got.stderr ?? ''), 'utf8')} bytes, which are not printed`).toBe(true);
}

describe('the numbers of the match, as the config holds them', () => {
  it('are four keys beside elevenlabs.soundTest.reviewPeakDb, each a number with a note that says it is a starting number of the lead\'s ruling SB-5 of Dec 14, 2026', () => {
    const block = config.elevenlabs.soundTest;
    const keys = Object.keys(block);
    expect(keys).toContain('reviewPeakDb');
    for (const key of Object.values(MATCH_KEYS)) {
      expect(typeof block[key], key).toBe('number');
      expect(Number.isFinite(block[key]), key).toBe(true);
      expect(keys.indexOf(`${key}Note`), key).toBe(keys.indexOf(key) + 1);
      expect(block[`${key}Note`], key).toContain('A starting number of the lead\'s ruling SB-5 of Dec 14, 2026');
    }
    expect(block.matchWithinDb).toBe(0.5);
    expect(block.matchIntegratedMinSeconds).toBe(3);
    expect(block.matchWithinDb).toBeGreaterThan(0);
    expect(block.matchFloorDb).toBeLessThan(block.reviewPeakDb);
    expect(block.matchQuietLineDb).toBeGreaterThan(block.matchWithinDb);
  });

  it('are read by the tool key for key, moved by the config and by nothing else, and a missing key is refused with its path', () => {
    const got = matchNumbersOf(config);
    expect(Object.keys(got).sort()).toEqual(Object.keys(MATCH_KEYS).sort());
    for (const [name, key] of Object.entries(MATCH_KEYS)) {
      expect(got[name]).toBe(config.elevenlabs.soundTest[key]);
      const moved = copyOf();
      moved.elevenlabs.soundTest[key] += 1;
      expect(matchNumbersOf(moved)[name]).toBe(config.elevenlabs.soundTest[key] + 1);
      const without = copyOf();
      delete without.elevenlabs.soundTest[key];
      expect(() => matchNumbersOf(without)).toThrow(`elevenlabs.soundTest.${key}`);
      const words = copyOf();
      words.elevenlabs.soundTest[key] = 'much';
      expect(() => matchNumbersOf(words)).toThrow(`elevenlabs.soundTest.${key}`);
    }
  });
});

describe('the match as a sum, on numbers alone', () => {
  const takes = (rows) => rows.map(([id, cue, seconds, integratedLufs, rmsDb]) => ({ id, cue, seconds, integratedLufs, rmsDb }));

  it('turns the louder of a pair down by the whole of what it stands over the quieter, and leaves the quieter as it was', () => {
    const got = matchSets({ takes: takes([['x A', 'x', 5, -14, -17], ['x B', 'x', 5, -26, -29]]), ...MATCH });
    expect(got.takes.map((t) => t.turnDownDb)).toEqual([12, 0]);
    expect(got.takes.map((t) => t.levelAfterDb)).toEqual([-26, -26]);
    expect(got.sets).toEqual([{ cue: 'x', measure: 'integrated', levelDb: -26, underFloor: false, ids: ['x A', 'x B'] }]);
    // The other way round: the second is the louder.
    expect(matchSets({ takes: takes([['x A', 'x', 5, -26, -29], ['x B', 'x', 5, -14, -17]]), ...MATCH }).takes.map((t) => t.turnDownDb)).toEqual([0, 12]);
  });

  it('matches a set of three to its quietest, and each set by itself', () => {
    const got = matchSets({ takes: takes([['x 1', 'x', 4, -12, -15], ['x 2', 'x', 4, -20, -23], ['x 3', 'x', 4, -16, -19], ['y 1', 'y', 4, -30, -33], ['y 2', 'y', 4, -18, -21]]), ...MATCH });
    expect(got.takes.map((t) => t.turnDownDb)).toEqual([8, 0, 4, 0, 12]);
    expect(got.takes.map((t) => t.levelAfterDb)).toEqual([-20, -20, -20, -30, -30]);
    expect(got.sets.map((s) => [s.cue, s.levelDb])).toEqual([['x', -20], ['y', -30]]);
    expect(matchFaults({ takes: got.takes, withinDb: MATCH.withinDb })).toEqual([]);
  });

  it('never turns a take up: no turn-down is under nothing, whatever the levels', () => {
    const got = matchSets({ takes: takes([['x 1', 'x', 4, -40.5, -44], ['x 2', 'x', 4, -3, -6], ['x 3', 'x', 4, -40.5, -44]]), ...MATCH, floorDb: -60 });
    for (const t of got.takes) expect(t.turnDownDb).toBeGreaterThanOrEqual(0);
    expect(got.takes.filter((t) => t.turnDownDb === 0).length).toBe(2);
  });

  it('measures a set by integrated loudness where every take is as long as the seconds handed in, and by RMS where one is shorter or has no such number', () => {
    const long = matchSets({ takes: takes([['x A', 'x', 3, -14, -30], ['x B', 'x', 15, -20, -22]]), ...MATCH });
    expect(long.sets[0].measure).toBe('integrated');
    expect(long.takes.map((t) => t.turnDownDb)).toEqual([6, 0]);
    // One take a hair under the seconds: the whole set goes by RMS, and by RMS the other take is the louder.
    const short = matchSets({ takes: takes([['x A', 'x', 2.99, -14, -30], ['x B', 'x', 15, -20, -22]]), ...MATCH });
    expect(short.sets[0].measure).toBe('rms');
    expect(short.takes.map((t) => t.turnDownDb)).toEqual([0, 8]);
    expect(matchSets({ takes: takes([['x A', 'x', 9, null, -30], ['x B', 'x', 15, -20, -22]]), ...MATCH }).sets[0].measure).toBe('rms');
    // The seconds are the ones handed in.
    expect(matchSets({ takes: takes([['x A', 'x', 2.99, -14, -30], ['x B', 'x', 15, -20, -22]]), ...MATCH, integratedMinSeconds: 2 }).sets[0].measure).toBe('integrated');
    expect(Object.keys(MEASURES).sort()).toEqual(['integrated', 'rms']);
  });

  it('marks a set that would play under the floor, by the floor handed in, and refuses a take with no measure and numbers that are not handed in', () => {
    const rows = takes([['x A', 'x', 5, -30, -33], ['x B', 'x', 5, -36, -39], ['y A', 'y', 5, -20, -23], ['y B', 'y', 5, -21, -24]]);
    expect(matchSets({ takes: rows, ...MATCH }).sets.map((s) => s.underFloor)).toEqual([true, false]);
    expect(matchSets({ takes: rows, ...MATCH, floorDb: -36 }).sets.map((s) => s.underFloor)).toEqual([false, false]);
    expect(() => matchSets({ takes: takes([['x A', 'x', 1, null, null], ['x B', 'x', 1, -20, -22]]), ...MATCH })).toThrow(/the set x cannot be matched/);
    for (const key of ['withinDb', 'integratedMinSeconds', 'floorDb']) {
      const { [key]: _left, ...rest } = MATCH;
      expect(() => matchSets({ takes: rows, ...rest }), key).toThrow(key);
    }
  });

  it('the proof catches a set left apart, a take turned up, and a set of which no take kept its gain', () => {
    const good = [{ id: 'x A', cue: 'x', turnDownDb: 12, levelAfterDb: -26.2 }, { id: 'x B', cue: 'x', turnDownDb: 0, levelAfterDb: -26 }];
    expect(matchFaults({ takes: good, withinDb: 0.5 })).toEqual([]);
    expect(matchFaults({ takes: good, withinDb: 0.1 }).join(' ')).toMatch(/the set x: its takes stand 0\.20 dB apart/);
    expect(matchFaults({ takes: [{ ...good[0], turnDownDb: 0, levelAfterDb: -14 }, good[1]], withinDb: 0.5 }).join(' ')).toMatch(/stand 12\.00 dB apart/);
    expect(matchFaults({ takes: [{ ...good[0], turnDownDb: -1 }, good[1]], withinDb: 0.5 }).join(' ')).toMatch(/x A: it is turned up by 1\.00 dB/);
    expect(matchFaults({ takes: [good[0], { ...good[1], turnDownDb: 3 }], withinDb: 0.5 }).join(' ')).toMatch(/every take of it is turned down/);
    expect(matchFaults({ takes: [good[0], { ...good[1], levelAfterDb: null }], withinDb: 0.5 }).join(' ')).toMatch(/x B: no turn-down or no level/);
    expect(() => matchFaults({ takes: good })).toThrow('withinDb');
  });

  it('names the sets that stand as far under the loudest set of their own measure as the number handed in, and no other', () => {
    const sets = [
      { cue: 'a', measure: 'integrated', levelDb: -20 }, { cue: 'b', measure: 'rms', levelDb: -29 }, { cue: 'c', measure: 'rms', levelDb: -17 },
      { cue: 'd', measure: 'rms', levelDb: -22.9 }, { cue: 'e', measure: 'integrated', levelDb: -26 },
    ];
    expect(quietSetsOf(sets, 6)).toEqual(['b', 'e']);
    expect(quietSetsOf(sets, 5.5)).toEqual(['b', 'd', 'e']);
    expect(quietSetsOf(sets, 13)).toEqual([]);
    // A set alone in its measure is the loudest of it, however low it stands.
    expect(quietSetsOf([{ cue: 'a', measure: 'integrated', levelDb: -34 }, { cue: 'c', measure: 'rms', levelDb: -10 }], 6)).toEqual([]);
    expect(() => quietSetsOf(sets)).toThrow('quietLineDb');
  });
});

describe('the first card of a matched video', () => {
  const textOf = (kind, matched) => firstCardBlocks({ kind, count: 6, project: 'Swamp Temple Expedition', number: '02', matched }).map((b) => b.text);

  it('says the match in the lead\'s words, word for word, in the place of the words of the one peak level', () => {
    expect(MATCHED_WORDS).toBe('Each pair plays at one loudness: the louder take was turned down to the quieter one.');
    expect(quietWords('C14')).toBe('The pair C14 plays quieter than the others. Turn your volume up for it if you need to.');
    for (const kind of ['modelTest', 'bracketTest']) {
      const plain = textOf(kind, null).join('\n');
      expect(plain).toContain('Every sound plays at one peak level for listening.');
      expect(plain).not.toContain(MATCHED_WORDS);
      const matched = textOf(kind, { quietCues: [] }).join('\n');
      expect(matched).toContain(MATCHED_WORDS);
      expect(matched).not.toContain('Every sound plays at one peak level');
      expect(matched).not.toContain('plays quieter than the others');
      expect(textOf(kind, { quietCues: [] }).length).toBe(textOf(kind, null).length);
      const quiet = textOf(kind, { quietCues: ['C14', 'M07'] });
      expect(quiet[quiet.length - 1]).toBe(`${quietWords('C14')} ${quietWords('M07')}`);
      expect(quiet.length).toBe(textOf(kind, null).length + 1);
    }
  });
});

describe('a video of pairs, matched, made from tones', () => {
  it('a pair 12 dB apart comes out within the bound: the louder is turned down, the quieter keeps the gain it had, and the record holds both for each clip', () => {
    const dir = workDir();
    // Both reach the peak by a gain of their own: a steady tone, and a burst whose level lies 12 dB under its peak's.
    const steady = tone(dir, 'steady', { seconds: 4, peak: 0.25 });
    const quiet = burst(dir, 'quiet', { seconds: 4, peak: 0.5, floorPeak: 0.5 / 10 ** (12 / 20) });
    const sounds = [soundOf('X01', 'A', steady), soundOf('X01', 'B', quiet)];
    const unmatched = make(sounds, { levels: { aimDb: LEVELS.aimDb, maxTurnUpDb: LEVELS.maxTurnUpDb }, name: 'plain.mp4' });
    const before = cardsOf(unmatched).map((c) => c.loudnessAfterGain.integratedLufs);
    expect(before[0] - before[1]).toBeGreaterThan(11);
    expect(before[0] - before[1]).toBeLessThan(13);
    expect(unmatched.record.match).toBeUndefined();

    const out = join(dir, 'out');
    const made = make(sounds, { dir: out });
    const [a, b] = cardsOf(made);
    // (a) the gain of its own stands as it stood.
    expect(a.gainDb).toBeCloseTo(cardsOf(unmatched)[0].gainDb, 9);
    expect(b.gainDb).toBeCloseTo(cardsOf(unmatched)[1].gainDb, 9);
    expect(a.gainDb).toBeCloseTo(takeGain(db(peakOfSound(steady)), LEVELS).gainDb, 9);
    // (b) the louder is turned down by what it stood over the quieter; the quieter is not touched.
    expect(a.turnDownDb).toBeCloseTo(before[0] - before[1], 9);
    expect(b.turnDownDb).toBe(0);
    expect(a.playsAtGainDb).toBeCloseTo(a.gainDb - a.turnDownDb, 9);
    expect(b.playsAtGainDb).toBe(b.gainDb);
    expect(a.matchMeasure).toBe(MEASURES.integrated);
    // Measured anew on what plays: alike within the bound.
    expect(Math.abs(a.levelAfterMatchDb - b.levelAfterMatchDb)).toBeLessThanOrEqual(MATCH.withinDb);
    expect(b.levelAfterMatchDb).toBeCloseTo(before[1], 9);
    expect(a.peakAfterDb).toBeCloseTo(LEVELS.aimDb - a.turnDownDb, 6);
    expect(b.peakAfterDb).toBeCloseTo(LEVELS.aimDb, 6);
    // (e) the record of the video.
    expect(made.record.match.sets).toEqual([{ cue: 'X01', measure: MEASURES.integrated, commonLevelDb: before[1], apartAfterDb: expect.any(Number), within: true, quietLine: false }]);
    expect(made.record.match.sets[0].apartAfterDb).toBeLessThanOrEqual(MATCH.withinDb);
    expect(made.record.match).toMatchObject({ ...MATCH, firstCard: 'the words of the match stand on it', quietLineGivenTo: [] });
    expect(made.record.cards[0].lines.join(' ')).toContain(MATCHED_WORDS);
    expect(made.record.proofOfTheFrames.faults).toEqual([]);
    // What plays in the file: the louder take's samples stand lower by its turn-down, and the times did not move.
    expect(cardsOf(made).map((c) => [c.startSeconds, c.soundStartSeconds, c.soundSeconds])).toEqual(cardsOf(unmatched).map((c) => [c.startSeconds, c.soundStartSeconds, c.soundSeconds]));
    expect(made.timeList).toContain(`turned down ${a.turnDownDb.toFixed(2)} dB to the quieter take of its cue`);
    expect(readdirSync(out).sort()).toEqual(['match.mp4', 'match.mp4.record.json', 'match.mp4.times.txt']);
  });

  it('matches short takes by the RMS of the whole take, each pair to its own quietest, and gives the line to the pair that plays far under the others', () => {
    const dir = workDir();
    const sounds = [
      soundOf('X01', 'A', tone(dir, 'x-a', { seconds: 1, peak: 0.3 })),
      soundOf('X01', 'B', burst(dir, 'x-b', { seconds: 1, peak: 0.6, floorPeak: 0.6 / 10 ** (14 / 20) })),
      soundOf('X02', 'A', tone(dir, 'y-a', { seconds: 1.2, peak: 0.4, hz: 440 })),
      soundOf('X02', 'B', tone(dir, 'y-b', { seconds: 1.2, peak: 0.1, hz: 550 })),
    ];
    const made = make(sounds);
    const cards = cardsOf(made);
    for (const c of cards) expect(c.matchMeasure).toBe(MEASURES.rms);
    // X01: the steady tone is turned down to the burst. X02: two steady tones at one peak are alike already.
    expect(cards[0].turnDownDb).toBeGreaterThan(8);
    expect(cards[1].turnDownDb).toBe(0);
    expect(Math.abs(cards[0].levelAfterMatchDb - cards[1].levelAfterMatchDb)).toBeLessThanOrEqual(MATCH.withinDb);
    expect(cards[0].levelAfterMatchDb).toBeCloseTo(cards[0].loudnessAfterGain.rmsDb - cards[0].turnDownDb, 3);
    expect(cards[2].turnDownDb + cards[3].turnDownDb).toBeLessThan(0.01);
    expect(Math.min(cards[2].turnDownDb, cards[3].turnDownDb)).toBe(0);
    const [x, y] = made.record.match.sets;
    expect(y.commonLevelDb - x.commonLevelDb).toBeGreaterThanOrEqual(MATCH.quietLineDb);
    expect(made.record.match.quietLineGivenTo).toEqual(['X01']);
    expect([x.quietLine, y.quietLine]).toEqual([true, false]);
    const first = made.record.cards[0].lines.join(' ');
    expect(first).toContain(MATCHED_WORDS);
    expect(first).toContain(quietWords('X01'));
    expect(first).not.toContain(quietWords('X02'));
    expect(made.record.proofOfTheFrames.faults).toEqual([]);
    expect(made.record.proofOfTheFrames.linesWithInk).toBe(made.record.proofOfTheFrames.linesPlanned);
  });

  it('a set of three tones, each at its own gain, is matched to its quietest: measured anew they stand within the bound', () => {
    const dir = workDir();
    const three = [tone(dir, 'one', { seconds: 4, peak: 0.25 }), burst(dir, 'two', { seconds: 4, peak: 0.5, floorPeak: 0.5 / 10 ** (12 / 20) }), burst(dir, 'three', { seconds: 4, peak: 0.5, floorPeak: 0.5 / 10 ** (6 / 20) })];
    const rmsOf = (samples) => { let sum = 0; for (const v of samples) sum += v * v; return db(Math.sqrt(sum / samples.length)); };
    const own = three.map((s) => withGain(Float32Array.from(s.channels[0]), takeGain(db(peakOfSound(s)), LEVELS).gainDb));
    const takes = own.map((samples, i) => ({ id: `Z ${i + 1}`, cue: 'Z', seconds: 4, integratedLufs: null, rmsDb: rmsOf(samples) }));
    const got = matchSets({ takes, ...MATCH });
    const quietest = Math.min(...takes.map((t) => t.rmsDb));
    expect(got.sets[0].levelDb).toBe(quietest);
    expect(got.takes.filter((t) => t.turnDownDb === 0).map((t) => t.id)).toEqual(['Z 2']);
    expect(got.takes[0].turnDownDb).toBeGreaterThan(got.takes[2].turnDownDb);
    expect(got.takes[2].turnDownDb).toBeGreaterThan(3);
    const after = own.map((samples, i) => rmsOf(withGain(samples, -got.takes[i].turnDownDb)));
    for (const level of after) expect(Math.abs(level - quietest)).toBeLessThanOrEqual(MATCH.withinDb);
    expect(matchFaults({ takes: got.takes.map((t, i) => ({ id: t.id, cue: t.cue, turnDownDb: t.turnDownDb, levelAfterDb: after[i] })), withinDb: MATCH.withinDb })).toEqual([]);
  });

  it('a copy of the step that skips the match is caught: no video is written', () => {
    const dir = workDir();
    const sounds = [soundOf('X01', 'A', tone(dir, 'steady', { seconds: 1, peak: 0.25 })), soundOf('X01', 'B', burst(dir, 'quiet', { seconds: 1, peak: 0.5, floorPeak: 0.5 / 10 ** (12 / 20) }))];
    // The step as it is, but for the turn-down: every take keeps its gain.
    const skips = (asked) => { const got = matchSets(asked); return { sets: got.sets, takes: got.takes.map((t) => ({ ...t, turnDownDb: 0, levelAfterDb: t.levelDb })) }; };
    const out = join(dir, 'out');
    expect(() => make(sounds, { matcher: skips, dir: out })).toThrow(/the match is not held: the set X01: its takes stand 1\d\.\d\d dB apart after the match, and 0\.5 is the bound: the video is not made/);
    expect(existsSync(out) ? readdirSync(out) : []).toEqual([]);
    // A copy that turns the quieter one up to the louder is caught as well, and one that turns both down.
    const up = (asked) => { const got = matchSets(asked); const top = Math.max(...got.takes.map((t) => t.levelDb)); return { sets: got.sets, takes: got.takes.map((t) => ({ ...t, turnDownDb: t.levelDb - top })) }; };
    expect(() => make(sounds, { matcher: up, dir: out })).toThrow(/it is turned up by/);
    const both = (asked) => { const got = matchSets(asked); return { sets: got.sets, takes: got.takes.map((t) => ({ ...t, turnDownDb: t.turnDownDb + 2 })) }; };
    expect(() => make(sounds, { matcher: both, dir: out })).toThrow(/every take of it is turned down/);
    expect(existsSync(out) ? readdirSync(out) : []).toEqual([]);
    // The step itself, handed in by name, makes the video.
    expect(make(sounds, { matcher: matchSets, dir: out }).record.match.sets[0].within).toBe(true);
  });

  it('the floor: a set that would play under it is not made, the video stops there with its cue named, and nothing is written', () => {
    const dir = workDir();
    const sounds = [
      soundOf('X01', 'A', tone(dir, 'a', { seconds: 1, peak: 0.25 })), soundOf('X01', 'B', tone(dir, 'b', { seconds: 1, peak: 0.25, hz: 440 })),
      soundOf('X02', 'A', tone(dir, 'c', { seconds: 1, peak: 0.25 })), soundOf('X02', 'B', tone(dir, 'd', { seconds: 1, peak: 0.001, hz: 440 })),
    ];
    // X02 B is so faint that the bound of the turn-up holds it far under the peak: matched to it, the set would play under the floor.
    const out = join(dir, 'out');
    expect(() => make(sounds, { dir: out })).toThrow(/the match would put the set X02 at -\d+\.\d\d dBFS, RMS of the whole take, under the floor of -35: the video is not made/);
    expect(existsSync(out) ? readdirSync(out) : []).toEqual([]);
    // The floor is the number handed in: a lower one lets the same set through.
    const made = make(sounds, { dir: out, levels: { ...LEVELS, match: { ...MATCH, floorDb: -60 } } });
    expect(made.record.match.sets.map((s) => s.within)).toEqual([true, true]);
    expect(made.record.match.floorDb).toBe(-60);
  });

  it('does not loosen the bound of the turn-up: a take held at the bound stays held, and is matched from where it stands', () => {
    const dir = workDir();
    const faint = tone(dir, 'faint', { seconds: 1, peak: 0.01 });
    const sounds = [soundOf('X01', 'A', faint), soundOf('X01', 'B', tone(dir, 'full', { seconds: 1, peak: 0.5 }))];
    const made = make(sounds);
    const [a, b] = cardsOf(made);
    expect(a.held).toBe(true);
    expect(a.gainDb).toBe(LEVELS.maxTurnUpDb);
    expect(a.turnDownDb).toBe(0);
    expect(b.turnDownDb).toBeCloseTo(LEVELS.aimDb - (db(0.01) + LEVELS.maxTurnUpDb), 1);
    expect(Math.abs(a.levelAfterMatchDb - b.levelAfterMatchDb)).toBeLessThanOrEqual(MATCH.withinDb);
  });

  it('a listening file and a sampler are not matched, whatever is handed in', () => {
    const dir = workDir();
    const sounds = [{ ...soundOf('X01', 'A', tone(dir, 'a', { seconds: 1, peak: 0.25 })), take: 'X01.1' }, { ...soundOf('X02', 'B', burst(dir, 'b', { seconds: 1, peak: 0.5, floorPeak: 0.05 })), take: 'X02.1' }];
    const listening = make(sounds, { kind: 'listening', name: 'listening.mp4' });
    expect(listening.record.match).toBeUndefined();
    for (const c of cardsOf(listening)) { expect(c.turnDownDb).toBeUndefined(); expect(c.peakAfterDb).toBeCloseTo(LEVELS.aimDb, 6); }
  });
});

describe('the tool as it is started, by node and its path, on a made-up private repo', () => {
  // A config of the test's own, written beside nothing: the tool reads the repo's config, so the made-up repo bears
  // the names the repo's ledger has, as tones of unlike level, and the names are printed by no test here.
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
  /** The clips of the two tests as tones: of each sound the first model's clip steady, the second's a burst, the speech model's a fainter burst. */
  function madeUp(dir) {
    const source = join(dir, config.elevenlabs.sourceRepo.folders.source);
    mkdirSync(join(source, 'model-test'), { recursive: true });
    mkdirSync(join(source, 'bracket-test'), { recursive: true });
    const [first, second] = config.elevenlabs.modelTest.models;
    for (const { cue } of config.elevenlabs.modelTest.sounds) {
      tone(source, clipName('model', cue, first), { seconds: 1, peak: 0.3 });
      burst(source, clipName('model', cue, second), { seconds: 1, peak: 0.6, floorPeak: 0.6 / 10 ** (12 / 20) });
    }
    for (const cue of config.elevenlabs.bracketTest.sounds) burst(source, clipName('bracket', cue, config.elevenlabs.bracketTest.model), { seconds: 1, peak: 0.4, floorPeak: 0.4 / 10 ** (20 / 20), hz: 440 });
    return dir;
  }

  it('always matches the model test and the bracket test by the config\'s numbers, and writes the match into the record', () => {
    const privateDir = madeUp(workDir());
    const numbers = matchNumbersOf(config);
    for (const [flag, file] of [['--model-test', 'Swamp Temple Expedition - Sound Model Test 02 - 1280x720.mp4'], ['--bracket-test', 'Swamp Temple Expedition - Sound Bracket Test 02 - 1280x720.mp4']]) {
      const out = join(workDir(), 'out');
      const { got, entries } = run([flag, '--number', '02', '--private', privateDir, '--out', out, '--record', join(workDir(), 'model-test.md'), '--audio-kbps', String(KBPS)]);
      endedWell(got);
      expect(entries.filter((e) => e.kind === 'network')).toEqual([]);
      const record = JSON.parse(readFileSync(join(out, `${file}.record.json`), 'utf8'));
      expect(record.match).toMatchObject({ ...numbers, firstCard: 'the words of the match stand on it' });
      expect(record.match.sets.length).toBe(3);
      for (const set of record.match.sets) { expect(set.within).toBe(true); expect(set.apartAfterDb).toBeLessThanOrEqual(numbers.withinDb); }
      const cards = record.cards.filter((c) => !c.first);
      expect(cards.length).toBe(6);
      for (let i = 0; i < cards.length; i += 2) {
        const pair = [cards[i], cards[i + 1]];
        expect(pair[0].cue).toBe(pair[1].cue);
        expect(Math.min(...pair.map((c) => c.turnDownDb))).toBe(0);
        expect(Math.max(...pair.map((c) => c.turnDownDb))).toBeGreaterThan(3);
        expect(Math.abs(pair[0].levelAfterMatchDb - pair[1].levelAfterMatchDb)).toBeLessThanOrEqual(numbers.withinDb);
        for (const c of pair) { expect(typeof c.gainDb).toBe('number'); expect(c.playsAtGainDb).toBeCloseTo(c.gainDb - c.turnDownDb, 9); }
      }
      expect(record.cards[0].lines.join(' ')).toContain(MATCHED_WORDS);
      expect(record.proofOfTheFrames.faults).toEqual([]);
    }
  });
});

describe('the record of the pick, when the model test is made a second time', () => {
  const pick = ['A', 'B'].map((letter, i) => ({ cue: 'X01', letter, name: 'Tone X01', model: `tone-model-${i + 1}`, found: true, file: `sfx/source/model-test/X01.1.tone-model-${i + 1}.wav`, bytes: 10 + i, sha256: String(i).repeat(64), ledgerRow: 2 + i, seconds: 1 }));
  const ask = { project: 'Swamp Temple Expedition', seed: 7, seedPath: 'elevenlabs.soundTest.modelTestSeed', models: ['tone-model-1', 'tone-model-2'], pick };
  const tableOf = (text) => text.split('\n').filter((l) => l.startsWith('| '));

  it('goes on naming the make before it by its bytes and its sum, holds the same pick, and still begins with the row that it is not to be read out', () => {
    const first = modelTestRecord({ ...ask, video: 'Model Test 01.mp4', videoBytes: 111, videoSha256: 'a'.repeat(64) });
    expect(earlierMakesOf(first, 'Model Test 01.mp4')).toEqual([]);
    const earlier = earlierMakesOf(first, 'Model Test 02.mp4');
    expect(earlier).toEqual([{ video: 'Model Test 01.mp4', bytes: 111, sha256: 'a'.repeat(64) }]);
    const second = modelTestRecord({ ...ask, video: 'Model Test 02.mp4', videoBytes: 222, videoSha256: 'b'.repeat(64), earlier });
    expect(second.split('\n')[0]).toBe(NOT_TO_BE_READ_OUT);
    expect(second).toContain('- The video: `Model Test 02.mp4`, 222 bytes, SHA-256 `' + 'b'.repeat(64) + '`');
    expect(second).toContain('- An earlier make of the same pick: `Model Test 01.mp4`, 111 bytes, SHA-256 `' + 'a'.repeat(64) + '`');
    expect(tableOf(second)).toEqual(tableOf(first));
    // A third make names both that came before, each once; the same make again names itself once.
    const third = modelTestRecord({ ...ask, video: 'Model Test 03.mp4', videoBytes: 333, videoSha256: 'c'.repeat(64), earlier: earlierMakesOf(second, 'Model Test 03.mp4') });
    expect(earlierMakesOf(third, 'Model Test 04.mp4').map((e) => e.video)).toEqual(['Model Test 03.mp4', 'Model Test 02.mp4', 'Model Test 01.mp4']);
    expect(earlierMakesOf(second, 'Model Test 02.mp4').map((e) => e.video)).toEqual(['Model Test 01.mp4']);
  });
});
