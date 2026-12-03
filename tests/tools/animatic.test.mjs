// Tests of the picture side of `npm run animatic`. They work on small made-up pictures in memory:
// no test here opens a picture of the repo, starts ffmpeg or waits on a clock.
import { describe, it, expect } from 'vitest';
import { createHash } from 'node:crypto';
import { boxOf, holdsStill, layWords, messageStrength, pngChunks, resample, shifted, shotFrame, shotWindow, soften, tapsOf, topBoxes, wordsInside } from '../../tools/lib/animatic-core.mjs';

const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
/** A made-up picture: every byte follows from its place. */
function picture(width, height, channels = 3) {
  const data = new Uint8Array(width * height * channels);
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) for (let c = 0; c < channels; c += 1) data[(y * width + x) * channels + c] = (x * 7 + y * 13 + c * 29) % 256;
  return { data, width, height, channels };
}
const preview = { width: 16, height: 9 };
const size = { width: 64, height: 36 };
const shot = (move, frames = 30, message) => ({ id: 't', picture: 'made-up', pictureSize: size, frames, move, ...(message ? { message } : {}) });

describe('bringing a window of a picture down to the preview', () => {
  it('gives the mean of the pixels each output pixel covers', () => {
    const src = { data: Uint8Array.from([0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150]), width: 4, height: 4, channels: 1 };
    expect(Array.from(resample(src, { x: 0, y: 0, w: 4, h: 4 }, { width: 2, height: 2 }))).toEqual([25, 45, 105, 125]);
    expect(Array.from(resample(src, { x: 0.5, y: 0, w: 2, h: 2 }, { width: 2, height: 2 }))).toEqual([5, 15, 45, 55]);
  });

  it('gives the picture\'s own pixels where the window is the preview\'s size', () => {
    const src = picture(40, 30);
    const out = resample(src, { x: 5, y: 4, w: 16, h: 9 }, preview);
    for (let y = 0; y < 9; y += 1) for (let x = 0; x < 16; x += 1) for (let c = 0; c < 3; c += 1) expect(out[(y * 16 + x) * 3 + c]).toBe(src.data[((y + 4) * 40 + x + 5) * 3 + c]);
  });

  it('never shows a picture larger than it is: a window smaller than the preview is refused', () => {
    const src = picture(40, 30);
    expect(() => resample(src, { x: 0, y: 0, w: 15, h: 9 }, preview)).toThrow(/larger than its own pixels/);
    expect(() => resample(src, { x: 0, y: 0, w: 16, h: 8.5 }, preview)).toThrow(/larger than its own pixels/);
    expect(() => tapsOf(0, 8, 16, 40)).toThrow(/larger than its own pixels/);
  });

  it('the parts of each span add up to one', () => {
    const t = tapsOf(3.3, 37.9, 16, 64);
    for (let i = 0; i < 16; i += 1) { let sum = 0; for (let k = 0; k < t.count[i]; k += 1) sum += t.weight[i * t.most + k]; expect(sum).toBeCloseTo(1, 5); }
  });
});

