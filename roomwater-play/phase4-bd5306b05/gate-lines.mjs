// READ, by node on the functions themselves (never the gate command; nothing is written, the tests are not run):
// what escapeTestLine and logListsLine of tools/lib/gate-core.mjs say at this head of the reports main keeps and
// commits under out/keep. This run kept nothing there.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { ROOT, readConfig, rootPath } from '../../../tools/lib/config.mjs';
import { readCodeHashes, sha256OfFile } from '../../../tools/lib/record.mjs';
import { escapeTestLine, logListsLine } from '../../../tools/lib/gate-core.mjs';
const walk = (dir) => { const full = rootPath(dir); if (!existsSync(full)) return []; return readdirSync(full, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)])); };
const ctx = {
  config: readConfig(),
  read: (path) => { try { return readFileSync(rootPath(path), 'utf8'); } catch { return null; } },
  exists: (path) => existsSync(rootPath(path)),
  sha256: (path) => { try { return sha256OfFile(rootPath(path)); } catch { return null; } },
  codeHashes: () => { try { return readCodeHashes(); } catch { return null; } },
  run: (cmd, args) => { const got = spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' } }); return { code: got.status === null ? 1 : got.status, out: `${got.stdout || ''}${got.stderr || ''}` }; },
  list: walk,
};
for (const [name, fn] of [['escapeTestLine', escapeTestLine], ['logListsLine', logListsLine]]) {
  try { console.log(`${name}: ${JSON.stringify(fn(ctx))}`); } catch (e) { console.log(`${name}: THREW ${e && e.message}`); }
}
