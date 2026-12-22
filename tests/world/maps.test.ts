// The sheets a maker lays beside a unit's models (src/world/maps.ts): what the look reads of a folder's table,
// where it looks for it, how a loaded sheet lies on a surface, and that nothing is drawn while one is on its way
// (the look's `settled`). Nothing here loads a picture: the loader of these tests answers from memory.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { makeLook, unitTablesOf } from '../../src/world/index.ts';
import { readLook } from '../../src/world/look.ts';
import { cutCards, cutOfSample, folderOfModel, laySecond, MAPS_BY_FILE, NO_TABLE, rowsOfFile, secondOf, Sheets, sheetsOf, type SheetLoader } from '../../src/world/maps.ts';
import { OutsideLook } from '../../src/world/outside.ts';
import { faceShareOf, grainMeanOf, surfaceMaterial, surfaceNames } from '../../src/world/surfaces.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { seed: number; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number }[] };
const lookFile = read(config.look.file);
const look = readLook(lookFile, config.look.lightGroups, layout.areas.map((a) => String(a.id)));
const numbers = look.surfaces.sheets;
const [bark, wood, leaves] = surfaceNames(look);
const folder = 'models/a-unit/';
const file = `public/${folder}a-trunk.glb`;
// The table a unit names for that folder, as `units.<unit>.build.models` of the config would: a made-up name of this test.
const tableName = 'the-table-of-the-unit.json';
const unitTable = `public/${folder}${tableName}`;

/** A loader that answers from memory and counts what it was asked for. */
function memory(table: unknown, missing: readonly string[] = []): SheetLoader & { asked: string[]; sheets: Map<string, THREE.Texture> } {
  const asked: string[] = [];
  const sheets = new Map<string, THREE.Texture>();
  return {
    asked,
    sheets,
    table: async (address) => {
      asked.push(address);
      if (table instanceof Error) throw table;
      return table;
    },
    picture: async (address) => {
      asked.push(address);
      if (missing.includes(address)) throw new Error(`${address}: 404`);
      const sheet = new THREE.Texture();
      sheets.set(address, sheet);
      return sheet;
    },
  };
}
const pass = { uLookWaterY: { value: 0 }, uLookSee: { value: 1 }, uLookOn: { value: 1 }, uLookPlain: { value: 0 } };
const surface = (name: string) => surfaceMaterial(name, look, { seed: config.seed, waterY: 0, pass }, 'up');

describe('what a folder\'s table says of a material\'s sheets', () => {
  it('is read by the name of the material: the colour, the normal, the height and whether the colour\'s alpha cuts; none where the table names none', () => {
    const table = { maps: { [bark]: { colour: 'bark.colour.png', normal: 'bark.normal.png', height: 'bark.height.png', sizePx: 2048 }, [leaves]: { colour: 'leaves.colour.png', alpha: true }, [wood]: { height: 'wood.height.png' } } };
    expect(sheetsOf(table, bark)).toEqual({ colour: 'bark.colour.png', normal: 'bark.normal.png', height: 'bark.height.png', alpha: false });
    expect(sheetsOf(table, leaves)).toEqual({ colour: 'leaves.colour.png', normal: null, height: null, alpha: true });
    expect(sheetsOf(table, wood)).toEqual({ colour: null, normal: null, height: 'wood.height.png', alpha: false });
    // An entry that names no sheet at all is none.
    expect(sheetsOf({ maps: { [wood]: { sizePx: 1024 } } }, wood)).toBeNull();
    expect(sheetsOf(table, 'no-such-surface')).toBeNull();
    expect(sheetsOf({}, bark)).toBeNull();
    expect(sheetsOf(null, bark)).toBeNull();
  });

  it('throws on a sheet named outside the table\'s own folder, and on an alpha with no colour to carry it', () => {
    expect(() => sheetsOf({ maps: { [bark]: { colour: '../other/bark.png' } } }, bark)).toThrow(/no plain file name/);
    expect(() => sheetsOf({ maps: { [bark]: { normal: 'https://elsewhere/bark.png' } } }, bark)).toThrow(/no plain file name/);
    expect(() => sheetsOf({ maps: { [bark]: { normal: 'bark.normal.png', alpha: true } } }, bark)).toThrow(/no colour sheet/);
  });

  it('lies in the folder of the model\'s own file, as the site serves it', () => {
    expect(folderOfModel(file)).toBe(folder);
    expect(folderOfModel('elsewhere/a-trunk.glb')).toBeNull();
    expect(folderOfModel(`public/${folder}a-trunk.png`)).toBeNull();
  });
});

