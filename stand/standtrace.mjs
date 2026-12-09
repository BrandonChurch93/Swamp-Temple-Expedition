// A measure, no part of the build (n3389, proofs b, c, f, g): through the side room of the whole take, tick by tick:
// his feet, his eyes, the walk's sunk amount, and the least distances of his feet to the solids and floors named.
// Usage: node standtrace.mjs FROM TO [STEP]   (env TREE)
import { resolve } from 'node:path';
import { runnerImport } from 'vite';
const root = resolve(process.env.TREE || '.');
const imp = async (f) => (await runnerImport(resolve(root, f), { root, configFile: false })).module;
const node = await imp('src/perform/perform-node.ts'); const take = await imp('src/perform/take.ts'); const geo = await imp('src/walk/geometry.ts');
const world = node.worldOf(root);
const FROM = Number(process.argv[2]), TO = Number(process.argv[3]), STEP = Number(process.argv[4] || 20);
const named = [['solids', 'Rusted lantern on its side'], ['solids', 'Jamb, left of the camera'], ['floors', 'Raised slab'], ['solids', 'Cans, mug and candle stub'], ['solids', 'Bedroll']].map(([k, id]) => world.ground[k].find((s) => s.id === id));
const roof = (world.ground.ceilings || []).find((c) => c.id === 'Side passage roof');
console.log('NAMED', named.map((s) => s && s.id).join(' | '), '| roof', roof ? JSON.stringify(roof.shape) : 'no ceilings on this tree');
let prev = null; let phase = ''; const least = {}; class Stop extends Error {}
try {
  take.perform(world, 'whole', world.sources.config.seed, (w0, inputs, state) => {
    if (state.tick > TO) throw new Stop();
    if (state.tick < FROM) return;
    const w = state.walker; const f = w.feet; const h = w.head.p; const still = prev && Math.hypot(f[0] - prev[0], f[2] - prev[2]) < 1e-9; prev = [...f];
    const gaps = named.map((s) => (s ? geo.gapTo(s.shape, f[0], f[2]) : NaN));
    const ph = `${w.table.at} ${still ? 'still' : 'walks'}`;
    if (ph !== phase) { console.log(`PHASE ${state.tick} ${ph}; feet ${f.map((v) => v.toFixed(3))}; eyes ${h.map((v) => v.toFixed(3))}; sunk ${(w.sunkM || 0).toFixed(3)}; rig yaw ${w.rig?.yawDeg?.toFixed(1)}`); phase = ph; }
    const L = (least[ph] ||= { from: state.tick, to: state.tick, n: 0, gaps: named.map(() => [Infinity, 0]), onSlab: 0 }); L.to = state.tick; L.n++;
    gaps.forEach((g, i) => { if (g < L.gaps[i][0]) L.gaps[i] = [g, state.tick]; });
    if (named[2] && geo.inside(named[2].shape, f[0], f[2])) L.onSlab++;
    if ((state.tick - FROM) % STEP === 0) console.log(`T ${state.tick} ${ph}; feet ${f.map((v) => v.toFixed(3))}; eyes ${h.map((v) => v.toFixed(3))}; sunk ${(w.sunkM || 0).toFixed(3)}; yaw ${w.rig?.yawDeg?.toFixed(1)}; head ${roof ? (geo.gapTo(roof.shape, h[0], h[2])).toFixed(3) : '?'} m outside the roof's plan`);
  });
} catch (err) { if (!(err instanceof Stop)) throw err; }
for (const [ph, L] of Object.entries(least)) console.log(`LEAST ${ph}: ticks ${L.n} (${L.from} to ${L.to}); feet on the slab at ${L.onSlab}; ${named.map((s, i) => `${s ? s.id : '?'} ${L.gaps[i][0].toFixed(3)} m at ${L.gaps[i][1]}`).join('; ')}`);
process.exit(0);
