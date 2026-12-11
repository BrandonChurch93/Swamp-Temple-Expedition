// Can the walker pass, and does a miss put him back in the right place (the deputy's note n3780 of Dec 10, 2026,
// task 2: "By node: at each of the alligator's and the spider's moments in the walk"). Nothing is drawn.
//   Passes   from the cut webs a walker who gives only what the table's rows ask (he backs, steps back from each
//            rear, hits as it stands off) comes to the state the last hit leads to, with every one of those rows
//            told and no set-back; and he walks on from there to the state the table has after it.
//            Broken: the same run with a set-back in it; and the run cut short before the last hit.
//   Rear     a walker who does not step back from the rear is struck: the table goes by its row of the danger to
//            the state the set-back's row names, the event carries that row's point and he stands on it, the
//            spider is up in its webs again, and from there he passes. Broken: the same run with him 1 m off the
//            point; and with the table left where it was.
//   Opening  a walker who steps back from the first rear, steps in to the fight's distance as it stands off and
//            then neither hits nor steps back is struck out of the opening: the same row, the same point.
//            Broken as above. (One who stays where his step back left him stands out of its strike's reach and
//            is not struck in a run of `OWN.ticks`: it rears and strikes short of him.)
// The alligator's moments are in ./passes-take.part.ts, on the performer's whole take: it asks nothing of the
// walker and sets nobody back (./alligator.test.ts, "is never fought, touches nobody and stops nobody").
import { describe, expect, it } from 'vitest';
import type { TickEvent, Vec3, World, WorldState } from '../../src/walk/contract.ts';
import { makeWorld } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { distFlat } from '../../src/creatures/math.ts';
import { spiderNumbers, type SpiderSlot } from '../../src/creatures/spider/rig.ts';
import { atCutWebs, fighter, run, sources, type Tick } from './hall.ts';

/** The tests' own: the longest run of a fight, the longest walk on from it, how near to the row's point he must stand, and how far the broken copy puts him off it. */
const OWN = { ticks: 6000, onTicks: 1800, nearM: 0.05, brokenOffM: 1 } as const;

const world: World = makeWorld(sources, gatherSystems());
const n = spiderNumbers(world);
const seed = sources.config.seed;
const acts = world.table.areas.flatMap((a) => a.acts);
const rows = world.table.areas.flatMap((a) => a.setBacks);
/** The rows a walker gives in the fight, by the table: the going to the rear, the step back, the hit. */
const stepBack = acts.find((a) => a.from === n.states.rears && a.to === n.states.opening && a.by === 'walker')!;
const asked = [n.meets.act, stepBack.id, n.hit.act];
/** The state the table has after the fallen spider, by its row of the walk on. */
const onward = acts.find((a) => a.from === n.states.fallen && a.by === 'walker' && a.to !== n.states.fallen)!;

const told = (ticks: readonly Tick[]): string[] => ticks.flatMap((t) => t.events.flatMap((e: TickEvent) => (e.kind === 'table' && e.act !== undefined ? [e.act] : [])));
const struck = (ticks: readonly Tick[]): number => ticks.findIndex((t) => t.events.some((e) => e.kind === 'setBack'));

/** What is wrong with a run that should pass: a row of the fight never told, a set-back, an end elsewhere than `end`. */
function passFaults(ticks: readonly Tick[], end: string): string[] {
  const out: string[] = [];
  const heard = told(ticks);
  for (const act of asked) if (!heard.includes(act)) out.push(`the row \`${act}\` is never told`);
  if (struck(ticks) >= 0) out.push(`a set-back at tick ${ticks[struck(ticks)].state.tick}`);
  const at = ticks.at(-1)?.state.walker.table.at;
  if (at !== end) out.push(`the run ends in \`${at}\`, not in \`${end}\``);
  return out;
}

/** What is wrong with the set-back of a run: none, a row of another state, another point, the table or the walker elsewhere, the spider not in its webs. */
function setBackFaults(from: WorldState, ticks: readonly Tick[], stoodIn: string): string[] {
  const i = struck(ticks);
  if (i < 0) return ['no set-back in the run'];
  const t = ticks[i];
  const was = i === 0 ? from : ticks[i - 1].state;
  const out: string[] = [];
  if (was.walker.table.at !== stoodIn) out.push(`he is struck in \`${was.walker.table.at}\`, not in \`${stoodIn}\``);
  const row = rows.find((r) => r.obstacle.includes(was.walker.table.at));
  if (!row) return [...out, `the table has no set-back for \`${was.walker.table.at}\``];
  const e = t.events.find((x) => x.kind === 'setBack') as Extract<TickEvent, { kind: 'setBack' }>;
  if (e.id !== row.id) out.push(`the set-back is \`${e.id}\`, not the row \`${row.id}\``);
  if (e.by !== n.setBackWhat) out.push(`it is asked by "${e.by}"`);
  if (e.point.some((v, k) => v !== row.point[k])) out.push(`its point is ${JSON.stringify(e.point)}, the row's ${JSON.stringify(row.point)}`);
  if (t.state.walker.table.at !== row.to) out.push(`the table stands in \`${t.state.walker.table.at}\`, not in \`${row.to}\``);
  const offM = distFlat(t.state.walker.feet as Vec3, row.point as unknown as Vec3);
  if (offM > OWN.nearM) out.push(`he stands ${offM.toFixed(3)} m from the row's point`);
  if (t.spider.action !== 'webs') out.push(`the spider is in "${t.spider.action}", not up in its webs`);
  return out;
}

