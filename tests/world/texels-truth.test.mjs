// The truth tests of the `texels` view (the lead's ruling TX-1 of Dec 14, 2026, rule 10): small scenes of known
// sizes are drawn in the browser by the view's own pass (src/world/texels.ts, through tests/world/texels-page/),
// read by the one code module (src/world/texel-code.mjs), and held to numbers worked out here by hand, from the
// geometry alone: no line of the view's program is used to make them.
//
// The format is the config's own (formats.sceneStill with formats.captureFovDegrees). The scenes are drawn at
// HALF the format's size, to show that the number does not hang on the size a view is drawn at (rule 2).
import { execFileSync } from 'node:child_process';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { NO_PATTERN, TEXEL_MEASURED, TEXEL_NO_PATTERN, TEXEL_NO_SURFACE, TEXEL_STAND_IN, decode, focalPx, formatTimes } from '../../src/world/texel-code.mjs';

const config = readConfig();
const FORMAT = { widthPx: config.formats.sceneStill.width, heightPx: config.formats.sceneStill.height, fovWidthDegrees: config.formats.captureFovDegrees };
const DRAWN = { widthPx: FORMAT.widthPx / 2, heightPx: FORMAT.heightPx / 2, fovWidthDegrees: FORMAT.fovWidthDegrees };
/** The focal length of the format, in its pixels: the angle one pixel takes at the picture's middle is one over it. */
const F = focalPx(FORMAT.widthPx, FORMAT.fovWidthDegrees);
/** The rule's bound on a truth test: within 2 parts in 100. The code reads a number back as the lower end of its step, so never higher. */
const WITHIN = 0.02;

const DIST = rootPath('out', 'work', 'test-texels-truth', 'dist');
let server;
let launched;
let page;

beforeAll(async () => {
  execFileSync(process.execPath, [rootPath('node_modules', 'vite', 'bin', 'vite.js'), 'build', '--config', rootPath('tests', 'world', 'texels-page', 'vite.config.ts'), '--outDir', DIST, '--emptyOutDir', '--logLevel', 'error'], { cwd: rootPath(), stdio: ['ignore', 'inherit', 'inherit'] });
  server = await serveDist({ dir: DIST });
  launched = await launchBrowser();
  ({ page } = await openPage(launched.browser, { width: 640, height: 360 }));
  await page.goto(server.url, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.texelsTruth));
}, 240000);

afterAll(async () => {
  await launched?.browser.close().catch(() => undefined);
  await server?.close();
});

/**
 * Draws the walls and reads every pixel: `at(x, y)` is what the code says of the pixel in column x, row y from the
 * top, its number as the format's: the number written for the picture as drawn, times the drawn picture's focal
 * length over the format's (the one factor of src/world/texel-code.mjs, formatTimes).
 */
async function drawn(walls, size = DRAWN) {
  const got = await page.evaluate((scene) => window.texelsTruth.draw(scene), { ...size, walls });
  const rgb = Buffer.from(got.base64, 'base64');
  // The pass's own focal length is the picture's: half its width over the tangent of half its width of view.
  expect(got.drawn.focalPx / focalPx(size.widthPx, size.fovWidthDegrees)).toBeCloseTo(1, 5);
  const times = formatTimes(focalPx(size.widthPx, size.fovWidthDegrees), F);
  const at = (x, y) => {
    const i = (y * got.width + x) * 3;
    const read = decode(rgb[i], rgb[i + 1], rgb[i + 2]);
    return read.edge || read.cls !== TEXEL_MEASURED ? read : { ...read, number: read.number * times };
  };
  return { ...got, rgb, at };
}

/**
 * The hand number of a pixel of the FORMAT that shows a flat wall: the wall's plane is cut by the four rays through
 * the middles of the pixel's four sides; the two steps across the pixel (left to right, top to bottom) are the two
 * sides of what the pixel covers; the narrow width is its area over its longer side; that over one texture point.
 * `x`, `y`: the pixel of the format, in pixels from the picture's middle (right and down).
 */
