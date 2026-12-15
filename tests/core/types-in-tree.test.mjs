// The type libraries that tsconfig.json names under compilerOptions.types lie inside the tree's own node_modules (the
// lead's GC-19 of Dec 14, 2026). tsc looks for such a library in every node_modules above the tree too, so the types
// could hold (tests/core/types.test.mjs) by a folder that no clone carries. The cheapest sure way, and no compiler is
// started: for each name, the files by which tsc finds it are asked of the disk under the root alone, a type library by
// its name (node_modules/@types/<name>/package.json) or a path into a package (node_modules/<name>.d.ts, or
// node_modules/<name>/package.json); one must be a file there, and package.json must name its package with a version.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { rootPath } from '../../tools/lib/config.mjs';

const read = (path) => JSON.parse(readFileSync(rootPath(path), 'utf8'));
const placesOf = (name) => [`node_modules/@types/${name}/package.json`, `node_modules/${name}.d.ts`, `node_modules/${name}/package.json`];
const names = read('tsconfig.json').compilerOptions?.types ?? [];

describe('the type libraries tsconfig.json names', () => {
  it('are named at all: the list is not empty, and every name is a word', () => {
    expect(names.length).toBeGreaterThan(0);
    expect(names.filter((name) => typeof name !== 'string' || name === '')).toEqual([]);
  });

  it.each(names)('%s lies inside the tree\'s own node_modules, and package.json names its package', (name) => {
    const found = placesOf(name).filter((path) => existsSync(rootPath(path)));
    expect(found, `none of these is a file under the root: ${placesOf(name).join(', ')}`).not.toEqual([]);
    const inTypes = found[0].startsWith('node_modules/@types/');
    const pkg = inTypes ? `@types/${name}` : name.split('/').slice(0, name.startsWith('@') ? 2 : 1).join('/');
    const { dependencies = {}, devDependencies = {} } = read('package.json');
    expect({ ...dependencies, ...devDependencies }[pkg], `package.json names no version of ${pkg}`).toEqual(expect.any(String));
  });
});
