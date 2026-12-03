// Stand-in logs for the test of the three logs, until the unit's own swing stands in src/scenes/logrun/: the
// corridor of world/layout.json as plain colliders, and three logs with the shape of the spiked log seen from
// above, swinging as the test's swing says. A stand-in, flagged by this file's name: never drawn, never shown as built.
import type { Ground, Moving, Shape, System } from './contract.ts';
import { logShape, shapeOfSolid, swingAt, type LogRun, type Swing } from './logline.ts';
import { topOf } from './geometry.ts';

export const TEST_LOGS = { name: 'test logs', sillSideM: 3 } as const;

/** The corridor and its swinging logs as one system. The logs swing on whatever the walker does: their place is a function of the tick alone. */
export function standInLogs(run: LogRun, swing: Swing = run.swing): System<null> {
  const b = run.area.bounds;
  if (!b) throw new Error('The stand-in logs: the area has no bounds in world/layout.json.');
  const sill = run.row.point;
  const span = (nearZ: number, farZ: number): Shape => ({ kind: 'box', centre: [(b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2, (nearZ + farZ) / 2], size: [b.max[0] - b.min[0], b.max[1] - b.min[1], nearZ - farZ], turnYDeg: 0 });
  const ground: Ground = {
    floors: [
      ...run.area.solids.filter((s) => s.kind === 'floor' && !s.moves && s.size !== undefined).map((s) => ({ id: s.name, shape: shapeOfSolid(s) })),
      // The sill lies outside the corridor's box: a slab of the test's own under it, its top at the sill's height.
      { id: 'test sill', shape: { kind: 'box', centre: [sill[0], sill[1] - 0.5, sill[2]], size: [TEST_LOGS.sillSideM, 1, TEST_LOGS.sillSideM], turnYDeg: 0 } },
    ],
    solids: run.area.solids.filter((s) => (s.kind === 'wall' || s.kind === 'pillar') && !s.moves && s.size !== undefined).map((s) => ({ id: s.name, shape: shapeOfSolid(s) })),
    waters: [],
    // Beside the logs from the corridor's mouth to the far face of the piers; past them from there on.
    places: [{ state: run.beside, shape: span(b.max[2], run.pierFarZ) }, { state: run.past, shape: span(run.pierFarZ, b.min[2]) }],
  };
  if (!ground.floors.some((f) => Math.abs(topOf(f.shape) - sill[1]) < 1e-9)) throw new Error('The stand-in logs: no floor of the corridor lies at the height of the sill.');
  return {
    name: TEST_LOGS.name,
    ground: () => ground,
    make: () => null,
    step: (slot) => slot,
    moving: (_slot, tick, world): Moving => ({
      shapes: run.logs.map((log, i) => ({ id: log.name, shape: logShape(log, swing.spikeReachM, swingAt(swing, i, tick * world.tickSeconds)), solid: false, touch: true })),
      waters: [],
      floors: [],
    }),
  };
}