function handNumber({ x, y, point, normal, pointM }) {
  const hit = (px, py) => {
    const ray = [px / F, -py / F, -1];
    const t = (normal[0] * point[0] + normal[1] * point[1] + normal[2] * point[2]) / (normal[0] * ray[0] + normal[1] * ray[1] + normal[2] * ray[2]);
    return ray.map((c) => c * t);
  };
  const side = (a, b) => [0, 1, 2].map((i) => b[i] - a[i]);
  const across = side(hit(x - 0.5, y), hit(x + 0.5, y));
  const down = side(hit(x, y - 0.5), hit(x, y + 0.5));
  const cross = [across[1] * down[2] - across[2] * down[1], across[2] * down[0] - across[0] * down[2], across[0] * down[1] - across[1] * down[0]];
  const area = Math.hypot(...cross);
  return area / Math.max(Math.hypot(...across), Math.hypot(...down)) / pointM;
}

/** The pixel of the drawn picture whose middle is `x`, `y` pixels of the FORMAT from the picture's middle. */
const drawnPixel = (x, y) => [Math.floor(DRAWN.widthPx / 2 + x / 2), Math.floor(DRAWN.heightPx / 2 + y / 2)];
/** The middle of a drawn pixel, in pixels of the format from the picture's middle. */
const formatPlace = (px, py) => [(px + 0.5 - DRAWN.widthPx / 2) * 2, (py + 0.5 - DRAWN.heightPx / 2) * 2];

const SHEET = { sheetPx: [1024, 1024], tileM: [1, 1] };
/** One texture point of SHEET on the wall: 1 m over 1024 points. */
const SHEET_POINT_M = 1 / 1024;

