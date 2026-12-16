// npm run lockcheck -- --folder <path>: refuses a folder that is to be published where any file of it names
// the browser's interface for holding the mouse ("pointerlock" in any case of letters: requestPointerLock,
// pointerLockElement, exitPointerLock, pointerlockchange, pointerlockerror), and names the files. The hosting's
// own check of a publish refuses a script that names it; the build for the working address holds none
// (npm run build -- --mode working; vite.config.ts, WORKING_MODE). It also says the folder's files, bytes,
// largest file and first load against `budgets.site` and `repo.hostedFileMaxMb`, by hostcheck's own lines.
// It refuses too a folder whose page's script names no commit (commit: null, as a build made from a git archive
// with no .git says), or says dirty: true or null, or, with --commit <sha> (a whole name or its first 7 letters
// or more), names another commit: npm run lockcheck -- --folder <path> --commit <sha>.
// A packed file's inside is not read, so a folder that holds one is refused. One packed file is read inside:
// the take the working page plays, takes/whole.take.json.gz, and only that path. It is unpacked whole (one gzip
// member, its sum and length right, no byte behind it, unpacking to no more than the MB that this tree's
// config/showcase.json holds in tools.lockcheck.replayUnpackedMaxMb), held to the take file the walk writes
// (the name of its format is read from src/walk/play.ts of this tree), and its unpacked bytes are searched for
// the names too; its line, lock.replay, says what was counted (the lead's order GC-REPLAY-1 of Dec 16, 2026).
// It builds nothing, opens no page and no address, and writes nothing: it reads the folder as it lies, every
// file whole. It ends with 0 where the folder is passed, with 1 where it is refused or cannot be read.
// The deputy's notes n3820 of Dec 10, 2026, 6:38 PM MT (the lead's order lead-1836, point 5) and n3822, 6:45 PM MT.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { readConfig, readFlags, rootPath } from './lib/config.mjs';
import { hostcheckSettings } from './lib/hostcheck-core.mjs';
import { ASKED_COMMIT, REPLAY, folderLines, lockNames, lockcheckEnd, replayLimit } from './lib/lockcheck-core.mjs';

const { flags } = readFlags();
const stop = (why) => { console.error(`lockcheck: ${why}`); process.exit(1); };
if (typeof flags.folder !== 'string' || !flags.folder) stop('no folder is named: npm run lockcheck -- --folder <path>');
const folder = resolve(flags.folder);
if (!existsSync(folder) || !statSync(folder).isDirectory()) stop(`${folder} is no folder`);
let commit;
if (flags.commit !== undefined) {
  commit = typeof flags.commit === 'string' ? flags.commit.toLowerCase() : '';
  if (!ASKED_COMMIT.test(commit)) stop('--commit takes the name of a commit, whole or its first 7 letters or more: --commit <sha>');
}
let settings; let limit;
try { const config = readConfig(); settings = hostcheckSettings(config); limit = replayLimit(config); } catch (error) { stop(error.message); }

const files = [];
const walk = (dir, under) => {
  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    if (entry.isDirectory()) walk(`${dir}/${entry.name}`, `${under}${entry.name}/`);
    else files.push({ path: `${under}${entry.name}`, bytes: statSync(`${dir}/${entry.name}`).size });
  }
};
walk(folder, '');
/** The name the walk gives its take file, from the walk's own text (TypeScript, so read and not imported); null where it names none. */
const takeFormat = () => {
  try { return /^export const TAKE_FORMAT = '([^']+)';$/m.exec(readFileSync(rootPath('src', 'walk', 'play.ts'), 'utf8'))?.[1] ?? null; } catch { return null; }
};
// Every file is read whole, a byte to a letter, so that a name is found in a file of any kind. The one packed
// take is handed over in its bytes as well, to be unpacked and read inside.
const lines = folderLines({
  settings, files, commit,
  namesOf: (path) => lockNames(readFileSync(`${folder}/${path}`, 'latin1')),
  read: (path) => readFileSync(`${folder}/${path}`, 'utf8'),
  replay: () => ({ bytes: readFileSync(`${folder}/${REPLAY}`), format: takeFormat(), limit }),
});
const end = lockcheckEnd(lines);
console.log(`lockcheck: the folder ${folder}`);
for (const line of lines) console.log(`${line.result.padEnd(7)} ${line.id}: ${line.text}`);
console.log(`lockcheck: ${end.text}`);
process.exit(end.ok ? 0 : 1);
