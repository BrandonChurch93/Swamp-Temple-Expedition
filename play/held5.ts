// Reads only. Where the whole take ends, and where a person who touches nothing is carried after it.
import { readWalkSources } from '../../../../src/walk/sources-node.ts';
import { makeWorld, stepState, stillInputs } from '../../../../src/walk/state.ts';
import { gatherSystems } from '../../../../src/walk/systems.ts';
import { buildOf } from '../../../../src/perform/numbers.ts';
import { perform } from '../../../../src/perform/take.ts';
export function run(root: string): unknown {
  const sources = readWalkSources(root);
  const world: any = makeWorld(sources, gatherSystems());
  const r = (v: number) => +v.toFixed(3);
  let last: any = null; let tick = 0; const marks: any[] = []; let was = '';
  perform(world, buildOf(world).wholeTake, sources.config.seed, (_w: any, _i: any, state: any) => { tick += 1; last = state; const at = state.walker.table.at; if (at !== was && at.startsWith('escape')) { marks.push([tick, at, state.walker.feet.map(r)]); was = at; } });
  console.log(JSON.stringify({ takeTicks: tick, marks }));
  let s = last; const rows: any[] = [];
  for (let k = 1; k <= 1800; k++) { s = stepState(world, s, stillInputs(world)).state; if (k % 150 === 0) rows.push([k, s.walker.table.at, s.walker.feet.map(r)]); }
  console.log(JSON.stringify({ touchingNothingAfterTheTake: rows }));
  return { marks, rows };
}
