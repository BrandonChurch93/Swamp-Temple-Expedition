// The keys of config/showcase.json that the code of src/scenes/flooded/ reads on the page (src/core/draw.ts, THE
// KEYS OF THE CONFIG A FOLDER READS), itself and through ../logrun/blockout.ts. This file imports nothing and exports one constant.
export const configPaths: readonly string[] = [
  'units.flooded.area',
  'units.flooded.build',
  'units.logrun.build',
  // The escape's grit: a burst falls in this room with the escape's small debris (../escape/grit.ts).
  'units.escape.build.grit',
  'seed',
  'clock.tickHz',
  'walk.bodyWidthM',
  'walk.build.stepRiseM',
  'creatures.spider.unit',
  'creatures.alligator.does',
];
