// The question to the page whether its drawing context fell (the lead's ruling FC-7 of Dec 14, 2026, point 4; FC-8,
// point 5): tools/lib/page-context.mjs, and the four commands that ask it: npm run render:reference and the test step
// of npm run render:local (one still each, through tools/lib/render-local-still.mjs), npm run stress and npm run
// budget (behind every frame). On Dec 14, 2026 a reference was written that is one value in every pixel: the graphics
// process had fallen, and no step asked the page. Held here, on a stand-in page: a lost context, a still of one value,
// a sound still. No browser is started and no picture is opened: the canvas is a stand-in that answers as a canvas
// does, and the stills are made by code, 96 by 54.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { runBudget } from '../../tools/budget.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { CANVAS, ContextFell, contextFault, contextHolds, contextOf, contextWords, oneValueWords } from '../../tools/lib/page-context.mjs';
import { decodePng, encodePng } from '../../tools/lib/png.mjs';
import { referenceRecordPath } from '../../tools/lib/render-local-core.mjs';
import { runReference, writeReference } from '../../tools/lib/render-local-reference.mjs';
import { STILL_TIER, stillWords } from '../../tools/lib/render-local-still.mjs';
import { runLocal } from '../../tools/render-local.mjs';
import { runStill } from '../../tools/still.mjs';
import { runStress } from '../../tools/stress.mjs';

const W = 96; const H = 54;
const sha = (data) => createHash('sha256').update(data).digest('hex');
const COMMIT = '1'.repeat(40);
const SWIFT = { renderer: 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)', vendor: 'Google Inc. (Google)', version: 'WebGL 2.0 (OpenGL ES 3.0 Chromium)' };
const APPLE = { renderer: 'ANGLE (Apple, ANGLE Metal Renderer: Apple M4 Pro, Unspecified Version)', vendor: 'Google Inc. (Apple)', version: 'WebGL 2.0 (OpenGL ES 3.0 Chromium)' };
// A sound still: upright bands that step with the frame. A still of one value: black, as a fallen context hands it back.
const sound = (index) => encodePng(W, H, (x, y) => [(40 + x * 2 + index) % 256, (30 + y * 3) % 256, (index * 7) % 256, 255]);
const black = () => encodePng(W, H, () => [0, 0, 0, 255]);
const configOf = () => { const config = structuredClone(readConfig()); config.formats.film = { width: W, height: H }; return config; };

/**
 * A stand-in canvas, answering as a canvas does: getContext('webgl2') gives its one context, whose isContextLost()
 * says whether it is lost; its listeners are called when the test lets the context fall or be given back.
 */
function canvasOf({ webgl2 = true } = {}) {
  const listeners = { webglcontextlost: [], webglcontextrestored: [] };
  const state = { lost: false, laid: 0, asked: [] };
  // An event of the canvas: a listener that stops it (preventDefault) would change what the page does next.
  const tell = (name) => { for (const listener of listeners[name]) listener({ type: name, preventDefault() { throw new Error('the tool\'s listener stopped the canvas\'s event'); } }); };
  const canvas = {
    addEventListener(name, listener) { state.laid += 1; listeners[name].push(listener); },
    getContext(kind) { state.asked.push(kind); return kind === 'webgl2' && webgl2 ? { isContextLost: () => state.lost } : null; },
  };
  return { canvas, state, fall() { state.lost = true; tell('webglcontextlost'); }, giveBack() { state.lost = false; tell('webglcontextrestored'); } };
}
/** A stand-in page that takes the question: `$eval` hands the page's function its canvas, as the browser does. */
function pageOf(view = canvasOf()) {
  const selectors = [];
  const page = { evaluate: async () => ({ walker: { head: { p: [0, 1.6, 0] }, hands: { left: { p: [-0.2, 1.2, -0.3] }, right: { p: [0.2, 1.2, -0.3] } } } }), $eval: async (selector, fn) => { selectors.push(selector); return fn(view.canvas); } };
  return { page, view, selectors };
}

