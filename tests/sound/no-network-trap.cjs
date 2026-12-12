// A trap laid before a child process of tests/sound/no-network.test.mjs runs any line of the repo. Every way a node
// process opens an address is made to say so in a log and to throw. Every program it asks to start is written to
// the same log, and is STARTED ONLY IF it is on a short list: git with a word that asks of the tree on this machine
// (rev-parse, diff, status), ffmpeg and ffprobe, each through `spawnSync` and with no word that is an address. Any
// other program, any other word of git (fetch, pull, push, clone and the rest), any address among the words, and any
// start through a shell is written down with `started: false` and not started: the caller is told it failed. So a
// change that makes the placing reach out turns the test red and still reaches nothing, whatever the code under
// test asks. It is loaded with `node --require`, in the child alone; no test and no command of the repo loads it.
// The log is the file NO_NETWORK_LOG names, one JSON object a line.
'use strict';

const fs = require('node:fs');
const net = require('node:net');
const tls = require('node:tls');
const dgram = require('node:dgram');
const dns = require('node:dns');
const http = require('node:http');
const https = require('node:https');
const http2 = require('node:http2');
const childProcess = require('node:child_process');
const { syncBuiltinESMExports } = require('node:module');

const LOG = process.env.NO_NETWORK_LOG;
if (!LOG) throw new Error('the trap needs NO_NETWORK_LOG: the file its log is written to');
const log = (entry) => fs.appendFileSync(LOG, `${JSON.stringify(entry)}\n`);
const refuse = (what) => function refused() {
  log({ kind: 'network', what });
  throw new Error(`no network in this test: ${what} was asked for`);
};

const traps = [
  [net, ['connect', 'createConnection', 'createServer']], [net.Socket.prototype, ['connect'], 'net.Socket#'], [net.Server.prototype, ['listen'], 'net.Server#'],
  [tls, ['connect', 'createServer']], [dgram, ['createSocket']],
  [dns, ['lookup', 'resolve', 'resolve4', 'resolve6', 'resolveAny', 'resolveCname', 'resolveMx', 'resolveNs', 'resolveSrv', 'resolveTxt', 'reverse']],
  [dns.promises, ['lookup', 'resolve', 'resolve4', 'resolve6', 'resolveAny', 'reverse'], 'dns.promises.'],
  [http, ['request', 'get', 'createServer']], [https, ['request', 'get', 'createServer']], [http2, ['connect', 'createServer', 'createSecureServer']],
];
const names = new Map([[net, 'net.'], [tls, 'tls.'], [dgram, 'dgram.'], [dns, 'dns.'], [http, 'http.'], [https, 'https.'], [http2, 'http2.']]);
for (const [target, keys, prefix] of traps) for (const key of keys) target[key] = refuse(`${prefix ?? names.get(target)}${key}`);
for (const key of ['fetch', 'WebSocket', 'XMLHttpRequest', 'EventSource']) globalThis[key] = refuse(key);

// Every program the process asks to start: written down; started only if it is on the list below.
const GIT_ASKS_THE_TREE = ['rev-parse', 'diff', 'status'];
const ON_FILES = ['ffmpeg', 'ffprobe'];
const AN_ADDRESS = /:\/\/|^[\w.-]+@[\w.-]+:|^(https?|ftp|sftp|ssh|git|rtmp|rtsp|rtp|srt|tcp|udp|tls|gopher|mmsh?|icecast):/i;
// The word of git that says what it does: the first that is no option (`-C <dir>` and `-c <k=v>` take a word each).
function gitWord(args) {
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '-C' || args[i] === '-c') { i += 1; continue; }
    if (!args[i].startsWith('-')) return args[i];
  }
  return '';
}
function mayStart(key, command, args) {
  if (key !== 'spawnSync' || !Array.isArray(args)) return false;
  if (args.some((a) => AN_ADDRESS.test(String(a)))) return false;
  if (command === 'git') return GIT_ASKS_THE_TREE.includes(gitWord(args.map(String)));
  return ON_FILES.includes(command);
}
for (const key of ['spawn', 'spawnSync', 'exec', 'execSync', 'execFile', 'execFileSync', 'fork']) {
  const real = childProcess[key];
  childProcess[key] = function logged(command, args, ...rest) {
    const list = Array.isArray(args) ? args.map(String) : [];
    const started = mayStart(key, String(command), args);
    log({ kind: 'spawn', by: key, command: String(command), args: list, ...(started ? {} : { started: false }) });
    if (started) return real.call(this, command, args, ...rest);
    const words = `not started: the trap of the test starts no ${String(command)} ${list.join(' ')}`.trim();
    if (key === 'spawnSync') return { pid: 0, status: 128, signal: null, output: [null, '', words], stdout: '', stderr: words, error: undefined };
    throw new Error(`no network in this test: ${words}`);
  };
}
syncBuiltinESMExports();
log({ kind: 'trap', laid: true, credential: process.env.SOUND_CREDENTIAL === undefined ? 'unset' : 'SET' });
