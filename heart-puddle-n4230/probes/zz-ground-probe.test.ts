// Scratch probe (never committed): the walk's ground lists and the heart's two built sheets, as sums and plain numbers.
import { createHash } from 'node:crypto';
import { it } from 'vitest';
import { makeState } from '../../src/walk/state.ts';
import { drawn, SEED, world } from './checks.ts';
const sum = (v: unknown) => createHash('sha256').update(JSON.stringify(v)).digest('hex');
it('probe', () => {
  const g = world.ground as unknown as Record<string, unknown[]>;
  const out: string[] = [];
  for (const key of Object.keys(g).sort()) out.push(`ground.${key}: ${Array.isArray(g[key]) ? `${g[key].length} entries, ` : ''}sha256 ${sum(g[key])}`);
  out.push(`ground whole: sha256 ${sum(g)}`);
  const list = drawn('heart', makeState(world, SEED, 'heart')) as unknown as { is: string; part: string; shape: { outline: number[][]; depthM: number }; pose: { p: number[] } }[];
  out.push(`heart drawn: ${list.length} things; without its waters sha256 ${sum(list.filter((t) => t.is !== 'water'))}`);
  for (const t of list.filter((x) => x.is === 'water')) {
    const xs = t.shape.outline.map((p) => p[0]); const zs = t.shape.outline.map((p) => p[1]);
    const area = Math.abs(t.shape.outline.reduce((s, [x, z], i) => s + x * t.shape.outline[(i + 1) % t.shape.outline.length][1] - t.shape.outline[(i + 1) % t.shape.outline.length][0] * z, 0)) / 2;
    out.push(`${t.part}: pose ${JSON.stringify(t.pose.p)}, depthM ${t.shape.depthM}, ${t.shape.outline.length} points, x ${Math.min(...xs)}..${Math.max(...xs)}, z ${Math.min(...zs)}..${Math.max(...zs)}, area ${area.toFixed(4)} m2, whole sha256 ${sum(t)}`);
  }
  console.log(`PROBE\n${out.join('\n')}\nPROBE END`);
});
