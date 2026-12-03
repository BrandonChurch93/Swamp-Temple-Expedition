// The measure of the sun's shafts (tests/world/shafts-core.mjs): where the sun stands in a picture, and which
// lines that leave that point are shafts.
import { describe, expect, it } from 'vitest';
// @ts-expect-error a plain module of the tools' kind, with no types of its own
import { lightByAngle, shaftsIn, sunPoint } from './shafts-core.mjs';

const numbers = { fromShare: 0.1, toShare: 0.8, stepDegrees: 0.5, least: 0.6, smoothDegrees: 1, withinDegrees: 3, rise: 0.04 };

describe('the measure of the shafts', () => {
  it('puts the sun in the middle of a picture whose camera looks at it, and above the middle where it stands higher', () => {
    const camera = { p: [0, 0, 0], lookAt: [0, 0, -10], heightDegrees: 40 };
    const mid = sunPoint(camera, [0, 0, -1], 200, 100);
    expect(mid.x).toBeCloseTo(100, 6);
    expect(mid.y).toBeCloseTo(50, 6);
    const up = sunPoint(camera, [0, Math.tan((20 * Math.PI) / 180), -1], 200, 100);
    expect(up.y).toBeCloseTo(0, 6);
    const right = sunPoint(camera, [0.1, 0, -1], 200, 100);
    expect(right.x).toBeGreaterThan(100);
    expect(sunPoint(camera, [0, 0, 1], 200, 100)).toBeNull();
  });

  it('counts the bands of light that point at the sun, says which way each runs and how bright it is beside the fog', () => {
    // A picture of even fog with three bands that leave the sun's point (the middle of the upper edge) at -30, 0 and 20 degrees.
    const width = 400; const height = 300;
    const data = Buffer.alloc(width * height * 4, 255);
    const sun = { x: 200, y: 0 };
    const bands = [-30, 0, 20];
    for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) {
      const degrees = (Math.atan2(-(x - sun.x), y - sun.y) * 180) / Math.PI;
      const lit = bands.some((b) => Math.abs(degrees - b) < 2);
      const v = lit ? 180 : 120;
      const p = (y * width + x) * 4; data[p] = v; data[p + 1] = v; data[p + 2] = v;
    }
    const row = lightByAngle({ width, height, data }, sun, numbers);
    const found = shaftsIn(row, numbers);
    expect(found).toHaveLength(3);
    found.forEach((s: { degrees: number; ratio: number }, i: number) => {
      expect(Math.abs(s.degrees - bands[i])).toBeLessThanOrEqual(1);
      expect(s.ratio).toBeGreaterThan(1.5);
    });
    // Even fog has no shaft.
    const even = Buffer.alloc(width * height * 4, 120);
    expect(shaftsIn(lightByAngle({ width, height, data: even }, sun, numbers), numbers)).toHaveLength(0);
  });
});
