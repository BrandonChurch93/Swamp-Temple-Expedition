// The hook the page finds the look by (src/world/index.ts, `makeLook`): what it reads of the page's cut of the
// config, the light it hands in by group, the grade by the area the walker's eyes stand in, the dressing of a
// built model by the name of its material with the masks of its vertex colour, and what it does with the drawer's
// own things where the eyes stand inside. Nothing here draws: the passes of the outside are held by the stills.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import type { SampleContext } from '../../src/core/renderer.ts';
import { configPaths } from '../../src/world/config-paths.ts';
import { areaAt, areasOf, carriedLightOf, carriedPlaceOf, makeLook, ringMarksOf, ringsAt, sheetsOfThePage, unitTablesOf, wakesOf } from '../../src/world/index.ts';
import { headingOf } from '../../src/walk/geometry.ts';
import { lampGlowOf } from '../../src/world/air.ts';
import { lanternTimesAt, readLook } from '../../src/world/look.ts';
import { Sheets } from '../../src/world/maps.ts';
import { ALONG_ATTRIBUTE, COAT_ATTRIBUTE, FIELD_ATTRIBUTE, FLOW_ATTRIBUTE, THIN_ATTRIBUTE, TINT_ATTRIBUTE, TONE_ATTRIBUTE, lampThroughLines, fieldOf, glowUniforms, flowGrainPlace, grainFrom, lichenLift, roomSoftOf, sideLines, sidePlacesOf, softPlacesOf, surfaceMaterial, surfaceNames, thrownUniforms, tintOf, toneOf, tornTintShare, wetRoughness } from '../../src/world/surfaces.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { seed: number; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number; fog_end_m?: number; bounds: { min: number[]; max: number[] } }[]; sun: Record<string, { direction_to_sun: number[] }> };
const lookFile = read(config.look.file);
const look = readLook(lookFile, config.look.lightGroups, layout.areas.map((a) => String(a.id)));
const facts = { config, layout, inventory: null, lookFile };
const areas = areasOf(layout);
// The places where less of the soft light from all round reaches a thing, as the page hands them to every surface.
const soft = softPlacesOf(layout, look.surround.softLightByPlace);
// The rooms that throw back their daylight by a number of their own, as the page hands them to every surface.
// As the world itself makes them (src/world/index.ts): the rooms' daylight with the rooms' wet floors.
const rooms = roomSoftOf(layout, look.inside.bounceTimesByArea, look.inside.wetFloorByArea, look.inside.bounceTintByArea, look.inside.bounceRoofByArea);
const middle = (a: { bounds: { min: readonly number[]; max: readonly number[] } }) => [0, 1, 2].map((i) => (a.bounds.min[i] + a.bounds.max[i]) / 2);
const outsideArea = areas.find((a) => a.outside)!;
const insideArea = areas.find((a) => !a.outside && areaAt(areas, middle(a))?.id === a.id)!;
const eyesAt = (p: number[]) => ({ things: [], eyes: { p: p as [number, number, number], q: [0, 0, 0, 1] as [number, number, number, number] } });
const [sun, sky, , lantern] = config.look.lightGroups;

describe('the area a point stands in', () => {
  it('is the smallest box that holds the point, and none where no box holds it', () => {
    expect(areas.length).toBe(layout.areas.length);
    expect(areas.filter((a) => a.outside).map((a) => a.id)).toEqual(layout.areas.filter((a) => typeof a.fog_end_m === 'number').map((a) => String(a.id)));
    // A small box inside a great one: the small one is where the point stands, whatever the order.
    const great = { id: 'great', bounds: { min: [0, 0, 0], max: [10, 10, 10] }, outside: false, waterY: null } as const;
    const small = { id: 'small', bounds: { min: [1, 1, 1], max: [2, 2, 2] }, outside: true, waterY: null } as const;
    expect(areaAt([great, small], [1.5, 1.5, 1.5])?.id).toBe('small');
    expect(areaAt([small, great], [1.5, 1.5, 1.5])?.id).toBe('small');
    expect(areaAt([small, great], [5, 5, 5])?.id).toBe('great');
    expect(areaAt([small, great], [11, 5, 5])).toBeNull();
  });
});

