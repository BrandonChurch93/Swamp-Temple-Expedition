// The notices that the licences of shipped packages ask for (the manager's ruling, Dec 2, 2026): they are
// written into the built site when it is built, as dist/THIRD-PARTY-NOTICES.txt, and into no file of the repo.
// The list comes from the bundle itself: every module the bundler put code from into a built script is
// placed with the package it came from. Nothing is typed by hand, so a package that ships later is added
// without anyone remembering it; and a module that cannot be placed, or a package with no licence file,
// fails the build with a plain message.
// This file runs at build time only (vite.config.ts); the page never loads it.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';

export const NOTICES_FILE = 'THIRD-PARTY-NOTICES.txt';

/** One module of the bundle: its id as the bundler names it, and how many bytes of it were written out. */
export interface BundledModule {
  id: string;
  renderedLength: number;
}

export interface NoticeOptions {
  /** The repo's root: a file under it, and not under a node_modules folder, is our own code. */
  root: string;
  /** Virtual modules that are our own (made by a plugin of this repo), by id. */
  ownVirtual?: string[];
  /** Virtual modules that are a package's code, by the start of their id: the folder of that package. */
  virtualPackages?: Record<string, string>;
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
  /** Its licence files as installed: name and whole text. */
  files: { name: string; text: string }[];
  /** The first copyright line of its licence file, or null when the file has none. */
  copyright: string | null;
}

const LICENCE_NAME = /^(licen[sc]e|copying|unlicen[sc]e)([.\-_].*)?$/i;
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
      `notices: the package "${installedAs}" (${pkg.name ?? 'no name'} ${pkg.version ?? 'no version'}) has code in the built scripts and no licence file in ${dir}. ` +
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
  return { installedAs, name: pkg.name ?? installedAs, version: pkg.version ?? 'unknown', licence, dir, modules: 0, bytes: 0, files, copyright };
}

/**
 * The packages whose code is in the built scripts, by the name they are installed under.
 * Throws when a module with code in the bundle cannot be placed, or a package has no licence file.
 */
export function shippedPackages(modules: BundledModule[], options: NoticeOptions): ShippedPackage[] {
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
  }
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
  out.push('field as installed, and the whole text of its licence file as installed.');
  out.push('');
  if (packages.length === 0) out.push('No package has code in the built scripts.');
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
