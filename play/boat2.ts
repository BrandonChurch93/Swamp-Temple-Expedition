// Reads only. After the mend: who comes to the dock by W alone, at which headings, from which tick.
import { DesktopDevice } from '../../../../src/capture/desktop.ts';
import { desktopNumbersOf } from '../../../../src/walk/person.ts';
import { readWalkSources } from '../../../../src/walk/sources-node.ts';
import { makeWorld, makeState, stepState } from '../../../../src/walk/state.ts';
import { gatherSystems } from '../../../../src/walk/systems.ts';
export function run(root: string): unknown {
  const sources = readWalkSources(root);
  const world: any = makeWorld(sources, gatherSystems());
  const n = desktopNumbersOf(world); const r = (v: number) => +v.toFixed(3);
  const out: any = { rows: [] };
  for (const [preset, from] of [['start', 0], ['start', 22], ['start', 300], ['start', 600], ['start', 620], ['landing', 0]] as [string, number][]) {
    for (const yaw of [null, 0, -5, 5, -10, 10, -15, 15, -20, 20, -30, 30, -45, 45]) {
      const dev: any = new DesktopDevice(n);
      let s: any = makeState(world, sources.config.seed, preset);
      if (yaw !== null) dev.mouseMove(-(yaw - s.walker.rig.yawDeg) / n.mouseDegreesPerPixel, 0);
      let off: number | null = null;
      for (let k = 0; k < 1500; k++) { if (k === from) dev.key('KeyW', true); s = stepState(world, s, dev.take()).state; if (off === null && s.walker.table.at !== 'landing.boat') off = s.tick; }
      const row = { preset, wFromTick: from, yaw: r(s.walker.rig.yawDeg), at: s.walker.table.at, offBoatAtTick: off, feet: s.walker.feet.map(r) };
      out.rows.push(row); console.log(JSON.stringify(row));
    }
  }
  return out;
}
