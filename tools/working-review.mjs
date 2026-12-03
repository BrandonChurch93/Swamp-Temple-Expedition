// The working review page: the private page on which the build shows Brandon its work, beside the world
// itself (AGENTS.md, Showing the work; kit/addenda/001-hosting-pushes-opener.md, Part A). The lead
// publishes what this command writes. This is not the public review page, and nothing is built under
// the repo's own review/ folder.
//
//   node tools/working-review.mjs --list <a json file> --out <a folder>
//
// It writes <out>/review/index.html and copies the listed files into <out>/review/media/, byte for byte,
// and prints each copied file with its bytes and its sha256. A path that is not absolute is read from
// the repo's root.
//
// The list:
//   { "commit": "<full sha>", "madeAt": "Dec 2, 2026, 7:40 PM MT",
//     "items": [ { "file": "<path>", "title": "<plain words>", "words": "<what it is>", "standIn": true,
//                  "beside": "<path of a second picture, or null>", "besideTitle": "<or null>" } ] }
// A file is a PNG, a JPEG or an MP4. An item with `beside` shows its two pictures side by side.
//
// From the repo it reads config/showcase.json (name, repo.url, repo.hostedFileMaxMb) and kit/PROGRESS.md
// (Status: the Phase, Review stop and Quality check lines; Clock: its bullet lines; Phases and Units:
// their tables), and shows them as they are written.
//
// The page is plain HTML in one file, with one style element, no script and no outside call (its one link element is an empty icon, so that no favicon is asked for). A picture
// is never shown larger than its own pixels: its width and height are read from the file's header by
// code and written on its tag. Nothing is drawn over a picture; a stand-in is named in the words under
// it. Every check is made before anything is written: when one fails, the command says why in plain
// words, ends with 1, and writes nothing. The megabyte of repo.hostedFileMaxMb is 1024 * 1024 bytes, as
// the other tools count repo.maxFileMb.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, readConfig, readFlags } from './lib/config.mjs';

/** A refusal with a plain message. Nothing has been written when it is thrown. */
export class ReviewError extends Error {}
const refuse = (message) => { throw new ReviewError(message); };

/** The mark of a page this command made. A folder without it is never written over. */
export const PAGE_MARK = '<meta name="made-by" content="tools/working-review.mjs">';
const MB = 1024 * 1024;
const sha256 = (buffer) => createHash('sha256').update(buffer).digest('hex');

// ---------------------------------------------------------------------------------------------------
// The size of a picture or a video, read from its header. No picture is decoded or opened.
// ---------------------------------------------------------------------------------------------------

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function pngHeader(b) {
  if (b.length < 24 || !b.subarray(0, 8).equals(PNG_SIGNATURE) || b.toString('latin1', 12, 16) !== 'IHDR') return null;
  return { kind: 'png', width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}

// The Orientation tag of a JPEG's Exif block. 5 to 8 mean the picture is shown turned a quarter.
function exifOrientation(b, start, end) {
  if (end - start < 14 || b.toString('latin1', start, start + 6) !== 'Exif\0\0') return 1;
  const tiff = start + 6;
  const order = b.toString('latin1', tiff, tiff + 2);
  if (order !== 'II' && order !== 'MM') return 1;
  const u16 = (at) => (order === 'II' ? b.readUInt16LE(at) : b.readUInt16BE(at));
  const u32 = (at) => (order === 'II' ? b.readUInt32LE(at) : b.readUInt32BE(at));
  const ifd = tiff + u32(tiff + 4);
  if (ifd + 2 > end) return 1;
  const count = u16(ifd);
  for (let n = 0; n < count; n += 1) {
    const entry = ifd + 2 + n * 12;
    if (entry + 12 > end) return 1;
    if (u16(entry) === 0x0112) return u16(entry + 8);
  }
  return 1;
}

function jpegHeader(b) {
  if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) return null;
  let turned = false;
  let at = 2;
  while (at + 4 <= b.length) {
    if (b[at] !== 0xff) return null;
    const marker = b[at + 1];
    if (marker === 0xff) { at += 1; continue; }
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) { at += 2; continue; }
    if (marker === 0xd9 || marker === 0xda) return null;
    const length = b.readUInt16BE(at + 2);
    if (length < 2) return null;
    if (marker === 0xe1) { const o = exifOrientation(b, at + 4, Math.min(at + 2 + length, b.length)); turned = o >= 5 && o <= 8; }
    const frame = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (frame) {
      if (at + 9 > b.length) return null;
      const height = b.readUInt16BE(at + 5);
      const width = b.readUInt16BE(at + 7);
      return turned ? { kind: 'jpeg', width: height, height: width } : { kind: 'jpeg', width, height };
    }
    at += 2 + length;
  }
  return null;
}

