// The first reading of the whole take for cut/SHOTS.md, by the second walk lists builder: a row a tick. Writes nothing itself.
import { names, worldOf } from '../../src/perform/perform-node.ts';
import { perform } from '../../src/perform/take.ts';
import type { TickInputs, WorldState } from '../../src/walk/contract.ts';

export interface Row { t: number; at: string; tools: string; x: number; y: number; z: number; yaw: number; gait: string; depth: number; under: boolean; gm: boolean; go: boolean; hm: number[]; ho: number[]; head: number[] }

export function playWhole(root: string, keep: (state: WorldState) => unknown = () => undefined) {
  const world = worldOf(root);
  const known = names(root);
  const rows: Row[] = [];
  const kept: { t: number; what: unknown }[] = [];
  const r3 = (v: readonly number[]): number[] => v.map((c) => Math.round(c * 1000) / 1000);
  const see = (_was: WorldState, _inputs: TickInputs, state: WorldState): void => {
    const w = state.walker;
    rows.push({ t: state.tick, at: w.table.at, tools: Object.entries(w.table.tools).map(([k, v]) => `${k}=${v}`).join(','), x: r3(w.feet)[0], y: r3(w.feet)[1], z: r3(w.feet)[2], yaw: Math.round(w.rig.yawDeg * 10) / 10, gait: w.gait, depth: Math.round(w.depthM * 1000) / 1000, under: w.headUnder === true, gm: w.grip.main, go: w.grip.other, hm: r3(w.hands.main.p), ho: r3(w.hands.other.p), head: r3(w.head.p) });
    const k = keep(state);
    if (k !== undefined) kept.push({ t: state.tick, what: k });
  };
  const run = perform(world, known.wholeTake, world.sources.config.seed, see);
  return { known, rows, kept, events: run.played.events, stood: run.played.stood, told: run.told, report: run.report, lines: run.lines, areas: run.take.areas, frames: run.take.take.frames, seed: run.take.take.seed, preset: run.take.take.preset, ticks: run.played.ticks, slotNames: Object.keys(run.played.state.slots), tickSeconds: world.tickSeconds, lastSlots: run.played.state.slots };
}
