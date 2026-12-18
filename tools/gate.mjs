// npm run gate -- --phase N: runs the checks the kit sets for a phase, prints one line a check with
// pass, FAIL or not there, and keeps the lines in out/work/gates/. kit/05-ARCHITECTURE.md, The helper
// commands; kit/08-BUILD-ORDER.md ("Done when" is the phase's gate); kit/07-QUALITY-BAR.md, Machine checks.
// It ends 0 only when every line passes: 1 when a line fails, 2 when none fails but a check or the
// tool it needs is not there yet. A line that is not there is never counted as passed.
// With --no-machine no machine check is started (tools/lib/gate-core.mjs, NOT_RUN): each reads not there, "not run",
// the gate is never met, the command never ends 0, and the lines are kept under a name of their own.
import { closeSync, existsSync, openSync, readFileSync, readSync, readdirSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { ROOT, readConfig, readFlags, rootPath } from './lib/config.mjs';
import { makeRecord, readCodeHashes, sha256OfFile, writeJson, writeText } from './lib/record.mjs';
import { NOT_RUN, keptGateName, runGate, gateText } from './lib/gate-core.mjs';

const { flags } = readFlags();
const phase = flags.phase;
if (phase === undefined || phase === true || !/^\d+$/.test(String(phase))) {
  console.error('gate: name the phase, as in: npm run gate -- --phase 0');
  process.exit(1);
}
// The flag is on wherever it is given, whatever stands after it: a doubt ends on the side that is never met.
const notRun = flags[NOT_RUN.flag] !== undefined;
const kept = keptGateName(phase, notRun);
const outDir = rootPath('out', 'work', 'gates');
const walk = (dir) => {
  const full = rootPath(dir);
  if (!existsSync(full)) return [];
  return readdirSync(full, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
};
const ctx = {
  config: readConfig(),
  read: (path) => { try { return readFileSync(rootPath(path), 'utf8'); } catch { return null; } },
  exists: (path) => existsSync(rootPath(path)),
  sha256: (path) => { try { return sha256OfFile(rootPath(path)); } catch { return null; } },
  size: (path) => { try { return statSync(rootPath(path)).size; } catch { return null; } },
  // The hashes of tools/ and src/ as they stand, as every record of a tool carries them: what a kept record is held to.
  codeHashes: () => { try { return readCodeHashes(); } catch { return null; } },
  bytes: (path, n) => { try { const fd = openSync(rootPath(path), 'r'); const head = Buffer.alloc(n); const got = readSync(fd, head, 0, n, 0); closeSync(fd); return head.subarray(0, got); } catch { return null; } },
  run: (cmd, args) => {
    const got = spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0', REAL_COMMANDS_START: cmd === 'npx' && args[0] === 'vitest' && args[1] === 'run' ? '1' : undefined } });
    return { code: got.status === null ? 1 : got.status, out: `${got.stdout || ''}${got.stderr || ''}` };
  },
  list: walk,
  keep: (name, text) => writeText(join(outDir, `${kept}-${name}`), text),
};

const result = runGate(ctx, phase, { notRun });
const rows = gateText(result);
for (const row of rows) console.log(row);
writeText(join(outDir, `${kept}.txt`), rows.join('\n'));
writeJson(join(outDir, `${kept}.json`), makeRecord('gate', result));
process.exit(result.exitCode);
