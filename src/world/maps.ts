// The sheets a maker lays beside a unit's models (the lead's ruling of 9:26 AM MT, Dec 3, 2026: material sheets,
// height maps and normal maps are made by the builder whose shapes wear them; the look says which it reads).
//
// Where: beside the models, in the folder of the model's own file, listed in that folder's table (the file the
// unit names, `units.<unit>.build.models` of the config; a folder for which no unit names one has no table, no
// file is asked for it, and it is named in `Sheets.without`) under `maps[<the name of the mesh's material>]`:
//   colour   a PNG, sRGB: the surface's own colour, with no light, shadow, moss or wet in it; where the entry
//            says `"alpha": true` its alpha cuts the shape (a card of leaves), at `surfaces.sheets.alphaCut01`;
//   normal   a PNG, linear: +y up in the map, in the tangent frame of the mesh;
//   height   a PNG, linear grey: 0 the deepest, 1 the highest. It shades the surface between its dark and its
//            own colour where no colour sheet lies (dark in the furrows), and bends the normal where no
//            normal sheet does.
// Every sheet tiles, row 0 of the file is v = 1, and the mesh's `TEXCOORD_0` counts in tiles. The look finds
// such a sheet by the name of the material alone. A map that is baked to a model's own unwrap and cannot tile
// (a sculpted head) stays inside the model's file: the surface keeps the normal map its file's material holds
// (./surfaces.ts, `own`), and a sheet of the table lies over it only where the table names one.
//
// The look lays its moss, lichen and wet over a sheet's colour (./surfaces.ts), by the masks of `COLOR_0` and
// by where a face stands; where a normal or a height sheet is bound the look's own made grain is left out.
import * as THREE from 'three';
import { addressOfModel } from '../core/models.ts';
import { FIELD_ATTRIBUTE, SECOND_SHEETS, type SecondSheets } from './surfaces.ts';
import { TILE_KEY, tileOfRow } from './texels.ts';

/** What the site answers where a file is not there. */
const NOT_FOUND = 404;

/** The names of a sheet's file: plain, in the table's own folder, no step up and no address of another place. */
const PLAIN_NAME = /^[A-Za-z0-9_-][A-Za-z0-9._-]*$/;

/** What a table says of one material's sheets, as the look reads it. */
export interface SheetEntry {
  colour: string | null;
  normal: string | null;
  height: string | null;
  alpha: boolean;
  /**
   * A second set of sheets for the same surface (the table's `maps.<material>.second`), laid where the mesh's own
   * field (`_FIELD`, ./surfaces.ts) says so; absent where the table names none. It lies by the same `TEXCOORD_0` as
   * the first, and holds a kind of sheet only where the first set holds that kind.
   */
  second?: SecondEntry;
}

/** The second set of a surface's sheets: the same three kinds as the first; the cut of a card is the first set's alone. */
export interface SecondEntry {
  colour: string | null;
  normal: string | null;
  height: string | null;
}

/** How a table and a sheet are read: on the page from the site's own address, in a test from memory. */
export interface SheetLoader {
  /** The table at an address, or null where the folder has none: a folder with no table has no sheets, and that is no fault. */
  table(address: string): Promise<unknown>;
  picture(address: string): Promise<THREE.Texture>;
}

/** The numbers of the look file for the sheets. */
export interface SheetNumbers {
  alphaCut01: number;
  anisotropy: number;
}

/** The folder of a model's file as the site serves it, with its last slash, or null where the file is none the drawer would load. */
export function folderOfModel(file: string): string | null {
  const address = addressOfModel(file);
  return address === null ? null : address.slice(0, address.lastIndexOf('/') + 1);
}

/** The field of a folder's table that names sheets for one model file alone, beside `maps`. */
export const MAPS_BY_FILE = 'mapsByFile';

/**
 * The rows a folder's table holds for one model file alone (`mapsByFile`, keyed by the file's last name, rows by
 * material as `maps` has them): undefined where the table has no such field or names nothing for this file. A
 * unit whose tiers are files of their own, each with its own unwrap, names there the sheets that fit each file
 * (the lead's ruling of Dec 4, 2026, 7:20 AM MT). A field that is no object, a key in it that is no plain file
 * name, or rows that are no object throw, with the name.
 */
