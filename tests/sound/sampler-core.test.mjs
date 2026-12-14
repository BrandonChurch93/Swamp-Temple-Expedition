// The lists behind a sampler and the listening file (pipeline/sound/lib/sampler-core.mjs), with no program started
// and no file written: the face's measures, the breaking of lines, the cards, the times, the gains, the samples, and
// the proof on a frame. Every number is handed in by the test. A frame here is a list of bytes made by sums in
// memory; none is written as a picture and none is opened. Each check of the proof is shown to fail on a broken copy.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { rootPath } from '../../tools/lib/config.mjs';
import { config, cues } from './helpers.mjs';
import {
  checksLine, FILE_NOT_FOUND, filterOf, firstCardBlocks, floatWavBytes, frameFacts, layoutCard, loudnessOf, peakOfSound, PLACEHOLDER, planOf, proofFrames,
  readFace, samplesOf, soundCardBlocks, takeGain, textFilesOf, timeListOf, wholeGain, widthOf, withGain, wrapText,
} from '../../pipeline/sound/lib/sampler-core.mjs';
import { FACE_FILE, SHAPE, shapeFor, statedOf } from '../../pipeline/sound/lib/sampler.mjs';

const face = readFace(readFileSync(rootPath(FACE_FILE)));
const LAYOUT = { width: 1000, height: 600, marginPx: 50, slackPx: 10, gapPx: 12, styles: { title: { sizePx: 36, pitchPx: 56 }, body: { sizePx: 24, pitchPx: 38 }, small: { sizePx: 20, pitchPx: 32 } } };
const TIMING = { fps: 25, sampleRate: 8000, firstCardSeconds: 2, leadSeconds: 0.5, tailSeconds: 0.25, minCardSeconds: 1.5 };
const sound = (over = {}) => ({ cue: 'T01', take: 'T01.1', takeNumber: 1, name: 'A tone', description: 'A plain tone made by sums.', found: true, frames: 8000, seconds: 1, checks: { passed: true, failed: [] }, placed: PLACEHOLDER, ...over });
const textOfCard = (blocks) => layoutCard(blocks, LAYOUT, face).map((l) => l.text).join('\n');

