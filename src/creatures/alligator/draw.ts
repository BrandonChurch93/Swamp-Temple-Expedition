// The alligator as grey stand-ins (src/core/draw.ts): a run of boxes from the nose to the tip of the tail and two
// eye bumps, each at its place of the tick on its line through the water. Every size is the config's or
// world/layout.json's (./rig.ts). An animal that has slid wholly under is not drawn. The surface of the alligator
// is the quality team's, in a later phase; nothing here stands for a look.
import type { DrawList, FolderDrawing, StandIn } from '../../core/draw.ts';
import { ALLIGATOR, alligatorNumbers, eyesOf, piecesOf, shows, type AlligatorSlot } from './rig.ts';

/** The ids of the alligator's parts: the rows of ./parts.json. The first animal of the state is the big one. */
export const ALLIGATOR_PARTS = [`${ALLIGATOR}.big`, `${ALLIGATOR}.second`] as const;

const SIDE_NAMES = ['L', 'R'] as const;

export const drawing: FolderDrawing<AlligatorSlot> = {
  slot: ALLIGATOR,
  draw(slot, _tick, world): DrawList {
    const n = alligatorNumbers(world);
    const out: StandIn[] = [];
    slot.animals.forEach((animal, i) => {
      if (!shows(animal, n)) return;
      const part = ALLIGATOR_PARTS[i];
      piecesOf(animal, n).forEach((piece, k) => out.push({ is: 'standin', part, unit: n.unit, standIn: true, piece: `body.${k + 1}`, shape: { kind: 'box', size: piece.size }, pose: { p: piece.p, q: piece.q } }));
      eyesOf(animal, n).forEach((eye, k) => out.push({ is: 'standin', part, unit: n.unit, standIn: true, piece: `eye.${SIDE_NAMES[k]}`, shape: { kind: 'box', size: eye.size }, pose: { p: eye.p, q: eye.q } }));
    });
    return out;
  },
};