export function rowsOfFile(table: unknown, file: string): Record<string, unknown> | undefined {
  const byFile = (table as Record<string, unknown> | null)?.[MAPS_BY_FILE];
  if (byFile === undefined || byFile === null) return undefined;
  if (typeof byFile !== 'object' || Array.isArray(byFile)) throw new Error(`\`${MAPS_BY_FILE}\` of the table is no object.`);
  for (const name of Object.keys(byFile)) {
    if (!PLAIN_NAME.test(name)) throw new Error(`\`${MAPS_BY_FILE}\` of the table names ${JSON.stringify(name)}: it is no plain file name of the table's own folder or of one under it.`);
  }
  const last = file.slice(file.lastIndexOf('/') + 1);
  if (!Object.hasOwn(byFile, last)) return undefined;
  const rows = (byFile as Record<string, unknown>)[last];
  if (typeof rows !== 'object' || rows === null || Array.isArray(rows)) throw new Error(`\`${MAPS_BY_FILE}\` of the table holds no object for "${last}".`);
  return rows as Record<string, unknown>;
}

/**
 * What a folder's table says of the sheets of one material: null where it names none. A name that is not a
 * plain file name of the folder throws, with the name. With `file`, the model file that is drawn: where the table
 * holds a row for this material under the file's own name (`mapsByFile`), that row is read whole in the place of
 * the one in `maps`: a kind it does not name, or names as null, is none for that file. Else `maps` holds.
 */
export function sheetsOf(table: unknown, material: string, file?: string): SheetEntry | null {
  const own = file === undefined ? undefined : rowsOfFile(table, file);
  const maps = own !== undefined && Object.hasOwn(own, material) ? own : (table as { maps?: unknown } | null)?.maps;
  if (typeof maps !== 'object' || maps === null || !Object.hasOwn(maps, material)) return null;
  const entry = (maps as Record<string, unknown>)[material];
  if (typeof entry !== 'object' || entry === null) throw new Error(`The table's entry for the sheets of "${material}" is no object.`);
  const name = (key: string): string | null => {
    const value = (entry as Record<string, unknown>)[key];
    if (value === undefined || value === null) return null;
    if (typeof value !== 'string' || !PLAIN_NAME.test(value)) throw new Error(`The table names the ${key} sheet of "${material}" as ${JSON.stringify(value)}: it is no plain file name of the table's own folder.`);
    return value;
  };
  const alpha = (entry as Record<string, unknown>).alpha;
  if (alpha !== undefined && typeof alpha !== 'boolean') throw new Error(`\`alpha\` of the sheets of "${material}" is neither true nor false.`);
  const found: SheetEntry = { colour: name('colour'), normal: name('normal'), height: name('height'), alpha: alpha === true };
  if (found.alpha && found.colour === null) throw new Error(`The sheets of "${material}" say \`alpha\` and name no colour sheet to carry it.`);
  const second = (entry as Record<string, unknown>).second;
  if (second !== undefined && second !== null) {
    if (typeof second !== 'object') throw new Error(`\`second\` of the sheets of "${material}" is no object.`);
    if ((second as Record<string, unknown>).alpha !== undefined) throw new Error(`The second set of the sheets of "${material}" says \`alpha\`: the cut of a card is the first set's alone.`);
    const other = (key: 'colour' | 'normal' | 'height'): string | null => {
      const value = (second as Record<string, unknown>)[key];
      if (value === undefined || value === null) return null;
      if (typeof value !== 'string' || !PLAIN_NAME.test(value)) throw new Error(`The table names the second ${key} sheet of "${material}" as ${JSON.stringify(value)}: it is no plain file name of the table's own folder.`);
      if (found[key] === null) throw new Error(`The second set of the sheets of "${material}" names a ${key} sheet and the first set names none: a second sheet lies only where a first one of its kind lies.`);
      return value;
    };
    const set: SecondEntry = { colour: other('colour'), normal: other('normal'), height: other('height') };
    if (set.colour !== null || set.normal !== null || set.height !== null) found.second = set;
  }
  return found.colour === null && found.normal === null && found.height === null ? null : found;
}

/**
 * The `tileM` of the row that `sheetsOf` reads for a material (the drawn file's own row first, else the unit's):
 * how large its sheets lie on the surface, across and up, in metres. Null where the row names none: the sheets'
 * size on the surface is then the mesh's own mapping's to say (./texels.ts; the lead's ruling TX-1 of Dec 14, 2026).
 */
