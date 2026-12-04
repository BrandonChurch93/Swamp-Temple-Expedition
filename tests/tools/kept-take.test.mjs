// Tests of the kept take (the lead's note n2410, Dec 4, 2026, point 2): tools/lib/kept-take-core.mjs, npm run take,
// and the world's line of npm run determinism, each with a broken copy. No page is opened and nothing is drawn: the
// world's line holds the take against the kept file before it opens a browser.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { WORLD_ADDRESS } from '../../tools/lib/preset-core.mjs';
import { START_PRESET } from '../../src/capture/presets.ts';
import { KEPT_TAKE_FILE, KEPT_TAKE_FORMAT, canonical, compareKept, isWholeTake, keptOf, readKept, sumOf, takeOf } from '../../tools/lib/kept-take-core.mjs';

const config = readConfig();
const build = config.performer.build;
const scratch = rootPath('out', 'work', 'scratch', 'kept-take-test');
const runName = 'kept-take-test-broken';
const runFolder = rootPath('out', 'work', 'determinism', runName);
const clear = () => { rmSync(scratch, { recursive: true, force: true }); rmSync(runFolder, { recursive: true, force: true }); };
afterAll(clear);

// Inputs made by code, in the frame the walk's inputs are given in (src/walk/inputs.ts); the points are this test's own.
const at = (tick, turnDeg) => ({ tick, head: { p: [0, 1.65, 0], q: [0, 0, 0, 1] }, hands: { main: { p: [0.22, 1.35, -0.3], q: [0, 0, 0, 1] }, other: { p: [-0.22, 1.35, -0.3], q: [0, 0, 0, 1] } }, grip: { main: false, other: false }, move: { forward: 0, right: 0, run: false }, turnDeg });
const takeMade = () => ({ preset: START_PRESET, seed: config.seed, inputs: [at(0, 0), at(1, 0), at(2, 20), at(3, 0)], frames: 2 });
// The list a file of the whole take names, and one of another take, from the names the config gives.
const wholeList = `${build.takesFolder}/${build.wholeTake}.inputs.json`;
const otherList = `${build.takesFolder}/${build.landingTake}.inputs.json`;
const write = (name, value) => { mkdirSync(scratch, { recursive: true }); const file = join(scratch, name); writeFileSync(file, typeof value === 'string' ? value : `${JSON.stringify(value)}\n`); return file; };
const tool = (file, flags) => spawnSync(process.execPath, [rootPath('tools', file), ...flags], { cwd: rootPath(), encoding: 'utf8' });

describe('the sum of a take', () => {
  it('is the same whatever order the keys of its objects were written in, and counts its ticks', () => {
    const take = takeMade();
    const turned = { frames: take.frames, inputs: take.inputs.map((input) => Object.fromEntries(Object.entries(input).reverse())), seed: take.seed, preset: take.preset };
    expect(JSON.stringify(turned)).not.toBe(JSON.stringify(take));
    expect(canonical(turned)).toBe(canonical(take));
    expect(sumOf(turned)).toEqual(sumOf(take));
    expect(sumOf(take).ticks).toBe(take.inputs.length);
    expect(sumOf(take).sha256).toMatch(/^[0-9a-f]{64}$/);
  });
  it('moves with every broken copy: one number of one input, the order of two inputs, one tick less, another seed, another preset', () => {
    const sum = sumOf(takeMade());
    const broken = [
      (t) => { t.inputs[2].turnDeg += 1; },
      (t) => { t.inputs[1].head.p[1] += 0.0001; },
      (t) => { t.inputs[3].grip.main = true; },
      (t) => { [t.inputs[1], t.inputs[2]] = [t.inputs[2], t.inputs[1]]; },
      (t) => { t.seed += 1; },
      (t) => { t.preset = `${t.preset}-other`; },
      (t) => { t.frames += 1; },
    ];
    for (const breakIt of broken) {
      const copy = takeMade();
      breakIt(copy);
      expect(sumOf(copy).sha256, String(breakIt)).not.toBe(sum.sha256);
      expect(sumOf(copy).ticks).toBe(sum.ticks);
    }
    const shorter = takeMade();
    shorter.inputs.pop();
    expect(sumOf(shorter).ticks).toBe(sum.ticks - 1);
    expect(sumOf(shorter).sha256).not.toBe(sum.sha256);
  });
  it('is read from the take under `take` where the walk or the performer wrote the file, and from a plain take file; a file with no take is refused in words', () => {
    const take = takeMade();
    expect(takeOf({ format: 'a file as the walk writes it', list: wholeList, take, areas: [] })).toBe(take);
    expect(takeOf(take)).toBe(take);
    expect(() => takeOf({ list: wholeList })).toThrow(/holds no take/);
    expect(() => takeOf(null)).toThrow(/holds no take/);
  });
});

