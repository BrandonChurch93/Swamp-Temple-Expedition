// The pass as a time (kit/addenda/013, rule 1): it starts at the tick the alligator starts along the stretch past
// the broken end of the boardwalk, and it is over at the tick it is no longer shown. Read from a state of the
// world; no tick is written down here. With nobody in the water or on the way down it is over where it has slid
// under by itself; where it has given way to a walker it is under, and the pass over, the sooner.
import type { World, WorldState } from '../../walk/contract.ts';
import { slotOf } from '../../walk/state.ts';
import { ALLIGATOR, BEATS, alligatorNumbers, shows, type AlligatorSlot } from './rig.ts';

export type PassNow = 'ahead' | 'running' | 'over';

/** Where the pass stands in a state of the world: still ahead, running, or over. */
export function passNow(world: World, state: WorldState): PassNow {
  const n = alligatorNumbers(world);
  const slot = slotOf<AlligatorSlot>(state, ALLIGATOR);
  const pass = BEATS.indexOf('pass');
  if (slot.beat < pass) return 'ahead';
  if (slot.beat > pass) return 'over';
  return slot.animals.some((a) => shows(a, n)) ? 'running' : 'over';
}
