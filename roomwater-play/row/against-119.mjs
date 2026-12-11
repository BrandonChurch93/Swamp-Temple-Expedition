// Reads only: the hash term's verdict for the torrents' row as it now stands, held against the sums the register
// kept of it at d12e29ab7 (batch 119, before the torrents' sources landed as batch 127). Nothing is written.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { hashVerdict, partsSettings } from '../../../tools/lib/parts-core.mjs';
const id = 'escape.torrents-through-the-side-walls-of-the-hall';
const settings = partsSettings(JSON.parse(readFileSync('config/showcase.json', 'utf8')));
const rowOf = (text) => JSON.parse(text).units.escape.parts.find((p) => p.id === id);
const now = rowOf(readFileSync('parts/PARTS.json', 'utf8'));
for (const at of ['d12e29ab70e23f75a2f875cca5e13ded470e19d0', 'c7636729f50b7cee7ba66a73c1c8f55e42f00fb2']) {
  const then = rowOf(execFileSync('git', ['show', `${at}:parts/PARTS.json`], { encoding: 'utf8', maxBuffer: 1 << 28 }));
  const kept = Object.fromEntries(then.files.map((f) => [f.path, f.sha256]));
  console.log(`the row at ${at.slice(0, 9)}: state ${then.state}, ${then.files.length} file(s): ${then.files.map((f) => `${f.path} ${f.sha256.slice(0, 12)}`).join('; ')}`);
  console.log(`the row as it stands now, held against those sums: ${JSON.stringify(hashVerdict({ ...now, standInSha256: kept }, settings))}`);
}
console.log(`the row as the command wrote it now: ${JSON.stringify(hashVerdict(now, settings))}`);
