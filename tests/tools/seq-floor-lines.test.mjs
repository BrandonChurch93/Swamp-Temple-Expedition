// The lines of the lower floor of one run of `npm run seq` (--disk-floor-mb). The lead, Dec 11, 2026, 9:17 PM MT, word
// for word: "First a refusal writes a line, and a run writes a start line before any work and an end line after, so a
// kill shows; each tested red once. Once landed green the first run is the measurement: free space at start, lowest
// and end; its figure then replaces 430 by a tested commit. Until then the floor stays 930." (The deputy's note n4293.)
//
// All cases here are new; no line of tests/tools/seq-floor.test.mjs or tests/tools/seq.test.mjs is changed. Nothing
// here opens a page or draws a frame. The writer and the reader are plain functions (tools/lib/seq-core.mjs). The kill
// is a real one: a small process of the test's own writes a start line with the writer and is killed. The command is
// started only on lines it refuses, and the folder each such line names is laid out by the test with a file in it, so
// that no case can draw even with a refusal broken. The command's own lines go where it writes them, the file of
// lines in the folder of the runs; each line of a test is known by its name, which begins "test-floor-lines-".
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import * as core from '../../tools/lib/seq-core.mjs';

// The names are read off the module when a case runs, so that on a head that lacks them (main as it stood before
// these lines) each case is red by itself, and none hides behind a file that could not be read.
const { LOWER_FLOOR, floorWatch } = core;
const FLOOR_LINES = core.FLOOR_LINES ?? { file: 'lower-floor-lines.jsonl' };
const floorLines = (given) => core.floorLines(given);
const floorLinesRead = (text) => core.floorLinesRead(text);
const floorKilled = (given) => core.floorKilled(given);

const config = readConfig();
const clipTier = config.tools.judged.clipTiers.working;
const units = Object.keys(config.units);
const most = config.quality.clipSeconds * config.formats[config.tools.seq.format].fps;

/** What `lowerFloor` answers for a good ask: 930 MB, a clip counted at 430 MB, 1,000 MB free at the start. */
const floor = { flag: '--disk-floor-mb', figureMb: 930, freeMbAtStart: 1000, unit: units[0], frames: most, mostFrames: most, stopMb: 500, countMb: 430, memory: false };
/** A writer that keeps its lines in a list, with a clock that counts. */
const writer = (over = {}) => {
  const kept = [];
  let tick = 0;
  const log = floorLines({ append: (text) => kept.push(text), pid: 4242, argv: ['--unit', units[0]], asked: { figure: '930', unit: units[0], name: 'a-name', tier: clipTier }, now: () => `2026-12-11T00:00:0${tick++}.000Z`, ...over });
  return { log, kept, lines: () => kept.map((text) => JSON.parse(text)) };
};
/** A watch that read the free disk at each of these figures while the run drew. */
const watched = (...figures) => {
  const state = { asked: 0 };
  const watch = floorWatch({ floor, freeMb: () => figures[state.asked++] });
  figures.forEach((_, index) => watch.before(index, index));
  return watch;
};

describe('the lines of the lower floor: the lead\'s words and numbers', () => {
  it('one file of lines in the folder of the runs; 430 and 930 stay as they are', () => {
    expect(core.FLOOR_LINES).toEqual({ file: 'lower-floor-lines.jsonl', by: 'the lead, Dec 11, 2026, 9:17 PM MT' });
    expect(Object.isFrozen(core.FLOOR_LINES)).toBe(true);
    expect(LOWER_FLOOR.leastMb).toBe(930);
    expect(LOWER_FLOOR.largestClipMb).toBe(430);
    expect(LOWER_FLOOR.stopMb).toBe(500);
  });
});

