// Reads only: the log run's places, table rows and set-back rows, by code.
import { readWalkSources } from '../../../../src/walk/sources-node.ts';
import { makeWorld } from '../../../../src/walk/state.ts';
import { gatherSystems } from '../../../../src/walk/systems.ts';
import { allActs, allSetBacks } from '../../../../src/walk/table.ts';
export function run(root: string): unknown {
  const sources = readWalkSources(root);
  const world: any = makeWorld(sources, gatherSystems());
  for (const p of world.ground.places) if (String(p.state).startsWith('logrun')) console.log('PLACE', p.state, JSON.stringify(p.shape));
  for (const a of allActs(world.table)) if (String(a.from).startsWith('logrun') || String(a.to).startsWith('logrun')) console.log('ACT', JSON.stringify(a));
  for (const r of allSetBacks(world.table)) if (String(r.to).startsWith('logrun')) console.log('SETBACK', JSON.stringify(r));
  return {};
}
