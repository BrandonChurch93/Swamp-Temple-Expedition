// SCRATCH (n3962): the person at the desktop beside the whole take, as src/walk/person.test.ts builds him; what he
// and the take stand in through the log run, tick by tick. Reads by code; no page, no picture.
import { buildOf } from '../../../../src/perform/numbers.ts';
import { perform } from '../../../../src/perform/take.ts';
import { personFollows, personLines } from '../../../../src/walk/person.ts';
import { readWalkSources } from '../../../../src/walk/sources-node.ts';
import { makeWorld } from '../../../../src/walk/state.ts';
import { gatherSystems } from '../../../../src/walk/systems.ts';

export function run(root: string): unknown {
  const sources = readWalkSources(root);
  const world = makeWorld(sources, gatherSystems());
  const performed = perform(world, buildOf(world).wholeTake, sources.config.seed);
  const changes: unknown[] = [];
  let was = ['', ''];
  const r = personFollows(world, sources.config.seed, performed.list.preset, performed.played.inputs, {}, (take, his) => {
    const now = [take.state.walker.table.at, his.state.walker.table.at];
    if ((now[0] !== was[0] || now[1] !== was[1]) && (now[0].startsWith('logrun') || now[1].startsWith('logrun') || was[0].startsWith('logrun') || was[1].startsWith('logrun'))) {
      const f = (s: typeof take.state) => (s.walker as unknown as { feet?: number[] }).feet?.map((v: number) => Math.round(v * 100) / 100) ?? null;
      changes.push({ takeTick: take.state.tick, hisTick: his.state.tick, take: now[0], his: now[1], takeFeet: f(take.state), hisFeet: f(his.state) });
    }
    was = now;
  });
  return {
    ticks: r.ticks, endedIn: r.endedIn, takeEndedIn: r.takeEndedIn, setBeside: r.setBeside, setBacks: r.setBacks, notSetBack: r.notSetBack, astray: r.astray, refused: r.refused,
    takeOnly: r.states.filter((s) => s.by === 'take only'), logrun: r.states.filter((s) => s.state.startsWith('logrun')), changes, lines: personLines(r).slice(0, 40),
  };
}
