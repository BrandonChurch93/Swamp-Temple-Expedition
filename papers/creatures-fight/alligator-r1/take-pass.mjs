// Where in a take of the performer the big alligator shows near the walker: the take is played through the walk's state in node,
// tick by tick, and at each tick the animal's beat, whether it shows, how far its nose lies from his eyes and how far off his look.
//   node take-pass.mjs --root <tree> --take <file> --out <file>
// Nothing is drawn and no file of the tree is written.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runnerImport } from 'vite';
const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : undefined; };
const root = resolve(flag('root') ?? '.');
const load = async (file) => (await runnerImport(resolve(root, file), { root, configFile: false })).module;
const walk = await load('src/walk/state.ts');
const { readWalkSources } = await load('src/walk/sources-node.ts');
const { gatherSystems } = await load('src/walk/systems.ts');
const rig = await load('src/creatures/alligator/rig.ts');
const { sub, dot, turned } = await load('src/creatures/math.ts');
const sources = readWalkSources(root);
const world = walk.makeWorld(sources, gatherSystems());
const n = rig.alligatorNumbers(world);
const file = JSON.parse(readFileSync(resolve(root, flag('take')), 'utf8'));
const take = file.take ?? file;
let state = walk.makeState(world, take.seed, take.preset);
const rows = [];
for (const input of take.inputs) {
  state = walk.stepState(world, state, input).state;
  const slot = walk.slotOf(state, rig.ALLIGATOR); const a = slot.animals[0];
  const nose = rig.noseOf(a, n); const eye = state.walker.head.p; const to = sub(nose, eye); const far = Math.hypot(...to);
  const ahead = turned(state.walker.head.q, [0, 0, -1]);
  rows.push({ tick: state.tick, beat: rig.BEATS[slot.beat], line: a.line, alongM: a.alongM, deepM: a.deepM, shows: rig.shows(a, n), farM: far, offDeg: (Math.acos(Math.max(-1, Math.min(1, dot(to, ahead) / far))) * 180) / Math.PI, feet: state.walker.feet });
}
writeFileSync(resolve(flag('out')), `${JSON.stringify(rows)}\n`);
const f = (v) => v.toFixed(2);
let from = null;
const say = (a, b) => { const part = rows.slice(a, b + 1); const near = part.reduce((p, q) => (q.farM < p.farM ? q : p)); const inLook = part.filter((r) => r.offDeg < 35).length; console.log(`PASS ticks ${rows[a].tick} to ${rows[b].tick} (${b - a + 1} ticks, ${f((b - a + 1) / 60)} s): beat ${[...new Set(part.map((r) => r.beat))].join(', ')}; line ${rows[a].line}; nose from ${f(rows[a].alongM)} to ${f(rows[b].alongM)} m along; deep ${f(Math.min(...part.map((r) => r.deepM)))} to ${f(Math.max(...part.map((r) => r.deepM)))} m; nearest his eyes ${f(near.farM)} m at tick ${near.tick}; within 35 deg of his look at ${inLook} ticks${inLook ? `, first ${part.find((r) => r.offDeg < 35).tick}, last ${[...part].reverse().find((r) => r.offDeg < 35).tick}` : ''}; his feet from ${JSON.stringify(rows[a].feet.map((v) => +v.toFixed(2)))} to ${JSON.stringify(rows[b].feet.map((v) => +v.toFixed(2)))}`); };
rows.forEach((r, i) => { const on = r.shows && r.farM < 12; if (on && from === null) from = i; if (!on && from !== null) { say(from, i - 1); from = null; } });
if (from !== null) say(from, rows.length - 1);
console.log(`TAKE ${rows.length} ticks played; the last tick ${rows[rows.length - 1].tick}`);
