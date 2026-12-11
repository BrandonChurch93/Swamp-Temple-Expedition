import { readWalkSources } from '../../../../src/walk/sources-node.ts';
import { makeWorld, makeState, movingOf } from '../../../../src/walk/state.ts';
import { gatherSystems } from '../../../../src/walk/systems.ts';
import * as gate from '../../../../src/scenes/gate/system.ts';
import { wayOut } from '../../../../src/scenes/escape/way.ts';
import { areaOf, boundsOf } from '../../../../src/scenes/logrun/blockout.ts';
export function run(root: string): unknown {
  const sources = readWalkSources(root);
  const world: any = makeWorld(sources, gatherSystems());
  const b = boundsOf(areaOf(sources, 'logrun'));
  const inRoom = (p: readonly number[]) => p[0] >= b.min[0] && p[0] <= b.max[0] && p[2] >= b.min[2] && p[2] <= b.max[2];
  const way = wayOut(sources);
  const last = way.filter(inRoom).pop()!;
  const depth = gate.insideM(sources, last);
  const s: any = makeState(world, sources.config.seed, 'setback.escape.hallDoor');
  const shapes = movingOf(world, s).flatMap((m: any) => m.moving.shapes).filter((m: any) => m.solid && inRoom(m.shape.centre)).map((m: any) => ({ id: m.id, c: m.shape.centre, size: m.shape.size }));
  const out = { bounds: b, wayInRoom: way.filter(inRoom), last, depth, gap0: gate.gapPoint(sources, 0), gapAtDepth: gate.gapPoint(sources, depth), logLineSide: sources.config.walk.build.logLineSide, shapes, walls: world.ground.solids.filter((x: any) => inRoom(x.shape.centre)).map((x: any) => [x.id ?? x.name, x.shape.centre?.map((v: number) => +v.toFixed(3)), x.shape.size]) };
  console.log(JSON.stringify(out));
  return out;
}
