// What a frame of a headset's session spares under the roof, in numbers (src/core/session-spare-roof.ts; the lead's
// rulings SS-31 of Dec 15, 2026, rows 7 and 8, and SS-32, row 4): the two keys and their first values, what a
// room's sample is handed, and the few rows of the look that read it, read as text. No page and no drawing here:
// the emulator's case (./session-roof-emulator.test.mjs) holds what a frame of a session draws in a room by the keys.
// The four keys of the open sky and their cases stand as they were (./session-spare.test.ts).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { cutForPage } from '../../src/core/page-config.ts';
import { ROOF_SET_NAMES, RoofSpare, roofValuesOf } from '../../src/core/session-spare-roof.ts';
import { SampleSpare, spareValuesOf, type SpareAsk } from '../../src/core/session-spare.ts';

const ROOT = resolve(__dirname, '..', '..');
const whole = readRawConfig(ROOT) as Record<string, any>;
const config = cutForPage(whole);
const KEYS = ['headsetRoomFarLimitM', 'headsetRoomMirror'];
const fileOf = (...parts: string[]): string => readFileSync(resolve(ROOT, ...parts), 'utf8');
/** How often a row stands in a file. */
const times = (file: string, row: string): number => file.split(row).length - 1;

describe('the two keys of what a session spares under the roof', () => {
  it('stand in the config beside the keys of the open sky, each with its note, and in the page\'s cut', () => {
    for (const key of KEYS) {
      expect(typeof whole.engine[key], key).toBe('number');
      expect(typeof whole.engine[`${key}Note`], key).toBe('string');
      expect(whole.engine[`${key}Note`].length, key).toBeGreaterThan(100);
      expect(whole.engine[`${key}Note`], `${key}: its note names the ruling`).toContain('SS-31');
      expect((config.engine as unknown as Record<string, unknown>)[key], key).toBe(whole.engine[key]);
    }
    // Beside the open sky's: after its last note, in the order the rules name them.
    const names = Object.keys(whole.engine);
    expect(names.slice(names.indexOf('headsetLighterModelsNote') + 1, names.indexOf('headsetLighterModelsNote') + 5)).toEqual(['headsetRoomFarLimitM', 'headsetRoomFarLimitMNote', 'headsetRoomMirror', 'headsetRoomMirrorNote']);
  });

  it('are read whole or stop the page in words that name the key', () => {
    expect(roofValuesOf({ headsetRoomFarLimitM: 40, headsetRoomMirror: 0 })).toEqual({ farLimitM: 40, mirror: false });
    expect(roofValuesOf({ headsetRoomFarLimitM: 0, headsetRoomMirror: 1 })).toEqual({ farLimitM: 0, mirror: true });
    expect(roofValuesOf({ headsetRoomFarLimitM: 12.5, headsetRoomMirror: 1 })).toEqual({ farLimitM: 12.5, mirror: true });
    for (const bad of [-1, Number.NaN, Number.POSITIVE_INFINITY, '40', undefined, null]) expect(() => roofValuesOf({ headsetRoomFarLimitM: bad as number, headsetRoomMirror: 1 }), String(bad)).toThrow(/engine\.headsetRoomFarLimitM/);
    for (const bad of [-1, 2, 0.5, Number.NaN, '1', undefined, null]) expect(() => roofValuesOf({ headsetRoomFarLimitM: 0, headsetRoomMirror: bad as number }), String(bad)).toThrow(/engine\.headsetRoomMirror/);
  });

  it('hold the ruled set as their first values: under the roof 40 m and no mirror, and leave the four keys of the open sky as they read', () => {
    // The lead's ruling SS-33 of Dec 15, 2026, row 2.
    expect(roofValuesOf(config.engine)).toEqual({ farLimitM: 40, mirror: false });
    for (const key of KEYS) expect(whole.engine[`${key}Note`], `${key}: its note names the ruling of the first value and what is UNKNOWN`).toMatch(/SS-33[\s\S]*UNKNOWN/);
    // The open sky's values name no key of the roof: four, as before.
    expect(Object.keys(spareValuesOf(config.engine)).sort()).toEqual(['farLimitM', 'lighterModels', 'mirror', 'shadowEveryFrames']);
  });
});

