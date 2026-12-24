// The hall of roots (area 6): every thing world/layout.json names for it, without the roots and the webs that the
// walker has cut. A thing that the bake's table holds a made file for is drawn as that file: it stands in the
// layout's own frame, so it is drawn with no turn at the layout's origin, and it goes down with the temple as the
// stand-ins do. A thing the table holds no file for stays a grey stand-in at its size and place. Beside them
// stands the hall's dressing, made shapes that are parts of the unit's own and no things of the layout
// (./dressing.ts). The spider is the creatures' folder's to draw.
import type { DrawThing, FolderDrawing } from '../../core/draw.ts';
import { lineLengthM } from '../../core/words-length.ts';
import { letterHeightOf } from '../../hands/numbers.ts';
import type { World } from '../../walk/contract.ts';
import { FLOOR_KINDS, actsOn, areaOf, kept, thingsOf, type OwnPart } from '../logrun/blockout.ts';
import { goneDrawing, takesOf } from '../logrun/takes.ts';
import { bake, builtOf, muralPaint, type MuralPaint } from './dressing.ts';
import { UNIT, type RootsSlot } from './system.ts';
import { withGrit } from '../escape/grit.ts';
import { withRattle } from '../escape/shudder.ts';

/** The hall as stand-ins alone, as the state has it: what is cut is gone, what the temple took down is lower. */
const grey = goneDrawing(UNIT);

/**
 * The words at the murals as a part of the unit's own, for the row of this folder's parts.json (the lead's ruling
 * of Dec 10, 2026, 11:50 PM MT, in the deputy's note n3979: "FAR'S LINE: YES, knowing the sentence, as one named
 * exception. It stands in for what the subject table settles: the cut murals show the order clearly enough to
 * read. Its row says: stand-in at 4, departs from the interface sentence, out when the built murals read or if
 * Brandon says no."). The interface sentence is kit/03-METHOD.md, The interface: "The only words that are not
 * part of a surface are the pick-up messages". The part is no thing of the layout and is not drawn at rest: the
 * line shows only once the murals are lit.
 */
export const orderPart: OwnPart = {
  part: `${UNIT}.murals.order`,
  name: 'STAND-IN at 4: the order of the rings in words at the murals, shown once they are lit; departs from the interface sentence (kit/03-METHOD.md, The interface); out when the built murals read or if the project\'s owner says no',
  method: 'Words in the world',
};

/**
 * The order of the rings as one line of words: each ring of the murals' paint with its turn, first pulled first.
 * Of a ring's name in the paint the line keeps what tells it from the others: not the word every ring begins
 * with, not what stands in brackets, not the word the heads end with.
 */
export function orderLine(paint: MuralPaint): string {
  const short = (name: string): string => name.replace(/\([^)]*\)/g, '').replace(/^\s*ring\b[\s,]*/i, '')
    .replace(/\s+head\s*$/i, '').trim()
    .replace(/^under the surface$/i, 'under').replace(/^back wall\b/i, 'back');
  return paint.signs.map((s) => `${s.turn} ${short(s.ring)}`).join(', ');
}

/**
 * STAND-IN, named as one (the deputy's note n3938 of Dec 10, 2026; kit/02-SUBJECT.md, line 100): the murals lit
 * hand the order of the rings as a line of words, drawn as a message is. Its middle stands on the line from the
 * walker's eyes, where the layout's path stops nearest the murals, to their face: opposite that stop where the
 * widest gap between piers allows, an eighth of their height over their middle. At the stop it
 * stands at the distance messages are read at from those eyes, its letters a message's height. Nothing where the
 * bake painted no order or the table has no act that lights.
 */
function orderWords(world: Pick<World, 'sources' | 'table'>): { text: string; at: number[]; letterHeightM: number } | null {
  return kept(world.table, `${UNIT}/the order in words`, () => {
    const paint = muralPaint();
    const takes = takesOf(world.sources, world.table, UNIT);
    const murals = takes.find((t) => !t.gone)?.parts[0];
    const size = murals?.solid.size;
    if (!paint || !murals || !size) return null;
    const cfg = world.sources.config;
    const centre = murals.solid.centre;
    const far = (p: readonly number[]): number => Math.hypot(p[0] - centre[0], p[2] - centre[2]);
    const stop = [...areaOf(world.sources, UNIT).path].sort((a, b) => far(a.p) - far(b.p))[0].p;
    const eyes = [stop[0], stop[1] + cfg.walk.eyeHeightM, stop[2]];
    // The murals lie flat on a wall: thin across it, long along it. Their face is the side he stands on.
    const [across, along] = size[0] <= size[2] ? [0, 2] : [2, 0];
    const side = Math.sign(centre[across] - stop[across]);
    const face = centre[across] - side * (size[across] / 2);
    const span = (s: { centre: readonly number[]; size?: readonly number[] }, k: number): [number, number] => [s.centre[k] - s.size![k] / 2, s.centre[k] + s.size![k] / 2];
    const meet = (a: [number, number], b: [number, number]): boolean => a[0] < b[1] && b[0] < a[1];
    // What stands before the face within a body's width and is never taken away: the piers at the wall.
    const taken = takes.flatMap((t) => t.parts.map((x) => x.part));
    const near: [number, number] = side > 0 ? [face - cfg.walk.bodyWidthM, face] : [face, face + cfg.walk.bodyWidthM];
    const piers = thingsOf(world.sources, UNIT).filter((t) => t.solid.size !== undefined && !taken.includes(t.part) && meet(span(t.solid, across), near) && meet(span(t.solid, 1), span(murals.solid, 1)) && meet(span(t.solid, along), span(murals.solid, along)));
    let free: [number, number][] = [span(murals.solid, along)];
    for (const pier of piers) { const [from, to] = span(pier.solid, along); free = free.flatMap(([a, b]): [number, number][] => [[a, Math.min(b, from)], [Math.max(a, to), b]]).filter(([a, b]) => b > a); }
    const widest = [...free].sort((a, b) => b[1] - b[0] - (a[1] - a[0]))[0] ?? span(murals.solid, along);
    const text = orderLine(paint);
    const letterHeightM = letterHeightOf(world);
    const half = lineLengthM(text, letterHeightM) / 2;
    const [lo, hi] = widest;
    const aim = [centre[0], centre[1] + size[1] / 8, centre[2]];
    aim[across] = face;
    aim[along] = hi - lo < 2 * half ? (lo + hi) / 2 : Math.max(lo + half, Math.min(hi - half, stop[along]));
    const to = [aim[0] - eyes[0], aim[1] - eyes[1], aim[2] - eyes[2]];
    const by = cfg.messages.readDistanceM / Math.hypot(to[0], to[1], to[2]);
    return { text, at: [eyes[0] + to[0] * by, eyes[1] + to[1] * by, eyes[2] + to[2] * by], letterHeightM };
  }, world.sources);
}

