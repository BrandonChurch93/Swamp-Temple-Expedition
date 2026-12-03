// npm run still -- --scene world --preset <preset>: a still of the world with the walker at a preset, and no still
// where the page says the preset is not built. (The lead's rulings of Dec 3, 2026, 2:49 and 3:02 AM MT.)
// The page here is a stand-in of the test's own: it starts no browser, and answers as src/capture/interface.ts does.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { HandsAtHead, NO_LINE, PresetNotBuilt, ViewWithoutState, WORLD_ADDRESS, viewStill } from '../../tools/lib/preset-core.mjs';
import { START_PRESET } from '../../src/capture/presets.ts';
import { FLAGS, runStill } from '../../tools/still.mjs';

const config = readConfig();
const scratch = rootPath('out', 'work', 'scratch', 'still-test');
beforeEach(() => rmSync(scratch, { recursive: true, force: true }));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

const WHY = 'No folder hands in a floor at the first point of the path yet: the walker would stand on nothing.';
const HEAVY = 'The page draws the heavy test scene, which no preset changes.';
const units = Object.keys(config.units);
const unit = units[0];

// What the page's state() says of the walker once a take is loaded; the points are this test's own.
const HEAD = [1.5, 0.95, 49];
const RESTING = { tick: 0, walker: { head: { p: HEAD }, hands: { main: { p: [1.7, 0.7, 48.6] }, other: { p: [1.3, 0.7, 48.6] } } } };
const AT_HEAD = { tick: 0, walker: { head: { p: HEAD }, hands: { main: { p: [...HEAD] }, other: { p: [...HEAD] } } } };

/** A stand-in for tools/lib/capture.mjs. `state` is what the page's state() gives. `lacks` is what the page says each preset lacks: { preset: line }; a preset not in it is built. */
function pageOf({ lacks = {}, answer = null, state = RESTING, stillSays = null } = {}) {
  const calls = [];
  const sessions = [];
  const drawnOf = (session) => ({ png: Buffer.from(`pixels of ${session.scene}`), sha256: 'a'.repeat(64), pixelSha256: 'b'.repeat(64), seconds: 0, width: session.width, height: session.height, record: { samples: 1, standIn: true } });
  return {
    calls,
    sessions,
    async openShowcase({ mode, width, height, tier, query = {} }) {
      calls.push({ call: 'openShowcase', mode, width, height, tier, query });
      const drawn = query.scene === WORLD_ADDRESS.scene;
      const session = {
        scene: drawn ? WORLD_ADDRESS.scene : 'testscene', width, height, closed: false, loadSeconds: 0,
        page: { evaluate: async (fn) => { calls.push({ call: 'evaluate', asks: /showcase\.state\(\)/.test(String(fn)) ? 'state' : 'other' }); return state; } },
        info: {
          presets: [START_PRESET, ...units].map((name) => ({ name })),
          world: { drawn, state: true, drawings: [], reachedBy: { world: 'scene=world', testscene: 'scene=testscene' } },
        },
        async close() { session.closed = true; },
      };
      sessions.push(session);
      return session;
    },
    async loadTake(session, take) {
      calls.push({ call: 'loadTake', take });
      const preset = take.preset ?? START_PRESET;
      const why = session.scene === WORLD_ADDRESS.scene ? lacks[preset] ?? null : HEAVY;
      const said = { id: 'c'.repeat(64), preset, presetBuilt: why === null, presetLacks: why, seed: take.seed ?? config.seed, inputs: 0, inputsHandled: 0, frames: take.frames ?? null, standIn: true, scene: session.scene };
      return answer ? answer(said) : said;
    },
    async drawFrame(session, index) { calls.push({ call: 'drawFrame', index }); return drawnOf(session); },
    // `stillSays(view)` is what the page's record of a still holds beside the rest: its view, tick, camera and state.
    async drawStill(session, { view }) { calls.push({ call: 'drawStill', view }); const drawn = drawnOf(session); return stillSays ? { ...drawn, record: { ...drawn.record, ...stillSays(view) } } : drawn; },
    recordOf: (session, extra) => ({ tool: 'still', ...extra }),
    standInTake: (c) => ({ preset: START_PRESET, seed: c.seed, inputs: [] }),
    writeOut(file, data) { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, data); calls.push({ call: 'writeOut', file }); return file; },
  };
}
const out = join(scratch, 'still.png');
const still = (page, flags) => runStill({ flags: { out, ...flags }, config, capture: page, say: () => undefined });
const did = (page, call) => page.calls.filter((c) => c.call === call);

