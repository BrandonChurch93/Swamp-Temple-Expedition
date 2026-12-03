// The look file (config/look.json) as the code reads it (src/world/look.ts): every key is there with its note,
// the light groups are the config's and no other, and each area of the layout has its exposure. A file that
// lacks one of these is a loud failure, never a silent default.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { readLook } from '../../src/world/look.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const raw = () => read(config.look.file) as Record<string, Record<string, unknown>>;
const areaIds = (read(config.world.layout.path).areas as { id: string | number }[]).map((a) => String(a.id));
const groups = config.look.lightGroups;

describe('the look file', () => {
  it('is read whole: the groups of the config, an exposure for each area, and numbers throughout', () => {
    const look = readLook(raw(), groups, areaIds);
    expect(Object.keys(look.lightGroups)).toEqual(groups);
    expect(Object.keys(look.exposure.byArea).sort()).toEqual([...areaIds].sort());
    for (const g of groups) {
      expect(look.lightGroups[g].strength).toBeGreaterThan(0);
      expect(look.lightGroups[g].colour).toHaveLength(3);
    }
    expect(look.fog.marchSteps).toBeGreaterThanOrEqual(1);
  });

  it('has no fill group, and says so when one is added', () => {
    const data = raw();
    (data.lightGroups as Record<string, unknown>).fill = { strength: 1, strengthNote: 'x', colour: [1, 1, 1], colourNote: 'x' };
    expect(() => readLook(data, groups, areaIds)).toThrow(/no fill group/);
  });

  it('fails loudly on a key that is not there', () => {
    const data = raw();
    delete data.fog.densityPerM;
    expect(() => readLook(data, groups, areaIds)).toThrow(/look\.fog\.densityPerM/);
  });

  it('fails loudly on a number without its note', () => {
    const data = raw();
    delete data.fog.densityPerMNote;
    expect(() => readLook(data, groups, areaIds)).toThrow(/no note beside `look\.fog\.densityPerM`/);
  });

  it('fails loudly on an area without an exposure, and on an exposure for no area', () => {
    const lacking = raw();
    delete (lacking.exposure.byArea as Record<string, number>)[areaIds[0]];
    expect(() => readLook(lacking, groups, areaIds)).toThrow(/Each area has one/);
    const extra = raw();
    (extra.exposure.byArea as Record<string, number>)['no such area'] = 1;
    expect(() => readLook(extra, groups, areaIds)).toThrow(/Each area has one/);
  });

  it('says of every number that it is the build\'s starting number', () => {
    const walk = (o: Record<string, unknown>, path: string): void => {
      for (const [k, v] of Object.entries(o)) {
        if (k === 'note') continue;
        if (k.endsWith('Note')) {
          expect(String(v), `${path}.${k}`).toMatch(/the build's starting number/i);
        } else if (v && typeof v === 'object' && !Array.isArray(v)) {
          if (k !== 'byArea') walk(v as Record<string, unknown>, `${path}.${k}`);
        } else {
          expect(typeof o[`${k}Note`], `${path}.${k} has no note`).toBe('string');
        }
      }
    };
    walk(raw(), 'look');
  });
});