describe('the lines of the lower floor: a refusal writes a line', () => {
  it('one line, with the words of the refusal, what was asked, the free disk that was read, the time and the process', () => {
    const { log, kept, lines } = writer();
    log.read(846, false);
    const said = log.refusal('Free disk is 846 MB and this run needs 930 MB');
    expect(kept).toHaveLength(1);
    expect(kept[0].endsWith('\n')).toBe(true);
    expect(kept[0].slice(0, -1)).not.toContain('\n');
    expect(lines()[0]).toEqual({
      line: 'refusal', at: '2026-12-11T00:00:00.000Z', pid: 4242, flag: '--disk-floor-mb', figure: '930', unit: units[0], name: 'a-name', tier: clipTier,
      freeMb: 846, memory: false, words: 'Free disk is 846 MB and this run needs 930 MB', drawn: 'nothing', argv: ['--unit', units[0]],
    });
    expect(said).toEqual({ line: lines()[0], written: true, why: null });
    expect(log.started()).toBe(false);
  });

  it('a refusal before the disk was read, with nothing asked by name, still writes its line', () => {
    const { log, lines } = writer({ asked: { figure: true } });
    log.refusal('--tier nonesuch is not a tier of tiers');
    expect(lines()).toHaveLength(1);
    expect(lines()[0]).toMatchObject({ line: 'refusal', figure: true, unit: null, name: null, tier: null, freeMb: null, memory: null, words: '--tier nonesuch is not a tier of tiers' });
  });

  it('one line and no more: a second refusal writes nothing, and so does a start after a refusal', () => {
    const { log, kept } = writer();
    log.refusal('once');
    expect(log.refusal('twice')).toBeNull();
    expect(log.start({ floor, folder: 'a-folder' })).toBeNull();
    expect(kept).toHaveLength(1);
  });

  it('a run that has its start line is no refusal: its fault goes to its end line', () => {
    const { log, lines } = writer();
    log.start({ floor, folder: 'a-folder' });
    expect(log.refusal('the page could not be opened')).toBeNull();
    expect(lines().map((line) => line.line)).toEqual(['start']);
  });

  it('a line that cannot be written says why and throws nothing, so the refusal itself is still said', () => {
    const { log } = writer({ append: () => { throw new Error('ENOSPC: no space left on device'); } });
    const said = log.refusal('a refusal');
    expect(said.written).toBe(false);
    expect(said.why).toBe('ENOSPC: no space left on device');
    expect(said.line.words).toBe('a refusal');
    const other = writer({ append: () => { throw new Error('EACCES'); } });
    expect(other.log.start({ floor, folder: 'a-folder' })).toMatchObject({ written: false, why: 'EACCES' });
    expect(other.log.end({ exitCode: 0, recorded: true, watch: watched(), freeMbAtEnd: 900 })).toMatchObject({ written: false, why: 'EACCES' });
  });
});