describe('the face and the breaking of lines', () => {
  it('reads the measures of the project\'s face from the installed file, and a letter it lacks is refused', () => {
    expect(face.unitsPerEm).toBeGreaterThan(0);
    expect(face.ascender).toBeGreaterThan(0);
    expect(face.descender).toBeLessThan(0);
    expect(widthOf('', 30, face)).toBe(0);
    expect(widthOf('ab', 60, face)).toBeCloseTo(2 * widthOf('ab', 30, face), 9);
    expect(widthOf('W', 30, face)).toBeGreaterThan(widthOf('i', 30, face));
    expect(() => widthOf('a\u4e2db', 30, face)).toThrow(/has no letter/);
    expect(() => readFace(Buffer.from('wOF2aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', 'latin1'))).toThrow(/WOFF2/);
  });

  it('measures a line as it is drawn: a pair the face draws together is narrower than its two letters, and letters the face joins are one shape', () => {
    const alone = (text) => [...text].reduce((sum, ch) => sum + widthOf(ch, 30, face), 0);
    // Pairs drawn together (the face's own kerning): narrower than the letters alone, by more than a pixel at this size.
    expect(widthOf('AV', 30, face)).toBeLessThan(alone('AV') - 1);
    expect(widthOf('To', 30, face)).toBeLessThan(alone('To') - 1);
    expect(widthOf('AVAVAVAV', 30, face)).toBeLessThan(alone('AVAVAVAV') - 7);
    // Letters joined into one shape: narrower than the two alone.
    expect(widthOf('Th', 30, face)).toBeLessThan(alone('Th') - 1);
    expect(widthOf('fi', 30, face)).toBeLessThan(alone('fi'));
    // A face of plain measures (a test's own, with no table of pairs) is the sum of its letters.
    const plain = { unitsPerEm: 1000, advanceOf: (code) => (code === 0x41 ? 700 : 500) };
    expect(widthOf('AVA', 10, plain)).toBeCloseTo(19, 9);
    // The measures of this test, MEASURED against ffmpeg's drawing on Dec 14, 2026 (the ink of the line, by code, at
    // 28 px): the first of these lines 802 px drawn, the second 1156 px drawn.
    expect(widthOf('A dull blow and the world drops away. The log and the spider.', 28, face)).toBeGreaterThan(802);
    expect(widthOf('A dull blow and the world drops away. The log and the spider.', 28, face)).toBeLessThan(802 + 7);
    expect(Math.abs(widthOf('Each card shows the number of the sound, its cue, its name and its description. You may', 28, face) - 1156)).toBeLessThan(7);
  });

  it('has every letter of every name and description of the sound list', () => {
    for (const c of cues.cues) expect(widthOf(`${c.id} ${c.name} ${c.description}`, 28, face), c.id).toBeGreaterThan(0);
  });

  it('breaks a text at spaces into lines no wider than the line, loses no word, and refuses a word wider than a line', () => {
    const text = cues.cues.map((c) => c.description).sort((a, b) => b.length - a.length)[0];
    for (const maxPx of [300, 640, 1100]) {
      const lines = wrapText(text, maxPx, 28, face);
      for (const line of lines) expect(widthOf(line, 28, face)).toBeLessThanOrEqual(maxPx);
      expect(lines.join(' ')).toBe(text.split(/\s+/).filter(Boolean).join(' '));
      // No line could have taken the first word of the next.
      for (let i = 0; i + 1 < lines.length; i += 1) expect(widthOf(`${lines[i]} ${lines[i + 1].split(' ')[0]}`, 28, face)).toBeGreaterThan(maxPx);
    }
    expect(wrapText(text, 300, 28, face).length).toBeGreaterThan(wrapText(text, 1100, 28, face).length);
    expect(() => wrapText('a Wwwwwwwwwwwwwwwwwwwwwwwwwwwwww b', 100, 28, face)).toThrow(/wider than a line/);
  });
});

