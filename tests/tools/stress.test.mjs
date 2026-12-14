// Tests of npm run stress (tools/stress.mjs, tools/lib/stress-core.mjs, tools/lib/stress-run.mjs). No browser is started
// and nothing of the film is drawn: the page is a stand-in whose frames are made by code, 96 by 54, and whose seconds are
// fixed numbers, so the tests wait on no clock. ffmpeg and ffprobe do run, on those small frames, in a scratch folder
// under out/work/tests/ that the run makes and removes.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { encodePng } from '../../tools/lib/png.mjs';
import { PresetNotBuilt } from '../../tools/lib/preset-core.mjs';
import { BANDING_WORDS, FILTERS, NO_BOUND_WORDS, SOUND_WORDS, SPAN_WORDS, WIRING_WORDS, bandingOf, bandingSummary, blockGain, blocksOf, filtersIn, filtersMissing, formatAndTier, kindsOf, psnrOf, qualitiesOf, spanKey, spansInTake, spansOf, ssimOf, stressSettings, summary } from '../../tools/lib/stress-core.mjs';
import { filtersText } from '../../tools/lib/stress-run.mjs';
import { runStress } from '../../tools/stress.mjs';

const W = 96; const H = 54;
const sha = (data) => createHash('sha256').update(data).digest('hex');
// The repository's config with a stand-in laid over: the film's format is small here, and a second small format stands beside it.
const configOf = (over = () => {}) => {
  const config = structuredClone(readConfig());
  config.formats.film = { width: W, height: H };
  config.formats.small = { width: W, height: H };
  over(config);
  return config;
};

// A grain of whole steps, the same for the same place and frame.
const grain = (x, y, f) => { let h = (x * 374761393 + y * 668265263 + f * 2246822519) >>> 0; h = ((h ^ (h >>> 13)) * 1274126177) >>> 0; return ((h >>> 16) % 5) - 2; };
// A dark smooth ramp with a fine grain: the picture in which an encoder shows bands.
const dark = (f) => encodePng(W, H, (x, y) => { const v = Math.max(0, Math.min(255, 8 + Math.round((x + f) * 0.3) + Math.floor(y / 9) + grain(x, y, f))); return [Math.round(v * 0.7), v, Math.round(v * 0.8), 255]; });
// A fine noise that changes every frame: the picture an encoder has most to do with.
const spray = (f) => encodePng(W, H, (x, y) => { const n = (grain(x, y, f) + 2) * 50 + 20; return [n, n, Math.min(255, n + 20), 255]; });

// The walk's take as the command hands it on: two units, the second entered at tick 40 (frame 20), 60 frames in all.
const TAKE = { take: { name: 'a stand-in walk', frames: 60, inputs: [1, 2, 3] }, entries: [{ unit: 'flooded', tick: 0 }, { unit: 'escape', tick: 40 }], sha256: sha('a stand-in take') };
const readTake = () => TAKE;
const CODE = { tools: { files: 3, sha256: 'tt22' }, src: { files: 9, sha256: 'ss33' } };

/** A stand-in for the page's side: it draws by code, counts its calls, and says seconds that are fixed numbers. */
function standIn({ world = { reachedBy: { world: 'scene=world' }, state: true, drawn: true }, loaded = {} } = {}) {
  const calls = { open: [], draw: [], closed: 0 };
  const capture = {
    async openShowcase(given) {
      calls.open.push(given);
      return {
        page: { evaluate: async () => ({ walker: { head: { p: [0, 1.6, 0] }, hands: { left: { p: [-0.2, 1.2, -0.3] }, right: { p: [0.2, 1.2, -0.3] } } } }) },
        info: { world, hashes: { commit: 'c0ffee', commitDirty: false, config: 'aa11' }, graphics: { renderer: 'a stand-in' } },
        browser: { version: 'a browser 1.2' },
        async close() { calls.closed += 1; },
      };
    },
    async loadTake(_session, take) { return { preset: 'start', presetBuilt: true, presetLacks: null, inputs: take.inputs.length, inputsHandled: take.inputs.length, frames: take.frames, ...loaded }; },
    async drawFrame(_session, index) {
      calls.draw.push(index);
      const png = index < 20 ? dark(index) : spray(index);
      return { png, sha256: sha(png), seconds: 2 + index / 100, pageDrawSeconds: 1.5 + index / 100, handBackSeconds: 0.5, width: W, height: H, record: { samples: 4, drawCalls: 10 + index, triangles: 1000 } };
    },
    recordOf: () => ({ standIn: true }),
  };
  return { capture, calls };
}

