// The fight runs from the spider's own drop (the deputy's notes n3870, point 2, and n3881, point 1, of Dec 10, 2026):
// nothing of it is timed by a tick of the take. Walk's person by mouse (src/walk/person.ts) is used as he is. Nothing
// is drawn; the world is the site's own, and the take is the whole take as the performer plays it.
//   Usual   walk's person beside the whole take fells the spider, and the spider sets him back nowhere.
//   Late    the same person beside the same take, which stands `OWN.lateTicks` longer before it cuts the webs: he
//           cuts the webs that many ticks after the take as it is, and fells the spider all the same, set back
//           nowhere; the spider drops as long after his cut as it does for the usual person.
//   Broken  the late take cut off before its first hit: the same person does not fell the spider, and the faults say so.
import { describe, expect, it, vi } from 'vitest';
import type { TickEvent, TickInputs, World } from '../../src/walk/contract.ts';
import { buildOf } from '../../src/perform/numbers.ts';
import { perform } from '../../src/perform/take.ts';
import { personFollows } from '../../src/walk/person.ts';
import { makeWorld } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { SLOW_TEST_MS } from '../../src/walk/testworld.ts';
import { SPIDER, spiderNumbers, type SpiderSlot } from '../../src/creatures/spider/rig.ts';
import { sources } from './hall.ts';

// No test of this file fails by the machine's time alone: it steps the world tick by tick.
vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

/** The tests' own: how long after the take the late person cuts the webs, in ticks (the lead's number), how long he is watched after the spider has fallen, and how little a hand moves in a tick to count as held. */
const OWN = { lateTicks: 600, afterTicks: 30, stillM: 0.001 } as const;

const world: World = makeWorld(sources, gatherSystems());
const n = spiderNumbers(world);
const seed = sources.config.seed;

/** What one person's run through the fight showed, by his own ticks. */
interface Seen {
  /** The tick the take came to the cut webs, and the tick he did. */
  takeCut: number | null;
  cut: number | null;
  /** The tick his spider left the webs. */
  drop: number | null;
  /** The tick the take came to the fallen spider, and the tick he did. */
  takeFell: number | null;
  fell: number | null;
  /** The hits of his the table took. */
  hits: number;
  /** His set-backs from the cut of the webs on, each by its obstacle. */
  setBacks: string[];
  ticks: number;
}

class Enough extends Error {}

/** Walk's person beside a list, watched from the landing until the spider has fallen for him and for the take, or the list ends. */
function fights(inputs: readonly TickInputs[], preset: string): Seen {
  const seen: Seen = { takeCut: null, cut: null, drop: null, takeFell: null, fell: null, hits: 0, setBacks: [], ticks: 0 };
  let after = 0;
  try {
    personFollows(world, seed, preset, inputs, {}, (take, his) => {
      seen.ticks++;
      const tick = seen.ticks;
      const [takeAt, at] = [take.state.walker.table.at, his.state.walker.table.at];
      const spider = his.state.slots[SPIDER] as SpiderSlot;
      if (takeAt === n.states.webs) seen.takeCut ??= tick;
      if (at === n.states.webs) seen.cut ??= tick;
      if (seen.cut !== null && spider.action !== 'webs') seen.drop ??= tick;
      if (takeAt === n.states.fallen) seen.takeFell ??= tick;
      if (at === n.states.fallen) seen.fell ??= tick;
      for (const e of his.events as TickEvent[]) {
        if (e.kind === 'table' && e.act === n.hit.act) seen.hits++;
        if (e.kind === 'setBack' && seen.cut !== null) seen.setBacks.push(e.id);
      }
      if (seen.fell !== null && seen.takeFell !== null && (after += 1) > OWN.afterTicks) throw new Enough();
    });
  } catch (e) {
    if (!(e instanceof Enough)) throw e;
  }
  return seen;
}

/** What is wrong with a run in which he should have felled the spider with no set-back. */
function faults(seen: Seen): string[] {
  const out: string[] = [];
  if (seen.cut === null) out.push('he never cuts the webs');
  if (seen.drop === null) out.push('his spider never leaves the webs');
  if (seen.fell === null) out.push(`he never comes to \`${n.states.fallen}\` (${seen.hits} hits taken)`);
  if (seen.setBacks.length > 0) out.push(`${seen.setBacks.length} set-backs: ${[...new Set(seen.setBacks)].join(', ')}`);
  return out;
}

const held = (a: TickInputs, b: TickInputs): boolean =>
  (['main', 'other'] as const).every((h) => a.grip[h] === b.grip[h] && Math.hypot(...a.hands[h].p.map((v, i) => v - b.hands[h].p[i])) < OWN.stillM);
const stands = (i: TickInputs): boolean => i.move.forward === 0 && i.move.right === 0 && i.turnDeg === 0;

/**
 * The take made late: before the tick `before` (counted from one) it stands `ticks` longer, at the last tick before
 * it at which its walker stands, does not turn and holds both hands where they were the tick before. That tick is
 * given again so many times; its index is handed back with the list.
 */
function madeLate(inputs: readonly TickInputs[], before: number, ticks: number): { inputs: TickInputs[]; at: number } {
  let at = before - 1;
  while (at > 0 && !(stands(inputs[at]) && stands(inputs[at - 1]) && held(inputs[at], inputs[at - 1]))) at--;
  if (at <= 0) throw new Error('The late take: its walker never stands with held hands before the cut of the webs.');
  return { inputs: [...inputs.slice(0, at), ...Array.from({ length: ticks }, () => inputs[at]), ...inputs.slice(at)], at };
}

describe('the fight runs from the spider\'s own drop: walk\'s person as he is, and one who cuts the webs late, both fell it', () => {
  const performed = perform(world, buildOf(world).wholeTake, seed);
  const inputs = performed.played.inputs;
  const preset = performed.list.preset;
  let usual: Seen;

  it('Usual: walk\'s person beside the whole take fells the spider and is set back nowhere', () => {
    usual = fights(inputs, preset);
    console.log(`Usual: ${JSON.stringify(usual)}`);
    expect(faults(usual)).toEqual([]);
    expect(usual.takeCut).not.toBeNull();
  });

  it('Late: beside a take that stands longer before its cut, he cuts the webs that many ticks after the take as it is, fells the spider and is set back nowhere; Broken: cut off before the first hit, he does not', () => {
    // The usual person's blade is through the webs before the take's own (his cut and the take's are both in `usual`):
    // the late take stands long enough that he cuts `OWN.lateTicks` after the tick the take as it is cuts at.
    const longer = OWN.lateTicks + Math.max(0, usual.takeCut! - usual.cut!);
    const late = madeLate(inputs, Math.min(usual.cut!, usual.takeCut!), longer);
    expect(late.inputs.length).toBe(inputs.length + longer);
    const seen = fights(late.inputs, preset);
    console.log(`Late: stands ${longer} ticks longer from index ${late.at}: ${JSON.stringify(seen)}`);
    expect(faults(seen)).toEqual([]);
    expect(seen.cut! - usual.takeCut!).toBeGreaterThanOrEqual(OWN.lateTicks);
    // The spider's clock is its own: it leaves the webs as long after his cut as it does for the usual person.
    expect(seen.drop! - seen.cut!).toBe(usual.drop! - usual.cut!);
    // Broken: the same late take cut off before its first hit.
    const short = fights(late.inputs.slice(0, seen.drop! + 1), preset);
    expect(faults(short)).not.toEqual([]);
    expect(short.fell).toBeNull();
  });
});
