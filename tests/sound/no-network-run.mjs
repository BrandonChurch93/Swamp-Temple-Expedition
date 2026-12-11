// The child process of tests/sound/no-network.test.mjs: the placing and the packing of placeholders, run as the
// commands run them, on a world of the test that the test has laid out in a scratch folder. It is started with the
// trap (./no-network-trap.cjs) in front of it. `probe` is the control: it asks for the network on purpose, at this
// machine's own address alone, to show that the trap traps.
import { readFileSync } from 'node:fs';
import { readConfig } from '../../tools/lib/config.mjs';
import { codeOnBranch } from '../../pipeline/sound/lib/code.mjs';
import { codeAsFetched, fileAsFetched } from '../../pipeline/sound/lib/onmain.mjs';
import { packCommand, placeCommand, placingOnMain } from '../../pipeline/sound/sound.mjs';

const [step, worldPath] = process.argv.slice(2);
const out = (value) => process.stdout.write(`${JSON.stringify(value)}\n`);

if (step === 'probe') {
  const tried = [];
  const attempt = async (name, ask) => { try { await ask(); tried.push({ name, threw: false }); } catch (e) { tried.push({ name, threw: true, words: String(e.message) }); } };
  const net = await import('node:net');
  const http = await import('node:http');
  const https = await import('node:https');
  const dns = await import('node:dns');
  await attempt('fetch', () => fetch('http://127.0.0.1:9/'));
  await attempt('net.connect', () => net.connect(9, '127.0.0.1'));
  await attempt('new net.Socket().connect', () => new net.Socket().connect(9, '127.0.0.1'));
  await attempt('http.get', () => http.get('http://127.0.0.1:9/'));
  await attempt('https.request', () => https.request('https://127.0.0.1:9/'));
  await attempt('dns.lookup', () => dns.lookup('localhost', () => {}));
  const world = JSON.parse(readFileSync(worldPath, 'utf8'));
  // The question of a paid call (lib/code.mjs), which no line of the placing loads: it fetches, and the trap sees it.
  out({ tried, fetching: codeOnBranch({ root: world.codeRepo, branch: 'main' }) });
} else {
  const world = JSON.parse(readFileSync(worldPath, 'utf8'));
  const config = { ...readConfig(), ...world.config };
  const lines = [];
  const ports = { say: (l) => lines.push(l), rows: world.rows, recordOf: (id) => world.records[id] ?? null, privateDir: world.privateDir, indexPath: world.indexPath, allowText: world.allowText, code: { ok: true, why: '' } };
  const codes = [
    placeCommand({ place: true }, config, world.cues, ports).exitCode,
    placeCommand({ place: true, write: true }, config, world.cues, ports).exitCode,
    packCommand({ pack: true, placeholders: true }, config, world.cues, ports).exitCode,
    packCommand({ pack: true, placeholders: true, write: true }, config, world.cues, ports).exitCode,
  ];
  // The question the two commands ask before they write (lib/onmain.mjs): it holds no fetch.
  const code = codeAsFetched({ root: world.codeRepo, branch: 'main' });
  const list = fileAsFetched({ root: world.codeRepo, branch: 'main', path: 'audio/ALLOW-LIST.csv' });
  // And the commands' own question of this repo, whatever its answer here: the same file answers it.
  const own = placingOnMain(readConfig());
  out({ codes, code, list, own: typeof own.ok === 'boolean' && typeof own.why === 'string', last: lines.at(-1) });
}
