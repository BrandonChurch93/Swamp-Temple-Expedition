// The heart's own soft light on the way on (config/look.json, `inside.bounceTimesByArea`, the row "8"): the row is
// the heart's, its number reaches the whole of the layout's path through the heart, and it stands at the number the
// way on was read at on the page. The readings themselves are the page's (the row's own log names them); here the
// sums alone: which place the row is, where its number holds whole, and where it holds not at all.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { readLook, type Triple } from '../../src/world/look.ts';
import { roomSoftAt, roomSoftOf } from '../../src/world/surfaces.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
type Area = { id: string | number; unit?: string; bounds: { min: number[]; max: number[] }; path?: { p: number[] }[] };
const layout = read(config.world.layout.path) as { areas: Area[] };
const look = readLook(read(config.look.file), config.look.lightGroups, layout.areas.map((a) => String(a.id)));
const rooms = roomSoftOf(layout, look.inside.bounceTimesByArea);
const heart = layout.areas.find((a) => a.unit === 'heart')!;
const row = look.inside.bounceTimesByArea[String(heart.id)];
const without = rooms.filter((r) => r.id !== String(heart.id));
const triple = (v: readonly number[]): Triple => [v[0], v[1], v[2]];

// The number the way on was read at: the lowest step of 0.1 at which the way on at the heart's stand reads 26 of 255
// or over with the lantern as carried (MEASURED on the page, Dec 11, 2026: 25.5 at 3.8, 26.1 at 3.9).
const READ_AT = 3.9;

/** Points along the layout's path through the heart, a tenth of a metre apart, from its second stop on (the first lies in the flooded room's doorway). */
function wayOn(): Triple[] {
  const stops = (heart.path ?? []).map((s) => triple(s.p));
  const points: Triple[] = [];
  for (let i = 1; i + 1 < stops.length; i += 1) {
    const [a, b] = [stops[i], stops[i + 1]];
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.1));
    for (let k = 0; k <= steps; k += 1) points.push(triple([0, 1, 2].map((j) => a[j] + ((b[j] - a[j]) * k) / steps)));
  }
  return points;
}

describe('the heart\'s own soft light on the way on', () => {
  it('is the row "8": the area of the layout whose unit is the heart', () => {
    expect(String(heart.id)).toBe('8');
    expect(row, 'the heart has a row').toBeDefined();
    expect(row.easeM).toBeGreaterThan(0);
  });

  it('stands at the number the way on was read at, or over it', () => {
    expect(row.times).toBeGreaterThanOrEqual(READ_AT);
  });

  it('reaches the whole way on: at every point of the path through the heart the room\'s own number holds whole', () => {
    const points = wayOn();
    expect(points.length).toBeGreaterThan(40);
    for (const p of points) {
      for (const i of [0, 1, 2]) expect(p[i] >= heart.bounds.min[i] && p[i] <= heart.bounds.max[i], p.join(', ')).toBe(true);
      // The other rooms' rows have no share here: the number at the point is the heart's own.
      expect(roomSoftAt(without, p), p.join(', ')).toBeCloseTo(1, 12);
      expect(roomSoftAt(rooms, p), p.join(', ')).toBeCloseTo(row.times, 12);
    }
  });

  it('lights nothing further than its ease beyond the heart\'s box: the other rooms keep their own numbers there', () => {
    const { min, max } = heart.bounds;
    const mid = (i: number) => (min[i] + max[i]) / 2;
    const beyond = row.easeM + 0.01;
    // A point past each of the six faces of the box, by the ease and a centimetre: the row has no share there.
    const out: Triple[] = [[min[0] - beyond, mid(1), mid(2)], [max[0] + beyond, mid(1), mid(2)], [mid(0), min[1] - beyond, mid(2)], [mid(0), max[1] + beyond, mid(2)], [mid(0), mid(1), min[2] - beyond], [mid(0), mid(1), max[2] + beyond]];
    for (const p of out) expect(roomSoftAt(rooms, p), p.join(', ')).toBeCloseTo(roomSoftAt(without, p), 12);
    // Half the ease past the doorway to the flooded room the number is eased: between the two.
    const eased: Triple = [mid(0), mid(1), max[2] + row.easeM / 2];
    const share = roomSoftAt(rooms, eased) / roomSoftAt(without, eased);
    expect(share).toBeGreaterThan(1);
    expect(share).toBeLessThan(row.times);
    // The stands of the rooms before the heart: the middle of each other room's box that lies further off than the ease.
    for (const other of layout.areas.filter((a) => a !== heart && String(a.id) in look.inside.bounceTimesByArea)) {
      const p = triple([0, 1, 2].map((i) => (other.bounds.min[i] + other.bounds.max[i]) / 2));
      expect(roomSoftAt(rooms, p), String(other.id)).toBeCloseTo(roomSoftAt(without, p), 12);
    }
  });
});
