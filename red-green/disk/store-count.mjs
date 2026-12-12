// Counts, for the tree it runs in, which entries of the store of packed models (node_modules/.cache/
// showcase-packed-models) its models would take, which models have none yet (a build writes those), and what the
// rest of the store weighs. Reads only; writes nothing.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, existsSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
const version = process.argv[2];
const store = realpathSync(join('node_modules', '.cache', 'showcase-packed-models'));
const models = execFileSync('git', ['ls-files', '-z', '--', '*.glb'], { maxBuffer: 64 * 1024 * 1024 }).toString('utf8').split('\0').filter(Boolean);
const used = new Set(); let missing = 0; let missingBytes = 0; const missingNames = []; let plainBytes = 0;
for (const file of models) {
  if (!existsSync(file)) continue;
  const plain = readFileSync(file); plainBytes += plain.length;
  const name = `${createHash('sha256').update(plain).digest('hex')}-${version}.glb`;
  if (existsSync(join(store, name))) used.add(name); else { missing += 1; missingBytes += plain.length; if (missingNames.length < 12) missingNames.push(`${file} ${plain.length}`); }
}
let all = 0; let allBytes = 0; let usedBytes = 0; let other = 0;
for (const name of readdirSync(store)) { const size = statSync(join(store, name)).size; all += 1; allBytes += size; if (used.has(name)) usedBytes += size; if (!name.endsWith(`-${version}.glb`)) other += 1; }
const mb = (n) => Math.round(n / 1048576);
console.log(JSON.stringify({ store, models: models.length, plainMB: mb(plainBytes), entriesUsed: used.size, usedMB: mb(usedBytes), modelsWithNoEntry: missing, noEntryPlainMB: mb(missingBytes), missingNames, storeFiles: all, storeMB: mb(allBytes), restFiles: all - used.size, restMB: mb(allBytes - usedBytes), ofAnotherVersion: other }, null, 1));