describe('the texels view, held to hand numbers (TX-1, rule 10)', () => {
  it('a flat wall with a sheet of 1024 points that tiles each 1 m, straight on from 2 m: at the picture\'s middle 2 m over the format\'s focal length, over one point', async () => {
    const got = await drawn([{ at: [0, 0, -2], yawDegrees: 0, sizeM: [12, 8], ...SHEET }]);
    const hand = (2 / F) / SHEET_POINT_M;
    // By hand: the format is 2720 wide with 70 degrees: its focal length is 1360 / tan(35 degrees) = 1942.3 pixels;
    // a pixel at 2 m is 2 / 1942.3 = 1.0297 mm wide; one point is 0.9766 mm: 1.0544 points across a pixel.
    expect(hand).toBeCloseTo(1.0544, 3);
    const read = got.at(...drawnPixel(0, 0));
    expect(read.cls).toBe(TEXEL_MEASURED);
    expect(read.number).toBeLessThanOrEqual(hand * (1 + 1e-6));
    expect(read.number).toBeGreaterThanOrEqual(hand * (1 - WITHIN));
    // A wall that faces the eye is covered by the same square everywhere: every pixel of it reads the same step.
    const steps = new Set();
    for (let y = 0; y < got.height; y += 7) for (let x = 0; x < got.width; x += 7) steps.add(got.at(x, y).bits);
    expect(steps.size).toBeLessThanOrEqual(2);
    console.log(`texels truth: wall with a sheet, straight on from 2 m: by hand ${hand.toFixed(4)}, read ${read.number.toFixed(4)}`);
  });

  it('the same wall from 4 m: twice the number', async () => {
    const near = (await drawn([{ at: [0, 0, -2], yawDegrees: 0, sizeM: [12, 8], ...SHEET }])).at(...drawnPixel(0, 0)).number;
    const got = await drawn([{ at: [0, 0, -4], yawDegrees: 0, sizeM: [24, 16], ...SHEET }]);
    const hand = (4 / F) / SHEET_POINT_M;
    const read = got.at(...drawnPixel(0, 0));
    expect(read.number).toBeLessThanOrEqual(hand * (1 + 1e-6));
    expect(read.number).toBeGreaterThanOrEqual(hand * (1 - WITHIN));
    expect(read.number / near).toBeGreaterThan(2 * (1 - WITHIN));
    expect(read.number / near).toBeLessThan(2 * (1 + WITHIN));
    console.log(`texels truth: the same wall from 4 m: by hand ${hand.toFixed(4)}, read ${read.number.toFixed(4)}, over the read at 2 m ${(read.number / near).toFixed(4)}`);
  });

  it('the number is the format\'s whatever size and width of view the picture is drawn at', async () => {
    const hand = (2 / F) / SHEET_POINT_M;
    const rows = [];
    for (const size of [{ widthPx: 640, heightPx: 360, fovWidthDegrees: 70 }, { widthPx: 1280, heightPx: 720, fovWidthDegrees: 40 }, { widthPx: 900, heightPx: 900, fovWidthDegrees: 95 }]) {
      const got = await drawn([{ at: [0, 0, -2], yawDegrees: 0, sizeM: [40, 40], ...SHEET }], size);
      const read = got.at(Math.floor(size.widthPx / 2), Math.floor(size.heightPx / 2));
      expect(read.cls).toBe(TEXEL_MEASURED);
      expect(read.number).toBeLessThanOrEqual(hand * (1 + 1e-4));
      expect(read.number).toBeGreaterThanOrEqual(hand * (1 - WITHIN));
      rows.push(`${size.widthPx}x${size.heightPx} at ${size.fovWidthDegrees} degrees read ${read.number.toFixed(4)}`);
    }
    console.log(`texels truth: the wall from 2 m, by hand ${hand.toFixed(4)} for the format: ${rows.join('; ')}`);
  });

  it('the same wall slanted by 60 degrees: the exact narrow width of what each pixel covers, at the middle and off it, and never higher', async () => {
    const yaw = 60;
    const got = await drawn([{ at: [0, 0, -2], yawDegrees: yaw, sizeM: [40, 30], ...SHEET }]);
    const normal = [Math.sin((yaw * Math.PI) / 180), 0, Math.cos((yaw * Math.PI) / 180)];
    // At the middle the wall's slant stretches what the pixel covers across, and leaves its height as it was:
    // the narrow width is the same 2 m over the focal length as on the wall that faces the eye.
    const [mx, my] = drawnPixel(0, 0);
    const middle = got.at(mx, my);
    const [fx, fy] = formatPlace(mx, my);
    const handMiddle = handNumber({ x: fx, y: fy, point: [0, 0, -2], normal, pointM: SHEET_POINT_M });
    expect(handMiddle).toBeGreaterThan(((2 / F) / SHEET_POINT_M) * 0.999);
    expect(handMiddle).toBeLessThan(((2 / F) / SHEET_POINT_M) * 1.001);
    expect(middle.number).toBeLessThanOrEqual(handMiddle * (1 + 1e-4));
    expect(middle.number).toBeGreaterThanOrEqual(handMiddle * (1 - WITHIN));
    // Off the middle, over the whole picture: each pixel that shows the wall against its own hand number.
    let seen = 0;
    let worstLow = 0;
    let worstHigh = 0;
    const rows = [];
    for (let py = 3; py < got.height; py += 19) {
      for (let px = 3; px < got.width; px += 23) {
        const read = got.at(px, py);
        if (read.edge || read.cls !== TEXEL_MEASURED) continue;
        const [x, y] = formatPlace(px, py);
        const hand = handNumber({ x, y, point: [0, 0, -2], normal, pointM: SHEET_POINT_M });
        seen += 1;
        worstLow = Math.max(worstLow, 1 - read.number / hand);
        worstHigh = Math.max(worstHigh, read.number / hand - 1);
        if (rows.length < 3 && Math.abs(x) > 900) rows.push(`at ${x}, ${y} of the format by hand ${hand.toFixed(4)}, read ${read.number.toFixed(4)}`);
      }
    }
    expect(seen).toBeGreaterThan(500);
    expect(worstLow).toBeLessThanOrEqual(WITHIN);
    // Never higher than exact, but for what the program's own arithmetic (32 bits) leaves: under 5 parts in 10000.
    expect(worstHigh).toBeLessThan(0.0005);
    // The reckoning of rule 2 by its plain words (the distance from the camera to the point, times the angle a pixel
    // of the format takes there the narrower way: off the picture's middle a pixel takes its narrower angle along
    // the line to the middle, the squared cosine of the angle off the middle over the focal length) is never over
    // the exact narrow width of what the pixel covers; the view gives the exact one. Shown on this wall at a pixel
    // far off the middle, by hand both ways.
    const [qx, qy] = drawnPixel(-900, -500);
    const [x, y] = formatPlace(qx, qy);
    const exact = handNumber({ x, y, point: [0, 0, -2], normal, pointM: SHEET_POINT_M });
    const ray = [x / F, -y / F, -1];
    const t = (normal[2] * -2) / (normal[0] * ray[0] + normal[2] * ray[2]);
    expect(t).toBeGreaterThan(0);
    const cos = 1 / Math.hypot(...ray);
    const plain = (t * Math.hypot(...ray) * cos * cos) / F / SHEET_POINT_M;
    const off = got.at(qx, qy);
    expect(off.cls).toBe(TEXEL_MEASURED);
    expect(plain).toBeLessThan(exact);
    expect(off.number).toBeLessThanOrEqual(exact * (1 + 1e-4));
    expect(off.number).toBeGreaterThanOrEqual(exact * (1 - WITHIN));
    expect(off.number).toBeGreaterThan(plain);
    console.log(`texels truth: the wall slanted 60 degrees: at the middle by hand ${handMiddle.toFixed(4)}, read ${middle.number.toFixed(4)}; ${seen} pixels over the picture, the lowest read ${(100 * worstLow).toFixed(2)} parts in 100 under its hand number, the highest ${(100 * worstHigh).toFixed(3)} over; ${rows.join('; ')}; at ${x}, ${y} by hand ${exact.toFixed(4)}, read ${off.number.toFixed(4)}, against ${plain.toFixed(4)} by the distance times the pixel's narrower angle`);
  });

  it('a wall with no sheet: the pixel\'s width over the look\'s fineM; and over a recipe\'s own shorter grain where it has one', async () => {
    const fine = await drawn([{ at: [0, 0, -2], yawDegrees: 0, sizeM: [12, 8], fineM: 0.03, grainM: [0.4, 0.05] }]);
    const handFine = (2 / F) / 0.03;
    const readFine = fine.at(...drawnPixel(0, 0));
    expect(readFine.cls).toBe(TEXEL_MEASURED);
    expect(readFine.number).toBeLessThanOrEqual(handFine * (1 + 1e-6));
    expect(readFine.number).toBeGreaterThanOrEqual(handFine * (1 - WITHIN));
    const grain = await drawn([{ at: [0, 0, -2], yawDegrees: 0, sizeM: [12, 8], fineM: 0.03, grainM: [0.006, 0.02] }]);
    const handGrain = (2 / F) / 0.006;
    const readGrain = grain.at(...drawnPixel(0, 0));
    expect(readGrain.number).toBeLessThanOrEqual(handGrain * (1 + 1e-6));
    expect(readGrain.number).toBeGreaterThanOrEqual(handGrain * (1 - WITHIN));
    expect(grain.drawn.surfaces['wall recipe'].from).toContain('grainM[0]');
    expect(fine.drawn.surfaces['wall recipe'].from).toContain('surfaces.fineM');
    console.log(`texels truth: a wall with no sheet from 2 m: fineM 0.03 by hand ${handFine.toFixed(5)}, read ${readFine.number.toFixed(5)}; a grain of 0.006 by hand ${handGrain.toFixed(5)}, read ${readGrain.number.toFixed(5)}`);
  });

  it('a mesh with a known mapping and no tile: one point from the mesh\'s own mapping, the coarser of its two ways, turned or not', async () => {
    // A sheet of 512 by 512 points lies once over a wall of 0.8 m by 0.4 m: one point is 0.8 / 512 = 1.5625 mm across
    // and 0.4 / 512 = 0.78125 mm up; the coarser is 1.5625 mm. From 2 m a pixel is 1.0297 mm: 0.6590 points across it.
    const pointM = 0.8 / 512;
    const hand = (2 / F) / pointM;
    expect(hand).toBeCloseTo(0.659, 3);
    const rows = [];
    for (const quarterTurn of [false, true]) {
      for (const as of ['colour', 'normal', 'height']) {
        const got = await drawn([{ at: [0, 0, -2], yawDegrees: 0, sizeM: [0.8, 0.4], sheetPx: [512, 512], repeats: [1, 1], quarterTurn, as }]);
        const read = got.at(...drawnPixel(0, 0));
        expect(read.cls).toBe(TEXEL_MEASURED);
        expect(read.number).toBeLessThanOrEqual(hand * (1 + 1e-4));
        expect(read.number).toBeGreaterThanOrEqual(hand * (1 - WITHIN));
        expect(got.drawn.surfaces['wall recipe'].way).toBe('mapped');
        rows.push(read.number.toFixed(4));
      }
    }
    // The same sheet on the same wall, slanted: the pixel's narrow width and the point both lie on the surface.
    const yaw = 50;
    const slanted = await drawn([{ at: [0, 0, -2], yawDegrees: yaw, sizeM: [0.8, 0.4], sheetPx: [512, 512], repeats: [1, 1] }]);
    const handSlanted = handNumber({ x: 0, y: 0, point: [0, 0, -2], normal: [Math.sin((yaw * Math.PI) / 180), 0, Math.cos((yaw * Math.PI) / 180)], pointM });
    const readSlanted = slanted.at(...drawnPixel(0, 0));
    expect(readSlanted.number).toBeLessThanOrEqual(handSlanted * (1 + 1e-4));
    expect(readSlanted.number).toBeGreaterThanOrEqual(handSlanted * (1 - WITHIN));
    console.log(`texels truth: a mesh with its own mapping and no tile, from 2 m: by hand ${hand.toFixed(4)}, read ${rows.join(', ')} (colour, normal, height; then the mapping turned a quarter); slanted 50 degrees by hand ${handSlanted.toFixed(4)}, read ${readSlanted.number.toFixed(4)}`);
  });

  it('the finest sheet that is drawn counts: a height sheet of 2048 points over a colour sheet of 512, with the table\'s tile', async () => {
    const got = await drawn([{ at: [0, 0, -2], yawDegrees: 0, sizeM: [12, 8], sheetPx: [2048, 2048], as: 'height', colourPx: [512, 512], tileM: [1.5, 2] }]);
    // The coarser way of the finer sheet: 2 m over 2048 points.
    const hand = (2 / F) / (2 / 2048);
    const read = got.at(...drawnPixel(0, 0));
    expect(read.number).toBeLessThanOrEqual(hand * (1 + 1e-6));
    expect(read.number).toBeGreaterThanOrEqual(hand * (1 - WITHIN));
  });

  it('every pixel has its class, exactly: no surface where nothing stands and on the sky, stand-in on a stand-in and on a material the look did not make, no pattern by its name; a card is cut by its sheet', async () => {
    const got = await drawn([
      { at: [-2.1, 0.9, -4], yawDegrees: 0, sizeM: [1, 0.8], mark: 'sky' },
      { at: [-0.7, 0.9, -4], yawDegrees: 0, sizeM: [1, 0.8], mark: 'standIn' },
      { at: [0.7, 0.9, -4], yawDegrees: 0, sizeM: [1, 0.8], mark: 'none' },
      { at: [2.1, 0.9, -4], yawDegrees: 0, sizeM: [1, 0.8], mark: 'noPattern' },
      // A card whose sheet lies once over it: its left half is cut away, and the wall behind it shows there.
      { at: [0, -0.8, -4], yawDegrees: 0, sizeM: [2, 1.2], sheetPx: [256, 256], repeats: [1, 1], card: true },
      { at: [0, -0.8, -5], yawDegrees: 0, sizeM: [2.4, 1.3], mark: 'standIn' },
    ]);
    /** The drawn pixel that shows the point x, y of the plane at 4 m. */
    const pixelAt = (x, y) => drawnPixel((x / 4) * F, (-y / 4) * F);
    expect(got.at(...pixelAt(-2.1, 0.9))).toEqual({ edge: false, cls: TEXEL_NO_SURFACE, bits: 0 });
    expect(got.at(...pixelAt(-0.7, 0.9))).toEqual({ edge: false, cls: TEXEL_STAND_IN, bits: 0 });
    expect(got.at(...pixelAt(0.7, 0.9))).toEqual({ edge: false, cls: TEXEL_STAND_IN, bits: 0 });
    const plain = got.at(...pixelAt(2.1, 0.9));
    expect(plain.cls).toBe(TEXEL_NO_PATTERN);
    expect(NO_PATTERN[plain.bits]).toMatch(/^water that flies/);
    expect(got.at(...pixelAt(0, 0.1))).toEqual({ edge: false, cls: TEXEL_NO_SURFACE, bits: 0 });
    expect(got.at(...pixelAt(0.5, -0.8)).cls).toBe(TEXEL_MEASURED);
    expect(got.at(...pixelAt(-0.5, -0.8)).cls).toBe(TEXEL_STAND_IN);
    // No light, no fog, no tone and no smoothing touched a pixel: every one of the picture reads as a code.
    let edges = 0;
    const counts = [0, 0, 0, 0];
    for (let y = 0; y < got.height; y += 1) {
      for (let x = 0; x < got.width; x += 1) {
        const read = got.at(x, y);
        if (read.edge) edges += 1;
        else counts[read.cls] += 1;
      }
    }
    expect(edges).toBe(0);
    expect(counts.every((n) => n > 0)).toBe(true);
    console.log(`texels truth: classes over ${got.width}x${got.height}: measured ${counts[0]}, no surface ${counts[1]}, stand-in ${counts[2]}, no pattern ${counts[3]}, edge ${edges} (the scene carries a light, a fog and a tone curve)`);
  });
});
