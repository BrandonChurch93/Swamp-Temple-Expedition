// Finds the engine's capture module for the tools that draw through it (`look`).
// The module is tools/lib/capture.mjs, which the engine's builder writes. It gives:
//   openShowcase({ mode = 'capture', width, height, tier, query = {} })  ->  { page, info, close() }
//   drawStill(session, { view, tier, width, height, diagnostic = null, tick = null })
//                                                                        ->  { png, sha256, seconds }
//     (`tick` absent or null: the view as the page draws it; a whole number of 0 or more: the view's world at that tick)
//   drawFrame(session, index)                                            ->  { png, sha256, seconds }
// A test names a stand-in of its own with SWAMP_CAPTURE_MODULE, a path from the repo's root.
// The stand-in lives under tests/ and is never what a real run uses.
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { rootPath } from './config.mjs';

export const CAPTURE_MODULE = 'tools/lib/capture.mjs';

/** Returns { module, path, standIn }, or { module: null, path, why } when the module is not there. */
export async function loadCapture(env = process.env) {
  const named = env.SWAMP_CAPTURE_MODULE;
  const path = named || CAPTURE_MODULE;
  if (!existsSync(rootPath(path))) return { module: null, path, why: `${path} does not exist yet` };
  const module = await import(pathToFileURL(rootPath(path)).href);
  const missing = ['openShowcase', 'drawStill'].filter((name) => typeof module[name] !== 'function');
  if (missing.length) return { module: null, path, why: `${path} gives no ${missing.join(' and no ')}` };
  return { module, path, standIn: Boolean(named) };
}
