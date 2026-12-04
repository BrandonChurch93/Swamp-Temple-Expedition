// The heart (area 8) as grey stand-ins: every thing world/layout.json names for it, at its size and place, without
// the roots that were cut from round the idol, and without the idol in every state: the idol is the hands' thing,
// and src/hands/ draws it where it lies in the heart, taken and carried (the lead's ruling of Dec 3, 2026, 4:20 AM MT).
// Over the tree's trunk stands its crown, a part of the heart's own and no thing of the layout (./crown.ts).
import { goneDrawing } from '../logrun/takes.ts';
import { crownStandIns } from './crown.ts';
import { UNIT } from './system.ts';

export const drawing = goneDrawing(UNIT, (sources) => crownStandIns(sources));
