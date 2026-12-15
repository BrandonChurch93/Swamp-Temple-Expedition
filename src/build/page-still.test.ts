// The still of the first view, where the config names one (./page-still.ts; the lead's word SP-2 of Dec 14, 2026,
// point 6): the place is built, and the config names one (SP-15). No picture is made, chosen or opened here: a file is
// only asked whether it stands.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadConfig } from '../core/config.ts';
import { readConfigFacts, readRawConfig } from '../core/config-facts.ts';
import { cutForPage } from '../core/page-config.ts';
import { PUBLIC_DIR } from '../core/public-dir.ts';
import { STILL_KEY, stillOf } from './page-still.ts';

const ROOT = resolve(__dirname, '..', '..');
const none = (): boolean => { throw new Error('no file is asked for where no still is named'); };

describe('the still of the first view', () => {
  it('is null where the config names none: no `page`, or a `page` without `still`', () => {
    expect(stillOf({}, none)).toBeNull();
    expect(stillOf({ name: 'x' }, none)).toBeNull();
    expect(stillOf({ page: {} }, none)).toBeNull();
    expect(stillOf({ page: { still: null } }, none)).toBeNull();
    expect(stillOf(null, none)).toBeNull();
    expect(stillOf('words', none)).toBeNull();
  });

  // The lead's word SP-18 of Dec 14, 2026, point 2: the config names the still now, and the case that held it null is turned and named for what it holds.
  it('is the path the config names for the config as the repo holds it, and that file stands under the public folder', () => {
    const raw = readRawConfig(ROOT) as Record<string, unknown>;
    const named = (raw.page as { still?: unknown }).still as string;
    expect(named).toBeTypeOf('string');
    expect(stillOf(raw, (path) => existsSync(resolve(ROOT, PUBLIC_DIR, path)))).toBe(named);
    expect(statSync(resolve(ROOT, PUBLIC_DIR, named)).isFile()).toBe(true);
  });

  it('is the path the config names, where a file stands there under the public folder', () => {
    const asked: string[] = [];
    expect(stillOf({ page: { still: 'page/landing.webp' } }, (path) => { asked.push(path); return true; })).toBe('page/landing.webp');
    expect(asked).toEqual(['page/landing.webp']);
    expect(STILL_KEY).toBe('page.still');
  });

  it('fails loudly, and so fails the build, on a file that does not stand', () => {
    expect(() => stillOf({ page: { still: 'page/landing.webp' } }, () => false)).toThrow(/names "page\/landing\.webp", and no such file stands under the public folder/);
  });

  it('fails loudly on anything but a path under the public folder', () => {
    for (const still of ['', 7, true, ['a.webp'], { path: 'a.webp' }]) expect(() => stillOf({ page: { still } }, none), JSON.stringify(still)).toThrow(/is not a path/);
    for (const still of ['/a.webp', '../a.webp', 'a/../b.webp', './a.webp', 'a/./b.webp', 'https://example.org/a.webp', 'data:image/png;base64,AAAA', 'a\\b.webp', 'a.webp?x=1', 'a.webp#x', '..']) {
      expect(() => stillOf({ page: { still } }, none), still).toThrow(/is not a path under the public folder/);
    }
    for (const page of [null, 'words', 7, ['still']]) expect(() => stillOf({ page }, none), JSON.stringify(page)).toThrow(/`page` is not an object/);
  });

  it('fails loudly, naming the key, on a path with a quote sign, a space or any sign but letters, digits, the underscore, the hyphen, the dot and the slash, even where such a file stands (the one rule of ./still-path.mjs)', () => {
    for (const still of ['page/a".png', 'page/a\'.png', 'page/a b.png', 'page/a<b.png', 'page/a>b.png', 'page/a&b.png', 'page/a$b.png', 'page/a%22b.png', 'page//a.png', 'page/a.png/', 'page/.a.png']) {
      expect(() => stillOf({ page: { still } }, () => true), still).toThrow(`The config's \`${STILL_KEY}\` ("${still}") is not a path under the public folder`);
    }
    for (const still of ['landing.png', 'page/landing.png', 'page/first-view/landing_1920.webp', 'a-b/c.d.e.avif']) expect(stillOf({ page: { still } }, () => true)).toBe(still);
  });

  it('a config that gains the key is still a config the startup checks take, with no warning more, and the page\'s cut of it does not change', () => {
    const raw = readRawConfig(ROOT) as Record<string, unknown>;
    const facts = readConfigFacts(ROOT, raw);
    const before = loadConfig(raw, facts);
    const withKey = { ...raw, page: { still: 'page/landing.webp' } };
    const after = loadConfig(withKey, readConfigFacts(ROOT, withKey));
    expect(after.warnings).toEqual(before.warnings);
    expect(JSON.stringify(cutForPage(withKey))).toBe(JSON.stringify(cutForPage(raw)));
  });

  it('is handed to the page beside the cut, by the build (vite.config.ts), and the page type names it (src/core/page-config.ts)', () => {
    expect(readFileSync(resolve(ROOT, 'vite.config.ts'), 'utf8')).toContain('still: stillOf(raw, (path) => existsSync(resolve(root, PUBLIC_DIR, path))),');
    expect(readFileSync(resolve(ROOT, 'src', 'core', 'page-config.ts'), 'utf8')).toMatch(/^\s*still: string \| null;$/m);
    expect(readFileSync(resolve(ROOT, 'src', 'main.ts'), 'utf8')).toContain('still: page.still,');
  });
});