describe('the savings under the roof of an open page', () => {
  it('sets what is named and leaves the rest, answers what is in force, and changes nothing where a value is refused', () => {
    const roof = new RoofSpare({ farLimitM: 0, mirror: true });
    expect(roof.values).toEqual({ farLimitM: 0, mirror: true });
    expect(roof.set({ farLimitM: 40 })).toEqual({ farLimitM: 40, mirror: true });
    expect(roof.set({ mirror: 0 })).toEqual({ farLimitM: 40, mirror: false });
    expect(roof.set({ mirror: true })).toEqual({ farLimitM: 40, mirror: true });
    expect(roof.set({})).toEqual({ farLimitM: 40, mirror: true });
    expect(roof.set({ farLimitM: 0, mirror: false })).toEqual({ farLimitM: 0, mirror: false });
    for (const bad of [{ farLimitM: -1 }, { farLimitM: Number.NaN }, { mirror: 2 }, { farLimitM: 20, mirror: -1 }]) {
      expect(() => roof.set(bad), JSON.stringify(bad)).toThrow(/engine\.headsetRoom/);
      expect(roof.values).toEqual({ farLimitM: 0, mirror: false });
    }
    // What is handed out is a copy: a hand on it changes nothing in force.
    const got = roof.values;
    got.farLimitM = 99;
    expect(roof.values.farLimitM).toBe(0);
    expect([...ROOF_SET_NAMES]).toEqual(['farLimitM', 'mirror']);
  });
});

describe('what a room\'s sample is handed in a frame that spares under the roof', () => {
  // Models that stand for the drawer's (as in ./session-spare.test.ts): roots shown or hidden, and what is asked, written down.
  const stand = () => {
    const root = (name: string) => ({ name, visible: true });
    const far = [root('far a'), root('far b'), root('far c')];
    const moving = [root('animal')];
    const said: string[] = [];
    const models = {
      stillMark: () => 7,
      calm: () => { said.push('calm'); },
      movers: () => { said.push('movers'); return moving; },
      beyond: (from: readonly number[], limitM: number) => { said.push(`beyond ${from.join(' ')} at ${limitM}`); return far; },
    };
    return { far, moving, said, models };
  };
  const ask = (over: Partial<SpareAsk> = {}): SpareAsk => ({ farLimitM: 40, shadowDue: false, shadowKept: true, anew: false, mirror: false, ...over });
  const shown = (roots: readonly { visible: boolean }[]): boolean[] => roots.map((each) => each.visible);

  it('is handed nothing of a room until the drawer is told, and nothing again once it is told null: a room is drawn as before', () => {
    const { models } = stand();
    const maker = new SampleSpare<{ name: string; visible: boolean }>();
    expect('room' in maker.of(ask(), models, [0, 0, 0])).toBe(false);
    maker.underRoof({ farLimitM: 30, mirror: false });
    expect(maker.of(ask(), models, [0, 0, 0]).room).toBeDefined();
    maker.underRoof(null);
    expect('room' in maker.of(ask(), models, [0, 0, 0])).toBe(false);
  });

  it('hides the models beyond the room\'s own limit for the eye and shows each again, counts them, and says whether the mirror is drawn; the open sky\'s limit and mirror are not the room\'s', () => {
    const { far, moving, said, models } = stand();
    const maker = new SampleSpare<{ name: string; visible: boolean }>();
    maker.underRoof({ farLimitM: 25, mirror: false });
    // The open sky's ask holds another limit and another mirror: a room reads its own.
    const sample = maker.of(ask({ farLimitM: 40, mirror: true }), models, [1, 2, 3]);
    expect(sample.room!.mirror).toBe(false);
    expect(sample.mirror).toBe(true);
    const farBack = sample.room!.forEye();
    // The room's own limit is asked where the room's passes begin, once; the open sky's own way hides nothing here.
    expect(said.filter((word) => word.endsWith(' at 25'))).toEqual(['beyond 1 2 3 at 25']);
    expect([shown(far), shown(moving)]).toEqual([[false, false, false], [true]]);
    expect(maker.said).toEqual({ hidden: 3, shadowDrawn: false });
    farBack();
    expect(shown(far)).toEqual([true, true, true]);
    // A root that was hidden before stays hidden after.
    far[1].visible = false;
    maker.of(ask(), models, [1, 2, 3]).room!.forEye()();
    expect(shown(far)).toEqual([true, false, true]);
    // The values told are copied: a hand on them later changes nothing.
    const told = { farLimitM: 10, mirror: true };
    maker.underRoof(told);
    told.farLimitM = 99;
    told.mirror = false;
    const next = maker.of(ask(), models, [0, 0, 0]);
    expect(next.room!.mirror).toBe(true);
    next.room!.forEye()();
    expect(said).toContain('beyond 0 0 0 at 10');
  });

  it('with no limit, and with no models, hides nothing and asks nothing', () => {
    const { far, said, models } = stand();
    const maker = new SampleSpare<{ name: string; visible: boolean }>();
    maker.underRoof({ farLimitM: 0, mirror: true });
    const none = maker.of(ask({ farLimitM: 0 }), models, [0, 0, 0]);
    expect(none.room!.mirror).toBe(true);
    none.room!.forEye()();
    expect(said.filter((word) => word.startsWith('beyond'))).toEqual([]);
    expect(shown(far)).toEqual([true, true, true]);
    expect(maker.said).toEqual({ hidden: 0, shadowDrawn: false });
    maker.underRoof({ farLimitM: 30, mirror: false });
    maker.of(ask(), null, [0, 0, 0]).room!.forEye()();
    expect(maker.said).toEqual({ hidden: 0, shadowDrawn: false });
  });
});

