// What `npm run seq` works out before a frame is drawn. Nothing is drawn here and no program is started.
import { describe, expect, it } from 'vitest';
import { readConfig } from '../../tools/lib/config.mjs';
import { roughCutNumbers } from '../../tools/lib/animatic-core.mjs';
import { previewName } from '../../tools/lib/cut-core.mjs';
import { blockoutPlan, encodeArgs, frameName, routeAreas, runOf, seqSettings, takeFaults } from '../../tools/lib/seq-core.mjs';

const config = readConfig();
const settings = seqSettings(config);
const areas = routeAreas(config);
const copy = () => JSON.parse(JSON.stringify(config));

describe('what seq reads of the config', () => {
  it('reads the folder, the tier, the size, the clock and the name of the preview from the config', () => {
    const format = config.formats[config.tools.seq.format];
    expect(settings).toEqual({
      folder: config.tools.seq.folder, tier: config.tools.seq.tier, format: config.tools.seq.format, width: format.width, height: format.height, fps: config.clock.captureFps,
      ticksPerFrame: config.clock.tickHz / config.clock.captureFps, secondsPerArea: config.tools.seq.blockout.secondsPerArea,
      pattern: config.export.files[config.tools.seq.blockout.file],
    });
    expect(config.tools.seq.note).toMatch(/starting/);
  });
  it('names the preview of the blockout walk by the pattern of export, with its number and its size', () => {
    const name = previewName(settings.pattern, '03');
    expect(name.startsWith(config.export.pattern.split(' - ')[0])).toBe(true);
    expect(name).toContain(' 03 ');
    expect(name).toContain(`${settings.width}x${settings.height}`);
    expect(name).not.toContain('<');
  });
  it('names what the config does not hold', () => {
    let changed = copy(); delete changed.tools.seq.blockout.secondsPerArea;
    expect(() => seqSettings(changed)).toThrow(/tools\.seq\.blockout\.secondsPerArea/);
    changed = copy(); changed.tools.seq.tier = 'no such tier';
    expect(() => seqSettings(changed)).toThrow(/tools\.seq\.tier/);
    changed = copy(); changed.tools.seq.blockout.file = 'no such file';
    expect(() => seqSettings(changed)).toThrow(/tools\.seq\.blockout\.file/);
    changed = copy(); changed.formats[config.tools.seq.format].fps += 1;
    expect(() => seqSettings(changed)).toThrow(/clock\.captureFps/);
  });
});

describe('the areas of the route', () => {
  it('are the units that are one area of their own, once each, in the order of units', () => {
    const order = Object.keys(config.units);
    expect(areas.length).toBeGreaterThan(1);
    expect(new Set(areas.map((a) => a.area)).size).toBe(areas.length);
    expect(areas.map((a) => a.unit)).toEqual([...areas.map((a) => a.unit)].sort((a, b) => order.indexOf(a) - order.indexOf(b)));
    for (const a of areas) expect(String(config.units[a.unit].area)).toBe(a.area);
    // A unit that spans areas, or shares one with a unit ahead of it, is no area of the route.
    for (const [unit, body] of Object.entries(config.units)) {
      if (areas.some((a) => a.unit === unit)) continue;
      expect(/[, ]|^all$/.test(String(body.area)) || areas.some((a) => a.area === String(body.area))).toBe(true);
    }
  });
});

describe('a run of frames', () => {
  it('holds count frames from its first', () => {
    expect(runOf({ from: 30, count: 12 })).toEqual({ from: 30, count: 12 });
    expect(runOf({ count: 1, takeFrames: 1 })).toEqual({ from: 0, count: 1 });
  });
  it('is refused when it is no run or leaves the take', () => {
    expect(() => runOf({ from: -1, count: 2 })).toThrow();
    expect(() => runOf({ from: 0, count: 0 })).toThrow();
    expect(() => runOf({ from: 0, count: Number.NaN })).toThrow();
    expect(() => runOf({ from: 10, count: 5, takeFrames: 14 })).toThrow(/holds 14 frames/);
  });
  it('names its files by their place in what is written', () => {
    expect(frameName(0)).toBe('frame-000000.png');
    expect(frameName(1319)).toBe('frame-001319.png');
  });
});