describe('the performer\'s whole take', () => {
  it('is known by the list its file names: in the folder and with the name the config gives; another list, no list and a plain take are another take', () => {
    const take = takeMade();
    expect(isWholeTake({ list: wholeList, take }, config)).toBe(true);
    expect(isWholeTake({ list: `./${wholeList}`, take }, config)).toBe(true);
    expect(isWholeTake({ list: otherList, take }, config)).toBe(build.landingTake.startsWith(`${build.wholeTake}.`));
    expect(isWholeTake({ list: `elsewhere/${build.wholeTake}.inputs.json`, take }, config)).toBe(false);
    expect(isWholeTake({ list: `${build.takesFolder}/${build.wholeTake}`, take }, config)).toBe(false);
    expect(isWholeTake({ take }, config)).toBe(false);
    expect(isWholeTake(take, config)).toBe(false);
    expect(isWholeTake({ list: wholeList, take }, {})).toBe(false);
  });
});

describe('the kept file', () => {
  it('in the repo reads, and holds nothing but what the tool writes for its two values', () => {
    const text = readFileSync(rootPath(...KEPT_TAKE_FILE), 'utf8');
    const kept = readKept(text);
    expect(kept.ticks).toBeGreaterThan(0);
    expect(text).toBe(`${JSON.stringify(keptOf(kept), null, 1)}\n`);
    expect(JSON.parse(text).format).toBe(KEPT_TAKE_FORMAT);
  });
  it('is refused in words as a broken copy: no JSON, no object, another format, no count of ticks, no sum', () => {
    const good = keptOf(sumOf(takeMade()));
    expect(readKept(JSON.stringify(good))).toEqual(sumOf(takeMade()));
    expect(() => readKept('{ not json')).toThrow(/is no JSON/);
    expect(() => readKept('[]')).toThrow(/it is no object/);
    expect(() => readKept(JSON.stringify({ ...good, format: 'kept-take/0' }))).toThrow(/its format is/);
    expect(() => readKept(JSON.stringify({ ...good, ticks: 0 }))).toThrow(/its ticks are 0/);
    expect(() => readKept(JSON.stringify({ ...good, ticks: '4' }))).toThrow(/its ticks are "4"/);
    expect(() => readKept(JSON.stringify({ ...good, sha256: good.sha256.slice(1) }))).toThrow(/no sum of 64 hex digits/);
    expect(() => readKept(JSON.stringify({ ...good, sha256: good.sha256.toUpperCase() }))).toThrow(/no sum of 64 hex digits/);
    expect(() => readKept(JSON.stringify({ format: good.format }))).toThrow(/its ticks are undefined, .*; its sha256 is undefined/);
  });
  it('holds a take that is the same and names both sides of one that differs, with the line that writes the file again', () => {
    const sum = sumOf(takeMade());
    const same = compareKept({ sum, kept: { ...sum }, file: 'a/take.json' });
    expect(same.same).toBe(true);
    expect(same.lines).toEqual([`kept take: THE SAME: ${sum.ticks} ticks, sum ${sum.sha256}, as ${KEPT_TAKE_FILE.join('/')} keeps it`]);
    const moved = takeMade();
    moved.inputs[2].turnDeg += 1;
    const other = compareKept({ sum: sumOf(moved), kept: sum, file: 'a/take.json' });
    expect(other.same).toBe(false);
    expect(other.lines[0]).toMatch(/^kept take: DIFFERS: /);
    expect(other.lines.join('\n')).toContain(`ticks: ${sum.ticks} made, ${sum.ticks} kept (the same count)`);
    expect(other.lines.join('\n')).toContain(`sum: ${sumOf(moved).sha256} made, ${sum.sha256} kept`);
    expect(other.lines.join('\n')).toContain('npm run take -- --file a/take.json --write');
    const shorter = takeMade();
    shorter.inputs.pop();
    const fewer = compareKept({ sum: sumOf(shorter), kept: sum, file: 'a/take.json' });
    expect(fewer.same).toBe(false);
    expect(fewer.lines.join('\n')).toContain(`ticks: ${sum.ticks - 1} made, ${sum.ticks} kept`);
    expect(fewer.lines.join('\n')).not.toContain('(the same count)');
  });
});