function* boxes(b, start, end) {
  let at = start;
  while (at + 8 <= end) {
    let size = b.readUInt32BE(at);
    const type = b.toString('latin1', at + 4, at + 8);
    let body = at + 8;
    if (size === 1) { if (at + 16 > end) return; size = Number(b.readBigUInt64BE(at + 8)); body = at + 16; } else if (size === 0) { size = end - at; }
    if (size < body - at || at + size > end) return;
    yield { type, body, end: at + size };
    at += size;
  }
}

// The first track of an MP4 that has a width: the size is the last eight bytes of its tkhd box, and the
// matrix before them tells whether the picture is shown turned a quarter.
function mp4Header(b) {
  if (b.length < 12 || b.toString('latin1', 4, 8) !== 'ftyp') return null;
  for (const top of boxes(b, 0, b.length)) {
    if (top.type !== 'moov') continue;
    for (const trak of boxes(b, top.body, top.end)) {
      if (trak.type !== 'trak') continue;
      for (const box of boxes(b, trak.body, trak.end)) {
        if (box.type !== 'tkhd' || box.end - box.body < 84) continue;
        const width = b.readUInt32BE(box.end - 8) / 65536;
        const height = b.readUInt32BE(box.end - 4) / 65536;
        if (!(width > 0 && height > 0)) continue;
        const matrix = box.end - 44;
        const turned = b.readInt32BE(matrix) === 0 && b.readInt32BE(matrix + 16) === 0;
        const w = Math.round(turned ? height : width);
        const h = Math.round(turned ? width : height);
        return { kind: 'mp4', width: w, height: h };
      }
    }
    return { kind: 'mp4', width: 0, height: 0 };
  }
  return { kind: 'mp4', width: 0, height: 0 };
}

/** { kind: 'png' | 'jpeg' | 'mp4', width, height } read from the header, or null when the bytes are none of the three. */
export function mediaSize(buffer) {
  return pngHeader(buffer) ?? jpegHeader(buffer) ?? mp4Header(buffer);
}

const KIND_OF_EXTENSION = { '.png': 'png', '.jpg': 'jpeg', '.jpeg': 'jpeg', '.mp4': 'mp4' };

// ---------------------------------------------------------------------------------------------------
// kit/PROGRESS.md
// ---------------------------------------------------------------------------------------------------

function section(lines, name) {
  const start = lines.findIndex((line) => line.trim() === `## ${name}`);
  if (start < 0) refuse(`kit/PROGRESS.md has no section "## ${name}".`);
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i += 1) { if (/^#{1,2} /.test(lines[i])) { end = i; break; } }
  return lines.slice(start + 1, end);
}

function cells(row) {
  const parts = row.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/);
  return parts.map((cell) => cell.trim().replace(/\\\|/g, '|'));
}

function table(lines, name) {
  const first = lines.findIndex((line) => line.trim().startsWith('|'));
  if (first < 0) refuse(`The section "## ${name}" of kit/PROGRESS.md has no table.`);
  const rows = [];
  for (let i = first; i < lines.length && lines[i].trim().startsWith('|'); i += 1) rows.push(cells(lines[i]));
  if (rows.length < 3 || !rows[1].every((cell) => /^:?-{3,}:?$/.test(cell))) refuse(`The table of the section "## ${name}" of kit/PROGRESS.md has no heading row, no rule under it or no rows.`);
  return { head: rows[0], rows: rows.slice(2) };
}

