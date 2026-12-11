// A trap laid before a child process of tests/sound/no-network.test.mjs runs any line of the repo: every way a node
// process opens an address is made to say so in a log and to throw, and every program it starts is written to the
// same log and then started as asked, with one kind left out: a git that would reach out of this machine (fetch,
// pull, push, clone and their like) is written down and NOT started, and the caller is told it failed. So a change
// that makes the placing fetch turns the test red and still reaches nothing. It is loaded with `node --require`, in
// the child alone; no test and no command of the repo loads it. The log is the file NO_NETWORK_LOG names, one JSON
// object a line.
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

// Every program the process starts: written down, then started as it was asked. A git that reaches out is never
// started: `spawnSync` answers as a git that failed, and every other way to start one throws.
const GIT_REACHES_OUT = ['fetch', 'pull', 'push', 'clone', 'ls-remote', 'remote', 'submodule', 'archive', 'bundle', 'request-pull', 'send-email', 'credential'];
for (const key of ['spawn', 'spawnSync', 'exec', 'execSync', 'execFile', 'execFileSync', 'fork']) {
  const real = childProcess[key];
  childProcess[key] = function logged(command, args, ...rest) {
    const list = Array.isArray(args) ? args.map(String) : [];
    const words = Array.isArray(args) ? list : String(command).split(/\s+/);
    const reachesOut = /(^|\/)git$/.test(String(command).split(/\s+/)[0]) && words.some((w) => GIT_REACHES_OUT.includes(w));
    log({ kind: 'spawn', by: key, command: String(command), args: list, ...(reachesOut ? { started: false } : {}) });
    if (reachesOut && key === 'spawnSync') return { pid: 0, status: 128, signal: null, output: [null, '', ''], stdout: '', stderr: 'not started: the trap of the test starts no git that reaches out', error: undefined };
    if (reachesOut) throw new Error(`no network in this test: git ${words.join(' ')} was not started`);
    return real.call(this, command, args, ...rest);
  };
}
syncBuiltinESMExports();
log({ kind: 'trap', laid: true, credential: process.env.SOUND_CREDENTIAL === undefined ? 'unset' : 'SET' });
