// The flame of the lantern the walker holds, as the look lays it: an orange flame, not a pale yellow drop.
//
// A surface that gives light by itself is drawn in its own colour times its `glow` (src/world/surfaces.ts: the
// colour is the light it gives, the glow its strength), and the frame holds no more than white: where the red
// and the green of that light both stand far over 1 the flame is drawn burnt out, pale yellow, whatever its
// colour says. Beside the picture of the thing, whose flame is orange through the glass, the flame the hands
// hold stood so (the deputy's notes n4391 and n4395 of Dec 12, 2026, after the measure of that hour). The hands'
// own things wear rows of their own in the place of the surfaces their files name (`surfaces.wearByUnit` of the
// look file, under the unit the folder's table names), and the row the files name stays as it is for the other
// units that wear it. This test holds the reading that mends it: the hands' flame wears a row of its own, and
// the light of that row is orange.
//
// What the lantern throws on the world is not read here and is not this row's: it is the look's light group of
// the carried light, with numbers of its own (src/world/index.ts, carriedLightOf).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';

const record = JSON.parse(readFileSync(rootPath('src', 'hands', 'model.json'), 'utf8'));
const table = JSON.parse(readFileSync(rootPath(...record.tools.table.file.split('/')), 'utf8'));
const look = JSON.parse(readFileSync(rootPath(...readConfig().look.file.split('/')), 'utf8'));

describe('the flame of the lantern the hands hold, as the look lays it', () => {
  it('wears a row of its own, and the light that row gives by itself is orange: more red than the frame holds, the green under half the red and not burnt out, the blue under the green', () => {
    const surfaces = look.surfaces.byName;
    // The flames of the hands' things: every material of the table whose surface, as the files name it, gives light by itself.
    const flames = [...new Set(table.parts.flatMap((part) => part.materials))].filter((name) => surfaces[name]?.glow > 0);
    expect(flames.length, 'the materials of the hands\' things that give light by themselves').toBeGreaterThan(0);
    const rows = look.surfaces.wearByUnit[table.unit];
    expect(rows, `surfaces.wearByUnit.${table.unit}`).toBeTypeOf('object');
    for (const name of flames) {
      expect(rows[name], `surfaces.wearByUnit.${table.unit}: a row for "${name}"`).toBeTypeOf('object');
      const worn = rows[name].wears;
      expect(worn, `${name}: the row it wears is its own`).not.toBe(name);
      const row = surfaces[worn];
      expect(row, `surfaces.byName: "${worn}"`).toBeTypeOf('object');
      expect(row.glow, `${worn}: it gives light by itself`).toBeGreaterThan(0);
      const [red, green, blue] = row.colour.map((channel) => channel * row.glow);
      // A lamp: the red of its light stands over what the frame holds, so the flame is drawn full red.
      expect(red, `${worn}: red of its light`).toBeGreaterThan(1);
      // Orange, not yellow: the green is less than half the red, and it is not far over what the frame holds.
      expect(green, `${worn}: green of its light, against half its red`).toBeLessThan(red / 2);
      expect(green, `${worn}: green of its light, not burnt out`).toBeLessThan(1.5);
      // Warm: the blue is the least of the three.
      expect(blue, `${worn}: blue of its light, against its green`).toBeLessThan(green);
    }
  });

  // The pale middle (`glowCore01` of the row, src/world/surfaces.ts: glowCoreGlow): where the flame's face looks at
  // the eye its light goes toward the pale of its strongest share by the row's number; at its edge it keeps the
  // row's colour. In the picture of the thing the flame has a pale middle in an orange edge; without the number
  // the flame the hands hold stood one flat shape (the deputy's note n4421 of Dec 12, 2026).
  it('holds the share of its pale middle: over 0 and no more than 1, so the middle is paler than the edge, and still a flame: red over green over blue at the middle', () => {
    const surfaces = look.surfaces.byName;
    const flames = [...new Set(table.parts.flatMap((part) => part.materials))].filter((name) => surfaces[name]?.glow > 0);
    expect(flames.length, 'the materials of the hands\' things that give light by themselves').toBeGreaterThan(0);
    for (const name of flames) {
      const worn = look.surfaces.wearByUnit[table.unit][name].wears;
      const row = surfaces[worn];
      expect(row.glowCore01, `${worn}: glowCore01, the share of the pale middle`).toBeTypeOf('number');
      expect(row.glowCore01, `${worn}: glowCore01`).toBeGreaterThan(0);
      expect(row.glowCore01, `${worn}: glowCore01`).toBeLessThanOrEqual(1);
      // The edge is the row's light; the middle is that light gone toward its strongest share by the row's number.
      const edge = row.colour.map((channel) => channel * row.glow);
      const top = Math.max(...edge);
      const middle = edge.map((channel) => channel + (top - channel) * row.glowCore01);
      expect(middle[1], `${worn}: green of the middle, against the edge's`).toBeGreaterThan(edge[1]);
      expect(middle[2], `${worn}: blue of the middle, against the edge's`).toBeGreaterThan(edge[2]);
      expect(middle[1], `${worn}: green of the middle, against its red`).toBeLessThan(middle[0]);
      expect(middle[2], `${worn}: blue of the middle, against its green`).toBeLessThan(middle[1]);
    }
  });
});