/** What the page shows of kit/PROGRESS.md, as it is written there. */
export function readProgress(text) {
  const lines = String(text).split(/\r?\n/);
  const status = section(lines, 'Status');
  const stands = status.filter((line) => /^- (Phase:|Review stop|Quality check:)/.test(line)).map((line) => line.slice(2));
  for (const [start, words] of [['Phase:', '- Phase:'], ['Review stop', '- Review stop'], ['Quality check:', '- Quality check:']]) {
    if (!stands.some((line) => line.startsWith(start))) refuse(`The section "## Status" of kit/PROGRESS.md has no line that begins "${words}".`);
  }
  const clock = section(lines, 'Clock').filter((line) => line.startsWith('- ')).map((line) => line.slice(2));
  if (!clock.length) refuse('The section "## Clock" of kit/PROGRESS.md has no bullet lines.');
  return { stands, clock, phases: table(section(lines, 'Phases'), 'Phases'), units: table(section(lines, 'Units'), 'Units') };
}

// ---------------------------------------------------------------------------------------------------
// The list
// ---------------------------------------------------------------------------------------------------

function readList(listPath) {
  let text;
  try { text = readFileSync(listPath, 'utf8'); } catch { refuse(`The list cannot be read: ${listPath}`); }
  let list;
  try { list = JSON.parse(text); } catch (error) { refuse(`The list is not JSON: ${error.message}`); }
  if (!list || typeof list !== 'object' || Array.isArray(list)) refuse('The list is not an object with "commit", "madeAt" and "items".');
  if (typeof list.commit !== 'string' || !/^[0-9a-f]{40}$/.test(list.commit)) refuse('"commit" in the list is not a full sha: 40 characters, 0 to 9 and a to f.');
  if (typeof list.madeAt !== 'string' || !list.madeAt.trim()) refuse('"madeAt" in the list is empty.');
  if (!Array.isArray(list.items)) refuse('"items" in the list is not a list.');
  list.items.forEach((item, index) => {
    const n = `Item ${index + 1} of the list`;
    if (!item || typeof item !== 'object') refuse(`${n} is not an object.`);
    if (typeof item.file !== 'string' || !item.file) refuse(`${n} has no "file".`);
    if (typeof item.title !== 'string' || !item.title.trim()) refuse(`${n} has no "title".`);
    if (item.words != null && typeof item.words !== 'string') refuse(`${n}: "words" is not text.`);
    if (item.standIn != null && typeof item.standIn !== 'boolean') refuse(`${n}: "standIn" is not true or false.`);
    if (item.beside != null && (typeof item.beside !== 'string' || !item.beside)) refuse(`${n}: "beside" is not a path or null.`);
    if (item.beside != null && (typeof item.besideTitle !== 'string' || !item.besideTitle.trim())) refuse(`${n} has a "beside" and no "besideTitle".`);
  });
  return list;
}

// ---------------------------------------------------------------------------------------------------
// The page
// ---------------------------------------------------------------------------------------------------

