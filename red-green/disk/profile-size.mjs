// What a browser of tools/lib/browser.mjs leaves under the temp folder while one built site is open: sizes only.
import { execSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const lib = (name) => import(pathToFileURL(resolve(process.cwd(), 'tools', 'lib', name)).href);
const { launchBrowser, openPage } = await lib('browser.mjs');
const { serveDist } = await lib('serve.mjs');
const du = () => execSync("du -sk /tmp/playwright* /tmp/.org.chromium* /tmp/.com.google* 2>/dev/null | awk '{s+=$1} END {print s+0}'").toString().trim();
const before = du();
const server = await serveDist({ dir: resolve(process.argv[2]) });
const { browser } = await launchBrowser();
const { context, page } = await openPage(browser, { width: 1280, height: 835 });
await page.goto(server.url, { waitUntil: 'load' });
const seen = [];
for (let n = 0; n < 6; n += 1) { await new Promise((r) => setTimeout(r, 10000)); seen.push(du()); }
console.log(JSON.stringify({ beforeKB: before, whileOpenKB: seen }));
await context.close(); await browser.close(); await server.close();
console.log(JSON.stringify({ afterKB: du() }));
