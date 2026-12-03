// npm run status: gathers the newest screenshots (work.statusScreenshots), the newest finished
// preview video, the live address and the status lines into out/status/.
// kit/05-ARCHITECTURE.md, The helper commands and Status pictures; kit/shared/status.md.
// It never waits for a render: it draws nothing, it takes the stills `npm run still` has drawn
// (out/work/stills/) and the preview videos that are finished, and it passes over a file still being written.
// A screenshot is reduced so its longest edge is at most work.statusScreenshots.longestEdgePx. It is
// never enlarged and nothing is drawn on it. Each is checked by code after it is written.
//
//   npm run status                         gathers and prints the status lines
//   npm run status -- --landed "<words>"   sets the "What landed" line (else the newest line of the Session log)
//   npm run status -- --from <dir>[,<dir>] other folders of stills than out/work/stills, from the repo's root
//   npm run status -- --json               also prints the record
//   npm run status -- --check <file>       checks a status text before it is sent, and gathers nothing:
//                                          it names each line that breaks a rule of addendum 006, Part A,
//                                          and exits 1 if one does (tools.status; kit/shared/status.md)
import { readFileSync } from 'node:fs';
import { ROOT, readConfig, readFlags, rootPath, mountainTime } from './lib/config.mjs';
import { readCommit } from './lib/record.mjs';
import { runStatus } from './lib/status-run.mjs';
import { checkReport, checkStatus } from './lib/status-check.mjs';
import { checkInputs, checkStatusFile } from './lib/status-check-run.mjs';

const { flags } = readFlags();
const config = readConfig();
if (flags.check !== undefined) {
  if (typeof flags.check !== 'string') { console.error('status: --check wants the file that holds the status text, from the repo\'s root'); process.exit(1); }
  let checked;
  try { checked = checkStatusFile({ file: flags.check, config, root: ROOT }); } catch (error) { console.error(`status check: ${error.message}`); process.exit(1); }
  for (const line of checkReport(checked, flags.check)) console.log(line);
  process.exit(checked.ok ? 0 : 1);
}
const result = runStatus({
  flags, config, root: ROOT, code: readCommit(), time: mountainTime(),
  read: (path) => { try { return readFileSync(rootPath(path), 'utf8'); } catch { return null; } },
});
for (const line of result.printed) console.log(line);
// The lines gathered are a draft: the same check a status text gets before it is sent says what is left to reword.
const draft = checkStatus({ text: result.lines.join('\n'), ...checkInputs({ config, root: ROOT }) });
if (!draft.ok) for (const line of checkReport(draft, 'the lines above, as a draft')) console.log(line);
if (flags.json) console.log(JSON.stringify(result.record, null, 2));
