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
