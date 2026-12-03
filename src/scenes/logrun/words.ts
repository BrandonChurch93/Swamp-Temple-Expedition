// THE WORDS of the walk's table and of world/layout.json that the far scenes' code reads, each named once (the
// build's rule 9, and the lead's ruling of Dec 3, 2026, 7:25 AM MT: a literal becomes a named constant in the
// folder's own files). No key of the config holds them: the table's words are the walk's (src/walk/types.ts) and
// the layout's are world/layout.json's own. The tags of a contract's shapes (a box, a round, a stand-in) and of a
// reach (who reports it, what reaches it) stay the contract's own words, which the compiler holds to their types.
// This file imports nothing.

/** Who a row of the table is told by: the walker himself, or a danger that sets him back. */
export const BY_WALKER = 'walker';
export const BY_DANGER = 'danger';

/** The turn of a row that is the right one of its puzzle. */
export const TURN_RIGHT = 'right';

/** Where the table has a tool: in a hand, or riding on the walker. */
export const TOOL_IN_HAND = 'hand';
export const TOOL_RIDES = 'rides';

/** The kinds of solid of world/layout.json, as the blockout reads them. */
export const KIND = {
  floor: 'floor', step: 'step', platform: 'platform', wall: 'wall', ceiling: 'ceiling', pillar: 'pillar', statue: 'statue',
  plinth: 'plinth', rock: 'rock', root: 'root', tree: 'tree', prop: 'prop', water: 'water', void: 'void',
} as const;

/** The layout's word for a solid that is round about an axis, and the axis of one that names none. */
export const LAYOUT_CYLINDER = 'cylinder';
export const UPRIGHT_AXIS = 'y';

/** The key of an obstacle of the layout that names the unit it starts in. */
export const START_UNIT_KEY = 'start_unit';