describe('a shot', () => {
  const push = { kind: 'push in', from: { x: 0.5, y: 0.5, w: 1 }, to: { x: 0.6, y: 0.5, w: 0.5 } };

  it('starts on the first window the list gives and ends on the last, in even steps', () => {
    const s = shot(push, 31);
    expect(shotWindow(s, preview, 0)).toEqual({ x: 0, y: 0, w: 64, h: 36 });
    const end = shotWindow(s, preview, 30);
    expect(end.w).toBeCloseTo(32, 9); expect(end.h).toBeCloseTo(18, 9); expect(end.x).toBeCloseTo(0.6 * 64 - 16, 9); expect(end.y).toBeCloseTo(9, 9);
    const mid = shotWindow(s, preview, 15);
    expect(mid.w).toBeCloseTo(48, 9);
    const steps = Array.from({ length: 30 }, (_, i) => shotWindow(s, preview, i + 1).w - shotWindow(s, preview, i).w);
    for (const d of steps) expect(d).toBeCloseTo(steps[0], 9);
  });

  it('shown whole holds still and is the whole picture', () => {
    const s = shot({ kind: 'whole' });
    expect(holdsStill(s)).toBe(true);
    expect(holdsStill(shot(push))).toBe(false);
    expect(shotWindow(s, preview, 0)).toEqual(shotWindow(s, preview, 29));
    const src = picture(64, 36);
    expect(sha(shotFrame(s, src, preview, 0, 15))).toBe(sha(resample(src, { x: 0, y: 0, w: 64, h: 36 }, preview)));
  });

  it('gives the same frames each time', () => {
    const src = picture(64, 36);
    const s = shot(push, 12);
    const run = () => { const h = createHash('sha256'); for (let i = 0; i < s.frames; i += 1) h.update(shotFrame(s, src, preview, i, 15)); return h.digest('hex'); };
    const first = run();
    expect(run()).toBe(first);
    expect(sha(shotFrame(s, src, preview, 0, 15))).not.toBe(sha(shotFrame(s, src, preview, 11, 15)));
  });

  it('does not change the picture it reads', () => {
    const src = picture(64, 36);
    const before = sha(src.data);
    shotFrame(shot(push, 5), src, preview, 3, 15);
    expect(sha(src.data)).toBe(before);
  });
});