/**
 * The states of the table the murals are lit in: where the rows of the hall's one act that takes nothing away,
 * the lighting of the murals, start. The line of the order is drawn in these alone (the deputy's note n4271 of
 * Dec 11, 2026: "a stand-in never shows in another unit's picture"). The mark `lit` is kept for the rest of the
 * walk, and the cameras of the spider's and the escape's stills stand in this hall, 1 m from the stop at the
 * murals: drawn wherever the mark is, the line's start stood in both. Read from the table: no state is named here.
 */
function litIn(world: Pick<World, 'sources' | 'table'>): readonly string[] {
  return kept(world.table, `${UNIT}/the states the murals are lit in`, () => {
    const stays = takesOf(world.sources, world.table, UNIT).filter((t) => !t.gone);
    const rows = world.table.areas.find((a) => a.area === areaOf(world.sources, UNIT).id)?.acts ?? [];
    return [...new Set(rows.filter((r) => stays.some((t) => actsOn(r, t.verb, t.thing))).map((r) => r.from))];
  }, world.sources);
}

// Cache names only: cuts, the held webs and the sinking of the hall all change the box to draw.
// The loader alone decides whether a required file failed without a retained model.
function fallbackParts(world: Pick<World, 'sources' | 'table'>): ReadonlySet<string> {
  return kept(world.table, `${UNIT}/floor and action targets for failed files`, () => {
    const targets = takesOf(world.sources, world.table, UNIT).flatMap((t) => t.parts);
    const floors = thingsOf(world.sources, UNIT).filter((t) => !t.solid.moves && FLOOR_KINDS.includes(t.solid.kind));
    return new Set([...targets, ...floors].map((t) => t.part));
  }, world.sources);
}

export const drawing: FolderDrawing<RootsSlot | undefined> = {
  slot: grey.slot,
  draw: (part, tick, world) => {
    const downM = part?.sink?.downM ?? 0;
    const made = new Set<string>();
    const list: DrawThing[] = [];
    const eligible = fallbackParts(world);
    for (const thing of grey.draw(part, tick, world)) {
      if (thing.is !== 'standin') { list.push(thing); continue; }
      const built = builtOf(world.sources, thing.part, downM);
      // A thing with no made file stays grey; one with a file is drawn once as that file, however many stand-ins it had.
      if (!built) list.push(thing);
      else if (!made.has(thing.part)) {
        made.add(thing.part);
        // The grey drawing has already removed cut things and lowered the rest.
        const match = eligible.has(thing.part) && built.part === thing.part && built.unit === UNIT && thing.unit === UNIT &&
          built.piece === undefined && thing.piece === undefined && built.standIn === false && thing.standIn === true;
        list.push(match ? { ...built, failedStandIn: thing } : built);
      }
    }
    // The dressing carries no state: it is drawn at every state, and goes down with the hall.
    for (const d of bake.dressing) {
      const built = builtOf(world.sources, d.part, downM);
      if (built) list.push(built);
    }
    // The murals lit, and the walker in the state he lights them in: the order of the rings in words, down with the hall as its things are.
    const order = part?.lit && litIn(world).includes(part.at) ? orderWords(world) : null;
    if (order) list.push({ is: 'words', id: orderPart.part, unit: UNIT, text: order.text, at: [order.at[0], order.at[1] - downM, order.at[2]], letterHeightM: order.letterHeightM, capNearM: world.sources.config.messages.readDistanceM, why: 'the murals are lit' });
    // At a shudder of the escape the hall's named things rattle off their places for a while (../escape/shudder.ts).
    // After them the bursts of grit that fall in the hall with the escape's small debris (../escape/grit.ts).
    return withGrit(withRattle(list, UNIT, part, tick, world), part, tick, world);
  },
};
