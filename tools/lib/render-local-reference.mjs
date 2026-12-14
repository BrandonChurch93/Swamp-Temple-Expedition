// The reference still of render:local's test step, on the disk: drawn by the one function the test step draws by
// (tools/lib/render-local-still.mjs, drawStill) and written with its record beside it, the two together. The form of the
// record is made in one place (tools/lib/render-local-core.mjs, referenceRecord). Nothing here starts a browser: the
// page's side is handed in.
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import { rootPath } from './config.mjs';
import { softwareWords } from './local-browser.mjs';
import { sha256Of } from './record.mjs';
import { LOCAL_FOLDER, REFERENCE, referenceRecord, referenceRecordPath } from './render-local-core.mjs';
import { STILL_TIER, drawStill, stillFormat, stillFrame, stillOpening, stillTake, stillWords } from './render-local-still.mjs';
import { contextWords } from './page-context.mjs';
import { telling } from './page-rows.mjs';

const round = (n, places = 3) => (typeof n === 'number' && Number.isFinite(n) ? +n.toFixed(places) : null);

/** Where the reference is written where no flag names a place: inside render:local's folder under out/work/. */
export const REFERENCE_STILL = `${LOCAL_FOLDER}/${REFERENCE.still}`;

/** Null where the reference may be written at `still` (a path from the tree's root, or a whole path); else why not. It is never written under deliver/, and inside the tree only under out/work/. */
export function placeFault(still, { named }) {
  if (typeof still !== 'string' || still.trim() === '' || !/\.png$/i.test(still)) return 'the reference is a PNG: its place ends in .png';
  const at = isAbsolute(still) ? resolve(still) : rootPath(still);
  const inTree = relative(rootPath(), at);
  const inside = inTree !== '' && !inTree.startsWith('..') && !isAbsolute(inTree);
  const parts = inside ? inTree.split(sep) : [];
  if (parts[0] === 'deliver') return 'the reference is never written under deliver/: that folder holds the films for Brandon';
  if (inside && !(parts[0] === 'out' && parts[1] === 'work')) return 'inside the tree the reference is written under out/work/ alone: it is not committed';
  if (!inside && !named) return 'outside the tree the reference is written only where --out names the place';
  return null;
}

/**
 * Writes a reference still and its record together: the PNG at `still`, the record beside it under the same name
 * ending .json. The record is referenceRecord's, with the PNG's own length and sha256 read from the bytes written.
 * Nothing that is there is written over unless `over` is true. Returns { still, record, value } (the paths and the
 * record as written).
 */
export function writeReference({ still, png, commit, of, graphics, over = false, ...more }) {
  const at = isAbsolute(still) ? resolve(still) : rootPath(still);
  const recordAt = referenceRecordPath(at);
  const there = [at, recordAt].filter((path) => existsSync(path));
  if (there.length && !over) throw new Error(`${there.join(' and ')} ${there.length === 1 ? 'lies' : 'lie'} there already: a reference is written over only with --over, and nothing was written`);
  const value = referenceRecord({ commit, still: of, png: { file: still, bytes: png.length, sha256: sha256Of(png), pixelSha256: more.pixelSha256 ?? null }, graphics, software: softwareWords(graphics), machine: more.machine ?? null, browser: more.browser ?? null, when: more.when ?? null, seconds: more.seconds ?? null, drawn: more.drawn ?? null });
  mkdirSync(dirname(at), { recursive: true });
  writeFileSync(at, png);
  writeFileSync(recordAt, `${JSON.stringify(value, null, 2)}\n`);
  return { still: at, record: recordAt, value };
}

/** A reference and its record as they lie on the disk now: { bytes, sha256, record, recordPath }; `record` null where none lies beside it or it is not read. */
export function readReference(still) {
  const at = resolve(still);
  const bytes = readFileSync(at);
  const recordPath = referenceRecordPath(at);
  let record = null;
  if (existsSync(recordPath) && statSync(recordPath).isFile()) { try { record = JSON.parse(readFileSync(recordPath, 'utf8')); } catch { record = null; } }
  return { data: bytes, bytes: bytes.length, sha256: sha256Of(bytes), record, recordPath };
}

/**
 * A run of npm run render:reference. `load()` gives the page's side: { capture, open }, `open` the cloud's own opening
 * of the page (software drawing allowed: this is the one step that may). `code` is the tree's commit and whether
 * tracked files differ; `readTake(path)` reads the walk's take file. A test hands in stand-ins and starts no browser.
 */
