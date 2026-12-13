import { test } from 'vitest';
import { makeState } from '/home/user/workspace/Swamp-Temple-Expedition/src/walk/state.ts';
import { SEED, world, walkTo, wayStates, stateIn } from '/home/user/workspace/Swamp-Temple-Expedition/tests/scenes/checks.ts';
test('probe', () => {
  const out: string[] = [];
  const f = (s: { walker: { feet: number[] } }) => s.walker.feet.map((n) => +n.toFixed(3)).join(',');
  for (const start of ['fresh', ...wayStates().slice(-1)]) {
    let s = start === 'fresh' ? makeState(world, SEED, 'causeway') : stateIn('causeway', start);
    out.push(`start ${start}: feet ${f(s)}`);
    // to the top step, then onto the right wing
    s = walkTo(s, [1.7, 0, 20.2], { maxTicks: 4000 }); out.push(` to top step: ${f(s)}`);
    const onWing = walkTo(s, [3.2, 0, 19.8], { maxTicks: 2000 }); out.push(` onto wing front strip: ${f(onWing)}`);
    for (const [name, target] of [['outward past x 5 along the front', [8, 0, 19.8]], ['behind the plinth to z 17.2', [4.7, 0, 17.3]], ['off the back z<17', [4.7, 0, 15]], ['off the outer side x>5 at z 17.3', [7, 0, 17.3]], ['inward over the kerb line', [1.2, 0, 18.5]], ['off the wing front at x 4 to z 21', [4, 0, 21.5]]] as const) {
      let t = onWing;
      if (name.includes('z<17') || name.includes('z 17.3')) t = walkTo(walkTo(t, [4.75, 0, 19.8], { maxTicks: 2000 }), [4.75, 0, 17.3], { maxTicks: 2000 });
      const before = f(t);
      t = walkTo(t, target as unknown as number[], { maxTicks: 2000 });
      out.push(`  ${name}: from ${before} reached ${f(t)}`);
    }
  }
  console.log(out.join('\n'));
});
