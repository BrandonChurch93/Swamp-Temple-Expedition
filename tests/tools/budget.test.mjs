// Tests of what npm run budget holds a kept measurement to, and of the door it takes at the load and behind each frame.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { budgetKey } from '../../tools/lib/budget-core.mjs';
import { HandsAtHead, PresetNotBuilt, WORLD_ADDRESS } from '../../tools/lib/preset-core.mjs';
import { readCodeHashes } from '../../tools/lib/record.mjs';
import { runBudget } from '../../tools/budget.mjs';
import { START_PRESET } from '../../src/capture/presets.ts';

const parts = () => ({
  hashes: { commit: 'c0ffee', commitDirty: false, config: 'aa11' },
  code: { tools: { files: 3, sha256: 'tt22' }, src: { files: 9, sha256: 'ss33' } },
  browser: 'a browser 1.2', host: 'a machine', frame: 45,
});

describe('the key of a run of budget measurements', () => {
  it('is the same for the same code, browser, machine and frame', () => {
    expect(budgetKey(parts())).toBe(budgetKey(parts()));
    expect(budgetKey(parts())).toBe('c0ffee|config aa11|tools tt22|src ss33|a browser 1.2|a machine|frame 45');
  });

  it('changes with each thing a kept measurement must not outlive', () => {
    const base = budgetKey(parts());
    const changes = [
      (p) => { p.hashes.commit = 'decade'; },
      (p) => { p.hashes.commitDirty = true; },
      (p) => { p.hashes.config = 'bb11'; },
      // A tool or a source file changed in the working copy, with the commit and its changed flag as they were.
      (p) => { p.code.tools.sha256 = 'tt23'; },
      (p) => { p.code.src.sha256 = 'ss34'; },
      (p) => { p.browser = 'a browser 1.3'; },
      (p) => { p.host = 'another machine'; },
      (p) => { p.frame = 46; },
    ];
    const keys = changes.map((change) => { const p = parts(); change(p); return budgetKey(p); });
    for (const key of keys) expect(key).not.toBe(base);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('is refused where a part of it is not known, each part by name', () => {
    const broken = [
      [(p) => { delete p.hashes.commit; }, /the commit the page was built from/],
      [(p) => { p.code.tools = null; }, /the hash over tools\//],
      [(p) => { p.code.src = null; }, /the hash over src\//],
      [(p) => { p.browser = ''; }, /the version of the browser/],
      [(p) => { p.host = undefined; }, /the name of the machine/],
      [(p) => { p.frame = 4.5; }, /the frame measured/],
    ];
    for (const [change, words] of broken) { const p = parts(); change(p); expect(() => budgetKey(p)).toThrow(words); }
  });

  it('is made by the command from the page\'s own hashes and from tools/ and src/ as they lie in the working copy', () => {
    const tool = readFileSync(rootPath('tools', 'budget.mjs'), 'utf8');
    // Where nothing is handed in, the command reads the code and the machine itself.
    expect(tool).toMatch(/const key = budgetKey\(\{ hashes: info\.hashes, code, browser: session\.browser\.version, host, frame \}\);/);
    expect(tool).toMatch(/export async function runBudget\(\{[^\n]*\bcode = readCodeHashes\(\), host = hostname\(\)/);
    const code = readCodeHashes();
    expect(code.tools.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(code.src.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(budgetKey({ ...parts(), code })).toContain(`tools ${code.tools.sha256}|src ${code.src.sha256}`);
  });
});

describe('npm run budget at the door of a place', () => {
  const config = readConfig();
  const scratch = rootPath('out', 'work', 'test-budget-door');
  beforeEach(() => rmSync(scratch, { recursive: true, force: true }));
  afterAll(() => rmSync(scratch, { recursive: true, force: true }));
  const file = join(scratch, 'budget.json');
  const WHY = 'No folder hands in a floor at the first point of the path yet: the walker would stand on nothing.';
  // What the page's state() says of the walker; the points are this test's own.
  const HEAD = [1.5, 0.95, 49];
  const RESTING = { walker: { head: { p: HEAD }, hands: { main: { p: [1.7, 0.7, 48.6] }, other: { p: [1.3, 0.7, 48.6] } } } };
  const AT_HEAD = { walker: { head: { p: HEAD }, hands: { main: { p: [...HEAD] }, other: { p: [1.3, 0.7, 48.6] } } } };
  // The run of this test: one small size, one tier, the frame measured and the two after it.
  const FRAME = 3;
  const flags = { sizes: '160x90', tiers: 'rough', frame: String(FRAME) };

  /**
   * A stand-in for tools/lib/capture.mjs. `world` says whether the page draws the world with no scene asked;
   * `lacks` is what it says its start lacks (null: built); `stateAt(drawn)` is what state() gives once the frame
   * `drawn` is the last one drawn (-1: none since the load).
   */
  function pageOf({ world = false, lacks = null, stateAt = () => RESTING } = {}) {
    const calls = [];
    let drawn = -1;
    return {
      calls,
      async openShowcase({ width, height }) {
        drawn = -1;
        return {
          width, height, loadSeconds: 0.5, browser: { version: 'a browser 1.2' },
          info: { hashes: { commit: 'c0ffee', commitDirty: false, config: 'aa11' }, scene: world ? WORLD_ADDRESS.scene : 'testscene', world: { drawn: world, state: true, drawings: [] } },
          page: { evaluate: async (fn) => { if (!/showcase\.state\(\)/.test(String(fn))) return undefined; calls.push({ call: 'state', drawn }); return stateAt(drawn); } },
          async close() { calls.push({ call: 'close' }); },
        };
      },
      async loadTake(session, take) {
        calls.push({ call: 'loadTake' });
        return { preset: take.preset, presetBuilt: world && lacks === null, presetLacks: world ? lacks : 'The page draws the heavy test scene, which no preset changes.', standIn: true, scene: session.info.scene };
      },
      async drawFrame(session, index) { drawn = index; calls.push({ call: 'drawFrame', index }); return { seconds: 0.25, record: { samples: 1, drawCalls: 10, triangles: 100 } }; },
      recordOf: (session, extra) => ({ tool: 'budget', ...extra }),
      standInTake: (c) => ({ preset: START_PRESET, seed: c.seed, inputs: [] }),
      writeOut(to, data) { mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, data); calls.push({ call: 'writeOut' }); return to; },
    };
  }
  const budget = (page) => runBudget({ flags, config, capture: page, say: () => undefined, outDir: scratch, code: { tools: { files: 3, sha256: 'tt22' }, src: { files: 9, sha256: 'ss33' } }, host: 'a machine' });
  const did = (page, call) => page.calls.filter((c) => c.call === call);
  const frames = (page) => did(page, 'drawFrame').map((c) => c.index);

  it('measures the heavy test scene, where no place is asked for, and asks the page for no state', async () => {
    const page = pageOf();
    const result = await budget(page);
    expect(frames(page)).toEqual([0, FRAME, FRAME + 1, FRAME + 2]);
    expect(did(page, 'state')).toEqual([]);
    expect(result.measurements['rough@160x90']).toMatchObject({ secondsAFrame: 0.25, framesMeasured: 3 });
    expect(JSON.parse(readFileSync(file, 'utf8')).measurements['rough@160x90'].secondsAFrame).toBe(0.25);
  });

  it('names its run by the page\'s hashes and the code handed in, keeps a measurement for the same code and takes it again for another', async () => {
    const code = { tools: { files: 3, sha256: 'tt22' }, src: { files: 9, sha256: 'ss33' } };
    const first = await budget(pageOf());
    expect(first.key).toBe(budgetKey({ hashes: { commit: 'c0ffee', commitDirty: false, config: 'aa11' }, code, browser: 'a browser 1.2', host: 'a machine', frame: FRAME }));
    const again = pageOf();
    await budget(again);
    expect(frames(again)).toEqual([0]);
    const changed = pageOf();
    await runBudget({ flags, config, capture: changed, say: () => undefined, outDir: scratch, code: { ...code, tools: { files: 3, sha256: 'tt23' } }, host: 'a machine' });
    expect(frames(changed)).toEqual([0, FRAME, FRAME + 1, FRAME + 2]);
  });

  it('measures a page that draws the world at a built start, and asks its state at the load and behind every frame', async () => {
    const page = pageOf({ world: true });
    await budget(page);
    expect(frames(page)).toEqual([0, FRAME, FRAME + 1, FRAME + 2]);
    expect(did(page, 'state').map((c) => c.drawn)).toEqual([-1, 0, FRAME, FRAME + 1, FRAME + 2]);
    expect(existsSync(file)).toBe(true);
  });

  it('measures nothing of a world whose start is not built: no frame is drawn and nothing is written', async () => {
    const page = pageOf({ world: true, lacks: WHY });
    const thrown = await budget(page).catch((error) => error);
    expect(thrown).toBeInstanceOf(PresetNotBuilt);
    expect(thrown.message).toContain(WHY);
    expect(frames(page)).toEqual([]);
    expect(did(page, 'writeOut')).toEqual([]);
    expect(existsSync(file)).toBe(false);
    expect(did(page, 'close')).toHaveLength(1);
  });

  it('measures nothing where a hand stands at the head once the take is loaded: no frame is drawn', async () => {
    const page = pageOf({ world: true, stateAt: () => AT_HEAD });
    const thrown = await budget(page).catch((error) => error);
    expect(thrown).toBeInstanceOf(HandsAtHead);
    expect(thrown.hands).toEqual(['main']);
    expect(frames(page)).toEqual([]);
    expect(existsSync(file)).toBe(false);
  });

  it('keeps no measurement of a frame behind which a hand stands at the head: the first frame, and one frame of the three measured', async () => {
    const first = pageOf({ world: true, stateAt: (drawn) => (drawn === 0 ? AT_HEAD : RESTING) });
    const atFirst = await budget(first).catch((error) => error);
    expect(atFirst).toBeInstanceOf(HandsAtHead);
    expect(atFirst.frame).toBe(0);
    expect(frames(first)).toEqual([0]);
    expect(existsSync(file)).toBe(false);

    const second = pageOf({ world: true, stateAt: (drawn) => (drawn === FRAME + 1 ? AT_HEAD : RESTING) });
    const atSecond = await budget(second).catch((error) => error);
    expect(atSecond).toBeInstanceOf(HandsAtHead);
    expect(atSecond.frame).toBe(FRAME + 1);
    expect(frames(second)).toEqual([0, FRAME, FRAME + 1]);
    expect(did(second, 'writeOut')).toEqual([]);
    expect(existsSync(file)).toBe(false);
  });
});