describe('the look\'s hook', () => {
  it('reads of the config the keys its list names and no other, and says which key a cut lacks', () => {
    for (const path of configPaths) {
      const top = path.split('.')[0];
      const { [top]: _gone, ...rest } = config;
      expect(() => makeLook({ ...facts, config: rest }), path).toThrow(/of the config|has no key/);
    }
    // The cut alone is enough: only what the list names.
    const cut: Record<string, unknown> = {};
    for (const path of configPaths) {
      const keys = path.split('.');
      let from: unknown = config;
      let into = cut;
      keys.forEach((key, i) => {
        from = (from as Record<string, unknown>)[key];
        if (i === keys.length - 1) into[key] = from;
        else into = (into[key] ??= {}) as Record<string, unknown>;
      });
    }
    expect(Object.keys(cut).sort()).toEqual([...new Set(configPaths.map((path) => path.split('.')[0]))].sort());
    expect(() => makeLook({ ...facts, config: cut })).not.toThrow();
    expect(() => makeLook({ ...facts, lookFile: null })).toThrow(/look file/);
  });

  it('reads the table of a unit\'s models from the unit\'s own key where its list names that key, and from no key it does not name', () => {
    const units = { 'a-unit': { build: { models: 'public/models/a-unit/the-table.json' } }, 'another-unit': { build: { models: 'public/models/another-unit/its-table.json' } } };
    // Only the paths of the kind `units.<unit>.build.models` that the list names are read.
    expect(unitTablesOf({ units }, ['seed', 'units.a-unit.build.models', 'units.a-unit.area'])).toEqual(['public/models/a-unit/the-table.json']);
    expect(unitTablesOf({ units }, ['seed'])).toEqual([]);
    // A named key the config lacks is said, with its path.
    expect(() => unitTablesOf({ units: {} }, ['units.a-unit.build.models'])).toThrow(/units\.a-unit\.build\.models/);
    // With the build's own list: every such path it names is a text in the config.
    for (const table of unitTablesOf(config)) expect(typeof table).toBe('string');
  });

  it('reads the one table a unit names a key deeper, the escape\'s under its stone, by that whole path alone, and says so where the path is not there or names no table', () => {
    const deeper = 'units.escape.build.stone.models';
    const made = 'public/models/escape/made/the-table.json';
    const units = {
      escape: { build: { models: 'public/models/escape/not-this.json', stone: { models: made, files: { rough: 'public/models/escape/made/rough/a-list.json' }, more: { models: 'public/models/escape/made/more/not-this.json' } } } },
      'a-unit': { build: { models: 'public/models/a-unit/the-table.json', stone: { models: 'public/models/a-unit/stone/not-this.json' } } },
    };
    // The whole path, where the list names it: read as the table it is, in the list's own order beside the others.
    expect(unitTablesOf({ units }, [deeper])).toEqual([made]);
    expect(unitTablesOf({ units }, ['seed', deeper, 'units.a-unit.build.models'])).toEqual([made, 'public/models/a-unit/the-table.json']);
    expect(unitTablesOf({ units }, ['units.a-unit.build.models', 'units.a-unit.area', deeper])).toEqual(['public/models/a-unit/the-table.json', made]);
    // Not named by the list: not read, though the config holds it.
    expect(unitTablesOf({ units }, ['seed', 'units.a-unit.build.models'])).toEqual(['public/models/a-unit/the-table.json']);
    // No other path is read as a table for being like it: another unit's key of the same shape, a key above it, beside it, under it or deeper still, or the path with more before or after it.
    for (const path of ['units.a-unit.build.stone.models', 'units.escape.build.stone', 'units.escape.build.stone.files', 'units.escape.build.stone.files.rough', 'units.escape.build.stone.more.models', 'units.escape.build.stone.models.more', 'more.units.escape.build.stone.models', 'units.escape.stone.models', 'units.escape.build.stone.model', 'units.escape.build.stoneXmodels']) {
      expect(unitTablesOf({ units }, [path]), path).toEqual([]);
    }
    // A named path the config lacks, at each key of it, is said with the path.
    for (const lacking of [{}, { units: {} }, { units: { escape: {} } }, { units: { escape: { build: {} } } }, { units: { escape: { build: { stone: {} } } } }, { units: { escape: { build: { stone: 'public/models/escape/made/the-table.json' } } } }]) {
      expect(() => unitTablesOf(lacking, [deeper]), JSON.stringify(lacking)).toThrow('`units.escape.build.stone.models` of the config is no path of a table of models.');
    }
    // A named path that holds no text is said the same way: a number, nothing, a list, a group of keys.
    for (const wrong of [7, null, true, ['public/models/escape/made/the-table.json'], { rough: made }]) {
      expect(() => unitTablesOf({ units: { escape: { build: { stone: { models: wrong } } } } }, [deeper]), JSON.stringify(wrong)).toThrow('`units.escape.build.stone.models` of the config is no path of a table of models.');
    }
    // A text that names no file is refused where the tables are taken up (./maps.ts): its last part is no plain file name.
    for (const wrong of ['', 'public/models/escape/made/', 'public/models/escape/made/a table.json']) {
      const tables = unitTablesOf({ units: { escape: { build: { stone: { models: wrong } } } } }, [deeper]);
      expect(tables).toEqual([wrong]);
      expect(() => new Sheets({ table: async () => null, picture: async () => { throw new Error('not read'); } }, look.surfaces.sheets, tables), JSON.stringify(wrong)).toThrow(/no plain file name/);
    }
    // The build's own list names the path once, the config holds a text there, and the look reads it.
    expect(configPaths.filter((path) => path === deeper)).toEqual([deeper]);
    const stone = (config.units as Record<string, { build: { stone?: { models?: unknown } } }>).escape.build.stone;
    expect(typeof stone?.models).toBe('string');
    expect(unitTablesOf(config).filter((table) => table === stone?.models)).toEqual([stone?.models]);
    // A cut of the config that lacks that one key stops the look, and the path is said.
    const lacks = JSON.parse(JSON.stringify(config)) as typeof config;
    delete (lacks.units as Record<string, { build: { stone: { models?: unknown } } }>).escape.build.stone.models;
    expect(() => makeLook({ ...facts, config: lacks })).toThrow('`units.escape.build.stone.models` of the config is no path of a table of models.');
  });

  it('binds the makers\' sheets by the page it stands on where no loader is handed in, and none where it stands on no page', async () => {
    // A test stands on no page: no loader, and a look that is settled at once.
    expect(sheetsOfThePage()).toBeNull();
    await expect(makeLook(facts).settled()).resolves.toBeUndefined();
    // On a page the loader is the page's own, and `makeLook` takes it where none is handed in.
    const world = globalThis as { location?: unknown };
    const before = world.location;
    world.location = { href: 'http://a-page.invalid/the-world/index.html' };
    try {
      const loader = sheetsOfThePage();
      expect(loader).not.toBeNull();
      expect(typeof loader!.table).toBe('function');
    } finally {
      if (before === undefined) delete world.location;
      else world.location = before;
    }
    const source = readFileSync(resolve(root, 'src/world/index.ts'), 'utf8');
    expect(source.match(/export function makeLook\(facts: LookFactsIn, sheetLoader: SheetLoader \| null = sheetsOfThePage\(\)\): LookOut \{/g)).toHaveLength(1);
    // The unit's own key names the boardwalk's table, and the look's list of keys holds it.
    const named = configPaths.filter((path) => /^units\.[^.]+\.build\.models$/.test(path));
    expect(named.length).toBeGreaterThan(0);
    const textAt = (path: string) => path.split('.').reduce<unknown>((at, key) => (at as Record<string, unknown>)[key], config);
    // Beside them the list names one table a key deeper, the escape's under its stone. Without that one path the look reads the keys of the kind above and no other, as before it was named.
    const deeper = 'units.escape.build.stone.models';
    expect(unitTablesOf(config, configPaths.filter((path) => path !== deeper))).toEqual(named.map(textAt));
    // With it: those and that one, each once, in the list's own order, and no other.
    expect(unitTablesOf(config)).toEqual(configPaths.filter((path) => named.includes(path) || path === deeper).map(textAt));
    expect(unitTablesOf(config)).toHaveLength(named.length + 1);
    expect(new Set(unitTablesOf(config)).size).toBe(named.length + 1);
  });

  it('hands in the sun as a far light from where the layout has it and the sky as a dome, with the look file\'s numbers', () => {
    const lights = makeLook(facts).lights(0, null);
    expect(Object.keys(lights)).toEqual([sun, sky]);
    expect(lights[sun]).toEqual({ kind: 'far', to: Object.values(layout.sun)[0].direction_to_sun, colour: look.lightGroups[sun].colour, strength: look.lightGroups[sun].strength });
    expect(lights[sky]).toEqual({ kind: 'dome', above: look.sky.colour, below: look.sky.groundColour, strength: look.sky.strength });
  });

  it('lights the carried light where a picture names its place, and draws a picture without one as before', () => {
    const hook = makeLook(facts);
    // No place: the very list of a world where no light is carried, with no group more.
    const plain = hook.lights(0, null);
    expect(hook.lights(0, null, null)).toBe(plain);
    expect(hook.lights(0, null, undefined)).toBe(plain);
    expect(Object.keys(plain)).toEqual([sun, sky]);
    // A place: the group of the carried light as a point light there, its numbers the look file's own.
    const at: [number, number, number] = [0.3, 1.1, 41.2];
    const lit = hook.lights(0, null, at);
    expect(Object.keys(lit)).toEqual([sun, sky, lantern]);
    const leastM: number = lookFile.lightGroups[lantern].leastM;
    expect(lit[lantern]).toEqual({ kind: 'point', at, colour: lookFile.lightGroups[lantern].colour, strength: lookFile.lightGroups[lantern].strength, reachM: lookFile.lightGroups[lantern].reachM, ...(leastM > 0 ? { leastM } : {}) });
    // The least distance goes with it where the look file has one; with none the light is the one of before, with no key more.
    expect(Object.keys(carriedLightOf({ ...look, lantern: { ...look.lantern, leastM: 0 } }, at))).toEqual(['kind', 'at', 'colour', 'strength', 'reachM']);
    expect(carriedLightOf({ ...look, lantern: { ...look.lantern, leastM: 0.7 } }, at)).toEqual({ ...carriedLightOf({ ...look, lantern: { ...look.lantern, leastM: 0 } }, at), leastM: 0.7 });
    expect(lit[sun]).toBe(plain[sun]);
    expect(carriedLightOf(look, at)).toEqual(lit[lantern]);
    // The picture's field: a place of three numbers, or none.
    const picture = eyesAt(middle(outsideArea));
    expect(carriedPlaceOf(picture)).toBeNull();
    expect(carriedPlaceOf({ ...picture, carriedLight: null } as never)).toBeNull();
    expect(carriedPlaceOf({ ...picture, carriedLight: [1, 2] } as never)).toBeNull();
    expect(carriedPlaceOf({ ...picture, carriedLight: [1, Number.NaN, 3] } as never)).toBeNull();
    expect(carriedPlaceOf({ ...picture, carriedLight: at } as never)).toEqual(at);
    // The hook hands the place on at every picture, also where the list of stand-ins is the one before, and takes it
    // away again with a picture that has none.
    const source = readFileSync(resolve(root, 'src/world/index.ts'), 'utf8');
    const body = source.slice(source.indexOf('    setPicture(picture: WorldPicture): void {'));
    expect(body.indexOf('outside.setLantern(carriedPlaceOf(picture));')).toBeGreaterThan(0);
    expect(body.indexOf('outside.setLantern(carriedPlaceOf(picture));')).toBeLessThan(body.indexOf('return;'));
    expect(source.match(/outside\.setLantern\(/g)).toHaveLength(1);
    // Inside, the drawer's own sun and sky are hidden for the sample; the carried light, a point light, stays.
    expect(source.match(/if \(\(o as THREE\.Light\)\.isLight === true && o\.visible && \(o as THREE\.PointLight\)\.isPointLight !== true\) \{/g)).toHaveLength(1);
  });

  it('burns the carried light stronger inside, by the look file\'s one number, and as the file has it outside and between areas', () => {
    // The lead's note n2440 of Dec 4, 2026: inside.lanternTimes, the lantern's strength inside, times this number.
    const hook = makeLook(facts);
    const times: number = lookFile.inside.lanternTimes;
    const strength: number = lookFile.lightGroups[lantern].strength;
    expect(look.inside.lanternTimes).toBe(times);
    // Inside the lantern is the walker's own light: more than outside, and no flood.
    expect(times).toBeGreaterThan(1);
    expect(times).toBeLessThanOrEqual(8);
    const within = middle(insideArea) as [number, number, number];
    const without = middle(outsideArea) as [number, number, number];
    expect(areaAt(areas, without)?.outside).toBe(true);
    expect(hook.lights(0, null, within)[lantern]).toEqual({ ...carriedLightOf(look, within), strength: strength * times, leastM: lookFile.inside.lanternLeastM });
    expect(hook.lights(0, null, within)[lantern]).toEqual(carriedLightOf(look, within, true));
    expect(hook.lights(0, null, without)[lantern]).toEqual(carriedLightOf(look, without));
    expect((hook.lights(0, null, without)[lantern] as { strength: number }).strength).toBe(strength);
    // A flame in no area of the layout burns as outside.
    const nowhere: [number, number, number] = [0, 1e6, 0];
    expect(areaAt(areas, nowhere)).toBeNull();
    expect((hook.lights(0, null, nowhere)[lantern] as { strength: number }).strength).toBe(strength);
    // Nothing else of the light changes with the place but its least distance: colour and reach are the file's.
    const { strength: _a, at: _b, leastM: _e, ...inside } = carriedLightOf(look, within, true) as Record<string, unknown>;
    const { strength: _c, at: _d, leastM: _f, ...outside } = carriedLightOf(look, without) as Record<string, unknown>;
    expect(inside).toEqual(outside);
  });

  it('burns the carried light by a room\'s own number where the look file has a row for that room, and by the one number of the inside in every room that has none, as before the key stood', () => {
    // The lead's note n2930 of Dec 5, 2026, point 3: inside.lanternTimesByArea.<id>; the side room's number beside S11.
    const hook = makeLook(facts);
    const times: number = lookFile.inside.lanternTimes;
    const strength: number = lookFile.lightGroups[lantern].strength;
    const table = lookFile.inside.lanternTimesByArea as Record<string, { times: number } | string>;
    const rows = Object.keys(table).filter((id) => typeof table[id] !== 'string');
    expect(Object.keys(look.inside.lanternTimesByArea).sort()).toEqual([...rows].sort());
    const flameIn = (id: string) => {
      const p = middle(areas.find((a) => a.id === id)!) as [number, number, number];
      expect(areaAt(areas, p)?.id, id).toBe(id);
      return p;
    };
    // The side room has a row: dimmer than the inside's one number, and not out.
    const cell = String(layout.areas.find((a) => (a as { unit?: string }).unit === (config as unknown as { views: Record<string, { unit: string }> }).views['sideroom.test'].unit)!.id);
    expect(rows).toContain(cell);
    for (const id of rows) {
      const own = (table[id] as { times: number }).times;
      expect(look.inside.lanternTimesByArea[id]).toBe(own);
      expect(lanternTimesAt(look, id)).toBe(own);
      expect(areas.find((a) => a.id === id)!.outside, id).toBe(false);
      expect((hook.lights(0, null, flameIn(id))[lantern] as { strength: number }).strength).toBe(strength * own);
      expect(hook.lights(0, null, flameIn(id))[lantern]).toEqual(carriedLightOf(look, flameIn(id), true, id));
    }
    const own = look.inside.lanternTimesByArea[cell];
    expect(own).toBeGreaterThan(0);
    expect(own).toBeLessThan(times);
    // Every room with no row, and a flame whose room is not known: the one number, the same light as before the key stood.
    const others = areas.filter((a) => !a.outside && !rows.includes(a.id) && areaAt(areas, middle(a))?.id === a.id);
    expect(others.length).toBeGreaterThan(0);
    for (const a of others) {
      expect(lanternTimesAt(look, a.id)).toBe(times);
      expect((hook.lights(0, null, flameIn(a.id))[lantern] as { strength: number }).strength).toBe(strength * times);
      expect(carriedLightOf(look, flameIn(a.id), true, a.id)).toEqual(carriedLightOf(look, flameIn(a.id), true));
    }
    expect(lanternTimesAt(look, null)).toBe(times);
    // With an empty table every room burns it by the one number: the hook hands the light it handed before.
    const bare = { ...lookFile, inside: { ...lookFile.inside, lanternTimesByArea: { note: lookFile.inside.lanternTimesByArea.note } } };
    const before = makeLook({ ...facts, lookFile: bare });
    for (const a of areas.filter((a) => !a.outside && areaAt(areas, middle(a))?.id === a.id)) expect((before.lights(0, null, flameIn(a.id))[lantern] as { strength: number }).strength, a.id).toBe(strength * times);
    // Outside the light is the file's own whatever the table says, and a row there changes nothing.
    const out = middle(outsideArea) as [number, number, number];
    expect(carriedLightOf(look, out, false, cell)).toEqual(carriedLightOf(look, out));
    // The glow of the flame in a room's mist goes by the same number.
    const glow = lampGlowOf(look, true, cell);
    const common = lampGlowOf(look, true);
    for (let k = 0; k < 3; k += 1) expect(glow[k]).toBeCloseTo(common[k] * own / times, 12);
    expect(lampGlowOf(look, true, others[0].id)).toEqual(common);
    expect(lampGlowOf(look, false, cell)).toEqual([0, 0, 0]);
    // A row for an area the layout does not carry, and a number under 0, are loud failures.
    const ids = layout.areas.map((a) => String(a.id));
    const withRow = (id: string, n: number) => ({ ...lookFile, inside: { ...lookFile.inside, lanternTimesByArea: { ...lookFile.inside.lanternTimesByArea, [id]: { times: n, timesNote: 'a row of the test' } } } });
    expect(() => readLook(withRow('a room nobody built', 1), config.look.lightGroups, ids)).toThrow(/a room nobody built/);
    expect(() => readLook(withRow(cell, -0.1), config.look.lightGroups, ids)).toThrow(/under 0/);
    expect(readLook(withRow(cell, 0), config.look.lightGroups, ids).inside.lanternTimesByArea[cell]).toBe(0);
  });

  it('gives the carried light a nearer least distance inside, by the look file\'s one number, so that it falls off across a wall beside the walker; outside the lantern\'s own stands', () => {
    // The lead's note n2610 of Dec 4, 2026, 6:51 PM MT: inside.lanternLeastM, start 1.5.
    const hook = makeLook(facts);
    const least: number = lookFile.inside.lanternLeastM;
    const own: number = lookFile.lightGroups[lantern].leastM;
    expect(look.inside.lanternLeastM).toBe(least);
    // Nearer than outside, and still a distance: a light with none burns a surface out that touches the flame.
    expect(least).toBeGreaterThan(0);
    expect(least).toBeLessThan(own);
    const within = middle(insideArea) as [number, number, number];
    const without = middle(outsideArea) as [number, number, number];
    expect((hook.lights(0, null, within)[lantern] as { leastM?: number }).leastM).toBe(least);
    expect((hook.lights(0, null, without)[lantern] as { leastM?: number }).leastM).toBe(own);
    expect((hook.lights(0, null, [0, 1e6, 0])[lantern] as { leastM?: number }).leastM).toBe(own);
    // By the falloff the drawer carries (inverse square beyond the least distance, flat within it): a wall 1 m
    // from the flame against one 3 m away. Inside the near wall is lit more; under the lantern's own number, alike.
    const lit = (d: number, l: number): number => 1 / Math.max(d, l) ** 2;
    expect(lit(1, least) / lit(3, least)).toBeGreaterThan(2);
    expect(lit(1, own) / lit(3, own)).toBe(1);
    // A number under 0 is no distance: a loud failure.
    const broken = JSON.parse(JSON.stringify(lookFile));
    broken.inside.lanternLeastM = -1;
    expect(() => readLook(broken, config.look.lightGroups, layout.areas.map((x) => String(x.id)))).toThrow(/lanternLeastM/);
  });

  it('gives the grade with the exposure of the area the eyes stand in, and none where they stand inside', () => {
    const hook = makeLook(facts);
    expect(hook.grade).toBeUndefined();
    hook.setPicture(eyesAt(middle(outsideArea)));
    expect(hook.grade?.exposure).toBe(look.exposure.byArea[outsideArea.id]);
    expect(hook.grade?.contrast).toBe(look.grade.contrast);
    hook.setPicture(eyesAt(middle(insideArea)));
    expect(hook.grade).toBeUndefined();
  });

  it('draws the group once where the eyes stand inside and adds the sample once (the room\'s air is its last pass: tests/world/air.test.ts), and leaves the drawer\'s things as they were', () => {
    const hook = makeLook(facts);
    hook.setPicture(eyesAt(middle(insideArea)));
    const group = new THREE.Scene();
    const standIn = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
    standIn.userData.standIn = true;
    group.add(standIn);
    const calls: string[] = [];
    const camera = new THREE.PerspectiveCamera();
    const renderer = { setRenderTarget: () => calls.push('target'), setClearColor: () => calls.push('colour'), clear: () => calls.push('clear'), render: (s: unknown, c: unknown) => calls.push(s === group && c === camera ? 'render the group' : 'render another') };
    const ctx = { frame: { renderer }, camera, sceneTarget: { texture: null, depthTexture: null }, sample: { dither: 0 }, time: 0, width: 1, height: 1, diagnostic: null, lightGroup: null, accumulate: () => calls.push('accumulate') } as unknown as SampleContext;
    hook.drawSample(ctx, { group, camera, picture: eyesAt(middle(insideArea)) });
    expect(calls).toEqual(['target', 'colour', 'clear', 'render the group', 'accumulate']);
    expect(standIn.visible).toBe(true);
    expect(group.parent).toBeNull();
  });

  it('dresses a built model by the name of its material, with its vertex colour as the masks, and fails on a name the look file lacks', () => {
    const hook = makeLook(facts);
    const name = surfaceNames(look)[0];
    const own = new THREE.MeshStandardMaterial({ name });
    const masked = new THREE.BoxGeometry(1, 1, 1);
    masked.setAttribute('color', new THREE.BufferAttribute(new Float32Array(masked.getAttribute('position').count * 4), 4));
    const withMasks = new THREE.Mesh(masked, own);
    const without = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), own);
    const model = new THREE.Group().add(withMasks, without);
    hook.dressModel(null, model);
    for (const mesh of [withMasks, without]) {
      const m = mesh.material as THREE.MeshStandardMaterial;
      expect(m).not.toBe(own);
      expect(m.name).toBe(name);
      expect(mesh.castShadow && mesh.receiveShadow).toBe(true);
    }
    // The masks are the geometry's, whatever the file's material says of its vertex colour.
    expect(own.vertexColors).toBe(false);
    expect((withMasks.material as THREE.Material).vertexColors).toBe(true);
    expect((without.material as THREE.Material).vertexColors).toBe(false);
    const stranger = new THREE.Group().add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ name: 'a surface the look file lacks' })));
    expect(() => hook.dressModel(null, stranger)).toThrow(/a surface the look file lacks/);
  });
});

