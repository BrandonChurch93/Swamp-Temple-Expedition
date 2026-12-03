import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../core/config-facts.ts';
import { cutForPage, SMALLEST_SIDE } from '../core/page-config.ts';
import { fittedSize, windowBuffer } from './window.ts';

// The caps are the config's (formats.window), read as the page reads them: through the cut.
const caps = cutForPage(readRawConfig(resolve(__dirname, '..', '..'))).formats.window;

describe('the drawing buffer of a window', () => {
  it('takes its two caps from the config, and they are caps', () => {
    expect(Object.keys(caps).sort()).toEqual(['maxPixelRatio', 'maxPixels']);
    expect(caps.maxPixelRatio).toBeGreaterThanOrEqual(1);
    expect(Number.isInteger(caps.maxPixels)).toBe(true);
    expect(caps.maxPixels).toBeGreaterThanOrEqual(SMALLEST_SIDE * SMALLEST_SIDE);
  });

  it('is the window in CSS pixels times the device pixel ratio, where no cap holds it', () => {
    expect(windowBuffer(1356, 848, 1, caps)).toEqual({ width: 1356, height: 848, ratio: 1, capped: 'none' });
    // A small window at the highest ratio the caps let through.
    const r = caps.maxPixelRatio;
    expect(windowBuffer(390, 844, r, caps)).toEqual({ width: Math.round(390 * r), height: Math.round(844 * r), ratio: r, capped: 'none' });
    // Caps of its own: the sums do not rest on the config's numbers.
    expect(windowBuffer(800, 600, 1.5, { maxPixelRatio: 3, maxPixels: 4_000_000 })).toEqual({ width: 1200, height: 900, ratio: 1.5, capped: 'none' });
  });

  it('holds the ratio at the cap', () => {
    const r = caps.maxPixelRatio;
    expect(windowBuffer(390, 844, r + 1, caps)).toEqual({ width: Math.round(390 * r), height: Math.round(844 * r), ratio: r, capped: 'ratio' });
    expect(windowBuffer(400, 300, 3, { maxPixelRatio: 1.25, maxPixels: 1e9 })).toEqual({ width: 500, height: 375, ratio: 1.25, capped: 'ratio' });
  });

  it('holds the pixel count at the cap and keeps the window\'s shape', () => {
    // A window of twice the cap's pixels, 16:9 and very wide.
    for (const shape of [16 / 9, 32 / 9]) {
      const cssHeight = Math.ceil(Math.sqrt((2 * caps.maxPixels) / shape));
      const cssWidth = Math.ceil(cssHeight * shape);
      const b = windowBuffer(cssWidth, cssHeight, 1, caps);
      expect(b.capped).toBe('pixels');
      expect(b.width * b.height).toBeLessThanOrEqual(caps.maxPixels);
      expect(b.width * b.height).toBeGreaterThan(caps.maxPixels * 0.99);
      expect(Math.abs(b.width / b.height - cssWidth / cssHeight)).toBeLessThan(0.01);
      expect(b.ratio).toBeLessThan(1);
    }
    expect(windowBuffer(1920, 1080, 2, { maxPixelRatio: 2, maxPixels: 2560 * 1440 })).toEqual({ width: 2560, height: 1440, ratio: 2560 / 1920, capped: 'pixels' });
  });

  it('holds the longest side under the machine\'s largest texture', () => {
    const b = windowBuffer(3000, 400, 2, { maxPixelRatio: 2, maxPixels: 1e9, maxSide: 4096 });
    expect(b.capped).toBe('side');
    expect(b.width).toBeLessThanOrEqual(4096);
    expect(b.height).toBe(Math.floor((400 * 4096) / 3000));
  });

  it('never gives a side under the smallest picture, and refuses a window of no size', () => {
    expect(windowBuffer(4, 300, 1, caps).width).toBe(SMALLEST_SIDE);
    expect(() => windowBuffer(0, 300, 1, caps)).toThrow();
  });
});

describe('a picture of fixed size in a window', () => {
  it('is shown at its own pixels where the window is large enough', () => {
    expect(fittedSize(1280, 720, 1356, 848, 1)).toEqual({ width: 1280, height: 720, scale: 1 });
  });
  it('is reduced to fit, its shape kept, and never enlarged', () => {
    const small = fittedSize(1280, 720, 800, 600, 1);
    expect(small.width).toBeCloseTo(800);
    expect(small.height).toBeCloseTo(450);
    const large = fittedSize(320, 180, 1356, 848, 1);
    expect([large.width, large.height]).toEqual([320, 180]);
    const dense = fittedSize(1280, 720, 1356, 848, 2);
    expect([dense.width, dense.height]).toEqual([640, 360]);
  });
});
