// npm run pictures: the check of the approved pictures, by itself (AGENTS.md, Stop conditions, 1):
// references/approved/MANIFEST.sha256 exists, every picture named in `keys` exists, every hash
// matches, and the files of `keysPending` are held against their hashes in the same pass. It runs
// first in every task and after every compaction (kit/addenda/004-the-card-second-version.md,
// Part A, rule 1). The two checks are the gate's own (tools/lib/gate-core.mjs): this command adds
// none and decides nothing. It prints one line a check and ends 0 only when both pass. Where a
// picture fails, addendum 002, Part D, rule 5, comes before any stop: the file is looked for in
// the repo's own history first. The sha256 on record is never changed to fit a file.
import { existsSync, readFileSync } from 'node:fs';
import { readConfig, rootPath } from './lib/config.mjs';
import { sha256OfFile } from './lib/record.mjs';
import { PASS, checkManifest, checkPictures } from './lib/gate-core.mjs';

const ctx = {
  config: readConfig(),
  read: (path) => { try { return readFileSync(rootPath(path), 'utf8'); } catch { return null; } },
  exists: (path) => existsSync(rootPath(path)),
  sha256: (path) => { try { return sha256OfFile(rootPath(path)); } catch { return null; } },
};
const rows = [
  ['the pictures of keys and keysPending', checkPictures(ctx)],
  ['references/approved/MANIFEST.sha256', checkManifest(ctx)],
];
for (const [name, got] of rows) console.log(`${got.status}: ${name}: ${got.evidence}`);
const ok = rows.every(([, got]) => got.status === PASS);
if (!ok) console.log('not passed. Before any stop: kit/addenda/002-this-chat-first-cap-compilation.md, Part D, rule 5.');
process.exit(ok ? 0 : 1);