describe('the tone of a built shape', () => {
  const pass = { uLookWaterY: { value: 0 }, uLookSee: { value: 1 }, uLookOn: { value: 1 }, uLookPlain: { value: 0 } };
  const compiled = (m: THREE.MeshStandardMaterial) => {
    const shader = { uniforms: {}, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
    m.onBeforeCompile(shader as never, null as never);
    return shader;
  };

  it('is read by the page where a mesh has the attribute: the surface\'s own colour is multiplied by it before lichen, moss and wet, and a mesh without it is drawn as before, letter for letter', () => {
    const hook = makeLook(facts);
    const name = surfaceNames(look)[0];
    const own = new THREE.MeshStandardMaterial({ name });
    const toned = new THREE.BoxGeometry(1, 1, 1);
    toned.setAttribute(TONE_ATTRIBUTE, new THREE.BufferAttribute(new Float32Array(toned.getAttribute('position').count).fill(0.5), 1));
    const withTone = new THREE.Mesh(toned, own);
    const without = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), own);
    hook.dressModel(null, new THREE.Group().add(withTone, without));
    const a = withTone.material as THREE.MeshStandardMaterial;
    const b = without.material as THREE.MeshStandardMaterial;
    // Two materials, two programs: the one with the tone never stands in for the one without.
    expect(a).not.toBe(b);
    expect(a.customProgramCacheKey()).not.toBe(b.customProgramCacheKey());
    const [sa, sb] = [compiled(a), compiled(b)];
    // The mesh with the attribute: the file's number reaches the pixel and multiplies the surface's own colour.
    expect(sa.vertexShader).toContain(`attribute float ${TONE_ATTRIBUTE};`);
    expect(sa.vertexShader).toContain(`vLookTone = ${TONE_ATTRIBUTE};`);
    expect(sa.fragmentShader).toContain('#define LOOK_TONE');
    expect(sa.fragmentShader.match(/sfAlbedo \*= vLookTone;/g)).toHaveLength(1);
    // Before the lichen, the moss and the wet, and after the maker's sheet.
    const at = (text: string) => sa.fragmentShader.indexOf(text);
    expect(at('sfAlbedo *= vLookTone;')).toBeGreaterThan(at('sfAlbedo = texture2D(map, vMapUv).rgb * uSfSheet.rgb;'));
    expect(at('sfAlbedo *= vLookTone;')).toBeLessThan(at('float sfLichen ='));
    expect(at('sfAlbedo *= vLookTone;')).toBeLessThan(at('float sfMoss ='));
    // The mesh without it: no define, no attribute, and the same text as a surface made with no word of a tone.
    expect(sb.fragmentShader).not.toContain('#define LOOK_TONE');
    expect(sb.vertexShader).not.toContain(TONE_ATTRIBUTE);
    const plain = compiled(surfaceMaterial(name, look, { seed: config.seed, waterY: 0, pass, soft, rooms, thrown: thrownUniforms(), glow: glowUniforms() }, 'up', own));
    expect(sb.fragmentShader).toBe(plain.fragmentShader);
    expect(sb.vertexShader).toBe(plain.vertexShader);
    // Take the define away and the two fragment texts are one: the tone is that one line and nothing else.
    expect(sa.fragmentShader.replace('#define LOOK_TONE\n', '')).toBe(sb.fragmentShader);
  });

  it('reads the maker\'s thinness where a mesh of a surface that lets the carried light through has it: the light comes through by it, and a mesh without it, or of another surface, is drawn as before, letter for letter', () => {
    const hook = makeLook(facts);
    const lets = Object.keys(look.surfaces.lanternThroughByName);
    expect(lets.length).toBeGreaterThan(0);
    const other = surfaceNames(look).find((s) => !lets.includes(s))!;
    const skin = new THREE.MeshStandardMaterial({ name: lets[0] });
    const plainOwn = new THREE.MeshStandardMaterial({ name: other });
    const thinBox = () => {
      const g = new THREE.BoxGeometry(1, 1, 1);
      g.setAttribute(THIN_ATTRIBUTE, new THREE.BufferAttribute(new Float32Array(g.getAttribute('position').count).fill(0.5), 1));
      return g;
    };
    const withThin = new THREE.Mesh(thinBox(), skin);
    const without = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), skin);
    const another = new THREE.Mesh(thinBox(), plainOwn);
    hook.dressModel(null, new THREE.Group().add(withThin, without, another));
    const a = withThin.material as THREE.MeshStandardMaterial;
    const b = without.material as THREE.MeshStandardMaterial;
    const c = another.material as THREE.MeshStandardMaterial;
    expect(a).not.toBe(b);
    expect(a.customProgramCacheKey()).not.toBe(b.customProgramCacheKey());
    const [sa, sb, sc] = [compiled(a), compiled(b), compiled(c)];
    // The mesh with the value: the file's number reaches the pixel, and the light that comes through is multiplied by it, held from 0 to 1.
    expect(sa.vertexShader).toContain(`attribute float ${THIN_ATTRIBUTE};`);
    expect(sa.vertexShader).toContain(`vLookThin = ${THIN_ATTRIBUTE};`);
    expect(sa.fragmentShader).toContain('#define LOOK_THIN');
    expect(lampThroughLines.split('#ifdef LOOK_THIN\n    sfThin = clamp(vLookThin, 0.0, 1.0);\n  #endif')).toHaveLength(2);
    expect(lampThroughLines.split('reflectedLight.directDiffuse += sfThin * uSfLampThrough * max(')).toHaveLength(2);
    // Without the value the share stands whole at every point.
    expect(lampThroughLines).toContain('float sfThin = 1.0;');
    expect(lampThroughLines.indexOf('float sfThin = 1.0;')).toBeLessThan(lampThroughLines.indexOf('#ifdef LOOK_THIN'));
    // The mesh without it: no define, no attribute, the text of a surface made with no word of it.
    expect(sb.fragmentShader).not.toContain('#define LOOK_THIN');
    expect(sb.vertexShader).not.toContain(THIN_ATTRIBUTE);
    expect(sa.fragmentShader.replace('#define LOOK_THIN\n', '')).toBe(sb.fragmentShader);
    // A surface with no row takes nothing of it, though its mesh has the value.
    expect(sc.fragmentShader).not.toContain('#define LOOK_THIN');
    expect(sc.vertexShader).not.toContain(THIN_ATTRIBUTE);
    expect(c.customProgramCacheKey()).not.toContain('thin');
    // The name on the page is the file's `_THIN` in small letters, as the reader of the file hands it on.
    expect(THIN_ATTRIBUTE).toBe('_THIN'.toLowerCase());
  });

  it('reads the maker\'s coat where a mesh of a surface with a row of the coats\' table has it, and a mesh without it, or of another surface, is drawn as before, letter for letter', () => {
    const hook = makeLook(facts);
    const coated = Object.keys(look.surfaces.coatByName);
    expect(coated.length).toBeGreaterThan(0);
    const other = surfaceNames(look).find((s) => !coated.includes(s))!;
    const hair = new THREE.MeshStandardMaterial({ name: coated[0] });
    const plainOwn = new THREE.MeshStandardMaterial({ name: other });
    const coatBox = () => {
      const g = new THREE.BoxGeometry(1, 1, 1);
      g.setAttribute(COAT_ATTRIBUTE, new THREE.BufferAttribute(new Float32Array(g.getAttribute('position').count).fill(0.8), 1));
      return g;
    };
    const withCoat = new THREE.Mesh(coatBox(), hair);
    const without = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), hair);
    const another = new THREE.Mesh(coatBox(), plainOwn);
    hook.dressModel(null, new THREE.Group().add(withCoat, without, another));
    const a = withCoat.material as THREE.MeshStandardMaterial;
    const b = without.material as THREE.MeshStandardMaterial;
    const c = another.material as THREE.MeshStandardMaterial;
    expect(a).not.toBe(b);
    expect(a.customProgramCacheKey()).not.toBe(b.customProgramCacheKey());
    expect(a.customProgramCacheKey()).toContain('-coat');
    const [sa, sb, sc] = [compiled(a), compiled(b), compiled(c)];
    // The mesh with the value: the file's number reaches the pixel under its own name.
    expect(sa.vertexShader).toContain(`attribute float ${COAT_ATTRIBUTE};`);
    expect(sa.vertexShader).toContain(`vLookCoat = ${COAT_ATTRIBUTE};`);
    expect(sa.fragmentShader).toContain('#define LOOK_COAT');
    // The mesh without it: no define, no attribute, and but for the define the same text.
    expect(sb.fragmentShader).not.toContain('#define LOOK_COAT');
    expect(sb.vertexShader).not.toContain(COAT_ATTRIBUTE);
    expect(sa.fragmentShader.replace('#define LOOK_COAT\n', '')).toBe(sb.fragmentShader);
    // A surface with no row takes nothing of it, though its mesh has the value.
    expect(sc.fragmentShader).not.toContain('#define LOOK_COAT');
    expect(sc.vertexShader).not.toContain(COAT_ATTRIBUTE);
    expect(c.customProgramCacheKey()).not.toContain('coat');
  });

  it('is the number itself onto the colour: 1 leaves it, a half halves it, more than 1 makes it paler, nothing is clamped', () => {
    const colour: [number, number, number] = [0.2, 0.4, 0.1];
    expect(toneOf(colour, 1)).toEqual(colour);
    expect(toneOf(colour, 0.5)).toEqual([0.1, 0.2, 0.05]);
    expect(toneOf(colour, 3)[1]).toBeCloseTo(1.2, 12);
    // The name on the page is the file's `_TONE` in small letters, as the reader of the file hands it on.
    expect(TONE_ATTRIBUTE).toBe('_TONE'.toLowerCase());
  });

  it('lays the grain along the maker\'s own direction where a mesh has it, turned with the model as it is placed, and a mesh without it keeps its tangents, letter for letter', () => {
    const hook = makeLook(facts);
    const name = surfaceNames(look)[0];
    const own = new THREE.MeshStandardMaterial({ name });
    const box = () => {
      const shape = new THREE.BoxGeometry(1, 1, 1);
      shape.setAttribute('tangent', new THREE.BufferAttribute(new Float32Array(shape.getAttribute('position').count * 4).fill(1), 4));
      return shape;
    };
    const directed = box();
    directed.setAttribute(ALONG_ATTRIBUTE, new THREE.BufferAttribute(new Float32Array(directed.getAttribute('position').count * 3).fill(1), 3));
    const withAlong = new THREE.Mesh(directed, own);
    const without = new THREE.Mesh(box(), own);
    hook.dressModel(null, new THREE.Group().add(withAlong, without));
    const a = withAlong.material as THREE.MeshStandardMaterial;
    const b = without.material as THREE.MeshStandardMaterial;
    expect(a).not.toBe(b);
    expect(a.customProgramCacheKey()).not.toBe(b.customProgramCacheKey());
    const [sa, sb] = [compiled(a), compiled(b)];
    // The file's own direction reaches the pixel, in the world's space; the tangents of the unwrap are not asked for the grain.
    expect(sa.vertexShader).toContain(`attribute vec3 ${ALONG_ATTRIBUTE};`);
    expect(sa.vertexShader.match(new RegExp(`vLookGrain = normalize\\(mat3\\(modelMatrix\\) \\* ${ALONG_ATTRIBUTE}\\);`, 'g'))).toHaveLength(1);
    expect(sa.vertexShader.match(/vLookGrain = /g)).toHaveLength(1);
    expect(sa.vertexShader).not.toContain('tangent.xyz');
    // The pixel's side is the same text: only where the grain comes from differs.
    expect(sa.fragmentShader).toBe(sb.fragmentShader);
    // The mesh without it: its tangents, as before.
    expect(sb.vertexShader).not.toContain(ALONG_ATTRIBUTE);
    expect(sb.vertexShader).toBe(compiled(surfaceMaterial(name, look, { seed: config.seed, waterY: 0, pass, soft }, 'tangent', own)).vertexShader);
    // The order: the maker's direction, then the tangents, then up; and the name is the file's `_ALONG` in small letters.
    expect(grainFrom((n) => n === ALONG_ATTRIBUTE || n === 'tangent')).toBe('along');
    expect(grainFrom((n) => n === 'tangent')).toBe('tangent');
    expect(grainFrom(() => false)).toBe('up');
    expect(ALONG_ATTRIBUTE).toBe('_ALONG'.toLowerCase());
  });

  // The torrents beside S13 (the lead's note n3043: "the water's row stays yours"; the far builder's take 10 of
  // 7:38 PM MT, Dec 5, 2026: every point of the water carries `_FLOW`, metres across the fall and down it).
  it('lays the grain of running water by the maker\'s own flow coordinates of each point, before any direction: long down the fall and narrow across it on a face turned any way', () => {
    const hook = makeLook(facts);
    const name = surfaceNames(look)[0];
    const own = new THREE.MeshStandardMaterial({ name });
    const box = (flow: boolean) => {
      const shape = new THREE.BoxGeometry(1, 1, 1);
      const count = shape.getAttribute('position').count;
      shape.setAttribute('tangent', new THREE.BufferAttribute(new Float32Array(count * 4).fill(1), 4));
      shape.setAttribute(ALONG_ATTRIBUTE, new THREE.BufferAttribute(new Float32Array(count * 3).fill(1), 3));
      if (flow) shape.setAttribute(FLOW_ATTRIBUTE, new THREE.BufferAttribute(new Float32Array(count * 2).fill(1), 2));
      return shape;
    };
    const withFlow = new THREE.Mesh(box(true), own);
    const without = new THREE.Mesh(box(false), own);
    hook.dressModel(null, new THREE.Group().add(withFlow, without));
    const a = withFlow.material as THREE.MeshStandardMaterial;
    const b = without.material as THREE.MeshStandardMaterial;
    expect(a).not.toBe(b);
    expect(a.customProgramCacheKey()).not.toBe(b.customProgramCacheKey());
    const [sa, sb] = [compiled(a), compiled(b)];
    // The two numbers of the point reach the pixel as they are: no matrix turns them, they are no direction.
    expect(sa.vertexShader).toContain(`attribute vec2 ${FLOW_ATTRIBUTE};`);
    expect(sa.vertexShader.match(new RegExp(`vLookFlow = ${FLOW_ATTRIBUTE};`, 'g'))).toHaveLength(1);
    expect(sa.vertexShader.match(/varying vec2 vLookFlow;/g)).toHaveLength(1);
    expect(sa.vertexShader).not.toContain(`attribute vec3 ${ALONG_ATTRIBUTE};`);
    expect(sa.vertexShader).not.toContain('tangent.xyz');
    // The mesh without them: the maker's direction, as before, and no word of the flow on either side.
    expect(sb.vertexShader).not.toContain('vLookFlow');
    expect(sb.vertexShader).not.toContain(FLOW_ATTRIBUTE);
    expect(sb.fragmentShader).not.toContain('#define LOOK_FLOW');
    expect(sb.vertexShader).toBe(compiled(surfaceMaterial(name, look, { seed: config.seed, waterY: 0, pass, soft }, 'along', own)).vertexShader);
    // The pixel's side differs by the one switch alone; under it the grain's place is the flow's, written once,
    // after the world's line and before the grain is first read.
    expect(sa.fragmentShader.split('#define LOOK_FLOW\n').length).toBe(2);
    expect(sa.fragmentShader.replace('#define LOOK_FLOW\n', '')).toBe(sb.fragmentShader);
    const flowLine = 'sfGp = vec3(sfP.x / uSfGrain.y, vLookFlow.y / uSfGrain.x, sfP.z / uSfGrain.y);';
    expect(sa.fragmentShader.split(flowLine).length).toBe(2);
    const at = (text: string) => sa.fragmentShader.indexOf(text);
    expect(at('vec3 sfGp = ')).toBeGreaterThan(0);
    expect(at('#ifdef LOOK_FLOW\n    //')).toBeGreaterThan(at('vec3 sfGp = '));
    expect(at(flowLine)).toBeGreaterThan(at('#ifdef LOOK_FLOW\n    //'));
    expect(at('sfFbm(sfGp)')).toBeGreaterThan(at(flowLine));
    // The height of the place is not in it (the way down is the flow's alone), nor a direction, nor the flow's first number.
    expect(flowLine).not.toMatch(/sfP\.y|vLookWorld|sfG\b|vLookFlow\.x/);
    expect(flowLine.match(/sfP\.[xz] \/ uSfGrain\.y/g)).toHaveLength(2);
    // The order: the flow's coordinates, then the maker's direction, then the tangents, then up; the name is the
    // file's `_FLOW` in small letters.
    expect(grainFrom((n) => n === FLOW_ATTRIBUTE || n === ALONG_ATTRIBUTE || n === 'tangent')).toBe('flow');
    expect(grainFrom((n) => n === ALONG_ATTRIBUTE || n === 'tangent')).toBe('along');
    expect(FLOW_ATTRIBUTE).toBe('_FLOW'.toLowerCase());
    // The same line in numbers: the place on the ground plan over the grain's width, the flow's way down over its length.
    const grainM: [number, number] = [3, 0.25];
    expect(flowGrainPlace([0.5, 9, -2], [4, 1.5], grainM)).toEqual([0.5 / 0.25, 1.5 / 3, -2 / 0.25]);
    // One metre down the fall moves the grain's place by far less than one metre to either side on the ground plan, and
    // the height alone and the flow's first number alone move it not at all: streaks down the fall on every face.
    const here = flowGrainPlace([0, 0, 0], [0, 0], grainM);
    const down = flowGrainPlace([0, -1, 0], [0, 1], grainM);
    const besideX = flowGrainPlace([1, 0, 0], [0, 0], grainM);
    const besideZ = flowGrainPlace([0, 0, 1], [1, 0], grainM);
    const moved = (p: number[]) => Math.hypot(p[0] - here[0], p[1] - here[1], p[2] - here[2]);
    expect(flowGrainPlace([0, -1, 0], [0, 0], grainM)).toEqual(here);
    expect(flowGrainPlace([0, 0, 0], [1, 0], grainM)).toEqual(here);
    expect(moved(besideX)).toBeGreaterThan(moved(down) * 8);
    expect(moved(besideZ)).toBeGreaterThan(moved(down) * 8);
  });

  it('tears the foam of running water along the flow: on a mesh with the flow and the maker\'s tint the water\'s own colour shows again in the furrows between the streaks, by the share the furrows have in the grain; with one of the two alone nothing of it is switched on', () => {
    const hook = makeLook(facts);
    const name = surfaceNames(look)[0];
    const own = new THREE.MeshStandardMaterial({ name });
    const box = (...names: [string, number][]) => {
      const shape = new THREE.BoxGeometry(1, 1, 1);
      const count = shape.getAttribute('position').count;
      for (const [n, size] of names) shape.setAttribute(n, new THREE.BufferAttribute(new Float32Array(count * size).fill(1), size));
      return shape;
    };
    const both = new THREE.Mesh(box([FLOW_ATTRIBUTE, 2], [TINT_ATTRIBUTE, 1]), own);
    const flow = new THREE.Mesh(box([FLOW_ATTRIBUTE, 2]), own);
    const tint = new THREE.Mesh(box([TINT_ATTRIBUTE, 1]), own);
    hook.dressModel(null, new THREE.Group().add(both, flow, tint));
    const [sb, sf, st] = [both, flow, tint].map((m) => compiled(m.material as THREE.MeshStandardMaterial));
    const has = (text: string, word: string) => text.includes(`#define ${word}\n`);
    expect([has(sb.fragmentShader, 'LOOK_FLOW'), has(sb.fragmentShader, 'LOOK_TINT')]).toEqual([true, true]);
    expect([has(sf.fragmentShader, 'LOOK_FLOW'), has(sf.fragmentShader, 'LOOK_TINT')]).toEqual([true, false]);
    expect([has(st.fragmentShader, 'LOOK_FLOW'), has(st.fragmentShader, 'LOOK_TINT')]).toEqual([false, true]);
    // The colour before the tint is kept, and mixed back after it, each once and only where both switches are set.
    const text = sb.fragmentShader;
    const keep = 'vec3 sfBare = sfAlbedo;';
    const tintLine = 'sfAlbedo *= mix(vec3(1.0), uSfSecondTint, clamp(vLookTint, 0.0, 1.0));';
    const tear = 'sfAlbedo = mix(sfAlbedo, sfBare, clamp(vLookTint, 0.0, 1.0) * (1.0 - sfFurrow) * uSfGrain.z);';
    expect(text.split(keep).length).toBe(2);
    expect(text.split(tear).length).toBe(2);
    expect(text).toMatch(/#if defined\(LOOK_FLOW\) && defined\(LOOK_TINT\)\s*vec3 sfBare = sfAlbedo;\s*#endif/);
    expect(text).toMatch(/#if defined\(LOOK_FLOW\) && defined\(LOOK_TINT\)\s*(\/\/[^\n]*\n\s*)+sfAlbedo = mix\(sfAlbedo, sfBare, [^\n]*\n\s*#endif/);
    expect(text.indexOf(keep)).toBeGreaterThan(text.indexOf('float sfFurrow = '));
    expect(text.indexOf(tintLine)).toBeGreaterThan(text.indexOf(keep));
    expect(text.indexOf(tear)).toBeGreaterThan(text.indexOf(tintLine));
    // Before lichen, moss and wet are laid on, as the tint itself.
    expect(text.indexOf(tear)).toBeLessThan(text.indexOf('float sfRough = uSfMore.w;'));
    // The same line in numbers: whole in a furrow's line where the maker marks foam, none on a crest, none without foam.
    expect(tornTintShare(1, 0, 0.6)).toBeCloseTo(0.6, 12);
    expect(tornTintShare(1, 1, 0.6)).toBe(0);
    expect(tornTintShare(0, 0, 1)).toBe(0);
    expect(tornTintShare(0.5, 0.25, 0.8)).toBeCloseTo(0.3, 12);
    expect(tornTintShare(2, 0, 1)).toBe(1);
    expect(tornTintShare(-1, 0, 1)).toBe(0);
    expect(tornTintShare(1, 0, 0)).toBe(0);
  });
});

