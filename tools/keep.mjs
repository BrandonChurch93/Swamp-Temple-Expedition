// npm run keep: copies a chosen output to a tracked folder, with its record beside it
// (kit/05-ARCHITECTURE.md, The helper commands: "Copies chosen outputs to tracked folders, each with its record").
//   npm run keep -- --file out/work/stills/view-landing.test.png --to out/keep/phase-2 [--name <file name>] [--replace]
// The folders it copies into are tools.keep.folders. It refuses a place git ignores, a file over repo.maxFileMb,
// and a file that is already there with other bytes (unless --replace). It commits nothing: the copy and its
// record are staged and committed by whoever keeps them.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname } from 'node:path';
import { readConfig, readFlags, rootPath, ROOT } from './lib/config.mjs';
import { makeRecord, sha256OfFile, writeJson } from './lib/record.mjs';
import { keepPlan, keptNameFault, recordsBeside, stillViewOf } from './lib/judge-core.mjs';

/** Whether git ignores a path of the repo. */
function gitIgnores(path) {
  try { execFileSync('git', ['check-ignore', '-q', path], { cwd: ROOT, stdio: 'ignore' }); return true; } catch { return false; }
}

/** The line in which an output says who made it, where it is a JSON file that carries one; else null. */
export function whoMade(file) {
  if (typeof file !== 'string' || !file.endsWith('.json') || !existsSync(rootPath(file))) return null;
  try { const read = JSON.parse(readFileSync(rootPath(file), 'utf8')); return read && read.madeBy && typeof read.madeBy.line === 'string' ? read.madeBy.line : null; } catch { return null; }
}

/** `ignores` is for tests: whether git ignores a path. */
export function runKeep(config, { file, to, name, replace = false }, { ignores = gitIgnores } = {}) {
  if (typeof file !== 'string' || !existsSync(rootPath(file)) || !statSync(rootPath(file)).isFile()) throw new Error(`--file ${file ?? ''}: no such file`);
  const bytes = statSync(rootPath(file)).size;
  const plan = keepPlan(config, { file, to, name, bytes });
  if (ignores(plan.to)) throw new Error(`${plan.to} is a place git ignores: nothing is kept there`);
  const sha256 = sha256OfFile(rootPath(file));
  if (existsSync(rootPath(plan.to)) && sha256OfFile(rootPath(plan.to)) !== sha256 && !replace) throw new Error(`${plan.to} is there already with other bytes: give --replace to put this one in its place, or another --name`);
  // The record the output was made with, where one lies beside it: "<file>.json", "<file without its ending>.json"
  // (as `npm run still` writes it), or "record.json" in its folder.
  const beside = recordsBeside(file).find((f) => existsSync(rootPath(f)));
  let madeWith = null;
  if (beside) { try { madeWith = { file: beside, record: JSON.parse(readFileSync(rootPath(beside), 'utf8')) }; } catch { madeWith = { file: beside, record: null }; } }
  // A working still is kept as what it is (the lead's ruling of Dec 3, 2026, 7:19 PM MT): the kept record carries
  // the view's tick, the tick asked for and `ofState` as the still's record has them, and the kept name keeps the
  // tick. The still's record is the one beside the output, or the output itself where that is the record.
  let own = madeWith?.record ?? null;
  if (!own && file.endsWith('.json')) { try { own = JSON.parse(readFileSync(rootPath(file), 'utf8')); } catch { own = null; } }
  const view = stillViewOf(own);
  const fault = keptNameFault(view, plan.to.split('/').pop());
  if (fault) throw new Error(`${fault}. Nothing was kept.`);
  mkdirSync(dirname(rootPath(plan.to)), { recursive: true });
  copyFileSync(rootPath(file), rootPath(plan.to));
  writeJson(rootPath(plan.record), makeRecord('keep', { kept: plan.to, from: file, sha256, bytes, ...(view ? { view: { id: view.id, tick: view.tick, tickAsked: view.tickAsked, ofState: view.ofState }, ...(view.working ? { working: `a working still: the view ${view.id} at tick ${view.tick}, the tick asked for, NOT the state the view names; never the judged one` } : {}) } : {}), madeWith: madeWith ?? 'no record lay beside the output: what made it is not known to this record' }));
  return { ...plan, sha256, bytes, madeWith, view };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    const { flags } = readFlags();
    if (typeof flags.file !== 'string' || typeof flags.to !== 'string') throw new Error('Give --file <output> --to <folder>. Example: npm run keep -- --file out/work/stills/view-landing.test.png --to out/keep/phase-2');
    // A music map says who made it, and that line is shown before the map is copied (the lead's note 6, Dec 3, 2026).
    const made = whoMade(flags.file);
    if (made) console.log(`keep: ${made}`);
    const got = runKeep(readConfig(), { file: flags.file, to: flags.to, name: typeof flags.name === 'string' ? flags.name : undefined, replace: flags.replace === true });
    console.log(`keep: ${flags.file} -> ${got.to} (${got.bytes} bytes, sha256 ${got.sha256.slice(0, 12)})`);
    console.log(`keep: its record -> ${got.record}${got.madeWith ? `, with the record it was made with (${got.madeWith.file})` : '; no record lay beside the output'}`);
    if (got.view && got.view.working) console.log(`keep: a working still, kept as what it is: the view ${got.view.id} at tick ${got.view.tick}, NOT the state the view names. No reader that judges takes it.`);
    console.log('keep: nothing is committed: stage the two files and commit them.');
  } catch (error) { console.error(`keep: ${error.message}`); process.exit(1); }
}