describe('the spans of stress', () => {
  it('come by the flag as name:unit:first:count, several parted by commas', () => {
    expect(spansOf({ flag: 'murk:flooded:4:3,run:escape:30:2' })).toEqual([{ name: 'murk', unit: 'flooded', first: 4, count: 3 }, { name: 'run', unit: 'escape', first: 30, count: 2 }]);
  });

  it('come by a small file as well, and never by both', () => {
    const list = [{ name: 'murk', unit: 'flooded', first: 4, count: 3 }];
    expect(spansOf({ file: { spans: list } })).toEqual(list);
    expect(spansOf({ file: list })).toEqual(list);
    expect(() => spansOf({ flag: 'murk:flooded:4:3', file: { spans: list } })).toThrow(/not by both/);
  });

  it('are refused in words where none is given or one is no span', () => {
    expect(() => spansOf({})).toThrow(/The kit names no list of the hardest shots: the lead rules which spans are run/);
    expect(() => spansOf({ flag: 'murk:flooded:4' })).toThrow(/is not name:unit:first:count/);
    expect(() => spansOf({ flag: 'murk:flooded:4:0' })).toThrow(/murk/);
    expect(() => spansOf({ flag: 'murk:flooded:-1:3' })).toThrow(/first frame/);
    expect(() => spansOf({ flag: 'a b:flooded:1:3' })).toThrow(/no name a file can carry/);
    expect(() => spansOf({ flag: '../up:flooded:1:3' })).toThrow(/no name a file can carry/);
    expect(() => spansOf({ flag: 'murk:flooded:1:3,murk:escape:30:2' })).toThrow(/stands twice/);
    expect(() => spansOf({ file: { shots: [] } })).toThrow(/holds no list/);
  });

  it('are held to the take: each lies whole inside the frames of its unit', () => {
    const held = spansInTake({ spans: spansOf({ flag: 'murk:flooded:4:3,run:escape:30:2' }), entries: TAKE.entries, takeFrames: 60, ticksPerFrame: 2 });
    expect(held.map((s) => s.unitFrames)).toEqual([{ first: 0, last: 19 }, { first: 20, last: 59 }]);
    const refuse = (flag, words) => expect(() => spansInTake({ spans: spansOf({ flag }), entries: TAKE.entries, takeFrames: 60, ticksPerFrame: 2 })).toThrow(words);
    refuse('murk:flooded:18:3', /frames 18 to 20 do not lie in flooded, which the take holds in its frames 0 to 19/);
    refuse('run:escape:19:2', /do not lie in escape/);
    refuse('run:escape:58:3', /do not lie in escape/);
    refuse('hall:temple:1:2', /the take never enters the unit temple \(it enters: flooded, escape\)/);
  });

  it('say in the record what a span is until the film draws', () => {
    expect(SPAN_WORDS).toMatch(/^Until the film draws, a span is frames of the walk's take in a unit, not a shot of the cut list/);
  });
});

describe('the quality, the format and the tier of stress', () => {
  it('takes the quality by the flag while the config names none, and writes none into the config', () => {
    const got = qualitiesOf({ flag: '18,23', named: null });
    expect(got.values).toEqual([18, 23]);
    expect(got.from).toBe('--quality');
    expect(got.words).toMatch(/tools\.film\.quality of the config reads null/);
    expect(qualitiesOf({ flag: 20.5, named: null }).values).toEqual([20.5]);
    expect(() => qualitiesOf({ named: null })).toThrow(/give the quality to measure at with --quality/);
    expect(() => qualitiesOf({ flag: '18,,23', named: null })).toThrow(/numbers of 0 to 51/);
    expect(() => qualitiesOf({ flag: '52', named: null })).toThrow(/numbers of 0 to 51/);
    expect(() => qualitiesOf({ flag: '18,18', named: null })).toThrow(/twice/);
  });

  it('refuses the flag once the config names the quality, and measures at the config\'s own', () => {
    expect(() => qualitiesOf({ flag: '18', named: 20 })).toThrow(/--quality is refused: the config names the quality of the film \(tools\.film\.quality reads 20\)/);
    expect(qualitiesOf({ named: 20 })).toMatchObject({ from: 'tools.film.quality', values: [20] });
  });

  it('reads tools.film.quality as null in the repository\'s config today: stress has named none', () => {
    expect(readConfig().tools.film.quality).toBeNull();
  });

  it('stands at the film\'s format and tier where none is named, and marks every other run in words', () => {
    const config = readConfig();
    const film = formatAndTier({ config });
    expect(film).toMatchObject({ format: 'film', tier: 'film', width: config.formats.film.width, height: config.formats.film.height, atDelivery: true });
    expect(film.words).not.toContain(WIRING_WORDS);
    for (const other of [{ format: 'preview' }, { tier: Object.keys(config.tiers).find((t) => t !== 'film') }, { format: 'preview', tier: 'film' }]) {
      const run = formatAndTier({ config, ...other });
      if (other.format === 'preview' || other.tier !== 'film') {
        expect(run.atDelivery).toBe(false);
        expect(run.words).toContain(WIRING_WORDS);
      }
    }
    expect(WIRING_WORDS).toBe('a proof of the wiring and not a measure at the delivery settings');
    expect(() => formatAndTier({ config, format: 'window' })).toThrow(/--format takes a format of the config that holds a width and a height/);
    expect(() => formatAndTier({ config, tier: 'best' })).toThrow(/--tier takes a tier of the config/);
  });

  it('encodes with the film\'s own settings: nothing of the encoder is stress\'s own', () => {
    const config = readConfig();
    const s = stressSettings({ config, width: W, height: H, tier: 'film', quality: 23 });
    expect(s.encoder).toEqual(config.tools.film.encoder);
    expect(s.fps).toBe(config.film.fps);
    expect(s.quality).toBe(23);
    expect(s.sound ?? null).toBeNull();
    expect(s.folder).toBe('out/work/stress');
  });
});

describe('the key of a kept span', () => {
  const parts = () => ({
    hashes: { commit: 'c0ffee', commitDirty: false, config: 'aa11' }, code: structuredClone(CODE), browser: 'a browser 1.2', host: 'a machine', take: sha('take'),
    span: { name: 'murk', unit: 'flooded', first: 4, count: 3 }, tier: 'film', width: W, height: H,
    settings: [stressSettings({ config: readConfig(), width: W, height: H, tier: 'film', quality: 23 })],
  });

  it('changes with each thing a kept span must not outlive, and not with the span\'s name', () => {
    const base = spanKey(parts());
    expect(spanKey(parts())).toBe(base);
    const changes = [
      (p) => { p.hashes.commit = 'decade'; }, (p) => { p.hashes.commitDirty = true; }, (p) => { p.hashes.config = 'bb11'; },
      (p) => { p.code.tools.sha256 = 'tt23'; }, (p) => { p.code.src.sha256 = 'ss34'; }, (p) => { p.browser = 'a browser 1.3'; }, (p) => { p.host = 'another'; },
      (p) => { p.take = sha('another take'); }, (p) => { p.span.unit = 'escape'; }, (p) => { p.span.first = 5; }, (p) => { p.span.count = 4; },
      (p) => { p.tier = 'preview'; }, (p) => { p.width = 192; }, (p) => { p.height = 108; },
      (p) => { p.settings = [stressSettings({ config: readConfig(), width: W, height: H, tier: 'film', quality: 24 })]; },
      (p) => { p.settings = [...p.settings, stressSettings({ config: readConfig(), width: W, height: H, tier: 'film', quality: 18 })]; },
    ];
    const keys = changes.map((change) => { const p = parts(); change(p); return spanKey(p); });
    for (const key of keys) expect(key).not.toBe(base);
    expect(new Set(keys).size).toBe(keys.length);
    const named = parts(); named.span.name = 'another-name';
    expect(spanKey(named)).toBe(base);
  });

  it('is refused where a part of it is not known', () => {
    for (const [change, words] of [[(p) => { delete p.hashes.commit; }, /the commit the page was built from/], [(p) => { p.code.tools = null; }, /the hash over tools\//], [(p) => { p.browser = ''; }, /the version of the browser/], [(p) => { p.take = 'no hash'; }, /the sha256 of the take's file/], [(p) => { p.settings = []; }, /the settings of the encodes/]]) {
      const p = parts(); change(p);
      expect(() => spanKey(p)).toThrow(words);
    }
  });
});

describe('the numbers of stress, read from what ffmpeg and ffprobe write', () => {
  it('reads the psnr of each frame, and counts a frame that is the same apart from the means', () => {
    const got = psnrOf('n:1 mse_avg:0.10 mse_y:0.12 mse_u:0.05 mse_v:0.06 psnr_avg:58.13 psnr_y:57.34 psnr_u:61.14 psnr_v:60.35\nn:2 mse_avg:0.00 mse_y:0.00 mse_u:0.00 mse_v:0.00 psnr_avg:inf psnr_y:inf psnr_u:inf psnr_v:inf\nn:3 mse_avg:0.40 mse_y:0.50 mse_u:0.20 mse_v:0.20 psnr_avg:52.11 psnr_y:51.14 psnr_u:55.12 psnr_v:55.12\n');
    expect(got.frames).toBe(3);
    expect(got.y).toEqual({ least: 51.14, mean: (57.34 + 51.14) / 2, most: 57.34, frames: 2, same: 1 });
    expect(got.all.frames).toBe(2);
  });

  it('reads the ssim of each frame', () => {
    const got = ssimOf('n:1 Y:0.991000 U:0.995000 V:0.994000 All:0.992000 (20.96)\nn:2 Y:0.981000 U:0.985000 V:0.984000 All:0.982000 (17.44)\n');
    expect(got.frames).toBe(2);
    expect(got.all).toEqual({ least: 0.982, mean: (0.992 + 0.982) / 2, most: 0.992, frames: 2 });
    expect(got.y.least).toBe(0.981);
  });

  it('reads the blockiness of each frame before and after, and the gain', () => {
    const text = 'frame:0    pts:0       pts_time:0\nlavfi.block=1.25\nframe:1    pts:1       pts_time:0.033\nlavfi.block=1.75\n';
    expect(blocksOf(text)).toEqual([1.25, 1.75]);
    const gain = blockGain({ before: [1, 1], after: [2, 4] });
    expect(gain.before.frames).toBe(2);
    expect(gain.after).toEqual({ least: 2, mean: 3, most: 4, frames: 2, noNumber: 0 });
    expect(gain.gain).toBe(2);
    // A flat frame has nothing to find an edge in, and blockdetect prints nan for it: it is counted apart and is in no mean.
    expect(blocksOf('lavfi.block=-nan\nlavfi.block=2.5\n')).toEqual([NaN, 2.5]);
    expect(blockGain({ before: [1, 3], after: [NaN, 2.5] }).after).toEqual({ least: 2.5, mean: 2.5, most: 2.5, frames: 1, noNumber: 1 });
    expect(blockGain({ before: [1, 3], after: [NaN, NaN] })).toMatchObject({ after: { mean: null, frames: 0, noNumber: 2 }, gain: null });
  });

  it('names how many frames stood behind a number, and the kinds of the encoded frames', () => {
    expect(summary([3, 1, 2])).toEqual({ least: 1, mean: 2, most: 3, frames: 3 });
    expect(summary([null, undefined, NaN])).toBeNull();
    expect(kindsOf([{ pict_type: 'I' }, { pict_type: 'P' }, { pict_type: 'B' }, { pict_type: 'P' }])).toEqual({ frames: 4, count: { I: 1, P: 2, B: 1 }, inOrder: 'IPBP' });
  });

  it('names the filters this machine\'s ffmpeg lacks, each with the number that is not measured without it', () => {
    const text = ' ... psnr              VV->V      Calculate the PSNR between two video streams.\n T.. blockdetect       V->V       Blockdetect filter.\n T.C metadata          V->V       Manipulate video frame metadata.\n';
    expect([...filtersIn(text)].sort()).toEqual(['blockdetect', 'metadata', 'psnr']);
    expect(filtersMissing(text)).toEqual([{ filter: 'ssim', number: FILTERS.ssim, why: 'this machine\'s ffmpeg has no filter named ssim' }]);
    expect(filtersMissing('').map((row) => row.filter).sort()).toEqual(['blockdetect', 'metadata', 'psnr', 'ssim']);
  });

  it('counts banding in the dark smooth parts alone: fewer levels and longer runs where a ramp is cut to steps', () => {
    const rgb = (pixel) => { const data = Buffer.alloc(W * H * 3); for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) { const v = pixel(x, y); data[(y * W + x) * 3] = v; data[(y * W + x) * 3 + 1] = v; data[(y * W + x) * 3 + 2] = v; } return data; };
    const ramp = rgb((x) => 10 + Math.round(x * 0.4));
    const steps = rgb((x) => 10 + Math.floor((x * 0.4) / 8) * 8);
    const got = bandingOf({ drawn: ramp, encoded: steps, width: W, height: H, across: 8, down: 6 });
    expect(got.parts).toBe(48);
    expect(got.after.levels).toBeLessThan(got.before.levels);
    expect(got.after.meanRun).toBeGreaterThan(got.before.meanRun);
    expect(got.after.longestRun).toBeGreaterThan(got.before.longestRun);
    // A bright frame, and a frame of coarse noise, hold no dark smooth part: nothing is counted on them.
    expect(bandingOf({ drawn: rgb(() => 200), encoded: rgb(() => 200), width: W, height: H, across: 8, down: 6 })).toMatchObject({ parts: 0, before: null, after: null });
    expect(bandingOf({ drawn: rgb((x, y) => ((x + y) % 2) * 120), encoded: rgb(() => 60), width: W, height: H, across: 8, down: 6 }).parts).toBe(0);
    expect(bandingSummary([got, { parts: 0 }])).toMatchObject({ frames: 1, framesRead: 2 });
    expect(bandingSummary([{ parts: 0 }]).note).toMatch(/nothing to count/);
    expect(() => bandingOf({ drawn: ramp, encoded: steps, width: W, height: H, across: 7, down: 6 })).toThrow(/does not divide/);
  });

  it('says in words that nothing stands behind the banding count yet and that no judgment rests on it', () => {
    expect(BANDING_WORDS).toMatch(/^A first number\./);
    expect(BANDING_WORDS).toMatch(/Nothing stands behind this number yet/);
    expect(BANDING_WORDS).toMatch(/no judgment rests on it/);
  });

  it('says in words that the kit names no bound for the seconds', () => {
    expect(NO_BOUND_WORDS).toMatch(/^The kit names no number of seconds a frame and no key of the config/);
    expect(SOUND_WORDS).toBe('Picture only: stress encodes no sound.');
  });
});

describe('a run of stress, on a stand-in page', () => {
  mkdirSync(rootPath('out', 'work', 'tests'), { recursive: true }); // A clean copy has no such folder: it is made with its parents before the scratch folder below.
  const scratch = mkdtempSync(rootPath('out', 'work', 'tests', 'stress-'));
  afterAll(() => rmSync(scratch, { recursive: true, force: true }));
  const folderOf = (name) => `out/work/tests/${basename(scratch)}/${name}`;
  const FLAGS = { walk: 'a-take.json', spans: 'murk:flooded:4:6,run:escape:30:5', quality: '12,45' };
  const go = (name, { flags = FLAGS, config = configOf(), page = standIn(), ...more } = {}) => runStress({ flags, config, capture: page.capture, readTake, say: () => {}, folder: folderOf(name), code: CODE, host: 'a machine', freeGb: () => 500, ...more }).then((done) => ({ ...done, page }));
  const configSha = () => sha(readFileSync(rootPath('config', 'showcase.json')));

  describe('the first run', () => {
    let done; let before;
    beforeAll(async () => { before = configSha(); done = await go('first'); });

    it('ends with code 0: every number was measured, and nothing is judged', () => {
      expect(done.code).toBe(0);
      expect(done.result.notMeasured).toEqual([]);
      expect(done.result.bound).toBe(NO_BOUND_WORDS);
      for (const key of ['pass', 'passed', 'fail', 'failed', 'verdict', 'ok']) expect(JSON.stringify(done.result)).not.toContain(`"${key}":`);
    });

    it('opens the page where it draws the world, at the film\'s size and tier, once, and closes it', () => {
      expect(done.page.calls.open).toEqual([{ mode: 'capture', width: W, height: H, tier: 'film', query: { scene: 'world' } }]);
      expect(done.page.calls.closed).toBe(1);
      expect(done.page.calls.draw).toEqual([4, 5, 6, 7, 8, 9, 30, 31, 32, 33, 34]);
    });

    it('carries the seconds a frame of each span, with the count of frames behind them', () => {
      const murk = done.result.spans.murk.secondsAFrame;
      expect(murk.whole.frames).toBe(6);
      expect(murk.whole.least).toBeCloseTo(2.04, 10);
      expect(murk.whole.most).toBeCloseTo(2.09, 10);
      expect(murk.whole.mean).toBeCloseTo(2.065, 10);
      expect(murk.pageDraw.least).toBeCloseTo(1.54, 10);
      expect(murk.handBack).toEqual({ least: 0.5, mean: 0.5, most: 0.5, frames: 6 });
      expect(murk.each).toEqual([2.04, 2.05, 2.06, 2.07, 2.08, 2.09]);
      expect(done.result.spans.run.secondsAFrame.whole.frames).toBe(5);
      expect(done.result.spans.run.secondsAFrame.whole.most).toBeCloseTo(2.34, 10);
      expect(done.result.spans.murk.drawn).toMatchObject({ samples: 4, drawCalls: 19, triangles: 1000 });
    });

    it('says in the record what a span is, where it was drawn, and where the qualities came from', () => {
      expect(done.result.spansAre).toBe(SPAN_WORDS);
      expect(done.result.spans.murk.is).toBe(SPAN_WORDS);
      expect(done.result.spans.murk).toMatchObject({ unit: 'flooded', first: 4, count: 6, unitFrames: { first: 0, last: 19 } });
      expect(done.result.atDeliverySettings).toBe(true);
      expect(done.result.drawnAt).not.toContain(WIRING_WORDS);
      expect(done.result.quality).toMatchObject({ from: '--quality', values: [12, 45] });
      expect(done.result.banding.words).toBe(BANDING_WORDS);
      expect(done.result.sound).toBe(SOUND_WORDS);
      expect(done.result.take).toEqual({ file: 'a-take.json', sha256: TAKE.sha256, frames: 60 });
    });

    it('measures what the encoding did at each quality: the coarser one is smaller and further from the frames as drawn', () => {
      for (const name of ['murk', 'run']) {
        const fine = done.result.spans[name].qualities['12']; const coarse = done.result.spans[name].qualities['45'];
        expect(coarse.bytes).toBeLessThan(fine.bytes);
        expect(coarse.bitsASecond).toBeLessThan(fine.bitsASecond);
        expect(coarse.psnr.y.mean).toBeLessThan(fine.psnr.y.mean);
        expect(coarse.ssim.all.mean).toBeLessThan(fine.ssim.all.mean);
        expect(coarse.blocks.gain).toBeGreaterThan(fine.blocks.gain);
        expect(coarse.difference.meanAbsolute.mean).toBeGreaterThan(fine.difference.meanAbsolute.mean);
        expect(Math.abs(coarse.difference.worstPart.value)).toBeGreaterThan(Math.abs(fine.difference.worstPart.value));
        for (const q of [fine, coarse]) {
          expect(q.streamFaults).toEqual([]);
          expect(q.notMeasured).toEqual([]);
          expect(q.sha256).toBe(sha(readFileSync(rootPath(q.file))));
          expect(q.difference.worstPart).toMatchObject({ frame: expect.any(Number), across: expect.any(Number), down: expect.any(Number), channel: expect.stringMatching(/^[RGB]$/) });
        }
      }
    });

    it('names with each number the frames that stood behind it, and the kinds of the encoded frames', () => {
      for (const [name, count] of [['murk', 6], ['run', 5]]) for (const quality of ['12', '45']) {
        const q = done.result.spans[name].qualities[quality];
        expect(q.frames).toBe(count);
        expect(q.framesDrawn).toBe(count);
        expect(q.psnr.frames).toBe(count);
        expect(q.psnr.y.frames + q.psnr.y.same).toBe(count);
        expect(q.ssim.frames).toBe(count);
        expect(q.ssim.all.frames).toBe(count);
        expect(q.blocks.before.frames).toBe(count);
        expect(q.blocks.after.frames + q.blocks.after.noNumber).toBe(count);
        expect(q.difference.meanAbsolute.frames).toBe(count);
        expect(q.bytesAFrame.frames).toBe(count);
        expect(q.banding.framesRead).toBe(count);
        expect(q.kinds.frames).toBe(count);
        expect(Object.values(q.kinds.count).reduce((sum, n) => sum + n, 0)).toBe(count);
        expect(q.kinds.inOrder).toMatch(/^I[IPB]*$/);
        expect(q.kinds.inOrder).toHaveLength(count);
        expect(Object.values(q.bytesAFrameByKind).reduce((sum, s) => sum + s.frames, 0)).toBe(count);
      }
    });

    it('counts the banding of the dark span, where runs of one level grow at the coarse quality, and has nothing to count on the noise', () => {
      const fine = done.result.spans.murk.qualities['12'].banding; const coarse = done.result.spans.murk.qualities['45'].banding;
      expect(fine.frames).toBe(6);
      expect(coarse.after.meanRun).toBeGreaterThan(coarse.before.meanRun);
      expect(coarse.after.meanRun).toBeGreaterThan(fine.after.meanRun);
      expect(coarse.after.levels).toBeLessThan(fine.after.levels);
      expect(done.result.spans.run.qualities['45'].banding).toMatchObject({ frames: 0, framesRead: 5, before: null, after: null });
    });

    it('encodes picture only: each file holds one stream, a video stream, and no sound', () => {
      for (const name of ['murk.q12.mp4', 'murk.q45.mp4', 'run.q12.mp4', 'run.q45.mp4']) {
        const streams = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type', '-of', 'json', rootPath(folderOf('first'), name)]).toString()).streams;
        expect(streams).toEqual([{ codec_type: 'video' }]);
      }
    });

    it('deletes the drawn frames of a span once it is encoded and measured, and leaves the record, the log and the encoded files', () => {
      expect(done.result.spans.murk.framesDeleted).toBe(6);
      expect(done.result.spans.run.framesDeleted).toBe(5);
      expect(existsSync(rootPath(folderOf('first'), 'frames', 'murk'))).toBe(false);
      expect(readdirSync(rootPath(folderOf('first'))).filter((name) => name !== 'frames').sort()).toEqual(['murk.q12.mp4', 'murk.q45.mp4', 'run.q12.mp4', 'run.q45.mp4', 'stress.json', 'stress.log']);
      expect(JSON.parse(readFileSync(rootPath(folderOf('first'), 'stress.json'), 'utf8'))).toEqual(JSON.parse(JSON.stringify(done.result)));
    });

    it('writes no number into the config', () => {
      expect(configSha()).toBe(before);
    });

    it('draws nothing on a second run, and keeps what stands', async () => {
      const again = await go('first');
      expect(again.page.calls.draw).toEqual([]);
      expect(again.code).toBe(0);
      expect(again.result.spans).toEqual(JSON.parse(JSON.stringify(done.result.spans)));
    });

    it('draws a span again where the code has changed, where an encoded file is no longer the one written, and where --fresh is given', async () => {
      const changed = await go('first', { code: { ...CODE, tools: { files: 3, sha256: 'tt23' } } });
      expect(changed.page.calls.draw).toHaveLength(11);
      writeFileSync(rootPath(folderOf('first'), 'run.q45.mp4'), 'not the file');
      const hurt = await go('first', { code: { ...CODE, tools: { files: 3, sha256: 'tt23' } } });
      expect(hurt.page.calls.draw).toEqual([30, 31, 32, 33, 34]);
      const fresh = await go('first', { code: { ...CODE, tools: { files: 3, sha256: 'tt23' } }, flags: { ...FLAGS, fresh: true } });
      expect(fresh.page.calls.draw).toHaveLength(11);
    });

    it('draws again where another quality is asked for, and only the span that is asked for', async () => {
      const other = await go('first', { code: { ...CODE, tools: { files: 3, sha256: 'tt23' } }, flags: { ...FLAGS, spans: 'murk:flooded:4:6', quality: '12,30' } });
      expect(other.page.calls.draw).toEqual([4, 5, 6, 7, 8, 9]);
      expect(Object.keys(other.result.spans)).toEqual(['murk']);
      expect(Object.keys(other.result.spans.murk.qualities)).toEqual(['12', '30']);
    });
  });

  it('judges nothing by a bound of its own: the coarsest quality there is still ends with code 0', async () => {
    const done = await go('coarsest', { flags: { ...FLAGS, spans: 'run:escape:30:3', quality: '51' } });
    expect(done.code).toBe(0);
    const q = done.result.spans.run.qualities['51'];
    expect(q.psnr.y.mean).toBeLessThan(30);
    // The noise comes out flat at that quality: blockdetect has no number for such a frame, and the record says so by a count.
    expect(q.blocks.after.frames + q.blocks.after.noNumber).toBe(3);
  });

  it('marks a run that is not at formats.film and tiers.film as a proof of the wiring, in the record', async () => {
    const config = configOf();
    const tier = Object.keys(config.tiers).find((name) => name !== 'film');
    const byFormat = await go('wiring-format', { flags: { ...FLAGS, spans: 'murk:flooded:4:2', quality: '23', format: 'small' } });
    expect(byFormat.result.atDeliverySettings).toBe(false);
    expect(byFormat.result.drawnAt).toContain(WIRING_WORDS);
    expect(byFormat.result).toMatchObject({ format: 'small', tier: 'film' });
    const byTier = await go('wiring-tier', { flags: { ...FLAGS, spans: 'murk:flooded:4:2', quality: '23', tier } });
    expect(byTier.result.atDeliverySettings).toBe(false);
    expect(byTier.result.drawnAt).toContain(WIRING_WORDS);
    expect(byTier.page.calls.open[0].tier).toBe(tier);
    expect(byTier.code).toBe(0);
    // A span measured at another tier does not stand for the film's: the same folder at the film's tier draws again.
    const film = await go('wiring-tier', { flags: { ...FLAGS, spans: 'murk:flooded:4:2', quality: '23' } });
    expect(film.page.calls.draw).toEqual([4, 5]);
    expect(film.result.atDeliverySettings).toBe(true);
  });

  it('measures at the config\'s own quality once it names one, and refuses the flag then before a page is opened', async () => {
    const named = configOf((config) => { config.tools.film.quality = 21; });
    const page = standIn();
    await expect(go('named', { config: named, page })).rejects.toThrow(/--quality is refused: the config names the quality of the film \(tools\.film\.quality reads 21\)/);
    expect(page.calls.open).toEqual([]);
    const { quality, ...rest } = FLAGS;
    const done = await go('named', { config: named, flags: { ...rest, spans: 'murk:flooded:4:2' } });
    expect(done.result.quality).toMatchObject({ from: 'tools.film.quality', values: [21] });
    expect(Object.keys(done.result.spans.murk.qualities)).toEqual(['21']);
  });

  it('names the number that this machine\'s ffmpeg cannot measure and why, measures the rest, and ends with a code that is not 0', async () => {
    // A stand-in for a machine whose ffmpeg lacks the ssim filter: its own list of filters without that row.
    const without = filtersText().split('\n').filter((row) => !/^\s*\S+\s+ssim\s/.test(row)).join('\n');
    expect(filtersIn(filtersText()).has('ssim')).toBe(true);
    expect(filtersIn(without).has('ssim')).toBe(false);
    const said = [];
    const done = await go('lacks', { flags: { ...FLAGS, spans: 'murk:flooded:4:3', quality: '23' }, filters: () => without, say: (line) => said.push(line) });
    expect(done.code).not.toBe(0);
    expect(done.result.notMeasured).toEqual([{ number: FILTERS.ssim, why: 'this machine\'s ffmpeg has no filter named ssim' }]);
    const q = done.result.spans.murk.qualities['23'];
    expect(q.ssim).toBeNull();
    expect(q.notMeasured).toEqual([{ number: 'ssim', why: 'this machine\'s ffmpeg has no filter named ssim' }]);
    expect(q.psnr.frames).toBe(3);
    expect(q.blocks.after.frames).toBe(3);
    expect(q.difference.meanAbsolute.frames).toBe(3);
    expect(q.banding.framesRead).toBe(3);
    expect(done.result.spans.murk.secondsAFrame.whole.frames).toBe(3);
    expect(said.some((line) => /NOT MEASURED on this machine: .*SSIM.*no filter named ssim/.test(line))).toBe(true);
    // The same on a machine that lacks blockdetect: the blockiness is the number named.
    const noBlocks = filtersText().split('\n').filter((row) => !/^\s*\S+\s+blockdetect\s/.test(row)).join('\n');
    const other = await go('lacks-blocks', { flags: { ...FLAGS, spans: 'murk:flooded:4:2', quality: '23' }, filters: () => noBlocks });
    expect(other.code).not.toBe(0);
    expect(other.result.spans.murk.qualities['23'].blocks).toBeNull();
    expect(other.result.spans.murk.qualities['23'].ssim.frames).toBe(2);
  });

  it('stops in words, before a page is opened, where the disk holds less free than work.freeDiskGb', async () => {
    const config = configOf();
    const page = standIn();
    await expect(go('disk', { page, config, freeGb: () => config.work.freeDiskGb - 1 })).rejects.toThrow(new RegExp(`${config.work.freeDiskGb} GB`));
    expect(page.calls.open).toEqual([]);
    expect(existsSync(rootPath(folderOf('disk')))).toBe(false);
  });

  it('stops at the frame where the disk runs low, and closes the page', async () => {
    const config = configOf();
    const page = standIn();
    let asked = 0;
    // The disk is asked before the page, before the span and before each frame: it runs low before the third frame.
    await expect(go('disk-mid', { page, config, freeGb: () => { asked += 1; return asked > 4 ? 1 : 500; } })).rejects.toThrow(/GB/);
    expect(page.calls.draw).toEqual([4, 5]);
    expect(page.calls.closed).toBe(1);
  });

  it('refuses before a page is opened: an unknown flag, no take, no span, a span outside its unit', async () => {
    const refused = async (flags, words) => { const page = standIn(); await expect(go('refused', { flags, page })).rejects.toThrow(words); expect(page.calls.open).toEqual([]); };
    await refused({ ...FLAGS, bound: '8' }, /stress knows no flag --bound/);
    await refused({ ...FLAGS, walk: undefined }, /give the take of the walk with --walk/);
    await refused({ ...FLAGS, spans: undefined }, /give the spans to measure/);
    await refused({ ...FLAGS, spans: 'murk:flooded:18:6' }, /do not lie in flooded/);
    await refused({ ...FLAGS, format: 'window' }, /--format takes a format of the config/);
    expect(existsSync(rootPath(folderOf('refused')))).toBe(false);
  });

  it('takes the doors of every tool: no frame of a page that keeps the heavy test scene, or of a preset that is not built', async () => {
    const scene = standIn({ world: { reachedBy: { world: 'scene=world' }, state: true, drawn: false } });
    await expect(go('doors', { page: scene })).rejects.toThrow(/the page did not put the world behind the frame interface/);
    expect(scene.calls.draw).toEqual([]);
    expect(scene.calls.closed).toBe(1);
    const unbuilt = standIn({ loaded: { presetBuilt: false, presetLacks: 'no floor stands under the start' } });
    await expect(go('doors', { page: unbuilt })).rejects.toThrow(PresetNotBuilt);
    expect(unbuilt.calls.draw).toEqual([]);
    const short = standIn({ loaded: { inputsHandled: 1 } });
    await expect(go('doors', { page: short })).rejects.toThrow(/the page handled 1 of the take's 3 inputs/);
    expect(short.calls.draw).toEqual([]);
  });

  it('reads the spans from a file given by path', async () => {
    mkdirSync(rootPath(folderOf('by-file')), { recursive: true });
    const path = rootPath(folderOf('by-file'), 'spans.json');
    writeFileSync(path, JSON.stringify({ spans: [{ name: 'murk', unit: 'flooded', first: 2, count: 2 }] }));
    const { spans, ...rest } = FLAGS;
    const done = await go('by-file', { flags: { ...rest, quality: '23', 'spans-file': path } });
    expect(done.page.calls.draw).toEqual([2, 3]);
    expect(Object.keys(done.result.spans)).toEqual(['murk']);
  });
});

describe('the command as it stands in the tree', () => {
  const tool = readFileSync(rootPath('tools', 'stress.mjs'), 'utf8');
  const lib = readFileSync(rootPath('tools', 'lib', 'stress-run.mjs'), 'utf8');

  it('draws the site only where dist/ was built from the tree\'s head, as the other tools do', () => {
    expect(tool).toMatch(/runStress\(\{ flags, capture: captureOfHead\(capture\), readTake: readWalkTake \}\)/);
  });

  it('encodes by the film\'s own line of arguments, and holds no encoder setting of its own', () => {
    expect(lib).toMatch(/run\('ffmpeg', encodeArgs\(\{ settings, frames: /);
    for (const text of [tool, lib, readFileSync(rootPath('tools', 'lib', 'stress-core.mjs'), 'utf8')]) expect(text).not.toMatch(/-crf|libx264|-preset\b|yuv420p/);
  });

  it('holds no bound of seconds, and starts no browser of its own', () => {
    expect(tool).not.toMatch(/maxSeconds|secondsAtMost|tooSlow/);
    for (const text of [tool, lib]) expect(text).not.toMatch(/playwright|chromium|swiftshader/i);
  });
});