describe('the masks of a surface', () => {
  const pass = { uLookWaterY: { value: 0 }, uLookSee: { value: 1 }, uLookOn: { value: 1 }, uLookPlain: { value: 0 } };
  const material = surfaceMaterial(surfaceNames(look)[0], look, { seed: config.seed, waterY: 0, pass, soft }, 'up');
  const shader = { uniforms: {} as Record<string, { value: THREE.Vector4 }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
  material.onBeforeCompile(shader as never, null as never);

  it('weigh the moss by the look file\'s number and darken a closed skin by its share', () => {
    const first = look.surfaces.byName[surfaceNames(look)[0]];
    expect(shader.uniforms.uSfPatch.value.y).toBe(look.surfaces.mossMask01 * first.mossMaskTimes);
    // A surface that asks for more of the mask gets that many times the look's one weight, and no other surface does.
    const more = surfaceNames(look).find((name) => look.surfaces.byName[name].mossMaskTimes !== first.mossMaskTimes);
    expect(more).toBeDefined();
    const other = { uniforms: {} as Record<string, { value: THREE.Vector4 }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
    surfaceMaterial(more as string, look, { seed: config.seed, waterY: 0, pass, soft }, 'up').onBeforeCompile(other as never, null as never);
    expect(other.uniforms.uSfPatch.value.y).toBe(look.surfaces.mossMask01 * look.surfaces.byName[more as string].mossMaskTimes);
    expect(other.uniforms.uSfPatch.value.y).not.toBe(shader.uniforms.uSfPatch.value.y);
    expect(shader.uniforms.uSfWet.value.w).toBe(look.surfaces.hollowDarken01);
    // Red adds to the field the moss grows from, by that number.
    expect(shader.fragmentShader).toMatch(/sfField = [^;]*uSfPatch\.y \* sfMask\.r/);
  });

  it('read blue as how open the skin is: a mesh without masks is open, and blue 1 leaves the colour as it is', () => {
    expect(shader.fragmentShader).toMatch(/#ifdef USE_COLOR\s+vec3 sfMask = vColor\.rgb;\s+#else\s+vec3 sfMask = vec3\(0\.0, 0\.0, 1\.0\);/);
    expect(shader.fragmentShader).toMatch(/mix\(uSfWet\.w, 1\.0, sfMask\.b\)/);
  });

  it('let the grain and its relief go where a pixel is wider than the grain', () => {
    expect(shader.fragmentShader).toMatch(/float sfWide = length\(fwidth\(vLookWorld\)\);/);
    expect(shader.fragmentShader).toMatch(/sfFar = smoothstep\([^;]*sfWide \/ uSfGrain\.y\)/);
    expect(shader.fragmentShader).toMatch(/sfHm = [^;]*\(1\.0 - smoothstep\([^;]*sfWide \/ uSfGrain\.y\)\)/);
  });

  it('slide the grain along a plank by the plank alone: a surface without planks is slid by none', () => {
    // Where the direction of the grain turns over a shape (a head's unwrap, a trunk's round), a slide along it would swirl the grain.
    expect(shader.fragmentShader).toMatch(/float sfSlide = 0\.0;/);
    expect(shader.fragmentShader).toMatch(/if \(uSfMore\.x > 0\.0[^{]*\{[^}]*sfSlide = sfPlank \* [0-9.]+;[^}]*\}/);
    expect(shader.fragmentShader).toMatch(/sfGp = [^;]*sfG \* \(sfAlong \/ uSfGrain\.x \+ sfSlide\);/);
    expect(shader.fragmentShader).not.toMatch(/sfGp = [^;]*sfPlank/);
  });

  it('keep the pale tone of the lichen far off, by the share of the look file, where a pixel is wider than a speck', () => {
    expect((shader.uniforms.uSfLichen.value as THREE.Vector4).w).toBe(look.surfaces.lichenFarShare01);
    expect(look.surfaces.lichenFarShare01).toBeGreaterThan(0);
    expect(shader.fragmentShader).toMatch(/sfLichen = mix\(smoothstep\([^;]*, uSfLichen\.w[^;]*, smoothstep\([^;]*sfWide \/ uSfPatch\.z\)\) \* uSfMore\.z;/);
  });

  it('gather the lichen into blotches by a second, wider field of the look file, near and far alike', () => {
    const cluster = shader.uniforms.uSfCluster.value as unknown as THREE.Vector2;
    expect([cluster.x, cluster.y]).toEqual([look.surfaces.lichenClusterM, look.surfaces.lichenCluster01]);
    // Wider than a speck, or it would gather nothing.
    expect(look.surfaces.lichenClusterM).toBeGreaterThan(look.surfaces.lichenM);
    expect(shader.fragmentShader).toMatch(/float sfGather = uSfCluster\.y \* \(2\.0 \* sfFbm\(sfP \/ uSfCluster\.x \+ [0-9.]+\) - [0-9.]+\);/);
    // The specks' own field is moved by it, and the pale tone far off goes with the same field.
    expect(shader.fragmentShader).toMatch(/sfLichen = mix\(smoothstep\([0-9.]+, [0-9.]+, sfFbm\(sfP \/ uSfPatch\.z \+ [0-9.]+\) \+ sfGather\), uSfLichen\.w \* clamp\([^;]*sfGather[^;]*\), smoothstep/);
  });

  it('give a surface its own share of the wet\'s gloss, by the look file\'s number: a pitted stone stays matte under a run of water', () => {
    const made = (name: string | null) => {
      const s = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
      surfaceMaterial(name, look, { seed: config.seed, waterY: 0, pass, soft }, 'up').onBeforeCompile(s as never, null as never);
      return s;
    };
    const names = surfaceNames(look);
    for (const name of names) {
      const n = look.surfaces.byName[name];
      expect(made(name).uniforms.uSfWetOwn.value).toBe(n.wetGloss01);
      expect(n.wetGloss01).toBeGreaterThanOrEqual(0);
      expect(n.wetGloss01).toBeLessThanOrEqual(1);
    }
    // At least one surface takes less of the gloss than the others, or the number would guard nothing.
    expect(names.some((name) => look.surfaces.byName[name].wetGloss01 < 1)).toBe(true);
    // A grey stand-in has no surface: the whole of the gloss, as everywhere.
    expect(made(null).uniforms.uSfWetOwn.value).toBe(1);
    // The shader's line: the wet takes the roughness to the look's wet roughness by the wet, less the moss, times the surface's own share.
    expect(made(names[0]).fragmentShader).toMatch(/sfRough = mix\(sfRough, uSfWet\.z, sfWet \* \(1\.0 - sfMoss\) \* uSfWetOwn\);/);
    // The same line in numbers: dry keeps its own; wet with the whole share is the wet roughness; no share keeps its own; moss takes none.
    const w = look.surfaces.wetRoughness01;
    const own = 0.9;
    expect(wetRoughness(own, w, 0, 0, 1)).toBe(own);
    expect(wetRoughness(own, w, 1, 0, 1)).toBeCloseTo(w, 12);
    expect(wetRoughness(own, w, 1, 0, 0)).toBe(own);
    expect(wetRoughness(own, w, 1, 1, 1)).toBe(own);
    expect(wetRoughness(own, w, 1, 0, 0.5)).toBeCloseTo((own + w) / 2, 12);
    expect(wetRoughness(own, w, 0.5, 0.5, 1)).toBeCloseTo(own + (w - own) * 0.25, 12);
  });

  it('give a surface its own size of fleck and its own more of lichen, and more of it on a face that looks up, by the look file\'s numbers', () => {
    const made = (name: string | null) => {
      const s = { uniforms: {} as Record<string, { value: THREE.Vector4 }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
      surfaceMaterial(name, look, { seed: config.seed, waterY: 0, pass, soft }, 'up').onBeforeCompile(s as never, null as never);
      return s;
    };
    const names = surfaceNames(look);
    for (const name of names) {
      const n = look.surfaces.byName[name];
      const s = made(name);
      expect(s.uniforms.uSfPatch.value.z).toBe(look.surfaces.lichenM * n.lichenSizeTimes);
      const own = s.uniforms.uSfLichenOwn.value as unknown as THREE.Vector2;
      expect([own.x, own.y]).toEqual([n.lichenMore, look.surfaces.lichenUp]);
      expect(n.lichenSizeTimes).toBeGreaterThan(0);
    }
    // At least one surface has flecks of its own size and one its own more, or the two numbers would guard nothing.
    expect(names.some((name) => look.surfaces.byName[name].lichenSizeTimes !== 1)).toBe(true);
    expect(names.some((name) => look.surfaces.byName[name].lichenMore !== 0)).toBe(true);
    expect(look.surfaces.lichenUp).toBeGreaterThan(0);
    // A grey stand-in has no surface: the look's one size, and nothing more of its own.
    const grey = made(null);
    expect(grey.uniforms.uSfPatch.value.z).toBe(look.surfaces.lichenM);
    expect((grey.uniforms.uSfLichenOwn.value as unknown as THREE.Vector2).x).toBe(0);
    // The line stands once, after the gathering field and before the flecks are cut from it.
    const body = shader.fragmentShader;
    const line = 'sfGather += uSfLichenOwn.x + uSfLichenOwn.y * max(sfN.y, 0.0);';
    expect(body.split(line)).toHaveLength(2);
    expect(body.indexOf(line)).toBeGreaterThan(body.indexOf('float sfGather ='));
    expect(body.indexOf(line)).toBeLessThan(body.indexOf('float sfLichen ='));
    // The same line by numbers: a flat top takes the whole of the look's more, a wall none, a face that looks down none.
    expect(lichenLift(0.1, 0.2, 1)).toBeCloseTo(0.3, 12);
    expect(lichenLift(0.1, 0.2, 0)).toBeCloseTo(0.1, 12);
    expect(lichenLift(0.1, 0.2, -1)).toBeCloseTo(0.1, 12);
    expect(lichenLift(0, 0.2, 0.5)).toBeCloseTo(0.1, 12);
  });

  it('multiply a colour sheet of the maker by the tint the look file gives the surface, and by nothing else', () => {
    const name = surfaceNames(look).find((n) => look.surfaces.byName[n].sheetTint.some((t) => t !== 1))!;
    const tinted = surfaceMaterial(name, look, { seed: config.seed, waterY: 0, pass, soft }, 'up');
    const got = { uniforms: {} as Record<string, { value: THREE.Vector3 }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
    tinted.onBeforeCompile(got as never, null as never);
    expect(got.uniforms.uSfSheet.value.toArray().slice(0, 3)).toEqual([...look.surfaces.byName[name].sheetTint]);
    expect(got.fragmentShader).toMatch(/sfAlbedo = texture2D\(map, vMapUv\)\.rgb \* uSfSheet\.rgb;/);
  });

  it('lay the grain of a carried or bent shape in the shape\'s own space at rest, and of a standing shape in the world', () => {
    const compiled = (m: THREE.MeshStandardMaterial) => {
      const got = { uniforms: {}, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
      m.onBeforeCompile(got as never, null as never);
      return got;
    };
    // The carried light's least distance compiles no program of its own: it rides on the light (./surfaces.ts, leastDecayOf).
    const facts = { seed: config.seed, waterY: 0, pass };
    const carried = surfaceNames(look).filter((n) => look.surfaces.byName[n].carried01 > 0);
    const standing = surfaceNames(look).filter((n) => look.surfaces.byName[n].carried01 === 0);
    expect(carried.length).toBeGreaterThan(0);
    expect(standing.length).toBeGreaterThan(0);
    for (const n of carried) {
      const m = surfaceMaterial(n, look, facts, 'tangent');
      const got = compiled(m);
      expect(got.vertexShader, n).toMatch(/vLookOwn = position \* vec3\(length\(modelMatrix\[0\]\.xyz\), length\(modelMatrix\[1\]\.xyz\), length\(modelMatrix\[2\]\.xyz\)\);/);
      expect(got.vertexShader, n).toMatch(/vLookGrain = normalize\(tangent\.xyz\);/);
      expect(got.fragmentShader, n).toMatch(/#define LOOK_OWN_SPACE/);
      expect(m.customProgramCacheKey()).toBe(`look-surface-tangent-own`);
    }
    // A standing shape: by the world. The same surface on a mesh that a skeleton bends: by the shape.
    const still = surfaceMaterial(standing[0], look, facts, 'tangent');
    const stillGot = compiled(still);
    expect(stillGot.vertexShader).not.toMatch(/vLookOwn/);
    expect(stillGot.vertexShader).toMatch(/vLookGrain = normalize\(mat3\(modelMatrix\) \* tangent\.xyz\);/);
    expect(stillGot.fragmentShader).not.toMatch(/#define LOOK_OWN_SPACE/);
    expect(still.customProgramCacheKey()).toBe(`look-surface-tangent`);
    const bent = surfaceMaterial(standing[0], look, facts, 'tangent', null, true);
    expect(compiled(bent).fragmentShader).toMatch(/#define LOOK_OWN_SPACE/);
    expect(bent.customProgramCacheKey()).toBe(`look-surface-tangent-own`);
    // The grain alone goes with the shape: the water line is still found by the place in the world, before the swap.
    const body = stillGot.fragmentShader;
    expect(body).toMatch(/#ifdef LOOK_OWN_SPACE\s*(\/\/[^\n]*\n\s*)*sfP = vLookOwn;\s*#endif/);
    expect(body.indexOf('float sfOverWater = sfP.y - uLookWaterY;')).toBeGreaterThan(0);
    expect(body.indexOf('float sfOverWater = sfP.y - uLookWaterY;')).toBeLessThan(body.indexOf('sfP = vLookOwn;'));
  });

  it('let the light of the far face through a thin surface by the share of the look file, the sun only where no shadow lies, and through nothing thick', () => {
    const thin = surfaceNames(look).filter((n) => look.surfaces.byName[n].through01 > 0);
    expect(thin.length).toBeGreaterThan(0);
    for (const n of surfaceNames(look)) {
      const t = look.surfaces.byName[n].through01;
      expect(t).toBeGreaterThanOrEqual(0);
      expect(t).toBeLessThan(1);
      const m = surfaceMaterial(n, look, { seed: config.seed, waterY: 0, pass, soft }, 'up');
      const got = { uniforms: {} as Record<string, { value: THREE.Vector4 }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
      m.onBeforeCompile(got as never, null as never);
      expect(got.uniforms.uSfSheet.value.w).toBe(t);
    }
    // After the lights of the face itself; nothing where the share is 0; the sun's part under the sun's own shadow.
    expect(shader.fragmentShader).toMatch(/#include <lights_fragment_end>\s*if \(uSfOn > 0\.5 && uLookPlain < 0\.5 && uSfSheet\.w > 0\.0\) \{/);
    expect(shader.fragmentShader).toMatch(/vec3 sfBack = -geometryNormal;/);
    expect(shader.fragmentShader).toMatch(/if \(receiveShadow\) sfLit \*= getShadow\(directionalShadowMap\[0\]/);
    expect(shader.fragmentShader).toMatch(/reflectedLight\.directDiffuse \+= uSfSheet\.w \* sfLit \* directionalLights\[0\]\.color \* BRDF_Lambert\(material\.diffuseColor\);/);
    expect(shader.fragmentShader).toMatch(/reflectedLight\.indirectDiffuse \+= uSfSheet\.w \* getIBLIrradiance\(sfBack\)/);
  });
});

describe('the tint and the field of a built shape', () => {
  const pass = { uLookWaterY: { value: 0 }, uLookSee: { value: 1 }, uLookOn: { value: 1 }, uLookPlain: { value: 0 } };
  const compiled = (m: THREE.MeshStandardMaterial) => {
    const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
    m.onBeforeCompile(shader as never, null as never);
    return shader;
  };
  const boxWith = (...attributes: string[]) => {
    const shape = new THREE.BoxGeometry(1, 1, 1);
    for (const attribute of attributes) shape.setAttribute(attribute, new THREE.BufferAttribute(new Float32Array(shape.getAttribute('position').count).fill(0.5), 1));
    return shape;
  };

  it('are read by the page where a mesh has the attributes: the tint multiplies the surface\'s own colour toward its second tint after the tone and before lichen, moss and wet; the field lays the second set of sheets; a mesh without them is drawn as before, letter for letter', () => {
    const hook = makeLook(facts);
    const name = surfaceNames(look)[0];
    const own = new THREE.MeshStandardMaterial({ name });
    const tinted = new THREE.Mesh(boxWith(TINT_ATTRIBUTE), own);
    const fielded = new THREE.Mesh(boxWith(FIELD_ATTRIBUTE), own);
    const both = new THREE.Mesh(boxWith(TINT_ATTRIBUTE, FIELD_ATTRIBUTE), own);
    const without = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), own);
    hook.dressModel(null, new THREE.Group().add(tinted, fielded, both, without));
    const [t, f, b, w] = [tinted, fielded, both, without].map((mesh) => mesh.material as THREE.MeshStandardMaterial);
    // Four materials, four programs: none stands in for another.
    expect(new Set([t, f, b, w]).size).toBe(4);
    expect(new Set([t, f, b, w].map((m) => m.customProgramCacheKey())).size).toBe(4);
    const [st, sf, sb, sw] = [t, f, b, w].map(compiled);
    // The tint: the file's number reaches the pixel, held between 0 and 1, and takes the colour toward the second tint.
    expect(st.vertexShader).toContain(`attribute float ${TINT_ATTRIBUTE};`);
    expect(st.vertexShader).toContain(`vLookTint = ${TINT_ATTRIBUTE};`);
    expect(st.fragmentShader).toContain('#define LOOK_TINT');
    expect(st.fragmentShader).not.toContain('#define LOOK_FIELD');
    expect(st.vertexShader).not.toContain(FIELD_ATTRIBUTE);
    const tintLine = 'sfAlbedo *= mix(vec3(1.0), uSfSecondTint, clamp(vLookTint, 0.0, 1.0));';
    expect(st.fragmentShader.split(tintLine)).toHaveLength(2);
    expect(st.fragmentShader).toMatch(/#ifdef LOOK_TINT\s*\/\/[^\n]*\n\s*sfAlbedo \*= mix\(vec3\(1\.0\), uSfSecondTint, clamp\(vLookTint, 0\.0, 1\.0\)\);\s*#endif/);
    const at = (text: string) => st.fragmentShader.indexOf(text);
    expect(at(tintLine)).toBeGreaterThan(at('sfAlbedo *= vLookTone;'));
    expect(at(tintLine)).toBeGreaterThan(at('sfAlbedo = texture2D(map, vMapUv).rgb * uSfSheet.rgb;'));
    expect(at(tintLine)).toBeLessThan(at('float sfLichen ='));
    expect(at(tintLine)).toBeLessThan(at('float sfMoss ='));
    // The field: the file's number reaches the pixel; each kind of the second set lies by its share and only where it is there.
    expect(sf.vertexShader).toContain(`attribute float ${FIELD_ATTRIBUTE};`);
    expect(sf.vertexShader).toContain(`vLookField = ${FIELD_ATTRIBUTE};`);
    expect(sf.fragmentShader).toContain('#define LOOK_FIELD');
    expect(sf.fragmentShader).not.toContain('#define LOOK_TINT');
    expect(sf.vertexShader).not.toContain(TINT_ATTRIBUTE);
    const body = sf.fragmentShader;
    expect(body.split('vec3 sfSecond = clamp(vLookField, 0.0, 1.0) * uSfSecondHas;')).toHaveLength(2);
    expect(body).toMatch(/#if defined\(LOOK_FIELD\) && defined\(USE_MAP\)\s*\/\/[^\n]*\n\s*sfAlbedo = mix\(sfAlbedo, texture2D\(uSfSecondMap, vMapUv\)\.rgb \* uSfSheet\.rgb, sfSecond\.x\);\s*#endif/);
    expect(body).toMatch(/#ifdef USE_NORMALMAP_TANGENTSPACE\s*vec3 sfSecondN = texture2D\(uSfSecondNormal, vNormalMapUv\)\.xyz \* 2\.0 - 1\.0;\s*sfSecondN\.xy \*= normalScale;\s*normal = normalize\(mix\(normal, normalize\(tbn \* sfSecondN\), sfSecond\.y\)\);\s*#endif/);
    expect(body).toMatch(/#if defined\(LOOK_FIELD\) && defined\(USE_BUMPMAP\)[^#]*float sfSecondH = texture2D\(uSfSecondHeight, vBumpMapUv\)\.r;\s*sfAlbedo = mix\(sfAlbedo, mix\(uSfDark, uSfColour, uSfFace \* sfSecondH \* sfSecondH\)[^;]*, sfSecond\.z\);\s*sfH = mix\(sfH, sfSecondH, sfSecond\.z\);\s*#endif/);
    // The second normal bends the normal before the surface reads it; the second colour lies after the first and before the tone.
    expect(body.indexOf('normal = normalize(mix(normal, normalize(tbn * sfSecondN), sfSecond.y));')).toBeLessThan(body.indexOf('vec3 sfN = inverseTransformDirection(normal, viewMatrix);'));
    expect(body.indexOf('texture2D(uSfSecondMap, vMapUv)')).toBeGreaterThan(body.indexOf('sfAlbedo = texture2D(map, vMapUv).rgb * uSfSheet.rgb;'));
    expect(body.indexOf('texture2D(uSfSecondMap, vMapUv)')).toBeLessThan(body.indexOf('sfAlbedo *= vLookTone;'));
    // Until a second set is laid none of it counts, and every holder holds a picture: nothing unbound is ever read.
    const has = sf.uniforms.uSfSecondHas.value as THREE.Vector3;
    expect([has.x, has.y, has.z]).toEqual([0, 0, 0]);
    for (const key of ['uSfSecondMap', 'uSfSecondNormal', 'uSfSecondHeight']) expect((sf.uniforms[key].value as THREE.Texture).isTexture, key).toBe(true);
    // A mesh without the field has no holder of a second set at all.
    expect(st.uniforms.uSfSecondMap).toBeUndefined();
    expect(sw.uniforms.uSfSecondHas).toBeUndefined();
    // Both at once.
    expect(sb.fragmentShader).toContain('#define LOOK_FIELD\n#define LOOK_TINT\n');
    // The mesh without them: no define, no attribute, and the same text as a surface made with no word of either.
    const plain = compiled(surfaceMaterial(name, look, { seed: config.seed, waterY: 0, pass, soft, rooms, thrown: thrownUniforms(), glow: glowUniforms() }, 'up', own));
    expect(sw.fragmentShader).toBe(plain.fragmentShader);
    expect(sw.vertexShader).toBe(plain.vertexShader);
    expect(sw.vertexShader).not.toContain(TINT_ATTRIBUTE);
    expect(sw.vertexShader).not.toContain(FIELD_ATTRIBUTE);
    // Take the defines away and the fragment texts are one: the tint and the field are those lines and nothing else.
    expect(st.fragmentShader.replace('#define LOOK_TINT\n', '')).toBe(sw.fragmentShader);
    expect(sf.fragmentShader.replace('#define LOOK_FIELD\n', '')).toBe(sw.fragmentShader);
    expect(sb.fragmentShader.replace('#define LOOK_FIELD\n#define LOOK_TINT\n', '')).toBe(sw.fragmentShader);
  });

  it('take the second tint of each surface from the look file, and the tint is laid by its share: 0 leaves the colour, 1 multiplies it by the second tint, and the number is held between 0 and 1', () => {
    const names = surfaceNames(look);
    for (const name of names) {
      const second = compiled(surfaceMaterial(name, look, { seed: config.seed, waterY: 0, pass, soft }, 'up')).uniforms.uSfSecondTint.value as THREE.Vector3;
      expect([second.x, second.y, second.z], name).toEqual([...look.surfaces.byName[name].secondTint]);
      for (const part of look.surfaces.byName[name].secondTint) expect(part, name).toBeGreaterThanOrEqual(0);
    }
    // At least one surface has a second tint that is a colour of its own, or the number would guard nothing.
    expect(names.some((name) => look.surfaces.byName[name].secondTint.some((part) => part !== 1))).toBe(true);
    // A grey stand-in has no surface and no second tint.
    const none = compiled(surfaceMaterial(null, look, { seed: config.seed, waterY: 0, pass, soft }, 'up')).uniforms.uSfSecondTint.value as THREE.Vector3;
    expect([none.x, none.y, none.z]).toEqual([1, 1, 1]);
    const colour: [number, number, number] = [0.2, 0.4, 0.1];
    const tan: [number, number, number] = [1, 0.5, 0.25];
    expect(tintOf(colour, tan, 0)).toEqual(colour);
    expect(tintOf(colour, tan, 1).map((x) => Number(x.toFixed(12)))).toEqual([0.2, 0.2, 0.025]);
    expect(tintOf(colour, tan, 0.5).map((x) => Number(x.toFixed(12)))).toEqual([0.2, 0.3, 0.0625]);
    expect(tintOf(colour, tan, 7)).toEqual(tintOf(colour, tan, 1));
    expect(tintOf(colour, tan, -3)).toEqual(colour);
    expect(tintOf(colour, [1, 1, 1], 1)).toEqual(colour);
    // The names on the page are the file's `_TINT` and `_FIELD` in small letters, as the reader of the file hands them on.
    expect(TINT_ATTRIBUTE).toBe('_TINT'.toLowerCase());
    expect(FIELD_ATTRIBUTE).toBe('_FIELD'.toLowerCase());
  });

  it('lay one kind of the second set by the field\'s share: 0 the first set, 1 the second, eased between, held between 0 and 1, and the first set alone where the second has no sheet of that kind', () => {
    const first: [number, number, number] = [0.2, 0.4, 0.6];
    const second: [number, number, number] = [0.6, 0.2, 0.2];
    expect(fieldOf(first, second, 0, 1)).toEqual(first);
    expect(fieldOf(first, second, 1, 1).map((x) => Number(x.toFixed(12)))).toEqual(second);
    expect(fieldOf(first, second, 0.25, 1).map((x) => Number(x.toFixed(12)))).toEqual([0.3, 0.35, 0.5]);
    expect(fieldOf(first, second, 4, 1)).toEqual(fieldOf(first, second, 1, 1));
    expect(fieldOf(first, second, -1, 1)).toEqual(first);
    expect(fieldOf(first, second, 1, 0)).toEqual(first);
  });
});

// The marks on the water (the drawing contract's `marks`, laid into the tick's picture as `waterMarks`): the look
// draws a wake of each that moves (the lead's notes n2410 and n2450 of Dec 4, 2026).
describe('the wakes the look reads from a picture', () => {
  const mark = (more: Record<string, unknown>) => ({ part: 'a.part', unit: 'a-unit', at: [1, -1.2, 5] as [number, number, number], bornTick: 0, strength: 0.75, ...more });

  it('takes each mark that moves, heading as the walk reads a turn, and none that lies still', () => {
    // A thing that goes from (1, 5) toward (-4, -2) in plan: its turn as the walk's own reader names it.
    const turn = headingOf(-5, -7);
    const wakes = wakesOf([mark({ headingDeg: turn, speedMps: 0.9 }), mark({}), mark({ headingDeg: 30 }), mark({ headingDeg: 30, speedMps: 0 })]);
    expect(wakes).toHaveLength(1);
    expect(wakes[0].x).toBe(1);
    expect(wakes[0].z).toBe(5);
    expect(wakes[0].speedMps).toBe(0.9);
    expect(wakes[0].strong01).toBe(0.75);
    const length = Math.hypot(5, 7);
    expect(wakes[0].heading[0]).toBeCloseTo(-5 / length, 9);
    expect(wakes[0].heading[1]).toBeCloseTo(-7 / length, 9);
    // 0 degrees looks down -z, and a quarter turn to the left looks down -x.
    expect(wakesOf([mark({ headingDeg: 0, speedMps: 1 })])[0].heading[1]).toBeCloseTo(-1, 9);
    expect(wakesOf([mark({ headingDeg: 90, speedMps: 1 })])[0].heading[0]).toBeCloseTo(-1, 9);
  });

  it('has none where the picture carries no marks, and the page hands them to the water at every picture', () => {
    expect(wakesOf(undefined)).toEqual([]);
    expect(wakesOf([])).toEqual([]);
    const source = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', 'src/world/index.ts'), 'utf8');
    expect(source).toContain('outside.setWakes(wakesOf(picture.waterMarks));');
    // The water of a room takes them too (the lead's note n2940 of Dec 5, 2026, point 6: rings and wakes).
    expect(source).toContain('roomWater.setWakes(wakesOf(picture.waterMarks));');
  });

  it('takes each mark that does not move as a ring, as old as the mark is at the picture\'s tick, and the page hands the rings to the swamp\'s water before each frame\'s time (the lead\'s note n2940 of Dec 5, 2026, point 6: rings and wakes)', () => {
    const marks = [mark({ bornTick: 30 }), mark({ headingDeg: 30, speedMps: 0.9, bornTick: 40 }), mark({ headingDeg: 30, bornTick: 90, at: [2, -1.2, 7], strength: 0.5 }), mark({ headingDeg: 30, speedMps: 0, bornTick: 120 }), mark({ bornTick: 200 })];
    // At tick 120: the mark that moves is a wake's; the one born at the picture's own tick is the thing where it
    // stands now, and the one born after it is not yet; two are rings.
    const rings = ringMarksOf(marks, 120);
    expect(rings).toEqual([{ x: 1, z: 5, ageTicks: 90, strength: 0.75 }, { x: 2, z: 7, ageTicks: 30, strength: 0.5 }]);
    // A tick later the one born at tick 120 is a ring, a tick old.
    expect(ringMarksOf(marks, 121).map((r) => r.ageTicks)).toEqual([91, 31, 1]);
    // A picture that names no tick, or carries no marks, has none.
    expect(ringMarksOf(marks, undefined)).toEqual([]);
    expect(ringMarksOf(undefined, 120)).toEqual([]);
    expect(ringMarksOf([], 120)).toEqual([]);
    // At a time of the drawing each ring was born its age before it, by the config's own ticks a second.
    const tickHz = (config as unknown as { clock: { tickHz: number } }).clock.tickHz;
    const at = ringsAt(rings, 7.5, tickHz);
    expect(at.map((r) => r.bornSeconds)).toEqual([7.5 - 90 / tickHz, 7.5 - 30 / tickHz]);
    expect(at.map((r) => [r.x, r.z, r.strength])).toEqual([[1, 5, 0.75], [2, 7, 0.5]]);
    // Every ring was born before the time it is drawn at, and an older mark is an older ring.
    for (const r of at) expect(r.bornSeconds).toBeLessThan(7.5);
    expect(at[0].bornSeconds).toBeLessThan(at[1].bornSeconds);
    const source = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', 'src/world/index.ts'), 'utf8');
    expect(source).toContain('ringMarks = ringMarksOf(picture.waterMarks, picture.tick);');
    expect(source).toContain("const hz = configAt(facts.config, 'clock.tickHz');");
    const hands = source.indexOf('outside.setRings(tickHz === null ? [] : ringsAt(ringMarks, seconds, tickHz));');
    expect(hands).toBeGreaterThan(0);
    expect(source.indexOf('outside.setTime(seconds);')).toBeGreaterThan(hands);
  });
});

describe('the places where the sun\'s light comes round to a thing from the side', () => {
  // The lead's note n3010 of Dec 5, 2026, point 5 (`surround.sideLightByPlace` of the look file, ./surfaces.ts).
  const pass = { uLookWaterY: { value: 0 }, uLookSee: { value: 1 }, uLookOn: { value: 1 }, uLookPlain: { value: 0 } };
  const compiled = (m: THREE.MeshStandardMaterial) => {
    const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
    m.onBeforeCompile(shader as never, null as never);
    return shader;
  };

  it('are read by the page: a mesh of the surface a row names takes the row\'s light and shade, and a mesh of another surface is drawn as before, letter for letter', () => {
    const hook = makeLook(facts);
    const places = sidePlacesOf(layout, look.surround.sideLightByPlace);
    expect(places.length).toBeGreaterThan(0);
    const worn = places[0].surface;
    const mine = places.filter((p) => p.surface === worn);
    const other = surfaceNames(look).find((n) => !places.some((p) => p.surface === n))!;
    const ownOther = new THREE.MeshStandardMaterial({ name: other });
    const a = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ name: worn }));
    const b = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), ownOther);
    hook.dressModel(null, new THREE.Group().add(a, b));
    const [sa, sb] = [compiled(a.material as THREE.MeshStandardMaterial), compiled(b.material as THREE.MeshStandardMaterial)];
    expect(sa.fragmentShader).toContain(`#define LOOK_SIDE_PLACES ${mine.length}\n`);
    expect(sa.fragmentShader.split(sideLines).length).toBe(2);
    expect((a.material as THREE.MeshStandardMaterial).customProgramCacheKey()).toContain(`-side${mine.length}`);
    expect((sa.uniforms.uSfSideLight.value as THREE.Vector3[]).map((v) => v.toArray())).toEqual(mine.map((p) => p.light));
    expect((sa.uniforms.uSfSideTo.value as THREE.Vector3[]).map((v) => v.toArray())).toEqual(mine.map((p) => p.toLight));
    expect(sa.uniforms.uSfSideShade.value).toEqual(mine.map((p) => p.shade01));
    // All the groups are drawn until one is asked for alone: the light is on.
    expect((sa.uniforms.uSfSideOn as { value: number }).value).toBe(1);
    // The other surface: no word of a place, and the text of a surface made with no places at all.
    expect(sb.fragmentShader).not.toContain('LOOK_SIDE_PLACES');
    expect(Object.keys(sb.uniforms).filter((k) => k.startsWith('uSfSide'))).toEqual([]);
    const plain = compiled(surfaceMaterial(other, look, { seed: config.seed, waterY: 0, pass, soft, rooms, thrown: thrownUniforms(), glow: glowUniforms() }, 'up', ownOther));
    expect(sb.fragmentShader).toBe(plain.fragmentShader);
    expect(sb.vertexShader).toBe(plain.vertexShader);
  });
});
