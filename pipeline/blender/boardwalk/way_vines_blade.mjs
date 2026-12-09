// The blade of the carried tool on the swings that cut the causeway's thick vines, read from a take (no bpy here; Node, run in a tree that holds the walk):
//   node <this file> --root <a worktree of the main tree, with node_modules> --take <a take file of that tree> --out <way-vines-blade.json>
// It plays the take's inputs through the walk's own state (src/walk/state.ts: makeWorld, makeState, stepState; the systems of src/walk/systems.ts), as
// src/walk/run-walk.mjs loads them, and writes: the swings the unit's cut counted (the slot's `passes`: tick, across; src/scenes/cut.ts), and for each the
// ticks of its stroke with the blade's two ends as the hands' slot has them (src/hands/slot.ts: `blade.from`, `blade.tip`, `blade.speedMps`; the layout's
// frame). A stroke: the ticks about the counted tick at which the tip moves at the cut's `swingMps` or faster, and the one tick before them.
// The bake (build.py, wayVines.cutOpen.onWater.blade) reads the file it writes: Blender cannot play the walk.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const flag = (name) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? undefined : process.argv[i + 1]; };
const root = resolve(flag('root')); const takeFile = resolve(root, flag('take')); const outFile = resolve(flag('out')); const unit = flag('unit') ?? 'causeway';
const { runnerImport } = await import(pathToFileURL(resolve(root, 'node_modules/vite/dist/node/index.js')).href);
// The reading itself, laid into a folder of the tree that git ignores, so that its imports are the tree's own.
const probe = resolve(root, 'out/work/near/float/blade-of-take.ts'); mkdirSync(dirname(probe), { recursive: true });
writeFileSync(probe, `
import { readFileSync } from 'node:fs';
import { readWalkSources } from '../../../../src/walk/sources-node.ts';
import { makeState, makeWorld, stepState } from '../../../../src/walk/state.ts';
import { gatherSystems } from '../../../../src/walk/systems.ts';
export function run(root: string, file: string, unit: string): unknown {
  const read = JSON.parse(readFileSync(file, 'utf8')); const take = read.take ?? read;
  const world = makeWorld(readWalkSources(root), gatherSystems());
  let state = makeState(world, take.seed, take.preset);
  const blades: { tick: number; from: number[]; tip: number[]; speedMps: number }[] = []; let passes: { tick: number; across: number }[] = []; let cutTick: number | null = null;
  for (const input of take.inputs) {
    const { tick: _tick, ...inputs } = input;
    state = stepState(world, state, inputs).state;
    const slots = state.slots as Record<string, any>; const vines = slots[unit]?.vines; const blade = slots.hands?.blade;
    if (vines === undefined) continue;
    if (cutTick !== null && state.tick > cutTick + 120) break;
    if (blade) blades.push({ tick: state.tick, from: [...blade.from], tip: [...blade.tip], speedMps: blade.speedMps });
    if (vines.cut && cutTick === null) { cutTick = state.tick; passes = vines.passes ?? []; }
  }
  return { ticks: take.inputs.length, preset: take.preset, seed: take.seed, tickSeconds: world.tickSeconds, cutTick, passes, blades };
}
`);
const { module } = await runnerImport(probe, { root, configFile: false });
const read = module.run(root, takeFile, unit);
if (read.cutTick === null) throw new Error(`${takeFile}: the vines of ${unit} are not cut in this take`);
const config = JSON.parse(readFileSync(resolve(root, 'config/showcase.json'), 'utf8')); const cut = config.units[unit].build.cut;
const at = new Map(read.blades.map((b) => [b.tick, b])); const fast = (tick) => (at.get(tick)?.speedMps ?? 0) >= cut.swingMps;
const round = (v) => v.map((x) => Math.round(x * 1e4) / 1e4);
const strokes = read.passes.map((pass) => {
  let first = pass.tick; while (fast(first - 1)) first -= 1;
  let last = pass.tick; while (fast(last + 1)) last += 1;
  const ticks = [];
  for (let tick = first - 1; tick <= last; tick += 1) { const b = at.get(tick); if (b) ticks.push({ tick, from: round(b.from), tip: round(b.tip), speedMps: Math.round(b.speedMps * 100) / 100 }); }
  return { countedAtTick: pass.tick, across: Math.round(pass.across * 1e4) / 1e4, ticks };
});
const { sumOf, takeOf } = await import(pathToFileURL(resolve(root, 'tools/lib/kept-take-core.mjs')).href); const sum = sumOf(takeOf(JSON.parse(readFileSync(takeFile, 'utf8'))));
const head = execFileSync('git', ['-C', root, 'rev-parse', 'HEAD']).toString().trim();
const out = {
  note: 'Written by pipeline/blender/boardwalk/way_vines_blade.mjs from a take; change no number here by hand. strokes: the swings the unit\'s cut counted (src/scenes/cut.ts, the slot\'s passes), each with the ticks of its stroke and the blade\'s two ends then (src/hands/slot.ts, blade.from and blade.tip; metres, the layout\'s frame). The last stroke is the one under way at the tick of the cut.',
  unit, take: { file: flag('take'), ticks: read.ticks, preset: read.preset, seed: read.seed, sumAsToolsTakeCountsIt: sum.sha256, sha256OfTheFile: createHash('sha256').update(readFileSync(takeFile)).digest('hex'), treeHead: head },
  tickHz: Math.round(1 / read.tickSeconds), swingMps: cut.swingMps, swings: cut.swings, cutTick: read.cutTick, strokes,
};
writeFileSync(outFile, `${JSON.stringify(out, null, 1)}\n`);
console.log(JSON.stringify({ wrote: outFile, cutTick: out.cutTick, tickHz: out.tickHz, strokes: strokes.map((s) => ({ countedAtTick: s.countedAtTick, across: s.across, from: s.ticks[0]?.tick, to: s.ticks[s.ticks.length - 1]?.tick })) }));
