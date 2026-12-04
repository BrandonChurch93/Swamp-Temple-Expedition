// npm run look -- --part <id>: draws one low-tier look of one part for the agent tuning it.
// kit/05-ARCHITECTURE.md, The helper commands. The still goes to out/work/looks/, its row to the look
// log out/work/looks.csv. A look is never a judged view. Past work.tuningLooksPerPartPerRound looks
// of one part in one round it draws nothing and says so: the part goes to that round's review as it stands.
// A look draws the built site as it lies in dist/: it prints when that site was built, and where a file
// the build reads is newer than the site it draws nothing, counts nothing and asks for `npm run build` first.
//
//   npm run look -- --part <id>                      the part's unit from parts/PARTS.json, the view <unit>.test,
//                                                    the round from the Units table of kit/PROGRESS.md
//   --unit <unit>        the part's unit, when parts/PARTS.json does not name the part yet
//   --view <view>        another view of the config than <unit>.test
//   --round <n>          another round than the one the unit is in
//   --diagnostic <name>  a diagnostic view of the engine: flat colour, checked by code, never opened
//   --size <W>x<H>       another size than formats.preview; never larger than it
//   --json               also prints the record
import { readFileSync } from 'node:fs';
import { ROOT, readConfig, readFlags, rootPath } from './lib/config.mjs';
import { loadCapture } from './lib/capture-load.mjs';
import { runLook } from './lib/look-run.mjs';

const { flags } = readFlags();
const capture = await loadCapture();
const result = await runLook({
  flags, config: readConfig(), root: ROOT, capture,
  read: (path) => { try { return readFileSync(rootPath(path), 'utf8'); } catch { return null; } },
});
for (const line of result.lines) (result.code === 0 ? console.log : console.error)(line);
if (flags.json && result.record) console.log(JSON.stringify(result.record, null, 2));
process.exit(result.code);
