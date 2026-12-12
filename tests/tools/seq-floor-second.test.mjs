// The reading each second of a run of `npm run seq` under the lower floor (--disk-floor-mb). The deputy's note n4478
// of Dec 12, 2026, 5:17 AM MT, word for word: "build a to c on a branch of its own from main 71d40e9cc, by additions
// only, under the flag only, as you wrote it: no standing case, expect or number changes; the new tests each red once
// on main, green on the branch; each new test file with its list line. The shell's watcher stays beside a measured run."
//
// Why: a run read its free disk before each frame only, and a frame took 78 s to draw (MEASURED, Dec 11, 2026): a
// watcher outside the run saw 3,069 MB where the run's own lowest was 3,074 MB. a. the watch takes a reading asked by a
// clock (`between`), keeps the least in the same place and counts apart; b. the command asks it once a second from the
// start line to the exit hook, and a stop it says leaves the frame in drawing unwritten; c. the end line and the
// departure hold the count, and their lowest is the least of both kinds.
//
// All cases here are new; no line of tests/tools/seq-floor.test.mjs or tests/tools/seq-floor-lines.test.mjs is changed.
// Nothing here opens a page, draws a frame, writes a file or starts the command. The clock of the cases that need one
// is the test's own (vitest's), so no case waits a second.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import * as core from '../../tools/lib/seq-core.mjs';

// The names are read off the module when a case runs, so that on a head that lacks them (main as it stood before the
// reading each second) each case is red by itself, and none hides behind a file that could not be read.
const { LOWER_FLOOR, floorWatch, floorDeparture, floorLines } = core;
const second = () => core.FLOOR_SECOND;
const secondSaid = (watch) => core.floorSecondSaid(watch);

const config = readConfig();
const units = Object.keys(config.units);
const most = config.quality.clipSeconds * config.formats[config.tools.seq.format].fps;

/** What `lowerFloor` answers for a good ask: 930 MB, a clip counted at 430 MB, 1,000 MB free at the start. */
const floor = { flag: '--disk-floor-mb', figureMb: 930, freeMbAtStart: 1000, unit: units[0], frames: most, mostFrames: most, stopMb: 500, countMb: 430, memory: false };
/** A disk that answers these figures one after another, and counts how often it was asked. */
const reader = (...figures) => {
  const state = { asked: 0 };
  return { state, read: () => { const figure = figures[state.asked]; state.asked += 1; if (figure instanceof Error) throw figure; return figure; } };
};
/** A writer of the lines that keeps them in a list, with a clock that counts. */
const writer = () => {
  const kept = [];
  let tick = 0;
  const log = floorLines({ append: (text) => kept.push(text), pid: 4242, argv: ['--unit', units[0]], asked: { figure: '930', unit: units[0], name: 'a-name', tier: 'preview' }, now: () => `2026-12-12T00:00:0${tick++}.000Z` });
  return { log, lines: () => kept.map((text) => JSON.parse(text)) };
};

