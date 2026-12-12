// Opens out/work/glow/check.html in the tools' own headless browser and prints what the page found. Writes no picture.
import { launchBrowser, openPage } from '../../../tools/lib/browser.mjs';
const launched = await launchBrowser();
try {
  const { page } = await openPage(launched.browser, { width: 300, height: 300 });
  const said = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') said.push(`${m.type()}: ${m.text().slice(0, 1500)}`); });
  page.on('pageerror', (e) => said.push(`pageerror: ${String(e).slice(0, 1500)}`));
  await page.goto('http://127.0.0.1:5199/out/work/glow/check.html');
  await page.waitForFunction(() => window.RESULT !== undefined, null, { timeout: 120000 });
  console.log(JSON.stringify(await page.evaluate(() => window.RESULT), null, 1));
  console.log('CONSOLE:', JSON.stringify(said));
} finally { await launched.browser.close(); }
