// note n3897: compares two files of the scratch case zz-n3897-ends.test.ts, list for list. No part of the repo.
import { readFileSync } from 'node:fs';
const [a, b] = process.argv.slice(2).map((f) => readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l)));
console.log(`lists: ${a.length} before, ${b.length} after`);
let [same, where, farthest, far] = [0, 0, 0, null];
const least = (ls) => ls.filter((l) => l.leastMarginM !== null).reduce((x, l) => (x === null || l.leastMarginM < x.leastMarginM ? l : x), null);
for (let i = 0; i < Math.max(a.length, b.length); i++) {
  const [x, y] = [a[i], b[i]];
  if (!x || !y || x.name !== y.name) { console.log(`list ${i}: not the same list`); continue; }
  if (JSON.stringify(x) === JSON.stringify(y)) same += 1;
  const d = Math.hypot(...x.feet.map((v, k) => v - y.feet[k]));
  const ok = x.endedIn === y.endedIn && x.setBacks === y.setBacks && x.steps === y.steps && x.verdict === y.verdict && x.standingTicks === y.standingTicks;
  if (ok && d === 0) where += 1; else console.log(`list ${i} ${x.name}: ended in ${x.endedIn} | ${y.endedIn}; set-backs ${x.setBacks} | ${y.setBacks}; verdict ${x.verdict} | ${y.verdict}; standing ticks ${x.standingTicks} | ${y.standingTicks}; steps equal ${x.steps === y.steps}; feet apart ${d} m`);
  if (d > farthest) [farthest, far] = [d, x.name];
}
console.log(`equal in every field (ticks, sums and all): ${same} of ${a.length}`);
console.log(`ending in the same state of the table, on the same feet to the last digit, with the same set-backs, step ends, verdict and standing ticks: ${where} of ${a.length}; feet farthest apart ${farthest} m${far ? ` (${far})` : ''}`);
const dt = a.map((x, i) => b[i].ticks - x.ticks).filter((d) => d !== 0);
console.log(`lists with other ticks: ${dt.length}${dt.length ? `, from ${Math.min(...dt)} to ${Math.max(...dt)} ticks` : ''}`);
for (const [name, ls] of [['before', a], ['after', b]]) {
  const kept = ls.filter((l) => l.setBacks === 0);
  const [all, free] = [least(ls), least(kept)];
  console.log(`${name}: verdicts PASS ${ls.filter((l) => l.verdict === 'PASS').length} of ${ls.length}; lists set back ${ls.length - kept.length}; lists with no moving water over his place in any tick ${ls.filter((l) => l.leastMarginM === null).length}`);
  console.log(`${name}: least margin over all ${ls.length}: ${all ? `${all.leastMarginM.toFixed(4)} m at list ${all.list} ${all.name}, tick ${all.leastMarginAtTick}` : 'none'}`);
  console.log(`${name}: least margin over the ${kept.length} lists that are not set back: ${free ? `${free.leastMarginM.toFixed(4)} m at list ${free.list} ${free.name}, tick ${free.leastMarginAtTick}` : 'none'}`);
}
const ch = a.map((x, i) => ({ x, y: b[i] })).filter(({ x, y }) => x.leastMarginM !== y.leastMarginM);
console.log(`lists whose least margin differs: ${ch.length}`);
for (const { x, y } of ch.sort((p, q) => (q.x.leastMarginM - q.y.leastMarginM) - (p.x.leastMarginM - p.y.leastMarginM)).slice(0, 5)) console.log(`  list ${x.list} ${x.name}: ${x.leastMarginM?.toFixed(4)} m -> ${y.leastMarginM?.toFixed(4)} m`);
