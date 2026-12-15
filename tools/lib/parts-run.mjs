// The part of `npm run parts` that touches the disk: the repo as the gathering reads it, and the register as it stands.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { rootPath } from './config.mjs';
import { sha256OfFile } from './record.mjs';
import { gatherParts, partsSettings, registerText } from './parts-core.mjs';

/** The paths git tracks, from the root of the repo, as a set; null where git gives no answer. `run` is for tests. */
export function trackedFiles(run = (args) => spawnSync('git', args, { cwd: rootPath(), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })) {
  let got;
  try { got = run(['ls-files', '-z']); } catch { return null; }
  if (!got || got.status !== 0 || typeof got.stdout !== 'string') return null;
  return new Set(got.stdout.split('\0').filter(Boolean));
}

/**
 * Whether a commit is one git knows that lies behind the head of the tree: true, false, or null where git gave no
 * answer. `run` is for tests.
 */
export function commitBehindHead(commit, run = (args) => spawnSync('git', args, { cwd: rootPath(), encoding: 'utf8' })) {
  let got;
  try { got = run(['merge-base', '--is-ancestor', `${commit}^{commit}`, 'HEAD']); } catch { return null; }
  if (!got || typeof got.status !== 'number') return null;
  return got.status === 0;
}

/**
 * Whether a commit lies in another (is the same, or an ancestor of it): true, false, or null where git cannot tell
 * (a commit it does not know, or no answer). `run` is for tests.
 */
export function commitWithin(commit, of, run = (args) => spawnSync('git', args, { cwd: rootPath(), encoding: 'utf8' })) {
  let got;
  try { got = run(['merge-base', '--is-ancestor', `${commit}^{commit}`, `${of}^{commit}`]); } catch { return null; }
  return got && got.status === 0 ? true : got && got.status === 1 ? false : null;
}

/** The files of the repo, from its root, as `gatherParts` asks for them. */
export function repoOnDisk({ tracked = trackedFiles, behindHead = commitBehindHead, within = commitWithin } = {}) {
  const isFolder = (path) => existsSync(rootPath(path)) && statSync(rootPath(path)).isDirectory();
  let known;
  return {
    tracked: (path) => { if (known === undefined) known = tracked(); return known === null ? null : known.has(path); },
    // For the mark of an ended part (addendum 012, rule 7): the files git tracks under a folder, and whether a commit lies behind the head.
    trackedUnder: (folder) => { if (known === undefined) known = tracked(); return known === null ? null : [...known].filter((path) => path.startsWith(`${folder}/`)).sort(); },
    behindHead,
    within,
    exists: (path) => existsSync(rootPath(path)) && statSync(rootPath(path)).isFile(),
    isFolder,
    read: (path) => { try { return readFileSync(rootPath(path), 'utf8'); } catch { return null; } },
    sha256: (path) => sha256OfFile(rootPath(path)),
    folders: (path) => (isFolder(path) ? readdirSync(rootPath(path), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort() : []),
  };
}

/**
 * Gathers the register from the repo on disk. Returns the settings, the register as it would be written
 * (`text`), the faults, the waiting units, and whether the file on disk reads the same (`same`). A register that is
 * not there is read as no register; one that is there and is no JSON throws, with plain words (tools/parts.mjs ends 1).
 */
export function readParts(config, repo = repoOnDisk()) {
  const settings = partsSettings(config);
  const onDisk = repo.read(settings.register);
  let before = null;
  // A register that lies on disk and is no JSON is a fault, never read as no register: made anew from nothing it would
  // lose every sum, start and mark it kept, with no word of it. After a join that clashed in it the file is such a file.
  if (onDisk !== null) {
    try { before = JSON.parse(onDisk); } catch { throw new Error(`${settings.register} is on disk and does not read as JSON: what it keeps of each part cannot be read, so the register is not made anew and nothing is written. Put the file right (after a join that clashed in it: node tools/parts-join.mjs lay TRAIN MEMBER), then run npm run parts again.`); }
  }
  const head = { about: before?.about ?? null, started: before?.started ?? null, marks: before?.marks ?? null };
  const got = gatherParts({ settings, repo, before, head });
  const text = registerText(got.register);
  return { settings, ...got, text, onDisk, same: onDisk === text };
}
