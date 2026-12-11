// The child process of tests/sound/no-network.test.mjs: the placing and the packing of placeholders, run as the
// commands run them, on a world of the test that the test has laid out in a scratch folder. It is started with the
// trap (./no-network-trap.cjs) in front of it. `probe` is the control: it asks for the network on purpose, at this
// machine's own address alone, to show that the trap traps.
import { readFileSync } from 'node:fs';
import { readConfig } from '../../tools/lib/config.mjs';
import { codeOnBranch } from '../../pipeline/sound/lib/code.mjs';
import { codeAsFetched, fileAsFetched } from '../../pipeline/sound/lib/onmain.mjs';
import { packCommand, placeCommand, placingOnMain } from '../../pipeline/sound/placing.mjs';
import { networkInterfaces } from 'node:os';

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
  // Programs the placing never starts, asked for on purpose: none is started. Then one it does start, which is.
  const cp = await import('node:child_process');
  const programs = [
    cp.spawnSync('curl', ['-s', 'http://127.0.0.1:9/']).status,
    cp.spawnSync('git', ['ls-remote', 'https://127.0.0.1:9/no.git']).status,
    cp.spawnSync('git', ['-C', world.codeRepo, 'push', 'origin', 'HEAD']).status,
    cp.spawnSync('git', ['-C', world.codeRepo, '-c', 'core.quotepath=false', 'rev-parse', '--is-inside-work-tree', 'https://127.0.0.1:9/']).status,
    cp.spawnSync('ffmpeg', ['-i', 'http://127.0.0.1:9/a.wav', '-f', 'null', '-']).status,
    cp.spawnSync('ffprobe', ['tcp:127.0.0.1:9']).status,
    cp.spawnSync('sh', ['-c', 'echo started']).status,
    cp.spawnSync('git', ['-C', world.codeRepo, '-c', 'core.quotepath=false', 'rev-parse', '--is-inside-work-tree']).status,
  ];
  await attempt('execSync', () => cp.execSync('echo started'));
  await attempt('spawn', () => cp.spawn('git', ['fetch', 'origin']));
  await attempt('execFileSync', () => cp.execFileSync('git', ['rev-parse', 'HEAD']));
  // The question of a paid call (lib/code.mjs), which no line of the placing loads: it fetches, and the trap sees it.
  out({ tried, programs, fetching: codeOnBranch({ root: world.codeRepo, branch: 'main' }) });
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
  // The interfaces of this process that are up: none in a network namespace of its own (unshare -rn).
  const interfaces = Object.keys(networkInterfaces());
  out({ codes, code, list, own: typeof own.ok === 'boolean' && typeof own.why === 'string', last: lines.at(-1), interfaces });
}