describe('the lines of the lower floor: a run writes a start line and an end line', () => {
  it('the start line: the floor, the count, the stop line, the free disk at the start, the unit, the frames, the folder', () => {
    const { log, kept, lines } = writer();
    expect(log.started()).toBe(false);
    const said = log.start({ floor, folder: 'out/work/seq/a-clip' });
    expect(kept).toHaveLength(1);
    expect(lines()[0]).toEqual({
      line: 'start', run: '2026-12-11T00:00:00.000Z-4242', at: '2026-12-11T00:00:00.000Z', pid: 4242, flag: '--disk-floor-mb', floorMb: 930, countMb: 430, stopMb: 500,
      freeMbAtStart: 1000, memory: false, unit: units[0], frames: most, folder: 'out/work/seq/a-clip', argv: ['--unit', units[0]],
    });
    expect(said.written).toBe(true);
    expect(log.started()).toBe(true);
    expect(log.start({ floor, folder: 'out/work/seq/a-clip' })).toBeNull();
    expect(kept).toHaveLength(1);
  });

  it('the end line answers the start line by its run, and holds the free disk at the start, the lowest seen and at the end', () => {
    const { log, lines } = writer();
    log.start({ floor, folder: 'a-folder' });
    const said = log.end({ exitCode: 0, recorded: true, fault: 'not said of a whole run', watch: watched(990, 720, 760), freeMbAtEnd: 780, framesWritten: 240, clipBytes: 251000000 });
    expect(lines()).toHaveLength(2);
    expect(lines()[1]).toEqual({
      line: 'end', run: lines()[0].run, at: '2026-12-11T00:00:01.000Z', pid: 4242, ok: true, exitCode: 0, record: 'record.json', stopped: null,
      freeMb: { atStart: 1000, lowest: 720, atEnd: 780 }, readingsWhileDrawing: 3, framesWritten: 240, clipBytes: 251000000,
    });
    expect(said.written).toBe(true);
    expect(log.end({ exitCode: 0, recorded: true, watch: watched(), freeMbAtEnd: 1 })).toBeNull();
    expect(lines()).toHaveLength(2);
  });

  it.each([
    ['a reading while drawing', [990, 600, 900], 800, 600],
    ['the reading at the end', [990, 900], 640, 640],
    ['the reading at the start', [1200, 1100], 1050, 1000],
    ['the start, where the end could not be read', [], null, 1000],
  ])('the lowest seen is the least of the start, every reading while drawing and the end: %s', (_, readings, atEnd, lowest) => {
    const { log, lines } = writer();
    log.start({ floor, folder: 'a-folder' });
    log.end({ exitCode: 0, recorded: true, watch: watched(...readings), freeMbAtEnd: atEnd });
    expect(lines()[1].freeMb).toEqual({ atStart: 1000, lowest, atEnd });
  });

  it('a run that ended without its record, or with a fault, is no pass in its end line, and the line says what stopped it', () => {
    const fault = writer();
    fault.log.start({ floor, folder: 'a-folder' });
    fault.log.end({ exitCode: 1, recorded: false, fault: 'the run was stopped by SIGTERM', watch: watched(900), freeMbAtEnd: 880, framesWritten: 1, clipBytes: 5 });
    expect(fault.lines()[1]).toMatchObject({ line: 'end', ok: false, exitCode: 1, record: 'departure.json', fault: 'the run was stopped by SIGTERM', framesWritten: 1 });
    const stopped = writer();
    stopped.log.start({ floor, folder: 'a-folder' });
    stopped.log.end({ exitCode: 1, recorded: true, watch: watched(700, 499), freeMbAtEnd: 499, framesWritten: 1, clipBytes: 5 });
    expect(stopped.lines()[1]).toMatchObject({ ok: false, record: 'record.json', freeMb: { atStart: 1000, lowest: 499, atEnd: 499 } });
    expect(stopped.lines()[1].stopped).toMatchObject({ place: 1, frame: 1, freeMb: 499 });
    expect(stopped.lines()[1]).not.toHaveProperty('fault');
  });

  it('no end line without a start line', () => {
    const { log, kept } = writer();
    expect(log.end({ exitCode: 0, recorded: true, watch: watched(), freeMbAtEnd: 900 })).toBeNull();
    expect(kept).toHaveLength(0);
  });
});

