// The systems of the creatures, as the walk gathers them (src/walk/contract.ts, WHAT ANOTHER FOLDER WRITES):
// one system a creature, its name the creature's key in `creatures` of the config.
import type { System } from '../walk/contract.ts';
import { alligatorSystem } from './alligator/system.ts';
import { spiderSystem } from './spider/system.ts';

export const systems: readonly System[] = [alligatorSystem as System, spiderSystem as System];
