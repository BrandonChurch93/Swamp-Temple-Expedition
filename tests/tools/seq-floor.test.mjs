// The lower floor of one run of `npm run seq` (--disk-floor-mb), a departure from the disk rule. The lead, Dec 11,
// 2026, 8:22 PM MT, word for word: "The 10 GB setting stays unedited and a film clip stays refused. For a preview
// tier clip of one unit the flag may carry a lower figure for that run, recorded as a departure, never under 930 MB:
// rule 10 by count, the 500 MB stop line plus the largest clip, 430 MB. One clip at a time. Under 500 MB free the run
// stops. Frames go under the removal rules once the clip is checked and its sum recorded." (The deputy's note n4269.)
// And again, 8:37 PM MT (note n4280): "It counts the clip first and refuses unless 500 stays free after it, reads
// again while running and stops under 500, or under 2,000 on the memory disk if frames go there. Each refusal has a
// test, red once on a planted fault. Each run records floor, count, free before and after, clip sum."
//
// All cases here are new; no case of tests/tools/seq.test.mjs is changed, and --free-disk-gb stands as it stood with
// its cases there. Nothing here opens a page or draws a frame: the rules are plain functions on data
// (tools/lib/seq-core.mjs), and the command is started only on lines it refuses before a folder is made or a page
// opened. No case rests on the free disk of the machine it runs on: where the machine's own figure is read, the
// figure asked for is one no disk has. And no case can draw, even with a refusal broken: the folder each started
// line names is laid out by the test with a file in it, and the command clears no such folder and opens no page
// for it.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { LOWER_FLOOR, floorBusy, floorDeparture, floorFolderFault, floorWatch, lowerFloor } from '../../tools/lib/seq-core.mjs';
import { clipCountMb, clipSum, isMemoryDisk } from '../../tools/lib/seq-core.mjs';

const config = readConfig();
const clipTier = config.tools.judged.clipTiers.working;
const recordTier = config.tools.judged.clipTiers.record;
const units = Object.keys(config.units);
const fps = config.formats[config.tools.seq.format].fps;
const clipSeconds = config.quality.clipSeconds;
const most = clipSeconds * fps;

/** A reader of free disk that counts how often it was asked. */
const reader = (...figures) => {
  const state = { asked: 0 };
  const read = () => { const figure = figures[Math.min(state.asked, figures.length - 1)]; state.asked += 1; return figure; };
  return { read, state };
};
/** A good ask: a clip of one unit at the tier of a working clip, as long as a clip, 930 MB, on a disk with 931 free. */
const ask = (over = {}) => ({ flag: '930', handed: undefined, tier: clipTier, clipTier, recordTier, blockout: false, motion: false, unit: units[0], units, frames: most, fps, clipSeconds, freeMb: () => 931, ...over });

describe('the lower floor of one run: the lead\'s numbers', () => {
  it('are 930, 500 and 430, and 930 is the stop line and the largest clip; the flag is --disk-floor-mb; the setting of 10 GB stands unedited', () => {
    expect(LOWER_FLOOR).toEqual({ flag: 'disk-floor-mb', leastMb: 930, stopMb: 500, memoryStopMb: 2000, largestClipMb: 430, by: 'the lead, Dec 11, 2026, 8:22 PM MT', again: 'the lead, Dec 11, 2026, 8:37 PM MT' });
    expect(LOWER_FLOOR.leastMb).toBe(LOWER_FLOOR.stopMb + LOWER_FLOOR.largestClipMb);
    expect(Object.isFrozen(LOWER_FLOOR)).toBe(true);
    expect(config.work.freeDiskGb).toBe(10);
    // What the flag leans on in the config, as it stands: the tier of a working clip, the tier of the record, a clip's length.
    expect(clipTier).toBe('preview');
    expect(recordTier).toBe('film');
    expect(most).toBe(240);
  });
});

