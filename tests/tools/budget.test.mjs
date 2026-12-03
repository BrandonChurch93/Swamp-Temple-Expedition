// Tests of what npm run budget holds a kept measurement to.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { rootPath } from '../../tools/lib/config.mjs';
import { budgetKey } from '../../tools/lib/budget-core.mjs';
import { readCodeHashes } from '../../tools/lib/record.mjs';

const parts = () => ({
  hashes: { commit: 'c0ffee', commitDirty: false, config: 'aa11' },
  code: { tools: { files: 3, sha256: 'tt22' }, src: { files: 9, sha256: 'ss33' } },
  browser: 'a browser 1.2', host: 'a machine', frame: 45,
});

describe('the key of a run of budget measurements', () => {
  it('is the same for the same code, browser, machine and frame', () => {
    expect(budgetKey(parts())).toBe(budgetKey(parts()));
    expect(budgetKey(parts())).toBe('c0ffee|config aa11|tools tt22|src ss33|a browser 1.2|a machine|frame 45');
  });

  it('changes with each thing a kept measurement must not outlive', () => {
    const base = budgetKey(parts());
    const changes = [
      (p) => { p.hashes.commit = 'decade'; },
      (p) => { p.hashes.commitDirty = true; },
      (p) => { p.hashes.config = 'bb11'; },
      // A tool or a source file changed in the working copy, with the commit and its changed flag as they were.
      (p) => { p.code.tools.sha256 = 'tt23'; },
      (p) => { p.code.src.sha256 = 'ss34'; },
      (p) => { p.browser = 'a browser 1.3'; },
      (p) => { p.host = 'another machine'; },
      (p) => { p.frame = 46; },
    ];
    const keys = changes.map((change) => { const p = parts(); change(p); return budgetKey(p); });
    for (const key of keys) expect(key).not.toBe(base);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('is refused where a part of it is not known, each part by name', () => {
    const broken = [
      [(p) => { delete p.hashes.commit; }, /the commit the page was built from/],
      [(p) => { p.code.tools = null; }, /the hash over tools\//],
      [(p) => { p.code.src = null; }, /the hash over src\//],
      [(p) => { p.browser = ''; }, /the version of the browser/],
      [(p) => { p.host = undefined; }, /the name of the machine/],
      [(p) => { p.frame = 4.5; }, /the frame measured/],
    ];
    for (const [change, words] of broken) { const p = parts(); change(p); expect(() => budgetKey(p)).toThrow(words); }
  });

  it('is made by the command from the page\'s own hashes and from tools/ and src/ as they lie in the working copy', () => {
    const tool = readFileSync(rootPath('tools', 'budget.mjs'), 'utf8');
    expect(tool).toMatch(/const key = budgetKey\(\{ hashes: info\.hashes, code, browser: session\.browser\.version, host: hostname\(\), frame \}\);/);
    expect(tool).toMatch(/const code = readCodeHashes\(\);/);
    const code = readCodeHashes();
    expect(code.tools.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(code.src.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(budgetKey({ ...parts(), code })).toContain(`tools ${code.tools.sha256}|src ${code.src.sha256}`);
  });
});