describe('the cards', () => {
  it('the first card says what the file is, how many sounds it holds, and that he may answer by number', () => {
    const listening = textOfCard(firstCardBlocks({ kind: 'listening', count: 60, project: 'Swamp Temple Expedition' })).replace(/\n/g, ' ');
    expect(listening).toContain('Swamp Temple Expedition');
    expect(listening).toContain('Sound test: listening file');
    expect(listening).toContain('the 60 sounds of the sound test');
    expect(listening).toContain('You may answer by number.');
    expect(listening).toContain('Every sound plays at one peak level for listening. The mix sets the levels in the world later.');
    const sampler = textOfCard(firstCardBlocks({ kind: 'sampler', count: 1, project: 'Swamp Temple Expedition', number: '03', group: 'Creatures' })).replace(/\n/g, ' ');
    expect(sampler).toContain('Sound sampler 03: Creatures');
    expect(sampler).toContain('holds 1 sound of the group Creatures');
    expect(sampler).toContain('You may answer by number.');
    expect(sampler).toContain('The whole video plays with one gain');
    expect(() => firstCardBlocks({ kind: 'film', count: 1, project: 'x' })).toThrow(/listening file or of a sampler/);
  });

  it('a sound\'s card holds its number of the whole, its cue and take, its name, its description, its length, its checks and the word placeholder', () => {
    const text = textOfCard(soundCardBlocks(sound({ seconds: 1.5 }), 7, 60));
    expect(text.split('\n').slice(0, 3)).toEqual(['Sound 7 of 60', 'Cue T01, take 1', 'A tone']);
    expect(text).toContain('A plain tone made by sums.');
    expect(text).toContain('Length: 1.50 seconds');
    // A cue the sound list gives no description: the card says so, on a line of its own, and leaves no line out.
    for (const none of ['', '   ', undefined]) expect(textOfCard(soundCardBlocks(sound({ description: none }), 7, 60)).split('\n')[3]).toBe('No description in the sound list.');
    expect(text).toContain('Machine checks: passed');
    expect(text).toContain(`In the world: ${PLACEHOLDER}`);
    // Which checks failed is said; a take that is not placed does not carry the word.
    const failed = textOfCard(soundCardBlocks(sound({ checks: { passed: false, failed: ['loop ends loudness', 'length'] }, placed: 'not placed' }), 1, 2));
    expect(failed).toContain('Machine checks: failed (loop ends loudness, length)');
    expect(failed).not.toContain(PLACEHOLDER);
    expect(failed).toContain('In the world: not placed');
    expect(checksLine(null)).toBe('Machine checks: not known');
    expect(checksLine({ passed: true, failed: [], note: 'A note.' })).toBe('Machine checks: passed. A note.');
    // A sound whose file is not there keeps its card, with the words, and no length.
    const missing = textOfCard(soundCardBlocks(sound({ found: false }), 1, 2));
    expect(missing).toContain(FILE_NOT_FOUND);
    expect(missing).not.toContain('Length:');
    expect(textOfCard(soundCardBlocks(sound({ found: false, notFoundWhy: 'its sum is not the sum of the allow list' }), 1, 2))).toContain('file not found: its sum is not the sum of the allow list');
  });

  it('every line stands between the margins, no line meets the next, and a card that does not fit is refused, never cut', () => {
    const lines = layoutCard(soundCardBlocks(sound({ description: cues.cues.map((c) => c.description).sort((a, b) => b.length - a.length)[0] }), 1, 1), LAYOUT, face);
    for (const [i, line] of lines.entries()) {
      expect(line.x).toBe(LAYOUT.marginPx);
      expect(line.x + line.widthPx).toBeLessThanOrEqual(LAYOUT.width - LAYOUT.marginPx - LAYOUT.slackPx);
      expect(line.y).toBeGreaterThanOrEqual(LAYOUT.marginPx);
      expect(line.y + line.heightPx).toBeLessThanOrEqual(LAYOUT.height - LAYOUT.marginPx);
      if (i > 0) expect(line.y).toBeGreaterThanOrEqual(lines[i - 1].y + lines[i - 1].heightPx);
    }
    expect(() => layoutCard(soundCardBlocks(sound({ description: 'word '.repeat(400) }), 1, 1), LAYOUT, face)).toThrow(/does not fit/);
    expect(() => layoutCard(soundCardBlocks(sound(), 1, 1), { ...LAYOUT, styles: { ...LAYOUT.styles, body: { sizePx: 24, pitchPx: 20 } } }, face)).toThrow(/would meet/);
    expect(() => layoutCard(soundCardBlocks(sound(), 1, 1), { ...LAYOUT, marginPx: undefined }, face)).toThrow(/`marginPx` is not handed in/);
  });

  it('every cue of the sound list fits a card of the tool\'s own shape, with the longest lines a card can carry', () => {
    const { layout } = shapeFor({ width: config.formats.preview.width, height: config.formats.preview.height, fps: config.formats.preview.fps, sampleRate: 48000 }, SHAPE);
    expect(layout.marginPx).toBeGreaterThanOrEqual(config.formats.preview.width / 20);
    const packs = JSON.parse(readFileSync(rootPath('audio/packs.json'), 'utf8'));
    const worst = { passed: false, failed: ['length', 'not silent', 'turn-up', 'loop ends loudness', 'loop join'], note: statedOf(packs.silent[0].take, { note: 'checks: all passed' }, packs).checks.note };
    let most = 0;
    for (const c of cues.cues) {
      for (const s of [sound({ cue: c.id, take: `${c.id}.1`, name: c.name, description: c.description, seconds: 15, checks: worst, placed: 'not placed' }), sound({ cue: c.id, name: c.name, description: c.description, found: false, notFoundWhy: 'its sum is not the sum of the allow list; its sum is not the sum its record holds', checks: worst })]) {
        const lines = layoutCard(soundCardBlocks(s, 110, 110), layout, face);
        most = Math.max(most, lines[lines.length - 1].y + lines[lines.length - 1].heightPx);
      }
    }
    expect(most).toBeLessThanOrEqual(config.formats.preview.height - layout.marginPx);
  });
});

