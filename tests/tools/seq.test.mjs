// What `npm run seq` works out before a frame is drawn. Nothing is drawn here and no program is started.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { readToolState } from '../../tools/lib/record.mjs';
import { roughCutNumbers } from '../../tools/lib/animatic-core.mjs';
import { previewName } from '../../tools/lib/cut-core.mjs';
import { WORLD_ADDRESS } from '../../tools/lib/preset-core.mjs';
import { START_PRESET } from '../../src/capture/presets.ts';
import { blockoutPlan, diskFigure, encodeArgs, motionPlan, motionSettings, frameName, routeAreas, runOf, seqSettings, sharedFrames, takeFaults, takeFormatOf, walkTakeOf, worldFaults } from '../../tools/lib/seq-core.mjs';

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
      pattern: config.export.files[config.tools.seq.blockout.file], trialFile: config.tools.seq.blockout.trialFile,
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
    changed = copy(); delete changed.tools.seq.blockout.trialFile;
    expect(() => seqSettings(changed)).toThrow(/tools\.seq\.blockout\.trialFile/);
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
    expect(takeFaults({ preset: START_PRESET, seed: config.seed, inputs: [{ tick: 0 }, { tick: 0 }, { tick: 7 }], frames: 30 })).toEqual([]);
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
  it('ends a part where the next area\'s part begins: no frame of the take twice, nothing padded, the shorter part named', () => {
    const ticks = (frame) => frame * settings.ticksPerFrame;
    const three = areas.slice(0, 3);
    const framesOf = (plan) => plan.runs.flatMap((run) => Array.from({ length: run.count }, (_, k) => run.from + k));
    // Three areas entered `count` frames apart: each gets the seconds asked, and nothing is short.
    const apart = blockoutPlan({ settings, areas: three, entries: three.map((a, i) => ({ unit: a.unit, tick: ticks(i * count) })) });
    expect(apart.short).toEqual([]);
    expect(apart.shared).toEqual([]);
    expect(apart.runs.map((r) => r.count)).toEqual([count, count, count]);
    // The second entered one frame sooner: the first part ends there, one frame shorter, and is named.
    const near = blockoutPlan({ settings, areas: three, entries: three.map((a, i) => ({ unit: a.unit, tick: ticks(i === 1 ? count - 1 : i * count) })) });
    expect(near.runs.map((r) => r.count)).toEqual([count - 1, count, count]);
    expect(near.short).toEqual([{ unit: three[0].unit, next: three[1].unit, frames: count - 1, seconds: (count - 1) / settings.fps, askedSeconds: count / settings.fps }]);
    expect(near.shared).toEqual([]);
    expect(near.frames).toBe(3 * count - 1);
    expect(near.seconds).toBe((3 * count - 1) / settings.fps);
    // Every frame of the plan is one frame of the take, in the take's order, once.
    const drawn = framesOf(near);
    expect(new Set(drawn).size).toBe(drawn.length);
    expect([...drawn].sort((a, b) => a - b)).toEqual(drawn);
    // Two areas entered at one frame: the first has no frame left, is no run, and is named with 0 frames.
    const same = blockoutPlan({ settings, areas: three, entries: three.map((a, i) => ({ unit: a.unit, tick: ticks(i === 0 ? 0 : (i - 1) * count) })) });
    expect(same.runs.map((r) => r.unit)).toEqual([three[1].unit, three[2].unit]);
    expect(same.short).toEqual([{ unit: three[0].unit, next: three[1].unit, frames: 0, seconds: 0, askedSeconds: count / settings.fps }]);
    // What the plan is held to: frames that two runs would share are found where a plan is not made this way.
    expect(sharedFrames([{ unit: 'a', from: 5, count }, { unit: 'b', from: 5, count }])).toEqual([{ unit: 'a', next: 'b', frames: count }]);
    expect(sharedFrames([{ unit: 'a', from: 0, count }, { unit: 'b', from: count - 1, count }])).toEqual([{ unit: 'a', next: 'b', frames: 1 }]);
    expect(sharedFrames([{ unit: 'a', from: 0, count }])).toEqual([]);
  });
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
  it('ends the last part where the take ends: shorter and named like any shorter part, nothing padded, no frame past the take', () => {
    const ticks = (frame) => frame * settings.ticksPerFrame;
    const three = areas.slice(0, 3);
    const entries3 = three.map((a, i) => ({ unit: a.unit, tick: ticks(i * count) }));
    const last = three[2].unit;
    // The take ends one frame short of the last part's seconds: the part ends there and is named, with no next area.
    const takeFrames = 3 * count - 1;
    const plan = blockoutPlan({ settings, areas: three, entries: entries3, takeFrames, whole: true });
    expect(plan.runs.map((r) => r.count)).toEqual([count, count, count - 1]);
    expect(plan.short).toEqual([{ unit: last, next: null, takeEnds: true, frames: count - 1, seconds: (count - 1) / settings.fps, askedSeconds: count / settings.fps }]);
    expect(plan.frames).toBe(takeFrames);
    const lastRun = plan.runs.at(-1);
    expect(lastRun.from + lastRun.count).toBe(takeFrames);
    expect(plan.shared).toEqual([]);
    // One frame of the take left for the last part: one frame, a run still.
    const one = blockoutPlan({ settings, areas: three, entries: entries3, takeFrames: 2 * count + 1 });
    expect(one.runs.at(-1)).toMatchObject({ unit: last, from: 2 * count, count: 1 });
    expect(one.short).toEqual([{ unit: last, next: null, takeEnds: true, frames: 1, seconds: 1 / settings.fps, askedSeconds: count / settings.fps }]);
    // A take that is long enough: the seconds asked, and nothing named.
    const long = blockoutPlan({ settings, areas: three, entries: entries3, takeFrames: 3 * count });
    expect(long.runs.map((r) => r.count)).toEqual([count, count, count]);
    expect(long.short).toEqual([]);
    // An area the walker is said to enter at or past the take's end is a fault of the file: no part of no frame is made up for it.
    expect(() => blockoutPlan({ settings, areas: three, entries: entries3, takeFrames: 2 * count })).toThrow(new RegExp(`enters ${last} at tick ${ticks(2 * count)}, frame ${2 * count}; the take holds ${2 * count} frames`));
    // The plan that is not the last part's: a part between two areas still ends at the next one, named with it.
    const near = blockoutPlan({ settings, areas: three, entries: entries3.map((e, i) => (i === 2 ? { ...e, tick: ticks(2 * count - 1) } : e)), takeFrames });
    expect(near.short.map((s) => [s.unit, s.next, s.takeEnds ?? false])).toEqual([[three[1].unit, last, false]]);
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

describe('the plan of a motion clip', () => {
  it('is one run: every frame of the take from its first to its last, with the areas the take enters beside it', () => {
    const plan = motionPlan({ settings, entries: [{ unit: areas[0].unit, tick: 0 }, { unit: areas[1].unit, tick: 40 }], takeFrames: 597 });
    expect(plan.runs).toEqual([{ unit: null, areas: [areas[0].unit, areas[1].unit], from: 0, count: 597 }]);
    expect(plan.frames).toBe(597);
    expect(plan.seconds).toBe(597 / settings.fps);
    expect(plan.shared).toEqual([]);
    expect(() => motionPlan({ settings, entries: [], takeFrames: null })).toThrow(/names no whole number of frames/);
    expect(() => motionPlan({ settings, entries: [], takeFrames: 0 })).toThrow(/names no whole number of frames/);
  });
  it('takes the name of its file and of a trial from the config, and names what the config does not hold', () => {
    expect(motionSettings(config)).toEqual({ pattern: config.export.files[config.tools.seq.motion.file], trialFile: config.tools.seq.motion.trialFile });
    expect(previewName(motionSettings(config).pattern, '03')).toBe(config.export.files[config.tools.seq.motion.file].replace('<NN>', '03'));
    let changed = copy(); delete changed.tools.seq.motion;
    expect(() => motionSettings(changed)).toThrow(/tools\.seq\.motion\.file.*tools\.seq\.motion\.trialFile/);
    changed = copy(); changed.tools.seq.motion.file = 'noSuchFile';
    expect(() => motionSettings(changed)).toThrow(/tools\.seq\.motion\.file \(a key of export\.files\)/);
  });
});

describe('the take the walk writes beside its report', () => {
  // A made-up name: the reader holds none of its own, the caller hands in the walk's.
  const format = 'made-up-take/7';
  const input = (tick) => ({ tick, head: { p: [0, 1.65, 0], q: [0, 0, 0, 1] }, move: { forward: 1, right: 0, run: false }, turnDeg: 0 });
  const file = (over = {}) => ({
    record: { tool: 'walk' }, format, list: 'out/work/walk/lists/a-list.json',
    take: { preset: START_PRESET, seed: config.seed, inputs: [input(0), input(5), input(40)], frames: 900 },
    areas: [{ unit: areas[0].unit, tick: 0 }, { unit: areas[1].unit, tick: 120 }],
    ...over,
  });

  it('is read whole: the take as loadTake takes it, the first ticks, the name of its list', () => {
    const made = file();
    const read = walkTakeOf(made, { format, name: 'a.take.json' });
    expect(read.take).toBe(made.take);
    expect(read.entries).toEqual(made.areas);
    expect(read.list).toBe(made.list);
    expect(takeFaults(read.take)).toEqual([]);
  });

  it('is refused in words when it carries another format name, or none', () => {
    const report = config.tools.gate.phase2.walkReportFormat;
    expect(() => walkTakeOf(file({ format: report }), { format, name: 'a.report.json' })).toThrow(`a.report.json is not the file this tool reads: its format is "${report}", and the take the walk writes beside its report is "${format}"`);
    expect(() => walkTakeOf(file({ format: undefined }), { format })).toThrow(/it names no format/);
    expect(() => walkTakeOf(file({ format: `${format}0` }), { format })).toThrow(/is not the file this tool reads/);
    expect(() => walkTakeOf([], { format })).toThrow(/holds no object/);
    expect(() => walkTakeOf(file(), { format: '' })).toThrow(/was not handed in/);
  });

  it('is refused with its faults named when the take or the areas are not as the walk writes them', () => {
    const faultsOf = (over) => { try { walkTakeOf(file(over), { format }); return ''; } catch (error) { return error.message; } };
    expect(faultsOf({ take: { preset: START_PRESET, seed: 1, inputs: [], frames: 10 } })).toMatch(/holds no inputs/);
    expect(faultsOf({ take: { preset: START_PRESET, seed: 1, inputs: [input(3)], frames: 10 } })).toMatch(/first input is at tick 3/);
    expect(faultsOf({ take: { preset: START_PRESET, seed: 1, inputs: [input(0)] } })).toMatch(/names no count of frames/);
    expect(faultsOf({ take: { preset: START_PRESET, seed: 1, inputs: [input(0), input(9), input(4)], frames: 10 } })).toMatch(/before the one ahead of it/);
    expect(faultsOf({ take: undefined })).toMatch(/a take is an object/);
    expect(faultsOf({ areas: [] })).toMatch(/areas is a list/);
    expect(faultsOf({ areas: [{ tick: 0 }] })).toMatch(/area 0 names no unit/);
    expect(faultsOf({ areas: [{ unit: areas[0].unit, tick: 1.5 }] })).toMatch(/no whole tick/);
    expect(faultsOf({ areas: [{ unit: areas[0].unit, tick: 9 }, { unit: areas[1].unit, tick: 3 }] })).toMatch(/in order of entry/);
    expect(faultsOf({ areas: [{ unit: areas[0].unit, tick: 0 }, { unit: areas[0].unit, tick: 3 }] })).toMatch(/stands twice/);
    expect(faultsOf({})).toBe('');
  });

  it('takes its format name from the walk\'s own module, and says so when the walk names none', () => {
    expect(takeFormatOf({ TAKE_FORMAT: format })).toBe(format);
    expect(takeFormatOf({})).toBeNull();
    expect(takeFormatOf({ TAKE_FORMAT: '' })).toBeNull();
    expect(takeFormatOf(undefined)).toBeNull();
  });

  it('plans the areas a take enters when it walks a part of the route, and names the rest; the preview wants them all', () => {
    const read = walkTakeOf(file(), { format });
    const part = blockoutPlan({ settings, areas, entries: read.entries, takeFrames: read.take.frames, whole: false });
    expect(part.runs.map((r) => r.unit)).toEqual([areas[0].unit, areas[1].unit]);
    expect(part.runs[1].from).toBe(Math.ceil(120 / settings.ticksPerFrame));
    expect(part.notEntered).toEqual(areas.slice(2).map((a) => a.unit));
    expect(part.standIn).toBe(false);
    expect(() => blockoutPlan({ settings, areas, entries: read.entries, takeFrames: read.take.frames })).toThrow(/names no first tick for/);
    expect(() => blockoutPlan({ settings, areas, entries: [{ unit: 'no-such-area', tick: 0 }], whole: false })).toThrow(/no area of the route/);
  });
});

describe('what the page answers to the take of a walk', () => {
  const query = { scene: WORLD_ADDRESS.scene };
  const world = { drawn: true, state: true, drawings: [], reachedBy: { world: 'scene=world', testscene: 'scene=testscene' } };
  const take = { preset: START_PRESET, seed: 1, inputs: [{ tick: 0 }, { tick: 4 }], frames: 30 };
  const loaded = { inputs: 2, inputsHandled: 2, frames: 30, scene: WORLD_ADDRESS.scene };

  it('passes where the page draws the world and handled every input', () => {
    expect(worldFaults({ world, query })).toEqual([]);
    expect(worldFaults({ world, query, loaded, take })).toEqual([]);
  });

  it('never passes by silence: a page that kept the test scene, has no state, or handled no input is named', () => {
    expect(worldFaults({ world: undefined, query }).join(' ')).toMatch(/says nothing of which scene/);
    expect(worldFaults({ world: { ...world, drawn: false }, query }).join(' ')).toMatch(/kept the heavy test scene/);
    expect(worldFaults({ world: { ...world, state: false, drawn: false }, query }).join(' ')).toMatch(/no state of the world/);
    expect(worldFaults({ world: { ...world, reachedBy: { world: 'place=world' } }, query }).join(' ')).toMatch(/reaches the world by "place=world"/);
    expect(worldFaults({ world: { ...world, reachedBy: {} }, query }).join(' ')).toMatch(/names no address for the world/);
    expect(worldFaults({ world, query: {} }).join(' ')).toMatch(/the address asked for ""/);
    expect(worldFaults({ world, query, loaded: { ...loaded, inputsHandled: 0 }, take }).join(' ')).toMatch(/handled 0 of the take's 2 inputs/);
    expect(worldFaults({ world, query, loaded: { ...loaded, inputs: 1, inputsHandled: 1 }, take })).toHaveLength(2);
    expect(worldFaults({ world, query, loaded: { ...loaded, frames: null }, take }).join(' ')).toMatch(/the file names 30/);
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
    // The whole line: ffmpeg's own flags in their order, and after each flag the word of the config. The words of
    // the file stand in tools.animatic.file and nowhere else, this test included.
    const lineOf = (from) => {
      const r = from.film.roughCut;
      const f = from.tools.animatic.file;
      return [
        '-v', 'error', '-y', '-framerate', String(settings.fps), '-start_number', '0', '-i', 'in/frame-%06d.png',
        '-an', '-vf', r.encoder.filter, '-c:v', f.encoder, '-preset', r.encoder.preset, '-crf', String(r.quality),
        '-x264-params', `aq-mode=${r.encoder.aqMode}`, '-threads', String(r.encoder.threads), '-pix_fmt', f.pixelFormat,
        '-colorspace', f.colour.space, '-color_primaries', f.colour.primaries, '-color_trc', f.colour.transfer, '-color_range', f.colour.range,
        ...f.plain, '-movflags', f.start, 'out.mp4',
      ];
    };
    expect(args).toEqual(lineOf(config));
    // Another word in the config is another word for ffmpeg, in the same place of the same line; no other word moves.
    const other = structuredClone(config);
    const file = other.tools.animatic.file;
    const another = (word) => `another-${word}`;
    file.encoder = another(file.encoder); file.pixelFormat = another(file.pixelFormat); file.start = another(file.start); file.plain = [...file.plain].reverse();
    for (const key of Object.keys(file.colour)) file.colour[key] = another(`${key}-${file.colour[key]}`);
    other.film.roughCut.encoder.preset = another(other.film.roughCut.encoder.preset);
    const changed = encodeArgs({ numbers: roughCutNumbers(other), fps: settings.fps, frames: 'in/frame-%06d.png', to: 'out.mp4' });
    expect(changed).toEqual(lineOf(other));
    expect(changed).toHaveLength(args.length);
    // The encoder, the preset, the pixel format, the four words of the colour, the start, and each word of the plain list that the turn moved.
    const before = config.tools.animatic.file;
    const moved = file.plain.filter((word, i) => word !== before.plain[i]).length;
    expect(moved).toBeGreaterThan(0);
    expect(changed.filter((word, i) => word !== args[i])).toHaveLength(4 + Object.keys(before.colour).length + moved);
    // Nothing is drawn across a frame: the one filter is the rough cut's own, which draws nothing.
    expect(args.filter((a) => a === '-vf' || a === '-filter_complex' || a === '-filter:v').length).toBe(1);
    expect(args.join(' ')).not.toMatch(/drawtext|drawbox|drawgrid|overlay/);
  });
});

const hasDist = existsSync(rootPath('dist', 'index.html'));
const notRun = hasDist ? '' : ' (NOT RUN here: dist/ is not built; make it with: npm run build)';
describe('the disk rule of a run of frames', () => {
  const need = config.work.freeDiskGb;
  it('takes the machine\'s own figure, or one handed in for a test; a figure under the number is refused in the rule\'s words, and a preview takes none', () => {
    expect(diskFigure({ flag: undefined, need })).toEqual({ handed: false, need, free: null });
    expect(diskFigure({ flag: String(need), need })).toEqual({ handed: true, need, free: need });
    expect(() => diskFigure({ flag: String(need - 0.5), need })).toThrow(new RegExp(`Free disk is ${(need - 0.5).toFixed(1)} GB and a render needs ${need} GB \\(work\\.freeDiskGb\\)\\. Nothing was drawn\\.`));
    expect(() => diskFigure({ flag: String(need), need, preview: true })).toThrow(/not taken for a preview/);
    expect(diskFigure({ flag: undefined, need, preview: true })).toEqual({ handed: false, need, free: null });
    for (const flag of [true, '', 'much', '-1']) expect(() => diskFigure({ flag, need })).toThrow(/takes a number of GB that is not negative/);
    expect(() => diskFigure({ flag: '1', need: undefined })).toThrow(/work\.freeDiskGb/);
  });
  it('takes a handed figure at the tier a test draws at only: a run of frames at another tier reads the machine\'s own disk', () => {
    const testTier = config.tools.seq.tier;
    const others = Object.keys(config.tiers).filter((name) => typeof config.tiers[name] === 'object' && name !== testTier);
    expect(others.length).toBeGreaterThan(0);
    expect(diskFigure({ flag: String(need), need, tier: testTier, testTier })).toEqual({ handed: true, need, free: need });
    for (const tier of others) {
      expect(() => diskFigure({ flag: String(need), need, tier, testTier })).toThrow(new RegExp(`--free-disk-gb is taken at the ${testTier} tier only \\(tools\\.seq\\.tier\\).*frames of the ${tier} tier`));
      // Without the flag the run of that tier goes on to the machine's own figure.
      expect(diskFigure({ flag: undefined, need, tier, testTier })).toEqual({ handed: false, need, free: null });
    }
  });
  it('the command refuses a handed figure for a run of frames at another tier, before a folder is made or a page opened', () => {
    const testTier = config.tools.seq.tier;
    const other = Object.keys(config.tiers).find((name) => typeof config.tiers[name] === 'object' && name !== testTier);
    const name = 'test-disk-figure-at-another-tier';
    const run = spawnSync(process.execPath, [rootPath('tools', 'seq.mjs'), '--from', '0', '--count', '1', '--tier', other, '--name', name, '--free-disk-gb', String(need)], { cwd: rootPath(), encoding: 'utf8' });
    expect(run.status).not.toBe(0);
    expect(run.stderr).toMatch(new RegExp(`--free-disk-gb is taken at the ${testTier} tier only`));
    expect(existsSync(rootPath(config.tools.seq.folder, name))).toBe(false);
  });
  it('stands in the command: where no figure is handed in, the machine\'s own disk is read by the capture\'s check, after the refusals in words and before a folder is cleared', () => {
    const tool = readFileSync(rootPath('tools', 'seq.mjs'), 'utf8');
    const rule = tool.indexOf('else { checkFreeDisk(config);');
    expect(rule).toBeGreaterThan(-1);
    expect(tool.match(/checkFreeDisk\(/g)).toHaveLength(1);
    expect(rule).toBeGreaterThan(tool.indexOf('const faults = takeFaults(take);'));
    expect(rule).toBeLessThan(tool.indexOf('rmSync(framesDir'));
    expect(rule).toBeLessThan(tool.indexOf('await openShowcase('));
  });
});

describe('npm run seq -- --blockout --walk <file> --check, on the built page', () => {
  const scratch = rootPath('out', 'work', 'scratch', 'seq-test');
  afterAll(() => rmSync(scratch, { recursive: true, force: true }));
  const seq = (flags) => spawnSync(process.execPath, [rootPath('tools', 'seq.mjs'), ...flags], { cwd: rootPath(), encoding: 'utf8' });
  // A run that reaches the page is handed the figure of the disk rule, so that it does not rest on the disk of the
  // machine the test runs on. A run that is refused in words before it is given none: it never comes to the rule.
  const enoughDisk = ['--free-disk-gb', String(config.work.freeDiskGb)];
  // A take file made by code, as the walk writes one: the walker stands at the start, the hands apart, for as long as
  // one area is given in the preview (a check plans the area's whole run and draws its first frame).
  const frames = settings.fps * config.tools.seq.blockout.secondsPerArea;
  const still = { tick: 0, head: { p: [0, 1.65, 0], q: [0, 0, 0, 1] }, hands: { main: { p: [0.22, 1.35, -0.3], q: [0, 0, 0, 1] }, other: { p: [-0.22, 1.35, -0.3], q: [0, 0, 0, 1] } }, grip: { main: false, other: false }, move: { forward: 0, right: 0, run: false }, turnDeg: 0 };
  const fileOf = (format) => ({ record: { tool: 'walk' }, format, list: 'made by tests/tools/seq.test.mjs', take: { preset: START_PRESET, seed: config.seed, inputs: [still], frames }, areas: [{ unit: areas[0].unit, tick: 0 }] });

  it.skipIf(!hasDist)(`reads a take file of the walk's format, has the page play it in the world, and says in which row of the table the page's walker stands; it writes no frame${notRun}`, async () => {
    const { TAKE_FORMAT } = await import('../../src/walk/play.ts');
    mkdirSync(scratch, { recursive: true });
    const file = join(scratch, 'stands.take.json');
    writeFileSync(file, `${JSON.stringify(fileOf(TAKE_FORMAT))}\n`);
    const folder = rootPath(settings.folder, 'blockout-check');
    rmSync(folder, { recursive: true, force: true });
    const done = seq(['--blockout', '--walk', file, '--check', ...enoughDisk]);
    expect(existsSync(join(folder, 'frames'))).toBe(false);
    if (done.status === 0) {
      // A floor lies under the start: the page took the take whole and drew the first frame of the one area.
      expect(done.stdout).toMatch(new RegExp(`took the take: 1 of 1 inputs handled, ${frames} frames, scene "${WORLD_ADDRESS.scene}", preset ${START_PRESET}, built`));
      expect(done.stdout).toMatch(new RegExp(`CHECK: the file is read and the page plays its take; the first frame of 1 areas was drawn \\(${areas[0].unit} at frame 0: the page at tick 0, its walker in the table's row \\S+\\)\\. No frame and no preview is written\\.`));
      const record = JSON.parse(readFileSync(join(folder, 'record.json'), 'utf8'));
      expect(record.check).toMatch(/no frame and no preview was written/);
      expect(record.framesDrawn).toBe(1);
      // The record names the tool's own working copy beside the page's build.
      expect(record.drawnBy).toEqual(readToolState());
      expect(record.walk.notEntered).toEqual(areas.slice(1).map((a) => a.unit));
    } else {
      // No floor under the start on this tree: one line of why, and no record of a check that was not made.
      expect(done.stderr).toMatch(new RegExp(`the preset "${START_PRESET}" is not built`));
      expect(existsSync(join(folder, 'record.json'))).toBe(false);
    }
    // 600 s, where 120 s stood: a time limit checks the machine, not the build (the lead's note n3030, point 3).
    // The case took 72 s among the others in the tools' lines of batch 81; in the look's four of Dec 7 it
    // passed 120 s under the load of the whole test and was green alone, in 58 s, as the look says.
  }, 600000);

  it.skipIf(!hasDist)(`refuses the whole preview of a take that enters one area only, and a file of another format name, each in words and with a code that is not 0${notRun}`, async () => {
    const { TAKE_FORMAT } = await import('../../src/walk/play.ts');
    mkdirSync(scratch, { recursive: true });
    const part = join(scratch, 'part.take.json');
    writeFileSync(part, `${JSON.stringify(fileOf(TAKE_FORMAT))}\n`);
    const whole = seq(['--blockout', '--walk', part, '--number', '00']);
    expect(whole.status).not.toBe(0);
    expect(whole.stderr).toMatch(new RegExp(`names no first tick for: ${areas.slice(1).map((a) => a.unit).join(', ')}`));
    const other = join(scratch, 'other.take.json');
    writeFileSync(other, `${JSON.stringify(fileOf(`${TAKE_FORMAT}-of-another-day`))}\n`);
    // Neither run is handed a figure of the disk: each is refused before the rule is asked.
    const refused = seq(['--blockout', '--walk', other, '--check']);
    expect(refused.status).not.toBe(0);
    expect(refused.stderr).toContain(`${TAKE_FORMAT}-of-another-day`);
    expect(refused.stderr).toContain(TAKE_FORMAT);
    // The disk rule holds on any machine: a figure under its number refuses the run in the rule's words, one line,
    // before a page is opened; and a preview takes no figure that was handed in.
    const folder = rootPath(settings.folder, 'blockout-check');
    rmSync(folder, { recursive: true, force: true });
    const short = seq(['--blockout', '--walk', part, '--check', '--free-disk-gb', String(config.work.freeDiskGb / 2)]);
    expect(short.status).not.toBe(0);
    expect(short.stderr.trim().split('\n')).toHaveLength(1);
    expect(short.stderr).toContain(`Free disk is ${(config.work.freeDiskGb / 2).toFixed(1)} GB and a render needs ${config.work.freeDiskGb} GB (work.freeDiskGb). Nothing was drawn.`);
    expect(existsSync(folder)).toBe(false);
    const preview = seq(['--blockout', '--number', '00', ...enoughDisk]);
    expect(preview.status).not.toBe(0);
    expect(preview.stderr).toMatch(/--free-disk-gb is not taken for a preview/);
  }, 120000);
});

describe('npm run seq, a trial on the built page: from a take file to an encoded file', () => {
  const scratch = rootPath('out', 'work', 'scratch', 'seq-trial-test');
  const names = ['seq-test-blockout-trial', 'seq-test-motion-trial'];
  // The two trials reach the page and are handed the figure of the disk rule; the refusals in words are handed none.
  const enoughDisk = ['--free-disk-gb', String(config.work.freeDiskGb)];
  const clear = () => { rmSync(scratch, { recursive: true, force: true }); for (const name of names) rmSync(rootPath(settings.folder, name), { recursive: true, force: true }); };
  afterAll(clear);
  const seq = (flags) => spawnSync(process.execPath, [rootPath('tools', 'seq.mjs'), ...flags], { cwd: rootPath(), encoding: 'utf8' });
  // A take file made by code: the walker stands at the start for three frames, the hands apart. Its list of areas is
  // this test's own: the first area from tick 0 and the second from frame 1, sooner than the part asked for (2 frames).
  // These are the fewest frames that show it: a first part cut short, a second of its whole length, the take's end.
  const asked = 2; const frames = 3; const second = 1;
  const everyFrame = Array.from({ length: frames }, (_, i) => i);
  const still = { tick: 0, head: { p: [0, 1.65, 0], q: [0, 0, 0, 1] }, hands: { main: { p: [0.22, 1.35, -0.3], q: [0, 0, 0, 1] }, other: { p: [-0.22, 1.35, -0.3], q: [0, 0, 0, 1] } }, grip: { main: false, other: false }, move: { forward: 0, right: 0, run: false }, turnDeg: 0 };
  const write = async () => {
    const { TAKE_FORMAT } = await import('../../src/walk/play.ts');
    mkdirSync(scratch, { recursive: true });
    const file = join(scratch, 'short.take.json');
    writeFileSync(file, `${JSON.stringify({ record: { tool: 'walk' }, format: TAKE_FORMAT, list: 'made by tests/tools/seq.test.mjs', take: { preset: START_PRESET, seed: config.seed, inputs: [still], frames }, areas: [{ unit: areas[0].unit, tick: 0 }, { unit: areas[1].unit, tick: second * settings.ticksPerFrame }] })}\n`);
    return file;
  };

  it.skipIf(!hasDist)(`the blockout trial ends the first part where the second begins, draws each frame of the take once and encodes them${notRun}`, async () => {
    const file = await write();
    const folder = rootPath(settings.folder, names[0]);
    const done = seq(['--blockout', '--walk', file, '--trial', '--name', names[0], '--seconds-per-area', String(asked / settings.fps), ...enoughDisk]);
    if (done.status === 0) {
      const record = JSON.parse(readFileSync(join(folder, 'record.json'), 'utf8'));
      expect(record.frames.map((f) => f.frame)).toEqual(everyFrame);
      expect(record.frames.map((f) => f.unit)).toEqual(everyFrame.map((i) => areas[i < second ? 0 : 1].unit));
      expect(record.framesSeenTwice).toEqual([]);
      expect(record.shorterParts).toEqual([{ unit: areas[0].unit, next: areas[1].unit, frames: second, seconds: second / settings.fps, askedSeconds: asked / settings.fps }]);
      expect(record.preview.measured).toMatchObject({ frames, width: settings.width, height: settings.height });
      expect(record.preview.file).toBe(`${settings.folder}/${names[0]}/${settings.trialFile}`);
      expect(existsSync(rootPath(record.preview.file))).toBe(true);
      expect(record.trial.areasDrawn).toEqual([areas[0].unit, areas[1].unit]);
      expect(done.stdout).toMatch(new RegExp(`NOTE: ${areas[0].unit} is given ${second / settings.fps} s, not ${asked / settings.fps}: the walker enters ${areas[1].unit} then, and no frame of the take is drawn twice\\.`));
    } else {
      expect(done.stderr).toMatch(new RegExp(`the preset "${START_PRESET}" is not built`));
      expect(existsSync(join(folder, 'record.json'))).toBe(false);
    }
  }, 600000);

  it.skipIf(!hasDist)(`the motion trial draws the whole take, first frame to last, under the trial's name; a motion clip without its number, and a number with a trial, are refused${notRun}`, async () => {
    const file = await write();
    const folder = rootPath(settings.folder, names[1]);
    const done = seq(['--motion', '--walk', file, '--trial', '--name', names[1], ...enoughDisk]);
    if (done.status === 0) {
      const record = JSON.parse(readFileSync(join(folder, 'record.json'), 'utf8'));
      expect(record.frames.map((f) => f.frame)).toEqual(everyFrame);
      expect(record.preview.measured).toMatchObject({ frames, width: settings.width, height: settings.height });
      expect(record.preview.file).toBe(`${settings.folder}/${names[1]}/${motionSettings(config).trialFile}`);
      expect(record.preview.plan.areasEntered).toEqual([areas[0].unit, areas[1].unit]);
      expect(record.trial.is).toMatch(/no preview/);
      expect(record.tier).toBe(settings.tier);
    } else {
      expect(done.stderr).toMatch(new RegExp(`the preset "${START_PRESET}" is not built`));
    }
    const bare = seq(['--motion', '--walk', file]);
    expect(bare.status).not.toBe(0);
    expect(bare.stderr).toMatch(/give the number of the preview/);
    const both = seq(['--motion', '--walk', file, '--trial', '--number', '03']);
    expect(both.status).not.toBe(0);
    expect(both.stderr).toMatch(/a trial takes no number/);
    const named = seq(['--motion', '--walk', file, '--number', '03', '--name', names[1]]);
    expect(named.status).not.toBe(0);
    expect(named.stderr).toMatch(/--name names the folder of a run of frames or of a trial/);
    const handed = seq(['--motion', '--walk', file, '--number', '03', ...enoughDisk]);
    expect(handed.status).not.toBe(0);
    expect(handed.stderr).toMatch(/--free-disk-gb is not taken for a preview/);
  }, 600000);
});
