// The hall of roots (area 6) as grey stand-ins: every thing world/layout.json names for it, at its size and place,
// without the roots and the webs that the walker has cut. The spider is the creatures' folder's to draw. Beside them
// stands the hall's dressing, parts of the unit's own and no things of the layout (./dressing.ts).
import { goneDrawing } from '../logrun/takes.ts';
import { dressingStandIns } from './dressing.ts';
import { UNIT } from './system.ts';

export const drawing = goneDrawing(UNIT, (sources) => dressingStandIns(sources));
