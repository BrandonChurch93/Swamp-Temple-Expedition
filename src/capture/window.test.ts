import { describe, expect, it } from 'vitest';
import { fittedSize, WINDOW_CAPS, windowBuffer } from './window.ts';

describe('the drawing buffer of a window', () => {
  it('is the window in CSS pixels times the device pixel ratio', () => {
    expect(windowBuffer(1356, 848, 1)).toEqual({ width: 1356, height: 848, ratio: 1, capped: 'none' });
    expect(windowBuffer(800, 600, 1.5)).toEqual({ width: 1200, height: 900, ratio: 1.5, capped: 'none' });
    expect(windowBuffer(390, 844, 2)).toEqual({ width: 780, height: 1688, ratio: 2, capped: 'none' });
  });

  it('holds the ratio at the cap', () => {
    const b = windowBuffer(390, 844, 3);
    expect(b).toEqual({ width: 780, height: 1688, ratio: WINDOW_CAPS.maxPixelRatio, capped: 'ratio' });
  });

  it('holds the pixel count at the cap and keeps the window\'s shape', () => {
    const b = windowBuffer(1920, 1080, 2);
    expect(b.capped).toBe('pixels');
    expect(b.width * b.height).toBeLessThanOrEqual(WINDOW_CAPS.maxPixels);
    expect([b.width, b.height]).toEqual([2560, 1440]);
    const wide = windowBuffer(5120, 1440, 1);
    expect(wide.width * wide.height).toBeLessThanOrEqual(WINDOW_CAPS.maxPixels);
    expect(Math.abs(wide.width / wide.height - 5120 / 1440)).toBeLessThan(0.01);
  });

  it('holds the longest side under the machine\'s largest texture', () => {
    const b = windowBuffer(3000, 400, 2, { ...WINDOW_CAPS, maxSide: 4096 });
    expect(b.capped).toBe('side');
    expect(b.width).toBeLessThanOrEqual(4096);
  });

  it('never gives a side under 16, and refuses a window of no size', () => {
    expect(windowBuffer(4, 300, 1).width).toBe(16);
    expect(() => windowBuffer(0, 300, 1)).toThrow();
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