describe('the question to the page on its drawing context', () => {
  it('is the canvas\'s own answer, asked by the tool\'s own call: not lost, and lost and given back 0 times since the first question', async () => {
    const { page, view, selectors } = pageOf();
    const first = await contextOf({ page });
    expect(first).toEqual({ asked: true, context: 'webgl2', lost: false, losses: 0, backs: 0, laid: true });
    expect(contextFault(first)).toBeNull();
    expect(contextWords(first)).toBe('held (the canvas\'s own answer: not lost; lost 0 times and given back 0 times since the tool\'s first question)');
    // Asked of the page's own canvas, for the context the page draws with; the two listeners are laid once.
    expect(CANVAS).toBe('#view');
    expect(readFileSync(rootPath('src', 'main.ts'), 'utf8')).toMatch(/document\.getElementById\('view'\) as HTMLCanvasElement/);
    for (let i = 0; i < 3; i += 1) expect(await contextHolds({ page }, `behind frame ${i}`)).toMatchObject({ asked: true, lost: false, losses: 0, backs: 0, laid: false });
    expect(selectors).toEqual(['#view', '#view', '#view', '#view']);
    expect(new Set(view.state.asked)).toEqual(new Set(['webgl2']));
    expect(view.state.laid).toBe(2);
  });

  it('refuses a context that is lost now, in words that name the moment, and stops no event of the canvas', async () => {
    const { page, view } = pageOf();
    await contextHolds({ page }, 'before the first frame');
    view.fall();
    const fell = await contextHolds({ page }, 'behind frame 45').catch((error) => error);
    expect(fell).toBeInstanceOf(ContextFell);
    expect(fell.message).toMatch(/^The page's drawing context fell \(asked behind frame 45\): the canvas says its drawing context is lost now, and its drawing context was lost 1 time\(s\) since the tool's first question\. What was drawn is not trusted: nothing of it is written or kept\./);
    expect(fell.answer).toMatchObject({ lost: true, losses: 1, backs: 0 });
  });

  it('refuses a context that was lost and given back between two questions, though no question meets it lost', async () => {
    const { page, view } = pageOf();
    await contextHolds({ page }, 'before the first frame');
    view.fall(); view.giveBack();
    const answer = await contextOf({ page });
    expect(answer).toMatchObject({ lost: false, losses: 1, backs: 1 });
    expect(contextFault(answer)).toBe('the canvas says its drawing context was lost 1 time(s) since the tool\'s first question, and its drawing context was given back 1 time(s) since the tool\'s first question');
    await expect(contextHolds({ page }, 'behind frame 7')).rejects.toThrow(/asked behind frame 7/);
    // And it stays refused: a page whose context fell once is not drawn from again.
    await expect(contextHolds({ page }, 'behind frame 8')).rejects.toBeInstanceOf(ContextFell);
  });

  it('refuses a page that is asked and gives no answer: no canvas, no WebGL2 context, a page that is gone', async () => {
    await expect(contextHolds({ page: pageOf(canvasOf({ webgl2: false })).page }, 'behind frame 0')).rejects.toThrow(/the canvas #view has no WebGL2 context to ask/);
    const gone = { $eval: async () => { throw new Error('page.$eval: Target page, context or browser has been closed'); } };
    const none = await contextHolds({ page: gone }, 'behind frame 0').catch((error) => error);
    expect(none).toBeInstanceOf(ContextFell);
    expect(none.message).toMatch(/the page gave no answer on its drawing context \(the canvas #view\): page\.\$eval: Target page, context or browser has been closed/);
    expect(contextFault({ asked: true, context: 'webgl2', lost: null, losses: 0, backs: 0 })).toMatch(/did not say whether its drawing context is lost/);
    expect(contextFault({ asked: true, context: 'webgl2', lost: false, losses: null, backs: 0 })).toMatch(/did not say how often/);
  });

  it('does not ask a page that takes no such question, a stand-in of a test, and says so', async () => {
    for (const session of [{ page: { evaluate: async () => null } }, {}, null]) {
      const answer = await contextHolds(session, 'behind frame 0');
      expect(answer).toEqual({ asked: false, why: 'the page handed in takes no question on its canvas (a stand-in page)' });
      expect(contextWords(answer)).toMatch(/^not asked: /);
    }
  });

  it('tells a still of one value from a sound one, by its pixels', () => {
    expect(oneValueWords(decodePng(black()))).toBe('every pixel of the still has one value (0, 0, 0, 255): nothing was drawn into it');
    expect(oneValueWords(decodePng(encodePng(W, H, () => [12, 34, 56, 255])))).toMatch(/one value \(12, 34, 56, 255\)/);
    expect(oneValueWords(decodePng(sound(45)))).toBeNull();
    // One pixel that differs in one channel is no still of one value: the last pixel, its last colour.
    const almost = decodePng(black());
    almost.data[almost.data.length - 2] = 1;
    expect(oneValueWords(almost)).toBeNull();
    expect(oneValueWords({ data: Buffer.alloc(0), channels: 4 })).toBe('the still holds no pixels');
  });
});

/** A stand-in for the page's side of the two steps that draw one still. `at(index)` is called as a frame is drawn: it lets the context fall, or hands back another still. */
function standIn({ graphics = SWIFT, world = null, at = () => null, view = canvasOf() } = {}) {
  const calls = { open: [], closed: 0, frames: [] };
  const asked = pageOf(view);
  const open = async (options) => { calls.open.push(options); return { page: asked.page, info: { graphics, world, hashes: { commit: COMMIT } }, loadSeconds: 3.5, browser: { kind: 'a browser', version: 'a browser 1.2' }, async close() { calls.closed += 1; } }; };
  const capture = {
    standInTake: (config) => ({ preset: 'start', seed: config.seed, inputs: [] }),
    async loadTake(_session, take) { return { preset: take.preset ?? 'start', presetBuilt: true, presetLacks: null, inputs: take.inputs.length, inputsHandled: take.inputs.length, frames: take.frames ?? null }; },
    async drawFrame(_session, index) {
      calls.frames.push(index);
      const png = at(index, view) ?? sound(index);
      return { png, sha256: sha(png), seconds: 0.25, pageDrawSeconds: 0.2, handBackSeconds: 0.05, pixelSha256: sha(`pixels ${index}`), width: W, height: H, record: { samples: 4 } };
    },
  };
  return { load: async () => ({ capture, open }), calls, view, selectors: asked.selectors };
}

describe('the two steps that draw one still, on a stand-in page', () => {
  mkdirSync(rootPath('out', 'work', 'tests'), { recursive: true });
  const scratch = mkdtempSync(rootPath('out', 'work', 'tests', 'page-context-'));
  afterAll(() => rmSync(scratch, { recursive: true, force: true }));
  const folderOf = (name) => `out/work/tests/${basename(scratch)}/${name}`;
  const there = (path) => existsSync(rootPath(path));
  const MACHINE = () => ({ host: 'a machine', platform: 'linux', cpus: 4, cpuModel: 'a chip', memoryMb: 8000, node: 'v20.0.0' });
  const readTake = async () => ({ take: { preset: 'start', seed: 7, inputs: [{ tick: 0 }], frames: 60 }, entries: [], sha256: sha('a take'), bytes: 1234 });
  // The step that writes the reference.
  const write = (out, page, { said = [], flags = {} } = {}) => runReference({ flags: { out, ...flags }, config: configOf(), load: page.load, code: { commit: COMMIT, changed: false }, machine: MACHINE, when: () => 'Dec 14, 2026, 5:00 PM MT', say: (line) => said.push(line), readTake }).then((done) => ({ ...done, said }));
  // The test step of render:local, against a reference written by the writer's own function.
  const referenceOf = (name) => { mkdirSync(rootPath(folderOf('given')), { recursive: true }); return writeReference({ still: rootPath(folderOf('given'), name), png: sound(44), commit: COMMIT, graphics: SWIFT, over: true, of: { of: stillWords(null), frame: 45, format: 'film', tier: STILL_TIER, width: W, height: H, take: null } }).still; };
  const test = (name, page, { said = [] } = {}) => runLocal({ flags: { test: true, reference: referenceOf(`${name}.png`) }, config: configOf(), folder: folderOf(name), load: page.load, code: { commit: COMMIT, changed: false }, machine: MACHINE, when: () => 'Dec 14, 2026, 5:00 PM MT', say: (line) => said.push(line), readTake }).then((done) => ({ ...done, said }));
  const FELL = /^The page's drawing context fell \(asked behind frame 45\): the canvas says its drawing context is lost now, and its drawing context was lost 1 time\(s\) since the tool's first question\. What was drawn is not trusted: nothing of it is written or kept\./;

  describe('npm run render:reference', () => {
    it('a sound still: the page is asked before the first frame and behind each, says its context held, and the still is written with its record', async () => {
      const page = standIn();
      const out = `${folderOf('reference')}/sound.png`;
      const done = await write(out, page);
      expect(done.code).toBe(0);
      expect(there(out)).toBe(true);
      expect(there(referenceRecordPath(out))).toBe(true);
      expect(readFileSync(rootPath(out)).equals(sound(45))).toBe(true);
      // The rows of words, in the order of the calls: each question stands behind its frame, as a call into the page of its own.
      expect(done.said.filter((line) => /next call into the page/.test(line)).map((line) => line.split('page: ')[1])).toEqual([
        'the load of the take',
        'the question to the canvas on its drawing context, before the first frame',
        'the drawing of frame 0',
        'the question to the canvas on its drawing context, behind frame 0',
        'the page\'s own, with the word film (the change of the tier)',
        'the drawing of frame 45',
        'the question to the canvas on its drawing context, behind frame 45',
      ]);
      expect(done.said).toContain('render:reference: the page\'s drawing context behind frame 45: held (the canvas\'s own answer: not lost; lost 0 times and given back 0 times since the tool\'s first question)');
      expect(page.selectors).toEqual(['#view', '#view', '#view']);
      expect(page.calls).toMatchObject({ frames: [0, 45], closed: 1 });
    });

    it('a lost context: ends in words, and neither the still nor its record is written, though the still handed back looks sound', async () => {
      const page = standIn({ at: (index, view) => { if (index === 45) view.fall(); return null; } });
      const out = `${folderOf('reference')}/fell.png`;
      const said = [];
      await expect(write(out, page, { said })).rejects.toThrow(FELL);
      expect(there(out)).toBe(false);
      expect(there(referenceRecordPath(out))).toBe(false);
      expect(said.slice(-2)).toEqual(['render:reference: next call into the page: the question to the canvas on its drawing context, behind frame 45', 'render:reference: next: the closing of the page']);
      expect(said.join('\n')).not.toMatch(/written:|the still is drawn/);
      expect(page.calls.closed).toBe(1);
    });

    it('a context that falls under the first frame and is given back: ends there, and the frame of the still is never drawn', async () => {
      const page = standIn({ at: (index, view) => { if (index === 0) { view.fall(); view.giveBack(); } return null; } });
      const out = `${folderOf('reference')}/first.png`;
      await expect(write(out, page)).rejects.toThrow(/^The page's drawing context fell \(asked behind frame 0\): the canvas says its drawing context was lost 1 time\(s\) since the tool's first question, and its drawing context was given back 1 time\(s\)/);
      expect(page.calls.frames).toEqual([0]);
      expect(there(out)).toBe(false);
      expect(there(referenceRecordPath(out))).toBe(false);
    });

    it('a still of one value: refused the same way though the page says its context held, and nothing is written', async () => {
      const page = standIn({ at: (index) => (index === 45 ? black() : null) });
      const out = `${folderOf('reference')}/black.png`;
      await expect(write(out, page)).rejects.toThrow(/^The still is not trusted: every pixel of the still has one value \(0, 0, 0, 255\): nothing was drawn into it\. Nothing of it is written or kept\.$/);
      expect(there(out)).toBe(false);
      expect(there(referenceRecordPath(out))).toBe(false);
      expect(page.calls.closed).toBe(1);
    });

    it('with a take of the walk: asked before the frame and behind it, and a context that falls under the frame ends the step with nothing written', async () => {
      const WORLD = { reachedBy: { world: 'scene=world' }, state: true, drawn: true };
      const page = standIn({ world: WORLD });
      const out = `${folderOf('reference')}/take.png`;
      const done = await write(out, page, { flags: { take: 'a-take.json', frame: '7' } });
      expect(done.code).toBe(0);
      expect(done.said.filter((line) => /next call into the page/.test(line)).map((line) => line.split('page: ')[1])).toEqual([
        'the load of the take',
        'the page\'s own, the reading of its state',
        'the question to the canvas on its drawing context, before the first frame',
        'the drawing of frame 7',
        // The reading of the hands (mayKeep) asks the page's state; the question on the context stands behind it.
        'the page\'s own, the reading of its state',
        'the question to the canvas on its drawing context, behind frame 7',
      ]);
      expect(page.selectors).toEqual(['#view', '#view']);
      expect(there(out)).toBe(true);
      const fell = standIn({ world: WORLD, at: (index, view) => { if (index === 7) view.fall(); return null; } });
      const other = `${folderOf('reference')}/take-fell.png`;
      await expect(write(other, fell, { flags: { take: 'a-take.json', frame: '7' } })).rejects.toThrow(/^The page's drawing context fell \(asked behind frame 7\)/);
      expect(there(other)).toBe(false);
      expect(there(referenceRecordPath(other))).toBe(false);
    });

    it('where the page cannot play the take, the step ends before any frame and the question is not reached', async () => {
      const page = standIn();
      const out = `${folderOf('reference')}/no-world.png`;
      await expect(write(out, page, { flags: { take: 'a-take.json', frame: '7' } })).rejects.toThrow(/the page cannot play the take/);
      expect(page.selectors).toEqual([]);
      expect(page.calls.frames).toEqual([]);
      expect(there(out)).toBe(false);
    });
  });

  describe('the test step of npm run render:local', () => {
    it('a sound still: the page says its context held, and the still and the record of the test are written', async () => {
      const page = standIn({ graphics: APPLE });
      const done = await test('sound', page);
      expect(done.code).toBe(0);
      expect(there(`${folderOf('sound')}/test/still.png`)).toBe(true);
      expect(there(`${folderOf('sound')}/test.json`)).toBe(true);
      expect(done.said).toContain('render:local --test: the page\'s drawing context behind frame 45: held (the canvas\'s own answer: not lost; lost 0 times and given back 0 times since the tool\'s first question)');
      expect(page.selectors).toEqual(['#view', '#view', '#view']);
    });

    it('a lost context: ends in words, and no still and no record of the test is written', async () => {
      const page = standIn({ graphics: APPLE, at: (index, view) => { if (index === 45) view.fall(); return null; } });
      await expect(test('fell', page)).rejects.toThrow(FELL);
      expect(there(`${folderOf('fell')}/test/still.png`)).toBe(false);
      expect(there(`${folderOf('fell')}/test.json`)).toBe(false);
      expect(there(folderOf('fell'))).toBe(false);
      expect(page.calls.closed).toBe(1);
    });

    it('a still of one value: refused the same way, and no still and no record of the test is written', async () => {
      const page = standIn({ graphics: APPLE, at: (index) => (index === 45 ? black() : null) });
      await expect(test('black', page)).rejects.toThrow(/^The still is not trusted: every pixel of the still has one value \(0, 0, 0, 255\)/);
      expect(there(`${folderOf('black')}/test/still.png`)).toBe(false);
      expect(there(`${folderOf('black')}/test.json`)).toBe(false);
      expect(there(folderOf('black'))).toBe(false);
    });
  });

  describe('npm run stress and npm run budget, behind every frame', () => {
    const TAKE = { take: { name: 'a stand-in walk', frames: 60, inputs: [1, 2, 3] }, entries: [{ unit: 'flooded', tick: 0 }, { unit: 'escape', tick: 40 }], sha256: sha('a stand-in take') };
    const stressPage = (fallAt) => {
      const asked = pageOf();
      const calls = { draw: [], closed: 0 };
      const capture = {
        async openShowcase() { return { page: asked.page, info: { world: { reachedBy: { world: 'scene=world' }, state: true, drawn: true }, hashes: { commit: 'c0ffee', commitDirty: false, config: 'aa11' }, graphics: { renderer: 'a stand-in' } }, browser: { version: 'a browser 1.2' }, async close() { calls.closed += 1; } }; },
        async loadTake(_session, take) { return { preset: 'start', presetBuilt: true, presetLacks: null, inputs: take.inputs.length, inputsHandled: take.inputs.length, frames: take.frames }; },
        async drawFrame(_session, index) { calls.draw.push(index); if (index === fallAt) asked.view.fall(); const png = sound(index); return { png, sha256: sha(png), seconds: 2, pageDrawSeconds: 1.5, handBackSeconds: 0.5, width: W, height: H, record: { samples: 4, drawCalls: 10, triangles: 1000 } }; },
        recordOf: () => ({ standIn: true }),
      };
      return { capture, calls, selectors: asked.selectors };
    };

    it('stress ends in words at the frame under which the context fell, and that frame is not written', async () => {
      const page = stressPage(6);
      const folder = folderOf('stress');
      const config = configOf();
      await expect(runStress({ flags: { walk: 'a-take.json', spans: 'murk:flooded:4:6', quality: '23' }, config, capture: page.capture, readTake: () => TAKE, say: () => {}, folder, code: { tools: { files: 3, sha256: 'tt22' }, src: { files: 9, sha256: 'ss33' } }, host: 'a machine', freeGb: () => 500 })).rejects.toThrow(/^The page's drawing context fell \(asked behind frame 6\): the canvas says its drawing context is lost now/);
      // Frames 4 and 5 were drawn, asked of and written; frame 6 was drawn, the context fell, and it was not written; none after it.
      expect(page.calls.draw).toEqual([4, 5, 6]);
      expect(readdirSync(rootPath(folder, 'frames', 'murk')).sort()).toEqual(['frame-000000.png', 'frame-000001.png']);
      // Asked once before the first frame and once behind each frame drawn.
      expect(page.selectors).toHaveLength(4);
      expect(page.calls.closed).toBe(1);
    });

    it('budget ends in words at the frame under which the context fell, and keeps no measurement of it', async () => {
      const asked = pageOf();
      const calls = [];
      const out = rootPath(folderOf('budget'));
      const capture = {
        async openShowcase() { return { loadSeconds: 0.5, browser: { version: 'a browser 1.2' }, info: { hashes: { commit: 'c0ffee', commitDirty: false, config: 'aa11' }, scene: 'testscene', world: { drawn: false, state: true, drawings: [] } }, page: asked.page, async close() { calls.push('close'); } }; },
        async loadTake(session, take) { return { preset: take.preset, presetBuilt: false, presetLacks: 'The page draws the heavy test scene, which no preset changes.', standIn: true, scene: session.info.scene }; },
        async drawFrame(_session, index) { calls.push(index); if (index === 4) asked.view.fall(); return { seconds: 0.25, record: { samples: 1, drawCalls: 10, triangles: 100 } }; },
        recordOf: (_session, extra) => ({ tool: 'budget', ...extra }),
        standInTake: (c) => ({ preset: 'start', seed: c.seed, inputs: [] }),
        writeOut() { calls.push('writeOut'); },
      };
      await expect(runBudget({ flags: { sizes: '160x90', tiers: 'rough', frame: '3' }, config: readConfig(), capture, say: () => undefined, outDir: out, code: { tools: { files: 3, sha256: 'tt22' }, src: { files: 9, sha256: 'ss33' } }, host: 'a machine' })).rejects.toThrow(/^The page's drawing context fell \(asked behind frame 4\)/);
      // Frame 0, then frames 3 and 4 of the three that are measured: the run ends behind frame 4, and nothing was written out.
      expect(calls).toEqual([0, 3, 4, 'close']);
      expect(asked.selectors).toHaveLength(4);
      expect(existsSync(join(out, 'budget.json'))).toBe(false);
    });
  });
});

// The lead's ruling FC-16 of Dec 14, 2026, point 3a: npm run seq, npm run still and npm run determinism ask the page's
// question as the other drawing commands do. npm run still is held here on a stand-in page; the other two are commands
// with no page to hand in, and are held by their text below and by their own test files on the built page.
describe('npm run still, on a stand-in page', () => {
  mkdirSync(rootPath('out', 'work', 'tests'), { recursive: true });
  const scratch = mkdtempSync(rootPath('out', 'work', 'tests', 'page-context-still-'));
  afterAll(() => rmSync(scratch, { recursive: true, force: true }));
  /** A stand-in for the page's side as npm run still asks it. `fallAt`: the frame under which the context falls; `fallAtStill`: it falls under the still of a view. */
  const stillPage = ({ fallAt = null, fallAtStill = false, fallen = false } = {}) => {
    const asked = pageOf();
    if (fallen) asked.view.fall();
    const calls = { draw: [], written: [], closed: 0 };
    const drawnOf = (index) => { const png = sound(index); return { png, sha256: sha(png), pixelSha256: sha(`pixels ${index}`), seconds: 0.5, pageDrawSeconds: 0.4, handBackSeconds: 0.1, width: W, height: H, record: { samples: 1, standIn: true } }; };
    const capture = {
      async openShowcase() { return { page: asked.page, loadSeconds: 0.2, info: { presets: [], world: { drawn: false, state: true, drawings: [], reachedBy: { world: 'scene=world', testscene: 'scene=testscene' } } }, async close() { calls.closed += 1; } }; },
      async loadTake(_session, take) { return { id: 'c'.repeat(64), preset: take.preset ?? 'start', presetBuilt: false, presetLacks: 'The page draws the heavy test scene, which no preset changes.', standIn: true, scene: 'testscene' }; },
      async drawFrame(_session, index) { calls.draw.push(index); if (index === fallAt) asked.view.fall(); return drawnOf(index); },
      async drawStill(_session, { view }) { calls.draw.push(`view ${view}`); if (fallAtStill) asked.view.fall(); return drawnOf(0); },
      recordOf: (_session, extra) => ({ tool: 'still', ...extra }),
      standInTake: (c) => ({ preset: 'start', seed: c.seed, inputs: [] }),
      writeOut(file, data) { mkdirSync(join(file, '..'), { recursive: true }); writeFileSync(file, data); calls.written.push(basename(file)); return file; },
    };
    return { capture, calls, selectors: asked.selectors };
  };
  const still = (page, name, flags) => runStill({ flags: { out: join(scratch, `${name}.png`), tier: 'rough', width: W, height: H, ...flags }, config: readConfig(), capture: page.capture, say: () => undefined });
  const left = (name) => readdirSync(scratch).filter((file) => file.startsWith(name));

  it('a sound frame of a take: asked before the frame and behind it, and the still is written with its record', async () => {
    const page = stillPage();
    await still(page, 'sound-frame', { frame: '3' });
    expect(page.selectors).toEqual([CANVAS, CANVAS]);
    expect(page.calls.draw).toEqual([3]);
    expect(page.calls.written).toEqual(['sound-frame.png', 'sound-frame.json']);
    expect(page.calls.closed).toBe(1);
  });

  it('a context that falls under the frame: ends in words, and neither the still nor its record is written', async () => {
    const page = stillPage({ fallAt: 3 });
    const error = await still(page, 'fell-frame', { frame: '3' }).catch((e) => e);
    expect(error).toBeInstanceOf(ContextFell);
    expect(error.message).toMatch(/^The page's drawing context fell \(asked behind frame 3\): the canvas says its drawing context is lost now, and its drawing context was lost 1 time\(s\) since the tool's first question\. What was drawn is not trusted: nothing of it is written or kept\./);
    expect(page.calls.draw).toEqual([3]);
    expect([page.calls.written, left('fell-frame'), page.calls.closed]).toEqual([[], [], 1]);
  });

  it('a context found fallen before the frame: the frame is never drawn, and nothing is written', async () => {
    const page = stillPage({ fallen: true });
    await expect(still(page, 'fallen-before', { frame: '3' })).rejects.toThrow(/^The page's drawing context fell \(asked before the first frame\): the canvas says its drawing context is lost now\./);
    expect([page.calls.draw, page.calls.written, left('fallen-before'), page.calls.closed]).toEqual([[], [], [], 1]);
  });

  it('a still of a view: asked before it and behind it; a context that falls under it ends in words with nothing written', async () => {
    const held = stillPage();
    await still(held, 'sound-view', { view: 'testscene' });
    expect(held.selectors).toEqual([CANVAS, CANVAS]);
    expect(held.calls.written).toEqual(['sound-view.png', 'sound-view.json']);
    const fell = stillPage({ fallAtStill: true });
    await expect(still(fell, 'fell-view', { view: 'testscene' })).rejects.toThrow(/^The page's drawing context fell \(asked behind the still of the view testscene\)/);
    expect([fell.calls.draw, fell.calls.written, left('fell-view'), fell.calls.closed]).toEqual([['view testscene'], [], [], 1]);
    const before = stillPage({ fallen: true });
    await expect(still(before, 'fallen-view', { view: 'testscene' })).rejects.toThrow(/^The page's drawing context fell \(asked before the still of the view testscene\)/);
    expect([before.calls.draw, before.calls.written]).toEqual([[], []]);
  });
});

describe('the four commands as they stand in the tree', () => {
  const read = (...parts) => readFileSync(rootPath(...parts), 'utf8');
  /** The lines of a file that are no comment, trimmed. */
  const linesOf = (...parts) => read(...parts).split('\n').filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line)).map((line) => line.trim());

  it('ask behind the reading of the hands: every frame drawn is followed by mayKeep and then by the question, before the next', () => {
    // The files that call the page's frame themselves. npm run stress drew its frames by its own rows until the lead's
    // ruling FC-7 point 7a (Dec 14, 2026); they were lifted into the one shared function of tools/lib/take-frames.mjs,
    // which stands here in its place (the lead's word, FC-12 point 1).
    // npm run seq, npm run still and npm run determinism stand in this list since the lead's ruling FC-16 of Dec 14,
    // 2026, point 3a: each calls the page's frame itself and asks behind it.
    for (const parts of [['tools', 'lib', 'render-local-still.mjs'], ['tools', 'lib', 'take-frames.mjs'], ['tools', 'budget.mjs'], ['tools', 'seq.mjs'], ['tools', 'still.mjs'], ['tools', 'determinism.mjs']]) {
      const code = linesOf(...parts).join('\n');
      const draws = code.split(/\bdrawFrame\(/).slice(1);
      expect(draws.length, parts.join('/')).toBeGreaterThan(0);
      for (const behind of draws) {
        const keep = behind.search(/\bmayKeep\(/);
        const ask = behind.search(/\bcontextHolds\(|\bheld\(/);
        expect(keep, parts.join('/')).toBeGreaterThan(-1);
        expect(ask, parts.join('/')).toBeGreaterThan(keep);
      }
    }
    // The second list: the files that draw no frame themselves. Each draws the frames of a take through the shared
    // function alone, so the question is asked for it there: its own text holds no call of the page's frame. A file
    // of this list that calls drawFrame again turns this red, and then stands in the list above.
    for (const parts of [['tools', 'stress.mjs'], ['tools', 'lib', 'film-draw.mjs']]) {
      const code = linesOf(...parts).join('\n');
      expect(code, parts.join('/')).not.toMatch(/\bdrawFrame\(/);
      expect(code, parts.join('/')).toMatch(/\bawait openTake\(/);
      expect(code, parts.join('/')).toMatch(/\bawait page\.frame\(/);
    }
  });

  it('ask before the first frame too, behind the door: seq, still and determinism (the lead\'s ruling FC-16, point 3a)', () => {
    for (const parts of [['tools', 'seq.mjs'], ['tools', 'still.mjs'], ['tools', 'determinism.mjs']]) {
      const code = linesOf(...parts).join('\n');
      expect(code, parts.join('/')).toMatch(/^import \{ contextHolds \} from '\.\/lib\/page-context\.mjs';$/m);
      // The door (mayRecord), then the first question, then the first call of the page's frame.
      const door = code.search(/\bawait mayRecord\(/);
      const first = code.search(/\bawait contextHolds\([a-z]+, 'before the first frame'\)/);
      const frame = code.search(/\bdrawFrame\([a-z]/);
      expect(door, parts.join('/')).toBeGreaterThan(-1);
      expect(first, parts.join('/')).toBeGreaterThan(door);
      expect(frame, parts.join('/')).toBeGreaterThan(first);
      // Behind every frame the question names the frame, and nothing is written between the frame and the question.
      for (const behind of code.split(/\bdrawFrame\([a-z]/).slice(1)) {
        const ask = behind.search(/\bawait contextHolds\([a-z]+, `behind frame \$\{index\}`\)/);
        expect(ask, parts.join('/')).toBeGreaterThan(-1);
        expect(behind.slice(0, ask), parts.join('/')).not.toMatch(/\bwriteOut\(|\bwriteFileSync\(|\bdraws\.push\(|\bframes\.push\(/);
      }
    }
  });

  it('change nothing of the page: the question is in the tools alone, and the page\'s code names none of it', () => {
    expect(linesOf('tools', 'lib', 'page-context.mjs').filter((line) => /\.evaluate\(|window\.showcase|preventDefault|loseContext|restoreContext/.test(line))).toEqual([]);
    for (const file of ['main.ts', join('core', 'renderer.ts'), join('capture', 'interface.ts')]) expect(read('src', file), file).not.toMatch(/__toolContextWatch|page-context/);
  });
});
