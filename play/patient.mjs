// A patient person, from the measured window of logsperson.log (as the config stands):
// he stands at the wall spot (untouched there), watches log 1 swing to him (nearest at tick 45 of 180),
// and steps off d ticks later. He passes when 59 <= 45 + d <= 93 (measured by simulation, every tick).
import fs from 'node:fs';
const first = fs.readFileSync('out/work/near/play/logsperson.log', 'utf8').split('\n').find((l) => l.startsWith('{'));
const r = JSON.parse(first); const [lo, hi] = r.wall.right.open[0]; const near = r.log1NearestRightWallTick;
function mulberry32(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const out = { window: { goTicks: [lo, hi], secondsAfterNearest: [(lo - near) / 60, (hi - near) / 60], wideSeconds: (hi - lo + 1) / 60 }, bands: [] };
for (const [a, b] of [[0.2, 0.5], [0.2, 0.7], [0.1, 0.6], [0, 0.5], [0, 1], [0, 3]]) {
  const ta = Math.round(a * 60), tb = Math.round(b * 60); let every = 0, n = 0;
  for (let d = ta; d <= tb; d++) { n++; if (near + d >= lo && near + d <= hi) every++; }
  const rnd = mulberry32(20261210); let pass = 0, run = 0, longest = 0, str = '';
  for (let i = 0; i < 100; i++) { const d = ta + Math.floor(rnd() * (tb - ta + 1)); const ok = near + d >= lo && near + d <= hi; str += ok ? 'o' : 'x'; if (ok) { pass++; run = 0; } else { run++; longest = Math.max(longest, run); } }
  out.bands.push({ stepsOffSecondsAfterLog1Nearest: [a, b], everyTick: `${every} of ${n}`, of100: pass, longestRunOfFails: longest, str });
}
console.log(JSON.stringify(out));
