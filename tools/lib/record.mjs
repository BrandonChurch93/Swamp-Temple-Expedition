// What every helper command writes beside its output: which code made it, on which machine.
// kit/05-ARCHITECTURE.md, The helper commands: "Each output carries a record (code hashes, format,
// tier, machine)". Nothing here reaches a pixel or a decision of the world.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, statfsSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import { dirname, join } from 'node:path';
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

/**
 * The hashes of the code that makes an output: one sha256 over every file under tools/ and one over
 * every file under src/, each over the files' paths and bytes in the order of their names. They say
 * which code ran even where the working copy differs from its commit.
 */
export function readCodeHashes(root = ROOT, folders = ['tools', 'src']) {
  const walk = (dir) => (existsSync(join(root, dir)) ? readdirSync(join(root, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`])) : []);
  const hashOf = (dir) => {
    const files = walk(dir).sort();
    if (files.length === 0) return null;
    const hash = createHash('sha256');
    for (const file of files) { hash.update(file); hash.update('\0'); hash.update(readFileSync(join(root, file))); hash.update('\0'); }
    return { files: files.length, sha256: hash.digest('hex') };
  };
  return Object.fromEntries(folders.map((folder) => [folder, hashOf(folder)]));
}

/**
 * The working copy a tool ran from: its commit, whether tracked files differ from it, and the hash over tools/.
 * A tool that draws the built page writes this beside the page's own hashes (recordOf's `code`, which name the
 * commit the page was built from): the two differ where the site was built before a tool was changed.
 */
export function readToolState(root = ROOT) {
  const { commit, changed } = readCommit();
  return { commit, changed, tools: readCodeHashes(root, ['tools']).tools };
}

/** The free room on the disk a folder lies on, in GB. Null where the system does not tell. */
export function freeDiskGb(folder = ROOT) {
  try { const s = statfsSync(folder); return Math.round((Number(s.bavail) * Number(s.bsize)) / 1e9 * 10) / 10; } catch { return null; }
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
  return { tool, when: mountainTime(), code: { ...readCommit(), hashes: readCodeHashes() }, machine: readMachine(), ...extra };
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
