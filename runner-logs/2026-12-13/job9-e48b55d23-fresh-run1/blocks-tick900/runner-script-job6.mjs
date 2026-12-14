// Runner's job 6 (n4828, the lead's U4). Lives outside the project and changes no file of it.
// Opens the built site of <root> (dist/, through the project's own tools/lib/capture.mjs) with one part asked
// (the page's `part` word, no `look`: the view is drawn whole from its own camera), sets the diagnostic view `ids`,
// draws the judged view at its own state or at the ticks asked, and prints what the page's record says of the part:
// inList, and ownPixels of ofPixels (src/core/standins.ts, ownPixels: the pixels where the part is the nearest thing).
// No picture is written and none is opened.
//   node job6.mjs <root> <outDir> <part> <view> <state|tick> [<tick> ...]
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [root, outDir, part, view, ...asked] = process.argv.slice(2);
if (!root || !outDir || !part || !view || asked.length === 0) { console.error('usage: node job6.mjs <root> <outDir> <part> <view> <state|tick> ...'); process.exit(2); }
process.chdir(root);
mkdirSync(outDir, { recursive: true });
const cap = await import(pathToFileURL(resolve(root, 'tools/lib/capture.mjs')).href);
const head = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root }).toString().trim();
const W = 2720, H = 1530, tier = 'rough';
const session = await cap.openShowcase({ mode: 'capture', width: W, height: H, tier, query: { scene: 'world', part } });
let code = 0;
try {
  const built = session.info?.hashes?.commit ?? null;
  console.log(JSON.stringify({ head, built, sameCommit: built === head, url: session.url.replace(/^https?:\/\/[^/?]+/, ''), loadSeconds: +session.loadSeconds.toFixed(1), browser: session.browser }));
  if (built !== head) throw new Error(`dist/ was built from ${built}, the head is ${head}: nothing drawn.`);
  for (const word of asked) {
    const tick = word === 'state' ? null : Number(word);
    if (tick !== null && !(Number.isInteger(tick) && tick >= 0)) throw new Error(`no tick: ${word}`);
    const d = await cap.drawStill(session, { view, tier, width: W, height: H, diagnostic: 'ids', ...(tick === null ? {} : { tick }) });
    const r = d.record ?? {};
    console.log(JSON.stringify({ asked: word, view: r.view ?? null, diagnostic: r.diagnostic ?? null, part: r.part ?? null, width: d.width, height: d.height, seconds: +d.seconds.toFixed(1), idsPictureSha256: d.sha256 }));
    writeFileSync(resolve(outDir, `record-${word}.json`), JSON.stringify(r, null, 1) + '\n');
  }
} catch (e) {
  console.error(`job6: ${e instanceof Error ? e.message : e}`);
  code = 1;
} finally {
  await session.close();
}
process.exit(code);