describe('the sheets of a dressed model', () => {
  it('are laid on the surface once they are read: the colour as sRGB, the normal and the height as they are, each tiling, a card cut by its alpha', async () => {
    const loader = memory({ maps: { [bark]: { colour: 'bark.colour.png', normal: 'bark.normal.png', height: 'bark.height.png' }, [leaves]: { colour: 'leaves.colour.png', alpha: true } } });
    const sheets = new Sheets(loader, numbers, [unitTable]);
    const trunk = surface(bark);
    const card = surface(leaves);
    const plain = surface(wood);
    sheets.dress(file, trunk);
    sheets.dress(file, card);
    sheets.dress(file, plain);
    // Nothing is laid before it is read.
    expect(trunk.map).toBeNull();
    await sheets.settled();
    expect(trunk.map).toBe(loader.sheets.get(`${folder}bark.colour.png`));
    expect(trunk.normalMap).toBe(loader.sheets.get(`${folder}bark.normal.png`));
    expect(trunk.bumpMap).toBe(loader.sheets.get(`${folder}bark.height.png`));
    expect(trunk.map!.colorSpace).toBe(THREE.SRGBColorSpace);
    expect(trunk.normalMap!.colorSpace).toBe(THREE.NoColorSpace);
    expect(trunk.bumpMap!.colorSpace).toBe(THREE.NoColorSpace);
    for (const sheet of [trunk.map!, trunk.normalMap!, trunk.bumpMap!]) {
      expect([sheet.wrapS, sheet.wrapT]).toEqual([THREE.RepeatWrapping, THREE.RepeatWrapping]);
      expect(sheet.anisotropy).toBe(numbers.anisotropy);
    }
    expect([trunk.alphaTest, trunk.side]).toEqual([0, THREE.FrontSide]);
    expect(card.map).toBe(loader.sheets.get(`${folder}leaves.colour.png`));
    expect([card.alphaTest, card.side]).toEqual([numbers.alphaCut01, THREE.DoubleSide]);
    expect(numbers.alphaCut01).toBeGreaterThan(0);
    // A surface the table names no sheet for keeps the look's own made grain.
    expect([plain.map, plain.normalMap, plain.bumpMap]).toEqual([null, null, null]);
    // The table is read once for the folder, by the name its unit gives it, and each sheet once.
    expect(loader.asked.filter((a) => a === folder + tableName)).toHaveLength(1);
    expect(loader.asked.sort()).toEqual([folder + tableName, `${folder}bark.colour.png`, `${folder}bark.normal.png`, `${folder}bark.height.png`, `${folder}leaves.colour.png`].sort());
    expect(sheets.without).toEqual([]);
  });

  it('that cannot be read are listed with why, never thrown: the surface stays as the look made it', async () => {
    const loader = memory({ maps: { [bark]: { colour: 'bark.colour.png', normal: 'bark.normal.png' }, [wood]: { colour: '../wood.png' } } }, [`${folder}bark.normal.png`]);
    const sheets = new Sheets(loader, numbers, [unitTable]);
    const trunk = surface(bark);
    const deck = surface(wood);
    sheets.dress(file, trunk);
    sheets.dress(file, deck);
    await expect(sheets.settled()).resolves.toBeUndefined();
    expect(trunk.map).not.toBeNull();
    expect(trunk.normalMap).toBeNull();
    expect(deck.map).toBeNull();
    expect(sheets.without.map((w) => w.file).sort()).toEqual([folder + tableName, `${folder}bark.normal.png`].sort());
    expect(sheets.without.find((w) => w.file === folder + tableName)!.why).toMatch(/no plain file name/);
    // A table that cannot be read: said once, and nothing laid.
    const broken = new Sheets(memory(new Error('503')), numbers, [unitTable]);
    const other = surface(bark);
    broken.dress(file, other);
    broken.dress(file, surface(wood));
    await broken.settled();
    expect(other.map).toBeNull();
    expect(broken.without).toEqual([{ file: folder + tableName, why: '503' }]);
    // A folder with no table at all has no sheets, and that is no fault: nothing is laid and nothing listed.
    const none = new Sheets(memory(null), numbers, [unitTable]);
    const bare = surface(bark);
    none.dress(file, bare);
    await none.settled();
    expect(bare.map).toBeNull();
    expect(none.without).toEqual([]);
  });

  it('are found in the table a unit names for the folder of its models; where no unit names one nothing is asked, nothing is laid, and the folder is listed once', async () => {
    const table = { maps: { [bark]: { colour: 'bark.colour.png' } } };
    const loader = memory(table);
    const sheets = new Sheets(loader, numbers, [unitTable, 'public/models/another-unit/models-of-another.json']);
    expect(sheets.tableNameOf(file)).toBe(tableName);
    expect(sheets.tableNameOf('public/models/another-unit/a-stone.glb')).toBe('models-of-another.json');
    expect(sheets.tableNameOf('public/models/a-third-unit/a-stone.glb')).toBeNull();
    const trunk = surface(bark);
    sheets.dress(file, trunk);
    await sheets.settled();
    expect(loader.asked).toContain(folder + tableName);
    expect(trunk.map).not.toBeNull();
    expect(sheets.without).toEqual([]);
    // A folder no unit names a table for: no file is asked (no 404 on the page), nothing is laid, and it is said once.
    const before = loader.asked.length;
    const stone = surface(bark);
    const other = surface(wood);
    sheets.dress('public/models/a-third-unit/a-stone.glb', stone);
    sheets.dress('public/models/a-third-unit/a-post.glb', other);
    await sheets.settled();
    expect(loader.asked).toHaveLength(before);
    expect([stone.map, other.map]).toEqual([null, null]);
    expect(sheets.without).toEqual([{ file: 'models/a-third-unit/', why: NO_TABLE }]);
    // A unit's smaller set lies in a folder under its table's: it is read by the same table, its sheets lie beside the table, nothing is asked in its own folder and it is not listed.
    const under = folder + 'a-smaller-set/';
    const smaller = surface(bark);
    const deepLoader = memory(table);
    const deep = new Sheets(deepLoader, numbers, [unitTable, 'public/models/another-unit/models-of-another.json']);
    const deepFile = `public/${under}a-trunk.glb`;
    expect(deep.tableNameOf(deepFile)).toBe(tableName);
    expect(deep.tableFolderOf(deepFile)).toBe(folder);
    expect(deep.tableFolderOf(file)).toBe(folder);
    deep.dress(deepFile, smaller);
    await deep.settled();
    expect(smaller.map).not.toBeNull();
    expect(deepLoader.asked.sort()).toEqual([folder + tableName, `${folder}bark.colour.png`].sort());
    expect(deep.without).toEqual([]);
    // A table in the smaller set's own folder is the nearer one and wins; a folder beside the table's, or above it, has none.
    const nearer = new Sheets(memory(table), numbers, [unitTable, `public/${under}its-own.json`]);
    expect(nearer.tableNameOf(deepFile)).toBe('its-own.json');
    expect(nearer.tableFolderOf(deepFile)).toBe(under);
    expect(nearer.tableNameOf(file)).toBe(tableName);
    expect(deep.tableNameOf('public/models/a-stone.glb')).toBeNull();
    // With no unit's table at all, the same holds for every folder: the look file names no table of its own.
    const alone = new Sheets(loader, numbers);
    expect(alone.tableNameOf(file)).toBeNull();
    expect('tableFile' in (lookFile.surfaces.sheets as Record<string, unknown>)).toBe(false);
    // A unit's table that is no plain file name is said at once.
    expect(() => new Sheets(loader, numbers, ['public/models/a-unit/'])).toThrow(/no plain file name/);
  });

  it('give the surface their colour and their height in place of the made grain, and their normal in place of the made relief', () => {
    const shader = {
      uniforms: {},
      vertexShader: '#include <common>\n#include <project_vertex>',
      fragmentShader: '#include <common>\n#include <normal_fragment_maps>\n#include <opaque_fragment>',
    };
    surface(bark).onBeforeCompile(shader as never, null as never);
    const body = shader.fragmentShader;
    expect(body).toMatch(/#ifdef USE_MAP[^#]*sfAlbedo = texture2D\(map, vMapUv\)\.rgb \* uSfSheet\.rgb;\s*sfSeam = 0\.0;\s*#endif/);
    expect(body).toMatch(/#ifdef USE_BUMPMAP[^#]*sfH = texture2D\(bumpMap, vBumpMapUv\)\.r;[^#]*sfAlbedo = mix\(uSfDark, uSfColour, uSfFace \* sfH \* sfH\)[^#]*sfSeam = 0\.0;\s*#endif/);
    expect(body).toMatch(/#if defined\(USE_NORMALMAP\) \|\| defined\(USE_BUMPMAP\)[^#]*sfHm \*= sfMoss;\s*#endif/);
    // The colour sheet is read after the height, so it wins where both lie.
    expect(body.indexOf('#ifdef USE_BUMPMAP')).toBeLessThan(body.indexOf('#ifdef USE_MAP'));
    // The sheet's colour is taken before the lichen, the moss and the wet are laid over it, and the relief is let go before it bends the normal.
    expect(body.indexOf('sfAlbedo = texture2D(map, vMapUv).rgb * uSfSheet.rgb;')).toBeGreaterThan(0);
    expect(body.indexOf('sfAlbedo = texture2D(map, vMapUv).rgb * uSfSheet.rgb;')).toBeLessThan(body.indexOf('float sfLichen'));
    expect(body.indexOf('sfHm *= sfMoss;')).toBeLessThan(body.indexOf('normal = sfBump('));
    expect(body.indexOf('diffuseColor.rgb = sfAlbedo;')).toBeGreaterThan(body.indexOf('float sfWet'));
  });

  it('never tint a surface with a model\'s masks: where the surface is not drawn, as in the light view, the material\'s one colour stands', () => {
    const shader = { uniforms: {}, vertexShader: '#include <common>\n#include <project_vertex>', fragmentShader: '#include <common>\n#include <normal_fragment_maps>\n#include <opaque_fragment>' };
    surface(bark).onBeforeCompile(shader as never, null as never);
    const body = shader.fragmentShader;
    expect(body).toMatch(/roughnessFactor = sfRough;\s*\}\s*#ifdef USE_COLOR\s*else \{[^}]*diffuseColor\.rgb = diffuse;\s*\}\s*#endif/);
  });
});

describe('the colour of a surface under a height sheet', () => {
  // The lead's note n2440 of Dec 4, 2026: a surface with a sheet keeps the colour it has without one, in the look's
  // code, for every unit that brings a sheet, and no row's number moves for it.
  const shaderOf = (name: string): { body: string; uniforms: Record<string, { value: unknown }> } => {
    const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: '#include <common>\n#include <project_vertex>', fragmentShader: '#include <common>\n#include <normal_fragment_maps>\n#include <opaque_fragment>' };
    surface(name).onBeforeCompile(shader as never, null as never);
    return { body: shader.fragmentShader, uniforms: shader.uniforms };
  };

  it('is, on the sheet\'s face, the made grain\'s own mean between the dark colour and the colour, and falls to the dark colour in a hollow', () => {
    const width = look.surfaces.furrowWidth01;
    const means = grainMeanOf(width);
    // The plain grain lies about its middle; a furrowed one lies lower, since a furrow is dark.
    expect(means.grain).toBeGreaterThan(0.47);
    expect(means.grain).toBeLessThan(0.53);
    expect(means.furrow).toBeGreaterThan(0.3);
    expect(means.furrow).toBeLessThan(means.grain);
    expect(faceShareOf(0, width)).toBe(means.grain);
    expect(faceShareOf(1, width)).toBe(means.furrow);
    expect(faceShareOf(0.5, width)).toBeCloseTo((means.grain + means.furrow) / 2, 12);
    expect(faceShareOf(7, width)).toBe(means.furrow);
    // The same mean at every asking: the points are laid by a fixed rule.
    expect(grainMeanOf(width)).toEqual(means);
    // A wider furrow darkens more of the surface.
    expect(grainMeanOf(width * 2).furrow).toBeLessThan(means.furrow);
    // The mean is taken with the shader's own lines: if one of them changes, this must be read again with it.
    const { body } = shaderOf(bark);
    for (const line of [
      'p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419));',
      'return fract(p.x * p.y * p.z * (p.x + p.y + p.z));',
      'p = p * 2.03 + vec3(11.3, 5.1, 7.7);',
      'return s / 0.9375;',
      'float sfN1 = mix(sfFbm(sfGp), 0.5, sfFar);',
      'float sfFurrow = mix(smoothstep(0.0, uSfTone.x, abs(2.0 * sfFbm(sfGp * 0.5 + 3.7) - 1.0)) * (0.7 + 0.3 * sfN1), 0.7, sfFar);',
      'float sfH = mix(sfN1, sfFurrow, uSfGrain.z);',
      'vec3 sfAlbedo = mix(uSfDark, uSfColour, clamp(sfH * (0.75 + 0.5 * sfFine), 0.0, 1.0))',
    ]) expect(body, line).toContain(line);
  });

  it('is handed to every surface by its own furrows, and both sets of sheets read it', () => {
    for (const name of surfaceNames(look)) {
      const { body, uniforms } = shaderOf(name);
      const share = faceShareOf(look.surfaces.byName[name].furrow01, look.surfaces.furrowWidth01);
      expect(uniforms.uSfFace.value, name).toBe(share);
      expect(share, name).toBeGreaterThan(0.3);
      expect(share, name).toBeLessThan(0.53);
      expect(body).toContain('uniform float uSfFace;');
      expect(body.split('mix(uSfDark, uSfColour, uSfFace * sfH * sfH)')).toHaveLength(2);
      expect(body.split('mix(uSfDark, uSfColour, uSfFace * sfSecondH * sfSecondH)')).toHaveLength(2);
      // Nowhere does a sheet's height reach the colour without it.
      expect(body).not.toMatch(/uSfColour, sf(Second)?H \* sf/);
    }
  });
});

describe('the sheets a table names for one model file alone', () => {
  // A unit whose tiers are files of their own, each with its own unwrap: the film file's height sheet fits no other.
  const film = `public/${folder}a-head.glb`;
  const smaller = `public/${folder}a-head.rough.glb`;
  const middle = `public/${folder}a-head.preview.glb`;
  const table = {
    maps: { [bark]: { colour: 'bark.colour.png', height: 'bark.height.png' }, [wood]: { height: 'wood.height.png' } },
    [MAPS_BY_FILE]: {
      'a-head.rough.glb': { [bark]: { colour: 'bark.colour.png', height: null } },
      'a-head.preview.glb': { [bark]: { height: 'bark.preview.height.png' }, [wood]: { height: null } },
    },
  };

  it('are read first, by the file\'s last name and then by the material, whole in the place of the unit\'s row; a file or a material without a row of its own takes the unit\'s; a height of null is none for that file', () => {
    // No file handed, or a file the field does not name: the unit's row, as before.
    expect(sheetsOf(table, bark)).toEqual({ colour: 'bark.colour.png', normal: null, height: 'bark.height.png', alpha: false });
    expect(sheetsOf(table, bark, film)).toEqual(sheetsOf(table, bark));
    // The file's own row is read whole: the smaller file keeps the colour it names and has no height.
    expect(sheetsOf(table, bark, smaller)).toEqual({ colour: 'bark.colour.png', normal: null, height: null, alpha: false });
    // The middle file names a height of its own and no colour: the unit's colour is not mixed into its row.
    expect(sheetsOf(table, bark, middle)).toEqual({ colour: null, normal: null, height: 'bark.preview.height.png', alpha: false });
    // A row that names nothing but a height of null: no sheets at all for that material in that file.
    expect(sheetsOf(table, wood, middle)).toBeNull();
    // A material the file's rows do not name takes the unit's row.
    expect(sheetsOf(table, wood, smaller)).toEqual({ colour: null, normal: null, height: 'wood.height.png', alpha: false });
    // A file in a folder under the table's is found by its last name too.
    expect(sheetsOf(table, bark, `public/${folder}a-smaller-set/a-head.rough.glb`)).toEqual(sheetsOf(table, bark, smaller));
    // A table without the field is read as it always was.
    expect(sheetsOf({ maps: table.maps }, bark, smaller)).toEqual(sheetsOf(table, bark));
    expect(rowsOfFile({ maps: table.maps }, smaller)).toBeUndefined();
    expect(rowsOfFile(table, film)).toBeUndefined();
    expect(rowsOfFile(table, smaller)).toBe(table[MAPS_BY_FILE]['a-head.rough.glb']);
    expect(MAPS_BY_FILE).toBe('mapsByFile');
  });

  it('throw where the field is no object, names what is no plain file name, holds no object for the drawn file, or names a sheet outside the folder', () => {
    expect(() => sheetsOf({ maps: table.maps, [MAPS_BY_FILE]: 'a-head.rough.glb' }, bark, smaller)).toThrow(/`mapsByFile`[^]*no object/);
    expect(() => sheetsOf({ maps: table.maps, [MAPS_BY_FILE]: [] }, bark, smaller)).toThrow(/`mapsByFile`[^]*no object/);
    expect(() => sheetsOf({ maps: table.maps, [MAPS_BY_FILE]: { '../a-head.glb': {} } }, bark, smaller)).toThrow(/no plain file name/);
    expect(() => sheetsOf({ maps: table.maps, [MAPS_BY_FILE]: { 'a-head.rough.glb': null } }, bark, smaller)).toThrow(/holds no object for "a-head\.rough\.glb"/);
    expect(() => sheetsOf({ maps: table.maps, [MAPS_BY_FILE]: { 'a-head.rough.glb': { [bark]: { height: '../bark.height.png' } } } }, bark, smaller)).toThrow(/no plain file name/);
    // A wrong row for another file is no fault of this one's material, but a wrong field is said for every file.
    expect(() => sheetsOf({ maps: table.maps, [MAPS_BY_FILE]: { 'a/b.glb': {} } }, bark, film)).toThrow(/no plain file name/);
  });

  it('are what a dressed model wears: each file of the folder asks for its own sheets and for no other file\'s', async () => {
    const loader = memory(table);
    const sheets = new Sheets(loader, numbers, [unitTable]);
    const [onFilm, onSmaller, onMiddle] = [surface(bark), surface(bark), surface(bark)];
    sheets.dress(film, onFilm);
    sheets.dress(smaller, onSmaller);
    sheets.dress(middle, onMiddle);
    await sheets.settled();
    expect(sheets.without).toEqual([]);
    // The film file: the unit's colour and height.
    expect(onFilm.map).toBe(loader.sheets.get(`${folder}bark.colour.png`));
    expect(onFilm.bumpMap).toBe(loader.sheets.get(`${folder}bark.height.png`));
    // The smaller file: the colour, and no height at all.
    expect(onSmaller.map).toBe(loader.sheets.get(`${folder}bark.colour.png`));
    expect(onSmaller.bumpMap).toBeNull();
    // The middle file: its own height, and no colour.
    expect(onMiddle.map).toBeNull();
    expect(onMiddle.bumpMap).toBe(loader.sheets.get(`${folder}bark.preview.height.png`));
    expect(loader.asked.sort()).toEqual([folder + tableName, `${folder}bark.colour.png`, `${folder}bark.height.png`, `${folder}bark.preview.height.png`].sort());
  });

  it('are found by the name the file gives where a row of the look file dresses the mesh in another surface (surfaces.wearByUnit)', async () => {
    const loader = memory(table);
    const sheets = new Sheets(loader, numbers, [unitTable]);
    // A surface the table has no sheets for, as a mesh wears it by a unit's row; the file named the bark.
    const worn = surfaceNames(look).find((name) => sheetsOf(table, name, film) === null) as string;
    expect(typeof worn).toBe('string');
    const [byTheFilesName, byItsOwn] = [surface(worn), surface(worn)];
    sheets.dress(film, byTheFilesName, bark);
    sheets.dress(film, byItsOwn);
    await sheets.settled();
    expect(sheets.without).toEqual([]);
    expect(byTheFilesName.name).toBe(worn);
    expect(byTheFilesName.map).toBe(loader.sheets.get(`${folder}bark.colour.png`));
    expect(byTheFilesName.bumpMap).toBe(loader.sheets.get(`${folder}bark.height.png`));
    // By the worn surface's own name the table has nothing: nothing is laid.
    expect(byItsOwn.map).toBeNull();
    expect(byItsOwn.bumpMap).toBeNull();
  });
});

describe('the look the page is handed, and the sheets', () => {
  const facts = { config, layout: read(config.world.layout.path), inventory: null, lookFile };
  const model = () => {
    const own = new THREE.MeshStandardMaterial();
    own.name = bark;
    return new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), own);
  };

  // A model of a unit that names its table in the config (`units.<unit>.build.models`): the first of them.
  const ofAUnit = unitTablesOf(config as unknown as Record<string, unknown>)[0];
  const unitFile = `${dirname(ofAUnit)}/a-trunk.glb`;
  const unitFolder = folderOfModel(unitFile)!;

  it('binds them where it is handed a loader, by the table the model\'s unit names, and is settled only when each is laid', async () => {
    const loader = memory({ maps: { [bark]: { colour: 'bark.colour.png' } } });
    const made = makeLook(facts, loader);
    const mesh = model();
    made.dressModel({ is: 'model', file: unitFile }, mesh);
    expect((mesh.material as THREE.MeshStandardMaterial).map).toBeNull();
    await made.settled();
    expect(loader.asked).toContain(unitFolder + ofAUnit.slice(ofAUnit.lastIndexOf('/') + 1));
    expect((mesh.material as THREE.MeshStandardMaterial).map).toBe(loader.sheets.get(`${unitFolder}bark.colour.png`));
    expect(made.without).toEqual([]);
    // A model in a folder for which no unit names a table: nothing is asked, nothing laid, the folder said once.
    const asked = loader.asked.length;
    const stray = model();
    made.dressModel({ is: 'model', file }, stray);
    await made.settled();
    expect(loader.asked).toHaveLength(asked);
    expect((stray.material as THREE.MeshStandardMaterial).map).toBeNull();
    expect(made.without).toEqual([{ file: folder, why: NO_TABLE }]);
  });

  it('binds none where it is handed no loader, as the page hands none today: nothing is read and it is settled at once', async () => {
    const made = makeLook(facts);
    const mesh = model();
    made.dressModel({ is: 'model', file }, mesh);
    await made.settled();
    expect((mesh.material as THREE.MeshStandardMaterial).map).toBeNull();
    expect((mesh.material as THREE.MeshStandardMaterial).name).toBe(bark);
    expect(made.without).toEqual([]);
  });
});

