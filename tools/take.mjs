// npm run take -- --file <take file> [--write]: the performer's whole take against the kept one (the lead's note
// n2410, Dec 4, 2026, point 2; tools/lib/kept-take-core.mjs).
//
//   npm run take -- --file <file>           reads the take (a file of the performer or of the walk, or a plain take),
//                                           prints its count of ticks and its sum, and holds them against the kept
//                                           file: exit 0 where they are the same, 1 where they differ
//   npm run take -- --file <file> --write   writes the kept file from the take: for a head that means to move the
//                                           take, in its own commit, with the reason in the message
//   --kept <file>                           another kept file than the repo's, to read or to write: for a trial and
//                                           for the tests; the five lines read the repo's
//
// The take is made first: npm run perform -- --take <the name performer.build.wholeTake gives>, then
// npm run walk -- --inputs <its list>. The world's line of the five (npm run determinism -- --scene world --take
// <file>) holds the same check and fails where the take differs.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { readConfig, readFlags, rootPath } from './lib/config.mjs';
import { KEPT_TAKE_FILE, compareKept, isWholeTake, keptOf, readKept, sumOf, takeOf } from './lib/kept-take-core.mjs';

function main() {
  const { flags } = readFlags();
  if (typeof flags.file !== 'string') throw new Error('no take. Run: npm run take -- --file <take file>   or, to write the kept file from it: npm run take -- --file <take file> --write');
  if (flags.write !== undefined && flags.write !== true) throw new Error('--write takes no word: npm run take -- --file <take file> --write');
  const from = resolve(flags.file);
  if (!existsSync(from)) throw new Error(`${flags.file} is not there. The take is made first: npm run perform -- --take ${readConfig().performer.build.wholeTake}`);
  const read = JSON.parse(readFileSync(from, 'utf8'));
  const config = readConfig();
  const sum = sumOf(takeOf(read));
  if (flags.kept !== undefined && typeof flags.kept !== 'string') throw new Error('--kept takes a file: another kept file than the repo\'s');
  const keptFile = typeof flags.kept === 'string' ? resolve(flags.kept) : rootPath(...KEPT_TAKE_FILE);
  const keptNamed = relative(rootPath(), keptFile);
  const named = relative(rootPath(), from);
  console.log(`take: ${named}: ${sum.ticks} ticks, sum ${sum.sha256}`);
  // Only the performer's whole take is kept: another take is neither written nor held against it.
  if (!isWholeTake(read, config)) throw new Error(`${named} is not the performer's whole take: it names ${typeof read?.list === 'string' ? `the list ${read.list}` : 'no list'}, and the whole take's list lies in ${config.performer.build.takesFolder} and begins with ${config.performer.build.wholeTake}. Nothing is ${flags.write ? 'written' : 'compared'}.`);
  if (flags.write) {
    writeFileSync(keptFile, JSON.stringify(keptOf(sum), null, 1) + '\n');
    console.log(`take: written: ${keptNamed}. It goes into the commit that moves the take, with the reason in its message.`);
    return;
  }
  if (!existsSync(keptFile)) throw new Error(`${keptNamed} is not there: no take is kept. Write it: npm run take -- --file ${named} --write`);
  const { same, lines } = compareKept({ sum, kept: readKept(readFileSync(keptFile, 'utf8')), file: named });
  for (const line of lines) console.log(line);
  if (!same) process.exit(1);
}

try {
  main();
} catch (e) {
  console.error(`take: ${e.message}`);
  process.exit(1);
}
