// npm run walk -- --inputs <file>: plays a list of inputs through the world with no drawing and reports the
// state it ended in and how long the take ran, into out/work/walk/ (kit/05-ARCHITECTURE.md, The helper commands).
// Beside the report it writes the take (its preset, seed and inputs, as loadTake of the page takes them, src/capture/interface.ts) and
// the tick at which the walker first enters each area: <list>.take.json.
//   --inputs <file>   the list to play (src/walk/inputs.ts has the format)
//   --test-list       writes the list of the walk's own test world into out/work/walk/ and plays it there
//   --test-world      plays the list on the test world, whatever the other folders hand in
//   --set-backs       makes one list for each cause of danger.causes, from the table and the rooms the folders hand
//                     in (./setbacklists.ts), writes them into out/work/walk/lists/ and plays each: its report holds
//                     the list's name, the sha256 of its inputs, the state and the tick it ended in, where it should
//                     end, and PASS or FAIL
// The walk is TypeScript, so it is loaded through Vite's own runner; nothing is drawn and no page is opened.
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';
import { readFlags } from '../../tools/lib/config.mjs';
import { makeRecord, writeJson } from '../../tools/lib/record.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const { flags } = readFlags();
const { module } = await runnerImport(resolve(root, 'src/walk/play-node.ts'), { root, configFile: false });
const folder = resolve(root, ...module.REPORT_FOLDER);

if (flags['set-backs']) {
  try {
    let failed = 0;
    for (const of of module.setBackListsOf(root)) {
      const list = relative(root, writeJson(resolve(folder, 'lists', `${of.name}.json`), of.list));
      const run = module.runWalk(root, list, false, of);
      const out = writeJson(resolve(folder, run.name), { record: makeRecord('walk', { inputs: list }), ...run.report, setBackList: run.setBackList });
      writeJson(resolve(folder, run.takeName), { record: makeRecord('walk', { inputs: list }), ...run.take });
      for (const line of run.lines) console.log(line);
      console.log(`walk: list in ${list}; report in ${relative(root, out)}.`);
      if (run.setBackList.verdict !== 'PASS' || run.report.cueTimes.faults.length > 0) failed += 1;
    }
    console.log(failed === 0 ? 'walk: every set-back list ended where it should.' : `walk: ${failed} set-back lists did not end where they should.`);
    process.exit(failed === 0 ? 0 : 1);
  } catch (fault) {
    console.error(`walk: ${fault instanceof Error ? fault.message : fault}`);
    process.exit(1);
  }
}

let file = typeof flags.inputs === 'string' ? flags.inputs : null;
if (flags['test-list']) {
  file = relative(root, writeJson(resolve(folder, 'lists', 'test-world.json'), module.testListOf(root)));
  console.log(`walk: wrote ${file}.`);
}
if (file === null) {
  console.error('walk: no list. Run: npm run walk -- --inputs <file>   or: npm run walk -- --test-list   or: npm run walk -- --set-backs');
  process.exit(1);
}
try {
  const run = module.runWalk(root, file, Boolean(flags['test-list'] || flags['test-world']));
  const out = writeJson(resolve(folder, run.name), { record: makeRecord('walk', { inputs: file }), ...run.report });
  for (const line of run.lines) console.log(line);
  const take = writeJson(resolve(folder, run.takeName), { record: makeRecord('walk', { inputs: file }), ...run.take });
  console.log(`walk: report in ${relative(root, out)}; take and areas in ${relative(root, take)}.`);
  // A cue that came against a time the table gives it (./cuetimes.ts) is a take that does not hold.
  if (run.report.cueTimes.faults.length > 0) process.exit(1);
} catch (fault) {
  console.error(`walk: ${fault instanceof Error ? fault.message : fault}`);
  process.exit(1);
}
