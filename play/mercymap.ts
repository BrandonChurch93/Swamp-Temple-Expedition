// Reads only; draws no picture; writes nothing to the repo. The log run after the mercy (n3810): from each of the 180 starts of
// a swing, a walker who was set back twice (two plain tries down the middle), then: down the middle, along the wall of the logged
// line, along the other wall; walking and running. And the count of tries a person needs who only walks down the middle.
import { readWalkSources } from '../../../../src/walk/sources-node.ts';
import { makeWorld } from '../../../../src/walk/state.ts';
import { gatherSystems } from '../../../../src/walk/systems.ts';
import { logRunOf } from '../../../../src/walk/logline.ts';
import { playList } from '../../../../src/walk/play.ts';
import { INPUT_LIST_FORMAT } from '../../../../src/walk/inputs.ts';

export function run(root: string): unknown {
  const sources = readWalkSources(root);
  const world = makeWorld(sources, gatherSystems().filter((x: any) => ['gate', 'logrun'].includes(x.name)));
  const lr = logRunOf(sources); const hz = sources.config.clock.tickHz; const period = Math.round(lr.swing.seconds * hz);
  const far = lr.line[lr.line.length - 1][1];
  const mid = (n: number, run = false) => Array.from({ length: n }, () => ({ do: 'walk to', p: [0, far], run }));
  const wall = (side: number, run = false) => lr.line.map(([x, z]) => ({ do: 'walk to', p: [side * x, z], run }));
  const play = (s: number, steps: any[]) => {
    const p = playList(world, { format: INPUT_LIST_FORMAT, what: 'a try', preset: lr.preset, steps: [{ do: 'wait', seconds: s / hz }, ...steps] } as any);
    const backs = p.events.filter((e: any) => e.kind === 'setBack').length;
    const w = p.state.walker;
    return { past: w.table.at === lr.past && w.feet[2] <= lr.farSideZ, backs, at: w.table.at, z: +w.feet[2].toFixed(2), x: +w.feet[0].toFixed(2), ends: p.steps.map((x) => x.end).join(','), slot: (p.state.slots as any).logrun };
  };
  const out: any = { period, mercySetBacks: (sources.config.units as any).logrun.build.mercySetBacks };
  const count = (name: string, steps: (s: number) => any[], extra = 0) => {
    let past = 0; const tries: Record<string, number> = {}; const not: any[] = [];
    for (let s = 0; s < period; s++) { const r = play(s, steps(s)); if (r.past) past++; else if (not.length < 3) not.push({ s, at: r.at, x: r.x, z: r.z, ends: r.ends, backs: r.backs }); tries[r.backs + 1] = (tries[r.backs + 1] ?? 0) + 1; }
    out[name] = { pass: `${past} of ${period}`, triesTaken: tries, notPast: not };
    console.log(name, JSON.stringify(out[name]));
  };
  count('middle, walking, three tries', () => mid(3));
  count('two tries down the middle, then the wall of the logged line, walking', () => [...mid(2), ...wall(1)]);
  count('two tries down the middle, then the other wall, walking', () => [...mid(2), ...wall(-1)]);
  count('two tries down the middle, then the middle running', () => [...mid(2), ...mid(1, true)]);
  count('two tries down the middle, then the wall of the logged line running', () => [...mid(2), ...wall(1, true)]);
  count('the wall of the logged line three times, walking (each try anew from the sill to the first point)', () => [...wall(1), ...wall(1), ...wall(1)]);
  count('the middle running, three tries', () => mid(3, true));
  // After the mercy, a wait of w ticks at the sill before the third try: the logs hang still, so the wait changes nothing.
  count('two tries down the middle, a wait of s ticks more, then the middle', (s) => [...mid(2), { do: 'wait', seconds: s / hz }, ...mid(1)]);
  const one = play(0, mid(2));
  out.slotAfterTwo = one.slot; console.log('slot after two set-backs', JSON.stringify(one.slot));
  return out;
}
