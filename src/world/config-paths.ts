// The keys of config/showcase.json that the code of src/world/ reads on the page (src/core/draw.ts, THE KEYS OF
// THE CONFIG A FOLDER READS; src/build/page-cut.ts). Each entry is a path of keys from the top of the config,
// joined by dots. This file imports nothing and exports one constant. ./index.ts reads these and no other.
export const configPaths: readonly string[] = [
  'seed',
  'clock.tickHz',
  'look.lightGroups',
  'engine.standInRoundSidesCount',
  'units.boardwalk.build.models',
  'units.causeway.build.models',
  'units.gate.build.models',
  'units.heart.build.models',
  'units.roots.build.models',
  'units.flooded.build.models',
  'units.alligator.build.models',
  'units.spider.build.models',
  'units.hands.build.models',
  'units.sideroom.build.models',
  'units.escape.build.stone.models',
];