export function tileOf(table: unknown, material: string, file?: string): [number, number] | null {
  const own = file === undefined ? undefined : rowsOfFile(table, file);
  const maps = own !== undefined && Object.hasOwn(own, material) ? own : (table as { maps?: unknown } | null)?.maps;
  if (typeof maps !== 'object' || maps === null || !Object.hasOwn(maps, material)) return null;
  return tileOfRow((maps as Record<string, unknown>)[material]);
}

/** The sheets of one surface as they were read: null where the table names none or it could not be read. */
export interface ReadSheets {
  colour: THREE.Texture | null;
  normal: THREE.Texture | null;
  height: THREE.Texture | null;
}

/** The mark on the material of a card: its sheet's alpha is how much of the card is there, a share and not one edge. */
const CARD = 'lookCard';

/**
 * Where one sample of a frame cuts a card's alpha. The samples of a frame cut at even steps between 0 and 1, so the
 * share of them that a place of the sheet passes is that place's alpha: a strand thinner than a pixel stays a thin
 * strand, where one cut for all would make it a lump or nothing. A frame of one sample cuts at the look's one cut.
 */
export function cutOfSample(index: number, count: number, one: number): number {
  return count <= 1 ? one : (index + 0.5) / count;
}

/** Sets the cut of every card under a root, and hands back the way to put each as it was. */
export function cutCards(root: THREE.Object3D, cut: number): () => void {
  const were: [THREE.Material, number][] = [];
  root.traverse((o) => {
    const own = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
    for (const material of Array.isArray(own) ? own : own ? [own] : []) {
      if (material.userData[CARD] !== true || were.some(([m]) => m === material)) continue;
      were.push([material, material.alphaTest]);
      material.alphaTest = cut;
    }
  });
  return () => {
    for (const [material, was] of were) material.alphaTest = was;
  };
}

/** Puts the read sheets on a surface of the look: the colour under its moss and wet, the normal and the height in place of its made grain. */
export function laySheets(material: THREE.MeshStandardMaterial, entry: SheetEntry, read: ReadSheets, numbers: SheetNumbers): void {
  const { colour, normal, height } = read;
  for (const sheet of [colour, normal, height]) {
    if (!sheet) continue;
    sheet.wrapS = THREE.RepeatWrapping;
    sheet.wrapT = THREE.RepeatWrapping;
    sheet.anisotropy = numbers.anisotropy;
    sheet.needsUpdate = true;
  }
  if (colour) {
    colour.colorSpace = THREE.SRGBColorSpace;
    material.map = colour;
    if (entry.alpha) {
      // A card: cut by the sheet's alpha, seen from both sides, and its shadow cut the same way.
      material.alphaTest = numbers.alphaCut01;
      material.side = THREE.DoubleSide;
      material.userData[CARD] = true;
    }
  }
  if (normal) {
    normal.colorSpace = THREE.NoColorSpace;
    material.normalMap = normal;
  }
  if (height) {
    // The height lies where three keeps a bump: the surface reads it there (./surfaces.ts).
    height.colorSpace = THREE.NoColorSpace;
    material.bumpMap = height;
  }
  material.needsUpdate = true;
}

/** The holders of a surface's second set of sheets, where the surface was made for a mesh that has the field: else null. */
export function secondOf(material: THREE.MeshStandardMaterial): SecondSheets | null {
  return (material.userData[SECOND_SHEETS] as SecondSheets | undefined) ?? null;
}

/**
 * Puts the read sheets of the second set on a surface of the look that was made for a mesh with the field: each kind
 * that was read is laid as the first set's is (the colour as sRGB, the normal and the height as they are, each
 * tiling) and counts from then on; a kind that was not read stays out, and the first set stands there. A surface made
 * for a mesh without the field takes none.
 */
export function laySecond(material: THREE.MeshStandardMaterial, read: ReadSheets, numbers: SheetNumbers): void {
  const second = secondOf(material);
  if (second === null) return;
  const lay = (sheet: THREE.Texture | null, space: THREE.ColorSpace, holder: { value: THREE.Texture }): number => {
    if (!sheet) return 0;
    sheet.wrapS = THREE.RepeatWrapping;
    sheet.wrapT = THREE.RepeatWrapping;
    sheet.anisotropy = numbers.anisotropy;
    sheet.colorSpace = space;
    sheet.needsUpdate = true;
    holder.value = sheet;
    return 1;
  };
  second.has.value.set(lay(read.colour, THREE.SRGBColorSpace, second.colour), lay(read.normal, THREE.NoColorSpace, second.normal), lay(read.height, THREE.NoColorSpace, second.height));
}

