// The camera of a look of one part (./view-camera.ts, lookCamera): plain numbers, no page.
import { describe, expect, it } from 'vitest';
import { lookCamera } from './view-camera.ts';

const away = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

describe('the camera of a look of one part', () => {
  const ball = { middle: [3, 1, -4] as [number, number, number], radiusM: 0.5 };
  const height = 40;

  it('is brought along its line to the part to where the part\'s ball just fills the picture\'s height, and looks at the part\'s middle', () => {
    const from: [number, number, number] = [0, 2, 6];
    const at = lookCamera(from, height, 16 / 9, ball);
    const fits = ball.radiusM / Math.sin((height * Math.PI) / 360);
    expect(at).toMatchObject({ moved: true, turned: true, lookAt: ball.middle });
    expect(at.fitsFromM).toBeCloseTo(fits, 12);
    expect(at.awayM).toBeCloseTo(fits, 12);
    expect(away(at.p, ball.middle)).toBeCloseTo(fits, 12);
    // On the line from where it stood to the part: the three distances add up.
    expect(away(from, at.p) + away(at.p, ball.middle)).toBeCloseTo(away(from, ball.middle), 12);
  });

  it('fills the narrower side of a tall picture: it stands farther off than for a wide one', () => {
    const from: [number, number, number] = [0, 2, 60];
    const wide = lookCamera(from, height, 16 / 9, ball);
    const tall = lookCamera(from, height, 9 / 16, ball);
    const halfWidth = Math.atan(Math.tan((height * Math.PI) / 360) * (9 / 16));
    expect(tall.fitsFromM).toBeCloseTo(ball.radiusM / Math.sin(halfWidth), 12);
    expect(tall.fitsFromM).toBeGreaterThan(wide.fitsFromM);
  });

  it('is turned and not moved where it already stands nearer than that, and is left as it is inside the part\'s ball', () => {
    const fits = ball.radiusM / Math.sin((height * Math.PI) / 360);
    const near: [number, number, number] = [ball.middle[0], ball.middle[1], ball.middle[2] + (ball.radiusM + fits) / 2];
    expect(lookCamera(near, height, 16 / 9, ball)).toMatchObject({ p: near, lookAt: ball.middle, moved: false, turned: true });
    const inside: [number, number, number] = [ball.middle[0], ball.middle[1], ball.middle[2] + ball.radiusM / 2];
    expect(lookCamera(inside, height, 16 / 9, ball)).toMatchObject({ p: inside, lookAt: null, moved: false, turned: false });
    expect(lookCamera(ball.middle, height, 16 / 9, ball)).toMatchObject({ lookAt: null, moved: false, turned: false });
  });
});
