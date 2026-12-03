// What every helper command writes beside its output: which code made it, on which machine.
// kit/05-ARCHITECTURE.md, The helper commands: "Each output carries a record (code hashes, format,
// tier, machine)". Nothing here reaches a pixel or a decision of the world.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import { dirname } from 'node:path';
import { ROOT, mountainTime } from './config.mjs';

export function sha256Of(data) {
  return createHash('sha256').update(data).digest('hex');
}

export function sha256OfFile(file) {
  return sha256Of(readFileSync(file));
}

function git(args) {
  try {
    return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
}

/** The commit the working copy stands on, and whether tracked files differ from it. */
export function readCommit() {
  const commit = git(['rev-parse', 'HEAD']);
  const status = git(['status', '--porcelain', '--untracked-files=no']);
  return { commit, short: commit ? commit.slice(0, 7) : null, branch: git(['rev-parse', '--abbrev-ref', 'HEAD']), changed: status === null ? null : status.length > 0 };
}

/** The machine a record was made on. */
export function readMachine() {
  const cpus = os.cpus();
  return {
    platform: `${os.platform()} ${os.release()} ${os.arch()}`,
    cpus: cpus.length,
    cpuModel: cpus[0] ? cpus[0].model : null,
    memoryMb: Math.round(os.totalmem() / 1048576),
    node: process.version,
  };
}

/** The record of one run of one tool. `when` is for people only; no tool reads it back to decide anything. */
export function makeRecord(tool, extra = {}) {
  return { tool, when: mountainTime(), code: readCommit(), machine: readMachine(), ...extra };
}

export function writeJson(file, value) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
  return file;
}

export function writeText(file, text) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text.endsWith('\n') ? text : `${text}\n`);
  return file;
}
