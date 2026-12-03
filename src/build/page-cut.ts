// The keys of config/showcase.json that the folders' code reads on the page (addendum 005, rule 9; the lead's
// ruling of Dec 3, 2026; the head comment of src/core/draw.ts). A folder names them in one file,
// `config-paths.ts`, at its top: `export const configPaths: readonly string[]`, which imports nothing.
// The build gathers those files by their place and cuts the config to the union of their lists. Node only.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { transformWithOxc } from 'vite';

/** The name of a folder's file. */
export const CONFIG_PATHS_FILE = 'config-paths.ts';

/**
 * The bridge until a folder has its list (the lead's ruling, Dec 3, 2026; addendum 006, rule 15): for a folder
 * whose code reads the config on the page and that has no `config-paths.ts` yet, the paths the page carries for
 * it, each an open item. No folder needs a line today: src/walk/ has its own list (src/walk/config-paths.ts), and
 * tests/core/config-paths.test.ts holds that the walk makes the same state from the page's cut as from the whole
 * config. A folder with a `config-paths.ts` of its own is cut by its list, and a line here for it no longer counts.
 */
export const UNTIL_A_LIST: Record<string, readonly string[]> = {};

/** Every `config-paths.ts` at the top of a folder of `src/`, or of a folder one deeper (a unit, a creature), in the order of their paths. */
export function findConfigPathFiles(root: string): string[] {
  const src = join(root, 'src');
  const out: string[] = [];
  const folders = (dir: string) => readdirSync(dir).sort().map((name) => join(dir, name)).filter((path) => statSync(path).isDirectory());
  const own = (dir: string) => {
    const file = join(dir, CONFIG_PATHS_FILE);
    try {
      if (statSync(file).isFile()) out.push(file);
    } catch {
      // No list in this folder.
    }
  };
  for (const folder of folders(src)) {
    own(folder);
    for (const deeper of folders(folder)) own(deeper);
  }
  return out;
}

/** What a folder's config-paths.ts exports: its types are stripped and it is imported alone, which is why it may import nothing. */
export async function loadAlone(file: string, text: string): Promise<Record<string, unknown>> {
  const { code } = await transformWithOxc(text, file);
  return (await import(/* @vite-ignore */ `data:text/javascript;base64,${Buffer.from(code).toString('base64')}`)) as Record<string, unknown>;
}

/** The folder of `src/` a file belongs to: `walk`, `scenes`, `hands`. */
export const folderOf = (root: string, file: string): string => relative(join(root, 'src'), file).split(sep)[0];

/**
 * The lists of every folder, by folder. `load` gives what a file exports (the build strips its types and
 * imports it alone). A file with no list named `configPaths`, or with an entry that is no path, fails loudly.
 */
export async function gatherConfigPaths(root: string, load: (file: string, text: string) => Promise<Record<string, unknown>> = loadAlone): Promise<Record<string, string[]>> {
  const out: Record<string, string[]> = {};
  for (const file of findConfigPathFiles(root)) {
    const where = relative(root, file).split(sep).join('/');
    const text = readFileSync(file, 'utf8');
    if (/^\s*import\s/m.test(text)) throw new Error(`${where} imports another file: it holds its list and nothing else, because the build reads it alone (src/core/draw.ts, the head comment).`);
    const list = (await load(file, text)).configPaths;
    if (!Array.isArray(list) || !list.every((p) => typeof p === 'string' && /^[A-Za-z0-9_]+(\.[A-Za-z0-9_]+)*$/.test(p))) {
      throw new Error(`${where} exports no list named \`configPaths\` of paths of keys joined by dots (src/core/draw.ts, the head comment).`);
    }
    const folder = folderOf(root, file);
    out[folder] = [...(out[folder] ?? []), ...(list as string[])];
  }
  return out;
}

/** The paths the page carries for the folders: each folder's own list, or its line of UNTIL_A_LIST while it has none. In order, each once. */
export function pathsForFolders(lists: Record<string, readonly string[]>, untilAList: Record<string, readonly string[]> = UNTIL_A_LIST): string[] {
  const all = [...Object.entries(untilAList).flatMap(([folder, paths]) => (lists[folder] ? [] : paths)), ...Object.keys(lists).sort().flatMap((folder) => lists[folder])];
  return [...new Set(all)].sort();
}

const isRecord = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);

/** What of an object the cut keeps: all of it, or these keys of it. */
type Kept = true | { [key: string]: Kept };

/**
 * Cuts the whole config to these paths. The keys of the cut stand in the order the config has them, whatever the
 * order of the paths, so that code that goes through an object's keys meets them as it would in the whole config.
 * A path the config lacks fails loudly, naming the path.
 */
export function cutToPaths(whole: unknown, paths: readonly string[]): Record<string, unknown> {
  const kept: { [key: string]: Kept } = {};
  const missing: string[] = [];
  for (const path of paths) {
    const parts = path.split('.');
    let from: unknown = whole;
    for (const part of parts) from = isRecord(from) && Object.hasOwn(from, part) ? from[part] : undefined;
    if (from === undefined) {
      missing.push(path);
      continue;
    }
    let into = kept;
    let whole_ = false;
    for (const part of parts.slice(0, -1)) {
      // A shorter path already carries this object whole: nothing to add.
      if (into[part] === true) { whole_ = true; break; }
      if (!Object.hasOwn(into, part)) into[part] = {};
      into = into[part] as { [key: string]: Kept };
    }
    if (!whole_) into[parts[parts.length - 1]] = true;
  }
  if (missing.length) throw new Error(`config/showcase.json lacks ${missing.map((p) => `\`${p}\``).join(', ')}, which a folder's list of the keys it reads names.`);
  const copy = (from: Record<string, unknown>, keep: { [key: string]: Kept }): Record<string, unknown> => {
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(from)) {
      if (!Object.hasOwn(keep, key)) continue;
      const k = keep[key];
      out[key] = k === true ? from[key] : copy(from[key] as Record<string, unknown>, k);
    }
    return out;
  };
  return copy(whole as Record<string, unknown>, kept);
}