describe('npm run still -- --scene world --preset <preset>', () => {
  it('opens the page on the world, puts the walker at the preset through a resting take, and writes the first frame with its record', async () => {
    const page = pageOf();
    const made = await still(page, { scene: WORLD_ADDRESS.scene, preset: unit, tier: 'rough' });
    expect(did(page, 'openShowcase')).toEqual([{ call: 'openShowcase', mode: 'capture', width: config.formats.sceneStill.width, height: config.formats.sceneStill.height, tier: 'rough', query: { scene: WORLD_ADDRESS.scene, preset: unit } }]);
    expect(did(page, 'loadTake')).toEqual([{ call: 'loadTake', take: { preset: unit, inputs: [], frames: 1 } }]);
    expect(did(page, 'drawFrame')).toEqual([{ call: 'drawFrame', index: 0 }]);
    expect(did(page, 'drawStill')).toEqual([]);
    expect(made.file).toBe(out);
    expect(readFileSync(out, 'utf8')).toBe('pixels of world');
    const record = JSON.parse(readFileSync(out.replace(/\.png$/, '.json'), 'utf8'));
    expect(record.what).toBe('one still of the world, the walker at a preset');
    expect(record.take).toMatchObject({ preset: unit, presetBuilt: true, presetLacks: null, scene: WORLD_ADDRESS.scene });
    expect(record.world).toEqual({ address: { scene: WORLD_ADDRESS.scene, preset: unit }, preset: unit, presetBuilt: true, drawings: [] });
    expect(page.sessions[0].closed).toBe(true);
  });

  it('draws at the tier asked for, the film tier where none is, and takes --frame and --seed into the take', async () => {
    const page = pageOf();
    await still(page, { scene: WORLD_ADDRESS.scene, preset: unit });
    await still(page, { scene: WORLD_ADDRESS.scene, preset: unit, tier: 'preview', frame: '12', seed: '7' });
    expect(did(page, 'openShowcase').map((c) => c.tier)).toEqual(['film', 'preview']);
    expect(did(page, 'loadTake')[1].take).toEqual({ preset: unit, seed: 7, inputs: [], frames: 13 });
    expect(did(page, 'drawFrame')[1].index).toBe(12);
    await expect(still(page, { scene: WORLD_ADDRESS.scene, preset: unit, tier: 'finest' })).rejects.toThrow(/is not a tier/);
  });

  it('makes no still of a preset the page says is not built: it throws with the page\'s line and writes nothing', async () => {
    const page = pageOf({ lacks: { [unit]: WHY } });
    let thrown = null;
    try { await still(page, { scene: WORLD_ADDRESS.scene, preset: unit, tier: 'rough' }); } catch (error) { thrown = error; }
    expect(thrown).toBeInstanceOf(PresetNotBuilt);
    expect(thrown.message).toBe(`the preset "${unit}" is not built, so nothing is drawn or recorded of it. ${WHY}`);
    expect(did(page, 'loadTake').length).toBe(1);
    expect(did(page, 'drawFrame')).toEqual([]);
    expect(did(page, 'writeOut')).toEqual([]);
    expect(existsSync(out)).toBe(false);
    expect(existsSync(out.replace(/\.png$/, '.json'))).toBe(false);
    expect(page.sessions[0].closed).toBe(true);
    // The same page draws another preset, one it says is built: the refusal rests on the page's answer for the preset asked.
    await still(page, { scene: WORLD_ADDRESS.scene, preset: units[1], tier: 'rough' });
    expect(did(page, 'drawFrame').length).toBe(1);
  });

  it('makes no still where the preset is built and a hand stands exactly at the head: it throws with one line and writes nothing', async () => {
    const page = pageOf({ state: AT_HEAD });
    let thrown = null;
    try { await still(page, { scene: WORLD_ADDRESS.scene, preset: unit, tier: 'rough' }); } catch (error) { thrown = error; }
    expect(thrown).toBeInstanceOf(HandsAtHead);
    expect(thrown.message).toBe(`the hands stand at the head and hide the place, so nothing is drawn or recorded of the preset "${unit}". After the take is loaded the page gives the hands "main" and "other" exactly the head's point (${HEAD.join(', ')}).`);
    // The state is asked once, after the take is loaded and before any frame.
    expect(page.calls.map((c) => c.call === 'evaluate' ? c.asks : c.call)).toEqual(['openShowcase', 'loadTake', 'state']);
    expect(existsSync(out)).toBe(false);
    expect(existsSync(out.replace(/\.png$/, '.json'))).toBe(false);
    expect(page.sessions[0].closed).toBe(true);
    // A take that was given is held to the same, and a page that does not say where the hands are is not taken for a yes.
    mkdirSync(scratch, { recursive: true });
    const take = join(scratch, 'take.json');
    writeFileSync(take, JSON.stringify({ preset: unit, seed: config.seed, inputs: [], frames: 2 }));
    const given = pageOf({ state: AT_HEAD });
    await expect(still(given, { scene: WORLD_ADDRESS.scene, take, frame: '1' })).rejects.toThrow(HandsAtHead);
    const silent = pageOf({ state: null });
    await expect(still(silent, { scene: WORLD_ADDRESS.scene, preset: unit })).rejects.toThrow(/does not say where the head and the hands are/);
    expect([...did(given, 'drawFrame'), ...did(silent, 'drawFrame'), ...did(given, 'writeOut'), ...did(silent, 'writeOut')]).toEqual([]);
    // With the hands at rest the same page draws: the refusal rests on where the hands are.
    const rest = pageOf();
    await still(rest, { scene: WORLD_ADDRESS.scene, preset: unit, tier: 'rough' });
    expect(did(rest, 'drawFrame')).toEqual([{ call: 'drawFrame', index: 0 }]);
    // The tool's own take on the heavy test scene asks for no place, and the state is not read for it.
    const heavy = pageOf({ state: AT_HEAD });
    await still(heavy, { frame: '0' });
    expect(did(heavy, 'drawFrame')).toEqual([{ call: 'drawFrame', index: 0 }]);
    expect(heavy.calls.filter((c) => c.asks === 'state')).toEqual([]);
  });

  it('takes no yes from a page of before presetLacks, and none that comes with a line of what is lacking', async () => {
    const old = pageOf({ answer: ({ presetLacks: _gone, ...said }) => said });
    await expect(still(old, { scene: WORLD_ADDRESS.scene, preset: unit })).rejects.toThrow(NO_LINE.world);
    const both = pageOf({ answer: (said) => ({ ...said, presetBuilt: true, presetLacks: WHY }) });
    await expect(still(both, { scene: WORLD_ADDRESS.scene, preset: unit })).rejects.toThrow(WHY);
    expect([...did(old, 'drawFrame'), ...did(both, 'drawFrame'), ...did(old, 'writeOut'), ...did(both, 'writeOut')]).toEqual([]);
  });

  it('refuses a take that was given where its preset is not built, on the world and on the heavy test scene alike', async () => {
    mkdirSync(scratch, { recursive: true });
    const take = join(scratch, 'take.json');
    writeFileSync(take, JSON.stringify({ preset: unit, seed: config.seed, inputs: [], frames: 4 }));
    const onWorld = pageOf({ lacks: { [unit]: WHY } });
    await expect(still(onWorld, { scene: WORLD_ADDRESS.scene, take, frame: '2' })).rejects.toThrow(WHY);
    const onHeavy = pageOf();
    await expect(still(onHeavy, { take, frame: '2' })).rejects.toThrow(HEAVY);
    expect([...did(onWorld, 'drawFrame'), ...did(onHeavy, 'drawFrame')]).toEqual([]);
    const built = pageOf();
    await still(built, { scene: WORLD_ADDRESS.scene, take, frame: '2' });
    expect(did(built, 'drawFrame')).toEqual([{ call: 'drawFrame', index: 2 }]);
  });

  it('says what is wrong with a call before it draws: no world asked for, a name that is no preset or no scene, two places at once', async () => {
    const page = pageOf();
    await expect(still(page, { preset: unit })).rejects.toThrow(/puts the walker in the world, and the page was not asked for the world\. Give --scene with it: the page reaches its scenes by scene=world \(world\), scene=testscene \(testscene\)/);
    await expect(still(page, { scene: 'testscene', preset: unit })).rejects.toThrow(/draws the scene "testscene", which no preset changes/);
    await expect(still(page, { scene: WORLD_ADDRESS.scene, preset: 'nowhere' })).rejects.toThrow(new RegExp(`--preset nowhere is not a preset of the page\\. The presets are: ${START_PRESET}, `));
    await expect(still(page, { scene: 'marsh', preset: unit })).rejects.toThrow(/--scene marsh is not a scene of the page\. Its scenes are: world, testscene\./);
    await expect(still(page, { scene: WORLD_ADDRESS.scene, preset: unit, take: 'x.json' })).rejects.toThrow(/Give one of them/);
    await expect(still(page, { scene: WORLD_ADDRESS.scene, preset: unit, view: 'testscene' })).rejects.toThrow(/Give one of them/);
    await expect(still(page, { scene: WORLD_ADDRESS.scene, preset: true })).rejects.toThrow(/--preset takes the name of a preset/);
    expect([...did(page, 'drawFrame'), ...did(page, 'drawStill'), ...did(page, 'writeOut')]).toEqual([]);
    expect(page.sessions.every((s) => s.closed)).toBe(true);
  });

  it('refuses a flag it does not know before a page is opened, and says of --tick whose the tick is', async () => {
    const page = pageOf();
    const [judged] = Object.keys(config.views);
    await expect(still(page, { scene: WORLD_ADDRESS.scene, view: judged, tick: '470' })).rejects.toThrow(/still does not know --tick\. Its flags are: --view, .*no still takes a tick\. Nothing was drawn\./);
    await expect(still(page, { scene: WORLD_ADDRESS.scene, preset: unit, frmae: '3', seeed: '2' })).rejects.toThrow(/still does not know --frmae, --seeed\. Its flags are: [^.]*\. Nothing was drawn\./);
    expect(did(page, 'openShowcase')).toEqual([]);
    expect([...did(page, 'drawFrame'), ...did(page, 'drawStill'), ...did(page, 'writeOut')]).toEqual([]);
    // Every flag the tool's own head comment names is one it knows.
    const head = readFileSync(rootPath('tools', 'still.mjs'), 'utf8').split('\nimport ')[0];
    const named = [...new Set([...head.matchAll(/--([a-z][a-z-]*)/g)].map((m) => m[1]))];
    expect(named.filter((name) => !FLAGS.includes(name))).toEqual([]);
    expect(FLAGS.filter((name) => !named.includes(name))).toEqual([]);
  });

  it('still records the heavy test scene where no place is asked for: a view, and a frame of its own take', async () => {
    const page = pageOf();
    const frame = await still(page, { frame: '3' });
    expect(frame.record.what).toBe('one frame of a take');
    expect(frame.record.world).toBe(null);
    expect(did(page, 'openShowcase')[0]).toMatchObject({ tier: 'preview', query: {}, width: config.formats.preview.width });
    expect(did(page, 'loadTake')[0].take).toEqual({ preset: START_PRESET, seed: config.seed, inputs: [] });
    const view = await still(page, { view: 'testscene' });
    expect(view.record.what).toBe('one view');
    expect(did(page, 'drawStill')).toEqual([{ call: 'drawStill', view: 'testscene' }]);
  });
});