describe('the reading each second: the watch (a)', () => {
  it('is named: once in 1,000 ms, with the key its count is written under, and the lower floor holds no new number', () => {
    expect(second()).toEqual({ everyMs: 1000, key: 'readingsEachSecond', by: 'the deputy\'s note n4478 of Dec 12, 2026, 5:17 AM MT' });
    expect(Object.isFrozen(second())).toBe(true);
    expect(Object.keys(LOWER_FLOOR)).not.toContain('everyMs');
    expect(JSON.stringify(LOWER_FLOOR)).not.toContain(second().key);
  });

  it('keeps the least of both kinds in the same place, and counts the readings each second apart', () => {
    const disk = reader(900, 700, 800, 950, 690);
    const watch = floorWatch({ floor, freeMb: disk.read });
    expect(watch.before(0, 300)).toBeNull();
    expect(watch.between(0, 300)).toBeNull();
    expect(watch.between(0, 300)).toBeNull();
    expect(watch.said()).toEqual({ leastFreeMb: 700, readings: 1, stopped: null });
    expect(watch.saidBetween()).toEqual({ readings: 2 });
    expect(watch.before(1, 301)).toBeNull();
    expect(watch.between(1, 301)).toBeNull();
    expect(watch.said()).toEqual({ leastFreeMb: 690, readings: 2, stopped: null });
    expect(watch.saidBetween()).toEqual({ readings: 3 });
    expect(disk.state.asked).toBe(5);
  });

  it('leaves what the watch says as it was where no reading each second was taken', () => {
    const disk = reader(900, 880);
    const watch = floorWatch({ floor, freeMb: disk.read });
    watch.before(0, 300);
    watch.before(1, 301);
    expect(watch.saidBetween()).toEqual({ readings: 0 });
    expect(watch.said()).toEqual({ leastFreeMb: 880, readings: 2, stopped: null });
    expect(Object.keys(watch.said())).toEqual(['leastFreeMb', 'readings', 'stopped']);
    expect(secondSaid(watch)).toEqual({});
  });

  it('under the stop line says the same stop in the same words as the reading before a frame, and the run then stops', () => {
    const between = floorWatch({ floor, freeMb: reader(900, 499).read });
    expect(between.before(3, 303)).toBeNull();
    const stop = between.between(3, 303);
    const before = floorWatch({ floor, freeMb: reader(900, 499).read });
    before.before(2, 302);
    expect(stop).toEqual(before.before(3, 303));
    expect(stop).toEqual({ place: 3, frame: 303, freeMb: 499, words: 'free disk is 499 MB, under the 500 MB stop line: the run stops before frame 303; 3 frames were written and are kept' });
    expect(between.said()).toEqual({ leastFreeMb: 499, readings: 1, stopped: stop });
    // The stop line itself is no stop: 500 MB free draws on.
    expect(floorWatch({ floor, freeMb: () => 500 }).between(0, 300)).toBeNull();
    // On the memory disk the words name it, as the reading before a frame does.
    expect(floorWatch({ floor: { ...floor, stopMb: 2000, memory: true }, freeMb: () => 1999 }).between(0, 300).words).toBe('free disk is 1999 MB, under the 2000 MB stop line of the memory disk: the run stops before frame 300; 0 frames were written and are kept');
  });

  it('once a stop is said, neither kind of reading asks the disk again, and the stop stays the first one', () => {
    const disk = reader(499, 100, 50);
    const watch = floorWatch({ floor, freeMb: disk.read });
    const stop = watch.between(0, 300);
    expect(watch.between(0, 300)).toBe(stop);
    expect(watch.before(0, 300)).toBe(stop);
    expect(disk.state.asked).toBe(1);
    expect(watch.saidBetween()).toEqual({ readings: 1 });
    expect(watch.said()).toEqual({ leastFreeMb: 499, readings: 0, stopped: stop });
    // And a stop said before a frame is not asked again by the clock.
    const other = reader(400, 900);
    const first = floorWatch({ floor, freeMb: other.read });
    const said = first.before(0, 300);
    expect(first.between(0, 300)).toBe(said);
    expect(other.state.asked).toBe(1);
    expect(first.saidBetween()).toEqual({ readings: 0 });
  });

  it('a disk that cannot be read stops the run, and a reading that throws is such a disk: a clock has no one to throw to', () => {
    for (const figure of [null, undefined, Number.NaN, '900', new Error('no such disk')]) {
      const watch = floorWatch({ floor, freeMb: reader(figure).read });
      const stop = watch.between(2, 302);
      expect(stop).toEqual({ place: 2, frame: 302, freeMb: null, words: 'the free disk could not be read: the run stops before frame 302; 2 frames were written and are kept' });
      expect(watch.said()).toEqual({ leastFreeMb: 1000, readings: 0, stopped: stop });
      expect(watch.saidBetween()).toEqual({ readings: 1 });
    }
  });

  it('with no frame left to draw it reads and keeps the least, and stops nothing', () => {
    const disk = reader(900, 499, null, 480);
    const watch = floorWatch({ floor, freeMb: disk.read });
    watch.before(0, 300);
    expect(watch.between(1, null)).toBeNull();
    expect(watch.between(1, null)).toBeNull();
    expect(watch.between(1, null)).toBeNull();
    expect(watch.said()).toEqual({ leastFreeMb: 480, readings: 1, stopped: null });
    expect(watch.saidBetween()).toEqual({ readings: 3 });
  });
});

