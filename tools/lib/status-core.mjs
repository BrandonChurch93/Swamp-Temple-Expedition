// What `npm run status` works out, with no file and no shell, so the tests can run it.
// kit/05-ARCHITECTURE.md, Status pictures: it gathers the newest screenshots (work.statusScreenshots),
// the newest finished preview, the live address and the status lines. It never waits for a render.
// The lines follow kit/shared/status.md. Addendum 001, rule 3: the live address of a status is the
// working address, named as the private working copy.
import { section, statusLine } from './gate-core.mjs';

const isNone = (text) => !text || /^none\.?$/i.test(text.trim());
const plain = (text) => String(text).replace(/\s+/g, ' ').trim();
const short = (text, n) => { const s = plain(text); return s.length > n ? `${s.slice(0, n - 1).replace(/[\s,;:]+\S*$/, '')}…` : s; };
const bullets = (text) => text.split('\n').filter((r) => /^- /.test(r)).map((r) => plain(r.slice(2)));

/** The size a picture is reduced to so its longest edge is at most `edge`. It is never enlarged. */
export function reducedSize(width, height, edge) {
  const long = Math.max(width, height);
  if (long <= edge) return { width, height, reduced: false };
  const scale = edge / long;
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)), reduced: true };
}

/** The newest `count` of a list of { path, mtimeMs }, newest first; the same order every time. */
export function newest(files, count) {
  return [...files].sort((a, b) => b.mtimeMs - a.mtimeMs || (a.path < b.path ? -1 : 1)).slice(0, count);
}

/** A test for the name of a preview video, made from export.files.preview. Gives its number or null. */
export function previewNumber(name, config) {
  const pattern = config.export.files.preview.split(/(<NN>|<What>)/).map((p) => (p === '<NN>' ? '(\\d+)' : (p === '<What>' ? '.+' : p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))).join('');
  const m = name.match(new RegExp(`^${pattern}$`));
  return m ? Number(m[1]) : null;
}

/** The newest finished preview of a list of { path, name, mtimeMs, finished }: the highest number, then the newest file. */
export function newestPreview(files, config) {
  return files.map((f) => ({ ...f, number: previewNumber(f.name, config) })).filter((f) => f.number !== null && f.finished)
    .sort((a, b) => b.number - a.number || b.mtimeMs - a.mtimeMs || (a.path < b.path ? -1 : 1))[0] || null;
}

/** The name a status screenshot is kept under (export.pattern). */
export function screenshotName(config, n, what, width, height) {
  const clean = plain(String(what).replace(/\.png$/i, '').replace(/[^A-Za-z0-9 ._-]+/g, ' ')) || 'Still';
  return config.export.pattern.replace('<What it is>', `Status Screenshot ${String(n).padStart(2, '0')} - ${clean}`).replace('<Res>', `${width}x${height}`) + '.png';
}

/** The Phases table of kit/PROGRESS.md with the names of kit/08-BUILD-ORDER.md. */
export function readPhases(progress, buildOrder) {
  const names = Object.fromEntries([...String(buildOrder || '').matchAll(/^## Phase (\d+) · (.+)$/gm)].map((m) => [m[1], m[2].trim()]));
  return section(progress, 'Phases').split('\n').map((r) => r.split('|').map((c) => c.trim())).filter((c) => c.length >= 6 && /^\d+$/.test(c[1])).map((c) => {
    const name = (names[c[1]] || c[2].split(':')[0]).replace(/ \([^)]* team\)$/, '');
    const head = c[2].split(':')[0];
    const work = c[2].startsWith(`${head}:`) && head.length < 70 ? c[2].slice(head.length + 1) : c[2];
    return { phase: Number(c[1]), name, work: plain(work), receives: c[3], status: c[4], done: /^done\b/i.test(c[4]) };
  });
}

// A ledger that cannot be read stops the status: no number is given for it, and above all no zero.
function ledgerFault(line, what) {
  throw new Error(`the ledger of the sound cannot be read: line ${line}: ${what}`);
}

/**
 * The rows of a ledger, as comma-separated values are written: a field in quotes may hold commas, ends of
 * line and, doubled, quotes; a row ends at LF, at CRLF or at CR; a row with nothing in it is no row.
 * Each row is { line, fields }, the line being where it begins. Throws where the text is not valid.
 */
function ledgerRows(text) {
  const rows = [];
  let fields = [];
  let field = '';
  let state = 'start'; // of a field: 'start', 'plain', 'quoted', or 'closed' once its closing quote is read
  let quotes = false; // a field of this row stood in quotes
  let line = 1;
  let from = 1;
  const endField = () => { fields.push(field); field = ''; state = 'start'; };
  const endRow = () => {
    endField();
    if (quotes || fields.length > 1 || fields[0].trim() !== '') rows.push({ line: from, fields });
    fields = [];
    quotes = false;
  };
  for (let i = text.charCodeAt(0) === 0xfeff ? 1 : 0; i < text.length; i += 1) {
    const ch = text[i];
    if (state === 'quoted') {
      // An end of line inside quotes is counted as one outside is: LF, CR, and CRLF once.
      if (ch !== '"') { field += ch; if (ch === '\r' || (ch === '\n' && text[i - 1] !== '\r')) line += 1; } else if (text[i + 1] === '"') { field += '"'; i += 1; } else state = 'closed';
    } else if (ch === ',') endField();
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i += 1;
      endRow();
      line += 1;
      from = line;
    } else if (state === 'closed') ledgerFault(line, 'text stands after a closing quote');
    else if (ch !== '"') { field += ch; state = 'plain'; } else if (state === 'plain') ledgerFault(line, 'a quote stands inside a field that does not begin with one');
    else { state = 'quoted'; quotes = true; }
  }
  if (state === 'quoted') ledgerFault(from, 'a quote opens and is never closed');
  endRow();
  return rows;
}

/**
 * The running total of the sound ledger, from the text of audio/LEDGER.csv, or null when there is no row.
 * The total is the last row's, under the heading that names it; the calls are the rows under the heading.
 * The heading that names it is "running_total", "running total" or "total", whole, and one heading only:
 * a heading that merely holds one of those words (a subtotal, the seconds in total) is not it.
 * Throws where a row cannot be read (it does not have the heading's count of fields, or its running total
 * is no number), so that a ledger with a fault in it is never told as one that holds no call.
 * The heading is held to that before the rows are counted: a first row that names no running total, or
 * two, is a fault with no row under it too, and so is a call that stands alone with no heading over it.
 */
export function ledgerTotal(text) {
  if (!text) return null;
  const [head, ...rows] = ledgerRows(text);
  if (!head) return null;
  const named = head.fields.map((h, i) => (/^(running[ _])?total$/i.test(h.trim()) ? i : -1)).filter((i) => i >= 0);
  if (named.length === 0) ledgerFault(head.line, 'the heading names no running total');
  if (named.length > 1) ledgerFault(head.line, `the heading names ${named.length} running totals (${named.map((i) => head.fields[i].trim()).join(', ')})`);
  if (rows.length === 0) return null;
  const at = named[0];
  const number = (field) => (/^\d+(\.\d+)?$/.test(field.trim()) ? Number(field) : NaN);
  for (const row of rows) {
    if (row.fields.length !== head.fields.length) ledgerFault(row.line, `${row.fields.length} fields under a heading of ${head.fields.length}`);
    if (!Number.isFinite(number(row.fields[at]))) ledgerFault(row.line, `the running total reads "${row.fields[at].slice(0, 40)}", which is no number`);
  }
  return { credits: number(rows[rows.length - 1].fields[at]), calls: rows.length };
}

/** The live address as a status names it. */
export function liveAddress(progress) {
  const row = statusLine(progress, 'Live address');
  if (isNone(row)) return { address: null, text: 'none yet' };
  const url = (row.match(/https?:\/\/[^\s),]+/) || [])[0] || null;
  return { address: url, text: /private working copy/i.test(row) ? plain(row) : `${plain(row)} (the private working copy)` };
}

