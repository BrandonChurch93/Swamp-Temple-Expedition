// MEASURE, by node on the function itself (never the gate command): what escapeTestLine of tools/lib/gate-core.mjs
// says of the reports kept and committed under out/keep/phase-4. Nothing is written.
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { ROOT, readConfig, rootPath } from '../../tools/lib/config.mjs';
import { readCodeHashes, sha256OfFile } from '../../tools/lib/record.mjs';
import { escapeTestLine } from '../../tools/lib/gate-core.mjs';
const ctx = {
  config: readConfig(),
  read: (path) => { try { return readFileSync(rootPath(path), 'utf8'); } catch { return null; } },
  exists: (path) => existsSync(rootPath(path)),
  sha256: (path) => { try { return sha256OfFile(rootPath(path)); } catch { return null; } },
  codeHashes: () => { try { return readCodeHashes(); } catch { return null; } },
  run: (cmd, args) => { const got = spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }); return { code: got.status === null ? 1 : got.status, out: `${got.stdout || ''}${got.stderr || ''}` }; },
};
console.log(`escapeTestLine: ${JSON.stringify(escapeTestLine(ctx))}`);