describe('the times of the cards', () => {
  const sounds = [sound({ frames: 8000 }), sound({ cue: 'T02', take: 'T02.1', frames: 1234 }), sound({ cue: 'T03', take: 'T03.1', found: false, frames: 0 })];
  const plan = planOf({ kind: 'listening', sounds, project: 'P' }, LAYOUT, TIMING, face);

  it('each card is a whole number of frames, one after the other, and each sound begins after its pause', () => {
    expect(plan.cards.map((c) => c.n)).toEqual([0, 1, 2, 3]);
    expect(plan.cards.map((c) => c.frames)).toEqual([50, Math.ceil(1.75 * 25), Math.round(1.5 * 25), Math.round(1.5 * 25)]);
    let at = 0;
    for (const card of plan.cards) { expect(card.startFrame).toBe(at); at += card.frames; }
    expect(plan.frames).toBe(at);
    expect(plan.samples).toBe(at * 320);
    expect(plan.seconds).toBe(at / 25);
    for (const card of plan.cards.slice(1)) {
      expect(card.soundStartSample).toBe(card.startFrame * 320 + 4000);
      expect(card.soundStartSample + card.soundSamples).toBeLessThanOrEqual((card.startFrame + card.frames) * 320 - 0.25 * 8000 + 320);
    }
    expect(plan.cards[2].soundSamples).toBe(1234);
    expect(plan.cards[3].soundSamples).toBe(0);
    expect(plan.cards[3].found).toBe(false);
  });

  it('holds no number of its own: every time moves with the numbers handed in, and a missing one is refused', () => {
    const slow = planOf({ kind: 'listening', sounds, project: 'P' }, LAYOUT, { ...TIMING, firstCardSeconds: 4, leadSeconds: 1, minCardSeconds: 3 }, face);
    expect(slow.cards[0].frames).toBe(100);
    expect(slow.cards[1].soundStartSample).toBe(100 * 320 + 8000);
    expect(slow.cards[3].frames).toBe(75);
    for (const key of Object.keys(TIMING)) expect(() => planOf({ kind: 'listening', sounds, project: 'P' }, LAYOUT, { ...TIMING, [key]: undefined }, face)).toThrow(new RegExp(`\`${key}\` is not handed in`));
    expect(() => planOf({ kind: 'listening', sounds, project: 'P' }, LAYOUT, { ...TIMING, fps: 30, sampleRate: 8000 }, face)).toThrow(/no whole number of samples/);
  });

  it('the filter draws each line of each card for the frames of that card and for no other, from a text file of its own', () => {
    const files = textFilesOf(plan);
    const filter = filterOf(plan, { ground: [16, 20, 24], ink: [232, 228, 218] }, { fontFile: '/a/face.woff', textDir: '/tmp/x' });
    expect(files.length).toBe(plan.cards.reduce((n, c) => n + c.lines.length, 0));
    expect(new Set(files.map((f) => f.name)).size).toBe(files.length);
    expect(filter.startsWith('color=c=0x101418:s=1000x600:r=25:d=')).toBe(true);
    expect([...filter.matchAll(/drawtext=/g)].length).toBe(files.length);
    for (const card of plan.cards) expect([...filter.matchAll(new RegExp(`between\\(n\\\\,${card.startFrame}\\\\,${card.startFrame + card.frames - 1}\\)`, 'g'))].length).toBe(card.lines.length);
    // Nothing is drawn but text on the ground: no box, no line, no grid, no picture laid over.
    expect(filter).not.toMatch(/drawbox|drawgrid|overlay|movie=|geq|lut/);
    expect(filter).toContain('expansion=none');
    expect(filter).toContain('fontcolor=0xE8E4DA');
  });

  it('the frames that are proved are the first, the middle and the last of each card', () => {
    const frames = proofFrames(plan);
    expect(frames.length).toBe(12);
    expect(frames.slice(0, 3)).toEqual([{ frame: 0, n: 0 }, { frame: 25, n: 0 }, { frame: 49, n: 0 }]);
    expect(frames[frames.length - 1]).toEqual({ frame: plan.frames - 1, n: 3 });
  });

  it('the time list gives a row a card, with the gain of each take', () => {
    const list = timeListOf(plan, [{ peakDb: -6, gainDb: 3, peakAfterDb: -3, note: '' }, { peakDb: -30, gainDb: 20, peakAfterDb: -10, note: 'held' }, { peakDb: null, gainDb: null, peakAfterDb: null, note: 'file not found' }]);
    const rows = list.trim().split('\n');
    expect(rows.length).toBe(5);
    expect(rows[2]).toBe('1 | T01.1 | 00:02.00 | 00:02.50 | 1.00 | -6.00 | 3.00 | -3.00 | ');
    expect(rows[3]).toContain('| -30.00 | 20.00 | -10.00 | held');
    expect(rows[4]).toBe('3 | T03.1 | 00:05.28 |  |  |  |  |  | file not found');
  });
});

