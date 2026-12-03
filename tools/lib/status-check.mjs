// The check of a status text before it is sent: `npm run status -- --check <file>`.
// Pure: no file, no shell, no clock, so the tests can run it on made-up texts.
// The rules are the manager's words of Dec 3, 2026 (addendum 006, Part A, rules 4 to 6):
//   - the lines of the template of kit/shared/status.md, in the template's order, and the first of
//     them, `Decision needed:`, is the first line of the status;
//   - where that line carries a question, the line after it says that the build keeps running;
//   - no line starts with the line for the manager (manager.toManager): those go by mail;
//   - "What landed" and "Open items": tools.status.blocks gives the most lines and the most words a line;
//   - each line of "Phases remaining": tools.status.lists gives the most words, and no key and no path;
//   - no commit hash, file path, branch name, helper's name or count of files outside the Links line.
//     The Attached line keeps the names of its files.
// What it cannot read it does not judge: whether the words are plain, and whether a line is true.

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const OPTIONAL = /\s*\(optional\)\s*$/i;
const COUNT_WORDS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty', 'thirty', 'forty', 'fifty', 'hundred'];
const COUNT_OF_FILES = new RegExp(`\\b(?:\\d[\\d,]*|${COUNT_WORDS.join('|')})\\s+(?:[\\w'-]+\\s+)?files?\\b`, 'i');
// Seven to forty letters and digits of a hash, with a digit and a letter among them: a plain number is none.
const HASH = /\b(?=[0-9a-f]*[a-f])(?=[0-9a-f]*[0-9])[0-9a-f]{7,40}\b/;

/** The headings of the template, in its order: [{ name, optional, list, test }]. Read from the fenced block of kit/shared/status.md. */
export function templateHeadings(templateText) {
  const fence = /```text\n([\s\S]*?)```/.exec(templateText);
  if (!fence) throw new Error('status check: the template holds no fenced block of text');
  const rows = fence[1].split('\n');
  const out = [];
  rows.forEach((row, i) => {
    if (!row.trim() || /^\s*-\s/.test(row)) return;
    const colon = row.indexOf(':');
    if (colon < 0) return;
    const label = row.slice(0, colon);
    const optional = OPTIONAL.test(label);
    const shown = label.replace(OPTIONAL, '');
    const name = shown.replace(/\s*\(<[^)]*\)\s*$/, '').trim();
    const pattern = escape(shown).replace(/<[^>]+>/g, '.+?');
    const list = !row.slice(colon + 1).trim() && /^\s*-\s/.test(rows[i + 1] || '');
    out.push({ name, optional, list, test: new RegExp(`^${pattern}\\s*:`) });
  });
  return out;
}

