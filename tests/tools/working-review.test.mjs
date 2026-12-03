// Tests of `node tools/working-review.mjs`. Each runs in a folder of its own under out/work/tests/. Its
// pictures are made by code (two small ramps of colour), and the JPEG and MP4 headers are built byte by
// byte. No picture of the repo is used or opened, and every check is made by reading bytes and text.
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { encodePng } from '../../tools/lib/png.mjs';
import { runWorkingReview, readProgress, mediaSize, ReviewError, PAGE_MARK } from '../../tools/working-review.mjs';

const config = readConfig();
const realProgress = readFileSync(rootPath('kit', 'PROGRESS.md'), 'utf8');
const commit = '0123456789abcdef0123456789abcdef01234567';
const madeAt = 'Dec 2, 2026, 7:40 PM MT';
const commitUrl = `${config.repo.url}/commit/${commit}`;
const sha256 = (buffer) => createHash('sha256').update(buffer).digest('hex');
const ramp = (w, h, tint) => encodePng(w, h, (x, y) => [Math.round((x / (w - 1)) * 200) + 20, Math.round((y / (h - 1)) * 200) + 20, tint, 255]);

// A JPEG header: start, an optional Exif block that holds only the Orientation tag, and one frame header.
function jpegBytes(width, height, orientation) {
  const parts = [Buffer.from([0xff, 0xd8])];
  if (orientation) {
    const exif = Buffer.concat([Buffer.from('Exif\0\0MM', 'latin1'), Buffer.from([0x00, 0x2a, 0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, orientation, 0, 0, 0, 0, 0, 0])]);
    const head = Buffer.from([0xff, 0xe1, 0, 0]); head.writeUInt16BE(exif.length + 2, 2);
    parts.push(head, exif);
  }
  const frame = Buffer.from([0xff, 0xc0, 0x00, 0x11, 0x08, 0, 0, 0, 0, 0x03, 1, 0x22, 0, 2, 0x11, 1, 3, 0x11, 1]);
  frame.writeUInt16BE(height, 5); frame.writeUInt16BE(width, 7);
  parts.push(frame, Buffer.from([0xff, 0xd9]));
  return Buffer.concat(parts);
}

// An MP4 header: ftyp, then moov > trak > tkhd with the size in its last eight bytes.
function mp4Bytes(width, height, turned = false) {
  const box = (type, body) => { const head = Buffer.alloc(8); head.writeUInt32BE(body.length + 8, 0); head.write(type, 4, 'latin1'); return Buffer.concat([head, body]); };
  const tkhd = Buffer.alloc(84);
  const matrix = turned ? [0, 0x10000, 0, -0x10000, 0, 0, 0, 0, 0x40000000] : [0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000];
  matrix.forEach((value, i) => tkhd.writeInt32BE(value, 40 + i * 4));
  tkhd.writeUInt32BE(width * 65536, 76); tkhd.writeUInt32BE(height * 65536, 80);
  return Buffer.concat([box('ftyp', Buffer.from('isom\0\0\0\0isom', 'latin1')), box('moov', box('trak', box('tkhd', tkhd)))]);
}

let work;
let files;
const put = (name, bytes) => { const file = join(work, 'made', name); mkdirSync(join(work, 'made'), { recursive: true }); writeFileSync(file, bytes); return file; };
const listFile = (items, more = {}) => { const file = join(work, 'list.json'); writeFileSync(file, JSON.stringify({ commit, madeAt, items, ...more })); return file; };
const out = () => join(work, 'site');
const run = (items, options = {}) => runWorkingReview({ listPath: listFile(items, options.more), outDir: out(), config: options.config ?? config, progressText: options.progress ?? realProgress });
const standardItems = () => [
  { file: files.still, title: 'The heavy test scene', words: 'One still of the test scene, at the rough tier.', standIn: true, beside: null, besideTitle: null },
  { file: files.still, title: 'The boardwalk, as built', words: 'The test still beside its picture.', standIn: false, beside: files.picture, besideTitle: 'The picture it is built toward' },
  { file: files.clip, title: 'The blockout walk', words: 'A short clip.', standIn: true, beside: null, besideTitle: null },
];
const tags = (html, tag) => html.match(new RegExp(`<${tag}\\b[^>]*>`, 'g')) ?? [];
const attribute = (tag, name) => (tag.match(new RegExp(`\\b${name}="([^"]*)"`)) ?? [])[1];
const tableRows = (html, id) => { const table = html.slice(html.indexOf(`<table id="${id}">`)); return table.slice(table.indexOf('<tbody>'), table.indexOf('</tbody>')).match(/<tr>/g) ?? []; };