describe('the levels and the samples', () => {
  it('a take\'s one gain puts its peak at the number handed in, and never turns up by more than the bound', () => {
    expect(takeGain(-9, { aimDb: -3, maxTurnUpDb: 20 })).toEqual({ gainDb: 6, askedDb: 6, held: false, peakDb: -9, peakAfterDb: -3 });
    expect(takeGain(-1, { aimDb: -3, maxTurnUpDb: 20 }).gainDb).toBe(-2);
    expect(takeGain(-29, { aimDb: -3, maxTurnUpDb: 20 })).toEqual({ gainDb: 20, askedDb: 26, held: true, peakDb: -29, peakAfterDb: -9 });
    expect(takeGain(-29, { aimDb: -3, maxTurnUpDb: 30 }).gainDb).toBe(26);
    expect(takeGain(-9, { aimDb: -6, maxTurnUpDb: 20 }).gainDb).toBe(3);
    expect(() => takeGain(-9, { aimDb: -3 })).toThrow(/`maxTurnUpDb` is not handed in/);
    expect(() => takeGain(Number.NEGATIVE_INFINITY, { aimDb: -3, maxTurnUpDb: 20 })).toThrow(/`peakDb` is not handed in/);
  });

  it('a whole file\'s one gain brings it to the loudness handed in, and where the peak would pass its bound the peak bound wins', () => {
    const reached = wholeGain({ loudnessLufs: -30, truePeakDb: -20 }, { programLufs: -18, truePeakMaxDb: -1 });
    expect(reached).toMatchObject({ gainDb: 12, peakBoundWon: false, loudnessPlannedLufs: -18, truePeakPlannedDb: -8 });
    const bound = wholeGain({ loudnessLufs: -30, truePeakDb: -5 }, { programLufs: -18, truePeakMaxDb: -1 });
    expect(bound).toMatchObject({ gainDb: 4, peakBoundWon: true, loudnessPlannedLufs: -26, truePeakPlannedDb: -1 });
    expect(wholeGain({ loudnessLufs: -10, truePeakDb: -0.5 }, { programLufs: -18, truePeakMaxDb: -1 }).gainDb).toBe(-8);
    expect(wholeGain({ loudnessLufs: -30, truePeakDb: -5 }, { programLufs: -23, truePeakMaxDb: -2 }).gainDb).toBe(3);
    expect(() => wholeGain({ loudnessLufs: -30, truePeakDb: -5 }, { programLufs: -18 })).toThrow(/`truePeakMaxDb` is not handed in/);
  });

  it('the samples of the file are silence and each sound once, at its place, times its one gain, and no source sample changes', () => {
    const sounds = [sound({ frames: 4 }), sound({ cue: 'T02', take: 'T02.1', frames: 3 }), sound({ cue: 'T03', take: 'T03.1', found: false, frames: 0 })];
    const plan = planOf({ kind: 'listening', sounds, project: 'P' }, LAYOUT, TIMING, face);
    const mono = { channels: [Float32Array.from([0.1, -0.2, 0.3, -0.4])] };
    const stereo = { channels: [Float32Array.from([0.5, 0.25, -0.125]), Float32Array.from([-0.5, 0, 0.0625])] };
    const was = [Array.from(mono.channels[0]), Array.from(stereo.channels[0]), Array.from(stereo.channels[1])];
    const out = samplesOf(plan, [mono, stereo, null], [20 * Math.log10(2), 20 * Math.log10(0.5), 0], 2);
    expect(out.length).toBe(plan.samples * 2);
    const a = plan.cards[1].soundStartSample;
    const b = plan.cards[2].soundStartSample;
    expect(Array.from(out.subarray(a * 2, a * 2 + 8)).map((v) => Math.round(v * 1e6) / 1e6)).toEqual([0.2, 0.2, -0.4, -0.4, 0.6, 0.6, -0.8, -0.8]);
    expect(Array.from(out.subarray(b * 2, b * 2 + 6)).map((v) => Math.round(v * 1e6) / 1e6)).toEqual([0.25, -0.25, 0.125, 0, -0.0625, 0.03125]);
    let other = 0;
    for (let i = 0; i < out.length; i += 1) if (out[i] !== 0) other += 1;
    expect(other).toBe(8 + 5);
    expect([Array.from(mono.channels[0]), Array.from(stereo.channels[0]), Array.from(stereo.channels[1])]).toEqual(was);
    expect(peakOfSound(stereo)).toBe(0.5);
    expect(Array.from(withGain(Float32Array.from([0.5, -0.25]), 20 * Math.log10(2)))).toEqual([1, -0.5]);
    expect(() => samplesOf(plan, [mono, { channels: [stereo.channels[0], stereo.channels[1], stereo.channels[0]] }, null], [0, 0, 0], 2)).toThrow(/3 channels in a file of 2/);
    expect(() => samplesOf(plan, [mono, mono, null], [0, 0, 0], 2)).toThrow(/its card holds 3/);
  });

  it('writes 32-bit float samples as a WAV file, and reads the loudness and the true peak from the measure\'s summary', () => {
    const bytes = floatWavBytes(Float32Array.from([0.5, -0.5, 0.25, -0.25]), { channels: 2, sampleRate: 48000 });
    expect(bytes.length).toBe(44 + 16);
    expect(bytes.subarray(0, 4).toString('ascii')).toBe('RIFF');
    expect(bytes.readUInt16LE(20)).toBe(3);
    expect(bytes.readUInt16LE(22)).toBe(2);
    expect(bytes.readUInt32LE(24)).toBe(48000);
    expect(bytes.readUInt16LE(34)).toBe(32);
    expect(bytes.readFloatLE(44)).toBe(0.5);
    expect(bytes.readFloatLE(56)).toBe(-0.25);
    const text = '[Parsed_ebur128_0 @ 0x1] t: 1 M: -20.0 S:-120.7 I: -99.0 LUFS\n[Parsed_ebur128_0 @ 0x1] Summary:\n\n  Integrated loudness:\n    I:         -18.3 LUFS\n    Threshold: -28.3 LUFS\n\n  Loudness range:\n    LRA:         0.0 LU\n\n  True peak:\n    Peak:       -1.2 dBFS\n';
    expect(loudnessOf(text)).toEqual({ loudnessLufs: -18.3, truePeakDb: -1.2 });
    expect(loudnessOf(text.replace('-18.3 LUFS', '-inf LUFS').replace('-1.2 dBFS', '-inf dBFS')).truePeakDb).toBe(Number.NEGATIVE_INFINITY);
    expect(() => loudnessOf('nothing')).toThrow(/no summary/);
    expect(deflateSync(Buffer.from('a')).length).toBeGreaterThan(0);
  });
});

