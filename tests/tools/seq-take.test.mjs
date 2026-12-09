// `npm run seq -- --take <file>` and the file the walk and the performer write (kit/PROGRESS.md, Open items: "`npm run seq
// -- --take` reads no inputs from the performer's take file"). That file holds its take under `take`, beside its format
// and its areas; it was handed to the page whole, and since every field of a take may be left out nothing was refused: the
// page played a take of no inputs and of no stated length. No page is opened here and nothing is drawn: each command is
// refused in words, or by the disk rule with a figure handed in, before a folder is made.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { START_PRESET } from '../../src/capture/presets.ts';
import * as core from '../../tools/lib/seq-core.mjs';

const config = readConfig();
const areas = core.routeAreas(config);
const input = (tick) => ({ tick, head: { p: [0, 1.65, 0], q: [0, 0, 0, 1] }, move: { forward: 1, right: 0, run: false }, turnDeg: 0 });
const takeOf = (over = {}) => ({ preset: START_PRESET, seed: config.seed, inputs: [input(0), input(5), input(40)], frames: 10, ...over });
// As the walk and the performer write it: { format, list, take, areas: [{ unit, tick }] }.
const fileOf = (format, over = {}) => ({ record: { tool: 'perform' }, format, list: 'made by tests/tools/seq-take.test.mjs', take: takeOf(), areas: [{ unit: areas[0].unit, tick: 0 }, { unit: areas[1].unit, tick: 12 }], ...over });

describe('what --take hands to the page', () => {
  // A made-up name: the reader holds none of its own, the caller hands in the walk's.
  const format = 'made-up-take/7';

  it('tells the file the walk and the performer write from a take itself', () => {
    expect(core.holdsWalkTake(fileOf(format))).toBe(true);
    expect(core.holdsWalkTake({ take: takeOf() })).toBe(true);
    expect(core.holdsWalkTake({ format })).toBe(true);
    expect(core.holdsWalkTake({ areas: [] })).toBe(true);
    for (const bare of [takeOf(), {}, { inputs: [] }, null, undefined, [], 'take', 3]) expect(core.holdsWalkTake(bare)).toBe(false);
  });

  it('is the take under `take` of that file, with every input of it, and not the file', () => {
    const made = fileOf(format);
    const given = core.takeGiven(made, { format, name: 'whole.take.json' });
    expect(given.take).toBe(made.take);
    expect(given.take.inputs).toHaveLength(3);
    expect(given.take.frames).toBe(10);
    expect(given.walk.entries).toEqual(made.areas);
    expect(given.walk.list).toBe(made.list);
    expect(core.takeFaults(given.take)).toEqual([]);
  });

  it('is a take itself as it is, and no format is asked for it', () => {
    const bare = takeOf();
    expect(core.takeGiven(bare)).toEqual({ take: bare, walk: null });
    expect(core.takeGiven(bare).take).toBe(bare);
    expect(core.takeGiven({}, { format: null })).toEqual({ take: {}, walk: null });
    // What is no take at all passes on, and the frame interface's reading refuses it as before.
    expect(core.takeFaults(core.takeGiven(null).take).length).toBe(1);
  });

  it('refuses in words a file of another format, one the walk would not write, and a branch whose walk names no format', () => {
    expect(() => core.takeGiven(fileOf('walk-report/9'), { format, name: 'a.report.json' })).toThrow(`a.report.json is not the file this tool reads: its format is "walk-report/9", and the take the walk writes beside its report is "${format}"`);
    expect(() => core.takeGiven({ take: takeOf() }, { format, name: 'a.json' })).toThrow(/it names no format/);
    expect(() => core.takeGiven(fileOf(format, { areas: undefined }), { format, name: 'a.take.json' })).toThrow(/is not as the walk writes it: areas is a list/);
    expect(() => core.takeGiven(fileOf(format, { take: takeOf({ inputs: [input(4), input(3)] }) }), { format })).toThrow(/before the one ahead/);
    expect(() => core.takeGiven(fileOf(format, { take: takeOf({ inputs: [] }) }), { format })).toThrow(/the take holds no inputs/);
    for (const none of [null, undefined, '']) expect(() => core.takeGiven(fileOf(format), { format: none, name: 'whole.take.json' })).toThrow(/whole\.take\.json holds its take under `take`.*the walk on this branch names no format/);
  });
});

