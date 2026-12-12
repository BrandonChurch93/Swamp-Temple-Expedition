# n4596: makes the scratch copy of tests/creatures/live-page.test.mjs as it stands at a787f0b03 (the mend's head), outside any tree.
# It adds PRINTS ONLY, and two things that are no prints and are named: the imports go to the worktree by their whole path (the copy
# stands outside it), and the build goes to a folder of the scratch's own (so the built site kept in the worktree is not emptied).
W="/home/user/workspace/ste-live-page-mend"
S="/home/user/workspace/n4596-scratch"
s=open(S+"/tracked-a787f0b03.mjs").read()
def rep(old,new,n=1):
    global s
    assert s.count(old)==n,(old[:70],s.count(old))
    s=s.replace(old,new)
def rep_last(old,new,of):
    global s
    assert s.count(old)==of,(old[:70],s.count(old))
    i=s.rfind(old); s=s[:i]+new+s[i+len(old):]
# A. imports (no print: named)
k=s.count("from '../../"); assert k==12,k
s=s.replace("from '../../","from '"+W+"/")
rep("from './hall.ts'","from '"+W+"/tests/creatures/hall.ts'")
rep("import { readFileSync } from 'node:fs';","import { appendFileSync, readdirSync, readFileSync } from 'node:fs';")
# B. the scratch's head: the prints
rep("const config = readConfig();","""// ---- SCRATCH (n4596): what this copy adds: prints. No limit, no expected value, no count and no wait is changed.
const SCRATCH = '"""+S+"""';
const RAW = `${SCRATCH}/raw-print.txt`;
const STARTED = Date.now();
const since = () => `${((Date.now() - STARTED) / 1000).toFixed(1)} s`;
/** The browser's memory, read from the machine and never from the page: every process whose name is the browser's (none stood
 * before the start), their count, their resident memory in all (shared pages counted in each) and the largest; and what the machine says is available. */
const browserMemory = () => {
  let n = 0, sum = 0, most = 0;
  for (const pid of readdirSync('/proc')) {
    if (!/^[0-9]+$/.test(pid)) continue;
    try {
      if (!/chrom|headless/i.test(readFileSync(`/proc/${pid}/comm`, 'utf8'))) continue;
      const m = /VmRSS:\\s+([0-9]+) kB/.exec(readFileSync(`/proc/${pid}/status`, 'utf8'));
      if (!m) continue;
      const mb = Number(m[1]) / 1024;
      n += 1; sum += mb; most = Math.max(most, mb);
    } catch { /* the process went between the two reads */ }
  }
  const free = Number(/MemAvailable:\\s+([0-9]+) kB/.exec(readFileSync('/proc/meminfo', 'utf8'))[1]) / 1024;
  return `browser ${n} proc, ${sum.toFixed(0)} MB in all, largest ${most.toFixed(0)} MB; machine available ${free.toFixed(0)} MB`;
};
let prints = 0;
let standsAt = 'the file began';
/** A print before a wait: its number, the seconds since the file began, what is waited for next, the browser's memory. */
const at = (step, loud = false) => {
  prints += 1; standsAt = step;
  const line = `${prints} | ${since()} | before: ${step} | ${browserMemory()}`;
  appendFileSync(RAW, `${line}\\n`);
  if (loud) console.log(line);
};
const keepRaw = (line) => appendFileSync(RAW, `      page | ${since()} | ${line}\\n`);
/** Every 15 s, beside the waits and touching none: where the file stands, and the memory. */
const beat = setInterval(() => appendFileSync(RAW, `   beat | ${since()} | stands at print ${prints}: ${standsAt} | ${browserMemory()}\\n`), 15000);
beat.unref();
// ---- end of the scratch's own head.

const config = readConfig();""")
# C. the build's folder: the scratch's own (no print: named)
rep("const dir = rootPath('out', 'work', 'test-creatures-live', 'dist');","const dir = `${SCRATCH}/dist`; // SCRATCH: the tracked file builds into rootPath('out', 'work', 'test-creatures-live', 'dist'); that built site is kept as it stands")
# D. beforeAll
rep("  execFileSync(process.execPath, [rootPath('node_modules', 'vite', 'bin', 'vite.js'), 'build',","  at('the build of the site (vite build), in one go', true);\n  execFileSync(process.execPath, [rootPath('node_modules', 'vite', 'bin', 'vite.js'), 'build',")
rep("  server = await serveDist({ dir });\n  launched = await launchBrowser();\n","  at('the server of the built site', true);\n  server = await serveDist({ dir });\n  at('the launch of the browser', true);\n  launched = await launchBrowser();\n  at('the end of the build hook (the browser is launched; nothing waited for)', true);\n")
rep("afterEach(async () => {\n","afterEach(async () => {\n  at('afterEach: the contexts are closed', true);\n")
rep("afterAll(async () => {\n","afterAll(async () => {\n  at('afterAll: the contexts, the browser and the server are closed', true);\n")
# E. openLive
rep("  const { context, page } = await openPage(launched.browser, size);\n","  at('openLive: openPage, a context and a page of their own', true);\n  const { context, page } = await openPage(launched.browser, size);\n")
rep("  page.on('pageerror', (e) => said.push(`pageerror: ${e.message}`));\n","  page.on('pageerror', (e) => said.push(`pageerror: ${e.message}`));\n  // SCRATCH: what the page says, kept raw.\n  page.on('console', (m) => keepRaw(`console.${m.type()}: ${m.text()}`));\n  page.on('pageerror', (e) => keepRaw(`pageerror: ${e.stack || e.message}`));\n  page.on('requestfailed', (r) => keepRaw(`requestfailed: ${r.url()} ${r.failure()?.errorText ?? ''}`));\n  page.on('crash', () => keepRaw('THE PAGE CRASHED'));\n  page.on('close', () => keepRaw('the page closed'));\n  at('openLive: addInitScript(framesHeld)', true);\n")
rep("  await page.goto(`${server.url}?${query.toString()}`, { waitUntil: 'load' });\n","  at(`openLive: goto ?${query.toString()} until its load`, true);\n  await page.goto(`${server.url}?${query.toString()}`, { waitUntil: 'load' });\n  at('openLive: waitForFunction, window.showcase.ready is there', true);\n")
rep("  await page.evaluate(async () => { await window.showcase.ready; });\n","  at('openLive: evaluate, await window.showcase.ready (the world ready)', true);\n  await page.evaluate(async () => { await window.showcase.ready; });\n  at('openLive: waitForFunction, framesWaiting() > 0', true);\n")
rep("  await page.evaluate(() => window.frame(0));\n  //","  at('openLive: evaluate window.frame(0), the page\\'s first frame', true);\n  await page.evaluate(() => window.frame(0));\n  //")
rep("  let stands = await lineStands();\n","  at('openLive: evaluate, does the line stand, after the first frame', true);\n  let stands = await lineStands();\n")
rep("    if (await page.evaluate(() => window.frame(0)) > 0) stood += 1;\n    stands = await lineStands();\n","    at(`line loop, ${stood} frames handed out, ${((Date.now() - readyAt) / 1000).toFixed(1)} s after ready: evaluate window.frame(0)`);\n    if (await page.evaluate(() => window.frame(0)) > 0) stood += 1;\n    at(`line loop, ${stood} frames handed out: evaluate, does the line stand`);\n    stands = await lineStands();\n")
rep("  const line = `at ${preset} the loading line","  at(`openLive: the line ${stands ? 'STANDS YET' : 'is gone'} after ${stood} frames; evaluate, the tick`, true);\n  const line = `at ${preset} the loading line")
rep("  console.log(line);\n","  console.log(line);\n  at(`openLive ends (nothing waited for): ${line}`, true);\n")
# F. the helpers of the case
rep("  const ran = await page.evaluate((ms) => window.frame(ms), (FRAME_TICKS * 1000) / config.clock.tickHz);\n","  at(`frame: evaluate window.frame(${(FRAME_TICKS * 1000) / config.clock.tickHz})`);\n  const ran = await page.evaluate((ms) => window.frame(ms), (FRAME_TICKS * 1000) / config.clock.tickHz);\n  at(`frame: ${ran} ran; evaluate, read the state`);\n")
rep("      if (want.includes(k) && !down.has(k)) { await page.keyboard.down(k); down.add(k); }\n      if (!want.includes(k) && down.has(k)) { await page.keyboard.up(k); down.delete(k); }\n","      if (want.includes(k) && !down.has(k)) { at(`keys: ${k} down`); await page.keyboard.down(k); down.add(k); }\n      if (!want.includes(k) && down.has(k)) { at(`keys: ${k} up`); await page.keyboard.up(k); down.delete(k); }\n")
rep("      const row = await drawnOf(page, part);\n","      at(`count: evaluate, what the list holds of ${part} (tick ${s.tick}, ${s.at})`);\n      const row = await drawnOf(page, part);\n")
# G. case 2 (the last of two places where they stand twice)
rep_last("    const { page, said } = await openLive(preset);\n    expect(await catchUpOn(page))","    at(`case 2: openLive(${preset})`, true);\n    const { page, said } = await openLive(preset);\n    at('case 2: evaluate, what the switch took (info().catchUp)', true);\n    expect(await catchUpOn(page))",2)
rep("    await page.keyboard.down('KeyE'); await page.mouse.move(middle[0], middle[1]); await page.keyboard.up('KeyE');\n    await page.keyboard.press('KeyR');\n    let s = await frame(page);\n","    at('case 2: KeyE down', true); await page.keyboard.down('KeyE'); at('case 2: the mouse to the middle', true); await page.mouse.move(middle[0], middle[1]); at('case 2: KeyE up', true); await page.keyboard.up('KeyE');\n    at('case 2: KeyR pressed', true);\n    await page.keyboard.press('KeyR');\n    at('case 2: the first frame of the fight', true);\n    let s = await frame(page);\n    at(`case 2: he stands in ${s.at} at tick ${s.tick}; the loop of the fight begins`, true);\n")
rep("          await page.mouse.move(x, middle[1]);\n","          at(`fight, frame ${frames}: the mouse to ${x.toFixed(1)}`);\n          await page.mouse.move(x, middle[1]);\n")
rep("      if (fight.includes(s.at)) await body.ask(s);\n    }\n    await keys([]);\n    const events = await told(page);\n","      if (fight.includes(s.at)) await body.ask(s);\n      if (frames % 25 === 0) at(`fight: ${frames} frames handed out, tick ${s.tick}, ${s.tick - from} since the start, in ${s.at}, the spider's action ${s.action}`, true);\n    }\n    at(`case 2: the loop ended after ${frames} frames in ${s.at}; the keys up`, true);\n    await keys([]);\n    at('case 2: evaluate, what the events tell', true);\n    const events = await told(page);\n    at('case 2: all waits done; the bars follow', true);\n")
open(S+"/live-page-case2.scratch.test.mjs","w").write(s)