describe('the proof on a frame, by its bytes', () => {
  const W = 400;
  const H = 240;
  const GROUND = [16, 20, 24];
  const INK = [232, 228, 218];
  const PROOF = { groundTolerance: 6, inkThreshold: 60, marginPx: 20, boxPadPx: 4, maxRunPx: 30, widthToleranceOfSize: 0.75 };
  const card = { lines: [{ text: 'one', sizePx: 20, x: 30, y: 30, widthPx: 200, heightPx: 30 }, { text: 'two', sizePx: 20, x: 30, y: 70, widthPx: 120, heightPx: 30 }] };
  // A frame made by sums: the ground, and in each line's box upright strokes two pixels wide, three apart: ink as letters lay it.
  function frame(change = () => undefined, lines = card.lines) {
    const rgb = Buffer.alloc(W * H * 3);
    for (let p = 0; p < W * H; p += 1) { rgb[p * 3] = GROUND[0]; rgb[p * 3 + 1] = GROUND[1]; rgb[p * 3 + 2] = GROUND[2]; }
    const put = (x, y, c = INK) => { rgb[(y * W + x) * 3] = c[0]; rgb[(y * W + x) * 3 + 1] = c[1]; rgb[(y * W + x) * 3 + 2] = c[2]; };
    for (const line of lines) for (let x = line.x + 2; x < line.x + line.widthPx - 2; x += 1) if ((x - line.x) % 5 < 2) for (let y = line.y + 6; y < line.y + 24; y += 1) put(x, y);
    change(put, rgb);
    return rgb;
  }
  const facts = (rgb, c = card, proof = PROOF) => frameFacts(rgb, c, { width: W, height: H, ground: GROUND }, proof);

  it('a card of text on one ground has no fault, and its numbers are those of the frame', () => {
    const got = facts(frame());
    expect(got.faults).toEqual([]);
    expect(got.linesPlanned).toBe(2);
    expect(got.linesWithInk).toBe(2);
    expect(got.groundFurthest).toBe(0);
    expect(got.inkBox).toEqual({ minX: 35, maxX: 226, minY: 36, maxY: 93 });
    expect(got.longestRunAlong).toBe(2);
    expect(got.longestRunDown).toBe(18);
    expect(got.corners).toEqual([GROUND, GROUND, GROUND, GROUND]);
  });

  it('a ground that is not one colour is a fault: a patch of another shade, a slope across the frame', () => {
    const patch = facts(frame((put) => { for (let y = 150; y < 170; y += 1) for (let x = 100; x < 140; x += 1) put(x, y, [30, 34, 38]); }));
    expect(patch.faults.join(' ')).toMatch(/800 pixels outside the lines of the card are not of the ground/);
    const slope = facts(frame((put, rgb) => { for (let p = 0; p < W * H; p += 1) rgb[p * 3] = Math.min(255, rgb[p * 3] + Math.floor((p % W) / 20)); }));
    expect(slope.faults.join(' ')).toMatch(/are not of the ground/);
    // Within the tolerance handed in it is one colour; a tighter tolerance sees it.
    const near = frame((put) => { for (let x = 0; x < W; x += 1) put(x, 200, [19, 23, 27]); });
    expect(facts(near).faults).toEqual([]);
    expect(facts(near, card, { ...PROOF, groundTolerance: 2 }).faults.length).toBe(1);
  });

  it('a straight line, a rule under a line of text and a grid are faults', () => {
    const across = facts(frame((put) => { for (let x = 30; x < 370; x += 1) put(x, 150); }));
    expect(across.faults.join(' | ')).toMatch(/not of the ground/);
    expect(across.faults.join(' | ')).toMatch(/straight run of ink 340 px long along a row/);
    const down = facts(frame((put) => { for (let y = 25; y < 215; y += 1) put(300, y); }));
    expect(down.faults.join(' | ')).toMatch(/straight run of ink 190 px long down a column/);
    // A rule inside a line's own box, where the ground is not asked for: the run finds it.
    const under = facts(frame((put) => { for (let x = 30; x < 230; x += 1) put(x, 58); }));
    expect(under.faults).toEqual(['a straight run of ink 200 px long along a row (the longest allowed: 30)']);
    const grid = facts(frame((put) => { for (let x = 40; x < 360; x += 40) for (let y = 120; y < 220; y += 1) put(x, y); for (let y = 120; y < 220; y += 25) for (let x = 40; x < 360; x += 1) put(x, y); }));
    expect(grid.faults.length).toBeGreaterThanOrEqual(3);
  });

  it('a letter inside the margin is a fault, on each of the four sides', () => {
    for (const [x, y] of [[10, 100], [W - 11, 100], [200, 10], [200, H - 11]]) {
      const got = facts(frame((put) => { put(x, y); put(x + 1, y); }));
      expect(got.faults.join(' | '), `${x},${y}`).toMatch(/2 pixels of ink stand inside the margin of 20 px/);
    }
    // A line that runs out of the frame at the right: its ink meets the margin, and it is wider than planned.
    const wide = [{ ...card.lines[0], widthPx: 380 }, card.lines[1]];
    const got = facts(frame(() => undefined, wide));
    expect(got.faults.join(' | ')).toMatch(/inside the margin/);
    expect(got.faults.join(' | ')).toMatch(/pixels outside the lines of the card are not of the ground/);
  });

  it('a card whose text is cut is a fault: a line with no ink, a line with letters missing, a line too many', () => {
    const none = facts(frame(() => undefined, [card.lines[0]]));
    expect(none.faults).toEqual(['line 2 ("two") has no ink']);
    expect(none.linesWithInk).toBe(1);
    const short = facts(frame(() => undefined, [{ ...card.lines[0], widthPx: 150 }, card.lines[1]]));
    expect(short.faults.length).toBe(1);
    expect(short.faults[0]).toMatch(/line 1 \("one"\): its ink is 142 px wide and the line is 200\.0 px/);
    const more = facts(frame(() => undefined, [...card.lines, { text: 'three', sizePx: 20, x: 30, y: 110, widthPx: 100, heightPx: 30 }]));
    expect(more.faults.join(' | ')).toMatch(/pixels outside the lines of the card are not of the ground/);
  });

  it('refuses a frame of another size and a proof with a number missing', () => {
    expect(() => facts(Buffer.alloc(10))).toThrow(/is not 400 by 240/);
    for (const key of Object.keys(PROOF)) expect(() => facts(frame(), card, { ...PROOF, [key]: undefined })).toThrow(new RegExp(`\`${key}\` is not handed in`));
  });
});

describe('the file of the lists itself', () => {
  it('reads no file, starts no program, opens no address, and reads no clock and no chance', () => {
    const text = readFileSync(rootPath('pipeline/sound/lib/sampler-core.mjs'), 'utf8');
    const code = text.split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n');
    expect([...code.matchAll(/from\s+'([^']+)'/g)].map((m) => m[1])).toEqual(['node:zlib']);
    expect(code).not.toMatch(/\bDate\b|Math\.random|performance\.|process\.|\bfetch\b|require\(|import\(/);
  });
});
