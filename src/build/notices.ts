// The notices that the licences of shipped packages ask for (the manager's ruling, Dec 2, 2026): they are
// written into the built site when it is built, as dist/THIRD-PARTY-NOTICES.txt, and into no file of the repo.
// The list comes from the bundle itself: every module the bundler put code from into a built script is
// placed with the package it came from. Nothing is typed by hand, so a package that ships later is added
// without anyone remembering it; and a module that cannot be placed, or a package with no licence file,
// fails the build with a plain message.
// A package can also ship as a file of its own and no line of script: a decoder that the page fetches, a font
// (addendum 005, rule 12). The bundler writes such a file into the site as an emitted file, and names the
// file it was made from. Those are placed with their packages the same way, so a decoder gets its entry and
// its text, and a file that cannot be placed, or whose package has no licence file, stops the build too.
// A package can carry another's code inside it, in a file that begins with that other's own notice (the
// decoder of compressed models that three carries is such a file). The bundler drops those first lines, so
// they are read from the file as installed and written under the package's entry, word for word.
// This file runs at build time only (vite.config.ts); the page never loads it.
import { closeSync, existsSync, openSync, readdirSync, readFileSync, readSync, statSync } from 'node:fs';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';

export const NOTICES_FILE = 'THIRD-PARTY-NOTICES.txt';

/** One module of the bundle: its id as the bundler names it, and how many bytes of it were written out. */
export interface BundledModule {
  id: string;
  renderedLength: number;
}

/** One file the bundler wrote into the site that is no script of modules: a decoder, a font, a picture. */
export interface EmittedFile {
  /** Its path in the site. */
  name: string;
  bytes: number;
  /** The files it was made from, as the bundler names them; none when a plugin made it out of nothing. */
  from: string[];
}

export interface NoticeOptions {
  /** The repo's root: a file under it, and not under a node_modules folder, is our own code. */
  root: string;
  /** Virtual modules that are our own (made by a plugin of this repo), by id. */
  ownVirtual?: string[];
  /** Virtual modules that are a package's code, by the start of their id: the folder of that package. */
  virtualPackages?: Record<string, string>;
  /** Emitted files that are our own though the bundler names no file they were made from (the page itself), by their path in the site. */
  ownFiles?: RegExp[];
}

export interface ShippedPackage {
  /** The name it is installed under (its folder under node_modules). */
  installedAs: string;
  /** The name in its own package.json (it differs when a package is installed under an alias). */
  name: string;
  version: string;
  /** The licence field of its package.json, as written, or null when it has none. */
  licence: string | null;
  dir: string;
  /** How many modules of it are in the built scripts, and their bytes as written out. */
  modules: number;
  bytes: number;
  /** The files of it that ship as files of their own (a decoder, a font): path in the site and bytes. */
  shipsAsFiles: { name: string; bytes: number }[];
  /** Its licence files as installed: name and whole text. */
  files: { name: string; text: string }[];
  /** The first copyright line of its licence file, or null when the file has none. */
  copyright: string | null;
  /** True when a font file of it ships, in a script or as a file of its own: its notice must hold a copyright line. */
  font: boolean;
  /**
   * The modules of it in the built scripts that begin with a notice of their own (a copyright line in the
   * comment the file opens with): the module's path in the package and that comment's lines, word for word.
   */
  carried: { module: string; lines: string[] }[];
}

/** How much of a module's start is read for the comment it opens with. */
const HEAD_BYTES = 4096;
const COPYRIGHT_IN_A_LINE = /(copyright\b|\(c\)|©)/i;

/**
 * The comment a file opens with, line by line and without its marks, when it holds a copyright line; else
 * null. Only what stands before the first line of code is read: `//` lines, or one block from the first line.
 */
export function ownNoticeOf(file: string): string[] | null {
  if (!existsSync(file) || !statSync(file).isFile()) return null;
  const buffer = Buffer.alloc(HEAD_BYTES);
  const handle = openSync(file, 'r');
  let got = 0;
  try {
    got = readSync(handle, buffer, 0, HEAD_BYTES, 0);
  } finally {
    closeSync(handle);
  }
  const head = buffer.subarray(0, got).toString('utf8').replace(/^\uFEFF/, '');
  const lines: string[] = [];
  if (head.startsWith('//')) {
    for (const line of head.split(/\r?\n/)) {
      if (!line.startsWith('//')) break;
      lines.push(line.replace(/^\/\/+\s?/, '').trimEnd());
    }
  } else if (head.startsWith('/*')) {
    const end = head.indexOf('*/');
    if (end < 0) return null;
    for (const line of head.slice(2, end).split(/\r?\n/)) lines.push(line.replace(/^\s*\*+\s?/, '').trimEnd());
  }
  const kept = lines.filter((line, i) => line !== '' || (i > 0 && i < lines.length - 1));
  while (kept.length > 0 && kept[0] === '') kept.shift();
  while (kept.length > 0 && kept[kept.length - 1] === '') kept.pop();
  return kept.some((line) => COPYRIGHT_IN_A_LINE.test(line)) ? kept : null;
}

