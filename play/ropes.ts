// Reads only; draws no picture; writes nothing to the repo. Where the ropes' reaches lie, where the sill's place lies, and how far a blade comes from it.
import { readWalkSources } from '../../../../src/walk/sources-node.ts';
import { makeWorld, makeState } from '../../../../src/walk/state.ts';
import { gatherSystems } from '../../../../src/walk/systems.ts';
import { logRunOf } from '../../../../src/walk/logline.ts';
import { reachOf } from '../../../../src/scenes/logrun/system.ts';

export function run(root: string): unknown {
  const sources = readWalkSources(root);
  const world: any = makeWorld(sources, gatherSystems());
  const lr: any = logRunOf(sources);
  const r = (v: number) => +v.toFixed(3);
  const out: any = {};
  out.logs = lr.logs.map((l: any) => ({ name: l.name, centre: l.centre?.map(r), part: l.part }));
  out.line = lr.line; out.preset = lr.preset; out.past = lr.past; out.farSideZ = lr.farSideZ;
  for (const down of [[], [0], [0, 1]]) {
    const reach = reachOf({ at: 'x', down, dead: false } as any, world);
    out['reach, down ' + JSON.stringify(down)] = reach.map((x: any) => ({ id: x.id, zFrom: r(x.shape.centre[2] - x.shape.size[2] / 2), zTo: r(x.shape.centre[2] + x.shape.size[2] / 2), xFrom: r(x.shape.centre[0] - x.shape.size[0] / 2), xTo: r(x.shape.centre[0] + x.shape.size[0] / 2), yFrom: r(x.shape.centre[1] - x.shape.size[1] / 2), yTo: r(x.shape.centre[1] + x.shape.size[1] / 2) }));
  }
  out.places = world.ground.places.filter((p: any) => String(p.state).startsWith('logrun')).map((p: any) => ({ state: p.state, kind: p.shape.kind, centre: p.shape.centre?.map(r), size: p.shape.size?.map(r), shape: p.shape.kind === 'box' ? undefined : JSON.stringify(p.shape).slice(0, 200) }));
  const c: any = sources.config;
  out.numbers = { armReach: c.walk?.armReachM ?? null, hands: JSON.stringify(c.hands ?? c.walk?.hands ?? {}).slice(0, 600) };
  const s: any = makeState(world, c.seed, lr.preset);
  out.start = { at: s.walker.table.at, feet: s.walker.feet.map(r), tools: s.walker.table.tools };
  console.log(JSON.stringify(out, null, 1));
  return out;
}
