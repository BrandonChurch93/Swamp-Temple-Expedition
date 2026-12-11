// Reads only. Which presets stand a walker on the way out, and where.
import { readWalkSources } from '../../../../src/walk/sources-node.ts';
import { makeWorld, makeState, setBackPresets, enterPresets } from '../../../../src/walk/state.ts';
import { gatherSystems } from '../../../../src/walk/systems.ts';
export function run(root: string): unknown {
  const sources = readWalkSources(root);
  const world: any = makeWorld(sources, gatherSystems());
  const r = (v: number) => +v.toFixed(3);
  const names = [...setBackPresets(world).map((x: any) => x.name), ...enterPresets(world).map((x: any) => x.name), 'escape'];
  const rows = names.map((name) => { const s: any = makeState(world, sources.config.seed, name); return { name, at: s.walker.table.at, feet: s.walker.feet.map(r), yaw: r(s.walker.rig.yawDeg), logrun: s.slots.logrun }; });
  for (const row of rows) console.log(JSON.stringify(row));
  return rows;
}
