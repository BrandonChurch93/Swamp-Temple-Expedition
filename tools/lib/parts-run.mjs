// The part of `npm run parts` that touches the disk: the repo as the gathering reads it, and the register as it stands.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { rootPath } from './config.mjs';
import { sha256OfFile } from './record.mjs';
import { gatherParts, partsSettings, registerText } from './parts-core.mjs';

/** The files of the repo, from its root, as `gatherParts` asks for them. */
export function repoOnDisk() {
  const isFolder = (path) => existsSync(rootPath(path)) && statSync(rootPath(path)).isDirectory();
  return {
    exists: (path) => existsSync(rootPath(path)) && statSync(rootPath(path)).isFile(),
    isFolder,
    read: (path) => { try { return readFileSync(rootPath(path), 'utf8'); } catch { return null; } },
    sha256: (path) => sha256OfFile(rootPath(path)),
    folders: (path) => (isFolder(path) ? readdirSync(rootPath(path), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort() : []),
  };
}

/**
 * Gathers the register from the repo on disk. Returns the settings, the register as it would be written
 * (`text`), the faults, the waiting units, and whether the file on disk reads the same (`same`).
 */
export function readParts(config, repo = repoOnDisk()) {
  const settings = partsSettings(config);
  const onDisk = repo.read(settings.register);
  let before = null;
  try { before = onDisk === null ? null : JSON.parse(onDisk); } catch { before = null; }
  const head = { about: before?.about ?? null, started: before?.started ?? null, marks: before?.marks ?? null };
  const got = gatherParts({ settings, repo, before, head });
  const text = registerText(got.register);
  return { settings, ...got, text, onDisk, same: onDisk === text };
}
