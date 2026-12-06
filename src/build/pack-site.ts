// The build's last step on a built site: every model that was copied into it from the public folder is written
// again with its geometry as compressed buffers (./pack-model.ts). The files in the repo stay as their owners'
// pipelines wrote them, and whoever reads their bytes by code reads them as before; what the site serves is
// smaller and draws the same frame, byte for byte.
//
// What was packed once is kept in a store beside the installed packages, under a name made of the sum of the
// file's own bytes and the packer's version, so a second build of the same models only reads, sums and copies.
// The store is no part of the repo and no part of the site; with it gone the build packs again.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PACKER_VERSION, packModel, type ModelEncoder } from './pack-model.ts';

/** The ending of a model's file, as the drawer of built models asks for it (src/core/models.ts). */
export const MODEL_ENDING = '.glb';

export interface PackedSite {
  /** How many models the site holds, and how many of them the build wrote again, smaller. */
  files: number; smaller: number;
  /** How many of those came out of the store and were not packed in this build. */
  fromStore: number;
  /** The bytes of all the site's models before and after. */
  bytesBefore: number; bytesAfter: number;
  /** The largest model of the site after the step: its path from the site's root, and its bytes. */
  largest: { path: string; bytes: number } | null;
}

function modelsUnder(folder: string, from = ''): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(join(folder, from), { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))) {
    const path = from === '' ? entry.name : `${from}/${entry.name}`;
    if (entry.isDirectory()) out.push(...modelsUnder(folder, path));
    else if (entry.isFile() && entry.name.endsWith(MODEL_ENDING)) out.push(path);
  }
  return out;
}

/**
 * Packs every model under `site` in place. `store` is the folder that keeps what was packed before; null packs
 * each file anew and keeps nothing. A file that is no model the packer reads stops the build in words that name it.
 */
export function packSite(site: string, store: string | null, encoder: ModelEncoder): PackedSite {
  const result: PackedSite = { files: 0, smaller: 0, fromStore: 0, bytesBefore: 0, bytesAfter: 0, largest: null };
  if (!existsSync(site)) return result;
  if (store !== null) mkdirSync(store, { recursive: true });
  for (const path of modelsUnder(site)) {
    const file = join(site, path);
    const plain = readFileSync(file);
    const kept = store === null ? null : join(store, `${createHash('sha256').update(plain).digest('hex')}-${PACKER_VERSION}${MODEL_ENDING}`);
    let packed: Uint8Array;
    if (kept !== null && existsSync(kept)) {
      // An empty file in the store says: this model does not get smaller, it stays as it lies.
      const before = readFileSync(kept);
      packed = before.length > 0 ? before : plain;
      result.fromStore += 1;
    } else {
      try {
        packed = packModel(plain, encoder);
      } catch (error) {
        throw new Error(`pack-site: ${path}: ${(error as Error).message}`);
      }
      if (kept !== null) {
        // Written beside its place and moved onto it, so that two builds at once never read half a file.
        const half = `${kept}.${process.pid}.half`;
        writeFileSync(half, packed.length < plain.length ? packed : new Uint8Array(0));
        renameSync(half, kept);
      }
    }
    result.files += 1;
    result.bytesBefore += plain.length;
    result.bytesAfter += packed.length;
    if (packed.length < plain.length) {
      writeFileSync(file, packed);
      result.smaller += 1;
    }
    if (result.largest === null || packed.length > result.largest.bytes) result.largest = { path, bytes: packed.length };
  }
  return result;
}
