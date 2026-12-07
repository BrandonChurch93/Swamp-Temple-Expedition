// The surface a unit's built models wear in place of the one their files name (`surfaces.wearByUnit` of the look
// file; src/world/look.ts, src/world/surfaces.ts wornName, src/world/outside.ts dressModel, src/world/index.ts):
// a place's own bark where the maker's files still name the shared one. The gate's roots are baked on the pale
// bark of the temple's inner roots; beside S05 they are dark warm brown.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { makeLook } from '../../src/world/index.ts';
import { readLook } from '../../src/world/look.ts';
import { surfaceNames, wornName } from '../../src/world/surfaces.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { seed: number; units: Record<string, unknown>; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number }[] };
const areaIds = layout.areas.map((a) => String(a.id));
const lookFile = read(config.look.file);
const look = readLook(lookFile, config.look.lightGroups, areaIds);
const names = surfaceNames(look);

type Choice = { wears: string; wearsNote: string };
type UnitRow = Record<string, Choice>;
const file = lookFile.surfaces.wearByUnit as Record<string, UnitRow> & { note: string };
const units = Object.keys(file).filter((k) => typeof file[k] === 'object');
const sum = (c: readonly number[]) => c[0] + c[1] + c[2];

describe('the surface a unit\'s models wear in place of the one their files name', () => {
  it('is a table of the look file: each row a unit of the config, each name in it a surface the look has, worn as another one, with its note', () => {
    expect(typeof file.note).toBe('string');
    expect(file.note.length).toBeGreaterThan(0);
    expect(units.length).toBeGreaterThan(0);
    expect(Object.keys(look.surfaces.wearByUnit)).toEqual(units);
    for (const unit of units) {
      // The unit is one of the config's, by its own name there.
      expect(Object.keys(config.units), unit).toContain(unit);
      const from = Object.keys(file[unit]).filter((k) => typeof file[unit][k] === 'object');
      expect(from.length, unit).toBeGreaterThan(0);
      expect(Object.keys(look.surfaces.wearByUnit[unit]), unit).toEqual(from);
      for (const name of from) {
        const { wears, wearsNote } = file[unit][name];
        expect(names, name).toContain(name);
        expect(names, wears).toContain(wears);
        expect(wears, name).not.toBe(name);
        // A surface is worn as it stands: the row sends none on to a third.
        expect(from, wears).not.toContain(wears);
        expect(typeof wearsNote, name).toBe('string');
        expect(wearsNote.length, name).toBeGreaterThan(0);
        expect(look.surfaces.wearByUnit[unit][name], name).toBe(wears);
      }
    }
  });

  it('gives the name the file gives where the unit has no row or the row does not hold it, and the row\'s surface where it does', () => {
    for (const unit of units) {
      const row = look.surfaces.wearByUnit[unit];
      for (const name of names) expect(wornName(row, name), name).toBe(Object.hasOwn(row, name) ? row[name] : name);
      for (const name of Object.keys(row)) expect(wornName(null, name), name).toBe(name);
    }
    // A name of the language's own (every object has it) is no row.
    expect(wornName({}, 'constructor')).toBe('constructor');
  });

  it('dresses the gate\'s roots, which their files name as the pale bark of the temple\'s roots, in a bark that is darker and warmer; the same name in another unit stays pale', () => {
    const unit = units[0];
    const row = look.surfaces.wearByUnit[unit];
    const from = Object.keys(row)[0];
    const pale = look.surfaces.byName[from];
    const worn = look.surfaces.byName[row[from]];
    // Beside S05 the roots over the gate are dark warm brown; the lead: "the roots read pale".
    expect(sum(worn.colour)).toBeLessThan(0.75 * sum(pale.colour));
    expect(worn.colour[0] / worn.colour[2]).toBeGreaterThan(1.5 * (pale.colour[0] / pale.colour[2]));
    expect(worn.colour[0]).toBeGreaterThan(worn.colour[1]);
    expect(worn.colour[1]).toBeGreaterThan(worn.colour[2]);
    // Less of the pale lichen stands on it.
    expect(worn.lichen01).toBeLessThan(pale.lichen01);

    const hook = makeLook({ config, layout, inventory: null, lookFile }, null);
    const mesh = (name: string) => new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ name }));
    const other = names.find((name) => !Object.hasOwn(row, name) && name !== row[from]) as string;
    const [root, stone] = [mesh(from), mesh(other)];
    hook.dressModel({ is: 'model', unit, part: 'a part of the unit', standIn: false }, new THREE.Group().add(root, stone));
    expect((root.material as THREE.Material).name).toBe(row[from]);
    expect((stone.material as THREE.Material).name).toBe(other);
    // Another unit of the config, with no row: the file's name is worn as it stands.
    const elsewhere = Object.keys(config.units).find((u) => !units.includes(u)) as string;
    expect(typeof elsewhere).toBe('string');
    const inner = mesh(from);
    hook.dressModel({ is: 'model', unit: elsewhere, part: 'a part of another unit', standIn: false }, inner);
    expect((inner.material as THREE.Material).name).toBe(from);
    // A thing that names no unit (a stand-in's own shape) too.
    const bare = mesh(from);
    hook.dressModel(null, bare);
    expect((bare.material as THREE.Material).name).toBe(from);
  });

  it('is refused by the look file\'s reader where a name or the surface worn is not the look\'s, a name wears itself, a row sends a surface on, a row is empty or a note is', () => {
    const broken = (change: (row: UnitRow, all: Record<string, UnitRow>) => void) => {
      const o = read(config.look.file);
      change(o.surfaces.wearByUnit[units[0]], o.surfaces.wearByUnit);
      return () => readLook(o, config.look.lightGroups, areaIds);
    };
    const first = Object.keys(look.surfaces.wearByUnit[units[0]])[0];
    const third = names.find((name) => name !== first && name !== look.surfaces.wearByUnit[units[0]][first]) as string;
    expect(broken((row) => { row[first].wears = 'a surface that is not there'; })).toThrow(/wearByUnit.*a surface that is not there.*no surface of that name/);
    expect(broken((row) => { row['a surface that is not there'] = { ...row[first] }; })).toThrow(/wearByUnit.*a surface that is not there.*no surface of that name/);
    expect(broken((row) => { row[first].wears = first; })).toThrow(/wear itself/);
    expect(broken((row) => { row[row[first].wears] = { wears: third, wearsNote: 'a second step' }; })).toThrow(/sends on to another surface/);
    expect(broken((row) => { row[first].wearsNote = ''; })).toThrow(/wearsNote/);
    expect(broken((row) => { delete row[first]; })).toThrow(/names no surface/);
    expect(broken((_, all) => { delete (all as Record<string, unknown>)[units[0]]; })).not.toThrow();
    expect(broken(() => {})).not.toThrow();
  });
});
