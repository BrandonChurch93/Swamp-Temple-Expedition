import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { noticesText, packageDirOf, shippedPackages } from './notices.ts';

// A small made-up repo under out/work/ (git ignores it): our own code, and four installed packages.
const ROOT = resolve(__dirname, '..', '..', 'out', 'work', 'test-notices', 'repo');
const MIT = 'The MIT License\n\nCopyright (c) 2026 The Reed Authors\n\nPermission is hereby granted, free of charge, to any person.\n';

function pkg(folder: string, manifest: Record<string, unknown>, files: Record<string, string>): void {
  const dir = join(ROOT, 'node_modules', ...folder.split('/'));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'package.json'), JSON.stringify(manifest));
  for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
}

const at = (...parts: string[]) => join(ROOT, ...parts);
const options = { root: ROOT, ownVirtual: ['virtual:ours'], virtualPackages: { 'helper/': at('node_modules', 'helper') } };

beforeAll(() => {
  rmSync(ROOT, { recursive: true, force: true });
  mkdirSync(join(ROOT, 'src'), { recursive: true });
  pkg('reed', { name: 'reed-fork', version: '1.2.3', license: 'MIT' }, { LICENSE: MIT, 'index.js': '' });
  pkg('@marsh/moss', { name: '@marsh/moss', version: '0.4.0', license: 'Apache-2.0' }, { 'LICENSE.md': 'Apache License\nVersion 2.0\n', NOTICE: 'Moss\nCopyright 2025 Marsh\n' });
  pkg('bare', { name: 'bare', version: '9.0.0', license: 'ISC' }, { 'README.md': 'no licence file here' });
  pkg('helper', { name: 'helper', version: '2.0.0' }, { 'LICENSE.txt': 'Helper licence\n(c) 2024 Helper\n' });
  pkg('reed/node_modules/inner', { name: 'inner', version: '0.0.1', license: 'BSD-3-Clause' }, { COPYING: 'Copyright 2020 Inner\nRedistribution and use.\n' });
});

describe('the packages whose code is in the built scripts', () => {
  it('are found from the modules of the bundle, each once, by the name they are installed under', () => {
    const found = shippedPackages(
      [
        { id: at('src', 'main.ts'), renderedLength: 900 },
        { id: '\0virtual:ours', renderedLength: 50 },
        { id: at('node_modules', 'reed', 'build', 'a.js'), renderedLength: 1000 },
        { id: at('node_modules', 'reed', 'build', 'b.js') + '?worker', renderedLength: 200 },
        { id: at('node_modules', '@marsh', 'moss', 'index.js'), renderedLength: 30 },
        { id: at('node_modules', 'reed', 'node_modules', 'inner', 'i.js'), renderedLength: 7 },
        { id: '\0helper/preload.js', renderedLength: 11 },
      ],
      options,
    );
    expect(found.map((p) => [p.installedAs, p.name, p.version, p.licence, p.modules, p.bytes])).toEqual([
      ['@marsh/moss', '@marsh/moss', '0.4.0', 'Apache-2.0', 1, 30],
      ['helper', 'helper', '2.0.0', null, 1, 11],
      ['inner', 'inner', '0.0.1', 'BSD-3-Clause', 1, 7],
      ['reed', 'reed-fork', '1.2.3', 'MIT', 2, 1200],
    ]);
    expect(found[3].copyright).toBe('Copyright (c) 2026 The Reed Authors');
    expect(found[0].files.map((f) => f.name)).toEqual(['LICENSE.md', 'NOTICE']);
    expect(found[0].copyright).toBeNull();
    expect(found[1].copyright).toBe('(c) 2024 Helper');
  });

  it('leave out a package the bundler kept nothing of', () => {
    const found = shippedPackages([{ id: at('node_modules', 'bare', 'index.js'), renderedLength: 0 }, { id: at('node_modules', 'reed', 'a.js'), renderedLength: 1 }], options);
    expect(found.map((p) => p.installedAs)).toEqual(['reed']);
  });

  it('fail the build, naming the package, when a package in the bundle has no licence file', () => {
    expect(() => shippedPackages([{ id: at('node_modules', 'bare', 'index.js'), renderedLength: 12 }], options)).toThrow(/the package "bare" \(bare 9\.0\.0\) has code in the built scripts and no licence file/);
  });

  it('fail the build on code that cannot be placed: an unnamed virtual module, a file from outside', () => {
    expect(() => shippedPackages([{ id: '\0mystery/runtime.js', renderedLength: 40 }], options)).toThrow(/virtual module "mystery\/runtime\.js"/);
    expect(() => shippedPackages([{ id: resolve(ROOT, '..', 'elsewhere', 'x.js'), renderedLength: 40 }], options)).toThrow(/neither in this repo nor in a node_modules folder/);
  });

  it('place a file by the last node_modules folder on its path', () => {
    expect(packageDirOf(join('a', 'node_modules', '@s', 'p', 'lib', 'x.js'))).toBe(join('a', 'node_modules', '@s', 'p'));
    expect(packageDirOf(join('a', 'node_modules', 'p', 'node_modules', 'q', 'x.js'))).toBe(join('a', 'node_modules', 'p', 'node_modules', 'q'));
    expect(packageDirOf(join('a', 'src', 'x.js'))).toBeNull();
  });
});

describe('the text of the notices', () => {
  it('names each package with its version and licence field, and holds its licence file word for word', () => {
    const found = shippedPackages([{ id: at('node_modules', 'reed', 'a.js'), renderedLength: 5 }, { id: at('node_modules', '@marsh', 'moss', 'index.js'), renderedLength: 30 }], options);
    const text = noticesText(found);
    expect(text).toContain('Package: reed\nPublished as: reed-fork\nVersion: 1.2.3\nLicence field: MIT\nCopyright line: Copyright (c) 2026 The Reed Authors\n');
    expect(text).toContain(MIT);
    expect(text).toContain('Package: @marsh/moss\nVersion: 0.4.0\nLicence field: Apache-2.0\nCopyright line: none in its licence file\n');
    expect(text).toContain('Moss\nCopyright 2025 Marsh\n');
    // The same packages give the same bytes, and no path of this machine is in them.
    expect(noticesText(found)).toBe(text);
    expect(text).not.toContain(ROOT);
    expect(text.endsWith('\n')).toBe(true);
  });

  it('says so when no package ships', () => {
    expect(noticesText([])).toContain('No package has code in the built scripts.');
  });
});
