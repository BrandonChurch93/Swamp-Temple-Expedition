// The keys of config/showcase.json that the code of src/scenes/escape/ reads on the page (src/core/draw.ts, THE
// KEYS OF THE CONFIG A FOLDER READS), itself and through ../logrun/blockout.ts, ../logrun/takes.ts and
// ../heart/system.ts, and the round door's state through ../gate/system.ts (`units.gate.build`). This file imports
// nothing and exports one constant.
export const configPaths: readonly string[] = [
  'units.escape.area',
  'units.escape.build',
  'units.gate.build',
  'units.heart.area',
  'units.logrun.build',
  'clock.tickHz',
  'walk.bodyWidthM',
  'walk.eyeHeightM',
  'walk.wadeSpeedMps',
  'walk.build.stepRiseM',
  'walk.build.escapeWaterStandingTimes',
  'walk.build.escapeWaterHeldBelowEyesM',
  'creatures.spider.unit',
  'creatures.alligator.does',
];
