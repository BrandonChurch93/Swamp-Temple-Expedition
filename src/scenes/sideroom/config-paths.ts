// The keys of config/showcase.json that the code of src/scenes/sideroom/ reads on the page (src/core/draw.ts, THE
// KEYS OF THE CONFIG A FOLDER READS), through ../logrun/blockout.ts and ../logrun/takes.ts. This file imports
// nothing and exports one constant.
export const configPaths: readonly string[] = [
  'units.sideroom.area',
  'units.sideroom.build',
  'units.logrun.build',
  'clock.tickHz',
  'walk.bodyWidthM',
  'walk.build.stepRiseM',
  'creatures.spider.unit',
  'creatures.alligator.does',
];
