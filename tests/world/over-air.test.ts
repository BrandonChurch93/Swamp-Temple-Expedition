// The words that float stand over the air (the lead's note n2730 of Dec 4, 2026, 10:17 PM MT, point 2): the look's
// two passes of the air lay no air where the drawer runs them once more over a line of the words alone. Held here:
// the share of the run is 1 with the sample's own depth and 0 with any other, and each pass leaves before its march
// where that share is 0, with the line's colour as it came (the fog's through the display's curve, as its last line
// has it). It fails on a broken copy of what it guards: a share that is always 1, and a pass that marches first.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { airFrag } from '../../src/world/air.ts';
import { marchStepsOf, readLook } from '../../src/world/look.ts';
import { fogFrag } from '../../src/world/outside.ts';
import { airOfTheRun } from '../../src/world/over-air.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number }[] };
const look = readLook(read(config.look.file), config.look.lightGroups, layout.areas.map((a) => String(a.id)));

describe('the words over the air', () => {
  it('lays the air with the sample\'s own depth in the pass, and none with a line\'s depth in its place', () => {
    const [own, lines] = [{ of: 'the sample' }, { of: 'a line of the words' }];
    const uniforms = { tDepth: { value: null as unknown } };
    const share = airOfTheRun(uniforms);
    share.own = own;
    uniforms.tDepth.value = own;
    expect(share.value).toBe(1);
    uniforms.tDepth.value = lines;
    expect(share.value).toBe(0);
    uniforms.tDepth.value = own;
    expect(share.value).toBe(1);
    // Before a sample was handed in there is no depth of its own: a run then is no sample's.
    const early = airOfTheRun({ tDepth: { value: lines } });
    expect(early.value).toBe(0);
  });

  it('leaves each pass of the air before its march where the run is a line\'s, with the line\'s colour as it came', () => {
    for (const [name, frag, plain] of [
      ['the fog of the outside', fogFrag(marchStepsOf(look.fog)), 'outColor = vec4(shown(col) * uWeight, uWeight);'],
      ['the mist of a room', airFrag(marchStepsOf(look.fog), 1), 'outColor = vec4(col * uWeight, uWeight);'],
    ] as const) {
      expect(frag, name).toContain('uniform float uAir;');
      const leaves = frag.indexOf('if (uAir < 0.5) {');
      expect(leaves, `${name}: the leave`).toBeGreaterThan(frag.indexOf('void main() {'));
      const after = frag.slice(leaves);
      expect(after.indexOf(plain), `${name}: the line's colour as it came`).toBeGreaterThan(0);
      expect(after.indexOf(plain), name).toBeLessThan(after.indexOf('return;'));
      // Nothing of the air is read before the leave: no depth, no march, no under-water murk.
      const before = frag.slice(frag.indexOf('void main() {'), leaves);
      for (const word of ['tDepth', 'STEPS', 'uMurk', 'uDensity', 'uMist']) expect(before, `${name}: ${word} before the leave`).not.toContain(word);
    }
  });
});
