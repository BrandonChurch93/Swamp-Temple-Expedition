// A preset that is not built: every tool that puts the walker at a preset refuses to record it.
// (The lead's ruling of Dec 3, 2026, 2:49 AM MT, item 3.)
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { NO_LINE, PresetNotBuilt, mayRecord, presetAnswer } from '../../tools/lib/preset-core.mjs';

const config = readConfig();
const scratch = rootPath('out', 'work', 'scratch', 'preset-test');
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

// What the page answers, as src/capture/interface.ts writes it; the lines of why are this test's own.
const WHY = 'No folder hands in a floor at the first point of the path yet: the walker would stand on nothing.';
const HEAVY = 'The page draws the heavy test scene, which no preset changes.';
const world = { drawn: true, state: true };
const heavy = { drawn: false, state: true };
const built = { preset: 'start', presetBuilt: true, presetLacks: null, standIn: true };
const notBuilt = { preset: 'start', presetBuilt: false, presetLacks: WHY, standIn: true };
const onHeavy = { preset: 'start', presetBuilt: false, presetLacks: HEAVY, standIn: true };

describe('what the page says of a preset', () => {
  it('lets the tool record a preset the page says is built, given or not', () => {
    expect(presetAnswer({ world, loaded: built, given: true })).toEqual({ asked: true, refuse: null, records: 'preset' });
    expect(presetAnswer({ world, loaded: built, given: false })).toEqual({ asked: true, refuse: null, records: 'preset' });
  });

  it('refuses a preset that is not built wherever the page draws the world, with the line of the page', () => {
    expect(presetAnswer({ world, loaded: notBuilt, given: true }).refuse).toEqual({ preset: 'start', lacks: WHY });
    // The tool's own take is refused as well: on the world it puts the walker at the start.
    expect(presetAnswer({ world, loaded: notBuilt, given: false }).refuse).toEqual({ preset: 'start', lacks: WHY });
  });

  it('refuses a take that was given where the page draws the heavy test scene: it is not the place asked for', () => {
    expect(presetAnswer({ world: heavy, loaded: onHeavy, given: true }).refuse).toEqual({ preset: 'start', lacks: HEAVY });
    expect(presetAnswer({ world: null, loaded: onHeavy, given: true }).refuse).toEqual({ preset: 'start', lacks: HEAVY });
  });

  it('records the heavy test scene from the tool\'s own take, and claims no preset by it', () => {
    expect(presetAnswer({ world: heavy, loaded: onHeavy, given: false })).toEqual({ asked: false, refuse: null, records: 'testscene' });
    expect(presetAnswer({ world: null, loaded: onHeavy, given: false })).toEqual({ asked: false, refuse: null, records: 'testscene' });
  });

  it('takes nothing but a plain yes for built: a page that says nothing, or says both, is refused', () => {
    const old = { preset: 'start' };
    expect(presetAnswer({ world, loaded: old, given: true }).refuse).toEqual({ preset: 'start', lacks: NO_LINE.world });
    expect(presetAnswer({ world: heavy, loaded: old, given: true }).refuse).toEqual({ preset: 'start', lacks: NO_LINE.testscene });
    expect(presetAnswer({ world, loaded: { ...old, presetBuilt: false, presetLacks: '  ' }, given: true }).refuse.lacks).toBe(NO_LINE.world);
    // The page of before presetLacks said `presetBuilt: true` of a place with no floor under it: that yes is not taken.
    expect(presetAnswer({ world, loaded: { ...old, presetBuilt: true }, given: true }).refuse).toEqual({ preset: 'start', lacks: NO_LINE.world });
    expect(presetAnswer({ world, loaded: { ...old, presetBuilt: true, presetLacks: undefined }, given: true }).refuse).not.toBe(null);
    expect(presetAnswer({ world, loaded: { ...built, presetBuilt: 'yes' }, given: true }).refuse).not.toBe(null);
    expect(presetAnswer({ world, loaded: { ...built, presetLacks: WHY }, given: true }).refuse).toEqual({ preset: 'start', lacks: WHY });
    expect(presetAnswer({ world, loaded: null, given: true }).refuse).toEqual({ preset: null, lacks: NO_LINE.world });
  });
});

describe('the door between loading a take and drawing it', () => {
  it('hands back what the page answered where the tool may record', () => {
    expect(mayRecord({ info: { world } }, built, { given: true })).toBe(built);
    expect(mayRecord({ info: {} }, onHeavy)).toBe(onHeavy);
  });

  it('throws where it may not, and the message carries the preset and the line of the page', () => {
    let thrown = null;
    try { mayRecord({ info: { world } }, notBuilt, { given: true }); } catch (error) { thrown = error; }
    expect(thrown).toBeInstanceOf(PresetNotBuilt);
    expect(thrown.preset).toBe('start');
    expect(thrown.lacks).toBe(WHY);
    expect(thrown.message).toContain('"start" is not built');
    expect(thrown.message).toContain(WHY);
    expect(() => mayRecord({ info: { world } }, notBuilt)).toThrow(PresetNotBuilt);
    expect(() => mayRecord({ info: { world: heavy } }, onHeavy, { given: true })).toThrow(PresetNotBuilt);
  });
});