describe('npm run seq -- --take <file>, the command; no page is opened', () => {
  const scratch = rootPath('out', 'work', 'scratch', 'seq-take-test');
  afterAll(() => rmSync(scratch, { recursive: true, force: true }));
  const need = config.work.freeDiskGb;
  // A figure under the number: a run that nothing refuses in words stops at the disk rule, before a folder is made.
  const shortDisk = ['--free-disk-gb', String(need - 0.5)];
  const diskRefusal = new RegExp(`Free disk is ${(need - 0.5).toFixed(1)} GB and a render needs ${need} GB`);
  const seq = (name, flags) => spawnSync(process.execPath, [rootPath('tools', 'seq.mjs'), ...flags, '--tier', config.tools.seq.tier, '--name', name, ...shortDisk], { cwd: rootPath(), encoding: 'utf8' });
  const written = (name, made) => {
    mkdirSync(scratch, { recursive: true });
    const file = join(scratch, name);
    writeFileSync(file, `${JSON.stringify(made)}\n`);
    return file;
  };
  const noFolder = (name) => expect(existsSync(rootPath(config.tools.seq.folder, name))).toBe(false);

  it('reads the take of the performer\'s file: its preset, its seed, the count of its inputs and of its frames are named', async () => {
    const { TAKE_FORMAT } = await import('../../src/walk/play.ts');
    const file = written('performer.take.json', fileOf(TAKE_FORMAT));
    const name = 'test-take-of-the-performer';
    const run = seq(name, ['--take', file, '--from', '0', '--count', '1']);
    expect(run.stdout).toContain(`seq: read ${file} (${TAKE_FORMAT}), the take under \`take\`: preset ${START_PRESET}, seed ${config.seed}, 3 inputs, 10 frames.`);
    // Nothing of it is refused in words: the run comes to the disk rule and stops there.
    expect(run.status).not.toBe(0);
    expect(run.stderr).toMatch(diskRefusal);
    noFolder(name);
  });

  it('holds a run to the length of the performer\'s take: a run past its last frame is refused in words', async () => {
    const { TAKE_FORMAT } = await import('../../src/walk/play.ts');
    const file = written('performer-short.take.json', fileOf(TAKE_FORMAT));
    const name = 'test-take-of-the-performer-past-its-end';
    const run = seq(name, ['--take', file, '--from', '20', '--count', '5']);
    expect(run.status).not.toBe(0);
    expect(run.stderr).toMatch(/the run ends at frame 24; the take holds 10 frames/);
    expect(run.stderr).not.toMatch(diskRefusal);
    noFolder(name);
  });

  it('refuses in words a file of another format, and a performer\'s file whose take the frame interface would not read', async () => {
    const { TAKE_FORMAT, REPORT_FORMAT } = await import('../../src/walk/play.ts');
    const report = seq('test-take-of-another-format', ['--take', written('performer.report.json', fileOf(REPORT_FORMAT)), '--from', '0', '--count', '1']);
    expect(report.status).not.toBe(0);
    expect(report.stderr).toContain(`is not the file this tool reads: its format is "${REPORT_FORMAT}", and the take the walk writes beside its report is "${TAKE_FORMAT}"`);
    expect(report.stderr).not.toMatch(diskRefusal);
    noFolder('test-take-of-another-format');
    const unordered = seq('test-take-out-of-order', ['--take', written('unordered.take.json', fileOf(TAKE_FORMAT, { take: takeOf({ inputs: [input(0), input(9), input(3)] }) })), '--from', '0', '--count', '1']);
    expect(unordered.status).not.toBe(0);
    expect(unordered.stderr).toMatch(/before the one ahead/);
    expect(unordered.stderr).not.toMatch(diskRefusal);
    noFolder('test-take-out-of-order');
  });

  it('reads a take itself as before: held to its own length, its faults named, and no line of a walk\'s file printed', () => {
    const file = written('bare.json', takeOf());
    const past = seq('test-bare-take-past-its-end', ['--take', file, '--from', '20', '--count', '5']);
    expect(past.status).not.toBe(0);
    expect(past.stderr).toMatch(/the run ends at frame 24; the take holds 10 frames/);
    const within = seq('test-bare-take', ['--take', file, '--from', '0', '--count', '1']);
    expect(within.stdout).not.toMatch(/seq: read /);
    expect(within.stderr).toMatch(diskRefusal);
    const faulty = seq('test-bare-take-out-of-order', ['--take', written('bare-unordered.json', takeOf({ inputs: [input(4), input(3)] })), '--from', '0', '--count', '1']);
    expect(faulty.stderr).toMatch(/the take is not one the frame interface reads: .*before the one ahead/);
    for (const name of ['test-bare-take-past-its-end', 'test-bare-take', 'test-bare-take-out-of-order']) noFolder(name);
  });

  it('stands in the command once: the file of --take is read through takeGiven, and what it gives is read by takeFaults after it', () => {
    const tool = readFileSync(rootPath('tools', 'seq.mjs'), 'utf8');
    expect(tool.match(/takeGiven\(/g)).toHaveLength(1);
    expect(tool.indexOf('takeGiven(')).toBeGreaterThan(-1);
    expect(tool.indexOf('takeGiven(')).toBeLessThan(tool.indexOf('const faults = takeFaults(take);'));
    expect(tool).not.toMatch(/take = typeof flags\.take === 'string' \? JSON\.parse/);
  });
});
