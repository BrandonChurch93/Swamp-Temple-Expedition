// The run of `npm run status`, apart from the command line, so the tests can run it in a folder of
// their own. kit/05-ARCHITECTURE.md, The helper commands and Status pictures; kit/shared/status.md.
// It draws nothing and waits for nothing: it takes the stills that are drawn and the preview videos
// that are finished, and passes over a file that is still being written.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { basename, join } from 'node:path';
import { makeRecord, sha256OfFile, writeJson, writeText } from './record.mjs';
import { pngSize } from './png.mjs';
import { ledgerTotal, newest, newestPreview, previewNumber, reducedSize, screenshotName, statusLines } from './status-core.mjs';

export const STATUS_DIR = 'out/status';
export const STILLS_DIR = 'out/work/stills';

/**
 * Gathers a status. Returns { record, lines, printed }.
 *   flags   the flags of the command line (landed, from)
 *   config  the config
 *   root    the folder whose out/ is read and written: the repo's root, or a test's own folder
 *   read    reads a text file of the repo by its path from the repo's root, or gives null
 *   code    { short, branch } of the repo
 *   time    the time in Mountain Time, as text
 */
export function runStatus({ flags, config, root, read, code, time }) {
  const at = (path) => join(root, path);
  const own = (path) => { try { return readFileSync(at(path), 'utf8'); } catch { return null; } };
  const walk = (dir) => {
    if (!existsSync(at(dir))) return [];
    return readdirSync(at(dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
  };
  const { count, longestEdgePx } = config.work.statusScreenshots;
  const OUT = STATUS_DIR;
  const notes = [];

  // The ledger of the sound is read once, and read through before anything is touched: one that cannot
  // be read stops the status here, with what the last run gathered still as it lay.
  const ledger = read('audio/LEDGER.csv');
  ledgerTotal(ledger);

  // What the last run put in out/status/ is taken out, and nothing else in that folder is touched.
  const before = own(`${OUT}/status.json`);
  if (before) { try { for (const f of JSON.parse(before).files || []) if (f.file && f.file.startsWith(`${OUT}/`) && !f.file.includes('..')) rmSync(at(f.file), { force: true }); } catch { /* an unreadable record names nothing to take out */ } }
  mkdirSync(at(OUT), { recursive: true });

  // 1. The newest screenshots. A still whose record names a diagnostic view is no screenshot.
  const folders = typeof flags.from === 'string' ? flags.from.split(',').map((s) => s.trim()).filter(Boolean) : [STILLS_DIR];
  const stills = folders.flatMap(walk).filter((f) => /\.png$/i.test(f)).filter((f) => {
    const record = own(f.replace(/\.png$/i, '.json')) || own(`${f}.json`);
    try { return !(record && JSON.parse(record).diagnostic); } catch { return true; }
  }).map((path) => ({ path, mtimeMs: statSync(at(path)).mtimeMs }));
  const files = [];
  let n = 0;
  for (const still of newest(stills, stills.length)) {
    if (n >= count) break;
    const size = pngSize(readFileSync(at(still.path)));
    if (!size) { notes.push(`${still.path} is not a PNG and is left out`); continue; }
    // The same picture twice tells nothing: a still whose bytes equal one already taken is passed over.
    const fromSha256 = sha256OfFile(at(still.path));
    const twin = files.find((f) => f.fromSha256 === fromSha256);
    if (twin) { notes.push(`${still.path} is byte for byte ${twin.from} and is left out`); continue; }
    // What the engine says it drew, from the still's record: a stand-in scene is named as one in the lines.
    let standIn = null;
    try {
      const record = JSON.parse(own(still.path.replace(/\.png$/i, '.json')) || own(`${still.path}.json`) || 'null');
      const drew = record && typeof record.drawn === 'object' && record.drawn ? record.drawn : record;
      if (drew && drew.standIn) standIn = { scene: drew.scene ?? null, standsInFor: drew.standsInFor ?? null };
    } catch { standIn = null; }
    n += 1;
    const to = reducedSize(size.width, size.height, longestEdgePx);
    const file = `${OUT}/${screenshotName(config, n, basename(still.path), to.width, to.height)}`;
    if (to.reduced) {
      const got = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', at(still.path), '-vf', `scale=${to.width}:${to.height}:flags=lanczos`, '-frames:v', '1', at(file)], { encoding: 'utf8' });
      if (got.status !== 0) { notes.push(`${still.path} could not be reduced by ffmpeg and is left out: ${String(got.stderr || got.error || '').trim().split('\n')[0]}`); n -= 1; continue; }
    } else copyFileSync(at(still.path), at(file));
    // Checked by code: it is a PNG, of the size worked out, no edge over the limit, nowhere larger than its source.
    const made = pngSize(readFileSync(at(file)));
    if (!made || made.width !== to.width || made.height !== to.height || Math.max(made.width, made.height) > longestEdgePx || made.width > size.width || made.height > size.height) {
      rmSync(at(file), { force: true }); n -= 1;
      notes.push(`${still.path}: the reduced picture is not ${to.width}x${to.height} and is left out`);
      continue;
    }
    files.push({ kind: 'screenshot', file, from: still.path, fromSize: `${size.width}x${size.height}`, size: `${made.width}x${made.height}`, reduced: to.reduced, sha256: sha256OfFile(at(file)), fromSha256, standIn });
  }

  // 2. The newest finished preview video. A file ffprobe cannot read to its end is still being written: it is passed over, not waited for.
  // The folders the tests of the tools work in (out/work/tests/) hold nothing of the build and are left out.
  const videos = [...walk('out/work'), ...walk('deliver')].filter((f) => /\.mp4$/i.test(f) && !f.startsWith('out/work/tests/')).map((path) => {
    const probe = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'format=duration:stream=width,height,nb_frames', '-of', 'json', at(path)], { encoding: 'utf8' });
    let info = null;
    try { const j = JSON.parse(probe.stdout); info = { seconds: Number(j.format.duration), width: j.streams[0].width, height: j.streams[0].height, frames: Number(j.streams[0].nb_frames) }; } catch { info = null; }
    return { path, name: basename(path), mtimeMs: statSync(at(path)).mtimeMs, bytes: statSync(at(path)).size, finished: probe.status === 0 && Boolean(info) && info.seconds > 0, info };
  });
  const preview = newestPreview(videos, config);
  const previews = videos.filter((v) => v.finished && previewNumber(v.name, config) !== null).length;
  if (preview) {
    const file = `${OUT}/${preview.name}`;
    if (preview.bytes > config.repo.maxFileMb * 1024 * 1024) notes.push(`${preview.path} is over repo.maxFileMb and is named where it lies, not copied into ${OUT}/`);
    else copyFileSync(at(preview.path), at(file));
    const kept = existsSync(at(file)) ? file : preview.path;
    files.push({ kind: 'preview', file: kept, from: preview.path, size: `${preview.info.width}x${preview.info.height}`, seconds: preview.info.seconds, frames: preview.info.frames, bytes: preview.bytes, sha256: sha256OfFile(at(kept)) });
  }

  // 3 and 4. The live address and the status lines.
  const progress = read('kit/PROGRESS.md') || '';
  const status = statusLines({
    progress, buildOrder: read('kit/08-BUILD-ORDER.md') || '', config, time,
    landed: typeof flags.landed === 'string' ? flags.landed : null,
    attached: files.map((f) => `${basename(f.file)}${f.standIn ? ` (STAND-IN: the engine's test scene${f.standIn.standsInFor ? `, in place of the view ${f.standIn.standsInFor}, which is not built` : ', not a place of the world'})` : ''}`), counts: { stills: stills.length, previews }, ledger, code,
  });
  writeText(at(`${OUT}/status.txt`), status.lines.join('\n'));
  const shots = files.filter((f) => f.kind === 'screenshot').length;
  if (shots < count) notes.push(`${shots} of ${count} screenshots: ${stills.length === 0 ? `no still is in ${folders.join(', ')} yet` : `only ${shots} stills are in ${folders.join(', ')}`} (npm run still draws them; status draws none)`);
  const standIns = files.filter((f) => f.standIn).length;
  if (standIns) notes.push(`${standIns} of the ${shots} screenshots show the engine's test scene standing in; none of them shows a place of the world`);
  if (!preview) notes.push(`no finished preview video named "${config.export.files.preview}" is under out/work/ or deliver/ yet`);
  if (!status.live.address) notes.push('the "Live address:" line of kit/PROGRESS.md names no address yet');
  const record = makeRecord('status', { screenshots: { wanted: count, longestEdgePx, found: stills.length, gathered: shots, from: folders }, preview: preview ? preview.path : null, liveAddress: status.live, decision: status.decision, files, notes, lines: status.lines });
  writeJson(at(`${OUT}/status.json`), record);

  const printed = [...status.lines, '',
    `status: ${shots} of ${count} screenshots${files.filter((f) => f.kind === 'screenshot').map((f) => ` [${f.size}${f.reduced ? ` from ${f.fromSize}` : ''}]`).join('')}, ${preview ? `the preview ${preview.name} (${preview.info.seconds.toFixed(1)} s)` : 'no preview'}, the lines in ${OUT}/status.txt, the record in ${OUT}/status.json.`,
    ...notes.map((note) => `status: ${note}`)];
  return { record, lines: status.lines, printed };
}