beforeEach(() => {
  mkdirSync(rootPath('out', 'work', 'tests'), { recursive: true });
  work = mkdtempSync(rootPath('out', 'work', 'tests', 'working-review-'));
  files = { still: put('test still.png', ramp(37, 23, 60)), picture: put('picture.png', ramp(64, 48, 120)), clip: put('walk.mp4', mp4Bytes(320, 180)) };
});
afterEach(() => { rmSync(work, { recursive: true, force: true }); });

describe('working-review: the sizes read from a header', () => {
  it('reads a PNG, a JPEG and an MP4, and turns the two numbers round for a picture shown turned a quarter', () => {
    expect(mediaSize(ramp(37, 23, 0))).toEqual({ kind: 'png', width: 37, height: 23 });
    expect(mediaSize(jpegBytes(640, 360))).toEqual({ kind: 'jpeg', width: 640, height: 360 });
    expect(mediaSize(jpegBytes(640, 360, 6))).toEqual({ kind: 'jpeg', width: 360, height: 640 });
    expect(mediaSize(mp4Bytes(1280, 720))).toEqual({ kind: 'mp4', width: 1280, height: 720 });
    expect(mediaSize(mp4Bytes(1280, 720, true))).toEqual({ kind: 'mp4', width: 720, height: 1280 });
    expect(mediaSize(Buffer.from('not a picture at all, only words'))).toBeNull();
  });
});

describe('working-review: what it reads from kit/PROGRESS.md', () => {
  it('finds the phase line, the three stops, the quality check, the clock and both tables in the real file', () => {
    const progress = readProgress(realProgress);
    expect(progress.stands.filter((line) => line.startsWith('Phase:'))).toHaveLength(1);
    expect(progress.stands.filter((line) => line.startsWith('Review stop'))).toHaveLength(3);
    expect(progress.stands.filter((line) => line.startsWith('Quality check:'))).toHaveLength(1);
    expect(progress.clock.length).toBeGreaterThan(0);
    expect(progress.phases.rows.map((row) => row[0])).toEqual(['0', '1', '2', '3', '4', '5', '6', '7']);
    expect(progress.units.rows).toHaveLength(Object.keys(config.units).length);
  });

  it('fails in plain words when a section, a line or a table is not found', () => {
    const without = (name) => realProgress.replace(`## ${name}`, `## ${name} gone`);
    expect(() => readProgress(without('Status'))).toThrow(/no section "## Status"/);
    expect(() => readProgress(without('Clock'))).toThrow(/no section "## Clock"/);
    expect(() => readProgress(without('Phases'))).toThrow(/no section "## Phases"/);
    expect(() => readProgress(without('Units'))).toThrow(/no section "## Units"/);
    expect(() => readProgress(realProgress.replace('- Phase:', '- The phase:'))).toThrow(/no line that begins "- Phase:"/);
    expect(() => readProgress(realProgress.replace('- Quality check:', '- Check:'))).toThrow(/no line that begins "- Quality check:"/);
    expect(() => readProgress(realProgress.replace(/^\| Unit \|.*\n(\|.*\n)+/m, ''))).toThrow(/"## Units" of kit\/PROGRESS.md has no table/);
    expect(() => run(standardItems(), { progress: without('Phases') })).toThrow(ReviewError);
    expect(existsSync(out())).toBe(false);
  });
});