describe('the alpha of a card', () => {
  const tiers = (config as unknown as { tiers: Record<string, { samples: number }> }).tiers;
  const counts = Object.values(tiers).map((t) => t.samples).filter((n) => n > 1);

  it('is a share of cover: the samples of a frame cut it at even steps, so the share of them a place passes is its alpha', () => {
    expect(counts.length).toBeGreaterThan(0);
    for (const count of counts) {
      const cuts = Array.from({ length: count }, (_, i) => cutOfSample(i, count, numbers.alphaCut01));
      for (const cut of cuts) expect(cut > 0 && cut < 1).toBe(true);
      expect(new Set(cuts).size).toBe(count);
      for (const alpha of [0, 0.1, 0.3, 0.5, 0.77, 1]) {
        const passed = cuts.filter((cut) => alpha > cut).length / count;
        expect(Math.abs(passed - alpha)).toBeLessThanOrEqual(0.5 / count + 1e-9);
      }
    }
    // A frame of one sample cuts at the look's one cut.
    expect(cutOfSample(0, 1, numbers.alphaCut01)).toBe(numbers.alphaCut01);
  });

  it('is cut by the sample while the look draws it, on cards alone, and stands at the look\'s one cut again after', async () => {
    const loader = memory({ maps: { [bark]: { colour: 'bark.colour.png' }, [leaves]: { colour: 'leaves.colour.png', alpha: true } } });
    const sheets = new Sheets(loader, numbers, [unitTable]);
    const trunk = surface(bark);
    const card = surface(leaves);
    sheets.dress(file, trunk);
    sheets.dress(file, card);
    await sheets.settled();
    const group = new THREE.Group();
    group.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), trunk), new THREE.Mesh(new THREE.PlaneGeometry(1, 1), card), new THREE.Mesh(new THREE.PlaneGeometry(1, 1), card));
    const count = Math.max(...counts);
    const seen: number[] = [];
    for (let index = 0; index < count; index += 1) {
      const back = cutCards(group, cutOfSample(index, count, numbers.alphaCut01));
      seen.push(card.alphaTest);
      expect(card.alphaTest).toBe((index + 0.5) / count);
      expect(trunk.alphaTest).toBe(0);
      back();
      // The shadow's map is drawn once a frame, between samples: it finds the one cut.
      expect(card.alphaTest).toBe(numbers.alphaCut01);
    }
    expect(new Set(seen).size).toBe(count);
    // The look of the outside does so for each sample it draws: after the shadow's map, around its own three passes.
    const drawn = OutsideLook.prototype.drawSample.toString();
    expect(drawn).toMatch(/castShadows\(r\);[\s\S]*cutCards\)?\(this\.world, [\s\S]*cutOfSample\)?\(ctx\.sample\.index, ctx\.sample\.count, this\.facts\.look\.surfaces\.sheets\.alphaCut01\)\);[\s\S]*try \{[\s\S]*this\.drawCut\(ctx\);[\s\S]*finally \{[\s\S]*uncut\(\);/);
  });
});