describe('the lines of the lower floor: read again, so a kill shows', () => {
  /** A file of lines: a run that ended, a refusal, and a run of process 5151 that has its start line and no end. */
  const sample = () => {
    const whole = writer();
    whole.log.start({ floor, folder: 'first' });
    whole.log.end({ exitCode: 0, recorded: true, watch: watched(900), freeMbAtEnd: 800 });
    const killed = writer({ pid: 5151 });
    killed.log.start({ floor, folder: 'second' });
    const refused = writer({ pid: 6161 });
    refused.log.refusal('refused');
    return { whole, killed, text: [...whole.kept, ...refused.kept, ...killed.kept].join('') };
  };

  it('a start line with its end line is a run that ended; a start line with no end line is named', () => {
    const read = floorLinesRead(sample().text);
    expect(read.refusals.map((line) => line.pid)).toEqual([6161]);
    expect(read.runs.map((run) => [run.start.folder, run.end === null ? null : run.end.line])).toEqual([['first', 'end'], ['second', null]]);
    expect(read.noEnd.map((start) => start.pid)).toEqual([5151]);
    expect(read.unread).toEqual([]);
    expect(floorLinesRead('')).toEqual({ refusals: [], runs: [], noEnd: [], unread: [] });
    expect(floorLinesRead(undefined)).toEqual({ refusals: [], runs: [], noEnd: [], unread: [] });
  });

  it('an end line answers one start line only, and only its own', () => {
    const { whole, killed } = sample();
    const [start, end] = whole.kept;
    expect(floorLinesRead(`${start}${end}${end}`).unread).toEqual([end.trim()]);
    expect(floorLinesRead(`${killed.kept[0]}${end}`).noEnd).toHaveLength(1);
    expect(floorLinesRead(`${end}${start}`).noEnd).toHaveLength(1);
  });

  it('a line that is none of the three is named, never dropped in silence', () => {
    const read = floorLinesRead(`${sample().text}half a li\n{"line":"other"}\n`);
    expect(read.unread).toEqual(['half a li', '{"line":"other"}']);
    expect(read.runs).toHaveLength(2);
  });

  it('says a run was killed where its start line has no end line and its process is gone; a run that still draws, or this one, is not named', () => {
    const { whole, text } = sample();
    const gone = floorKilled({ text, alive: () => false, self: 1 });
    expect(gone).toHaveLength(1);
    expect(gone[0]).toBe(`a run under the lower floor has a start line and no end line: it was killed, or its machine stopped (process 5151, unit ${units[0]}, second, started 2026-12-11T00:00:00.000Z). What it wrote stands in that folder; its free disk at the end was never read.`);
    expect(floorKilled({ text, alive: (pid) => pid === 5151, self: 1 })).toEqual([]);
    expect(floorKilled({ text, alive: () => false, self: 5151 })).toEqual([]);
    expect(floorKilled({ text: whole.kept.join(''), alive: () => false, self: 1 })).toEqual([]);
  });
});

describe('the lines of the lower floor: a real process, a real file, a real kill', () => {
  const dir = mkdtempSync(join(tmpdir(), 'floor-lines-'));
  const helper = join(dir, 'a-run.mjs');
  beforeAll(() => {
    // A stand-in for a run, wired as the command wires it: the start line before any work, the end line when the
    // process ends, a hand that stops it by SIGTERM. Its work is to wait.
    writeFileSync(helper, `import { appendFileSync } from 'node:fs';
import { floorLines } from ${JSON.stringify(pathToFileURL(rootPath('tools', 'lib', 'seq-core.mjs')).href)};
const [file, way] = process.argv.slice(2);
const log = floorLines({ append: (text) => appendFileSync(file, text), pid: process.pid, argv: [way], asked: {}, now: () => new Date().toISOString() });
const floor = ${JSON.stringify(floor)};
const watch = { said: () => ({ leastFreeMb: 700, readings: 3, stopped: null }) };
let fault = null;
process.on('exit', (code) => { log.end({ exitCode: code, recorded: way === 'whole', fault, watch, freeMbAtEnd: 800, framesWritten: 3, clipBytes: 9 }); });
process.on('SIGTERM', () => { fault = 'the run was stopped by SIGTERM'; process.exit(1); });
log.start({ floor, folder: way });
console.log('started');
if (way === 'whole') process.exit(0);
setInterval(() => {}, 1000);
`);
  });
  afterAll(() => { rmSync(dir, { recursive: true, force: true }); });
  /** Starts the stand-in, waits until it says it started, sends the signal if one is given, and waits for its end. */
  const run = (file, way, signal) => new Promise((done, failed) => {
    const child = spawn(process.execPath, [helper, file, way], { stdio: ['ignore', 'pipe', 'inherit'] });
    child.on('error', failed);
    child.stdout.on('data', (data) => { if (signal && String(data).includes('started')) child.kill(signal); });
    child.on('close', (code, by) => done({ pid: child.pid, code, by }));
  });

  it('a run that is killed leaves its start line and no end line, and the file says so', async () => {
    const file = join(dir, 'killed.jsonl');
    const ended = await run(file, 'killed', 'SIGKILL');
    expect(ended.by).toBe('SIGKILL');
    const read = floorLinesRead(readFileSync(file, 'utf8'));
    expect(read.runs).toHaveLength(1);
    expect(read.runs[0].start).toMatchObject({ line: 'start', pid: ended.pid, folder: 'killed', freeMbAtStart: 1000 });
    expect(read.runs[0].end).toBeNull();
    expect(read.noEnd).toHaveLength(1);
    expect(floorKilled({ text: readFileSync(file, 'utf8'), self: process.pid, alive: (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } } })).toHaveLength(1);
  });

  it('a run that ends by itself, and one a hand stops, each leave a start line and its end line', async () => {
    const file = join(dir, 'ended.jsonl');
    const whole = await run(file, 'whole', null);
    const stopped = await run(file, 'stopped', 'SIGTERM');
    expect([whole.code, stopped.code]).toEqual([0, 1]);
    const read = floorLinesRead(readFileSync(file, 'utf8'));
    expect(read.noEnd).toEqual([]);
    expect(read.unread).toEqual([]);
    expect(read.runs.map((r) => [r.start.pid, r.end.pid, r.end.ok, r.end.record, r.end.fault])).toEqual([
      [whole.pid, whole.pid, true, 'record.json', undefined],
      [stopped.pid, stopped.pid, false, 'departure.json', 'the run was stopped by SIGTERM'],
    ]);
    expect(read.runs[0].end.freeMb).toEqual({ atStart: 1000, lowest: 700, atEnd: 800 });
    expect(floorKilled({ text: readFileSync(file, 'utf8'), self: process.pid, alive: () => false })).toEqual([]);
  });
});

