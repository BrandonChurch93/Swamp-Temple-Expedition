// Tests of npm run determinism where the page draws the world: the tool itself, on the page as it is built here.
// It needs dist/ and a browser; where dist/ is not built the page runs are not made, and their names say so.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { readToolState } from '../../tools/lib/record.mjs';
import { WORLD_ADDRESS } from '../../tools/lib/preset-core.mjs';
import { START_PRESET } from '../../src/capture/presets.ts';
import { ALONE_IN_THE_WORLD } from '../../tools/lib/determinism-core.mjs';

const config = readConfig();
const hasDist = existsSync(rootPath('dist', 'index.html'));
const notRun = hasDist ? '' : ' (NOT RUN here: dist/ is not built; make it with: npm run build)';
const scratch = rootPath('out', 'work', 'scratch', 'determinism-test');
const names = ['determinism-test-stands', 'determinism-test-hand', 'determinism-test-named'];
const folderOf = (name) => rootPath('out', 'work', 'determinism', name);
const plain = rootPath('out', 'work', 'determinism', 'determinism.json');
const clear = () => { rmSync(scratch, { recursive: true, force: true }); for (const name of names) for (const folder of [name, `${name}-one-by-one`]) rmSync(folderOf(folder), { recursive: true, force: true }); };
afterAll(clear);

const run = (flags) => spawnSync(process.execPath, [rootPath('tools', 'determinism.mjs'), '--tier', 'rough', '--width', '160', '--height', '90', ...flags], { cwd: rootPath(), encoding: 'utf8' });
// Inputs made by code, in the frame the walk's inputs are given in (src/walk/inputs.ts); the points are this test's own.
const at = (hand) => ({ head: { p: [0, 1.65, 0], q: [0, 0, 0, 1] }, hands: { main: { p: hand, q: [0, 0, 0, 1] }, other: { p: [-0.22, 1.35, -0.3], q: [0, 0, 0, 1] } }, grip: { main: false, other: false }, move: { forward: 0, right: 0, run: false }, turnDeg: 0 });
const apart = [0.22, 1.35, -0.3];
const write = (name, take) => { mkdirSync(scratch, { recursive: true }); const file = join(scratch, name); writeFileSync(file, `${JSON.stringify(take)}\n`); return file; };

// The limit of the two tests that open the world in a browser: the one that draws it in fresh processes, and the
// one that plays a take to the frame at which a hand stands at the head. MEASURED in the whole test with two
// workers on Dec 5, 2026: 169 s (batch 39), then 222 s (batch 40), of the 240 s the first had; STATED by other
// builders: 288 s, 330 s and 243 s in whole runs on their machines, each red by that alone and green when run
// alone. 600 s by the lead's note n3030, point 3: a time limit checks the machine, not the build. The tests draw
// what they drew before and compare what they compared before.
const WORLD_DRAWS_LIMIT_MS = 600000;

