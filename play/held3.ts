// Reads only (the way kept only inside AREAS). A person who walks wrong in the near half: is he held anywhere for good?
// The performer's whole take gives the way. Every EVERY ticks of it, while the table stands in the near half, a
// person takes over with the desktop's device: turns by the mouse, holds W until he stands (or is set back), and
// then walks back to the performer's way by mouse and W, stepping aside (A, D) or back (S) where he stands still.
import * as desk from '../../../../src/capture/desktop.ts';
import { desktopNumbersOf } from '../../../../src/walk/person.ts';
import { readWalkSources } from '../../../../src/walk/sources-node.ts';
import { makeWorld, stepState } from '../../../../src/walk/state.ts';
import { gatherSystems } from '../../../../src/walk/systems.ts';
import { buildOf } from '../../../../src/perform/numbers.ts';
import { perform } from '../../../../src/perform/take.ts';
export function run(root: string): unknown {
  const sources = readWalkSources(root);
  const world: any = makeWorld(sources, gatherSystems());
  const d: any = desk; const n: any = desktopNumbersOf(world);
  const r = (v: number) => +v.toFixed(3);
  const EVERY = Number(process.env.EVERY ?? 300); const TURNS = (process.env.TURNS ?? '0,45,-45,90,-90,135,-135,180').split(',').map(Number);
  const AREAS = (process.env.AREAS ?? 'landing,boardwalk,crossing,causeway,gate,logrun').split(',');
  const END = process.env.END ?? 'roots';
  const way: { tick: number; at: string; feet: number[] }[] = []; const forks: { tick: number; state: any }[] = [];
  let tick = 0; let done = false; const t0 = Date.now();
  perform(world, buildOf(world).wholeTake, sources.config.seed, (_was: any, _inputs: any, state: any) => {
    tick += 1; if (done) return;
    const at: string = state.walker.table.at; const area = at.split('.')[0];
    if (area === END) { done = true; return; }
    if (tick % 10 === 0 && AREAS.includes(area)) way.push({ tick, at, feet: [...state.walker.feet] });
    if (tick % EVERY === 0 && AREAS.includes(area)) forks.push({ tick, state });
  });
  console.log(JSON.stringify({ takeTicks: tick, wayPoints: way.length, forks: forks.length, lastWay: way[way.length - 1], ms: Date.now() - t0, numbers: n }));
  const wrap = (deg: number) => ((((deg % 360) + 540) % 360) - 180);
  const near = (f: number[]) => { let best = Infinity; let bi = -1; for (let i = 0; i < way.length; i++) { const w = way[i].feet; if (Math.abs(w[1] - f[1]) > 0.4) continue; const q = Math.hypot(w[0] - f[0], w[2] - f[2]); if (q < best) { best = q; bi = i; } } return { d: best, i: bi }; };
  const rows: any[] = []; let ticks = 0; const t1 = Date.now(); const count: Record<string, number> = {};
  for (const fork of forks) for (const turn of TURNS) {
    const dev: any = new d.DesktopDevice(n); let s: any = fork.state; let back = 0; let still = 0; let k = 0;
    const trail: number[][] = []; const step = () => { const got: any = stepState(world, s, dev.take()); s = got.state; ticks += 1; back += (got.events ?? []).filter((e: any) => e.kind === 'setBack').length; const f = s.walker.feet; trail.push([f[0], f[2]]); if (trail.length > 31) trail.shift(); const o = trail[0]; still = trail.length > 30 && Math.hypot(f[0] - o[0], f[2] - o[1]) < 0.05 ? 30 : 0; };
    if (turn) dev.mouseMove(Math.round(-turn / n.mouseDegreesPerPixel), 0);
    dev.key('KeyW', true);
    for (; k < 900 && still < 30 && !back; k++) step();
    dev.key('KeyW', false);
    const stood = { at: s.walker.table.at, feet: s.walker.feet.map(r), ticks: k, off: r(near(s.walker.feet).d) };
    let how = back ? 'set back' : stood.off < 0.5 ? 'on the way' : '';
    let tries = 0; let j = 0;
    if (!how) {
      // back to the way: the mouse turns him to the nearest point of it, W walks; where he stands still, a key frees him
      const wiggles: [string, number][] = [['KeyA', 45], ['KeyD', 90], ['KeyS', 45], ['KeyA', 120], ['KeyD', 240], ['KeyS', 120]];
      dev.key('KeyW', true); still = 0; trail.length = 0;
      for (; j < 1500 && !how; j++) {
        const f = s.walker.feet; const to = near(f); if (to.d < 0.5) { how = 'back on the way'; break; } if (back) { how = 'set back on the way back'; break; }
        const aim = to.i < 0 ? f : way[Math.min(way.length - 1, to.i)].feet;
        const err = wrap(Math.atan2(-(aim[0] - f[0]), -(aim[2] - f[2])) * 180 / Math.PI - s.walker.rig.yawDeg);
        const px = Math.round(-Math.max(-8, Math.min(8, err)) / n.mouseDegreesPerPixel); if (px) dev.mouseMove(px, 0);
        step();
        if (still >= 30) { if (tries >= wiggles.length) break; const [key, hold] = wiggles[tries++]; dev.key('KeyW', false); dev.key(key, true); for (let q = 0; q < hold; q++) step(); dev.key(key, false); dev.key('KeyW', true); still = 0; trail.length = 0; }
      }
      dev.key('KeyW', false);
      if (!how) how = 'HELD';
    }
    count[how] = (count[how] ?? 0) + 1;
    const row = { forkTick: fork.tick, forkAt: fork.state.walker.table.at, forkFeet: fork.state.walker.feet.map(r), yaw: r(fork.state.walker.rig.yawDeg), turn, stood, how, tries, backTicks: j, end: { at: s.walker.table.at, feet: s.walker.feet.map(r), off: r(near(s.walker.feet).d) } };
    rows.push(row); if (how === 'HELD' || tries > 0) console.log(JSON.stringify(row));
  }
  console.log(JSON.stringify({ count, rows: rows.length, ticks, ms: Date.now() - t1 }));
  return { count, rows };
}
