// Reads only; draws no picture; writes nothing to the repo. Ropes 2 and 3 by the desktop's own device, in node: the recorded person
// (person-calls.json) is played to the tick the first rope is cut (logrun.cut1); then (a) from the far edge of the sill's place the
// main hand, machete in it, is swept at its farthest reach; (b) from beside the fallen first log (logrun.logs1) the same.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DesktopDevice } from '../../../../src/capture/desktop.ts';
import { desktopNumbersOf } from '../../../../src/walk/person.ts';
import { readWalkSources } from '../../../../src/walk/sources-node.ts';
import { makeWorld, makeState, stepState } from '../../../../src/walk/state.ts';
import { gatherSystems } from '../../../../src/walk/systems.ts';
import { reachOf } from '../../../../src/scenes/logrun/system.ts';

export function run(root: string): unknown {
  const sources = readWalkSources(root);
  const world: any = makeWorld(sources, gatherSystems());
  const rec = JSON.parse(readFileSync(resolve(root, 'out/work/near/play/person-calls.json'), 'utf8'));
  const dev: any = new DesktopDevice(desktopNumbersOf(world));
  let s: any = makeState(world, rec.seed, rec.preset);
  const r = (v: number) => +v.toFixed(3);
  const seen: Record<string, number> = {};
  const tick = (n = 1) => { for (let k = 0; k < n; k++) { const st = stepState(world, s, dev.take()); s = st.state; for (const e of st.events as any[]) { const key = e.kind === 'table' ? `table ${e.act ?? ''} ${e.event ? JSON.stringify(e.event).slice(0, 80) : ''}` : e.kind === 'refused' ? `refused ${JSON.stringify(e).slice(0, 120)}` : e.kind === 'setBack' ? `setBack ${e.id}` : e.kind; seen[key] = (seen[key] ?? 0) + 1; } } };
  for (const c of rec.calls) {
    if (c[0] === 't') { tick(); if (s.walker.table.at === 'logrun.cut1') break; }
    else if (c[0] === 'k') dev.key(c[1], c[2] === 1); else if (c[0] === 'm') dev.mouseMove(c[1], c[2]); else if (c[0] === 'w') dev.wheel(c[1]); else if (c[0] === 'p') dev.press(c[1]);
  }
  for (const code of [...dev.down]) dev.key(code, false);
  for (const k of Object.keys(seen)) delete seen[k];
  const out: any = {};
  const w = () => s.walker;
  const hands = () => (s.slots.hands as any);
  const here = () => ({ tick: s.tick, at: w().table.at, feet: w().feet.map(r), yaw: r(w().rig.yawDeg), hand: w().hands.main.p.map(r), holds: hands()?.hands?.main?.holds ?? null, down: (s.slots.logrun as any).down, aim: { ...dev.aim.main } });
  out.afterFirstCut = here();
  // Face down the hall (-z): turn by the mouse until W moves the feet straight to -z.
  const face = () => {
    for (let n = 0; n < 40; n++) {
      const a = w().feet; dev.key('KeyW', true); tick(2); dev.key('KeyW', false); const b = w().feet; tick(1);
      const [dx, dz] = [b[0] - a[0], b[2] - a[2]]; if (Math.hypot(dx, dz) < 1e-6) return 'no step';
      const err = Math.atan2(dx, -dz) * 180 / Math.PI; if (Math.abs(err) < 0.2) return 'faced';
      const yaw0 = w().rig.yawDeg; dev.mouseMove(1, 0); tick(1); const per = (((w().rig.yawDeg - yaw0) % 360) + 540) % 360 - 180; dev.mouseMove(-1, 0); tick(1);
      // one pixel turns `per` degrees of yaw; try the sign that lessens the error
      const px = Math.round(err / Math.abs(per || 0.12)); dev.mouseMove(px, 0); tick(1);
      const a2 = w().feet; dev.key('KeyW', true); tick(2); dev.key('KeyW', false); const b2 = w().feet; tick(1);
      const err2 = Math.atan2(b2[0] - a2[0], -(b2[2] - a2[2])) * 180 / Math.PI;
      if (Math.abs(err2) > Math.abs(err)) { dev.mouseMove(-2 * px, 0); tick(1); }
    }
    return 'not faced';
  };
  const go = (key: string, done: () => boolean, most = 900) => { dev.key(key, true); let n = 0; while (!done() && n < most && w().table.at.startsWith('logrun')) { tick(1); n++; } dev.key(key, false); tick(1); return n; };
  // The sweep: the main hand out as far as the wheel takes it, then swung over yaw and pitch; what the hand and the table do.
  const sweep = (name: string) => {
    const before = w().table.at; const mark = { ...seen };
    dev.key('KeyE', true);
    const far0 = dev.aim.main.reachM; for (let k = 0; k < 40; k++) dev.wheel(1); tick(1); const up = dev.aim.main.reachM; for (let k = 0; k < 80; k++) dev.wheel(-1); tick(1); const dn = dev.aim.main.reachM;
    if (up > dn) { for (let k = 0; k < 80; k++) dev.wheel(1); tick(1); }
    let minZ = Infinity; let at: any = null; let maxY = -Infinity; const states = new Set<string>([before]);
    const note = () => { const p = w().hands.main.p; if (p[2] < minZ) { minZ = p[2]; at = { hand: p.map(r), aim: { ...dev.aim.main }, feet: w().feet.map(r) }; } maxY = Math.max(maxY, p[1]); states.add(w().table.at); };
    // slow rows, then fast swings
    for (const stepPx of [25, 150]) for (let row = 0; row < 14; row++) {
      for (let k = 0; k < Math.round(1200 / stepPx); k++) { dev.mouseMove(stepPx, 0); tick(1); note(); }
      for (let k = 0; k < Math.round(2400 / stepPx); k++) { dev.mouseMove(-stepPx, 0); tick(1); note(); }
      for (let k = 0; k < Math.round(1200 / stepPx); k++) { dev.mouseMove(stepPx, 0); tick(1); note(); }
      dev.mouseMove(0, row < 7 ? -100 : 100); tick(1); note();
      if (row === 6) { dev.mouseMove(0, 700); tick(1); }
    }
    dev.key('KeyE', false); tick(1);
    const news: Record<string, number> = {}; for (const [k, v] of Object.entries(seen)) if (v !== (mark[k] ?? 0)) news[k] = v - (mark[k] ?? 0);
    const reach = reachOf(s.slots.logrun as any, world).map((x: any) => ({ id: x.id, nearestZ: r(x.shape.centre[2] + x.shape.size[2] / 2), lowestY: r(x.shape.centre[1] - x.shape.size[1] / 2) }));
    out[name] = { stateBefore: before, statesDuring: [...states], reachM: { was: r(far0), most: r(Math.max(up, dn)), least: r(Math.min(up, dn)) }, handFarthest: at, handHighestY: r(maxY), ropesLeft: reach, handShortOfNearestRopeM: reach.length ? r(minZ - reach[0].nearestZ) : null, bladeAndGripM: 0.45 + 0.14, events: news, end: here() };
  };
  out.faced = face();
  // (a) to the far edge of the sill's place (z -1.0), not over it.
  out.walkedTicksA = go('KeyW', () => w().feet[2] <= -0.93);
  out.atEdge = here();
  sweep('a: from the far edge of the sill place, in ' + w().table.at);
  // (b) to the wall line and on beside the fallen first log.
  out.faced2 = face();
  out.side = go('KeyD', () => Math.abs(w().feet[0]) >= 1.0);
  if (Math.abs(w().feet[0]) < 0.9) out.side2 = go('KeyA', () => Math.abs(w().feet[0]) >= 1.0);
  out.atWall = here();
  out.walkedTicksB = go('KeyW', () => w().feet[2] <= -3.0);
  out.besideLog1 = here();
  sweep('b: from beside the fallen first log, in ' + w().table.at);
  console.log(JSON.stringify(out, null, 1));
  return out;
}
