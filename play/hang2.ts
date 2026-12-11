// Reads only. The way out through the log run: the walker at the hall door (preset setback.escape.hallDoor: feet [0,0,-13], facing out),
// the logs that still hang hanging dead on the axis, the cut one lying. W held from the first tick; the keys and the mouse come once he has stood still 30 ticks. Is he held at a log, and what frees him?
import * as desk from '../../../../src/capture/desktop.ts';
import { desktopNumbersOf } from '../../../../src/walk/person.ts';
import { readWalkSources } from '../../../../src/walk/sources-node.ts';
import { makeWorld, makeState, stepState } from '../../../../src/walk/state.ts';
import { gatherSystems } from '../../../../src/walk/systems.ts';
export function run(root: string): unknown {
  const sources = readWalkSources(root);
  const world: any = makeWorld(sources, gatherSystems());
  const cfg: any = sources.config; const d: any = desk;
  const n: any = { ...desktopNumbersOf(world) };
  if (d.keyTurnPerTick && n.keyTurnDegreesPerTick === undefined) n.keyTurnDegreesPerTick = d.keyTurnPerTick(cfg.walk.turn.smoothDegreesPerSecond, cfg.clock.tickHz);
  const r = (v: number) => +v.toFixed(3);
  const out: any = { numbers: n, turnKeys: !!d.keyTurnPerTick, rows: [] };
  const PRESET = 'setback.escape.hallDoor';
  // play: W held throughout. startPx: mouse at tick 0. after: at tick `whenTick` (he stands at the log by then) keys go down for holdTicks (null: to the end), or the mouse moves px.
  const play = (name: string, startPx: number, whenTick0: number, keys: string[], holdTicks: number | null, px = 0, ticks = 2400) => {
    const dev: any = new d.DesktopDevice(n);
    let s: any = makeState(world, sources.config.seed, PRESET);
    if (startPx) dev.mouseMove(startPx, 0);
    dev.key('KeyW', true);
    let whenTick = -1; let before: any = null; const trail: any[] = []; let last = ''; const backs: any[] = []; let stood: any = null; let still = 0; let was = [0, 0, 0]; let through: number | null = null;
    for (let k = 0; k < ticks; k++) {
      if (whenTick < 0 && still >= 30) whenTick = k;
      if (k === whenTick) { stood = { at: s.walker.table.at, feet: s.walker.feet.map(r), yaw: r(s.walker.rig.yawDeg) }; for (const c of keys) dev.key(c, true); if (px) dev.mouseMove(px, 0); }
      if (holdTicks !== null && whenTick >= 0 && k === whenTick + holdTicks) for (const c of keys) dev.key(c, false);
      const got: any = stepState(world, s, dev.take()); s = got.state;
      for (const e of got.events ?? []) if (e.kind === 'setBack') { if (!backs.length) before = was.map(r); backs.push({ tick: k, id: e.id }); }
      const at = s.walker.table.at; if (at !== last) { trail.push([k, at, r(s.walker.feet[0]), r(s.walker.feet[2])]); last = at; }
      if (through === null && s.walker.feet[2] > -0.6) through = k;
      const f = s.walker.feet; still = Math.hypot(f[0] - was[0], f[2] - was[2]) < 1e-6 ? still + 1 : 0; was = [...f];
    }
    const row = { name, startPx, whenTick, feetBeforeFirstSetBack: before, keys, holdTicks, px, stoodAtWhen: stood, throughTheLogsAtTick: through, setBacks: backs.length, firstSetBack: backs[0] ?? null, end: { at: s.walker.table.at, feet: s.walker.feet.map(r), yaw: r(s.walker.rig.yawDeg), stillTicks: still }, trail: trail.slice(0, 14) };
    out.rows.push(row); console.log(JSON.stringify(row));
  };
  play('W alone', 0, 0, [], null);
  for (const deg of [5, 10, 20, 30, 45, 60, 90]) for (const sign of [1, -1]) play(`W, standing at the log the view turned ${sign * deg} deg by the mouse`, 0, 0, [], null, Math.round(-sign * deg / n.mouseDegreesPerPixel));
  for (const key of ['KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight']) for (const t of [10, 20, 40, 60, 90, 120, 180, null]) play(`W, standing at the log ${key} held ${t ?? 'to the end'}`, 0, 0, [key], t);
  play('W, standing at the log S held 60 then W on', 0, 0, ['KeyS'], 60);
  return out;
}