describe('the reading each second: the end line and the departure (c)', () => {
  it('the end line holds the count under its key, and its lowest is the least of both kinds', () => {
    const { log, lines } = writer();
    log.start({ floor, folder: 'a-folder' });
    const watch = floorWatch({ floor, freeMb: reader(990, 715, 720, 760).read });
    watch.before(0, 300);
    watch.between(0, 300);
    watch.before(1, 301);
    watch.between(1, 301);
    log.end({ exitCode: 0, recorded: true, watch, freeMbAtEnd: 780, framesWritten: 2, clipBytes: 3600000 });
    expect(lines()[1]).toEqual({
      line: 'end', run: lines()[0].run, at: '2026-12-12T00:00:01.000Z', pid: 4242, ok: true, exitCode: 0, record: 'record.json', stopped: null,
      freeMb: { atStart: 1000, lowest: 715, atEnd: 780 }, readingsWhileDrawing: 2, readingsEachSecond: 2, framesWritten: 2, clipBytes: 3600000,
    });
    expect(Object.keys(lines()[1])).toContain(second().key);
  });

  it('the end line of a run stopped by a reading each second says the stop, and is no pass', () => {
    const { log, lines } = writer();
    log.start({ floor, folder: 'a-folder' });
    const watch = floorWatch({ floor, freeMb: reader(900, 480).read });
    watch.before(0, 300);
    const stop = watch.between(0, 300);
    log.end({ exitCode: 1, recorded: true, watch, freeMbAtEnd: 480, framesWritten: 0, clipBytes: 0 });
    expect(lines()[1]).toMatchObject({ line: 'end', ok: false, exitCode: 1, stopped: stop, freeMb: { atStart: 1000, lowest: 480, atEnd: 480 }, readingsWhileDrawing: 1, readingsEachSecond: 1, framesWritten: 0 });
  });

  it('the end line of a run with no reading each second holds no such key: it reads as it did', () => {
    const { log, lines } = writer();
    log.start({ floor, folder: 'a-folder' });
    const watch = floorWatch({ floor, freeMb: reader(990, 720).read });
    watch.before(0, 300);
    watch.before(1, 301);
    expect(watch.saidBetween()).toEqual({ readings: 0 });
    log.end({ exitCode: 0, recorded: true, watch, freeMbAtEnd: 780, framesWritten: 2, clipBytes: 3600000 });
    expect(Object.keys(lines()[1])).toEqual(['line', 'run', 'at', 'pid', 'ok', 'exitCode', 'record', 'stopped', 'freeMb', 'readingsWhileDrawing', 'framesWritten', 'clipBytes']);
    // A watch of the older kind, which says nothing of a reading each second, ends its line all the same.
    const older = writer();
    older.log.start({ floor, folder: 'a-folder' });
    older.log.end({ exitCode: 0, recorded: true, watch: { said: () => ({ leastFreeMb: 800, readings: 4, stopped: null }) }, freeMbAtEnd: 810 });
    expect(older.lines()[1]).toMatchObject({ line: 'end', freeMb: { atStart: 1000, lowest: 800, atEnd: 810 }, readingsWhileDrawing: 4 });
    expect(Object.keys(older.lines()[1])).not.toContain(second().key);
  });

  it('the departure holds the count beside the readings while drawing, its least is the least of both, and none is said where none was taken', () => {
    const watch = floorWatch({ floor, freeMb: reader(700, 640, 655).read });
    watch.before(0, 300);
    watch.between(0, 300);
    watch.between(0, 300);
    const whole = floorDeparture({ floor, watch, settingGb: config.work.freeDiskGb, framesDrawn: 1, folder: 'out/work/seq/clip/frames' });
    expect(whole).toMatchObject({ leastFreeMbSeen: 640, readingsWhileDrawing: 1, readingsEachSecond: 2, stopped: null });
    const keys = Object.keys(whole);
    expect(keys.indexOf(second().key)).toBe(keys.indexOf('readingsWhileDrawing') + 1);
    const plain = floorWatch({ floor, freeMb: reader(700).read });
    plain.before(0, 300);
    expect(plain.saidBetween()).toEqual({ readings: 0 });
    const without = floorDeparture({ floor, watch: plain, settingGb: config.work.freeDiskGb, framesDrawn: 1, folder: 'out/work/seq/clip/frames' });
    expect(Object.keys(without)).not.toContain(second().key);
    expect(keys.filter((key) => key !== second().key)).toEqual(Object.keys(without));
  });
});

