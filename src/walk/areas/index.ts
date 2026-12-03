// The files of the areas, by the unit of each. Route order is not set here: it is the order of world/layout.json.
import type { AreaBuilder } from '../table.ts';
import { landing } from './01-landing.ts';
import { boardwalk } from './02-boardwalk.ts';
import { crossing } from './02a-crossing.ts';

export const AREAS: Record<string, (b: AreaBuilder) => void> = {
  landing,
  boardwalk,
  crossing,
};
