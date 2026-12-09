import { resolve } from 'node:path';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { groundOf } from '../../src/scenes/logrun/blockout.ts';
export function probe(root: string) {
  const sources = readWalkSources(resolve(root));
  const out: Record<string, unknown> = {};
  let all = 0; let solids = 0;
  for (const unit of ['logrun', 'roots', 'flooded', 'sideroom', 'heart', 'escape']) {
    const g = groundOf(sources, unit, []);
    const c = g.ceilings ?? [];
    all += c.length; solids += g.solids.length;
    out[unit] = { hasKey: 'ceilings' in g, ceilings: c.map((x) => x.id), kinds: [...new Set(c.map((x) => x.shape.kind))], solids: g.solids.length, floors: g.floors.length, waters: g.waters.length, inSolids: c.filter((x) => g.solids.some((s) => s.id === x.id)).length, unique: new Set(c.map((x) => x.id)).size === c.length };
  }
  return { all, solids, out };
}
