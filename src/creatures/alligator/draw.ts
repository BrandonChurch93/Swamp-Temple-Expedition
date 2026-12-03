// The alligator as grey stand-ins (src/core/draw.ts): a run of boxes from the nose to the tip of the tail and two
// eye bumps, each at its place of the tick on its line through the water. Every size is the config's or
// world/layout.json's (./rig.ts). An animal that has slid wholly under is not drawn. The surface of the alligator
// is the quality team's, in a later phase; nothing here stands for a look.
import type { BuiltModel, DrawList, FolderDrawing, StandIn } from '../../core/draw.ts';
import type { World } from '../../walk/contract.ts';
import model from './model.json';
import { ALLIGATOR, alligatorNumbers, builtNodesOf, eyesOf, piecesOf, shows, type AlligatorSlot } from './rig.ts';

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

/** The file of the built body, as a path from the root of the repo: the folder ./model.json names and the config's path under it. */
export function modelFile(world: World): string {
  return `${model.under}/${alligatorNumbers(world).model}`;
}

/**
 * The built body as things to draw: for each animal that shows, one thing for each node of the file that
 * ./model.json records (the pieces of the spine, the lower jaw, the parts of the legs), at the pose of the tick.
 * As agreed with the engine's builder (Dec 3, 2026): the page draws the one node a thing names at its `pose` and
 * takes nothing of the node's own place in the file; two animals are two sets of things under their own parts.
 * The node's name is handed in as `piece`; the contract's field of its own for it is not on `main` yet.
 * `drawing` does not hand these in yet: the grey boxes stand until the page draws a model and lights it.
 */
export function builtThings(slot: AlligatorSlot, world: World): BuiltModel[] {
  const n = alligatorNumbers(world);
  const file = modelFile(world);
  return slot.animals.flatMap((animal, i) => (shows(animal, n)
    ? builtNodesOf(animal, n, model.nodes).map((pose, k): BuiltModel => ({ is: 'model', part: ALLIGATOR_PARTS[i], unit: n.unit, standIn: false, piece: model.nodes[k].name, file, pose }))
    : []));
}