/** The names of the helpers: the backticked names of the first column of a table of kit/PROGRESS.md. */
export function helperNames(tableText) {
  const names = new Set();
  for (const row of String(tableText || '').split('\n')) {
    if (!/^\|/.test(row) || /^\|\s*-/.test(row)) continue;
    const first = row.split('|')[1] || '';
    for (const m of first.matchAll(/`([^`]+)`/g)) names.add(m[1]);
  }
  return [...names];
}

/** The branch names a table of kit/PROGRESS.md gives in its column "Branch". */
export function tableBranches(tableText) {
  const rows = String(tableText || '').split('\n').filter((r) => /^\|/.test(r));
  if (!rows.length) return [];
  const at = rows[0].split('|').findIndex((c) => /^\s*branch\s*$/i.test(c));
  if (at < 0) return [];
  const names = new Set();
  for (const row of rows.slice(2)) for (const m of (row.split('|')[at] || '').matchAll(/`([^`]+)`/g)) names.add(m[1]);
  return [...names];
}

/** The endings of file names: those of the files given, and those of every text of the config that names a file. */
export function fileEndings(files, config) {
  const ends = new Set();
  const take = (text) => { const m = /\.([A-Za-z][A-Za-z0-9]{1,4})$/.exec(text); if (m && !/\s/.test(text)) ends.add(m[1].toLowerCase()); };
  for (const f of files || []) take(f);
  const walk = (v) => { if (typeof v === 'string') take(v); else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
  walk(config);
  return [...ends];
}

const words = (text) => text.replace(/^\s*-\s+/, '').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
const tokens = (text) => text.split(/\s+/).map((t) => t.replace(/^[`"'([{<]+|[`"')\]}>.,;:!?]+$/g, '')).filter(Boolean);
const isAddress = (token) => /^[a-z][a-z0-9+.-]*:\/\//i.test(token);
const holdsKey = (config, token) => {
  const parts = token.split('.');
  if (parts.length < 2) return false;
  let at = config;
  for (const p of parts) { if (at === null || typeof at !== 'object' || !(p in at)) return false; at = at[p]; }
  return true;
};

/**
 * Checks a status text. Returns { ok, breaks: [{ line, text, rule }], lines }.
 *   text      the status, as it would be sent
 *   config    the config (manager.toManager, tools.status)
 *   template  the text of kit/shared/status.md
 *   helpers   the helpers' names
 *   branches  the branch names
 *   folders   the folders and files of the repo's root
 *   endings   the endings of file names
 * `line` counts from 1; a break that belongs to no line of the text (a heading that is missing) has line 0.
 */
export function checkStatus({ text, config, template, helpers = [], branches = [], folders = [], endings = [] }) {
  const set = config.tools.status;
  const toManager = config.manager.toManager;
  const headings = templateHeadings(template);
  const byName = (name) => { const h = headings.find((x) => x.name === name); if (!h) throw new Error(`status check: tools.status names "${name}", which is no heading of the template`); return h; };
  const first = headings[0];
  const free = byName(set.free);
  const namesFiles = byName(set.namesFiles);
  const blocks = Object.entries(set.blocks).map(([name, limit]) => ({ heading: byName(name), limit }));
  const lists = Object.entries(set.lists).map(([name, limit]) => ({ heading: byName(name), limit }));

  const rows = String(text).replace(/\r\n?/g, '\n').replace(/\n+$/, '').split('\n');
  const breaks = [];
  const say = (i, rule) => breaks.push({ line: i + 1, text: i >= 0 ? rows[i] : '', rule });
  const headingOf = rows.map((row) => headings.find((h) => h.test.test(row)) || null);

  // The first line, and the line after it.
  if (!first.test.test(rows[0] || '')) say(0, `the first line starts with "${first.name}:"`);
  else {
    const question = rows[0].slice(rows[0].indexOf(':') + 1).trim();
    if (!question) say(0, `the "${first.name}:" line carries one question, or "None"`);
    else if (!/^none\.?$/i.test(question)) {
      const next = rows.findIndex((row, i) => i > 0 && row.trim());
      if (next < 0 || headingOf[next]) say(0, `a question stands on the "${first.name}:" line, so the line after it says in a few words that the build keeps running (addendum 006, rule 4): there is no such line`);
    }
  }

  // The headings of the template, each once, in the template's order.
  let last = -1;
  for (const h of headings) {
    const at = rows.map((_, i) => i).filter((i) => headingOf[i] === h);
    if (!at.length) { if (!h.optional) say(-1, `the heading "${h.name}:" of the template is missing`); continue; }
    for (const i of at.slice(1)) say(i, `the heading "${h.name}:" stands a second time`);
    if (at[0] < last) say(at[0], `the heading "${h.name}:" stands out of the template's order`);
    last = Math.max(last, at[0]);
  }

  // The lines under a heading: its own line after the colon, and the lines down to the next heading.
  const under = (h) => {
    const start = headingOf.indexOf(h);
    if (start < 0) return [];
    const out = [];
    const colon = h.test.exec(rows[start])[0].length;
    if (rows[start].slice(colon).trim()) out.push({ i: start, text: rows[start].slice(colon) });
    for (let i = start + 1; i < rows.length && !headingOf[i]; i += 1) if (rows[i].trim()) out.push({ i, text: rows[i] });
    return out;
  };
  for (const { heading, limit } of blocks) {
    const lines = under(heading);
    lines.forEach((l, n) => {
      if (n >= limit.maxLines) say(l.i, `"${heading.name}" holds at most ${limit.maxLines} lines: this is line ${n + 1} of ${lines.length}`);
      const count = words(l.text).length;
      if (count > limit.maxWords) say(l.i, `a line of "${heading.name}" holds at most ${limit.maxWords} words: this one holds ${count}`);
    });
  }
  const attachedLines = new Set(under(namesFiles).map((l) => l.i));
  const listLines = new Set();
  for (const { heading, limit } of lists) {
    for (const l of under(heading)) {
      listLines.add(l.i);
      const count = words(l.text).length;
      if (count > limit.maxWords) say(l.i, `a line of "${heading.name}" holds at most ${limit.maxWords} words, what he receives included: this one holds ${count}`);
      if (/`/.test(l.text)) say(l.i, `a line of "${heading.name}" holds no key: it holds a name in backticks`);
      for (const t of tokens(l.text)) if (holdsKey(config, t)) say(l.i, `a line of "${heading.name}" holds no key: "${t}" is a key of the config`);
    }
  }

  // Every line: nothing for the manager, and plain words outside the Links line.
  const endingTest = endings.length ? new RegExp(`\\.(?:${endings.map(escape).join('|')})$`, 'i') : null;
  const helperTests = helpers.map((name) => ({ name, test: new RegExp(`(?<![\\w-])${escape(name).replace(/_/g, '[_ -]')}(?![\\w-])`, 'i') }));
  const branchTests = branches.filter((b) => b && b !== 'HEAD').map((name) => (/[/_-]/.test(name)
    ? { name, test: new RegExp(`(?<![\\w/-])(?:origin/)?${escape(name)}(?![\\w/-])`) }
    : { name, test: new RegExp(`(?:\`(?:origin/)?${escape(name)}\`|\\borigin/${escape(name)}\\b|\\bbranch\\s+${escape(name)}\\b|\\b${escape(name)}\\s+branch\\b|\\b(?:on|onto|into)\\s+${escape(name)}\\b)`) }));
  rows.forEach((row, i) => {
    if (!row.trim()) return;
    if (row.trimStart().startsWith(toManager)) say(i, `no line starts with "${toManager}": lines for the manager go by mail (addendum 006, rule 6)`);
    if (headingOf[i] === free) return;
    // A hash inside an address counts where it is a whole part of the address, as in the address of a commit.
    const outside = row.split(/\s+/).filter((t) => !isAddress(tokens(t)[0] || '')).join(' ');
    const inside = tokens(row).filter(isAddress).flatMap((t) => t.split('/')).find((part) => new RegExp(`^${HASH.source}$`).test(part));
    const hash = HASH.exec(outside) || (inside ? [inside] : null);
    if (hash) say(i, `no commit hash stands outside the "${free.name}" line: "${hash[0]}"`);
    for (const t of tokens(row)) {
      if (isAddress(t)) continue;
      if (t.includes('/')) {
        if (/^\d[\d.,]*\/\d[\d.,]*$/.test(t)) continue;
        if (!/\w\/|\/\w/.test(t)) continue;
        const head = t.split('/')[0];
        const isPath = /^(?:\.{1,2}|~)?\/[\w.]/.test(t) || folders.includes(head) || (endingTest && endingTest.test(t));
        const isBranch = branchTests.some((b) => b.test.test(t));
        if (isPath && !isBranch) say(i, `no file path stands outside the "${free.name}" line: "${t}"`);
      } else if (endingTest && endingTest.test(t) && /^[\w-]/.test(t) && !attachedLines.has(i) && !(listLines.has(i) && holdsKey(config, t))) {
        say(i, `no file path stands outside the "${free.name}" line, and a file's name only on the "${namesFiles.name}" line: "${t}"`);
      }
    }
    for (const b of branchTests) if (b.test.test(row)) say(i, `no branch name stands outside the "${free.name}" line: "${b.name}"`);
    for (const h of helperTests) if (h.test.test(row)) say(i, `no helper's name stands outside the "${free.name}" line: "${h.name}"`);
    const count = COUNT_OF_FILES.exec(row);
    if (count) say(i, `no count of files stands outside the "${free.name}" line: "${count[0]}"`);
  });

  breaks.sort((a, b) => a.line - b.line);
  return { ok: breaks.length === 0, breaks, lines: rows.length };
}

// How much of a line the report shows again: the line's number names it, the rest is for the eye.
const SHOWN = 96;

/** What the command prints: one line a break, each with the number of its line and the line itself. */
export function checkReport(result, file) {
  if (result.ok) return [`status check: ${file}: ${result.lines} lines, and no line breaks a rule. What code cannot read is not judged: whether the words are plain and true.`];
  const out = [`status check: ${file}: ${result.breaks.length} ${result.breaks.length === 1 ? 'break' : 'breaks'}. Do not send it as it stands.`];
  const whole = result.breaks.filter((b) => !b.line);
  for (const b of whole) out.push(`  the whole text: ${b.rule}`);
  const byLine = new Map();
  for (const b of result.breaks.filter((x) => x.line)) byLine.set(b.line, [...(byLine.get(b.line) || []), b]);
  for (const [line, list] of byLine) {
    const shown = list[0].text.length > SHOWN ? `${list[0].text.slice(0, SHOWN)}…` : list[0].text;
    out.push(`  line ${line}: ${shown}`);
    for (const rule of new Set(list.map((b) => b.rule))) out.push(`    - ${rule}`);
  }
  return out;
}
