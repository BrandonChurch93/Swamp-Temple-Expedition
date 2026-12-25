// The build (kit/05-ARCHITECTURE.md, Stack; The config). `npm run build` writes the static site to dist/.
// The config is checked here, at build time, against the files on disk: a build with a bad config fails loudly.
// The same facts travel into the page as a virtual module, so the page checks the config again when it starts.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import { loadConfig } from './src/core/config.ts';
import { readConfigFacts, readRawConfig } from './src/core/config-facts.ts';
import { cutForPage, type PageData } from './src/core/page-config.ts';
import { PUBLIC_DIR } from './src/core/public-dir.ts';
import { cutToPaths, gatherConfigPaths, pathsForFolders } from './src/build/page-cut.ts';
import { unitBoxes, viewCameras } from './src/build/view-cameras.ts';
import { NOTICES_FILE, noticesText, shippedPackages, type BundledModule, type EmittedFile } from './src/build/notices.ts';
import { creditsForPage } from './src/build/credits.ts';
import { markupWithStill, stillOf } from './src/build/page-still.ts';
import { entryStamp } from './src/build/entry-facts.ts';
import { MeshoptEncoder } from 'meshoptimizer';
import { packSite } from './src/build/pack-site.ts';
import { soundStepOfTheBuild } from './src/build/sound-packs.ts';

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
  const entry = entryStamp(root, resolved);
  let productionBuild = false;
  return {
    name: 'showcase-facts',
    configResolved(config) {
      productionBuild = config.command === 'build' && config.isProduction && !config.build.watch;
    },
    buildStart() {
      entry.start(productionBuild);
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) { return entry.markup(html, ctx); },
    },
    resolveId(source) {
      return source === id ? resolved : null;
    },
    load(which) {
      if (which !== resolved) return null;
      entry.loading();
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
          vite: versionOf('vite'),
          typescript: versionOf('typescript'),
        },
        // Installed, and not in the page: the page imports nothing of the SDK (src/capture/headset.ts).
        installedNotInPage: { '@iwsdk/core': versionOf('@iwsdk/core') },
      };
      // The page carries the cut of the config that it reads and nothing else of the file: the whole
      // config was checked just above, here, where the whole file can be read.
      const world = loaded.config.world;
      const page: PageData = {
        config: cutForPage(raw),
        warnings: loaded.warnings.map((w) => ({ code: w.code, message: w.message })),
        silentWorld: loaded.silentWorld,
        hashes: { layout: facts.files[world.layout.path] ?? null, inventory: facts.files[world.inventory.path] ?? null },
        // The first view (src/capture/first-view.ts): its still, where the config names one, and its Credits, cut from CREDITS.md.
        still: stillOf(raw, (path) => existsSync(resolve(root, PUBLIC_DIR, path))),
        credits: creditsForPage(readFileSync(resolve(root, 'CREDITS.md'), 'utf8')),
      };
      entry.emitted(build, page.hashes);
      return `export const page = ${JSON.stringify(page)};\nexport const build = ${JSON.stringify(build)};\n`;
    },
  };
}

/**
 * The still of the first view in the page's own markup (src/build/page-still.ts, markupWithStill): where the
 * config names one, index.html leaves the build with the path in its one img, so the page asks for the picture
 * as its markup is read. The path is checked as the page's facts check it: a file that is not there fails the build.
 * The step writes into the repository's own index.html alone, known by the path of the file the build hands it,
 * and fails loudly there; any other page built with these plugins (a site of the tests with a page of its own) is
 * left as it is (the lead's word SP-19 of Dec 14, 2026).
 */
function stillInMarkup(): Plugin {
  return {
    name: 'showcase-still-in-markup',
    transformIndexHtml(html, ctx) {
      if (resolve(ctx.filename) !== resolve(root, 'index.html')) return html;
      return markupWithStill(html, stillOf(readRawConfig(root), (path) => existsSync(resolve(root, PUBLIC_DIR, path))));
    },
  };
}

/**
 * What the one state is made from, for the page (src/capture/walked.ts): the cut of the config that the
 * folders' code reads (src/build/page-cut.ts), and world/layout.json, world/inventory.json and the cues
 * of the sound list, whole. A module of its own, so that the page's start does not wait for it.
 */
