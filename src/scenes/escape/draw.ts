// The escape (area 9): every thing world/layout.json names for it, at its size and place: the
// flat boat where it has been carried to along its line (in the scene only once it has left the landing: the trigger
// stands at `boatLeftLanding` in ./system.ts), the blocks of the hall where they fell, and the rising
// water of the rooms as a sheet at the height the walk is handed. The wave is not in the scene before the boat leaves the flight
// (addendum 009, rule 2): before the boarding nothing of it is drawn, in no state and at no height. From the tick
// the water carries the boat off it stands at its place in the layout plus the layout's travel times the boat's
// share of its line: it is born at the round door, follows the boat, catches it up and passes it, by the boat's
// metres and by no clock. Outside, where the temple has gone down, the swamp stands over its rooms at the height
// it holds. The blocks of the hall are drawn only in the escape: in the hole of the roof until their fall is set off, then falling to the floor in the seconds the config gives their fall. The round door is the gate's to draw; the creatures are the creatures'.
// The block of the hall and the flat boat are drawn as their made files (./made.ts), a first built pass; the swamp over the temple is a grey stand-in.
// The rising water is handed in as a built sheet of water (src/core/draw.ts, `builtWaterOf`; the deputy's note n4056 of Dec 11, 2026, 2:31 AM MT, after
// the heart's waters): the sheet `risingOf` gives, lowered with its room, then turned, once, the flag false, the same shape and pose. A first pass,
// unjudged; its spray is not drawn.
// The torrents through the side walls of the hall (the layout's `changes` for the hall of roots) are dressing, a made file and no thing of the layout:
// in the scene from the escape's first state on, where they stand in the layout's frame, and lower with the temple once it goes down.
// Beside that file their water that flies is handed as sources of particles (./torrents.ts; the deputy's note n4127 of Dec 11, 2026): a first pass, unjudged.
import { builtWaterOf, type DrawList, type FolderDrawing, type PlanPoint, type StandIn } from '../../core/draw.ts';
import type { World } from '../../walk/contract.ts';
import { drawThings, poseOf, standIn, thingsOf } from '../logrun/blockout.ts';
import { shapeStandIn } from '../standins.ts';
import { goesDown, lowered, swamp, swampOver } from './sinking.ts';
import { bake, dressingOf, madeOf } from './made.ts';
import { torrentSources } from './torrents.ts';
import { begun, boatBy, boatFloor, boatLeftLanding, boatOf, mechanism, released, rising, travelBy, travellers, UNIT, waterOf, type EscapeSlot } from './system.ts';

/** The rising water where it stands at a slot: one sheet at its surface, over what the walk is handed as water. None where none stands. */
export function risingOf(slot: EscapeSlot, world: World): StandIn[] {
  return waterOf(slot, world).flatMap((water): StandIn[] => {
    const s = water.shape;
    if (s.kind !== 'box') return [];
    const [hx, hz] = [s.size[0] / 2, s.size[2] / 2];
    const sheet: PlanPoint[] = [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]];
    return [{ is: 'standin', part: rising.part, unit: UNIT, standIn: true, shape: { kind: 'water', outline: sheet, depthM: s.size[1] }, pose: { p: [s.centre[0], s.centre[1] + s.size[1] / 2, s.centre[2]], q: [0, 0, 0, 1] } }];
  });
}

/**
 * The escape as stand-ins alone, as the state has it: what the page drew before any thing of it was made, and what
 * the made things are placed by.
 */
export function greyDrawing(part: EscapeSlot | undefined, world: World): DrawList {
    const slot = part ?? mechanism.rest(world);
    const boat = boatOf(world.sources).part;
    const moved = travellers(world);
    const things = drawThings(world.sources, UNIT, (thing) => {
      // The one flat boat lies at the landing on the way in: here it is in the scene only from the trigger on (./system.ts, boatLeftLanding).
      if (thing.part === boat) return boatLeftLanding(slot, world) ? [standIn(thing, boatBy(slot, world.sources))] : [];
      const of = moved.find((m) => m.thing.part === thing.part);
      if (!of) return undefined;
      // What runs with the boat (the wave) is not in the scene until the boat leaves the flight.
      if (of.inRoom < 0 && !released(slot, world)) return [];
      // A block of a room is the escape's alone: on the way in none is drawn; from the escape's first state it stands in the hole of the roof until it falls.
      if (of.inRoom >= 0 && !begun(slot, world)) return [];
      return [standIn(thing, travelBy(slot, world, of))];
    });
    // What of the escape's own lies in a room that goes down (the blocks in the hall, the water in the rooms) goes down with it.
    // The swamp holds its height: its sheets over the rooms that have gone down are not lowered with them.
    return [...lowered([...things, ...risingOf(slot, world)], slot.sink, goesDown(world)), ...swampOver(world, slot.sink)];
}

export const drawing: FolderDrawing<EscapeSlot | undefined> = {
  slot: UNIT,
  draw(part, _tick, world) {
    // A thing of stone that the bake's table holds a made file for is drawn as that file (./made.ts; the lead's
    // note n2500 of Dec 4, 2026, 2:38 PM MT, a first built pass): the file stands at its thing's place in the
    // layout, so it is moved by what the escape has moved its stand-in from that place (into the roof's hole,
    // along its fall, down with the room). A thing the table holds no file for stays a grey stand-in.
    const places = new Map(thingsOf(world.sources, UNIT).map((thing) => [thing.part, poseOf(thing.solid).p]));
    const slot = part ?? mechanism.rest(world);
    const boat = boatOf(world.sources).part;
    const things = greyDrawing(slot, world).map((thing) => {
      if (thing.is !== 'standin') return thing;
      // The rising water: the sheet as it lies after it is lowered with its room, handed in as a built sheet.
      if (thing.part === rising.part && thing.shape.kind === 'water') return builtWaterOf(thing);
      // The swamp over the temple is handed in by the contract's built form (src/core/draw.ts, builtWaterOf): the same sheets at the same
      // places, saying they are no stand-in, their surface the look's under src/world/ (the lead's ruling of Dec 10, 2026, 11:50 PM MT,
      // on ruling W3; the deputy's note n4037). A first pass, unjudged.
      if (thing.part === swamp.part) return builtWaterOf(thing);
      const [at, p] = [places.get(thing.part), thing.pose.p];
      const model = at && madeOf(world.sources, thing.part, [p[0] - at[0], p[1] - at[1], p[2] - at[2]]);
      if (!model || model.part !== boat) return model ?? thing;
      return { ...model, failedStandIn: shapeStandIn(model.unit, model.part, boatFloor(slot, world.sources).shape) };
    });
    // The dressing (the torrents) has no stand-in: it is in the scene only in the escape, and goes down with its room as the blocks do.
    if (!begun(slot, world)) return things;
    const down = goesDown(world);
    const downM = slot.sink?.downM ?? 0;
    // Beside the made file, the torrents' water that flies (./torrents.ts): a fall and a spray at each side wall, as sources of particles, lower with the room as the file is.
    return [...things, ...dressingOf(world.sources, downM).filter((m) => bake.dressing.some((d) => d.part === m.part && down(d.min.map((v, i) => (v + d.max[i]) / 2)))),
      ...dressingOf(world.sources, 0).filter((m) => bake.dressing.some((d) => d.part === m.part && !down(d.min.map((v, i) => (v + d.max[i]) / 2)))),
      ...torrentSources(world.sources, things, (d) => (down(d.min.map((v, i) => (v + d.max[i]) / 2)) ? downM : 0))];
  },
};
