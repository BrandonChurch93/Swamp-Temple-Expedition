// The measuring of `npm run hostcheck` (kit/05-ARCHITECTURE.md, Hosting and the live address; The helper
// commands; kit/07-QUALITY-BAR.md, Machine checks): the clean build against `budgets.site` and
// `repo.hostedFileMaxMb`, and the line on the headset feature of `host.xrCheck`. Plain functions on data:
// nothing here reads a disk or opens an address.

/** A megabyte, as `repo.hostedFileMaxMb` is counted by every tool of the repo. No setting: it is what the word means. */
export const MEGABYTE = 1024 * 1024;

export const PASS = 'pass';
export const FAIL = 'FAIL';
export const UNKNOWN = 'UNKNOWN';

const mb = (bytes) => (bytes / MEGABYTE).toFixed(3);

/** What the command reads of the config. Throws and names what is missing. */
export function hostcheckSettings(config) {
  const wrong = [];
  const number = (path) => { const v = path.split('.').reduce((o, k) => o?.[k], config); if (typeof v !== 'number' || !Number.isFinite(v) || v <= 0) wrong.push(path); return v; };
  const settings = {
    totalMb: number('budgets.site.totalMb'), largestFileMb: number('budgets.site.largestFileMb'), firstLoadMb: number('budgets.site.firstLoadMb'),
    hostedFileMaxMb: number('repo.hostedFileMaxMb'), addressWaitSeconds: number('tools.hostcheck.addressWaitSeconds'),
    feature: config?.host?.xrCheck,
  };
  if (typeof settings.feature !== 'string' || !settings.feature) wrong.push('host.xrCheck');
  if (wrong.length) throw new Error(`config/showcase.json holds no number above zero (or no name) in ${wrong.join(', ')}`);
  return settings;
}

/**
 * The kept copies of a built site (`tools.hostcheck.siteCopies`): folders of the tree, each written from the root
 * with `/` between its names. No key is no kept copy. A key that is no list of folder names throws: the check does
 * not guess which twins are let through.
 */
export function siteCopiesOf(config) {
  const got = config?.tools?.hostcheck?.siteCopies;
  if (got === undefined) return [];
  const names = Array.isArray(got) ? got.map((dir) => (typeof dir === 'string' ? dir.replace(/^\/+|\/+$/g, '') : '')) : null;
  if (!names || names.some((dir) => dir === '' || dir.split('/').some((part) => part === '' || part === '.' || part === '..'))) throw new Error('config/showcase.json holds no list of folders in tools.hostcheck.siteCopies');
  return names;
}

/**
 * The files of the site that a page, a script or a style sheet names: src and href of the tags, the imports of
 * a script, the url() of a style sheet. With `later`, the files a script fetches by `import(...)` count too.
 */
