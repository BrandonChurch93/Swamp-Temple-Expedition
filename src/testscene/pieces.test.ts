import { describe, expect, it } from 'vitest';
import { COUNTS, placePieces, totalCount } from './pieces.ts';

describe('the heavy test scene places its pieces by seed', () => {
  it('gives the same pieces for the same seed, and others for another', () => {
    const a = placePieces(1936);
    const b = placePieces(1936);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    expect(JSON.stringify(placePieces(7))).not.toBe(JSON.stringify(a));
  });
  it('places the count of every kind', () => {
    const pieces = placePieces(1936);
    expect(pieces.length).toBe(totalCount());
    for (const [kind, n] of Object.entries(COUNTS)) expect(pieces.filter((p) => p.kind === kind).length).toBe(n);
    for (const p of pieces) for (const v of [...p.position, ...p.rotation, ...p.scale]) expect(Number.isFinite(v)).toBe(true);
  });
  it('a change of one kind\'s count moves no other kind', () => {
    const base = placePieces(1936).filter((p) => p.kind === 'leaves');
    const fewer = placePieces(1936, { ...COUNTS, moss: 10 }).filter((p) => p.kind === 'leaves');
    expect(JSON.stringify(fewer)).toBe(JSON.stringify(base));
  });
});
