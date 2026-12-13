import { test } from 'vitest';
import { makeState } from '/home/user/workspace/Swamp-Temple-Expedition/src/walk/state.ts';
import { SEED, world, walkTo, wayStates, stateIn } from '/home/user/workspace/Swamp-Temple-Expedition/tests/scenes/checks.ts';
test('probe2', () => {
  const out: string[] = [];
  const f = (s: { walker: { feet: number[]; wet?: boolean } }) => s.walker.feet.map((n) => +n.toFixed(3)).join(',') + ' wet=' + String((s.walker as { wet?: boolean }).wet);
  let s = makeState(world, SEED, 'gate');
  out.push(`gate preset: feet ${f(s)}`);
  for (const [name, via, target] of [
    ['forecourt back to the raised water at x 3', [3, 0, 3.6], [3, 0, 7]],
    ['forecourt corner x 5.3 z 3.8 outward to x 8', [5.2, 0, 3.6], [8, 0, 3.8]],
    ['forecourt corner x 5.3 z 3.8 toward x 7 z 6', [5.2, 0, 3.6], [7, 0, 6]],
    ['forecourt left x -3 to z 7', [-3, 0, 3.6], [-3, 0, 7]],
  ] as const) {
    let t = walkTo(s, via as unknown as number[], { maxTicks: 4000 });
    const before = f(t);
    t = walkTo(t, target as unknown as number[], { maxTicks: 3000 });
    out.push(`  ${name}: from ${before} reached ${f(t)}`);
  }
  // deck: over the kerb at z 10 and z 5
  let d = stateIn('causeway', wayStates().slice(-1)[0]);
  d = walkTo(d, [0, 0, 19], { maxTicks: 4000 }); out.push(`deck z 19: ${f(d)}`);
  for (const z of [16, 10, 5]) { let t = walkTo(d, [0, 0, z], { maxTicks: 6000 }); const b = f(t); t = walkTo(t, [4, 0, z], { maxTicks: 2000 }); out.push(`  deck z ${z} outward to x 4: from ${b} reached ${f(t)}`); }
  console.log(out.join('\n'));
}, 120000);