/** Why a folder of models stands in `Sheets.without` when no unit of the config names a table for it. */
export const NO_TABLE = 'no unit names a table of models for this folder';

/** Finds, loads and lays the sheets of the surfaces of built models, each file once. */
export class Sheets {
  /** Every sheet or table that could not be read or was named wrongly, with why: its surface keeps the look's own made grain. */
  readonly without: { file: string; why: string }[] = [];
  private readonly tables = new Map<string, Promise<unknown>>();
  private readonly pictures = new Map<string, Promise<THREE.Texture | null>>();
  private readonly spares = new Map<string, Promise<THREE.Texture | null>>();
  private readonly ready = new Map<string, THREE.Texture>();
  private readonly prepared = new Map<string, unknown>();
  private readonly onTheWay = new Set<Promise<void>>();

  /**
   * `unitTables` are the tables the units themselves name (`units.<unit>.build.models` of the config), each a path
   * from the root of the repo: a model in the folder of one, or in a folder under it, is read by that table. A model in any other folder has
   * no table: nothing is asked for it, its surfaces keep the look's own made grain, and its folder stands in
   * `without` once (the lead's ruling of Dec 3, 2026, 4:21 PM MT: the look file names no table of its own).
   */
  constructor(private readonly loader: SheetLoader, private readonly numbers: SheetNumbers, private readonly unitTables: readonly string[] = []) {
    for (const table of unitTables) {
      if (typeof table !== 'string' || !PLAIN_NAME.test(table.slice(table.lastIndexOf('/') + 1))) throw new Error(`A unit names ${JSON.stringify(table)} as the table of its models: its last part is no plain file name.`);
    }
  }

  /**
   * The table a unit names for the model `file`: the one in the file's own folder, or else the nearest one in a
   * folder above it (a unit's smaller set of models lies in a folder under its table's, and wears the same sheets;
   * the lead's ruling of Dec 4, 2026, 2:51 AM MT). `up` is how many letters of the file's folder lie under the
   * table's folder. Null where no unit names one.
   */
  private unitTableOf(file: string): { name: string; up: number } | null {
    const within = file.slice(0, file.lastIndexOf('/') + 1);
    let found: { name: string; up: number } | null = null;
    for (const table of this.unitTables) {
      const at = table.slice(0, table.lastIndexOf('/') + 1);
      if (!within.startsWith(at)) continue;
      const up = within.length - at.length;
      if (found === null || up < found.up) found = { name: table.slice(at.length), up };
    }
    return found;
  }

  /** The name of the table that holds the sheets of the model `file`: the one a unit names in the file's own folder or, where that has none, in the nearest folder above it; null where no unit names one. */
  tableNameOf(file: string): string | null {
    return this.unitTableOf(file)?.name ?? null;
  }

  /** The folder, as the site serves it and with its last slash, of the table of the model `file` and of the sheets the table names; null where no unit names one or the file is none the drawer would load. */
  tableFolderOf(file: string): string | null {
    const own = folderOfModel(file);
    const table = this.unitTableOf(file);
    return own === null || table === null || table.up > own.length ? null : own.slice(0, own.length - table.up);
  }

  private table(folder: string, name: string): Promise<unknown> {
    const address = folder + name;
    let have = this.tables.get(address);
    if (!have) {
      have = this.loader.table(address).catch((e: unknown) => {
        this.without.push({ file: address, why: String((e as Error)?.message ?? e).split('\n')[0] });
        return null;
      });
      this.tables.set(address, have);
    }
    return have;
  }

  private async readPicture(address: string): Promise<THREE.Texture> {
    const sheet = await this.loader.picture(address);
    this.ready.set(address, sheet);
    return sheet;
  }

  private picture(address: string): Promise<THREE.Texture | null> {
    let have = this.pictures.get(address);
    if (!have) {
      // Share a pending spare. A failed one has not used the visible surface's one real read.
      const spare = this.spares.get(address);
      const work = spare ? spare.then((sheet) => sheet ?? this.readPicture(address)) : this.readPicture(address);
      have = work.catch((e: unknown) => {
        this.without.push({ file: address, why: String((e as Error)?.message ?? e).split('\n')[0] });
        return null;
      });
      this.pictures.set(address, have);
    }
    return have;
  }

