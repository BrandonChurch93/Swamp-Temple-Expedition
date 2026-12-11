// MEASURE, by node on the function itself (never the gate command): what escapeTestLine of tools/lib/gate-core.mjs
// says of the escape's reports as if each were kept under out/keep/phase-4 by `npm run keep` and committed.
// Nothing is written: the kept copies and their records stand in memory only, over the files git and the disk hold.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { ROOT, readConfig, rootPath } from '../../../tools/lib/config.mjs';
import { makeRecord, readCodeHashes, sha256OfFile } from '../../../tools/lib/record.mjs';
import { escapeTestLine } from '../../../tools/lib/gate-core.mjs';

const without = process.argv.includes('--without-rolls');
const folder = 'out/work/walk';
const names = readdirSync(rootPath(folder)).filter((f) => /^escape-.*\.report\.json$/.test(f) && !(without && f.startsWith('escape-round-door-rolls'))).sort();
const over = new Map();
for (const name of names) {
  const bytes = readFileSync(rootPath(`${folder}/${name}`));
  const kept = `out/keep/phase-4/${name}`;
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  over.set(kept, bytes.toString('utf8'));
  over.set(`${kept}.record.json`, JSON.stringify(makeRecord('keep', { kept, from: `${folder}/${name}`, sha256, bytes: bytes.length })));
}
const shaOf = (text) => createHash('sha256').update(Buffer.from(text, 'utf8')).digest('hex');
const ctx = {
  config: readConfig(),
  read: (path) => { if (over.has(path)) return over.get(path); try { return readFileSync(rootPath(path), 'utf8'); } catch { return null; } },
  exists: (path) => over.has(path) || existsSync(rootPath(path)),
  sha256: (path) => { if (over.has(path)) return shaOf(over.get(path)); try { return sha256OfFile(rootPath(path)); } catch { return null; } },
  codeHashes: () => { try { return readCodeHashes(); } catch { return null; } },
  run: (cmd, args) => {
    const got = spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    let out = `${got.stdout || ''}${got.stderr || ''}`;
    if (cmd === 'git' && args[0] === 'ls-tree') out += [...over.keys()].map((f) => `${f}\0`).join('');
    return { code: got.status === null ? 1 : got.status, out };
  },
};
const reports = [...over.keys()].filter((f) => f.endsWith('.report.json'));
const round = reports.filter((f) => JSON.parse(over.get(f)).escapeList?.walker === 'round door').length;
console.log(`REPORTS as if kept and committed: ${reports.length}; of them at the round door: ${round}`);
console.log(`escapeTestLine: ${JSON.stringify(escapeTestLine(ctx))}`);
