// npm run hostcheck: builds the site clean, measures it against `budgets.site` and `repo.hostedFileMaxMb`,
// and checks the headset feature of `host.xrCheck` at the live address.
//   npm run hostcheck                       the address is the one the "Live address:" line of kit/PROGRESS.md names
//   npm run hostcheck -- --address <url>    another address
//   npm run hostcheck -- --delivery         at delivery: anything but a measured "allowed" at the address fails
//   npm run hostcheck -- --no-build         measures dist/ as it stands (for a second look; the build is not clean)
//   npm run hostcheck -- --mode <name>      builds that mode (npm run build -- --mode <name>), as the working address is built
// The built site is also held against the Vercel ignore file, `.vercelignore` (kit/09-QA-GAUNTLET.md, Machine checks:
// "nothing the Vercel ignore file, `.vercelignore`, lists is in `dist/`"): the line `site.ignored`, one of the site's lines.
// The site is measured from dist/. The feature is read by a browser of the build from the world's own info()
// at the address; where that browser cannot reach the world there (a sign-in wall, no network), the line
// reads UNKNOWN and never passes by silence. It is also read at a local server, named as that.
// kit/05-ARCHITECTURE.md, Hosting and the live address; kit/07-QUALITY-BAR.md, Machine checks; addendum 001, Part A, rule 10.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { readConfig, readFlags, rootPath } from './lib/config.mjs';
import { makeRecord, sha256OfFile, writeJson, writeText } from './lib/record.mjs';
import { liveAddress } from './lib/status-core.mjs';
import { launchBrowser, openPage } from './lib/browser.mjs';
import { serveDist } from './lib/serve.mjs';
import { FAIL, IGNORE_FILE, PASS, buildCall, hostcheckEnd, hostcheckSettings, ignoreRules, ignoredLine, listedFiles, siteCopiesOf, siteLines, xrLine } from './lib/hostcheck-core.mjs';

const { flags } = readFlags();
const config = readConfig();
let settings;
let siteCopies;
try { settings = hostcheckSettings(config); siteCopies = siteCopiesOf(config); } catch (error) { console.error(`hostcheck: ${error.message}`); process.exit(1); }
const dist = rootPath('dist');
// The build it runs: as today with no argument, with the mode handed on where --mode names one.
let call;
try { call = buildCall(flags.mode); } catch (error) { console.error(`hostcheck: ${error.message}`); process.exit(1); }

