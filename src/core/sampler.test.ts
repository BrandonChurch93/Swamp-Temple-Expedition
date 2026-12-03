import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { accumulateLinear, halton, samplesOf, shutterSeconds } from './sampler.ts';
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
});
