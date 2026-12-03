// The build (kit/05-ARCHITECTURE.md, Stack; The config). `npm run build` writes the static site to dist/.
// The config is checked here, at build time, against the files on disk: a build with a bad config fails loudly.
// The same facts travel into the page as a virtual module, so the page checks the config again when it starts.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import { loadConfig } from './src/core/config.ts';
import { readConfigFacts, readRawConfig } from './src/core/config-facts.ts';
import { cutForPage, type PageData } from './src/core/page-config.ts';
import { NOTICES_FILE, noticesText, shippedPackages, type BundledModule } from './src/build/notices.ts';

const root = dirname(fileURLToPath(import.meta.url));

function versionOf(pkg: string): string {
  return JSON.parse(readFileSync(resolve(root, 'node_modules', pkg, 'package.json'), 'utf8')).version;
}

function git(...args: string[]): string | null {
  try {
    return execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
  } catch {
    return null;
  }
}

function showcaseFacts(): Plugin {
  const id = 'virtual:showcase-facts';
  const resolved = '\0' + id;
  return {
    name: 'showcase-facts',
    resolveId(source) {
      return source === id ? resolved : null;
    },
    load(which) {
      if (which !== resolved) return null;
      const raw = readRawConfig(root);
      const facts = readConfigFacts(root, raw);
      // Throws, and so fails the build, on any startup failure.
      const loaded = loadConfig(raw, facts);
      for (const w of loaded.warnings) this.warn(`config: ${w.code}: ${w.message}`);
      const dirty = git('status', '--porcelain', '--untracked-files=no');
      const build = {
        commit: git('rev-parse', 'HEAD'),
        // True when tracked files differed from the commit at build time.
        dirty: dirty === null ? null : dirty.length > 0,
        configSha256: createHash('sha256').update(readFileSync(resolve(root, 'config', 'showcase.json'))).digest('hex'),
        versions: {
          app: JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')).version,
          three: versionOf('three'),
          iwsdk: versionOf('@iwsdk/core'),
          vite: versionOf('vite'),
          typescript: versionOf('typescript'),
        },
      };
      // The page carries the cut of the config that it reads and nothing else of the file: the whole
      // config was checked just above, here, where the whole file can be read.
      const world = loaded.config.world;
      const page: PageData = {
        config: cutForPage(raw),
        warnings: loaded.warnings.map((w) => ({ code: w.code, message: w.message })),
        silentWorld: loaded.silentWorld,
        hashes: { layout: facts.files[world.layout.path] ?? null, inventory: facts.files[world.inventory.path] ?? null },
      };
      return `export const page = ${JSON.stringify(page)};\nexport const build = ${JSON.stringify(build)};\n`;
    },
  };
}

/**
 * Writes dist/THIRD-PARTY-NOTICES.txt from the modules the bundler put into the built scripts
 * (src/build/notices.ts). A package with code in the site and no licence file fails the build.
 * Nothing on the page links to the file: it lies at that path of the site.
 */
function thirdPartyNotices(): Plugin {
  return {
    name: 'third-party-notices',
    apply: 'build',
    generateBundle(_options, bundle) {
      const modules: BundledModule[] = [];
      for (const file of Object.values(bundle)) {
        if (file.type !== 'chunk') continue;
        for (const [id, m] of Object.entries(file.modules)) modules.push({ id, renderedLength: m.renderedLength });
      }
      const packages = shippedPackages(modules, {
        root,
        // Made by showcaseFacts() above: the config and the facts of this repo.
        ownVirtual: ['virtual:showcase-facts'],
        // The bundler's own helpers that it writes into a site: they are code of these packages.
        virtualPackages: {
          'vite/': resolve(root, 'node_modules', 'vite'),
          'rolldown/': resolve(root, 'node_modules', 'rolldown'),
        },
      });
      this.emitFile({ type: 'asset', fileName: NOTICES_FILE, source: noticesText(packages) });
    },
  };
}

export default defineConfig({
  root,
  base: './',
  plugins: [showcaseFacts(), thirdPartyNotices()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2022',
    sourcemap: false,
    chunkSizeWarningLimit: 2000,
  },
  server: { host: '127.0.0.1' },
});