// 1. The clean build.
let built = { ran: false, ok: true, mode: null, text: `not built: dist/ is measured as it stands (--no-build)${call.mode === null ? '' : '; the mode named builds nothing here'}` };
if (!flags['no-build']) {
  rmSync(dist, { recursive: true, force: true });
  try {
    execFileSync('npm', call.args, { cwd: rootPath(), stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8' });
    built = { ran: true, ok: true, mode: call.mode, text: `${call.text}, into an emptied dist/, ended with 0` };
  } catch (error) {
    built = { ran: true, ok: false, mode: call.mode, text: `${call.text} failed (${error.status}): ${String(error.stderr || error.stdout || error.message).trim().split('\n').slice(-3).join(' | ')}` };
  }
}
const lines = [{ id: 'build', result: built.ok && existsSync(`${dist}/index.html`) ? PASS : FAIL, text: built.ok && !existsSync(`${dist}/index.html`) ? 'dist/ holds no index.html: run it without --no-build' : built.text }];

// 2. The site, from dist/.
const files = [];
const walk = (dir, under) => {
  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    if (entry.isDirectory()) walk(`${dir}/${entry.name}`, `${under}${entry.name}/`);
    else files.push({ path: `${under}${entry.name}`, bytes: statSync(`${dir}/${entry.name}`).size });
  }
};
if (existsSync(dist)) walk(dist, '');
// The sound packs: the sound files under audio/ of the build. How many sounds a pack holds is read from an index beside them, where one names it.
const sounds = files.filter((f) => f.path.startsWith('audio/') && /\.(mp3|ogg|m4a|wav|opus|webm)$/.test(f.path));
const indexes = files.filter((f) => f.path.startsWith('audio/') && f.path.endsWith('.json')).map((f) => { try { return JSON.parse(readFileSync(`${dist}/${f.path}`, 'utf8')); } catch { return null; } }).filter(Boolean);
const countIn = (name) => {
  for (const index of indexes) {
    const packs = Array.isArray(index.packs) ? index.packs : index.packs && typeof index.packs === 'object' ? Object.entries(index.packs).map(([file, body]) => ({ file, ...body })) : [];
    const hit = packs.find((p) => typeof p.file === 'string' && name.endsWith(p.file.split('/').pop()));
    if (hit && (Array.isArray(hit.sounds) || (hit.sounds && typeof hit.sounds === 'object'))) return Array.isArray(hit.sounds) ? hit.sounds.length : Object.keys(hit.sounds).length;
  }
  return null;
};
const site = siteLines({ settings, files, read: (path) => readFileSync(`${dist}/${path}`, 'utf8'), packs: sounds.map((f) => ({ path: f.path, sounds: countIn(f.path) })) });

// 2b. The Vercel ignore file against dist/: no file of the built site lies at a path it lists, and none is, byte for
// byte, a file it lists on this machine. The listed files are found by a walk of the tree (not of .git/, and not of
// dist/ itself); only a listed file as large as a file of dist/ is ever read for its sum.
const ignoreText = existsSync(rootPath(IGNORE_FILE)) ? readFileSync(rootPath(IGNORE_FILE), 'utf8') : null;
const listed = ignoreText === null ? [] : listedFiles({
  rules: ignoreRules(ignoreText).rules,
  entries: (dir) => { try { return readdirSync(rootPath(dir), { withFileTypes: true }).map((e) => ({ name: e.name, folder: e.isDirectory(), file: e.isFile() })); } catch { return []; } },
  bytes: (path) => { try { return statSync(rootPath(path)).size; } catch { return null; } },
});
const sumAt = (file) => { try { return sha256OfFile(file); } catch { return null; } };
// The files the store tracks, as they lie on this machine: a file of dist/ that is one of them, outside what the
// ignore file lists, is a file of the public tree. Where git gives no answer, none is tracked and no twin is let through.
const trackedFiles = () => {
  const got = spawnSync('git', ['ls-files', '-z'], { cwd: rootPath(), encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  if (got.status !== 0) return [];
  return got.stdout.split('\0').filter(Boolean).map((path) => { try { const stat = statSync(rootPath(path)); return stat.isFile() ? { path, bytes: stat.size } : null; } catch { return null; } }).filter(Boolean);
};
const soundRepo = config.elevenlabs?.sourceRepo ?? {};
let packIndex = [];
try { const index = JSON.parse(readFileSync(rootPath(soundRepo.packIndex ?? 'audio/packs.json'), 'utf8')); if (Array.isArray(index.packs)) packIndex = index.packs.filter((p) => p && typeof p.file === 'string' && typeof p.sha256 === 'string').map((p) => ({ file: p.file, sha256: p.sha256 })); } catch { /* no index: no pack is named, so none is taken for one */ }
site.push(ignoredLine({
  text: ignoreText, built: files, listed,
  sumOfBuilt: (path) => sumAt(`${dist}/${path}`), sumOfListed: (path) => sumAt(rootPath(path)),
  must: typeof soundRepo.path === 'string' ? [soundRepo.path] : [],
  packs: typeof soundRepo.path === 'string' ? { index: packIndex, builtDir: 'audio', sourceDir: `${soundRepo.path}/${soundRepo.folders?.packs ?? 'packs'}` } : null,
  siteCopies, tracked: trackedFiles(), sumOfTracked: (path) => sumAt(rootPath(path)),
}));
lines.push(...site);

// 3. The headset feature: at a local server, and at the live address.
const worldAt = async (browser, address, waitSeconds) => {
  const { context, page } = await openPage(browser);
  try {
    let answer;
    try { answer = await page.goto(address, { waitUntil: 'load', timeout: waitSeconds * 1000 }); } catch (error) { return { address, why: `the address did not open: ${error.message.split('\n')[0]}` }; }
    const until = process.hrtime.bigint() + BigInt(waitSeconds) * 1000000000n;
    // The world may be the page itself or sit inside a frame of it: every frame is asked.
    for (;;) {
      for (const frame of page.frames()) {
        const host = await frame.evaluate(async () => { const s = window.showcase; if (!s || !s.ready) return null; await s.ready; return s.info().host ?? null; }).catch(() => null);
        if (host) return { address, host };
      }
      if (process.hrtime.bigint() > until) break;
      await page.waitForTimeout(500);
    }
    const title = await page.title().catch(() => '');
    return { address, why: `no world answered there within ${waitSeconds} s: HTTP ${answer ? answer.status() : 'no answer'}, the page ended at ${page.url().split('?')[0]}${title ? `, titled "${title}"` : ''}` };
  } finally { await context.close().catch(() => undefined); }
};
const named = typeof flags.address === 'string' ? flags.address : liveAddress(readFileSync(rootPath('kit', 'PROGRESS.md'), 'utf8')).address;
let local = { why: 'dist/ could not be served' };
let live = named ? { address: named, why: 'no browser of the build could be started' } : { why: 'the "Live address:" line of kit/PROGRESS.md names no address; give one with --address <url>' };
if (existsSync(`${dist}/index.html`)) {
  let launched = null; let server = null;
  try {
    launched = await launchBrowser();
    server = await serveDist();
    local = await worldAt(launched.browser, `${server.url}?mode=capture`, settings.addressWaitSeconds);
    if (named) live = await worldAt(launched.browser, named, settings.addressWaitSeconds);
  } catch (error) {
    local = { ...local, why: error.message.split('\n')[0] };
  } finally {
    if (server) await server.close();
    if (launched) await launched.browser.close().catch(() => undefined);
  }
}
const localLine = { ...xrLine({ settings, at: 'a local server of this machine, the site as its own page; this is not the live address', seen: local }), id: 'xr.local' };
const liveLine = { ...xrLine({ settings, at: typeof flags.address === 'string' ? 'the address given' : 'the live address', seen: live }), id: 'xr.live' };
lines.push(localLine, liveLine);

const end = hostcheckEnd({ site: [lines[0], ...site], live: liveLine, delivery: Boolean(flags.delivery) });
const text = [...lines.map((l) => `${l.result.padEnd(7)} ${l.id}: ${l.text}`), `hostcheck: ${end.text}`];
for (const line of text) console.log(line);
writeText(rootPath('out', 'work', 'hostcheck', 'lines.txt'), `${text.join('\n')}\n`);
writeJson(rootPath('out', 'work', 'hostcheck', 'record.json'), makeRecord('hostcheck', {
  green: end.green, delivery: Boolean(flags.delivery), built, lines, files, limits: settings, address: named ?? null, local, live,
}));
process.exit(end.green ? 0 : 1);