export async function runReference({ flags = {}, config, say = console.log, load, readTake, code, machine = () => null, when = () => null }) {
  const known = ['take', 'frame', 'out', 'over'];
  const strange = Object.keys(flags).filter((name) => !known.includes(name));
  if (strange.length) throw new Error(`render:reference knows no flag --${strange.join(', --')}: its flags are --${known.join(', --')}`);
  if (flags.over !== undefined && flags.over !== true) throw new Error(`--over takes no value; ${JSON.stringify(flags.over)} was given`);
  if (flags.out !== undefined && typeof flags.out !== 'string') throw new Error('--out takes the place of the reference, a path ending in .png');
  const still = flags.out ?? REFERENCE_STILL;
  const why = placeFault(still, { named: flags.out !== undefined });
  if (why) throw new Error(`render:reference writes nothing at ${still}: ${why}. Nothing was opened or drawn.`);
  if (!/^[0-9a-f]{40}$/.test(code?.commit ?? '')) throw new Error('git names no commit here: the record of a reference names the commit the still was drawn from. Nothing was opened or drawn.');
  if (code.changed !== false) throw new Error('tracked files differ from the commit: the record of a reference names the commit the still was drawn from, so it is drawn from a clean working copy alone. Nothing was opened or drawn.');
  const at = isAbsolute(still) ? resolve(still) : rootPath(still);
  const there = [at, referenceRecordPath(at)].filter((path) => existsSync(path));
  if (there.length && flags.over !== true) throw new Error(`${there.join(' and ')} ${there.length === 1 ? 'lies' : 'lie'} there already: a reference is written over only with --over. Nothing was opened or drawn.`);
  const format = stillFormat(config);
  const frame = stillFrame(flags.frame);
  const read = await stillTake({ flag: flags.take, frame, readTake });

  // A row of words before each step that reaches the page: where a step never comes back, the last row names it.
  const next = (words) => say(`render:reference: ${words}`);
  const opening = stillOpening({ format, read });
  next(`next: the opening of the page, ${opening.width} by ${opening.height}, tier ${opening.tier}`);
  const side = await load();
  const opened = await side.open(opening);
  next(`the page is open after ${round(opened?.loadSeconds) ?? 'unmeasured'} s`);
  const capture = side.capture;
  // The session carries the writer of the rows: drawStill hands it each load and each frame as a step (tools/lib/page-rows.mjs).
  const session = telling({ session: opened, say: next });
  try {
    const graphics = session?.info?.graphics ?? null;
    if (typeof graphics?.renderer !== 'string' || graphics.renderer.trim() === '') throw new Error('the page gave no words on its renderer: the record of a reference holds them, so nothing was drawn or written');
    const { drawn, first, context } = await drawStill({ session, capture, config, read, frame, format });
    if (context?.asked) say(`render:reference: the page's drawing context behind frame ${frame}: ${contextWords(context)}`);
    next('the still is drawn; next: the writing of the still and its record');
    const written = writeReference({
      still, png: drawn.png, commit: code.commit, graphics, over: flags.over === true, pixelSha256: drawn.pixelSha256 ?? null,
      of: { of: stillWords(read), frame, format: 'film', tier: STILL_TIER, width: format.width, height: format.height, take: read ? { file: flags.take, bytes: read.bytes ?? null, sha256: read.sha256, frames: read.take.frames } : null },
      machine: machine(), browser: session.browser ?? null, when: when(), drawn: drawn.record ?? null,
      seconds: { frame: round(drawn.seconds), pageDraw: round(drawn.pageDrawSeconds), firstFrame: round(first?.seconds), pageReady: round(session.loadSeconds), of: 'drawing the frame and reading its pixels back, by the tool\'s clock, on the machine that wrote the reference' },
    });
    const { value } = written;
    say(`render:reference: the still: ${value.still}; frame ${frame}, ${format.width} by ${format.height}, format film, tier ${STILL_TIER}; commit ${code.commit}`);
    say(`render:reference: drawn by: ${value.renderer.renderer}. ${value.software.words}`);
    say(`render:reference: written: ${still}, ${value.png.bytes} bytes, sha256 ${value.png.sha256}; its record: ${referenceRecordPath(still)}`);
    say(`render:reference: the two travel together with the hand-off and are not committed. On the machine with the graphics card they lie at ${REFERENCE_STILL} and ${referenceRecordPath(REFERENCE_STILL)}, in a copy of the tree at the same commit; then: npm run render:local -- --test --reference ${REFERENCE_STILL}`);
    return { step: 'reference', still, record: value, recordPath: referenceRecordPath(still), code: 0 };
  } finally {
    next('next: the closing of the page');
    await session.close();
  }
}
