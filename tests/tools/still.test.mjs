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
function pageOf({ lacks = {}, answer = null, state = RESTING, stillSays = null, parts = null, after = null } = {}) {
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
        // What the page answers where it is asked for its list after a draw (testscene.parts()): `after` where a test hands one in, the list of the page's own run, else `parts`; the state for every other ask, as before.
        page: { evaluate: async (fn) => { const list = (parts !== null || after !== null) && /testscene\?\.parts/.test(String(fn)); calls.push({ call: 'evaluate', asks: /showcase\.state\(\)/.test(String(fn)) ? 'state' : list ? 'parts' : 'other' }); return list ? after ?? parts : state; } },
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
    // `stillSays(view, tick)` is what the page's record of a still holds beside the rest: its view, tick, camera and
    // state. `tick` is in the call only where the tool handed one on. Where a test hands `parts` in, the record of the
    // still holds them as the page's does (src/capture/record-list.ts): the word `draw`, the stand-in parts, every part.
    async drawStill(session, { view, tick }) { calls.push({ call: 'drawStill', view, ...(tick !== undefined ? { tick } : {}) }); const drawn = drawnOf(session); const listed = parts !== null ? { listOf: 'draw', standIns: parts.filter((p) => p.pieces > 0).map((p) => ({ part: p.part, unit: p.unit, pieces: p.pieces })), partsOfList: parts } : {}; return { ...drawn, record: { ...drawn.record, ...(stillSays ? stillSays(view, tick) : {}), ...listed } }; },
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

  it('refuses a flag it does not know before a page is opened', async () => {
    const page = pageOf();
    const [judged] = Object.keys(config.views);
    await expect(still(page, { scene: WORLD_ADDRESS.scene, view: judged, tik: '470' })).rejects.toThrow(/still does not know --tik\. Its flags are: --view, [^.]*--tick\. Nothing was drawn\./);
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
    expect(made.record.view).toEqual({ id: judged, state, camera: { key: camera.key, area: camera.area }, note: expect.any(String), tick: state.tick, tickAsked: null, ofState: true });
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

  it('says of a view that names a place that the still is from a walker\'s eyes at that place, never that the page has no camera', async () => {
    // The record as the page writes it for a view with a place (src/capture/interface.ts, still): no camera, and the walker who stands there.
    const place = { p: [-1.8, 21.05], lookAt: [-3.4, 1.9, 19.5], standing: { x: -1.8, z: 21.05, yawDeg: 45.909380449199126 }, feet: [-1.8, 0, 21.05] };
    const page = pageOf({ stillSays: says({ camera: null, place }) });
    const lines = [];
    const made = await runStill({ flags: { out, scene: WORLD_ADDRESS.scene, view: judged }, config, capture: page, say: (line) => lines.push(line) });
    expect(made.record.view).toMatchObject({ state, camera: null, place: { x: -1.8, z: 21.05, yawDeg: 45.909380449199126, lookAt: [-3.4, 1.9, 19.5] } });
    expect(lines.join('\n')).toContain('from the eyes of a walker who stands at the place the view names (x -1.8, z 21.05, facing 45.91 degrees), looking at the point [-3.4,1.9,19.5]');
    expect(lines.join('\n')).not.toContain('the page has no camera for this view');
    // A place with no point to look at: straight ahead.
    const ahead = pageOf({ stillSays: says({ camera: null, place: { ...place, lookAt: null } }) });
    const aheadLines = [];
    await runStill({ flags: { out, scene: WORLD_ADDRESS.scene, view: judged }, config, capture: ahead, say: (line) => aheadLines.push(line) });
    expect(aheadLines.join('\n')).toContain('facing 45.91 degrees), looking straight ahead');
  });

  it('says the world is drawn grey only where the page\'s list names no built thing; where it names some, it counts both, in the line and in the record', async () => {
    const unit = units[0];
    const grey = [{ part: 'a.plank', unit, pieces: 2, models: 0, flaggedModels: 0, sheets: 0, ball: null }, { part: 'a.post', unit, pieces: 1, models: 0, flaggedModels: 0, sheets: 0, ball: null }];
    const mixed = [...grey, { part: 'a.rail', unit, pieces: 0, models: 1, flaggedModels: 0, sheets: 0, ball: null }, { part: 'a.rope', unit, pieces: 0, models: 3, flaggedModels: 0, sheets: 0, ball: null }];
    const whole = 'STAND-IN: the world is drawn grey; every thing in it stands in for what is not built yet.';
    const ask = async (parts, more = {}) => {
      const page = pageOf({ stillSays: says({ standIn: true, ...more }), parts });
      const lines = [];
      const made = await runStill({ flags: { out, scene: WORLD_ADDRESS.scene, view: judged }, config, capture: page, say: (line) => lines.push(line) });
      return { text: lines.join('\n'), things: made.record.things, page };
    };
    const allGrey = await ask(grey);
    expect(allGrey.text).toContain(whole);
    expect(allGrey.things).toEqual({ listOf: 'draw', standInPieces: 3, standInParts: 2, flaggedModels: 0, builtModels: 0, builtParts: 0, builtSheets: 0, builtSheetParts: 0, builtLeftOut: null });
    expect(allGrey.page.calls.filter((c) => c.asks === 'parts')).toHaveLength(0);
    const both = await ask(mixed, { modelsLeftOut: [{ file: 'a/rope.glb', why: 'a file that failed' }] });
    expect(both.text).not.toContain(whole);
    expect(both.text).toContain('STAND-IN in part: the list the picture is drawn from names 4 built models of 2 parts, and 3 stand-in pieces of 2 parts drawn grey beside them, which stand in for what is not built yet. 1 built model the list names is left out of the picture (modelsLeftOut in the record).');
    expect(both.things).toEqual({ listOf: 'draw', standInPieces: 3, standInParts: 2, flaggedModels: 0, builtModels: 4, builtParts: 2, builtSheets: 0, builtSheetParts: 0, builtLeftOut: 1 });
    const allBuilt = await ask(mixed.slice(2), { modelsLeftOut: [] });
    expect(allBuilt.text).not.toContain('STAND-IN');
    expect(allBuilt.text).toContain('No stand-in piece is in the list the picture is drawn from: it names 4 built models of 2 parts.');
    // A page that gives no list: grey is not claimed of the whole world, and the record says null.
    const noList = await ask(null);
    expect(noList.text).not.toContain(whole);
    expect(noList.text).toContain('STAND-IN: the page flags the world as a stand-in and gave no list of what its picture is drawn from');
    expect(noList.things).toBe(null);
  });

  it('counts a built sheet of water that the page\'s list names, in the line and in the record; a list whose rows do not say their sheets is refused, never read as one without a sheet', async () => {
    const unit = units[0];
    const row = (part, pieces, models, sheets) => ({ part, unit, pieces, models, flaggedModels: 0, sheets, ball: null });
    const ask = async (parts) => {
      const page = pageOf({ stillSays: says({ standIn: true }), parts });
      const lines = [];
      const made = await runStill({ flags: { out, scene: WORLD_ADDRESS.scene, view: judged }, config, capture: page, say: (line) => lines.push(line) });
      return { text: lines.join('\n'), things: made.record.things };
    };
    // A post drawn grey and the water as a built sheet, no model: the world is not said to be drawn grey.
    const some = await ask([row('a.post', 1, 0, 0), row('a.water', 0, 0, 1)]);
    expect(some.text).not.toContain('the world is drawn grey');
    expect(some.text).toContain('STAND-IN in part: the list the picture is drawn from names 1 built sheet of water of 1 part, and 1 stand-in piece of 1 part drawn grey beside them, which stand in for what is not built yet.');
    expect(some.things).toEqual({ listOf: 'draw', standInPieces: 1, standInParts: 1, flaggedModels: 0, builtModels: 0, builtParts: 0, builtSheets: 1, builtSheetParts: 1, builtLeftOut: null });
    // A page whose rows do not say their sheets (a build from before the key): the list is refused.
    const old = await ask([{ part: 'a.post', unit, pieces: 1, models: 0, flaggedModels: 0, ball: null }]);
    expect(old.things).toBe(null);
    expect(old.text).not.toContain('the world is drawn grey');
    expect(old.text).toContain('STAND-IN: the page flags the world as a stand-in and gave no list of what its picture is drawn from');
  });

  it('counts a still of a view from the list in the page\'s record of its draw, not from what the page answers afterwards, and asks the page nothing after the draw', async () => {
    const unit = units[0];
    const row = (part, pieces, models) => ({ part, unit, pieces, models, flaggedModels: 0, sheets: 0 });
    // The list the drawer held at the draw, of the view's state; and the list the page answers once the still is
    // drawn, of its own run, which it has put back: that one lacks the water and the rail.
    const ofDraw = [row('a.post', 1, 0), row('a.water', 1, 0), row('a.rail', 0, 2)];
    const ofOpening = [row('a.post', 1, 0)];
    const page = pageOf({ stillSays: says({ standIn: true }), parts: ofDraw, after: ofOpening });
    const lines = [];
    const made = await runStill({ flags: { out, scene: WORLD_ADDRESS.scene, view: judged }, config, capture: page, say: (line) => lines.push(line) });
    expect(page.calls.filter((c) => c.asks === 'parts')).toHaveLength(0);
    expect(made.record.things).toMatchObject({ standInPieces: 2, standInParts: 2, builtModels: 2, builtParts: 1, builtSheets: 0, builtSheetParts: 0, builtLeftOut: null });
    expect(lines.join('\n')).toContain('STAND-IN in part: the list the picture is drawn from names 2 built models of 1 part, and 2 stand-in pieces of 2 parts drawn grey beside them');
    // Each place says which state it is of: the counts, and the list of stand-ins copied beside the record.
    expect(made.record.things.listOf).toBe('draw');
    expect(made.record.standIns).toEqual([{ part: 'a.post', unit, pieces: 1 }, { part: 'a.water', unit, pieces: 1 }]);
    expect(made.record.listOf).toBe('draw');
  });

  it('asks a page whose record of the draw holds no list once after the draw, as before, and says in both places that the list is of the page as it opened', async () => {
    const unit = units[0];
    // A build from before the word: the record of its still names no list, so the page is asked, and what it answers
    // after a still of a view is of its own run again. Never said by silence, never said of the draw.
    const page = pageOf({ stillSays: says({ standIn: true }), after: [{ part: 'a.post', unit, pieces: 1, models: 0, flaggedModels: 0, sheets: 0, ball: null }] });
    const made = await runStill({ flags: { out, scene: WORLD_ADDRESS.scene, view: judged }, config, capture: page, say: () => undefined });
    expect(page.calls.filter((c) => c.asks === 'parts')).toHaveLength(1);
    expect(made.record.things).toMatchObject({ standInPieces: 1, standInParts: 1, builtModels: 0, builtParts: 0 });
    expect(made.record.things.listOf).toBe('opening');
    expect(made.record.listOf).toBe('opening');
    expect(Object.hasOwn(made.record, 'standIns')).toBe(false);
  });

  it('still asks the page once after the draw of a frame, as before, and says its counts are of the frame\'s tick and its list of the page as it opened', async () => {
    const unit = units[0];
    const page = pageOf({ after: [{ part: 'a.post', unit, pieces: 1, models: 0, flaggedModels: 0, sheets: 0, ball: null }, { part: 'a.rail', unit, pieces: 0, models: 2, flaggedModels: 0, sheets: 0, ball: null }] });
    const made = await still(page, { scene: WORLD_ADDRESS.scene, preset: unit, tier: 'rough' });
    expect(page.calls.filter((c) => c.asks === 'parts')).toHaveLength(1);
    expect(made.record.things).toMatchObject({ standInPieces: 1, standInParts: 1, builtModels: 2, builtParts: 1 });
    expect(made.record.things.listOf).toBe('tick');
    expect(made.record.listOf).toBe('opening');
    expect(Object.hasOwn(made.record, 'standIns')).toBe(false);
  });

  it('names a made model that carries the flag of a stand-in as a stand-in, in the line and in the record: it is counted with the stand-in pieces and never as built', async () => {
    const unit = units[0];
    const row = (part, pieces, models, flaggedModels) => ({ part, unit, pieces, models, flaggedModels, sheets: 0, ball: null });
    const ask = async (parts) => {
      const page = pageOf({ stillSays: says({ standIn: true }), parts });
      const lines = [];
      const made = await runStill({ flags: { out, scene: WORLD_ADDRESS.scene, view: judged }, config, capture: page, say: (line) => lines.push(line) });
      return { text: lines.join('\n'), things: made.record.things };
    };
    // A plank drawn grey, a rail whose file is drawn under the flag, a rope that is built.
    const some = await ask([row('a.plank', 2, 0, 0), row('a.rail', 0, 1, 1), row('a.rope', 0, 3, 0)]);
    expect(some.text).toContain('STAND-IN in part: the list the picture is drawn from names 3 built models of 1 part, and 3 stand-in pieces of 2 parts beside them (2 drawn grey, 1 a made file that carries the flag of a stand-in), which stand in for what is not built yet.');
    expect(some.things).toEqual({ listOf: 'draw', standInPieces: 3, standInParts: 2, flaggedModels: 1, builtModels: 3, builtParts: 1, builtSheets: 0, builtSheetParts: 0, builtLeftOut: null });
    // Every model of the list under the flag: the still says STAND-IN, and not that no stand-in piece is in the list.
    const all = await ask([row('a.rail', 0, 1, 1), row('a.rope', 0, 3, 3)]);
    expect(all.text).toContain('STAND-IN: every thing in the list the picture is drawn from stands in for what is not built yet: 4 stand-in pieces of 2 parts (0 drawn grey, 4 made files that carry the flag of a stand-in).');
    expect(all.text).not.toContain('No stand-in piece');
    expect(all.text).not.toContain('the world is drawn grey');
    expect(all.things).toEqual({ listOf: 'draw', standInPieces: 4, standInParts: 2, flaggedModels: 4, builtModels: 0, builtParts: 0, builtSheets: 0, builtSheetParts: 0, builtLeftOut: null });
    // A page of a build that does not say which models carry the flag: nothing is counted, and the line says so.
    const old = await ask([{ part: 'a.rail', unit, pieces: 0, models: 1, sheets: 0, ball: null }]);
    expect(old.things).toBe(null);
    expect(old.text).toContain('STAND-IN: the page flags the world as a stand-in and gave no list of what its picture is drawn from');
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

// npm run still -- --scene world --view <view> --tick <n>: the view with the world stepped to a tick asked for, in
// place of the tick its state names (the lead's rulings of 3:21 and 3:37 PM MT, Dec 3, 2026). A working still for
// choosing a tick, never the judged one: the record, the file's name and the printed line say so.
describe('npm run still -- --scene world --view <view> --tick <n>', () => {
  const [judged] = Object.keys(config.views);
  const camera = { key: config.views[judged].beside, area: config.units[config.views[judged].unit]?.area ?? 'an area', p: [0, 1, 2], lookAt: [0, 1, 0], vfovDeg: 40 };
  const state = { preset: units[1], tick: 12 };
  const other = state.tick + 467;
  // The page as src/capture/interface.ts answers: `tick` is the one drawn, `state` stays the view's own.
  const says = (more = {}) => (view, tick) => ({ kind: 'still', view, tick: tick ?? state.tick, camera, state, tickAsked: tick ?? null, ofState: tick === undefined || tick === state.tick, note: 'From the camera of the key.', ...more });
  const world = { scene: WORLD_ADDRESS.scene, view: judged };
  const size = `${config.formats.sceneStill.width}x${config.formats.sceneStill.height}`;

  it('hands the tick on as a number and writes a working still: the record, the name and the line say it is not the state', async () => {
    const page = pageOf({ stillSays: says() });
    const lines = [];
    // The command line gives the tick as text; the page takes a number alone.
    const made = await runStill({ flags: { out, ...world, tick: String(other) }, config, capture: page, say: (line) => lines.push(line) });
    expect(did(page, 'drawStill')).toEqual([{ call: 'drawStill', view: judged, tick: other }]);
    expect(did(page, 'loadTake')).toEqual([]);
    expect(made.record.what).toBe('one view of the world at a tick asked for, NOT the state the view names: a working still, never the judged one');
    expect(made.record.view).toEqual({ id: judged, state, camera: { key: camera.key, area: camera.area }, note: expect.any(String), tick: other, tickAsked: other, ofState: false });
    const onDisk = JSON.parse(readFileSync(out.replace(/\.png$/, '.json'), 'utf8'));
    expect(onDisk.view).toMatchObject({ tick: other, tickAsked: other, ofState: false, state });
    expect(onDisk.drawn).toMatchObject({ tick: other, tickAsked: other, ofState: false });
    const said = lines.join('\n');
    expect(said).toContain(`the view ${judged} at tick ${other}, the tick asked for: NOT the state the view names, which is the preset ${state.preset} at tick ${state.tick}. A working still, never the judged one`);
    expect(said).not.toContain('in the state it names');
  });

  it('puts the tick into the file\'s name, so a working still never lies where the judged one does', async () => {
    const names = async (flags) => {
      const page = pageOf({ stillSays: says() });
      // Nothing is written by this page: only where the tool would write is read.
      page.writeOut = (file) => { page.calls.push({ call: 'writeOut', file }); return file; };
      await runStill({ flags: { ...world, tier: 'rough', ...flags }, config, capture: page, say: () => undefined });
      return did(page, 'writeOut').map((c) => c.file);
    };
    const stills = rootPath('out', 'work', 'stills');
    expect(await names({ tick: String(other) })).toEqual([join(stills, `view-${judged}-tick-${other}-rough-${size}.png`), join(stills, `view-${judged}-tick-${other}-rough-${size}.json`)]);
    expect(await names({})).toEqual([join(stills, `view-${judged}-rough-${size}.png`), join(stills, `view-${judged}-rough-${size}.json`)]);
    // The state's own tick, asked for, is of the state by the page's word; its name carries the tick all the same.
    expect(await names({ tick: String(state.tick) })).toEqual([join(stills, `view-${judged}-tick-${state.tick}-rough-${size}.png`), join(stills, `view-${judged}-tick-${state.tick}-rough-${size}.json`)]);
  });

  it('says of the state\'s own tick, asked for, that it is the state; and asks the page as before where no tick is asked', async () => {
    const same = pageOf({ stillSays: says() });
    const lines = [];
    const made = await runStill({ flags: { out, ...world, tick: String(state.tick) }, config, capture: same, say: (line) => lines.push(line) });
    expect(did(same, 'drawStill')).toEqual([{ call: 'drawStill', view: judged, tick: state.tick }]);
    expect(made.record.what).toBe('one view of the world, in the state the view names');
    expect(made.record.view).toMatchObject({ tick: state.tick, tickAsked: state.tick, ofState: true });
    expect(lines.join('\n')).toContain(`in the state it names: the preset ${state.preset} at tick ${state.tick}, which is the tick asked for`);
    const none = pageOf({ stillSays: says() });
    const plain = await still(none, world);
    expect(did(none, 'drawStill')).toEqual([{ call: 'drawStill', view: judged }]);
    expect(plain.record.view).toMatchObject({ tick: state.tick, tickAsked: null, ofState: true });
  });

  it('refuses, before a page is opened, a tick that is no whole number of 0 or more, and a tick beside a preset, a frame or a take', async () => {
    const page = pageOf({ stillSays: says() });
    for (const word of [true, '', '4.5', '-1', 'soon', '1e2', ' 7', 4.5, -1, '99999999999999999999']) {
      await expect(still(page, { ...world, tick: word })).rejects.toThrow(/--tick takes a whole number of 0 or more, and was given .*Nothing was drawn\./);
    }
    await expect(still(page, { scene: WORLD_ADDRESS.scene, tick: '5' })).rejects.toThrow(/--tick steps the world of a view to a tick: give it with --scene <scene> --view <view> alone/);
    await expect(still(page, { scene: WORLD_ADDRESS.scene, preset: unit, tick: '5' })).rejects.toThrow(/--tick steps the world of a view to a tick/);
    await expect(still(page, { ...world, frame: '3', tick: '5' })).rejects.toThrow(/--tick steps the world of a view to a tick/);
    await expect(still(page, { ...world, take: 'x.json', tick: '5' })).rejects.toThrow(/--tick steps the world of a view to a tick/);
    expect(did(page, 'openShowcase')).toEqual([]);
    expect(did(page, 'writeOut')).toEqual([]);
  });

  it('refuses a tick on a page that does not draw the world: the heavy test scene has no such state', async () => {
    const page = pageOf({ stillSays: says() });
    await expect(still(page, { view: judged, tick: '5' })).rejects.toThrow(/--tick 5 steps the state of the world, and the page was not asked for the world\. Give --scene with it: the page reaches its scenes by scene=world \(world\), scene=testscene \(testscene\)\. Nothing was drawn\./);
    await expect(still(page, { scene: 'testscene', view: judged, tick: '5' })).rejects.toThrow(/draws the scene "testscene", which has no such state/);
    expect([...did(page, 'drawStill'), ...did(page, 'drawFrame'), ...did(page, 'writeOut')]).toEqual([]);
    expect(page.sessions).toHaveLength(2);
    expect(page.sessions.every((s) => s.closed)).toBe(true);
  });

  it('writes no still where the page\'s record does not say the tick asked for, the tick drawn and whether it is the state\'s', async () => {
    const before = (view) => ({ kind: 'still', view, tick: state.tick, camera, state, note: 'A page built before the tick of a still.' });
    const cases = [
      // [what the page says, the tick asked or none, the words of the refusal]
      [before, String(other), new RegExp(`says nothing of a tick asked for \\(no tickAsked, no ofState\\): its build is older than the tick of a still, and it drew the view's own state, tick ${state.tick}, not tick ${other}\\. No still is written`)],
      [says({ tickAsked: other + 1 }), String(other), new RegExp(`Tick ${other} was asked for the still of "[\\w.]+", and the page says the tick asked was ${other + 1}`)],
      [says({ tick: state.tick }), String(other), new RegExp(`Tick ${other} was asked for the still of "[\\w.]+", and the page says it drew tick ${state.tick}`)],
      [says({ ofState: true }), String(other), /ofState is true, and the state the view names is .*the two do not agree/],
      [says({ ofState: false }), String(state.tick), /ofState is false, and the state the view names is .*the two do not agree/],
      [says({ ofState: null }), String(other), /ofState is null/],
      [says({ tickAsked: other }), null, new RegExp(`says a tick was asked for the still of "[\\w.]+" \\(tick ${other}\\), and none was`)],
      [says({ ofState: false }), null, /is not of the state the view names \(ofState false\), and no tick was asked/],
    ];
    for (const [stillSays, tick, words] of cases) {
      const page = pageOf({ stillSays });
      const failed = await still(page, { ...world, ...(tick !== null ? { tick } : {}) }).catch((error) => error);
      expect(failed).toBeInstanceOf(ViewWithoutState);
      expect(failed.message).toMatch(words);
      expect(did(page, 'writeOut')).toEqual([]);
      expect(existsSync(out)).toBe(false);
      expect(page.sessions.every((s) => s.closed)).toBe(true);
    }
  });
});
