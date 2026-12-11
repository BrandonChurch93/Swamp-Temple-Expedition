// The made source of the flooded room and a made file handed in for a part that is none of the room's: neither a
// thing of the layout nor a floor that the blockout joins in this room (the lead's ruling ASK 26 of Dec 11, 2026,
// terms 7 and 8, in the deputy's note n4158). A joined floor counts only by the blockout's own finding for this
// room (`joinsOf`, src/scenes/logrun/blockout.ts), never by a typed list and never by the words of an id.
//
// Each stray part is given its best disguise: a row of the parts file that reads built by a script and names a made
// file, a row of the bake's table for that file, and one drawing as that file, with no turn. The room's own source
// (`madeFaults`, ./made.ts) still calls it a fault. The copies of the parts file and of the table live in memory
// only: the modules are loaded anew over them, and no file on disk is written.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import table from '../../../public/models/flooded/models.json';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeWorld } from '../../walk/state.ts';
import { joinsOf, thingsOf } from '../logrun/blockout.ts';
import { drawing } from './draw.ts';
import { handedIn, madeFaults } from './made.ts';
import file from './parts.json';
import { system, UNIT } from './system.ts';

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, [system]);
const showcase = JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')) as { world: { layout: { path: string } } };
/** Every unit that world/layout.json gives an area, this room's among them. */
const units = [...new Set((JSON.parse(readFileSync(resolve(ROOT, showcase.world.layout.path), 'utf8')) as { areas: { unit?: string }[] }).areas.flatMap((a) => (a.unit ? [a.unit] : [])))];
/** The floors the blockout joins in this room, and those it joins in every other room. */
const own = joinsOf(sources, UNIT);
const others = units.filter((u) => u !== UNIT).flatMap((u) => joinsOf(sources, u));
const things = thingsOf(sources, UNIT);

/**
 * The room's source as it reads a stray part in its best disguise: the first made file of the table is handed in a
 * second time under the stray's id, by a copy of that file's own row of the parts file (built, by its script) and a
 * copy of its row of the table. `asDrawn` is what the source says of the room's own drawing; `drawnOnce` what it
 * says once the stray is also drawn, once, as its made file.
 */
async function strayOver(stray: string): Promise<{ handedIn: boolean; asDrawn: string[]; drawnOnce: string[] }> {
  const first = table.parts[0];
  const row = file.parts.find((r) => r.id === first.part)!;
  vi.resetModules();
  vi.doMock('./parts.json', () => ({ default: { ...file, parts: [...file.parts, { ...row, id: stray }] } }));
  vi.doMock('../../../public/models/flooded/models.json', () => ({ default: { ...table, parts: [...table.parts, { ...first, part: stray }] } }));
  const drawn = await import('./draw.ts');
  const made = await import('./made.ts');
  vi.doUnmock('./parts.json');
  vi.doUnmock('../../../public/models/flooded/models.json');
  vi.resetModules();
  const list = drawn.drawing.draw(undefined, 0, world);
  const model = made.builtOf(sources, stray);
  return {
    handedIn: made.handedIn.some((r) => r.part === stray) && model !== undefined,
    asDrawn: made.madeFaults(sources, list),
    drawnOnce: model ? made.madeFaults(sources, [...list, model]) : [],
  };
}

describe('a made file handed in for a part that is none of the flooded room\'s', () => {
  it('takes the room\'s own joined floors, as the blockout finds them, with no fault', () => {
    expect(own.length).toBeGreaterThan(0);
    for (const join of own) {
      expect(things.some((t) => t.part === join.part), join.part).toBe(false);
      expect(handedIn.some((r) => r.part === join.part), join.part).toBe(true);
    }
    expect(madeFaults(sources, drawing.draw(undefined, 0, world))).toEqual([]);
  });
  it('is a fault for a part that is neither a thing of the layout nor a floor joined in this room, however well it is handed in and drawn', async () => {
    const stray = `${UNIT}.no-such-thing`;
    expect(things.some((t) => t.part === stray) || own.some((j) => j.part === stray)).toBe(false);
    const read = await strayOver(stray);
    expect(read.handedIn).toBe(true);
    expect(read.asDrawn).toEqual([`${stray}: drawn 0 times`]);
    expect(read.drawnOnce).toEqual([`${stray}: it is no thing of the layout`]);
  });
  it('is a fault for an id that has the words of a joined floor of this room and is none the blockout finds: the words of an id count for nothing', async () => {
    const stray = own[0].part.replace(/\d+$/, String(own.length + 1));
    expect(stray).not.toBe(own[0].part);
    expect(stray.startsWith(`${UNIT}.`)).toBe(true);
    expect(things.some((t) => t.part === stray) || own.some((j) => j.part === stray)).toBe(false);
    const read = await strayOver(stray);
    expect(read.handedIn).toBe(true);
    expect(read.asDrawn).toEqual([`${stray}: drawn 0 times`]);
    expect(read.drawnOnce).toEqual([`${stray}: it is no thing of the layout`]);
  });
  it('is a fault for a joined floor of another room: each one the blockout finds elsewhere, and this room\'s first joined floor under the name of each other unit', async () => {
    const underOther = units.filter((u) => u !== UNIT).map((u) => `${u}.${own[0].part.slice(UNIT.length + 1)}`);
    expect(underOther.length).toBeGreaterThan(0);
    const strays = [...new Set([...others.map((j) => j.part), ...underOther])];
    for (const stray of strays) {
      expect(things.some((t) => t.part === stray) || own.some((j) => j.part === stray), stray).toBe(false);
      const read = await strayOver(stray);
      expect(read.handedIn, stray).toBe(true);
      expect(read.asDrawn, stray).toEqual([`${stray}: drawn 0 times`]);
      expect(read.drawnOnce, stray).toEqual([`${stray}: it is no thing of the layout`]);
    }
  });
});