describe('the rows that read the savings under the roof', () => {
  it('in the look\'s room: the far models are hidden before the room\'s passes and shown again after them, also where a draw throws, once', () => {
    // Read as text, as the open sky's row is (./session-spare.test.ts): the drawer of the models shows every model
    // again before a draw, so no count of a frame holds the row that calls back.
    const look = fileOf('src', 'world', 'index.ts');
    expect(look).toMatch(/const farBack = ctx\.spared\?\.room\?\.forEye\(\);\n\s+try \{\n/);
    expect(look).toMatch(/\} finally \{\n\s+dry\(\);\n\s+farBack\?\.\(\);\n/);
    expect(look.indexOf('const farBack = ctx.spared?.room?.forEye();')).toBeLessThan(look.indexOf('farBack?.();'));
    expect(times(look, 'ctx.spared?.room?.forEye()')).toBe(1);
    expect(times(look, 'farBack?.();')).toBe(1);
    // Nothing else of the look's room reads the savings: its two rows are these.
    expect(times(look, 'spared?.room')).toBe(1);
  });

  it('in the room\'s water: the room is drawn turned over into the mirror unless the session spares it, after the mirror is cleared, once', () => {
    const water = fileOf('src', 'world', 'pool.ts');
    expect(water).toMatch(/r\.setRenderTarget\(mirror\);\n\s+r\.setClearColor\(0x000000, 1\);\n\s+r\.clear\(\);\n(\s+\/\/.*\n)*\s+if \(ctx\.spared\?\.room\?\.mirror !== false\) r\.render\(group, ctx\.camera\);\n/);
    expect(times(water, 'spared?.room')).toBe(1);
    // No draw of the room into the mirror stands beside it that asks nothing.
    expect(water.split('\n').filter((row) => row.includes('r.render(group, ctx.camera)') && !row.trim().startsWith('//')).length).toBe(1);
  });

  it('on the page: the config\'s two keys are read once, told to the drawer as a session is entered and where the page\'s function sets them, and reported', () => {
    const page = fileOf('src', 'capture', 'interface.ts');
    expect(times(page, 'new RoofSpare(roofValuesOf(config.engine))')).toBe(1);
    expect(times(page, 'grey!.spareUnderRoof(roof.values);')).toBe(1);
    expect(times(page, 'grey?.spareUnderRoof(values);')).toBe(1);
    expect(times(page, 'sparedUnderRoof: { ...roof.values }')).toBe(1);
    expect(page).toMatch(/spareUnderRoof\(to: RoofSet\): Record<string, unknown> \{\n\s+return spareHeadsetRoof\(to\);/);
    // The drawer of stand-ins hands them on and reads nothing of them.
    const drawer = fileOf('src', 'core', 'standins.ts');
    expect(times(drawer, 'this.sessionSpare.underRoof(values);')).toBe(1);
  });

  it('never in the flat view, the preview or the film: a sample is handed what a session spares at one row of src alone, in the draw of a session\'s eyes', () => {
    // Read as text: the rows of the look read `ctx.spared`, and a sample that holds none is drawn as before. The
    // one row that lays it into a sample stands in the drawer's draw of the eyes of a session, which no flat frame,
    // no frame of the preview and no frame of the film runs through.
    const sources = (dir: string): string[] => readdirSync(dir).flatMap((name) => {
      const path = resolve(dir, name);
      return statSync(path).isDirectory() ? sources(path) : /\.(ts|tsx|mjs|js)$/.test(name) && !/\.test\./.test(name) ? [path] : [];
    });
    const code = (path: string): string => readFileSync(path, 'utf8').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
    // A row that hands it: a context made with `spared` in it, or one whose `spared` is written.
    const HANDS = /\{[^{}]*\.\.\.ctx[^{}]*\bspared\b[^{}]*\}|\bctx\.spared\s*=[^=]/g;
    const handing = sources(resolve(ROOT, 'src')).flatMap((path) => (code(path).match(HANDS) ?? []).map((row) => `${path.slice(ROOT.length + 1).split('\\').join('/')}: ${row}`));
    expect(handing).toEqual(['src/core/standins.ts: { ...ctx, spared }']);
    const drawer = code(resolve(ROOT, 'src', 'core', 'standins.ts'));
    expect(times(drawer, '{ ...ctx, spared }')).toBe(1);
    expect(times(drawer, 'drawSample: (ctx: SampleContext) => this.sampleOfLook(spared === null ? ctx : { ...ctx, spared }),')).toBe(1);
    // That row stands in the draw of a session's eyes, after its first row and before the next method of the drawer.
    const from = drawer.indexOf('private drawEyesWithLook(');
    const row = drawer.indexOf('{ ...ctx, spared }');
    expect(from).toBeGreaterThan(-1);
    expect(row).toBeGreaterThan(from);
    expect(drawer.slice(from + 'private drawEyesWithLook('.length, row)).not.toMatch(/\n  (private |public |get |set )?[A-Za-z]+\([^)]*\)[^\n]*\{\n/);
    // And the eyes of a session are drawn from the draw of a session alone: one call each, the one inside the other.
    const METHOD = /\n  (private |public |get |set )?[A-Za-z]+\([^)]*\)[^\n]*\{\n/;
    for (const [inside, call] of [['private drawEyesInSession(', 'this.drawEyesWithLook('], ['\n  drawInSession(', 'this.drawEyesInSession(']]) {
      expect(times(drawer, call), call).toBe(1);
      const begins = drawer.indexOf(inside);
      const called = drawer.indexOf(call);
      expect(begins, inside).toBeGreaterThan(-1);
      expect(called, call).toBeGreaterThan(begins);
      expect(drawer.slice(begins + inside.length, called), `${call} stands in ${inside.trim()}`).not.toMatch(METHOD);
    }
  });

  it('nowhere else: nothing under src/walk and no other file of the look names them', () => {
    const under = (dir: string): string[] => readdirSync(dir).flatMap((name) => {
      const path = resolve(dir, name);
      return statSync(path).isDirectory() ? under(path) : /\.(ts|tsx|mjs|js)$/.test(name) ? [path] : [];
    });
    const naming = under(resolve(ROOT, 'src')).filter((path) => /spared\?\.room|spareUnderRoof|session-spare-roof|headsetRoom(FarLimitM|Mirror)/.test(readFileSync(path, 'utf8'))).map((path) => path.slice(ROOT.length + 1).split('\\').join('/')).sort();
    expect(naming).toEqual(['src/capture/interface.ts', 'src/core/page-config.test.ts', 'src/core/page-config.ts', 'src/core/session-spare-roof.ts', 'src/core/session-spare.ts', 'src/core/standins.ts', 'src/world/index.ts', 'src/world/pool.ts']);
  });
});
