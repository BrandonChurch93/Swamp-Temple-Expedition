// Reads only. On engine's branch (the boat not mended there): the walker who stands still at the boat's side with W held. Do the arrows, A and D free him?
import { DesktopDevice, keyTurnPerTick } from '../../../../src/capture/desktop.ts';
import { desktopNumbersOf } from '../../../../src/walk/person.ts';
import { readWalkSources } from '../../../../src/walk/sources-node.ts';
import { makeWorld, makeState, stepState } from '../../../../src/walk/state.ts';
import { gatherSystems } from '../../../../src/walk/systems.ts';
export function run(root: string): unknown {
  const sources = readWalkSources(root);
  const world: any = makeWorld(sources, gatherSystems());
  // The page's own device has the turn of a key (src/capture/interface.ts, line 563); the node's numbers lack it, so it is added here as the page adds it.
  const cfg: any = sources.config;
  const n: any = { ...desktopNumbersOf(world), keyTurnDegreesPerTick: keyTurnPerTick(cfg.walk.turn.smoothDegreesPerSecond, cfg.clock.tickHz) }; const r = (v: number) => +v.toFixed(3);
  const out: any = { numbers: n, rows: [] };
  const BOAT = 'landing.boat';
  const play = (name: string, startPx: number, keys: string[], holdTicks: number | null) => {
    const dev: any = new DesktopDevice(n);
    let s: any = makeState(world, sources.config.seed, 'start');
    if (startPx) dev.mouseMove(startPx, 0);
    const tick = () => { s = stepState(world, s, dev.take()).state; };
    for (let k = 0; k < 1000; k++) { if (k === 22) dev.key('KeyW', true); tick(); }
    const stood = { at: s.walker.table.at, feet: s.walker.feet.map(r), yaw: r(s.walker.rig.yawDeg) };
    for (const c of keys) dev.key(c, true);
    let freeAfter: number | null = null; let yawFree: number | null = null;
    for (let k = 1; k <= 600; k++) { if (holdTicks !== null && k === holdTicks + 1) for (const c of keys) dev.key(c, false); tick(); if (freeAfter === null && s.walker.table.at !== BOAT) { freeAfter = k; yawFree = r(s.walker.rig.yawDeg); } }
    const row = { name, stood, keys: ['KeyW (held throughout)', ...keys], keysHeldTicks: holdTicks ?? 'to the end', freedAfterTicks: freeAfter, yawWhenFreed: yawFree, end: { at: s.walker.table.at, feet: s.walker.feet.map(r), yaw: r(s.walker.rig.yawDeg) } };
    out.rows.push(row); console.log(JSON.stringify(row));
  };
  for (const [spot, px] of [['right side, view untouched', 0], ['left side, view 10 degrees to the left of the start', -83]] as [string, number][]) {
    play(`${spot}: W alone`, px, [], null);
    for (const t of [null, 2, 4, 7, 10, 20, 40]) play(`${spot}: ArrowLeft`, px, ['ArrowLeft'], t);
    for (const t of [null, 2, 4, 7, 10, 20, 40]) play(`${spot}: ArrowRight`, px, ['ArrowRight'], t);
    play(`${spot}: KeyA`, px, ['KeyA'], null); play(`${spot}: KeyA 20 ticks`, px, ['KeyA'], 20);
    play(`${spot}: KeyD`, px, ['KeyD'], null); play(`${spot}: KeyD 20 ticks`, px, ['KeyD'], 20);
  }
  return out;
}
