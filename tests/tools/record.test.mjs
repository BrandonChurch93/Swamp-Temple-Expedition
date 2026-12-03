// Tests of the record every helper command writes beside its output.
import { describe, it, expect, afterEach } from 'vitest';
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { rootPath } from '../../tools/lib/config.mjs';
import { makeRecord, readCodeHashes, freeDiskGb, sha256Of } from '../../tools/lib/record.mjs';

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

  it('reads the free disk as a number of GB, and hashes bytes', () => {
    expect(freeDiskGb()).toBeGreaterThan(0);
    expect(sha256Of('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });
});