describe('npm run take', () => {
  it('writes a kept file from a whole take, finds the same take the same, and fails on a broken copy with both sides named', () => {
    clear();
    const take = takeMade();
    const file = write('made.take.json', { format: 'made by tests/tools/kept-take.test.mjs', list: wholeList, take, areas: [] });
    const kept = join(scratch, 'kept.json');
    const wrote = tool('take.mjs', ['--file', file, '--kept', kept, '--write']);
    expect(wrote.status, wrote.stderr).toBe(0);
    expect(readKept(readFileSync(kept, 'utf8'))).toEqual(sumOf(take));
    const again = tool('take.mjs', ['--file', file, '--kept', kept]);
    expect(again.status, again.stderr).toBe(0);
    expect(again.stdout).toContain('kept take: THE SAME');
    // The broken copy: one input turned by a degree. The same count of ticks, another sum.
    const moved = takeMade();
    moved.inputs[2].turnDeg += 1;
    const brokenFile = write('broken.take.json', { format: 'made by tests/tools/kept-take.test.mjs', list: wholeList, take: moved, areas: [] });
    const broken = tool('take.mjs', ['--file', brokenFile, '--kept', kept]);
    expect(broken.status).toBe(1);
    expect(broken.stdout).toContain('kept take: DIFFERS');
    expect(broken.stdout).toContain(`sum: ${sumOf(moved).sha256} made, ${sumOf(take).sha256} kept`);
    // A broken kept file is refused in words, and the take is not taken for the same.
    writeFileSync(kept, readFileSync(kept, 'utf8').replace(sumOf(take).sha256, sumOf(take).sha256.slice(2)));
    const unread = tool('take.mjs', ['--file', file, '--kept', kept]);
    expect(unread.status).toBe(1);
    expect(unread.stderr).toMatch(/does not read: its sha256 is/);
  });
  it('neither writes nor compares a take that is not the whole take, and says what to run where no file is named or none is kept', () => {
    clear();
    const take = takeMade();
    const kept = join(scratch, 'kept.json');
    const other = write('other.take.json', { format: 'made by tests/tools/kept-take.test.mjs', list: otherList, take, areas: [] });
    const refused = tool('take.mjs', ['--file', other, '--kept', kept, '--write']);
    expect(refused.status).toBe(1);
    expect(refused.stderr).toMatch(/is not the performer's whole take/);
    expect(existsSync(kept)).toBe(false);
    const plain = write('plain.take.json', take);
    expect(tool('take.mjs', ['--file', plain, '--kept', kept]).stderr).toMatch(/it names no list/);
    const none = tool('take.mjs', []);
    expect(none.status).toBe(1);
    expect(none.stderr).toMatch(/npm run take -- --file <take file>/);
    const whole = write('made.take.json', { list: wholeList, take });
    const notKept = tool('take.mjs', ['--file', whole, '--kept', kept]);
    expect(notKept.status).toBe(1);
    expect(notKept.stderr).toMatch(/no take is kept/);
  });
});

describe('the world\'s line of npm run determinism', () => {
  it('fails on a broken copy of the whole take before a page is opened: it names both sides, draws nothing and writes no record', () => {
    clear();
    // A take that names the whole take's list and is not the kept one: four ticks made here.
    const file = write('broken-whole.take.json', { format: 'made by tests/tools/kept-take.test.mjs', list: wholeList, take: takeMade(), areas: [] });
    const kept = readKept(readFileSync(rootPath(...KEPT_TAKE_FILE), 'utf8'));
    expect(sumOf(takeMade())).not.toEqual(kept);
    const done = tool('determinism.mjs', ['--scene', WORLD_ADDRESS.scene, '--take', file, '--frames', '0,1', '--name', runName]);
    expect(done.status).toBe(1);
    expect(done.stdout).toContain('kept take: DIFFERS');
    expect(done.stdout).toContain(`ticks: ${takeMade().inputs.length} made, ${kept.ticks} kept`);
    expect(done.stdout).toContain(`sum: ${sumOf(takeMade()).sha256} made, ${kept.sha256} kept`);
    expect(done.stdout).toContain('determinism: FAIL: the take differs from the kept one; nothing was drawn');
    expect(done.stdout).not.toContain('take hash');
    expect(existsSync(runFolder)).toBe(false);
  });
});
