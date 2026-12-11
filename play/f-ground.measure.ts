import { it } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { groundText } from '../../../../../src/scenes/causeway/sample/checks.ts';
import { sources, world } from '../../../../../tests/scenes/checks.ts';
it('measures', () => {
  const committed = JSON.parse(readFileSync('pipeline/blender/causeway/sample/floors.json', 'utf8'));
  const todayText = groundText(world.ground, sources.config.walk as { eyeHeightM: number; bodyWidthM: number });
  writeFileSync('out/work/near/play/f/today.floors.json', todayText);
  const today = JSON.parse(todayText);
  console.log('keys', Object.keys(committed), Object.keys(today), 'eye', committed.eyeHeightM, today.eyeHeightM, 'body', committed.bodyWidthM, today.bodyWidthM);
  const byId = (rows: { id: string }[]) => new Map(rows.map((r) => [r.id, JSON.stringify(r)]));
  const a = byId(committed.floors); const b = byId(today.floors);
  console.log('floors', committed.floors.length, today.floors.length);
  for (const [id, t] of a) if (!b.has(id)) console.log('  floor gone', id); else if (b.get(id) !== t) console.log('  floor changed', id, '\n    was', t.slice(0, 500), '\n    now', b.get(id)!.slice(0, 500));
  for (const id of b.keys()) if (!a.has(id)) console.log('  floor new', id, b.get(id)!.slice(0, 500));
  console.log('floor order same', JSON.stringify(committed.floors.map((f: { id: string }) => f.id)) === JSON.stringify(today.floors.map((f: { id: string }) => f.id)));
  const sa = JSON.stringify(committed.solids); const sb = JSON.stringify(today.solids);
  console.log('solids same', sa === sb, Array.isArray(committed.solids) ? committed.solids.length : typeof committed.solids, Array.isArray(today.solids) ? today.solids.length : typeof today.solids);
  if (sa !== sb && Array.isArray(committed.solids)) {
    const key = (s: unknown) => JSON.stringify(s);
    const A = new Set(committed.solids.map(key)); const B = new Set(today.solids.map(key));
    for (const s of A) if (!B.has(s)) console.log('  solid gone', s.slice(0, 400));
    for (const s of B) if (!A.has(s)) console.log('  solid new', s.slice(0, 400));
  }
});
