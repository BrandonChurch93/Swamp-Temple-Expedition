// The escape's torrents as a made file (the deputy's note n4379 of Dec 12, 2026, 12:31 AM MT, points 2 and 3: "A
// new made file for the stand-in's, by your plain script: against S13 a thick torn mass of brown-tan water from
// each wall, layered and streaked, on the three arcs"; "a case that holds what the file is (pieces, arcs, extent)
// and is red on the stand-in's file"). What is held here, by node alone, no page and no picture, read from the
// file itself in the full set and in every smaller one, against the recipe the script makes it by
// (pipeline/generated/escape/torrents.json):
//   pieces  each wall's water is the recipe's count of sheets, each one piece that leaves the wall's face at one
//           height of its own, with the recipe's count of tongues thrown off them and of mounds on the floor, and
//           nothing else is in the file;
//   arcs    each sheet falls on one of the recipe's three arcs (the speed measured from its own points and the
//           config's pull), as many sheets on each arc as on every other; the first arc is the fall of the
//           particles, and the further ones are the further falls where the config names them;
//   extent  every sheet comes down to near the floor, the mounds stand on it, at half the lip's height a wall's
//           sheets stand apart by the recipe's thickness, and no point comes nearer the walker's way out than the
//           recipe says.
// The lips the water leaves by and the file's top are held already (src/scenes/escape/torrents.test.ts,
// torrents-top.test.ts) and the file's box and sum by src/scenes/escape/made.test.ts. A first pass, unjudged: nothing
// here judges how the water looks, and nothing here says the part is built: its row reads what `npm run parts` writes.
//
// Run alone: npx vitest run tests/scenes/hero-escape-torrent-file.test.ts
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { boundsOf } from '../../src/scenes/logrun/blockout.ts';
import { bake } from '../../src/scenes/escape/made.ts';
import { torrentsOf } from '../../src/scenes/escape/torrents.ts';
import { UNIT } from '../../src/scenes/escape/system.ts';
import { ROOT, sources } from './checks.ts';
import { readGlb, trianglesOf } from './glb.ts';

interface Recipe {
  file: string; part: string;
  arcs: { speedsMps: number[]; speedWithinMps: number };
  sheets: { aWall: number }; tongues: { aWall: number }; mounds: { aWall: number };
  wayClearM: number; thickM: number; footGapM: number;
}
const json = <T>(...path: string[]): T => JSON.parse(readFileSync(resolve(ROOT, ...path), 'utf8')) as T;
const recipe = json<Recipe>('pipeline', 'generated', 'escape', 'torrents.json');
const stone = json<{ units: Record<string, { build: { stone: { models: string; files: Record<string, string> } } }> }>('config', 'showcase.json').units[UNIT].build.stone;
const t = torrentsOf(sources);
const more = (t as { more?: { speedMps: number }[] }).more ?? [];
const dressing = bake.dressing.find((d) => d.part === recipe.part)!;
const hall = sources.layout.areas.find((a) => a.id === dressing.area)!;
const room = boundsOf(hall);
const midX = (room.min[0] + room.max[0]) / 2;
const floorY = (hall as { floor_y?: number }).floor_y ?? 0;
/** The sets the escape hands in, each with the folder its files lie in: the full one first. */
const sets: [string, string][] = [['full', dirname(stone.models)], ...Object.entries(stone.files).map(([tier, path]): [string, string] => [tier, dirname(path)])];
const sides = Object.keys(t.lips) as (keyof typeof t.lips)[];

/** One piece of the file: the points that hang together through its triangles, points at one place counted once. */
interface Piece { points: number[][] }
/** The pieces of a file's triangles (nine numbers each). */
function piecesOf(tris: Float32Array): Piece[] {
  const ids = new Map<string, number>(); const at: number[][] = []; const up: number[] = [];
  const idOf = (x: number, y: number, z: number): number => {
    const key = `${Math.round(x * 1e5)},${Math.round(y * 1e5)},${Math.round(z * 1e5)}`;
    let id = ids.get(key);
    if (id === undefined) { id = at.length; ids.set(key, id); at.push([x, y, z]); up.push(id); }
    return id;
  };
  const top = (i: number): number => { let r = i; while (up[r] !== r) { up[r] = up[up[r]]; r = up[r]; } return r; };
  for (let i = 0; i < tris.length; i += 9) {
    const [a, b, c] = [0, 3, 6].map((o) => idOf(tris[i + o], tris[i + o + 1], tris[i + o + 2]));
    up[top(a)] = top(b); up[top(c)] = top(b);
  }
  const by = new Map<number, number[][]>();
  at.forEach((p, i) => { const r = top(i); const list = by.get(r); if (list) list.push(p); else by.set(r, [p]); });
  return [...by.values()].map((points) => ({ points }));
}
const middle = (values: number[]): number => { const s = [...values].sort((a, b) => a - b); return s.length === 0 ? Number.NaN : s[Math.floor(s.length / 2)]; };