function showcaseWorld(): Plugin {
  const id = 'virtual:showcase-world';
  const resolved = '\0' + id;
  return {
    name: 'showcase-world',
    resolveId(source) {
      return source === id ? resolved : null;
    },
    async load(which) {
      if (which !== resolved) return null;
      const raw = readRawConfig(root);
      // The whole config is checked here too: the cut is taken from a config that passed.
      const config = loadConfig(raw, readConfigFacts(root, raw)).config;
      const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
      const paths = pathsForFolders(await gatherConfigPaths(root));
      const sources = {
        config: cutToPaths(raw, paths),
        layout: read(config.world.layout.path),
        // The inventory's head names the address of the repo, which no code reads: the site holds no address (tests/core/site.test.mjs).
        inventory: (({ repo: _address, ...rest }) => rest)(read(config.world.inventory.path)),
        cues: read((raw as { elevenlabs: { list: { file: string } } }).elevenlabs.list.file).cues,
      };
      // The look's numbers, where the quality team has made their file: the page hands them to the look whole (src/core/look-hook.ts).
      const lookPath = resolve(root, (raw as { look: { file: string } }).look.file);
      const lookFile = existsSync(lookPath) ? JSON.parse(readFileSync(lookPath, 'utf8')) : null;
      // The cameras of the judged views, found in the layout by the words of the whole config (src/build/view-cameras.ts).
      const cameras = { ...viewCameras(raw, sources.layout), unitBoxes: unitBoxes(sources.layout) };
      return `export const sources = ${JSON.stringify(sources)};\nexport const lookFile = ${JSON.stringify(lookFile)};\nexport const configPaths = ${JSON.stringify(paths)};\nexport const viewCameras = ${JSON.stringify(cameras)};\n`;
    },
  };
}

/**
 * Writes dist/THIRD-PARTY-NOTICES.txt from the modules the bundler put into the built scripts and from
 * the files it emits beside them (src/build/notices.ts; addendum 005, rule 12). A package with code or a
 * file in the site and no licence file fails the build.
 * Nothing on the page links to the file: it lies at that path of the site.
 */
function thirdPartyNotices(): Plugin {
  // The bundler names the file an emitted file was made from by its path from the root of the site it builds.
  let siteRoot = root;
  return {
    name: 'third-party-notices',
    apply: 'build',
    configResolved(config) {
      siteRoot = config.root;
    },
    generateBundle(_options, bundle) {
      const modules: BundledModule[] = [];
      // The second list (addendum 005, rule 12): the files the bundle emits that are no script of modules.
      // A decoder or a font ships this way, and its package gets its entry and its text like any other.
      const files: EmittedFile[] = [];
      for (const file of Object.values(bundle)) {
        if (file.type === 'asset') {
          files.push({ name: file.fileName, bytes: typeof file.source === 'string' ? Buffer.byteLength(file.source) : file.source.byteLength, from: (file.originalFileNames ?? []).map((name) => resolve(siteRoot, name)) });
          continue;
        }
        for (const [id, m] of Object.entries(file.modules)) modules.push({ id, renderedLength: m.renderedLength });
      }
      const packages = shippedPackages(modules, {
        root,
        // Made by showcaseFacts() above: the config and the facts of this repo.
        ownVirtual: ['virtual:showcase-facts', 'virtual:showcase-world'],
        // The bundler's own helpers that it writes into a site: they are code of these packages.
        virtualPackages: {
          'vite/': resolve(root, 'node_modules', 'vite'),
          'rolldown/': resolve(root, 'node_modules', 'rolldown'),
        },
        // The page itself: the bundler writes it and names no file it was made from.
        ownFiles: [/^index\.html$/],
      }, files);
      this.emitFile({ type: 'asset', fileName: NOTICES_FILE, source: noticesText(packages) });
    },
  };
}