describe('working-review: the page', () => {
  it('holds the eight phase rows and the fourteen unit rows, as they are written', () => {
    const { html } = run(standardItems());
    expect(tableRows(html, 'phases')).toHaveLength(8);
    expect(tableRows(html, 'units')).toHaveLength(14);
    const units = html.slice(html.indexOf('<table id="units">'));
    expect(Object.keys(config.units)).toHaveLength(14);
    for (const unit of Object.keys(config.units)) expect(units).toContain(`<td><code>${unit}</code>`);
    const phases = html.slice(html.indexOf('<table id="phases">'), html.indexOf('<table id="units">'));
    for (let n = 0; n < 8; n += 1) expect(phases).toContain(`<tr><td>${n}</td>`);
    // The order: the phase line and the stops, the clock, the work, the two tables.
    const order = ['<h1>', 'Where the build stands', '<h2>Clock</h2>', '<h2>The work</h2>', '<h2>Phases</h2>', '<h2>Units</h2>'].map((mark) => html.indexOf(mark));
    expect(order.every((at) => at > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(readFileSync(join(out(), 'review', 'index.html'), 'utf8')).toBe(html);
  });

  it('opens with the name, the one line and the two links, and reads in one column on a phone', () => {
    const { html } = run(standardItems());
    expect(html).toContain(`<h1>${config.name}</h1>`);
    expect(html).toContain(`Working review page. Private. Made from commit <a href="${commitUrl}" rel="noreferrer">0123456</a>, ${madeAt}.`);
    expect(html).toContain('<a href="../index.html">Open the world</a>');
    // No request for a favicon: a page of the working copy asks its host for nothing but its own files.
    expect(html).toContain('<link rel="icon" href="data:,">');
    expect(html).toContain('<meta name="viewport" content="width=device-width, initial-scale=1">');
    expect(html).toContain(PAGE_MARK);
    expect(tags(html, 'a')).toHaveLength(2);
    expect(tags(html, 'style')).toHaveLength(1);
    expect(html).not.toMatch(/\sstyle="/);
  });

  it('carries the true width and height on every picture and video tag, and draws nothing over one', () => {
    const { html } = run(standardItems());
    const pictures = tags(html, 'img');
    expect(pictures.map((tag) => [attribute(tag, 'src'), attribute(tag, 'width'), attribute(tag, 'height')])).toEqual([
      ['media/test-still.png', '37', '23'], ['media/test-still.png', '37', '23'], ['media/picture.png', '64', '48'],
    ]);
    const videos = tags(html, 'video');
    expect(videos).toHaveLength(1);
    expect(videos[0]).toMatch(/\scontrols\b/);
    expect(attribute(videos[0], 'preload')).toBe('metadata');
    expect([attribute(videos[0], 'src'), attribute(videos[0], 'width'), attribute(videos[0], 'height')]).toEqual(['media/walk.mp4', '320', '180']);
    // Shown no larger than its own pixels: the width on the tag, capped at the column, the height following.
    expect(html).toMatch(/img, video \{[^}]*max-width: 100%;[^}]*height: auto;/);
    // Two pictures side by side, each with its own title under it; a stand-in named in the words under it.
    const pair = html.slice(html.indexOf('<div class="item pair">'));
    expect(pair.indexOf('The boardwalk, as built')).toBeLessThan(pair.indexOf('The picture it is built toward'));
    expect((html.match(/<p class="standin">Stand-in\./g) ?? [])).toHaveLength(2);
    for (const figure of html.match(/<figure>[\s\S]*?<\/figure>/g)) expect(figure).toMatch(/^<figure>\n<(img|video)\b[^>]*>(<\/video>)?\n<figcaption>/);
    for (const never of ['position:', 'background-image', '<svg', '<canvas', '<map', '::before', '::after', 'content:', 'transform:']) expect(html).not.toContain(never);
  });

  it('copies the listed files byte for byte and prints each with its bytes and its sha256', () => {
    const { printed, files: copied } = run(standardItems());
    const sources = { 'test-still.png': files.still, 'picture.png': files.picture, 'walk.mp4': files.clip };
    expect(readdirSync(join(out(), 'review', 'media')).sort()).toEqual(Object.keys(sources).sort());
    expect(readdirSync(join(out(), 'review')).sort()).toEqual(['index.html', 'media']);
    for (const [name, source] of Object.entries(sources)) {
      const from = readFileSync(source);
      const to = readFileSync(join(out(), 'review', 'media', name));
      expect(to.equals(from)).toBe(true);
      expect(sha256(to)).toBe(sha256(from));
      expect(printed).toContain(`copied  review/media/${name}  ${from.length} bytes  sha256 ${sha256(from)}`);
      expect(copied.find((f) => f.file === `review/media/${name}`).sha256).toBe(sha256(from));
    }
  });

  it('has no script, no outside call, one address that starts with http, and never that one word', () => {
    const { html, printed } = run(standardItems());
    expect(html).not.toMatch(/<script/i);
    // One link element stands, the empty icon: it stops the browser's own request for a favicon and calls nothing.
    const icon = '<link rel="icon" href="data:,">';
    expect(html.split(icon).length).toBe(2);
    expect(html.replace(icon, '')).not.toMatch(/<link\b|@import|url\(|<iframe|<object|<embed|<form|<base\b/i);
    for (const tag of html.match(/<[a-z][^>]*>/g)) expect(tag).not.toMatch(/\son[a-z]+=|srcset=|poster=/i);
    expect(html.match(/https?:[^\s"'<>]*/gi)).toEqual([commitUrl]);
    expect(html).not.toMatch(/perplexity/i);
    expect(printed.join('\n')).not.toMatch(/perplexity/i);
    expect(printed.join('\n')).not.toMatch(/https?:/i);
    for (const tag of [...tags(html, 'img'), ...tags(html, 'video')]) expect(attribute(tag, 'src')).toMatch(/^media\/[A-Za-z0-9._-]+$/);
    // The page's own words: everything but what the list and kit/PROGRESS.md gave it.
    const own = html.replace(/<style>[\s\S]*?<\/style>/, '').replace(/<ul class="lines">[\s\S]*?<\/ul>/g, '').replace(/<table[\s\S]*?<\/table>/g, '');
    expect(own).not.toMatch(/\b(game|level|player)s?\b/i);
    expect(own).not.toMatch(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/u);
  });

  it('refuses a list or a log that would put that word or a second address on the page, and writes nothing', () => {
    const word = ['Perp', 'lexity'].join('');
    const one = (change) => standardItems().map((item, i) => (i === 0 ? { ...item, ...change } : item));
    expect(() => run(one({ words: `Made in a ${word} chat.` }))).toThrow(ReviewError);
    expect(() => run(one({ title: 'See https://example.invalid/page' }))).toThrow(/an address that starts with http/);
    expect(() => run(one({ file: put(`${word.toLowerCase()} shot.png`, ramp(8, 8, 0)) }))).toThrow(ReviewError);
    expect(() => run(standardItems(), { progress: realProgress.replace('- Quality check: ', `- Quality check: at https://example.invalid/x `) })).toThrow(/"## Status"/);
    for (const change of [{ words: `Made in a ${word} chat.` }, { file: put(`${word} shot 2.png`, ramp(8, 8, 0)) }]) {
      let message = '';
      try { run(one(change)); } catch (error) { message = error.message; }
      expect(message).not.toBe('');
      expect(message).not.toMatch(/perplexity/i);
    }
    expect(existsSync(out())).toBe(false);
  });
});

describe('working-review: what it refuses', () => {
  it('refuses a file over repo.hostedFileMaxMb, with no page written', () => {
    const limit = config.repo.hostedFileMaxMb * 1024 * 1024;
    expect(config.repo.hostedFileMaxMb).toBe(10);
    const atLimit = put('at-limit.png', Buffer.concat([ramp(16, 9, 30), Buffer.alloc(limit)]).subarray(0, limit));
    const over = put('over.png', Buffer.concat([ramp(16, 9, 30), Buffer.alloc(limit)]).subarray(0, limit + 1));
    const item = (file) => ({ file, title: 'A large file', words: '', standIn: false, beside: null, besideTitle: null });
    expect(() => run([...standardItems(), item(over)])).toThrow(/over repo\.hostedFileMaxMb \(10 MB/);
    expect(existsSync(out())).toBe(false);
    expect(() => run([{ ...item(files.still), beside: over, besideTitle: 'The large one' }])).toThrow(ReviewError);
    expect(existsSync(out())).toBe(false);
    // The command itself: a plain message, an end other than 0, nothing written.
    const done = spawnSync(process.execPath, [rootPath('tools', 'working-review.mjs'), '--list', listFile([item(over)]), '--out', out()], { encoding: 'utf8' });
    expect(done.status).not.toBe(0);
    expect(done.stderr).toMatch(/^working-review: .*over repo\.hostedFileMaxMb/);
    expect(done.stderr).not.toMatch(/\n\s+at /);
    expect(done.stdout).toBe('');
    expect(existsSync(out())).toBe(false);
    // A file of exactly the limit is taken.
    expect(run([item(atLimit)]).files[0].bytes).toBe(limit);
  });

  it('runs as a command and prints the copies', () => {
    const done = spawnSync(process.execPath, [rootPath('tools', 'working-review.mjs'), '--list', listFile(standardItems()), '--out', out()], { encoding: 'utf8' });
    expect(done.status).toBe(0);
    expect(done.stderr).toBe('');
    const lines = done.stdout.trim().split('\n');
    expect(lines.filter((line) => line.startsWith('copied  review/media/'))).toHaveLength(3);
    expect(lines.filter((line) => line.startsWith('wrote   review/index.html'))).toHaveLength(1);
    expect(done.stdout).toContain(`copied  review/media/picture.png  ${readFileSync(files.picture).length} bytes  sha256 ${sha256(readFileSync(files.picture))}`);
    expect(done.stdout).not.toMatch(/perplexity/i);
    expect(readFileSync(join(out(), 'review', 'index.html'), 'utf8')).toContain('<table id="units">');
  });

  it('refuses a list that is not whole, a file that is not what its name says, and a clip set beside a picture', () => {
    const item = { file: files.still, title: 'A still', words: '', standIn: false, beside: null, besideTitle: null };
    expect(() => run([item], { more: { commit: 'abc1234' } })).toThrow(/not a full sha/);
    expect(() => run([item], { more: { madeAt: '' } })).toThrow(/"madeAt"/);
    expect(() => run([{ ...item, title: '' }])).toThrow(/no "title"/);
    expect(() => run([{ ...item, beside: files.picture, besideTitle: null }])).toThrow(/no "besideTitle"/);
    expect(() => run([{ ...item, file: join(work, 'made', 'missing.png') }])).toThrow(/not there/);
    expect(() => run([{ ...item, file: put('words.txt', Buffer.from('words')) }])).toThrow(/not a \.png, \.jpg, \.jpeg or \.mp4/);
    expect(() => run([{ ...item, file: put('wrong.png', jpegBytes(40, 30)) }])).toThrow(/header .* is not that of a PNG/);
    expect(() => run([{ ...item, beside: files.clip, besideTitle: 'A clip' }])).toThrow(/side by side is for two pictures/);
    expect(existsSync(out())).toBe(false);
    expect(run([{ ...item, file: put('photo.jpg', jpegBytes(40, 30)) }]).html).toContain('<img src="media/photo.jpg" width="40" height="30"');
  });

  it("never writes into the repo's own review/ or over a folder it did not make, and makes its own folder new", () => {
    expect(() => runWorkingReview({ listPath: listFile(standardItems()), outDir: '.', progressText: realProgress })).toThrow(/public review page/);
    mkdirSync(join(out(), 'review'), { recursive: true });
    writeFileSync(join(out(), 'review', 'index.html'), '<p>another page</p>');
    expect(() => run(standardItems())).toThrow(/did not make/);
    expect(readFileSync(join(out(), 'review', 'index.html'), 'utf8')).toBe('<p>another page</p>');
    rmSync(join(out(), 'review'), { recursive: true });
    run(standardItems());
    run([standardItems()[0]]);
    expect(readdirSync(join(out(), 'review', 'media'))).toEqual(['test-still.png']);
    // Two files of one name from two folders are both kept.
    mkdirSync(join(work, 'other'));
    const twin = join(work, 'other', 'picture.png'); writeFileSync(twin, ramp(20, 10, 200));
    const both = run([{ ...standardItems()[1], file: files.picture, beside: twin }]);
    expect(both.files.map((f) => f.file)).toEqual(['review/media/picture.png', 'review/media/picture-2.png']);
    expect(both.html).toContain('<img src="media/picture-2.png" width="20" height="10"');
  });
});