const escapeHtml = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
// Text of kit/PROGRESS.md as it is written; a run between backticks is set as code.
const inline = (text) => escapeHtml(text).replace(/`([^`]+)`/g, '<code>$1</code>');

const STYLE = `
:root { color-scheme: dark; --ground: #0b120e; --raised: #111a14; --rule: #26362c; --text: #cfd6c8; --dim: #93a091; --lantern: #e9b872; --link: #f0c98a; }
* { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; }
body { margin: 0; background: var(--ground); color: var(--text); font: 16px/1.55 system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
main { max-width: 1180px; margin: 0 auto; padding: 28px 18px 64px; }
h1, h2 { color: var(--lantern); font-family: Georgia, "Times New Roman", serif; font-weight: normal; line-height: 1.2; }
h1 { font-size: 1.9rem; margin: 0 0 8px; }
h2 { font-size: 1.25rem; margin: 44px 0 14px; padding-top: 18px; border-top: 1px solid var(--rule); }
p { margin: 0; }
a { color: var(--link); }
a:focus-visible { outline: 2px solid var(--lantern); outline-offset: 3px; }
.made { color: var(--dim); }
.world { margin-top: 16px; }
.world a { display: inline-block; padding: 9px 16px; border: 1px solid var(--lantern); border-radius: 4px; text-decoration: none; }
.lines { margin: 0; padding-left: 1.1em; }
.lines li { margin: 6px 0; }
code { font: 0.9em ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; color: #dfe6d6; background: #17231b; padding: 1px 4px; border-radius: 3px; }
.item { margin: 0 0 44px; }
.pair { display: grid; grid-template-columns: 1fr; gap: 20px; align-items: start; }
figure { margin: 0; min-width: 0; }
img, video { display: block; max-width: 100%; height: auto; }
figcaption { margin-top: 10px; }
.title { color: var(--lantern); }
.words { margin-top: 4px; }
.standin, .size, .none { margin-top: 4px; color: var(--dim); font-size: 0.92rem; }
.scroll { overflow-x: auto; border: 1px solid var(--rule); border-radius: 4px; }
table { border-collapse: collapse; width: 100%; min-width: 660px; font-size: 0.92rem; }
th, td { text-align: left; vertical-align: top; padding: 8px 10px; border-bottom: 1px solid var(--rule); }
th { color: var(--lantern); font-weight: 600; background: var(--raised); white-space: nowrap; }
tbody tr:last-child td { border-bottom: 0; }
@media (min-width: 720px) { .pair { grid-template-columns: 1fr 1fr; } }
`;

const STAND_IN = 'Stand-in. This is not the finished look.';

function figure(shown, title, words, standIn) {
  const src = `media/${encodeURIComponent(shown.name)}`;
  const tag = shown.kind === 'mp4'
    ? `<video controls preload="metadata" playsinline src="${src}" width="${shown.width}" height="${shown.height}"></video>`
    : `<img src="${src}" width="${shown.width}" height="${shown.height}" alt="${escapeHtml(title)}">`;
  const caption = [`<p class="title">${escapeHtml(title)}</p>`];
  if (words) caption.push(`<p class="words">${escapeHtml(words)}</p>`);
  if (standIn) caption.push(`<p class="standin">${STAND_IN}</p>`);
  caption.push(`<p class="size">${shown.width} by ${shown.height} pixels, shown no larger than that.</p>`);
  return `<figure>\n${tag}\n<figcaption>${caption.join('')}</figcaption>\n</figure>`;
}

function tableHtml(id, { head, rows }) {
  const headRow = `<tr>${head.map((cell) => `<th scope="col">${inline(cell)}</th>`).join('')}</tr>`;
  const body = rows.map((row) => `<tr>${head.map((_, i) => `<td>${inline(row[i] ?? '')}</td>`).join('')}</tr>`).join('\n');
  return `<div class="scroll"><table id="${id}">\n<thead>${headRow}</thead>\n<tbody>\n${body}\n</tbody>\n</table></div>`;
}

/** The whole page as one string. `items` are the list's items with the copied files' names and sizes on them. */
export function buildPage({ name, repoUrl, commit, madeAt, progress, items }) {
  const commitUrl = `${repoUrl.replace(/\/+$/, '')}/commit/${commit}`;
  const shownItems = items.map((item) => {
    const first = figure(item.shown, item.title, item.words, item.standIn === true);
    if (!item.besideShown) return `<div class="item">\n${first}\n</div>`;
    return `<div class="item pair">\n${first}\n${figure(item.besideShown, item.besideTitle, '', false)}\n</div>`;
  });
  const lines = (list) => `<ul class="lines">\n${list.map((line) => `<li>${inline(line)}</li>`).join('\n')}\n</ul>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<link rel="icon" href="data:,">
${PAGE_MARK}
<title>${escapeHtml(name)}: working review page</title>
<style>${STYLE}</style>
</head>
<body>
<main>
<header>
<h1>${escapeHtml(name)}</h1>
<p class="made">Working review page. Private. Made from commit <a href="${escapeHtml(commitUrl)}" rel="noreferrer">${commit.slice(0, 7)}</a>, ${escapeHtml(madeAt)}.</p>
<p class="world"><a href="../index.html">Open the world</a></p>
</header>
<section>
<h2>Where the build stands</h2>
${lines(progress.stands)}
</section>
<section>
<h2>Clock</h2>
${lines(progress.clock)}
</section>
<section>
<h2>The work</h2>
${shownItems.length ? shownItems.join('\n') : '<p class="none">This publish lists no picture and no clip.</p>'}
</section>
<section>
<h2>Phases</h2>
${tableHtml('phases', progress.phases)}
</section>
<section>
<h2>Units</h2>
${tableHtml('units', progress.units)}
</section>
</main>
</body>
</html>
`;
}

// ---------------------------------------------------------------------------------------------------
// The run
// ---------------------------------------------------------------------------------------------------

// The word and the addresses that are never on the page or in what the command prints.
function checkWords(where, text) {
  if (/perplexity/i.test(text)) refuse(`${where} holds a word this page never carries (the name of the chat's maker). Take it out and run again.`);
  if (/https?:/i.test(text)) refuse(`${where} holds an address that starts with http. The page carries one such address only, the commit's. Take it out and run again.`);
}

function loadMedia(root, path, where, limitMb) {
  const full = resolve(root, path);
  let stat;
  try { stat = statSync(full); } catch { refuse(`${where}: the file is not there: ${path}`); }
  if (!stat.isFile()) refuse(`${where}: not a file: ${path}`);
  if (stat.size > limitMb * MB) refuse(`${where}: ${path} is ${stat.size} bytes, over repo.hostedFileMaxMb (${limitMb} MB, ${limitMb * MB} bytes). Nothing was written.`);
  const wanted = KIND_OF_EXTENSION[extname(full).toLowerCase()];
  if (!wanted) refuse(`${where}: ${path} is not a .png, .jpg, .jpeg or .mp4 file.`);
  const bytes = readFileSync(full);
  const size = mediaSize(bytes);
  if (!size || size.kind !== wanted) refuse(`${where}: the header of ${path} is not that of a ${wanted === 'jpeg' ? 'JPEG' : wanted.toUpperCase()}.`);
  if (!(size.width > 0 && size.height > 0)) refuse(`${where}: the width and height of ${path} cannot be read from its header.`);
  return { full, bytes, sha256: sha256(bytes), ...size };
}

/**
 * Checks everything, then writes <outDir>/review/. Returns { printed, files, page }.
 * Throws a ReviewError, with nothing written, when a check fails.
 */
export function runWorkingReview({ listPath, outDir, root = ROOT, config = readConfig(), progressText } = {}) {
  if (typeof listPath !== 'string' || !listPath) refuse('No list: give --list <a json file>.');
  if (typeof outDir !== 'string' || !outDir) refuse('No folder: give --out <a folder>.');
  const name = config?.name;
  const repoUrl = config?.repo?.url;
  const limitMb = config?.repo?.hostedFileMaxMb;
  if (typeof name !== 'string' || !name) refuse('config/showcase.json has no `name`.');
  if (typeof repoUrl !== 'string' || !/^https:\/\//.test(repoUrl)) refuse('config/showcase.json has no `repo.url` that starts with https://.');
  if (typeof limitMb !== 'number' || !(limitMb > 0)) refuse('config/showcase.json has no number in `repo.hostedFileMaxMb`.');

  const list = readList(resolve(root, listPath));
  let text = progressText;
  if (text === undefined) { try { text = readFileSync(resolve(root, 'kit', 'PROGRESS.md'), 'utf8'); } catch { refuse('kit/PROGRESS.md cannot be read.'); } }
  const progress = readProgress(text);

  const target = resolve(root, outDir, 'review');
  if (target === resolve(root, 'review')) refuse("That folder would put the page in the repo's own review/, which is kept for the public review page. Give another --out.");
  if (existsSync(target)) {
    if (!statSync(target).isDirectory()) refuse(`${join(outDir, 'review')} is there and is not a folder.`);
    const index = join(target, 'index.html');
    const mine = existsSync(index) && readFileSync(index, 'utf8').includes(PAGE_MARK);
    if (!mine && readdirSync(target).length) refuse(`${join(outDir, 'review')} holds something this command did not make. It is not written over; give another --out.`);
  }

  // Every file is read and measured before anything is written. A file listed twice is copied once.
  const copies = new Map();
  const names = new Set();
  const take = (path, where) => {
    const loaded = loadMedia(root, path, where, limitMb);
    const known = copies.get(loaded.full);
    if (known) return known;
    const ext = extname(loaded.full).toLowerCase();
    const stem = basename(loaded.full, extname(loaded.full)).replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^[-.]+|[-.]+$/g, '') || 'file';
    let candidate = `${stem}${ext}`;
    for (let n = 2; names.has(candidate.toLowerCase()); n += 1) candidate = `${stem}-${n}${ext}`;
    names.add(candidate.toLowerCase());
    const copy = { ...loaded, name: candidate };
    copies.set(loaded.full, copy);
    return copy;
  };
  const items = list.items.map((item, index) => {
    const n = `Item ${index + 1} of the list`;
    const shown = take(item.file, n);
    const besideShown = item.beside != null ? take(item.beside, `${n}, "beside"`) : null;
    if (besideShown && (shown.kind === 'mp4' || besideShown.kind === 'mp4')) refuse(`${n}: side by side is for two pictures, and one of the two is an MP4.`);
    checkWords(`${n}, "title"`, item.title);
    checkWords(`${n}, "words"`, item.words ?? '');
    if (besideShown) checkWords(`${n}, "besideTitle"`, item.besideTitle);
    return { ...item, shown, besideShown };
  });
  [...copies.values()].forEach((copy, index) => checkWords(`The name of listed file ${index + 1}, counted in the order of the list,`, copy.name));
  checkWords('`name` in config/showcase.json', name);
  checkWords('"madeAt" in the list', list.madeAt);
  progress.stands.forEach((line, index) => checkWords(`Line ${index + 1} of those shown from the section "## Status" of kit/PROGRESS.md`, line));
  progress.clock.forEach((line, index) => checkWords(`Bullet ${index + 1} of the section "## Clock" of kit/PROGRESS.md`, line));
  for (const [title, t] of [['Phases', progress.phases], ['Units', progress.units]]) {
    checkWords(`The heading row of the table "## ${title}" of kit/PROGRESS.md`, t.head.join(' '));
    t.rows.forEach((row, index) => checkWords(`Row ${index + 1} of the table "## ${title}" of kit/PROGRESS.md`, row.join(' ')));
  }

  const html = buildPage({ name, repoUrl, commit: list.commit, madeAt: list.madeAt, progress, items });
  const commitUrl = `${repoUrl.replace(/\/+$/, '')}/commit/${list.commit}`;
  const addresses = html.match(/https?:[^\s"'<>]*/gi) ?? [];
  if (/perplexity/i.test(html) || addresses.length !== 1 || addresses[0] !== commitUrl || /<script/i.test(html)) refuse('The page as made breaks one of its own rules (a word it never carries, a second address, or a script). Nothing was written.');

  // All checks passed. Only now is anything written: the folder of an earlier run is made new.
  rmSync(target, { recursive: true, force: true });
  mkdirSync(join(target, 'media'), { recursive: true });
  const printed = [];
  const files = [];
  for (const copy of copies.values()) {
    const to = join(target, 'media', copy.name);
    writeFileSync(to, copy.bytes);
    const back = readFileSync(to);
    if (back.length !== copy.bytes.length || sha256(back) !== copy.sha256) throw new Error(`The copy review/media/${copy.name} is not the same, byte for byte, as its source.`);
    files.push({ file: `review/media/${copy.name}`, bytes: back.length, sha256: copy.sha256, width: copy.width, height: copy.height, kind: copy.kind });
    printed.push(`copied  review/media/${copy.name}  ${back.length} bytes  sha256 ${copy.sha256}`);
  }
  const page = Buffer.from(html, 'utf8');
  writeFileSync(join(target, 'index.html'), page);
  printed.push(`wrote   review/index.html  ${page.length} bytes  sha256 ${sha256(page)}`);
  printed.push(`${files.length} ${files.length === 1 ? 'file' : 'files'} copied, ${list.items.length} ${list.items.length === 1 ? 'item' : 'items'} on the page, made from commit ${list.commit.slice(0, 7)}.`);
  return { printed, files, page: join(target, 'index.html'), html };
}

// Nothing this command prints carries that word, a path in a message included.
const quiet = (line) => String(line).replace(/perplexity/gi, '[a word left out]');

function main() {
  const { flags } = readFlags();
  try {
    const result = runWorkingReview({ listPath: flags.list === true ? '' : flags.list, outDir: flags.out === true ? '' : flags.out });
    for (const line of result.printed) console.log(quiet(line));
  } catch (error) {
    console.error(quiet(`working-review: ${error instanceof ReviewError ? error.message : `it broke, and may have written a part: ${error?.message ?? error}`}`));
    process.exit(error instanceof ReviewError ? 1 : 2);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main();
