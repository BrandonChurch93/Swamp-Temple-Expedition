// Third reading: the blade's swings, the light, the alligator's place. Writes nothing itself.
import { playWhole } from './entry.ts';
import { middleOf } from '../../src/perform/whole.ts';
import { alligatorNumbers } from '../../src/creatures/alligator/rig.ts';
import { worldOf } from '../../src/perform/perform-node.ts';
import type { WorldState } from '../../src/walk/contract.ts';

export function playBlade(root: string) {
  const world = worldOf(root);
  const n = alligatorNumbers(world);
  const r3 = (v: readonly number[]): number[] => v.map((c) => Math.round(c * 1000) / 1000);
  const swings: { from: number; to: number; hand: string; topMps: number }[] = [];
  let open: { from: number; to: number; hand: string; topMps: number } | null = null;
  const light: { t: number; v: string }[] = [];
  let lastLight = '';
  const gators: { t: number; at: number[][]; deep: number[] }[] = [];
  const lantern: { t: number; y: number; place: string; feetY: number }[] = [];
  const keep = (state: WorldState): undefined => {
    const s = state.slots as Record<string, unknown>;
    const hands = s.hands as { blade: { speedMps: number; swings: boolean; hand: string } | null; light: { at: number[]; up: boolean; hand: string } | null; things: Record<string, { place: string; pose: { p: number[] } | null }> };
    if (hands.blade?.swings) { if (open) { open.to = state.tick; open.topMps = Math.max(open.topMps, hands.blade.speedMps); } else { open = { from: state.tick, to: state.tick, hand: hands.blade.hand, topMps: hands.blade.speedMps }; swings.push(open); } } else open = null;
    const lv = hands.light ? `${hands.light.hand} ${hands.light.up ? 'up' : 'not up'}` : 'none';
    if (lv !== lastLight) { lastLight = lv; light.push({ t: state.tick, v: lv }); }
    if (state.tick % 10 === 0) {
      const a = (s.alligator as { animals: Parameters<typeof middleOf>[0][] }).animals;
      gators.push({ t: state.tick, at: a.map((x) => r3(middleOf(x, n))), deep: a.map((x) => x.deepM) });
      const l = hands.things.lantern;
      lantern.push({ t: state.tick, y: l.pose ? Math.round(l.pose.p[1] * 1000) / 1000 : NaN, place: l.place, feetY: state.walker.feet[1] });
    }
    return undefined;
  };
  const got = playWhole(root, keep);
  return { swings, light, gators, lantern, ticks: got.ticks };
}