/**
 * The build for the working address (the lead's note n2420 of 7:06 AM MT, Dec 4, 2026): `npm run build -- --mode working`.
 * The working copy is shown inside the hosting's frame, which gives the mouse over to no page, and the hosting's
 * check of a publish refuses a script that names the browser's interface for holding it. So this build takes
 * src/capture/mouse-free.ts in the place of src/capture/mouse-held.ts, the one file that names that interface:
 * its scripts do not hold the names at all. `npm run build`, the build for the live address, keeps them.
 */
export const WORKING_MODE = 'working';
const MOUSE_HELD = /^\.\/mouse-held\.ts$/;

function mouseOfTheBuild(): Plugin {
  return {
    name: 'showcase-mouse',
    config(_config, { mode }) {
      return mode === WORKING_MODE ? { resolve: { alias: [{ find: MOUSE_HELD, replacement: resolve(root, 'src/capture/mouse-free.ts') }] } } : undefined;
    },
  };
}

/**
 * The models of the built site, written again with their geometry as compressed buffers (src/build/pack-site.ts;
 * kit/06-ASSETS.md, Models: "Geometry compressed with meshopt where the three.js build in use reads it"). It runs
 * when the site is written, after the public folder was copied into it. The encoder is the one of the package
 * that is installed beside three's types; it runs here, in the build, and ships in nothing: the page only
 * decodes, with the decoder three carries (src/core/models.ts).
 */
function packedModels(): Plugin {
  let site = resolve(root, 'dist');
  return {
    name: 'showcase-packed-models',
    apply: 'build',
    configResolved(config) {
      site = resolve(config.root, config.build.outDir);
    },
    async writeBundle() {
      await MeshoptEncoder.ready;
      const packed = packSite(site, resolve(root, 'node_modules', '.cache', 'showcase-packed-models'), MeshoptEncoder);
      if (packed.files > 0) this.info(`models: ${packed.files} in the site, ${packed.smaller} written smaller (${packed.fromStore} out of the store): ${packed.bytesBefore} bytes before, ${packed.bytesAfter} after; the largest is ${packed.largest?.path} with ${packed.largest?.bytes} bytes`);
    },
  };
}

/**
 * The sound packs of the built site (src/build/sound-packs.ts; kit/12-SOUND.md, 10: packs are "copied into
 * `public/audio/` at build time"). It runs when a build starts, before the public folder is copied into the site:
 * each pack the index names (`elevenlabs.sourceRepo.packIndex`) goes from the private sound repo on this machine
 * into `public/audio/`, which the public repo ignores, with the bytes the index holds a sum of. Packs only: no take
 * and no other file. On a machine with no pack, or in a repo with no index, nothing is copied and the world is
 * silent, which is no failure; where packs stand and do not agree with the index, the build stops.
 */
function soundPacks(): Plugin {
  return {
    name: 'showcase-sound-packs',
    apply: 'build',
    buildStart() {
      const repo = (readRawConfig(root) as { elevenlabs?: { sourceRepo?: { path?: string; packIndex?: string; folders?: { packs?: string } } } }).elevenlabs?.sourceRepo;
      // One line in every build, with a pack or with none: pack or no pack, pieces, bytes.
      soundStepOfTheBuild({
        indexPath: resolve(root, repo?.packIndex ?? 'audio/packs.json'),
        packsDir: resolve(root, repo?.path ?? 'audio/private', repo?.folders?.packs ?? 'packs'),
        publicAudioDir: resolve(root, PUBLIC_DIR, 'audio'),
      }, (line) => this.info(line), PUBLIC_DIR);
    },
  };
}

export default defineConfig({
  root,
  base: './',
  plugins: [showcaseFacts(), showcaseWorld(), stillInMarkup(), thirdPartyNotices(), mouseOfTheBuild(), packedModels(), soundPacks()],
  // What the world loads ships from the public folder (kit/05-ARCHITECTURE.md, Folders): the files of the
  // build's own pipeline, copied into the site, each at its path under that folder; a model among them is then
  // written again smaller, with the same corners and triangles (packedModels(), above). They are no
  // package's files, so the notices, which list the packages of the bundle, name none of them.
  publicDir: resolve(root, PUBLIC_DIR),
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2022',
    sourcemap: false,
    chunkSizeWarningLimit: 2000,
  },
  server: { host: '127.0.0.1' },
});
