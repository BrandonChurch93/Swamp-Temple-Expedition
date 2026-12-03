// The disk side of the cut list: reads the list, the kit's table, the map and the sizes of the pictures,
// and hands them to tools/lib/cut-core.mjs. Used by `cut`, `animatic` and `gate`.
import { closeSync, existsSync, openSync, readFileSync, readSync, readdirSync } from 'node:fs';
import { readConfig, rootPath } from './config.mjs';
import { pngSize } from './png.mjs';
import { checkCut, cuesText, gridMap, keptListText } from './cut-core.mjs';

export const LIST_PATH = 'cut/CUTLIST.json';
export const CUES_PATH = 'cut/CUES.md';
export const MAP_PATH = 'cut/MAP.json';
export const BRIEF_PATH = 'kit/01-BRIEF.md';
const SOUND_FILES = /\.(wav|flac|mp3|m4a|aac|ogg|aif|aiff)$/i;

/** The size of a picture of keys, read from the head of its file. */
export function pictureSizeOf(config, id) {
  const key = config.keys[id];
  if (!key) return null;
  try {
    const fd = openSync(rootPath(key.file), 'r');
    const head = Buffer.alloc(33);
    readSync(fd, head, 0, 33, 0);
    closeSync(fd);
    const size = pngSize(head);
    return size ? { width: size.width, height: size.height } : null;
  } catch { return null; }
}

/** The music files in `music.sourceDir`, by name. Empty when the folder is not there. */
export function musicFiles(config) {
  const dir = rootPath(config.music.sourceDir);
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => SOUND_FILES.test(f)).sort();
}

/**
 * The map the cut lies on. Once a track is locked its map is kept at cut/MAP.json and drives every cut
 * (kit/01-BRIEF.md, Timing). Until then there is no such file and the map is the marked grid.
 */
export function readMap(config) {
  if (existsSync(rootPath(MAP_PATH))) return JSON.parse(readFileSync(rootPath(MAP_PATH), 'utf8'));
  return gridMap(config);
}

export function cutContext(config = readConfig()) {
  const sizes = new Map();
  return {
    config,
    brief: readFileSync(rootPath(BRIEF_PATH), 'utf8'),
    map: readMap(config),
    pictureSize: (id) => { if (!sizes.has(id)) sizes.set(id, pictureSizeOf(config, id)); return sizes.get(id); },
  };
}

/** Reads and checks cut/CUTLIST.json. Returns { list, text, problems, checked, kept: { list, cues } , stale }. */
export function readCut(config = readConfig()) {
  const file = rootPath(LIST_PATH);
  if (!existsSync(file)) return { list: null, text: null, problems: [`${LIST_PATH} is not there`], checked: null, kept: null, stale: [] };
  const text = readFileSync(file, 'utf8');
  let list;
  try { list = JSON.parse(text); } catch (error) { return { list: null, text, problems: [`${LIST_PATH} is not JSON: ${error.message}`], checked: null, kept: null, stale: [] }; }
  const { problems, checked } = checkCut(list, cutContext(config));
  if (!checked) return { list, text, problems, checked, kept: null, stale: [] };
  const kept = { list: keptListText(list, checked), cues: cuesText(checked, config) };
  const stale = [];
  if (kept.list !== text) stale.push(LIST_PATH);
  const cuesFile = rootPath(CUES_PATH);
  if (!existsSync(cuesFile) || readFileSync(cuesFile, 'utf8') !== kept.cues) stale.push(CUES_PATH);
  return { list, text, problems, checked, kept, stale };
}
