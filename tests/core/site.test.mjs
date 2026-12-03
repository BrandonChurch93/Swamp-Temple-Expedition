// The built site, as the files a visitor's browser is handed (the lead's items 5 and 6, Dec 2, 2026):
// it carries only what the page reads, and it makes no outside call. This test builds the site into
// out/work/ itself, so it never reads a stale dist/.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { ROOT, rootPath } from '../../tools/lib/config.mjs';

const dir = rootPath('out', 'work', 'test-site', 'dist');

function filesUnder(at) {
  const out = [];
  for (const name of readdirSync(at)) {
    const p = join(at, name);
    if (statSync(p).isDirectory()) out.push(...filesUnder(p));
    else out.push(p);
  }
  return out.sort();
}

/** The built files by their path in the site, with their text. */
function built() {
  return filesUnder(dir).map((file) => ({ name: relative(dir, file).split('\\').join('/'), text: readFileSync(file, 'utf8') }));
}

// The addresses a package carries in its own code that the site can never call. Each is one exact
// string, in the one script it may stand in. Nothing of ours is listed here, and nothing is patched.
const CARRIED = [
  // three.js: the XML namespace it hands to document.createElementNS for a canvas. A name, not a call.
  { address: 'http://www.w3.org/1999/xhtml', script: /^assets\/renderer-[\w-]+\.js$/, from: 'three' },
  // three.js: a line of comment inside the text of a shader, naming the paper a formula is from. Shader text is never fetched.
  { address: 'https://jcgt.org/published/0007/04/01/', script: /^assets\/renderer-[\w-]+\.js$/, from: 'three' },
];

/** The licence texts of the packages, word for word as installed: they name addresses, and nothing reads them. */
const NOTICES = 'THIRD-PARTY-NOTICES.txt';

beforeAll(() => {
  execFileSync(process.execPath, [rootPath('node_modules', 'vite', 'bin', 'vite.js'), 'build', '--outDir', dir, '--emptyOutDir', '--logLevel', 'error'], { cwd: ROOT, stdio: 'pipe' });
});

describe('the built site carries only what the page reads', () => {
  it('holds no address that starts with http, but for the ones three.js carries and cannot call', () => {
    const hits = [];
    for (const f of built()) {
      if (f.name === NOTICES) continue;
      for (const m of f.text.matchAll(/https?:\/\/[^\s"'`<>\\)]*/gi)) {
        const carried = CARRIED.some((c) => c.address === m[0] && c.script.test(f.name));
        if (!carried) hits.push(`${f.name}: ${m[0]}`);
      }
    }
    expect(hits).toEqual([]);
  });

  it('holds the word "perplexity" in no file, in any case of letters', () => {
    const hits = built().filter((f) => /perplexity/i.test(f.text)).map((f) => f.name);
    expect(hits).toEqual([]);
  });

  it('holds none of the config\'s notes, quoted words or addresses of a service', () => {
    const config = JSON.parse(readFileSync(rootPath('config', 'showcase.json'), 'utf8'));
    // Every long string of the config (a note, quoted words, a prompt): none of them is in a built file.
    const long = [];
    const walk = (v) => {
      // A sha256 is not words: the page carries the two world files' hashes, for info().
      if (typeof v === 'string') { if (v.length >= 60 && !/^[0-9a-f]{64}$/.test(v)) long.push(v); } else if (v && typeof v === 'object') Object.values(v).forEach(walk);
    };
    walk(config);
    expect(long.length).toBeGreaterThan(50);
    const files = built().filter((f) => f.name !== NOTICES);
    const found = [];
    for (const text of long) {
      const asWritten = JSON.stringify(text).slice(1, -1);
      for (const f of files) if (f.text.includes(text.slice(0, 60)) || f.text.includes(asWritten.slice(0, 60))) found.push(`${f.name}: ${text.slice(0, 60)}`);
    }
    expect(found).toEqual([]);
    for (const f of files) expect(f.text, f.name).not.toMatch(/github\.com|sparkjs|Brandon/i);
  });

  it('keeps nothing in the browser\'s storage: no built script names localStorage, sessionStorage or indexedDB', () => {
    const hits = [];
    for (const f of built()) {
      if (f.name === NOTICES) continue;
      for (const m of f.text.matchAll(/localStorage|sessionStorage|indexedDB/gi)) hits.push(`${f.name}: ${m[0]}`);
    }
    expect(hits).toEqual([]);
  });
});
