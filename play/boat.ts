// Reads only; draws no picture; writes nothing to the repo. The boat (n3834): a person at the desktop's own device who holds W from the
// first tick (or from tick 22), at the start's heading and turned by the mouse to either side. Does he come to landing.dock; if not, where
// he stands, what stops him there, and what frees him.
import { DesktopDevice } from '../../../../src/capture/desktop.ts';
import { desktopNumbersOf } from '../../../../src/walk/person.ts';
import { readWalkSources } from '../../../../src/walk/sources-node.ts';
import { makeWorld, makeState, stepState } from '../../../../src/walk/state.ts';
import { gatherSystems } from '../../../../src/walk/systems.ts';

export function run(root: string, only?: string): unknown {
  const sources = readWalkSources(root);
  const world: any = makeWorld(sources, gatherSystems());
  const r = (v: number) => +v.toFixed(3);
  const out: any = { rows: [] };
  const play = (name: string, px: number, from: number, ticks: number, after?: (dev: any, tick: (n: number) => void, s: () => any) => void) => {
    const dev: any = new DesktopDevice(desktopNumbersOf(world));
    let s: any = makeState(world, sources.config.seed, 'start');
    const yaw0 = s.walker.rig.yawDeg;
    const kinds: Record<string, number> = {}; let dockAt: number | null = null; let stillFrom: number | null = null; let lastFeet = s.walker.feet; const trace: any[] = [];
    const tick = (n: number) => { for (let k = 0; k < n; k++) { const st = stepState(world, s, dev.take()); s = st.state; for (const e of st.events as any[]) kinds[e.kind === 'setBack' ? 'setBack ' + e.id : e.kind] = (kinds[e.kind === 'setBack' ? 'setBack ' + e.id : e.kind] ?? 0) + 1;
      const f = s.walker.feet; const moved = Math.hypot(f[0] - lastFeet[0], f[1] - lastFeet[1], f[2] - lastFeet[2]); if (moved < 1e-6) { if (stillFrom === null) stillFrom = s.tick; } else stillFrom = null; lastFeet = f;
      if (dockAt === null && s.walker.table.at !== 'landing.boat') dockAt = s.tick;
      if (s.tick % 100 === 0) trace.push([s.tick, s.walker.table.at, ...f.map(r)]); } };
    if (px !== 0) dev.mouseMove(px, 0);
    tick(from); dev.key('KeyW', true); tick(ticks - from);
    const row: any = { name, mousePx: px, wFromTick: from, yawStart: r(yaw0), yaw: r(s.walker.rig.yawDeg), ticks: s.tick, at: s.walker.table.at, leftBoatAtTick: dockAt, feet: s.walker.feet.map(r), stillSinceTick: stillFrom, gait: s.walker.gait ?? null, events: kinds, rides: JSON.stringify(s.walker.rides ?? s.walker.on ?? null).slice(0, 160) };
    if (after && s.walker.table.at === 'landing.boat') { const freed: any[] = []; (row.freedBy = freed); after(dev, tick, () => s); }
    row.trace = trace.filter((_, i) => i % 2 === 1).slice(0, 8);
    out.rows.push(row);
    console.log(JSON.stringify({ ...row, trace: undefined }));
    return { row, s, dev, tick };
  };
  if (!only || only === 'first') {
    for (const from of [0, 22]) for (const px of [0, -42, 42, -83, 83, -167, 167]) play(`W from tick ${from}, mouse ${px} px`, px, from, 1500);
    play('W only at the boat\'s rest (from tick 620)', 0, 620, 1500);
  }
  return out;
}
