// The spider's unit names the table of its built models (`units.spider.build.models` of config/showcase.json; the
// lead's note n2483, Dec 4, 2026): the table lies where the key says, the look reads it among the units' tables
// (src/world/config-paths.ts names the key), and it names no sheets, the spider's one material having none of its
// own. The check is shown failing on broken copies.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { configPaths } from '../../src/world/config-paths.ts';
import { unitTablesOf } from '../../src/world/index.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { units: Record<string, { build?: { models?: string; modelsNote?: string } }> };
const KEY = 'units.spider.build.models';

/** What is wrong with the spider's table as the look would read it through a list of the config's paths. */
function tableFaults(paths: readonly string[], path: string | undefined, text: (path: string) => string | null): string[] {
  if (path === undefined) return ['the unit names no table.'];
  const faults: string[] = [];
  if (!unitTablesOf(config, paths).includes(path)) faults.push('the look does not read the table: its list of paths does not name the key.');
  const raw = text(path);
  if (raw === null) return [...faults, `no file lies at ${path}.`];
  const maps = (JSON.parse(raw) as { maps?: unknown }).maps;
  if (typeof maps !== 'object' || maps === null || Array.isArray(maps)) faults.push('the table has no `maps`.');
  else if (Object.keys(maps).length > 0) faults.push(`the table names sheets for ${Object.keys(maps).join(', ')} and the spider has none.`);
  return faults;
}

describe('the spider names the table of its built models', () => {
  const build = config.units.spider.build;
  const onDisk = (path: string) => (existsSync(resolve(root, path)) ? readFileSync(resolve(root, path), 'utf8') : null);

  it('the key holds a path with its note, the table lies there beside the spider\'s built body and names no sheets, and the look reads it', () => {
    expect(build?.models).toBe('public/models/spider/models.json');
    expect(build?.modelsNote).toContain("The build's starting number (addendum 005, rule 23)");
    expect(configPaths.filter((p) => p === KEY).length).toBe(1);
    expect(tableFaults(configPaths, build?.models, onDisk)).toEqual([]);
  });

  it('broken: a list of paths without the key, a path where no file lies, a table without maps and one that names sheets all fail', () => {
    expect(tableFaults(configPaths.filter((p) => p !== KEY), build?.models, onDisk).join(' ')).toMatch(/does not name the key/);
    expect(tableFaults(configPaths, build?.models, () => null).join(' ')).toMatch(/no file lies/);
    expect(tableFaults(configPaths, build?.models, () => '{}').join(' ')).toMatch(/has no `maps`/);
    expect(tableFaults(configPaths, build?.models, () => '{"maps": {"spider-hair-and-fangs": {"colour": "a.png"}}}').join(' ')).toMatch(/names sheets for spider-hair-and-fangs/);
    expect(tableFaults(configPaths, undefined, onDisk)).toEqual(['the unit names no table.']);
  });
});