// A tool draws a take only behind the door: in its source no frame is drawn before every load has passed it.
// Returns the faults of one tool's source, [] where it holds.
function doorFaults(source, name) {
  const code = source.split('\n').filter((line) => !/^\s*(\/\/|\*|import\b)/.test(line)).join('\n');
  const loads = (code.match(/\bloadTake\(/g) ?? []).length;
  const pageLoads = (code.match(/showcase\.loadTake\(/g) ?? []).length;
  const doors = (code.match(/\bmayRecord\(/g) ?? []).length;
  const faults = [];
  if (pageLoads) faults.push(`${name} calls the page's loadTake by itself`);
  if (loads > doors) faults.push(`${name} loads a take ${loads} times and passes the door ${doors} times`);
  const firstDraw = code.search(/\bdrawFrame\(/);
  const firstDoor = code.search(/\bmayRecord\(/);
  if (loads && firstDraw !== -1 && (firstDoor === -1 || firstDraw < firstDoor)) faults.push(`${name} draws a frame before the door`);
  return faults;
}

describe('every tool that loads a take', () => {
  const tools = readdirSync(rootPath('tools')).filter((f) => f.endsWith('.mjs')).map((f) => ({ name: `tools/${f}`, source: readFileSync(rootPath('tools', f), 'utf8') }));
  const libs = readdirSync(rootPath('tools', 'lib')).filter((f) => f.endsWith('.mjs') && f !== 'capture.mjs').map((f) => ({ name: `tools/lib/${f}`, source: readFileSync(rootPath('tools', 'lib', f), 'utf8') }));
  const loading = [...tools, ...libs].filter((t) => /\bloadTake\(/.test(t.source.split('\n').filter((line) => !/^\s*(\/\/|\*|import\b)/.test(line)).join('\n')));

  it('passes the door before it draws', () => {
    expect(loading.map((t) => t.name).sort()).toEqual(['tools/budget.mjs', 'tools/determinism.mjs', 'tools/seq.mjs', 'tools/still.mjs']);
    for (const tool of [...tools, ...libs]) expect(doorFaults(tool.source, tool.name)).toEqual([]);
  });

  it('is caught by this check once the door is taken out, or a frame is drawn ahead of it', () => {
    for (const tool of loading) {
      const without = tool.source.replace(/mayRecord\(session, (await loadTake\([^)]*\)(?:\))?|loaded)(, \{[^}]*\})?\)/g, '$1');
      expect(without).not.toBe(tool.source);
      expect(doorFaults(without, tool.name).length).toBeGreaterThan(0);
    }
    expect(doorFaults('const d = await drawFrame(session, 0);\nmayRecord(session, await loadTake(session, take));', 'x')).toEqual(['x draws a frame before the door']);
    expect(doorFaults('await page.evaluate((t) => window.showcase.loadTake(t), take);', 'x')).toContain('x calls the page\'s loadTake by itself');
  });
});

// The tool itself, on the page as it is built here. It needs dist/ and a browser; where dist/ is not built it is not run, and says so.
const hasDist = existsSync(rootPath('dist', 'index.html'));
describe('npm run still, on the built page', () => {
  const run = (flags) => spawnSync(process.execPath, [rootPath('tools', 'still.mjs'), '--frame', '0', '--tier', 'rough', '--width', '160', '--height', '90', ...flags], { cwd: rootPath(), encoding: 'utf8' });

  it.skipIf(!hasDist)(`makes no still of a take that names a preset the page has not built, says why and exits with a code that is not 0${hasDist ? '' : ' (NOT RUN here: dist/ is not built; make it with: npm run build)'}`, () => {
    mkdirSync(scratch, { recursive: true });
    const take = join(scratch, 'take.json');
    writeFileSync(take, `${JSON.stringify({ preset: 'start', seed: config.seed, inputs: [], frames: 2 })}\n`);
    const out = join(scratch, 'given.png');
    const done = run(['--take', take, '--out', out]);
    expect(done.status).not.toBe(0);
    expect(done.stderr).toMatch(/the preset "start" is not built, so nothing is drawn or recorded of it\. \S/);
    expect(existsSync(out)).toBe(false);
    expect(existsSync(out.replace(/\.png$/, '.json'))).toBe(false);
  }, 120000);

  it.skipIf(!hasDist)(`makes a still of the world at a preset only where the page says the preset is built, and none where it does not${hasDist ? '' : ' (NOT RUN here: dist/ is not built; make it with: npm run build)'}`, () => {
    mkdirSync(scratch, { recursive: true });
    const out = join(scratch, 'world.png');
    const record = out.replace(/\.png$/, '.json');
    const done = spawnSync(process.execPath, [rootPath('tools', 'still.mjs'), '--scene', 'world', '--preset', 'start', '--tier', 'rough', '--width', '160', '--height', '90', '--out', out], { cwd: rootPath(), encoding: 'utf8' });
    if (done.status === 0) {
      // A floor has been handed in under the start: the page says so in full, and the record carries its words.
      const kept = JSON.parse(readFileSync(record, 'utf8'));
      expect(kept.take).toMatchObject({ preset: 'start', presetBuilt: true, presetLacks: null });
      expect(kept.world).toMatchObject({ preset: 'start', presetBuilt: true });
      expect(existsSync(out)).toBe(true);
    } else {
      expect(done.stderr).toMatch(/the preset "start" is not built, so nothing is drawn or recorded of it\. \S/);
      expect(existsSync(out)).toBe(false);
      expect(existsSync(record)).toBe(false);
    }
  }, 120000);

  it.skipIf(!hasDist)(`still records the heavy test scene from its own take, flagged as a stand-in${hasDist ? '' : ' (NOT RUN here: dist/ is not built; make it with: npm run build)'}`, () => {
    mkdirSync(scratch, { recursive: true });
    const out = join(scratch, 'own.png');
    const done = run(['--out', out]);
    expect(done.status).toBe(0);
    expect(done.stdout).toMatch(/STAND-IN: this is the heavy test scene/);
    expect(existsSync(out)).toBe(true);
  }, 120000);
});