describe('a second set of sheets for one surface', () => {
  const fielded = (name: string) => surfaceMaterial(name, look, { seed: config.seed, waterY: 0, pass }, 'up', null, false, false, true);
  const hasOf = (material: THREE.MeshStandardMaterial) => {
    const has = secondOf(material)!.has.value;
    return [has.x, has.y, has.z];
  };

  it('is read from the table under `second` of the material\'s entry: the same three kinds, each only where the first set has that kind, and the cut of a card is the first set\'s alone', () => {
    const first = { colour: 'hide.colour.png', normal: 'hide.normal.png', height: 'hide.height.png' };
    expect(sheetsOf({ maps: { [bark]: { ...first, second: { colour: 'flank.colour.png', normal: 'flank.normal.png', height: 'flank.height.png' } } } }, bark)).toEqual({ ...first, alpha: false, second: { colour: 'flank.colour.png', normal: 'flank.normal.png', height: 'flank.height.png' } });
    expect(sheetsOf({ maps: { [bark]: { ...first, second: { normal: 'flank.normal.png' } } } }, bark)).toEqual({ ...first, alpha: false, second: { colour: null, normal: 'flank.normal.png', height: null } });
    // No second set, or one that names no sheet: the entry is as it ever was, with no word of a second.
    expect(sheetsOf({ maps: { [bark]: first } }, bark)).toEqual({ ...first, alpha: false });
    expect(Object.hasOwn(sheetsOf({ maps: { [bark]: { ...first, second: {} } } }, bark)!, 'second')).toBe(false);
    expect(Object.hasOwn(sheetsOf({ maps: { [bark]: { ...first, second: null } } }, bark)!, 'second')).toBe(false);
    expect(() => sheetsOf({ maps: { [bark]: { ...first, second: { colour: '../flank.png' } } } }, bark)).toThrow(/second colour sheet[^]*no plain file name/);
    expect(() => sheetsOf({ maps: { [bark]: { colour: 'hide.colour.png', second: { normal: 'flank.normal.png' } } } }, bark)).toThrow(/names a normal sheet and the first set names none/);
    expect(() => sheetsOf({ maps: { [bark]: { ...first, second: { colour: 'flank.colour.png', alpha: true } } } }, bark)).toThrow(/the cut of a card is the first set's alone/);
    expect(() => sheetsOf({ maps: { [bark]: { ...first, second: 'flank.colour.png' } } }, bark)).toThrow(/`second`[^]*no object/);
  });

  it('is laid once it is read on a surface whose mesh has the field: each kind as the first set\'s is, and counted only from then on; a surface whose mesh has no field asks for none of it', async () => {
    const table = { maps: { [bark]: { colour: 'hide.colour.png', normal: 'hide.normal.png', height: 'hide.height.png', second: { colour: 'flank.colour.png', normal: 'flank.normal.png', height: 'flank.height.png' } } } };
    const loader = memory(table);
    const sheets = new Sheets(loader, numbers, [unitTable]);
    const hide = fielded(bark);
    sheets.dress(file, hide);
    // Nothing of it counts before it is read.
    expect(hasOf(hide)).toEqual([0, 0, 0]);
    await sheets.settled();
    const second = secondOf(hide)!;
    expect(second.colour.value).toBe(loader.sheets.get(`${folder}flank.colour.png`));
    expect(second.normal.value).toBe(loader.sheets.get(`${folder}flank.normal.png`));
    expect(second.height.value).toBe(loader.sheets.get(`${folder}flank.height.png`));
    expect(hasOf(hide)).toEqual([1, 1, 1]);
    expect(second.colour.value.colorSpace).toBe(THREE.SRGBColorSpace);
    expect(second.normal.value.colorSpace).toBe(THREE.NoColorSpace);
    expect(second.height.value.colorSpace).toBe(THREE.NoColorSpace);
    for (const sheet of [second.colour.value, second.normal.value, second.height.value]) {
      expect([sheet.wrapS, sheet.wrapT]).toEqual([THREE.RepeatWrapping, THREE.RepeatWrapping]);
      expect(sheet.anisotropy).toBe(numbers.anisotropy);
    }
    // The first set lies as ever, and the holders are the ones the surface's program reads.
    expect(hide.map).toBe(loader.sheets.get(`${folder}hide.colour.png`));
    const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: '#include <common>\n#include <project_vertex>', fragmentShader: '#include <common>\n#include <normal_fragment_maps>\n#include <opaque_fragment>' };
    hide.onBeforeCompile(shader as never, null as never);
    expect(shader.uniforms.uSfSecondMap).toBe(second.colour);
    expect(shader.uniforms.uSfSecondNormal).toBe(second.normal);
    expect(shader.uniforms.uSfSecondHeight).toBe(second.height);
    expect(shader.uniforms.uSfSecondHas).toBe(second.has);
    expect(sheets.without).toEqual([]);
    // A surface whose mesh has no field: the first set alone is asked for and laid.
    const other = memory(table);
    const plainSheets = new Sheets(other, numbers, [unitTable]);
    const plain = surface(bark);
    expect(secondOf(plain)).toBeNull();
    plainSheets.dress(file, plain);
    await plainSheets.settled();
    expect(plain.map).toBe(other.sheets.get(`${folder}hide.colour.png`));
    expect(other.asked.filter((a) => a.includes('flank'))).toEqual([]);
    laySecond(plain, { colour: new THREE.Texture(), normal: null, height: null }, numbers);
    expect(secondOf(plain)).toBeNull();
  });

  it('that cannot be read is listed with why, never thrown: that kind stays the first set\'s, the others lie', async () => {
    const loader = memory({ maps: { [bark]: { colour: 'hide.colour.png', normal: 'hide.normal.png', second: { colour: 'flank.colour.png', normal: 'flank.normal.png' } } } }, [`${folder}flank.normal.png`]);
    const sheets = new Sheets(loader, numbers, [unitTable]);
    const hide = fielded(bark);
    sheets.dress(file, hide);
    await expect(sheets.settled()).resolves.toBeUndefined();
    expect(hasOf(hide)).toEqual([1, 0, 0]);
    expect(secondOf(hide)!.colour.value).toBe(loader.sheets.get(`${folder}flank.colour.png`));
    expect(sheets.without.map((w) => w.file)).toEqual([`${folder}flank.normal.png`]);
    expect(hide.normalMap).toBe(loader.sheets.get(`${folder}hide.normal.png`));
  });
});

