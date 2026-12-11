// Plays the performer's whole take in node, with no drawing, on a checkout (src/perform/take.ts, perform), and keeps
// what happened in each tick that names a cue: the `cue` events (cue, from, tick) and the acts of the table.
// It writes one file under out/work of THIS tree and nothing in the checkout it reads.
import { writeFileSync } from 'node:fs';
import { loader } from './load.mjs';
const [root, outFile] = process.argv.slice(2);
const load = await loader(root);
const t0 = Date.now();
const N = await load('src/perform/perform-node.ts');
const K = await load('src/perform/take.ts');
const world = N.worldOf(root);
const names = K.takeNames(world);
const whole = names[1];
const run = K.perform(world, whole);
const cues = run.played.events.filter((e) => e.kind === 'cue').map((e) => ({ tick: e.tick, cue: e.cue, from: e.from, placed: Array.isArray(e.p) }));
const acts = run.played.events.filter((e) => e.kind === 'table' && e.act !== undefined).map((e) => ({ tick: e.tick, act: e.act, event: e.event?.kind }));
const kinds = {};
for (const e of run.played.events) kinds[e.kind] = (kinds[e.kind] ?? 0) + 1;
const out = {
  what: 'the cue events of the performer\'s whole take, played in node with no drawing', take: whole, seed: world.sources.config.seed,
  ticks: run.played.ticks, seconds: run.played.seconds, tickSeconds: world.tickSeconds, endedIn: run.report.endedIn, told: run.told ? { acts: run.told.acts, of: run.told.of, stoppedAt: run.told.stoppedAt, passedOver: run.told.passedOver } : null,
  eventKinds: kinds, cues, acts, stood: run.played.stood,
};
writeFileSync(outFile, JSON.stringify(out));
console.log(`take ${whole}: ${out.ticks} ticks, ${out.seconds.toFixed(1)} s; ${cues.length} cue events of ${new Set(cues.map((c) => c.cue)).size} cues; kinds ${JSON.stringify(kinds)}; told ${JSON.stringify(out.told).slice(0, 300)}; played in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