describe('a take', () => {
  it('is read as the frame interface reads one', () => {
    expect(takeFaults({ preset: 'start', seed: config.seed, inputs: [{ tick: 0 }, { tick: 0 }, { tick: 7 }], frames: 30 })).toEqual([]);
    expect(takeFaults({})).toEqual([]);
  });
  it('is refused with its faults named', () => {
    expect(takeFaults(null).length).toBe(1);
    expect(takeFaults({ inputs: [{ tick: 4 }, { tick: 3 }] }).join(' ')).toMatch(/before the one ahead/);
    expect(takeFaults({ inputs: [{}] }).join(' ')).toMatch(/no tick number/);
    expect(takeFaults({ frames: 0, seed: -1, preset: 3, inputs: 'x' }).length).toBe(4);
  });
});

describe('the plan of the preview of the blockout walk', () => {
  const count = Math.round(settings.secondsPerArea * settings.fps);
  const entries = areas.map((a, i) => ({ unit: a.unit, tick: i * 1000 + 1 }));
  it('gives every area of the route the seconds of the config from the tick the walker first enters it, in the order of the route', () => {
    const plan = blockoutPlan({ settings, areas, entries: [...entries].reverse() });
    expect(plan.standIn).toBe(false);
    expect(plan.runs.map((r) => r.unit)).toEqual(areas.map((a) => a.unit));
    plan.runs.forEach((run, i) => {
      expect(run.count).toBe(count);
      // The first frame at or after the tick.
      expect(run.from * settings.ticksPerFrame).toBeGreaterThanOrEqual(entries[i].tick);
      expect((run.from - 1) * settings.ticksPerFrame).toBeLessThan(entries[i].tick);
    });
    expect(plan.frames).toBe(areas.length * count);
    expect(plan.seconds).toBe(areas.length * settings.secondsPerArea);
  });
  it('without a walk lays the runs one after another from frame 0 and says it is a stand-in', () => {
    const plan = blockoutPlan({ settings, areas });
    expect(plan.standIn).toBe(true);
    expect(plan.runs.map((r) => r.from)).toEqual(areas.map((_, i) => i * count));
  });
  it('refuses a report that leaves an area out, enters an area before the one ahead of it, or ends before a run does', () => {
    expect(() => blockoutPlan({ settings, areas, entries: entries.slice(1) })).toThrow(new RegExp(areas[0].unit));
    const swapped = entries.map((e, i) => (i === 1 ? { ...e, tick: 0 } : e));
    expect(() => blockoutPlan({ settings, areas, entries: swapped })).toThrow(/before the area ahead/);
    expect(() => blockoutPlan({ settings, areas, entries, takeFrames: 10 })).toThrow(/holds 10 frames/);
    expect(() => blockoutPlan({ settings, areas, entries: entries.map((e) => ({ ...e, tick: 1.5 })) })).toThrow(/no whole tick/);
    expect(() => blockoutPlan({ settings, areas, secondsPerArea: 0 })).toThrow(/less than one frame/);
  });
});

describe('the encoder of the preview', () => {
  it('is started with the filter, the preset, the quality, the threads and the x264 setting of the rough cut, read from film.roughCut', () => {
    const numbers = roughCutNumbers(config);
    const args = encodeArgs({ numbers, fps: settings.fps, frames: 'in/frame-%06d.png', to: 'out.mp4' });
    const after = (flag) => args[args.indexOf(flag) + 1];
    expect(after('-vf')).toBe(config.film.roughCut.encoder.filter);
    expect(after('-preset')).toBe(config.film.roughCut.encoder.preset);
    expect(after('-crf')).toBe(String(config.film.roughCut.quality));
    expect(after('-threads')).toBe(String(config.film.roughCut.encoder.threads));
    expect(after('-x264-params')).toBe(`aq-mode=${config.film.roughCut.encoder.aqMode}`);
    expect(after('-framerate')).toBe(String(config.clock.captureFps));
    expect(args[args.length - 1]).toBe('out.mp4');
    // Nothing is drawn across a frame: the one filter is the rough cut's own, which draws nothing.
    expect(args.filter((a) => a === '-vf' || a === '-filter_complex' || a === '-filter:v').length).toBe(1);
    expect(args.join(' ')).not.toMatch(/drawtext|drawbox|drawgrid|overlay/);
  });
});
