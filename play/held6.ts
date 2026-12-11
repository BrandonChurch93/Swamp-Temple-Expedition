// Reads only. The four the finer probe did not call back, in the shallows left of the causeway's steps: does a walk round the fallen head bring him back?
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
  const CASES: [number, number][] = [[6720, 45], [6960, 15], [7200, 30], [7320, 90]];
  const way: number[][] = []; const forks = new Map<number, any>(); let tick = 0; const END = new Error('end');
  try { perform(world, buildOf(world).wholeTake, sources.config.seed, (_w: any, _i: any, state: any) => { tick += 1; if (tick % 10 === 0) way.push([...state.walker.feet]); if (CASES.some((c) => c[0] === tick)) forks.set(tick, state); if (tick > 16010) throw END; }); } catch (e) { if (e !== END) throw e; }
  const wrap = (deg: number) => ((((deg % 360) + 540) % 360) - 180);
  const near = (f: number[]) => { let best = Infinity; let bi = -1; for (let i = 0; i < way.length; i++) { const w = way[i]; if (Math.abs(w[1] - f[1]) > 0.4) continue; const q = Math.hypot(w[0] - f[0], w[2] - f[2]); if (q < best) { best = q; bi = i; } } return { d: best, i: bi }; };
  const rows: any[] = [];
  for (const [ft, turn] of CASES) {
    const dev: any = new d.DesktopDevice(n); let s: any = forks.get(ft); let back = 0;
    const step = () => { const got: any = stepState(world, s, dev.take()); s = got.state; back += (got.events ?? []).filter((e: any) => e.kind === 'setBack').length; };
    const toward = (aim: number[]) => { const f = s.walker.feet; const err = wrap(Math.atan2(-(aim[0] - f[0]), -(aim[2] - f[2])) * 180 / Math.PI - s.walker.rig.yawDeg); const px = Math.round(-Math.max(-8, Math.min(8, err)) / n.mouseDegreesPerPixel); if (px) dev.mouseMove(px, 0); };
    dev.mouseMove(Math.round(-turn / n.mouseDegreesPerPixel), 0); dev.key('KeyW', true);
    for (let k = 0; k < 900; k++) step();
    const stood = s.walker.feet.map(r);
    // first as the probe did: straight at the way, 600 ticks (he ends in the corner)
    for (let k = 0; k < 600; k++) { toward(way[near(s.walker.feet).i]); step(); }
    const corner = s.walker.feet.map(r); const cornerOff = r(near(s.walker.feet).d);
    // then round the fallen head: W held, the mouse alone steers him to three places of the bed and then at the way again
    const legs: any[] = [];
    for (const p of [[-5.0, 21.9], [-5.0, 24.4], [0.3, 24.4]]) { let k = 0; for (; k < 900 && Math.hypot(s.walker.feet[0] - p[0], s.walker.feet[2] - p[1]) > 0.3; k++) { toward([p[0], 0, p[1]]); step(); } legs.push({ to: p, ticks: k, feet: s.walker.feet.map(r) }); }
    let k = 0; for (; k < 900 && near(s.walker.feet).d >= 0.5; k++) { toward(way[near(s.walker.feet).i]); step(); }
    const row = { forkTick: ft, turn, stood, corner, cornerOff, legs, backTicks: k, end: { at: s.walker.table.at, feet: s.walker.feet.map(r), off: r(near(s.walker.feet).d) }, setBacks: back };
    rows.push(row); console.log(JSON.stringify(row));
  }
  return { rows };
}
