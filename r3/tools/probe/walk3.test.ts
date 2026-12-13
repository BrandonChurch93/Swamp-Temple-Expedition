import { test } from 'vitest';
import { makeState } from '/home/user/workspace/Swamp-Temple-Expedition/src/walk/state.ts';
import { SEED, world, walkTo } from '/home/user/workspace/Swamp-Temple-Expedition/tests/scenes/checks.ts';
test('probe3', () => {
  const out: string[] = [];
  const f = (s: { walker: { feet: number[]; head: { p: number[] }; depthM: number } }) => s.walker.feet.map((n) => +n.toFixed(3)).join(',') + ' eyeY=' + s.walker.head.p[1].toFixed(3) + ' depth=' + s.walker.depthM.toFixed(2);
  let s = makeState(world, SEED, 'causeway');
  out.push(`causeway preset: ${f(s)}`);
  for (const [name, via, target] of [
    ['crossing right outer corner', [6, 0, 24], [9.8, 0, 22.0]],
    ['crossing right, along the weir front', [6, 0, 24], [8.8, 0, 20.3]],
    ['crossing right, into the causeway beside the wing z 21 x 8', [6, 0, 24], [8, 0, 19]],
    ['crossing left outer corner', [-6, 0, 24], [-9.8, 0, 22.0]],
    ['beside the flight at z 21, x 3', [4, 0, 24], [3, 0, 20.5]],
  ] as const) {
    let t = walkTo(s, via as unknown as number[], { maxTicks: 6000 });
    const before = f(t);
    t = walkTo(t, target as unknown as number[], { maxTicks: 4000 });
    out.push(`  ${name}: from ${before} reached ${f(t)}`);
  }
  console.log(out.join('\n'));
}, 120000);
