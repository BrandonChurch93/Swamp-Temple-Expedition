// The alligator as it is drawn: its built body (kit/06-ASSETS.md, Built assets), one skin over a skeleton, the whole
// file handed in once for each animal that shows, with where the file's frame stands at the tick and the bones of
// its spine as the rig sets them (./skin.ts). No action of the file is played and no clock is read: the tick's
// state is all it is drawn from. An animal that has slid wholly under is not drawn. The body's surface is the look's,
// put on by the name of the file's material; nothing here stands for a look.
// Its wake is not drawn here (kit/03-METHOD.md, Water): each animal that goes on along its line, afloat or sinking,
// hands the water a mark at that tick (`marks`), and the water's own surface draws the wake from it. The animal at
// its rest at the landing hands one too, where its middle lies, as it comes up there and while it lies there (the
// lead's ruling n2483, Dec 4, 2026): one that does not move, with no heading and no speed.
import type { BuiltModel, DrawList, FolderDrawing, WaterMark } from '../../core/draw.ts';
import type { World } from '../../walk/contract.ts';
import body from './body.json';
import { ALLIGATOR, alligatorNumbers, restMarkOf, shows, wakeOf, type AlligatorSlot } from './rig.ts';
import { skinOf } from './skin.ts';

/** The ids of the alligator's parts: the rows of ./parts.json. The first animal of the state is the big one. */
export const ALLIGATOR_PARTS = [`${ALLIGATOR}.big`, `${ALLIGATOR}.second`] as const;

/** The file of the built body, as a path from the root of the repo: the folder ./body.json names and the config's path under it. */
export function modelFile(world: World): string {
  return `${body.under}/${alligatorNumbers(world).model}`;
}

export const drawing: FolderDrawing<AlligatorSlot> = {
  slot: ALLIGATOR,
  draw(slot, _tick, world): DrawList {
    const n = alligatorNumbers(world);
    const file = modelFile(world);
    return slot.animals.flatMap((animal, i): BuiltModel[] => {
      if (!shows(animal, n)) return [];
      const skin = skinOf(animal, n, body);
      return [{ is: 'model', part: ALLIGATOR_PARTS[i], unit: n.unit, standIn: false, file, pose: skin.pose, bones: skin.bones }];
    });
  },
  /**
   * The marks of the tick: one for each animal that went on along its line in it and is drawn, where its nose parts
   * the water; and one, which does not move, for the animal that lies at its rest at the landing, where its middle lies.
   */
  marks(slot, tick, world): readonly WaterMark[] {
    const n = alligatorNumbers(world);
    return slot.animals.flatMap((animal, i): WaterMark[] => {
      const wake = wakeOf(animal, n);
      if (wake !== null) return [{ part: ALLIGATOR_PARTS[i], unit: n.unit, at: wake.p, bornTick: tick, strength: wake.strong01, headingDeg: wake.yawDeg, speedMps: wake.speedMps }];
      const rest = restMarkOf(animal, n);
      return rest === null ? [] : [{ part: ALLIGATOR_PARTS[i], unit: n.unit, at: rest.p, bornTick: tick, strength: rest.strong01 }];
    });
  },
};
