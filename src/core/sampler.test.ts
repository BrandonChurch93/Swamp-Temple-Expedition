import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { accumulateLinear, gatherSample, gatherShare, halton, keptFrames, samplesOf, shutterSeconds } from './sampler.ts';
import { readRawConfig } from './config-facts.ts';

describe('the sampler', () => {
  const raw = readRawConfig(resolve(__dirname, '..', '..')) as any;
  it("takes each tier's number of samples from the config", () => {
    expect(samplesOf(raw.tiers.rough.samples)).toHaveLength(raw.tiers.rough.samples);
    expect(samplesOf(raw.tiers.preview.samples)).toHaveLength(raw.tiers.preview.samples);
    expect(samplesOf(raw.tiers.film.samples)).toHaveLength(raw.tiers.film.samples);
  });
  it('rough is one sample at the middle of the pixel, the lens and the start of the shutter', () => {
    expect(samplesOf(1)).toEqual([{ index: 0, count: 1, pixel: [0, 0], lens: [0, 0], shutter: 0, dither: 0.5, weight: 1 }]);
  });
  it('is the same list every time', () => {
    expect(samplesOf(16)).toEqual(samplesOf(16));
  });
  it('spreads over pixel, lens and shutter, and the weights sum to 1', () => {
    for (const n of [4, 16]) {
      const s = samplesOf(n);
      expect(s.reduce((a, x) => a + x.weight, 0)).toBeCloseTo(1, 12);
      const slices = new Set(s.map((x) => Math.floor(x.shutter * n)));
      expect(slices.size).toBe(n);
      for (const x of s) {
        expect(Math.abs(x.pixel[0])).toBeLessThanOrEqual(0.5);
        expect(Math.abs(x.pixel[1])).toBeLessThanOrEqual(0.5);
        expect(Math.hypot(x.lens[0], x.lens[1])).toBeLessThanOrEqual(1);
        expect(x.shutter).toBeGreaterThanOrEqual(0);
        expect(x.shutter).toBeLessThan(1);
      }
      const meanX = s.reduce((a, x) => a + x.pixel[0], 0) / n;
      expect(Math.abs(meanX)).toBeLessThan(0.15);
    }
  });
  it('accumulates in linear light: the mean of the samples, not of their graded values', () => {
    const out = accumulateLinear([[0, 0, 0], [1, 1, 1], [1, 1, 1], [0, 0, 0]], [0.25, 0.25, 0.25, 0.25]);
    expect(out).toEqual([0.5, 0.5, 0.5]);
    // Graded first and then averaged would give another, darker value: this is why the grade comes once, after.
    const gradedMean = (0 ** (1 / 2.2) + 1 ** (1 / 2.2)) / 2;
    expect(0.5 ** (1 / 2.2)).toBeGreaterThan(gradedMean);
  });
  it('knows the Halton sequence and the open shutter', () => {
    expect(halton(1, 2)).toBe(0.5);
    expect(halton(2, 2)).toBe(0.25);
    expect(halton(3, 2)).toBe(0.75);
    expect(shutterSeconds(30, 180)).toBeCloseTo(1 / 60, 12);
  });
  it('gives a frame that gathers over time the places and the noise of a frame of that many samples, going round, and nothing of its lens or shutter', () => {
    const over = raw.tiers.film.samples;
    const whole = samplesOf(over);
    const turns = Array.from({ length: over }, (_, turn) => gatherSample(turn, over));
    turns.forEach((sample, turn) => {
      // Its place in the pixel and its own noise are the sample's of that place.
      expect(sample.pixel).toEqual(whole[turn].pixel);
      expect(sample.dither).toBe(whole[turn].dither);
      // It is the one sample of its frame in every frame: what a scene cuts by index and count is cut the same each time.
      expect([sample.index, sample.count]).toEqual([0, 1]);
      expect([sample.index, sample.count]).toEqual([samplesOf(1)[0].index, samplesOf(1)[0].count]);
      // One sample is the whole of its frame, with the lens shut to a point and the shutter not opened.
      expect(sample.weight).toBe(1);
      expect(sample.lens).toEqual([0, 0]);
      expect(sample.shutter).toBe(0);
    });
    // Over the frames the noise covers a march's step evenly, as the samples of one frame do: every slice once.
    expect(turns.map((sample) => Math.floor(sample.dither * over)).sort((a, b) => a - b)).toEqual(Array.from({ length: over }, (_, i) => i));
    // It goes round, and the list it reads is not handed out to be changed.
    expect(gatherSample(over, over)).toEqual(gatherSample(0, over));
    expect(gatherSample(over + 1, over)).toEqual(gatherSample(1, over));
    gatherSample(0, over).pixel[0] = 99;
    expect(gatherSample(0, over).pixel).toEqual(whole[0].pixel);
    for (const turn of [-1, 0.5, Number.NaN]) expect(() => gatherSample(turn, over), String(turn)).toThrow(/whole number/);
  });
  it('cuts a frame at rest as one of the round, every step once a round and high and low by turns, and a frame of moving eyes as before', () => {
    const { rough, preview, film } = raw.tiers;
    for (const over of [...new Set([preview.samples, film.samples])].filter((n) => n > rough.samples)) {
      const whole = samplesOf(over);
      const rest = Array.from({ length: over }, (_, turn) => gatherSample(turn, over, true));
      rest.forEach((sample, turn) => {
        // Its place and its noise, its weight, lens and shutter are what they are as the eyes move.
        expect({ ...sample, index: 0, count: 1 }, `turn ${turn} of ${over}`).toEqual(gatherSample(turn, over));
        // It is cut as one of the round's samples, at the step of its own noise.
        expect(sample.count).toBe(over);
        expect(sample.index).toBe(Math.floor(whole[turn].dither * over));
      });
      // A round is cut at every step once, as one frame of that many samples is: its plain mean covers what that frame covers.
      expect(rest.map((sample) => sample.index).sort((a, b) => a - b), `steps of ${over}`).toEqual(whole.map((sample) => sample.index));
      // The steps do not climb one by one with the turns: any two frames in a row are cut at least a quarter of
      // the round apart, so what is gathered before the round is whole does not swell and thin with the round.
      for (let turn = 0; turn < over; turn++) {
        const [a, b] = [rest[turn].index, rest[(turn + 1) % over].index];
        expect(Math.abs(a - b) >= over / 4, `turns ${turn} and ${turn + 1} of ${over}: steps ${a} and ${b}`).toBe(true);
      }
      // It goes round, and not at rest is the same as unsaid.
      expect(gatherSample(over + 1, over, true)).toEqual(gatherSample(1, over, true));
      expect(gatherSample(1, over, false)).toEqual(gatherSample(1, over));
    }
    // A round of one frame is cut as a frame of one sample is, at rest or not.
    expect(gatherSample(0, 1, true)).toEqual(gatherSample(0, 1));
  });
  it('lays a new frame into what was gathered at the share of a mean over that many frames', () => {
    const over = raw.tiers.film.samples;
    const share = gatherShare(over);
    expect(share).toBe(2 / (over + 1));
    expect(gatherShare(1)).toBe(1);
    // As even as the plain mean of that many frames: of frames of noise with a spread of one, both leave one part in `over`.
    // (A running mean at a share s leaves s / (2 - s) of the spread's square; a plain mean of n frames leaves 1 / n.)
    expect(share / (2 - share)).toBeCloseTo(1 / over, 12);
    // What a frame put in is all but gone after a few times that many frames: nothing is held for long.
    expect((1 - share) ** (4 * over)).toBeLessThan(0.001);
    for (const over of [0, -2, 1.5, Number.NaN]) expect(() => gatherShare(over), String(over)).toThrow(/whole number/);
  });

  it('keeps as many whole frames at rest as lie within the megabytes it is given: the whole round, else its half, down to the least', () => {
    const over = raw.tiers.film.samples;
    const least = raw.tiers.preview.samples;
    const mostMb = raw.engine.windowKeptFramesMostMb;
    // A frame is four half floats a pixel. A picture so small that `over` of them lie within the bound keeps them all.
    const bytes = (width: number, height: number, frames: number): number => width * height * 8 * frames;
    expect(bytes(64, 36, over)).toBeLessThanOrEqual(mostMb * 1024 * 1024);
    expect(keptFrames(64, 36, over, least, mostMb)).toBe(over);
    // Exactly at the bound the round is kept; one megabyte less and only its half is.
    const [width, height] = [1024, 1024];
    const exact = bytes(width, height, over) / (1024 * 1024);
    expect(keptFrames(width, height, over, least, exact)).toBe(over);
    if (over % 2 === 0 && over / 2 >= least) expect(keptFrames(width, height, over, least, exact - 1)).toBe(over / 2);
    // Whatever is kept lies within the bound and is the round halved a whole number of times, never under the least.
    for (const [w, h] of [[320, 180], [1280, 720], [1920, 1080], [2560, 1440], [3840, 2160], [7680, 4320]]) {
      const kept = keptFrames(w, h, over, least, mostMb);
      if (kept === 0) {
        expect(bytes(w, h, least), `${w}x${h}`).toBeGreaterThan(mostMb * 1024 * 1024);
        continue;
      }
      expect(bytes(w, h, kept), `${w}x${h}`).toBeLessThanOrEqual(mostMb * 1024 * 1024);
      expect(kept).toBeGreaterThanOrEqual(least);
      expect(Number.isInteger(Math.log2(over / kept)), `${w}x${h}: ${kept} of ${over}`).toBe(true);
      if (kept < over) expect(bytes(w, h, 2 * kept), `${w}x${h}`).toBeGreaterThan(mostMb * 1024 * 1024);
    }
    // No megabytes, no frames; a round that halves to no whole number stops there.
    expect(keptFrames(64, 36, over, least, 0)).toBe(0);
    expect(keptFrames(1024, 1024, 6, 1, bytes(1024, 1024, 2) / (1024 * 1024))).toBe(0);
    expect(keptFrames(1024, 1024, 6, 1, bytes(1024, 1024, 3) / (1024 * 1024))).toBe(3);
    for (const bad of [0, -1, 1.5, Number.NaN]) {
      expect(() => keptFrames(bad, 36, over, least, mostMb), String(bad)).toThrow(/whole numbers/);
      expect(() => keptFrames(64, 36, bad, least, mostMb), String(bad)).toThrow(/whole numbers/);
      expect(() => keptFrames(64, 36, over, bad, mostMb), String(bad)).toThrow(/whole numbers/);
    }
    for (const bad of [-1, Number.NaN]) expect(() => keptFrames(64, 36, over, least, bad), String(bad)).toThrow(/megabytes/);
  });

  it('the megabytes are the engine\'s own key, with its note: a whole round lies within them at the preview\'s size, and the least round at the largest window the config allows', () => {
    const over = raw.tiers.film.samples;
    const least = raw.tiers.preview.samples;
    const mostMb = raw.engine.windowKeptFramesMostMb;
    expect(Number.isInteger(mostMb)).toBe(true);
    expect(mostMb).toBeGreaterThan(0);
    expect(typeof raw.engine.windowKeptFramesMostMbNote).toBe('string');
    expect(raw.engine.windowKeptFramesMostMbNote.length).toBeGreaterThan(0);
    // At the size of the preview the page at rest shows the plain mean of a whole round, as a film frame is made.
    expect(keptFrames(raw.formats.preview.width, raw.formats.preview.height, over, least, mostMb)).toBe(over);
    // The largest drawing buffer of a window (formats.window.maxPixels) still keeps frames: no window falls back to a frame alone.
    const row = raw.formats.preview.width;
    const rows = Math.floor(raw.formats.window.maxPixels / row);
    expect(row * rows).toBeLessThanOrEqual(raw.formats.window.maxPixels);
    expect(keptFrames(row, rows, over, least, mostMb)).toBeGreaterThanOrEqual(least);
    // One megabyte under the least round at that window and nothing is kept: the key is what bounds it.
    const leastMb = Math.ceil((row * rows * 8 * least) / (1024 * 1024));
    expect(mostMb).toBeGreaterThanOrEqual(leastMb);
    expect(keptFrames(row, rows, over, least, leastMb - 1)).toBe(0);
  });
});