/**
 * The lines of a status, as kit/shared/status.md sets them.
 *   time       the time in Mountain Time, as text
 *   landed     the "What landed" line; when it is not given, the newest line of the Session log
 *   attached   the file names gathered: screenshots first, the preview last
 *   counts     { stills, previews } found on this machine
 *   ledger     the text of audio/LEDGER.csv, or null
 *   code       { short, branch } of the repo
 */
export function statusLines({ progress, buildOrder, config, time, landed, attached, counts, ledger, code }) {
  const phases = readPhases(progress, buildOrder);
  const done = phases.filter((p) => p.done);
  const last = done[done.length - 1] || null;
  const left = phases.filter((p) => !p.done);
  const decide = bullets(section(progress, 'For Brandon to decide'));
  const decision = decide.length ? decide.join(' / ') : (isNone(section(progress, 'For Brandon to decide')) ? 'None' : plain(section(progress, 'For Brandon to decide')));
  const open = bullets(section(progress, 'Open items'));
  const session = bullets(section(progress, 'Session log'));
  const total = ledgerTotal(ledger);
  const cap = typeof config.elevenlabs.cap === 'number' ? config.elevenlabs.cap.toLocaleString('en-US') : null;
  const live = liveAddress(progress);
  const review = statusLine(progress, 'Review page');

  const out = [];
  out.push(`Decision needed: ${decision}`);
  // Addendum 006, rule 4: where a question stands, the line after it says that the build keeps running.
  if (decision !== 'None') out.push('The build keeps running while this waits.');
  out.push('');
  out.push(last
    ? `Status (${time}): Phase ${last.phase} complete (${last.name})`
    : `Status (${time}): no phase is complete yet. ${left[0] ? `Phase ${left[0].phase} (${left[0].name}) is ${left[0].status}` : 'The table of phases is empty'}`);
  out.push(`What landed: ${landed ? plain(landed) : (session.length ? short(session[session.length - 1], 320) : 'nothing logged yet')}`);
  out.push(`Attached: ${attached.length ? attached.join('; ') : 'nothing: no screenshot and no finished preview video is on this machine yet'}`);
  out.push('');
  out.push('Phases remaining:');
  if (left.length === 0) out.push('- None');
  for (const p of left) out.push(`- Phase ${p.phase} (${p.name}): ${short(p.work, 170)} | You receive: ${short(p.receives, 170)}`);
  out.push('');
  out.push(`Open items: ${open.length ? open.map((o) => short(o, 200)).join(' / ') : 'None'}`);
  const sound = cap === null
    ? '0 credits (no budget set)'
    : (total ? `${total.credits.toLocaleString('en-US')} of ${cap} ElevenLabs credits used, in ${total.calls} calls (MEASURED from the ledger of the sound)` : `0 of ${cap} ElevenLabs credits used (${ledger === null ? 'there is no ledger of the sound yet, so no call is on record' : 'MEASURED: the ledger of the sound holds no call'})`);
  out.push(`Renders / ElevenLabs credits used: ${counts.stills} stills and ${counts.previews} finished preview videos on this machine (MEASURED); ${sound}`);
  const links = [`${config.repo.url}, branch ${code.branch}, commit ${code.short}`, `the live address: ${live.text}`];
  if (!isNone(review)) links.push(`the review page: ${plain(review)}`);
  out.push(`Links: ${links.join('; ')}`);
  // Addendum 006, rule 6: no line for the manager stands in a status. Those go by mail, before the status.
  return { lines: out, phases, decision, live };
}
