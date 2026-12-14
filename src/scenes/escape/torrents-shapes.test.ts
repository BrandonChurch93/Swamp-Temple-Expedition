// The torrents' made file as the maker of step A leaves it (the lead's EEE2 of Dec 13, 2026, the deputy's notes
// n4883 and n4888: "the shapes only (strap, edge, mound, drops and threads as meshed geometry)"; "it stops itself
// at 10,000,000; the limit 10,485,760 stays word for word"). An added test: it reads the shapes, the two made
// files and the two tables, and changes no line of another test. The hosted limit itself is held by
// ./made.test.ts and is not held here a second time.
//
// Run alone: npx vitest run src/scenes/escape/torrents-shapes.test.ts
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from '../../../tests/scenes/checks.ts';
import { readGlb } from '../../../tests/scenes/glb.ts';

const MAKER = 'pipeline/escape/torrents/make_torrents.py';
const SHAPES = 'pipeline/escape/torrents/shapes.json';
const FILE = 'torrents-through-the-side-walls-of-the-hall.glb';
const PART = 'escape.torrents-through-the-side-walls-of-the-hall';
/** The folders of the two sets the maker writes, from the root of the repo. */
const SETS = ['public/models/escape/made', 'public/models/escape/made/rough'];
/** The most bytes the lead's word lets the maker write before it stops itself. */
const STOPS_AT = 10_000_000;

interface Table {
  parts: { part: string; file: string; triangles: number; bytes: number; sha256: string }[];
  stone: { torrents: { maker: string; shapes: string; makerSha256: string; shapesSha256: string; strands: number; lumps: number; drops: number; mostBytes: number; tornWritten: boolean; each: { strands: number; lumps: number; drops: number }[] } };
}
const bytesOf = (...path: string[]): Buffer => readFileSync(resolve(ROOT, ...path));
const sumOf = (data: Buffer): string => createHash('sha256').update(data).digest('hex');
const shapes = (JSON.parse(bytesOf(SHAPES).toString('utf8')) as { torrents: { mostBytes: number; tornWritten: boolean; roughDetail: number } }).torrents;
const tableOf = (folder: string): Table => JSON.parse(bytesOf(folder, 'models.json').toString('utf8')) as Table;
/** What is wrong with a made file's size against the most it may have. */
const sizeFaults = (bytes: number, most: number): string[] => (bytes > most ? [`${bytes} bytes, over ${most}`] : []);

describe('the torrents through the side walls of the hall, the shapes of step A', () => {
  it('are no larger, in either set, than the maker may write before it stops itself; a file one byte over is caught', () => {
    expect(shapes.mostBytes).toBe(STOPS_AT);
    for (const folder of SETS) {
      const data = bytesOf(folder, FILE);
      const row = tableOf(folder).parts.find((r) => r.part === PART);
      expect(row, folder).toBeDefined();
      console.log(`${folder}/${FILE}, MEASURED from the file: ${data.length} bytes, ${row!.triangles} triangles; the maker stops itself over ${shapes.mostBytes}.`);
      expect(row!.bytes, folder).toBe(data.length);
      expect(row!.sha256, folder).toBe(sumOf(data));
      expect(sizeFaults(data.length, shapes.mostBytes), folder).toEqual([]);
      expect(tableOf(folder).stone.torrents.mostBytes, folder).toBe(shapes.mostBytes);
      // Red on a broken copy: the same file one byte over the stop.
      expect(sizeFaults(shapes.mostBytes + 1, shapes.mostBytes), folder).not.toEqual([]);
    }
  });

  it('are made by the maker and the shapes that stand in the repo: each table names both and holds the sum of each as it stands on disk', () => {
    for (const folder of SETS) {
      const told = tableOf(folder).stone.torrents;
      expect(told.maker, folder).toBe(MAKER);
      expect(told.shapes, folder).toBe(SHAPES);
      expect(told.makerSha256, folder).toBe(sumOf(bytesOf(MAKER)));
      expect(told.shapesSha256, folder).toBe(sumOf(bytesOf(SHAPES)));
    }
  });

  it('hold the torn water as geometry, at each wall, in both sets: strands, lumps of froth and drops, counted by the maker; and carry the names the surface reads and no other number of their own', () => {
    expect(shapes.tornWritten).toBe(false);
    for (const folder of SETS) {
      const told = tableOf(folder).stone.torrents;
      expect(told.each.length, folder).toBe(2);
      for (const side of told.each) {
        expect(side.strands, folder).toBeGreaterThan(0);
        expect(side.lumps, folder).toBeGreaterThan(0);
        expect(side.drops, folder).toBeGreaterThan(0);
      }
      expect(told.strands, folder).toBe(told.each.reduce((sum, side) => sum + side.strands, 0));
      expect(told.lumps, folder).toBe(told.each.reduce((sum, side) => sum + side.lumps, 0));
      expect(told.drops, folder).toBe(told.each.reduce((sum, side) => sum + side.drops, 0));
      expect(told.tornWritten, folder).toBe(false);
      const names = readGlb(resolve(ROOT, folder, FILE)).json.meshes.flatMap((mesh) => mesh.primitives.flatMap((p) => Object.keys(p.attributes)));
      expect(names, folder).toContain('_FLOW');
      expect(names, folder).toContain('_TINT');
      expect(names, folder).not.toContain('_TORN');
    }
    // The smaller set holds fewer of each than the full one.
    const [full, rough] = SETS.map((folder) => tableOf(folder).stone.torrents);
    expect(rough.strands).toBeLessThan(full.strands);
    expect(rough.lumps).toBeLessThan(full.lumps);
    expect(rough.drops).toBeLessThan(full.drops);
  });
});
