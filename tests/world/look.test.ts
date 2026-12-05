// The look file (config/look.json) as the code reads it (src/world/look.ts): every key is there with its note,
// the light groups are the config's and no other, and each area of the layout has its exposure. A file that
// lacks one of these is a loud failure, never a silent default.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { marchStepsOf, readLook } from '../../src/world/look.ts';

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
    expect(marchStepsOf(look.fog)).toBeGreaterThanOrEqual(1);
  });

  it('gives the fog\'s march one whole number of steps under each tier\'s name and no other, the most at the tier with the most samples, and that one where no name is handed', () => {
    const tiers = Object.entries((readRawConfig(root) as unknown as { tiers: Record<string, unknown> }).tiers)
      .filter((e): e is [string, { samples: number }] => typeof e[1] === 'object' && e[1] !== null && typeof (e[1] as { samples?: unknown }).samples === 'number');
    const look = readLook(raw(), groups, areaIds);
    expect(Object.keys(look.fog.marchStepsByTier).sort()).toEqual(tiers.map(([name]) => name).sort());
    const best = tiers.reduce((a, b) => (b[1].samples > a[1].samples ? b : a))[0];
    for (const [name] of tiers) {
      expect(Number.isInteger(marchStepsOf(look.fog, name))).toBe(true);
      if (name !== best) expect(marchStepsOf(look.fog, name)).toBeLessThan(marchStepsOf(look.fog, best));
    }
    // A caller that hands no name (a page of an older engine) marches as the best tier does: never fewer steps.
    expect(marchStepsOf(look.fog)).toBe(marchStepsOf(look.fog, best));
    expect(() => marchStepsOf(look.fog, `${best}-unknown`)).toThrow(/gives no steps of the fog's march to the tier/);
    const half = raw();
    (half.fog.marchStepsByTier as Record<string, number>)[best] = 0.5;
    expect(() => readLook(half, groups, areaIds)).toThrow(/not a whole number/);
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

  it('fails loudly on a wake\'s share of the bright bank that is no share', () => {
    expect(readLook(raw(), groups, areaIds).water.wakeGlint01).toBe((raw().water as { wakeGlint01: number }).wakeGlint01);
    for (const bad of [-0.1, 1.1]) {
      const file = raw();
      (file.water as { wakeGlint01: number }).wakeGlint01 = bad;
      expect(() => readLook(file, groups, areaIds)).toThrow(/wakeGlint01.*a share is 0 to 1/);
    }
  });

  it('says of every number that it is the build\'s starting number', () => {
    const walk = (o: Record<string, unknown>, path: string): void => {
      for (const [k, v] of Object.entries(o)) {
        if (k === 'note') continue;
        if (k.endsWith('Note')) {
          expect(String(v), `${path}.${k}`).toMatch(/the build's starting number/i);
        } else if (v && typeof v === 'object' && !Array.isArray(v)) {
          // A table of one number a name (an area's id, a tier's name) has one note for the table.
          if (k !== 'byArea' && k !== 'marchStepsByTier') walk(v as Record<string, unknown>, `${path}.${k}`);
        } else {
          expect(typeof o[`${k}Note`], `${path}.${k} has no note`).toBe('string');
        }
      }
    };
    walk(raw(), 'look');
  });
});
