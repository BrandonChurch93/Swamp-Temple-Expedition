// How old the built site is beside what it is built from. A tool that draws the built page draws the
// site as it lies in dist/: where a file the build reads was changed after the build, the picture shows
// the code of before. This reads the files' own times (never the clock) and names what is newer.
// Nothing here reaches a pixel: it says whether a look is of the working copy, and a look that is not is refused.
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { mountainTime } from './config.mjs';

// The page of the built site: the build writes it last of all, with every file beside it.
export const SITE_PAGE = 'dist/index.html';
// What `npm run build` reads (vite.config.ts): the page, the build's own file, the packages' pins, the
// source and what ships from the public folder as it lies. The config's own file names the rest.
export const SITE_FOLDERS = ['src', 'public'];
export const SITE_FILES = ['index.html', 'vite.config.ts', 'package.json', 'package-lock.json', 'config/showcase.json'];

/** The files of the config that the build reads whole, by the keys that name them. A key that is absent names none. */
export function siteFilesOfConfig(config) {
  const named = [config?.world?.layout?.path, config?.world?.inventory?.path, config?.elevenlabs?.list?.file, config?.look?.file];
  return named.filter((path) => typeof path === 'string' && path.length > 0);
}

function filesUnder(root, folder) {
  if (!existsSync(join(root, folder))) return [];
  return readdirSync(join(root, folder), { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? filesUnder(root, `${folder}/${entry.name}`) : [`${folder}/${entry.name}`]));
}

/**
 * The built site's time and every file it is built from that is newer than it.
 * Null where no site is built. `newer` holds paths from the root, the newest first; `builtAt` is for people.
 */
export function siteAge(root, config) {
  const page = join(root, SITE_PAGE);
  if (!existsSync(page)) return null;
  const builtMs = statSync(page).mtimeMs;
  const inputs = [...new Set([...SITE_FILES, ...siteFilesOfConfig(config), ...SITE_FOLDERS.flatMap((folder) => filesUnder(root, folder))])].filter((path) => existsSync(join(root, path)));
  const newer = inputs
    .map((path) => ({ path, ms: statSync(join(root, path)).mtimeMs }))
    .filter((file) => file.ms > builtMs)
    .sort((a, b) => b.ms - a.ms || (a.path < b.path ? -1 : 1))
    .map((file) => file.path);
  return { page: SITE_PAGE, builtAt: mountainTime(new Date(builtMs)), inputs: inputs.length, newer };
}

/** One line of what is newer than the site: the first few by name, the rest by count. */
export function newerWords(newer, shown = 3) {
  const names = newer.slice(0, shown).join(', ');
  return newer.length > shown ? `${names} and ${newer.length - shown} more` : names;
}
