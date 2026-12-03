// The heavy test scene is a stand-in: nothing in it ships, and the world never builds on it
// (kit/08-BUILD-ORDER.md, Phase 0, step 8). Only the page's start hands it to the frame interface.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = resolve(__dirname, '..', '..', 'src');

function filesUnder(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...filesUnder(p));
    else if (/\.(ts|js|mjs)$/.test(name)) out.push(p);
  }
  return out;
}

describe('the stand-in scene stays out of the world', () => {
  it('no file of src/ outside src/testscene/ imports it, but for src/main.ts', () => {
    const hits: string[] = [];
    for (const file of filesUnder(SRC)) {
      const rel = relative(SRC, file).split('\\').join('/');
      if (rel.startsWith('testscene/') || rel === 'main.ts') continue;
      readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
        if (/(from\s+|import\s*\(\s*)['"][^'"]*testscene/.test(line)) hits.push(`${rel}:${i + 1}: ${line.trim()}`);
      });
    }
    expect(hits).toEqual([]);
  });

  it('src/main.ts is where it is handed over, flagged as a stand-in', () => {
    const main = readFileSync(join(SRC, 'main.ts'), 'utf8');
    expect(main).toMatch(/import\(\s*'\.\/testscene\/index\.ts'\s*\)/);
    expect(main).toMatch(/loadStandIn/);
  });

  it('its tube builder is its own: shapes.ts gives out the finished unit shapes only', () => {
    const shapes = readFileSync(join(SRC, 'testscene', 'shapes.ts'), 'utf8');
    const exported = [...shapes.matchAll(/^export\s+(?:async\s+)?(?:function|const|class)\s+(\w+)/gm)].map((m) => m[1]);
    expect(exported).toEqual(['shapeOf']);
  });
});
