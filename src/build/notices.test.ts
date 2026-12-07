import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { noticesText, ownNoticeOf, packageDirOf, shippedPackages } from './notices.ts';

// A small made-up repo under out/work/ (git ignores it): our own code, and four installed packages.
const ROOT = resolve(__dirname, '..', '..', 'out', 'work', 'test-notices', 'repo');
const MIT = 'The MIT License\n\nCopyright (c) 2026 The Reed Authors\n\nPermission is hereby granted, free of charge, to any person.\n';

const OFL = 'Copyright 2019 The Fen Project Authors (https://example.org/fen)\n\nThis Font Software is licensed under the SIL Open Font License, Version 1.1.\n\nSIL OPEN FONT LICENSE Version 1.1 - 26 February 2007\n\nPERMISSION & CONDITIONS\n';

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
  pkg('@type/fen', { name: '@type/fen', version: '5.0.1', license: 'OFL-1.1' }, { LICENSE: OFL, 'index.css': '' });
  pkg('@type/mire', { name: '@type/mire', version: '1.0.0', license: 'OFL-1.1' }, { LICENSE: 'SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007\n\nPERMISSION & CONDITIONS\n' });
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
    expect(() => shippedPackages([{ id: at('node_modules', 'bare', 'index.js'), renderedLength: 12 }], options)).toThrow(/the package "bare" \(bare 9\.0\.0\) ships in the site \(the module ".*index\.js"\) and has no licence file/);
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
    expect(noticesText([])).toContain('No package has code in the built scripts, and none ships as a file.');
  });
});

// Addendum 005, rule 12: a text for every shipped package, an entry for each decoder, and a check that fails
// on a shipped package with no text. A decoder ships as a file of its own: no module of it is in a script.
describe('a package that ships as a file of its own', () => {
  const decoder = { name: 'assets/decoder-Ab12.wasm', bytes: 1000, from: [at('node_modules', 'reed', 'dist', 'decoder.wasm')] };

  it('gets its entry and its text, though no line of it is in a script', () => {
    const found = shippedPackages([], options, [decoder]);
    expect(found.map((p) => [p.installedAs, p.modules, p.shipsAsFiles])).toEqual([['reed', 0, [{ name: decoder.name, bytes: 1000 }]]]);
    const text = noticesText(found);
    expect(text).toContain('Package: reed\n');
    expect(text).toContain('In the built scripts: 0 modules, 0 bytes\nShips as a file: assets/decoder-Ab12.wasm, 1000 bytes\n');
    expect(text).toContain(MIT);
  });

  it('is one entry with the package whose code is in the scripts too, its files in the order of their names', () => {
    const second = { name: 'assets/a-first.js', bytes: 7, from: [at('node_modules', 'reed', 'dist', 'worker.js')] };
    const found = shippedPackages([{ id: at('node_modules', 'reed', 'a.js'), renderedLength: 5 }], options, [decoder, second, decoder]);
    expect(found.length).toBe(1);
    expect(found[0].modules).toBe(1);
    expect(found[0].shipsAsFiles.map((f) => f.name)).toEqual(['assets/a-first.js', 'assets/decoder-Ab12.wasm']);
  });

  it('fails the build, naming the package and the file, when the package has no licence file', () => {
    const bare = { name: 'assets/basis-Zz99.wasm', bytes: 50, from: [at('node_modules', 'bare', 'basis.wasm')] };
    expect(() => shippedPackages([], options, [bare])).toThrow(/the package "bare" \(bare 9\.0\.0\) ships in the site \(the file "assets\/basis-Zz99\.wasm"\) and has no licence file/);
  });

  it('fails the build on a file that cannot be placed, and takes a file of this repo and the page itself as our own', () => {
    expect(() => shippedPackages([], options, [{ name: 'assets/mystery.bin', bytes: 3, from: [] }])).toThrow(/the site holds the file "assets\/mystery\.bin" \(3 bytes\), and the bundler names no file it was made from/);
    expect(() => shippedPackages([], options, [{ name: 'assets/far.bin', bytes: 3, from: [resolve(ROOT, '..', 'elsewhere', 'far.bin')] }])).toThrow(/neither in this repo nor in a node_modules folder/);
    const ours = [{ name: 'index.html', bytes: 900, from: [] }, { name: 'assets/letters-Qq11.woff2', bytes: 40000, from: [at('src', 'letters.woff2')] }];
    expect(shippedPackages([], { ...options, ownFiles: [/^index\.html$/] }, ours)).toEqual([]);
  });
});

