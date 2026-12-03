// What `npm run seq` works out before a frame is drawn. Nothing is drawn here and no program is started.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { readToolState } from '../../tools/lib/record.mjs';
import { roughCutNumbers } from '../../tools/lib/animatic-core.mjs';
import { previewName } from '../../tools/lib/cut-core.mjs';
import { blockoutPlan, diskFigure, encodeArgs, frameName, routeAreas, runOf, seqSettings, sharedFrames, takeFaults, takeFormatOf, walkTakeOf, worldFaults } from '../../tools/lib/seq-core.mjs';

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
  it('names the frames two runs share, where the walker enters the next area sooner than an area is given', () => {
    // Three areas entered `count` frames apart share nothing; the second entered one frame sooner shares one frame with the first.
    const ticks = (frame) => frame * settings.ticksPerFrame;
    const three = areas.slice(0, 3);
    const apart = blockoutPlan({ settings, areas: three, entries: three.map((a, i) => ({ unit: a.unit, tick: ticks(i * count) })) });
    expect(apart.shared).toEqual([]);
    const near = blockoutPlan({ settings, areas: three, entries: three.map((a, i) => ({ unit: a.unit, tick: ticks(i === 1 ? count - 1 : i * count) })) });
    expect(near.shared).toEqual([{ unit: three[0].unit, next: three[1].unit, frames: 1 }]);
    // Two areas entered at one tick share the whole run, and no more than it.
    expect(sharedFrames([{ unit: 'a', from: 5, count }, { unit: 'b', from: 5, count }])).toEqual([{ unit: 'a', next: 'b', frames: count }]);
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

describe('the take the walk writes beside its report', () => {
  // A made-up name: the reader holds none of its own, the caller hands in the walk's.
  const format = 'made-up-take/7';
  const input = (tick) => ({ tick, head: { p: [0, 1.65, 0], q: [0, 0, 0, 1] }, move: { forward: 1, right: 0, run: false }, turnDeg: 0 });
  const file = (over = {}) => ({
    record: { tool: 'walk' }, format, list: 'out/work/walk/lists/a-list.json',
    take: { preset: 'start', seed: config.seed, inputs: [input(0), input(5), input(40)], frames: 900 },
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
    expect(faultsOf({ take: { preset: 'start', seed: 1, inputs: [], frames: 10 } })).toMatch(/holds no inputs/);
    expect(faultsOf({ take: { preset: 'start', seed: 1, inputs: [input(3)], frames: 10 } })).toMatch(/first input is at tick 3/);
    expect(faultsOf({ take: { preset: 'start', seed: 1, inputs: [input(0)] } })).toMatch(/names no count of frames/);
    expect(faultsOf({ take: { preset: 'start', seed: 1, inputs: [input(0), input(9), input(4)], frames: 10 } })).toMatch(/before the one ahead of it/);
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
  const query = { scene: 'world' };
  const world = { drawn: true, state: true, drawings: [], reachedBy: { world: 'scene=world', testscene: 'scene=testscene' } };
  const take = { preset: 'start', seed: 1, inputs: [{ tick: 0 }, { tick: 4 }], frames: 30 };
  const loaded = { inputs: 2, inputsHandled: 2, frames: 30, scene: 'world' };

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
    // The whole line, word for word as it stood before the words of the file were keys of tools.animatic.file.
    const r = config.film.roughCut;
    expect(args).toEqual([
      '-v', 'error', '-y', '-framerate', String(settings.fps), '-start_number', '0', '-i', 'in/frame-%06d.png',
      '-an', '-vf', r.encoder.filter, '-c:v', 'libx264', '-preset', r.encoder.preset, '-crf', String(r.quality),
      '-x264-params', `aq-mode=${r.encoder.aqMode}`, '-threads', String(r.encoder.threads), '-pix_fmt', 'yuv420p',
      '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
      '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:v', '+bitexact', '-movflags', '+faststart', 'out.mp4',
    ]);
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
  const fileOf = (format) => ({ record: { tool: 'walk' }, format, list: 'made by tests/tools/seq.test.mjs', take: { preset: 'start', seed: config.seed, inputs: [still], frames }, areas: [{ unit: areas[0].unit, tick: 0 }] });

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
      expect(done.stdout).toMatch(new RegExp(`took the take: 1 of 1 inputs handled, ${frames} frames, scene "world", preset start, built`));
      expect(done.stdout).toMatch(new RegExp(`CHECK: the file is read and the page plays its take; the first frame of 1 areas was drawn \\(${areas[0].unit} at frame 0: the page at tick 0, its walker in the table's row \\S+\\)\\. No frame and no preview is written\\.`));
      const record = JSON.parse(readFileSync(join(folder, 'record.json'), 'utf8'));
      expect(record.check).toMatch(/no frame and no preview was written/);
      expect(record.framesDrawn).toBe(1);
      // The record names the tool's own working copy beside the page's build.
      expect(record.drawnBy).toEqual(readToolState());
      expect(record.walk.notEntered).toEqual(areas.slice(1).map((a) => a.unit));
    } else {
      // No floor under the start on this tree: one line of why, and no record of a check that was not made.
      expect(done.stderr).toMatch(/the preset "start" is not built/);
      expect(existsSync(join(folder, 'record.json'))).toBe(false);
    }
  }, 120000);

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