const LICENCE_NAME = /^(licen[sc]e|copying|unlicen[sc]e)([.\-_].*)?$/i;
/** A font file, by its ending. A font takes its licence text and its copyright line into the site (addendum 004, rule 17). */
const FONT_FILE = /\.(woff2?|ttf|otf)$/i;
const NOTICE_NAME = /^(notice|copyright|third[-_]?party[-_]?(licen[sc]es?|notices?))([.\-_].*)?$/i;

/** The folder of the package a file under node_modules belongs to, or null for a file that is not under one. */
export function packageDirOf(file: string): string | null {
  const parts = file.split(/[\\/]/);
  const at = parts.lastIndexOf('node_modules');
  if (at < 0 || at + 1 >= parts.length) return null;
  const scoped = parts[at + 1].startsWith('@');
  const end = at + (scoped ? 3 : 2);
  if (end > parts.length) return null;
  return parts.slice(0, end).join(sep);
}

function readPackage(dir: string, why: string): ShippedPackage {
  const manifest = join(dir, 'package.json');
  if (!existsSync(manifest)) {
    throw new Error(`notices: ${why} belongs to ${dir}, which has no package.json: its name, version and licence cannot be read. The build stops.`);
  }
  const pkg = JSON.parse(readFileSync(manifest, 'utf8')) as { name?: string; version?: string; license?: unknown; licenses?: unknown };
  const parts = dir.split(/[\\/]/);
  const at = parts.lastIndexOf('node_modules');
  const installedAs = at >= 0 ? parts.slice(at + 1).join('/') : (pkg.name ?? dir);
  const field = pkg.license ?? pkg.licenses ?? null;
  const licence = field === null ? null : typeof field === 'string' ? field : JSON.stringify(field);
  const names = readdirSync(dir)
    .filter((n) => (LICENCE_NAME.test(n) || NOTICE_NAME.test(n)) && statSync(join(dir, n)).isFile())
    .sort();
  if (!names.some((n) => LICENCE_NAME.test(n))) {
    throw new Error(
      `notices: the package "${installedAs}" (${pkg.name ?? 'no name'} ${pkg.version ?? 'no version'}) ships in the site (${why}) and has no licence file in ${dir}. ` +
        'Its notice cannot be written, so the build stops. Either the package must not ship, or its licence must be found and the lead told.',
    );
  }
  const files = names.map((name) => ({ name, text: readFileSync(join(dir, name), 'utf8') }));
  let copyright: string | null = null;
  for (const f of files.filter((x) => LICENCE_NAME.test(x.name))) {
    const line = f.text.split(/\r?\n/).find((l) => /^\s*(copyright\b|\(c\)|©)/i.test(l));
    if (line) {
      copyright = line.trim();
      break;
    }
  }
  return { installedAs, name: pkg.name ?? installedAs, version: pkg.version ?? 'unknown', licence, dir, modules: 0, bytes: 0, shipsAsFiles: [], files, copyright, font: false, carried: [] };
}

/**
 * The packages that ship in the site, by the name they are installed under: those whose code is in the built
 * scripts, and those of which a file ships as a file of its own (`files`: the bundle's emitted files).
 * Throws when a module or a file cannot be placed, or a package has no licence file.
 */