describe('sheets of a later walk model', () => {
  const spare = 'public/' + folder + 'rough/cut.glb';
  const name = 'cut-vine-wood';
  const meshOf = (label: string) => {
    const own = new THREE.MeshStandardMaterial();
    own.name = label;
    return new THREE.Mesh(new THREE.BoxGeometry(), own);
  };
  const fileTable = {
    maps: { [name]: { colour: 'wrong.png' }, [bark]: { colour: 'bark.png' }, [wood]: { colour: 'unused.png' } },
    [MAPS_BY_FILE]: { 'cut.glb': { [name]: {
      colour: 'cut.png', normal: 'normal.png', height: 'height.png', alpha: true,
      tileM: [0.1, 0.2], second: { colour: 'flank.png' },
    } } },
  };
  const primed = async (loader: SheetLoader) => {
    const sheets = new Sheets(loader, numbers, [unitTable]);
    sheets.dress(file, surface(bark));
    await sheets.settled();
    return sheets;
  };
  const deferred = <T>() => {
    let give!: (value: T) => void, fail!: (why: Error) => void;
    const promise = new Promise<T>((resolve, reject) => { give = resolve; fail = reject; });
    return { promise, give, fail };
  };

  it('finds the three new cut-end maps in the Boardwalk table and lays them on the very first dressed frame', async () => {
    const facts = { config, layout: read(config.world.layout.path), inventory: null, lookFile };
    const tablePath = 'public/models/boardwalk/models.json';
    expect(unitTablesOf(config)).toContain(tablePath);
    const table = read(tablePath) as { parts: { piece?: string; file: string; materials: string[] }[] };
    const whole = table.parts.find((row) => row.piece === 'whole')!;
    const cut = table.parts.find((row) => row.piece === 'cut')!;
    expect(cut.materials.filter((label) => !whole.materials.includes(label))).toEqual([name]);
    const loader = memory(table);
    const made = makeLook(facts, loader);
    const base = 'public/models/boardwalk/';
    const thing = (path: string) => ({ is: 'model', unit: 'boardwalk', file: base + path });
    const prior = new THREE.Group().add(...whole.materials.map(meshOf));
    made.dressModel(thing(whole.file), prior);
    await made.settled();
    const before = loader.asked.slice();
    const next = new THREE.Group().add(...cut.materials.map(meshOf), meshOf(name));
    const originals = next.children.map((child) => (child as THREE.Mesh).material);
    await made.prepareModel(base + cut.file, next);
    const paths = ['colour', 'normal', 'height'].map((kind) => 'models/boardwalk/' + name + '.' + kind + '.png');
    expect(loader.asked.slice(before.length)).toEqual(paths);
    next.children.forEach((child, i) => expect((child as THREE.Mesh).material).toBe(originals[i]));
    const visible = meshOf(name);
    made.dressModel(thing(cut.file), visible);
    // No await here: this is precisely the render that used to be missing its new sheets.
    const mat = visible.material;
    expect([mat.map, mat.normalMap, mat.bumpMap]).toEqual(paths.map((path) => loader.sheets.get(path)));
    expect(mat.userData.texelsTileM).toEqual([0.1, 0.1]);
    await made.settled();
    expect(loader.asked).toEqual([...before, ...paths]);
    expect(made.without).toEqual([]);
  });

  it('never opens a hidden table and only reads the actual file override, shared maps and a present field', async () => {
    const loader = memory(fileTable);
    const sheets = new Sheets(loader, numbers, [unitTable]);
    const plain = meshOf(name), shared = meshOf(bark).material;
    const source = new THREE.Group().add(plain, new THREE.Mesh(new THREE.BoxGeometry(), [plain.material, shared]));
    await sheets.warm(spare, source);
    await sheets.warm('public/models/other/absent.glb', source);
    expect(loader.asked).toEqual([]);
    sheets.dress(file, surface(bark));
    await sheets.settled();
    await Promise.all([sheets.warm(spare, source), sheets.warm(spare, source)]);
    const requested = [tableName, 'bark.png', 'cut.png', 'normal.png', 'height.png'].map((n) => folder + n);
    expect(loader.asked).toEqual(requested);
    const visible = surface(bark);
    sheets.dress(spare, visible, name);
    expect(visible.map).toBe(loader.sheets.get(folder + 'cut.png'));
    expect(visible.alphaTest).toBe(numbers.alphaCut01);
    expect(visible.userData.texelsTileM).toEqual([0.1, 0.2]);
    const field = meshOf(name);
    field.geometry.setAttribute('_field', new THREE.BufferAttribute(new Float32Array(24), 1));
    source.add(field, meshOf(name));
    await sheets.warm(spare, source);
    expect(loader.asked).toEqual([...requested, folder + 'flank.png']);
    const blend = surfaceMaterial(bark, look, { seed: config.seed, waterY: 0, pass }, 'up', null, false, false, true);
    sheets.dress(spare, blend, name);
    expect(secondOf(blend)!.colour.value).toBe(loader.sheets.get(folder + 'flank.png'));
    await sheets.settled();
    expect(sheets.without).toEqual([]);
  });

  it('leaves visible settlement free until demand, then shares the slow read across the two visible ends', async () => {
    const slow = deferred<THREE.Texture>(), began = deferred<string>();
    const loader = memory({ maps: { [name]: { colour: 'slow.png' } } });
    const attempts: string[] = [];
    loader.picture = (address) => { attempts.push(address); began.give(address); return slow.promise; };
    const sheets = await primed(loader);
    const warm = sheets.warm(spare, meshOf(name));
    expect(await began.promise).toBe(folder + 'slow.png');
    await sheets.settled();
    const a = surface(bark), b = surface(bark);
    sheets.dress(spare, a, name);
    sheets.dress(spare, b, name);
    let bound = false;
    const done = sheets.settled().then(() => { bound = true; });
    await Promise.resolve();
    expect(bound).toBe(false);
    expect(a.map).toBeNull();
    const sheet = new THREE.Texture();
    slow.give(sheet);
    await Promise.all([warm, done]);
    expect(attempts).toEqual([folder + 'slow.png']);
    expect(a.map).toBe(sheet);
    expect(b.map).toBe(sheet);
    expect(sheets.without).toEqual([]);
  });

  it('gives a failed spare exactly one visible chance, even if both ends already need it', async () => {
    for (const visibleFirst of [true, false]) for (const succeeds of [true, false]) {
      const slow = deferred<THREE.Texture>(), began = deferred<string>();
      const loader = memory({ maps: { [name]: { colour: 'late.png' } } });
      const attempts: string[] = [], sheet = new THREE.Texture();
      loader.picture = (address) => {
        attempts.push(address);
        if (attempts.length === 1) { began.give(address); return slow.promise; }
        if (!succeeds) throw new Error('demand failed');
        return Promise.resolve(sheet);
      };
      const sheets = await primed(loader), source = meshOf(name);
      const warm = sheets.warm(spare, source);
      const path = await began.promise;
      const a = surface(bark), b = surface(bark);
      if (visibleFirst) sheets.dress(spare, a, name);
      slow.fail(new Error('missed spare'));
      await warm;
      if (!visibleFirst) {
        await sheets.warm(spare, source);
        expect(sheets.without).toEqual([]);
        expect(attempts).toEqual([path]);
        sheets.dress(spare, a, name);
      }
      sheets.dress(spare, b, name);
      await sheets.settled();
      expect(attempts).toEqual([path, path]);
      expect(a.map).toBe(succeeds ? sheet : null);
      expect(b.map).toBe(a.map);
      expect(sheets.without).toEqual(succeeds ? [] : [{ file: path, why: 'demand failed' }]);
    }
  });

  it('does not request sheets when the visit stops before the shared table arrives', async () => {
    const reading = deferred<unknown>(), stop = new AbortController();
    const loader = memory(fileTable);
    loader.table = () => reading.promise;
    const sheets = new Sheets(loader, numbers, [unitTable]);
    sheets.dress(file, surface(bark));
    const warm = sheets.warm(spare, meshOf(name), stop.signal);
    stop.abort();
    reading.give(fileTable);
    await Promise.all([warm, sheets.settled()]);
    expect(loader.asked).toEqual([folder + 'bark.png']);
    expect(sheets.without).toEqual([]);
  });

  it('keeps malformed entries out of the visible report until they are actually needed', async () => {
    const loader = memory({ maps: { [name]: { colour: '../outside.png' } } });
    const sheets = await primed(loader);
    await sheets.warm(spare, meshOf(name));
    expect(sheets.without).toEqual([]);
    sheets.dress(spare, surface(bark), name);
    await sheets.settled();
    expect(loader.asked).toEqual([folder + tableName]);
    expect(sheets.without).toEqual([{ file: folder + tableName, why: expect.stringContaining('no plain file name') }]);
  });
});
