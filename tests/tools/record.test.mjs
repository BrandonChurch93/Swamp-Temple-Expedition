// Tests of the record every helper command writes beside its output.
import { describe, it, expect, afterEach } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { rootPath } from '../../tools/lib/config.mjs';
import { makeRecord, readCodeHashes, readCommit, readToolState, freeDiskGb, sha256Of } from '../../tools/lib/record.mjs';

let root = null;
afterEach(() => { if (root) rmSync(root, { recursive: true, force: true }); root = null; });

describe('record', () => {
  it('carries the commit, the hashes of the code and the machine', () => {
    const record = makeRecord('test', { tier: 'rough' });
    expect(record.tool).toBe('test');
    expect(record.tier).toBe('rough');
    expect(record.code.hashes.tools.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(record.code.hashes.tools.files).toBeGreaterThan(5);
    expect(record.machine.cpus).toBeGreaterThan(0);
  });

  it('gives the same code hash for the same files and another when one byte changes', () => {
    mkdirSync(rootPath('out', 'work', 'tests'), { recursive: true });
    root = mkdtempSync(rootPath('out', 'work', 'tests', 'record-'));
    mkdirSync(join(root, 'tools', 'lib'), { recursive: true });
    writeFileSync(join(root, 'tools', 'a.mjs'), 'one');
    writeFileSync(join(root, 'tools', 'lib', 'b.mjs'), 'two');
    const first = readCodeHashes(root);
    expect(first.tools.files).toBe(2);
    expect(first.src).toBe(null);
    expect(readCodeHashes(root)).toEqual(first);
    writeFileSync(join(root, 'tools', 'lib', 'b.mjs'), 'twp');
    expect(readCodeHashes(root).tools.sha256).not.toBe(first.tools.sha256);
  });

  it('says which working copy a tool ran from: its commit, whether it differs from it, and the hash over tools/ alone', () => {
    mkdirSync(rootPath('out', 'work', 'tests'), { recursive: true });
    root = mkdtempSync(rootPath('out', 'work', 'tests', 'record-'));
    mkdirSync(join(root, 'tools'), { recursive: true });
    mkdirSync(join(root, 'src'), { recursive: true });
    writeFileSync(join(root, 'tools', 'a.mjs'), 'one');
    writeFileSync(join(root, 'src', 'c.ts'), 'three');
    const first = readToolState(root);
    expect(Object.keys(first)).toEqual(['commit', 'changed', 'tools']);
    expect(first.tools).toEqual(readCodeHashes(root).tools);
    expect(first.commit).toBe(readCommit().commit);
    expect(first.changed).toBe(readCommit().changed);
    // A byte of a tool changes it; a byte of the page's code does not: that is the page's to say.
    writeFileSync(join(root, 'src', 'c.ts'), 'thref');
    expect(readToolState(root)).toEqual(first);
    writeFileSync(join(root, 'tools', 'a.mjs'), 'onf');
    expect(readToolState(root).tools.sha256).not.toBe(first.tools.sha256);
  });

  // The record of the frame interface (tools/lib/capture.mjs, recordOf) names the code the page was built from.
  // A tool that draws that page says beside it which tool code drew, so that a site built before a tool was
  // changed is not read as the state of the tool.
  const faults = (sourceOf) => readdirSync(rootPath('tools')).filter((name) => name.endsWith('.mjs')).flatMap((name) => {
    const source = sourceOf(name);
    const calls = [...source.matchAll(/recordOf\(session, \{/g)];
    const named = calls.filter((call) => /^[^\n]*(\n[^\n]*){0,6}?drawnBy: readToolState\(\)/.test(source.slice(call.index)));
    return calls.length === named.length ? [] : [`tools/${name} writes ${calls.length} records of the page and names the tool's own state in ${named.length}`];
  });
  const read = (name) => readFileSync(rootPath('tools', name), 'utf8');

  it('is written by every tool that records what the built page drew', () => {
    expect(faults(read)).toEqual([]);
    const drawing = readdirSync(rootPath('tools')).filter((name) => name.endsWith('.mjs') && /recordOf\(session, \{/.test(read(name)));
    expect(drawing.length).toBeGreaterThan(0);
    // Fails on a broken copy: the line taken out of each such tool in turn.
    for (const broken of drawing) {
      expect(faults((name) => (name === broken ? read(name).replace(/drawnBy: readToolState\(\),? ?/, '') : read(name)))).toHaveLength(1);
    }
  });

  it('reads the free disk as a number of GB, and hashes bytes', () => {
    // What the machine has free is its own: the test holds the kind of the answer, not its size.
    const free = freeDiskGb();
    expect(typeof free).toBe('number');
    expect(free).toBeGreaterThanOrEqual(0);
    expect(freeDiskGb(join(tmpdir(), 'a-folder-that-is-not-there-for-record-test'))).toBe(null);
    expect(sha256Of('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });
});
