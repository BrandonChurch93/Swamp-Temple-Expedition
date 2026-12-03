// npm run still -- --scene world --preset <preset>: a still of the world with the walker at a preset, and no still
// where the page says the preset is not built. (The lead's rulings of Dec 3, 2026, 2:49 and 3:02 AM MT.)
// The page here is a stand-in of the test's own: it starts no browser, and answers as src/capture/interface.ts does.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { HandsAtHead, NO_LINE, PresetNotBuilt, WORLD_ADDRESS } from '../../tools/lib/preset-core.mjs';
import { START_PRESET } from '../../src/capture/presets.ts';
import { runStill } from '../../tools/still.mjs';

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
function pageOf({ lacks = {}, answer = null, state = RESTING } = {}) {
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
    async drawStill(session, { view }) { calls.push({ call: 'drawStill', view }); return drawnOf(session); },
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
    await expect(still(page, { scene: WORLD_ADDRESS.scene, view: 'testscene' })).rejects.toThrow(/Give --preset <preset> in place of --view/);
    await expect(still(page, { scene: WORLD_ADDRESS.scene, preset: true })).rejects.toThrow(/--preset takes the name of a preset/);
    expect([...did(page, 'drawFrame'), ...did(page, 'drawStill'), ...did(page, 'writeOut')]).toEqual([]);
    expect(page.sessions.every((s) => s.closed)).toBe(true);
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
