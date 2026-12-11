// Reads only. The performer's whole take with the log run's places as they are (old) and as the probe has them in memory (new): its ticks, its sum, the ticks the table moved in the log run.
import { readWalkSources } from '../../../../src/walk/sources-node.ts';
import { makeWorld } from '../../../../src/walk/state.ts';
import { gatherSystems } from '../../../../src/walk/systems.ts';
import { buildOf } from '../../../../src/perform/numbers.ts';
import { perform } from '../../../../src/perform/take.ts';
// @ts-ignore
import { sumOf, takeOf as takeIn } from '../../../../tools/lib/kept-take-core.mjs';
export function run(root: string): unknown {
  const out: any = {};
  for (const MODE of ['old', 'new']) {
    const sources = readWalkSources(root);
    const world: any = makeWorld(sources, gatherSystems());
    if (MODE === 'new') {
      const set = (state: string, z0: number, z1: number) => { const p = world.ground.places.find((q: any) => q.state === state); p.shape = { ...p.shape, centre: [p.shape.centre[0], p.shape.centre[1], (z0 + z1) / 2], size: [p.shape.size[0], p.shape.size[1], Math.abs(z0 - z1)] }; };
      set('logrun.cut1', -0.2, -3.0); set('logrun.logs1', -3.0, -7.7); set('logrun.cut2', -0.2, -5.0); set('logrun.logs2', -5.0, -7.7);
    }
    let tick = 0; let was = ''; const moves: any[] = []; let backs = 0;
    const got: any = perform(world, buildOf(world).wholeTake, sources.config.seed, (_w: any, _i: any, state: any) => { tick += 1; const at = state.walker.table.at; if (at !== was) { if (String(at).startsWith('logrun') || String(was).startsWith('logrun')) moves.push([tick, at, +state.walker.feet[2].toFixed(3)]); was = at; } });
    backs = (got.played.events as any[]).filter((e) => e.kind === 'setBack').length;
    out[MODE] = { ...sumOf(takeIn(got.take)), moves, setBacks: backs, stoppedAt: got.told?.stoppedAt ?? null, acts: got.told?.acts, of: got.told?.of };
    console.log(MODE, JSON.stringify(out[MODE]));
  }
  out.same = out.old.sha256 === out.new.sha256;
  console.log('SAME', out.same);
  return out;
}