// npm run still -- --scene world --view <view>: a judged view of the world, drawn by the page in the state the view
// names (`views.<view>.state`; the lead's ruling of 10:04 AM MT, Dec 3, 2026). The tool passes nothing and loads
// nothing; it reads the page's own record of the still, and writes a still only where that record says the state.
describe('npm run still -- --scene world --view <view>', () => {
  const [judged] = Object.keys(config.views);
  const camera = { key: config.views[judged].beside, area: config.units[config.views[judged].unit]?.area ?? 'an area', p: [0, 1, 2], lookAt: [0, 1, 0], vfovDeg: 40 };
  const state = { preset: units[1], tick: 12 };
  const says = (more = {}) => (view) => ({ kind: 'still', view, tick: state.tick, camera, state, note: 'From the camera of the key. The world in the state the view names.', ...more });

  it('draws the view through the page alone and writes it with the state and the camera of the page\'s record', async () => {
    const page = pageOf({ stillSays: says() });
    const lines = [];
    const made = await runStill({ flags: { out, scene: WORLD_ADDRESS.scene, view: judged }, config, capture: page, say: (line) => lines.push(line) });
    // Nothing is passed for the state and nothing is loaded: the address names the scene, and the page does the rest.
    expect(did(page, 'openShowcase')).toEqual([{ call: 'openShowcase', mode: 'capture', width: config.formats.sceneStill.width, height: config.formats.sceneStill.height, tier: 'film', query: { scene: WORLD_ADDRESS.scene } }]);
    expect(did(page, 'loadTake')).toEqual([]);
    expect(did(page, 'drawFrame')).toEqual([]);
    expect(did(page, 'drawStill')).toEqual([{ call: 'drawStill', view: judged }]);
    expect(made.record.what).toBe('one view of the world, in the state the view names');
    expect(made.record.view).toEqual({ id: judged, state, camera: { key: camera.key, area: camera.area }, note: expect.any(String) });
    expect(made.record.drawn.state).toEqual(state);
    expect(made.record.take).toBe(null);
    expect(made.record.world).toMatchObject({ address: { scene: WORLD_ADDRESS.scene }, preset: null });
    expect(existsSync(out)).toBe(true);
    expect(JSON.parse(readFileSync(out.replace(/\.png$/, '.json'), 'utf8')).view.state).toEqual(state);
    expect(lines.join('\n')).toContain(`the view ${judged} in the state it names: the preset ${state.preset} at tick ${state.tick}; from the camera of ${camera.key} in area ${camera.area}`);
    expect(page.sessions.every((s) => s.closed)).toBe(true);
  });

  it('says so where the page has no camera for the view: the still is from the walker\'s eyes, in the state all the same', async () => {
    const page = pageOf({ stillSays: says({ camera: null }) });
    const lines = [];
    const made = await runStill({ flags: { out, scene: WORLD_ADDRESS.scene, view: judged }, config, capture: page, say: (line) => lines.push(line) });
    expect(made.record.view).toMatchObject({ state, camera: null });
    expect(lines.join('\n')).toContain('from the walker\'s eyes (the page has no camera for this view)');
  });

  it('writes no still of a view that names no state, of a page that does not say the state, or of another tick than the state\'s', async () => {
    const cases = [
      [says({ state: null, tick: 0, note: 'The view names no state: this is the world at the tick it stands at.' }), /names no state \(views\.[\w.]+\.state of the config: \{ preset, tick \}\), so the page drew the world as it happens to stand, at tick 0.*No still is written\. The page's line: The view names no state/],
      [null, /does not say which state of the world it shows: its build is older than the state of a view.*No still is written\. For the walker at a preset give --preset <preset> in place of --view/],
      [says({ tick: state.tick + 1 }), new RegExp(`stands at tick ${state.tick + 1}, and the state it names is the preset ${state.preset} at tick ${state.tick}\\. No still is written`)],
      [says({ state: { preset: '', tick: 3 } }), /holds a state that is no \{ preset, tick \}/],
      [says({ state: { preset: state.preset, tick: 1.5 }, tick: 1.5 }), /holds a state that is no \{ preset, tick \}/],
      [(view) => ({ ...says()(view), view: 'another.view' }), /names the view "another\.view"/],
    ];
    for (const [stillSays, words] of cases) {
      const page = pageOf({ stillSays });
      const failed = await still(page, { scene: WORLD_ADDRESS.scene, view: judged }).catch((error) => error);
      expect(failed).toBeInstanceOf(ViewWithoutState);
      expect(failed.message).toMatch(words);
      expect(did(page, 'writeOut')).toEqual([]);
      expect(existsSync(out)).toBe(false);
      expect(page.sessions.every((s) => s.closed)).toBe(true);
    }
  });

  it('leaves a view of the heavy test scene as it was: its record names no state, and none is asked of it', async () => {
    const page = pageOf();
    const made = await still(page, { view: judged });
    expect(made.record.what).toBe('one view');
    expect(made.record.view).toBe(null);
    expect(() => viewStill(made.record.drawn, judged)).toThrow(ViewWithoutState);
  });
});
