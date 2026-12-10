// SCRATCH, never in git: runs the gate's Phases 0 to 3 from out/work/gate-wt with a ctx that notes every path the
// checks ask the disk for (read, exists, list, sha256, size, bytes) and every command they run, each with the line of
// tools/lib/gate-core.mjs it was asked from. No tool is run: npm, npx and node answer 0 with no output; git is real.
import { closeSync, existsSync, openSync, readFileSync, readSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
const TREE = '/home/user/workspace/Swamp-Temple-Expedition/out/work/gate-wt';
const { ROOT, readConfig, rootPath } = await import(`${TREE}/tools/lib/config.mjs`);
const { readCodeHashes, sha256OfFile } = await import(`${TREE}/tools/lib/record.mjs`);
const { runGate } = await import(`${TREE}/tools/lib/gate-core.mjs`);
const seen = [];
const from = () => { const rows = new Error().stack.split('\n').filter((r) => r.includes('gate-core.mjs')); return rows.map((r) => Number(/gate-core\.mjs:(\d+)/.exec(r)[1])); };
let phase = null;
const note = (how, path) => { seen.push({ phase, how, path: String(path), lines: from() }); };
const walk = (dir) => { const full = rootPath(dir); if (!existsSync(full)) return []; return readdirSync(full, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)])); };
const ctx = {
  config: readConfig(),
  read: (path) => { note('read', path); try { return readFileSync(rootPath(path), 'utf8'); } catch { return null; } },
  exists: (path) => { note('exists', path); return existsSync(rootPath(path)); },
  sha256: (path) => { note('sha256', path); try { return sha256OfFile(rootPath(path)); } catch { return null; } },
  size: (path) => { note('size', path); try { return statSync(rootPath(path)).size; } catch { return null; } },
  codeHashes: () => { try { return readCodeHashes(); } catch { return null; } },
  bytes: (path, n) => { note('bytes', path); try { const fd = openSync(rootPath(path), 'r'); const head = Buffer.alloc(n); const got = readSync(fd, head, 0, n, 0); closeSync(fd); return head.subarray(0, got); } catch { return null; } },
  run: (cmd, args) => {
    note('run', `${cmd} ${args.join(' ')}`);
    if (cmd !== 'git') return { code: 0, out: '' };
    const got = spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    return { code: got.status === null ? 1 : got.status, out: `${got.stdout || ''}${got.stderr || ''}` };
  },
  list: (dir) => { note('list', dir); return walk(dir); },
  keep: (name) => { note('KEEPS (a write)', `out/work/gates/phase-${phase}-${name}`); },
};
const out = [];
for (phase of [0, 1, 2, 3]) {
  const before = seen.length;
  const got = runGate(ctx, phase);
  out.push(`PHASE ${phase}: ${got.results.length} lines; exit ${got.exitCode}; ${seen.length - before} asks of the disk or of a command`);
  for (const r of got.results) out.push(`  [${r.status}] ${r.line.slice(0, 96)}`);
}
out.push('');
out.push('EVERY ASK WHOSE PATH OR COMMAND NAMES out/work (phase, how, what, the lines of gate-core.mjs it came through, innermost first):');
const under = seen.filter((s) => s.path.includes('out/work'));
out.push(`  (asks that name out/ but not out/work, all from the check of tracked files' sizes or of kept records: ${seen.filter((s) => /(^|[\s/])out\//.test(s.path) && !s.path.includes('out/work')).length})`);
const key = (s) => `${s.phase}|${s.how}|${s.path}|${s.lines.join('<')}`;
const counts = new Map(); for (const s of under) counts.set(key(s), (counts.get(key(s)) ?? 0) + 1);
for (const [k, n] of counts) { const [p, how, path, lines] = k.split('|'); out.push(`  phase ${p}: ${how} ${path.slice(0, 110)} (x${n}) from ${lines}`); }
out.push('');
out.push('EVERY COMMAND THE CHECKS ASKED FOR (not run here but git), by phase:');
const cmds = new Map(); for (const s of seen.filter((x) => x.how === 'run')) { const k = `${s.phase}|${s.path.slice(0, 100)}|${s.lines[s.lines.length > 1 ? 1 : 0]}`; cmds.set(k, (cmds.get(k) ?? 0) + 1); }
for (const [k, n] of cmds) { const [p, c, line] = k.split('|'); out.push(`  phase ${p}: ${c} (x${n}) from ${line}`); }
writeFileSync('/home/user/workspace/Swamp-Temple-Expedition/out/work/gate6/phases03-trace.txt', `${out.join('\n')}\n`);