/** What one wall's water is, measured from the file's pieces. */
interface Wall {
  sheets: { leavesAtM: number; faceSpreadM: number; speedMps: number; arc: number; lowM: number }[];
  tongues: number; mounds: number; thickM: number;
}
function wallOf(pieces: Piece[], side: keyof typeof t.lips): Wall {
  const lip = t.lips[side]; const wallX = lip.min[0]; const sign = Math.sign(wallX - midX);
  const mine = pieces.filter((piece) => (piece.points[0][0] - midX) * sign > 0);
  const inFace = (p: number[]): boolean => Math.abs(p[0] - wallX) < 1e-3;
  const halfY = floorY + ((lip.min[1] + lip.max[1]) / 2 - floorY) / 2;
  const [sheets, rest] = [mine.filter((piece) => piece.points.some(inFace)), mine.filter((piece) => !piece.points.some(inFace))];
  const across: number[] = [];
  const told = sheets.map((piece) => {
    const face = piece.points.filter(inFace).map((p) => p[1]);
    const leavesAtM = Math.max(...face);
    // The speed a point's place asks of water that left the wall flat at that height and fell by the pull alone.
    const speeds = piece.points.filter((p) => leavesAtM - p[1] >= 0.3).map((p) => Math.abs(p[0] - wallX) * Math.sqrt(t.pullMps2 / (2 * (leavesAtM - p[1]))));
    const speedMps = middle(speeds);
    const arc = recipe.arcs.speedsMps.reduce((best, v, i) => (Math.abs(v - speedMps) < Math.abs(recipe.arcs.speedsMps[best] - speedMps) ? i : best), 0);
    for (const p of piece.points) if (Math.abs(p[1] - halfY) < 0.05) across.push(Math.abs(p[0] - wallX));
    return { leavesAtM, faceSpreadM: leavesAtM - Math.min(...face), speedMps, arc, lowM: Math.min(...piece.points.map((p) => p[1])) - floorY };
  });
  const onFloor = (piece: Piece): boolean => Math.min(...piece.points.map((p) => p[1])) - floorY < 1e-3;
  return { sheets: told, tongues: rest.filter((piece) => !onFloor(piece)).length, mounds: rest.filter(onFloor).length, thickM: across.length === 0 ? 0 : Math.max(...across) - Math.min(...across) };
}

/** What is wrong with a file's triangles against the recipe: its pieces, its arcs, its extent. */
function fileFaults(tris: Float32Array): string[] {
  const faults: string[] = [];
  const pieces = piecesOf(tris);
  const arcs = recipe.arcs.speedsMps;
  const want = sides.length * (recipe.sheets.aWall + recipe.tongues.aWall + recipe.mounds.aWall);
  if (pieces.length !== want) faults.push(`pieces: the file has ${pieces.length} piece(s), the recipe ${want}`);
  for (const side of sides) {
    const wall = wallOf(pieces, side);
    if (wall.sheets.length !== recipe.sheets.aWall) faults.push(`pieces, ${side}: ${wall.sheets.length} piece(s) leave the wall's face, the recipe has ${recipe.sheets.aWall} sheets`);
    if (wall.tongues !== recipe.tongues.aWall) faults.push(`pieces, ${side}: ${wall.tongues} piece(s) in the air off the wall, the recipe has ${recipe.tongues.aWall} tongues`);
    if (wall.mounds !== recipe.mounds.aWall) faults.push(`pieces, ${side}: ${wall.mounds} piece(s) on the floor off the wall, the recipe has ${recipe.mounds.aWall} mounds`);
    const heights = wall.sheets.map((s) => s.leavesAtM).sort((a, b) => a - b);
    if (heights.some((h, i) => i > 0 && h - heights[i - 1] < 1e-3)) faults.push(`pieces, ${side}: two sheets leave the wall at one height`);
    for (const s of wall.sheets) {
      const name = `${side}, the sheet that leaves at ${s.leavesAtM.toFixed(3)}`;
      if (s.faceSpreadM > 1e-3) faults.push(`pieces, ${name}: it leaves the wall over ${s.faceSpreadM.toFixed(3)} m of height, not at one`);
      if (!(Math.abs(s.speedMps - arcs[s.arc]) <= recipe.arcs.speedWithinMps)) faults.push(`arcs, ${name}: its points ask ${s.speedMps.toFixed(3)} m/s, more than ${recipe.arcs.speedWithinMps} from the nearest arc's ${arcs[s.arc]}`);
      if (s.lowM > recipe.footGapM) faults.push(`extent, ${name}: it ends ${s.lowM.toFixed(3)} m over the floor, more than ${recipe.footGapM}`);
    }
    arcs.forEach((v, i) => {
      const on = wall.sheets.filter((s) => s.arc === i).length;
      if (on * arcs.length !== recipe.sheets.aWall) faults.push(`arcs, ${side}: ${on} sheet(s) on the arc of ${v} m/s, not ${recipe.sheets.aWall / arcs.length}`);
    });
    if (!(wall.thickM >= recipe.thickM)) faults.push(`extent, ${side}: at half the lip's height the sheets stand ${wall.thickM.toFixed(3)} m apart, less than ${recipe.thickM}`);
  }
  let nearest = Infinity;
  for (let i = 0; i < tris.length; i += 3) nearest = Math.min(nearest, Math.abs(tris[i] - midX));
  if (nearest < recipe.wayClearM - 1e-4) faults.push(`extent: a point stands ${nearest.toFixed(3)} m from the middle line of the hall, nearer than ${recipe.wayClearM}`);
  return faults;
}

