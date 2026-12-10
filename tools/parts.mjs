// npm run parts: gathers the list of parts that the owner of each folder keeps beside its drawing
// (src/scenes/<unit>/, src/creatures/<id>/, src/hands/) and writes the register, parts/PARTS.json:
// every part with its unit, its state and what it is made of.
//   npm run parts              writes the register
//   npm run parts -- --check   writes nothing; fails if the register on disk is not what the lists give
// It fails on a unit whose folder is there with no list in it, on a part named twice, on a state the kit
// does not have, and on a part that stood in the register and stands in no list.
// kit/03-METHOD.md, The parts register and fallback chain; kit/05-ARCHITECTURE.md, Placeholders;
// kit/08-BUILD-ORDER.md, Phase 2, step 8; addendum 005, Part J. The format: tools/lib/parts-core.mjs.
import { writeFileSync } from 'node:fs';
import { readConfig, readFlags, rootPath } from './lib/config.mjs';
import { makeRecord, sha256Of, writeJson } from './lib/record.mjs';
import { readParts } from './lib/parts-run.mjs';
import { hashLines, hashVerdicts } from './lib/parts-core.mjs';

const { flags } = readFlags();
let got;
try { got = readParts(readConfig()); } catch (error) { console.error(`parts: ${error.message}`); process.exit(1); }
const { settings, register, faults, waits, text, same, ended } = got;
for (const fault of faults) console.log(`FAIL  ${fault}`);
for (const [unit, body] of Object.entries(register.units)) {
  if (waits.includes(unit)) console.log(`wait  ${unit}: its folder (${body.folder}) is not there yet; no part of it is registered`);
  else if (body.file) console.log(`pass  ${unit}: ${body.parts.length} part(s) from ${body.file}`);
}
const counts = Object.entries(register.counts).map(([state, n]) => `${n} ${state}`).join(', ');
// A part that an addendum ended (addendum 012, rule 7): where its mark stands, the line says what was measured.
for (const row of ended?.lines ?? []) console.log(`pass  \`${settings.endedMark}\` ${row.id}: ${row.says}`);
// The hash term, read against the sums the register keeps: a verdict for every row that reads built, and their count.
// It fails nothing: no return code below reads it (tools/lib/parts-core.mjs, hashVerdicts).
const hash = hashVerdicts(register, settings);
for (const line of hashLines(hash)) console.log(line);
writeJson(rootPath('out', 'work', 'parts', 'record.json'), makeRecord('parts', {
  register: settings.register, registerSha256: sha256Of(text), counts: register.counts, waiting: waits, faults, check: Boolean(flags.check), sameAsOnDisk: same, ended,
  hashTerm: { built: hash.built, counts: hash.counts, relabels: hash.relabels, rows: hash.rows.map(({ id, verdict, term }) => ({ id, verdict, term })) },
}));
if (faults.length) {
  console.log(`parts: ${faults.length} fault(s). The register is not written.`);
  process.exit(1);
}
if (flags.check) {
  console.log(`parts: ${counts}; ${waits.length} unit(s) wait for their folder. The register on disk ${same ? 'reads as the lists give it' : 'does NOT read as the lists give it. Run: npm run parts'}.`);
  process.exit(same ? 0 : 1);
}
writeFileSync(rootPath(settings.register), text);
console.log(`parts: ${counts}; ${waits.length} unit(s) wait for their folder. Written: ${settings.register}${same ? ' (unchanged)' : ''}`);
