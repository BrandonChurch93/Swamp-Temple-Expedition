// @vitest-environment node
// --middle of npm run stress (the lead's ruling of Dec 14, 2026): units and a count of frames, and for each unit the
// span round the middle frame of its stretch in the take, the lower middle on an even count. A made-up take; no browser.
import { describe, expect, it } from 'vitest';
import { bandingOf, bandingSummary, middleSpans, spansInTake, spansOf } from '../../tools/lib/stress-core.mjs';
import { runStress } from '../../tools/stress.mjs';
import { readConfig } from '../../tools/lib/config.mjs';

// A made-up take: three units entered at ticks 0, 10 and 31, 40 frames in all, 2 ticks a drawn frame.
// So `near` holds frames 0 to 4 (5 frames), `hall` 5 to 15 (11 frames; its next is entered at tick 31, frame 16), `far` 16 to 39 (24 frames).
const TAKE = { entries: [{ unit: 'near', tick: 0 }, { unit: 'hall', tick: 10 }, { unit: 'far', tick: 31 }], takeFrames: 40, ticksPerFrame: 2 };
const of = (flag) => middleSpans({ flag, ...TAKE });

describe('--middle of stress: the middle span of a unit', () => {
  it('finds the middle frame of each unit\'s stretch and lays the span round it, named by its unit', () => {
    expect(of('near:3,hall:3,far:3')).toEqual([
      { name: 'near-mid', unit: 'near', first: 1, count: 3 }, // 0 to 4: the middle is 2
      { name: 'hall-mid', unit: 'hall', first: 9, count: 3 }, // 5 to 15: the middle is 10
      { name: 'far-mid', unit: 'far', first: 26, count: 3 }, // 16 to 39, an even count: the lower middle, 27
    ]);
    expect(of('far:1')).toEqual([{ name: 'far-mid', unit: 'far', first: 27, count: 1 }]);
    // A span of an even count: the unit's middle is the span's own lower middle.
    expect(of('hall:4')).toEqual([{ name: 'hall-mid', unit: 'hall', first: 9, count: 4 }]);
    expect(of('near:5')).toEqual([{ name: 'near-mid', unit: 'near', first: 0, count: 5 }]);
  });

  it('gives what --spans takes: every span it finds lies in its unit', () => {
    const held = spansInTake({ spans: spansOf({ file: of('near:5,hall:11,far:24') }), entries: TAKE.entries, takeFrames: 40, ticksPerFrame: 2 });
    expect(held.map((s) => [s.first, s.count, s.unitFrames])).toEqual([[0, 5, { first: 0, last: 4 }], [5, 11, { first: 5, last: 15 }], [16, 24, { first: 16, last: 39 }]]);
  });

  it('finds the spans the builder found by hand for the proof of Dec 14, 2026', () => {
    const entries = [{ unit: 'landing', tick: 0 }, { unit: 'boardwalk', tick: 2913 }, { unit: 'crossing', tick: 5365 }, { unit: 'heart', tick: 31594 }, { unit: 'escape', tick: 34502 }];
    expect(middleSpans({ flag: 'boardwalk:3,heart:3,escape:3', entries, takeFrames: 20698, ticksPerFrame: 2 }).map((s) => s.first)).toEqual([2068, 16522, 18973]);
  });

  it('refuses in words: no unit:count, a unit the take never enters, more frames than the unit holds', () => {
    expect(() => of(true)).toThrow(/--middle takes unit:count, several parted by commas/);
    for (const flag of ['hall', 'hall:0', 'hall:x', 'hall:3:4', ':3', 'hall:1.5']) expect(() => of(flag), flag).toThrow(/is not unit:count/);
    expect(() => of('cellar:3')).toThrow(/the take never enters the unit cellar \(it enters: near, hall, far\)/);
    expect(() => of('near:6')).toThrow(/near holds 5 frames of the take \(0 to 4\), and 6 were asked for/);
  });

  it('is a flag of the command: read once the take is, never beside --spans, and nothing is opened where it is refused', async () => {
    let opened = 0;
    const capture = { async openShowcase() { opened += 1; throw new Error('a page was opened'); } };
    const readTake = () => ({ take: { frames: 40, inputs: [1] }, entries: TAKE.entries, sha256: 'aa' });
    const run = (flags) => runStress({ flags: { walk: 'a-take.json', quality: '23', ...flags }, config: readConfig(), capture, readTake, say: () => {}, folder: 'out/work/tests/stress-middle-never-made', code: {}, host: 'a machine', freeGb: () => 500 });
    await expect(run({ middle: 'hall:3', spans: 'a:hall:5:3' })).rejects.toThrow(/give the spans by --middle or by --spans or --spans-file, not by both/);
    await expect(run({ middle: 'hall:3', 'spans-file': 'x.json' })).rejects.toThrow(/not by both/);
    await expect(run({ middle: 'cellar:3' })).rejects.toThrow(/the take never enters the unit cellar/);
    await expect(run({ middle: 'near:6' })).rejects.toThrow(/near holds 5 frames/);
    expect(opened).toBe(0);
  });
});

describe('the banding count of stress, where it picks no part', () => {
  // A frame of 16 by 12 as 2 by 2 parts of 8 by 6: three bright flat parts, and one dark part whose luma runs over 100 levels.
  const W = 16; const H = 12;
  const frame = Buffer.alloc(W * H * 3);
  for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) { const v = x < 8 && y < 6 ? (x % 2 ? 110 : 10) : 200; frame.fill(v, (y * W + x) * 3, (y * W + x) * 3 + 3); }

  it('says what its rule read beside its two bounds, which stand as they were', () => {
    const got = bandingOf({ drawn: frame, encoded: frame, width: W, height: H, across: 2, down: 2 });
    expect(got).toMatchObject({ parts: 0, of: 4, before: null, after: null });
    expect(got.read).toEqual({ darkBelow: 64, spanAtMost: 48, partsDark: 1, partsSmooth: 3, leastMean: 60, mostMean: 200, leastSpan: 0, leastSpanOfDark: 100, leastMeanOfSmooth: 200 });
    const sum = bandingSummary([got, got]);
    expect(sum).toMatchObject({ frames: 0, framesRead: 2, read: [got.read, got.read] });
    expect(sum.readIs).toMatch(/dark where its mean luma is below darkBelow and smooth where the span of its luma .* is at most spanAtMost/);
  });

  it('says the same of a frame it counts on, and counts as before', () => {
    const dark = Buffer.alloc(W * H * 3, 20);
    const got = bandingOf({ drawn: dark, encoded: dark, width: W, height: H, across: 2, down: 2 });
    expect(got).toMatchObject({ parts: 4, of: 4, before: { levels: 1, longestRun: 8 }, read: { partsDark: 4, partsSmooth: 4, leastMean: 20, leastSpan: 0 } });
    expect(bandingSummary([got]).read).toBeUndefined();
  });
});
