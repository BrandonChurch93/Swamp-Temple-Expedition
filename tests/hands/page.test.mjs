// The hands on the site as it is built, with every folder's system beside them: the walker steps off the boat on
// the real floor of the landing, each hand closes on the tool that waits there, and the state of the page says
// the tools are in the hands; put to their places and let go, they ride. The page is driven by a take, the way
// a film is: inputs by tick, never wall time. The test builds the site into out/work/ itself, so it never reads
// a stale dist/. It fails on a broken copy of what it guards: a taking that the hands do not report.
import { execFileSync } from 'node:child_process';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { HANDS } from '../../src/hands/numbers.ts';
import { bodyOf, gripPoint, ridePoint } from '../../src/hands/places.ts';
import { Walk, inRig } from '../../src/hands/testing.ts';

const config = readConfig();
const dir = rootPath('out', 'work', 'test-hands', 'dist');
/** How long the build, or the one test, may take in all: the file's own bound, no number of the world. */
const TEST_MS = 240000;
let server;
let launched;
let context;

beforeAll(async () => {
  // Another test file may build the site at the same time, into a folder of its own.
  execFileSync(process.execPath, [rootPath('node_modules', 'vite', 'bin', 'vite.js'), 'build', '--outDir', dir, '--emptyOutDir', '-l', 'error', '--bypass-lock'], { cwd: rootPath(), stdio: 'pipe' });
  server = await serveDist({ dir });
  launched = await launchBrowser();
}, TEST_MS);

afterAll(async () => {
  await context?.close().catch(() => undefined);
  await launched?.browser.close().catch(() => undefined);
  await server?.close();
}, TEST_MS);

describe('the hands on the built page', () => {
  it('take the machete and the lantern at the dock and put them where they ride, in the state the page gives', async () => {
    const node = new Walk();
    const tools = node.world.table.tools.filter((t) => t.mustCarry && t.ridesAt !== null);
    expect(tools.length).toBeGreaterThan(1);
    const handOf = (tool) => config.hands.items[tool.id].hand;
    expect(new Set(tools.map(handOf)).size).toBe(tools.length);

    const opened = await openPage(launched.browser, config.formats.preview);
    context = opened.context;
    context.setDefaultTimeout(TEST_MS);
    const { page } = opened;
    const said = [];
    page.on('pageerror', (e) => said.push(e.message));
    await page.goto(`${server.url}?${new URLSearchParams({ mode: 'capture', tier: 'rough', scene: 'world' }).toString()}`, { waitUntil: 'load' });
    // Asked of the page, never slept for: the page says when it is ready.
    await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready));
    const info = await page.evaluate(() => window.showcase.ready);
    expect(info.scene.name).toBe('world');

    const load = (inputs) => page.evaluate((take) => window.showcase.loadTake(take), { preset: 'start', seed: config.seed, inputs });
    /** The state of the page after the frame that holds a tick, or the first frame after it. */
    const at = (tick) => page.evaluate(async (frame) => { await window.showcase.frame(frame); return window.showcase.state(); }, Math.ceil((tick / config.clock.tickHz) * config.clock.captureFps));
    const placeOf = (state, tool) => state.walker.table.tools[tool.id];

    // The walker walks ahead from the boat until the table has him where the tools are found.
    const walk = { tick: 0, move: { forward: 1 } };
    const loaded = await load([walk]);
    expect(loaded.presetBuilt).toBe(true);
    const foundIn = tools[0].foundIn;
    for (const tool of tools) expect(tool.foundIn).toBe(foundIn);
    let state = await at(0);
    expect(state.walker.table.at).not.toBe(foundIn);
    for (const tool of tools) expect(placeOf(state, tool)).toBe('found');
    const bound = config.clock.tickHz * config.messages.returnSeconds;
    while (state.walker.table.at !== foundIn && state.tick < bound) state = await at(state.tick + 1);
    expect(state.walker.table.at).toBe(foundIn);

    // He stands; each hand goes to its tool and closes on it.
    const stand = { tick: state.tick + 1 };
    await load([walk, stand]);
    state = await at(stand.tick + 1);
    const stood = state.walker.feet;
    const handsAt = (point) => Object.fromEntries(tools.map((tool) => [handOf(tool), inRig(state, point(tool))]));
    const all = (closed) => Object.fromEntries(tools.map((tool) => [handOf(tool), closed]));
    const take = { tick: state.tick + 1, hands: handsAt((tool) => gripPoint(node.world, tool, state.slots[HANDS].things[tool.id].pose)), grip: all(true) };
    await load([walk, stand, take]);
    state = await at(take.tick + 1);
    expect(state.walker.feet).toEqual(stood);
    for (const tool of tools) {
      expect(placeOf(state, tool), tool.id).toBe('hand');
      expect(state.slots[HANDS].hands[handOf(tool)].holds, tool.id).toBe(tool.id);
      expect(state.slots[HANDS].things[tool.id].place, tool.id).toBe('hand');
    }

    // Each hand carries its tool to where it rides and opens there.
    const carry = { tick: state.tick + 1, hands: handsAt((tool) => ridePoint(node.world, tool, bodyOf(state.walker))), grip: all(true) };
    const open = { ...carry, tick: carry.tick + 2, grip: all(false) };
    await load([walk, stand, take, carry, open]);
    state = await at(open.tick + 1);
    for (const tool of tools) {
      expect(placeOf(state, tool), tool.id).toBe('rides');
      expect(state.slots[HANDS].hands[handOf(tool)].holds, tool.id).toBe(null);
    }
    // The same take, loaded again, comes to the same state.
    await load([walk, stand, take, carry, open]);
    expect(await at(open.tick + 1)).toEqual(state);
    expect(said).toEqual([]);
  }, TEST_MS);
});
