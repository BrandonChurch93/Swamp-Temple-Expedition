// The files of the areas, by the unit of each. Route order is not set here: it is the order of world/layout.json.
import type { AreaBuilder } from '../table.ts';
import { landing } from './01-landing.ts';
import { boardwalk } from './02-boardwalk.ts';
import { crossing } from './02a-crossing.ts';
import { causeway } from './03-causeway.ts';
import { gate } from './04-gate.ts';
import { logrun } from './05-logrun.ts';
import { roots } from './06-roots.ts';

export const AREAS: Record<string, (b: AreaBuilder) => void> = {
  landing,
  boardwalk,
  crossing,
  causeway,
  gate,
  logrun,
  roots,
};