describe('the escape: the torrents\' made file against its recipe', () => {
  it('names arcs the water in the air runs on: the first is the fall of the particles, the further ones are the further falls where the config names them, each slower than the one before, and the sheets share out evenly over them', () => {
    const arcs = recipe.arcs.speedsMps;
    expect(arcs.length).toBe(3);
    expect(arcs[0]).toBe(t.fall.speedMps);
    arcs.forEach((v, i) => { if (i > 0) expect(v, `arc ${i + 1}`).toBeLessThan(arcs[i - 1]); });
    more.forEach((fall, i) => expect(fall.speedMps, `further fall ${i + 2}`).toBe(arcs[i + 1]));
    expect(recipe.sheets.aWall % arcs.length).toBe(0);
    expect(recipe.sheets.aWall / arcs.length).toBeGreaterThanOrEqual(2);
    expect(recipe.wayClearM).toBeGreaterThan(sources.config.walk.bodyWidthM / 2);
    expect(dressing).toBeDefined();
  });

  it('is, in the full set and in every smaller one, the recipe\'s pieces on the recipe\'s arcs to the recipe\'s extent: so many sheets a wall, each one piece from the wall\'s face at a height of its own, evenly on the three arcs, down to near the floor, thick at half height, with the tongues and the mounds and nothing else, clear of the way out; a file that lacks a sheet, one with a stray piece, one flattened to a single arc and one pushed toward the way are caught', () => {
    expect(sets.length).toBeGreaterThan(1);
    for (const [tier, folder] of sets) {
      const tris = trianglesOf(readGlb(resolve(ROOT, folder, recipe.file)));
      const pieces = piecesOf(tris);
      for (const side of sides) {
        const wall = wallOf(pieces, side);
        console.log(`${tier}, ${side}, MEASURED from the file: ${wall.sheets.length} piece(s) from the wall's face (speeds ${wall.sheets.map((s) => s.speedMps.toFixed(2)).sort().join(', ')} m/s; lowest ends ${wall.sheets.map((s) => s.lowM.toFixed(2)).sort().join(', ')} m over the floor), ${wall.tongues} in the air, ${wall.mounds} on the floor, ${wall.thickM.toFixed(3)} m thick at half the lip's height; ${pieces.length} piece(s) and ${tris.length / 9} triangles in the file.`);
      }
      expect(fileFaults(tris), tier).toEqual([]);
      // Broken copies. Without the triangles that touch one wall's face at its lowest sheet: that sheet no longer leaves the wall.
      const lip = t.lips[sides[0]];
      const touches = (i: number): boolean => [0, 3, 6].some((o) => Math.abs(tris[i + o] - lip.min[0]) < 1e-3 && Math.abs(tris[i + o + 1] - lip.min[1]) < 1e-3);
      const kept: number[] = [];
      for (let i = 0; i < tris.length; i += 9) if (!touches(i)) for (let o = 0; o < 9; o += 1) kept.push(tris[i + o]);
      expect(kept.length, tier).toBeLessThan(tris.length);
      expect(fileFaults(new Float32Array(kept)).some((f) => f.startsWith('pieces')), `${tier}: a sheet off the wall`).toBe(true);
      // A stray triangle in the air.
      const stray = [midX + 1.5, floorY + 1, room.min[2] + 1, midX + 1.6, floorY + 1, room.min[2] + 1, midX + 1.5, floorY + 1.1, room.min[2] + 1];
      expect(fileFaults(new Float32Array([...tris, ...stray])).some((f) => f.startsWith('pieces')), `${tier}: a stray piece`).toBe(true);
      // Every point drawn in toward its wall by a third: no sheet is on its arc any more.
      const wallOfX = (x: number): number => sides.map((side) => t.lips[side].min[0]).find((w) => (w - midX) * (x - midX) > 0) ?? x;
      const slow = Float32Array.from(tris, (v, i) => (i % 3 === 0 ? v + (wallOfX(v) - v) / 3 : v));
      expect(fileFaults(slow).some((f) => f.startsWith('arcs')), `${tier}: off the arcs`).toBe(true);
      // Every point pushed toward the middle line by what the recipe keeps clear.
      const near = Float32Array.from(tris, (v, i) => (i % 3 === 0 ? v - Math.sign(v - midX) * Math.min(Math.abs(v - midX), recipe.wayClearM / 2) : v));
      expect(fileFaults(near).some((f) => f.startsWith('extent')), `${tier}: toward the way`).toBe(true);
    }
  });
});
