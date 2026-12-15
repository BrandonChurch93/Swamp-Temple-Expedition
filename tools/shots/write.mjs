// node tools/shots/write.mjs [--check]: writes cut/SHOTS.md from cut/CUTLIST.json (shot, unit, bars, framing, picture)
// and tools/shots/rows.json (the head rows and, for each shot, the six cells that were measured from one whole take).
// With --check it writes nothing and says whether the file in the tree is the one it would write.
// Text only; in no gate. The measures in rows.json are a snapshot: the readings beside this file take them again
// (whole-take.mjs, slots.mjs, blade.mjs, ticks.mjs, measures.mjs), each into a folder outside the tree, and a builder
// reads them into rows.json by hand. No picture is opened or drawn here.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..', '..');
const list = JSON.parse(readFileSync(resolve(root, 'cut', 'CUTLIST.json'), 'utf8'));
const made = JSON.parse(readFileSync(resolve(here, 'rows.json'), 'utf8'));
const win = (w) => `x ${w.x}, y ${w.y}, w ${w.w}`;
const out = [`# ${made.title}`, '', ...made.head.map((row) => `- ${row}`), ''];
out.push('| Shot | Unit, bars | Words stand? | Ticks of the acts | Stands and goes | Head | Main hand | Other hand | Framing wanted (the list) | Picture | Focus |');
out.push('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
const seen = new Set();
for (const shot of list.shots) {
  const row = made.rows[shot.id];
  if (!row) throw new Error(`tools/shots/rows.json has no row for the shot ${shot.id}`);
  seen.add(shot.id);
  const move = shot.move;
  const framing = move.kind + (move.from ? `: ${win(move.from)} to ${win(move.to)}` : '');
  out.push(`| ${shot.id} | ${shot.unit}, ${shot.bars} | ${row.stand} | ${row.ticks} | ${row.goes} | ${row.head} | ${row.main} | ${row.other} | ${framing} | \`${shot.picture}\` | ${made.focus} |`);
}
const left = Object.keys(made.rows).filter((id) => !seen.has(id));
if (left.length) throw new Error(`tools/shots/rows.json has rows for shots the list does not have: ${left.join(', ')}`);
out.push('');
const text = out.join('\n');
const file = resolve(root, 'cut', 'SHOTS.md');
if (process.argv.includes('--check')) {
  const same = readFileSync(file, 'utf8') === text;
  console.log(`cut/SHOTS.md: ${seen.size} shots, ${same ? 'as this tool writes it' : 'NOT as this tool writes it'}`);
  process.exit(same ? 0 : 1);
}
writeFileSync(file, text);
console.log(`cut/SHOTS.md written: ${seen.size} shots`);
