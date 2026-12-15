// The logs as they swing, seen from the sill: where each log's middle lies from an eye, tick by tick. Writes nothing.
import { worldOf } from '../../src/perform/perform-node.ts';
import { logRunOf, logShape, swingAt } from '../../src/walk/logline.ts';
export function logs(root: string, from: number, to: number, step: number, eye: [number, number, number]) {
  const world = worldOf(root);
  const run = logRunOf(world.sources);
  const out: unknown[] = [{ swing: run.swing, logs: run.logs.map((l) => ({ centre: l.centre, size: l.size, length: (l as { length?: number }).length })), line: run.line, sill: run.row.point }];
  for (let t = from; t <= to; t += step) {
    out.push({ t, logs: run.logs.map((l, i) => { const s = logShape(l, run.swing.spikeReachM, swingAt(run.swing, i, t * world.tickSeconds)); const d = [s.centre[0] - eye[0], s.centre[1] - eye[1], s.centre[2] - eye[2]]; return { x: +s.centre[0].toFixed(2), yaw: +(Math.atan2(-d[0], -d[2]) * 180 / Math.PI).toFixed(1), pitch: +(Math.atan2(d[1], Math.hypot(d[0], d[2])) * 180 / Math.PI).toFixed(1), far: +Math.hypot(d[0], d[2]).toFixed(2) }; }) });
  }
  return out;
}