  /**
   * Read sheets for a later model from a table already requested by a visible one. No new tables,
   * materials or placements. Use the same file override and original names as dress, not the look's
   * wear names. A spare never holds settled() or reports a missing sheet on the visitor's behalf.
   */
  async warm(file: string, source: THREE.Object3D, signal?: AbortSignal): Promise<void> {
    if (signal?.aborted) return;
    const beside = this.tableFolderOf(file), name = this.tableNameOf(file);
    if (beside === null || name === null) return;
    const reading = this.tables.get(beside + name);
    if (!reading) return;
    const table = await reading;
    if (!table || signal?.aborted) return;
    const names = new Map<string, boolean>();
    source.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      const field = Boolean(mesh.geometry.getAttribute(FIELD_ATTRIBUTE));
      for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
        names.set(material.name, field || names.get(material.name) === true);
      }
    });
    this.prepared.set(file, table);
    const needed = new Set<string>();
    for (const [named, field] of names) {
      let entry: SheetEntry | null;
      try {
        entry = sheetsOf(table, named, file);
      } catch {
        // Only dress diagnoses a malformed row, and only when that surface is actually requested.
        continue;
      }
      if (!entry) continue;
      for (const set of [entry, field ? entry.second : undefined]) {
        if (!set) continue;
        for (const sheet of [set.colour, set.normal, set.height]) if (sheet) needed.add(beside + sheet);
      }
    }
    for (const address of needed) {
      if (this.pictures.has(address) || this.spares.has(address)) continue;
      this.spares.set(address, this.readPicture(address).catch(() => null));
    }
    await Promise.all([...needed].map((address) => this.spares.get(address) ?? this.pictures.get(address)));
  }

  /** Bind already prepared sheets in this draw. Ordinary reads retain their asynchronous path. */
  dress(file: string, material: THREE.MeshStandardMaterial, named: string = material.name): void {
    const folder = folderOfModel(file);
    if (folder === null) return;
    const tableName = this.tableNameOf(file);
    const beside = this.tableFolderOf(file);
    if (tableName === null || beside === null) {
      if (!this.without.some((w) => w.file === folder)) this.without.push({ file: folder, why: NO_TABLE });
      return;
    }
    const bind = async (table: unknown): Promise<void> => {
      const entry = sheetsOf(table, named, file);
      if (entry === null) return;
      const one = (name: string | null) => name === null ? null :
        this.ready.get(beside + name) ?? this.picture(beside + name);
      const other = entry.second && secondOf(material) !== null ? entry.second : null;
      const all = [
        one(entry.colour), one(entry.normal), one(entry.height),
        one(other?.colour ?? null), one(other?.normal ?? null), one(other?.height ?? null),
      ];
      // Even awaiting an already resolved promise would leave the first strike without its cut ends.
      const [colour, normal, height, colour2, normal2, height2] =
        all.every((item): item is THREE.Texture | null => !(item instanceof Promise)) ? all : await Promise.all(all);
      laySheets(material, entry, { colour, normal, height }, this.numbers);
      const tile = tileOf(table, named, file);
      if (tile) material.userData[TILE_KEY] = tile;
      else delete material.userData[TILE_KEY];
      if (other) laySecond(material, { colour: colour2, normal: normal2, height: height2 }, this.numbers);
    };
    const pending = this.prepared.has(file) ? bind(this.prepared.get(file)) : this.table(beside, tableName).then(bind);
    const work = pending
      .catch((e: unknown) => {
        this.without.push({ file: beside + tableName, why: String((e as Error)?.message ?? e).split('\n')[0] });
      })
      .finally(() => {
        this.onTheWay.delete(work);
      });
    this.onTheWay.add(work);
  }

  /** Resolves once nothing of the sheets is on its way. It never rejects: what failed is in `without`. */
  async settled(): Promise<void> {
    while (this.onTheWay.size > 0) await Promise.all([...this.onTheWay]);
  }
}

/** The loader of the page: tables and pictures from the site's own address. */
export function pageSheets(base: string): SheetLoader {
  const pictures = new THREE.TextureLoader();
  return {
    table: async (address) => {
      const got = await fetch(new URL(address, base).href);
      // A folder with no table has no sheets: its models wear what their own files hold and the look's made grain.
      if (got.status === NOT_FOUND) return null;
      if (!got.ok) throw new Error(`${address}: ${got.status}`);
      return got.json();
    },
    picture: (address) => pictures.loadAsync(new URL(address, base).href),
  };
}