// Addendum 004, rule 17: a font under the SIL Open Font License takes its licence text and its copyright line
// with it into the built site. The font of the words is in a script (the bundler writes its bytes there).
describe('a font that ships', () => {
  const inScript = { id: `${at('node_modules', '@type', 'fen', 'files', 'fen-latin-500-normal.woff')}?inline`, renderedLength: 35000 };

  it('in a script: its package is named with its licence field, its copyright line and its licence word for word', () => {
    const found = shippedPackages([inScript], options);
    expect(found.map((p) => [p.installedAs, p.modules, p.bytes, p.font])).toEqual([['@type/fen', 1, 35000, true]]);
    const text = noticesText(found);
    expect(text).toContain('Package: @type/fen\nVersion: 5.0.1\nLicence field: OFL-1.1\nCopyright line: Copyright 2019 The Fen Project Authors (https://example.org/fen)\nIn the built scripts: 1 module, 35000 bytes\n');
    expect(text).toContain(OFL);
  });

  it('as a file of its own: the same entry, with the file named', () => {
    const asFile = { name: 'assets/fen-latin-500-normal-Kk42.woff2', bytes: 28000, from: [at('node_modules', '@type', 'fen', 'files', 'fen-latin-500-normal.woff2')] };
    const found = shippedPackages([], options, [asFile]);
    expect(found.map((p) => [p.installedAs, p.font])).toEqual([['@type/fen', true]]);
    const text = noticesText(found);
    expect(text).toContain('Copyright line: Copyright 2019 The Fen Project Authors (https://example.org/fen)\n');
    expect(text).toContain('Ships as a file: assets/fen-latin-500-normal-Kk42.woff2, 28000 bytes\n');
    expect(text).toContain(OFL);
  });

  it('fails the build, naming the package, when its licence file holds no copyright line', () => {
    const noLine = /the package "@type\/mire" \(@type\/mire 1\.0\.0\) ships a font in the site, and no licence file in .* holds a copyright line/;
    expect(() => shippedPackages([{ id: `${at('node_modules', '@type', 'mire', 'files', 'mire.woff')}?inline`, renderedLength: 9 }], options)).toThrow(noLine);
    expect(() => shippedPackages([], options, [{ name: 'assets/mire-Aa00.ttf', bytes: 9, from: [at('node_modules', '@type', 'mire', 'files', 'mire.ttf')] }])).toThrow(noLine);
    // A package that ships code and no font may stand without such a line, as before.
    expect(shippedPackages([{ id: at('node_modules', '@marsh', 'moss', 'index.js'), renderedLength: 30 }], options)[0].font).toBe(false);
    // And a font the bundler kept nothing of ships nothing.
    expect(shippedPackages([{ id: `${at('node_modules', '@type', 'mire', 'files', 'mire.woff')}?inline`, renderedLength: 0 }], options)).toEqual([]);
  });
});

// A package can carry another's code in a file that begins with that other's notice. The bundler drops such
// first lines, so they are read from the file as installed and written under the package's entry.
describe('a module that begins with a notice of its own', () => {
  const lines = '// This file is part of the sedge library and is distributed under the terms of MIT License.\n// Copyright (C) 2020-2026, by A Sedge Author\nvar sedge = 1;\n// Copyright (c) 1999 Nobody: a later comment is not read\n';
  const block = '/**\n * @license\n * Copyright 2010-2026 Reed Authors\n * SPDX-License-Identifier: MIT\n */\nconst reed = 2;\n';
  const plain = '// A helper of the reeds.\nexport const n = 3;\n';
  const late = 'export const m = 4;\n// Copyright (c) 2001 Somebody\n';
  const lib = (name: string) => at('node_modules', 'reed', 'libs', name);

  beforeAll(() => {
    mkdirSync(at('node_modules', 'reed', 'libs'), { recursive: true });
    for (const [name, text] of Object.entries({ 'sedge.js': lines, 'block.js': block, 'plain.js': plain, 'late.js': late })) writeFileSync(lib(name), text);
  });

  it('is read from the comment the file opens with, and from nothing after its first line of code', () => {
    expect(ownNoticeOf(lib('sedge.js'))).toEqual(['This file is part of the sedge library and is distributed under the terms of MIT License.', 'Copyright (C) 2020-2026, by A Sedge Author']);
    expect(ownNoticeOf(lib('block.js'))).toEqual(['@license', 'Copyright 2010-2026 Reed Authors', 'SPDX-License-Identifier: MIT']);
    expect(ownNoticeOf(lib('plain.js'))).toBeNull();
    expect(ownNoticeOf(lib('late.js'))).toBeNull();
    expect(ownNoticeOf(lib('not-there.js'))).toBeNull();
  });

  it('is named under its package with that notice word for word, once, in the order of the modules\' paths', () => {
    const found = shippedPackages(
      [
        { id: lib('sedge.js'), renderedLength: 400 },
        { id: `${lib('sedge.js')}?url`, renderedLength: 10 },
        { id: lib('plain.js'), renderedLength: 20 },
        { id: lib('block.js'), renderedLength: 30 },
        { id: at('node_modules', 'reed', 'build', 'a.js'), renderedLength: 1000 },
      ],
      options,
    );
    expect(found.map((p) => [p.installedAs, p.modules, p.carried.map((c) => c.module)])).toEqual([['reed', 5, ['libs/block.js', 'libs/sedge.js']]]);
    expect(noticesText(found)).toContain(
      'In the built scripts: 5 modules, 1460 bytes\n' +
        'Begins with a notice of its own: libs/block.js\n  @license\n  Copyright 2010-2026 Reed Authors\n  SPDX-License-Identifier: MIT\n' +
        'Begins with a notice of its own: libs/sedge.js\n  This file is part of the sedge library and is distributed under the terms of MIT License.\n  Copyright (C) 2020-2026, by A Sedge Author\n',
    );
  });

  it('is not named for a module the bundler kept nothing of, and a package without one reads as before', () => {
    expect(shippedPackages([{ id: lib('sedge.js'), renderedLength: 0 }], options)).toEqual([]);
    const found = shippedPackages([{ id: lib('plain.js'), renderedLength: 20 }], options);
    expect(found[0].carried).toEqual([]);
    expect(noticesText(found)).not.toContain('Begins with a notice of its own');
  });
});
