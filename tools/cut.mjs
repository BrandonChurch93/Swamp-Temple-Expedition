// npm run cut: checks the cut list against the music map and `film`: no gap, no overlap, whole bars, the
// nine moments in order. Writes the checked list with frame numbers, and the list in words, to
// out/work/cut/. With --keep it also writes what is kept in cut/: the made part of cut/CUTLIST.json
// (the list by frame) and cut/CUES.md (the list in words).
// kit/05-ARCHITECTURE.md, The helper commands; kit/08-BUILD-ORDER.md, Phase 1, step 3; kit/01-BRIEF.md, Timing.
import { writeFileSync } from 'node:fs';
import { readConfig, readFlags, rootPath } from './lib/config.mjs';
import { makeRecord, sha256Of, writeJson, writeText } from './lib/record.mjs';
import { CUES_PATH, LIST_PATH, readCut } from './lib/cut-run.mjs';

const { flags } = readFlags();
const config = readConfig();
const got = readCut(config);
const outDir = rootPath('out', 'work', 'cut');
if (got.checked) {
  writeJson(rootPath('out', 'work', 'cut', 'cutlist.json'), got.checked);
  writeText(rootPath('out', 'work', 'cut', 'CUES.md'), got.kept.cues);
}
writeJson(rootPath('out', 'work', 'cut', 'record.json'), makeRecord('cut', {
  list: LIST_PATH, listSha256: got.text === null ? null : sha256Of(got.text), problems: got.problems,
  map: got.checked ? got.checked.map : null, body: got.checked ? got.checked.body : null, shots: got.checked ? got.checked.shots.length : null,
}));
for (const p of got.problems) console.log(`FAIL  ${p}`);
if (!got.checked || got.problems.length) {
  console.log(`cut: ${got.problems.length} fault(s) in ${LIST_PATH}. Nothing is kept.`);
  process.exit(1);
}
const c = got.checked;
for (const p of c.parts) console.log(`pass  ${p.id}: ${p.shots.length} shots, ${p.bars} bars, ${p.seconds} s (film.timing ${p.timingSeconds})${p.hitShot ? `; hit on bar line ${p.hitBar}, frame ${p.hitFrame}, shot ${p.hitShot}` : ''}`);
console.log(`pass  no gap, no overlap, whole bars, the parts in order: ${c.shots.length} shots, ${c.body.bars} bars, ${c.body.seconds} s, ${c.body.frames} frames on ${c.map.source}; at most ${c.body.atMostSeconds} s. With the longest prompt opening: ${c.film.longestSeconds} s of at most ${c.film.atMostSeconds}.`);
let stale = got.stale;
if (flags.keep) {
  writeFileSync(rootPath(LIST_PATH), got.kept.list);
  writeFileSync(rootPath(CUES_PATH), got.kept.cues);
  console.log(`cut: kept ${LIST_PATH} (its list by frame) and ${CUES_PATH} (the list in words).`);
  stale = [];
}
if (stale.length) {
  console.log(`FAIL  not as the shots now stand: ${stale.join(', ')}. Run: npm run cut -- --keep`);
  process.exit(1);
}
console.log(`cut: the list stands. Written: ${outDir}/cutlist.json and CUES.md`);