export function shippedPackages(modules: BundledModule[], options: NoticeOptions, files: EmittedFile[] = []): ShippedPackage[] {
  const root = resolve(options.root);
  const own = new Set(options.ownVirtual ?? []);
  const virtual = Object.entries(options.virtualPackages ?? {});
  const found = new Map<string, ShippedPackage>();
  for (const m of modules) {
    // A module the bundler kept nothing of has no code in the site.
    if (!(m.renderedLength > 0)) continue;
    let dir: string | null;
    if (m.id.startsWith('\0')) {
      const id = m.id.slice(1);
      if (own.has(id)) continue;
      const hit = virtual.find(([prefix]) => id.startsWith(prefix));
      if (!hit) {
        throw new Error(
          `notices: the built scripts hold ${m.renderedLength} bytes of the virtual module "${id}", and no rule says which package it comes from. ` +
            'Name it in vite.config.ts (as our own, or as a package\'s). The build stops.',
        );
      }
      dir = hit[1];
    } else {
      const file = m.id.replace(/[?#].*$/, '');
      dir = packageDirOf(file);
      if (dir === null) {
        const rel = relative(root, resolve(file));
        if (rel.startsWith('..') || isAbsolute(rel)) {
          throw new Error(`notices: the built scripts hold code of "${m.id}", which is neither in this repo nor in a node_modules folder. The build stops.`);
        }
        continue; // our own code
      }
    }
    let entry = found.get(dir);
    if (!entry) {
      entry = readPackage(dir, `the module "${m.id.replace('\0', '')}"`);
      found.set(dir, entry);
    }
    entry.modules += 1;
    entry.bytes += m.renderedLength;
    if (!m.id.startsWith('\0') && FONT_FILE.test(m.id.replace(/[?#].*$/, ''))) entry.font = true;
    if (!m.id.startsWith('\0')) {
      const file = m.id.replace(/[?#].*$/, '');
      const module = relative(dir, resolve(file)).split(sep).join('/');
      const lines = ownNoticeOf(file);
      if (lines !== null && !entry.carried.some((c) => c.module === module)) entry.carried.push({ module, lines });
    }
  }
  for (const f of files) {
    if (f.from.length === 0) {
      if ((options.ownFiles ?? []).some((own) => own.test(f.name))) continue;
      throw new Error(
        `notices: the site holds the file "${f.name}" (${f.bytes} bytes), and the bundler names no file it was made from, so it cannot be placed with a package or with this repo. ` +
          'Name it in vite.config.ts as our own, or ship it through an import that names its file. The build stops.',
      );
    }
    for (const origin of f.from) {
      const file = resolve(origin.replace(/[?#].*$/, ''));
      const dir = packageDirOf(file);
      if (dir === null) {
        const rel = relative(root, resolve(file));
        if (rel.startsWith('..') || isAbsolute(rel)) {
          throw new Error(`notices: the site holds the file "${f.name}", made from "${origin}", which is neither in this repo nor in a node_modules folder. The build stops.`);
        }
        continue; // our own file
      }
      let entry = found.get(dir);
      if (!entry) {
        entry = readPackage(dir, `the file "${f.name}"`);
        found.set(dir, entry);
      }
      if (!entry.shipsAsFiles.some((x) => x.name === f.name)) entry.shipsAsFiles.push({ name: f.name, bytes: f.bytes });
      if (FONT_FILE.test(file)) entry.font = true;
    }
  }
  for (const entry of found.values()) {
    if (entry.font && entry.copyright === null) {
      throw new Error(
        `notices: the package "${entry.installedAs}" (${entry.name} ${entry.version}) ships a font in the site, and no licence file in ${entry.dir} holds a copyright line. ` +
          'A font takes its licence text and its copyright line with it, so the build stops. The line must be found and the lead told.',
      );
    }
  }
  for (const entry of found.values()) entry.shipsAsFiles.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const entry of found.values()) entry.carried.sort((a, b) => (a.module < b.module ? -1 : a.module > b.module ? 1 : 0));
  return [...found.values()].sort((a, b) => (a.installedAs < b.installedAs ? -1 : a.installedAs > b.installedAs ? 1 : a.dir < b.dir ? -1 : 1));
}

const RULE = '='.repeat(78);

/** The text of the notices file. The same packages give the same bytes: no date, no path of this machine. */
export function noticesText(packages: ShippedPackage[]): string {
  const out: string[] = [];
  out.push('THIRD-PARTY NOTICES');
  out.push('');
  out.push('The scripts of this site hold code of the packages below. This file is written when the site is');
  out.push('built, from the list of modules in the built scripts: each package\'s name, version and licence');
  out.push('field as installed, and the whole text of its licence file as installed. A package of which a');
  out.push('file ships as a file of its own (a decoder, a font) is listed the same way, with that file.');
  out.push('A module that begins with a notice of its own is named under its package, with that notice\'s lines.');
  out.push('');
  if (packages.length === 0) out.push('No package has code in the built scripts, and none ships as a file.');
  else {
    out.push(`Packages: ${packages.length}`);
    for (const p of packages) out.push(`  ${p.installedAs} ${p.version} (${p.licence ?? 'no licence field'})`);
  }
  out.push('');
  for (const p of packages) {
    out.push(RULE);
    out.push(`Package: ${p.installedAs}`);
    if (p.name !== p.installedAs) out.push(`Published as: ${p.name}`);
    out.push(`Version: ${p.version}`);
    out.push(`Licence field: ${p.licence ?? 'none in its package.json'}`);
    out.push(`Copyright line: ${p.copyright ?? 'none in its licence file'}`);
    out.push(`In the built scripts: ${p.modules} ${p.modules === 1 ? 'module' : 'modules'}, ${p.bytes} bytes`);
    for (const f of p.shipsAsFiles) out.push(`Ships as a file: ${f.name}, ${f.bytes} bytes`);
    for (const c of p.carried) {
      out.push(`Begins with a notice of its own: ${c.module}`);
      for (const line of c.lines) out.push(`  ${line}`);
    }
    for (const f of p.files) {
      out.push(RULE);
      out.push(`${p.installedAs} ${p.version}: ${f.name}, as installed`);
      out.push(RULE);
      out.push('');
      out.push(f.text.endsWith('\n') ? f.text.slice(0, -1) : f.text);
      out.push('');
    }
  }
  return out.join('\n') + (out[out.length - 1] === '' ? '' : '\n');
}