/** The broken copies of a struck run: him set down off the point; the table left where it was. */
function brokenCopies(from: WorldState, ticks: readonly Tick[]): { off: Tick[]; left: Tick[] } {
  const i = struck(ticks);
  const t = ticks[i];
  const was = i === 0 ? from : ticks[i - 1].state;
  const feet = t.state.walker.feet;
  const off: Tick = { ...t, state: { ...t.state, walker: { ...t.state.walker, feet: [feet[0] + OWN.brokenOffM, feet[1], feet[2]] } } };
  const left: Tick = { ...t, state: { ...t.state, walker: { ...t.state.walker, table: was.walker.table } } };
  return { off: ticks.map((x, k) => (k === i ? off : x)), left: ticks.map((x, k) => (k === i ? left : x)) };
}

describe('the spider\'s moments: the walker passes by what the table asks, and a miss puts him back at the cut webs', () => {
  const start = atCutWebs(world, seed);
  const passes = () => run(world, start, OWN.ticks, fighter(world, { hits: true, stepsBack: true }));

  it('Passes: he backs, steps back from each rear and hits as it stands off; the spider falls, nothing sets him back, and he walks on', () => {
    const fight = passes();
    expect(passFaults(fight, n.states.fallen)).toEqual([]);
    const on = run(world, fight.at(-1)!.state, OWN.onTicks, (state) => (state.walker.table.at === onward.to ? null : { forward: 1 }));
    expect(passFaults([...fight, ...on], onward.to)).toEqual([]);
    // Broken: the same run with a set-back in it; and the run cut short before the last hit.
    const last = fight.at(-1)!;
    const withSetBack = [...fight.slice(0, -1), { ...last, events: [...last.events, { kind: 'setBack', id: rows[0].id, cause: rows[0].cause, point: [0, 0, 0], by: n.setBackWhat, flashSeconds: 0, flashTicks: 0 } as TickEvent] }];
    expect(passFaults(withSetBack, n.states.fallen)).not.toEqual([]);
    const lastHit = fight.map((t) => t.events.some((e) => e.kind === 'table' && e.act === n.hit.act)).lastIndexOf(true);
    expect(passFaults(fight.slice(0, lastHit), n.states.fallen)).not.toEqual([]);
  });

  it('Rear: he does not step back from the rear and is struck; he stands at the cut webs again, on the row\'s point, the spider up in its webs, and passes from there', () => {
    const ticks = run(world, start, OWN.ticks, fighter(world, { hits: true, stepsBack: false }));
    const cut = ticks.slice(0, struck(ticks) + 1);
    expect(setBackFaults(start, cut, n.states.rears)).toEqual([]);
    const again = run(world, cut.at(-1)!.state, OWN.ticks, fighter(world, { hits: true, stepsBack: true }));
    expect(passFaults(again, n.states.fallen)).toEqual([]);
    const broken = brokenCopies(start, cut);
    expect(setBackFaults(start, broken.off, n.states.rears)).not.toEqual([]);
    expect(setBackFaults(start, broken.left, n.states.rears)).not.toEqual([]);
    expect(setBackFaults(start, passes(), n.states.rears)).toEqual(['no set-back in the run']);
  });

  it('Opening: he steps back from the first rear, steps in as it stands off and then neither hits nor steps back; he is struck out of the opening and stands at the cut webs again, on the row\'s point', () => {
    const first = fighter(world, { hits: false, stepsBack: true });
    const steppedIn = (state: WorldState, spider: SpiderSlot) => (spider.action === 'standOff' && distFlat(state.walker.feet as Vec3, spider.body.p) > n.fightGapM ? { forward: 1 } : {});
    const ticks = run(world, start, OWN.ticks, (state, spider) => (state.walker.table.at === n.states.opening ? steppedIn(state, spider) : first(state, spider)));
    const cut = ticks.slice(0, struck(ticks) + 1);
    expect(setBackFaults(start, cut, n.states.opening)).toEqual([]);
    const broken = brokenCopies(start, cut);
    expect(setBackFaults(start, broken.off, n.states.opening)).not.toEqual([]);
    expect(setBackFaults(start, broken.left, n.states.opening)).not.toEqual([]);
  });
});