describe('the lower floor of one run: what it is taken for', () => {
  it('without the flag is nothing: the run is held to work.freeDiskGb as it was, and no disk is read for it', () => {
    const disk = reader(5);
    expect(lowerFloor(ask({ flag: undefined, freeMb: disk.read }))).toBeNull();
    expect(lowerFloor(ask({ flag: undefined, tier: recordTier, unit: undefined, frames: 9000, freeMb: disk.read }))).toBeNull();
    expect(disk.state.asked).toBe(0);
  });

  it('is taken for a clip of one unit at the tier of a working clip, no longer than a clip, at 930 MB or more, on the machine\'s own free disk read once at the start', () => {
    const disk = reader(931);
    expect(lowerFloor(ask({ freeMb: disk.read }))).toEqual({ flag: '--disk-floor-mb', figureMb: 930, freeMbAtStart: 931, unit: units[0], frames: most, mostFrames: most, stopMb: 500, countMb: 430, memory: false });
    expect(disk.state.asked).toBe(1);
    // The figure may be more than 930, a run may be shorter than a clip, and free disk that is just the figure is enough.
    expect(lowerFloor(ask({ flag: '1200', frames: 1, unit: units.at(-1), freeMb: () => 1200 }))).toMatchObject({ figureMb: 1200, freeMbAtStart: 1200, unit: units.at(-1), frames: 1 });
  });

  it.each([
    ['a handed figure of free disk beside it', { handed: '10' }, /--disk-floor-mb and --free-disk-gb are not given together: .*the machine's own, read at the start, never a handed figure/],
    ['the film tier: a film clip stays refused', { tier: recordTier }, new RegExp(`taken at the ${clipTier} tier only \\(tools\\.judged\\.clipTiers\\.working\\).*a clip of the ${recordTier} tier stays refused`)],
    ['another tier than the tier of a working clip', { tier: config.tools.seq.tier }, new RegExp(`taken at the ${clipTier} tier only .*a run of the ${config.tools.seq.tier} tier is held to work\\.freeDiskGb as it stands`)],
    ['the preview of the blockout walk: more than one unit', { blockout: true }, /the preview of the blockout walk runs through more than one unit and is held to work\.freeDiskGb as it stands/],
    ['a motion clip: more than one unit', { motion: true }, /a motion clip runs through more than one unit and is held to work\.freeDiskGb as it stands/],
    ['no unit named', { unit: undefined }, /taken for a clip of one unit: name it with --unit <unit> \(/],
    ['a unit flag with no name', { unit: true }, /taken for a clip of one unit: name it with --unit <unit> \(/],
    ['more than one unit', { unit: `${units[0]},${units[1]}` }, new RegExp(`one unit, one clip at a time: --unit names 2 \\(${units[0]}, ${units[1]}\\)`)],
    ['a name that is no unit', { unit: 'swamp' }, /"swamp" is no unit of units \(/],
    ['a run one frame longer than a clip', { frames: most + 1 }, new RegExp(`no longer than a clip: ${clipSeconds} s \\(quality\\.clipSeconds\\) at ${fps} frames a second is ${most} frames, and this run holds ${most + 1}`)],
    ['a figure under 930 MB', { flag: '929' }, /never under 930 MB: the 500 MB stop line and the largest clip, 430 MB \(the lead, Dec 11, 2026, 8:22 PM MT\)\. 929 MB was given\. Nothing was drawn\./],
    ['a figure of nothing', { flag: '0' }, /never under 930 MB/],
    ['a figure that is no whole number of MB', { flag: '930.5' }, /takes a whole number of MB/],
    ['a figure in other words', { flag: '1GB' }, /takes a whole number of MB/],
    ['the flag with no figure', { flag: true }, /takes a whole number of MB/],
  ])('is refused in words, before the disk is read: %s', (_, over, words) => {
    const disk = reader(100000);
    expect(() => lowerFloor(ask({ ...over, freeMb: disk.read }))).toThrow(words);
    expect(disk.state.asked).toBe(0);
  });

  it('is refused where the machine\'s own free disk is under the figure, or cannot be read: nothing is drawn', () => {
    expect(() => lowerFloor(ask({ freeMb: () => 929 }))).toThrow(/^Free disk is 929 MB and this run needs 930 MB \(--disk-floor-mb, in the place of work\.freeDiskGb for this one run\)\. Nothing was drawn\.$/);
    expect(() => lowerFloor(ask({ flag: '1200', freeMb: () => 1199 }))).toThrow(/^Free disk is 1199 MB and this run needs 1200 MB/);
    for (const figure of [NaN, null, undefined, '931', Infinity]) expect(() => lowerFloor(ask({ freeMb: () => figure }))).toThrow(/could not be read, and this run needs 930 MB \(--disk-floor-mb\)\. Nothing was drawn\./);
    expect(() => lowerFloor(ask({ freeMb: undefined }))).toThrow(/no reader of the machine's own free disk was given/);
  });

  it('names what the config does not hold', () => {
    expect(() => lowerFloor(ask({ clipTier: undefined }))).toThrow(/tools\.judged\.clipTiers\.working/);
    expect(() => lowerFloor(ask({ clipSeconds: undefined }))).toThrow(/quality\.clipSeconds/);
  });
});

describe('the lower floor of one run: while it draws', () => {
  const floor = lowerFloor(ask({ freeMb: () => 940 }));

  it('reads the free disk again before every frame, goes on at 500 MB and over, and stops under 500 MB and says so', () => {
    const disk = reader(900, 700, 500, 499, 2000);
    const watch = floorWatch({ floor, freeMb: disk.read });
    expect(watch.said()).toEqual({ leastFreeMb: 940, readings: 0, stopped: null });
    expect(watch.before(0, 300)).toBeNull();
    expect(watch.before(1, 301)).toBeNull();
    expect(watch.before(2, 302)).toBeNull();
    expect(disk.state.asked).toBe(3);
    const stopped = watch.before(3, 303);
    expect(stopped).toEqual({ place: 3, frame: 303, freeMb: 499, words: 'free disk is 499 MB, under the 500 MB stop line: the run stops before frame 303; 3 frames were written and are kept' });
    expect(watch.said()).toEqual({ leastFreeMb: 499, readings: 4, stopped });
    // Once it has said stop it says stop, whatever the disk says after, and reads no more.
    expect(watch.before(4, 304)).toBe(stopped);
    expect(disk.state.asked).toBe(4);
  });

  it('stops where the free disk cannot be read, and keeps the least it saw where it goes on', () => {
    const blind = floorWatch({ floor, freeMb: () => NaN });
    expect(blind.before(0, 0)).toEqual({ place: 0, frame: 0, freeMb: null, words: 'the free disk could not be read: the run stops before frame 0; 0 frames were written and are kept' });
    const disk = reader(800, 620, 760);
    const watch = floorWatch({ floor, freeMb: disk.read });
    for (let place = 0; place < 3; place += 1) expect(watch.before(place, place)).toBeNull();
    expect(watch.said()).toEqual({ leastFreeMb: 620, readings: 3, stopped: null });
  });
});

describe('the lower floor of one run: nothing removed, one clip at a time, the departure recorded', () => {
  const floor = lowerFloor(ask({ freeMb: () => 940 }));

  it('refuses a folder that holds anything, in words that name it; an empty one is taken', () => {
    expect(floorFolderFault({ folder: 'out/work/seq/clip', entries: [] })).toBeNull();
    expect(floorFolderFault({ folder: 'out/work/seq/clip', entries: ['record.json'] })).toBe('--disk-floor-mb removes nothing: out/work/seq/clip already holds 1 file (record.json). Give another --name. Frames go under the removal rules once the clip is checked and its sum recorded.');
    expect(floorFolderFault({ folder: 'out/work/seq/clip', entries: ['a', 'b', 'c', 'd'] })).toContain('already holds 4 files (a, b, c, ...)');
  });

  it('refuses a run while another run under the lower floor is alive, and no other', () => {
    const note = { pid: 4242, unit: 'gate', folder: 'out/work/seq/gate-clip', started: 'then', ended: null };
    expect(floorBusy({ note, self: 77, alive: () => true })).toBe('--disk-floor-mb: one clip at a time. A run under the lower floor is drawing now (process 4242, unit gate, out/work/seq/gate-clip). Nothing was drawn.');
    expect(floorBusy({ note, self: 77, alive: () => false })).toBeNull();
    expect(floorBusy({ note: { ...note, ended: 'since' }, self: 77, alive: () => true })).toBeNull();
    expect(floorBusy({ note, self: 4242, alive: () => true })).toBeNull();
    expect(floorBusy({ note: null, self: 77, alive: () => true })).toBeNull();
    expect(floorBusy({ note: { pid: 'x' }, self: 77, alive: () => true })).toBeNull();
  });

  it('writes the departure for the record: the flag, its figure, the free MB read, the setting it stands in the place of, and where the run stopped', () => {
    const disk = reader(700, 480);
    const watch = floorWatch({ floor, freeMb: disk.read });
    watch.before(0, 300);
    const whole = floorDeparture({ floor, watch, settingGb: config.work.freeDiskGb, framesDrawn: 1, folder: 'out/work/seq/clip/frames' });
    expect(whole).toMatchObject({
      by: 'the lead, Dec 11, 2026, 8:22 PM MT', flag: '--disk-floor-mb', figureMb: 930,
      inThePlaceOf: { setting: 'work.freeDiskGb', gb: 10, edited: false },
      freeMbAtStart: 940, neverUnderMb: 930, stopUnderMb: 500, leastFreeMbSeen: 700, readingsWhileDrawing: 1, stopped: null,
      unit: units[0], frames: most, mostFrames: most, framesDrawn: 1,
    });
    expect(whole.is).toContain('a departure from the disk rule');
    expect(whole.freeFigure).toBe('the machine\'s own, read at the start and again before every frame; never handed in');
    expect(whole.framesKept).toBe('this run removed nothing: its frames are kept in out/work/seq/clip/frames and go under the removal rules once the clip is checked and its sum recorded');
    watch.before(1, 301);
    const cut = floorDeparture({ floor, watch, settingGb: config.work.freeDiskGb, framesDrawn: 1, folder: 'out/work/seq/clip/frames' });
    expect(cut.leastFreeMbSeen).toBe(480);
    expect(cut.stopped).toEqual({ place: 1, frame: 301, freeMb: 480, words: 'free disk is 480 MB, under the 500 MB stop line: the run stops before frame 301; 1 frames were written and are kept' });
  });
});

describe('the lower floor of one run: in the command', () => {
  const tool = readFileSync(rootPath('tools', 'seq.mjs'), 'utf8');
  const code = tool.split('\n').filter((line) => !/^\s*\/\//.test(line)).join('\n');
  const seq = (flags) => spawnSync(process.execPath, [rootPath('tools', 'seq.mjs'), ...flags], { cwd: rootPath(), encoding: 'utf8' });
  // The folder of every line started here holds a file of the test's: were a refusal of the flag broken, the command
  // would still stop at that folder, before its note and before the page. So a red case here draws nothing.
  const name = `test-lower-floor-refused-${process.pid}`;
  const folder = rootPath(config.tools.seq.folder, name);
  const noteFile = rootPath(config.tools.seq.folder, 'lower-floor-run.json');
  const noteNow = () => (existsSync(noteFile) ? readFileSync(noteFile, 'utf8') : null);
  beforeAll(() => { mkdirSync(folder, { recursive: true }); writeFileSync(`${folder}/held-by-the-test.txt`, 'a file of tests/tools/seq-floor.test.mjs\n'); });
  afterAll(() => { rmSync(folder, { recursive: true, force: true }); });
  const good = ['--tier', clipTier, '--from', '0', '--count', String(most), '--unit', units[0], '--name', name];

  it.each([
    ['a figure under 930 MB', [...good, '--disk-floor-mb', '929'], /never under 930 MB/],
    ['the film tier', [...good.slice(2), '--tier', recordTier, '--disk-floor-mb', '930'], new RegExp(`a clip of the ${recordTier} tier stays refused`)],
    ['more than one unit', [...good.filter((w) => w !== '--unit' && w !== units[0]), '--unit', `${units[0]},${units[1]}`, '--disk-floor-mb', '930'], /--unit names 2/],
    ['a longer run', [...good.filter((w) => w !== '--count' && w !== String(most)), '--count', String(most + 1), '--disk-floor-mb', '930'], new RegExp(`this run holds ${most + 1}`)],
    ['a handed figure beside it', [...good, '--disk-floor-mb', '930', '--free-disk-gb', String(config.work.freeDiskGb)], /never a handed figure/],
    // The machine's own free disk, read by the command itself: no disk holds this figure, so no test rests on this one's.
    ['the machine\'s own free disk under the figure', [...good, '--disk-floor-mb', '999999999999'], /^seq: Free disk is [0-9]+ MB and this run needs 999999999999 MB \(--disk-floor-mb, in the place of work\.freeDiskGb for this one run\)\. Nothing was drawn\.$/m],
  ])('the command refuses %s, before a folder is touched, a note written or a page opened', (_, flags, words) => {
    const note = noteNow();
    const run = seq(flags);
    expect(run.status).not.toBe(0);
    expect(run.stderr).toMatch(words);
    expect(run.stderr).not.toContain('removes nothing');
    expect(run.stdout).not.toContain('DEPARTURE');
    expect(readdirSync(folder)).toEqual(['held-by-the-test.txt']);
    expect(noteNow()).toBe(note);
  });

  it('asks the lower floor first: before the disk rule, a folder, the note of the run and the page; and the free disk it is given is the machine\'s own, by no flag', () => {
    const asked = code.indexOf('const floor = lowerFloor({');
    expect(asked).toBeGreaterThan(-1);
    expect(code.match(/lowerFloor\(/g)).toHaveLength(1);
    expect(asked).toBeGreaterThan(code.indexOf('const faults = takeFaults(take);'));
    expect(asked).toBeLessThan(code.indexOf('const disk = diskFigure({'));
    expect(asked).toBeLessThan(code.indexOf('mkdirSync(framesDir'));
    expect(asked).toBeLessThan(code.indexOf('sayNote(null)'));
    expect(asked).toBeLessThan(code.indexOf('await openShowcase('));
    // The reader: the real free disk, of the disk the frames go to, read by statfs at the folder of the run or the
    // nearest folder above it that stands, in MB of 1,048,576 bytes, rounded down. No flag in it, and no handed figure.
    const reader = code.slice(code.indexOf('const diskAt = (path) => {'), code.indexOf('const floorDisk = '));
    expect(reader).toContain('while (!existsSync(at) && dirname(at) !== at) at = dirname(at);');
    expect(reader).toContain('const s = statfsSync(at);');
    expect(reader).toContain('freeMb: Math.floor((Number(s.bavail) * Number(s.bsize)) / 1048576), memory: isMemoryDisk(s.type) }');
    expect(reader).not.toMatch(/flags|free-disk-gb|process\.env/);
    expect(code).toContain("const floorDisk = flags[LOWER_FLOOR.flag] === undefined ? null : diskAt(rootPath(settings.folder, own ?? '.'));");
    expect(code).toContain('freeMb: () => floorDisk.freeMb, memory: floorDisk?.memory,');
    // While it draws the same reader is asked, at the folder of the run itself; and that folder stands on the disk that was read.
    expect(code).toContain('watch = floorWatch({ floor, freeMb: () => diskAt(outDir).freeMb });');
    expect(code.indexOf('if (diskAt(outDir).dev !== floorDisk.dev) throw new Error(')).toBeGreaterThan(asked);
    expect(code.indexOf('if (diskAt(outDir).dev !== floorDisk.dev) throw new Error(')).toBeLessThan(code.indexOf('sayNote(null)'));
    // The handed figure reaches the lower floor only to be refused beside it.
    expect(code).toContain("flag: flags[LOWER_FLOOR.flag], handed: flags['free-disk-gb'],");
    // Where the lower floor is taken, the disk rule's own check is not asked, and the departure is said aloud.
    expect(code).toMatch(/if \(disk\.handed\) console\.log\([^\n]+\n {2}else if \(floor\) \{\n[^\n]+\n {4}console\.log\(`seq: DEPARTURE: [^\n]+\n {2}\}\n {2}else \{ checkFreeDisk\(config\);/);
  });

  it('reads the free disk again before each frame is drawn, and stops the run of frames where the watch says stop', () => {
    const loop = code.slice(code.indexOf('for (const run of runs) {'), code.indexOf('record = recordOf(session,'));
    const watched = loop.indexOf('if (watch && watch.before(place, index)) break;');
    expect(watched).toBeGreaterThan(-1);
    expect(watched).toBeLessThan(loop.indexOf('const drawn = await drawFrame(session, index);'));
    expect(watched).toBeLessThan(loop.indexOf('writeOut(`${framesDir}/${frameName(place)}`'));
    expect(loop).toContain('if (watch && watch.said().stopped) break;');
    // A run that was stopped says so, is no pass, and still writes its record with the departure in it.
    const after = code.slice(code.indexOf('let ok = true;'));
    const said = after.indexOf('if (watch && watch.said().stopped) {\n    ok = false;\n    console.log(`seq: STOPPED: ');
    expect(said).toBeGreaterThan(-1);
    expect(said).toBeLessThan(after.indexOf('writeOut(`${outDir}/record.json`'));
    expect(code).toContain('...(floor ? { diskDeparture: floorEnd.departureNow() } : {}),');
  });

  it('removes nothing under the lower floor: each of the command\'s three removals stands behind a line that keeps a run under the floor from it', () => {
    const lines = code.split('\n');
    const removals = lines.map((line, i) => ({ line: line.trim(), i })).filter((l) => /\brmSync\(/.test(l.line));
    expect(removals.map((l) => l.line)).toEqual([
      'if (!floor) rmSync(framesDir, { recursive: true, force: true });',
      'if (frames.length === 0 || error instanceof HandsAtHead) rmSync(framesDir, { recursive: true, force: true });',
      'rmSync(framesDir, { recursive: true, force: true });',
    ]);
    // The second: a run under the floor has thrown its error on before that line is reached, with its frames named.
    const before = lines.slice(removals[1].i - 5, removals[1].i).map((l) => l.trim());
    expect(before[0]).toBe('if (floor) {');
    expect(before[1]).toContain('nothing is removed: the ${frames.length} frames written before it are kept in');
    expect(before[2]).toBe('floorEnd.fault = error.message;');
    expect(before[3]).toBe('throw error;');
    expect(before[4]).toBe('}');
    // The third is the check's (--blockout --walk --check), which the lower floor refuses: it goes with --blockout alone.
    expect(lines[removals[2].i - 1].trim()).toBe('if (check) {');
    expect(code).toContain("if (check && !(flags.blockout && typeof flags.walk === 'string')) throw new Error(");
    // And a folder that holds anything is refused before the page is opened, never cleared.
    const fault = code.indexOf('const fault = floorFolderFault({');
    expect(fault).toBeGreaterThan(-1);
    expect(code.indexOf('if (fault) throw new Error(fault);')).toBeGreaterThan(fault);
    expect(code.indexOf('if (fault) throw new Error(fault);')).toBeLessThan(code.indexOf('await openShowcase('));
    expect(code.indexOf('if (busy) throw new Error(busy);')).toBeLessThan(code.indexOf('await openShowcase('));
  });
});

// The lead's words of 8:37 PM MT: the count first, the memory disk's 2,000, and the five things each run records.
describe('the lower floor of one run: the count first, the memory disk, the five things recorded', () => {
  const sum = (text) => createHash('sha256').update(text).digest('hex');

  it('counts the clip before a frame is drawn: its share of the largest clip, 430 MB, rounded up', () => {
    expect(clipCountMb({ frames: most, mostFrames: most })).toBe(430);
    expect(clipCountMb({ frames: most / 2, mostFrames: most })).toBe(215);
    expect(clipCountMb({ frames: most - 1, mostFrames: most })).toBe(429);
    expect(clipCountMb({ frames: 1, mostFrames: most })).toBe(2);
    expect(lowerFloor(ask({ frames: most / 2, freeMb: () => 930 }))).toMatchObject({ countMb: 215, stopMb: 500, memory: false });
    // On a disk that is no memory disk, 930 holds the count: a whole clip on 930 MB free leaves the 500 exactly.
    expect(lowerFloor(ask({ freeMb: () => 930 }))).toMatchObject({ countMb: 430, freeMbAtStart: 930, stopMb: 500 });
  });

  it('refuses unless the stop line stays free after the counted clip: 2,000 MB where the frames go to a memory disk', () => {
    const disk = reader(2429);
    expect(() => lowerFloor(ask({ memory: true, freeMb: disk.read }))).toThrow('Free disk of the memory disk, where the frames go, is 2429 MB and this clip is counted at 430 MB (240 of the 240 frames of the largest clip, 430 MB): 1999 MB would stay free after it, and 2000 MB must (--disk-floor-mb). Nothing was drawn.');
    expect(disk.state.asked).toBe(1);
    expect(lowerFloor(ask({ memory: true, freeMb: () => 2430 }))).toEqual({ flag: '--disk-floor-mb', figureMb: 930, freeMbAtStart: 2430, unit: units[0], frames: most, mostFrames: most, stopMb: 2000, countMb: 430, memory: true });
    // A shorter run is counted for less; the 2,000 stand.
    expect(() => lowerFloor(ask({ memory: true, frames: most / 2, freeMb: () => 2214 }))).toThrow(/counted at 215 MB \(120 of the 240 frames[^\n]+: 1999 MB would stay free after it, and 2000 MB must/);
    expect(lowerFloor(ask({ memory: true, frames: most / 2, freeMb: () => 2215 }))).toMatchObject({ countMb: 215, stopMb: 2000, memory: true });
    // The same free disk, where the frames go to no memory disk, is taken: there the line is 500.
    expect(lowerFloor(ask({ memory: false, freeMb: () => 2429 }))).toMatchObject({ stopMb: 500, memory: false });
    // The refusals of the figure come first on a memory disk too.
    expect(() => lowerFloor(ask({ memory: true, flag: '929', freeMb: () => 9000 }))).toThrow(/never under 930 MB/);
    expect(() => lowerFloor(ask({ memory: true, freeMb: () => 929 }))).toThrow(/^Free disk is 929 MB and this run needs 930 MB/);
  });

  it('while it draws on a memory disk, stops under 2,000 MB and says which disk', () => {
    const floor = lowerFloor(ask({ memory: true, freeMb: () => 2500 }));
    const disk = reader(2000, 1999);
    const watch = floorWatch({ floor, freeMb: disk.read });
    expect(watch.before(0, 300)).toBeNull();
    expect(watch.before(1, 301)).toEqual({ place: 1, frame: 301, freeMb: 1999, words: 'free disk is 1999 MB, under the 2000 MB stop line of the memory disk: the run stops before frame 301; 1 frames were written and are kept' });
    expect(watch.said()).toMatchObject({ leastFreeMb: 1999, readings: 2 });
  });

  it('knows a memory disk by what statfs says of it: tmpfs and ramfs, and no other', () => {
    expect(isMemoryDisk(0x01021994)).toBe(true);
    expect(isMemoryDisk(0x858458f6)).toBe(true);
    expect(isMemoryDisk(BigInt(0x01021994))).toBe(true);
    expect(isMemoryDisk(0xef53)).toBe(false); // ext4
    expect(isMemoryDisk(0x794c7630)).toBe(false); // overlayfs
    expect(isMemoryDisk(undefined)).toBe(false);
  });

  it('sums a clip of frames as a hand would: the sha256 of the lines sha256sum prints of them, in order of name', () => {
    const a = { name: 'frame-000000.png', bytes: 1048576, sha256: 'a'.repeat(64) };
    const b = { name: 'frame-000001.png', bytes: 524289, sha256: 'b'.repeat(64) };
    const whole = clipSum([b, a]);
    expect(whole).toMatchObject({ frames: 2, bytes: 1572865, mb: 2, sha256: sum(`${'a'.repeat(64)}  frame-000000.png\n${'b'.repeat(64)}  frame-000001.png\n`) });
    expect(clipSum([a, b]).sha256).toBe(whole.sha256);
    expect(clipSum([a, { ...b, sha256: 'c'.repeat(64) }]).sha256).not.toBe(whole.sha256);
    expect(clipSum([a]).sha256).not.toBe(whole.sha256);
    // No frames, no sum.
    expect(clipSum([])).toMatchObject({ frames: 0, bytes: 0, mb: 0, sha256: null });
  });

  it('records the five things of a run: the floor, the count, the free disk before and after, the sum of the clip', () => {
    const floor = lowerFloor(ask({ freeMb: () => 940 }));
    const watch = floorWatch({ floor, freeMb: () => 700 });
    const clip = clipSum([{ name: 'frame-000000.png', bytes: 3 * 1048576, sha256: 'd'.repeat(64) }]);
    const said = floorDeparture({ floor, watch, settingGb: 10, framesDrawn: 1, folder: 'out/work/seq/clip/frames', clip, freeMbAfter: 512 });
    expect(said).toMatchObject({ floorMb: 930, countMb: 430, freeMbBefore: 940, freeMbAfter: 512, clipSum: clip.sha256, clip, wroteOverTheCount: false, disk: 'the disk the frames go to; no memory disk', again: 'the lead, Dec 11, 2026, 8:37 PM MT' });
    expect(said.counted).toBe('240 of the 240 frames of the largest clip, 430 MB, rounded up: counted before a frame was drawn, never measured');
    expect('fault' in said).toBe(false);
    // A run that ended without its record says the same five and its fault; with no frame there is no sum.
    const thrown = floorDeparture({ floor, watch, settingGb: 10, framesDrawn: 0, folder: 'out/work/seq/clip/frames', clip: clipSum([]), freeMbAfter: 939, fault: 'the page refused the take' });
    expect(thrown).toMatchObject({ floorMb: 930, countMb: 430, freeMbBefore: 940, freeMbAfter: 939, clipSum: null, fault: 'the page refused the take' });
    // A clip that wrote more than was counted says so.
    const fat = clipSum([{ name: 'frame-000000.png', bytes: 430 * 1048576 + 1, sha256: 'e'.repeat(64) }]);
    expect(floorDeparture({ floor, watch, settingGb: 10, framesDrawn: 1, folder: 'f', clip: fat, freeMbAfter: 509 }).wroteOverTheCount).toBe(true);
    expect(floorDeparture({ floor: lowerFloor(ask({ memory: true, freeMb: () => 2500 })), watch, settingGb: 10, framesDrawn: 0, folder: 'f' })).toMatchObject({ disk: 'a memory disk, where the frames go', stopUnderMb: 2000, clipSum: null, freeMbAfter: null });
  });

  it('in the command every ending of a run records them: in record.json, or in departure.json where the run ends without its record', () => {
    const tool = readFileSync(rootPath('tools', 'seq.mjs'), 'utf8');
    const code = tool.split('\n').filter((line) => !/^\s*\/\//.test(line)).join('\n');
    // The five are read when the record is written: the frames as they stand in the folder, and the free disk then.
    expect(code).toContain('const clipNow = () => clipSum(existsSync(framesDir) ? readdirSync(framesDir).map((name) => ({ name, bytes: statSync(`${framesDir}/${name}`).size, sha256: sha256OfFile(`${framesDir}/${name}`) })) : []);');
    expect(code).toContain('const departureNow = (fault) => { const clip = clipNow(); return floorDeparture({ floor, watch, settingGb: disk.need, framesDrawn: clip.frames, folder: relative(rootPath(), framesDir), clip, freeMbAfter: diskAt(outDir).freeMb, fault }); };');
    // A run that reaches its record: the departure is in it, and the run is marked recorded once the file is written.
    const written = code.indexOf('writeOut(`${outDir}/record.json`');
    expect(code.indexOf('...(floor ? { diskDeparture: floorEnd.departureNow() } : {}),')).toBeGreaterThan(-1);
    expect(code.slice(written).indexOf('floorEnd.recorded = true;')).toBeGreaterThan(-1);
    expect(code.slice(0, written)).not.toContain('floorEnd.recorded = true');
    // A run that ends without it, by a fault or by a hand: when the process ends, the same five are written with the fault.
    const end = code.slice(code.indexOf("process.on('exit', (code) => {"), code.indexOf("for (const signal of ['SIGINT', 'SIGTERM'])"));
    expect(end).toContain('if (floorEnd.recorded) return;');
    expect(end).toMatch(/writeOut\(`\$\{outDir\}\/departure\.json`, `\$\{JSON\.stringify\(\{ is: '[^']+', ok: false, diskDeparture: departureNow\(fault\) \}, null, 1\)\}\\n`\);/);
    expect(end.indexOf('if (floorEnd.recorded) return;')).toBeLessThan(end.indexOf('writeOut(`${outDir}/departure.json`'));
    expect(code).toContain("for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => { floorEnd.fault = `the run was stopped by ${signal}`; process.exit(1); });");
    // The hook stands before the page is opened, so a page that cannot be opened is recorded too.
    expect(code.indexOf("process.on('exit', (code) => {")).toBeLessThan(code.indexOf('await openShowcase('));
    expect(code.match(/process\.on\('exit'/g)).toHaveLength(1);
  });
});
