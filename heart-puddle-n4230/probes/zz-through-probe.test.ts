// Scratch probe, never committed to a landing branch: what look's own sum lets through the heart's puddle to an eye
// straight over it, at the depths measured there, and the hue it lays on what is seen. Reads; changes nothing.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { readLook } from '../../src/world/look.ts';
import { poolHue, poolThrough } from '../../src/world/pool.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number }[] };
const w = readLook(read(config.look.file), config.look.lightGroups, layout.areas.map((a) => String(a.id))).water;

it('probe', () => {
  const out = ['PROBE', `poolHue(deepColour) ${poolHue(w.deepColour).map((n) => n.toFixed(3)).join(', ')}; roomSeeIntoM ${w.roomSeeIntoM}; roomSightOverM ${w.roomSightOverM}; fresnelFloor01 ${w.fresnelFloor01}; fresnelPower ${w.fresnelPower}`];
  for (const d of [0.02, 0.04, 0.07, 0.15, 0.3, 0.6]) out.push(`poolThrough at ${d} m: ${poolThrough(w, d).map((n) => n.toFixed(3)).join(', ')}`);
  out.push('PROBE END');
  console.log(out.join('\n'));
});