function namedBy(path, text, later) {
  const dir = path.includes('/') ? path.slice(0, path.lastIndexOf('/') + 1) : '';
  const found = [];
  const add = (ref) => {
    if (/^([a-z]+:|\/\/|#)/i.test(ref)) return;
    const parts = [];
    for (const part of (ref.startsWith('/') ? ref.slice(1) : dir + ref).split(/[?#]/)[0].split('/')) {
      if (part === '..') parts.pop(); else if (part !== '.' && part !== '') parts.push(part);
    }
    found.push(parts.join('/'));
  };
  if (path.endsWith('.html')) {
    for (const m of text.matchAll(/<(?:script|link|img|source|audio|video)\b[^>]*?\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)) add(m[1]);
  } else if (/\.(m?js)$/.test(path)) {
    for (const m of text.matchAll(/(?:^|[;}\s])(?:import|export)\s*(?:[\w*${}\s,]+?\s*from\s*)?["']([^"']+)["']/g)) add(m[1]);
    if (later) for (const m of text.matchAll(/\bimport\s*\(\s*["'`]([^"'`]+)["'`]\s*\)/g)) add(m[1]);
  } else if (path.endsWith('.css')) {
    for (const m of text.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) add(m[1]);
  }
  return found;
}

/**
 * The files of the first load, read from the built files themselves: the page, what its tags name, and what
 * those name, to the end. `files` is the list { path, bytes }; `read(path)` gives a text. Without `later`
 * only what is fetched without waiting; with it also every script fetched by `import(...)`: the files alone
 * do not say when such a script is fetched, so the larger count is the one a budget is held to.
 */
export function firstLoadFiles(files, read, { page = 'index.html', later = false } = {}) {
  const known = new Map(files.map((f) => [f.path, f]));
  const got = new Set();
  const queue = [page];
  while (queue.length) {
    const path = queue.shift();
    if (got.has(path) || !known.has(path)) continue;
    got.add(path);
    if (/\.(html|m?js|css)$/.test(path)) for (const next of namedBy(path, read(path) ?? '', later)) queue.push(next);
  }
  return [...got].map((path) => known.get(path));
}

/**
 * The lines on the built site. `files` is every file of dist/ as { path, bytes }; `read(path)` gives a text;
 * `packs` are the files the sound packs hold, as { path, sounds } where `sounds` is a count or null.
 * Returns a list of { id, result, text }.
 */
export function siteLines({ settings, files, read, packs = [] }) {
  const lines = [];
  const say = (id, ok, text) => lines.push({ id, result: ok === null ? UNKNOWN : ok ? PASS : FAIL, text });
  if (!files.some((f) => f.path === 'index.html')) say('site.page', false, 'the build holds no index.html');
  const total = files.reduce((sum, f) => sum + f.bytes, 0);
  say('site.total', total <= settings.totalMb * MEGABYTE, `the whole site: ${files.length} files, ${total} bytes (${mb(total)} MB); budgets.site.totalMb is ${settings.totalMb}`);
  say('site.limits', settings.largestFileMb === settings.hostedFileMaxMb, `budgets.site.largestFileMb is ${settings.largestFileMb} and repo.hostedFileMaxMb is ${settings.hostedFileMaxMb}${settings.largestFileMb === settings.hostedFileMaxMb ? ': the same number' : ': they differ'}`);
  const limit = Math.min(settings.largestFileMb, settings.hostedFileMaxMb) * MEGABYTE;
  const bySize = [...files].sort((a, b) => b.bytes - a.bytes || (a.path < b.path ? -1 : 1));
  const over = bySize.filter((f) => f.bytes > limit);
  if (bySize.length) {
    say('site.largest', over.length === 0, over.length
      ? `${over.length} shipped file(s) over ${mb(limit)} MB: ${over.map((f) => `${f.path} (${mb(f.bytes)} MB)`).join(', ')}`
      : `the largest shipped file: ${bySize[0].path}, ${bySize[0].bytes} bytes (${mb(bySize[0].bytes)} MB); no file is over ${mb(limit)} MB`);
  }
  const sum = (list) => list.reduce((bytes, f) => bytes + f.bytes, 0);
  const atOnce = firstLoadFiles(files, read);
  const withLater = firstLoadFiles(files, read, { later: true });
  say('site.firstLoad', sum(withLater) <= settings.firstLoadMb * MEGABYTE, `the first load, read from the built files: the page, what its tags name and every script those import, ${withLater.length} files, ${sum(withLater)} bytes (${mb(sum(withLater))} MB); of these ${atOnce.length} files, ${sum(atOnce)} bytes, are fetched without waiting, and the files do not say when the rest are, so the larger count is held to budgets.site.firstLoadMb, which is ${settings.firstLoadMb}. Not measured in a browser.`);
  if (packs.length === 0) say('site.packs', true, 'the build holds no sound pack: a silent world, which is not a failure (kit/05-ARCHITECTURE.md, Hosting and the live address)');
  else {
    const alone = packs.filter((p) => p.sounds === 1);
    const unread = packs.filter((p) => p.sounds === null);
    if (alone.length) say('site.packs', false, `a pack holds one sound alone: ${alone.map((p) => p.path).join(', ')}`);
    else if (unread.length) say('site.packs', null, `${packs.length} sound pack(s) in the build; how many sounds each holds is not read: no index of the packs was found beside them (${unread.map((p) => p.path).join(', ')})`);
    else say('site.packs', true, `${packs.length} sound pack(s) in the build, none with one sound alone: ${packs.map((p) => `${p.path} (${p.sounds})`).join(', ')}`);
  }
  return lines;
}

/**
 * The line on the headset feature at one address. `at` says where ("the live address", "a local server");
 * `seen` is what the browser found: { address, host: { topPage, xr: { allowed, says } } } where the world
 * answered, or { address, why } where it did not. An address that could not be measured reads UNKNOWN.
 */
export function xrLine({ settings, at, seen }) {
  const where = `${at}${seen?.address ? ` (${seen.address})` : ''}`;
  if (!seen || !seen.address) return { id: 'xr', result: UNKNOWN, text: `${settings.feature} at ${at}: not measured: ${seen?.why ?? 'no address is named'}` };
  if (!seen.host) return { id: 'xr', result: UNKNOWN, text: `${settings.feature} at ${where}: not measured: ${seen.why ?? 'the world did not answer there'}` };
  const top = seen.host.topPage ? 'the world is the top page' : 'the world sits inside a frame';
  const allowed = seen.host.xr?.allowed;
  if (allowed === true) return { id: 'xr', result: PASS, text: `${settings.feature} at ${where}: allowed; ${top} (${seen.host.xr.says})` };
  if (allowed === false) return { id: 'xr', result: FAIL, text: `${settings.feature} at ${where}: NOT allowed; ${top} (${seen.host.xr.says})` };
  return { id: 'xr', result: UNKNOWN, text: `${settings.feature} at ${where}: ${top}; whether the feature is allowed is not known (${seen.host.xr?.says ?? 'the page gave no answer'})` };
}

/**
 * The end of the check. The site's lines decide it. The line at the live address is recorded and never passes
 * by silence: it holds the check only at delivery (`delivery`), where anything but a measured "allowed" fails
 * (addendum 001, Part A, rule 10: the result that counts is the one measured at the live address at delivery).
 */
export function hostcheckEnd({ site, live, delivery = false }) {
  const failed = site.filter((l) => l.result === FAIL);
  const unknown = site.filter((l) => l.result === UNKNOWN);
  const liveHolds = delivery && live.result !== PASS;
  const green = failed.length === 0 && unknown.length === 0 && !liveHolds;
  const words = [];
  words.push(failed.length ? `${failed.length} line(s) of the site fail` : unknown.length ? `${unknown.length} line(s) of the site could not be measured` : 'the clean build fits budgets.site and repo.hostedFileMaxMb');
  words.push(live.result === PASS ? 'the headset feature is allowed at the live address' : live.result === FAIL ? 'the headset feature is NOT allowed at the live address' : 'the headset feature at the live address is UNKNOWN');
  if (!delivery && live.result !== PASS) words.push('that result is recorded and does not pass: the one that counts is measured at delivery (npm run hostcheck -- --delivery)');
  return { green, text: `${green ? 'green' : 'NOT green'}: ${words.join('; ')}` };
}

/**
 * The build the check runs. With no mode it is `npm run build`, as the live address is built. With a mode
 * (`npm run hostcheck -- --mode <name>`) the name is handed on to the build, as the working address is built:
 * `npm run build -- --mode <name>`. A `--mode` with no name, or one that the build would read as another
 * flag, is refused: the check never builds another site than the one that was asked for.
 */
export function buildCall(mode) {
  if (mode === undefined || mode === false) return { mode: null, args: ['run', 'build'], text: 'npm run build' };
  if (typeof mode !== 'string' || !/^[a-z0-9][a-z0-9-]*$/i.test(mode)) throw new Error('--mode names no mode of the build: write it as --mode <name>');
  return { mode, args: ['run', 'build', '--', '--mode', mode], text: `npm run build -- --mode ${mode}` };
}

// ---- The Vercel ignore file against the built site ---------------------------------------------------------------------
// kit/09-QA-GAUNTLET.md, Machine checks, `npm run hostcheck`: "nothing the Vercel ignore file, `.vercelignore`, lists
// is in `dist/`." kit/05-ARCHITECTURE.md, Hosting and the live address: "`.vercelignore` lists what must not ship;
// `/audio/private/` is one of its lines, so that a deploy made from a workspace never uploads the source sounds."

/** The name of the file, at the root of the tree. */
export const IGNORE_FILE = '.vercelignore';

/**
 * The rules of an ignore file, read as such files are written: one rule a row; a row that is empty or begins with
 * `#` is no rule; `!` before a rule takes back what an earlier rule listed; a rule that ends in `/` lists folders
 * alone, and so everything under them; a rule that begins with `/`, or holds a `/` inside, is read from the root,
 * any other at every depth; `*` and `?` stand for letters of one name, `**` for any run of folders.
 * A rule written with `\` or with `[` `]` is not read here: it comes back under `unread`, by its row, and the
 * check that asked does not pass by guessing what it lists.
 * Returns { rules: [{ row, text, negated, folders, match(path) }], unread: [{ row, text }] }.
 */
export function ignoreRules(text) {
  const rules = [];
  const unread = [];
  String(text ?? '').split('\n').forEach((raw, at) => {
    const row = at + 1;
    const whole = raw.replace(/\r$/, '').replace(/\s+$/, '');
    if (whole === '' || whole.startsWith('#')) return;
    let rule = whole;
    const negated = rule.startsWith('!');
    if (negated) rule = rule.slice(1);
    const folders = rule.endsWith('/');
    if (folders) rule = rule.replace(/\/+$/, '');
    const rooted = rule.startsWith('/') || rule.includes('/');
    if (rule.startsWith('/')) rule = rule.slice(1);
    if (rule === '' || /[\\[\]]/.test(rule) || rule.split('/').some((part) => part === '' || (part.includes('**') && part !== '**'))) { unread.push({ row, text: whole }); return; }
    const parts = rule.split('/');
    let source = rooted ? '^' : '^(?:.*/)?';
    parts.forEach((part, i) => {
      const last = i === parts.length - 1;
      if (part === '**') { source += last ? '.*' : '(?:.*/)?'; return; }
      source += part.replace(/[.+^${}()|]/g, '\\$&').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]');
      if (!last) source += '/';
    });
    const pattern = new RegExp(`${source}$`);
    rules.push({ row, text: whole, negated, folders, match: (path) => pattern.test(path) });
  });
  return { rules, unread };
}

/**
 * The rule that lists a file, or null. `path` is a file's path from the root, with `/` between its names. A file
 * is listed where the last rule that names it lists it, or where a folder above it is listed: what stands under a
 * listed folder is listed with it, and no later rule takes a file out from under one. With `folder`, the path is
 * a folder's own, and the answer is the rule that lists the folder, and so all under it.
 */
export function listedBy(rules, path, { folder = false } = {}) {
  const names = String(path).split('/').filter(Boolean);
  for (let depth = 1; depth <= names.length; depth += 1) {
    const here = names.slice(0, depth).join('/');
    const isFolder = folder || depth < names.length;
    let last = null;
    for (const rule of rules) if ((isFolder || !rule.folders) && rule.match(here)) last = rule;
    if (last && !last.negated) return last;
  }
  return null;
}

/**
 * Every file of a tree that the rules list, as { path, bytes, rule }, `rule` being the rule's text. The tree is
 * walked through two functions of the caller: `entries(dir)` gives a folder's own entries as
 * { name, folder, file } (`dir` is '' for the root; a link is neither a folder nor a file, so none is followed),
 * and `bytes(path)` a file's size or null. `skip` names entries of the root that are not walked: the store of
 * git, and the built site itself, which is what the listed files are held against. A folder that a rule lists
 * carries everything under it. A file whose size cannot be read is left out: it went while the walk ran.
 */
export function listedFiles({ rules, entries, bytes, skip = ['.git', 'dist'] }) {
  const found = [];
  const walk = (dir, above) => {
    for (const entry of [...(entries(dir) ?? [])].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))) {
      if (dir === '' && skip.includes(entry.name)) continue;
      const path = dir === '' ? entry.name : `${dir}/${entry.name}`;
      if (entry.folder) walk(path, above ?? listedBy(rules, path, { folder: true }));
      else if (entry.file) {
        const rule = above ?? listedBy(rules, path);
        if (!rule) continue;
        const size = bytes(path);
        if (typeof size === 'number') found.push({ path, bytes: size, rule: rule.text });
      }
    }
  };
  walk('', null);
  return found;
}

/**
 * The line on the ignore file against the built site. Plain data in, one line { id, result, text } out.
 *   text          the ignore file's text, or null where the tree holds none
 *   built         every file of dist/ as { path, bytes }
 *   listed        every file of this machine's tree that a rule lists, outside dist/, as { path, bytes, rule }
 *                 (`rule` is the rule's text): what `listedFiles` gives
 *   sumOfBuilt    (path) the sha256 of a file of dist/, or null
 *   sumOfListed   (path) the sha256 of a listed file, or null
 *   must          paths of the tree the file must list, by the kit (the private sound repo's folder)
 *   packs         { index: [{ file, sha256 }], builtDir, sourceDir }: the sound packs the public index names. The
 *                 kit has them ship (kit/12-SOUND.md, 10. Where the sound files live: "Packs are built from
 *                 `audio/private/sfx/ship/` and copied into `public/audio/` at build time ... The live address is
 *                 deployed from the lead's workspace, so it carries them."), though the packs' folder lies under a
 *                 rule. So one file of dist/ is no failure here, and only this one: a file at builtDir/<file>, with
 *                 the sum the index holds for <file>, whose twin under the rules is sourceDir/<file>. It is named
 *                 in the line. Any other file of dist/ that is a listed file byte for byte fails, by both names.
 *   siteCopies    folders of the tree that are kept copies of a built site (`tools.hostcheck.siteCopies`; the lead's
 *                 ruling GC-3 of Dec 14, 2026: the machine that publishes holds a kept copy of a built site under
 *                 out/). A twin that lies inside one, at the same path within that copy as the file's own path
 *                 within dist/, is the same file of the same site and no failure. At any other path it fails.
 *   tracked       every file the store tracks, as { path, bytes }, and `sumOfTracked` (path) its sha256 or null. A
 *                 file of dist/ that is, byte for byte, a tracked file OUTSIDE what the ignore file lists is a file
 *                 of the public tree, shipped rightly, whatever twins it has (the same ruling). A tracked file that
 *                 a rule lists lets nothing through.
 * A twin let through is counted in the line by its kind: pack, site copy, tracked. Every other twin fails.
 * It holds two things: no file of dist/ lies at a path a rule lists, read with dist/ as the root; and no file of
 * dist/ is, byte for byte, a file that a rule lists on this machine (first by size, then by sha256). An empty file
 * is a copy of nothing and is not held. What it cannot hold it says: a rule it cannot read, or a sum it could
 * not take, reads UNKNOWN, never a pass; a rule under which nothing lies on this machine is named as that.
 */
export function ignoredLine({ text, built, listed = [], sumOfBuilt, sumOfListed, must = [], packs = null, siteCopies = [], tracked = [], sumOfTracked = () => null }) {
  const id = 'site.ignored';
  const few = (list, n = 6) => `${list.slice(0, n).join('; ')}${list.length > n ? `; and ${list.length - n} more` : ''}`;
  if (typeof text !== 'string') return { id, result: FAIL, text: `the tree holds no ${IGNORE_FILE}: nothing says what must not ship (kit/05-ARCHITECTURE.md, Hosting and the live address)` };
  const { rules, unread } = ignoreRules(text);
  if (rules.filter((r) => !r.negated).length === 0 && unread.length === 0) return { id, result: FAIL, text: `${IGNORE_FILE} lists nothing: no rule stands in it` };
  if (unread.length) return { id, result: UNKNOWN, text: `${IGNORE_FILE} holds ${unread.length} rule(s) this check cannot read, so what they list is not known: ${few(unread.map((u) => `row ${u.row} "${u.text}"`))}` };
  const notListed = must.filter((path) => !listedBy(rules, `${String(path).replace(/^\/+|\/+$/g, '')}/x`));
  if (notListed.length) return { id, result: FAIL, text: `${IGNORE_FILE} does not list ${notListed.map((p) => `/${String(p).replace(/^\/+|\/+$/g, '')}/`).join(', ')}, which the kit has as one of its lines (kit/05-ARCHITECTURE.md, Hosting and the live address)` };

  // 1. By path, dist/ as the root.
  const atPath = built.map((f) => ({ f, rule: listedBy(rules, f.path) })).filter((x) => x.rule);
  // 2. By bytes: a file of dist/ that is a listed file of this machine.
  const bySize = new Map();
  for (const l of listed) { if (!bySize.has(l.bytes)) bySize.set(l.bytes, []); bySize.get(l.bytes).push(l); }
  const sums = new Map();
  const sumOf = (kind, path, ask) => { const key = `${kind}:${path}`; if (!sums.has(key)) sums.set(key, ask(path) ?? null); return sums.get(key); };
  const copies = [];
  const shippedPacks = [];
  const inSiteCopy = [];
  const asTracked = [];
  const kept = siteCopies.map((dir) => String(dir).replace(/^\/+|\/+$/g, '')).filter(Boolean);
  // The tracked files outside what the rules list, by size: read for their sums only where a file of dist/ has a twin.
  const trackedBySize = new Map();
  for (const t of tracked) { if (t.bytes === 0 || listedBy(rules, t.path)) continue; if (!trackedBySize.has(t.bytes)) trackedBySize.set(t.bytes, []); trackedBySize.get(t.bytes).push(t); }
  const publicTwin = new Map();
  const trackedTwinOf = (f, mine) => {
    if (!publicTwin.has(f.path)) publicTwin.set(f.path, (trackedBySize.get(f.bytes) ?? []).find((t) => sumOf('tracked', t.path, sumOfTracked) === mine) ?? null);
    return publicTwin.get(f.path);
  };
  const noSum = [];
  const empty = built.filter((f) => f.bytes === 0).length;
  for (const f of built) {
    if (f.bytes === 0) continue;
    const sameSize = bySize.get(f.bytes);
    if (!sameSize) continue;
    const mine = sumOf('built', f.path, sumOfBuilt);
    if (!mine) { noSum.push(`dist/${f.path}`); continue; }
    for (const l of sameSize) {
      const theirs = sumOf('listed', l.path, sumOfListed);
      if (!theirs) { noSum.push(l.path); continue; }
      if (theirs !== mine) continue;
      const pack = packs && f.path.startsWith(`${packs.builtDir}/`) ? packs.index.find((p) => `${packs.builtDir}/${p.file}` === f.path) : null;
      if (pack && pack.sha256 === mine && l.path === `${packs.sourceDir}/${pack.file}`) shippedPacks.push(f.path);
      else if (kept.some((dir) => l.path === `${dir}/${f.path}`)) inSiteCopy.push(`dist/${f.path} (${l.path})`);
      else if (trackedTwinOf(f, mine)) asTracked.push(`dist/${f.path} (the tracked ${trackedTwinOf(f, mine).path}; twin ${l.path})`);
      else copies.push(`dist/${f.path} is ${l.path} (listed by "${l.rule}")`);
    }
  }
  const letThrough = [[shippedPacks.length, 'pack'], [inSiteCopy.length, 'site copy'], [asTracked.length, 'tracked']].filter(([n]) => n > 0).map(([n, kind]) => `${n} ${kind}`).join(', ');
  const faults = [];
  if (atPath.length) faults.push(`${atPath.length} file(s) of dist/ lie at a path ${IGNORE_FILE} lists: ${few(atPath.map((x) => `dist/${x.f.path} (rule "${x.rule.text}")`))}`);
  if (copies.length) faults.push(`${copies.length} file(s) of dist/ are, byte for byte, a file ${IGNORE_FILE} lists: ${few(copies)}`);
  if (faults.length) return { id, result: FAIL, text: `${faults.join('. ')}${inSiteCopy.length || asTracked.length ? `. Twins let through, by kind: ${letThrough}` : ''}` };
  if (noSum.length) return { id, result: UNKNOWN, text: `${[...new Set(noSum)].length} file(s) could not be read for their sha256, so whether dist/ holds a listed file is not known: ${few([...new Set(noSum)])}` };

  const listing = rules.filter((r) => !r.negated).map((r) => { const n = listed.filter((l) => l.rule === r.text).length; return `${r.text} ${n === 0 ? '(nothing lies there on this machine)' : `(${n} files)`}`; });
  const packWords = shippedPacks.length ? `; ${shippedPacks.length} sound pack(s) the index names lie in dist/ as the kit has them ship (kit/12-SOUND.md, 10), each with the index's sum: ${few(shippedPacks.map((p) => `dist/${p}`))}` : '';
  const ruledWords = inSiteCopy.length || asTracked.length ? `; let through by the lead's ruling GC-3 of Dec 14, 2026${inSiteCopy.length ? `: ${inSiteCopy.length} twin(s) inside a kept copy of a built site (${kept.join(', ')}), each at the file's own path within dist/: ${few(inSiteCopy, 3)}` : ''}${asTracked.length ? `: ${asTracked.length} twin(s) of a file of dist/ that is byte for byte a tracked file outside what ${IGNORE_FILE} lists: ${few(asTracked, 3)}` : ''}; twins let through, by kind: ${letThrough}` : '';
  return { id, result: PASS, text: `${IGNORE_FILE} lists ${listing.join(', ')}; of the ${built.length} files of dist/ none lies at a path it lists, and none is byte for byte one of the ${listed.length} files it lists on this machine${empty ? ` (${empty} empty file(s) of dist/ are a copy of nothing and are not held)` : ''}${packWords}${ruledWords}` };
}
