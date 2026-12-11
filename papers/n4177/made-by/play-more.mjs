// Two more plays in node, no drawing, nothing written in the checkout that is read:
//  1. the set-back lists of the walk (src/walk/setbacklists.ts), one for each cause of danger.causes, played in memory;
//  2. the table's own step along its outline with the optional side way (src/walk/step.ts, step; src/walk/state.ts, cuesOfStep).
// Kept: the `cue` events of each.
import { writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loader } from './load.mjs';
const [root, outFile] = process.argv.slice(2);
const here = dirname(fileURLToPath(import.meta.url));
const load = await loader(root);
const W = await load(resolve(here, 'entry.ts'));
const sources = W.readWalkSources(root);
const world = W.makeWorld(sources, W.gatherSystems());
const setBacks = [];
for (const of of W.setBackLists(world)) {
  const played = W.playList(world, W.readList(JSON.parse(JSON.stringify(of.list))), true);
  setBacks.push({ name: of.name, cause: of.cause, setBack: of.setBack, ticks: played.ticks, cues: played.events.filter((e) => e.kind === 'cue').map((e) => ({ tick: e.tick, cue: e.cue, from: e.from })), setBackEvents: played.events.filter((e) => e.kind === 'setBack').length });
}
const bare = W.makeWorld(sources, []);
const table = bare.table;
let walker = W.startWalk(table, sources.config.seed).walker;
const outline = [];
for (const input of W.outlineOf(table, true)) {
  const r = W.step(table, walker, input);
  outline.push({ input: `${input.verb}${input.thing === undefined ? '' : ` ${input.thing}`}`, ok: r.ok, act: r.act ?? null, why: r.ok ? undefined : r.why, cues: r.ok ? W.cuesOfStep(bare, r) : [] });
  if (r.ok) walker = r.walker;
}
writeFileSync(outFile, JSON.stringify({ setBacks, outline, endedAt: walker.at }));
console.log(`set-back lists ${setBacks.length}: ${setBacks.map((s) => `${s.name} ${s.setBackEvents} set-back, cues ${[...new Set(s.cues.map((c) => c.cue))].join(' ')}`).join('; ')}`);
console.log(`outline with the optional side way: ${outline.length} inputs, ${outline.filter((o) => o.ok).length} taken, ${outline.filter((o) => !o.ok).length} not taken; cues given at acts: ${new Set(outline.flatMap((o) => o.cues.map((c) => c.cue))).size}; ended at ${walker.at}`);
