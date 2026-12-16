// npm run perform -- [--take <name>] [--seed <n>]: the performer plays a take through the world with no drawing
// and writes it (kit/03-METHOD.md, The performer): the list of the inputs of every tick (walk-inputs/1) and the
// take (walk-take/1), into the folder performer.build.takesFolder names, which git ignores.
//   --take <name>   the take to write: the names are performer.build.landingTake, performer.build.wholeTake and
//                   performer.build.stoneTake (the short take of the stone on the boardwalk, from its own preset:
//                   ./stone.ts); the landing take where none is named
//   --seed <n>      another seed than the config's
// `npm run walk -- --inputs <list>` plays the list again and reports its length; `npm run seq -- --blockout --walk <take>` draws the take.
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';
import { readFlags } from '../../tools/lib/config.mjs';
import { makeRecord, writeJson, writeText } from '../../tools/lib/record.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const { flags } = readFlags();
const { module } = await runnerImport(resolve(root, 'src/perform/perform-node.ts'), { root, configFile: false });
try {
  const known = module.names(root);
  const name = typeof flags.take === 'string' ? flags.take : known.first;
  const seed = flags.seed === undefined ? undefined : Number(flags.seed);
  if (seed !== undefined && !Number.isInteger(seed)) throw new Error(`--seed ${String(flags.seed)} is no whole number.`);
  const run = module.runPerform(root, name, seed);
  const given = { take: name, ...(seed === undefined ? {} : { seed }) };
  // The list and the take carry no time and no machine, so that the same seed writes the same bytes; the record of
  // the run lies beside them. They are written on one line: a whole take has the inputs of every tick.
  const list = writeText(resolve(root, run.listFile), JSON.stringify(run.list));
  const take = writeText(resolve(root, run.takeFile), JSON.stringify(run.take));
  writeJson(resolve(root, run.takeFile.replace(/\.json$/, '.record.json')), { record: makeRecord('perform', given), list: run.listFile, take: run.takeFile, length: run.report.take, endedIn: run.report.endedIn, counts: run.report.counts });
  for (const line of run.lines) console.log(line.replace(/^walk:/, 'perform:'));
  if (run.told && run.told.passedOver.length > 0) console.log(`perform: ${run.told.passedOver.length} of those acts of the outline are passed over, not played: ${run.told.passedOver.join('; ')}.`);
  if (run.told) console.log(`perform: ${run.told.acts} of the ${run.told.of} acts of the route come past${run.told.stoppedAt === null ? ': the whole route' : `; ENDS BEFORE \`${run.told.stoppedAt}\`: ${run.told.why}`}.`);
  const minutes = run.report.take.minutes;
  if (name === known.wholeTake) console.log(`perform: the whole take runs ${minutes.toFixed(2)} min; walk.minPlayMinutes is ${known.minPlayMinutes}: ${minutes >= known.minPlayMinutes ? 'not short' : 'SHORT'}.`);
  for (const line of run.skin.lines) console.log(`perform: ${line}`);
  // The hands inside his own body: a measure that fails nothing (the lead's ruling of Dec 3, 2026, 9:48 PM MT).
  for (const line of run.body.lines) console.log(`perform: ${line}`);
  console.log(`perform: list in ${relative(root, list)}; take in ${relative(root, take)}.`);
  // A take in which a dressed creature's skin meets him is written, so that it can be read, and fails.
  if (run.skin.faults.length > 0) throw new Error(`the take \`${name}\` fails: ${run.skin.faults.join('; ')}.`);
} catch (fault) {
  console.error(`perform: ${fault instanceof Error ? fault.message : fault}`);
  process.exit(1);
}
