// npm run judged: writes the judged list from `views` of the config (kit/08-BUILD-ORDER.md, Phase 2, step 8;
// kit/07-QUALITY-BAR.md, Judged views) to the file `tools.judged.file` names, as the text that goes under
// the heading "Judged list" of kit/PROGRESS.md, and beside it as data.
//   npm run judged             writes the list
//   npm run judged -- --check  writes nothing: exits 1 unless kit/PROGRESS.md holds the list as views gives it
// The size of a still that sits beside a picture is read from the first bytes of that picture's file. No
// picture is opened or drawn. The tool writes no file under kit/: the lead puts the text there.
import { closeSync, existsSync, openSync, readFileSync, readSync } from 'node:fs';
import { readConfig, readFlags, rootPath } from './lib/config.mjs';
import { writeJson, writeText } from './lib/record.mjs';
import { pngSize } from './lib/png.mjs';
import { judgedCheck, judgedList, judgedSettings, judgedText } from './lib/judged-core.mjs';

/** The size of an approved picture, from the head of its file. */
export function sizeOfKey(config) {
  return (id) => {
    const file = config.keys?.[id]?.file;
    if (!file || !existsSync(rootPath(file))) return null;
    const head = Buffer.alloc(33); const fd = openSync(rootPath(file), 'r');
    try { readSync(fd, head, 0, 33, 0); } finally { closeSync(fd); }
    const size = pngSize(head);
    return size ? { width: size.width, height: size.height } : null;
  };
}

if (process.argv[1] && process.argv[1].endsWith('judged.mjs')) {
  const { flags } = readFlags();
  const config = readConfig();
  let settings; let list;
  try { settings = judgedSettings(config); list = judgedList(config, sizeOfKey(config)); } catch (error) { console.error(`judged: ${error.message}`); process.exit(1); }
  if (flags.check) {
    const check = judgedCheck(config, list, readFileSync(rootPath(settings.progress), 'utf8'));
    console.log(`judged: ${check.ok ? 'pass' : 'FAIL'}: ${check.text}`);
    process.exit(check.ok ? 0 : 1);
  }
  if (list.faults.length) { for (const fault of list.faults) console.error(`judged: ${fault}`); process.exit(1); }
  const text = judgedText(config, list);
  writeText(rootPath(settings.file), text);
  writeJson(rootPath(settings.file.replace(/\.md$/, '.json')), list);
  process.stdout.write(text);
  console.log(`judged: written to ${settings.file}: ${list.stills.length} stills, ${list.clips.length} clips, ${list.films.length} view of the whole piece. It goes under "## ${settings.heading}" of ${settings.progress}.`);
}