describe('the lines of the lower floor: in the command', () => {
  const tool = readFileSync(rootPath('tools', 'seq.mjs'), 'utf8');
  const code = tool.split('\n').filter((line) => !/^\s*\/\//.test(line)).join('\n');
  const seq = (flags) => spawnSync(process.execPath, [rootPath('tools', 'seq.mjs'), ...flags], { cwd: rootPath(), encoding: 'utf8' });
  // The folder of every line started here holds a file of the test's, as in tests/tools/seq-floor.test.mjs: were a
  // refusal broken, the command would still stop at that folder, before its start line, its note and the page.
  const name = `test-floor-lines-${process.pid}-${Date.now()}`;
  const folder = rootPath(config.tools.seq.folder, name);
  const linesFile = rootPath(config.tools.seq.folder, FLOOR_LINES.file);
  // The file is read here by the test's own hand, line by line, and not by the reader under test: so on a head whose
  // command writes no line, the case is red for that and for nothing else.
  const mine = () => {
    const lines = existsSync(linesFile) ? readFileSync(linesFile, 'utf8').split('\n').filter((raw) => raw.trim()).map((raw) => JSON.parse(raw)) : [];
    return { refusals: lines.filter((line) => line.line === 'refusal'), starts: lines.filter((line) => line.line === 'start') };
  };
  const ofMine = (lines) => lines.filter((line) => line.name === name || String(line.folder ?? '').endsWith(name));
  beforeAll(() => { mkdirSync(folder, { recursive: true }); writeFileSync(`${folder}/held-by-the-test.txt`, 'a file of tests/tools/seq-floor-lines.test.mjs\n'); });
  afterAll(() => { rmSync(folder, { recursive: true, force: true }); });
  const good = ['--tier', clipTier, '--from', '0', '--count', String(most), '--unit', units[0], '--name', name];

  it('each start of the command that is refused under the flag adds one line to the file, with the words it said; without the flag none', () => {
    expect(ofMine(mine().refusals)).toHaveLength(0);
    const under = seq([...good, '--disk-floor-mb', '929']);
    expect(under.status).not.toBe(0);
    let lines = ofMine(mine().refusals);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({ line: 'refusal', pid: under.pid, flag: '--disk-floor-mb', figure: '929', unit: units[0], name, tier: clipTier, drawn: 'nothing' });
    expect(lines[0].words).toMatch(/is never under 930 MB/);
    expect(under.stderr).toContain(`seq: ${lines[0].words}`);
    expect(typeof lines[0].freeMb).toBe('number');
    expect(lines[0].argv).toEqual([...good, '--disk-floor-mb', '929']);
    // A refusal that is not the floor's own, said before the floor is asked: under the flag it has its line too.
    const early = seq([...good.slice(2), '--tier', 'nonesuch', '--disk-floor-mb', '930']);
    expect(early.stderr).toContain('--tier nonesuch is not a tier of tiers');
    lines = ofMine(mine().refusals);
    expect(lines).toHaveLength(2);
    expect(lines[1]).toMatchObject({ pid: early.pid, words: '--tier nonesuch is not a tier of tiers', freeMb: null });
    // The machine's own free disk under the figure: no disk holds this one.
    const full = seq([...good, '--disk-floor-mb', '999999999999']);
    lines = ofMine(mine().refusals);
    expect(lines).toHaveLength(3);
    expect(lines[2].words).toMatch(/^Free disk is [0-9]+ MB and this run needs 999999999999 MB/);
    expect(full.stderr).toContain(`Free disk is ${lines[2].freeMb} MB`);
    // Without the flag the same refusal writes no line: nothing changes for a run that does not ask for the floor.
    const plain = seq([...good.slice(2), '--tier', 'nonesuch']);
    expect(plain.stderr).toContain('--tier nonesuch is not a tier of tiers');
    expect(ofMine(mine().refusals)).toHaveLength(3);
    // No run began: no start line of this name, and the folder of the test stands as it was.
    expect(ofMine(mine().starts)).toHaveLength(0);
    expect(readdirSync(folder)).toEqual(['held-by-the-test.txt']);
    for (const run of [under, early, full, plain]) expect(run.stdout).not.toMatch(/START LINE|END LINE|DEPARTURE/);
  });

  it('the lines are made only under the flag, in one file of the folder of the runs, by a write that is done before it returns; the file is never removed or written over', () => {
    expect(code).toContain('let floorLog = null;');
    expect(code).toContain('const linesFile = rootPath(settings.folder, FLOOR_LINES.file);');
    const made = code.indexOf('if (flags[LOWER_FLOOR.flag] !== undefined) {\n    floorLog = floorLines({');
    expect(made).toBeGreaterThan(code.indexOf('const settings = seqSettings(config);'));
    expect(made).toBeLessThan(code.indexOf('if (typeof config.tiers[tier] !== \'object\') throw new Error('));
    expect(code.match(/floorLog = /g)).toHaveLength(2);
    expect(code).toContain('append: (text) => { mkdirSync(dirname(linesFile), { recursive: true }); appendFileSync(linesFile, text); }, pid: process.pid, argv: process.argv.slice(2),');
    expect(code).toContain('asked: { figure: flags[LOWER_FLOOR.flag], unit: flags.unit, name: flags.name, tier: flags.tier }, now: () => new Date().toISOString(),');
    expect(code.match(/appendFileSync\(/g)).toHaveLength(1);
    expect(code).not.toMatch(/(rmSync|writeOut|writeFileSync|unlinkSync|renameSync)\(\s*linesFile/);
  });

  it('a refusal: the fault of any ending before the start line goes to the file, and is still said aloud', () => {
    expect(code).toContain('function floorRefused(error) {\n  const refused = floorLog ? floorLog.refusal(error.message) : null;');
    expect(code).toContain('main().catch((error) => { floorRefused(error); console.error(`seq: ${error.message}`); process.exit(1); });');
    // The free disk that was read for the floor is handed to the lines before the floor can refuse.
    const read = code.indexOf('if (floorLog) floorLog.read(floorDisk.freeMb, floorDisk.memory);');
    expect(read).toBeGreaterThan(code.indexOf('const floorDisk = '));
    expect(read).toBeLessThan(code.indexOf('const floor = lowerFloor({'));
    // Nothing between the flags and the start line ends the command but by a fault: no exit of its own stands there.
    expect(code.slice(code.indexOf('async function main() {'), code.indexOf('const begun = floorLog.start(')).match(/process\.exit\(/g)).toBeNull();
  });

  it('the start line is written after the last refusal and before any work: the note of the run, its folder, the page, a frame', () => {
    const start = code.indexOf('const begun = floorLog.start({ floor, folder: relative(rootPath(), outDir) });');
    expect(start).toBeGreaterThan(-1);
    expect(code.match(/floorLog\.start\(/g)).toHaveLength(1);
    for (const refusal of ['if (fault) throw new Error(fault);', 'if (busy) throw new Error(busy);', 'if (diskAt(outDir).dev !== floorDisk.dev) throw new Error(']) {
      expect(code.indexOf(refusal)).toBeGreaterThan(-1);
      expect(code.indexOf(refusal)).toBeLessThan(start);
    }
    for (const work of ['sayNote(null);', 'watch = floorWatch({', "process.on('exit', (code) => {", 'await openShowcase(', 'mkdirSync(framesDir', 'await drawFrame(session, index)']) {
      expect(code.indexOf(work)).toBeGreaterThan(-1);
      expect(start).toBeLessThan(code.indexOf(work));
    }
    // No start line, no run: where the line could not be written the command stops there, before any work.
    const stop = code.indexOf('if (!begun.written) throw new Error(`${floor.flag}: the start line of this run could not be written to ${relative(rootPath(), linesFile)} (${begun.why}). Nothing was drawn.`);');
    expect(stop).toBeGreaterThan(start);
    expect(code.slice(start, stop).split('\n')).toHaveLength(2);
    expect(stop).toBeLessThan(code.indexOf('sayNote(null);'));
    // Between the last refusal and the start line stands only the look for a run that was killed before.
    const between = code.slice(code.indexOf('if (diskAt(outDir).dev !== floorDisk.dev) throw new Error('), start).split('\n').slice(1).filter((line) => line.trim());
    expect(between).toHaveLength(1);
    expect(between[0]).toContain("for (const words of floorKilled({ text: existsSync(linesFile) ? readFileSync(linesFile, 'utf8') : '', self: process.pid,");
    expect(between[0]).toContain('console.log(`seq: NOTE: ${words}`);');
  });

  it('the end line is written at every ending the run can speak of: first in the hook of the end, before the record is asked for; with the free disk read then', () => {
    const hook = code.slice(code.indexOf("process.on('exit', (code) => {"), code.indexOf("for (const signal of ['SIGINT', 'SIGTERM'])"));
    const end = hook.indexOf('const ended = floorLog.end({ exitCode: code, recorded: floorEnd.recorded, fault: floorEnd.fault ?? `the run ended with exit code ${code} before its record was written`, watch, freeMbAtEnd: diskAt(outDir).freeMb, framesWritten: sizes.length, clipBytes: sizes.reduce((sum, bytes) => sum + bytes, 0) });');
    expect(end).toBeGreaterThan(-1);
    expect(end).toBeLessThan(hook.indexOf('if (floorEnd.recorded) return;'));
    expect(end).toBeLessThan(hook.indexOf('writeOut(`${outDir}/departure.json`'));
    expect(code.match(/floorLog\.end\(/g)).toHaveLength(1);
    expect(hook).toContain('const sizes = existsSync(framesDir) ? readdirSync(framesDir).map((name) => statSync(`${framesDir}/${name}`).size) : [];');
    expect(hook).toContain('seq: END LINE: free disk at the start ${ended.line.freeMb.atStart} MB, lowest seen ${ended.line.freeMb.lowest} MB, at the end ${ended.line.freeMb.atEnd} MB;');
    // The hook of the end stands before the page is opened, and a hand that stops the run reaches it.
    expect(code.indexOf("process.on('exit', (code) => {")).toBeLessThan(code.indexOf('await openShowcase('));
    expect(code).toContain("for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => { floorEnd.fault = `the run was stopped by ${signal}`; process.exit(1); });");
  });
});
