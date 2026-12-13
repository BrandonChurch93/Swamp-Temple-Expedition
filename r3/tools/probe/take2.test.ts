import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { makeState, stillInputs } from '/home/user/workspace/Swamp-Temple-Expedition/src/walk/state.ts';
import { headingOf } from '/home/user/workspace/Swamp-Temple-Expedition/src/walk/geometry.ts';
import { SEED, world, tick } from '/home/user/workspace/Swamp-Temple-Expedition/tests/scenes/checks.ts';
import type { TickInputs } from '/home/user/workspace/Swamp-Temple-Expedition/src/walk/contract.ts';
const turnTo = (yaw: number, want: number) => { let d = (want - yaw) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; return d; };
test('takes', () => {
  const out: string[] = [];
  for (const [name, preset, stops, look, down] of [
    ['forecourt-right-down', 'gate', [[5.3, 3.5]], [7.0, 4.6], 32],
    ['forecourt-mid-down', 'gate', [[4.0, 2.0]], [7.2, 4.2], 18],
    ['deck-side-down', 'causeway', [[1.2, 12.0]], [6.0, 12.0], 25],
  ] as const) {
    let s = makeState(world, SEED, preset);
    const inputs: (TickInputs & { tick: number })[] = [];
    let t = 0;
    const stride = world.sources.config.walk.wadeSpeedMps * world.tickSeconds;
    for (const p of stops) {
      for (let i = 0; i < 6000; i++) {
        const dx = p[0] - s.walker.feet[0], dz = p[1] - s.walker.feet[2];
        const far = Math.hypot(dx, dz);
        if (far <= 0.05) break;
        const inp: TickInputs = { ...stillInputs(world), turnDeg: turnTo(s.walker.rig.yawDeg, headingOf(dx, dz)), move: { forward: Math.min(1, far / stride), right: 0, run: false } };
        inputs.push({ tick: t++, ...inp });
        s = tick(s, inp);
      }
    }
    const h = stillInputs(world).head; const a = (-down * Math.PI) / 360; const bent = { ...stillInputs(world), head: { p: h.p, q: [Math.sin(a), 0, 0, Math.cos(a)] as [number, number, number, number] } };
    const inp: TickInputs = { ...bent, turnDeg: turnTo(s.walker.rig.yawDeg, headingOf(look[0] - s.walker.feet[0], look[1] - s.walker.feet[2])) };
    inputs.push({ tick: t++, ...inp });
    s = tick(s, inp);
    inputs.push({ tick: t++, ...bent });
    s = tick(s, bent);
    const frame = Math.ceil(t / 2) + 1;
    writeFileSync(`/home/user/workspace/Swamp-Temple-Expedition/out/work/takes/${name}.json`, JSON.stringify({ preset, seed: SEED, inputs, frames: frame + 1 }));
    out.push(`${name}: preset ${preset}; feet ${s.walker.feet.map((n) => +n.toFixed(3)).join(',')} yaw ${s.walker.rig.yawDeg.toFixed(1)} eyeY ${s.walker.head.p[1].toFixed(2)} depth ${s.walker.depthM.toFixed(2)}; ticks ${t}; frame ${frame}`);
  }
  console.log(out.join('\n'));
  writeFileSync('/home/user/workspace/Swamp-Temple-Expedition/out/work/takes/index2.txt', out.join('\n') + '\n');
}, 240000);