describe('npm run determinism -- --scene world, on the built page', () => {
  it.skipIf(!hasDist)(`draws the frames of a take in the world in a run, out of order and alone in fresh processes, and finds them the same bytes; the record of the plain run stays as it was${notRun}`, () => {
    const before = existsSync(plain) ? readFileSync(plain) : null;
    // The walker stands at the start and turns his head a little at the second frame, so that the frames are not one picture.
    const take = { preset: START_PRESET, seed: config.seed, inputs: [{ tick: 0, ...at(apart) }, { tick: 2, ...at(apart), turnDeg: 20 }], frames: 4 };
    // The file as the walk writes it holds the take under `take`; the tool reads that one.
    const file = write('stands.take.json', { format: 'made by tests/tools/determinism.test.mjs', take, areas: [] });
    const done = run(['--scene', WORLD_ADDRESS.scene, '--take', file, '--frames', '0,1,3', '--name', names[0]]);
    const record = join(folderOf(names[0]), 'determinism.json');
    if (done.status === 0) {
      const got = JSON.parse(readFileSync(record, 'utf8'));
      expect(got.pass).toBe(true);
      expect(got.frames.map((f) => f.index)).toEqual([0, 1, 3]);
      // Each frame: in a run, out of order, and alone in two fresh processes, each a process of its own (the lead's note n2055).
      const fresh = ALONE_IN_THE_WORLD;
      for (const frame of got.frames) {
        expect(frame.same).toBe(true);
        expect(frame.draws.map((d) => d.how).sort()).toEqual([...Array(fresh).fill('alone'), 'in a run', 'out of order']);
        const alone = frame.draws.filter((d) => d.how === 'alone').map((d) => d.process);
        expect(new Set(alone).size).toBe(fresh);
        expect(alone).not.toContain(1);
      }
      expect(got.alone).toBe(fresh);
      expect(got.processes).toBe(1 + 3 * fresh);
      // A draw made once more after a lost graphics context (the lead's note n2590, point 1; tools/lib/redraw-core.mjs)
      // opens one process more and loads the take once more: the plan's count stands, each redraw is written down and
      // names a draw of the plan, and no draw is named twice (a second loss on the same draw is red).
      expect(Array.isArray(got.redraws)).toBe(true);
      for (const redraw of got.redraws) expect(got.frames.find((frame) => frame.index === redraw.index).draws.some((d) => d.how === redraw.how && d.process === redraw.process)).toBe(true);
      expect(new Set(got.redraws.map((redraw) => `${redraw.process} ${redraw.how} ${redraw.index}`)).size).toBe(got.redraws.length);
      expect(got.processesOpened).toBe(1 + 3 * fresh + got.redraws.length);
      expect(got.takeMade).toBe(1 + 3 * fresh + got.redraws.length);
      expect(got.take).toMatchObject({ preset: take.preset, seed: take.seed, frames: take.frames, inputs: take.inputs.length });
      expect(got.worldAsked.address).toEqual({ scene: WORLD_ADDRESS.scene });
      expect(got.worldAsked.world.drawn).toBe(true);
      expect(got.record.drawnBy).toEqual(readToolState());
      expect(done.stdout).toContain(`determinism: PASS: ${3 * (2 + fresh)} draws in ${1 + 3 * fresh} fresh browser processes`);
      expect(done.stdout).toContain(`each frame alone in ${fresh} fresh processes`);
    } else {
      // No floor under the start on this tree: one line of why, and no record of a proof that was not made.
      expect(done.stderr).toMatch(new RegExp(`the preset "${START_PRESET}" is not built`));
      expect(existsSync(record)).toBe(false);
    }
    expect(existsSync(plain) ? readFileSync(plain) : null).toEqual(before);
  }, WORLD_DRAWS_LIMIT_MS);

  it.skipIf(!hasDist)(`makes no proof of a take that brings a hand to the head at a frame it draws: one line that names the frame, and no record${notRun}`, () => {
    const later = 3;
    const file = write('hand.take.json', { preset: START_PRESET, seed: config.seed, inputs: [{ tick: 0, ...at(apart) }, { tick: 2, ...at([0, 1.65, 0]) }], frames: later + 1 });
    const done = run(['--scene', WORLD_ADDRESS.scene, '--take', file, '--frames', `0,${later}`, '--name', names[1]]);
    expect(done.status).not.toBe(0);
    expect(done.stderr.trim().split('\n')).toHaveLength(1);
    expect(existsSync(join(folderOf(names[1]), 'determinism.json'))).toBe(false);
    expect(done.stderr).toMatch(new RegExp(`the hands stand at the head and hide the place, so nothing is drawn or recorded of the preset "${START_PRESET}"\\. At frame ${later} of the take the page gives the hand "main" exactly the head's point|the preset "${START_PRESET}" is not built`));
  }, WORLD_DRAWS_LIMIT_MS);

  it('refuses in words, before a page is opened: another scene, the world without a take, a name without the world', () => {
    const other = run(['--scene', 'elsewhere']);
    expect(other.status).not.toBe(0);
    expect(other.stderr).toMatch(/--scene takes world: the scene a take is played in/);
    const bare = run(['--scene', WORLD_ADDRESS.scene]);
    expect(bare.status).not.toBe(0);
    expect(bare.stderr).toMatch(/--scene world goes with --take <file>/);
    const named = run(['--name', names[2]]);
    expect(named.status).not.toBe(0);
    expect(named.stderr).toMatch(/--name names the folder of a run in the world/);
    expect(existsSync(folderOf(names[2]))).toBe(false);
    // The probe goes with the world and takes no word; outside it nothing is opened and nothing written.
    for (const flags of [['--one-by-one'], ['--scene', WORLD_ADDRESS.scene, '--take', write('probe.take.json', { preset: START_PRESET, seed: config.seed, inputs: [{ tick: 0, ...at(apart) }], frames: 2 }), '--name', names[2], '--one-by-one', 'yes']]) {
      const probe = run(flags);
      expect(probe.status).not.toBe(0);
      expect(probe.stderr).toMatch(/--one-by-one takes no word and goes with --scene world: a probe/);
    }
    expect(existsSync(folderOf(`${names[2]}-one-by-one`))).toBe(false);
    for (const bad of ['0', 'two', '1.5', '-1']) {
      const alone = run(['--alone', bad]);
      expect(alone.status).not.toBe(0);
      expect(alone.stderr).toMatch(/--alone takes a whole number of 1 or more/);
    }
  }, 60000);
});