describe('the floating words', () => {
  const message = { fromBeat: 1, toBeat: 5, fadeBeats: 1 };

  it('stand from the first frame of a shot they are in from its start, and are gone on the frame their thing is picked up', () => {
    const there = { fromBeat: 0, toBeat: 4, fadeBeats: 0.4 };
    const beat = 15;
    expect(messageStrength(there, 0, beat)).toBe(1);
    expect(messageStrength(there, 53, beat)).toBe(1);
    expect(messageStrength(there, 57, beat)).toBeCloseTo(0.5, 9);
    expect(messageStrength(there, 59, beat)).toBeGreaterThan(0);
    expect(messageStrength(there, 60, beat)).toBe(0);
  });

  it('come and go over fadeBeats, and are not there outside their beats', () => {
    const beat = 10;
    expect(messageStrength(message, 0, beat)).toBe(0);
    expect(messageStrength(message, 10, beat)).toBe(0);
    expect(messageStrength(message, 15, beat)).toBeCloseTo(0.5, 9);
    expect(messageStrength(message, 20, beat)).toBe(1);
    expect(messageStrength(message, 40, beat)).toBe(1);
    expect(messageStrength(message, 45, beat)).toBeCloseTo(0.5, 9);
    expect(messageStrength(message, 50, beat)).toBe(0);
    expect(messageStrength(message, 51, beat)).toBe(0);
  });

  it('touch only the pixels under the letters and their shadow', () => {
    const frame = Uint8Array.from({ length: 4 * 3 }, () => 100);
    const letters = Uint8Array.from([0, 255, 0, 0]);
    const shadow = Uint8Array.from([0, 0, 255, 0]);
    const look = { letters: [250, 240, 220], shadow: [10, 10, 10], shadowStrength: 1 };
    layWords(frame, letters, shadow, look, 1);
    expect(Array.from(frame)).toEqual([100, 100, 100, 250, 240, 220, 10, 10, 10, 100, 100, 100]);
    const half = Uint8Array.from({ length: 4 * 3 }, () => 100);
    layWords(half, letters, shadow, look, 0.5);
    expect(Array.from(half.subarray(3, 6))).toEqual([175, 170, 160]);
    const none = Uint8Array.from({ length: 4 * 3 }, () => 100);
    layWords(none, letters, shadow, look, 0);
    expect(Array.from(none)).toEqual(Array.from({ length: 12 }, () => 100));
  });

  it('a shot with no message has nothing laid over its picture, and a shot with one only while it is seen', () => {
    const src = picture(64, 36);
    const move = { kind: 'drift', from: { x: 0.4, y: 0.5, w: 0.6 }, to: { x: 0.6, y: 0.5, w: 0.6 } };
    const letters = new Uint8Array(64 * 36); for (let x = 20; x < 40; x += 1) letters[18 * 64 + x] = 255;
    const words = { letters, shadow: shifted(soften(letters, 64, 36, 1), 64, 36, 0, 1), look: { letters: [255, 243, 222], shadow: [14, 10, 6], shadowStrength: 0.8 } };
    const plain = shot(move, 60);
    const worded = shot(move, 60, message);
    expect(sha(shotFrame(plain, src, preview, 30, 10, words))).toBe(sha(shotFrame(plain, src, preview, 30, 10, null)));
    expect(sha(shotFrame(worded, src, preview, 5, 10, words))).toBe(sha(shotFrame(plain, src, preview, 5, 10, null)));
    expect(sha(shotFrame(worded, src, preview, 55, 10, words))).toBe(sha(shotFrame(plain, src, preview, 55, 10, null)));
    expect(sha(shotFrame(worded, src, preview, 30, 10, words))).not.toBe(sha(shotFrame(plain, src, preview, 30, 10, null)));
  });

  it('must lie inside the window on every frame they are seen', () => {
    const move = { kind: 'drift', from: { x: 0.3, y: 0.5, w: 0.5 }, to: { x: 0.7, y: 0.5, w: 0.5 } };
    const s = shot(move, 60, { fromBeat: 0, toBeat: 6, fadeBeats: 1 });
    expect(wordsInside(s, preview, { x0: 30, y0: 16, x1: 34, y1: 20 }, 10)).toBe(true);
    expect(wordsInside(s, preview, { x0: 4, y0: 16, x1: 12, y1: 20 }, 10)).toBe(false);
  });

  it('the soft shadow is wider than the letters and no stronger', () => {
    const letters = new Uint8Array(21 * 21); letters[10 * 21 + 10] = 255;
    const soft = soften(letters, 21, 21, 2);
    expect(boxOf(letters, 21, 21)).toEqual({ x0: 10, y0: 10, x1: 10, y1: 10 });
    const box = boxOf(soft, 21, 21);
    expect(box.x1 - box.x0).toBeGreaterThan(0);
    expect(Math.max(...soft)).toBeLessThanOrEqual(255);
    expect(boxOf(new Uint8Array(9), 3, 3)).toBeNull();
    expect(Array.from(shifted(Uint8Array.from([1, 2, 3, 4]), 2, 2, 0, 1))).toEqual([0, 0, 1, 2]);
  });
});

describe('reading the files by their bytes', () => {
  const box = (type, bytes = 0) => { const b = Buffer.alloc(8 + bytes); b.writeUInt32BE(8 + bytes, 0); b.write(type, 4, 'latin1'); return b; };

  it('the boxes of an MP4, so that moov before mdat can be told', () => {
    expect(topBoxes(Buffer.concat([box('ftyp', 8), box('moov', 20), box('mdat', 40)])).map((b) => b.type)).toEqual(['ftyp', 'moov', 'mdat']);
    expect(topBoxes(Buffer.concat([box('ftyp', 8), box('mdat', 40), box('moov', 20)])).map((b) => b.type)).toEqual(['ftyp', 'mdat', 'moov']);
  });

  it('the chunks of a PNG, by name', () => {
    const chunk = (type, n) => { const b = Buffer.alloc(12 + n); b.writeUInt32BE(n, 0); b.write(type, 4, 'latin1'); return b; };
    expect(pngChunks(Buffer.concat([Buffer.alloc(8), chunk('IHDR', 13), chunk('caBX', 5), chunk('IDAT', 9), chunk('IEND', 0)]))).toEqual(['IHDR', 'caBX', 'IDAT', 'IEND']);
  });
});
