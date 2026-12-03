// npm run probe: serves the page in probe mode and gives its address (kit/05-ARCHITECTURE.md, The helper commands).
// The page measures frame rate on the visitor's own graphics card or headset and ends in copyable text.
//   npm run probe                 serves dist/ on this machine and prints the address to open; Ctrl-C ends it
//   npm run probe -- --run        opens that address in the build's own browser and prints the page's text. A cloud
//                                 run is drawn by software and is labelled so; its text goes to out/work/probe/probe.txt
//   --tier rough|preview|film
// It needs a build: npm run build. Nothing is published at any address: the server is local (127.0.0.1).
import { join } from 'node:path';
import { readConfig, readFlags, rootPath } from './lib/config.mjs';
import { makeRecord, writeJson, writeText } from './lib/record.mjs';
import { serveDist } from './lib/serve.mjs';
import { openShowcase } from './lib/capture.mjs';
import { probeAddress, probeLabel } from './lib/judge-core.mjs';

try {
  const config = readConfig();
  const { flags } = readFlags();
  const tier = typeof flags.tier === 'string' ? flags.tier : undefined;
  if (tier && (!config.tiers[tier] || typeof config.tiers[tier] !== 'object')) throw new Error(`--tier ${tier} is not a tier of tiers in config/showcase.json`);
  if (flags.run === true) {
    const session = await openShowcase({ mode: 'probe', tier });
    try {
      const text = await session.page.evaluate(() => { const el = document.getElementById('probe'); return el ? el.textContent : null; });
      if (!text) throw new Error('the page gave no probe text (no element "probe", or it is empty)');
      const label = probeLabel(text, { cloudRun: true });
      console.log(text);
      console.log(`probe: ${label.label}`);
      const folder = config.tools?.probe?.folder;
      if (typeof folder !== 'string' || !folder.startsWith('out/work/')) throw new Error('config/showcase.json does not hold tools.probe.folder, a folder under out/work/');
      writeText(rootPath(join(folder, 'probe.txt')), `${text}\n${label.label}\n`);
      writeJson(rootPath(join(folder, 'record.json')), makeRecord('probe', { address: session.url, tier: tier ?? null, software: label.software, label: label.label, text: text.split('\n'), browser: session.browser }));
      console.log(`probe: the text -> ${folder}/probe.txt`);
    } finally { await session.close(); }
  } else {
    const server = await serveDist();
    console.log(`probe: open this address on the machine or in the headset to be measured: ${probeAddress(server.url, { tier })}`);
    console.log('probe: the page ends in text to copy. It is served from this machine only (127.0.0.1); Ctrl-C ends it.');
    process.on('SIGINT', async () => { await server.close(); process.exit(0); });
  }
} catch (error) { console.error(`probe: ${error.message}`); process.exit(1); }
