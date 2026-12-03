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
import { readFileSync } from 'node:fs';
import { ROOT, readConfig, readFlags, rootPath, mountainTime } from './lib/config.mjs';
import { readCommit } from './lib/record.mjs';
import { runStatus } from './lib/status-run.mjs';

const { flags } = readFlags();
const result = runStatus({
  flags, config: readConfig(), root: ROOT, code: readCommit(), time: mountainTime(),
  read: (path) => { try { return readFileSync(rootPath(path), 'utf8'); } catch { return null; } },
});
for (const line of result.printed) console.log(line);
if (flags.json) console.log(JSON.stringify(result.record, null, 2));
