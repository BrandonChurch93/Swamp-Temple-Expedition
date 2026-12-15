// npm run pagestill: makes the still of the visitor's first view (kit/02-SUBJECT.md, The page: "First view: a
// still of the landing, as a frame of the world itself"; the lead's words SP-7 and SP-11 of Dec 14, 2026).
//
//   npm run pagestill          no flag: what is drawn, and where it goes, is written here and in the config
//
// One frame of the world itself, drawn by the repository's own still tool (tools/still.mjs) from the landing's
// view at the film tier, 1920 by 1080, to out/work/stills/ with its record; then the file is put, byte for byte
// as the tool wrote it, at the path the config names (`page.still`) under the public folder, where the build
// takes it into the site. A PNG with no lossy step: the format is chosen again when the still is made for good.
//
// The still tool's own rules hold: the site is drawn only where dist/ was built from the tree's head, and a view
// is written only where the page's record says the state it was drawn in. Where no still is written, nothing
// under the public folder is touched. The tool opens no picture and judges none.
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readConfig, readFlags, rootPath } from './lib/config.mjs';
import { pngSize } from './lib/png.mjs';
import { STILL_PATH_WORDS, mayBeStillPath } from '../src/build/still-path.mjs';

/** What the still tool is asked for: the landing's view of the world, at the film tier, at the size the page ships. */
export const PAGE_STILL = Object.freeze({ scene: 'world', view: 'landing.test', tier: 'film', width: 1920, height: 1080 });
/** Where the still tool writes it, with its record beside it, before it is put under the public folder. */
export const DRAWN_TO = 'out/work/stills/page-still.png';
/** The folder of the repo whose files the site serves from its own root (src/core/public-dir.ts). */
export const PUBLIC = 'public';

/**
 * The path under the public folder the config names for the still. Throws where it names none, or anything but
 * a plain path to a PNG under that folder. What a still's path may hold is one rule, kept in
 * src/build/still-path.mjs and used by the build's own check too (src/build/page-still.ts, stillOf); the tool
 * asks one thing more, that the path ends in .png, since a PNG is what it writes.
 */
export function pathOfStill(config) {
  const still = config && typeof config === 'object' && config.page && typeof config.page === 'object' ? config.page.still : undefined;
  if (typeof still !== 'string' || still === '') throw new Error('The config names no still (page.still): the path of the first view\'s picture under the public folder. Nothing was drawn.');
  if (!mayBeStillPath(still) || !still.endsWith('.png')) throw new Error(`The config's page.still ("${still}") is not a plain path to a PNG under the public folder: ${STILL_PATH_WORDS}, and the tool writes a PNG, so it ends in .png. Nothing was drawn.`);
  return still;
}

/**
 * One run of the tool. `draw` is the still tool's run (flags in, { file, record } out); a test hands in its own,
 * and its own folder for `publicDir`. Resolves to { file, bytes, width, height, sha256, drawn } once the still stands.
 */
export async function runPageStill({ flags = {}, config = readConfig(), draw, publicDir = rootPath(PUBLIC), say = console.log }) {
  const unknown = Object.keys(flags);
  if (unknown.length > 0) throw new Error(`pagestill takes no flag, and was given ${unknown.map((name) => `--${name}`).join(', ')}. What it draws is written in tools/page-still.mjs and where it goes in the config (page.still). Nothing was drawn.`);
  const still = pathOfStill(config);
  const made = await draw({ scene: PAGE_STILL.scene, view: PAGE_STILL.view, tier: PAGE_STILL.tier, width: String(PAGE_STILL.width), height: String(PAGE_STILL.height), out: DRAWN_TO });
  if (!made || typeof made.file !== 'string') throw new Error('The still tool wrote no still. Nothing under the public folder was touched.');
  const bytes = readFileSync(made.file);
  const size = pngSize(bytes);
  if (size === null) throw new Error('The still tool wrote a file that is no PNG. Nothing under the public folder was touched.');
  if (size.width !== PAGE_STILL.width || size.height !== PAGE_STILL.height) throw new Error(`The still tool wrote ${size.width} by ${size.height}, and ${PAGE_STILL.width} by ${PAGE_STILL.height} was asked. Nothing under the public folder was touched.`);
  const file = resolve(publicDir, ...still.split('/'));
  mkdirSync(dirname(file), { recursive: true });
  copyFileSync(made.file, file);
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  say(`pagestill: ${PUBLIC}/${still}, ${bytes.length} bytes, ${size.width} by ${size.height}, sha256 ${sha256}`);
  say(`  drawn by the still tool from the view ${PAGE_STILL.view} of the scene ${PAGE_STILL.scene} at the ${PAGE_STILL.tier} tier, at commit ${made.record?.code?.commit ?? 'unknown'}; its record stands beside ${DRAWN_TO}`);
  say('  a working still: write its commit and its sha256 into the config\'s page.stillNote, which tests/core/page-still.test.mjs holds the file to');
  return { file, bytes: bytes.length, width: size.width, height: size.height, sha256, drawn: made };
}

// Run as a command (not where a test imports it).
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  Promise.all([import('./still.mjs'), import('./lib/capture.mjs'), import('./lib/site-head.mjs')])
    .then(([{ runStill }, capture, { captureOfHead }]) => runPageStill({ flags: readFlags().flags, draw: (flags) => runStill({ flags, capture: captureOfHead(capture) }) }))
    .catch((e) => {
      console.error(`pagestill: ${e.message}`);
      process.exit(1);
    });
}