describe('the reading each second: the command (b)', () => {
  const code = readFileSync(rootPath('tools', 'seq.mjs'), 'utf8');
  const clock = 'const everySecond = setInterval(() => { watch.between(floorAt.place, floorAt.frame); }, FLOOR_SECOND.everyMs);';

  afterEach(() => { vi.useRealTimers(); });

  it('starts one clock, after the start line and the watch, under the flag only, and it never holds the command open', () => {
    const at = code.indexOf(clock);
    expect(at).toBeGreaterThan(-1);
    expect(code.split('setInterval(')).toHaveLength(2);
    expect(at).toBeGreaterThan(code.indexOf('const begun = floorLog.start({ floor, folder: relative(rootPath(), outDir) });'));
    expect(at).toBeGreaterThan(code.indexOf('if (!begun.written) throw new Error('));
    expect(at).toBeGreaterThan(code.indexOf('watch = floorWatch({ floor, freeMb: () => diskAt(outDir).freeMb });'));
    expect(code.slice(at + clock.length).startsWith('\n    everySecond.unref();\n')).toBe(true);
    // Under the flag only: the clock stands in the block that the flag opens, before the block's exit hook.
    const block = code.lastIndexOf('\n  if (floor) {\n', at);
    expect(block).toBeGreaterThan(-1);
    expect(code.slice(block, at)).not.toMatch(/\n {2}\}\n/);
    // The number is the named one, read from the library, and no other.
    expect(code).toContain("import { FLOOR_LINES, FLOOR_SECOND, floorKilled, floorLines } from './lib/seq-core.mjs';");
    expect(code).not.toMatch(/setInterval\([^\n]*\b1000\b/);
  });

  it('ends the clock in the exit hook, before the end line is written', () => {
    const hook = code.indexOf("process.on('exit', (code) => {\n      clearInterval(everySecond);\n");
    expect(hook).toBeGreaterThan(code.indexOf(clock));
    expect(hook).toBeLessThan(code.indexOf('floorLog.end({'));
    expect(code.split('clearInterval(everySecond)')).toHaveLength(2);
  });

  it('tells the clock where the run stands before each frame, and that no frame is left once the run of frames is over', () => {
    const loop = code.slice(code.indexOf('for (const run of runs) {'), code.indexOf('record = recordOf(session,'));
    const told = loop.indexOf('floorAt.place = place; floorAt.frame = index;');
    expect(told).toBeGreaterThan(-1);
    expect(told).toBeLessThan(loop.indexOf('if (watch && watch.before(place, index)) break;'));
    expect(loop.trimEnd().endsWith('floorAt.frame = null;')).toBe(true);
    // A run of frames that ends by a fault is over too: a reading after it stops nothing, and the fault stands.
    const fault = code.slice(code.indexOf('} catch (error) {', code.indexOf('record = recordOf(session,')));
    expect(fault.indexOf('floorAt.frame = null;')).toBeGreaterThan(-1);
    expect(fault.indexOf('floorAt.frame = null;')).toBeLessThan(fault.indexOf('if (floor) {'));
    expect(code).toContain('const floorAt = { place: 0, frame: runs[0]?.from ?? null };');
  });

  it('does not write the frame in drawing where a reading each second said stop while it was drawn', () => {
    const loop = code.slice(code.indexOf('for (const run of runs) {'), code.indexOf('record = recordOf(session,'));
    const drawn = loop.indexOf('const drawn = await drawFrame(session, index);');
    const written = loop.indexOf('writeOut(`${framesDir}/${frameName(place)}`');
    const stop = loop.indexOf('if (watch && watch.said().stopped) break;', drawn);
    expect(drawn).toBeGreaterThan(-1);
    expect(stop).toBeGreaterThan(drawn);
    expect(stop).toBeLessThan(written);
    expect(stop).toBeLessThan(loop.indexOf('frames.push(row);'));
    // And the stop still ends the list of runs: the same line stands once more after the frames of a run.
    expect(loop.indexOf('if (watch && watch.said().stopped) break;', written)).toBeGreaterThan(written);
  });

  it('the same lines, run by a clock: a frame that takes 78 s is read 78 times, and a stop while it draws leaves it unwritten', async () => {
    vi.useFakeTimers();
    // The lines of the command, in their order, over a disk and a frame of the test's own.
    const run = async ({ free, frameMs, count }) => {
      const state = { asked: 0, written: [] };
      const watch = floorWatch({ floor, freeMb: () => { state.asked += 1; return free(state); } });
      const floorAt = { place: 0, frame: 300 };
      const everySecond = setInterval(() => { watch.between(floorAt.place, floorAt.frame); }, second().everyMs);
      let place = 0;
      for (let index = 300; index < 300 + count; index += 1) {
        floorAt.place = place; floorAt.frame = index;
        if (watch && watch.before(place, index)) break;
        await vi.advanceTimersByTimeAsync(frameMs);
        if (watch && watch.said().stopped) break;
        state.written.push(index);
        place += 1;
      }
      floorAt.frame = null;
      await vi.advanceTimersByTimeAsync(3 * second().everyMs);
      clearInterval(everySecond);
      return { state, watch };
    };
    // A disk that falls 1 MB at each asking, from 999: two frames of 78 s and three seconds after them.
    const whole = await run({ free: (state) => 1000 - state.asked, frameMs: 78000, count: 2 });
    expect(whole.state.written).toEqual([300, 301]);
    expect(whole.watch.said()).toEqual({ leastFreeMb: 1000 - (2 + 2 * 78 + 3), readings: 2, stopped: null });
    expect(whole.watch.saidBetween()).toEqual({ readings: 2 * 78 + 3 });
    // A disk that goes under the stop line 40 s into the second frame: that frame is not written, and the third is not begun.
    const stopped = await run({ free: (state) => (state.asked < 1 + 78 + 1 + 40 ? 900 : 499), frameMs: 78000, count: 3 });
    expect(stopped.state.written).toEqual([300]);
    expect(stopped.watch.said()).toEqual({
      leastFreeMb: 499, readings: 2,
      stopped: { place: 1, frame: 301, freeMb: 499, words: 'free disk is 499 MB, under the 500 MB stop line: the run stops before frame 301; 1 frames were written and are kept' },
    });
    expect(stopped.watch.saidBetween()).toEqual({ readings: 78 + 40 });
    expect(stopped.state.asked).toBe(2 + 78 + 40);
  });
});
