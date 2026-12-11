// A scratch probe for note n3848, by node only: where the performer's whole take walks while the round door follows
// him, in the escape as it was (no steering side), and how near that way comes to the side. No part of the repo.
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { buildOf } from '../src/perform/numbers.ts';
import { perform } from '../src/perform/take.ts';
import type { System, World } from '../src/walk/contract.ts';
import { gapOrDepth } from '../src/walk/geometry.ts';
import { readWalkSources } from '../src/walk/sources-node.ts';
import { makeWorld } from '../src/walk/state.ts';
import { gatherSystems } from '../src/walk/systems.ts';
import { shutRows } from '../src/scenes/gate/system.ts';
import { gapSteer, GAP_STEER, system } from '../src/scenes/escape/system.ts';

const LONG_MS = 60 * 60 * 1000;
const ROOT = resolve(__dirname, '..');

describe('note n3848: the way of the take at the round door', () => {
  it('prints it', { timeout: LONG_MS }, () => {
    const sources = readWalkSources(ROOT);
    const cfg = sources.config as unknown as { seed: number };
    const all = gatherSystems() as System[];
    const without: System[] = all.map((s) => (s.name !== system.name ? s : { ...s, moving: (slot: unknown, tick: number, w: World) => { const m = s.moving!(slot as never, tick, w); return { ...m, shapes: m.shapes.filter((x) => x.id !== GAP_STEER) }; } }));
    const bare = makeWorld(sources as Parameters<typeof makeWorld>[0], without);
    const steer = gapSteer(makeWorld(sources as Parameters<typeof makeWorld>[0], all)).shape;
    const follows = shutRows(bare).follows;
    const out: string[] = [];
    let least = Infinity; let leastAt = ''; let n = 0; let ticks = 0;
    const watch = (_was: unknown, inputs: unknown, state: unknown): void => {
      ticks += 1;
      const s = state as { tick: number; slots: Record<string, { at: string }>; walker: { feet: number[]; rig: { yawDeg: number } } };
      if (s.slots.escape?.at !== follows) return;
      const [x, , z] = s.walker.feet;
      const gap = gapOrDepth(steer, x, z);
      if (gap < least) { least = gap; leastAt = `tick ${s.tick} x ${x.toFixed(3)} z ${z.toFixed(3)}`; }
      if (z > -2.2 && n++ % 4 === 0) out.push(`${s.tick}: ${x.toFixed(3)} ${z.toFixed(3)} yaw ${s.walker.rig.yawDeg.toFixed(0)} gap ${gap.toFixed(3)}`);
    };
    const told = perform(bare, buildOf(bare).wholeTake, cfg.seed, watch as never, () => {}).told as { acts: number; of: number; endedIn: string } | null;
    console.log(`N3848 PATH ticks ${ticks}; acts ${told?.acts} of ${told?.of}; least gap to the side ${least.toFixed(4)} m at ${leastAt}`);
    console.log('N3848 PATH ' + out.join(' | '));
    expect(told?.acts).toBe(told?.of);
  });
});
